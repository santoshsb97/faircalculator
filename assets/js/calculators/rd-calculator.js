/* assets/js/calculators/rd-calculator.js */

document.addEventListener('DOMContentLoaded', () => {

    const monthlyInput = document.getElementById('monthly-deposit');
    const monthlySlider = document.getElementById('monthly-deposit-slider');
    const rateInput = document.getElementById('rd-rate');
    const tenureInput = document.getElementById('rd-tenure');
    const tenureType = document.getElementById('tenure-type');

    const maturityValueDisplay = document.getElementById('maturity-value');
    const investedAmountDisplay = document.getElementById('invested-amount');
    const interestEarnedDisplay = document.getElementById('interest-earned');

    const chartInvested = document.querySelector('.donut-invested');
    const chartInterest = document.querySelector('.donut-interest');
    const chartInvPct = document.getElementById('inv-pct');
    const chartIntPct = document.getElementById('int-pct');

    const currencyFormatter = new Intl.NumberFormat('en-IN', {
        style: 'currency', currency: 'INR', maximumFractionDigits: 0
    });

    function toShort(n) {
        if (n >= 1e7) return '₹' + (n / 1e7).toFixed(2) + ' Cr';
        if (n >= 1e5) return '₹' + (n / 1e5).toFixed(2) + ' L';
        return currencyFormatter.format(n);
    }

    if (monthlySlider && monthlyInput) {
        monthlySlider.addEventListener('input', (e) => {
            monthlyInput.value = e.target.value;
            syncSliderTrack(e.target);
            calculateRD();
        });
        monthlyInput.addEventListener('input', (e) => {
            const min = parseFloat(monthlySlider.min) || 0;
            const max = parseFloat(monthlySlider.max) || 100000;
            const v = parseFloat(e.target.value) || min;
            monthlySlider.value = Math.min(max, Math.max(min, v));
            syncSliderTrack(monthlySlider);
            calculateRD();
        });
    }

    function syncSliderTrack(slider) {
        const min = parseFloat(slider.min) || 0;
        const max = parseFloat(slider.max) || 100;
        const pct = Math.min(100, Math.max(0, ((slider.value - min) / (max - min)) * 100));
        slider.style.setProperty('--pct', pct + '%');
    }

    [rateInput, tenureInput].forEach(el => {
        if (el) el.addEventListener('input', calculateRD);
    });
    if (tenureType) tenureType.addEventListener('change', calculateRD);

    function calculateRD() {
        const monthly = parseFloat(monthlyInput ? monthlyInput.value : 0);
        const annualRate = parseFloat(rateInput ? rateInput.value : 0);
        let tenure = parseFloat(tenureInput ? tenureInput.value : 0);

        if (isNaN(monthly) || isNaN(annualRate) || isNaN(tenure) || monthly <= 0 || annualRate < 0 || tenure <= 0) {
            if (maturityValueDisplay) maturityValueDisplay.textContent = '₹0';
            if (investedAmountDisplay) investedAmountDisplay.textContent = '₹0';
            if (interestEarnedDisplay) interestEarnedDisplay.textContent = '₹0';
            updateDonut(0, 0, 0);
            return;
        }

        if (tenureType && tenureType.value === 'years') tenure *= 12;

        const i = annualRate / 100;
        const totalInvested = monthly * tenure;
        let maturityValue = 0;

        if (i > 0) {
            const r = i / 4; // quarterly rate
            const quarters = tenure / 3;
            maturityValue = monthly * ((Math.pow(1 + r, quarters) - 1) / (1 - Math.pow(1 + r, -1 / 3)));
        } else {
            maturityValue = totalInvested;
        }

        const totalInterest = Math.max(0, maturityValue - totalInvested);

        if (maturityValueDisplay) maturityValueDisplay.textContent = toShort(maturityValue);
        if (investedAmountDisplay) investedAmountDisplay.textContent = toShort(totalInvested);
        if (interestEarnedDisplay) interestEarnedDisplay.textContent = toShort(totalInterest);

        updateDonut(totalInvested, totalInterest, maturityValue);
    }

    function updateDonut(inv, ret, total) {
        const CIRC = 2 * Math.PI * 54;
        if (!chartInvested || !chartInterest || total <= 0) {
            if (chartInvested) chartInvested.setAttribute('stroke-dasharray', `0 ${CIRC}`);
            if (chartInterest) chartInterest.setAttribute('stroke-dasharray', `0 ${CIRC}`);
            if (chartInvPct) chartInvPct.textContent = '0%';
            if (chartIntPct) chartIntPct.textContent = '0%';
            return;
        }
        const invPct = inv / total;
        const retPct = ret / total;

        const invArc = invPct * CIRC;
        const retArc = retPct * CIRC;

        chartInvested.setAttribute('stroke-dasharray', `${invArc} ${CIRC - invArc}`);
        chartInterest.setAttribute('stroke-dasharray', `${retArc} ${CIRC - retArc}`);
        chartInterest.setAttribute('stroke-dashoffset', `${-invArc}`);

        if (chartInvPct) chartInvPct.textContent = (invPct * 100).toFixed(1) + '%';
        if (chartIntPct) chartIntPct.textContent = (retPct * 100).toFixed(1) + '%';
    }

    calculateRD();
    if (monthlySlider) syncSliderTrack(monthlySlider);
});
