/* absolute-value-equation-solver - Lazy Loaded JavaScript */

function evalLinearExpr(exprStr) {
    // Parses sums/differences of constant numbers and x terms, e.g. "3 + 2x - 1"
    const s = exprStr.replace(/\s+/g, '').toLowerCase();
    if (!s) return { x: 0, c: 0, valid: true };
    const tokens = s.match(/[+-]?(?:(?:\d+\.?\d*|\.\d+)(?:x)?|x)/g);
    if (!tokens || tokens.join('') !== s) return { x: 0, c: 0, valid: false };

    let x = 0, c = 0;
    for (const tok of tokens) {
        if (tok.endsWith('x')) {
            const numPart = tok.slice(0, -1);
            if (numPart === '' || numPart === '+') x += 1;
            else if (numPart === '-') x -= 1;
            else x += parseFloat(numPart);
        } else {
            c += parseFloat(tok);
        }
    }
    return { x, c, valid: !isNaN(x) && !isNaN(c) };
}

function parseAndSolve() {
    const eqEl = document.getElementById('eqInput');
    if (!eqEl) return;
    const input = eqEl.value.replace(/\s+/g, '');

    const parts = input.split('=');
    if (parts.length !== 2 || !parts[0] || !parts[1]) {
        alert('Please enter a valid equation with an equals sign (e.g. 2|x - 3| + 1 = 7).');
        return;
    }

    const left = parts[0];
    const rhsParsed = evalLinearExpr(parts[1]);
    if (!rhsParsed.valid || Math.abs(rhsParsed.x) > 1e-12) {
        alert('Right side must evaluate to a constant number (no variable x on the right side).');
        return;
    }
    const right = rhsParsed.c;

    const barStart = left.indexOf('|');
    const barEnd = left.lastIndexOf('|');
    if (barStart === -1 || barEnd === -1 || barStart === barEnd) {
        alert('Please use | bars | around the expression containing x.');
        return;
    }

    // Ensure there are only two | characters
    if (left.indexOf('|', barStart + 1) !== barEnd) {
        alert('Please enter an equation with a single absolute value term |...|. ');
        return;
    }

    const beforeBars = left.substring(0, barStart);
    const inside = left.substring(barStart + 1, barEnd);
    const afterBars = left.substring(barEnd + 1);

    // Parse inside |Bx + C|
    const insideParsed = evalLinearExpr(inside);
    if (!insideParsed.valid) {
        alert('Could not parse expression inside |...|. Use linear form like |2x - 3| or |3 + x|.');
        return;
    }
    const termB = insideParsed.x;
    const termC = insideParsed.c;

    // Parse outside: beforeBars (could be "2", "-3", "5+2", "5-") and afterBars (e.g. "+4-1")
    let termA = 1;
    let termD = 0;

    if (afterBars.length > 0) {
        const afterParsed = evalLinearExpr(afterBars);
        if (!afterParsed.valid || Math.abs(afterParsed.x) > 1e-12) {
            alert('Terms outside |...| must be constants (e.g. 2|x - 3| + 4 = 10).');
            return;
        }
        termD += afterParsed.c;
    }

    if (beforeBars.length > 0) {
        // Support forms like "2", "-", "+", "5+2", "5-"
        const cleanBefore = beforeBars.endsWith('*') ? beforeBars.slice(0, -1) : beforeBars;
        const m = cleanBefore.match(/^(.*?)([+-]?(?:\d+\.?\d*|\.\d+)?)$/);
        if (cleanBefore === '+') {
            termA = 1;
        } else if (cleanBefore === '-') {
            termA = -1;
        } else if (/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(cleanBefore)) {
            termA = parseFloat(cleanBefore);
        } else if (m && m[1]) {
            const prefixParsed = evalLinearExpr(m[1]);
            if (!prefixParsed.valid || Math.abs(prefixParsed.x) > 1e-12) {
                alert('Could not parse multiplier before |...|.');
                return;
            }
            termD += prefixParsed.c;
            if (m[2] === '+' || m[2] === '') termA = 1;
            else if (m[2] === '-') termA = -1;
            else termA = parseFloat(m[2]);
        } else {
            alert('Could not parse multiplier before |...|.');
            return;
        }
    }

    if (isNaN(termA) || isNaN(termB) || isNaN(termC) || isNaN(termD)) {
        alert('Invalid numeric values in equation.');
        return;
    }

    solveLogic(termA, termB, termC, termD, right);
}

function solveLogic(A, B, C, D, E) {
    let stepsHtml = '';
    let resultText = '';
    const eps = 1e-12;

    const opD = D >= 0 ? '+ ' : '- ';
    const opC = C >= 0 ? '+ ' : '- ';
    const absD = Math.abs(D);
    const absC = Math.abs(C);

    stepsHtml += `<div class="step-block"><span class="step-head">1. Original Equation</span>
        <div class="step-math">${A}|${B}x ${opC}${absC}| ${opD}${absD} = ${E}</div></div>`;

    const newRight = E - D;
    stepsHtml += `<div class="step-block"><span class="step-head">2. Isolate Absolute Value Term</span>
        <div class="step-math">Subtract ${D} from both sides:</div>
        <div class="step-math">${A}|${B}x ${opC}${absC}| = ${E} - ${D} = ${newRight}</div></div>`;

    if (Math.abs(A) < eps) {
        if (Math.abs(newRight) < eps) {
            resultText = 'All Real Numbers (Infinite Solutions)';
            stepsHtml += `<div class="step-block"><span class="step-head">3. Zero Multiplier</span>
                <div class="step-math">0 = 0, which is always true for any x.</div></div>`;
        } else {
            resultText = 'No Solution';
            stepsHtml += `<div class="step-block" style="border-left-color:#ef4444;"><span class="step-head" style="color:#ef4444;">3. Zero Multiplier</span>
                <div class="step-math">0 = ${newRight}, which is impossible.</div></div>`;
        }
    } else {
        let isolatedVal = newRight / A;
        if (Math.abs(isolatedVal) < eps) isolatedVal = 0;

        if (A !== 1) {
            stepsHtml += `<div class="step-block"><span class="step-head">3. Divide by Multiplier (${A})</span>
                <div class="step-math">|${B}x ${opC}${absC}| = ${newRight} / ${A} = ${parseFloat(isolatedVal.toFixed(6))}</div></div>`;
        }

        if (isolatedVal < 0) {
            resultText = 'No Solution';
            stepsHtml += `<div class="step-block" style="border-left-color:#ef4444;"><span class="step-head" style="color:#ef4444;">Result</span>
                <div class="step-math">Absolute value cannot be negative (${parseFloat(isolatedVal.toFixed(6))} &lt; 0).</div></div>`;
        } else if (Math.abs(B) < eps) {
            // B = 0 -> |C| = isolatedVal
            if (Math.abs(Math.abs(C) - isolatedVal) < 1e-9) {
                resultText = 'All Real Numbers (Infinite Solutions)';
                stepsHtml += `<div class="step-block"><span class="step-head">4. Constant Inside Bars</span>
                    <div class="step-math">|${C}| = ${isolatedVal} holds true for all real x.</div></div>`;
            } else {
                resultText = 'No Solution';
                stepsHtml += `<div class="step-block" style="border-left-color:#ef4444;"><span class="step-head" style="color:#ef4444;">4. Constant Inside Bars</span>
                    <div class="step-math">|${C}| = ${Math.abs(C)} &ne; ${isolatedVal}. No solution.</div></div>`;
            }
        } else if (isolatedVal === 0) {
            const x = parseFloat((-C / B).toFixed(4));
            resultText = `x = ${x}`;
            stepsHtml += `<div class="step-block"><span class="step-head">4. Solve Single Case</span>
                <div class="step-math">${B}x ${opC}${absC} = 0 &rarr; x = ${x}</div></div>`;
        } else {
            const x1 = parseFloat(((isolatedVal - C) / B).toFixed(4));
            const x2 = parseFloat(((-isolatedVal - C) / B).toFixed(4));
            resultText = `x = ${x1}, x = ${x2}`;

            stepsHtml += `<div class="step-block"><span class="step-head">4. Split into Two Cases</span>
                <div class="step-math"><strong>Case 1:</strong> ${B}x ${opC}${absC} = ${parseFloat(isolatedVal.toFixed(6))}</div>
                <div class="step-math"><strong>Case 2:</strong> ${B}x ${opC}${absC} = ${parseFloat((-isolatedVal).toFixed(6))}</div></div>`;

            stepsHtml += `<div class="step-block"><span class="step-head">5. Solve Case 1</span>
                <div class="step-math">${B}x = ${parseFloat((isolatedVal - C).toFixed(6))} &rarr; <strong>x = ${x1}</strong></div></div>`;

            stepsHtml += `<div class="step-block"><span class="step-head">6. Solve Case 2</span>
                <div class="step-math">${B}x = ${parseFloat((-isolatedVal - C).toFixed(6))} &rarr; <strong>x = ${x2}</strong></div></div>`;
        }
    }

    const finalRes = document.getElementById('finalRes');
    const stepsArea = document.getElementById('stepsArea');
    const resultArea = document.getElementById('resultArea');
    if (finalRes) finalRes.innerText = resultText;
    if (stepsArea) stepsArea.innerHTML = stepsHtml;
    if (resultArea) {
        resultArea.style.display = 'block';
        if (window.innerWidth < 768) {
            resultArea.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }
}

function toggleFAQ(el) {
    const ans = el.nextElementSibling;
    if (!ans) return;
    ans.classList.toggle('open');
    const span = el.querySelector('span');
    if (span) span.innerText = ans.classList.contains('open') ? '▲' : '▼';
}
