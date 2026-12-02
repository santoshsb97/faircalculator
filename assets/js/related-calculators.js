/* assets/js/related-calculators.js */

document.addEventListener('DOMContentLoaded', function () {
    const relatedContainer = document.getElementById('related-calculators');
    if (!relatedContainer || relatedContainer.dataset.curated === 'true') return;

    if (typeof calculatorsData === 'undefined' || !Array.isArray(calculatorsData)) {
        return;
    }

    const currentPath = window.location.pathname;
    const pathSegments = currentPath.split('/').filter(s => s.length > 0);
    if (pathSegments.length === 0) return;

    let currentFolder = '';
    if (pathSegments[pathSegments.length - 1].toLowerCase() === 'index.html') {
        if (pathSegments.length < 2) return;
        currentFolder = pathSegments[pathSegments.length - 2];
    } else {
        currentFolder = pathSegments[pathSegments.length - 1];
    }
    if (!currentFolder) return;

    // Exact slug match (prevents 'age-calculator' matching 'mortgage-calculator')
    const currentCalc = calculatorsData.find(c => {
        const slug = (c.url || '').replace(/\/+$/, '').split('/').pop();
        return slug === currentFolder;
    });

    if (!currentCalc) return;

    const category = currentCalc.category;
    let related = calculatorsData.filter(c =>
        c.category === category &&
        c.name !== currentCalc.name
    );

    // If a small category (e.g. Health with 2 tools) has fewer than 4, keep category tools first
    // Unbiased Fisher-Yates shuffle
    for (let i = related.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [related[i], related[j]] = [related[j], related[i]];
    }

    const selected = related.slice(0, 4);
    if (selected.length === 0) return;

    const rootPrefix = (typeof ROOT_PATH !== 'undefined') ? ROOT_PATH : '../../';

    let html = `
        <div class="container related-section">
            <div class="section-header">
                <h3><i class="fas fa-th-large" style="margin-right:8px; color:var(--primary);"></i> Related Calculators</h3>
            </div>
            <div class="grid">
    `;

    selected.forEach(calc => {
        const infoUrl = (calc.url || '').replace(/^\/+/, '').replace(/\/+$/, '');
        html += `
            <a href="${rootPrefix}${infoUrl}" class="card">
                <h3><i class="fas ${calc.icon || 'fa-calculator'}"></i> ${calc.name || ''}</h3>
                <p>${calc.desc || ''}</p>
            </a>
        `;
    });

    html += `
            </div>
        </div>
    `;

    relatedContainer.innerHTML = html;
});
