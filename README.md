# YMU School Partnership Intake

This project is a Vite + React static web app and is ready to deploy on Render.

## Deploy on Render

1. Push this repository to GitHub.
2. In Render, click **New +** -> **Blueprint**.
3. Connect the repo and deploy. Render will read `render.yaml` automatically.

Render build settings are already defined:

- Build command: `npm ci && npm run build`
- Publish directory: `dist`
- SPA rewrite: `/*` -> `/index.html`

## Local Development

- Install dependencies: `npm install`
- Start dev server: `npm run dev`
- Production build: `npm run build`
