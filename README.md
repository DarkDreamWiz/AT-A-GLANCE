# ZenGlance-Ultima

A premium browser-agnostic link preview system that replicates the Zen Browser's glance functionality with beautiful animations and robust cross-origin handling.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Features

### 🎯 Smart Link Previews
- **Alt + Left Click** on any link to open in Glance mode
- **Auto-trigger** on pinned/essential sites (configurable)
- **YouTube optimization** with auto-embed and autoplay
- **CORS-aware** with elegant error handling

### 🎨 Premium Zen Aesthetics
- **Glassmorphism UI** with backdrop blur and premium shadows
- **Spring/Elastic animations** for smooth entrance/exit
- **Dark mode design** with gradient accents
- **Minimalist controls** with hover effects

### 🛡️ Robust Error Handling
- **X-Frame-Options detection** with 2-second timeout
- **Fallback error card** with "Open in New Tab" option
- **Memory management** to prevent RAM leaks
- **Scroll locking** when Glance is active

## 🚀 Installation

### Prerequisites
- A modern browser (Chrome, Firefox, Edge, Safari, etc.)
- [Tampermonkey](https://www.tampermonkey.net/) browser extension

### Steps
1. Install Tampermonkey from your browser's extension store
2. Click on the Tampermonkey icon and select "Create a new script"
3. Copy the entire contents of `zen-glance-ultima.user.js`
4. Paste into the Tampermonkey editor
5. Save (Ctrl+S or Cmd+S)
6. The script will now be active on all websites!

## 📖 Usage

### Basic Usage
1. **Alt + Click** any link to open it in Glance mode
2. Click the **backdrop** or press **Escape** to close
3. Click **↗** to open the link in a new tab
4. Click **×** to close the Glance

### Pinned Sites (Auto-Glance)
By default, links on these sites open in Glance mode WITHOUT needing Alt+Click:
- reddit.com
- news.ycombinator.com
- github.com

**To customize:** Edit the `pinnedUrls` array in the script:
```javascript
pinnedUrls: [
    'reddit.com',
    'news.ycombinator.com',
    'github.com',
    'yoursite.com', // Add your sites here
],
```

### YouTube Links
YouTube links are automatically optimized:
- Converted to `/embed/` format for clean playback
- Auto-play enabled
- No YouTube UI clutter

## ⚙️ Configuration

All settings are in the `CONFIG` object at the top of the script:

```javascript
const CONFIG = {
    pinnedUrls: [...],           // Sites that auto-trigger Glance
    animation: {
        duration: 300,           // Animation duration (ms)
        easing: '...',          // CSS easing function
    },
    glance: {
        width: '85vw',          // Glance window width
        height: '85vh',         // Glance window height
        borderRadius: '24px',   // Corner roundness
        zIndex: 2147483647,     // Stack order
    },
    backdrop: {
        blur: '12px',           // Backdrop blur amount
        brightness: '0.7',      // Backdrop darkness
    },
    iframe: {
        loadTimeout: 2000,      // CORS detection timeout (ms)
    }
};
```

## 🎨 Design Philosophy

ZenGlance-Ultima follows modern web design principles:

- **Glassmorphism**: Frosted glass effects with backdrop blur
- **Depth**: Multi-layered shadows for premium feel
- **Motion**: Spring animations for delightful interactions
- **Minimalism**: Clean controls that don't distract
- **Accessibility**: Keyboard shortcuts and clear visual feedback

## 🔧 Technical Details

### Architecture
- **Pure Vanilla JavaScript** (ES6+) - No dependencies
- **CSS Injection** via `GM_addStyle` - Zero conflicts
- **Event Delegation** - Efficient link detection
- **Memory Management** - Complete DOM cleanup on close

### Cross-Origin Handling
1. Iframe attempts to load the URL
2. 2-second timeout monitors for CORS issues
3. If blocked, shows elegant error card
4. User can click "Open in New Tab" as fallback

### Browser Compatibility
- ✅ Chrome/Chromium
- ✅ Firefox
- ✅ Edge
- ✅ Safari (with Tampermonkey alternative)
- ✅ Opera
- ✅ Brave

## 🐛 Troubleshooting

### Glance doesn't open
- Ensure Tampermonkey is enabled
- Check that the script is active (green icon)
- Try refreshing the page

### Site shows error card
- The site blocks iframe embedding (CORS/X-Frame-Options)
- Click "Open in New Tab" to view normally
- This is a security feature, not a bug

### Animations are choppy
- Check browser performance
- Reduce `animation.duration` in CONFIG
- Disable browser extensions that might conflict

## 📝 License

MIT License - Feel free to modify and distribute!

## 🙏 Credits

Inspired by the [Zen Browser](https://zen-browser.app/)'s innovative glance feature.

## 🤝 Contributing

Found a bug or have a feature request? Feel free to:
1. Modify the script for your needs
2. Share improvements with the community
3. Report issues or suggestions

---

**Enjoy your premium browsing experience! 🌟**
