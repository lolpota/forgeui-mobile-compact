"""
ForgeUI Mobile Compact Theme
A mobile-first theme designed specifically for phone screens.
Features bottom navigation bar, floating action button, card-based layout,
and touch-optimized controls.
"""

import os
import json
import gradio as gr
from modules import scripts
from modules import script_callbacks

EXTENSION_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class MobileCompactScript(scripts.Script):
    """Script extension to add mobile theme settings."""

    def title(self):
        return "Mobile Compact"

    def show(self, is_img2img):
        return scripts.AlwaysVisible

    def after_component(self, component, **kwargs):
        pass


def on_ui_tabs():
    """Create a settings tab for mobile compact theme."""
    with gr.Blocks(analytics_enabled=False) as settings_tab:
        gr.Markdown("""
        # 📱 Mobile Compact Theme

        A **mobile-first** theme designed specifically for phone screens.

        ## Key Features

        - **Bottom Navigation Bar** — Native app-style navigation
        - **Floating Action Button (FAB)** — Quick access to Generate
        - **Card-Based Layout** — Clean, organized sections
        - **Touch-Optimized Controls** — 52px+ touch targets
        - **Swipe Gestures** — Navigate between tabs
        - **Auto-Collapse Sections** — Less scrolling, more creating
        - **OLED-Friendly Dark Theme** — True black saves battery

        ## Auto-Activation

        The theme activates automatically on:
        - Screens ≤768px wide
        - Touch-enabled devices
        - Mobile user agents

        No configuration needed — just load ForgeUI on your phone!
        """)

        gr.Markdown("### ⚙️ Settings")

        with gr.Row():
            with gr.Column(scale=1):
                force_mobile = gr.Checkbox(
                    label="Force mobile layout",
                    value=False,
                    info="Always use mobile layout, even on desktop"
                )

        with gr.Row():
            hide_tabs = gr.Textbox(
                label="Hide tabs (comma-separated)",
                placeholder="Train, Merge, Checkpoint Merger",
                value="Train, Merge, Checkpoint Merger, Extensions",
                info="Tabs to hide on mobile for cleaner UI"
            )

        with gr.Row():
            with gr.Column(scale=1):
                show_fab = gr.Checkbox(
                    label="Show floating action button",
                    value=True,
                    info="Display the floating Generate button"
                )

        with gr.Row():
            with gr.Column(scale=1):
                show_bottom_nav = gr.Checkbox(
                    label="Show bottom navigation",
                    value=True,
                    info="Display the bottom navigation bar"
                )

        with gr.Row():
            with gr.Column(scale=1):
                collapse_sections = gr.Checkbox(
                    label="Collapse advanced sections",
                    value=True,
                    info="Automatically collapse non-essential sections"
                )

        with gr.Row():
            accent_color = gr.Dropdown(
                label="Accent color",
                choices=[
                    ("Purple (Default)", "#7c3aed"),
                    ("Blue", "#3b82f6"),
                    ("Green", "#10b981"),
                    ("Orange", "#f97316"),
                    ("Pink", "#ec4899"),
                    ("Cyan", "#06b6d4"),
                    ("Red", "#ef4444"),
                ],
                value="#7c3aed",
                info="Primary accent color for buttons and highlights"
            )

        with gr.Row():
            theme_variant = gr.Dropdown(
                label="Theme variant",
                choices=[
                    ("Dark (Default)", "dark"),
                    ("OLED Black", "oled"),
                    ("Dark Blue", "blue"),
                    ("Dark Gray", "gray"),
                ],
                value="dark",
                info="Background color scheme"
            )

        apply_btn = gr.Button("Apply Settings", variant="primary", size="lg")
        status = gr.Textbox(label="Status", interactive=False, show_copy_button=False)

        def apply_settings(force, hide, fab, nav, collapse, accent, variant):
            config = {
                "force_mobile": force,
                "hide_tabs": [t.strip() for t in hide.split(",") if t.strip()],
                "show_fab": fab,
                "show_bottom_nav": nav,
                "collapse_sections": collapse,
                "accent_color": accent,
                "theme_variant": variant,
            }

            config_path = os.path.join(EXTENSION_DIR, "theme_config.json")
            try:
                with open(config_path, "w") as f:
                    json.dump(config, f, indent=2)
                return "✅ Settings saved! Reload the page (F5) to apply changes."
            except Exception as e:
                return f"❌ Error saving settings: {e}"

        apply_btn.click(
            fn=apply_settings,
            inputs=[force_mobile, hide_tabs, show_fab, show_bottom_nav,
                    collapse_sections, accent_color, theme_variant],
            outputs=[status]
        )

        gr.Markdown("""
        ---

        ### 🎨 Customization

        The theme uses CSS variables that can be overridden:

        ```css
        :root {
            --mc-bg: #0a0a0f;         /* Background */
            --mc-surface: #12121a;    /* Surface */
            --mc-card: #1a1a24;        /* Card background */
            --mc-accent: #7c3aed;      /* Accent color */
        }
        ```

        ### 📱 Tips

        1. **Swipe left/right** to switch between tabs
        2. **Double-tap images** to view fullscreen
        3. **Tap the FAB** (floating button) to generate
        4. **Long-press** on elements for context menus

        ### 🔧 Technical Details

        - **CSS File**: `style.css` — Auto-loaded by ForgeUI
        - **JavaScript**: `javascript/mobile.js` — UI enhancements
        - **Settings**: `theme_config.json` — User preferences

        ### 📄 File Structure

        ```
        forgeui-mobile-compact/
        ├── extension.json      # Extension metadata
        ├── style.css          # Main styles (auto-loaded)
        ├── javascript/
        │   └── mobile.js      # JS enhancements (auto-loaded)
        └── scripts/
            └── main.py       # Settings tab (you are here)
        ```

        ### 🙏 Credits

        Inspired by modern mobile app design patterns.
        Built for ForgeUI / Stable Diffusion WebUI Forge.
        """)

    return [(settings_tab, "📱 Mobile Compact", "mobile_compact_settings")]


# Register extension
try:
    script_callbacks.on_ui_tabs(on_ui_tabs)
    print("[Mobile Compact] Extension loaded successfully!")
except Exception as e:
    print(f"[Mobile Compact] Warning: {e}")