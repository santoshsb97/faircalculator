/* time-calculator - Lazy Loaded JavaScript */

document.addEventListener('DOMContentLoaded', () => {
    const startMonth = document.getElementById('startMonth');
    const startDay = document.getElementById('startDay');
    const startYear = document.getElementById('startYear');
    const startTime = document.getElementById('startTime');
    const opEl = document.getElementById('operation');
    const hrsEl = document.getElementById('durHours');
    const minEl = document.getElementById('durMinutes');
    const secEl = document.getElementById('durSeconds');
    const btn = document.getElementById('calculateBtn');
    const resContainer = document.getElementById('resultContainer');
    const resTime = document.getElementById('resultTime');
    const resDate = document.getElementById('resultDate');

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    function populateDropdowns() {
        if (!startYear || !startMonth || !startDay || !startTime) return;
        const now = new Date();
        const currentYear = now.getFullYear();

        for (let i = currentYear - 50; i <= currentYear + 50; i++) {
            const opt = new Option(i, i);
            if (i === currentYear) opt.selected = true;
            startYear.add(opt);
        }

        monthNames.forEach((m, idx) => {
            const opt = new Option(m, idx);
            if (idx === now.getMonth()) opt.selected = true;
            startMonth.add(opt);
        });

        updateDays();
        startDay.value = now.getDate();

        const h = String(now.getHours()).padStart(2, '0');
        const m = String(now.getMinutes()).padStart(2, '0');
        startTime.value = `${h}:${m}`;
    }

    function updateDays() {
        if (!startYear || !startMonth || !startDay) return;
        const year = parseInt(startYear.value, 10);
        const month = parseInt(startMonth.value, 10);
        const currentDay = parseInt(startDay.value, 10) || 1;
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        startDay.innerHTML = '';
        for (let i = 1; i <= daysInMonth; i++) {
            startDay.add(new Option(i, i));
        }
        startDay.value = currentDay <= daysInMonth ? currentDay : daysInMonth;
    }

    function calculateTime() {
        const timeParts = (startTime?.value || '00:00').split(':');
        const hStart = parseInt(timeParts[0], 10);
        const mStart = parseInt(timeParts[1], 10);

        if (isNaN(hStart) || isNaN(mStart)) {
            alert('Please enter a valid start time.');
            return;
        }

        const d = new Date(startYear.value, startMonth.value, startDay.value, hStart, mStart);
        if (isNaN(d.getTime())) {
            alert('Please enter valid start date/time.');
            return;
        }

        const h = hrsEl?.value.trim() === '' ? 0 : parseFloat(hrsEl.value);
        const m = minEl?.value.trim() === '' ? 0 : parseFloat(minEl.value);
        const s = secEl?.value.trim() === '' ? 0 : parseFloat(secEl.value);

        if (isNaN(h) || isNaN(m) || isNaN(s) || h < 0 || m < 0 || s < 0) {
            alert('Please enter valid non-negative duration numbers.');
            return;
        }

        const totalMs = (h * 3600 + m * 60 + s) * 1000;
        const newTimeMs = opEl.value === 'add' ? (d.getTime() + totalMs) : (d.getTime() - totalMs);
        const newDate = new Date(newTimeMs);

        if (resTime) resTime.textContent = newDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        if (resDate) resDate.textContent = newDate.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

        if (resContainer) {
            resContainer.style.display = 'block';
            if (window.innerWidth < 768) {
                resContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        }
    }

    if (startMonth) startMonth.addEventListener('change', updateDays);
    if (startYear) startYear.addEventListener('change', updateDays);
    if (btn) btn.addEventListener('click', calculateTime);

    populateDropdowns();
});
