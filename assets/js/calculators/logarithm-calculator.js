/* logarithm-calculator - Lazy Loaded JavaScript */

function setBase(val, btnEl) {
    const inp = document.getElementById('inpBase');
    const btns = document.querySelectorAll('.q-btn');
    btns.forEach(b => b.classList.remove('active'));
    const ev = typeof event !== 'undefined' ? event : null;
    const targetBtn = btnEl || (ev && ev.target ? ev.target.closest('.q-btn') : null);
    if (targetBtn) targetBtn.classList.add('active');

    if (val === 'e') {
        inp.value = Math.E.toFixed(9);
        inp.setAttribute('data-mode', 'ln');
    } else if (val === '') {
        inp.value = '';
        inp.removeAttribute('data-mode');
        inp.focus();
    } else {
        inp.value = val;
        inp.removeAttribute('data-mode');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const inpBase = document.getElementById('inpBase');
    if (inpBase) {
        inpBase.addEventListener('input', () => inpBase.removeAttribute('data-mode'));
    }
    ['inpBase', 'inpNum'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('keypress', (e) => { if (e.key === 'Enter') calcLog(); });
    });
});

function calcLog() {
    const inpBase = document.getElementById('inpBase');
    const b = parseFloat(inpBase.value);
    const x = parseFloat(document.getElementById('inpNum').value);
    const isLn = inpBase.getAttribute('data-mode') === 'ln' || Math.abs(b - Math.E) < 1e-6;

    if (isNaN(b) || isNaN(x)) { alert('Please enter valid numbers.'); return; }
    if (b <= 0 || b === 1) { alert('Base must be > 0 and not equal to 1.'); return; }
    if (x <= 0) { alert('Number (x) must be > 0.'); return; }

    // Use exact Math.log(x) for natural log, change-of-base otherwise
    const res = isLn ? Math.log(x) : Math.log(x) / Math.log(b);
    const displayRes = Number.isInteger(res) ? res : parseFloat(res.toFixed(6));

    let eqHTML = '';
    let stepHTML = '';

    if (isLn) {
        eqHTML = `ln(${x}) = ${displayRes}`;
        stepHTML = `We solve for y: <em>e</em><sup>y</sup> = ${x}.<br>The natural logarithm is approx <strong>${displayRes}</strong>.`;
    } else {
        eqHTML = `log<sub>${b}</sub>(${x}) = ${displayRes}`;
        stepHTML = `We solve for y: ${b}<sup>y</sup> = ${x}.<br>The power is approx <strong>${displayRes}</strong>.`;
    }

    document.getElementById('finalRes').innerText = displayRes;
    document.getElementById('resEq').innerHTML = eqHTML;
    document.getElementById('stepExpl').innerHTML = stepHTML;
    document.getElementById('resultArea').style.display = 'block';

    if (window.innerWidth < 768) {
        document.getElementById('resultArea').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

function toggleFAQ(el) {
    const ans = el.nextElementSibling;
    if (!ans) return;
    ans.classList.toggle('open');
    const icon = el.querySelector('span');
    if (icon) icon.innerText = ans.classList.contains('open') ? '▲' : '▼';
}
