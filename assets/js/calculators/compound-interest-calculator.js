/* compound-interest-calculator - Lazy Loaded JavaScript */

document.addEventListener('DOMContentLoaded', () => {
            // Inputs
            const calculateBtn = document.getElementById('calculateBtn');
            const principalInput = document.getElementById('principal');
            const rateInput = document.getElementById('rate');
            const yearsInput = document.getElementById('years');
            const compoundInput = document.getElementById('compound');
            const contributionInput = document.getElementById('contribution');
            const currencySelect = document.getElementById('currency');
            const exportBtn = document.getElementById('exportBtn');

            // Outputs
            const resultContainer = document.getElementById('resultContainer');
            const futureValueEl = document.getElementById('futureValue');
            const totalPrincipalEl = document.getElementById('totalPrincipal');
            const totalInterestEl = document.getElementById('totalInterest');
            const breakdownTable = document.getElementById('breakdownTable');

            // Chart Elements
            const donutChart = document.getElementById('donutChart');
            const donutPercent = document.getElementById('donutPercent');

            // Global variable to store calculation data for CSV export
            let exportData = [];


            // Helper: Format Money
            const formatMoney = (amount) => {
                const currency = currencySelect.value;
                const localeMap = { 'USD': 'en-US', 'EUR': 'de-DE', 'GBP': 'en-GB', 'INR': 'en-IN' };
                return new Intl.NumberFormat(localeMap[currency], {
                    style: 'currency',
                    currency: currency
                }).format(amount);
            };

            // --- CALCULATION FUNCTION ---
            function performCalculation() {
                const P = parseFloat(principalInput.value);
                const annualRate = parseFloat(rateInput.value) / 100;
                const years = parseFloat(yearsInput.value);
                const compoundsPerYear = parseFloat(compoundInput.value);
                const monthlyContribution = parseFloat(contributionInput.value) || 0;

                if (isNaN(P) || isNaN(annualRate) || isNaN(years) || isNaN(compoundsPerYear) ||
                    P < 0 || annualRate < 0 || years <= 0 || compoundsPerYear <= 0 || monthlyContribution < 0) {
                    alert('Please enter valid non-negative numbers (years and compounding frequency must be > 0).');
                    return;
                }

                // Logic Initialization
                let currentBalance = P;
                let totalInvested = P;
                exportData = []; // Clear old data
                const rowsHtml = [];

                const totalMonths = Math.max(1, Math.round(years * 12));
                const effectiveMonthlyRate = Math.pow(1 + annualRate / compoundsPerYear, compoundsPerYear / 12) - 1;

                // Loop per month
                for (let m = 1; m <= totalMonths; m++) {
                    const interestThisMonth = currentBalance * effectiveMonthlyRate;
                    currentBalance += interestThisMonth;

                    // Add Contribution
                    currentBalance += monthlyContribution;
                    totalInvested += monthlyContribution;

                    // Record Yearly Data (and final partial year if years is fractional)
                    if (m % 12 === 0 || m === totalMonths) {
                        const yearLabel = (m % 12 === 0) ? (m / 12) : parseFloat((m / 12).toFixed(2));
                        const totalInterestSoFar = currentBalance - totalInvested;

                        exportData.push({
                            year: yearLabel,
                            invested: totalInvested.toFixed(2),
                            interest: totalInterestSoFar.toFixed(2),
                            balance: currentBalance.toFixed(2)
                        });

                        rowsHtml.push(`
                        <tr>
                            <td>Year ${yearLabel}</td>
                            <td>${formatMoney(totalInvested)}</td>
                            <td>${formatMoney(totalInterestSoFar)}</td>
                            <td><strong>${formatMoney(currentBalance)}</strong></td>
                        </tr>
                    `);
                    }
                }
                breakdownTable.innerHTML = rowsHtml.join('');

                // --- UPDATE HERO & STATS ---
                const finalBalance = currentBalance;
                const finalInterest = finalBalance - totalInvested;

                futureValueEl.textContent = formatMoney(finalBalance);
                totalPrincipalEl.textContent = formatMoney(totalInvested);
                totalInterestEl.textContent = formatMoney(finalInterest);

                // --- UPDATE DONUT CHART ---
                let interestPercent = finalBalance > 0 ? (finalInterest / finalBalance) * 100 : 0;
                interestPercent = Math.max(0, Math.min(100, interestPercent));

                requestAnimationFrame(() => {
                    donutChart.style.setProperty('--p', `${interestPercent}%`);
                });
                donutPercent.textContent = `${interestPercent.toFixed(0)}% Interest`;

                resultContainer.style.display = 'block';

                if (window.innerWidth < 768) {
                    resultContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }
            }

            // --- CSV EXPORT FUNCTION ---
            function downloadCSV() {
                if (exportData.length === 0) {
                    alert("Please calculate a scenario first.");
                    return;
                }

                let csvContent = "Year,Total Invested,Total Interest,Total Balance\n";
                exportData.forEach(row => {
                    csvContent += `${row.year},${row.invested},${row.interest},${row.balance}\n`;
                });

                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.setAttribute("href", url);
                link.setAttribute("download", "compound_interest_schedule.csv");
                document.body.appendChild(link);

                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
            }

            // Listeners
            calculateBtn.addEventListener('click', performCalculation);
            exportBtn.addEventListener('click', downloadCSV);
        });