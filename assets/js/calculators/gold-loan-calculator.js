/* gold-loan-calculator - Lazy Loaded JavaScript */

document.addEventListener('DOMContentLoaded', function () {
    const goldWeightInput = document.getElementById('goldWeight');
    const goldPuritySelect = document.getElementById('goldPurity');
    const goldPriceInput = document.getElementById('goldPrice');
    const ltvRatioSlider = document.getElementById('ltvRatio');
    const interestRateInput = document.getElementById('interestRate');
    const loanTermInput = document.getElementById('loanTerm');

    const ltvValueSpan = document.getElementById('ltvValue');
    const goldValueResult = document.getElementById('goldValueResult');
    const loanAmountResult = document.getElementById('loanAmountResult');
    const emiResult = document.getElementById('emiResult');
    const totalInterestResult = document.getElementById('totalInterestResult');

    const toggleButton = document.getElementById('toggleAmortizationButton');
    const exportButton = document.getElementById('exportCsvButton');
    const amortizationSection = document.getElementById('amortizationSection');
    const amortizationTableBody = document.getElementById('amortizationTableBody');

    const TROY_OUNCE_IN_GRAMS = 31.1035;
    let loanData = {};

    function formatCurrency(value) {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
    }

    function calculateLoan() {
        const weightGrams = parseFloat(goldWeightInput.value) || 0;
        const purityKarat = parseInt(goldPuritySelect.value, 10);
        const pricePerOunce = parseFloat(goldPriceInput.value) || 0;
        const ltvRatio = parseInt(ltvRatioSlider.value, 10);
        const annualInterestRate = parseFloat(interestRateInput.value) || 0;
        const termMonths = parseInt(loanTermInput.value, 10) || 0;

        if (ltvValueSpan) ltvValueSpan.textContent = ltvRatio + '%';

        if (weightGrams <= 0 || pricePerOunce <= 0 || termMonths <= 0 || annualInterestRate < 0) {
            if (goldValueResult) goldValueResult.textContent = formatCurrency(0);
            if (loanAmountResult) loanAmountResult.textContent = formatCurrency(0);
            if (emiResult) emiResult.textContent = formatCurrency(0);
            if (totalInterestResult) totalInterestResult.textContent = formatCurrency(0);
            loanData = {};
            if (amortizationTableBody) amortizationTableBody.innerHTML = '';
            return;
        }

        const cappedMonths = Math.min(600, termMonths);
        const purityDecimal = purityKarat / 24;
        const pureGoldGrams = weightGrams * purityDecimal;
        const pricePerGram = pricePerOunce / TROY_OUNCE_IN_GRAMS;
        const totalGoldValue = pureGoldGrams * pricePerGram;
        const principal = totalGoldValue * (ltvRatio / 100);

        let emi = 0, totalInterest = 0;
        const monthlyRate = annualInterestRate / 100 / 12;

        if (monthlyRate > 0) {
            const ratePower = Math.pow(1 + monthlyRate, cappedMonths);
            emi = principal * monthlyRate * ratePower / (ratePower - 1);
            totalInterest = (emi * cappedMonths) - principal;
        } else {
            emi = principal / cappedMonths;
            totalInterest = 0;
        }

        loanData = { principal, emi, termMonths: cappedMonths, monthlyRate };

        if (goldValueResult) goldValueResult.textContent = formatCurrency(totalGoldValue);
        if (loanAmountResult) loanAmountResult.textContent = formatCurrency(principal);
        if (emiResult) emiResult.textContent = formatCurrency(emi);
        if (totalInterestResult) totalInterestResult.textContent = formatCurrency(totalInterest);

        generateAmortizationSchedule();
    }

    function generateAmortizationSchedule() {
        if (!amortizationTableBody) return;
        const { principal, emi, termMonths, monthlyRate } = loanData;
        if (!principal) {
            amortizationTableBody.innerHTML = '';
            return;
        }

        let balance = principal;
        const rowsHtml = [];
        for (let i = 1; i <= termMonths; i++) {
            const interestPayment = balance * monthlyRate;
            const principalPayment = emi - interestPayment;
            balance -= principalPayment;
            rowsHtml.push(`<tr><td>${i}</td>
                <td>${formatCurrency(principalPayment)}</td>
                <td>${formatCurrency(interestPayment)}</td>
                <td>${formatCurrency(emi)}</td>
                <td>${formatCurrency(Math.max(0, balance))}</td></tr>`);
        }
        amortizationTableBody.innerHTML = rowsHtml.join('');
    }

    function exportToCsv() {
        if (!loanData.principal || !amortizationTableBody) return;
        let csv = 'Month,Principal,Interest,Payment,Balance\n';
        const rows = amortizationTableBody.querySelectorAll('tr');
        rows.forEach(row => {
            const cols = row.querySelectorAll('td');
            csv += Array.from(cols).map(c => c.textContent.replace(/[$,]/g, '')).join(',') + '\n';
        });
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.setAttribute('href', url);
        a.setAttribute('download', 'gold-loan-schedule.csv');
        a.click();
        window.URL.revokeObjectURL(url);
    }

    [goldWeightInput, goldPuritySelect, goldPriceInput, ltvRatioSlider, interestRateInput, loanTermInput].forEach(inp => {
        if (inp) inp.addEventListener('input', calculateLoan);
    });

    if (toggleButton && amortizationSection) {
        toggleButton.addEventListener('click', () => {
            const isHidden = amortizationSection.style.display !== 'block';
            amortizationSection.style.display = isHidden ? 'block' : 'none';
            toggleButton.textContent = isHidden ? 'Hide Amortization Schedule' : 'Show Amortization Schedule';
        });
    }

    if (exportButton) exportButton.addEventListener('click', exportToCsv);

    calculateLoan();
});
