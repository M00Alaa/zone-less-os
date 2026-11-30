# zone-less OS

Portfolio concept #2 for **Mohamed Alaa**, Angular Frontend Developer: the portfolio as a web operating system.

**Live:** https://zone-less-os.vercel.app · Arabic: https://zone-less-os.vercel.app/ar · Classic view: `/classic`

## What it is
- **Boot log** (`Zone.js not found ✓`): ~1.6 s, once per session, any key/click skips it, never shown with
  `prefers-reduced-motion`. Recruiters can jump straight to the **classic view** (a fast one-page résumé).
- **Desktop**: draggable/resizable windows with snapping (drag to an edge or the top), minimize to the dock,
  maximize, keyboard moving (arrow keys on a focused title bar), Esc to close. The whole window manager is one
  Angular **signal** of state (`src/app/os/window-manager.ts`); System Monitor shows it live.
- **Apps**: About, Projects (Finder, 9 projects + archive), project windows with case studies, work.log,
  skills.json, CV viewer (+ real PDF), Mail (Web3Forms contact form), System Monitor, and a **Terminal**
  (`help`, `ng serve mohamed`, `ng version`, `open vult`, `lang ar`, `theme light`, Arabic commands like `مشاريع`, `لغة إنجليزي`).
- **Bilingual**: English at `/`, Arabic at `/ar`, the whole OS mirrored in RTL (dock, controls, windows,
  dragging), IBM Plex Sans Arabic, hreflang + sitemap. Switching language keeps open windows.
- **Dark (night shift) by default, light (day mode)** with a circular View Transition.
- **Phone (≤ 760 px)**: status bar, home-screen widget, icon grid, dock, full-screen apps that zoom from the tapped icon.

## Stack
Angular 22.3 standalone + zoneless + Signals, prerendered SSR (`outputMode: "static"`), hydration with event
replay. No UI or animation libraries; every app is `@defer`-loaded in its own chunk.

Content (projects, experience, skills) is in `src/app/data/profile.ts`; OS copy in `src/app/data/os-ui.ts`.

```bash
npm ci
npm start          # dev server
npm run build      # prerendered static site in dist/zone-less-os/browser
```
