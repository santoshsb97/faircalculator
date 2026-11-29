/* loan-calculator - Lazy Loaded JavaScript */

document.addEventListener('DOMContentLoaded', function () {
    // Init UI
    const extraCheck = document.getElementById('enableExtraPayments');
    const feesCheck = document.getElementById('enableFees');
    if (extraCheck) extraCheck.checked = false;
    if (feesCheck) feesCheck.checked = false;

    // Toggles
    if (extraCheck) {
        extraCheck.addEventListener('change', function () {
            const section = document.getElementById('extraPaymentSection');
            if (!section) return;
            const inputs = section.querySelectorAll('input');
            section.style.display = this.checked ? 'block' : 'none';
            inputs.forEach(i => { i.disabled = !this.checked; });
        });
    }

    if (feesCheck) {
        feesCheck.addEventListener('change', function () {
            const section = document.getElementById('feesSection');
            if (!section) return;
            const inputs = section.querySelectorAll('input');
            section.style.display = this.checked ? 'block' : 'none';
            inputs.forEach(i => { i.disabled = !this.checked; });
        });
    }

    // Freq Buttons
    document.querySelectorAll('.neo-freq-btn[data-frequency]').forEach(btn => {
        btn.addEventListener('click', function () {
            const group = this.parentElement;
            group.querySelectorAll('.neo-freq-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            const freq = this.dataset.frequency;
            const startGroup = document.getElementById('startMonthGroup');
            const oneTimeGroup = document.getElementById('oneTimeMonthGroup');
            const startMonthEl = document.getElementById('startMonth');
            const oneTimeMonthEl = document.getElementById('oneTimeMonth');
            if (startGroup) startGroup.style.display = freq === 'onetime' ? 'none' : 'block';
            if (oneTimeGroup) oneTimeGroup.style.display = freq === 'onetime' ? 'block' : 'none';
            if (startMonthEl) startMonthEl.disabled = freq === 'onetime';
            if (oneTimeMonthEl) oneTimeMonthEl.disabled = freq !== 'onetime';
        });
    });

    // Toggle Schedule
    const toggleScheduleBtn = document.getElementById('toggleScheduleBtn');
    if (toggleScheduleBtn) {
        toggleScheduleBtn.addEventListener('click', function () {
            const container = document.getElementById('scheduleContainer');
            if (!container) return;
            const isHidden = container.style.display === 'none' || container.style.display === '';
            container.style.display = isHidden ? 'block' : 'none';
            this.textContent = isHidden ? 'Hide Payment Schedule ▲' : 'View Payment Schedule ▼';
        });
    }

    // Format Currency Input (allow at most one decimal point)
    ['loanAmount', 'extraPaymentAmount', 'closingCosts', 'otherFees'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('input', function () {
            const cleaned = this.value.replace(/[^0-9.]/g, '');
            const parts = cleaned.split('.');
            this.value = parts.length > 2 ? parts[0] + '.' + parts.slice(1).join('') : cleaned;
        });
    });

    // Calculate
    const calcBtn = document.getElementById('calculateBtn');
    const dlBtn = document.getElementById('downloadCSV');
    const viewSel = document.getElementById('scheduleView');
    if (calcBtn) calcBtn.addEventListener('click', calculateLoan);
    if (dlBtn) dlBtn.addEventListener('click', downloadCSV);
    if (viewSel) {
        viewSel.addEventListener('change', () => {
            if (window.amortizationSchedule && window.amortizationSchedule.length > 0) {
                renderTable(viewSel.value);
            }
        });
    }

    // Auto Calc on Load
    calculateLoan();

    function calculateLoan() {
        const principal = parseFloat(document.getElementById('loanAmount')?.value) || 0;
        const rate = parseFloat(document.getElementById('interestRate')?.value);
        const years = parseFloat(document.getElementById('loanTerm')?.value) || 0;
        const totalMonths = Math.round(years * 12);

        if (principal <= 0 || isNaN(rate) || rate < 0 || totalMonths < 1) {
            const resultsEl = document.getElementById('results');
            if (resultsEl) resultsEl.style.display = 'none';
            window.amortizationSchedule = [];
            return;
        }

        // Fees
        const feesEnabled = feesCheck ? feesCheck.checked : false;
        const origination = feesEnabled ? Math.max(0, (parseFloat(document.getElementById('originationFee')?.value) || 0) / 100 * principal) : 0;
        const closing = feesEnabled ? Math.max(0, parseFloat(document.getElementById('closingCosts')?.value) || 0) : 0;
        const other = feesEnabled ? Math.max(0, parseFloat(document.getElementById('otherFees')?.value) || 0) : 0;
        const totalFees = origination + closing + other;

        // Extra Payments
        const extraEnabled = extraCheck ? extraCheck.checked : false;
        const extraAmount = extraEnabled ? Math.max(0, parseFloat(document.getElementById('extraPaymentAmount')?.value) || 0) : 0;
        const freqBtn = document.querySelector('.neo-freq-btn.active');
        const freq = freqBtn ? freqBtn.dataset.frequency : 'monthly';
        const startM = Math.max(1, parseInt(document.getElementById('startMonth')?.value, 10) || 1);
        const oneTimeM = Math.max(1, parseInt(document.getElementById('oneTimeMonth')?.value, 10) || 1);

        const monthlyRate = rate / 100 / 12;

        // Standard Payment
        let monthlyPayment = 0;
        if (monthlyRate === 0) monthlyPayment = principal / totalMonths;
        else monthlyPayment = principal * (monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) / (Math.pow(1 + monthlyRate, totalMonths) - 1);

        // Generate Schedule
        let balance = principal;
        const schedule = [];
        let totalInterest = 0;
        let totalPaid = 0;
        let actualMonths = 0;

        const today = new Date();

        for (let m = 1; m <= totalMonths * 1.5; m++) {
            if (balance <= 0.01) break;

            const interest = balance * monthlyRate;
            let principalPart = monthlyPayment - interest;
            let extra = 0;

            if (extraEnabled) {
                if (freq === 'monthly' && m >= startM) extra = extraAmount;
                if (freq === 'yearly' && m >= startM && (m - startM) % 12 === 0) extra = extraAmount;
                if (freq === 'onetime' && m === oneTimeM) extra = extraAmount;
            }

            if (principalPart + extra > balance) {
                extra = Math.max(0, balance - principalPart);
                principalPart = balance;
            } else {
                principalPart += extra;
            }

            balance -= principalPart;
            if (balance < 0) balance = 0;

            totalInterest += interest;
            totalPaid += (interest + principalPart);
            actualMonths = m;

            const date = new Date(today.getFullYear(), today.getMonth() + m, 1);

            schedule.push({
                number: m,
                date: date,
                payment: interest + principalPart,
                principal: principalPart,
                interest: interest,
                balance: balance,
                extra: extra
            });
        }

        window.amortizationSchedule = schedule;

        const fmt = (v) => '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        const setEl = (id, text) => { const e = document.getElementById(id); if (e) e.textContent = text; };

        setEl('monthlyPayment', fmt(monthlyPayment));
        setEl('totalPayment', fmt(totalPaid + totalFees));
        setEl('totalInterest', fmt(totalInterest));
        setEl('totalFees', fmt(totalFees));

        const originalInterest = (monthlyPayment * totalMonths) - principal;
        const saved = Math.max(0, originalInterest - totalInterest);
        setEl('interestSaved', fmt(saved));

        const monthsSaved = Math.max(0, totalMonths - actualMonths);
        const yearsSaved = Math.floor(monthsSaved / 12);
        const mSaved = monthsSaved % 12;
        setEl('timeSaved', (yearsSaved > 0 ? yearsSaved + ' yr ' : '') + mSaved + ' mo');

        const resultsEl = document.getElementById('results');
        if (resultsEl) resultsEl.style.display = 'block';
        if (viewSel) renderTable(viewSel.value);
    }

    function renderTable(view) {
        const tbody = document.getElementById('scheduleBody');
        if (!tbody) return;
        tbody.innerHTML = '';

        if (!window.amortizationSchedule || window.amortizationSchedule.length === 0) return;

        const headRow = document.querySelector('#amortizationTable thead tr');
        const rowsHtml = [];

        if (view === 'yearly') {
            if (headRow) headRow.innerHTML = '<th>Year</th><th>Total Paid</th><th>Principal</th><th>Interest</th><th>Balance</th>';

            let currentYear = window.amortizationSchedule[0].date.getFullYear();
            let yPaid = 0, yPrin = 0, yInt = 0, yBal = 0;

            window.amortizationSchedule.forEach((row, index) => {
                const rowYear = row.date.getFullYear();
                if (rowYear !== currentYear) {
                    rowsHtml.push(`<tr><td>${currentYear}</td><td>$${yPaid.toFixed(2)}</td><td>$${yPrin.toFixed(2)}</td><td>$${yInt.toFixed(2)}</td><td>$${yBal.toFixed(2)}</td></tr>`);
                    currentYear = rowYear;
                    yPaid = 0; yPrin = 0; yInt = 0;
                }
                yPaid += row.payment;
                yPrin += row.principal;
                yInt += row.interest;
                yBal = row.balance;

                if (index === window.amortizationSchedule.length - 1) {
                    rowsHtml.push(`<tr><td>${currentYear}</td><td>$${yPaid.toFixed(2)}</td><td>$${yPrin.toFixed(2)}</td><td>$${yInt.toFixed(2)}</td><td>$${yBal.toFixed(2)}</td></tr>`);
                }
            });
        } else {
            if (headRow) headRow.innerHTML = '<th>Date</th><th>Payment</th><th>Principal</th><th>Interest</th><th>Balance</th>';
            window.amortizationSchedule.forEach(row => {
                const dateStr = row.date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
                rowsHtml.push(`<tr>
                <td>${dateStr}</td>
                <td>$${row.payment.toFixed(2)}</td>
                <td>$${row.principal.toFixed(2)}</td>
                <td>$${row.interest.toFixed(2)}</td>
                <td>$${row.balance.toFixed(2)}</td>
            </tr>`);
            });
        }
        tbody.innerHTML = rowsHtml.join('');
    }

    function downloadCSV() {
        if (!window.amortizationSchedule || window.amortizationSchedule.length === 0) return;
        let csv = 'Month,Payment,Principal,Interest,Balance\n';
        window.amortizationSchedule.forEach(row => {
            csv += `${row.number},${row.payment.toFixed(2)},${row.principal.toFixed(2)},${row.interest.toFixed(2)},${row.balance.toFixed(2)}\n`;
        });

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'loan_schedule.csv';
        a.click();
        window.URL.revokeObjectURL(url);
    }
});
