/* assets/js/search.js */

document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) return;

    function detectRootPath() {
        if (typeof ROOT_PATH !== 'undefined') return ROOT_PATH;
        const p = window.location.pathname;
        if (p.includes('/calculators/') || p.includes('/legal/')) return '../../';
        if (p.includes('/categories/')) return '../';
        return '';
    }

    function escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, ch => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[ch]));
    }

    // Ensure a floating search dropdown exists right inside .header-search
    const headerSearch = searchInput.closest('.header-search') || searchInput.parentElement;
    if (headerSearch && getComputedStyle(headerSearch).position === 'static') {
        headerSearch.style.position = 'relative';
    }

    let dropdown = headerSearch ? headerSearch.querySelector('#searchResults') : null;
    let dropdownContent = dropdown ? dropdown.querySelector('#searchResultsContent') : null;

    if (!dropdown && headerSearch) {
        dropdown = document.createElement('div');
        dropdown.id = 'headerSearchDropdown';
        dropdown.className = 'search-dropdown';
        dropdown.style.display = 'none';
        dropdownContent = document.createElement('div');
        dropdownContent.className = 'search-dropdown-content';
        dropdown.appendChild(dropdownContent);
        headerSearch.appendChild(dropdown);
    } else if (dropdown) {
        dropdown.classList.add('search-dropdown');
        dropdown.removeAttribute('style');
        dropdown.style.display = 'none';
        if (dropdownContent) dropdownContent.removeAttribute('style');
    }

    if (!dropdown || !dropdownContent) return;

    const categoryAliases = {
        india: 'indian',
        date: 'date time',
        converter: 'unit converters'
    };

    function runSearch(rawValue) {
        const query = rawValue.toLowerCase().trim();
        const pathPrefix = detectRootPath();

        if (query.length === 0) {
            dropdown.style.display = 'none';
            dropdownContent.innerHTML = '';
            return;
        }

        dropdown.style.display = 'block';

        if (typeof calculatorsData === 'undefined' || !Array.isArray(calculatorsData)) {
            dropdownContent.innerHTML = '<div class="search-empty">Search index unavailable.</div>';
            return;
        }

        const filteredData = calculatorsData.filter(item => {
            const name = (item.name || '').toLowerCase();
            const cat = (item.category || '').toLowerCase();
            const type = (item.type || '').toLowerCase();
            const alias = categoryAliases[cat] || '';
            const desc = (item.desc || '').toLowerCase();
            return name.includes(query) || cat.includes(query) || type.includes(query) || alias.includes(query) || desc.includes(query);
        });

        dropdownContent.innerHTML = '';

        if (filteredData.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'search-empty';
            const p = document.createElement('p');
            p.appendChild(document.createTextNode('No tools found matching "'));
            const strong = document.createElement('strong');
            strong.textContent = rawValue;
            p.appendChild(strong);
            p.appendChild(document.createTextNode('"'));
            empty.appendChild(p);
            dropdownContent.appendChild(empty);
            return;
        }

        filteredData.slice(0, 12).forEach(tool => {
            const link = document.createElement('a');
            let linkUrl = tool.url || '';
            if (linkUrl && !linkUrl.startsWith('http') && !linkUrl.startsWith('../') && !linkUrl.startsWith('/')) {
                linkUrl = pathPrefix + linkUrl;
            }
            link.href = linkUrl;
            link.className = 'search-result-item';
            link.innerHTML = `
                <div class="search-result-icon"><i class="fas ${escapeHtml(tool.icon || 'fa-calculator')}"></i></div>
                <div class="search-result-body">
                    <div class="search-result-title">${escapeHtml(tool.name || '')}</div>
                    <div class="search-result-desc">${escapeHtml(tool.desc || '')}</div>
                </div>
                <span class="search-result-cat">${escapeHtml(tool.type === 'india' ? 'India / Finance' : (tool.category || ''))}</span>
            `;
            dropdownContent.appendChild(link);
        });
    }

    searchInput.addEventListener('input', (e) => runSearch(e.target.value));
    searchInput.addEventListener('focus', () => {
        if (searchInput.value.trim().length > 0) runSearch(searchInput.value);
    });
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            dropdown.style.display = 'none';
            searchInput.blur();
        }
    });

    document.addEventListener('click', (e) => {
        if (headerSearch && !headerSearch.contains(e.target)) {
            dropdown.style.display = 'none';
        }
    });

    // Support ?q=... from SearchAction JSON-LD schema
    const urlParams = new URLSearchParams(window.location.search);
    const initialQ = urlParams.get('q');
    if (initialQ && initialQ.trim().length > 0) {
        searchInput.value = initialQ;
        runSearch(initialQ);
    }
});
