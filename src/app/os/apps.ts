/** Registry of the OS "apps": icon, colour and default window size. */
export type AppId = 'about' | 'projects' | 'project' | 'experience' | 'skills' | 'cv' | 'terminal' | 'mail' | 'monitor';

export type IconName =
  | AppId
  | 'classic'
  | 'github'
  | 'linkedin'
  | 'x'
  | 'sun'
  | 'moon'
  | 'globe'
  | 'external'
  | 'download'
  | 'back'
  | 'close'
  | 'min'
  | 'max'
  | 'check'
  | 'copy'
  | 'logo';

export interface AppDef {
  /** Default window size in px (clamped to the viewport). */
  w: number;
  h: number;
  /** Tile gradient for the app icon. */
  tile: string;
}

export const APPS: Record<AppId, AppDef> = {
  about: { w: 760, h: 540, tile: 'linear-gradient(140deg,#ff5f8f,#c13cff)' },
  projects: { w: 920, h: 600, tile: 'linear-gradient(140deg,#3aa0ff,#5b5bf7)' },
  project: { w: 820, h: 640, tile: 'linear-gradient(140deg,#4fd1c5,#2b6cb0)' },
  experience: { w: 720, h: 600, tile: 'linear-gradient(140deg,#ffb347,#ff6a3d)' },
  skills: { w: 700, h: 580, tile: 'linear-gradient(140deg,#7cf29a,#1aa37a)' },
  cv: { w: 780, h: 680, tile: 'linear-gradient(140deg,#f2f4f8,#c9cfdc)' },
  terminal: { w: 720, h: 460, tile: 'linear-gradient(140deg,#2c3242,#0c0f17)' },
  mail: { w: 640, h: 620, tile: 'linear-gradient(140deg,#5ee7ff,#2a7dff)' },
  monitor: { w: 640, h: 560, tile: 'linear-gradient(140deg,#ff4d6d,#8a2be2)' },
};

/** Inline SVG bodies (24x24, stroke-based unless noted). */
export const ICON_PATHS: Record<IconName, string> = {
  about: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
  projects: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  project: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>',
  experience: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
  skills: '<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1M16 3h1a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2 2 2 0 0 0-2 2v5a2 2 0 0 1-2 2h-1"/>',
  cv: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  terminal: '<path d="m5 8 4 4-4 4M12 17h7"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  monitor: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  classic: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h10M7 17h6"/>',
  github:
    '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 3.5c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
  linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/>',
  x: '<path d="M4 4l6.5 8.5L4 20h2l5.4-6.3L16 20h4l-6.8-9L19.4 4h-2l-5 5.8L8 4z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M5 21h14"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  min: '<path d="M5 12h14"/>',
  max: '<path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  logo: '<path d="m4 7 6 5-6 5"/><path d="M13 18h7"/>',
};
