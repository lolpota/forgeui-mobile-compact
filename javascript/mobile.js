/**
 * ForgeUI Mobile Compact Theme
 * JavaScript enhancements for mobile-first experience
 */

(function() {
    'use strict';

    const LOG_PREFIX = '[Mobile Compact]';
    console.log(`${LOG_PREFIX} Loading...`);

    // ===========================================
    // Mobile Detection
    // ===========================================
    function isMobile() {
        return window.innerWidth <= 768 ||
               ('ontouchstart' in window) ||
               /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    }

    function isTouch() {
        return ('ontouchstart' in window) ||
               (navigator.maxTouchPoints > 0);
    }

    // ===========================================
    // State Management
    // ===========================================
    const state = {
        isMobile: false,
        currentTab: 'txt2img',
        isGenerating: false,
        quickSettingsVisible: false,
        settings: {
            hideAdvancedTabs: true,
            collapseAccordions: true,
            showFab: true,
            bottomNav: true
        }
    };

    // Load saved settings
    function loadSettings() {
        try {
            const saved = localStorage.getItem('mc-settings');
            if (saved) {
                state.settings = { ...state.settings, ...JSON.parse(saved) };
            }
        } catch (e) {
            console.warn(`${LOG_PREFIX} Could not load settings:`, e);
        }
    }

    function saveSettings() {
        try {
            localStorage.setItem('mc-settings', JSON.stringify(state.settings));
        } catch (e) {
            console.warn(`${LOG_PREFIX} Could not save settings:`, e);
        }
    }

    // ===========================================
    // Apply Mobile Class
    // ===========================================
    function applyMobileClass() {
        state.isMobile = isMobile();
        if (state.isMobile) {
            document.body.classList.add('mobile-compact');
        } else {
            document.body.classList.remove('mobile-compact');
        }
        return state.isMobile;
    }

    // ===========================================
    // Bottom Navigation
    // ===========================================
    function createBottomNav() {
        if (document.querySelector('.mc-bottom-nav')) return;
        if (!state.isMobile || !state.settings.bottomNav) return;

        const nav = document.createElement('nav');
        nav.className = 'mc-bottom-nav';
        nav.innerHTML = `
            <button class="mc-nav-item active" data-tab="txt2img" title="Text to Image">
                <span class="mc-nav-icon">🎨</span>
                <span>txt2img</span>
            </button>
            <button class="mc-nav-item" data-tab="img2img" title="Image to Image">
                <span class="mc-nav-icon">🖼️</span>
                <span>img2img</span>
            </button>
            <button class="mc-nav-item" data-tab="extras" title="Extras">
                <span class="mc-nav-icon">⚡</span>
                <span>Extras</span>
            </button>
            <button class="mc-nav-item" data-tab="model" title="Model">
                <span class="mc-nav-icon">📦</span>
                <span>Model</span>
            </button>
            <button class="mc-nav-item" data-tab="settings" title="Settings">
                <span class="mc-nav-icon">⚙️</span>
                <span>Settings</span>
            </button>
        `;

        document.body.appendChild(nav);

        // Wire navigation
        nav.querySelectorAll('.mc-nav-item').forEach(item => {
            item.addEventListener('click', () => {
                // Update active state
                nav.querySelectorAll('.mc-nav-item').forEach(i => i.classList.remove('active'));
                item.classList.add('active');
                // Switch tab
                switchTab(item.dataset.tab);
            });
        });
    }

    function switchTab(tabName) {
        const tabMap = {
            'txt2img': ['txt2img', 'text-to-image', 't2i'],
            'img2img': ['img2img', 'image-to-image', 'i2i'],
            'extras': ['extras', 'extra', 'postprocess'],
            'model': ['model', 'checkpoint', 'models'],
            'settings': ['settings', 'setting', 'options']
        };

        const searchTerms = tabMap[tabName] || [tabName];

        // Try multiple selectors
        const selectors = [
            '.tab-nav button',
            '.tabs button',
            'nav button',
            'button[role="tab"]',
            '[data-testid*="tab"]'
        ];

        for (const sel of selectors) {
            const buttons = document.querySelectorAll(sel);
            for (const btn of buttons) {
                const text = (btn.textContent || btn.getAttribute('aria-label') || '').toLowerCase();
                if (searchTerms.some(term => text.includes(term))) {
                    btn.click();
                    console.log(`${LOG_PREFIX} Switched to tab: ${tabName}`);
                    state.currentTab = tabName;
                    return true;
                }
            }
        }

        console.warn(`${LOG_PREFIX} Could not find tab: ${tabName}`);
        return false;
    }

    // ===========================================
    // Floating Action Button (FAB)
    // ===========================================
    function createFab() {
        if (document.querySelector('.mc-fab')) return;
        if (!state.isMobile || !state.settings.showFab) return;

        const fab = document.createElement('button');
        fab.className = 'mc-fab';
        fab.id = 'mc-fab';
        fab.innerHTML = '▶';
        fab.title = 'Generate';
        fab.setAttribute('aria-label', 'Generate image');

        fab.addEventListener('click', handleGenerateClick);

        document.body.appendChild(fab);
    }

    function handleGenerateClick() {
        const fab = document.getElementById('mc-fab');
        if (!fab || state.isGenerating) return;

        // Find the generate button for current tab
        const genBtn = document.querySelector(`
            button[id*="generate"]:not([style*="display: none"]),
            #txt2img_generate,
            #img2img_generate,
            button.primary
        `);

        if (genBtn) {
            genBtn.click();
            state.isGenerating = true;
            fab.classList.add('generating');
            fab.innerHTML = '⏳';

            // Poll for completion
            const checkInterval = setInterval(() => {
                const progressBar = document.querySelector('.progress, [class*="progress"]');
                const statusText = document.querySelector('[id*="status"], [id*="progress"]');

                if (!progressBar && (!statusText || statusText.textContent.includes('Idle'))) {
                    clearInterval(checkInterval);
                    state.isGenerating = false;
                    fab.classList.remove('generating');
                    fab.innerHTML = '▶';
                }
            }, 1000);

            // Timeout after 10 minutes
            setTimeout(() => {
                clearInterval(checkInterval);
                state.isGenerating = false;
                fab.classList.remove('generating');
                fab.innerHTML = '▶';
            }, 600000);
        }
    }

    // ===========================================
    // Quick Settings Panel
    // ===========================================
    function createQuickSettings() {
        if (document.querySelector('.mc-quick-settings')) return;
        if (!state.isMobile) return;

        const panel = document.createElement('div');
        panel.className = 'mc-quick-settings';
        panel.id = 'mc-quick-settings';
        panel.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                <h3 style="margin: 0; font-size: 16px; color: var(--mc-text);">Quick Settings</h3>
                <button class="mc-close-btn" onclick="document.getElementById('mc-quick-settings').classList.remove('visible')">✕</button>
            </div>
            <div class="mc-setting-row">
                <label>Hide advanced tabs</label>
                <input type="checkbox" id="mc-hide-tabs" ${state.settings.hideAdvancedTabs ? 'checked' : ''}>
            </div>
            <div class="mc-setting-row">
                <label>Collapse sections</label>
                <input type="checkbox" id="mc-collapse" ${state.settings.collapseAccordions ? 'checked' : ''}>
            </div>
            <div class="mc-setting-row">
                <label>Show FAB</label>
                <input type="checkbox" id="mc-show-fab" ${state.settings.showFab ? 'checked' : ''}>
            </div>
            <div class="mc-setting-row">
                <label>Bottom navigation</label>
                <input type="checkbox" id="mc-bottom-nav" ${state.settings.bottomNav ? 'checked' : ''}>
            </div>
            <button id="mc-apply-settings" style="width: 100%; margin-top: 12px;">Apply</button>
        `;

        document.body.appendChild(panel);

        // Wire settings
        document.getElementById('mc-apply-settings')?.addEventListener('click', () => {
            state.settings.hideAdvancedTabs = document.getElementById('mc-hide-tabs')?.checked ?? true;
            state.settings.collapseAccordions = document.getElementById('mc-collapse')?.checked ?? true;
            state.settings.showFab = document.getElementById('mc-show-fab')?.checked ?? true;
            state.settings.bottomNav = document.getElementById('mc-bottom-nav')?.checked ?? true;
            saveSettings();
            applySettings();
            panel.classList.remove('visible');
        });
    }

    // ===========================================
    // Apply Settings
    // ===========================================
    function applySettings() {
        // Hide/show advanced tabs
        if (state.settings.hideAdvancedTabs) {
            hideAdvancedTabs();
        }

        // Collapse accordions
        if (state.settings.collapseAccordions) {
            collapseAccordions();
        }

        // Toggle FAB
        const fab = document.querySelector('.mc-fab');
        if (fab) {
            fab.style.display = state.settings.showFab && state.isMobile ? 'flex' : 'none';
        }

        // Toggle bottom nav
        const nav = document.querySelector('.mc-bottom-nav');
        if (nav) {
            nav.style.display = state.settings.bottomNav && state.isMobile ? 'flex' : 'none';
        }
    }

    function hideAdvancedTabs() {
        const tabsToHide = ['Train', 'Merge', 'Checkpoint', 'Extensions', 'Settings'];
        document.querySelectorAll('.tab-nav button, .tabs button, nav button').forEach(btn => {
            const text = (btn.textContent || '').toLowerCase();
            if (tabsToHide.some(t => text.includes(t.toLowerCase()))) {
                btn.style.display = 'none';
            }
        });
    }

    function collapseAccordions() {
        setTimeout(() => {
            const keepOpen = ['prompt', 'settings', 'model', 'checkpoint'];
            document.querySelectorAll('details, .accordion').forEach(detail => {
                const summary = detail.querySelector('summary');
                if (summary) {
                    const text = summary.textContent.toLowerCase();
                    if (!keepOpen.some(k => text.includes(k))) {
                        detail.open = false;
                    }
                }
            });
        }, 1500);
    }

    // ===========================================
    // Touch Gestures
    // ===========================================
    function setupTouchGestures() {
        if (!state.isMobile) return;

        // Swipe to switch tabs
        let touchStartX = 0;
        let touchEndX = 0;

        document.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        document.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        }, { passive: true });

        function handleSwipe() {
            const diff = touchStartX - touchEndX;
            const threshold = 100;

            if (Math.abs(diff) < threshold) return;

            const tabs = ['txt2img', 'img2img', 'extras', 'model', 'settings'];
            const currentIndex = tabs.indexOf(state.currentTab);

            if (diff > 0 && currentIndex < tabs.length - 1) {
                // Swipe left - next tab
                switchTab(tabs[currentIndex + 1]);
                updateNavState(tabs[currentIndex + 1]);
            } else if (diff < 0 && currentIndex > 0) {
                // Swipe right - previous tab
                switchTab(tabs[currentIndex - 1]);
                updateNavState(tabs[currentIndex - 1]);
            }
        }

        function updateNavState(tab) {
            document.querySelectorAll('.mc-nav-item').forEach(item => {
                item.classList.toggle('active', item.dataset.tab === tab);
            });
        }
    }

    // ===========================================
    // Image Preview Enhancement
    // ===========================================
    function enhanceImagePreviews() {
        if (!state.isMobile) return;

        // Add double-tap to fullscreen
        document.querySelectorAll('img').forEach(img => {
            if (img.dataset.mcEnhanced) return;
            img.dataset.mcEnhanced = 'true';

            let lastTap = 0;
            img.addEventListener('click', (e) => {
                const now = Date.now();
                if (now - lastTap < 300) {
                    toggleFullscreen(img);
                }
                lastTap = now;
            });
        });
    }

    function toggleFullscreen(img) {
        if (!document.fullscreenElement) {
            img.requestFullscreen?.() || img.webkitRequestFullscreen?.();
        } else {
            document.exitFullscreen?.() || document.webkitExitFullscreen?.();
        }
    }

    // ===========================================
    // Initialize
    // ===========================================
    function init() {
        console.log(`${LOG_PREFIX} Initializing...`);

        loadSettings();
        applyMobileClass();

        if (state.isMobile) {
            createBottomNav();
            createFab();
            createQuickSettings();
            applySettings();
            setupTouchGestures();
            enhanceImagePreviews();
        }

        console.log(`${LOG_PREFIX} Ready!`);
    }

    // Run on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => setTimeout(init, 500));
    } else {
        setTimeout(init, 500);
    }

    // Handle resize
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            applyMobileClass();
            if (state.isMobile) {
                if (!document.querySelector('.mc-bottom-nav')) createBottomNav();
                if (!document.querySelector('.mc-fab')) createFab();
                if (!document.querySelector('.mc-quick-settings')) createQuickSettings();
            }
        }, 250);
    });

    // Periodic enhancement for dynamically loaded content
    setInterval(() => {
        if (state.isMobile) {
            enhanceImagePreviews();
        }
    }, 2000);

})();