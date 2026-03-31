# ForgeUI Mobile Compact Theme

A mobile-first theme designed specifically for phone screens running ForgeUI (Stable Diffusion WebUI Forge).

## Features

- **Bottom Navigation Bar** — Native app-style navigation
- **Floating Action Button (FAB)** — Quick access to Generate with one tap
- **Card-Based Layout** — Clean, organized sections with visual hierarchy
- **Touch-Optimized Controls** — All touch targets are 52px minimum
- **Swipe Gestures** — Navigate between tabs with left/right swipes
- **Auto-Collapse Sections** — Non-essential sections collapse automatically
- **OLED-Friendly Dark Theme** — True black background saves battery on OLED screens
- **Responsive Design** — Works on phones, tablets, and desktops

## Installation

1. Clone or copy this folder to your ForgeUI `extensions/` directory
2. Restart ForgeUI
3. The theme auto-activates on mobile devices

## Auto-Activation

The theme activates automatically on:
- Screens ≤768px wide
- Touch-enabled devices
- Mobile user agents

## Settings

Access the **📱 Mobile Compact** tab in settings to customize:
- Force mobile layout on desktop
- Hide specific tabs
- Show/hide floating action button
- Show/hide bottom navigation
- Collapse advanced sections
- Accent color selection
- Theme variant (Dark, OLED, Blue, Gray)

## File Structure

```
forgeui-mobile-compact/
├── extension.json      # Extension metadata
├── style.css          # Main styles (auto-loaded)
├── javascript/
│   └── mobile.js      # JS enhancements (auto-loaded)
├── scripts/
│   └── main.py        # Settings tab
└── README.md          # This file
```

## Gestures

- **Swipe left/right** — Switch between tabs
- **Double-tap image** — View fullscreen
- **Tap FAB** — Quick generate

## CSS Variables

Override theme colors in your custom CSS:

```css
:root {
    --mc-bg: #0a0a0f;         /* Background */
    --mc-surface: #12121a;    /* Surface */
    --mc-card: #1a1a24;       /* Card background */
    --mc-elevated: #22222e;   /* Elevated elements */
    --mc-accent: #7c3aed;     /* Primary accent */
    --mc-text: #f1f5f9;       /* Primary text */
    --mc-border: #2d2d3a;     /* Border color */
}
```

## Compatibility

- ForgeUI 2.1.0+
- A1111 (with modifications)
- Modern mobile browsers (iOS Safari, Chrome Android)

## License

MIT License