# Glowing Lilies — Vercel Web Version

A responsive browser recreation of the visual concept in `glowing_lilies.py`.

## Deploy to Vercel
1. Upload the contents of this folder to a GitHub repository (the `index.html`, `style.css`, `app.js`, `vercel.json`, and `package.json` files must be at the repository root).
2. In Vercel choose **Add New → Project** and import that repository.
3. Framework Preset: **Vite** (or Other).
4. Build command: `npm run build`
5. Output directory: `dist`
6. Click **Deploy**.

Vercel can also deploy this as a static site. The `vercel.json` file is included.

## Run locally
- Install Node.js.
- Run `npm install`
- Run `npm run dev`
- Open the local URL printed by Vite.

## Features
- Responsive animated botanical artwork
- Soft pink glow, drifting mist and sparkles
- Pause/resume
- Save current frame as PNG
- Fullscreen mode
- Touch/click sparkles

Note: the original Python program uses NumPy + Pygame to render a high-resolution 3D-inspired ASCII-art scene and open a desktop window. A browser cannot run that desktop Pygame renderer directly. This web edition recreates its visual theme and interaction as a native HTML Canvas experience.
