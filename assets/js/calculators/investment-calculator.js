/* investment-calculator - Lazy Loaded JavaScript */

document.addEventListener('DOMContentLoaded', () => {
            // Inputs
            const calculateBtn = document.getElementById('calculateBtn');
            const initialInput = document.getElementById('initialInvestment');
            const rateInput = document.getElementById('returnRate');
            const yearsInput = document.getElementById('investmentYears');
            const contribAmountInput = document.getElementById('contribAmount');
            const contribFreqInput = document.getElementById('contribFreq');
            const currencySelect = document.getElementById('currency');

            // Outputs
            const resultContainer = document.getElementById('resultContainer');
            const finalValueEl = document.getElementById('finalValue');
            const totalContribEl = document.getElementById('totalContributions');
            const totalReturnsEl = document.getElementById('totalReturns');
            const breakdownTable = document.getElementById('breakdownTable');
            const growthChart = document.getElementById('growthChart');


            // Format Helper
            const formatMoney = (amount) => {
                const currency = currencySelect.value;
                const localeMap = { 'USD': 'en-US', 'EUR': 'de-DE', 'GBP': 'en-GB', 'INR': 'en-IN' };
                return new Intl.NumberFormat(localeMap[currency], {
                    style: 'currency',
                    currency: currency
                }).format(amount);
            };

            calculateBtn.addEventListener('click', () => {
                const initial = initialInput.value.trim() === '' ? 0 : parseFloat(initialInput.value);
                const rate = parseFloat(rateInput.value) / 100;
                const years = parseFloat(yearsInput.value);
                const contribAmount = contribAmountInput.value.trim() === '' ? 0 : parseFloat(contribAmountInput.value);
                const frequency = contribFreqInput.value;

                if (isNaN(initial) || isNaN(rate) || isNaN(years) || isNaN(contribAmount) ||
                    initial < 0 || rate < 0 || years <= 0 || contribAmount < 0) {
                    alert('Please enter valid non-negative numbers and years > 0.');
                    return;
                }

                // --- CALCULATION LOGIC ---
                let currentBalance = initial;
                let totalInvested = initial;
                let chartData = [];
                const rowsHtml = [];

                breakdownTable.innerHTML = '';
                growthChart.innerHTML = '';

                const totalMonths = Math.max(1, Math.round(years * 12));
                const monthlyRate = rate / 12;

                // Loop Month by Month
                for (let m = 1; m <= totalMonths; m++) {
                    const interest = currentBalance * monthlyRate;
                    currentBalance += interest;

                    let amountToAdd = 0;
                    if (frequency === 'monthly') {
                        amountToAdd = contribAmount;
                    } else if (frequency === 'quarterly') {
                        if (m % 3 === 0) amountToAdd = contribAmount;
                    } else if (frequency === 'annually') {
                        if (m % 12 === 0) amountToAdd = contribAmount;
                    } else if (frequency === 'weekly') {
                        amountToAdd = (contribAmount * 52) / 12;
                    }

                    currentBalance += amountToAdd;
                    totalInvested += amountToAdd;

                    // Record Yearly Data (and final partial year if fractional)
                    if (m % 12 === 0 || m === totalMonths) {
                        const yearLabel = (m % 12 === 0) ? (m / 12) : parseFloat((m / 12).toFixed(2));
                        const totalProfit = currentBalance - totalInvested;

                        rowsHtml.push(`
                        <tr>
                            <td>Year ${yearLabel}</td>
                            <td>${formatMoney(totalInvested)}</td>
                            <td>${formatMoney(totalProfit)}</td>
                            <td><strong>${formatMoney(currentBalance)}</strong></td>
                        </tr>
                    `);

                        chartData.push({ year: yearLabel, invested: totalInvested, profit: totalProfit, total: currentBalance });
                    }
                }
                breakdownTable.innerHTML = rowsHtml.join('');

                // --- RESULTS ---
                const finalProfit = currentBalance - totalInvested;

                finalValueEl.textContent = formatMoney(currentBalance);
                totalContribEl.textContent = formatMoney(totalInvested);
                totalReturnsEl.textContent = formatMoney(finalProfit);

                // --- DRAW CHART ---
                const maxVal = chartData.length ? chartData[chartData.length - 1].total : 0;

                chartData.forEach(data => {
                    const heightPercent = maxVal > 0 ? (data.total / maxVal) * 100 : 0;
                    const profitHeightPercent = data.total > 0 ? Math.max(0, (data.profit / data.total) * 100) : 0;

                    const bar = document.createElement('div');
                    bar.className = 'chart-bar';
                    bar.style.height = `${heightPercent}%`;
                    bar.title = `Year ${data.year}: ${formatMoney(data.total)}`;

                    const profitDiv = document.createElement('div');
                    profitDiv.className = 'bar-interest';
                    profitDiv.style.height = `${profitHeightPercent}%`;

                    bar.appendChild(profitDiv);
                    growthChart.appendChild(bar);
                });

                resultContainer.style.display = 'block';

                if (window.innerWidth < 768) {
                    resultContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }
            });
        });