/* system-of-equations-solver - Lazy Loaded JavaScript */

function parseLinearSide(sideStr) {
    const s = sideStr.replace(/\s+/g, '').toLowerCase();
    if (!s) return null;
    const tokens = s.match(/[+-]?(?:(?:\d+\.?\d*|\.\d+)[xy]?|[xy])/g);
    if (!tokens || tokens.join('') !== s) return null;

    let x = 0, y = 0, c = 0;
    for (const tok of tokens) {
        if (tok.endsWith('x')) {
            const num = tok.slice(0, -1);
            x += (num === '' || num === '+') ? 1 : (num === '-' ? -1 : parseFloat(num));
        } else if (tok.endsWith('y')) {
            const num = tok.slice(0, -1);
            y += (num === '' || num === '+') ? 1 : (num === '-' ? -1 : parseFloat(num));
        } else {
            c += parseFloat(tok);
        }
    }
    if (isNaN(x) || isNaN(y) || isNaN(c)) return null;
    return { x, y, c };
}

function parseLinearStr(str) {
    const cleaned = str.replace(/\s+/g, '').toLowerCase();
    const parts = cleaned.split('=');
    if (parts.length !== 2) return null;
    const lhs = parseLinearSide(parts[0]);
    const rhs = parseLinearSide(parts[1]);
    if (!lhs || !rhs) return null;

    // Normalize to ax + by = c
    return {
        a: lhs.x - rhs.x,
        b: lhs.y - rhs.y,
        c: rhs.c - lhs.c
    };
}

function fmtEq(a, b, c) {
    let xPart = (a === 1 ? 'x' : (a === -1 ? '-x' : parseFloat(a.toFixed(4)) + 'x'));
    if (Math.abs(a) < 1e-9) xPart = '';
    let yPart = '';
    if (Math.abs(b) >= 1e-9) {
        let sign = b < 0 ? ' - ' : ' + ';
        if (xPart === '' && b < 0) sign = '-';
        if (xPart === '' && b > 0) sign = '';
        const absB = parseFloat(Math.abs(b).toFixed(4));
        yPart = sign + (absB === 1 ? 'y' : absB + 'y');
    }
    if (!xPart && !yPart) return `0 = ${parseFloat(c.toFixed(4))}`;
    return `${xPart}${yPart} = ${parseFloat(c.toFixed(4))}`;
}

function processEquations() {
    const eq1El = document.getElementById('eq1');
    const eq2El = document.getElementById('eq2');
    if (!eq1El || !eq2El) return;

    const p1 = parseLinearStr(eq1El.value);
    const p2 = parseLinearStr(eq2El.value);
    if (!p1 || !p2) {
        alert("Could not parse equations. Please use linear format like '2x + 3y = 6' or 'y = 2x + 3'.");
        return;
    }
    solveDetailed(p1.a, p1.b, p1.c, p2.a, p2.b, p2.c);
}

function solveDetailed(a1, b1, c1, a2, b2, c2) {
    const eps = 1e-9;
    const D = (a1 * b2) - (a2 * b1);
    const Dx = (c1 * b2) - (c2 * b1);
    const Dy = (a1 * c2) - (a2 * c1);
    let x, y, resultText, html = '';

    const eq1ZeroZero = Math.abs(a1) < eps && Math.abs(b1) < eps;
    const eq2ZeroZero = Math.abs(a2) < eps && Math.abs(b2) < eps;

    if ((eq1ZeroZero && Math.abs(c1) >= eps) || (eq2ZeroZero && Math.abs(c2) >= eps)) {
        resultText = 'No Solution';
        html += `<div class="step-block"><span class="step-title">Result</span><div>An equation reduces to an inconsistent statement (0 = non-zero). No solution.</div></div>`;
    } else if (Math.abs(D) < eps) {
        if (Math.abs(Dx) < eps && Math.abs(Dy) < eps) {
            // Check whether one is 0=0 and the other is a valid line (infinite) or identical lines (infinite)
            resultText = 'Infinite Solutions';
            html += `<div class="step-block"><span class="step-title">Result</span><div>The equations are dependent (same line). Infinite solutions.</div></div>`;
        } else {
            resultText = 'No Solution';
            html += `<div class="step-block"><span class="step-title">Result</span><div>The lines are parallel. No solution.</div></div>`;
        }
    } else {
        x = parseFloat((Dx / D).toFixed(4));
        y = parseFloat((Dy / D).toFixed(4));
        resultText = `x = ${x}, y = ${y}`;
        html += `<div class="step-block"><span class="step-title">Step 1: Standard Form Equations</span>
            <div class="step-math">(1) ${fmtEq(a1, b1, c1)}</div>
            <div class="step-math">(2) ${fmtEq(a2, b2, c2)}</div></div>`;

        if (Math.abs(a1) < eps || Math.abs(a2) < eps) {
            html += `<div class="step-block"><span class="step-title">Step 2: Solve Directly</span><div>One equation has zero x-coefficient. Solving directly by substitution.</div></div>`;
        } else {
            html += `<div class="step-block"><span class="step-title">Step 2: Eliminate X</span>
                <div>Multiply (1) by ${parseFloat(a2.toFixed(4))} and (2) by ${parseFloat(a1.toFixed(4))}:</div>
                <div class="step-math">${fmtEq(a1 * a2, b1 * a2, c1 * a2)}</div>
                <div class="step-math">${fmtEq(a2 * a1, b2 * a1, c2 * a1)}</div></div>`;
            const nB = (b1 * a2) - (b2 * a1);
            const nC = (c1 * a2) - (c2 * a1);
            html += `<div class="step-block"><span class="step-title">Step 3: Subtract</span>
                <div class="step-math">${parseFloat(nB.toFixed(4))}y = ${parseFloat(nC.toFixed(4))}</div>
                <div class="step-math"><strong>y = ${y}</strong></div></div>`;
        }
        html += `<div class="step-block"><span class="step-title">Step 4: Find X</span>
            <div>Substitute y = ${y} back:</div>
            <div class="step-math"><strong>x = ${x}</strong></div></div>`;
    }

    const finalRes = document.getElementById('finalRes');
    const stepsOutput = document.getElementById('stepsOutput');
    const resultArea = document.getElementById('resultArea');
    if (finalRes) finalRes.innerText = resultText;
    if (stepsOutput) stepsOutput.innerHTML = html;
    if (resultArea) {
        resultArea.style.display = 'block';
        if (window.innerWidth < 768) resultArea.scrollIntoView({ behavior: 'smooth' });
    }
    drawModernGraph(a1, b1, c1, a2, b2, c2, x, y, Math.abs(D) < eps);
}

function drawModernGraph(a1, b1, c1, a2, b2, c2, solX, solY, isParallel) {
    const canvas = document.getElementById('linearGraph');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    const w = rect.width;
    const h = rect.height;
    ctx.clearRect(0, 0, w, h);

    let range = 10;
    if (!isParallel && typeof solX === 'number' && !isNaN(solX) && !isNaN(solY)) {
        range = Math.max(10, Math.abs(solX) * 1.5, Math.abs(solY) * 1.5);
    }
    const pad = 40;
    const mapX = (v) => pad + ((v + range) / (2 * range)) * (w - 2 * pad);
    const mapY = (v) => h - (pad + ((v + range) / (2 * range)) * (h - 2 * pad));

    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    const step = Math.max(1, Math.round(range / 5));
    for (let i = -Math.floor(range); i <= range; i += step) {
        ctx.beginPath(); ctx.moveTo(mapX(i), 0); ctx.lineTo(mapX(i), h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, mapY(i)); ctx.lineTo(w, mapY(i)); ctx.stroke();
    }
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(mapX(0), 0); ctx.lineTo(mapX(0), h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, mapY(0)); ctx.lineTo(w, mapY(0)); ctx.stroke();

    function drawLine(a, b, c, col) {
        if (Math.abs(a) < 1e-9 && Math.abs(b) < 1e-9) return;
        ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath();
        if (Math.abs(b) < 1e-9) {
            const x = c / a;
            ctx.moveTo(mapX(x), 0); ctx.lineTo(mapX(x), h);
        } else {
            ctx.moveTo(mapX(-range), mapY((c + a * range) / b));
            ctx.lineTo(mapX(range), mapY((c - a * range) / b));
        }
        ctx.stroke();
    }
    drawLine(a1, b1, c1, '#1a73e8');
    drawLine(a2, b2, c2, '#d93025');

    if (!isParallel && typeof solX === 'number' && !isNaN(solX) && !isNaN(solY)) {
        ctx.fillStyle = '#0f9d58';
        ctx.beginPath();
        ctx.arc(mapX(solX), mapY(solY), 6, 0, 2 * Math.PI);
        ctx.fill();
    }
}

function toggleFAQ(el) {
    const ans = el.nextElementSibling;
    if (!ans) return;
    const span = el.querySelector('span');
    ans.classList.toggle('show');
    if (span) span.innerText = ans.classList.contains('show') ? '-' : '+';
}
