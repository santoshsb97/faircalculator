/* simple-interest-calculator - Lazy Loaded JavaScript */

document.addEventListener('DOMContentLoaded', () => {
            const calculateBtn = document.getElementById('calculateBtn');
            const resultContainer = document.getElementById('resultContainer');
            const errorBox = document.getElementById('errorBox');
            const donutChart = document.getElementById('donutChart');
            const donutText = document.getElementById('donutText');


            // Calculation Logic
            calculateBtn.addEventListener('click', () => {
                const P = parseFloat(document.getElementById('principal').value);
                const R = parseFloat(document.getElementById('rate').value);
                const T = parseFloat(document.getElementById('timeValue').value);
                const unit = document.getElementById('timeUnit').value;
                const currency = document.getElementById('currency').value;

                if (isNaN(P) || isNaN(R) || isNaN(T) || P <= 0 || R < 0 || T <= 0) {
                    errorBox.style.display = 'block';
                    resultContainer.style.display = 'none';
                    return;
                }
                errorBox.style.display = 'none';

                // Format helper
                const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: currency });

                // Calculate
                const timeInYears = unit === 'months' ? T / 12 : T;
                const totalInterest = (P * R * timeInYears) / 100;
                const totalAmount = P + totalInterest;

                // Update UI
                document.getElementById('totalAmount').innerText = formatter.format(totalAmount);
                document.getElementById('displayPrincipal').innerText = formatter.format(P);
                document.getElementById('interest').innerText = formatter.format(totalInterest);

                // Chart Animation
                let interestPercent = totalAmount > 0 ? (totalInterest / totalAmount) * 100 : 0;
                interestPercent = Math.max(0, Math.min(100, interestPercent));

                requestAnimationFrame(() => {
                    donutChart.style.setProperty('--p', `${interestPercent}%`);
                });
                donutText.innerText = `${interestPercent.toFixed(1)}%`;

                // Table Generation (cap at 1200 periods to prevent UI freeze)
                const tableBody = document.getElementById('breakdownTable');
                const loops = Math.min(1200, Math.ceil(T));
                const interestPerUnit = (P * R) / (unit === 'years' ? 100 : 1200);
                const rowsHtml = [];

                for (let i = 1; i <= loops; i++) {
                    let accInterest = interestPerUnit * i;
                    let label = `${unit === 'years' ? 'Year' : 'Month'} ${i}`;

                    if (i === loops && (T % 1 !== 0 || Math.ceil(T) > 1200)) {
                        accInterest = totalInterest;
                        label = 'End';
                    }

                    rowsHtml.push(`<tr>
                        <td>${label}</td>
                        <td>${formatter.format(P)}</td>
                        <td>${formatter.format(accInterest)}</td>
                        <td><strong>${formatter.format(P + accInterest)}</strong></td>
                    </tr>`);
                }
                tableBody.innerHTML = rowsHtml.join('');

                resultContainer.style.display = 'block';
                resultContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        });