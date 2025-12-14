// ========================================================================
//                     WIKI PAGE (v2.0 - Hierarchical)
// ========================================================================

// Wiki State Object (Similar to dataManagementState)
let wikiState = {
    currentHierarchy: 'category', // category, subcategory, project, group, flat
    selectedPage: null,
    currentTab: 'content', // content
    isEditMode: false,
    pages: [],
    lookups: {
        categories: [],
        subcategories: [],
        projects: [],
        groups: [],
        tags: [],
        buttonLabels: []
    },
    navWidth: 300,
    collapsed: {},
    searchQuery: ''
};

/**
 * Initialize Wiki Page
 */
function initializeWikiPage() {
    console.log('Initializing Wiki Page...');
    
    const container = document.getElementById('wiki-container');
    container.innerHTML = '<p>Loading wiki...</p>';
    
    // Load pages and lookups
    Promise.all([
        fetch('/api/wiki/pages').then(r => r.json()),
        fetch('/api/wiki/lookups').then(r => r.json())
    ])
    .then(([pages, lookups]) => {
        wikiState.pages = pages;
        wikiState.lookups = lookups;
        console.log('Wiki loaded:', { 
            pages: pages.length,
            categories: lookups.categories?.length,
            buttonLabels: lookups.buttonLabels?.length
        });
        renderWikiPage();
    })
    .catch(error => {
        console.error('Error loading wiki:', error);
        container.innerHTML = `
            <div style="padding: 20px;">
                <p style="color:red;">Error loading wiki: ${error.message}</p>
                <button onclick="initializeWikiPage()" class="save-button">Retry</button>
            </div>
        `;
    });
}
window.initializeWikiPage = initializeWikiPage;

/**
 * Render Wiki Page with 2-panel layout (Data page style)
 */
function renderWikiPage() {
    const container = document.getElementById('wiki-container');
    
    const html = `
        <div style="display: flex; height: calc(100vh - 120px); gap: 0;">
            <!-- Left Navigation Panel -->
            <div id="wiki-nav-panel" style="width: ${wikiState.navWidth}px; background-color: #f8f9fa; border-right: 1px solid #dee2e6; overflow-y: auto; flex-shrink: 0; display: flex; flex-direction: column;">
                ${renderWikiNavigationPanel()}
            </div>
            
            <!-- Right Content Area -->
            <div style="flex-grow: 1; display: flex; flex-direction: column; background: white; overflow: hidden;">
                ${renderWikiContentArea()}
            </div>
        </div>
    `;
    
    container.innerHTML = html;
}

/**
 * Render Wiki Navigation Panel (Left side)
 */
function renderWikiNavigationPanel() {
    const buttons = wikiState.lookups.buttonLabels || [];
    
    let html = `
        <!-- Top Buttons -->
        <div style="padding: 15px; border-bottom: 1px solid #dee2e6; background-color: white;">
            <div style="display: flex; gap: 5px; margin-bottom: 10px; flex-wrap: wrap;">
    `;
    
    // Render hierarchy buttons
    buttons.forEach(btn => {
        const isActive = wikiState.currentHierarchy === btn.hierarchy_type;
        html += `
            <button onclick="setWikiHierarchy('${btn.hierarchy_type}')" 
                    style="padding: 8px 12px; border: none; border-radius: 4px; cursor: pointer; font-size: 0.85em; background-color: ${isActive ? '#007bff' : '#6c757d'}; color: white;">
                ${btn.label}
            </button>
        `;
    });
    
    html += `
            </div>
            
            <!-- Add New Page Button -->
            <button onclick="openCreatePageModal()" class="save-button" style="width: 100%; margin: 0; padding: 8px;">
                <i class="fa-solid fa-plus"></i> New Page
            </button>
            
            <!-- Search Bar -->
            <input type="text" id="wiki-search" placeholder="Search pages..." 
                   value="${wikiState.searchQuery}"
                   oninput="setWikiSearch(this.value)"
                   style="width: 100%; margin-top: 10px; padding: 8px; border: 1px solid #ced4da; border-radius: 4px; font-size: 0.9em;">
        </div>
        
        <!-- Navigation Tree -->
        <div style="flex-grow: 1; overflow-y: auto; padding: 10px;">
            ${renderWikiNavigationTree()}
        </div>
    `;
    
    return html;
}

/**
 * Render Wiki Navigation Tree (Hierarchical like Data page)
 */
function renderWikiNavigationTree() {
    let pages = wikiState.pages.filter(p => !p.is_deleted && !p.is_archived);
    
    // Apply search filter
    if (wikiState.searchQuery) {
        pages = pages.filter(p => 
            p.title.toLowerCase().includes(wikiState.searchQuery.toLowerCase()) ||
            (p.content && p.content.toLowerCase().includes(wikiState.searchQuery.toLowerCase()))
        );
    }
    
    if (wikiState.currentHierarchy === 'category') {
        return renderWikiCategoryTree(pages);
    } else if (wikiState.currentHierarchy === 'subcategory') {
        return renderWikiSubcategoryTree(pages);
    } else if (wikiState.currentHierarchy === 'project') {
        return renderWikiProjectTree(pages);
    } else if (wikiState.currentHierarchy === 'group') {
        return renderWikiGroupTree(pages);
    } else { // flat
        return renderWikiFlat Continuing with the new wiki implementation - let me create the complete file:

<function_calls>
<invoke name="bash_tool">
<parameter name="command">wc -l /mnt/user-data/outputs/Synaapz_Clean/WIKI_NEW_IMPLEMENTATION.js 2>&1