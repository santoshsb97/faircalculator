/* leap-year-calculator - Lazy Loaded JavaScript */

document.addEventListener('DOMContentLoaded', () => {
    const tabCheck = document.getElementById('tabCheck');
    const tabList = document.getElementById('tabList');
    const checkMode = document.getElementById('checkMode');
    const rangeMode = document.getElementById('rangeMode');
    const btn = document.getElementById('calculateBtn');
    const txtYear = document.getElementById('txtYear');
    const startYear = document.getElementById('startYear');
    const endYear = document.getElementById('endYear');

    const resContainer = document.getElementById('resultContainer');
    const mainResult = document.getElementById('mainResult');
    const subResult = document.getElementById('subResult');
    const leapList = document.getElementById('leapList');

    let isRangeMode = false;

    const currentYear = new Date().getFullYear();
    if (txtYear) txtYear.value = currentYear;
    if (startYear) startYear.value = currentYear;
    if (endYear) endYear.value = currentYear + 20;

    if (tabCheck) {
        tabCheck.addEventListener('click', () => {
            tabCheck.classList.add('active');
            if (tabList) tabList.classList.remove('active');
            if (checkMode) checkMode.style.display = 'block';
            if (rangeMode) rangeMode.style.display = 'none';
            if (btn) btn.textContent = 'Check Leap Year';
            isRangeMode = false;
            if (resContainer) resContainer.style.display = 'none';
        });
    }

    if (tabList) {
        tabList.addEventListener('click', () => {
            tabList.classList.add('active');
            if (tabCheck) tabCheck.classList.remove('active');
            if (rangeMode) rangeMode.style.display = 'block';
            if (checkMode) checkMode.style.display = 'none';
            if (btn) btn.textContent = 'Find Leap Years';
            isRangeMode = true;
            if (resContainer) resContainer.style.display = 'none';
        });
    }

    function isLeap(y) {
        return (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
    }

    function calculate() {
        if (leapList) leapList.style.display = 'none';

        if (!isRangeMode) {
            const y = parseInt(txtYear.value, 10);
            if (isNaN(y)) {
                if (resContainer) resContainer.style.display = 'none';
                alert('Please enter a valid year.');
                return;
            }

            if (resContainer) resContainer.style.display = 'block';
            if (isLeap(y)) {
                mainResult.textContent = 'Yes';
                mainResult.style.color = '#16a34a';
                subResult.textContent = `${y} is a leap year (366 days).`;
            } else {
                mainResult.textContent = 'No';
                mainResult.style.color = '#dc2626';
                subResult.textContent = `${y} is not a leap year (365 days).`;
            }
        } else {
            const s = parseInt(startYear.value, 10);
            const e = parseInt(endYear.value, 10);
            if (isNaN(s) || isNaN(e) || s > e) {
                if (resContainer) resContainer.style.display = 'none';
                alert('Please enter a valid start and end year (start ≤ end).');
                return;
            }
            if (e - s > 10000) {
                if (resContainer) resContainer.style.display = 'none';
                alert('Please limit the year range to 10,000 years or less.');
                return;
            }

            if (resContainer) resContainer.style.display = 'block';
            let count = 0;
            const years = [];
            for (let i = s; i <= e; i++) {
                if (isLeap(i)) {
                    count++;
                    years.push(i);
                }
            }

            mainResult.textContent = count;
            mainResult.style.color = '#c2410c';
            subResult.textContent = `Leap years found between ${s} and ${e}.`;

            if (leapList) {
                leapList.style.display = 'block';
                leapList.innerHTML = years.join(', ') || 'None found.';
            }
        }

        if (resContainer && window.innerWidth < 768) {
            resContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }

    if (btn) btn.addEventListener('click', calculate);
});
