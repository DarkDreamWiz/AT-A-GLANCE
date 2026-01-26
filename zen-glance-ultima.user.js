// ==UserScript==
// @name         ZenGlance-Ultima
// @namespace    http://tampermonkey.net/
// @version      3.1.0
// @description  Premium browser-agnostic link preview layer with Zen Browser aesthetics
// @author       Akash
// @match        *://*/*
// @grant        GM_addStyle
// @run-at       document-end
// ==/UserScript==

(function () {
    'use strict';

    // ==================== CONFIGURATION ====================
    const CONFIG = {
        pinnedUrls: [
            'reddit.com',
            'news.ycombinator.com',
            'github.com',
        ],
        animation: {
            duration: 300,
            easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        },
        glance: {
            width: '85vw',
            height: '85vh',
            borderRadius: '24px',
            zIndex: 2147483647,
        },
        backdrop: {
            blur: '12px',
            brightness: '0.7',
        },
    };

    // ==================== STYLE INJECTION ====================
    GM_addStyle(`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        .zen-glance-backdrop {
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            z-index: ${CONFIG.glance.zIndex - 1};
            backdrop-filter: blur(${CONFIG.backdrop.blur}) brightness(${CONFIG.backdrop.brightness});
            -webkit-backdrop-filter: blur(${CONFIG.backdrop.blur}) brightness(${CONFIG.backdrop.brightness});
            background: rgba(0, 0, 0, 0.3);
            opacity: 0;
            transition: opacity ${CONFIG.animation.duration}ms ease-out;
            cursor: pointer;
        }

        .zen-glance-backdrop.active { opacity: 1; }

        .zen-glance-container {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) scale(0.9);
            width: ${CONFIG.glance.width};
            height: ${CONFIG.glance.height};
            z-index: ${CONFIG.glance.zIndex};
            border-radius: ${CONFIG.glance.borderRadius};
            background: #1a1a1a;
            border: 1px solid rgba(255, 255, 255, 0.1);
            box-shadow: 0 30px 100px rgba(0, 0, 0, 0.5), 0 10px 40px rgba(0, 0, 0, 0.4);
            opacity: 0;
            transition: all ${CONFIG.animation.duration}ms ${CONFIG.animation.easing};
            overflow: hidden;
            display: flex;
            flex-direction: column;
        }

        .zen-glance-container.active { transform: translate(-50%, -50%) scale(1); opacity: 1; }
        .zen-glance-container.closing { transform: translate(-50%, calc(-50% + 20px)) scale(0.95); opacity: 0; }

        .zen-glance-controls {
            position: fixed;
            top: calc(50% - calc(${CONFIG.glance.height} / 2) - 60px);
            right: calc(50% - calc(${CONFIG.glance.width} / 2) - 8px);
            display: flex;
            gap: 12px;
            z-index: ${CONFIG.glance.zIndex + 1};
            opacity: 0;
            transition: all ${CONFIG.animation.duration}ms ease;
        }

        .zen-glance-controls.active { opacity: 1; }
        .zen-glance-controls.closing { opacity: 0; transform: translateY(-10px); }

        .zen-glance-btn {
            width: 44px;
            height: 44px;
            border-radius: 50%;
            background: rgba(0, 0, 0, 0.4);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            color: white;
            font-size: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: all 0.2s ease;
        }

        .zen-glance-btn:hover { background: rgba(0, 0, 0, 0.7); transform: scale(1.1); }

        .zen-glance-iframe { width: 100%; height: 100%; border: none; background: #fff; }
        .zen-glance-loader {
            width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;
            background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
        }
        .zen-glance-spinner {
            width: 40px; height: 40px; border: 3px solid rgba(255,255,255,0.1);
            border-top-color: #667eea; border-radius: 50%; animation: zen-spin 0.8s linear infinite;
        }
        @keyframes zen-spin { to { transform: rotate(360deg); } }
        body.zen-glance-active { overflow: hidden !important; }
    `);

    // ==================== GLANCE MANAGER ====================
    class ZenGlance {
        constructor() {
            this.isActive = false;
            this.init();
        }

        init() {
            // Use capture phase to intercept navigation, but be extremely careful
            window.addEventListener('click', (e) => this.handleClick(e), true);

            // Escape to close
            window.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && this.isActive) this.close();
            }, true);
        }

        handleClick(e) {
            // Determine if this is a click we should handle
            const isAlt = e.altKey;
            const isPinned = this.isPinnedSite();

            if (!isAlt && !isPinned) return;

            // Find the closest link
            const link = e.target.closest('a');
            if (!link || !link.href) return;

            // Check if it's a real URL
            const url = link.href;
            if (!url || url.startsWith('javascript:') || url.startsWith('#')) return;

            // PREVENT everything!
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();

            // Open in the next tick to ensure YouTube's event cycle completes 
            // without being blocked by our DOM manipulations
            setTimeout(() => this.open(url), 0);
        }

        isPinnedSite() {
            const currentHost = window.location.hostname;
            return CONFIG.pinnedUrls.some(url => currentHost.includes(url));
        }

        processUrl(url) {
            try {
                const urlObj = new URL(url);
                if (urlObj.hostname.includes('youtube.com') || urlObj.hostname.includes('youtu.be')) {
                    let videoId = '';
                    if (urlObj.pathname.includes('/watch')) videoId = urlObj.searchParams.get('v');
                    else if (urlObj.hostname.includes('youtu.be')) videoId = urlObj.pathname.substring(1);
                    else if (urlObj.pathname.includes('/shorts/')) videoId = urlObj.pathname.split('/')[2];

                    if (videoId) return `https://www.youtube.com/embed/${videoId}?autoplay=1`;
                }
            } catch (e) { }
            return url;
        }

        open(url) {
            if (this.isActive) this.close();
            this.isActive = true;

            const processedUrl = this.processUrl(url);
            document.body.classList.add('zen-glance-active');

            // Backdrop
            this.backdrop = document.createElement('div');
            this.backdrop.className = 'zen-glance-backdrop';
            this.backdrop.onclick = () => this.close();
            document.body.appendChild(this.backdrop);

            // Container
            this.container = document.createElement('div');
            this.container.className = 'zen-glance-container';
            document.body.appendChild(this.container);

            // Controls
            this.controls = this.createControls(url);
            document.body.appendChild(this.controls);

            // Loader
            const loader = document.createElement('div');
            loader.className = 'zen-glance-loader';
            loader.innerHTML = '<div class="zen-glance-spinner"></div>';
            this.container.appendChild(loader);

            // Iframe
            this.iframe = document.createElement('iframe');
            this.iframe.className = 'zen-glance-iframe';
            this.iframe.style.display = 'none';
            this.iframe.src = processedUrl;
            this.iframe.onload = () => {
                loader.remove();
                this.iframe.style.display = 'block';
            };
            this.container.appendChild(this.iframe);

            requestAnimationFrame(() => {
                this.backdrop.classList.add('active');
                this.container.classList.add('active');
                this.controls.classList.add('active');
            });
        }

        createControls(url) {
            const div = document.createElement('div');
            div.className = 'zen-glance-controls';

            const expand = document.createElement('button');
            expand.className = 'zen-glance-btn';
            expand.innerHTML = '⤡';
            expand.onclick = () => { window.open(url, '_blank'); this.close(); };

            const close = document.createElement('button');
            close.className = 'zen-glance-btn';
            close.innerHTML = '×';
            close.onclick = () => this.close();

            div.appendChild(expand);
            div.appendChild(close);
            return div;
        }

        close() {
            if (!this.isActive) return;
            this.isActive = false;

            this.container.classList.add('closing');
            this.backdrop.classList.remove('active');
            this.controls.classList.add('closing');

            setTimeout(() => {
                this.backdrop.remove();
                this.container.remove();
                this.controls.remove();
                document.body.classList.remove('zen-glance-active');
            }, CONFIG.animation.duration);
        }
    }

    new ZenGlance();
    console.log('🌟 ZenGlance-Ultima 3.1.0 Ready (SPA Compatible)');
})();
