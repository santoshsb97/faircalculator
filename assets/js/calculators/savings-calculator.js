/* savings-calculator - Lazy Loaded JavaScript */

let monthlyScheduleData = [];
const formatCurrency = (amount) => isNaN(amount) ? '$0.00' : '$' + amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

// --- CALCULATION ---
function calculateSavings() {
    const initial = parseFloat(document.getElementById('initial').value) || 0;
    const monthly = parseFloat(document.getElementById('monthly').value) || 0;
    const yearly = parseFloat(document.getElementById('yearly').value) || 0;
    const years = parseFloat(document.getElementById('years').value) || 0;
    const rate = parseFloat(document.getElementById('rate').value) || 0;
    const taxRate = parseFloat(document.getElementById('tax-rate').value) || 0;
    const compoundValue = document.getElementById('compound').value;

    if (initial < 0 || monthly < 0 || yearly < 0 || years <= 0 || years > 100 || rate < 0 || taxRate < 0 || taxRate > 100) {
        alert('Please enter valid non-negative amounts, years (1–100), interest rate (≥ 0%), and tax rate (0–100%).');
        return;
    }

    const r_annual = rate / 100;
    const r_tax = taxRate / 100;
    const r_afterTax = r_annual * (1 - r_tax);
    const isContinuous = compoundValue === 'continuous';
    const n = isContinuous ? 0 : parseInt(compoundValue, 10);

    if (!isContinuous && (isNaN(n) || n <= 0)) {
        alert('Please select a valid compounding frequency.');
        return;
    }

    // Exact effective monthly compounding rate for any compounding frequency (1, 2, 4, 12, 365, continuous)
    const effMonthlyRate = isContinuous
        ? Math.exp(r_afterTax / 12) - 1
        : Math.pow(1 + r_afterTax / n, n / 12) - 1;

    const totalMonths = Math.round(years * 12);
    if (totalMonths < 1) {
        alert('Please enter a duration of at least 1 month.');
        return;
    }

    monthlyScheduleData = [];
    let currentBalance = initial;
    let totalPrincipal = initial;
    let totalInterest = 0;

    monthlyScheduleData.push({ year: 0, month: 0, principal: initial, deposit: 0, interest: 0, balance: initial });

    for (let month = 1; month <= totalMonths; month++) {
        let totalDepositsThisMonth = monthly;
        if (month % 12 === 0) totalDepositsThisMonth += yearly;

        currentBalance += totalDepositsThisMonth;
        totalPrincipal += totalDepositsThisMonth;

        const interestThisMonth = currentBalance * effMonthlyRate;
        currentBalance += interestThisMonth;
        totalInterest += interestThisMonth;

        monthlyScheduleData.push({
            year: Math.ceil(month / 12),
            month: month,
            principal: totalPrincipal,
            deposit: totalDepositsThisMonth,
            interest: interestThisMonth,
            balance: currentBalance
        });
    }

    // Update UI
    const resultYearsEl = document.getElementById('result-years');
    const totalValEl = document.getElementById('total-value');
    const totalDetailEl = document.getElementById('total-detail');
    const interestValEl = document.getElementById('interest-value');
    const contribValEl = document.getElementById('contributions-value');

    if (resultYearsEl) resultYearsEl.textContent = years;
    if (totalValEl) totalValEl.textContent = formatCurrency(currentBalance);
    if (totalDetailEl) totalDetailEl.textContent = `After ${taxRate.toFixed(1)}% tax`;
    if (interestValEl) interestValEl.textContent = formatCurrency(totalInterest);
    if (contribValEl) contribValEl.textContent = formatCurrency(totalPrincipal);

    const contPct = currentBalance > 0 ? Math.min(100, (totalPrincipal / currentBalance) * 100) : 0;
    const intPct = currentBalance > 0 ? Math.min(100, (totalInterest / currentBalance) * 100) : 0;

    const chartContrib = document.getElementById('chart-contributions');
    const chartContribPct = document.getElementById('chart-contributions-percent');
    const chartInt = document.getElementById('chart-interest');
    const chartIntPct = document.getElementById('chart-interest-percent');

    if (chartContrib) chartContrib.style.width = contPct + '%';
    if (chartContribPct) chartContribPct.textContent = contPct.toFixed(1) + '%';
    if (chartInt) chartInt.style.width = intPct + '%';
    if (chartIntPct) chartIntPct.textContent = intPct.toFixed(1) + '%';

    // Show Monthly by default
    displaySchedule('monthly', document.getElementById('view-monthly'));

    // Mobile: Scroll to results
    const resultsEl = document.getElementById('results');
    if (resultsEl && window.innerWidth < 968) {
        resultsEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

// --- SCHEDULE ---
function displaySchedule(viewType, button) {
    const tbody = document.getElementById('schedule-table-body');
    const thead = document.getElementById('schedule-header-row');
    if (!tbody || !thead) return;
    tbody.innerHTML = '';

    document.querySelectorAll('.schedule-controls button').forEach(btn => btn.classList.remove('active'));
    if (button) button.classList.add('active');

    if (!monthlyScheduleData.length) return;

    const rowsHtml = [];
    if (viewType === 'monthly') {
        thead.innerHTML = '<th>Year</th><th>Month</th><th>Deposit</th><th>Interest</th><th>Principal</th><th>Balance</th>';
        monthlyScheduleData.forEach(row => {
            if (row.month === 0) return;
            rowsHtml.push(`<tr>
                <td>${row.year}</td><td>${row.month % 12 || 12}</td>
                <td>${formatCurrency(row.deposit)}</td><td>${formatCurrency(row.interest)}</td>
                <td>${formatCurrency(row.principal)}</td><td>${formatCurrency(row.balance)}</td>
            </tr>`);
        });
    } else {
        thead.innerHTML = '<th>Year</th><th>Yearly Deposit</th><th>Yearly Interest</th><th>Total Principal</th><th>Balance</th>';
        const yrData = {};
        monthlyScheduleData.forEach(row => {
            if (row.month === 0) return;
            if (!yrData[row.year]) yrData[row.year] = { dep: 0, int: 0, prin: 0, bal: 0 };
            yrData[row.year].dep += row.deposit;
            yrData[row.year].int += row.interest;
            yrData[row.year].prin = row.principal;
            yrData[row.year].bal = row.balance;
        });
        for (const [yr, data] of Object.entries(yrData)) {
            rowsHtml.push(`<tr>
                <td>${yr}</td><td>${formatCurrency(data.dep)}</td><td>${formatCurrency(data.int)}</td>
                <td>${formatCurrency(data.prin)}</td><td>${formatCurrency(data.bal)}</td>
            </tr>`);
        }
    }
    tbody.innerHTML = rowsHtml.join('');
}

function downloadCSV() {
    if (!monthlyScheduleData.length) { alert('Calculate first!'); return; }
    let csv = 'Year,Month,Deposit,Interest,Principal,Balance\n';
    monthlyScheduleData.forEach(r => {
        if (r.month === 0) return;
        csv += `${r.year},${r.month % 12 || 12},${r.deposit.toFixed(2)},${r.interest.toFixed(2)},${r.principal.toFixed(2)},${r.balance.toFixed(2)}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'savings_schedule.csv';
    a.click();
    URL.revokeObjectURL(url);
}

function toggleFAQ(btn) {
    btn.classList.toggle('open');
    const ans = btn.nextElementSibling;
    if (ans) ans.classList.toggle('show');
}

document.addEventListener('DOMContentLoaded', calculateSavings);
