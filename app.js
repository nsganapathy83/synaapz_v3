// app.js - Version 2.1 - Wiki Implementation

console.log('🚀 Synaapz v2.3 LOADED - Modern Editor Active');

// ========================================================================
//                    IMMEDIATE DARK MODE APPLICATION
// ========================================================================
// Apply dark mode IMMEDIATELY to avoid white flash
(function() {
    try {
        // Sync check from database
        fetch('/api/preferences/dark_mode')
            .then(r => r.json())
            .then(data => {
                if (data && data.value) {
                    let isDark = false;
                    try {
                        isDark = JSON.parse(data.value);
                    } catch {
                        isDark = data.value;
                    }
                    if (isDark === true || isDark === 'true' || isDark === '1' || isDark === 1) {
                        document.documentElement.classList.add('dark-mode');
                        document.body.classList.add('dark-mode');
                        console.log('[Dark Mode] ✓ Applied immediately from database');
                    } else {
                        console.log('[Dark Mode] Not enabled');
                    }
                }
            })
            .catch(err => console.log('[Dark Mode] Early fetch failed:', err));
    } catch (err) {
        console.log('[Dark Mode] Immediate init error:', err);
    }
})();

// ========================================================================
//                    GLOBAL NOTIFICATION SYSTEM
// ========================================================================

/**
 * Show a notification message (replaces alert/confirm popups)
 * @param {string} message - The message to display
 * @param {string} type - 'success', 'error', 'info', 'warning'
 * @param {number} duration - Duration in ms (default 4000, 0 for permanent)
 */
function showNotification(message, type = 'info', duration = 4000) {
    const container = document.getElementById('notification-container');
    if (!container) return;
    
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        background: ${getNotificationColor(type)};
        color: white;
        padding: 16px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 14px;
        font-weight: 500;
        animation: slideIn 0.3s ease-out;
        cursor: pointer;
        min-width: 300px;
        max-width: 400px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    `;
    
    // Add icon based on type
    const icon = getNotificationIcon(type);
    notification.innerHTML = `
        <i class="${icon}" style="font-size: 18px; flex-shrink: 0;"></i>
        <span style="flex: 1;">${message}</span>
        <i class="fa-solid fa-times" style="font-size: 14px; opacity: 0.8; flex-shrink: 0;"></i>
    `;
    
    // Add to container
    container.appendChild(notification);
    
    // Auto-remove after duration (if not permanent)
    if (duration > 0) {
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                if (notification.parentNode === container) {
                    container.removeChild(notification);
                }
            }, 300);
        }, duration);
    }
    
    // Remove on click
    notification.onclick = () => {
        notification.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => {
            if (notification.parentNode === container) {
                container.removeChild(notification);
            }
        }, 300);
    };
}

function getNotificationColor(type) {
    const colors = {
        'success': '#28a745',
        'error': '#dc3545',
        'warning': '#ffc107',
        'info': '#007bff'
    };
    return colors[type] || colors.info;
}

function getNotificationIcon(type) {
    const icons = {
        'success': 'fa-solid fa-circle-check',
        'error': 'fa-solid fa-circle-exclamation',
        'warning': 'fa-solid fa-triangle-exclamation',
        'info': 'fa-solid fa-circle-info'
    };
    return icons[type] || icons.info;
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ========================================================================

// Sidebar state
let sidebarMinimized = false;

/**
 * Toggle sidebar minimize/expand
 */
function toggleSidebar() {
    const toggleIcon = document.getElementById('toggle-icon');
    
    sidebarMinimized = !sidebarMinimized;
    
    if (sidebarMinimized) {
        // Minimize - use CSS class
        document.body.classList.add('sidebar-minimized');
        toggleIcon.className = 'fa-solid fa-angles-right';
    } else {
        // Expand - remove CSS class
        document.body.classList.remove('sidebar-minimized');
        toggleIcon.className = 'fa-solid fa-angles-left';
    }
}

// Define the content and title for each page route
const pageRoutes = {
    'nav-home': {
        title: '',
        content: `<div id="home-container"></div>`
    },
    'nav-search': {
        title: '',
        content: `<div id="search-container"></div>`
    },
    'nav-data': {
        title: '',
        content: `<div id="data-management-container"></div>`
    },
    'nav-tasks': {
        title: '',
        content: `<div id="tasks-table-container" style="margin: 0; padding: 0;"></div>` // Will be dynamically populated
    },
    'nav-projects': {
        title: '',
        content: `<div id="projects-kanban-container"></div>`
    },
    'nav-wiki-db': {
        title: '',
        content: `<div id="wiki-db-container"></div>`
    },
    'nav-wiki': {
        title: '',
        content: `<div id="wiki-container"></div>`
    },
    'nav-faq-quicklinks': {
        title: '',
        content: `<div id="faq-quicklinks-container"></div>`
    },
    'nav-faq-quickinfo': {
        title: '',
        content: `<div id="faq-quickinfo-container"></div>`
    },
    'nav-faq-logs': {
        title: '',
        content: `<div id="faq-logs-container"></div>`
    },
    'nav-dashboard': {
        title: '',
        content: `<div id="dashboard-container" style="height: 100%; padding: 20px;"></div>`
    },
    'nav-archive': {
        title: '',
        content: `<div id="archive-container" style="height: 100%; padding: 20px;"></div>`
    },
    'nav-trash': {
        title: '',
        content: `<div id="trash-container"></div>`
    },
    'nav-settings': {
        title: 'Admin Settings',
        content: `
            <div class="admin-tabs">
                <button class="admin-tab-button active" data-tab="general">General</button>
                <button class="admin-tab-button" data-tab="task-table">Customize Task Table</button>
                <button class="admin-tab-button" data-tab="task-model">Task Data Model</button>
                <button class="admin-tab-button" data-tab="wiki-model">Wiki Data Model</button>
                <button class="admin-tab-button" data-tab="control">Control</button>
            </div>
            <div id="admin-content-area">
                <!-- Content will be dynamically loaded here -->
            </div>
        `
    }
};

const mainContent = document.getElementById('main-content');
const navItems = document.querySelectorAll('.nav-item');
let columnSettings = []; // Global variable to hold column state (VISIBLE columns only for table)
let allColumnSettings = []; // ALL columns including hidden ones (for forms and export)
let categoryLookups = []; // Global variable to hold categories for subcategory dropdowns
let currentLookupTable = 'categories'; // Default lookup table to display

// Global variables for tasks table
let allTasks = [];
let filteredTasks = [];
let lookupData = {};
let currentSortColumn = null;
let currentSortDirection = 'asc';
let activeFilters = {}; // {column_name: selected_value}
let currentView = 'table'; // 'table' or 'kanban'
let hideCompletedProjects = false;
let hideCompletedTasks = false;
let projectGroupBy = 'status'; // 'status' or 'stage'
let generalSearchTerm = '';

/**
 * Global function to reload lookup data from API
 * Call this after any changes to categories, projects, subcategories, etc.
 */
function reloadLookupData() {
    return fetch('/api/lookups')
        .then(r => r.json())
        .then(data => {
            lookupData = data;
            console.log('Lookup data reloaded:', Object.keys(lookupData));
        })
        .catch(err => {
            console.error('Error reloading lookup data:', err);
        });
}

/**
 * Renders the content for the selected page.
 */
function renderPage(pageId) {
    const route = pageRoutes[pageId];
    if (!route) return;

    // Save current page to localStorage for refresh persistence
    try {
        localStorage.setItem('synaapz_current_page', pageId);
    } catch (e) {
        console.warn('Could not save current page:', e);
    }

    // 1. Update the main content area
    mainContent.innerHTML = `
        <h2>${route.title}</h2>
        ${route.content}
    `;

    // 2. Manage the active navigation state
    navItems.forEach(item => {
        item.classList.remove('active');
    });
    document.getElementById(pageId).classList.add('active');

    // 3. SPECIAL CASE: Admin Page Initialization
    if (pageId === 'nav-settings') {
        setTimeout(setupAdminPage, 0); 
    }
    
    // 4. SPECIAL CASE: Tasks Table Page Initialization
    if (pageId === 'nav-tasks') {
        setTimeout(initializeTasksTable, 0);
    }
    
    // 5. SPECIAL CASE: Projects Kanban Page Initialization
    if (pageId === 'nav-projects') {
        setTimeout(initializeProjectsKanban, 0);
    }
    
    // 6. SPECIAL CASE: Home Page Initialization
    if (pageId === 'nav-home') {
        setTimeout(initializeHomePage, 0);
    }
    
    // 7. SPECIAL CASE: Search Page Initialization
    if (pageId === 'nav-search') {
        setTimeout(initializeSearchPage, 0);
    }
    
    // 8. SPECIAL CASE: Wiki DB Page (CRUD - copy of Tasks)
    if (pageId === 'nav-wiki-db') {
        setTimeout(initializeWikiDBPage, 0);
    }
    
    // 9. SPECIAL CASE: Wiki Page (Navigation - copy of Data)
    if (pageId === 'nav-wiki') {
        setTimeout(initializeWikiPage, 0);
    }
    
    // Initialize FAQ pages with wiki-style editor
    if (pageId === 'nav-faq-quicklinks') {
        setTimeout(() => initializeFAQPage('quicklinks', 'Quick Links'), 0);
    } else if (pageId === 'nav-faq-quickinfo') {
        setTimeout(() => initializeFAQPage('quickinfo', 'Quick Info'), 0);
    } else if (pageId === 'nav-faq-logs') {
        setTimeout(() => initializeFAQPage('logs', 'Logs'), 0);
    }
    
    // Initialize Dashboard page
    if (pageId === 'nav-dashboard') {
        setTimeout(initializeDashboard, 0);
    }
    
    // Initialize Archive page
    if (pageId === 'nav-archive') {
        setTimeout(initializeArchivePage, 0);
    }
    
    // Initialize Trash page
    if (pageId === 'nav-trash') {
        setTimeout(initializeTrashPage, 0);
    }
    
    // Initialize Data Management page
    if (pageId === 'nav-data') {
        setTimeout(initializeDataManagementPage, 0);
    }
}

/**
 * Initialize the event listeners for all navigation links.
 */
function initializeNavigation() {
    navItems.forEach(item => {
        item.addEventListener('click', (event) => {
            event.preventDefault(); 
            const pageId = item.id;
            renderPage(pageId);
        });
    });

    // Load all preferences from database
    loadPreferences().then(prefs => {
        console.log('[Init] Loaded preferences from database:', prefs);
        
        // Bug-34: Restore page visibility
        const idMap = {
            'quick-links': 'nav-faq-quicklinks',
            'quick-info': 'nav-faq-quickinfo',
            'logs': 'nav-faq-logs'
        };
        
        const pageVisibility = prefs.page_visibility ? JSON.parse(prefs.page_visibility) : {};
        Object.entries(pageVisibility).forEach(([pageName, visible]) => {
            const navId = idMap[pageName] || `nav-${pageName}`;
            const navItem = document.getElementById(navId);
            const checkbox = document.getElementById(`page-${pageName}`);
            if (navItem) {
                navItem.style.display = visible ? 'flex' : 'none';
            }
            if (checkbox) {
                checkbox.checked = visible;
            }
        });
        
        // Bug-35: Restore nav text hidden state
        const navTextHidden = prefs.nav_text_hidden === 'true';
        if (navTextHidden) {
            const navSpans = document.querySelectorAll('.nav-item span, #nav-toggle-text');
            const sidebar = document.getElementById('sidebar');
            navSpans.forEach(span => span.style.display = 'none');
            const icon = document.getElementById('nav-text-icon');
            if (icon) icon.className = 'fa-solid fa-eye';
            if (sidebar) sidebar.style.width = '70px';
        }
        
        // Feature-24: Determine initial page
        let initialPage = 'nav-home';
        const defaultLanding = prefs.default_landing_page;
        const savedPage = localStorage.getItem('synaapz_current_page'); // Keep session state in localStorage
        
        if (savedPage && pageRoutes[savedPage]) {
            initialPage = savedPage;
            console.log('[Init] Restoring last page:', initialPage);
        } else if (defaultLanding && pageRoutes[defaultLanding]) {
            initialPage = defaultLanding;
            console.log('[Init] Using default landing page:', initialPage);
        }
        
        renderPage(initialPage);
    }).catch(err => {
        console.error('[Init] Error loading preferences, using defaults:', err);
        renderPage('nav-home');
    });
}

document.addEventListener('DOMContentLoaded', initializeNavigation);

/**
 * Toggle navigation text visibility (Feature-3)
 */
function toggleNavText() {
    const navSpans = document.querySelectorAll('.nav-item span, #nav-toggle-text');
    const icon = document.getElementById('nav-text-icon');
    const sidebar = document.getElementById('sidebar');
    const isHidden = navSpans[0].style.display === 'none';
    
    navSpans.forEach(span => {
        span.style.display = isHidden ? 'inline' : 'none';
    });
    
    icon.className = isHidden ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
    
    // Bug-35: Resize sidebar to fit icons only
    if (sidebar) {
        sidebar.style.width = isHidden ? '250px' : '70px';
    }
    
    // Save to database
    savePreference('nav_text_hidden', !isHidden);
}



// ========================================================================
//                           ADMIN SETTINGS LOGIC  
// ========================================================================

function setupAdminPage() {
    const tabButtons = document.querySelectorAll('.admin-tab-button');
    tabButtons.forEach(button => {
        button.addEventListener('click', (event) => {
            document.querySelectorAll('.admin-tabs .admin-tab-button').forEach(btn => btn.classList.remove('active'));
            event.target.classList.add('active');
            renderAdminTab(event.target.dataset.tab);
        });
    });

    renderAdminTab('general');
}

function renderAdminTab(tabName) {
    const contentArea = document.getElementById('admin-content-area');
    contentArea.innerHTML = ''; 

    if (tabName === 'task-table') {
        fetchColumnSettings();
    } else if (tabName === 'task-model') {
        fetch('/api/lookups')
            .then(res => res.json())
            .then(data => {
                categoryLookups = data.categories || [];
                setupTaskDataModelCustomization(contentArea);
            })
            .catch(error => {
                contentArea.innerHTML = `<p style="color:red;">Error loading lookup data: ${error.message}</p>`;
                console.error('Error fetching lookups for Task Data Model:', error);
            });
    } else if (tabName === 'wiki-model') {
        setupWikiDataModelCustomization(contentArea);
    } else if (tabName === 'control') {
        renderControlTabContent(contentArea);
    } else { // 'general'
        contentArea.innerHTML = `
            <div style="max-width: 1200px;">
                <h3><i class="fa-solid fa-gear"></i> General Settings</h3>
                
                <!-- Feature-21: Dark Mode -->
                <div style="background: white; border: 1px solid #dee2e6; border-radius: 8px; padding: 20px; margin-bottom: 30px;">
                    <h4 style="margin: 0 0 15px 0; color: #212529;">
                        <i class="fa-solid fa-moon"></i> Dark Mode
                    </h4>
                    <p style="margin: 0 0 15px 0; color: #6c757d;">
                        Dark mode changes the entire interface to dark theme with light text for reduced eye strain.
                    </p>
                    <label style="display: flex; align-items: center; gap: 10px; cursor: pointer; padding: 10px; background: #f8f9fa; border-radius: 4px;">
                        <input type="checkbox" id="dark-mode-toggle" onchange="toggleDarkMode(this.checked)" style="width: 20px; height: 20px; cursor: pointer;">
                        <span style="font-weight: 500;">Enable Dark Mode</span>
                    </label>
                </div>
                
                <!-- Feature-24: Default Landing Page -->
                <div style="background: white; border: 1px solid #dee2e6; border-radius: 8px; padding: 20px; margin-bottom: 30px;">
                    <h4 style="margin: 0 0 15px 0; color: #212529;">
                        <i class="fa-solid fa-door-open"></i> Default Landing Page
                    </h4>
                    <p style="margin: 0 0 15px 0; color: #6c757d;">
                        Choose which page opens when you launch the application.
                    </p>
                    <select id="default-landing-page" onchange="setDefaultLandingPage(this.value)" style="padding: 10px; border: 1px solid #ced4da; border-radius: 4px; width: 100%; max-width: 400px; font-size: 14px;">
                        <option value="nav-home">Home</option>
                        <option value="nav-tasks">Tasks</option>
                        <option value="nav-projects">Projects</option>
                        <option value="nav-data">Data</option>
                        <option value="nav-search">Search</option>
                        <option value="nav-wiki-db">Wiki DB</option>
                        <option value="nav-wiki">Wiki</option>
                        <option value="nav-dashboard">Dashboard</option>
                    </select>
                </div>
                
                <!-- Page Visibility -->
                <div style="background: white; border: 1px solid #dee2e6; border-radius: 8px; padding: 20px; margin-bottom: 30px;">
                    <h4 style="margin: 0 0 15px 0; color: #212529;">
                        <i class="fa-solid fa-eye"></i> Page Visibility
                    </h4>
                    <p style="margin: 0 0 15px 0; color: #6c757d;">
                        Control which pages appear in navigation. Tasks page is always visible.
                    </p>
                    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 15px;">
                        <label style="display: flex; align-items: center; gap: 10px; padding: 10px; background: #f8f9fa; border-radius: 4px;">
                            <input type="checkbox" checked disabled style="width: 18px; height: 18px;"> 
                            <span>Tasks (Always Visible)</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 10px; padding: 10px; background: #f8f9fa; border-radius: 4px; cursor: pointer;">
                            <input type="checkbox" id="page-home" checked onchange="togglePageVisibility('home', this.checked)" style="width: 18px; height: 18px; cursor: pointer;"> 
                            <span>Home</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 10px; padding: 10px; background: #f8f9fa; border-radius: 4px; cursor: pointer;">
                            <input type="checkbox" id="page-projects" checked onchange="togglePageVisibility('projects', this.checked)" style="width: 18px; height: 18px; cursor: pointer;"> 
                            <span>Projects</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 10px; padding: 10px; background: #f8f9fa; border-radius: 4px; cursor: pointer;">
                            <input type="checkbox" id="page-data" checked onchange="togglePageVisibility('data', this.checked)" style="width: 18px; height: 18px; cursor: pointer;"> 
                            <span>Data</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 10px; padding: 10px; background: #f8f9fa; border-radius: 4px; cursor: pointer;">
                            <input type="checkbox" id="page-search" checked onchange="togglePageVisibility('search', this.checked)" style="width: 18px; height: 18px; cursor: pointer;"> 
                            <span>Search</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 10px; padding: 10px; background: #f8f9fa; border-radius: 4px; cursor: pointer;">
                            <input type="checkbox" id="page-wiki-db" checked onchange="togglePageVisibility('wiki-db', this.checked)" style="width: 18px; height: 18px; cursor: pointer;"> 
                            <span>Wiki DB</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 10px; padding: 10px; background: #f8f9fa; border-radius: 4px; cursor: pointer;">
                            <input type="checkbox" id="page-wiki" checked onchange="togglePageVisibility('wiki', this.checked)" style="width: 18px; height: 18px; cursor: pointer;"> 
                            <span>Wiki</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 10px; padding: 10px; background: #f8f9fa; border-radius: 4px; cursor: pointer;">
                            <input type="checkbox" id="page-quick-links" checked onchange="togglePageVisibility('quick-links', this.checked)" style="width: 18px; height: 18px; cursor: pointer;"> 
                            <span>Quick Links</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 10px; padding: 10px; background: #f8f9fa; border-radius: 4px; cursor: pointer;">
                            <input type="checkbox" id="page-quick-info" checked onchange="togglePageVisibility('quick-info', this.checked)" style="width: 18px; height: 18px; cursor: pointer;"> 
                            <span>Quick Info</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 10px; padding: 10px; background: #f8f9fa; border-radius: 4px; cursor: pointer;">
                            <input type="checkbox" id="page-logs" checked onchange="togglePageVisibility('logs', this.checked)" style="width: 18px; height: 18px; cursor: pointer;"> 
                            <span>Logs</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 10px; padding: 10px; background: #f8f9fa; border-radius: 4px; cursor: pointer;">
                            <input type="checkbox" id="page-dashboard" checked onchange="togglePageVisibility('dashboard', this.checked)" style="width: 18px; height: 18px; cursor: pointer;"> 
                            <span>Dashboard</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 10px; padding: 10px; background: #f8f9fa; border-radius: 4px; cursor: pointer;">
                            <input type="checkbox" id="page-archive" checked onchange="togglePageVisibility('archive', this.checked)" style="width: 18px; height: 18px; cursor: pointer;"> 
                            <span>Archive</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 10px; padding: 10px; background: #f8f9fa; border-radius: 4px; cursor: pointer;">
                            <input type="checkbox" id="page-trash" checked onchange="togglePageVisibility('trash', this.checked)" style="width: 18px; height: 18px; cursor: pointer;"> 
                            <span>Trash</span>
                        </label>
                    </div>
                </div>
            </div>
        `;
        
        // Restore settings from database
        getPreference('dark_mode', false).then(darkMode => {
            // Parse dark mode value correctly
            const isDarkMode = darkMode === true || darkMode === 'true' || darkMode === '1' || darkMode === 1;
            const checkbox = document.getElementById('dark-mode-toggle');
            if (checkbox) {
                checkbox.checked = isDarkMode;
            }
            // Apply dark mode class to body
            document.body.classList.toggle('dark-mode', isDarkMode);
        });
        
        getPreference('default_landing_page', 'nav-home').then(defaultLanding => {
            const dropdown = document.getElementById('default-landing-page');
            if (dropdown) dropdown.value = defaultLanding;
        });
        
        getPreference('page_visibility', {}).then(visibility => {
            Object.entries(visibility).forEach(([pageName, visible]) => {
                const checkbox = document.getElementById(`page-${pageName}`);
                if (checkbox) checkbox.checked = visible;
            });
        });
    }
}

function renderControlTabContent(contentArea) {
    console.log('[DEBUG] Rendering Control tab in Admin Settings');
    
    // Load data
    Promise.all([
        fetch('/api/admin/columns').then(r => r.json()),
        fetch('/api/lookups').then(r => r.json()),
        Promise.resolve(loadArchiveRules())
    ])
    .then(([cols, lookups, rules]) => {
        const filterableColumns = cols.filter(c => c.is_filterable === 1 && c.column_name !== 'id');
        const lookupValues = lookups;
        const archiveRules = rules;
        
        // Render Control content
        let html = `
            <div style="max-width: 1200px;">
                <h3><i class="fa-solid fa-sliders"></i> Auto-Archive Control</h3>
                <div style="background: #e7f3ff; border-left: 4px solid #007bff; padding: 15px; border-radius: 4px; margin-bottom: 20px;">
                    <p style="margin: 0;">Configure rules to automatically archive tasks. Tasks matching ANY enabled rule will be archived.</p>
                </div>
                
                <div id="control-rules-list" style="margin-bottom: 20px;">
        `;
        
        archiveRules.forEach((rule, idx) => {
            const values = getValuesForField(rule.field, lookupValues);
            const hasLookup = values.length > 0;
            
            html += `
                <div style="background: white; border: 1px solid #dee2e6; border-radius: 4px; padding: 15px; margin-bottom: 4px;">
                    <div style="display: flex; gap: 10px; align-items: center;">
                        <input type="checkbox" ${rule.enabled ? 'checked' : ''} onchange="toggleControlRule(${idx})" style="width: 20px; height: 20px;">
                        <select onchange="updateControlRule(${idx}, 'field', this.value)" style="padding: 8px; border: 1px solid #ced4da; border-radius: 4px; flex: 1;">
                            ${filterableColumns.map(c => `<option value="${c.column_name}" ${rule.field === c.column_name ? 'selected' : ''}>${c.display_name}</option>`).join('')}
                        </select>
                        <select onchange="updateControlRule(${idx}, 'operator', this.value)" style="padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                            <option value="equals" ${rule.operator === 'equals' ? 'selected' : ''}>Equals</option>
                            <option value="not_equals" ${rule.operator === 'not_equals' ? 'selected' : ''}>Not Equals</option>
                            <option value="contains" ${rule.operator === 'contains' ? 'selected' : ''}>Contains</option>
                        </select>
                        ${hasLookup ? `
                            <select onchange="updateControlRule(${idx}, 'value', this.value)" style="padding: 8px; border: 1px solid #ced4da; border-radius: 4px; flex: 1;">
                                ${values.map(v => `<option value="${v}" ${rule.value === v ? 'selected' : ''}>${v}</option>`).join('')}
                            </select>
                        ` : `
                            <input type="text" value="${rule.value || ''}" onchange="updateControlRule(${idx}, 'value', this.value)" style="padding: 8px; border: 1px solid #ced4da; border-radius: 4px; flex: 1;">
                        `}
                        <button onclick="deleteControlRule(${idx})" style="padding: 8px 15px; background-color: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        });
        
        html += `
                </div>
                
                <div style="display: flex; gap: 10px; margin-bottom: 20px;">
                    <button onclick="addControlRule()" style="padding: 8px 15px; background-color: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;">
                        <i class="fa-solid fa-plus"></i> Add Rule
                    </button>
                    <button onclick="runAutoArchiveFromControl()" style="padding: 8px 15px; background-color: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;">
                        <i class="fa-solid fa-play"></i> Run Auto-Archive
                    </button>
                </div>
                
                <div id="archive-results"></div>
                
                <hr style="margin: 40px 0; border: none; border-top: 2px solid #dee2e6;">
                
                <!-- Feature-23: Hide Tasks Configuration -->
                <h3><i class="fa-solid fa-filter-circle-xmark"></i> Hide Tasks (Global Filters)</h3>
                <div style="background: #e7f3ff; border-left: 4px solid #007bff; padding: 15px; border-radius: 4px; margin-bottom: 20px;">
                    <p style="margin: 0;">Configure rules to hide tasks globally across the entire app. Tasks matching ANY enabled rule will be hidden.</p>
                    <p style="margin: 10px 0 0 0; font-size: 0.9em;">Examples: Hide all Done tasks, Hide tasks in specific projects, Multiple property combinations</p>
                </div>
                
                <div id="hide-tasks-rules-list" style="margin-bottom: 20px;">
                    <!-- Rules will be rendered here -->
                </div>
                
                <button onclick="addHideTaskRule()" style="padding: 8px 15px; background-color: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;">
                    <i class="fa-solid fa-plus"></i> Add Rule
                </button>
            </div>
        `;
        
        contentArea.innerHTML = html;
        
        // Feature-23: Render hide tasks rules
        renderHideTasksRules();
    })
    .catch(err => {
        console.error('[DEBUG] Control tab load error:', err);
        contentArea.innerHTML = '<p style="color:red;">Error loading control panel</p>';
    });
}


// --- 1. Customize Task Table (Column Visibility, Ordering, CRUD) ---

/**
 * Fetches column settings from the backend API.
 */
function fetchColumnSettings() {
    const contentArea = document.getElementById('admin-content-area');
    contentArea.innerHTML = '<h3>Customize Task Table</h3><p>Loading settings...</p>';

    fetch('/api/admin/columns')
        .then(response => response.json())
        .then(data => {
            columnSettings = data; 
            renderColumnCustomizationUI(data);
        })
        .catch(error => {
            contentArea.innerHTML = `<p style="color:red;">Error loading column settings: ${error.message}</p>`;
            console.error('Error fetching column settings:', error);
        });
}

/**
 * Renders the UI for column customization, including drag-and-drop.
 */
function renderColumnCustomizationUI(columns) {
    const contentArea = document.getElementById('admin-content-area');
    
    let html = `
        <style>
            .admin-table-fixed { 
                width: 100% !important; 
                table-layout: auto !important; 
                border-collapse: collapse !important; 
            }
            .admin-table-fixed tbody { 
                display: table-row-group !important; 
            }
            .admin-table-fixed tr { 
                display: table-row !important; 
            }
            .admin-table-fixed th, 
            .admin-table-fixed td { 
                display: table-cell !important; 
                padding: 12px 10px !important; 
                vertical-align: middle !important; 
            }
            .admin-table-fixed col:nth-child(1) { width: 5% !important; }
            .admin-table-fixed col:nth-child(2) { width: 35% !important; }
            .admin-table-fixed col:nth-child(3) { width: 12% !important; }
            .admin-table-fixed col:nth-child(4) { width: 12% !important; }
            .admin-table-fixed col:nth-child(5) { width: 18% !important; }
            .admin-table-fixed col:nth-child(6) { width: 18% !important; }
            .admin-table-fixed th:nth-child(1), .admin-table-fixed td:nth-child(1) { text-align: center !important; }
            .admin-table-fixed th:nth-child(2), .admin-table-fixed td:nth-child(2) { text-align: left !important; }
            .admin-table-fixed th:nth-child(3), .admin-table-fixed td:nth-child(3) { text-align: center !important; }
            .admin-table-fixed th:nth-child(4), .admin-table-fixed td:nth-child(4) { text-align: center !important; }
            .admin-table-fixed th:nth-child(5), .admin-table-fixed td:nth-child(5) { text-align: center !important; }
            .admin-table-fixed th:nth-child(6), .admin-table-fixed td:nth-child(6) { text-align: center !important; }
        </style>
        <div style="padding: 20px;">
            <h3 style="margin-bottom: 10px; color: #212529;">Customize Task Table</h3>
            <p style="color: #6c757d; margin-bottom: 20px;">Configure column visibility, filtering, and lookup tables for your task management system.</p>
            
            <!-- Add New Column Section -->
            <div style="background-color: #f8f9fa; padding: 15px; border-radius: 6px; margin-bottom: 25px; border: 1px solid #dee2e6;">
                <div style="display: flex; align-items: center; gap: 10px;">
                    <input type="text" id="new-column-name" placeholder="New Column Display Name" 
                           style="padding: 10px 14px; border: 1px solid #ced4da; border-radius: 6px; flex: 1; font-size: 14px;">
                    <button style="padding: 8px 15px; background-color: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;"margin: 0; font-size: 14px;" 
                            onclick="addNewColumn()">
                        <i class="fa-solid fa-plus"></i> Add New Column
                    </button>
                </div>
                <small style="color: #6c757d; display: block; margin-top: 8px;">
                    <i class="fa-solid fa-info-circle"></i> You can add up to 10 custom text fields. 
                    Maximum 5 columns can have filtering enabled.
                </small>
            </div>
            
            <!-- Column Configuration Table -->
            <div style="background: white; border-radius: 6px; overflow-x: auto; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                <table class="admin-table-fixed">
                    <colgroup>
                        <col>
                        <col>
                        <col>
                        <col>
                        <col>
                        <col>
                    </colgroup>
                    <thead>
                        <tr style="background: linear-gradient(to bottom, #f8f9fa 0%, #e9ecef 100%); border-bottom: 2px solid #dee2e6;">
                            <th style="font-weight: 600; color: #495057; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">
                                <i class="fa-solid fa-grip-vertical" style="color: #adb5bd;"></i>
                            </th>
                            <th style="font-weight: 600; color: #495057; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">
                                COLUMN
                            </th>
                            <th style="font-weight: 600; color: #495057; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">
                                VISIBILITY
                            </th>
                            <th style="font-weight: 600; color: #495057; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">
                                ADD FILTER
                            </th>
                            <th style="font-weight: 600; color: #495057; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">
                                LOOKUP TABLE
                            </th>
                            <th style="font-weight: 600; color: #495057; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">
                                ACTIONS
                            </th>
                        </tr>
                    </thead>
                    <tbody id="column-list">
    `;
    
    // Group columns by category
    const groupedColumns = {
        'Primary': [],
        'Task Content': [],
        'Task Category': [],
        'Task Data': []
    };
    
    // Sort columns by sort_order
    columns.sort((a, b) => a.sort_order - b.sort_order);
    
    columns.forEach(col => {
        // Categorize columns
        if (col.column_name === 'id' || col.column_name === 'title' || col.column_name === 'status_name') {
            groupedColumns['Primary'].push(col);
        } else if (['text_col_10', 'text_col_9', 'url', 'file_path'].includes(col.column_name)) {
            groupedColumns['Task Content'].push(col);
        } else if (['category_id', 'subcategory_id', 'project_id', 'group_id'].includes(col.column_name) || 
                   col.display_name.toLowerCase().includes('group') || 
                   col.display_name.toLowerCase().includes('category') ||
                   col.display_name.toLowerCase().includes('project')) {
            // Include all category-related fields: Category, Sub-Category, Project, Group
            groupedColumns['Task Category'].push(col);
        } else {
            groupedColumns['Task Data'].push(col);
        }
    });
    
    // Render grouped columns
    Object.entries(groupedColumns).forEach(([groupName, groupCols]) => {
        if (groupCols.length === 0) return;
        
        // Group header row
        html += `
            <tr style="background: #f1f3f5; border-top: 2px solid #dee2e6; border-bottom: 1px solid #dee2e6;">
                <td colspan="6" style="padding: 10px 20px; font-weight: 600; color: #212529; font-size: 13px;">
                    ${groupName}
                </td>
            </tr>
        `;
        
        // Column rows
        groupCols.forEach(col => {
            const isLocked = col.is_locked === 1;
            const checked = col.is_visible ? 'checked' : '';
            const filterableChecked = col.is_filterable ? 'checked' : '';
            const disabled = isLocked ? 'disabled' : '';
            const hasLookup = col.column_type.startsWith('lookup_');
            const lookupType = hasLookup ? col.column_type.replace('lookup_', '') : '';
            
            html += `
                <tr data-column="${col.column_name}" draggable="${!isLocked}" 
                    style="border-bottom: 1px solid #e9ecef;"
                    onmouseover="if(!${isLocked}) this.style.background='#f8f9fa'"
                    onmouseout="this.style.background='white'">
                    
                    <td>
                        ${!isLocked ? '<i class="fa-solid fa-grip-vertical handle" style="color: #adb5bd; cursor: grab;"></i>' : ''}
                    </td>
                    
                    <td>
                        <div style="display: flex; flex-direction: column; gap: 4px;">
                            <input type="text" value="${col.display_name}" 
                                   data-field="display_name" data-column="${col.column_name}" 
                                   style="padding: 6px 10px; border: 1px solid #ced4da; border-radius: 4px; font-size: 14px; width: 100%; box-sizing: border-box;"
                                   onchange="handleColumnNameChange(this)">
                            <small style="color: #6c757d; font-size: 11px;">
                                ${isLocked ? '<i class="fa-solid fa-lock"></i> LOCKED ' : ''}${col.column_type} | ${col.column_name}
                            </small>
                        </div>
                    </td>
                    
                    <td>
                        <input type="checkbox" data-column="${col.column_name}" 
                               ${checked} ${disabled} 
                               class="column-visibility-toggle" 
                               onchange="handleColumnToggle(this)" 
                               style="width: 18px; height: 18px; cursor: ${isLocked ? 'not-allowed' : 'pointer'};">
                    </td>
                    
                    <td>
                        <input type="checkbox" data-column="${col.column_name}" 
                               ${filterableChecked}
                               class="column-filterable-toggle" 
                               onchange="handleFilterableToggle(this)" 
                               style="width: 18px; height: 18px; cursor: pointer;">
                    </td>
                    
                    <td>
                        ${hasLookup ? 
                            `<div style="display: flex; flex-direction: column; align-items: center; gap: 2px;">
                                <span style="color: #28a745; font-weight: 600; font-size: 16px;">Y</span>
                                <small style="color: #6c757d; font-size: 11px;">${lookupType}</small>
                             </div>` : 
                            ''}
                    </td>
                    
                    <td>
                        ${isLocked ? 
                            '<i class="fa-solid fa-lock" style="color: #6c757d; font-size: 16px;"></i>'
                            : (!col.is_visible ? 
                                `<button onclick="deleteColumn('${col.column_name}')" 
                                        style="padding: 6px 12px; background: #ffc107; color: #000; border: none; border-radius: 4px; cursor: pointer; font-size: 12px;">
                                    Reset
                                </button>`
                                : 
                                `<button onclick="deleteColumn('${col.column_name}')" 
                                        style="padding: 6px 12px; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 12px;">
                                    Hide
                                </button>`
                            )
                        }
                    </td>
                </tr>
            `;
        });
    });
    
    html += `
                    </tbody>
                </table>
            </div>
            
            <!-- Save Button -->
            <div style="margin-top: 25px; display: flex; justify-content: flex-end;">
                <button class="save-button" id="save-column-settings" 
                        style="padding: 12px 30px; font-size: 15px;">
                    <i class="fa-solid fa-save"></i> Save All Changes
                </button>
            </div>
        </div>
    `;
    
    contentArea.innerHTML = html;
    
    // Attach event listeners after rendering
    document.getElementById('save-column-settings').addEventListener('click', saveColumnSettings);
    setupDragAndDrop();
}

/**
 * Handles the filterable checkbox toggle and updates the global state.
 */
function handleFilterableToggle(checkbox) {
    const columnName = checkbox.dataset.column;
    const isChecked = checkbox.checked;
    const col = columnSettings.find(c => c.column_name === columnName);
    
    if (col) {
        // Count current filterable columns
        const currentFilterableCount = columnSettings.filter(c => c.is_filterable === 1).length;
        
        if (isChecked && currentFilterableCount >= 5) {
            alert('Maximum 5 columns can be filterable. Please uncheck another column first.');
            checkbox.checked = false;
            return;
        }
        
        col.is_filterable = isChecked ? 1 : 0;
        updateFilterableCount();
    }
}

/**
 * Updates the filterable count display
 */
function updateFilterableCount() {
    const count = columnSettings.filter(c => c.is_filterable === 1).length;
    const countElement = document.getElementById('filterable-count');
    if (countElement) {
        countElement.textContent = count;
        countElement.style.color = count >= 5 ? '#dc3545' : '#28a745';
    }
}

/**
 * Handles the column display name change and updates the global state.
 */
function handleColumnNameChange(input) {
    const columnName = input.dataset.column;
    const col = columnSettings.find(c => c.column_name === columnName);
    if (col) {
        col.display_name = input.value.trim();
    }
}

/**
 * Handles the checkbox toggle change and updates the global state.
 */
function handleColumnToggle(checkbox) {
    const columnName = checkbox.dataset.column;
    const isChecked = checkbox.checked;
    const col = columnSettings.find(c => c.column_name === columnName);
    
    if (col) {
        col.is_visible = isChecked ? 1 : 0;
        
        // Update button appearance immediately to reflect state
        const itemElement = checkbox.closest('.settings-list-item');
        const deleteButton = itemElement.querySelector('.delete-button');

        if (!col.is_default && deleteButton) {
            if (isChecked) {
                // Was reset/hidden, now visible again
                deleteButton.textContent = 'Hide';
                deleteButton.style.backgroundColor = '#dc3545';
                deleteButton.onclick = () => deleteColumn(col.column_name);
            } else {
                // Now hidden, can be permanently reset/removed
                deleteButton.textContent = 'Reset Slot';
                deleteButton.style.backgroundColor = '#ffc107';
                deleteButton.onclick = () => deleteColumn(col.column_name);
            }
        }
    }
}

/**
 * Sends a request to the backend to add a new generic column.
 */
function addNewColumn() {
    const nameInput = document.getElementById('new-column-name');
    const newName = nameInput.value.trim();
    
    if (!newName) {
        alert("Please enter a display name for the new column.");
        return;
    }

    fetch('/api/admin/columns/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ display_name: newName })
    })
    .then(response => {
        if (!response.ok) return response.json().then(err => { throw new Error(err.error || 'Failed to add column'); });
        return response.json();
    })
    .then(data => {
        alert(`New column "${data.display_name}" added!`);
        nameInput.value = '';
        fetchColumnSettings(); // Reload the UI
    })
    .catch(error => {
        showNotification('Error adding column: ' + error.message, 'error');
        console.error('Add column error:', error);
    });
}

/**
 * Sends a request to the backend to hide/reset a column.
 */
function deleteColumn(columnName) {
    const col = columnSettings.find(c => c.column_name === columnName);
    
    if (col.is_locked === 1) {
        alert("Locked columns (Task ID, Task Name, Status) cannot be deleted or hidden.");
        return;
    }
    
    let confirmationMessage = '';
    if (col.is_default === 1) {
        confirmationMessage = `Are you sure you want to hide the default column "${col.display_name}"?`;
    } else if (col.is_visible === 1) {
        confirmationMessage = `Are you sure you want to hide the custom column "${col.display_name}"?`;
    } else {
        confirmationMessage = `Are you sure you want to permanently reset the custom field slot for "${col.display_name}"? Any data in this column will remain, but the header will be permanently removed/reset.`;
    }

    if (!confirm(confirmationMessage)) return;

    fetch(`/api/admin/columns/delete/${columnName}`, {
        method: 'DELETE'
    })
    .then(response => {
        if (!response.ok) return response.json().then(err => { throw new Error(err.error || 'Failed to delete column'); });
        return response.json();
    })
    .then(data => {
        alert(data.message);
        fetchColumnSettings(); // Reload the UI
    })
    .catch(error => {
        showNotification('Error deleting column: ' + error.message, 'error');
        console.error('Delete column error:', error);
    });
}


/**
 * Sends the updated column settings (including new order and visibility) to the backend.
 */
function saveColumnSettings() {
    const button = document.getElementById('save-column-settings');
    const originalText = button.textContent;
    button.textContent = 'Saving...';
    button.disabled = true;
    
    const columnListElement = document.getElementById('column-list');
    const updatedSettings = [];
    
    // 1. Determine the new order from the DOM
    Array.from(columnListElement.children).forEach((item, index) => {
        const columnName = item.dataset.column;
        const col = columnSettings.find(c => c.column_name === columnName);
        
        if (col) {
            // Update the state object with the current values from the DOM
            const nameInput = item.querySelector('input[data-field="display_name"]');
            col.display_name = nameInput ? nameInput.value.trim() : col.display_name;
            
            // Visibility might have changed in the checkbox (except for locked columns)
            if (col.is_locked !== 1) {
                const visibilityToggle = item.querySelector('.column-visibility-toggle');
                col.is_visible = visibilityToggle ? (visibilityToggle.checked ? 1 : 0) : col.is_visible;
            }
            
            // Filterable might have changed
            const filterableToggle = item.querySelector('.column-filterable-toggle');
            col.is_filterable = filterableToggle ? (filterableToggle.checked ? 1 : 0) : (col.is_filterable || 0);
            
            // Update the sort_order from the position in the list
            col.sort_order = index;
            
            updatedSettings.push(col);
        }
    });
    
    // 2. Send the updated settings to the backend
    fetch('/api/admin/columns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedSettings)
    })
    .then(response => {
        if (!response.ok) return response.json().then(err => { throw new Error(err.error || 'Failed to save'); });
        return response.json();
    })
    .then(data => {
        showNotification('Column settings saved successfully!', 'success');
        button.textContent = originalText;
        button.disabled = false;
    })
    .catch(error => {
        showNotification('Error saving column settings: ' + error.message, 'error');
        console.error('Save error:', error);
        button.textContent = originalText;
        button.disabled = false;
    });
}


/**
 * Setup drag-and-drop for column reordering.
 */
function setupDragAndDrop() {
    const items = document.querySelectorAll('#column-list tr[draggable="true"]');
    let draggedItem = null;

    items.forEach(item => {
        item.addEventListener('dragstart', (e) => {
            draggedItem = item;
            setTimeout(() => {
                item.style.opacity = '0.5';
            }, 0);
        });

        item.addEventListener('dragend', (e) => {
            setTimeout(() => {
                item.style.opacity = '1';
                draggedItem = null;
            }, 0);
        });

        item.addEventListener('dragover', (e) => {
            e.preventDefault();
            // Add visual indicator
            item.style.borderTop = '2px solid #007bff';
        });
        
        item.addEventListener('dragleave', (e) => {
            item.style.borderTop = '1px solid #e9ecef';
        });

        item.addEventListener('drop', (e) => {
            e.preventDefault();
            item.style.borderTop = '1px solid #e9ecef';
            
            if (draggedItem !== item) {
                const allItems = [...document.querySelectorAll('#column-list tr[draggable="true"]')];
                const draggedIndex = allItems.indexOf(draggedItem);
                const targetIndex = allItems.indexOf(item);

                if (draggedIndex < targetIndex) {
                    item.parentNode.insertBefore(draggedItem, item.nextSibling);
                } else {
                    item.parentNode.insertBefore(draggedItem, item);
                }
            }
        });
    });
}


// --- 2. Customize Data Model (Lookup Tables CRUD) ---

function setupTaskDataModelCustomization(container) {
    // Table Configuration Object
    const tableConfigs = {
        'categories': { name: 'Categories', id_field: 'cat_id', requires_status: true, is_sortable: false, requires_category: false },
        'projects': { name: 'Projects', id_field: 'prj_id', requires_status: true, is_sortable: false, requires_category: false },
        'subcategories': { name: 'Sub-Categories', id_field: 'scat_id', requires_status: true, is_sortable: false, requires_category: true },
        'lkp_status': { name: 'Status Lookup', id_field: 'name', requires_status: false, is_sortable: true, requires_category: false },
        'lkp_priority': { name: 'Priority Lookup', id_field: 'name', requires_status: false, is_sortable: true, requires_category: false },
        'lkp_stage': { name: 'Stage Lookup', id_field: 'name', requires_status: false, is_sortable: true, requires_category: false },
        'lkp_environment': { name: 'Environment Lookup', id_field: 'name', requires_status: true, is_sortable: false, requires_category: false }
    };

    let html = `<h3>Task Data Model</h3>`;
    html += `<p>Manage lookup tables and reference data used for tasks.</p>`;

    // Dropdown to select table
    html += `
        <div style="margin-bottom: 20px;">
            <label for="table-selector" style="font-weight: 500; margin-right: 10px;">Select Lookup Table:</label>
            <select id="table-selector" onchange="loadLookupTable(this.value)" style="padding: 8px; border: 1px solid #ccc; border-radius: 4px;">
                ${Object.keys(tableConfigs).map(key => 
                    `<option value="${key}" ${key === currentLookupTable ? 'selected' : ''}>${tableConfigs[key].name}</option>`
                ).join('')}
            </select>
        </div>
    `;

    html += `<div id="lookup-table-content"></div>`;
    container.innerHTML = html;

    // Load the default table
    loadLookupTable(currentLookupTable);
}

// Load and display a specific lookup table
function loadLookupTable(tableName) {
    currentLookupTable = tableName;

    fetch(`/api/data_model/${tableName}`)
        .then(response => {
            if (!response.ok) throw new Error(`Failed to fetch ${tableName}`);
            return response.json();
        })
        .then(data => {
            renderLookupTableCRUD(tableName, data);
        })
        .catch(error => {
            document.getElementById('lookup-table-content').innerHTML = `<p style="color:red;">Error loading ${tableName}: ${error.message}</p>`;
            console.error(`Error fetching ${tableName}:`, error);
        });
}

// Render CRUD interface for a lookup table
function renderLookupTableCRUD(tableName, data) {
    const container = document.getElementById('lookup-table-content');
    
    const tableConfigs = {
        'categories': { name: 'Categories', id_field: 'cat_id', requires_status: true, is_sortable: false, requires_category: false },
        'projects': { name: 'Projects', id_field: 'prj_id', requires_status: true, is_sortable: false, requires_category: false },
        'subcategories': { name: 'Sub-Categories', id_field: 'scat_id', requires_status: true, is_sortable: false, requires_category: true },
        'lkp_status': { name: 'Status Lookup', id_field: 'name', requires_status: false, is_sortable: true, requires_category: false },
        'lkp_priority': { name: 'Priority Lookup', id_field: 'name', requires_status: false, is_sortable: true, requires_category: false },
        'lkp_stage': { name: 'Stage Lookup', id_field: 'name', requires_status: false, is_sortable: true, requires_category: false },
        'lkp_environment': { name: 'Environment Lookup', id_field: 'name', requires_status: true, is_sortable: false, requires_category: false }
    };

    const config = tableConfigs[tableName];
    if (!config) {
        container.innerHTML = `<p style="color:red;">Unknown table: ${tableName}</p>`;
        return;
    }

    const itemType = config.name;
    const idField = config.id_field;
    let html = `<h4>${itemType}</h4>`;

    const requiresStatus = config.requires_status;
    const isSortable = config.is_sortable;
    const requiresCategory = config.requires_category;

    html += `
        <div style="background-color: #e9f5ff; padding: 15px; border-radius: 4px; margin-bottom: 20px;">
            <h5>Add New ${itemType}</h5>
            
            <input type="text" id="${tableName}-new-name" placeholder="Name" style="padding: 8px; margin-right: 10px; border: 1px solid #ccc; border-radius: 4px;">
            
            ${requiresCategory ? `
                <select id="${tableName}-new-category" style="padding: 8px; margin-right: 10px; border: 1px solid #ccc; border-radius: 4px;">
                    <option value="">-- Select Parent Category --</option>
                    ${categoryLookups.map(c => `<option value="${c.cat_id}">${c.name}</option>`).join('')}
                </select>` : ''}

            ${requiresStatus ? `
                <select id="${tableName}-new-status" style="padding: 8px; margin-right: 10px; border: 1px solid #ccc; border-radius: 4px;">
                    <option value="Active">Active</option>
                    <option value="InActive">InActive</option>
                </select>` : ''}

            ${isSortable ? `
                <input type="number" id="${tableName}-new-sort" placeholder="Sort Order" value="99" style="width: 100px; padding: 8px; margin-right: 10px; border: 1px solid #ccc; border-radius: 4px;">` : ''}

            <button class="save-button" style="margin-top: 0; padding: 8px 15px; font-size: 1em;" 
                    onclick="createLookupItem('${tableName}', '${idField}')">Add</button>
        </div>
    `;

    html += `<table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
        <thead>
            <tr style="background-color: #f0f0f0;">
                <th style="padding: 10px; border: 1px solid #ccc; text-align: left;">${idField.toUpperCase()}</th>
                <th style="padding: 10px; border: 1px solid #ccc; text-align: left;">Name</th>
                ${requiresCategory ? '<th style="padding: 10px; border: 1px solid #ccc; text-align: left;">Parent Category</th>' : ''}
                ${requiresStatus ? '<th style="padding: 10px; border: 1px solid #ccc; text-align: left;">Status</th>' : ''}
                ${isSortable ? '<th style="padding: 10px; border: 1px solid #ccc; text-align: left;">Sort</th>' : ''}
                <th style="padding: 10px; border: 1px solid #ccc; text-align: center;">Actions</th>
            </tr>
        </thead>
        <tbody>`;
    
    data.forEach(item => {
        const itemId = item[idField] || item.name; 
        
        html += `
            <tr id="row-${tableName}-${itemId}">
                <td style="padding: 10px; border: 1px solid #ccc; font-family: monospace;">${itemId}</td>
                <td style="padding: 10px; border: 1px solid #ccc;">
                    <input type="text" value="${item.name}" data-field="name" data-id="${itemId}" style="width: 90%; padding: 5px; border: 1px solid #eee; border-radius: 3px;">
                </td>

                ${requiresCategory ? 
                    `<td style="padding: 10px; border: 1px solid #ccc;">
                        <select data-field="category_id" data-id="${itemId}" style="padding: 5px; border: 1px solid #eee; border-radius: 3px;">
                            ${categoryLookups.map(c => 
                                `<option value="${c.cat_id}" ${item.category_id === c.cat_id ? 'selected' : ''}>${c.name}</option>`
                            ).join('')}
                        </select>
                    </td>` : ''}
                
                ${requiresStatus ? 
                    `<td style="padding: 10px; border: 1px solid #ccc;">
                        <select data-field="status" data-id="${itemId}" style="padding: 5px; border: 1px solid #eee; border-radius: 3px;">
                            <option value="Active" ${item.status === 'Active' ? 'selected' : ''}>Active</option>
                            <option value="InActive" ${item.status === 'InActive' ? 'selected' : ''}>InActive</option>
                        </select>
                    </td>` : ''}

                ${isSortable ? 
                    `<td style="padding: 10px; border: 1px solid #ccc;">
                        <input type="number" value="${item.sort_order}" data-field="sort_order" data-id="${itemId}" style="width: 80px; padding: 5px; border: 1px solid #eee; border-radius: 3px;">
                    </td>` : ''}
                
                <td style="padding: 10px; border: 1px solid #ccc; text-align: center;">
                    <button style="background-color: #007bff; color: white; border: none; padding: 5px 10px; cursor: pointer; margin-right: 5px; border-radius: 3px;" 
                            onclick="updateLookupItem('${tableName}', '${idField}', '${itemId}')">Update</button>
                    <button style="background-color: #dc3545; color: white; border: none; padding: 5px 10px; cursor: pointer; border-radius: 3px;" 
                            onclick="deleteLookupItem('${tableName}', '${idField}', '${itemId}')">Delete</button>
                </td>
            </tr>
        `;
    });

    html += `</tbody></table>`;
    container.innerHTML = html;
}

// CRUD: Create
function createLookupItem(tableName, idField) {
    const nameInput = document.getElementById(`${tableName}-new-name`);
    const statusSelect = document.getElementById(`${tableName}-new-status`);
    const sortInput = document.getElementById(`${tableName}-new-sort`);
    const categorySelect = document.getElementById(`${tableName}-new-category`);

    if (!nameInput.value.trim()) {
        alert("Name cannot be empty.");
        return;
    }
    if (categorySelect && !categorySelect.value) {
        alert("Please select a Parent Category.");
        return;
    }
    
    const newItem = {
        name: nameInput.value,
        status: statusSelect ? statusSelect.value : undefined,
        sort_order: sortInput ? parseInt(sortInput.value) : undefined,
        category_id: categorySelect ? categorySelect.value : undefined
    };

    fetch(`/api/data_model/${tableName}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem)
    })
    .then(response => {
        if (!response.ok) return response.json().then(err => { throw new Error(err.error || 'Failed to create item'); });
        return response.json();
    })
    .then(() => {
        nameInput.value = '';
        if (statusSelect) statusSelect.value = 'Active';
        if (sortInput) sortInput.value = 99;
        if (categorySelect) categorySelect.value = '';
        
        // Reload lookup data globally
        reloadLookupData().then(() => {
            loadLookupTable(tableName);
        });
    })
    .catch(error => {
        showNotification('Error creating item: ' + error.message, 'error');
        console.error('Create error:', error);
    });
}

// CRUD: Update
function updateLookupItem(tableName, idField, itemId) {
    const row = document.getElementById(`row-${tableName}-${itemId}`);
    const name = row.querySelector(`input[data-field="name"]`).value;
    const statusElement = row.querySelector(`select[data-field="status"]`);
    const sortElement = row.querySelector(`input[data-field="sort_order"]`);
    const categoryElement = row.querySelector(`select[data-field="category_id"]`);

    const updatedItem = { 
        name, 
        status: statusElement ? statusElement.value : undefined,
        sort_order: sortElement ? parseInt(sortElement.value) : undefined,
        category_id: categoryElement ? categoryElement.value : undefined
    };

    fetch(`/api/data_model/${tableName}/${itemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedItem)
    })
    .then(response => {
        if (!response.ok) return response.json().then(err => { throw new Error(err.error || 'Failed to update item'); });
        showNotification('Item updated successfully!', 'success');
        
        // Reload lookup data globally
        reloadLookupData().then(() => {
            loadLookupTable(tableName);
        });
    })
    .catch(error => {
        showNotification('Error updating item: ' + error.message, 'error');
        console.error('Update error:', error);
    });
}

// CRUD: Delete
function deleteLookupItem(tableName, idField, itemId) {
    if (!confirm(`Are you sure you want to delete this item (${itemId})? This action cannot be undone.`)) return;

    fetch(`/api/data_model/${tableName}/${itemId}`, {
        method: 'DELETE'
    })
    .then(response => {
        if (!response.ok) return response.json().then(err => { throw new Error(err.error || 'Failed to delete item'); });
        
        document.getElementById(`row-${tableName}-${itemId}`).remove();
        showNotification('Item deleted successfully!', 'success');
        
        // Reload lookup data globally
        reloadLookupData().then(() => {
            if (tableName === 'categories') {
                loadLookupTable(tableName); 
            }
        });
    })
    .catch(error => {
        showNotification('Error deleting item: ' + error.message, 'error');
        console.error('Delete error:', error);
    });
}


// ========================================================================
//                        WIKI DATA MODEL CUSTOMIZATION
// ========================================================================

/**
 * Setup Wiki Data Model Customization Tab
 */
/**
 * Setup Wiki Data Model Customization (EXACT COPY of Task Data Model)
 */
function setupWikiDataModelCustomization(container) {
    const tableConfigs = {
        'wiki_categories': { name: 'Wiki Categories', id_field: 'cat_id', requires_status: true, is_sortable: false, requires_category: false },
        'wiki_subcategories': { name: 'Wiki Sub-Categories', id_field: 'scat_id', requires_status: true, is_sortable: false, requires_category: true },
        'wiki_projects': { name: 'Wiki Projects', id_field: 'prj_id', requires_status: true, is_sortable: false, requires_category: false },
        'wiki_groups': { name: 'Wiki Groups', id_field: 'grp_id', requires_status: true, is_sortable: false, requires_category: false },
        'wiki_button_labels': { name: 'Wiki Button Labels', id_field: 'id', requires_status: false, is_sortable: false, requires_category: false }
    };

    let html = `<h3>Wiki Data Model</h3>`;
    html += `<p>Manage lookup tables and reference data used for wiki pages.</p>`;

    // Dropdown to select table
    html += `
        <div style="margin-bottom: 20px;">
            <label for="wiki-table-selector" style="font-weight: 500; margin-right: 10px;">Select Lookup Table:</label>
            <select id="wiki-table-selector" onchange="loadWikiLookupTable(this.value)" style="padding: 8px; border: 1px solid #ccc; border-radius: 4px;">
                ${Object.keys(tableConfigs).map(key => 
                    `<option value="${key}">${tableConfigs[key].name}</option>`
                ).join('')}
            </select>
        </div>
    `;

    html += `<div id="wiki-lookup-table-content"></div>`;
    container.innerHTML = html;

    // Load the default table
    loadWikiLookupTable('wiki_categories');
}

// Load and display a specific wiki lookup table
function loadWikiLookupTable(tableName) {
    fetch(`/api/wiki_data_model/${tableName}`)
        .then(response => {
            if (!response.ok) throw new Error(`Failed to fetch ${tableName}`);
            return response.json();
        })
        .then(data => {
            renderWikiLookupTableCRUD(tableName, data);
        })
        .catch(error => {
            document.getElementById('wiki-lookup-table-content').innerHTML = `<p style="color:red;">Error loading ${tableName}: ${error.message}</p>`;
            console.error(`Error fetching ${tableName}:`, error);
        });
}

// Render CRUD interface for wiki lookup table (EXACT COPY of Task Data Model)
function renderWikiLookupTableCRUD(tableName, data) {
    const container = document.getElementById('wiki-lookup-table-content');
    
    const tableConfigs = {
        'wiki_categories': { name: 'Wiki Categories', id_field: 'cat_id', requires_status: true, is_sortable: false, requires_category: false },
        'wiki_subcategories': { name: 'Wiki Sub-Categories', id_field: 'scat_id', requires_status: true, is_sortable: false, requires_category: true },
        'wiki_projects': { name: 'Wiki Projects', id_field: 'prj_id', requires_status: true, is_sortable: false, requires_category: false },
        'wiki_groups': { name: 'Wiki Groups', id_field: 'grp_id', requires_status: true, is_sortable: false, requires_category: false },
        'wiki_button_labels': { name: 'Wiki Button Labels', id_field: 'id', requires_status: false, is_sortable: false, requires_category: false }
    };

    const config = tableConfigs[tableName];
    if (!config) {
        container.innerHTML = `<p style="color:red;">Unknown table: ${tableName}</p>`;
        return;
    }

    // Get wiki categories for subcategory dropdown
    let wikiCategories = [];
    if (config.requires_category && data.categories) {
        wikiCategories = data.categories;
    }

    const itemType = config.name;
    const idField = config.id_field;
    let html = `<h4>${itemType}</h4>`;

    const requiresStatus = config.requires_status;
    const isSortable = config.is_sortable;
    const requiresCategory = config.requires_category;
    const isButtonLabels = (tableName === 'wiki_button_labels');

    // Add New Section (EXACT like Task Data Model) - NOT for button labels
    if (!isButtonLabels) {
        html += `
            <div style="background-color: #e9f5ff; padding: 15px; border-radius: 4px; margin-bottom: 20px;">
                <h5>Add New ${itemType.replace('Wiki ', '').slice(0, -1)}</h5>
                
                <input type="text" id="${tableName}-new-name" placeholder="Name" style="padding: 8px; margin-right: 10px; border: 1px solid #ccc; border-radius: 4px;">
                
                ${requiresCategory ? `
                    <select id="${tableName}-new-category" style="padding: 8px; margin-right: 10px; border: 1px solid #ccc; border-radius: 4px;">
                        <option value="">-- Select Parent Category --</option>
                        ${wikiCategories.map(c => `<option value="${c.cat_id}">${c.name}</option>`).join('')}
                    </select>` : ''}

                ${requiresStatus ? `
                    <select id="${tableName}-new-status" style="padding: 8px; margin-right: 10px; border: 1px solid #ccc; border-radius: 4px;">
                        <option value="Active">Active</option>
                        <option value="InActive">InActive</option>
                    </select>` : ''}

                ${isSortable ? `
                    <input type="number" id="${tableName}-new-sort" placeholder="Sort Order" value="99" style="width: 100px; padding: 8px; margin-right: 10px; border: 1px solid #ccc; border-radius: 4px;">` : ''}

                <button class="save-button" style="margin-top: 0; padding: 8px 15px; font-size: 1em;" 
                        onclick="createWikiLookupItem('${tableName}', '${idField}')">Add</button>
            </div>
        `;
    }

    // Table with INLINE editing (EXACT like Task Data Model)
    html += `<table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
        <thead>
            <tr style="background-color: #f0f0f0;">
                <th style="padding: 10px; border: 1px solid #ccc; text-align: left;">${idField.toUpperCase()}</th>
                <th style="padding: 10px; border: 1px solid #ccc; text-align: left;">${isButtonLabels ? 'Label' : 'Name'}</th>
                ${requiresCategory ? '<th style="padding: 10px; border: 1px solid #ccc; text-align: left;">Parent Category</th>' : ''}
                ${requiresStatus ? '<th style="padding: 10px; border: 1px solid #ccc; text-align: left;">Status</th>' : ''}
                ${isSortable ? '<th style="padding: 10px; border: 1px solid #ccc; text-align: left;">Sort</th>' : ''}
                ${isButtonLabels ? '<th style="padding: 10px; border: 1px solid #ccc; text-align: left;">Hierarchy Type</th>' : ''}
                <th style="padding: 10px; border: 1px solid #ccc; text-align: center;">Actions</th>
            </tr>
        </thead>
        <tbody>`;
    
    const items = data.items || data;
    items.forEach(item => {
        const itemId = item[idField];
        
        html += `
            <tr id="row-${tableName}-${itemId}">
                <td style="padding: 10px; border: 1px solid #ccc; font-family: monospace;">${itemId}</td>
                <td style="padding: 10px; border: 1px solid #ccc;">
                    <input type="text" value="${isButtonLabels ? (item.label || '') : (item.name || '')}" data-field="${isButtonLabels ? 'label' : 'name'}" data-id="${itemId}" style="width: 90%; padding: 5px; border: 1px solid #eee; border-radius: 3px;">
                </td>

                ${requiresCategory ? 
                    `<td style="padding: 10px; border: 1px solid #ccc;">
                        <select data-field="category_id" data-id="${itemId}" style="padding: 5px; border: 1px solid #eee; border-radius: 3px;">
                            ${wikiCategories.map(c => 
                                `<option value="${c.cat_id}" ${item.category_id === c.cat_id ? 'selected' : ''}>${c.name}</option>`
                            ).join('')}
                        </select>
                    </td>` : ''}
                
                ${requiresStatus ? 
                    `<td style="padding: 10px; border: 1px solid #ccc;">
                        <select data-field="status" data-id="${itemId}" style="padding: 5px; border: 1px solid #eee; border-radius: 3px;">
                            <option value="Active" ${item.status === 'Active' ? 'selected' : ''}>Active</option>
                            <option value="InActive" ${item.status === 'InActive' ? 'selected' : ''}>InActive</option>
                        </select>
                    </td>` : ''}

                ${isSortable ? 
                    `<td style="padding: 10px; border: 1px solid #ccc;">
                        <input type="number" value="${item.sort_order || 0}" data-field="sort_order" data-id="${itemId}" style="width: 80px; padding: 5px; border: 1px solid #eee; border-radius: 3px;">
                    </td>` : ''}
                
                ${isButtonLabels ? 
                    `<td style="padding: 10px; border: 1px solid #ccc;">
                        <input type="text" value="${item.hierarchy_type || ''}" data-field="hierarchy_type" data-id="${itemId}" readonly style="width: 90%; padding: 5px; border: 1px solid #eee; border-radius: 3px; background-color: #f8f9fa;">
                    </td>` : ''}
                
                <td style="padding: 10px; border: 1px solid #ccc; text-align: center;">
                    <button style="background-color: #007bff; color: white; border: none; padding: 5px 10px; cursor: pointer; margin-right: 5px; border-radius: 3px;" 
                            onclick="updateWikiLookupItem('${tableName}', '${idField}', '${itemId}')">Update</button>
                    ${!isButtonLabels ? `<button style="background-color: #dc3545; color: white; border: none; padding: 5px 10px; cursor: pointer; border-radius: 3px;" 
                            onclick="deleteWikiLookupItem('${tableName}', '${idField}', '${itemId}')">Delete</button>` : ''}
                </td>
            </tr>
        `;
    });

    html += `</tbody></table>`;

    container.innerHTML = html;
}

// Create new wiki lookup item
function createWikiLookupItem(tableName, idField) {
    const name = document.getElementById(`${tableName}-new-name`).value;
    if (!name) {
        alert('Please enter a name');
        return;
    }

    let data = {
        name: name,
        status: 'Active',
        sort_order: 99
    };

    // Get status if applicable
    const statusEl = document.getElementById(`${tableName}-new-status`);
    if (statusEl) {
        data.status = statusEl.value;
    }

    // Get sort order if applicable
    const sortEl = document.getElementById(`${tableName}-new-sort`);
    if (sortEl) {
        data.sort_order = parseInt(sortEl.value) || 99;
    }

    // Get category if applicable
    const categoryEl = document.getElementById(`${tableName}-new-category`);
    if (categoryEl && categoryEl.value) {
        data.category_id = categoryEl.value;
    }

    // Don't generate ID - let backend do it
    
    fetch(`/api/wiki_data_model/${tableName}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(r => r.json())
    .then(() => {
        alert('Item created successfully!');
        // Clear inputs
        document.getElementById(`${tableName}-new-name`).value = '';
        if (sortEl) sortEl.value = '99';
        if (categoryEl) categoryEl.value = '';
        if (statusEl) statusEl.value = 'Active';
        loadWikiLookupTable(tableName);
    })
    .catch(err => alert('Error creating item: ' + err.message));
}

// Update wiki lookup item (from inline editing)
function updateWikiLookupItem(tableName, idField, itemId) {
    const row = document.getElementById(`row-${tableName}-${itemId}`);
    if (!row) return;

    const inputs = row.querySelectorAll('[data-id="' + itemId + '"]');
    const data = {};

    inputs.forEach(input => {
        const field = input.getAttribute('data-field');
        data[field] = input.value;
    });

    fetch(`/api/wiki_data_model/${tableName}/${itemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(r => r.json())
    .then(() => {
        alert('Item updated successfully!');
        loadWikiLookupTable(tableName);
    })
    .catch(err => alert('Error updating item: ' + err.message));
}

// Delete wiki lookup item
function deleteWikiLookupItem(tableName, idField, itemId) {
    if (!confirm('Are you sure you want to delete this item?')) return;

    fetch(`/api/wiki_data_model/${tableName}/${itemId}`, {
        method: 'DELETE'
    })
    .then(r => r.json())
    .then(() => {
        alert('Item deleted successfully!');
        loadWikiLookupTable(tableName);
    })
    .catch(err => alert('Error deleting item: ' + err.message));
}



// ========================================================================
//                        TASKS TABLE VIEW
// ========================================================================

/**
 * Initialize the Tasks Table page
 */
function initializeTasksTable() {
    const container = document.getElementById('tasks-table-container');
    container.innerHTML = '<p>Loading tasks...</p>';
    
    // Fetch both column settings and tasks data
    Promise.all([
        fetch('/api/admin/columns').then(r => r.json()),
        fetch('/api/tasks').then(r => r.json()),
        fetch('/api/lookups').then(r => r.json())
    ])
    .then(([columns, tasks, lookups]) => {
        // Store ALL columns for forms and export
        allColumnSettings = columns.sort((a, b) => a.sort_order - b.sort_order);
        // Store only VISIBLE columns for table display
        columnSettings = columns.filter(c => c.is_visible === 1).sort((a, b) => a.sort_order - b.sort_order);
        allTasks = tasks;
        // Feature-23: Apply hide tasks filter
        filteredTasks = applyHideTasksFilter(tasks);
        lookupData = lookups;
        renderTasksTable();
    })
    .catch(error => {
        container.innerHTML = `<p style="color:red;">Error loading tasks: ${error.message}</p>`;
        console.error('Error loading tasks table:', error);
    });
}

/**
 * Render the tasks table with search and filters
 */
function renderTasksTable() {
    const container = document.getElementById('tasks-table-container');
    
    if (currentView === 'kanban') {
        renderKanbanView();
        return;
    }
    
    // Get filterable columns
    const filterableColumns = columnSettings.filter(c => c.is_filterable === 1);
    
    let html = `
        <div style="margin-bottom: 20px; display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
            <button style="padding: 8px 15px; background-color: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;" onclick="toggleKanbanView()">
                <i class="fa-solid fa-table-columns"></i> Kanban
            </button>
            <button style="padding: 8px 15px; background-color: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;" onclick="openAddTaskModal()">
                <i class="fa-solid fa-plus"></i> Add Task
            </button>
            <input type="text" id="task-search" placeholder="Search tasks..." 
                   style="flex-grow: 1; min-width: 200px; padding: 10px; border: 1px solid #ccc; border-radius: 4px;"
                   oninput="handleTaskSearch(this.value)">
    `;
    
    // Add filter dropdowns inline if there are filterable columns
    if (filterableColumns.length > 0) {
        filterableColumns.forEach(col => {
            const filterValue = activeFilters[col.column_name] || '';
            
            html += `<select onchange="handleFilterChange('${col.column_name}', this.value)" 
                            style="padding: 10px; border: 1px solid #ced4da; border-radius: 4px; min-width: 120px;">`;
            html += `<option value="">${col.display_name}: All</option>`;
            
            // Get unique values for this column
            const uniqueValues = [...new Set(allTasks.map(t => t[col.column_name]).filter(v => v))];
            
            // For lookup columns, get the display names
            uniqueValues.forEach(value => {
                let displayValue = value;
                
                if (col.column_type === 'lookup_projects' && lookupData.projects) {
                    const project = lookupData.projects.find(p => p.prj_id === value);
                    displayValue = project ? project.name : value;
                } else if (col.column_type === 'lookup_categories' && lookupData.categories) {
                    const category = lookupData.categories.find(c => c.cat_id === value);
                    displayValue = category ? category.name : value;
                } else if (col.column_type === 'lookup_subcategories' && lookupData.subcategories) {
                    const subcategory = lookupData.subcategories.find(sc => sc.scat_id === value);
                    displayValue = subcategory ? subcategory.name : value;
                }
                
                const selected = filterValue === value ? 'selected' : '';
                html += `<option value="${value}" ${selected}>${displayValue}</option>`;
            });
            
            html += `</select>`;
        });
        
        html += `
            <button onclick="clearAllFilters()" 
                    style="padding: 10px 15px; background-color: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer; white-space: nowrap;">
                <i class="fa-solid fa-times"></i> Clear
            </button>
        `;
    }
    
    html += `</div>`;
    
    html += `
        <div style="overflow-x: auto; background: white; border-radius: 6px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <table id="tasks-table" class="data-table" style="width: 100%; border-collapse: collapse; min-width: 800px; table-layout: auto;">
                <thead>
                    <tr style="background-color: #f8f9fa; border-bottom: 2px solid #dee2e6;">
                        <th style="padding: 12px; text-align: center; font-weight: 600; font-size: 0.9em; width: 120px;">
                            Actions
                        </th>
    `;
    
    // Render table headers based on visible columns
    columnSettings.forEach(col => {
        html += `
            <th style="padding: 12px; text-align: left; font-weight: 600; cursor: pointer; user-select: none; position: relative; font-size: 0.9em; min-width: 100px; resize: horizontal; overflow: auto;"
                onclick="sortTable('${col.column_name}')">
                <div style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                    ${col.display_name}
                    <span id="sort-${col.column_name}" style="margin-left: 5px; color: #6c757d; font-size: 0.8em;"></span>
                </div>
            </th>
        `;
    });
    
    html += `
                    </tr>
                </thead>
                <tbody id="tasks-table-body">
    `;
    
    // Render task rows
    if (filteredTasks.length === 0) {
        html += `
            <tr>
                <td colspan="${columnSettings.length + 1}" style="padding: 40px; text-align: center; color: #6c757d;">
                    No tasks found
                </td>
            </tr>
        `;
    } else {
        filteredTasks.forEach(task => {
            html += `<tr data-task-id="${task.id}" style="border-bottom: 1px solid #e9ecef; transition: background-color 0.2s;" 
                         onmouseover="this.style.backgroundColor='#f8f9fa'" 
                         onmouseout="this.style.backgroundColor='white'">`;
            
            // Add Actions column FIRST
            html += `
                <td style="padding: 10px; text-align: center; white-space: nowrap;">
                    <button onclick="openEditTaskModalById(${task.id})" style="padding: 5px 10px; margin-right: 5px; background-color: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.85em;" title="Edit">
                        <i class="fa-solid fa-edit"></i>
                    </button>
                    <button onclick="duplicateTask(${task.id})" style="padding: 5px 10px; margin-right: 5px; background-color: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.85em;" title="Duplicate">
                        <i class="fa-solid fa-copy"></i>
                    </button>
                    <button onclick="deleteTask(${task.id})" style="padding: 5px 10px; background-color: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.85em;" title="Delete">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>
            `;
            
            columnSettings.forEach(col => {
                const value = formatCellValue(task[col.column_name], col.column_type);
                const plainText = String(value || '').replace(/<[^>]*>/g, '');
                html += `<td style="padding: 10px; vertical-align: top; font-size: 0.85em; max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${plainText}"><div style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${value}</div></td>`;
            });
            
            html += `</tr>`;
        });
    }
    
    html += `
                </tbody>
            </table>
        </div>
    `;
    
    html += `
        <div style="margin-top: 15px; color: #6c757d; font-size: 0.9em;">
            Showing ${filteredTasks.length} of ${allTasks.length} tasks
        </div>
    `;
    
    container.innerHTML = html;
}

/**
 * Format cell value based on column type
 */
function formatCellValue(value, columnType) {
    if (value === null || value === undefined || value === '') {
        return '<span style="color: #adb5bd;">—</span>';
    }
    
    // Handle lookup types - display the name instead of ID
    if (columnType === 'lookup_projects' && lookupData.projects) {
        const project = lookupData.projects.find(p => p.prj_id === value);
        return project ? project.name : value;
    }
    if (columnType === 'lookup_categories' && lookupData.categories) {
        const category = lookupData.categories.find(c => c.cat_id === value);
        return category ? category.name : value;
    }
    if (columnType === 'lookup_subcategories' && lookupData.subcategories) {
        const subcategory = lookupData.subcategories.find(sc => sc.scat_id === value);
        return subcategory ? subcategory.name : value;
    }
    if (columnType === 'lookup_status') {
        // Add status badge styling
        const statusColors = {
            'TBD': '#6c757d',
            'In Progress': '#007bff',
            'Done': '#28a745',
            'Waiting': '#ffc107',
            'Cancelled': '#dc3545'
        };
        const color = statusColors[value] || '#6c757d';
        return `<span style="background-color: ${color}; color: white; padding: 4px 8px; border-radius: 3px; font-size: 0.85em; font-weight: 500;">${value}</span>`;
    }
    if (columnType === 'lookup_priority') {
        const priorityColors = {
            'Low': '#28a745',
            'Medium': '#ffc107',
            'High': '#fd7e14',
            'Critical': '#dc3545'
        };
        const color = priorityColors[value] || '#6c757d';
        return `<span style="color: ${color}; font-weight: 500;">${value}</span>`;
    }
    
    // Handle dates
    if (columnType === 'date' && value) {
        try {
            const date = new Date(value);
            return date.toLocaleDateString();
        } catch (e) {
            return value;
        }
    }
    
    return value;
}

/**
 * Handle search input
 */
function handleTaskSearch(searchTerm) {
    searchTerm = searchTerm.toLowerCase().trim();
    
    // Start with all tasks
    let tasks = allTasks;
    
    // Apply filters first
    tasks = applyFilters(tasks);
    
    // Then apply search
    if (searchTerm) {
        filteredTasks = tasks.filter(task => {
            return columnSettings.some(col => {
                const value = task[col.column_name];
                if (value === null || value === undefined) return false;
                return String(value).toLowerCase().includes(searchTerm);
            });
        });
    } else {
        filteredTasks = tasks;
    }
    
    // Update only the content, not the entire page (to preserve search input focus)
    if (currentView === 'kanban') {
        updateKanbanContent();
    } else {
        updateTableContent();
    }
}

/**
 * Update only table content (not controls) - prevents search input recreation
 */
function updateTableContent() {
    const tbody = document.getElementById('tasks-table-body');
    if (!tbody) {
        // If tbody doesn't exist, do full render
        renderTasksTable();
        return;
    }
    
    let html = '';
    
    if (filteredTasks.length === 0) {
        html = `
            <tr>
                <td colspan="${columnSettings.length + 1}" style="padding: 40px; text-align: center; color: #6c757d;">
                    No tasks found
                </td>
            </tr>
        `;
    } else {
        filteredTasks.forEach(task => {
            html += '<tr style="border-bottom: 1px solid #dee2e6;">';
            
            columnSettings.forEach(col => {
                let cellValue = task[col.column_name];
                
                if (col.column_type === 'date' && cellValue) {
                    cellValue = new Date(cellValue).toLocaleDateString();
                } else if (col.column_type === 'lookup_projects' && cellValue && lookupData.projects) {
                    const project = lookupData.projects.find(p => p.prj_id === cellValue);
                    cellValue = project ? project.name : cellValue;
                } else if (col.column_type === 'lookup_categories' && cellValue && lookupData.categories) {
                    const category = lookupData.categories.find(c => c.cat_id === cellValue);
                    cellValue = category ? category.name : cellValue;
                } else if (col.column_type === 'lookup_subcategories' && cellValue && lookupData.subcategories) {
                    const subcategory = lookupData.subcategories.find(sc => sc.scat_id === cellValue);
                    cellValue = subcategory ? subcategory.name : cellValue;
                }
                
                if (cellValue === null || cellValue === undefined) {
                    cellValue = '';
                }
                
                // Enhancement-12 & Bug-5: Detect and format URLs
                if (cellValue && col.display_name && col.display_name.toLowerCase().includes('url')) {
                    // Make sure URL has protocol
                    let urlValue = String(cellValue).trim();
                    if (urlValue && !urlValue.match(/^https?:\/\//i)) {
                        // Add https:// if missing
                        urlValue = 'https://' + urlValue.replace(/^\/+/, '');
                    }
                    cellValue = `<a href="${urlValue}" target="_blank" rel="noopener noreferrer" style="color: #007bff; text-decoration: underline;">${cellValue}</a>`;
                }
                
                html += `<td style="padding: 12px; font-size: 0.9em;">${cellValue}</td>`;
            });
            
            html += `
                <td style="padding: 12px; text-align: center;">
                    <button onclick="editTask(${task.id})" class="action-btn" title="Edit" style="margin-right: 5px; padding: 6px 10px; background-color: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.85em;">
                        <i class="fa-solid fa-edit"></i>
                    </button>
                    <button onclick="archiveTask(${task.id})" class="action-btn" title="Archive" style="margin-right: 5px; padding: 6px 10px; background-color: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.85em;">
                        <i class="fa-solid fa-box-archive"></i>
                    </button>
                    <button onclick="deleteTask(${task.id})" class="action-btn" title="Delete" style="padding: 8px 15px; background-color: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;" style="padding: 6px 10px; font-size: 0.85em;">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>
            </tr>
            `;
        });
    }
    
    tbody.innerHTML = html;
}

/**
 * Update only kanban content (not controls) - prevents search input recreation
 */
function updateKanbanContent() {
    const statuses = lookupData.lkp_status || [];
    
    statuses.forEach(status => {
        const statusName = status.name;
        const column = document.querySelector(`.kanban-column[data-status="${statusName}"]`);
        if (!column) return;
        
        const cardsContainer = column.querySelector('.kanban-cards');
        if (!cardsContainer) return;
        
        const tasksInStatus = filteredTasks.filter(t => t.status_name === statusName);
        
        let html = '';
        tasksInStatus.forEach(task => {
            html += renderKanbanCard(task);
        });
        
        cardsContainer.innerHTML = html;
        
        // Update count in header
        const header = column.querySelector('div');
        if (header) {
            const headerColor = header.style.backgroundColor;
            header.innerHTML = `${statusName} (${tasksInStatus.length})`;
            header.style.backgroundColor = headerColor;
        }
    });
}

/**
 * Handle filter change
 */
function handleFilterChange(columnName, value) {
    if (value) {
        activeFilters[columnName] = value;
    } else {
        delete activeFilters[columnName];
    }
    
    // Apply filters and re-render
    filteredTasks = applyFilters(allTasks);
    renderTasksTable();
}

/**
 * Apply active filters to tasks
 */
function applyFilters(tasks) {
    let filtered = tasks;
    
    Object.keys(activeFilters).forEach(columnName => {
        const filterValue = activeFilters[columnName];
        filtered = filtered.filter(task => task[columnName] === filterValue);
    });
    
    return filtered;
}

/**
 * Clear all filters
 */
function clearAllFilters() {
    activeFilters = {};
    filteredTasks = allTasks;
    renderTasksTable();
}

/**
 * Sort table by column
 */
function sortTable(columnName) {
    // Toggle sort direction if clicking same column
    if (currentSortColumn === columnName) {
        currentSortDirection = currentSortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        currentSortColumn = columnName;
        currentSortDirection = 'asc';
    }
    
    // Sort the filtered tasks
    filteredTasks.sort((a, b) => {
        let aVal = a[columnName];
        let bVal = b[columnName];
        
        // Handle null/undefined
        if (aVal === null || aVal === undefined) aVal = '';
        if (bVal === null || bVal === undefined) bVal = '';
        
        // Convert to strings for comparison
        aVal = String(aVal).toLowerCase();
        bVal = String(bVal).toLowerCase();
        
        if (aVal < bVal) return currentSortDirection === 'asc' ? -1 : 1;
        if (aVal > bVal) return currentSortDirection === 'asc' ? 1 : -1;
        return 0;
    });
    
    // Update sort indicators
    document.querySelectorAll('[id^="sort-"]').forEach(el => {
        el.textContent = '';
    });
    
    const sortIcon = currentSortDirection === 'asc' ? '▲' : '▼';
    const sortElement = document.getElementById(`sort-${columnName}`);
    if (sortElement) {
        sortElement.textContent = sortIcon;
    }
    
    renderTasksTable();
}

// ========================================================================
//                        KANBAN VIEW
// ========================================================================

/**
 * Toggle between table and kanban view
 */
function toggleKanbanView() {
    currentView = currentView === 'table' ? 'kanban' : 'table';
    renderTasksTable();
}

/**
 * Render Kanban view
 */
function renderKanbanView() {
    const container = document.getElementById('tasks-table-container');
    
    // Get all status values from lookup
    const statuses = lookupData.lkp_status || [];
    
    // Get filterable columns
    const filterableColumns = columnSettings.filter(c => c.is_filterable === 1);
    
    let html = `
        <div style="margin-bottom: 20px; display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
            <button style="padding: 8px 15px; background-color: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;" onclick="toggleKanbanView()">
                <i class="fa-solid fa-table"></i> Table View
            </button>
            <button style="padding: 8px 15px; background-color: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;" onclick="openAddTaskModal()">
                <i class="fa-solid fa-plus"></i> Add Task
            </button>
            <input type="text" id="task-search" placeholder="Search tasks..." 
                   style="flex-grow: 1; min-width: 200px; padding: 10px; border: 1px solid #ccc; border-radius: 4px;"
                   oninput="handleTaskSearch(this.value)">
    `;
    
    // Add filter dropdowns inline if there are filterable columns
    if (filterableColumns.length > 0) {
        filterableColumns.forEach(col => {
            const filterValue = activeFilters[col.column_name] || '';
            
            html += `<select onchange="handleFilterChange('${col.column_name}', this.value)" 
                            style="padding: 10px; border: 1px solid #ced4da; border-radius: 4px; min-width: 120px;">`;
            html += `<option value="">${col.display_name}: All</option>`;
            
            // Get unique values for this column
            const uniqueValues = [...new Set(allTasks.map(t => t[col.column_name]).filter(v => v))];
            
            // For lookup columns, get the display names
            uniqueValues.forEach(value => {
                let displayValue = value;
                
                if (col.column_type === 'lookup_projects' && lookupData.projects) {
                    const project = lookupData.projects.find(p => p.prj_id === value);
                    displayValue = project ? project.name : value;
                } else if (col.column_type === 'lookup_categories' && lookupData.categories) {
                    const category = lookupData.categories.find(c => c.cat_id === value);
                    displayValue = category ? category.name : value;
                }
                
                const selected = filterValue === value ? 'selected' : '';
                html += `<option value="${value}" ${selected}>${displayValue}</option>`;
            });
            
            html += `</select>`;
        });
        
        html += `
            <button onclick="clearAllFilters()" 
                    style="padding: 10px 15px; background-color: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer; white-space: nowrap;">
                <i class="fa-solid fa-times"></i> Clear
            </button>
        `;
    }
    
    html += `</div>`;
    
    html += `
        <div style="display: flex; gap: 15px; overflow-x: auto; padding-bottom: 20px;">
    `;
    
    // Create a column for each status
    statuses.forEach(status => {
        const statusName = status.name;
        const tasksInStatus = filteredTasks.filter(t => t.status_name === statusName);
        
        // Status colors
        const statusColors = {
            'TBD': '#6c757d',
            'In Progress': '#007bff',
            'Done': '#28a745',
            'Waiting': '#ffc107',
            'Cancelled': '#dc3545'
        };
        const headerColor = statusColors[statusName] || '#6c757d';
        
        html += `
            <div class="kanban-column" data-status="${statusName}" 
                 style="min-width: 280px; background-color: #f8f9fa; border-radius: 8px; padding: 10px; flex-shrink: 0;"
                 ondrop="handleKanbanDrop(event)" 
                 ondragover="handleKanbanDragOver(event)">
                
                <div style="background-color: ${headerColor}; color: white; padding: 10px; border-radius: 6px; margin-bottom: 10px; font-weight: 600;">
                    ${statusName} (${tasksInStatus.length})
                </div>
                
                <div class="kanban-cards" style="min-height: 100px;">
        `;
        
        // Render cards for this status
        tasksInStatus.forEach(task => {
            html += renderKanbanCard(task);
        });
        
        html += `
                </div>
            </div>
        `;
    });
    
    html += `</div>`;
    
    html += `
        <div style="margin-top: 15px; color: #6c757d; font-size: 0.9em;">
            Showing ${filteredTasks.length} of ${allTasks.length} tasks
        </div>
    `;
    
    container.innerHTML = html;
}

/**
 * Render a single Kanban card
 */
function renderKanbanCard(task) {
    // Color palette for auto-generation
    const colorPalette = [
        '#6c757d', // Gray
        '#17a2b8', // Cyan
        '#007bff', // Blue  
        '#28a745', // Green
        '#ffc107', // Yellow
        '#fd7e14', // Orange
        '#dc3545', // Red
        '#6f42c1', // Purple
        '#20c997', // Teal
        '#e83e8c'  // Pink
    ];
    
    // Function to get stage color from database or auto-generate
    const getStageColor = (stageName) => {
        const stage = (lookupData.lkp_stage || []).find(s => s.name === stageName);
        if (stage && stage.color) {
            return stage.color;
        }
        // Auto-generate: use palette based on index
        const stageIndex = (lookupData.lkp_stage || []).findIndex(s => s.name === stageName);
        return colorPalette[stageIndex % colorPalette.length];
    };
    
    // Determine border color based on current grouping mode
    let borderColor;
    
    if (projectGroupBy === 'stage') {
        // When grouped by STAGE → border shows STAGE color from database
        borderColor = getStageColor(task.stage_name);
    } else {
        // When grouped by STATUS → border shows STATUS color (Done=Green)
        const statusColors = {
            'TBD': '#6c757d',
            'In Progress': '#007bff',
            'Done': '#28a745',
            'Waiting': '#ffc107',
            'Cancelled': '#dc3545'
        };
        borderColor = statusColors[task.status_name] || '#6c757d';
    }
    
    // Keep cards white background - no stage tints
    let backgroundColor = 'white';
    
    // Get task group (text_col_8)
    const taskGroup = task.text_col_8 || '';
    
    return `
        <div class="kanban-card" 
             draggable="true"
             data-task-id="${task.id}"
             data-current-status="${task.status_name}"
             ondragstart="handleKanbanDragStart(event)"
             onclick="editTask(${task.id})"
             style="background: ${backgroundColor}; border-radius: 6px; padding: 12px; margin-bottom: 10px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); cursor: pointer; border-left: 4px solid ${borderColor}; transition: transform 0.2s, box-shadow 0.2s;"
             onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 4px 8px rgba(0,0,0,0.15)'"
             onmouseout="this.style.transform=''; this.style.boxShadow='0 1px 3px rgba(0,0,0,0.1)'">
            
            <div style="font-weight: 600; margin-bottom: 8px; font-size: 0.9em; color: #212529;">
                ${task.title}
            </div>
            
            ${taskGroup ? `<div style="font-size: 0.8em; color: #6c757d; margin-bottom: 6px;">
                <i class="fa-solid fa-tag"></i> ${taskGroup}
            </div>` : ''}
        </div>
    `;
}

/**
 * Handle drag start for Kanban cards
 */
function handleKanbanDragStart(event) {
    const taskId = event.target.dataset.taskId;
    const currentStatus = event.target.dataset.currentStatus;
    event.dataTransfer.setData('taskId', taskId);
    event.dataTransfer.setData('currentStatus', currentStatus);
    event.target.style.opacity = '0.5';
}

/**
 * Handle drag over for Kanban columns
 */
function handleKanbanDragOver(event) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
}

/**
 * Handle drop on Kanban column
 */
function handleKanbanDrop(event) {
    event.preventDefault();
    
    const taskId = event.dataTransfer.getData('taskId');
    const currentStatus = event.dataTransfer.getData('currentStatus');
    
    // Find the column element
    let column = event.target;
    while (column && !column.classList.contains('kanban-column')) {
        column = column.parentElement;
    }
    
    if (!column) return;
    
    const newStatus = column.dataset.status;
    
    // Reset opacity
    document.querySelectorAll('.kanban-card').forEach(card => {
        card.style.opacity = '1';
    });
    
    // If status hasn't changed, do nothing
    if (currentStatus === newStatus) return;
    
    // Update task status via API
    updateTaskStatus(taskId, newStatus);
}

/**
 * Update task status via API
 */
function updateTaskStatus(taskId, newStatus) {
    fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status_name: newStatus })
    })
    .then(response => {
        if (!response.ok) throw new Error('Failed to update task');
        return response.json();
    })
    .then(() => {
        // Update local data
        const task = allTasks.find(t => t.id == taskId);
        if (task) {
            task.status_name = newStatus;
        }
        const filteredTask = filteredTasks.find(t => t.id == taskId);
        if (filteredTask) {
            filteredTask.status_name = newStatus;
        }
        
        // Re-render
        renderKanbanView();
    })
    .catch(error => {
        showNotification('Error updating task: ' + error.message, 'error');
        console.error('Update error:', error);
    });
}

// ========================================================================
//                        ADD TASK MODAL
// ========================================================================

/**
 * Open Add Task Modal
 */
function openAddTaskModal() {
    console.log('Opening Add Task Modal...');
    console.log('allColumnSettings available:', typeof allColumnSettings !== 'undefined');
    console.log('allColumnSettings:', allColumnSettings);
    
    // Function to build and show modal
    const buildModal = (columns) => {
        console.log('Building modal with', columns.length, 'columns');
        
        const modal = document.createElement('div');
        modal.id = 'add-task-modal';
        modal.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
            background-color: rgba(0,0,0,0.5); display: flex; align-items: center; 
            justify-content: center; z-index: 1000;
        `;
        
        let formFields = '';
        columns.forEach(col => {
            // Skip auto-generated fields
            if (col.column_name === 'id') return;
            
            let fieldHtml = '';
            const label = col.display_name;
            const name = col.column_name;
            
            console.log('Adding field:', name, 'type:', col.column_type);
            
            if (col.column_type === 'text') {
                fieldHtml = `<input type="text" id="task-${name}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">`;
            } else if (col.column_type === 'date') {
                fieldHtml = `<input type="date" id="task-${name}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">`;
            } else if (col.column_type === 'number') {
                fieldHtml = `<input type="number" id="task-${name}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">`;
            } else if (col.column_type === 'lookup_status') {
                fieldHtml = `<select id="task-${name}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">`;
                (lookupData.lkp_status || []).forEach(s => {
                    fieldHtml += `<option value="${s.name}">${s.name}</option>`;
                });
                fieldHtml += `</select>`;
            } else if (col.column_type === 'lookup_priority') {
                fieldHtml = `<select id="task-${name}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                    <option value="">None</option>`;
                (lookupData.lkp_priority || []).forEach(p => {
                    fieldHtml += `<option value="${p.name}">${p.name}</option>`;
                });
                fieldHtml += `</select>`;
            } else if (col.column_type === 'lookup_stage') {
                fieldHtml = `<select id="task-${name}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">`;
                (lookupData.lkp_stage || []).forEach(s => {
                    const selected = s.name === 'Backlog' ? ' selected' : '';
                    fieldHtml += `<option value="${s.name}"${selected}>${s.name}</option>`;
                });
                fieldHtml += `</select>`;
            } else if (col.column_type === 'lookup_environment') {
                fieldHtml = `<select id="task-${name}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                    <option value="">None</option>`;
                (lookupData.lkp_environment || []).forEach(e => {
                    fieldHtml += `<option value="${e.name}">${e.name}</option>`;
                });
                fieldHtml += `</select>`;
            } else if (col.column_type === 'lookup_projects') {
                // Only show active projects
                let activeProjects = (lookupData.projects || []).filter(p => p.status && p.status.toLowerCase() === 'active');
                if (activeProjects.length === 0) {
                    activeProjects = lookupData.projects || [];
                }
                fieldHtml = `<select id="task-${name}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                    <option value="">None</option>`;
                activeProjects.forEach(p => {
                    fieldHtml += `<option value="${p.prj_id}">${p.name}</option>`;
                });
                fieldHtml += `</select>`;
            } else if (col.column_type === 'lookup_categories') {
                // Only show active categories
                let activeCategories = (lookupData.categories || []).filter(c => !c.status || c.status.toLowerCase() === 'active');
                if (activeCategories.length === 0) {
                    activeCategories = lookupData.categories || [];
                }
                fieldHtml = `<select id="task-${name}" onchange="filterSubcategories('task')" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                    <option value="">None</option>`;
                activeCategories.forEach(c => {
                    fieldHtml += `<option value="${c.cat_id}">${c.name}</option>`;
                });
                fieldHtml += `</select>`;
            } else if (col.column_type === 'lookup_subcategories') {
                // Only show active subcategories
                let activeSubcategories = (lookupData.subcategories || []).filter(sc => !sc.status || sc.status.toLowerCase() === 'active');
                if (activeSubcategories.length === 0) {
                    activeSubcategories = lookupData.subcategories || [];
                }
                fieldHtml = `<select id="task-${name}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                    <option value="">None (select category first)</option>`;
                activeSubcategories.forEach(sc => {
                    fieldHtml += `<option value="${sc.scat_id}" data-category="${sc.category_id || sc.cat_id}">${sc.name}</option>`;
                });
                fieldHtml += `</select>`;
            } else {
                fieldHtml = `<input type="text" id="task-${name}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">`;
            }
            
            formFields += `
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: 500; color: #495057;">
                        ${label}${col.column_name === 'title' || col.column_name === 'status_name' ? ' *' : ''}
                    </label>
                    ${fieldHtml}
                </div>
            `;
        });
        
        console.log('Form fields HTML length:', formFields.length);
        
        modal.innerHTML = `
            <div style="background: white; border-radius: 8px; padding: 30px; max-width: 600px; width: 90%; max-height: 80vh; overflow-y: auto; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                <h2 style="margin: 0 0 20px 0; color: #212529;">
                    <i class="fa-solid fa-plus-circle"></i> Add New Task
                </h2>
                
                <form id="add-task-form" onsubmit="handleAddTaskSubmit(event); return false;">
                    <div style="display: flex; gap: 10px; margin-bottom: 20px; position: sticky; top: 0; background: white; z-index: 10; padding-bottom: 10px; border-bottom: 2px solid #dee2e6;">
                        <button type="submit" style="padding: 8px 15px; background-color: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em; flex: 1;">
                            <i class="fa-solid fa-check"></i> Save Task
                        </button>
                        <button type="button" onclick="closeAddTaskModal()" style="padding: 8px 15px; background-color: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em; flex: 1;">
                            <i class="fa-solid fa-times"></i> Cancel
                        </button>
                    </div>
                    
                    ${formFields}
                </form>
            </div>
        `;
        
        document.body.appendChild(modal);
        console.log('Modal added to DOM');
    };
    
    // Check if allColumnSettings is already loaded
    if (allColumnSettings && allColumnSettings.length > 0) {
        console.log('Using cached allColumnSettings');
        buildModal(allColumnSettings);
    } else {
        // Fetch all columns from API
        console.log('Fetching all columns from API...');
        fetch('/api/admin/columns')
            .then(response => response.json())
            .then(data => {
                console.log('Fetched all columns:', data.length, 'columns');
                allColumnSettings = data; // Cache for future use
                buildModal(data);
            })
            .catch(error => {
                console.error('Error fetching column settings:', error);
                alert('Unable to load form fields. Error: ' + error.message);
            });
    }
}

/**
 * Filter subcategories based on selected category
 */
function filterSubcategories(prefix) {
    const categorySelect = document.getElementById(`${prefix}-category_id`);
    const subcategorySelect = document.getElementById(`${prefix}-subcategory_id`);
    
    if (!categorySelect || !subcategorySelect) return;
    
    const selectedCategory = categorySelect.value;
    const allOptions = Array.from(subcategorySelect.options);
    
    // Show/hide options based on category
    allOptions.forEach(option => {
        if (option.value === '') {
            option.style.display = '';
            option.textContent = selectedCategory ? 'None' : 'None (select category first)';
        } else {
            const optionCategory = option.getAttribute('data-category');
            if (!selectedCategory || optionCategory === selectedCategory) {
                option.style.display = '';
            } else {
                option.style.display = 'none';
            }
        }
    });
    
    // Reset selection if current value is now hidden
    const currentOption = subcategorySelect.options[subcategorySelect.selectedIndex];
    if (currentOption && currentOption.style.display === 'none') {
        subcategorySelect.value = '';
    }
}

/**
 * Close Add Task Modal
 */
function closeAddTaskModal() {
    const modal = document.getElementById('add-task-modal');
    if (modal) {
        modal.remove();
    }
}

/**
 * Handle Add Task Form Submission
 */
function handleAddTaskSubmit(event) {
    event.preventDefault();
    
    const taskData = {};
    const allColumns = columnSettings; // Use all columns
    
    allColumns.forEach(col => {
        if (col.column_name === 'id') return;
        
        const field = document.getElementById(`task-${col.column_name}`);
        if (field) {
            const value = field.value.trim();
            // Always add the field to taskData, even if empty (for validation)
            taskData[col.column_name] = value || null;
        }
    });
    
    // Validate required fields
    if (!taskData.title || taskData.title === null) {
        alert('Task Name is required');
        return;
    }
    if (!taskData.status_name || taskData.status_name === null) {
        alert('Status is required');
        return;
    }
    
    // Submit to API
    fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData)
    })
    .then(response => {
        if (!response.ok) throw new Error('Failed to create task');
        return response.json();
    })
    .then(newTask => {
        showNotification('Task created successfully!', 'success');
        closeAddTaskModal();
        
        // Refresh tasks
        initializeTasksTable();
    })
    .catch(error => {
        alert('Error creating task: ' + error.message);
        console.error('Create task error:', error);
    });
}

/**
 * Edit existing task
 */
function editTask(taskId) {
    const task = allTasks.find(t => t.id === taskId);
    if (!task) {
        alert('Task not found');
        return;
    }
    
    // Check if columnSettings is loaded
    if (!columnSettings || columnSettings.length === 0) {
        console.log('[editTask] columnSettings empty, fetching...');
        fetch('/api/admin/columns')
            .then(r => r.json())
            .then(columns => {
                columnSettings = columns;
                console.log('[editTask] Loaded columnSettings:', columns.length, 'columns');
                openEditTaskModal(task);
            })
            .catch(err => {
                console.error('[editTask] Error loading columns:', err);
                alert('Error loading form. Please try again.');
            });
        return;
    }
    
    openEditTaskModal(task);
}

/**
 * Open edit task modal with form
 */
/**
 * Open Edit Task Modal by ID - wrapper that fetches task then opens modal
 */
function openEditTaskModalById(taskId) {
    console.log('[openEditTaskModalById] Called with ID:', taskId);
    console.log('[openEditTaskModalById] allTasks length:', allTasks.length);
    
    // Find the task in allTasks array
    const task = allTasks.find(t => t.id === taskId);
    
    if (!task) {
        console.error('[openEditTaskModalById] Task not found for ID:', taskId);
        alert('Task not found');
        return;
    }
    
    console.log('[openEditTaskModalById] Found task:', task);
    openEditTaskModal(task);
}
window.openEditTaskModalById = openEditTaskModalById;

/**
 * Open Edit Task Modal
 */
function openEditTaskModal(task) {
    const modal = document.createElement('div');
    modal.id = 'edit-task-modal';
    modal.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
        background-color: rgba(0,0,0,0.5); display: flex; align-items: center; 
        justify-content: center; z-index: 1000;
    `;
    
    // Get ALL columns (including hidden ones) for the form
    const allColumns = allColumnSettings;
    
    let formFields = '';
    allColumns.forEach(col => {
        if (col.column_name === 'id') return;
        
        let fieldHtml = '';
        const label = col.display_name;
        const name = col.column_name;
        const currentValue = task[name] || '';
        
        if (col.column_type === 'text') {
            fieldHtml = `<input type="text" id="task-${name}" value="${currentValue}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">`;
        } else if (col.column_type === 'date') {
            // Fix: Extract only YYYY-MM-DD from datetime string
            let dateValue = currentValue;
            if (dateValue && dateValue.includes('T')) {
                dateValue = dateValue.split('T')[0];
            }
            fieldHtml = `<input type="date" id="task-${name}" value="${dateValue}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">`;
        } else if (col.column_type === 'number') {
            fieldHtml = `<input type="number" id="task-${name}" value="${currentValue}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">`;
        } else if (col.column_type === 'lookup_status') {
            fieldHtml = `<select id="task-${name}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">`;
            (lookupData.lkp_status || []).forEach(s => {
                const selected = s.name === currentValue ? 'selected' : '';
                fieldHtml += `<option value="${s.name}" ${selected}>${s.name}</option>`;
            });
            fieldHtml += `</select>`;
        } else if (col.column_type === 'lookup_priority') {
            fieldHtml = `<select id="task-${name}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                <option value="">None</option>`;
            (lookupData.lkp_priority || []).forEach(p => {
                const selected = p.name === currentValue ? 'selected' : '';
                fieldHtml += `<option value="${p.name}" ${selected}>${p.name}</option>`;
            });
            fieldHtml += `</select>`;
        } else if (col.column_type === 'lookup_stage') {
            fieldHtml = `<select id="task-${name}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                <option value="">None</option>`;
            (lookupData.lkp_stage || []).forEach(s => {
                const selected = s.name === currentValue ? 'selected' : '';
                fieldHtml += `<option value="${s.name}" ${selected}>${s.name}</option>`;
            });
            fieldHtml += `</select>`;
        } else if (col.column_type === 'lookup_environment') {
            fieldHtml = `<select id="task-${name}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                <option value="">None</option>`;
            (lookupData.lkp_environment || []).forEach(e => {
                const selected = e.name === currentValue ? 'selected' : '';
                fieldHtml += `<option value="${e.name}" ${selected}>${e.name}</option>`;
            });
            fieldHtml += `</select>`;
        } else if (col.column_type === 'lookup_projects') {
            // FIX #14: Filter out inactive projects, fallback to all if none active
            let activeProjects = (lookupData.projects || []).filter(p => (p.status && p.status.toLowerCase() === 'active'));
            if (activeProjects.length === 0) {
                activeProjects = lookupData.projects || [];
            }
            fieldHtml = `<select id="task-${name}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                <option value="">None</option>`;
            activeProjects.forEach(p => {
                const selected = p.prj_id === currentValue ? 'selected' : '';
                fieldHtml += `<option value="${p.prj_id}" ${selected}>${p.name}</option>`;
            });
            fieldHtml += `</select>`;
        } else if (col.column_type === 'lookup_categories') {
            // Only show active categories (but always include currently selected one)
            let activeCategories = (lookupData.categories || []).filter(c => {
                return (!c.status || c.status.toLowerCase() === 'active') || c.cat_id === currentValue;
            });
            if (activeCategories.length === 0) {
                activeCategories = lookupData.categories || [];
            }
            fieldHtml = `<select id="task-${name}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                <option value="">None</option>`;
            activeCategories.forEach(c => {
                const selected = c.cat_id === currentValue ? 'selected' : '';
                fieldHtml += `<option value="${c.cat_id}" ${selected}>${c.name}</option>`;
            });
            fieldHtml += `</select>`;
        } else if (col.column_type === 'lookup_subcategories') {
            // Only show active subcategories (but always include currently selected one)
            let activeSubcategories = (lookupData.subcategories || []).filter(sc => {
                return (!sc.status || sc.status.toLowerCase() === 'active') || sc.scat_id === currentValue;
            });
            if (activeSubcategories.length === 0) {
                activeSubcategories = lookupData.subcategories || [];
            }
            fieldHtml = `<select id="task-${name}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                <option value="">None</option>`;
            activeSubcategories.forEach(sc => {
                const selected = sc.scat_id === currentValue ? 'selected' : '';
                fieldHtml += `<option value="${sc.scat_id}" data-category="${sc.category_id || sc.cat_id}" ${selected}>${sc.name}</option>`;
            });
            fieldHtml += `</select>`;
        } else {
            fieldHtml = `<input type="text" id="task-${name}" value="${currentValue}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">`;
        }
        
        formFields += `
            <div style="margin-bottom: 15px;">
                <label style="display: block; margin-bottom: 5px; font-weight: 500; color: #495057;">
                    ${label}${col.column_name === 'title' || col.column_name === 'status_name' ? ' *' : ''}
                </label>
                ${fieldHtml}
            </div>
        `;
    });
    
    modal.innerHTML = `
        <div style="background: white; border-radius: 8px; padding: 30px; max-width: 600px; width: 90%; max-height: 80vh; overflow-y: auto;">
            <h2 style="margin: 0 0 20px 0; color: #212529;">Edit Task #${task.id}</h2>
            <form id="edit-task-form" onsubmit="handleEditTaskSubmit(event, ${task.id})">
                <div style="display: flex; gap: 10px; margin-bottom: 20px; position: sticky; top: 0; background: white; z-index: 10; padding-bottom: 10px; border-bottom: 2px solid #dee2e6;">
                    <button type="submit" style="padding: 8px 15px; background-color: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em; flex: 1;">
                        <i class="fa-solid fa-save"></i> Save Changes
                    </button>
                    <button type="button" onclick="closeEditTaskModal()" style="padding: 8px 15px; background-color: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em; flex: 1;">
                        <i class="fa-solid fa-times"></i> Cancel
                    </button>
                </div>
                ${formFields}
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
}

/**
 * Close edit task modal
 */
function closeEditTaskModal() {
    const modal = document.getElementById('edit-task-modal');
    if (modal) modal.remove();
}

/**
 * Handle edit task form submission
 */
function handleEditTaskSubmit(event, taskId) {
    event.preventDefault();
    
    const taskData = {};
    const allColumns = columnSettings;
    
    allColumns.forEach(col => {
        if (col.column_name === 'id') return;
        
        const field = document.getElementById(`task-${col.column_name}`);
        if (field) {
            const value = field.value.trim();
            taskData[col.column_name] = value || null;
        }
    });
    
    // Validate required fields
    if (!taskData.title || taskData.title === null) {
        alert('Task Name is required');
        return;
    }
    if (!taskData.status_name || taskData.status_name === null) {
        alert('Status is required');
        return;
    }
    
    // Submit to API
    fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData)
    })
    .then(response => {
        if (!response.ok) throw new Error('Failed to update task');
        return response.json();
    })
    .then(() => {
        showNotification('Task updated successfully!', 'success');
        closeEditTaskModal();
        
        // Refresh appropriate page
        const currentPage = localStorage.getItem('synaapz_current_page');
        if (currentPage === 'nav-tasks') {
            initializeTasksTable();
        } else if (currentPage === 'nav-home') {
            initializeHomePage();
        } else if (currentPage === 'nav-projects') {
            renderProjectsKanban();
        } else if (currentPage === 'nav-data') {
            initializeDataManagementPage();
        }
        
        // Also refresh allTasks
        fetch('/api/tasks').then(r => r.json()).then(tasks => {
            allTasks = tasks;
        });
    })
    .catch(error => {
        showNotification('Error updating task: ' + error.message, 'error');
        console.error('Update task error:', error);
    });
}

/**
 * Duplicate task
 */
function duplicateTask(taskId) {
    const task = allTasks.find(t => t.id === taskId);
    if (!task) {
        alert('Task not found');
        return;
    }
    
    const modal = document.createElement('div');
    modal.id = 'duplicate-task-modal';
    modal.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
        background-color: rgba(0,0,0,0.5); display: flex; align-items: center; 
        justify-content: center; z-index: 1000;
    `;
    
    const allColumns = allColumnSettings;
    
    let formFields = '';
    allColumns.forEach(col => {
        if (col.column_name === 'id') return;
        
        let fieldHtml = '';
        const label = col.display_name;
        const name = col.column_name;
        const currentValue = task[name] || '';
        
        if (col.column_type === 'text') {
            fieldHtml = `<input type="text" id="dup-task-${name}" value="${currentValue}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">`;
        } else if (col.column_type === 'date') {
            fieldHtml = `<input type="date" id="dup-task-${name}" value="${currentValue}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">`;
        } else if (col.column_type === 'number') {
            fieldHtml = `<input type="number" id="dup-task-${name}" value="${currentValue}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">`;
        } else if (col.column_type === 'lookup_status') {
            fieldHtml = `<select id="dup-task-${name}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">`;
            (lookupData.lkp_status || []).forEach(s => {
                const selected = s.name === currentValue ? 'selected' : '';
                fieldHtml += `<option value="${s.name}" ${selected}>${s.name}</option>`;
            });
            fieldHtml += `</select>`;
        } else if (col.column_type === 'lookup_priority') {
            fieldHtml = `<select id="dup-task-${name}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                <option value="">None</option>`;
            (lookupData.lkp_priority || []).forEach(p => {
                const selected = p.name === currentValue ? 'selected' : '';
                fieldHtml += `<option value="${p.name}" ${selected}>${p.name}</option>`;
            });
            fieldHtml += `</select>`;
        } else if (col.column_type === 'lookup_stage') {
            fieldHtml = `<select id="dup-task-${name}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                <option value="">None</option>`;
            (lookupData.lkp_stage || []).forEach(s => {
                const selected = s.name === currentValue ? 'selected' : '';
                fieldHtml += `<option value="${s.name}" ${selected}>${s.name}</option>`;
            });
            fieldHtml += `</select>`;
        } else if (col.column_type === 'lookup_environment') {
            fieldHtml = `<select id="dup-task-${name}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                <option value="">None</option>`;
            (lookupData.lkp_environment || []).forEach(e => {
                const selected = e.name === currentValue ? 'selected' : '';
                fieldHtml += `<option value="${e.name}" ${selected}>${e.name}</option>`;
            });
            fieldHtml += `</select>`;
        } else if (col.column_type === 'lookup_projects') {
            let activeProjects = (lookupData.projects || []).filter(p => (p.status && p.status.toLowerCase() === 'active'));
            if (activeProjects.length === 0) {
                activeProjects = lookupData.projects || [];
            }
            fieldHtml = `<select id="dup-task-${name}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                <option value="">None</option>`;
            activeProjects.forEach(p => {
                const selected = p.prj_id === currentValue ? 'selected' : '';
                fieldHtml += `<option value="${p.prj_id}" ${selected}>${p.name}</option>`;
            });
            fieldHtml += `</select>`;
        } else if (col.column_type === 'lookup_categories') {
            // Only show active categories (but always include currently selected one)
            let activeCategories = (lookupData.categories || []).filter(c => {
                return (!c.status || c.status.toLowerCase() === 'active') || c.cat_id === currentValue;
            });
            if (activeCategories.length === 0) {
                activeCategories = lookupData.categories || [];
            }
            fieldHtml = `<select id="dup-task-${name}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                <option value="">None</option>`;
            activeCategories.forEach(c => {
                const selected = c.cat_id === currentValue ? 'selected' : '';
                fieldHtml += `<option value="${c.cat_id}" ${selected}>${c.name}</option>`;
            });
            fieldHtml += `</select>`;
        } else if (col.column_type === 'lookup_subcategories') {
            // Only show active subcategories (but always include currently selected one)
            let activeSubcategories = (lookupData.subcategories || []).filter(sc => {
                return (!sc.status || sc.status.toLowerCase() === 'active') || sc.scat_id === currentValue;
            });
            if (activeSubcategories.length === 0) {
                activeSubcategories = lookupData.subcategories || [];
            }
            fieldHtml = `<select id="dup-task-${name}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                <option value="">None</option>`;
            activeSubcategories.forEach(sc => {
                const selected = sc.scat_id === currentValue ? 'selected' : '';
                fieldHtml += `<option value="${sc.scat_id}" data-category="${sc.category_id || sc.cat_id}" ${selected}>${sc.name}</option>`;
            });
            fieldHtml += `</select>`;
        } else {
            fieldHtml = `<input type="text" id="dup-task-${name}" value="${currentValue}" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">`;
        }
        
        formFields += `
            <div style="margin-bottom: 15px;">
                <label style="display: block; margin-bottom: 5px; font-weight: 500; color: #495057;">
                    ${label}${col.column_name === 'title' || col.column_name === 'status_name' ? ' *' : ''}
                </label>
                ${fieldHtml}
            </div>
        `;
    });
    
    modal.innerHTML = `
        <div style="background: white; border-radius: 8px; padding: 30px; max-width: 600px; width: 90%; max-height: 80vh; overflow-y: auto;">
            <h2 style="margin: 0 0 20px 0; color: #212529;">Duplicate Task (Copy of #${taskId})</h2>
            <form id="duplicate-task-form" onsubmit="handleDuplicateTaskSubmit(event)">
                <div style="display: flex; gap: 10px; margin-bottom: 20px; position: sticky; top: 0; background: white; z-index: 10; padding-bottom: 10px; border-bottom: 2px solid #dee2e6;">
                    <button type="submit" style="padding: 8px 15px; background-color: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em; flex: 1;">
                        <i class="fa-solid fa-save"></i> Create Copy
                    </button>
                    <button type="button" onclick="closeDuplicateTaskModal()" style="padding: 8px 15px; background-color: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em; flex: 1;">
                        <i class="fa-solid fa-times"></i> Cancel
                    </button>
                </div>
                ${formFields}
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
}

/**
 * Close duplicate task modal
 */
function closeDuplicateTaskModal() {
    const modal = document.getElementById('duplicate-task-modal');
    if (modal) modal.remove();
}

/**
 * Handle duplicate task form submission
 */
function handleDuplicateTaskSubmit(event) {
    event.preventDefault();
    
    const taskData = {};
    const allColumns = columnSettings;
    
    allColumns.forEach(col => {
        if (col.column_name === 'id') return;
        
        const field = document.getElementById(`dup-task-${col.column_name}`);
        if (field) {
            const value = field.value.trim();
            // Always add the field to taskData, even if empty (for validation)
            taskData[col.column_name] = value || null;
        }
    });
    
    // Validate required fields
    if (!taskData.title || taskData.title === null) {
        alert('Task Name is required');
        return;
    }
    if (!taskData.status_name || taskData.status_name === null) {
        alert('Status is required');
        return;
    }
    
    // Submit to API
    fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData)
    })
    .then(response => {
        if (!response.ok) throw new Error('Failed to duplicate task');
        return response.json();
    })
    .then(() => {
        showNotification('Task duplicated successfully!', 'success');
        closeDuplicateTaskModal();
        initializeTasksTable();
    })
    .catch(error => {
        alert('Error duplicating task: ' + error.message);
        console.error('Duplicate task error:', error);
    });
}

/**
 * Delete task
 */
/**
 * Archive a task
 */
function archiveTask(taskId) {
    if (!confirm('Archive this task? You can restore it from the Archive page.')) {
        return;
    }
    
    fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_archived: 1 })
    })
    .then(response => {
        if (!response.ok) throw new Error('Failed to archive task');
        return response.json();
    })
    .then(() => {
        showNotification('Task archived successfully!', 'success');
        initializeTasksTable();
    })
    .catch(error => {
        alert('Error archiving task: ' + error.message);
        console.error('Archive task error:', error);
    });
}

/**
 * Delete a task
 */
function deleteTask(taskId) {
    if (!confirm('Are you sure you want to delete this task? This action cannot be undone.')) {
        return;
    }
    
    fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE'
    })
    .then(response => {
        if (!response.ok) throw new Error('Failed to delete task');
        return response.json();
    })
    .then(() => {
        showNotification('Task deleted successfully!', 'success');
        initializeTasksTable();
    })
    .catch(error => {
        alert('Error deleting task: ' + error.message);
        console.error('Delete task error:', error);
    });
}

// ========================================================================
//                        PROJECTS KANBAN VIEW
// ========================================================================

let selectedProjectId = null;

/**
 * Initialize Projects Kanban page
 */
function initializeProjectsKanban() {
    const container = document.getElementById('projects-kanban-container');
    container.innerHTML = '<p>Loading projects...</p>';
    
    // Fetch tasks and lookups
    Promise.all([
        fetch('/api/tasks').then(r => r.json()),
        fetch('/api/lookups').then(r => r.json())
    ])
    .then(([tasks, lookups]) => {
        allTasks = tasks;
        lookupData = lookups;
        
        // Select first project by default
        const projects = lookupData.projects || [];
        if (projects.length > 0) {
            selectedProjectId = projects[0].prj_id;
        }
        
        renderProjectsKanban();
    })
    .catch(error => {
        container.innerHTML = `<p style="color:red;">Error loading projects: ${error.message}</p>`;
        console.error('Error loading projects:', error);
    });
}

/**
 * Render Projects Kanban with left navigation
 */
function renderProjectsKanban() {
    const container = document.getElementById('projects-kanban-container');
    const projects = lookupData.projects || [];
    
    let html = `
        <div style="display: flex; height: calc(100vh - 120px); gap: 0;">
            <!-- Left Navigation Panel -->
            <div style="width: 250px; background-color: #f8f9fa; border-right: 1px solid #dee2e6; overflow-y: auto; flex-shrink: 0;">
                <div style="padding: 15px; border-bottom: 1px solid #dee2e6; background-color: white;">
                    <h3 style="margin: 0 0 10px 0; font-size: 1.1em; color: #495057;">
                        <i class="fa-solid fa-diagram-project"></i> Projects
                    </h3>
                    <input type="text" id="project-search" placeholder="Search projects..." 
                           style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px; font-size: 0.9em;">
                </div>
                
                <!-- Checkboxes -->
                <div style="padding: 10px; background-color: white; border-bottom: 1px solid #dee2e6;">
                    <label style="display: flex; align-items: center; font-size: 0.9em; margin-bottom: 8px; cursor: pointer;">
                        <input type="checkbox" id="hide-completed-projects" onchange="toggleHideCompletedProjects(this.checked)" ${hideCompletedProjects ? 'checked' : ''} style="margin-right: 8px; width: 16px; height: 16px; cursor: pointer;">
                        <span style="font-weight: 500;">Hide Completed Projects</span>
                    </label>
                    <label style="display: flex; align-items: center; font-size: 0.9em; margin-bottom: 10px; cursor: pointer;">
                        <input type="checkbox" id="hide-completed-tasks" onchange="toggleHideCompletedTasks(this.checked)" ${hideCompletedTasks ? 'checked' : ''} style="margin-right: 8px; width: 16px; height: 16px; cursor: pointer;">
                        <span style="font-weight: 500;">Hide Completed Tasks</span>
                    </label>
                </div>
                
                <div id="project-results" style="padding: 10px;"></div>
                <div id="project-list" style="padding: 10px; display: none;">
    `;
    
    // Filter projects based on search and hide completed
    let filteredProjects = projects.filter(p => {
        const searchTerm = (document.getElementById('project-search')?.value || '').toLowerCase();
        const matchesSearch = !searchTerm || p.name.toLowerCase().includes(searchTerm);
        
        if (!matchesSearch) return false;
        
        const hideCompleted = document.getElementById('hide-completed-projects')?.checked;
        if (hideCompleted) {
            const tasksInProject = allTasks.filter(t => t.project_id === p.prj_id && t.is_archived === 0);
            const hasPendingTasks = tasksInProject.some(t => t.status_name !== 'Done');
            return hasPendingTasks;
        }
        
        return true;
    });
    
    // Render project list
    filteredProjects.forEach(project => {
        const tasksInProject = allTasks.filter(t => t.project_id === project.prj_id && t.is_archived === 0);
        const isSelected = selectedProjectId === project.prj_id;
        
        html += `
            <div onclick="selectProject('${project.prj_id}')" 
                 style="padding: 12px; margin-bottom: 8px; border-radius: 6px; cursor: pointer; 
                        background-color: ${isSelected ? '#007bff' : 'white'}; 
                        color: ${isSelected ? 'white' : '#212529'};
                        border: 1px solid ${isSelected ? '#007bff' : '#dee2e6'};
                        transition: all 0.2s;">
                <div style="font-weight: 600; margin-bottom: 4px;">${project.name}</div>
                <div style="font-size: 0.85em; opacity: 0.8;">
                    ${tasksInProject.length} tasks
                </div>
            </div>
        `;
    });
    
    html += `
                </div>
            </div>
            
            <!-- Right Kanban Board -->
            <div id="project-kanban-board" style="flex-grow: 1; display: flex; flex-direction: column;">
                <!-- General Search Bar with Add Task Button -->
                <div style="padding: 15px; background-color: white; border-bottom: 1px solid #dee2e6; display: flex; gap: 10px; align-items: center;">
                    <button onclick="toggleProjectGroupBy()" 
                            style="padding: 10px 20px; background: #6c757d; color: white; border: none; border-radius: 6px; 
                                   cursor: pointer; font-weight: 500; font-size: 14px; white-space: nowrap;
                                   box-shadow: 0 2px 4px rgba(108,117,125,0.2); transition: all 0.2s;"
                            onmouseover="this.style.background='#5a6268'"
                            onmouseout="this.style.background='#6c757d'">
                        <i class="fa-solid fa-arrows-rotate"></i> Group by ${projectGroupBy === 'status' ? 'Stage' : 'Status'}
                    </button>
                    <button onclick="openCreateProjectModal()" 
                            style="padding: 10px 20px; background: #007bff; color: white; border: none; border-radius: 6px; 
                                   cursor: pointer; font-weight: 500; font-size: 14px; white-space: nowrap;
                                   box-shadow: 0 2px 4px rgba(0,123,255,0.2); transition: all 0.2s;"
                            onmouseover="this.style.background='#0056b3'; this.style.boxShadow='0 4px 8px rgba(0,123,255,0.3)'"
                            onmouseout="this.style.background='#007bff'; this.style.boxShadow='0 2px 4px rgba(0,123,255,0.2)'">
                        <i class="fa-solid fa-diagram-project"></i> Create Project
                    </button>
                    <button onclick="openProjectAddTaskModal()" 
                            style="padding: 10px 20px; background: #28a745; color: white; border: none; border-radius: 6px; 
                                   cursor: pointer; font-weight: 500; font-size: 14px; white-space: nowrap;
                                   box-shadow: 0 2px 4px rgba(40,167,69,0.2); transition: all 0.2s;"
                            onmouseover="this.style.background='#218838'; this.style.boxShadow='0 4px 8px rgba(40,167,69,0.3)'"
                            onmouseout="this.style.background='#28a745'; this.style.boxShadow='0 2px 4px rgba(40,167,69,0.2)'">
                        <i class="fa-solid fa-plus"></i> Add Task
                    </button>
                    <input type="text" id="general-search" placeholder="Search tasks..." 
                           style="flex: 1; padding: 10px; border: 1px solid #ced4da; border-radius: 4px;"
                           oninput="handleGeneralSearch(this.value)">
                </div>
                
                <div style="flex-grow: 1; padding: 20px; overflow-x: auto;">
    `;
    
    if (selectedProjectId) {
        html += renderProjectKanbanBoard(selectedProjectId);
    } else {
        html += '<p style="text-align: center; color: #6c757d; margin-top: 50px;">Select a project to view its tasks</p>';
    }
    
    html += `
                </div>
            </div>
        </div>
    `;
    
    container.innerHTML = html;
    
    // Attach event listener to project search input
    const projectSearchInput = document.getElementById('project-search');
    if (projectSearchInput) {
        projectSearchInput.addEventListener('input', (e) => {
            updateProjectResults(e.target.value);
        });
    }
    
    // Initial render of project list
    updateProjectResults('');
}

/**
 * Update project results without re-rendering entire page
 */
function updateProjectResults(searchTerm) {
    const resultsContainer = document.getElementById('project-results');
    
    if (!resultsContainer) return;
    
    const term = searchTerm.toLowerCase();
    const hideCompleted = document.getElementById('hide-completed-projects')?.checked;
    
    let filteredProjects = lookupData.projects.filter(project => {
        const tasksInProject = allTasks.filter(t => t.project_id === project.prj_id && t.is_archived === 0);
        const pendingTasks = tasksInProject.filter(t => t.status_name !== 'Done');
        
        // Bug-17 FIX: Hide if project status is "Completed" or "Cancelled"
        if (hideCompleted) {
            const projectStatus = (project.status || '').toLowerCase();
            if (projectStatus === 'completed' || projectStatus === 'cancelled') {
                return false;
            }
            // Also hide projects with no pending tasks (legacy behavior)
            if (pendingTasks.length === 0) {
                return false;
            }
        }
        
        if (searchTerm && !project.name.toLowerCase().includes(term)) return false;
        return true;
    });
    
    // Check for unassigned tasks (tasks with no project_id or empty project_id)
    const unassignedTasks = allTasks.filter(t => (!t.project_id || t.project_id === '') && t.is_archived === 0);
    const hasUnassigned = unassignedTasks.length > 0;
    const unassignedPending = unassignedTasks.filter(t => t.status_name !== 'Done').length;
    
    // Add "Unassigned" virtual project if there are unassigned tasks
    // Don't hide if it has pending tasks, or if hideCompleted is false
    const showUnassigned = hasUnassigned && (!hideCompleted || unassignedPending > 0);
    const matchesSearch = !searchTerm || 'unassigned'.includes(term);
    
    let html = '';
    
    // Add "All Projects" virtual project at the top
    const allTasksCount = allTasks.filter(t => t.is_archived === 0).length;
    const allPendingTasks = allTasks.filter(t => t.is_archived === 0 && t.status_name !== 'Done').length;
    const showAllProjects = !hideCompleted || allPendingTasks > 0;
    const matchesAllProjectsSearch = !searchTerm || 'all projects'.includes(term);
    
    if (showAllProjects && matchesAllProjectsSearch) {
        const isSelected = selectedProjectId === 'all-projects';
        html += `
            <div onclick="selectProject('all-projects')" 
                 style="padding: 12px; margin-bottom: 8px; border-radius: 6px; cursor: pointer; 
                        background-color: ${isSelected ? '#e3f2fd' : 'white'};
                        border: 2px solid ${isSelected ? '#2196F3' : '#dee2e6'};
                        transition: all 0.2s; display: flex; justify-content: space-between; align-items: center;">
                <div style="font-weight: ${isSelected ? '600' : '500'}; font-size: 0.95em;">
                    <i class="fa-solid fa-diagram-project" style="color: #2196F3; margin-right: 8px;"></i>All Projects
                </div>
                <div style="font-size: 0.8em; color: #6c757d; white-space: nowrap; margin-left: 10px;">
                    ${allPendingTasks}/${allTasksCount}
                </div>
            </div>
        `;
    }
    
    // Add Unassigned project if exists and matches filters
    if (showUnassigned && matchesSearch) {
        const isSelected = selectedProjectId === 'unassigned';
        html += `
            <div onclick="selectProject('unassigned')" 
                 style="padding: 12px; margin-bottom: 8px; border-radius: 6px; cursor: pointer; 
                        background-color: ${isSelected ? '#e3f2fd' : 'white'};
                        border: 2px solid ${isSelected ? '#2196F3' : '#dee2e6'};
                        transition: all 0.2s; display: flex; justify-content: space-between; align-items: center;">
                <div style="font-weight: ${isSelected ? '600' : '500'}; font-size: 0.95em;">
                    <i class="fa-solid fa-inbox" style="color: #6c757d; margin-right: 8px;"></i>Unassigned
                </div>
                <div style="font-size: 0.8em; color: #6c757d; white-space: nowrap; margin-left: 10px;">
                    ${unassignedPending}/${unassignedTasks.length}
                </div>
            </div>
        `;
    }
    
    filteredProjects.forEach(project => {
        const tasksInProject = allTasks.filter(t => t.project_id === project.prj_id && t.is_archived === 0);
        const openTasks = tasksInProject.filter(t => t.status_name !== 'Done').length;
        const totalTasks = tasksInProject.length;
        const isSelected = selectedProjectId === project.prj_id;
        
        html += `
            <div onclick="selectProject('${project.prj_id}')" 
                 style="padding: 12px; margin-bottom: 8px; border-radius: 6px; cursor: pointer; 
                        background-color: ${isSelected ? '#e3f2fd' : 'white'};
                        border: 2px solid ${isSelected ? '#2196F3' : '#dee2e6'};
                        transition: all 0.2s; display: flex; justify-content: space-between; align-items: center;">
                <div style="font-weight: ${isSelected ? '600' : '500'}; font-size: 0.95em;">
                    ${project.name}
                </div>
                <div style="font-size: 0.8em; color: #6c757d; white-space: nowrap; margin-left: 10px;">
                    ${openTasks}/${totalTasks}${project.status && project.status.toLowerCase() === 'inactive' ? ' • Inactive' : ''}
                </div>
            </div>
        `;
    });
    
    if (filteredProjects.length === 0 && !showUnassigned) {
        html = '<p style="color: #6c757d; padding: 20px; text-align: center;">No projects found</p>';
    }
    
    resultsContainer.innerHTML = html;
}

/**
 * Render Kanban board for selected project
 */
function renderProjectKanbanBoard(projectId) {
    let project, projectTasks;
    
    if (projectId === 'all-projects') {
        // Virtual "All Projects" view
        project = { prj_id: 'all-projects', name: 'All Projects', description: 'All tasks across all projects' };
        projectTasks = allTasks.filter(t => t.is_archived === 0);
        
        // Bug-17 FIX: When hideCompletedProjects is on, exclude tasks from completed/cancelled projects
        if (hideCompletedProjects) {
            projectTasks = projectTasks.filter(t => {
                if (!t.project_id) return true; // Keep unassigned tasks
                const taskProject = lookupData.projects.find(p => p.prj_id === t.project_id);
                if (!taskProject) return true;
                const projectStatus = (taskProject.status || '').toLowerCase();
                return projectStatus !== 'completed' && projectStatus !== 'cancelled';
            });
        }
    } else if (projectId === 'unassigned') {
        // Virtual "Unassigned" project
        project = { prj_id: 'unassigned', name: 'Unassigned', description: 'Tasks without a project' };
        projectTasks = allTasks.filter(t => (!t.project_id || t.project_id === '') && t.is_archived === 0);
    } else {
        project = lookupData.projects.find(p => p.prj_id === projectId);
        projectTasks = allTasks.filter(t => t.project_id === projectId && t.is_archived === 0);
    }
    
    // Apply hide completed tasks filter
    if (hideCompletedTasks) {
        projectTasks = projectTasks.filter(t => t.status_name && t.status_name.toLowerCase() !== 'done');
    }
    
    // Apply general search filter
    if (generalSearchTerm) {
        projectTasks = projectTasks.filter(t => {
            return Object.values(t).some(val => 
                val && String(val).toLowerCase().includes(generalSearchTerm)
            );
        });
    }
    
    const statuses = lookupData.lkp_status || [];
    const stages = lookupData.lkp_stage || [];
    
    // Determine which grouping to use
    let groupByValues = projectGroupBy === 'stage' ? stages : statuses;
    const groupByField = projectGroupBy === 'stage' ? 'stage_name' : 'status_name';
    
    // Bug-30: Move Done to end when grouping by status
    if (projectGroupBy === 'status') {
        groupByValues = [...groupByValues].sort((a, b) => {
            if (a.name === 'Done') return 1;
            if (b.name === 'Done') return -1;
            return (a.sort_order || 0) - (b.sort_order || 0);
        });
    }
    
    let html = `
        <div style="margin-bottom: 20px;">
            <h2 style="margin: 0 0 10px 0; color: #212529;">${project ? project.name : 'Project'}</h2>
            <p style="color: #6c757d; margin: 0;">${projectTasks.length} active tasks</p>
        </div>
        
        <div style="display: flex; gap: 15px; overflow-x: auto; padding-bottom: 20px;">
    `;
    
    // Create a column for each group value
    groupByValues.forEach((groupValue, index) => {
        const groupName = groupValue.name;
        const tasksInGroup = projectTasks.filter(t => t[groupByField] === groupName);
        
        // Auto-generate colors for stages from a palette
        const colorPalette = [
            '#6c757d', // Gray
            '#17a2b8', // Cyan
            '#007bff', // Blue  
            '#28a745', // Green
            '#ffc107', // Yellow
            '#fd7e14', // Orange
            '#dc3545', // Red
            '#6f42c1', // Purple
            '#20c997', // Teal
            '#e83e8c'  // Pink
        ];
        
        // Get color from database or use auto-generated color
        const getStageColor = (stageName) => {
            const stage = (lookupData.lkp_stage || []).find(s => s.name === stageName);
            if (stage && stage.color) {
                return stage.color;
            }
            // Auto-generate: use palette based on index
            const stageIndex = (lookupData.lkp_stage || []).findIndex(s => s.name === stageName);
            return colorPalette[stageIndex % colorPalette.length];
        };
        
        // Status colors (keep hardcoded as these are standard)
        const statusColors = {
            'TBD': '#6c757d',
            'In Progress': '#007bff',
            'Done': '#28a745',
            'Waiting': '#ffc107',
            'Cancelled': '#dc3545'
        };
        
        // Use appropriate color based on grouping mode
        const headerColor = projectGroupBy === 'stage' 
            ? getStageColor(groupName)
            : (statusColors[groupName] || '#6c757d');
        
        html += `
            <div class="kanban-column" data-status="${groupName}" data-field="${groupByField}"
                 style="min-width: 280px; background-color: #f8f9fa; border-radius: 8px; padding: 10px; flex-shrink: 0;"
                 ondrop="handleProjectKanbanDrop(event)" 
                 ondragover="handleKanbanDragOver(event)">
                
                <div style="background-color: ${headerColor}; color: white; padding: 10px; border-radius: 6px; margin-bottom: 10px; font-weight: 600;">
                    ${groupName} (${tasksInGroup.length})
                </div>
                
                <div class="kanban-cards" style="min-height: 100px;">
        `;
        
        // Render cards for this status
        tasksInGroup.forEach(task => {
            html += renderKanbanCard(task);
        });
        
        html += `
                </div>
            </div>
        `;
    });
    
    html += `</div>`;
    
    return html;
}

/**
 * Select a project
 */
function selectProject(projectId) {
    selectedProjectId = projectId;
    renderProjectsKanban();
}

/**
 * Handle drop on Project Kanban column
 */
function handleProjectKanbanDrop(event) {
    event.preventDefault();
    
    const taskId = event.dataTransfer.getData('taskId');
    const currentStatus = event.dataTransfer.getData('currentStatus');
    
    // Find the column element
    let column = event.target;
    while (column && !column.classList.contains('kanban-column')) {
        column = column.parentElement;
    }
    
    if (!column) return;
    
    const newValue = column.dataset.status;
    const fieldName = column.dataset.field; // 'status_name' or 'stage_name'
    
    // Reset opacity
    document.querySelectorAll('.kanban-card').forEach(card => {
        card.style.opacity = '1';
    });
    
    // If value hasn't changed, do nothing
    if (currentStatus === newValue) return;
    
    // Update task with correct field
    updateProjectTaskStatus(taskId, newValue, fieldName);
}

/**
 * Update task status/stage for project kanban
 */
function updateProjectTaskStatus(taskId, newValue, fieldName) {
    const updateData = {};
    updateData[fieldName] = newValue;
    
    fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
    })
    .then(response => {
        if (!response.ok) throw new Error('Failed to update task');
        return response.json();
    })
    .then(() => {
        // Update local data
        const task = allTasks.find(t => t.id == taskId);
        if (task) {
            task[fieldName] = newValue;
        }
        
        // Re-render
        renderProjectsKanban();
    })
    .catch(error => {
        showNotification('Error updating task: ' + error.message, 'error');
        console.error('Update error:', error);
    });
}

/**
 * Handle project search
 */
function handleProjectSearch(searchTerm) {
    updateProjectResults(searchTerm);
}

/**
 * Handle general search (tasks and projects)
 */
function handleGeneralSearch(searchTerm) {
    generalSearchTerm = searchTerm.toLowerCase();
    // Only re-render the kanban board, not the entire page (which would lose focus)
    const kanbanContainer = document.querySelector('#project-kanban-board > div:last-child');
    if (kanbanContainer && selectedProjectId) {
        kanbanContainer.innerHTML = renderProjectKanbanBoard(selectedProjectId);
    } else if (kanbanContainer) {
        kanbanContainer.innerHTML = '<p style="text-align: center; color: #6c757d; margin-top: 50px;">Select a project to view its tasks</p>';
    }
}

/**
 * Toggle hide completed projects
 */
function toggleHideCompletedProjects(checked) {
    hideCompletedProjects = checked;
    // Bug-17 FIX: Don't automatically hide all completed tasks
    // Only hide tasks in COMPLETED projects, not all tasks with status=Done
    // Keep the checkboxes independent
    const searchTerm = document.getElementById('project-search')?.value || '';
    updateProjectResults(searchTerm);
    // Re-render kanban board to apply task filter
    if (selectedProjectId) {
        const kanbanContainer = document.querySelector('#project-kanban-board > div:last-child');
        if (kanbanContainer) {
            kanbanContainer.innerHTML = renderProjectKanbanBoard(selectedProjectId);
        }
    }
}

/**
 * Toggle hide completed tasks
 */
function toggleHideCompletedTasks(checked) {
    hideCompletedTasks = checked;
    // Re-render the entire projects page to refresh the Kanban board
    renderProjectsKanban();
}

/**
 * Toggle project grouping between Status and Stage
 */
function toggleProjectGroupBy() {
    projectGroupBy = projectGroupBy === 'status' ? 'stage' : 'status';
    // Re-render kanban board
    if (selectedProjectId) {
        const kanbanContainer = document.querySelector('#project-kanban-board > div:last-child');
        if (kanbanContainer) {
            kanbanContainer.innerHTML = renderProjectKanbanBoard(selectedProjectId);
        }
    }
}

/**
 * Open Create Project modal
 */
function openCreateProjectModal() {
    const modal = document.createElement('div');
    modal.id = 'create-project-modal';
    modal.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
        background-color: rgba(0,0,0,0.5); display: flex; align-items: center; 
        justify-content: center; z-index: 1000;
    `;
    
    modal.innerHTML = `
        <div style="background: white; border-radius: 8px; padding: 30px; max-width: 500px; width: 90%; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
            <h2 style="margin: 0 0 20px 0; color: #212529;">
                <i class="fa-solid fa-diagram-project"></i> Create New Project
            </h2>
            
            <form id="create-project-form" onsubmit="handleCreateProject(event); return false;">
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: 500; color: #495057;">
                        Project Name *
                    </label>
                    <input type="text" id="new-project-name" required
                           placeholder="e.g., Mobile App Development"
                           style="width: 100%; padding: 10px; border: 1px solid #ced4da; border-radius: 4px;">
                </div>
                
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: 500; color: #495057;">
                        Project ID <span style="font-weight: normal; color: #6c757d;">(optional - auto-generated)</span>
                    </label>
                    <input type="text" id="new-project-id"
                           placeholder="Leave empty to auto-generate from name"
                           style="width: 100%; padding: 10px; border: 1px solid #ced4da; border-radius: 4px;">
                    <small style="color: #6c757d;">Custom ID if needed (no spaces)</small>
                </div>
                
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: 500; color: #495057;">
                        Description
                    </label>
                    <textarea id="new-project-description" rows="3"
                              placeholder="Brief project description..."
                              style="width: 100%; padding: 10px; border: 1px solid #ced4da; border-radius: 4px; resize: vertical;"></textarea>
                </div>
                
                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: 500; color: #495057;">
                        Status
                    </label>
                    <select id="new-project-status" 
                            style="width: 100%; padding: 10px; border: 1px solid #ced4da; border-radius: 4px;">
                        <option value="Active">Active</option>
                        <option value="On Hold">On Hold</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                    </select>
                </div>
                
                <div style="display: flex; gap: 10px;">
                    <button type="submit" class="save-button" style="flex: 1; margin: 0; padding: 12px;">
                        <i class="fa-solid fa-check"></i> Create Project
                    </button>
                    <button type="button" onclick="closeCreateProjectModal()" 
                            style="flex: 1; margin: 0; padding: 12px; background-color: #6c757d; color: white; 
                                   border: none; border-radius: 4px; cursor: pointer;">
                        <i class="fa-solid fa-times"></i> Cancel
                    </button>
                </div>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
}

/**
 * Close Create Project modal
 */
function closeCreateProjectModal() {
    const modal = document.getElementById('create-project-modal');
    if (modal) {
        modal.remove();
    }
}

/**
 * Handle Create Project form submission
 */
function handleCreateProject(event) {
    event.preventDefault();
    
    const projectData = {
        name: document.getElementById('new-project-name').value.trim(),
        prj_id: document.getElementById('new-project-id').value.trim(), // Optional, can be empty
        description: document.getElementById('new-project-description').value.trim(),
        status: document.getElementById('new-project-status').value
    };
    
    // Validate name is not empty
    if (!projectData.name) {
        alert('Project name is required.');
        return;
    }
    
    // If custom ID provided, validate format (no spaces)
    if (projectData.prj_id && projectData.prj_id.includes(' ')) {
        alert('Project ID cannot contain spaces. Use hyphens or underscores instead.');
        return;
    }
    
    // If custom ID provided, check if it already exists
    if (projectData.prj_id && lookupData.projects.some(p => p.prj_id === projectData.prj_id)) {
        alert('A project with this ID already exists. Please use a unique ID or leave empty for auto-generation.');
        return;
    }
    
    // Show loading state
    const submitBtn = document.querySelector('#create-project-form button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Creating...';
    
    fetch('/api/admin/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(projectData)
    })
    .then(response => {
        if (!response.ok) {
            return response.json().then(err => {
                throw new Error(err.error || 'Failed to create project');
            });
        }
        return response.json();
    })
    .then(data => {
        console.log('Project created:', data);
        
        // Close modal
        closeCreateProjectModal();
        
        // Refresh lookups to get new project
        fetch('/api/lookups')
            .then(r => r.json())
            .then(lookups => {
                lookupData = lookups;
                
                // Refresh projects page
                renderProjectsKanban();
                
                // Show success message
                alert(`Project "${data.name}" created successfully!\nProject ID: ${data.prj_id}`);
            });
    })
    .catch(error => {
        console.error('Error creating project:', error);
        alert('Error creating project: ' + error.message);
        
        // Re-enable button
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    });
}

// ========================================================================
//                        HOME PAGE
// ========================================================================

/**
 * Initialize Home Page
 */
function initializeHomePage() {
    const container = document.getElementById('home-container');
    container.innerHTML = '<p>Loading dashboard...</p>';
    
    Promise.all([
        fetch('/api/tasks').then(r => r.json()),
        fetch('/api/lookups').then(r => r.json())
    ])
    .then(([tasks, lookups]) => {
        allTasks = tasks;
        lookupData = lookups;
        renderHomePage();
    })
    .catch(error => {
        container.innerHTML = `<p style="color:red;">Error loading dashboard: ${error.message}</p>`;
        console.error('Error:', error);
    });
}

/**
 * Render Home Page
 */
function renderHomePage() {
    const container = document.getElementById('home-container');
    
    // Get recent tasks (last 5 modified)
    const recentTasks = [...allTasks]
        .filter(t => t.is_archived === 0)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, 5);
    
    // Get projects with recent task activity
    const projectsMap = new Map();
    allTasks.filter(t => t.is_archived === 0 && t.project_id).forEach(task => {
        const existing = projectsMap.get(task.project_id);
        if (!existing || new Date(task.created_at) > new Date(existing.lastModified)) {
            const project = lookupData.projects?.find(p => p.prj_id === task.project_id);
            if (project) {
                projectsMap.set(task.project_id, {
                    ...project,
                    lastModified: task.created_at,
                    taskCount: allTasks.filter(t => t.project_id === task.project_id && t.is_archived === 0).length
                });
            }
        }
    });
    
    const recentProjects = Array.from(projectsMap.values())
        .sort((a, b) => new Date(b.lastModified) - new Date(a.lastModified))
        .slice(0, 5);
    
    // Get overdue tasks
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    console.log('[Overdue] Today:', today.toISOString());
    
    const overdueTasks = allTasks.filter(t => {
        if (!t.due_date || t.is_archived === 1 || t.status_name === 'Done') return false;
        const dueDate = new Date(t.due_date);
        const isOverdue = dueDate < today;
        
        // Debug first few tasks
        if (allTasks.indexOf(t) < 5) {
            console.log(`[Overdue] Task "${t.title}": due_date=${t.due_date}, parsed=${dueDate.toISOString()}, isOverdue=${isOverdue}, status=${t.status_name}, archived=${t.is_archived}`);
        }
        
        return isOverdue;
    }).sort((a, b) => new Date(a.due_date) - new Date(b.due_date));
    
    console.log('[Overdue] Found', overdueTasks.length, 'overdue tasks');
    
    // Get reminder tasks
    const reminderTasks = allTasks.filter(t => {
        if (!t.reminder_date || t.is_archived === 1 || t.status_name === 'Done') return false;
        const reminderDate = new Date(t.reminder_date);
        reminderDate.setHours(0, 0, 0, 0);
        return reminderDate <= today;
    }).sort((a, b) => new Date(a.reminder_date) - new Date(b.reminder_date));
    
    console.log('[Reminders] Found', reminderTasks.length, 'reminder tasks');
    
    let html = `
        <div style="display: grid; grid-template-columns: 40% 20% 20% 20%; gap: 15px; height: calc(100vh - 120px);">
            <!-- Recent Tasks Panel - 40% -->
            <div style="background: white; border-radius: 8px; padding: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow-y: auto;">
                <h3 style="margin: 0 0 15px 0; color: #212529;">
                    <i class="fa-solid fa-clock-rotate-left"></i> Recently Modified Tasks
                </h3>
                ${recentTasks.length === 0 ? '<p style="color: #6c757d;">No tasks yet</p>' : ''}
                ${recentTasks.map(task => `
                    <div onclick="openEditTaskModalById(${task.id})" style="padding: 12px; margin-bottom: 10px; border-left: 4px solid #007bff; background-color: #f8f9fa; border-radius: 4px; cursor: pointer; transition: all 0.2s;"
                         onmouseover="this.style.backgroundColor='#e9ecef'; this.style.transform='translateX(5px)'"
                         onmouseout="this.style.backgroundColor='#f8f9fa'; this.style.transform='translateX(0)'">
                        <div style="font-weight: 600; margin-bottom: 5px;">${task.title}</div>
                        <div style="font-size: 0.85em; color: #6c757d;">
                            <span style="background-color: ${task.status_name === 'Done' ? '#28a745' : '#007bff'}; color: white; padding: 2px 8px; border-radius: 3px; margin-right: 8px;">
                                ${task.status_name}
                            </span>
                            ${task.due_date ? `<i class="fa-solid fa-calendar"></i> ${new Date(task.due_date).toLocaleDateString()}` : ''}
                        </div>
                    </div>
                `).join('')}
            </div>
            
            <!-- Active Projects Panel - 20% -->
            <div style="background: white; border-radius: 8px; padding: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow-y: auto;">
                <h3 style="margin: 0 0 15px 0; color: #212529;">
                    <i class="fa-solid fa-diagram-project"></i> Active Projects
                </h3>
                ${recentProjects.length === 0 ? '<p style="color: #6c757d;">No projects yet</p>' : ''}
                ${recentProjects.map(project => `
                    <div style="padding: 12px; margin-bottom: 10px; border-left: 4px solid #28a745; background-color: #f8f9fa; border-radius: 4px; cursor: pointer;"
                         onclick="navigateToProject('${project.prj_id}')">
                        <div style="font-weight: 600; margin-bottom: 5px;">${project.name}</div>
                        <div style="font-size: 0.85em; color: #6c757d;">
                            ${project.taskCount} tasks • Last activity: ${new Date(project.lastModified).toLocaleDateString()}
                        </div>
                    </div>
                `).join('')}
            </div>
            
            <!-- Overdue Tasks Panel - 20% -->
            <div style="background: white; border-radius: 8px; padding: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow-y: auto;">
                <h3 style="margin: 0 0 15px 0; color: #dc3545;">
                    <i class="fa-solid fa-bell"></i> Overdue Tasks
                </h3>
                ${overdueTasks.length === 0 ? 
                    '<p style="color: #28a745;"><i class="fa-solid fa-check-circle"></i> No overdue tasks!</p>' : 
                    overdueTasks.map(task => `
                        <div onclick="openEditTaskModalById(${task.id})" style="padding: 10px; margin-bottom: 10px; border: 1px solid #dc3545; background-color: #fff5f5; border-radius: 4px; cursor: pointer;">
                            <div style="font-weight: 600; font-size: 0.9em; margin-bottom: 3px; color: #dc3545;">${task.title}</div>
                            <div style="font-size: 0.75em; color: #6c757d;">
                                Due: ${new Date(task.due_date).toLocaleDateString()}
                            </div>
                        </div>
                    `).join('')
                }
            </div>
            
            <!-- Reminders Panel - 20% -->
            <div style="background: white; border-radius: 8px; padding: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow-y: auto;">
                <h3 style="margin: 0 0 15px 0; color: #ff9800;">
                    <i class="fa-solid fa-clock"></i> Reminders
                </h3>
                ${reminderTasks.length === 0 ? 
                    '<p style="color: #6c757d;"><i class="fa-solid fa-check-circle"></i> No reminders!</p>' : 
                    reminderTasks.map(task => `
                        <div onclick="openEditTaskModalById(${task.id})" style="padding: 10px; margin-bottom: 10px; border: 1px solid #ff9800; background-color: #fff8e1; border-radius: 4px; cursor: pointer;">
                            <div style="font-weight: 600; font-size: 0.9em; margin-bottom: 3px; color: #ff9800;">${task.title}</div>
                            <div style="font-size: 0.75em; color: #6c757d;">
                                Reminder: ${new Date(task.reminder_date).toLocaleDateString()}
                            </div>
                        </div>
                    `).join('')
                }
            </div>
        </div>
    `;
    
    container.innerHTML = html;
}

/**
 * Navigate to project from home page
 */
function navigateToProject(projectId) {
    // First navigate to projects page
    renderPage('nav-projects');
    // Then select the specific project (slight delay to ensure page is rendered)
    setTimeout(() => {
        selectProject(projectId);
    }, 50);
}
window.navigateToProject = navigateToProject;

// ========================================================================
//                        FAQ PAGES WITH WIKI-STYLE EDITOR
// ========================================================================

/**
 * Initialize FAQ page with wiki-style editor
 */
function initializeFAQPage(pageName, pageTitle) {
    const container = document.getElementById(`faq-${pageName}-container`);
    
    // Load from database instead of localStorage
    fetch(`/api/faq/${pageName}`)
        .then(response => response.json())
        .then(data => {
            const content = data.content || `<p>Click Edit to add content for ${pageTitle}...</p>`;
            renderFAQContent(pageName, pageTitle, content);
        })
        .catch(error => {
            console.error('Error loading FAQ page:', error);
            renderFAQContent(pageName, pageTitle, `<p>Click Edit to add content for ${pageTitle}...</p>`);
        });
}

/**
 * Render FAQ page content with edit/view modes
 */
function renderFAQContent(pageName, pageTitle, content) {
    const container = document.getElementById(`faq-${pageName}-container`);
    const storageKey = `faq_${pageName}_content`;
    
    container.innerHTML = `
        <div style="padding: 20px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h2 style="margin: 0;">${pageTitle}</h2>
                <button onclick="editFAQPage('${pageName}', '${pageTitle}')" style="padding: 8px 15px; background-color: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;">
                    <i class="fa-solid fa-edit"></i> Edit
                </button>
            </div>
            <div id="faq-${pageName}-view" style="padding: 20px; background: white; border-radius: 8px; min-height: 200px;">
                ${content}
            </div>
        </div>
    `;
    
    // Don't strip controls - just let CSS hide them
    // Fix links to open in new tab
    const viewContainer = document.getElementById(`faq-${pageName}-view`);
    if (viewContainer) {
        const links = viewContainer.querySelectorAll('a');
        links.forEach(link => {
            if (!link.hasAttribute('target')) {
                link.setAttribute('target', '_blank');
                link.setAttribute('rel', 'noopener noreferrer');
            }
        });
    }
}

/**
 * Edit FAQ page
 */
function editFAQPage(pageName, pageTitle) {
    const container = document.getElementById(`faq-${pageName}-container`);
    const storageKey = `faq_${pageName}_content`;
    
    // Read content from the view div (already rendered HTML)
    const viewDiv = document.getElementById(`faq-${pageName}-view`);
    const currentContent = viewDiv ? viewDiv.innerHTML : (localStorage.getItem(storageKey) || '');
    
    container.innerHTML = `
        <div style="padding: 20px;">
            <h2 style="margin-bottom: 20px;">${pageTitle} - Editing</h2>
            
            <!-- Toolbar (full wiki toolbar) -->
            <div id="faq-toolbar" style="position: sticky; top: 0; z-index: 100; padding: 10px; background-color: #f8f9fa; border: 1px solid #dee2e6; margin-bottom: 10px; display: flex; gap: 5px; flex-wrap: wrap; align-items: center;">
                <button onclick="saveFAQPage('${pageName}', '${pageTitle}')" style="padding: 8px 15px; background-color: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;"margin: 0; padding: 8px 15px;">
                    <i class="fa-solid fa-save"></i> Save
                </button>
                <button onclick="cancelFAQEdit('${pageName}', '${pageTitle}')" style="padding: 8px 15px; background-color: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;" style="margin: 0; padding: 8px 15px;">
                    <i class="fa-solid fa-times"></i> Cancel
                </button>
                <div style="width: 1px; background-color: #dee2e6; margin: 0 5px;"></div>
                <button onclick="document.execCommand('undo')" title="Undo (Ctrl+Z)" style="margin: 0; padding: 8px 12px; background-color: #495057; color: white; border: none; border-radius: 4px; cursor: pointer;">
                    <i class="fa-solid fa-undo"></i>
                </button>
                <button onclick="document.execCommand('redo')" title="Redo (Ctrl+Y)" style="margin: 0; padding: 8px 12px; background-color: #495057; color: white; border: none; border-radius: 4px; cursor: pointer;">
                    <i class="fa-solid fa-redo"></i>
                </button>
                <div style="width: 1px; background-color: #dee2e6; margin: 0 5px;"></div>
                <button onclick="formatFAQText('bold')" style="margin: 0; padding: 8px 12px; background-color: #495057; color: white; border: none; border-radius: 4px; cursor: pointer;" title="Bold"><i class="fa-solid fa-bold"></i></button>
                <button onclick="formatFAQText('italic')" style="margin: 0; padding: 8px 12px; background-color: #495057; color: white; border: none; border-radius: 4px; cursor: pointer;" title="Italic"><i class="fa-solid fa-italic"></i></button>
                <button onclick="formatFAQText('underline')" style="margin: 0; padding: 8px 12px; background-color: #495057; color: white; border: none; border-radius: 4px; cursor: pointer;" title="Underline"><i class="fa-solid fa-underline"></i></button>
                <div style="width: 1px; background-color: #dee2e6; margin: 0 5px;"></div>
                <button onclick="formatFAQText('formatBlock', 'h1')" style="margin: 0; padding: 8px 12px; background-color: #495057; color: white; border: none; border-radius: 4px; cursor: pointer;" title="Heading 1">H1</button>
                <button onclick="formatFAQText('formatBlock', 'h2')" style="margin: 0; padding: 8px 12px; background-color: #495057; color: white; border: none; border-radius: 4px; cursor: pointer;" title="Heading 2">H2</button>
                <button onclick="formatFAQText('formatBlock', 'h3')" style="margin: 0; padding: 8px 12px; background-color: #495057; color: white; border: none; border-radius: 4px; cursor: pointer;" title="Heading 3">H3</button>
                <div style="width: 1px; background-color: #dee2e6; margin: 0 5px;"></div>
                <button onclick="formatFAQText('insertUnorderedList')" style="margin: 0; padding: 8px 12px; background-color: #495057; color: white; border: none; border-radius: 4px; cursor: pointer;" title="Bullet List"><i class="fa-solid fa-list-ul"></i></button>
                <button onclick="formatFAQText('insertOrderedList')" style="margin: 0; padding: 8px 12px; background-color: #495057; color: white; border: none; border-radius: 4px; cursor: pointer;" title="Numbered List"><i class="fa-solid fa-list-ol"></i></button>
                <div style="width: 1px; background-color: #dee2e6; margin: 0 5px;"></div>
                <button onclick="insertFAQLink('${pageName}')" style="margin: 0; padding: 8px 12px; background-color: #495057; color: white; border: none; border-radius: 4px; cursor: pointer;" title="Insert Link"><i class="fa-solid fa-link"></i></button>
                <label style="margin: 0; padding: 8px 15px; background-color: #007bff; color: white; border-radius: 4px; cursor: pointer;" title="Insert Image">
                    <i class="fa-solid fa-image"></i>
                    <input type="file" id="faq-${pageName}-image-upload" accept="image/*" style="display: none;" onchange="handleFAQImageUpload(event, '${pageName}')">
                </label>
                <button onclick="insertFAQTable('${pageName}')" style="margin: 0; padding: 8px 12px; background-color: #495057; color: white; border: none; border-radius: 4px; cursor: pointer;" title="Insert Table"><i class="fa-solid fa-table"></i></button>
            </div>
            
            <!-- Editor -->
            <div id="faq-${pageName}-editor" contenteditable="true" style="min-height: 400px; padding: 20px; border: 1px solid #ced4da; border-radius: 4px; background: white; outline: none;">
                ${currentContent}
            </div>
        </div>
    `;
    
    // Focus editor and add editing-mode class to any table controls
    setTimeout(() => {
        const editor = document.getElementById(`faq-${pageName}-editor`);
        if (editor) {
            editor.focus();
            
            // Add editing-mode class to any table controls
            const tableControls = editor.querySelectorAll('.table-controls');
            tableControls.forEach(control => {
                control.classList.add('editing-mode');
            });
        }
    }, 100);
}

/**
 * Format text in FAQ editor
 */
function formatFAQText(command, value = null) {
    document.execCommand(command, false, value);
}

/**
 * Insert link in FAQ editor
 */
function insertFAQLink(pageName) {
    const url = prompt('Enter URL:');
    if (url) {
        document.execCommand('createLink', false, url);
    }
}

/**
 * Handle image upload for FAQ editor
 */
function handleFAQImageUpload(event, pageName) {
    const file = event.target.files[0];
    if (!file) return;
    
    const formData = new FormData();
    formData.append('image', file);
    
    fetch('/api/upload/image', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.url) {
            const editor = document.getElementById(`faq-${pageName}-editor`);
            editor.focus();
            
            // Use insertHTML like Wiki does - this WORKS!
            const html = `<img src="${data.url}" style="max-width: 100%; height: auto;" alt="Uploaded image">`;
            document.execCommand('insertHTML', false, html);
            
            // Reset file input
            event.target.value = '';
            
            console.log('[FAQ] Image inserted:', data.url);
            showNotification('Image uploaded successfully!', 'success');
        } else {
            showNotification('Error uploading image', 'error');
        }
    })
    .catch(error => {
        console.error('Upload error:', error);
        showNotification('Failed to upload image: ' + error.message, 'error');
    });
}

/**
 * Insert table in FAQ editor
 */
function insertFAQTable(pageName) {
    const rows = prompt('Number of rows:', '3');
    const cols = prompt('Number of columns:', '3');
    
    if (!rows || !cols) return;
    
    const numRows = parseInt(rows);
    const numCols = parseInt(cols);
    
    if (isNaN(numRows) || isNaN(numCols) || numRows < 1 || numCols < 1) {
        showNotification('Please enter valid numbers', 'warning');
        return;
    }
    
    // Generate unique table ID
    const tableId = 'table-' + Date.now();
    
    let tableHTML = `
        <div class="editable-table-wrapper" style="margin: 20px 0; position: relative;">
            <div class="table-controls editing-mode" style="margin-bottom: 10px; display: flex; gap: 5px;">
                <button onclick="addTableRow('${tableId}')" style="padding: 5px 10px; background-color: #28a745; color: white; border: none; border-radius: 3px; cursor: pointer; font-size: 0.85em;">
                    <i class="fa-solid fa-plus"></i> Add Row
                </button>
                <button onclick="addTableColumn('${tableId}')" style="padding: 5px 10px; background-color: #007bff; color: white; border: none; border-radius: 3px; cursor: pointer; font-size: 0.85em;">
                    <i class="fa-solid fa-plus"></i> Add Column
                </button>
                <button onclick="removeTableRow('${tableId}')" style="padding: 5px 10px; background-color: #dc3545; color: white; border: none; border-radius: 3px; cursor: pointer; font-size: 0.85em;">
                    <i class="fa-solid fa-minus"></i> Remove Row
                </button>
                <button onclick="removeTableColumn('${tableId}')" style="padding: 5px 10px; background-color: #ffc107; color: black; border: none; border-radius: 3px; cursor: pointer; font-size: 0.85em;">
                    <i class="fa-solid fa-minus"></i> Remove Column
                </button>
            </div>
            <table id="${tableId}" border="1" style="border-collapse: collapse; width: 100%;" contenteditable="false">`;
    
    // Header row
    tableHTML += '<tr>';
    for (let c = 0; c < numCols; c++) {
        tableHTML += '<th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2;" contenteditable="true">Header ' + (c + 1) + '</th>';
    }
    tableHTML += '</tr>';
    
    // Data rows
    for (let r = 1; r < numRows; r++) {
        tableHTML += '<tr>';
        for (let c = 0; c < numCols; c++) {
            tableHTML += '<td style="border: 1px solid #ddd; padding: 8px;" contenteditable="true">Cell</td>';
        }
        tableHTML += '</tr>';
    }
    
    tableHTML += '</table></div><p><br></p>';
    
    const editor = document.getElementById(`faq-${pageName}-editor`);
    editor.focus();
    
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const fragment = range.createContextualFragment(tableHTML);
        range.insertNode(fragment);
        range.collapse(false);
        selection.removeAllRanges();
        selection.addRange(range);
    }
}

// Table editing helper functions
window.addTableRow = function(tableId) {
    const table = document.getElementById(tableId);
    if (!table) return;
    
    const numCols = table.rows[0].cells.length;
    const newRow = table.insertRow(-1);
    
    for (let i = 0; i < numCols; i++) {
        const cell = newRow.insertCell(i);
        cell.style.cssText = 'border: 1px solid #ddd; padding: 8px;';
        cell.contentEditable = 'true';
        cell.textContent = 'Cell';
    }
    showNotification('Row added', 'success');
};

window.addTableColumn = function(tableId) {
    const table = document.getElementById(tableId);
    if (!table) return;
    
    for (let i = 0; i < table.rows.length; i++) {
        const cell = i === 0 ? document.createElement('th') : document.createElement('td');
        cell.style.cssText = i === 0 ? 
            'border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2;' : 
            'border: 1px solid #ddd; padding: 8px;';
        cell.contentEditable = 'true';
        cell.textContent = i === 0 ? 'Header' : 'Cell';
        table.rows[i].appendChild(cell);
    }
    showNotification('Column added', 'success');
};

window.removeTableRow = function(tableId) {
    const table = document.getElementById(tableId);
    if (!table || table.rows.length <= 2) {
        showNotification('Cannot remove - table must have at least 2 rows', 'warning');
        return;
    }
    table.deleteRow(-1);
    showNotification('Row removed', 'success');
};

window.removeTableColumn = function(tableId) {
    const table = document.getElementById(tableId);
    if (!table || table.rows[0].cells.length <= 1) {
        showNotification('Cannot remove - table must have at least 1 column', 'warning');
        return;
    }
    const colIndex = table.rows[0].cells.length - 1;
    for (let i = 0; i < table.rows.length; i++) {
        table.rows[i].deleteCell(colIndex);
    }
    showNotification('Column removed', 'success');
};

/**
 * Save FAQ page
 */
function saveFAQPage(pageName, pageTitle) {
    const editor = document.getElementById(`faq-${pageName}-editor`);
    
    // Remove editing-mode class from all table controls
    const tableControls = editor.querySelectorAll('.table-controls.editing-mode');
    tableControls.forEach(control => {
        control.classList.remove('editing-mode');
    });
    
    let content = editor.innerHTML;
    
    // Auto-linkify plain text URLs (www.example.com, http://example.com, etc.)
    const urlPattern = /(^|[^"'])((?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9-]+\.[a-zA-Z]{2,}(?:\/[^\s]*)?)/gi;
    content = content.replace(urlPattern, function(match, prefix, url) {
        // Don't linkify if already inside an href attribute
        if (prefix === 'href="' || prefix === "href='") {
            return match;
        }
        // Add https:// if no protocol
        const fullUrl = url.match(/^https?:\/\//i) ? url : 'https://' + url;
        return prefix + '<a href="' + fullUrl + '" target="_blank" rel="noopener noreferrer">' + url + '</a>';
    });
    
    // Save to database instead of localStorage
    fetch(`/api/faq/${pageName}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ content: content })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            renderFAQContent(pageName, pageTitle, content);
        }
    })
    .catch(error => {
        console.error('Error saving FAQ page:', error);
        alert('Failed to save FAQ page');
    });
}

/**
 * Cancel FAQ edit
 */
function cancelFAQEdit(pageName, pageTitle) {
    // Reload from database
    initializeFAQPage(pageName, pageTitle);
}

// ========================================================================
//                        SEARCH PAGE
// ========================================================================

/**
 * Initialize Search Page
 */
function initializeSearchPage() {
    const container = document.getElementById('search-container');
    container.innerHTML = '<p>Loading search...</p>';
    
    Promise.all([
        fetch('/api/tasks').then(r => r.json()),
        fetch('/api/lookups').then(r => r.json()),
        fetch('/api/wiki/structure').then(r => r.json()).catch(() => [])
    ])
    .then(([tasks, lookups, wikiData]) => {
        allTasks = tasks;
        lookupData = lookups;
        wikiGroups = wikiData || []; // API returns array directly
        renderSearchPage('');
    })
    .catch(error => {
        container.innerHTML = `<p style="color:red;">Error loading search: ${error.message}</p>`;
        console.error('Error:', error);
    });
}

/**
 * Render Search Page
 */
function renderSearchPage(searchTerm) {
    const container = document.getElementById('search-container');
    
    let html = `
        <div style="margin-bottom: 30px;">
            <input type="text" id="global-search-input" placeholder="Search tasks, projects, wiki pages..." 
                   value="${searchTerm}"
                   style="width: 100%; padding: 15px; border: 2px solid #007bff; border-radius: 8px; font-size: 1.1em;">
        </div>
        <div id="search-results"></div>
    `;
    
    container.innerHTML = html;
    
    // Attach event listener AFTER rendering
    const searchInput = document.getElementById('global-search-input');
    searchInput.addEventListener('input', (e) => {
        performSearch(e.target.value);
    });
    
    // Perform initial search if term provided
    if (searchTerm) {
        performSearch(searchTerm);
    }
}

/**
 * Perform search and update results
 */
function performSearch(searchTerm) {
    const resultsContainer = document.getElementById('search-results');
    
    if (!searchTerm) {
        resultsContainer.innerHTML = '<p style="text-align: center; color: #6c757d; margin-top: 50px;">Enter a search term to find tasks, projects, wiki pages, and FAQ</p>';
        return;
    }
    
    const term = searchTerm.toLowerCase();
    
    // Show loading
    resultsContainer.innerHTML = '<p style="text-align: center; color: #6c757d; margin-top: 50px;"><i class="fa-solid fa-spinner fa-spin"></i> Searching...</p>';
    
    // Fetch all data in parallel
    Promise.all([
        // Tasks (already in memory)
        Promise.resolve(allTasks.filter(t => 
            t.is_archived === 0 && (
                (t.title && t.title.toLowerCase().includes(term)) ||
                (t.status_name && t.status_name.toLowerCase().includes(term)) ||
                Object.values(t).some(v => v && String(v).toLowerCase().includes(term))
            )
        )),
        // Projects (already in memory)
        Promise.resolve((lookupData.projects || []).filter(p =>
            p.name.toLowerCase().includes(term)
        )),
        // Wiki DB pages from API
        fetch('/api/wiki/pages')
            .then(r => r.json())
            .then(pages => pages.filter(p => 
                (p.title && p.title.toLowerCase().includes(term)) ||
                (p.content && p.content.toLowerCase().includes(term)) ||
                (p.tags && p.tags.toLowerCase().includes(term))
            ))
            .catch(() => []),
        // FAQ pages from API
        Promise.all([
            fetch('/api/faq/nav-faq-quicklinks').then(r => r.json()).catch(() => ({content: ''})),
            fetch('/api/faq/nav-faq-quickinfo').then(r => r.json()).catch(() => ({content: ''})),
            fetch('/api/faq/nav-faq-logs').then(r => r.json()).catch(() => ({content: ''}))
        ]).then(results => {
            const faqPages = [
                { id: 'nav-faq-quicklinks', name: 'Quick Links', content: results[0].content || '' },
                { id: 'nav-faq-quickinfo', name: 'Quick Info', content: results[1].content || '' },
                { id: 'nav-faq-logs', name: 'Logs', content: results[2].content || '' }
            ];
            return faqPages.filter(p => 
                p.name.toLowerCase().includes(term) ||
                p.content.toLowerCase().includes(term)
            );
        })
    ]).then(([matchingTasks, matchingProjects, matchingWikiPages, matchingFAQ]) => {
        
        let html = `<div style="display: flex; flex-direction: column; gap: 30px;">`;
        
        // Tasks Results
        html += `
            <div style="background: white; border-radius: 8px; padding: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                <h3 style="margin: 0 0 15px 0; color: #212529;">
                    <i class="fa-solid fa-list-check"></i> Tasks (${matchingTasks.length})
                </h3>
                ${matchingTasks.length === 0 ? '<p style="color: #6c757d;">No matching tasks</p>' : ''}
                ${matchingTasks.slice(0, 10).map(task => `
                    <div style="padding: 8px 12px; margin-bottom: 6px; border-left: 4px solid #007bff; background-color: #f8f9fa; border-radius: 4px; display: flex; justify-content: space-between; align-items: center; cursor: pointer;"
                         onclick="renderPage('nav-tasks'); setTimeout(() => { const row = document.querySelector('tr[data-task-id=\\\'${task.id}\\\']'); if(row) { row.scrollIntoView({behavior: 'smooth', block: 'center'}); row.style.backgroundColor = '#fff3cd'; setTimeout(() => row.style.backgroundColor = 'white', 2000); } }, 1000);">
                        <div style="font-weight: 600;">${task.title}</div>
                        <div style="font-size: 0.85em; color: #6c757d; white-space: nowrap; margin-left: 15px;">
                            ${task.status_name}${task.priority_name ? ` • ${task.priority_name}` : ''}
                        </div>
                    </div>
                `).join('')}
                ${matchingTasks.length > 10 ? `<p style="color: #6c757d; font-size: 0.9em;">...and ${matchingTasks.length - 10} more</p>` : ''}
            </div>
        `;
        
        // Projects Results
        html += `
            <div style="background: white; border-radius: 8px; padding: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                <h3 style="margin: 0 0 15px 0; color: #212529;">
                    <i class="fa-solid fa-diagram-project"></i> Projects (${matchingProjects.length})
                </h3>
                ${matchingProjects.length === 0 ? '<p style="color: #6c757d;">No matching projects</p>' : ''}
                ${matchingProjects.map(project => {
                    const projectTasks = allTasks.filter(t => t.project_id === project.prj_id && t.is_archived === 0);
                    return `
                        <div style="padding: 12px; margin-bottom: 10px; border-left: 4px solid #28a745; background-color: #f8f9fa; border-radius: 4px; cursor: pointer;"
                             onclick="navigateToProject('${project.prj_id}')">
                            <div style="font-weight: 600; margin-bottom: 5px;">${project.name}</div>
                            <div style="font-size: 0.85em; color: #6c757d;">
                                ${projectTasks.length} tasks
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
        
        // Wiki Results
        html += `
            <div style="background: white; border-radius: 8px; padding: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                <h3 style="margin: 0 0 15px 0; color: #212529;">
                    <i class="fa-solid fa-book"></i> Wiki Pages (${matchingWikiPages.length})
                </h3>
                ${matchingWikiPages.length === 0 ? '<p style="color: #6c757d;">No matching wiki pages</p>' : ''}
                ${matchingWikiPages.slice(0, 10).map(page => {
                    const preview = page.content ? page.content.replace(/<[^>]*>/g, '').substring(0, 100) + '...' : '';
                    return `
                        <div style="padding: 12px; margin-bottom: 10px; border-left: 4px solid #17a2b8; background-color: #f8f9fa; border-radius: 4px; cursor: pointer;"
                             onclick="renderPage('nav-wiki'); setTimeout(() => { if(typeof selectWikiPage === 'function') selectWikiPage(${page.page_id}); }, 300);">
                            <div style="font-weight: 600; margin-bottom: 5px;">${page.title}</div>
                            <div style="font-size: 0.85em; color: #6c757d;">
                                ${page.tags ? 'Tags: ' + page.tags : ''}${preview ? ' • ' + preview : ''}
                            </div>
                        </div>
                    `;
                }).join('')}
                ${matchingWikiPages.length > 10 ? `<p style="color: #6c757d; font-size: 0.9em;">...and ${matchingWikiPages.length - 10} more</p>` : ''}
            </div>
        `;
        
        // FAQ Results
        html += `
            <div style="background: white; border-radius: 8px; padding: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                <h3 style="margin: 0 0 15px 0; color: #212529;">
                    <i class="fa-solid fa-circle-question"></i> FAQ Pages (${matchingFAQ.length})
                </h3>
                ${matchingFAQ.length === 0 ? '<p style="color: #6c757d;">No matching FAQ pages</p>' : ''}
                ${matchingFAQ.map(page => {
                    const preview = page.content ? page.content.replace(/<[^>]*>/g, '').substring(0, 100) + '...' : '';
                    return `
                        <div style="padding: 12px; margin-bottom: 10px; border-left: 4px solid #ffc107; background-color: #f8f9fa; border-radius: 4px; cursor: pointer;"
                             onclick="renderPage('${page.id}')">
                            <div style="font-weight: 600; margin-bottom: 5px;">${page.name}</div>
                            ${preview ? `<div style="font-size: 0.85em; color: #6c757d;">${preview}</div>` : ''}
                        </div>
                    `;
                }).join('')}
            </div>
        `;
        
        html += `</div>`;
        
        resultsContainer.innerHTML = html;
    });
}

/**
 * Handle global search input (deprecated - kept for compatibility)
 */
function handleGlobalSearch(searchTerm) {
    performSearch(searchTerm);
}

// ========================================================================
//                        WIKI DB PAGE (Copy of Tasks Page)
// ========================================================================

let wikiDBState = {
    allPages: [],
    displayedPages: [],
    columnSettings: [],
    filterableColumns: [],
    activeFilters: {},
    sortColumn: null,
    sortDirection: 'asc',
    isEditMode: false,
    currentEditPage: null,
    searchTerm: ''
};

/**
 * Initialize Wiki DB Page (Copy of initializeTasksTable)
 */
function initializeWikiDBPage() {
    const container = document.getElementById('wiki-db-container');
    container.innerHTML = '<p>Loading wiki pages...</p>';
    
    // Fetch column settings and wiki pages
    Promise.all([
        fetch('/api/admin/wiki_columns').then(r => r.json()),
        fetch('/api/wiki/pages').then(r => r.json()),
        fetch('/api/wiki/lookups').then(r => r.json())
    ])
    .then(([columnSettings, pages, lookups]) => {
        wikiDBState.columnSettings = columnSettings;
        wikiDBState.allPages = pages;
        wikiDBState.displayedPages = pages;
        lookupData = lookups;
        
        console.log('Wiki DB loaded:', { 
            pages: pages.length,
            columns: columnSettings.length 
        });
        
        renderWikiDBPage();
    })
    .catch(error => {
        console.error('Error loading Wiki DB:', error);
        container.innerHTML = `
            <div style="padding: 20px;">
                <p style="color:red;">Error loading Wiki DB: ${error.message}</p>
                <button onclick="initializeWikiDBPage()" class="save-button">Retry</button>
            </div>
        `;
    });
}
window.initializeWikiDBPage = initializeWikiDBPage;

/**
 * Render Wiki DB Page
 */
function renderWikiDBPage() {
    const container = document.getElementById('wiki-db-container');
    
    // Get visible and filterable columns
    const visibleColumns = wikiDBState.columnSettings.filter(col => col.is_visible);
    wikiDBState.filterableColumns = wikiDBState.columnSettings.filter(col => col.is_filterable);
    
    let html = `
        <div style="padding: 20px;">
            <!-- Top Action Bar -->
            <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 20px; flex-wrap: wrap;">
                <button onclick="openAddWikiPageModal()" style="padding: 8px 15px; background-color: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;">
                    <i class="fa-solid fa-plus"></i> Add Wiki Page
                </button>
                <input type="text" id="wiki-db-search" placeholder="Search wiki pages..." 
                       style="flex-grow: 1; min-width: 200px; padding: 10px; border: 1px solid #ccc; border-radius: 4px;"
                       value="${wikiDBState.searchTerm || ''}"
                       oninput="handleWikiDBSearch(this.value)">
                <button onclick="exportWikiPagesToCSV()" style="padding: 8px 15px; background-color: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;">
                    <i class="fa-solid fa-file-export"></i> Export CSV
                </button>
                <button onclick="openWikiImportModal()" style="padding: 8px 15px; background-color: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;">
                    <i class="fa-solid fa-file-import"></i> Import CSV
                </button>
            </div>
            
            <!-- Table -->
            <div style="overflow-x: auto; background: white; border: 1px solid #dee2e6; border-radius: 8px;">
                <table style="width: 100%; border-collapse: collapse; table-layout: fixed;">
                    <thead>
                        <tr style="background-color: #f8f9fa; border-bottom: 2px solid #dee2e6;">
                            <th style="padding: 12px; text-align: center; border-right: 1px solid #dee2e6; width: 120px; resize: horizontal; overflow: hidden;">Actions</th>
                            ${visibleColumns.map(col => `
                                <th style="padding: 12px; text-align: left; border-right: 1px solid #dee2e6; cursor: pointer; resize: horizontal; overflow: hidden; min-width: 100px;" 
                                    onclick="sortWikiDBBy('${col.column_name}')">
                                    ${col.display_name}
                                    ${wikiDBState.sortColumn === col.column_name ? (wikiDBState.sortDirection === 'asc' ? ' ▲' : ' ▼') : ''}
                                </th>
                            `).join('')}
                        </tr>
                    </thead>
                    <tbody>
                        ${wikiDBState.displayedPages.length === 0 ? `
                            <tr><td colspan="${visibleColumns.length + 1}" style="padding: 40px; text-align: center; color: #6c757d;">
                                No wiki pages found. Click "Add Wiki Page" to create one.
                            </td></tr>
                        ` : wikiDBState.displayedPages.map(page => `
                            <tr style="border-bottom: 1px solid #dee2e6;" onmouseover="this.style.backgroundColor='#f8f9fa'" onmouseout="this.style.backgroundColor='white'">
                                <td style="padding: 8px; text-align: center; border-right: 1px solid #dee2e6;">
                                    <button onclick="editWikiDBPage(${page.page_id})" style="padding: 8px 15px; background-color: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;"padding: 5px 10px; margin-right: 5px; font-size: 0.85em;">
                                        <i class="fa-solid fa-pen"></i>
                                    </button>
                                    <button onclick="deleteWikiDBPage(${page.page_id})" style="padding: 8px 15px; background-color: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;" style="padding: 5px 10px; font-size: 0.85em;">
                                        <i class="fa-solid fa-trash"></i>
                                    </button>
                                </td>
                                ${visibleColumns.map(col => {
                                    let value = page[col.column_name];
                                    
                                    // Format based on column type
                                    if (col.column_type === 'lookup_wiki_categories' && lookupData.categories) {
                                        const cat = lookupData.categories.find(c => c.cat_id === value);
                                        value = cat ? cat.name : value;
                                    } else if (col.column_type === 'lookup_wiki_subcategories' && lookupData.subcategories) {
                                        const subcat = lookupData.subcategories.find(sc => sc.scat_id === value);
                                        value = subcat ? subcat.name : value;
                                    } else if (col.column_type === 'lookup_wiki_projects' && lookupData.projects) {
                                        const proj = lookupData.projects.find(p => p.prj_id === value);
                                        value = proj ? proj.name : value;
                                    } else if (col.column_type === 'lookup_wiki_groups' && lookupData.groups) {
                                        const grp = lookupData.groups.find(g => g.grp_id === value);
                                        value = grp ? grp.name : value;
                                    } else if (col.column_type === 'date' && value) {
                                        value = new Date(value).toLocaleDateString();
                                    }
                                    
                                    return `<td style="padding: 8px; border-right: 1px solid #dee2e6;">${value || '-'}</td>`;
                                }).join('')}
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            
            <div class="wiki-page-count" style="margin-top: 15px; color: #6c757d; font-size: 0.9em;">
                Showing ${wikiDBState.displayedPages.length} of ${wikiDBState.allPages.length} wiki pages
            </div>
        </div>
    `;
    
    container.innerHTML = html;
}

/**
 * Handle search
 */
function handleWikiDBSearch(searchTerm) {
    const term = searchTerm.toLowerCase();
    
    // Save search term to state
    wikiDBState.searchTerm = searchTerm;
    
    if (!term) {
        wikiDBState.displayedPages = wikiDBState.allPages;
    } else {
        wikiDBState.displayedPages = wikiDBState.allPages.filter(page => {
            return Object.values(page).some(val => 
                val && val.toString().toLowerCase().includes(term)
            );
        });
    }
    
    // Update only the table rows, not the whole page
    updateWikiDBTableRows();
}
window.handleWikiDBSearch = handleWikiDBSearch;

function updateWikiDBTableRows() {
    const tbody = document.querySelector('#wiki-db-container table tbody');
    if (!tbody) return;
    
    const visibleColumns = wikiDBState.columnSettings.filter(col => col.is_visible);
    
    if (wikiDBState.displayedPages.length === 0) {
        tbody.innerHTML = `
            <tr><td colspan="${visibleColumns.length + 1}" style="padding: 40px; text-align: center; color: #6c757d;">
                No wiki pages found. Click "Add Wiki Page" to create one.
            </td></tr>
        `;
    } else {
        tbody.innerHTML = wikiDBState.displayedPages.map(page => `
            <tr style="border-bottom: 1px solid #dee2e6;" onmouseover="this.style.backgroundColor='#f8f9fa'" onmouseout="this.style.backgroundColor='white'">
                <td style="padding: 8px; text-align: center; border-right: 1px solid #dee2e6;">
                    <button onclick="editWikiDBPage(${page.page_id})" style="padding: 8px 15px; background-color: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;"padding: 5px 10px; margin-right: 5px; font-size: 0.85em;">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                    <button onclick="deleteWikiDBPage(${page.page_id})" style="padding: 8px 15px; background-color: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;" style="padding: 5px 10px; font-size: 0.85em;">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>
                ${visibleColumns.map(col => {
                    let value = page[col.column_name];
                    
                    if (col.column_type === 'lookup_wiki_categories' && lookupData.categories) {
                        const cat = lookupData.categories.find(c => c.cat_id === value);
                        value = cat ? cat.name : value;
                    } else if (col.column_type === 'lookup_wiki_subcategories' && lookupData.subcategories) {
                        const subcat = lookupData.subcategories.find(sc => sc.scat_id === value);
                        value = subcat ? subcat.name : value;
                    } else if (col.column_type === 'lookup_wiki_projects' && lookupData.projects) {
                        const proj = lookupData.projects.find(p => p.prj_id === value);
                        value = proj ? proj.name : value;
                    } else if (col.column_type === 'lookup_wiki_groups' && lookupData.groups) {
                        const grp = lookupData.groups.find(g => g.grp_id === value);
                        value = grp ? grp.name : value;
                    } else if (col.column_type === 'date' && value) {
                        value = new Date(value).toLocaleDateString();
                    }
                    
                    return `<td style="padding: 8px; border-right: 1px solid #dee2e6;">${value || '-'}</td>`;
                }).join('')}
            </tr>
        `).join('');
    }
    
    // Update count
    const countEl = document.querySelector('#wiki-db-container .wiki-page-count');
    if (countEl) {
        countEl.textContent = `Showing ${wikiDBState.displayedPages.length} of ${wikiDBState.allPages.length} wiki pages`;
    }
}
window.updateWikiDBTableRows = updateWikiDBTableRows;

/**
 * Sort by column
 */
function sortWikiDBBy(columnName) {
    if (wikiDBState.sortColumn === columnName) {
        wikiDBState.sortDirection = wikiDBState.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        wikiDBState.sortColumn = columnName;
        wikiDBState.sortDirection = 'asc';
    }
    
    wikiDBState.displayedPages.sort((a, b) => {
        const aVal = a[columnName] || '';
        const bVal = b[columnName] || '';
        
        if (aVal < bVal) return wikiDBState.sortDirection === 'asc' ? -1 : 1;
        if (aVal > bVal) return wikiDBState.sortDirection === 'asc' ? 1 : -1;
        return 0;
    });
    
    renderWikiDBPage();
}
window.sortWikiDBBy = sortWikiDBBy;

/**
 * Open Add Wiki Page Modal
 */
function openAddWikiPageModal() {
    // Use lookups from either Wiki page or Wiki DB page
    const lookups = wikiState?.lookups || lookupData || {};
    
    const modal = document.createElement('div');
    modal.id = 'wiki-page-modal';
    modal.style.cssText = 'position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 10000;';
    
    modal.innerHTML = `
        <div style="background: white; border-radius: 8px; padding: 30px; max-width: 600px; width: 90%; max-height: 90vh; overflow-y: auto;">
            <h2 style="margin: 0 0 20px 0;">Add New Wiki Page</h2>
            
            <form id="wiki-page-form" onsubmit="saveWikiDBPage(event); return false;">
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: 500;">Page Title *</label>
                    <input type="text" id="page-title" required style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                </div>
                
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: 500;">Category</label>
                    <select id="page-category" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                        <option value="">-- Select Category --</option>
                        ${(lookups.categories || []).map(cat => `<option value="${cat.cat_id}">${cat.name}</option>`).join('')}
                    </select>
                </div>
                
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: 500;">Sub-Category</label>
                    <select id="page-subcategory" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                        <option value="">-- Select Sub-Category --</option>
                        ${(lookups.subcategories || []).map(sc => `<option value="${sc.scat_id}">${sc.name}</option>`).join('')}
                    </select>
                </div>
                
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: 500;">Project</label>
                    <select id="page-project" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                        <option value="">-- Select Project --</option>
                        ${(lookups.projects || []).map(p => `<option value="${p.prj_id}">${p.name}</option>`).join('')}
                    </select>
                </div>
                
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: 500;">Group</label>
                    <select id="page-group" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                        <option value="">-- Select Group --</option>
                        ${(lookups.groups || []).map(g => `<option value="${g.grp_id}">${g.name}</option>`).join('')}
                    </select>
                </div>
                
                <div style="margin-bottom: 15px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: 500;">Tags</label>
                    <input type="text" id="page-tags" placeholder="Comma-separated tags" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                </div>
                
                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 5px; font-weight: 500;">Content</label>
                    <textarea id="page-content" rows="6" style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px; font-family: inherit;"></textarea>
                </div>
                
                <div style="display: flex; gap: 10px; justify-content: flex-end;">
                    <button type="button" onclick="closeWikiPageModal()" style="padding: 10px 20px; background-color: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer;">
                        Cancel
                    </button>
                    <button type="submit" style="padding: 8px 15px; background-color: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;">
                        Save Page
                    </button>
                </div>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
}
window.openAddWikiPageModal = openAddWikiPageModal;

/**
 * Close modal
 */
function closeWikiPageModal() {
    const modal = document.getElementById('wiki-page-modal');
    if (modal) modal.remove();
}
window.closeWikiPageModal = closeWikiPageModal;

/**
 * Save wiki page
 */
function saveWikiDBPage(event) {
    event.preventDefault();
    
    const data = {
        title: document.getElementById('page-title').value,
        category_id: document.getElementById('page-category').value || null,
        subcategory_id: document.getElementById('page-subcategory').value || null,
        project_id: document.getElementById('page-project').value || null,
        group_id: document.getElementById('page-group').value || null,
        tags: document.getElementById('page-tags').value || '',
        content: document.getElementById('page-content').value || '',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
    };
    
    const pageId = wikiDBState.currentEditPage;
    const url = pageId ? `/api/wiki/pages/${pageId}` : '/api/wiki/pages';
    const method = pageId ? 'PUT' : 'POST';
    
    fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(r => r.json())
    .then(() => {
        showNotification(pageId ? 'Page updated!' : 'Page created!', 'success');
        closeWikiPageModal();
        
        // Reload the appropriate page based on current context
        if (typeof initializeWikiDBPage === 'function' && document.getElementById('wiki-db-container')) {
            initializeWikiDBPage(); // We're on Wiki DB page
        } else if (typeof initializeWikiPage === 'function' && document.getElementById('wiki-container')) {
            initializeWikiPage(); // We're on Wiki page
        }
    })
    .catch(err => {
        showNotification('Error saving page: ' + err.message, 'error');
    });
}
window.saveWikiDBPage = saveWikiDBPage;

/**
 * Edit wiki page
 */
function editWikiDBPage(pageId) {
    const page = wikiDBState.allPages.find(p => p.page_id === pageId);
    if (!page) return;
    
    wikiDBState.currentEditPage = pageId;
    
    openAddWikiPageModal();
    
    // Populate form
    setTimeout(() => {
        document.getElementById('page-title').value = page.title || '';
        document.getElementById('page-category').value = page.category_id || '';
        document.getElementById('page-subcategory').value = page.subcategory_id || '';
        document.getElementById('page-project').value = page.project_id || '';
        document.getElementById('page-group').value = page.group_id || '';
        document.getElementById('page-tags').value = page.tags || '';
        document.getElementById('page-content').value = page.content || '';
        
        document.querySelector('#wiki-page-modal h2').textContent = 'Edit Wiki Page';
    }, 10);
}
window.editWikiDBPage = editWikiDBPage;

/**
 * Delete wiki page
 */
function deleteWikiDBPage(pageId) {
    if (!confirm('Delete this wiki page?')) return;
    
    fetch(`/api/wiki/pages/${pageId}`, { method: 'DELETE' })
    .then(r => r.json())
    .then(() => {
        alert('Page deleted!');
        initializeWikiDBPage();
    })
    .catch(err => alert('Error deleting: ' + err.message));
}
window.deleteWikiDBPage = deleteWikiDBPage;

/**
 * Export to CSV
 */
function exportWikiPagesToCSV() {
    const pages = wikiDBState.allPages;
    if (pages.length === 0) {
        alert('No pages to export');
        return;
    }
    
    // CSV headers - added Content
    const headers = ['ID', 'Title', 'Category', 'SubCategory', 'Project', 'Group', 'Tags', 'Content', 'Created', 'Updated'];
    let csv = headers.join(',') + '\n';
    
    // CSV rows
    pages.forEach(page => {
        const row = [
            page.page_id,
            `"${(page.title || '').replace(/"/g, '""')}"`,
            page.category_id || '',
            page.subcategory_id || '',
            page.project_id || '',
            page.group_id || '',
            `"${(page.tags || '').replace(/"/g, '""')}"`,
            `"${(page.content || '').replace(/"/g, '""').replace(/\n/g, ' ')}"`,
            page.created_at || '',
            page.updated_at || ''
        ];
        csv += row.join(',') + '\n';
    });
    
    // Download
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wiki_pages_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
}
window.exportWikiPagesToCSV = exportWikiPagesToCSV;

/**
 * Import CSV (placeholder)
 */
function openWikiImportModal() {
    alert('CSV import coming soon!');
}
window.openWikiImportModal = openWikiImportModal;


// ========================================================================

// ========================================================================
//                        WIKI PAGE (Copy of Data Page)
// ========================================================================

let wikiState = {
    currentHierarchy: 'category',
    selectedPageId: null,
    isEditMode: false,
    pages: [],
    filteredPages: [],
    lookups: {
        categories: [],
        subcategories: [],
        projects: [],
        groups: [],
        buttonLabels: []
    },
    collapsed: {},
    categoryFilter: '',
    subcategoryFilter: '',
    projectFilter: '',
    searchQuery: ''
};

/**
 * Initialize Wiki Page (Copy of initializeDataManagementPage)
 */
function initializeWikiPage() {
    console.log('Initializing Wiki Page...');
    
    const container = document.getElementById('wiki-container');
    container.innerHTML = '<p>Loading wiki...</p>';
    
    Promise.all([
        fetch('/api/wiki/pages').then(r => r.json()),
        fetch('/api/wiki/lookups').then(r => r.json())
    ])
    .then(([pages, lookups]) => {
        wikiState.pages = pages;
        wikiState.filteredPages = pages; // Initialize filtered pages
        wikiState.lookups = lookups;
        console.log('Wiki loaded:', { pages: pages.length, buttonLabels: lookups.buttonLabels?.length });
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
 * Render Wiki Page (Copy of renderDataManagementPage - 2 panels)
 */
function renderWikiPage() {
    const container = document.getElementById('wiki-container');
    const buttons = wikiState.lookups.buttonLabels || [];
    
    const html = `
        <div style="display: flex; flex-direction: column; height: 100%; background: #f5f7fa;">
            <!-- Top Bar with Hierarchy Buttons (EXACT copy of Data page) -->
            <div style="background: white; border-bottom: 1px solid #dee2e6; padding: 12px 20px; display: flex; gap: 10px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); align-items: center;">
                ${buttons.map(btn => {
                    const isActive = wikiState.currentHierarchy === btn.hierarchy_type;
                    return `
                        <button onclick="setWikiHierarchy('${btn.hierarchy_type}')" 
                                style="padding: 10px 18px; border: none; background: ${isActive ? '#28a745' : '#ffffff'}; 
                                       color: ${isActive ? 'white' : '#6c757d'}; 
                                       border-radius: 6px; cursor: pointer; font-weight: 500; font-size: 14px; 
                                       border: 1px solid ${isActive ? '#28a745' : '#dee2e6'};
                                       transition: all 0.2s; white-space: nowrap;">
                            ${btn.label}
                        </button>
                    `;
                }).join('')}
                
                <!-- Spacer -->
                <div style="flex: 1;"></div>
                
                <!-- Filters -->
                <select id="wiki-category-filter" onchange="filterWikiByCategory(this.value)" style="padding: 8px; border: 1px solid #ced4da; border-radius: 4px; font-size: 14px;">
                    <option value="">All Categories</option>
                    ${(wikiState.lookups.categories || []).map(cat => `<option value="${cat.cat_id}">${cat.name}</option>`).join('')}
                </select>
                
                <select id="wiki-subcategory-filter" onchange="filterWikiBySubcategory(this.value)" style="padding: 8px; border: 1px solid #ced4da; border-radius: 4px; font-size: 14px;">
                    <option value="">All Sub-Categories</option>
                    ${(wikiState.lookups.subcategories || []).map(sc => `<option value="${sc.scat_id}">${sc.name}</option>`).join('')}
                </select>
                
                <select id="wiki-project-filter" onchange="filterWikiByProject(this.value)" style="padding: 8px; border: 1px solid #ced4da; border-radius: 4px; font-size: 14px;">
                    <option value="">All Projects</option>
                    ${(wikiState.lookups.projects || []).map(p => `<option value="${p.prj_id}">${p.name}</option>`).join('')}
                </select>
                
                <!-- Add Page Button -->
                <button onclick="openAddWikiPageModal()" style="padding: 8px 15px; background-color: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;">
                    <i class="fa-solid fa-plus"></i> New Page
                </button>
            </div>
            
            <!-- Content Area: Navigation Left + Content Right -->
            <div style="display: flex; flex: 1; overflow: hidden;">
                <!-- Left Navigation Panel -->
                <div style="width: 300px; background-color: #f8f9fa; border-right: 1px solid #dee2e6; overflow-y: auto; display: flex; flex-direction: column;">
                    <!-- Search Bar -->
                    <div style="padding: 10px; border-bottom: 1px solid #dee2e6; background: white;">
                        <input type="text" id="wiki-nav-search" placeholder="Search pages..." 
                               oninput="searchWikiPages(this.value)"
                               style="width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px; font-size: 14px;">
                    </div>
                    <div class="wiki-nav-tree" style="flex: 1; overflow-y: auto;">
                        ${renderWikiNavigationTree()}
                    </div>
                </div>
                
                <!-- Right Content Area -->
                <div style="flex-grow: 1; display: flex; flex-direction: column; background: white; overflow: auto;">
                    ${renderWikiContentArea()}
                </div>
            </div>
        </div>
    `;
    
    container.innerHTML = html;
}

/**
 * Render Navigation Panel (Copy of Data page navigation)
 */
function renderWikiNavigationPanel() {
    const buttons = wikiState.lookups.buttonLabels || [];
    
    let html = `
        <div style="padding: 15px; border-bottom: 1px solid #dee2e6; background-color: white;">
            <div style="display: flex; gap: 5px; margin-bottom: 10px; flex-wrap: nowrap; overflow-x: auto;">
    `;
    
    buttons.forEach(btn => {
        const isActive = wikiState.currentHierarchy === btn.hierarchy_type;
        html += `
            <button onclick="setWikiHierarchy('${btn.hierarchy_type}')" 
                    style="padding: 6px 10px; border: none; border-radius: 4px; cursor: pointer; font-size: 0.85em; white-space: nowrap;
                           background-color: ${isActive ? '#007bff' : '#6c757d'}; color: white;">
                ${btn.label}
            </button>
        `;
    });
    
    html += `
            </div>
            <button onclick="openAddWikiPageModal()" class="save-button" style="width: 100%; margin: 0; padding: 8px;">
                <i class="fa-solid fa-plus"></i> New Page
            </button>
        </div>
        <div style="flex-grow: 1; overflow-y: auto; padding: 10px;">
            ${renderWikiNavigationTree()}
        </div>
    `;
    
    return html;
}

/**
 * Set wiki hierarchy view
 */
function setWikiHierarchy(hierarchyType) {
    wikiState.currentHierarchy = hierarchyType;
    renderWikiPage();
}
window.setWikiHierarchy = setWikiHierarchy;

/**
 * Toggle collapse
 */
function toggleWikiCollapse(key) {
    wikiState.collapsed[key] = !wikiState.collapsed[key];
    renderWikiPage();
}
window.toggleWikiCollapse = toggleWikiCollapse;

/**
 * Select a page
 */
function selectWikiPage(pageId) {
    wikiState.selectedPageId = pageId;
    wikiState.isEditMode = false;
    renderWikiPage();
}
window.selectWikiPage = selectWikiPage;

/**
 * Render Navigation Tree (Copy of Data page renderNavigationTree)
 */
function renderWikiNavigationTree() {
    // Use filtered pages if any filter or search is active
    const hasFilters = wikiState.categoryFilter || wikiState.subcategoryFilter || 
                      wikiState.projectFilter || wikiState.searchQuery;
    let pages = hasFilters ? wikiState.filteredPages : wikiState.pages;
    pages = pages.filter(p => !p.is_deleted && !p.is_archived);
    
    if (pages.length === 0) {
        return '<p style="color: #6c757d; font-size: 0.9em; padding: 10px;">No pages found. Click "New Page" to create one.</p>';
    }
    
    if (wikiState.currentHierarchy === 'flat') {
        return renderWikiFlatList(pages);
    } else if (wikiState.currentHierarchy === 'category') {
        return renderWikiCategoryTree(pages);
    } else if (wikiState.currentHierarchy === 'subcategory') {
        return renderWikiSubcategoryTree(pages);
    } else if (wikiState.currentHierarchy === 'project') {
        return renderWikiProjectTree(pages);
    } else {
        return renderWikiGroupTree(pages);
    }
}

/**
 * Render flat list (All Pages view)
 */
function renderWikiFlatList(pages) {
    let html = '';
    pages.forEach(page => {
        const isSelected = wikiState.selectedPageId === page.page_id;
        html += `
            <div onclick="selectWikiPage(${page.page_id})" 
                 style="padding: 8px; margin-bottom: 4px; border-radius: 4px; cursor: pointer;
                        background-color: ${isSelected ? '#007bff' : 'white'}; 
                        color: ${isSelected ? 'white' : '#212529'};">
                <i class="fa-solid fa-file-lines" style="margin-right: 8px; font-size: 0.85em;"></i>
                <span style="font-size: 0.9em;">${page.title}</span>
            </div>
        `;
    });
    return html;
}

/**
 * Render category tree (Copy of Data page renderCategoryTree)
 */
function renderWikiCategoryTree(pages) {
    const grouped = {};
    
    pages.forEach(page => {
        const catId = page.category_id || 'uncategorized';
        const catName = wikiState.lookups.categories.find(c => c.cat_id === catId)?.name || 'Uncategorized';
        
        if (!grouped[catId]) grouped[catId] = { name: catName, pages: [] };
        grouped[catId].pages.push(page);
    });
    
    let html = '';
    Object.entries(grouped).forEach(([catId, category]) => {
        const isCollapsed = wikiState.collapsed[`cat-${catId}`];
        html += `
            <div style="margin-bottom: 8px;">
                <div onclick="toggleWikiCollapse('cat-${catId}')" 
                     style="font-weight: 600; padding: 6px; cursor: pointer; border-radius: 4px; display: flex; align-items: center; gap: 8px;"
                     onmouseover="this.style.background='#e9ecef'" 
                     onmouseout="this.style.background='transparent'">
                    <i class="fa-solid fa-chevron-${isCollapsed ? 'right' : 'down'}" style="font-size: 10px;"></i>
                    <i class="fa-solid fa-folder" style="color: #fd7e14;"></i>
                    <span>${category.name}</span>
                    <span style="margin-left: auto; color: #6c757d; font-size: 0.85em;">${category.pages.length}</span>
                </div>
                <div style="display: ${isCollapsed ? 'none' : 'block'}; margin-left: 20px;">
                    ${category.pages.map(page => {
                        const isSelected = wikiState.selectedPageId === page.page_id;
                        return `
                            <div onclick="event.stopPropagation(); selectWikiPage(${page.page_id})" 
                                 style="padding: 6px 8px; margin: 2px 0; border-radius: 4px; cursor: pointer;
                                        background-color: ${isSelected ? '#007bff' : 'white'}; 
                                        color: ${isSelected ? 'white' : '#212529'};">
                                <i class="fa-solid fa-file-lines" style="margin-right: 8px; font-size: 0.85em;"></i>
                                <span style="font-size: 0.9em;">${page.title}</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    });
    
    return html || '<p style="color: #6c757d; padding: 10px;">No pages found</p>';
}

/**
 * Render subcategory tree
 */
function renderWikiSubcategoryTree(pages) {
    const grouped = {};
    
    pages.forEach(page => {
        const scatId = page.subcategory_id || 'none';
        const scatName = wikiState.lookups.subcategories.find(sc => sc.scat_id === scatId)?.name || 'No Subcategory';
        
        if (!grouped[scatId]) grouped[scatId] = { name: scatName, pages: [] };
        grouped[scatId].pages.push(page);
    });
    
    let html = '';
    Object.entries(grouped).forEach(([scatId, subcategory]) => {
        const isCollapsed = wikiState.collapsed[`scat-${scatId}`];
        html += `
            <div style="margin-bottom: 8px;">
                <div onclick="toggleWikiCollapse('scat-${scatId}')" 
                     style="font-weight: 600; padding: 6px; cursor: pointer; border-radius: 4px; display: flex; align-items: center; gap: 8px;"
                     onmouseover="this.style.background='#e9ecef'" 
                     onmouseout="this.style.background='transparent'">
                    <i class="fa-solid fa-chevron-${isCollapsed ? 'right' : 'down'}" style="font-size: 10px;"></i>
                    <i class="fa-solid fa-tags" style="color: #0d6efd;"></i>
                    <span>${subcategory.name}</span>
                    <span style="margin-left: auto; color: #6c757d; font-size: 0.85em;">${subcategory.pages.length}</span>
                </div>
                <div style="display: ${isCollapsed ? 'none' : 'block'}; margin-left: 20px;">
                    ${subcategory.pages.map(page => {
                        const isSelected = wikiState.selectedPageId === page.page_id;
                        return `
                            <div onclick="event.stopPropagation(); selectWikiPage(${page.page_id})" 
                                 style="padding: 6px 8px; margin: 2px 0; border-radius: 4px; cursor: pointer;
                                        background-color: ${isSelected ? '#007bff' : 'white'}; 
                                        color: ${isSelected ? 'white' : '#212529'};">
                                <i class="fa-solid fa-file-lines" style="margin-right: 8px; font-size: 0.85em;"></i>
                                <span style="font-size: 0.9em;">${page.title}</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    });
    
    return html || '<p style="color: #6c757d; padding: 10px;">No pages found</p>';
}

/**
 * Render project tree
 */
function renderWikiProjectTree(pages) {
    const grouped = {};
    
    pages.forEach(page => {
        const prjId = page.project_id || 'none';
        const prjName = wikiState.lookups.projects.find(p => p.prj_id === prjId)?.name || 'No Project';
        
        if (!grouped[prjId]) grouped[prjId] = { name: prjName, pages: [] };
        grouped[prjId].pages.push(page);
    });
    
    let html = '';
    Object.entries(grouped).forEach(([prjId, project]) => {
        const isCollapsed = wikiState.collapsed[`prj-${prjId}`];
        html += `
            <div style="margin-bottom: 8px;">
                <div onclick="toggleWikiCollapse('prj-${prjId}')" 
                     style="font-weight: 600; padding: 6px; cursor: pointer; border-radius: 4px; display: flex; align-items: center; gap: 8px;"
                     onmouseover="this.style.background='#e9ecef'" 
                     onmouseout="this.style.background='transparent'">
                    <i class="fa-solid fa-chevron-${isCollapsed ? 'right' : 'down'}" style="font-size: 10px;"></i>
                    <i class="fa-solid fa-briefcase" style="color: #198754;"></i>
                    <span>${project.name}</span>
                    <span style="margin-left: auto; color: #6c757d; font-size: 0.85em;">${project.pages.length}</span>
                </div>
                <div style="display: ${isCollapsed ? 'none' : 'block'}; margin-left: 20px;">
                    ${project.pages.map(page => {
                        const isSelected = wikiState.selectedPageId === page.page_id;
                        return `
                            <div onclick="event.stopPropagation(); selectWikiPage(${page.page_id})" 
                                 style="padding: 6px 8px; margin: 2px 0; border-radius: 4px; cursor: pointer;
                                        background-color: ${isSelected ? '#007bff' : 'white'}; 
                                        color: ${isSelected ? 'white' : '#212529'};">
                                <i class="fa-solid fa-file-lines" style="margin-right: 8px; font-size: 0.85em;"></i>
                                <span style="font-size: 0.9em;">${page.title}</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    });
    
    return html || '<p style="color: #6c757d; padding: 10px;">No pages found</p>';
}

/**
 * Render group tree
 */
function renderWikiGroupTree(pages) {
    const grouped = {};
    
    pages.forEach(page => {
        const grpId = page.group_id || 'none';
        const grpName = wikiState.lookups.groups.find(g => g.grp_id === grpId)?.name || 'No Group';
        
        if (!grouped[grpId]) grouped[grpId] = { name: grpName, pages: [] };
        grouped[grpId].pages.push(page);
    });
    
    let html = '';
    Object.entries(grouped).forEach(([grpId, group]) => {
        const isCollapsed = wikiState.collapsed[`grp-${grpId}`];
        html += `
            <div style="margin-bottom: 8px;">
                <div onclick="toggleWikiCollapse('grp-${grpId}')" 
                     style="font-weight: 600; padding: 6px; cursor: pointer; border-radius: 4px; display: flex; align-items: center; gap: 8px;"
                     onmouseover="this.style.background='#e9ecef'" 
                     onmouseout="this.style.background='transparent'">
                    <i class="fa-solid fa-chevron-${isCollapsed ? 'right' : 'down'}" style="font-size: 10px;"></i>
                    <i class="fa-solid fa-users" style="color: #6f42c1;"></i>
                    <span>${group.name}</span>
                    <span style="margin-left: auto; color: #6c757d; font-size: 0.85em;">${group.pages.length}</span>
                </div>
                <div style="display: ${isCollapsed ? 'none' : 'block'}; margin-left: 20px;">
                    ${group.pages.map(page => {
                        const isSelected = wikiState.selectedPageId === page.page_id;
                        return `
                            <div onclick="event.stopPropagation(); selectWikiPage(${page.page_id})" 
                                 style="padding: 6px 8px; margin: 2px 0; border-radius: 4px; cursor: pointer;
                                        background-color: ${isSelected ? '#007bff' : 'white'}; 
                                        color: ${isSelected ? 'white' : '#212529'};">
                                <i class="fa-solid fa-file-lines" style="margin-right: 8px; font-size: 0.85em;"></i>
                                <span style="font-size: 0.9em;">${page.title}</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    });
    
    return html || '<p style="color: #6c757d; padding: 10px;">No pages found</p>';
}

/**
 * Render Content Area (Page viewer + FAQ-style editor)
 */
function renderWikiContentArea() {
    if (!wikiState.selectedPageId) {
        return `
            <div style="display: flex; align-items: center; justify-content: center; height: 100%; color: #6c757d;">
                <div style="text-align: center;">
                    <i class="fa-solid fa-book" style="font-size: 48px; margin-bottom: 16px; opacity: 0.5;"></i>
                    <p style="font-size: 1.1em;">Select a page to view or <a href="#" onclick="openAddWikiPageModal(); return false;" style="color: #007bff;">create a new one</a></p>
                </div>
            </div>
        `;
    }
    
    const page = wikiState.pages.find(p => p.page_id === wikiState.selectedPageId);
    if (!page) {
        return '<div style="padding: 20px; color: red;">Page not found</div>';
    }
    
    if (wikiState.isEditMode) {
        return renderWikiEditMode(page);
    } else {
        return renderWikiViewMode(page);
    }
}

/**
 * Render View Mode
 */
function renderWikiViewMode(page) {
    const tags = page.tags ? page.tags.split(',').map(t => t.trim()).filter(t => t) : [];
    
    // Don't strip controls - let CSS hide them
    
    return `
        <div style="padding: 30px; max-width: 1000px;">
            <div style="margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center;">
                <h1 style="margin: 0;">${page.title}</h1>
                <div style="display: flex; gap: 10px;">
                    <button onclick="editWikiPageContent()" class="save-button" style="margin: 0; padding: 8px 15px;">
                        <i class="fa-solid fa-pen"></i> Edit
                    </button>
                    <button onclick="deleteWikiPageContent(${page.page_id})" style="margin: 0; padding: 8px 15px; background-color: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer;">
                        <i class="fa-solid fa-trash"></i> Delete
                    </button>
                </div>
            </div>
            
            ${tags.length > 0 ? `
                <div style="margin-bottom: 15px;">
                    ${tags.map(tag => `<span style="display: inline-block; padding: 4px 10px; margin-right: 8px; background-color: #e9ecef; border-radius: 12px; font-size: 0.85em;">${tag}</span>`).join('')}
                </div>
            ` : ''}
            
            <div style="margin-top: 20px; line-height: 1.6;">
                ${page.content || '<p style="color: #6c757d;">No content yet. Click Edit to add content.</p>'}
            </div>
        </div>
    `;
}

/**
 * Render Edit Mode (FAQ-style contentEditable)
 */
function renderWikiEditMode(page) {
    return `
        <div style="padding: 30px; max-width: 1000px;">
            <div style="margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center;">
                <h2>${page.title}</h2>
                <div style="display: flex; gap: 10px;">
                    <button onclick="saveWikiPageContent()" class="save-button" style="margin: 0; padding: 8px 15px;">
                        <i class="fa-solid fa-save"></i> Save
                    </button>
                    <button onclick="cancelWikiPageEdit()" style="padding: 8px 15px; background-color: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;" style="margin: 0; padding: 8px 15px;">
                        <i class="fa-solid fa-times"></i> Cancel
                    </button>
                </div>
            </div>
            
            <div id="wiki-content-toolbar" style="margin-bottom: 15px; padding: 10px; background-color: #f8f9fa; border: 1px solid #dee2e6; border-radius: 4px; display: flex; gap: 5px; flex-wrap: wrap;">
                <button onclick="wikiExecCmd('bold')" style="padding: 6px 10px; border: 1px solid #ced4da; background: white; border-radius: 3px; cursor: pointer;" title="Bold"><b>B</b></button>
                <button onclick="wikiExecCmd('italic')" style="padding: 6px 10px; border: 1px solid #ced4da; background: white; border-radius: 3px; cursor: pointer;" title="Italic"><i>I</i></button>
                <button onclick="wikiExecCmd('underline')" style="padding: 6px 10px; border: 1px solid #ced4da; background: white; border-radius: 3px; cursor: pointer;" title="Underline"><u>U</u></button>
                <button onclick="wikiExecCmd('insertUnorderedList')" style="padding: 6px 10px; border: 1px solid #ced4da; background: white; border-radius: 3px; cursor: pointer;" title="Bullet List">• List</button>
                <button onclick="wikiExecCmd('insertOrderedList')" style="padding: 6px 10px; border: 1px solid #ced4da; background: white; border-radius: 3px; cursor: pointer;" title="Numbered List">1. List</button>
                <button onclick="wikiInsertLink()" style="padding: 6px 10px; border: 1px solid #ced4da; background: white; border-radius: 3px; cursor: pointer;" title="Insert Link">🔗 Link</button>
                <button onclick="wikiExecCmd('formatBlock', '<h1>')" style="padding: 6px 10px; border: 1px solid #ced4da; background: white; border-radius: 3px; cursor: pointer;" title="Heading 1">H1</button>
                <button onclick="wikiExecCmd('formatBlock', '<h2>')" style="padding: 6px 10px; border: 1px solid #ced4da; background: white; border-radius: 3px; cursor: pointer;" title="Heading 2">H2</button>
                <button onclick="wikiExecCmd('formatBlock', '<h3>')" style="padding: 6px 10px; border: 1px solid #ced4da; background: white; border-radius: 3px; cursor: pointer;" title="Heading 3">H3</button>
                <button onclick="wikiInsertURL()" style="padding: 6px 10px; border: 1px solid #ced4da; background: white; border-radius: 3px; cursor: pointer;" title="Insert URL">🔗 URL</button>
                <button onclick="wikiInsertTable()" style="padding: 6px 10px; border: 1px solid #ced4da; background: white; border-radius: 3px; cursor: pointer;" title="Insert Table">📊 Table</button>
                <button onclick="document.getElementById('wiki-image-upload').click()" style="padding: 6px 10px; border: 1px solid #ced4da; background: white; border-radius: 3px; cursor: pointer;" title="Upload Image">🖼️ Image</button>
                <input type="file" id="wiki-image-upload" accept="image/*" style="display: none;" onchange="wikiUploadImage(this)">
            </div>
            
            <div id="wiki-content-editor" contenteditable="true" 
                 style="min-height: 400px; padding: 15px; border: 1px solid #ced4da; border-radius: 4px; background: white; line-height: 1.6; outline: none;">
                ${page.content || ''}
            </div>
        </div>
    `;
}

/**
 * Edit page content
 */
function editWikiPageContent() {
    wikiState.isEditMode = true;
    renderWikiPage();
    
    // Add editing-mode class to any table controls that might be in the content
    setTimeout(() => {
        const editor = document.getElementById('wiki-content-editor');
        if (editor) {
            const tableControls = editor.querySelectorAll('.table-controls');
            tableControls.forEach(control => {
                control.classList.add('editing-mode');
            });
        }
    }, 100);
}
window.editWikiPageContent = editWikiPageContent;

/**
 * Save page content
 */
function saveWikiPageContent() {
    const editor = document.getElementById('wiki-content-editor');
    
    // Remove editing-mode class from all table controls
    const tableControls = editor.querySelectorAll('.table-controls.editing-mode');
    tableControls.forEach(control => {
        control.classList.remove('editing-mode');
    });
    
    const content = editor.innerHTML;
    
    fetch(`/api/wiki/pages/${wikiState.selectedPageId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
    })
    .then(r => r.json())
    .then(() => {
        const page = wikiState.pages.find(p => p.page_id === wikiState.selectedPageId);
        if (page) page.content = content;
        
        wikiState.isEditMode = false;
        alert('Page saved!');
        renderWikiPage();
    })
    .catch(err => alert('Error saving: ' + err.message));
}
window.saveWikiPageContent = saveWikiPageContent;

/**
 * Cancel edit
 */
function cancelWikiPageEdit() {
    wikiState.isEditMode = false;
    renderWikiPage();
}
window.cancelWikiPageEdit = cancelWikiPageEdit;

/**
 * Delete page
 */
function deleteWikiPageContent(pageId) {
    if (!confirm('Delete this page?')) return;
    
    fetch(`/api/wiki/pages/${pageId}`, { method: 'DELETE' })
    .then(r => r.json())
    .then(() => {
        wikiState.pages = wikiState.pages.filter(p => p.page_id !== pageId);
        wikiState.selectedPageId = null;
        alert('Page deleted!');
        renderWikiPage();
    })
    .catch(err => alert('Error deleting: ' + err.message));
}
window.deleteWikiPageContent = deleteWikiPageContent;

/**
 * Wiki formatting commands (FAQ-style)
 */
function wikiExecCmd(command, value = null) {
    document.execCommand(command, false, value);
}
window.wikiExecCmd = wikiExecCmd;

function wikiInsertLink() {
    const url = prompt('Enter URL:');
    if (url) {
        document.execCommand('createLink', false, url);
    }
}
window.wikiInsertLink = wikiInsertLink;

function wikiInsertURL() {
    const url = prompt('Enter URL:');
    if (url) {
        document.execCommand('createLink', false, url);
    }
}
window.wikiInsertURL = wikiInsertURL;

function wikiInsertTable() {
    const rows = prompt('Number of rows:', '3');
    const cols = prompt('Number of columns:', '3');
    if (!rows || !cols) return;
    
    const numRows = parseInt(rows);
    const numCols = parseInt(cols);
    
    if (isNaN(numRows) || isNaN(numCols) || numRows < 1 || numCols < 1) {
        showNotification('Please enter valid numbers', 'warning');
        return;
    }
    
    // Generate unique table ID
    const tableId = 'wiki-table-' + Date.now();
    
    let html = `
        <div class="editable-table-wrapper" style="margin: 20px 0; position: relative;">
            <div class="table-controls editing-mode" style="margin-bottom: 10px; display: flex; gap: 5px;">
                <button onclick="addTableRow('${tableId}')" style="padding: 5px 10px; background-color: #28a745; color: white; border: none; border-radius: 3px; cursor: pointer; font-size: 0.85em;">
                    <i class="fa-solid fa-plus"></i> Add Row
                </button>
                <button onclick="addTableColumn('${tableId}')" style="padding: 5px 10px; background-color: #007bff; color: white; border: none; border-radius: 3px; cursor: pointer; font-size: 0.85em;">
                    <i class="fa-solid fa-plus"></i> Add Column
                </button>
                <button onclick="removeTableRow('${tableId}')" style="padding: 5px 10px; background-color: #dc3545; color: white; border: none; border-radius: 3px; cursor: pointer; font-size: 0.85em;">
                    <i class="fa-solid fa-minus"></i> Remove Row
                </button>
                <button onclick="removeTableColumn('${tableId}')" style="padding: 5px 10px; background-color: #ffc107; color: black; border: none; border-radius: 3px; cursor: pointer; font-size: 0.85em;">
                    <i class="fa-solid fa-minus"></i> Remove Column
                </button>
            </div>
            <table id="${tableId}" border="1" style="border-collapse: collapse; width: 100%;" contenteditable="false">`;
    
    // Header row
    html += '<tr>';
    for (let j = 0; j < numCols; j++) {
        html += '<th style="padding: 8px; border: 1px solid #ccc; background-color: #f2f2f2;" contenteditable="true">Header ' + (j + 1) + '</th>';
    }
    html += '</tr>';
    
    // Data rows
    for (let i = 1; i < numRows; i++) {
        html += '<tr>';
        for (let j = 0; j < numCols; j++) {
            html += '<td style="padding: 8px; border: 1px solid #ccc;" contenteditable="true">Cell</td>';
        }
        html += '</tr>';
    }
    
    html += '</table></div><p><br></p>';
    document.execCommand('insertHTML', false, html);
}
window.wikiInsertTable = wikiInsertTable;

function wikiUploadImage(input) {
    const file = input.files[0];
    if (!file) return;
    
    const formData = new FormData();
    formData.append('image', file);
    
    fetch('/api/upload/image', {
        method: 'POST',
        body: formData
    })
    .then(r => r.json())
    .then(data => {
        if (data.url) {
            const html = `<img src="${data.url}" style="max-width: 100%; height: auto;" alt="Uploaded image">`;
            document.execCommand('insertHTML', false, html);
            input.value = ''; // Reset file input
        } else {
            alert('Error uploading image');
        }
    })
    .catch(err => {
        alert('Error uploading image: ' + err.message);
    });
}
window.wikiUploadImage = wikiUploadImage;

/**
 * Filter Wiki pages by Category
 */
function filterWikiByCategory(catId) {
    wikiState.categoryFilter = catId;
    applyWikiFilters();
}
window.filterWikiByCategory = filterWikiByCategory;

/**
 * Filter Wiki pages by Sub-Category
 */
function filterWikiBySubcategory(scatId) {
    wikiState.subcategoryFilter = scatId;
    applyWikiFilters();
}
window.filterWikiBySubcategory = filterWikiBySubcategory;

/**
 * Filter Wiki pages by Project
 */
function filterWikiByProject(prjId) {
    wikiState.projectFilter = prjId;
    applyWikiFilters();
}
window.filterWikiByProject = filterWikiByProject;

/**
 * Apply all Wiki filters
 */
function applyWikiFilters() {
    let filtered = wikiState.pages;
    
    // Apply category filter
    if (wikiState.categoryFilter) {
        filtered = filtered.filter(p => p.category_id === wikiState.categoryFilter);
    }
    
    // Apply subcategory filter
    if (wikiState.subcategoryFilter) {
        filtered = filtered.filter(p => p.subcategory_id === wikiState.subcategoryFilter);
    }
    
    // Apply project filter
    if (wikiState.projectFilter) {
        filtered = filtered.filter(p => p.project_id === wikiState.projectFilter);
    }
    
    // Apply search filter
    if (wikiState.searchQuery) {
        const query = wikiState.searchQuery.toLowerCase();
        filtered = filtered.filter(p => 
            (p.title && p.title.toLowerCase().includes(query)) ||
            (p.content && p.content.toLowerCase().includes(query))
        );
    }
    
    wikiState.filteredPages = filtered;
    
    // Only update navigation tree, not entire page
    updateWikiNavigationTree();
}
window.applyWikiFilters = applyWikiFilters;

/**
 * Update only the Wiki navigation tree (don't re-render entire page)
 */
function updateWikiNavigationTree() {
    const navPanel = document.querySelector('#wiki-container .wiki-nav-tree');
    if (navPanel) {
        navPanel.innerHTML = renderWikiNavigationTree();
    }
}
window.updateWikiNavigationTree = updateWikiNavigationTree;

/**
 * Search Wiki pages by title and content
 */
function searchWikiPages(query) {
    wikiState.searchQuery = query;
    applyWikiFilters();
}
window.searchWikiPages = searchWikiPages;


let dataManagementState = {
    currentHierarchy: 'category',
    selectedTask: null,
    currentTab: 'properties', // properties, category, dates
    isEditMode: false, // Track if in edit mode
    tasks: [],
    navWidth: 300,
    isResizing: false,
    collapsed: {}, // Track which sections are collapsed
    searchQuery: '', // Search query for navigation tree
    projectFilter: '', // Filter tasks by project ID
    taskGroupFilter: '', // Filter tasks by task group
    navigationContext: {  // Track current selection context for Add Task
        categoryId: null,
        categoryName: null,
        subcategoryId: null,
        subcategoryName: null,
        projectId: null,
        projectName: null,
        groupId: null,
        groupName: null
    }
};

/**
 * Initialize Data Management Page
 */
function initializeDataManagementPage() {
    console.log('Initializing Data Management Page...');
    
    // Load both tasks and lookups
    Promise.all([
        fetch('/api/tasks').then(r => r.json()),
        fetch('/api/lookups').then(r => r.json())
    ])
        .then(([tasks, lookups]) => {
            dataManagementState.tasks = tasks;
            lookupData = lookups; // Ensure lookupData is loaded
            console.log('Data Management loaded:', { 
                tasks: tasks.length, 
                statuses: lookupData.lkp_status?.length,
                priorities: lookupData.lkp_priority?.length
            });
            renderDataManagementPage();
            initializeResizer();
        })
        .catch(error => {
            console.error('Error loading data management page:', error);
            document.getElementById('data-management-container').innerHTML = `
                <div style="padding: 20px; text-align: center;">
                    <p style="color: red;">Error loading data management page</p>
                </div>
            `;
        });
}

/**
 * Render the Data Management Page with resizable 3-panel layout
 */
function renderDataManagementPage() {
    const container = document.getElementById('data-management-container');
    
    if (!container) {
        console.error('data-management-container not found!');
        return;
    }
    
    // Normal 3-panel layout
    container.innerHTML = `
        <div style="display: flex; flex-direction: column; height: 100%; background: #f5f7fa; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
            <!-- Top Bar with Hierarchy Tabs -->
            <div style="background: white; border-bottom: 1px solid #dee2e6; padding: 12px 20px; display: flex; gap: 10px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); align-items: center;">
                <button onclick="changeHierarchy('category')" 
                        class="hierarchy-tab"
                        style="padding: 10px 18px; border: none; background: ${dataManagementState.currentHierarchy === 'category' ? '#007bff' : '#ffffff'}; 
                               color: ${dataManagementState.currentHierarchy === 'category' ? 'white' : '#6c757d'}; 
                               border-radius: 6px; cursor: pointer; font-weight: 500; font-size: 14px; 
                               border: 1px solid ${dataManagementState.currentHierarchy === 'category' ? '#007bff' : '#dee2e6'};
                               transition: all 0.2s;">
                    Category
                </button>
                <button onclick="changeHierarchy('subcategory')" 
                        class="hierarchy-tab"
                        style="padding: 10px 18px; border: none; background: ${dataManagementState.currentHierarchy === 'subcategory' ? '#007bff' : '#ffffff'}; 
                               color: ${dataManagementState.currentHierarchy === 'subcategory' ? 'white' : '#6c757d'}; 
                               border-radius: 6px; cursor: pointer; font-weight: 500; font-size: 14px; 
                               border: 1px solid ${dataManagementState.currentHierarchy === 'subcategory' ? '#007bff' : '#dee2e6'};
                               transition: all 0.2s;">
                    Sub-Category
                </button>
                <button onclick="changeHierarchy('project')" 
                        class="hierarchy-tab"
                        style="padding: 10px 18px; border: none; background: ${dataManagementState.currentHierarchy === 'project' ? '#007bff' : '#ffffff'}; 
                               color: ${dataManagementState.currentHierarchy === 'project' ? 'white' : '#6c757d'}; 
                               border-radius: 6px; cursor: pointer; font-weight: 500; font-size: 14px; 
                               border: 1px solid ${dataManagementState.currentHierarchy === 'project' ? '#007bff' : '#dee2e6'};
                               transition: all 0.2s;">
                    Task Projects
                </button>
                <button onclick="changeHierarchy('group')" 
                        class="hierarchy-tab"
                        style="padding: 10px 18px; border: none; background: ${dataManagementState.currentHierarchy === 'group' ? '#007bff' : '#ffffff'}; 
                               color: ${dataManagementState.currentHierarchy === 'group' ? 'white' : '#6c757d'}; 
                               border-radius: 6px; cursor: pointer; font-weight: 500; font-size: 14px; 
                               border: 1px solid ${dataManagementState.currentHierarchy === 'group' ? '#007bff' : '#dee2e6'};
                               transition: all 0.2s;">
                    Task Groups
                </button>
                <button onclick="changeHierarchy('tasks')" 
                        class="hierarchy-tab"
                        style="padding: 10px 18px; border: none; background: ${dataManagementState.currentHierarchy === 'tasks' ? '#007bff' : '#ffffff'}; 
                               color: ${dataManagementState.currentHierarchy === 'tasks' ? 'white' : '#6c757d'}; 
                               border-radius: 6px; cursor: pointer; font-weight: 500; font-size: 14px; 
                               border: 1px solid ${dataManagementState.currentHierarchy === 'tasks' ? '#007bff' : '#dee2e6'};
                               transition: all 0.2s;">
                    Tasks
                </button>
                
                <!-- Spacer to push controls to the right -->
                <div style="flex: 1;"></div>
                
                <!-- Task Group Filter -->
                <div style="position: relative;">
                    <select id="data-taskgroup-filter" 
                            onchange="filterByTaskGroup(this.value)"
                            style="padding: 10px 35px 10px 15px; border: 1px solid #ced4da; border-radius: 6px; 
                                   font-size: 14px; cursor: pointer; background: white; appearance: none;
                                   background-image: url('data:image/svg+xml;charset=UTF-8,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27currentColor%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3e%3cpolyline points=%276 9 12 15 18 9%27%3e%3c/polyline%3e%3c/svg%3e');
                                   background-repeat: no-repeat; background-position: right 10px center; background-size: 16px;">
                        <option value="">All Task Groups</option>
                        ${[...new Set(allTasks.map(t => t.text_col_8).filter(g => g))].sort().map(g => `<option value="${g}">${g}</option>`).join('')}
                    </select>
                </div>
                
                <!-- Project Filter with Search -->
                <div style="position: relative;">
                    <select id="data-project-filter" 
                            onchange="filterByProject(this.value)"
                            style="padding: 10px 35px 10px 15px; border: 1px solid #ced4da; border-radius: 6px; 
                                   font-size: 14px; cursor: pointer; background: white; appearance: none;
                                   background-image: url('data:image/svg+xml;charset=UTF-8,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27currentColor%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3e%3cpolyline points=%276 9 12 15 18 9%27%3e%3c/polyline%3e%3c/svg%3e');
                                   background-repeat: no-repeat; background-position: right 10px center; background-size: 16px;">
                        <option value="">All Projects</option>
                        ${(lookupData.projects || []).sort((a, b) => a.name.localeCompare(b.name)).map(p => `<option value="${p.prj_id}">${p.name}</option>`).join('')}
                    </select>
                </div>
                
                <!-- Add Task Button -->
                <button onclick="openDataAddTaskModal()" 
                        style="padding: 10px 20px; background: #28a745; color: white; border: none; border-radius: 6px; 
                               cursor: pointer; font-weight: 500; font-size: 14px; display: flex; align-items: center; gap: 8px;
                               box-shadow: 0 2px 4px rgba(40,167,69,0.2); transition: all 0.2s;"
                        onmouseover="this.style.background='#218838'; this.style.boxShadow='0 4px 8px rgba(40,167,69,0.3)'" 
                        onmouseout="this.style.background='#28a745'; this.style.boxShadow='0 2px 4px rgba(40,167,69,0.2)'">
                    <i class="fa-solid fa-plus"></i> Add Task
                </button>
            </div>
            
            <!-- Main 3-Panel Layout -->
            <div style="display: flex; flex: 1; overflow: hidden;">
                <!-- Left: Navigation Tree (Resizable) with Search -->
                <div style="width: ${dataManagementState.navWidth}px; background: white; border-right: 1px solid #dee2e6; display: flex; flex-direction: column;">
                    <!-- Search Bar -->
                    <div style="padding: 15px; border-bottom: 1px solid #dee2e6; background: #f8f9fa;">
                        <input type="text" 
                               id="data-nav-search" 
                               placeholder="Search tasks and categories..." 
                               oninput="filterNavigationTree(this.value)"
                               style="width: 100%; padding: 10px 14px; border: 1px solid #ced4da; border-radius: 6px; 
                                      font-size: 14px; outline: none; transition: border-color 0.2s;"
                               onfocus="this.style.borderColor='#007bff'" 
                               onblur="this.style.borderColor='#ced4da'">
                    </div>
                    
                    <!-- Navigation Tree Content -->
                    <div id="data-nav-tree" style="flex: 1; overflow-y: auto; padding: 20px;">
                        ${renderNavigationTree()}
                    </div>
                </div>
                
                <!-- Resizer Handle -->
                <div id="data-resizer" style="width: 5px; background: #e9ecef; cursor: col-resize; position: relative; z-index: 10;">
                    <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 2px; height: 40px; background: #adb5bd; border-radius: 1px;"></div>
                </div>
                
                <!-- Center: Detail View (Editable) -->
                <div id="data-detail-view" style="flex: 1; background: #ffffff; overflow-y: auto; padding: 30px;">
                    ${renderDetailView()}
                </div>
                
                <!-- Right: Properties Panel with Tabs -->
                <div id="data-properties-panel" style="width: 300px; background: white; border-left: 1px solid #dee2e6; overflow-y: auto;">
                    ${renderPropertiesPanel()}
                </div>
            </div>
        </div>
    `;
}

/**
 * Initialize resizer for navigation panel
 */
function initializeResizer() {
    const resizer = document.getElementById('data-resizer');
    const navTree = document.getElementById('data-nav-tree');
    
    if (!resizer || !navTree) return;
    
    resizer.addEventListener('mousedown', (e) => {
        dataManagementState.isResizing = true;
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';
    });
    
    document.addEventListener('mousemove', (e) => {
        if (!dataManagementState.isResizing) return;
        
        const newWidth = e.clientX - navTree.getBoundingClientRect().left;
        if (newWidth >= 200 && newWidth <= 600) {
            dataManagementState.navWidth = newWidth;
            navTree.style.width = newWidth + 'px';
        }
    });
    
    document.addEventListener('mouseup', () => {
        if (dataManagementState.isResizing) {
            dataManagementState.isResizing = false;
            document.body.style.cursor = 'default';
            document.body.style.userSelect = 'auto';
        }
    });
}

/**
 * Change hierarchy view
 */
function changeHierarchy(hierarchy) {
    dataManagementState.currentHierarchy = hierarchy;
    dataManagementState.selectedTask = null;
    renderDataManagementPage();
    initializeResizer();
}

/**
 * Render navigation tree based on current hierarchy
 */
function renderNavigationTree() {
    let tasks = dataManagementState.tasks.filter(t => !t.is_deleted && !t.is_archived);
    
    // Apply project filter
    const projectFilter = dataManagementState.projectFilter;
    if (projectFilter) {
        tasks = tasks.filter(t => t.project_id === projectFilter);
    }
    
    // Apply task group filter
    const taskGroupFilter = dataManagementState.taskGroupFilter;
    if (taskGroupFilter) {
        tasks = tasks.filter(t => t.text_col_8 === taskGroupFilter);
    }
    
    // Apply search filter
    const searchQuery = dataManagementState.searchQuery;
    if (searchQuery) {
        tasks = tasks.filter(t => taskMatchesSearch(t, searchQuery));
    }
    
    if (dataManagementState.currentHierarchy === 'category') {
        return renderCategoryTree(tasks);
    } else if (dataManagementState.currentHierarchy === 'subcategory') {
        return renderSubcategoryTree(tasks);
    } else if (dataManagementState.currentHierarchy === 'project') {
        return renderProjectTree(tasks);
    } else if (dataManagementState.currentHierarchy === 'group') {
        return renderGroupTree(tasks);
    } else {
        return renderTasksList(tasks);
    }
}

/**
 * Render Category > Subcategory > Project > Group > Tasks tree
 * Skips levels that don't exist for a task
 */
function renderCategoryTree(tasks) {
    const grouped = {};
    
    tasks.forEach(task => {
        const catId = task.category_id || 'uncategorized';
        const catName = lookupData.categories?.find(c => c.cat_id === catId)?.name || 'Uncategorized';
        
        if (!grouped[catId]) grouped[catId] = { name: catName, items: {} };
        
        // Build full path: cat > subcat > proj > group
        const subCatId = task.subcategory_id || 'none';
        const subCatName = lookupData.subcategories?.find(sc => sc.scat_id === subCatId)?.name || 'No Subcategory';
        
        const projectId = task.project_id || 'none';
        const projectName = lookupData.projects?.find(p => p.prj_id === projectId)?.name || 'No Project';
        
        const groupId = task.text_col_8 || 'none';
        const groupName = groupId !== 'none' ? groupId : 'No Group';
        
        // Create nested structure
        const pathKey = `${subCatId}|${projectId}|${groupId}`;
        if (!grouped[catId].items[pathKey]) {
            grouped[catId].items[pathKey] = {
                subCatId, subCatName,
                projectId, projectName,
                groupId, groupName,
                tasks: []
            };
        }
        
        grouped[catId].items[pathKey].tasks.push(task);
    });
    
    let html = '<div style="font-size: 14px; color: #212529;">';
    
    Object.entries(grouped).forEach(([catId, category]) => {
        const catCollapsed = dataManagementState.collapsed[`cat-${catId}`] !== undefined ? dataManagementState.collapsed[`cat-${catId}`] : true;
        html += `
            <div style="margin-bottom: 6px;">
                <div onclick="setContextCategory('${catId}', '${category.name.replace(/'/g, "\\'")}'); toggleCollapse('cat-${catId}');" 
                     style="font-weight: 600; color: #212529; margin-bottom: 4px; cursor: pointer; 
                            display: flex; align-items: center; gap: 8px; padding: 4px; border-radius: 4px;
                            transition: background 0.2s;"
                     onmouseover="this.style.background='#f8f9fa'" 
                     onmouseout="this.style.background='transparent'">
                    <i class="fa-solid fa-chevron-${catCollapsed ? 'right' : 'down'}" style="font-size: 10px; color: #6c757d;"></i>
                    <i class="fa-solid fa-folder" style="color: #007bff;"></i>
                    <span>${category.name}</span>
                </div>
                <div id="cat-${catId}" style="margin-left: 20px; display: ${catCollapsed ? 'none' : 'block'};">
        `;
        
        // Group by subcategory first
        const bySubcat = {};
        Object.entries(category.items).forEach(([pathKey, item]) => {
            if (!bySubcat[item.subCatId]) bySubcat[item.subCatId] = { name: item.subCatName, items: [] };
            bySubcat[item.subCatId].items.push(item);
        });
        
        Object.entries(bySubcat).forEach(([subCatId, subcat]) => {
            const subCatCollapsed = dataManagementState.collapsed[`subcat-${subCatId}`] !== undefined ? dataManagementState.collapsed[`subcat-${subCatId}`] : true;
            html += `
                <div style="margin-bottom: 4px;">
                    <div onclick="setContextSubcategory('${subCatId}', '${subcat.name.replace(/'/g, "\\'")}', '${catId}', '${category.name.replace(/'/g, "\\'")}'); toggleCollapse('subcat-${subCatId}');" 
                         style="font-weight: 500; color: #495057; margin-bottom: 4px; cursor: pointer; 
                                display: flex; align-items: center; gap: 7px; padding: 3px; border-radius: 4px;
                                transition: background 0.2s;"
                         onmouseover="this.style.background='#f8f9fa'" 
                         onmouseout="this.style.background='transparent'">
                        <i class="fa-solid fa-chevron-${subCatCollapsed ? 'right' : 'down'}" style="font-size: 9px; color: #6c757d;"></i>
                        <i class="fa-solid fa-folder-open" style="color: #28a745;"></i>
                        <span>${subcat.name}</span>
                    </div>
                    <div id="subcat-${subCatId}" style="margin-left: 20px; display: ${subCatCollapsed ? 'none' : 'block'};">
            `;
            
            // Group by project
            const byProject = {};
            subcat.items.forEach(item => {
                if (!byProject[item.projectId]) byProject[item.projectId] = { name: item.projectName, items: [] };
                byProject[item.projectId].items.push(item);
            });
            
            Object.entries(byProject).forEach(([projectId, proj]) => {
                const projCollapsed = dataManagementState.collapsed[`proj-${projectId}`] !== undefined ? dataManagementState.collapsed[`proj-${projectId}`] : true;
                
                // Skip "No Project" level if only one group with "No Group"
                if (projectId === 'none' && proj.items.length === 1 && proj.items[0].groupId === 'none') {
                    // Render tasks directly
                    proj.items[0].tasks.forEach(task => {
                        const isSelected = dataManagementState.selectedTask?.id === task.id;
                        html += `
                            <div onclick="selectTask(${task.id})" 
                                 style="cursor: pointer; padding: 6px 8px; border-radius: 4px; 
                                        background: ${isSelected ? '#e7f3ff' : 'transparent'}; 
                                        color: ${isSelected ? '#0056b3' : '#495057'}; 
                                        margin-bottom: 3px; display: flex; align-items: center; gap: 6px;
                                        transition: all 0.2s; font-weight: ${isSelected ? '500' : '400'};"
                                 onmouseover="if(!${isSelected}) this.style.background='#f8f9fa'"
                                 onmouseout="if(!${isSelected}) this.style.background='transparent'">
                                <i class="fa-solid fa-file" style="font-size: 12px;"></i>
                                <span>${task.title}</span>
                            </div>
                        `;
                    });
                } else {
                    html += `
                        <div style="margin-bottom: 8px;">
                            <div onclick="setContextProject('${projectId}', '${proj.name.replace(/'/g, "\\'")}', '${subCatId}', '${subcat.name.replace(/'/g, "\\'")}', '${catId}', '${category.name.replace(/'/g, "\\'")}'); toggleCollapse('proj-${projectId}');" 
                                 style="font-weight: 500; color: #6c757d; margin-bottom: 3px; cursor: pointer; 
                                        display: flex; align-items: center; gap: 6px; padding: 2px; border-radius: 4px;
                                        transition: background 0.2s;"
                                 onmouseover="this.style.background='#f8f9fa'" 
                                 onmouseout="this.style.background='transparent'">
                                <i class="fa-solid fa-chevron-${projCollapsed ? 'right' : 'down'}" style="font-size: 9px;"></i>
                                <i class="fa-solid fa-diagram-project" style="color: #fd7e14;"></i>
                                <span>${proj.name}</span>
                            </div>
                            <div id="proj-${projectId}" style="margin-left: 20px; display: ${projCollapsed ? 'none' : 'block'};">
                    `;
                    
                    // Now groups
                    proj.items.forEach(item => {
                        const groupCollapsed = dataManagementState.collapsed[`group-${item.groupId}`] !== undefined ? dataManagementState.collapsed[`group-${item.groupId}`] : true;
                        
                        // Skip "No Group" level if no group
                        if (item.groupId === 'none') {
                            item.tasks.forEach(task => {
                                const isSelected = dataManagementState.selectedTask?.id === task.id;
                                html += `
                                    <div onclick="selectTask(${task.id})" 
                                         style="cursor: pointer; padding: 6px 8px; border-radius: 4px; 
                                                background: ${isSelected ? '#e7f3ff' : 'transparent'}; 
                                                color: ${isSelected ? '#0056b3' : '#495057'}; 
                                                margin-bottom: 3px; display: flex; align-items: center; gap: 6px;
                                                transition: all 0.2s; font-weight: ${isSelected ? '500' : '400'};"
                                         onmouseover="if(!${isSelected}) this.style.background='#f8f9fa'"
                                         onmouseout="if(!${isSelected}) this.style.background='transparent'">
                                        <i class="fa-solid fa-file" style="font-size: 12px;"></i>
                                        <span>${task.title}</span>
                                    </div>
                                `;
                            });
                        } else {
                            html += `
                                <div style="margin-bottom: 6px;">
                                    <div onclick="setContextGroup('${item.groupId}', '${item.groupName.replace(/'/g, "\\'")}', '${projectId}', '${proj.name.replace(/'/g, "\\'")}', '${subCatId}', '${subcat.name.replace(/'/g, "\\'")}', '${catId}', '${category.name.replace(/'/g, "\\'")}'); toggleCollapse('group-${item.groupId}');" 
                                         style="font-weight: 400; color: #868e96; margin-bottom: 2px; cursor: pointer; 
                                                display: flex; align-items: center; gap: 6px; padding: 2px; border-radius: 4px;
                                                transition: background 0.2s;"
                                         onmouseover="this.style.background='#f8f9fa'" 
                                         onmouseout="this.style.background='transparent'">
                                        <i class="fa-solid fa-chevron-${groupCollapsed ? 'right' : 'down'}" style="font-size: 8px;"></i>
                                        <i class="fa-solid fa-layer-group" style="color: #6f42c1;"></i>
                                        <span>${item.groupName}</span>
                                    </div>
                                    <div id="group-${item.groupId}" style="margin-left: 18px; display: ${groupCollapsed ? 'none' : 'block'};">
                            `;
                            
                            item.tasks.forEach(task => {
                                const isSelected = dataManagementState.selectedTask?.id === task.id;
                                html += `
                                    <div onclick="selectTask(${task.id})" 
                                         style="cursor: pointer; padding: 6px 8px; border-radius: 4px; 
                                                background: ${isSelected ? '#e7f3ff' : 'transparent'}; 
                                                color: ${isSelected ? '#0056b3' : '#495057'}; 
                                                margin-bottom: 3px; display: flex; align-items: center; gap: 6px;
                                                transition: all 0.2s; font-weight: ${isSelected ? '500' : '400'};"
                                         onmouseover="if(!${isSelected}) this.style.background='#f8f9fa'"
                                         onmouseout="if(!${isSelected}) this.style.background='transparent'">
                                        <i class="fa-solid fa-file" style="font-size: 12px;"></i>
                                        <span>${task.title}</span>
                                    </div>
                                `;
                            });
                            
                            html += '</div></div>';
                        }
                    });
                    
                    html += '</div></div>';
                }
            });
            
            html += '</div></div>';
        });
        
        html += '</div></div>';
    });
    
    html += '</div>';
    return html;
}

/**
 * Render Subcategory > Project > Tasks tree
 */
function renderSubcategoryTree(tasks) {
    const grouped = {};
    
    tasks.forEach(task => {
        const subCatId = task.subcategory_id || 'none';
        const subCatName = lookupData.subcategories?.find(sc => sc.scat_id === subCatId)?.name || 'No Subcategory';
        
        if (!grouped[subCatId]) grouped[subCatId] = { name: subCatName, projects: {} };
        
        const projectId = task.project_id || 'none';
        const projectName = lookupData.projects?.find(p => p.prj_id === projectId)?.name || 'No Project';
        
        const groupId = task.text_col_8 || 'none';
        const groupName = groupId !== 'none' ? groupId : 'No Group';
        
        const pathKey = `${projectId}|${groupId}`;
        if (!grouped[subCatId].projects[pathKey]) {
            grouped[subCatId].projects[pathKey] = { 
                projectId, projectName, 
                groupId, groupName,
                tasks: [] 
            };
        }
        
        grouped[subCatId].projects[pathKey].tasks.push(task);
    });
    
    let html = '<div style="font-size: 14px;">';
    
    Object.entries(grouped).forEach(([subCatId, subcategory]) => {
        const subCatCollapsed = dataManagementState.collapsed[`subcat-${subCatId}`] !== undefined ? dataManagementState.collapsed[`subcat-${subCatId}`] : true;
        html += `
            <div style="margin-bottom: 4px;">
                <div onclick="setContextSubcategory('${subCatId}', '${subcategory.name.replace(/'/g, "\\'")}', null, null); toggleCollapse('subcat-${subCatId}');" 
                     style="font-weight: bold; color: #2c3e50; margin-bottom: 5px; cursor: pointer; 
                            display: flex; align-items: center; gap: 8px; padding: 4px; border-radius: 4px;
                            transition: background 0.2s;"
                     onmouseover="this.style.background='#f8f9fa'" 
                     onmouseout="this.style.background='transparent'">
                    <i class="fa-solid fa-chevron-${subCatCollapsed ? 'right' : 'down'}" style="font-size: 10px; color: #6c757d;"></i>
                    <i class="fa-solid fa-folder-open" style="color: #28a745;"></i>
                    <span>${subcategory.name}</span>
                </div>
                <div id="subcat-${subCatId}" style="margin-left: 20px; display: ${subCatCollapsed ? 'none' : 'block'};">
        `;
        
        // Group by project first
        const byProject = {};
        Object.values(subcategory.projects).forEach(item => {
            if (!byProject[item.projectId]) byProject[item.projectId] = { name: item.projectName, groups: [] };
            byProject[item.projectId].groups.push(item);
        });
        
        Object.entries(byProject).forEach(([projectId, project]) => {
            const projCollapsed = dataManagementState.collapsed[`proj-${projectId}`] !== undefined ? dataManagementState.collapsed[`proj-${projectId}`] : true;
            html += `
                <div style="margin-bottom: 5px;">
                    <div onclick="setContextProject('${projectId}', '${project.name.replace(/'/g, "\\'")}', '${subCatId}', '${subcategory.name.replace(/'/g, "\\'")}', null, null); toggleCollapse('proj-${projectId}');" 
                         style="color: #34495e; margin-bottom: 2px; cursor: pointer; 
                                display: flex; align-items: center; gap: 6px; padding: 3px; border-radius: 4px;
                                transition: background 0.2s;"
                         onmouseover="this.style.background='#f8f9fa'" 
                         onmouseout="this.style.background='transparent'">
                        <i class="fa-solid fa-chevron-${projCollapsed ? 'right' : 'down'}" style="font-size: 9px; color: #6c757d;"></i>
                        <i class="fa-solid fa-diagram-project" style="color: #fd7e14;"></i>
                        <span>${project.name}</span>
                    </div>
                    <div id="proj-${projectId}" style="margin-left: 20px; display: ${projCollapsed ? 'none' : 'block'};">
            `;
            
            // Now render groups
            project.groups.forEach(item => {
                if (item.groupId === 'none') {
                    // No group - render tasks directly
                    item.tasks.forEach(task => {
                        const isSelected = dataManagementState.selectedTask?.id === task.id;
                        html += `
                            <div onclick="selectTask(${task.id})" 
                                 style="cursor: pointer; padding: 3px 5px; border-radius: 3px; 
                                        background: ${isSelected ? '#e3f2fd' : 'transparent'}; 
                                        color: ${isSelected ? '#1976d2' : '#7f8c8d'}; margin-bottom: 2px;">
                                <i class="fa-solid fa-file"></i> ${task.title}
                            </div>
                        `;
                    });
                } else {
                    // Has group - render group level
                    const groupCollapsed = dataManagementState.collapsed[`group-${item.groupId}`] !== undefined ? dataManagementState.collapsed[`group-${item.groupId}`] : true;
                    html += `
                        <div style="margin-bottom: 4px;">
                            <div onclick="toggleCollapse('group-${item.groupId}');" 
                                 style="color: #868e96; margin-bottom: 2px; cursor: pointer; 
                                        display: flex; align-items: center; gap: 6px; padding: 2px; border-radius: 4px;
                                        transition: background 0.2s;"
                                 onmouseover="this.style.background='#f8f9fa'" 
                                 onmouseout="this.style.background='transparent'">
                                <i class="fa-solid fa-chevron-${groupCollapsed ? 'right' : 'down'}" style="font-size: 8px; color: #6c757d;"></i>
                                <i class="fa-solid fa-layer-group" style="color: #6f42c1;"></i>
                                <span>${item.groupName}</span>
                            </div>
                            <div id="group-${item.groupId}" style="margin-left: 18px; display: ${groupCollapsed ? 'none' : 'block'};">
                    `;
                    
                    item.tasks.forEach(task => {
                        const isSelected = dataManagementState.selectedTask?.id === task.id;
                        html += `
                            <div onclick="selectTask(${task.id})" 
                                 style="cursor: pointer; padding: 3px 5px; border-radius: 3px; 
                                        background: ${isSelected ? '#e3f2fd' : 'transparent'}; 
                                        color: ${isSelected ? '#1976d2' : '#7f8c8d'}; margin-bottom: 2px;">
                                <i class="fa-solid fa-file"></i> ${task.title}
                            </div>
                        `;
                    });
                    
                    html += '</div></div>';
                }
            });
            
            html += '</div></div>';
        });
        
        html += '</div></div>';
    });
    
    html += '</div>';
    return html;
}

/**
 * Render Project > Tasks tree
 */
function renderProjectTree(tasks) {
    const grouped = {};
    
    tasks.forEach(task => {
        const projectId = task.project_id || 'none';
        const projectName = lookupData.projects?.find(p => p.prj_id === projectId)?.name || 'No Project';
        
        const groupId = task.text_col_8 || 'none';
        const groupName = groupId !== 'none' ? groupId : 'No Group';
        
        const pathKey = `${projectId}|${groupId}`;
        if (!grouped[pathKey]) {
            grouped[pathKey] = { 
                projectId, projectName,
                groupId, groupName,
                tasks: []
            };
        }
        grouped[pathKey].tasks.push(task);
    });
    
    let html = '<div style="font-size: 14px;">';
    
    // Group by project first
    const byProject = {};
    Object.values(grouped).forEach(item => {
        if (!byProject[item.projectId]) byProject[item.projectId] = { name: item.projectName, groups: [] };
        byProject[item.projectId].groups.push(item);
    });
    
    Object.entries(byProject).forEach(([projectId, project]) => {
        const projCollapsed = dataManagementState.collapsed[`proj-${projectId}`] !== undefined ? dataManagementState.collapsed[`proj-${projectId}`] : true;
        html += `
            <div style="margin-bottom: 4px;">
                <div onclick="setContextProject('${projectId}', '${project.name.replace(/'/g, "\\'")}', null, null, null, null); toggleCollapse('proj-${projectId}');" 
                     style="font-weight: bold; color: #2c3e50; margin-bottom: 5px; cursor: pointer; 
                            display: flex; align-items: center; gap: 8px; padding: 4px; border-radius: 4px;
                            transition: background 0.2s;"
                     onmouseover="this.style.background='#f8f9fa'" 
                     onmouseout="this.style.background='transparent'">
                    <i class="fa-solid fa-chevron-${projCollapsed ? 'right' : 'down'}" style="font-size: 10px; color: #6c757d;"></i>
                    <i class="fa-solid fa-diagram-project" style="color: #fd7e14;"></i>
                    <span>${project.name}</span>
                </div>
                <div id="proj-${projectId}" style="margin-left: 20px; display: ${projCollapsed ? 'none' : 'block'};">
        `;
        
        // Now render groups
        project.groups.forEach(item => {
            if (item.groupId === 'none') {
                // No group - render tasks directly
                item.tasks.forEach(task => {
                    const isSelected = dataManagementState.selectedTask?.id === task.id;
                    html += `
                        <div onclick="selectTask(${task.id})" 
                             style="cursor: pointer; padding: 3px 5px; border-radius: 3px; 
                                    background: ${isSelected ? '#e3f2fd' : 'transparent'}; 
                                    color: ${isSelected ? '#1976d2' : '#7f8c8d'}; margin-bottom: 2px;">
                            <i class="fa-solid fa-file"></i> ${task.title}
                        </div>
                    `;
                });
            } else {
                // Has group - render group level
                const groupCollapsed = dataManagementState.collapsed[`group-${item.groupId}`] !== undefined ? dataManagementState.collapsed[`group-${item.groupId}`] : true;
                html += `
                    <div style="margin-bottom: 4px;">
                        <div onclick="toggleCollapse('group-${item.groupId}');" 
                             style="color: #868e96; margin-bottom: 2px; cursor: pointer; 
                                    display: flex; align-items: center; gap: 6px; padding: 2px; border-radius: 4px;
                                    transition: background 0.2s;"
                             onmouseover="this.style.background='#f8f9fa'" 
                             onmouseout="this.style.background='transparent'">
                            <i class="fa-solid fa-chevron-${groupCollapsed ? 'right' : 'down'}" style="font-size: 8px; color: #6c757d;"></i>
                            <i class="fa-solid fa-layer-group" style="color: #6f42c1;"></i>
                            <span>${item.groupName}</span>
                        </div>
                        <div id="group-${item.groupId}" style="margin-left: 18px; display: ${groupCollapsed ? 'none' : 'block'};">
                `;
                
                item.tasks.forEach(task => {
                    const isSelected = dataManagementState.selectedTask?.id === task.id;
                    html += `
                        <div onclick="selectTask(${task.id})" 
                             style="cursor: pointer; padding: 3px 5px; border-radius: 3px; 
                                    background: ${isSelected ? '#e3f2fd' : 'transparent'}; 
                                    color: ${isSelected ? '#1976d2' : '#7f8c8d'}; margin-bottom: 2px;">
                            <i class="fa-solid fa-file"></i> ${task.title}
                        </div>
                    `;
                });
                
                html += '</div></div>';
            }
        });
        
        html += '</div></div>';
    });
    
    html += '</div>';
    return html;
}

/**
 * Render Task Groups > Tasks tree (using text_col_1 as group field)
 */
function renderGroupTree(tasks) {
    const grouped = {};
    
    tasks.forEach(task => {
        const groupName = task.text_col_8 || 'No Group';
        
        if (!grouped[groupName]) grouped[groupName] = [];
        grouped[groupName].push(task);
    });
    
    let html = '<div style="font-size: 14px;">';
    
    Object.entries(grouped).forEach(([groupName, groupTasks]) => {
        const groupCollapsed = dataManagementState.collapsed[`group-${groupName}`] !== undefined ? dataManagementState.collapsed[`group-${groupName}`] : true;
        html += `
            <div style="margin-bottom: 4px;">
                <div onclick="setContextGroup(null, '${groupName.replace(/'/g, "\\'")}', null, null, null, null, null, null); toggleCollapse('group-${groupName}');" 
                     style="font-weight: bold; color: #2c3e50; margin-bottom: 5px; cursor: pointer; 
                            display: flex; align-items: center; gap: 8px; padding: 4px; border-radius: 4px;
                            transition: background 0.2s;"
                     onmouseover="this.style.background='#f8f9fa'" 
                     onmouseout="this.style.background='transparent'">
                    <i class="fa-solid fa-chevron-${groupCollapsed ? 'right' : 'down'}" style="font-size: 10px; color: #6c757d;"></i>
                    <i class="fa-solid fa-layer-group" style="color: #6f42c1;"></i>
                    <span>${groupName}</span>
                </div>
                <div id="group-${groupName}" style="margin-left: 20px; display: ${groupCollapsed ? 'none' : 'block'};">
        `;
        
        groupTasks.forEach(task => {
            const isSelected = dataManagementState.selectedTask?.id === task.id;
            html += `
                <div onclick="selectTask(${task.id})" 
                     style="cursor: pointer; padding: 3px 5px; border-radius: 3px; 
                            background: ${isSelected ? '#e3f2fd' : 'transparent'}; 
                            color: ${isSelected ? '#1976d2' : '#7f8c8d'}; margin-bottom: 2px;">
                    <i class="fa-solid fa-file"></i> ${task.title}
                </div>
            `;
        });
        
        html += '</div></div>';
    });
    
    html += '</div>';
    return html;
}

/**
 * Render flat tasks list
 */
function renderTasksList(tasks) {
    let html = '<div style="font-size: 14px;">';
    
    tasks.forEach(task => {
        const isSelected = dataManagementState.selectedTask?.id === task.id;
        html += `
            <div onclick="selectTask(${task.id})" 
                 style="cursor: pointer; padding: 5px 8px; border-radius: 3px; 
                        background: ${isSelected ? '#e3f2fd' : 'transparent'}; 
                        color: ${isSelected ? '#1976d2' : '#2c3e50'}; margin-bottom: 3px; 
                        border-left: 3px solid ${isSelected ? '#1976d2' : 'transparent'};">
                <i class="fa-solid fa-file" style="color: #6c757d;"></i> ${task.title}
            </div>
        `;
    });
    
    html += '</div>';
    return html;
}

/**
 * Select a task
 */
function selectTask(taskId) {
    const task = dataManagementState.tasks.find(t => t.id === taskId);
    dataManagementState.selectedTask = task;
    
    // Capture navigation context from the selected task
    if (task) {
        const category = lookupData.categories?.find(c => c.cat_id === task.category_id);
        const subcategory = lookupData.subcategories?.find(sc => sc.scat_id === task.subcategory_id);
        const project = lookupData.projects?.find(p => p.prj_id === task.project_id);
        
        dataManagementState.navigationContext = {
            categoryId: task.category_id || null,
            categoryName: category?.name || null,
            subcategoryId: task.subcategory_id || null,
            subcategoryName: subcategory?.name || null,
            projectId: task.project_id || null,
            projectName: project?.name || null,
            groupId: task.group_id || null,
            groupName: task.text_col_8 || null
        };
    }
    
    document.getElementById('data-detail-view').innerHTML = renderDetailView();
    document.getElementById('data-properties-panel').innerHTML = renderPropertiesPanel();
    
    const navTree = document.getElementById('data-nav-tree');
    navTree.innerHTML = renderNavigationTree();
}

/**
 * Render detail view with inline editing - Only Description and Comments
 */
function renderDetailView() {
    if (!dataManagementState.selectedTask) {
        return `
            <div style="display: flex; align-items: center; justify-content: center; height: 100%; color: #95a5a6;">
                <div style="text-align: center;">
                    <i class="fa-solid fa-hand-pointer fa-3x" style="margin-bottom: 20px;"></i>
                    <p style="font-size: 18px; font-weight: 400;">Select a task from the navigation tree</p>
                </div>
            </div>
        `;
    }
    
    const task = dataManagementState.selectedTask;
    
    return `
        <div style="max-width: 900px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
            <!-- Header with Title and Action Buttons -->
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 1px solid #e9ecef;">
                <h2 style="margin: 0; color: #212529; font-size: 24px; font-weight: 600;">${task.title}</h2>
                <div style="display: flex; gap: 10px;">
                    <button id="edit-toggle-btn" onclick="toggleEditMode()" 
                            style="padding: 10px 18px; background: #007bff; color: white; border: none; border-radius: 6px; cursor: pointer; display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 500; transition: background 0.2s;">
                        <i class="fa-solid fa-edit"></i> Edit
                    </button>
                    <button id="save-btn" onclick="saveDataTaskChanges()" 
                            style="padding: 10px 18px; background: #28a745; color: white; border: none; border-radius: 6px; cursor: pointer; display: none; align-items: center; gap: 8px; font-size: 14px; font-weight: 500; transition: background 0.2s;">
                        <i class="fa-solid fa-save"></i> Save
                    </button>
                    <button onclick="deleteDataTask(${task.id})" 
                            style="padding: 10px 18px; background: #dc3545; color: white; border: none; border-radius: 6px; cursor: pointer; display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 500; transition: background 0.2s;">
                        <i class="fa-solid fa-trash"></i> Delete
                    </button>
                </div>
            </div>
            
            <!-- Description, Comments, URL, File Fields -->
            <div style="padding-top: 10px;">
                <!-- Description Field -->
                <div style="margin-bottom: 25px;">
                    <label style="display: block; font-weight: 600; color: #495057; margin-bottom: 8px; font-size: 15px;">
                        Description
                    </label>
                    <textarea id="edit-description" 
                              readonly
                              style="width: 100%; min-height: 80px; padding: 0; border: none; border-radius: 0; 
                                     font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; 
                                     font-size: 14px; line-height: 1.6; resize: none; background: transparent; color: #495057; outline: none;"
                              placeholder="No description">${task.text_col_10 || ''}</textarea>
                </div>
                
                <!-- Comments Field -->
                <div style="margin-bottom: 25px;">
                    <label style="display: block; font-weight: 600; color: #495057; margin-bottom: 8px; font-size: 15px;">
                        Comments
                    </label>
                    <textarea id="edit-comments" 
                              readonly
                              style="width: 100%; min-height: 80px; padding: 0; border: none; border-radius: 0; 
                                     font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; 
                                     font-size: 14px; line-height: 1.6; resize: none; background: transparent; color: #495057; outline: none;"
                              placeholder="No comments">${task.text_col_9 || ''}</textarea>
                </div>
                
                <!-- URL Field -->
                <div style="margin-bottom: 25px;">
                    <label style="display: block; font-weight: 600; color: #495057; margin-bottom: 8px; font-size: 15px;">
                        URL
                    </label>
                    <div id="url-display-container">
                        ${task.text_col_7 ? 
                            `<a href="${task.text_col_7}" target="_blank" rel="noopener noreferrer" 
                                style="color: #007bff; text-decoration: none; font-size: 14px; display: inline-flex; align-items: center; gap: 5px;"
                                onmouseover="this.style.textDecoration='underline'" 
                                onmouseout="this.style.textDecoration='none'">
                                ${task.text_col_7} <i class="fa-solid fa-external-link-alt" style="font-size: 12px;"></i>
                             </a>` : 
                            '<span style="color: #6c757d; font-size: 14px;">No URL</span>'}
                    </div>
                    <input type="text" id="edit-url" 
                           readonly
                           value="${task.text_col_7 || ''}"
                           style="width: 100%; padding: 0; border: none; border-radius: 0; display: none;
                                  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; 
                                  font-size: 14px; background: transparent; color: #007bff; outline: none;"
                           placeholder="Enter URL">
                </div>
                
                <!-- File Field -->
                <div style="margin-bottom: 0;">
                    <label style="display: block; font-weight: 600; color: #495057; margin-bottom: 8px; font-size: 15px;">
                        File
                    </label>
                    <input type="text" id="edit-file" 
                           readonly
                           value="${task.text_col_6 || ''}"
                           style="width: 100%; padding: 0; border: none; border-radius: 0; 
                                  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; 
                                  font-size: 14px; background: transparent; color: #495057; outline: none;"
                           placeholder="No file">
                </div>
            </div>
        </div>
    `;
}

/**
 * Toggle edit mode for task information
 */
function toggleEditMode() {
    const descField = document.getElementById('edit-description');
    const commentsField = document.getElementById('edit-comments');
    const urlField = document.getElementById('edit-url');
    const urlDisplay = document.getElementById('url-display-container');
    const fileField = document.getElementById('edit-file');
    const editBtn = document.getElementById('edit-toggle-btn');
    const saveBtn = document.getElementById('save-btn');
    const propertyInputs = document.querySelectorAll('.property-input');
    
    const isReadOnly = descField.hasAttribute('readonly');
    
    if (isReadOnly) {
        // Switch to EDIT mode
        dataManagementState.isEditMode = true;  // Track edit state
        
        descField.removeAttribute('readonly');
        commentsField.removeAttribute('readonly');
        urlField.removeAttribute('readonly');
        fileField.removeAttribute('readonly');
        
        // Show URL input, hide display
        urlField.style.display = 'block';
        urlDisplay.style.display = 'none';
        
        // Show borders and padding in edit mode
        descField.style.padding = '14px';
        descField.style.border = '1px solid #dee2e6';
        descField.style.borderRadius = '6px';
        descField.style.background = 'white';
        descField.style.resize = 'vertical';
        descField.style.minHeight = '150px';
        
        commentsField.style.padding = '14px';
        commentsField.style.border = '1px solid #dee2e6';
        commentsField.style.borderRadius = '6px';
        commentsField.style.background = 'white';
        commentsField.style.resize = 'vertical';
        commentsField.style.minHeight = '150px';
        
        urlField.style.padding = '10px 14px';
        urlField.style.border = '1px solid #dee2e6';
        urlField.style.borderRadius = '6px';
        urlField.style.background = 'white';
        
        fileField.style.padding = '10px 14px';
        fileField.style.border = '1px solid #dee2e6';
        fileField.style.borderRadius = '6px';
        fileField.style.background = 'white';
        
        // Enable property inputs
        propertyInputs.forEach(input => input.removeAttribute('disabled'));
        
        // Show Save button, hide Edit button
        editBtn.style.display = 'none';
        saveBtn.style.display = 'flex';
    } else {
        // Switch to READ-ONLY mode
        dataManagementState.isEditMode = false;  // Track edit state
        
        descField.setAttribute('readonly', 'true');
        commentsField.setAttribute('readonly', 'true');
        urlField.setAttribute('readonly', 'true');
        fileField.setAttribute('readonly', 'true');
        
        // Hide URL input, show display
        urlField.style.display = 'none';
        urlDisplay.style.display = 'block';
        
        // Update URL display with new value
        const urlValue = urlField.value;
        if (urlValue) {
            urlDisplay.innerHTML = `<a href="${urlValue}" target="_blank" rel="noopener noreferrer" 
                style="color: #007bff; text-decoration: none; font-size: 14px; display: inline-flex; align-items: center; gap: 5px;"
                onmouseover="this.style.textDecoration='underline'" 
                onmouseout="this.style.textDecoration='none'">
                ${urlValue} <i class="fa-solid fa-external-link-alt" style="font-size: 12px;"></i>
             </a>`;
        } else {
            urlDisplay.innerHTML = '<span style="color: #6c757d; font-size: 14px;">No URL</span>';
        }
        
        // Hide borders and padding in readonly mode
        descField.style.padding = '0';
        descField.style.border = 'none';
        descField.style.borderRadius = '0';
        descField.style.background = 'transparent';
        descField.style.resize = 'none';
        descField.style.minHeight = '80px';
        
        commentsField.style.padding = '0';
        commentsField.style.border = 'none';
        commentsField.style.borderRadius = '0';
        commentsField.style.background = 'transparent';
        commentsField.style.resize = 'none';
        commentsField.style.minHeight = '80px';
        
        urlField.style.padding = '0';
        urlField.style.border = 'none';
        urlField.style.borderRadius = '0';
        urlField.style.background = 'transparent';
        
        fileField.style.padding = '0';
        fileField.style.border = 'none';
        fileField.style.borderRadius = '0';
        fileField.style.background = 'transparent';
        
        // Disable property inputs
        propertyInputs.forEach(input => input.setAttribute('disabled', 'true'));
        
        // Show Edit button, hide Save button
        editBtn.style.display = 'flex';
        saveBtn.style.display = 'none';
    }
}

/**
 * Save task changes from data management page
 */
function saveDataTaskChanges() {
    if (!dataManagementState.selectedTask) return;
    
    const taskId = dataManagementState.selectedTask.id;
    const description = document.getElementById('edit-description')?.value || '';
    const comments = document.getElementById('edit-comments')?.value || '';
    const url = document.getElementById('edit-url')?.value || '';
    const file = document.getElementById('edit-file')?.value || '';
    
    // Get property values
    const status = document.getElementById('edit-status')?.value;
    const priority = document.getElementById('edit-priority')?.value;
    const environment = document.getElementById('edit-environment')?.value;
    const stage = document.getElementById('edit-stage')?.value;
    const assignedTo = document.getElementById('edit-assigned-to')?.value || '';
    const service = document.getElementById('edit-service')?.value || '';
    
    // Get category tab values
    const category = document.getElementById('edit-category')?.value || null;
    const subcategory = document.getElementById('edit-subcategory')?.value || null;
    const project = document.getElementById('edit-project')?.value || null;
    const taskGroup = document.getElementById('edit-task-group')?.value || '';
    
    // Get dates tab values
    const dueDate = document.getElementById('edit-due-date')?.value || null;
    const reminderDate = document.getElementById('edit-reminder-date')?.value || null;
    
    const updates = {
        text_col_10: description,
        text_col_9: comments,
        text_col_7: url,
        text_col_6: file,
        text_col_2: assignedTo,
        text_col_1: service,
        text_col_8: taskGroup,  // Task group
        due_date: dueDate,
        reminder_date: reminderDate
    };
    
    // Add properties if they exist
    if (status !== undefined) updates.status_name = status;
    if (priority !== undefined) updates.priority_name = priority;
    if (environment !== undefined) updates.environment_name = environment;
    if (stage !== undefined) updates.stage_name = stage;
    if (category !== undefined) updates.category_id = category;
    if (subcategory !== undefined) updates.subcategory_id = subcategory;
    if (project !== undefined) updates.project_id = project;
    
    fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
    })
    .then(response => response.json())
    .then(() => {
        // Update local state
        dataManagementState.selectedTask.text_col_10 = description;
        dataManagementState.selectedTask.text_col_9 = comments;
        dataManagementState.selectedTask.text_col_8 = taskGroup;
        dataManagementState.selectedTask.due_date = dueDate;
        dataManagementState.selectedTask.reminder_date = reminderDate;
        if (status) dataManagementState.selectedTask.status_name = status;
        if (priority) dataManagementState.selectedTask.priority_name = priority;
        if (environment) dataManagementState.selectedTask.environment_name = environment;
        if (stage) dataManagementState.selectedTask.stage_name = stage;
        if (category) dataManagementState.selectedTask.category_id = category;
        if (subcategory) dataManagementState.selectedTask.subcategory_id = subcategory;
        if (project) dataManagementState.selectedTask.project_id = project;
        
        // Update in tasks array
        const taskIndex = dataManagementState.tasks.findIndex(t => t.id === taskId);
        if (taskIndex !== -1) {
            Object.assign(dataManagementState.tasks[taskIndex], updates);
        }
        
        // Switch back to read-only mode
        toggleEditMode();
        
        // Refresh properties panel to show updated values
        document.getElementById('data-properties-panel').innerHTML = renderPropertiesPanel();
        
        // Refresh navigation tree since category/project may have changed
        document.getElementById('data-nav-tree').innerHTML = renderNavigationTree();
        
        showNotification('Task updated successfully!', 'success');
    })
    .catch(error => {
        console.error('Error saving task:', error);
        alert('Failed to save task');
    });
}

/**
 * Switch tabs in properties panel
 */
function switchDataTab(tab) {
    dataManagementState.currentTab = tab;
    document.getElementById('data-properties-panel').innerHTML = renderPropertiesPanel();
}

/**
 * Render properties panel with tabs
 */
function renderPropertiesPanel() {
    if (!dataManagementState.selectedTask) return '';
    
    const task = dataManagementState.selectedTask;
    const currentTab = dataManagementState.currentTab;
    
    return `
        <div style="padding: 0;">
            <!-- Tab Headers -->
            <div style="display: flex; border-bottom: 1px solid #dee2e6; background: #ffffff;">
                <div onclick="switchDataTab('properties')" 
                     style="flex: 1; padding: 14px; text-align: center; cursor: pointer; font-weight: 500; font-size: 13px;
                            background: ${currentTab === 'properties' ? 'white' : '#f8f9fa'}; 
                            color: ${currentTab === 'properties' ? '#007bff' : '#6c757d'};
                            border-bottom: ${currentTab === 'properties' ? '2px solid #007bff' : 'none'}; 
                            margin-bottom: ${currentTab === 'properties' ? '-1px' : '0'};
                            transition: all 0.2s;">
                    Properties
                </div>
                <div onclick="switchDataTab('category')" 
                     style="flex: 1; padding: 14px; text-align: center; cursor: pointer; font-weight: 500; font-size: 13px;
                            background: ${currentTab === 'category' ? 'white' : '#f8f9fa'}; 
                            color: ${currentTab === 'category' ? '#007bff' : '#6c757d'};
                            border-bottom: ${currentTab === 'category' ? '2px solid #007bff' : 'none'}; 
                            margin-bottom: ${currentTab === 'category' ? '-1px' : '0'};
                            transition: all 0.2s;">
                    Category
                </div>
                <div onclick="switchDataTab('dates')" 
                     style="flex: 1; padding: 14px; text-align: center; cursor: pointer; font-weight: 500; font-size: 13px;
                            background: ${currentTab === 'dates' ? 'white' : '#f8f9fa'}; 
                            color: ${currentTab === 'dates' ? '#007bff' : '#6c757d'};
                            border-bottom: ${currentTab === 'dates' ? '2px solid #007bff' : 'none'}; 
                            margin-bottom: ${currentTab === 'dates' ? '-1px' : '0'};
                            transition: all 0.2s;">
                    Dates
                </div>
            </div>
            
            <!-- Tab Content -->
            <div style="padding: 20px;">
                ${currentTab === 'properties' ? renderPropertiesTab(task) : ''}
                ${currentTab === 'category' ? renderCategoryTab(task) : ''}
                ${currentTab === 'dates' ? renderDatesTab(task) : ''}
            </div>
        </div>
    `;
}

/**
 * Render Properties Tab
 */
function renderPropertiesTab(task) {
    const statuses = lookupData.lkp_status || [];
    const priorities = lookupData.lkp_priority || [];
    const environments = lookupData.lkp_environment || [];
    const stages = lookupData.lkp_stage || [];
    const isEditMode = dataManagementState.isEditMode;  // Check edit state
    
    return `
        <!-- Status Dropdown -->
        <div style="margin-bottom: 18px;">
            <div style="font-size: 12px; color: #6c757d; margin-bottom: 6px; text-transform: uppercase; font-weight: 600; letter-spacing: 0.5px;">Status</div>
            <select id="edit-status" ${isEditMode ? '' : 'disabled'} class="property-input"
                    style="width: 100%; padding: 10px 14px; border: 1px solid #dee2e6; border-radius: 6px; font-size: 14px; background: white; color: #212529; font-weight: 400; cursor: pointer;">
                ${statuses.map(s => `<option value="${s.name}" ${s.name === task.status_name ? 'selected' : ''}>${s.name}</option>`).join('')}
            </select>
        </div>
        
        <!-- Priority Dropdown -->
        <div style="margin-bottom: 18px;">
            <div style="font-size: 12px; color: #6c757d; margin-bottom: 6px; text-transform: uppercase; font-weight: 600; letter-spacing: 0.5px;">Priority</div>
            <select id="edit-priority" ${isEditMode ? '' : 'disabled'} class="property-input"
                    style="width: 100%; padding: 10px 14px; border: 1px solid #dee2e6; border-radius: 6px; font-size: 14px; background: white; color: #212529; font-weight: 400; cursor: pointer;">
                <option value="">None</option>
                ${priorities.map(p => `<option value="${p.name}" ${p.name === task.priority_name ? 'selected' : ''}>${p.name}</option>`).join('')}
            </select>
        </div>
        
        <!-- Assigned To Input -->
        <div style="margin-bottom: 18px;">
            <div style="font-size: 12px; color: #6c757d; margin-bottom: 6px; text-transform: uppercase; font-weight: 600; letter-spacing: 0.5px;">Assigned To</div>
            <input type="text" id="edit-assigned-to" ${isEditMode ? '' : 'disabled'} class="property-input" value="${task.text_col_2 || ''}"
                   style="width: 100%; padding: 10px 14px; border: 1px solid #dee2e6; border-radius: 6px; font-size: 14px; background: white; color: #212529;"
                   placeholder="Not assigned">
        </div>
        
        <!-- Service/Component Input -->
        <div style="margin-bottom: 18px;">
            <div style="font-size: 12px; color: #6c757d; margin-bottom: 6px; text-transform: uppercase; font-weight: 600; letter-spacing: 0.5px;">Service/Component</div>
            <input type="text" id="edit-service" ${isEditMode ? '' : 'disabled'} class="property-input" value="${task.text_col_1 || ''}"
                   style="width: 100%; padding: 10px 14px; border: 1px solid #dee2e6; border-radius: 6px; font-size: 14px; background: white; color: #212529;"
                   placeholder="None">
        </div>
        
        <!-- Environment Dropdown -->
        <div style="margin-bottom: 18px;">
            <div style="font-size: 12px; color: #6c757d; margin-bottom: 6px; text-transform: uppercase; font-weight: 600; letter-spacing: 0.5px;">Environment</div>
            <select id="edit-environment" ${isEditMode ? '' : 'disabled'} class="property-input"
                    style="width: 100%; padding: 10px 14px; border: 1px solid #dee2e6; border-radius: 6px; font-size: 14px; background: white; color: #212529; font-weight: 400; cursor: pointer;">
                <option value="">None</option>
                ${environments.map(e => `<option value="${e.name}" ${e.name === task.environment_name ? 'selected' : ''}>${e.name}</option>`).join('')}
            </select>
        </div>
        
        <!-- Stage Dropdown -->
        <div style="margin-bottom: 18px;">
            <div style="font-size: 12px; color: #6c757d; margin-bottom: 6px; text-transform: uppercase; font-weight: 600; letter-spacing: 0.5px;">Stage</div>
            <select id="edit-stage" ${isEditMode ? '' : 'disabled'} class="property-input"
                    style="width: 100%; padding: 10px 14px; border: 1px solid #dee2e6; border-radius: 6px; font-size: 14px; background: white; color: #212529; font-weight: 400; cursor: pointer;">
                <option value="">None</option>
                ${stages.map(s => `<option value="${s.name}" ${s.name === task.stage_name ? 'selected' : ''}>${s.name}</option>`).join('')}
            </select>
        </div>
    `;
}

/**
 * Render Category Tab
 */
function renderCategoryTab(task) {
    const category = lookupData.categories?.find(c => c.cat_id === task.category_id);
    const subcategory = lookupData.subcategories?.find(sc => sc.scat_id === task.subcategory_id);
    const project = lookupData.projects?.find(p => p.prj_id === task.project_id);
    const taskGroup = task.text_col_8 || '';  // Task Group stored in text_col_8
    const isEditMode = dataManagementState.isEditMode;  // Check edit state
    
    return `
        <!-- Category Dropdown -->
        <div style="margin-bottom: 18px;">
            <div style="font-size: 12px; color: #6c757d; margin-bottom: 6px; text-transform: uppercase; font-weight: 600; letter-spacing: 0.5px;">Category</div>
            <select id="edit-category" ${isEditMode ? '' : 'disabled'} class="property-input"
                    style="width: 100%; padding: 10px 14px; border: 1px solid #dee2e6; border-radius: 6px; font-size: 14px; background: white; color: #212529; font-weight: 400; cursor: pointer;"
                    onchange="updateSubcategoryOptions()">
                <option value="">None</option>
                ${(lookupData.categories || []).map(c => `<option value="${c.cat_id}" ${c.cat_id === task.category_id ? 'selected' : ''}>${c.name}</option>`).join('')}
            </select>
        </div>
        
        <!-- Subcategory Dropdown -->
        <div style="margin-bottom: 18px;">
            <div style="font-size: 12px; color: #6c757d; margin-bottom: 6px; text-transform: uppercase; font-weight: 600; letter-spacing: 0.5px;">Sub-Category</div>
            <select id="edit-subcategory" ${isEditMode ? '' : 'disabled'} class="property-input"
                    style="width: 100%; padding: 10px 14px; border: 1px solid #dee2e6; border-radius: 6px; font-size: 14px; background: white; color: #212529; font-weight: 400; cursor: pointer;">
                <option value="">None</option>
                ${(lookupData.subcategories || [])
                    .filter(sc => !task.category_id || sc.category_id === task.category_id)
                    .map(sc => `<option value="${sc.scat_id}" ${sc.scat_id === task.subcategory_id ? 'selected' : ''}>${sc.name}</option>`).join('')}
            </select>
        </div>
        
        <!-- Project Dropdown -->
        <div style="margin-bottom: 18px;">
            <div style="font-size: 12px; color: #6c757d; margin-bottom: 6px; text-transform: uppercase; font-weight: 600; letter-spacing: 0.5px;">Task Project</div>
            <select id="edit-project" ${isEditMode ? '' : 'disabled'} class="property-input"
                    style="width: 100%; padding: 10px 14px; border: 1px solid #dee2e6; border-radius: 6px; font-size: 14px; background: white; color: #212529; font-weight: 400; cursor: pointer;">
                <option value="">None</option>
                ${(lookupData.projects || []).map(p => `<option value="${p.prj_id}" ${p.prj_id === task.project_id ? 'selected' : ''}>${p.name}</option>`).join('')}
            </select>
        </div>
        
        <!-- Task Group Input -->
        <div style="margin-bottom: 18px;">
            <div style="font-size: 12px; color: #6c757d; margin-bottom: 6px; text-transform: uppercase; font-weight: 600; letter-spacing: 0.5px;">Task Group</div>
            <input type="text" id="edit-task-group" ${isEditMode ? '' : 'disabled'} class="property-input" value="${taskGroup}"
                   style="width: 100%; padding: 10px 14px; border: 1px solid #dee2e6; border-radius: 6px; font-size: 14px; background: white; color: #212529;"
                   placeholder="None">
        </div>
    `;
}

/**
 * Render Dates Tab
 */
function renderDatesTab(task) {
    // Format date for input (YYYY-MM-DD)
    const formatDateForInput = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toISOString().split('T')[0];
    };
    const isEditMode = dataManagementState.isEditMode;  // Check edit state
    
    return `
        <div style="font-size: 13px;">
            <div style="margin-bottom: 15px;">
                <div style="font-size: 11px; color: #7f8c8d; margin-bottom: 3px; text-transform: uppercase; font-weight: 600;">Created Date</div>
                <div style="color: #2c3e50; display: flex; align-items: center; gap: 8px;">
                    <i class="fa-solid fa-calendar-plus" style="color: #28a745;"></i>
                    <span>${task.created_at ? new Date(task.created_at).toLocaleString() : 'Not set'}</span>
                </div>
            </div>
            
            <div style="margin-bottom: 18px;">
                <div style="font-size: 12px; color: #6c757d; margin-bottom: 6px; text-transform: uppercase; font-weight: 600; letter-spacing: 0.5px;">Due Date</div>
                <input type="date" id="edit-due-date" ${isEditMode ? '' : 'disabled'} class="property-input" value="${formatDateForInput(task.due_date)}"
                       style="width: 100%; padding: 10px 14px; border: 1px solid #dee2e6; border-radius: 6px; font-size: 14px; background: white; color: #212529;">
            </div>
            
            <div style="margin-bottom: 18px;">
                <div style="font-size: 12px; color: #6c757d; margin-bottom: 6px; text-transform: uppercase; font-weight: 600; letter-spacing: 0.5px;">Reminder Date</div>
                <input type="date" id="edit-reminder-date" ${isEditMode ? '' : 'disabled'} class="property-input" value="${formatDateForInput(task.reminder_date)}"
                       style="width: 100%; padding: 10px 14px; border: 1px solid #dee2e6; border-radius: 6px; font-size: 14px; background: white; color: #212529;">
            </div>
        </div>
    `;
}

/**
 * Get priority color
 */
function getPriorityColor(priority) {
    if (!priority) return '#95a5a6';
    const p = priority.toLowerCase();
    if (p === 'critical') return '#e74c3c';
    if (p === 'high') return '#e67e22';
    if (p === 'medium') return '#f39c12';
    if (p === 'low') return '#27ae60';
    return '#95a5a6';
}

/**
 * Toggle collapse state of navigation sections
 */
function toggleCollapse(sectionId) {
    dataManagementState.collapsed[sectionId] = !dataManagementState.collapsed[sectionId];
    document.getElementById('data-nav-tree').innerHTML = renderNavigationTree();
}

/**
 * Set navigation context when clicking on a category
 */
function setContextCategory(catId, catName) {
    dataManagementState.navigationContext = {
        categoryId: catId !== 'uncategorized' ? catId : null,
        categoryName: catId !== 'uncategorized' ? catName : null,
        subcategoryId: null,
        subcategoryName: null,
        projectId: null,
        projectName: null,
        groupId: null,
        groupName: null
    };
}

/**
 * Set navigation context when clicking on a subcategory
 */
function setContextSubcategory(subCatId, subCatName, catId, catName) {
    dataManagementState.navigationContext = {
        categoryId: catId !== 'uncategorized' ? catId : null,
        categoryName: catId !== 'uncategorized' ? catName : null,
        subcategoryId: subCatId !== 'none' ? subCatId : null,
        subcategoryName: subCatId !== 'none' ? subCatName : null,
        projectId: null,
        projectName: null,
        groupId: null,
        groupName: null
    };
}

/**
 * Set navigation context when clicking on a project
 */
function setContextProject(projectId, projectName, subCatId, subCatName, catId, catName) {
    dataManagementState.navigationContext = {
        categoryId: catId !== 'uncategorized' ? catId : null,
        categoryName: catId !== 'uncategorized' ? catName : null,
        subcategoryId: subCatId !== 'none' ? subCatId : null,
        subcategoryName: subCatId !== 'none' ? subCatName : null,
        projectId: projectId !== 'none' ? projectId : null,
        projectName: projectId !== 'none' ? projectName : null,
        groupId: null,
        groupName: null
    };
}

/**
 * Set navigation context when clicking on a group
 */
function setContextGroup(groupId, groupName, projectId, projectName, subCatId, subCatName, catId, catName) {
    dataManagementState.navigationContext = {
        categoryId: catId !== 'uncategorized' ? catId : null,
        categoryName: catId !== 'uncategorized' ? catName : null,
        subcategoryId: subCatId !== 'none' ? subCatId : null,
        subcategoryName: subCatId !== 'none' ? subCatName : null,
        projectId: projectId !== 'none' ? projectId : null,
        projectName: projectId !== 'none' ? projectName : null,
        groupId: groupId !== 'none' ? groupId : null,
        groupName: groupId !== 'none' ? groupName : null
    };
}

/**
 * Delete task from data management page
 */
/**
 * Open Add Task modal from Data Management page with pre-filled context
 */
function openDataAddTaskModal() {
    const ctx = dataManagementState.navigationContext;
    
    console.log('Add Task clicked! Navigation context:', ctx);
    
    // Check if we have openAddTaskModal available
    if (typeof openAddTaskModal !== 'function') {
        console.error('openAddTaskModal function not found!');
        alert('Unable to open task creation form. Please navigate to Tasks page manually.');
        return;
    }
    
    // Open the modal directly
    openAddTaskModal();
    
    // Pre-fill form fields based on navigation context
    setTimeout(() => {
        console.log('Attempting to pre-fill form fields...');
        
        if (ctx.categoryId) {
            const catField = document.getElementById('task-category_id');
            console.log('Category field found:', catField, 'Setting value:', ctx.categoryId);
            if (catField) {
                catField.value = ctx.categoryId;
                // Trigger change event to update dependent fields
                catField.dispatchEvent(new Event('change', { bubbles: true }));
            }
        }
        
        if (ctx.subcategoryId) {
            const subcatField = document.getElementById('task-subcategory_id');
            console.log('Subcategory field found:', subcatField, 'Setting value:', ctx.subcategoryId);
            if (subcatField) {
                subcatField.value = ctx.subcategoryId;
                subcatField.dispatchEvent(new Event('change', { bubbles: true }));
            }
        }
        
        if (ctx.projectId) {
            const projField = document.getElementById('task-project_id');
            console.log('Project field found:', projField, 'Setting value:', ctx.projectId);
            if (projField) {
                projField.value = ctx.projectId;
                projField.dispatchEvent(new Event('change', { bubbles: true }));
            }
        }
        
        if (ctx.groupName) {
            const groupField = document.getElementById('task-text_col_8');
            console.log('Group field found:', groupField, 'Setting value:', ctx.groupName);
            if (groupField) {
                groupField.value = ctx.groupName;
                groupField.dispatchEvent(new Event('change', { bubbles: true }));
            }
        }
        
        console.log('Form pre-fill complete!');
    }, 200);
}

/**
 * Open Add Task modal from Projects page with pre-filled project
 */
function openProjectAddTaskModal() {
    console.log('Add Task clicked from Projects page! Selected project:', selectedProjectId);
    
    // Check if we have openAddTaskModal available
    if (typeof openAddTaskModal !== 'function') {
        console.error('openAddTaskModal function not found!');
        alert('Unable to open task creation form. Please try again.');
        return;
    }
    
    // Open the modal directly
    openAddTaskModal();
    
    // Pre-fill project field based on selected project
    setTimeout(() => {
        console.log('Attempting to pre-fill project field...');
        
        if (selectedProjectId) {
            const projField = document.getElementById('task-project_id');
            console.log('Project field found:', projField, 'Setting value:', selectedProjectId);
            if (projField) {
                projField.value = selectedProjectId;
                projField.dispatchEvent(new Event('change', { bubbles: true }));
            }
        }
        
        console.log('Form pre-fill complete!');
    }, 200);
}

/**
 * Filter tasks by selected project
 */
function filterByProject(projectId) {
    dataManagementState.projectFilter = projectId;
    document.getElementById('data-nav-tree').innerHTML = renderNavigationTree();
}

/**
 * Filter navigation tree by task group
 */
function filterByTaskGroup(taskGroup) {
    dataManagementState.taskGroupFilter = taskGroup;
    document.getElementById('data-nav-tree').innerHTML = renderNavigationTree();
}
window.filterByTaskGroup = filterByTaskGroup;

/**
 * Filter navigation tree based on search query
 */
function filterNavigationTree(query) {
    dataManagementState.searchQuery = query.toLowerCase().trim();
    document.getElementById('data-nav-tree').innerHTML = renderNavigationTree();
}

/**
 * Check if a task matches the search query
 */
function taskMatchesSearch(task, query) {
    if (!query) return true;
    
    // Search in task title
    if (task.title && task.title.toLowerCase().includes(query)) return true;
    
    // Search in category
    const category = lookupData.categories?.find(c => c.cat_id === task.category_id);
    if (category && category.name.toLowerCase().includes(query)) return true;
    
    // Search in subcategory
    const subcategory = lookupData.subcategories?.find(sc => sc.scat_id === task.subcategory_id);
    if (subcategory && subcategory.name.toLowerCase().includes(query)) return true;
    
    // Search in project
    const project = lookupData.projects?.find(p => p.prj_id === task.project_id);
    if (project && project.name.toLowerCase().includes(query)) return true;
    
    // Search in task group
    if (task.text_col_8 && task.text_col_8.toLowerCase().includes(query)) return true;
    
    return false;
}

/**
 * Delete task from data management page
 */
function deleteDataTask(taskId) {
    if (!confirm('Move this task to trash?')) return;
    
    fetch(`/api/tasks/${taskId}`, { method: 'DELETE' })
    .then(response => response.json())
    .then(() => {
        initializeDataManagementPage();
    })
    .catch(error => {
        console.error('Error deleting task:', error);
        alert('Failed to delete task');
    });
}

// ========================================================================
//                    AUTO-ARCHIVE CONTROL PANEL
// ========================================================================

/**
 * Load archive rules from localStorage
 */
function loadArchiveRules() {
    const saved = localStorage.getItem('archiveRules');
    if (saved) {
        try {
            return JSON.parse(saved);
        } catch (e) {
            console.error('Error parsing archive rules:', e);
        }
    }
    // Default: archive tasks with status "Done" (disabled by default - user must enable)
    return [
        { field: 'status_name', operator: 'equals', value: 'Done', enabled: false }
    ];
}

/**
 * Save archive rules to localStorage
 */
function saveArchiveRules(rules) {
    localStorage.setItem('archiveRules', JSON.stringify(rules));
}

// ========================================================================
//                     CONTROL TAB HELPER FUNCTIONS (Admin Settings)
// ========================================================================

function toggleControlRule(idx) {
    const rules = loadArchiveRules();
    rules[idx].enabled = !rules[idx].enabled;
    saveArchiveRules(rules);
    // Re-render Control tab
    const contentArea = document.getElementById('admin-content-area');
    if (contentArea) renderControlTabContent(contentArea);
}

function updateControlRule(idx, field, value) {
    const rules = loadArchiveRules();
    rules[idx][field] = value;
    saveArchiveRules(rules);
    // Re-render Control tab if field changed (to update dropdown)
    if (field === 'field') {
        const contentArea = document.getElementById('admin-content-area');
        if (contentArea) renderControlTabContent(contentArea);
    }
}

function deleteControlRule(idx) {
    const rules = loadArchiveRules();
    rules.splice(idx, 1);
    saveArchiveRules(rules);
    // Re-render Control tab
    const contentArea = document.getElementById('admin-content-area');
    if (contentArea) renderControlTabContent(contentArea);
}

function addControlRule() {
    const rules = loadArchiveRules();
    rules.push({ field: 'status_name', operator: 'equals', value: '', enabled: false });
    saveArchiveRules(rules);
    // Re-render Control tab
    const contentArea = document.getElementById('admin-content-area');
    if (contentArea) renderControlTabContent(contentArea);
}

function runAutoArchiveFromControl() {
    const rules = loadArchiveRules();
    const enabled = rules.filter(r => r.enabled);
    
    if (enabled.length === 0) {
        alert('No rules are enabled. Please enable at least one rule.');
        return;
    }
    
    // Show loading state
    const resultDiv = document.getElementById('archive-results');
    if (resultDiv) {
        resultDiv.innerHTML = '<div style="padding: 15px; background: #fff3cd; border: 1px solid #ffc107; border-radius: 4px; margin-top: 20px;"><i class="fa-solid fa-spinner fa-spin"></i> Processing...</div>';
    }
    
    fetch('/api/tasks')
        .then(r => r.json())
        .then(tasks => {
            console.log('[DEBUG] Auto-archive - Total active tasks:', tasks.length);
            
            // Get lookups for name-to-ID conversion
            return fetch('/api/lookups')
                .then(r => r.json())
                .then(lookups => ({ tasks, lookups }));
        })
        .then(({ tasks, lookups }) => {
            const toArchive = tasks.filter(t => {
                if (t.is_archived || t.is_deleted) return false;
                return enabled.some(rule => {
                    const taskValue = t[rule.field];
                    let ruleValue = rule.value;
                    
                    // For ID fields, convert name to ID for comparison
                    if (rule.field === 'project_id') {
                        const project = lookups.projects.find(p => p.name === rule.value);
                        ruleValue = project ? project.prj_id : rule.value;
                    } else if (rule.field === 'category_id') {
                        const category = lookups.categories.find(c => c.name === rule.value);
                        ruleValue = category ? category.cat_id : rule.value;
                    } else if (rule.field === 'subcategory_id') {
                        const subcategory = lookups.subcategories.find(s => s.name === rule.value);
                        ruleValue = subcategory ? subcategory.scat_id : rule.value;
                    }
                    
                    console.log('[DEBUG] Checking task', t.id, 'field', rule.field, '=', taskValue, 'against', ruleValue);
                    if (rule.operator === 'equals') return taskValue == ruleValue;
                    if (rule.operator === 'not_equals') return taskValue != ruleValue;
                    if (rule.operator === 'contains') return taskValue && taskValue.toString().includes(ruleValue);
                    return false;
                });
            });
            
            console.log('[DEBUG] Auto-archive - Tasks to archive:', toArchive.length);
            console.log('[DEBUG] Auto-archive - Task IDs:', toArchive.map(t => t.id));
            
            if (toArchive.length === 0) {
                if (resultDiv) {
                    resultDiv.innerHTML = '<div style="padding: 15px; background: #d1ecf1; border: 1px solid #0dcaf0; border-radius: 4px; margin-top: 20px;"><i class="fa-solid fa-info-circle"></i> No tasks match the enabled rules.</div>';
                }
                return;
            }
            
            const promises = toArchive.map(t => {
                console.log('[DEBUG] Archiving task', t.id);
                return fetch(`/api/tasks/${t.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ is_archived: 1 })
                }).then(response => {
                    console.log('[DEBUG] Archive response for task', t.id, ':', response.status);
                    return response;
                });
            });
            
            Promise.all(promises)
                .then(() => {
                    if (resultDiv) {
                        resultDiv.innerHTML = `
                            <div style="padding: 15px; background: #d1e7dd; border: 1px solid #28a745; border-radius: 4px; margin-top: 20px;">
                                <div style="display: flex; align-items: center; gap: 10px;">
                                    <i class="fa-solid fa-check-circle" style="color: #28a745; font-size: 1.2em;"></i>
                                    <strong>Successfully archived ${toArchive.length} task(s)</strong>
                                </div>
                                <div style="margin-top: 10px;">
                                    <a href="#" onclick="event.preventDefault(); document.getElementById('nav-archive').click();" style="color: #0d6efd;">View in Archive →</a>
                                </div>
                            </div>
                        `;
                    }
                    
                    // Refresh Tasks page if it's currently open
                    if (document.getElementById('nav-tasks').classList.contains('active')) {
                        initializeTasksTable();
                    }
                })
                .catch(err => {
                    if (resultDiv) {
                        resultDiv.innerHTML = `<div style="padding: 15px; background: #f8d7da; border: 1px solid #dc3545; border-radius: 4px; margin-top: 20px;"><i class="fa-solid fa-exclamation-circle"></i> Error: ${err.message}</div>`;
                    }
                });
        })
        .catch(err => {
            if (resultDiv) {
                resultDiv.innerHTML = `<div style="padding: 15px; background: #f8d7da; border: 1px solid #dc3545; border-radius: 4px; margin-top: 20px;"><i class="fa-solid fa-exclamation-circle"></i> Error: ${err.message}</div>`;
            }
        });
}

function getValuesForField(fieldName, lookups) {
    if (!lookups) return [];
    
    const mapping = {
        'status_name': (lookups.lkp_status || []).map(s => s.name),
        'priority_name': (lookups.lkp_priority || []).map(p => p.name),
        'environment_name': (lookups.lkp_environment || []).map(e => e.name),
        'stage_name': (lookups.lkp_stage || []).map(s => s.name),
        'project_id': (lookups.projects || []).map(p => p.name),
        'category_id': (lookups.categories || []).map(c => c.name),
        'subcategory_id': (lookups.subcategories || []).map(s => s.name)
    };
    
    return mapping[fieldName] || [];
}

// Expose Control tab functions to global scope for onclick handlers
window.toggleControlRule = toggleControlRule;
window.updateControlRule = updateControlRule;
window.deleteControlRule = deleteControlRule;
window.addControlRule = addControlRule;
window.runAutoArchiveFromControl = runAutoArchiveFromControl;

// Expose Data Management functions to global scope
window.toggleEditMode = toggleEditMode;
window.saveDataTaskChanges = saveDataTaskChanges;
window.deleteDataTask = deleteDataTask;
window.selectTask = selectTask;
window.switchDataTab = switchDataTab;
window.toggleCollapse = toggleCollapse;
window.changeHierarchy = changeHierarchy;
window.openDataAddTaskModal = openDataAddTaskModal;
window.openProjectAddTaskModal = openProjectAddTaskModal;
window.setContextCategory = setContextCategory;
window.setContextSubcategory = setContextSubcategory;
window.setContextProject = setContextProject;
window.setContextGroup = setContextGroup;
window.filterNavigationTree = filterNavigationTree;
window.filterByProject = filterByProject;


// ========================================================================
//                        ARCHIVE PAGE  
// ========================================================================

function initializeArchivePage() {
    console.log('[DEBUG] Archive page initializing...');
    fetch('/api/tasks?include_archived=true')
        .then(r => r.json())
        .then(tasks => {
            console.log('[DEBUG] Archive - Total tasks:', tasks.length);
            console.log('[DEBUG] Archive - Sample task:', tasks[0]);
            const archived = tasks.filter(t => t.is_archived === 1 && t.is_deleted === 0);
            console.log('[DEBUG] Archive - Archived tasks found:', archived.length);
            if (archived.length > 0) {
                console.log('[DEBUG] Archive - First archived task:', archived[0]);
            }
            renderArchivePage(archived);
        })
        .catch(err => {
            console.error('[DEBUG] Archive load error:', err);
            document.getElementById('archive-container').innerHTML = '<p style="color:red;">Error loading archive</p>';
        });
}

function renderArchivePage(archived) {
    console.log('[DEBUG] renderArchivePage called with', archived.length, 'tasks');
    const container = document.getElementById('archive-container');
    console.log('[DEBUG] Container found:', !!container);
    if (!container) {
        console.error('[DEBUG] Archive container not found!');
        return;
    }
    
    let html = `
        <div style="margin-bottom: 20px; display: flex; gap: 10px; align-items: center; justify-content: space-between;">
            <h2 style="margin: 0;"><i class="fa-solid fa-box-archive"></i> Archive (${archived.length})</h2>
            <div style="display: flex; gap: 10px;">
                <button onclick="unarchiveAll()" style="padding: 8px 15px; background-color: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;">
                    <i class="fa-solid fa-rotate-left"></i> Unarchive All
                </button>
                <button onclick="deleteAllArchived()" style="padding: 8px 15px; background-color: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;">
                    <i class="fa-solid fa-trash"></i> Delete All
                </button>
            </div>
        </div>
        
        <!-- Filters -->
        <div style="background: white; padding: 15px; border-radius: 4px; margin-bottom: 15px; display: flex; gap: 10px; flex-wrap: wrap;">
            <select id="archive-category-filter" onchange="filterArchiveTasks()" style="padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                <option value="">All Categories</option>
            </select>
            <select id="archive-project-filter" onchange="filterArchiveTasks()" style="padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                <option value="">All Projects</option>
            </select>
            <select id="archive-status-filter" onchange="filterArchiveTasks()" style="padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                <option value="">All Statuses</option>
            </select>
            <input type="text" id="archive-search" placeholder="Search..." onkeyup="filterArchiveTasks()" style="padding: 8px; border: 1px solid #ced4da; border-radius: 4px; flex: 1; min-width: 200px;">
        </div>
    `;
    
    if (archived.length === 0) {
        html += '<p style="color: #6c757d;"><i class="fa-solid fa-box-open"></i> No archived tasks</p>';
    } else {
        html += `
            <table style="width: 100%; border-collapse: collapse; background: white;">
                <thead>
                    <tr style="background: #f8f9fa; border-bottom: 2px solid #dee2e6;">
                        <th style="padding: 12px; text-align: left;">ID</th>
                        <th style="padding: 12px; text-align: left;">Title</th>
                        <th style="padding: 12px; text-align: left;">Description</th>
                        <th style="padding: 12px; text-align: left;">Category</th>
                        <th style="padding: 12px; text-align: left;">Project</th>
                        <th style="padding: 12px; text-align: left;">Status</th>
                        <th style="padding: 12px; text-align: left;">Priority</th>
                        <th style="padding: 12px; text-align: left;">Archived On</th>
                        <th style="padding: 12px; text-align: center;">Actions</th>
                    </tr>
                </thead>
                <tbody id="archive-table-body">
        `;
        
        archived.forEach(task => {
            const archivedDate = task.archived_at ? new Date(task.archived_at).toLocaleString() : 'N/A';
            html += `
                <tr style="border-bottom: 1px solid #dee2e6;" data-task-id="${task.id}" data-category="${task.category_id || ''}" data-project="${task.project_id || ''}" data-status="${task.status_name || ''}">
                    <td style="padding: 12px;">${task.id}</td>
                    <td style="padding: 12px;">${task.title || ''}</td>
                    <td style="padding: 12px;">${task.text_col_1 || ''}</td>
                    <td style="padding: 12px;">${task.category_name || ''}</td>
                    <td style="padding: 12px;">${task.project_name || ''}</td>
                    <td style="padding: 12px;">${task.status_name || ''}</td>
                    <td style="padding: 12px;">${task.priority_name || ''}</td>
                    <td style="padding: 12px;">${archivedDate}</td>
                    <td style="padding: 12px; text-align: center;">
                        <button onclick="unarchiveTask(${task.id})" style="padding: 8px 15px; background-color: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;"padding: 6px 12px; margin-right: 5px;">
                            <i class="fa-solid fa-rotate-left"></i> Unarchive
                        </button>
                        <button onclick="deleteArchivedTask(${task.id})" style="padding: 8px 15px; background-color: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;" style="padding: 6px 12px;">
                            <i class="fa-solid fa-trash"></i> Delete
                        </button>
                    </td>
                </tr>
            `;
        });
        
        html += '</tbody></table>';
    }
    
    container.innerHTML = html;
    
    // Populate filter dropdowns
    if (archived.length > 0) {
        const categoryFilter = document.getElementById('archive-category-filter');
        const projectFilter = document.getElementById('archive-project-filter');
        const statusFilter = document.getElementById('archive-status-filter');
        
        const categories = [...new Set(archived.map(t => t.category_name).filter(Boolean))];
        const projects = [...new Set(archived.map(t => t.project_name).filter(Boolean))];
        const statuses = [...new Set(archived.map(t => t.status_name).filter(Boolean))];
        
        categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat;
            option.textContent = cat;
            categoryFilter.appendChild(option);
        });
        
        projects.forEach(prj => {
            const option = document.createElement('option');
            option.value = prj;
            option.textContent = prj;
            projectFilter.appendChild(option);
        });
        
        statuses.forEach(st => {
            const option = document.createElement('option');
            option.value = st;
            option.textContent = st;
            statusFilter.appendChild(option);
        });
    }
}

function filterArchiveTasks() {
    const categoryFilter = document.getElementById('archive-category-filter')?.value.toLowerCase();
    const projectFilter = document.getElementById('archive-project-filter')?.value.toLowerCase();
    const statusFilter = document.getElementById('archive-status-filter')?.value.toLowerCase();
    const searchTerm = document.getElementById('archive-search')?.value.toLowerCase();
    
    const tbody = document.getElementById('archive-table-body');
    if (!tbody) return;
    
    const rows = tbody.getElementsByTagName('tr');
    Array.from(rows).forEach(row => {
        const category = row.querySelector('td:nth-child(4)')?.textContent.toLowerCase() || '';
        const project = row.querySelector('td:nth-child(5)')?.textContent.toLowerCase() || '';
        const status = row.querySelector('td:nth-child(6)')?.textContent.toLowerCase() || '';
        const title = row.querySelector('td:nth-child(2)')?.textContent.toLowerCase() || '';
        const description = row.querySelector('td:nth-child(3)')?.textContent.toLowerCase() || '';
        
        const matchesCategory = !categoryFilter || category.includes(categoryFilter);
        const matchesProject = !projectFilter || project.includes(projectFilter);
        const matchesStatus = !statusFilter || status.includes(statusFilter);
        const matchesSearch = !searchTerm || title.includes(searchTerm) || description.includes(searchTerm);
        
        if (matchesCategory && matchesProject && matchesStatus && matchesSearch) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}
window.filterArchiveTasks = filterArchiveTasks;

function unarchiveTask(taskId) {
    if (!confirm('Unarchive this task?')) return;
    
    fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_archived: 0 })
    })
    .then(() => initializeArchivePage())
    .catch(err => alert('Error: ' + err.message));
}

function unarchiveAll() {
    if (!confirm('Unarchive all tasks?')) return;
    
    fetch('/api/tasks?include_archived=true')
        .then(r => r.json())
        .then(tasks => {
            const archived = tasks.filter(t => t.is_archived === 1 && t.is_deleted === 0);
            const promises = archived.map(t => 
                fetch(`/api/tasks/${t.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ is_archived: 0 })
                })
            );
            return Promise.all(promises);
        })
        .then(() => initializeArchivePage())
        .catch(err => alert('Error: ' + err.message));
}

function deleteAllArchived() {
    if (!confirm('Move all archived tasks to trash?')) return;
    
    fetch('/api/tasks?include_archived=true')
        .then(r => r.json())
        .then(tasks => {
            const archived = tasks.filter(t => t.is_archived === 1 && t.is_deleted === 0);
            const promises = archived.map(t => 
                fetch(`/api/tasks/${t.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ is_deleted: 1 })
                })
            );
            return Promise.all(promises);
        })
        .then(() => initializeArchivePage())
        .catch(err => alert('Error: ' + err.message));
}

function deleteArchivedTask(taskId) {
    if (!confirm('Move to trash?')) return;
    
    fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_deleted: 1 })
    })
    .then(() => initializeArchivePage())
    .catch(err => alert('Error: ' + err.message));
}

// ========================================================================
//                        TRASH PAGE
// ========================================================================

// Add trash page route
pageRoutes['nav-trash'] = {
    title: 'Trash',
    content: '<div id="trash-container"></div>'
};

/**
 * Initialize Trash Page
 */
// ========================================================================
// ========================================================================
//                        TRASH PAGE
// ========================================================================

function initializeTrashPage() {
    fetch('/api/tasks?include_deleted=true')
        .then(r => r.json())
        .then(tasks => {
            const deleted = tasks.filter(t => t.is_deleted === 1);
            renderTrashPage(deleted);
        })
        .catch(err => {
            console.error('Trash load error:', err);
            document.getElementById('trash-container').innerHTML = '<p style="color:red;">Error loading trash</p>';
        });
}

function renderTrashPage(deleted) {
    const container = document.getElementById('trash-container');
    
    let html = `
        <div style="margin-bottom: 20px; display: flex; gap: 10px; align-items: center; justify-content: space-between;">
            <h2 style="margin: 0;"><i class="fa-solid fa-trash"></i> Trash (${deleted.length})</h2>
            <div style="display: flex; gap: 10px;">
                <button onclick="restoreAll()" style="padding: 8px 15px; background-color: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;">
                    <i class="fa-solid fa-rotate-left"></i> Restore All
                </button>
                <button onclick="emptyTrash()" style="padding: 8px 15px; background-color: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;">
                    <i class="fa-solid fa-times"></i> Empty Trash
                </button>
            </div>
        </div>
        
        <!-- Filters -->
        <div style="background: white; padding: 15px; border-radius: 4px; margin-bottom: 15px; display: flex; gap: 10px; flex-wrap: wrap;">
            <select id="trash-category-filter" onchange="filterTrashTasks()" style="padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                <option value="">All Categories</option>
            </select>
            <select id="trash-project-filter" onchange="filterTrashTasks()" style="padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                <option value="">All Projects</option>
            </select>
            <select id="trash-status-filter" onchange="filterTrashTasks()" style="padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                <option value="">All Statuses</option>
            </select>
            <input type="text" id="trash-search" placeholder="Search..." onkeyup="filterTrashTasks()" style="padding: 8px; border: 1px solid #ced4da; border-radius: 4px; flex: 1; min-width: 200px;">
        </div>
    `;
    
    if (deleted.length === 0) {
        html += '<p style="color: #6c757d;"><i class="fa-solid fa-check-circle"></i> Trash is empty</p>';
    } else {
        html += `
            <table style="width: 100%; border-collapse: collapse; background: white;">
                <thead>
                    <tr style="background: #f8f9fa; border-bottom: 2px solid #dee2e6;">
                        <th style="padding: 12px; text-align: left;">ID</th>
                        <th style="padding: 12px; text-align: left;">Title</th>
                        <th style="padding: 12px; text-align: left;">Description</th>
                        <th style="padding: 12px; text-align: left;">Category</th>
                        <th style="padding: 12px; text-align: left;">Project</th>
                        <th style="padding: 12px; text-align: left;">Status</th>
                        <th style="padding: 12px; text-align: left;">Priority</th>
                        <th style="padding: 12px; text-align: left;">Deleted On</th>
                        <th style="padding: 12px; text-align: center;">Actions</th>
                    </tr>
                </thead>
                <tbody id="trash-table-body">
        `;
        
        deleted.forEach(task => {
            const deletedDate = task.deleted_at ? new Date(task.deleted_at).toLocaleString() : 'N/A';
            html += `
                <tr style="border-bottom: 1px solid #dee2e6;">
                    <td style="padding: 12px;">${task.id}</td>
                    <td style="padding: 12px;">${task.title || ''}</td>
                    <td style="padding: 12px;">${task.text_col_1 || ''}</td>
                    <td style="padding: 12px;">${task.category_name || ''}</td>
                    <td style="padding: 12px;">${task.project_name || ''}</td>
                    <td style="padding: 12px;">${task.status_name || ''}</td>
                    <td style="padding: 12px;">${task.priority_name || ''}</td>
                    <td style="padding: 12px;">${deletedDate}</td>
                    <td style="padding: 12px; text-align: center;">
                        <button onclick="restoreTask(${task.id})" style="padding: 8px 15px; background-color: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;"padding: 6px 12px; margin-right: 5px;">
                            <i class="fa-solid fa-rotate-left"></i> Restore
                        </button>
                        <button onclick="permanentlyDeleteTask(${task.id})" style="padding: 8px 15px; background-color: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;" style="padding: 6px 12px;">
                            <i class="fa-solid fa-times"></i> Delete
                        </button>
                    </td>
                </tr>
            `;
        });
        
        html += '</tbody></table>';
    }
    
    container.innerHTML = html;
    
    // Populate filter dropdowns
    if (deleted.length > 0) {
        const categoryFilter = document.getElementById('trash-category-filter');
        const projectFilter = document.getElementById('trash-project-filter');
        const statusFilter = document.getElementById('trash-status-filter');
        
        const categories = [...new Set(deleted.map(t => t.category_name).filter(Boolean))];
        const projects = [...new Set(deleted.map(t => t.project_name).filter(Boolean))];
        const statuses = [...new Set(deleted.map(t => t.status_name).filter(Boolean))];
        
        categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat;
            option.textContent = cat;
            categoryFilter.appendChild(option);
        });
        
        projects.forEach(prj => {
            const option = document.createElement('option');
            option.value = prj;
            option.textContent = prj;
            projectFilter.appendChild(option);
        });
        
        statuses.forEach(st => {
            const option = document.createElement('option');
            option.value = st;
            option.textContent = st;
            statusFilter.appendChild(option);
        });
    }
}

function filterTrashTasks() {
    const categoryFilter = document.getElementById('trash-category-filter')?.value.toLowerCase();
    const projectFilter = document.getElementById('trash-project-filter')?.value.toLowerCase();
    const statusFilter = document.getElementById('trash-status-filter')?.value.toLowerCase();
    const searchTerm = document.getElementById('trash-search')?.value.toLowerCase();
    
    const tbody = document.getElementById('trash-table-body');
    if (!tbody) return;
    
    const rows = tbody.getElementsByTagName('tr');
    Array.from(rows).forEach(row => {
        const category = row.querySelector('td:nth-child(4)')?.textContent.toLowerCase() || '';
        const project = row.querySelector('td:nth-child(5)')?.textContent.toLowerCase() || '';
        const status = row.querySelector('td:nth-child(6)')?.textContent.toLowerCase() || '';
        const title = row.querySelector('td:nth-child(2)')?.textContent.toLowerCase() || '';
        const description = row.querySelector('td:nth-child(3)')?.textContent.toLowerCase() || '';
        
        const matchesCategory = !categoryFilter || category.includes(categoryFilter);
        const matchesProject = !projectFilter || project.includes(projectFilter);
        const matchesStatus = !statusFilter || status.includes(statusFilter);
        const matchesSearch = !searchTerm || title.includes(searchTerm) || description.includes(searchTerm);
        
        if (matchesCategory && matchesProject && matchesStatus && matchesSearch) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}
window.filterTrashTasks = filterTrashTasks;

function restoreTask(taskId) {
    if (!confirm('Restore this task?')) return;
    
    fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_deleted: 0 })
    })
    .then(() => initializeTrashPage())
    .catch(err => alert('Error: ' + err.message));
}

function restoreAll() {
    if (!confirm('Restore all tasks from trash?')) return;
    
    fetch('/api/tasks?include_deleted=true')
        .then(r => r.json())
        .then(tasks => {
            const deleted = tasks.filter(t => t.is_deleted === 1);
            const promises = deleted.map(t => 
                fetch(`/api/tasks/${t.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ is_deleted: 0 })
                })
            );
            return Promise.all(promises);
        })
        .then(() => initializeTrashPage())
        .catch(err => alert('Error: ' + err.message));
}

function permanentlyDeleteTask(taskId) {
    if (!confirm('Permanently delete this task? This cannot be undone!')) return;
    
    fetch(`/api/tasks/${taskId}?hard=true`, {
        method: 'DELETE'
    })
    .then(() => initializeTrashPage())
    .catch(err => alert('Error: ' + err.message));
}

function emptyTrash() {
    if (!confirm('Permanently delete ALL tasks in trash? This cannot be undone!')) return;
    
    fetch('/api/tasks?include_deleted=true')
        .then(r => r.json())
        .then(tasks => {
            const deleted = tasks.filter(t => t.is_deleted === 1);
            const promises = deleted.map(t => 
                fetch(`/api/tasks/${t.id}?hard=true`, { method: 'DELETE' })
            );
            return Promise.all(promises);
        })
        .then(() => initializeTrashPage())
        .catch(err => alert('Error: ' + err.message));
}

// ========================================================================
//                        IMPORT TASKS FROM CSV/EXCEL
// ========================================================================

/**
 * Open import tasks modal
 */
function openImportTasksModal() {
    // Ensure lookupData is loaded before allowing import
    if (!lookupData.projects || !lookupData.categories) {
        console.log('Loading lookup data for import...');
        fetch('/api/lookups')
            .then(r => r.json())
            .then(data => {
                lookupData = data;
                console.log('Lookup data loaded:', {
                    projects: lookupData.projects?.length || 0,
                    categories: lookupData.categories?.length || 0
                });
                showImportModal();
            })
            .catch(error => {
                console.error('Failed to load lookup data:', error);
                alert('Failed to load projects/categories. Please refresh and try again.');
            });
    } else {
        showImportModal();
    }
}

/**
 * Show the import modal (called after lookupData is loaded)
 */
function showImportModal() {
    const modal = document.createElement('div');
    modal.id = 'import-tasks-modal';
    modal.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background-color: rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center; z-index: 1000;';
    
    modal.innerHTML = `
        <div style="background: white; border-radius: 8px; padding: 30px; width: 90%; max-width: 600px; max-height: 90vh; overflow-y: auto;">
            <h2 style="margin: 0 0 20px 0; color: #212529;">
                <i class="fa-solid fa-file-import"></i> Import Tasks
            </h2>
            
            <div style="margin-bottom: 20px; padding: 15px; background-color: #e7f3ff; border-left: 4px solid #007bff; border-radius: 4px;">
                <p style="margin: 0 0 10px 0; font-weight: 600;">Required Columns:</p>
                <ul style="margin: 0; padding-left: 20px;">
                    <li><strong>title</strong> - Task title (required)</li>
                </ul>
                <p style="margin: 10px 0 0 0; font-weight: 600;">Optional Columns:</p>
                <ul style="margin: 0; padding-left: 20px;">
                    <li>description, status, priority, start_date, due_date, project, category, etc.</li>
                </ul>
                <p style="margin: 10px 0 0 0; font-size: 0.85em; color: #28a745;">
                    <strong>✓ Loaded:</strong> ${lookupData.projects?.length || 0} projects, ${lookupData.categories?.length || 0} categories
                </p>
            </div>
            
            <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 8px; font-weight: 600;">Upload CSV or Excel File:</label>
                <input type="file" id="import-file-input" accept=".csv,.xlsx,.xls" 
                       style="width: 100%; padding: 10px; border: 2px dashed #ced4da; border-radius: 4px; cursor: pointer;">
                <p style="margin: 5px 0 0 0; font-size: 0.85em; color: #6c757d;">Supported: CSV, Excel (.xlsx, .xls)</p>
            </div>
            
            <div id="import-preview" style="margin-bottom: 20px; display: none;">
                <h3 style="margin: 0 0 10px 0;">Preview (First 5 rows):</h3>
                <div id="import-preview-content" style="overflow-x: auto; border: 1px solid #dee2e6; border-radius: 4px;"></div>
            </div>
            
            <div style="display: flex; gap: 10px; justify-content: flex-end;">
                <button onclick="closeImportTasksModal()" 
                        style="padding: 10px 20px; background-color: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer;">
                    <i class="fa-solid fa-times"></i> Cancel
                </button>
                <button id="confirm-import-btn" onclick="confirmImportTasks()" disabled
                        style="padding: 10px 20px; background-color: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer; opacity: 0.5;">
                    <i class="fa-solid fa-check"></i> Import Tasks
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Handle file selection
    document.getElementById('import-file-input').addEventListener('change', handleImportFileSelect);
}

/**
 * Close import modal
 */
function closeImportTasksModal() {
    const modal = document.getElementById('import-tasks-modal');
    if (modal) modal.remove();
}

// Store parsed data globally
let importedTasksData = null;

/**
 * Bug-18: Validate imported data against lookup tables
 */
function validateImportData(data) {
    const warnings = [];
    const lookupFields = {
        'status': { values: (lookupData.lkp_status || []).map(s => s.name.toLowerCase()), label: 'Status' },
        'Status': { values: (lookupData.lkp_status || []).map(s => s.name.toLowerCase()), label: 'Status' },
        'status_name': { values: (lookupData.lkp_status || []).map(s => s.name.toLowerCase()), label: 'Status' },
        'priority': { values: (lookupData.lkp_priority || []).map(p => p.name.toLowerCase()), label: 'Priority' },
        'Priority': { values: (lookupData.lkp_priority || []).map(p => p.name.toLowerCase()), label: 'Priority' },
        'priority_name': { values: (lookupData.lkp_priority || []).map(p => p.name.toLowerCase()), label: 'Priority' },
        'stage': { values: (lookupData.lkp_stage || []).map(s => s.name.toLowerCase()), label: 'Stage' },
        'Stage': { values: (lookupData.lkp_stage || []).map(s => s.name.toLowerCase()), label: 'Stage' },
        'stage_name': { values: (lookupData.lkp_stage || []).map(s => s.name.toLowerCase()), label: 'Stage' }
    };
    
    data.forEach((row, idx) => {
        Object.keys(row).forEach(field => {
            if (lookupFields[field] && row[field]) {
                const value = String(row[field]).trim().toLowerCase();
                const validValues = lookupFields[field].values;
                
                if (value && !validValues.includes(value)) {
                    warnings.push({
                        row: idx + 1,
                        field: lookupFields[field].label,
                        value: row[field],
                        validValues: validValues.join(', ')
                    });
                }
            }
        });
    });
    
    return { warnings, totalRows: data.length };
}

/**
 * Handle file selection for import
 */
function handleImportFileSelect(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const fileName = file.name.toLowerCase();
    const fileExt = fileName.split('.').pop();
    
    if (fileExt === 'csv') {
        parseCSVFile(file);
    } else if (fileExt === 'xlsx' || fileExt === 'xls') {
        parseExcelFile(file);
    } else {
        alert('Unsupported file format. Please upload CSV or Excel file.');
    }
}

/**
 * Parse CSV file
 */
function parseCSVFile(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        const text = e.target.result;
        const rows = text.split('\n').filter(row => row.trim());
        
        if (rows.length < 2) {
            alert('File is empty or has no data rows.');
            return;
        }
        
        // Parse CSV
        const headers = rows[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
        const data = [];
        
        for (let i = 1; i < rows.length; i++) {
            const values = parseCSVRow(rows[i]);
            const obj = {};
            headers.forEach((header, idx) => {
                obj[header] = values[idx] || '';
            });
            data.push(obj);
        }
        
        importedTasksData = data;
        
        // Bug-18: Validate lookup values before preview
        const validationResults = validateImportData(data);
        displayImportPreview(headers, data, validationResults);
    };
    reader.readAsText(file);
}

/**
 * Parse CSV row handling quotes
 */
function parseCSVRow(row) {
    const values = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < row.length; i++) {
        const char = row[i];
        
        if (char === '"') {
            inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
            values.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }
    values.push(current.trim());
    
    return values;
}

/**
 * Parse Excel file using SheetJS
 */
function parseExcelFile(file) {
    // Check if SheetJS is available
    if (typeof XLSX === 'undefined') {
        alert('Excel parsing library not loaded. Please use CSV format instead.');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            
            // Get first sheet
            const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
            
            // Convert to JSON
            const jsonData = XLSX.utils.sheet_to_json(firstSheet);
            
            if (jsonData.length === 0) {
                alert('Excel file is empty or has no data rows.');
                return;
            }
            
            const headers = Object.keys(jsonData[0]);
            importedTasksData = jsonData;
            
            // Bug-18: Validate lookup values before preview
            const validationResults = validateImportData(jsonData);
            displayImportPreview(headers, jsonData, validationResults);
        } catch (error) {
            console.error('Error parsing Excel:', error);
            alert('Failed to parse Excel file: ' + error.message);
        }
    };
    reader.readAsArrayBuffer(file);
}

/**
 * Display preview of imported data
 */
function displayImportPreview(headers, data, validationResults) {
    const preview = document.getElementById('import-preview');
    const content = document.getElementById('import-preview-content');
    
    // Check if 'title' column exists
    const hasTitle = headers.some(h => h.toLowerCase() === 'title');
    if (!hasTitle) {
        alert('Error: CSV/Excel must have a "title" column!');
        return;
    }
    
    let html = '';
    
    // Bug-18: Show validation warnings if any
    if (validationResults && validationResults.warnings.length > 0) {
        html += `
            <div style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin-bottom: 20px; border-radius: 4px;">
                <h4 style="margin: 0 0 10px 0; color: #856404;">
                    <i class="fa-solid fa-exclamation-triangle"></i> Validation Warnings (${validationResults.warnings.length})
                </h4>
                <p style="margin: 0 0 10px 0; color: #856404; font-size: 0.9em;">
                    The following lookup values don't match existing data. These fields will be skipped during import.
                </p>
                <div style="max-height: 150px; overflow-y: auto; background: white; padding: 10px; border-radius: 4px;">
        `;
        
        validationResults.warnings.forEach(w => {
            html += `
                <div style="font-size: 0.85em; color: #856404; margin-bottom: 5px;">
                    Row ${w.row}: <strong>${w.field}</strong> = "${w.value}" 
                    <span style="color: #6c757d;">(Valid: ${w.validValues})</span>
                </div>
            `;
        });
        
        html += `
                </div>
                <div style="margin-top: 10px; display: flex; gap: 10px;">
                    <button onclick="proceedWithImport()" style="padding: 8px 15px; background: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer;">
                        <i class="fa-solid fa-check"></i> Proceed Anyway
                    </button>
                    <button onclick="cancelImport()" style="padding: 8px 15px; background: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer;">
                        <i class="fa-solid fa-times"></i> Cancel & Fix Data
                    </button>
                </div>
            </div>
        `;
    }
    
    html += '<table style="width: 100%; border-collapse: collapse; font-size: 0.9em;"><thead><tr>';
    
    headers.forEach(header => {
        html += `<th style="padding: 8px; border: 1px solid #dee2e6; background-color: #f8f9fa; text-align: left; white-space: nowrap;">${header}</th>`;
    });
    html += '</tr></thead><tbody>';
    
    // Show first 5 rows
    const previewRows = data.slice(0, 5);
    previewRows.forEach(row => {
        html += '<tr>';
        headers.forEach(header => {
            const value = row[header] || '';
            html += `<td style="padding: 8px; border: 1px solid #dee2e6;">${value}</td>`;
        });
        html += '</tr>';
    });
    
    html += '</tbody></table>';
    
    if (data.length > 5) {
        html += `<p style="margin: 10px 0 0 0; font-size: 0.85em; color: #6c757d;">...and ${data.length - 5} more rows</p>`;
    }
    
    content.innerHTML = html;
    preview.style.display = 'block';
    
    // Enable import button only if no warnings OR user hasn't been warned yet
    const btn = document.getElementById('confirm-import-btn');
    if (!validationResults || validationResults.warnings.length === 0) {
        btn.disabled = false;
        btn.style.opacity = '1';
    } else {
        btn.disabled = true;
        btn.style.opacity = '0.5';
    }
}

/**
 * Confirm and import tasks
 */
function confirmImportTasks() {
    if (!importedTasksData || importedTasksData.length === 0) {
        showNotification('No data to import.', 'warning');
        return;
    }
    
    const btn = document.getElementById('confirm-import-btn');
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Importing...';
    
    // First, collect all unique project and category names from import data
    const projectNames = new Set();
    const categoryNames = new Set();
    
    importedTasksData.forEach(taskData => {
        const project = taskData.project_id || taskData.Project || taskData.project;
        const category = taskData.category_id || taskData.Category || taskData.category;
        
        if (project && typeof project === 'string' && project.trim() && isNaN(project)) {
            projectNames.add(project.trim());
        }
        if (category && typeof category === 'string' && category.trim() && isNaN(category)) {
            categoryNames.add(category.trim());
        }
    });
    
    console.log('[DEBUG] Import - Projects to check:', Array.from(projectNames));
    console.log('[DEBUG] Import - Categories to check:', Array.from(categoryNames));
    
    // Create missing projects and categories
    const createPromises = [];
    
    projectNames.forEach(name => {
        if (!name) return; // Skip empty names
        const exists = lookupData.projects && lookupData.projects.find(p => 
            p.name && p.name.trim().toLowerCase() === name.toLowerCase()
        );
        if (!exists) {
            console.log('[DEBUG] Creating project:', name);
            createPromises.push(
                fetch('/api/admin/projects', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name: name })
                })
                .then(r => r.json())
                .then(newProject => {
                    if (!lookupData.projects) lookupData.projects = [];
                    lookupData.projects.push(newProject);
                    console.log('[DEBUG] Created project:', newProject);
                })
            );
        }
    });
    
    categoryNames.forEach(name => {
        if (!name) return; // Skip empty names
        const exists = lookupData.categories && lookupData.categories.find(c => 
            c.name && c.name.trim().toLowerCase() === name.toLowerCase()
        );
        if (!exists) {
            console.log('[DEBUG] Creating category:', name);
            createPromises.push(
                fetch('/api/data_model/categories', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name: name })
                })
                .then(r => r.json())
                .then(newCategory => {
                    if (!lookupData.categories) lookupData.categories = [];
                    lookupData.categories.push(newCategory);
                    console.log('[DEBUG] Created category:', newCategory);
                })
            );
        }
    });
    
    // Wait for all projects/categories to be created, then import tasks
    Promise.all(createPromises)
    .then(() => {
        console.log('[DEBUG] All projects/categories created, starting task import');
        return importTasksAfterSetup();
    })
    .catch(err => {
        console.error('[DEBUG] Error creating projects/categories:', err);
        alert('Error creating projects/categories: ' + err.message);
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-check"></i> Confirm Import';
    });
}

function importTasksAfterSetup() {
    // Import tasks one by one
    let imported = 0;
    let failed = 0;
    const errors = [];
    
    const importPromises = importedTasksData.map((taskData, index) => {
        // Map CSV columns to task fields
        const task = {
            title: taskData.title || taskData.Title || `Imported Task ${index + 1}`,
            description: taskData.description || taskData.Description || '',
            status_name: taskData.status || taskData.Status || taskData.status_name || taskData.Status_Name || 'TBD',
            priority_name: taskData.priority || taskData.Priority || taskData.priority_name || taskData.Priority_Name || 'Medium',
            start_date: taskData.start_date || taskData.Start_Date || taskData['Start Date'] || null,
            due_date: taskData.due_date || taskData.Due_Date || taskData['Due Date'] || null,
            actual_start: taskData.actual_start || taskData.Actual_Start || null,
            actual_end: taskData.actual_end || taskData.Actual_End || null,
            project_id: taskData.project_id || taskData.Project || taskData.project || null,
            category_id: taskData.category_id || taskData.Category || taskData.category || null,
            subcategory_id: taskData.subcategory_id || taskData['Sub-Category'] || taskData.subcategory || taskData.Subcategory || taskData['SubCategory'] || null,
            is_archived: 0
        };
        
        // Bug-18: Validate status against lookup table
        if (task.status_name) {
            const validStatus = (lookupData.lkp_status || []).find(s => 
                s.name.toLowerCase() === task.status_name.toLowerCase()
            );
            if (!validStatus) {
                console.warn(`Row ${index + 1}: Invalid status "${task.status_name}", using default "TBD"`);
                task.status_name = 'TBD';
            }
        }
        
        // Bug-18: Validate priority against lookup table
        if (task.priority_name) {
            const validPriority = (lookupData.lkp_priority || []).find(p => 
                p.name.toLowerCase() === task.priority_name.toLowerCase()
            );
            if (!validPriority) {
                console.warn(`Row ${index + 1}: Invalid priority "${task.priority_name}", using default "Medium"`);
                task.priority_name = 'Medium';
            }
        }
        
        // If project is a name, try to find its ID (case-insensitive, trimmed)
        if (task.project_id && isNaN(task.project_id)) {
            const projectName = String(task.project_id).trim().toLowerCase();
            const project = lookupData.projects.find(p => 
                p.name.trim().toLowerCase() === projectName
            );
            task.project_id = project ? project.prj_id : null;
            
            // Debug: log if project not found
            if (!project) {
                console.warn(`Project not found: "${task.project_id}" (looked for: "${projectName}")`);
                console.log('Available projects:', lookupData.projects.map(p => p.name));
            }
        }
        
        // If category is a name, try to find its ID (case-insensitive, trimmed)
        if (task.category_id && isNaN(task.category_id)) {
            const categoryName = String(task.category_id).trim().toLowerCase();
            const category = lookupData.categories.find(c => 
                c.name.trim().toLowerCase() === categoryName
            );
            task.category_id = category ? category.cat_id : null;
            
            // Debug: log if category not found
            if (!category) {
                console.warn(`Category not found: "${task.category_id}" (looked for: "${categoryName}")`);
                console.log('Available categories:', lookupData.categories.map(c => c.name));
            }
        }
        
        // If subcategory is a name, try to find its ID (case-insensitive, trimmed)
        if (task.subcategory_id && isNaN(task.subcategory_id)) {
            const subcategoryName = String(task.subcategory_id).trim().toLowerCase();
            const subcategory = (lookupData.subcategories || []).find(sc => 
                sc.name.trim().toLowerCase() === subcategoryName
            );
            task.subcategory_id = subcategory ? subcategory.scat_id : null;
            
            // Debug: log if subcategory not found
            if (!subcategory) {
                console.warn(`Subcategory not found: "${task.subcategory_id}" (looked for: "${subcategoryName}")`);
                console.log('Available subcategories:', (lookupData.subcategories || []).map(sc => sc.name));
            }
        }
        
        return fetch('/api/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(task)
        })
        .then(response => {
            if (response.ok) {
                imported++;
            } else {
                failed++;
                return response.text().then(text => {
                    errors.push(`Row ${index + 1}: ${text}`);
                });
            }
        })
        .catch(error => {
            failed++;
            errors.push(`Row ${index + 1}: ${error.message}`);
        });
    });
    
    Promise.all(importPromises)
    .then(() => {
        const successMsg = `Successfully imported ${imported} task(s)`;
        const errorMsg = failed > 0 ? `. ${failed} failed` : '';
        showNotification(successMsg + errorMsg, failed > 0 ? 'warning' : 'success', 6000);
        
        if (errors.length > 0 && failed > 0) {
            console.log('Import errors:', errors);
        }
        
        closeImportTasksModal();
        loadAllTasks();
        renderTasksTable();
        
        // Re-enable button
        const btn = document.getElementById('confirm-import-btn');
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = '<i class="fa-solid fa-check"></i> Confirm Import';
        }
    })
    .catch(err => {
        showNotification('Import error: ' + err.message, 'error');
        const btn = document.getElementById('confirm-import-btn');
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = '<i class="fa-solid fa-check"></i> Confirm Import';
        }
    });
}

// ========================================================================
//                        EXPORT TASKS TO EXCEL
// ========================================================================

/**
 * Export all tasks to Excel file
 */
function exportTasksToExcel() {
    console.log('[Export] Starting task export to Excel...');
    
    fetch('/api/tasks')
        .then(response => response.json())
        .then(tasks => {
            // Filter out deleted tasks
            const activeTasks = tasks.filter(t => t.is_deleted === 0);
            
            if (activeTasks.length === 0) {
                showNotification('No tasks to export', 'info');
                return;
            }
            
            // Prepare data for Excel - include ALL columns from tasks table
            const exportData = activeTasks.map(task => ({
                'ID': task.id,
                'Title': task.title || '',
                'Status': task.status_name || '',
                'Priority': task.priority_name || '',
                'Stage': task.stage_name || '',
                'Environment': task.environment_name || '',
                'Category': task.category_id || '',
                'Sub-Category': task.subcategory_id || '',
                'Project': task.project_id || '',
                'Service': task.text_col_1 || '',
                'Assigned To': task.text_col_2 || '',
                'Text Col 3': task.text_col_3 || '',
                'Text Col 4': task.text_col_4 || '',
                'Text Col 5': task.text_col_5 || '',
                'File': task.text_col_6 || '',
                'URL': task.text_col_7 || '',
                'Task Group': task.text_col_8 || '',
                'Comments': task.text_col_9 || '',
                'Description': task.text_col_10 || '',
                'Due Date': task.due_date || '',
                'Created At': task.created_at || '',
                'Is Archived': task.is_archived || 0,
                'Archived At': task.archived_at || ''
            }));
            
            // Create workbook and worksheet
            const ws = XLSX.utils.json_to_sheet(exportData);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Tasks');
            
            // Auto-size columns
            const max_width = exportData.reduce((w, r) => Math.max(w, Object.keys(r).length), 10);
            ws['!cols'] = Array(max_width).fill({ wch: 15 });
            
            // Generate filename with timestamp
            const timestamp = new Date().toISOString().slice(0, 10);
            const filename = `Synaapz_Tasks_${timestamp}.xlsx`;
            
            // Download file
            XLSX.writeFile(wb, filename);
            
            console.log(`[Export] Exported ${activeTasks.length} tasks to ${filename}`);
            showNotification(`Exported ${activeTasks.length} tasks successfully!`, 'success');
        })
        .catch(error => {
            console.error('[Export] Error:', error);
            showNotification('Failed to export tasks: ' + error.message, 'error');
        });
}

// Expose export function globally
window.exportTasksToExcel = exportTasksToExcel;


// Expose new Projects page functions
window.openCreateProjectModal = openCreateProjectModal;
window.closeCreateProjectModal = closeCreateProjectModal;
window.handleCreateProject = handleCreateProject;
window.toggleHideCompletedProjects = toggleHideCompletedProjects;
window.toggleHideCompletedTasks = toggleHideCompletedTasks;
window.handleGeneralSearch = handleGeneralSearch;

/**
 * Toggle page visibility (Feature-4)
 */
function togglePageVisibility(pageName, visible) {
    // Map page names to actual nav IDs (FAQ pages have different naming)
    const idMap = {
        'quick-links': 'nav-faq-quicklinks',
        'quick-info': 'nav-faq-quickinfo',
        'logs': 'nav-faq-logs'
    };
    
    const navId = idMap[pageName] || `nav-${pageName}`;
    const pageElement = document.getElementById(navId);
    
    if (pageElement) {
        pageElement.style.display = visible ? 'flex' : 'none';
    }
    
    // Bug-34: Save to database instead of localStorage
    getPreference('page_visibility', {}).then(visibility => {
        visibility[pageName] = visible;
        savePreference('page_visibility', visibility);
    });
}

window.togglePageVisibility = togglePageVisibility;
window.toggleProjectGroupBy = toggleProjectGroupBy;

// ========================================================================
//                           DASHBOARD PAGE
// ========================================================================

// ========================================================================

let dashboardFilter = {
    groupBy: 'status_name',
    projectFilter: null,
    categoryFilter: null,
    dateRange: 'all', // 'week', 'month', 'quarter', 'all'
    chartType: 'bar'
};

let dashboardCharts = {}; // Store multiple chart instances

function initializeDashboard() {
    const container = document.getElementById('dashboard-container');
    container.innerHTML = '<p>Loading dashboard...</p>';
    
    Promise.all([
        fetch('/api/tasks').then(r => r.json()),
        fetch('/api/lookups').then(r => r.json())
    ])
    .then(([tasks, lookups]) => {
        allTasks = tasks;
        lookupData = lookups;
        renderDashboard();
    })
    .catch(error => {
        container.innerHTML = `<p style="color:red;">Error loading dashboard: ${error.message}</p>`;
    });
}

function renderDashboard() {
    const container = document.getElementById('dashboard-container');
    const activeTasks = allTasks.filter(t => t.is_archived === 0 && !t.is_deleted);
    
    // Apply filters
    let filteredTasks = activeTasks;
    if (dashboardFilter.projectFilter) {
        filteredTasks = filteredTasks.filter(t => t.project_id === dashboardFilter.projectFilter);
    }
    if (dashboardFilter.categoryFilter) {
        filteredTasks = filteredTasks.filter(t => t.category_id === dashboardFilter.categoryFilter);
    }
    
    // Date range filter
    if (dashboardFilter.dateRange !== 'all') {
        const now = new Date();
        const cutoff = new Date();
        if (dashboardFilter.dateRange === 'week') cutoff.setDate(now.getDate() - 7);
        else if (dashboardFilter.dateRange === 'month') cutoff.setMonth(now.getMonth() - 1);
        else if (dashboardFilter.dateRange === 'quarter') cutoff.setMonth(now.getMonth() - 3);
        
        filteredTasks = filteredTasks.filter(t => {
            if (!t.created_date) return false;
            const created = new Date(t.created_date);
            return created >= cutoff;
        });
    }
    
    // Calculate stats
    const totalTasks = filteredTasks.length;
    const completedTasks = filteredTasks.filter(t => t.status_name === 'Done').length;
    const inProgressTasks = filteredTasks.filter(t => t.status_name === 'In Progress').length;
    const tbdTasks = filteredTasks.filter(t => t.status_name === 'TBD').length;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    // Overdue tasks
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const overdueTasks = filteredTasks.filter(t => {
        if (!t.due_date || t.status_name === 'Done') return false;
        const dueDate = new Date(t.due_date);
        return dueDate < today;
    }).length;
    
    // Due this week
    const weekFromNow = new Date();
    weekFromNow.setDate(weekFromNow.getDate() + 7);
    const dueThisWeek = filteredTasks.filter(t => {
        if (!t.due_date || t.status_name === 'Done') return false;
        const dueDate = new Date(t.due_date);
        return dueDate >= today && dueDate <= weekFromNow;
    }).length;
    
    let html = `
        <div style="margin-bottom: 30px;">
            <h2 style="margin: 0 0 20px 0; color: #212529; display: flex; align-items: center; gap: 10px;">
                <i class="fa-solid fa-chart-line"></i> Dashboard Analytics
            </h2>
            
            <!-- Filter Controls -->
            <div style="background: white; border-radius: 8px; padding: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); margin-bottom: 20px;">
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px;">
                    <div>
                        <label style="display: block; margin-bottom: 5px; font-weight: 500; color: #495057;">
                            <i class="fa-solid fa-layer-group"></i> Group By:
                        </label>
                        <select id="dashboard-groupby" onchange="updateDashboardGroupBy(this.value)" style="width: 100%; padding: 10px; border: 1px solid #ced4da; border-radius: 4px; font-size: 0.95em;">
                            <option value="status_name" ${dashboardFilter.groupBy === 'status_name' ? 'selected' : ''}>Status</option>
                            <option value="stage_name" ${dashboardFilter.groupBy === 'stage_name' ? 'selected' : ''}>Stage</option>
                            <option value="priority_name" ${dashboardFilter.groupBy === 'priority_name' ? 'selected' : ''}>Priority</option>
                            <option value="category_id" ${dashboardFilter.groupBy === 'category_id' ? 'selected' : ''}>Category</option>
                            <option value="subcategory_id" ${dashboardFilter.groupBy === 'subcategory_id' ? 'selected' : ''}>Sub-Category</option>
                            <option value="project_id" ${dashboardFilter.groupBy === 'project_id' ? 'selected' : ''}>Project</option>
                            <option value="text_col_8" ${dashboardFilter.groupBy === 'text_col_8' ? 'selected' : ''}>Task Group</option>
                            <option value="text_col_9" ${dashboardFilter.groupBy === 'text_col_9' ? 'selected' : ''}>Assigned To</option>
                            <option value="text_col_10" ${dashboardFilter.groupBy === 'text_col_10' ? 'selected' : ''}>Service/Component</option>
                        </select>
                    </div>
                    
                    <div>
                        <label style="display: block; margin-bottom: 5px; font-weight: 500; color: #495057;">
                            <i class="fa-solid fa-diagram-project"></i> Project:
                        </label>
                        <select id="dashboard-project-filter" onchange="updateDashboardProjectFilter(this.value)" style="width: 100%; padding: 10px; border: 1px solid #ced4da; border-radius: 4px; font-size: 0.95em;">
                            <option value="">All Projects</option>
                            ${(lookupData.projects || []).map(p => 
                                `<option value="${p.prj_id}" ${dashboardFilter.projectFilter === p.prj_id ? 'selected' : ''}>${p.name}</option>`
                            ).join('')}
                        </select>
                    </div>
                    
                    <div>
                        <label style="display: block; margin-bottom: 5px; font-weight: 500; color: #495057;">
                            <i class="fa-solid fa-folder"></i> Category:
                        </label>
                        <select id="dashboard-category-filter" onchange="updateDashboardCategoryFilter(this.value)" style="width: 100%; padding: 10px; border: 1px solid #ced4da; border-radius: 4px; font-size: 0.95em;">
                            <option value="">All Categories</option>
                            ${(lookupData.categories || []).map(c => 
                                `<option value="${c.cat_id}" ${dashboardFilter.categoryFilter === c.cat_id ? 'selected' : ''}>${c.name}</option>`
                            ).join('')}
                        </select>
                    </div>
                    
                    <div>
                        <label style="display: block; margin-bottom: 5px; font-weight: 500; color: #495057;">
                            <i class="fa-solid fa-calendar-days"></i> Time Range:
                        </label>
                        <select id="dashboard-date-range" onchange="updateDateRange(this.value)" style="width: 100%; padding: 10px; border: 1px solid #ced4da; border-radius: 4px; font-size: 0.95em;">
                            <option value="all" ${dashboardFilter.dateRange === 'all' ? 'selected' : ''}>All Time</option>
                            <option value="week" ${dashboardFilter.dateRange === 'week' ? 'selected' : ''}>Last 7 Days</option>
                            <option value="month" ${dashboardFilter.dateRange === 'month' ? 'selected' : ''}>Last Month</option>
                            <option value="quarter" ${dashboardFilter.dateRange === 'quarter' ? 'selected' : ''}>Last Quarter</option>
                        </select>
                    </div>
                </div>
            </div>
            
            <!-- Stats Cards Row 1 -->
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 15px; margin-bottom: 15px;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 8px; padding: 20px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); cursor: pointer;" onclick="highlightStat('total')">
                    <div style="display: flex; align-items: center; justify-content: space-between;">
                        <div>
                            <div style="font-size: 0.85em; opacity: 0.9; margin-bottom: 8px;">Total Tasks</div>
                            <div style="font-size: 2.2em; font-weight: 700;">${totalTasks}</div>
                        </div>
                        <i class="fa-solid fa-tasks" style="font-size: 2.5em; opacity: 0.3;"></i>
                    </div>
                </div>
                
                <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; border-radius: 8px; padding: 20px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); cursor: pointer;" onclick="highlightStat('progress')">
                    <div style="display: flex; align-items: center; justify-content: space-between;">
                        <div>
                            <div style="font-size: 0.85em; opacity: 0.9; margin-bottom: 8px;">In Progress</div>
                            <div style="font-size: 2.2em; font-weight: 700;">${inProgressTasks}</div>
                        </div>
                        <i class="fa-solid fa-spinner" style="font-size: 2.5em; opacity: 0.3;"></i>
                    </div>
                </div>
                
                <div style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); color: white; border-radius: 8px; padding: 20px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); cursor: pointer;" onclick="highlightStat('completed')">
                    <div style="display: flex; align-items: center; justify-content: space-between;">
                        <div>
                            <div style="font-size: 0.85em; opacity: 0.9; margin-bottom: 8px;">Completed</div>
                            <div style="font-size: 2.2em; font-weight: 700;">${completedTasks}</div>
                        </div>
                        <i class="fa-solid fa-check-circle" style="font-size: 2.5em; opacity: 0.3;"></i>
                    </div>
                </div>
                
                <div style="background: linear-gradient(135deg, #ffd89b 0%, #19547b 100%); color: white; border-radius: 8px; padding: 20px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); cursor: pointer;" onclick="highlightStat('tbd')">
                    <div style="display: flex; align-items: center; justify-content: space-between;">
                        <div>
                            <div style="font-size: 0.85em; opacity: 0.9; margin-bottom: 8px;">To Be Done</div>
                            <div style="font-size: 2.2em; font-weight: 700;">${tbdTasks}</div>
                        </div>
                        <i class="fa-solid fa-clock" style="font-size: 2.5em; opacity: 0.3;"></i>
                    </div>
                </div>
                
                <div style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); color: white; border-radius: 8px; padding: 20px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                    <div style="display: flex; align-items: center; justify-content: space-between;">
                        <div>
                            <div style="font-size: 0.85em; opacity: 0.9; margin-bottom: 8px;">Completion Rate</div>
                            <div style="font-size: 2.2em; font-weight: 700;">${completionRate}%</div>
                        </div>
                        <i class="fa-solid fa-chart-pie" style="font-size: 2.5em; opacity: 0.3;"></i>
                    </div>
                </div>
                
                <div style="background: linear-gradient(135deg, #fa709a 0%, #fee140 100%); color: white; border-radius: 8px; padding: 20px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); cursor: pointer;" onclick="showOverdueTasks()">
                    <div style="display: flex; align-items: center; justify-content: space-between;">
                        <div>
                            <div style="font-size: 0.85em; opacity: 0.9; margin-bottom: 8px;">Overdue</div>
                            <div style="font-size: 2.2em; font-weight: 700;">${overdueTasks}</div>
                        </div>
                        <i class="fa-solid fa-exclamation-triangle" style="font-size: 2.5em; opacity: 0.3;"></i>
                    </div>
                </div>
                
                <div style="background: linear-gradient(135deg, #30cfd0 0%, #330867 100%); color: white; border-radius: 8px; padding: 20px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); cursor: pointer;" onclick="showDueSoonTasks()">
                    <div style="display: flex; align-items: center; justify-content: space-between;">
                        <div>
                            <div style="font-size: 0.85em; opacity: 0.9; margin-bottom: 8px;">Due This Week</div>
                            <div style="font-size: 2.2em; font-weight: 700;">${dueThisWeek}</div>
                        </div>
                        <i class="fa-solid fa-calendar-check" style="font-size: 2.5em; opacity: 0.3;"></i>
                    </div>
                </div>
            </div>
            
            <!-- Chart Toggle Buttons -->
            <div style="background: white; border-radius: 8px; padding: 15px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); margin-bottom: 20px; display: flex; gap: 10px; align-items: center; justify-content: center;">
                <button onclick="updateChartType('bar')" style="padding: 10px 20px; background-color: ${dashboardFilter.chartType === 'bar' ? '#007bff' : '#e9ecef'}; color: ${dashboardFilter.chartType === 'bar' ? 'white' : '#495057'}; border: none; border-radius: 4px; cursor: pointer; font-weight: 500; transition: all 0.2s;">
                    <i class="fa-solid fa-chart-bar"></i> Bar Chart
                </button>
                <button onclick="updateChartType('pie')" style="padding: 10px 20px; background-color: ${dashboardFilter.chartType === 'pie' ? '#007bff' : '#e9ecef'}; color: ${dashboardFilter.chartType === 'pie' ? 'white' : '#495057'}; border: none; border-radius: 4px; cursor: pointer; font-weight: 500; transition: all 0.2s;">
                    <i class="fa-solid fa-chart-pie"></i> Pie Chart
                </button>
                <button onclick="updateChartType('doughnut')" style="padding: 10px 20px; background-color: ${dashboardFilter.chartType === 'doughnut' ? '#007bff' : '#e9ecef'}; color: ${dashboardFilter.chartType === 'doughnut' ? 'white' : '#495057'}; border: none; border-radius: 4px; cursor: pointer; font-weight: 500; transition: all 0.2s;">
                    <i class="fa-solid fa-circle-notch"></i> Doughnut
                </button>
                <button onclick="updateChartType('line')" style="padding: 10px 20px; background-color: ${dashboardFilter.chartType === 'line' ? '#007bff' : '#e9ecef'}; color: ${dashboardFilter.chartType === 'line' ? 'white' : '#495057'}; border: none; border-radius: 4px; cursor: pointer; font-weight: 500; transition: all 0.2s;">
                    <i class="fa-solid fa-chart-line"></i> Line Chart
                </button>
            </div>
            
            <!-- Main Chart -->
            <div style="background: white; border-radius: 8px; padding: 30px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); margin-bottom: 20px;">
                <h3 style="margin: 0 0 20px 0; color: #212529; display: flex; align-items: center; gap: 10px;">
                    <i class="fa-solid fa-chart-column"></i> Tasks Distribution by ${getGroupByLabel(dashboardFilter.groupBy)}
                </h3>
                <div style="position: relative; height: 400px;">
                    <canvas id="dashboard-chart-main"></canvas>
                </div>
            </div>
            
            <!-- Secondary Charts Row -->
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: 20px;">
                <!-- Status Breakdown -->
                <div style="background: white; border-radius: 8px; padding: 25px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <h4 style="margin: 0 0 15px 0; color: #212529; display: flex; align-items: center; gap: 10px;">
                        <i class="fa-solid fa-list-check"></i> Status Breakdown
                    </h4>
                    <div style="position: relative; height: 250px;">
                        <canvas id="dashboard-chart-status"></canvas>
                    </div>
                </div>
                
                <!-- Priority Distribution -->
                <div style="background: white; border-radius: 8px; padding: 25px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <h4 style="margin: 0 0 15px 0; color: #212529; display: flex; align-items: center; gap: 10px;">
                        <i class="fa-solid fa-signal"></i> Priority Distribution
                    </h4>
                    <div style="position: relative; height: 250px;">
                        <canvas id="dashboard-chart-priority"></canvas>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    container.innerHTML = html;
    
    // Render all charts
    renderMainChart(filteredTasks);
    renderStatusChart(filteredTasks);
    renderPriorityChart(filteredTasks);
}

function getGroupByLabel(groupBy) {
    const labels = {
        'status_name': 'Status',
        'stage_name': 'Stage',
        'priority_name': 'Priority',
        'category_id': 'Category',
        'subcategory_id': 'Sub-Category',
        'project_id': 'Project',
        'text_col_8': 'Task Group',
        'text_col_9': 'Assigned To',
        'text_col_10': 'Service/Component'
    };
    return labels[groupBy] || groupBy;
}

function groupTasks(tasks, groupBy) {
    const grouped = {};
    
    tasks.forEach(task => {
        let key = task[groupBy] || 'Unassigned';
        
        // Convert IDs to names for lookups
        if (groupBy === 'project_id' && lookupData.projects) {
            const project = lookupData.projects.find(p => p.prj_id === key);
            key = project ? project.name : 'Unassigned';
        } else if (groupBy === 'category_id' && lookupData.categories) {
            const category = lookupData.categories.find(c => c.cat_id === key);
            key = category ? category.name : 'Unassigned';
        } else if (groupBy === 'subcategory_id' && lookupData.subcategories) {
            const subcategory = lookupData.subcategories.find(sc => sc.scat_id === key);
            key = subcategory ? subcategory.name : 'Unassigned';
        }
        
        grouped[key] = (grouped[key] || 0) + 1;
    });
    
    return grouped;
}

const chartColors = [
    '#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', 
    '#00f2fe', '#43e97b', '#38f9d7', '#fa709a', '#fee140',
    '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7',
    '#ff7675', '#74b9ff', '#a29bfe', '#fd79a8', '#fdcb6e'
];

function renderMainChart(tasks) {
    const canvas = document.getElementById('dashboard-chart-main');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const grouped = groupTasks(tasks, dashboardFilter.groupBy);
    const labels = Object.keys(grouped);
    const data = Object.values(grouped);
    
    if (dashboardCharts.main) {
        dashboardCharts.main.destroy();
    }
    
    dashboardCharts.main = new Chart(ctx, {
        type: dashboardFilter.chartType,
        data: {
            labels: labels,
            datasets: [{
                label: 'Number of Tasks',
                data: data,
                backgroundColor: chartColors,
                borderColor: chartColors,
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: ['pie', 'doughnut'].includes(dashboardFilter.chartType),
                    position: 'right'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((context.raw / total) * 100).toFixed(1);
                            return `${context.label}: ${context.raw} tasks (${percentage}%)`;
                        }
                    }
                }
            },
            scales: ['bar', 'line'].includes(dashboardFilter.chartType) ? {
                y: {
                    beginAtZero: true,
                    ticks: { stepSize: 1 }
                }
            } : {}
        }
    });
}

function renderStatusChart(tasks) {
    const canvas = document.getElementById('dashboard-chart-status');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const grouped = groupTasks(tasks, 'status_name');
    
    if (dashboardCharts.status) {
        dashboardCharts.status.destroy();
    }
    
    dashboardCharts.status = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(grouped),
            datasets: [{
                data: Object.values(grouped),
                backgroundColor: ['#6c757d', '#007bff', '#28a745', '#ffc107', '#dc3545'],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
}

function renderPriorityChart(tasks) {
    const canvas = document.getElementById('dashboard-chart-priority');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const grouped = groupTasks(tasks, 'priority_name');
    
    if (dashboardCharts.priority) {
        dashboardCharts.priority.destroy();
    }
    
    dashboardCharts.priority = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(grouped),
            datasets: [{
                label: 'Tasks',
                data: Object.values(grouped),
                backgroundColor: '#667eea',
                borderColor: '#764ba2',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { stepSize: 1 }
                }
            }
        }
    });
}

function updateDashboardGroupBy(value) {
    dashboardFilter.groupBy = value;
    renderDashboard();
}

function updateDashboardProjectFilter(value) {
    dashboardFilter.projectFilter = value || null;
    renderDashboard();
}

function updateDashboardCategoryFilter(value) {
    dashboardFilter.categoryFilter = value || null;
    renderDashboard();
}

function updateDateRange(value) {
    dashboardFilter.dateRange = value;
    renderDashboard();
}

function updateChartType(type) {
    dashboardFilter.chartType = type;
    renderDashboard();
}

function highlightStat(type) {
    console.log('Stat clicked:', type);
}

function showOverdueTasks() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const overdue = allTasks.filter(t => {
        if (t.is_archived || t.is_deleted) return false;
        if (!t.due_date || t.status_name === 'Done') return false;
        const dueDate = new Date(t.due_date);
        return dueDate < today;
    });
    
    if (overdue.length === 0) {
        showNotification('No overdue tasks!', 'success');
    } else {
        showNotification(`${overdue.length} overdue tasks found. Check Tasks page.`, 'warning');
    }
}

function showDueSoonTasks() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekFromNow = new Date();
    weekFromNow.setDate(weekFromNow.getDate() + 7);
    
    const dueSoon = allTasks.filter(t => {
        if (t.is_archived || t.is_deleted) return false;
        if (!t.due_date || t.status_name === 'Done') return false;
        const dueDate = new Date(t.due_date);
        return dueDate >= today && dueDate <= weekFromNow;
    });
    
    if (dueSoon.length === 0) {
        showNotification('No tasks due this week!', 'success');
    } else {
        showNotification(`${dueSoon.length} tasks due this week.`, 'info');
    }
}

window.updateDashboardGroupBy = updateDashboardGroupBy;
window.updateDashboardProjectFilter = updateDashboardProjectFilter;
window.updateDashboardCategoryFilter = updateDashboardCategoryFilter;
window.updateDateRange = updateDateRange;
window.updateChartType = updateChartType;
window.highlightStat = highlightStat;
window.showOverdueTasks = showOverdueTasks;
window.showDueSoonTasks = showDueSoonTasks;


/**
 * Bug-18: Proceed with import despite warnings
 */
function proceedWithImport() {
    const btn = document.getElementById('confirm-import-btn');
    btn.disabled = false;
    btn.style.opacity = '1';
    showNotification('Import enabled. Invalid lookup values will be skipped.', 'info');
}

/**
 * Bug-18: Cancel import
 */
function cancelImport() {
    importedTasksData = null;
    document.getElementById('import-preview').style.display = 'none';
    document.getElementById('import-file-input').value = '';
    showNotification('Import cancelled. Please fix your data and try again.', 'info');
}

window.proceedWithImport = proceedWithImport;
window.cancelImport = cancelImport;

/**
 * Feature-24: Set default landing page
 */
function setDefaultLandingPage(pageId) {
    savePreference('default_landing_page', pageId);
    showNotification('Default landing page updated', 'success');
}
window.setDefaultLandingPage = setDefaultLandingPage;


// ========================================================================
//                    USER PREFERENCES (DATABASE-BACKED)
// ========================================================================

// CRITICAL: Check dark mode EARLY to avoid white flash
(async function initDarkModeEarly() {
    try {
        const response = await fetch('/api/preferences/dark_mode');
        const data = await response.json();
        if (data.value) {
            // The value is already a string from the database
            const value = data.value;
            let isDark = false;
            
            // Try to parse if it's JSON
            try {
                isDark = JSON.parse(value);
            } catch {
                // If not JSON, check the string directly
                isDark = value;
            }
            
            // Check all possible truthy values
            if (isDark === true || isDark === 'true' || isDark === '1' || isDark === 1) {
                document.documentElement.classList.add('dark-mode');
                document.body.classList.add('dark-mode');
                console.log('[Dark Mode] Early init successful');
            }
        }
    } catch (err) {
        console.log('[Dark Mode] Early init failed, will retry on DOMContentLoaded');
    }
})();

/**
 * Load all preferences from database
 */
async function loadPreferences() {
    try {
        const response = await fetch('/api/preferences');
        return await response.json();
    } catch (error) {
        console.error('Error loading preferences:', error);
        return {};
    }
}

/**
 * Save a single preference to database
 */
async function savePreference(key, value) {
    try {
        console.log('[Preferences] Saving:', key, '=', value);
        const response = await fetch('/api/preferences', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ key, value: JSON.stringify(value) })
        });
        const result = await response.json();
        console.log('[Preferences] Saved successfully:', result);
        return result;
    } catch (error) {
        console.error('[Preferences] Error saving:', error);
        return { success: false };
    }
}

/**
 * Get a single preference from database
 */
async function getPreference(key, defaultValue = null) {
    try {
        const response = await fetch(`/api/preferences/${key}`);
        const data = await response.json();
        return data.value ? JSON.parse(data.value) : defaultValue;
    } catch (error) {
        console.error('Error getting preference:', error);
        return defaultValue;
    }
}


// ========================================================================
//                       FEATURE-21: DARK MODE
// ========================================================================

async function toggleDarkMode(enabled) {
    console.log('[Dark Mode] Toggle called with:', enabled);
    
    // Apply to both html and body elements
    if (enabled) {
        document.documentElement.classList.add('dark-mode');
        document.body.classList.add('dark-mode');
        console.log('[Dark Mode] ✓ Classes applied');
    } else {
        document.documentElement.classList.remove('dark-mode');
        document.body.classList.remove('dark-mode');
        console.log('[Dark Mode] ✗ Classes removed');
    }
    
    await savePreference('dark_mode', enabled);
    showNotification(`Dark mode ${enabled ? 'enabled' : 'disabled'}`, 'success');
}
window.toggleDarkMode = toggleDarkMode;

// Restore dark mode on page load
document.addEventListener('DOMContentLoaded', () => {
    getPreference('dark_mode', false).then(darkMode => {
        // Parse the value since it's stored as JSON string
        const isDarkMode = darkMode === true || darkMode === 'true' || darkMode === '1' || darkMode === 1;
        if (isDarkMode) {
            document.body.classList.add('dark-mode');
            console.log('[Dark Mode] Restored dark mode from preferences');
        }
    }).catch(err => {
        console.error('[Dark Mode] Failed to restore preference:', err);
    });
});

// ========================================================================
//                   FEATURE-23: HIDE TASKS GLOBAL FILTERS
// ========================================================================

let hideTasksRules = [];

async function loadHideTasksRules() {
    hideTasksRules = await getPreference('hide_tasks_rules', []);
    return hideTasksRules;
}

async function saveHideTasksRules() {
    await savePreference('hide_tasks_rules', hideTasksRules);
    // Reload current page to apply filters
    if (typeof loadTasksData === 'function') {
        await loadTasksData();
    }
}

async function addHideTaskRule() {
    await loadHideTasksRules();
    hideTasksRules.push({
        enabled: true,
        field: 'status_name',
        operator: 'equals',
        value: 'Done'
    });
    await saveHideTasksRules();
    renderHideTasksRules();
}

async function toggleHideTaskRule(index) {
    await loadHideTasksRules();
    hideTasksRules[index].enabled = !hideTasksRules[index].enabled;
    await saveHideTasksRules();
}

async function updateHideTaskRule(index, field, value) {
    await loadHideTasksRules();
    hideTasksRules[index][field] = value;
    await saveHideTasksRules();
    if (field === 'field') {
        renderHideTasksRules(); // Re-render to show correct value options
    }
}

async function deleteHideTaskRule(index) {
    await loadHideTasksRules();
    hideTasksRules.splice(index, 1);
    await saveHideTasksRules();
    renderHideTasksRules();
}

async function renderHideTasksRules() {
    const container = document.getElementById('hide-tasks-rules-list');
    if (!container) return;
    
    await loadHideTasksRules();
    
    if (hideTasksRules.length === 0) {
        container.innerHTML = '<p style="color: #6c757d; font-style: italic;">No rules configured. Add a rule to start hiding tasks.</p>';
        return;
    }
    
    // Fetch lookups for dropdowns
    const lookups = await fetch('/api/lookups').then(r => r.json());
    
    let html = '';
    hideTasksRules.forEach((rule, idx) => {
        // Determine if this field has lookup values
        let valueOptions = [];
        if (rule.field === 'status_name') {
            valueOptions = (lookups.lkp_status || []).map(s => s.name);
        } else if (rule.field === 'priority_name') {
            valueOptions = (lookups.lkp_priority || []).map(p => p.name);
        } else if (rule.field === 'stage_name') {
            valueOptions = (lookups.lkp_stage || []).map(s => s.name);
        } else if (rule.field === 'project_id') {
            valueOptions = (lookups.projects || []).map(p => ({ id: p.prj_id, name: p.name }));
        } else if (rule.field === 'category_id') {
            valueOptions = (lookups.categories || []).map(c => ({ id: c.cat_id, name: c.name }));
        }
        
        const hasLookup = valueOptions.length > 0;
        
        html += `
            <div style="background: white; border: 1px solid #dee2e6; border-radius: 4px; padding: 15px; margin-bottom: 8px;">
                <div style="display: flex; gap: 10px; align-items: center;">
                    <input type="checkbox" ${rule.enabled ? 'checked' : ''} onchange="toggleHideTaskRule(${idx})" style="width: 20px; height: 20px; cursor: pointer;">
                    <select onchange="updateHideTaskRule(${idx}, 'field', this.value)" style="padding: 8px; border: 1px solid #ced4da; border-radius: 4px; flex: 1;">
                        <option value="status_name" ${rule.field === 'status_name' ? 'selected' : ''}>Status</option>
                        <option value="priority_name" ${rule.field === 'priority_name' ? 'selected' : ''}>Priority</option>
                        <option value="stage_name" ${rule.field === 'stage_name' ? 'selected' : ''}>Stage</option>
                        <option value="project_id" ${rule.field === 'project_id' ? 'selected' : ''}>Project</option>
                        <option value="category_id" ${rule.field === 'category_id' ? 'selected' : ''}>Category</option>
                        <option value="title" ${rule.field === 'title' ? 'selected' : ''}>Title</option>
                    </select>
                    <select onchange="updateHideTaskRule(${idx}, 'operator', this.value)" style="padding: 8px; border: 1px solid #ced4da; border-radius: 4px;">
                        <option value="equals" ${rule.operator === 'equals' ? 'selected' : ''}>Equals</option>
                        <option value="not_equals" ${rule.operator === 'not_equals' ? 'selected' : ''}>Not Equals</option>
                        <option value="contains" ${rule.operator === 'contains' ? 'selected' : ''}>Contains</option>
                    </select>
                    ${hasLookup && (rule.field === 'project_id' || rule.field === 'category_id') ? `
                        <select onchange="updateHideTaskRule(${idx}, 'value', this.value)" style="padding: 8px; border: 1px solid #ced4da; border-radius: 4px; flex: 1;">
                            ${valueOptions.map(v => `<option value="${v.id}" ${rule.value === v.id ? 'selected' : ''}>${v.name}</option>`).join('')}
                        </select>
                    ` : hasLookup ? `
                        <select onchange="updateHideTaskRule(${idx}, 'value', this.value)" style="padding: 8px; border: 1px solid #ced4da; border-radius: 4px; flex: 1;">
                            ${valueOptions.map(v => `<option value="${v}" ${rule.value === v ? 'selected' : ''}>${v}</option>`).join('')}
                        </select>
                    ` : `
                        <input type="text" value="${rule.value || ''}" onchange="updateHideTaskRule(${idx}, 'value', this.value)" style="padding: 8px; border: 1px solid #ced4da; border-radius: 4px; flex: 1;">
                    `}
                    <button onclick="deleteHideTaskRule(${idx})" style="padding: 8px 15px; background-color: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9em;">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

/**
 * Apply hide tasks filter to task array
 */
function applyHideTasksFilter(tasks) {
    if (!hideTasksRules || hideTasksRules.length === 0) {
        return tasks;
    }
    
    const enabledRules = hideTasksRules.filter(r => r.enabled);
    if (enabledRules.length === 0) {
        return tasks;
    }
    
    // Filter out tasks that match ANY rule (OR logic)
    return tasks.filter(task => {
        return !enabledRules.some(rule => {
            const taskValue = task[rule.field];
            const ruleValue = rule.value;
            
            if (rule.operator === 'equals') {
                return taskValue === ruleValue;
            } else if (rule.operator === 'not_equals') {
                return taskValue !== ruleValue;
            } else if (rule.operator === 'contains') {
                return String(taskValue || '').toLowerCase().includes(String(ruleValue || '').toLowerCase());
            }
            return false;
        });
    });
}

// Expose functions globally
window.addHideTaskRule = addHideTaskRule;
window.toggleHideTaskRule = toggleHideTaskRule;
window.updateHideTaskRule = updateHideTaskRule;
window.deleteHideTaskRule = deleteHideTaskRule;
window.renderHideTasksRules = renderHideTasksRules;

// Initialize hide tasks rules on page load
document.addEventListener('DOMContentLoaded', () => {
    loadHideTasksRules();
});


/**
 * Update subcategory dropdown based on selected category
 */
function updateSubcategoryOptions() {
    const categorySelect = document.getElementById('edit-category');
    const subcategorySelect = document.getElementById('edit-subcategory');
    
    if (!categorySelect || !subcategorySelect) return;
    
    const selectedCategory = categorySelect.value;
    
    // Clear and rebuild subcategory options
    subcategorySelect.innerHTML = '<option value="">None</option>';
    
    if (selectedCategory) {
        const filteredSubcategories = (lookupData.subcategories || [])
            .filter(sc => sc.category_id === selectedCategory);
        
        filteredSubcategories.forEach(sc => {
            const option = document.createElement('option');
            option.value = sc.scat_id;
            option.textContent = sc.name;
            subcategorySelect.appendChild(option);
        });
    }
}
window.updateSubcategoryOptions = updateSubcategoryOptions;

