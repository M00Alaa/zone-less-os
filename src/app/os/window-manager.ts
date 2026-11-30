import { DOCUMENT, Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { APPS, AppId } from './apps';
import { I18n } from '../core/i18n.service';

export interface Win {
  id: string;
  app: AppId;
  slug?: string;
  /** Inline-start offset (left in LTR, right in RTL) in px. null = CSS default (centred). */
  x: number | null;
  y: number | null;
  w: number | null;
  h: number | null;
  z: number;
  min: boolean;
  max: boolean;
  /** Opened by the system (not the user). Hidden on phones, where the home screen comes first. */
  auto: boolean;
  phase: 'opening' | 'open' | 'closing';
  /** Transform origin for the "genie" open animation, relative to the window. */
  origin?: { x: number; y: number };
}

export type Snap = 'left' | 'right' | 'top' | null;

const MENUBAR = 34;
const DOCK = 92;

/**
 * The whole desktop is one signal of window state. Every interaction (open, focus, drag, resize,
 * snap, minimize) is a signal write; templates re-render only where that state is read.
 * No zone.js, no global change detection.
 */
@Injectable({ providedIn: 'root' })
export class WindowManager {
  private readonly doc = inject(DOCUMENT);
  private readonly i18n = inject(I18n);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private zTop = 1;

  readonly windows = signal<Win[]>([
    { id: 'about', app: 'about', x: null, y: null, w: null, h: null, z: 1, min: false, max: false, auto: true, phase: 'open' },
  ]);
  /** Number of state writes since boot (shown live in System Monitor). */
  readonly writes = signal(0);
  readonly snapPreview = signal<Snap>(null);
  readonly bootedAt = Date.now();

  readonly visible = computed(() => this.windows().filter((w) => !w.min && w.phase !== 'closing'));
  readonly focusedId = computed(() => {
    const v = this.visible();
    return v.length ? v.reduce((a, b) => (b.z > a.z ? b : a)).id : null;
  });
  readonly focused = computed(() => this.windows().find((w) => w.id === this.focusedId()) ?? null);
  readonly runningApps = computed(() => new Set(this.windows().map((w) => w.app)));

  private reduce(): boolean {
    return !this.browser || matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private update(fn: (list: Win[]) => Win[]): void {
    this.windows.update(fn);
    this.writes.update((n) => n + 1);
  }

  private patch(id: string, p: Partial<Win>): void {
    this.update((list) => list.map((w) => (w.id === id ? { ...w, ...p } : w)));
  }

  get(id: string): Win | undefined {
    return this.windows().find((w) => w.id === id);
  }

  /** Opens (or focuses) an app. `from` is the clicked launcher, for the genie animation. */
  open(app: AppId, opts: { slug?: string; from?: Element | null } = {}): void {
    const id = opts.slug ? `${app}:${opts.slug}` : app;
    const existing = this.get(id);
    const z = ++this.zTop;
    if (existing) {
      this.patch(id, { min: false, z, auto: false, phase: existing.phase === 'closing' ? 'open' : existing.phase });
      this.focusEl(id);
      return;
    }
    const geo = this.browser ? this.cascade(app) : { x: null, y: null, w: null, h: null };
    let origin: Win['origin'];
    if (this.browser && opts.from && geo.x !== null) {
      const r = opts.from.getBoundingClientRect();
      const left = this.physLeft(geo.x, geo.w!);
      origin = { x: r.left + r.width / 2 - left, y: r.top + r.height / 2 - geo.y! };
    }
    const win: Win = { id, app, slug: opts.slug, ...geo, z, min: false, max: false, auto: false, phase: this.reduce() ? 'open' : 'opening', origin };
    this.update((list) => [...list, win]);
    if (win.phase === 'opening') setTimeout(() => this.get(id)?.phase === 'opening' && this.patch(id, { phase: 'open' }), 420);
    this.focusEl(id);
  }

  focus(id: string): void {
    const w = this.get(id);
    if (!w || (w.z === this.zTop && !w.min)) return;
    this.patch(id, { z: ++this.zTop, min: false });
  }

  close(id: string): void {
    if (this.reduce()) {
      this.update((list) => list.filter((w) => w.id !== id));
      return;
    }
    this.patch(id, { phase: 'closing' });
    setTimeout(() => {
      if (this.get(id)?.phase === 'closing') this.update((list) => list.filter((w) => w.id !== id));
    }, 200);
  }

  closeAll(): void {
    this.update(() => []);
  }

  minimize(id: string): void {
    this.patch(id, { min: true });
  }

  toggleMax(id: string): void {
    const w = this.get(id);
    if (w) this.patch(id, { max: !w.max, z: ++this.zTop });
  }

  /** Freezes a CSS-placed window into explicit coordinates (before the first drag/resize). */
  place(id: string, x: number, y: number, w: number, h: number): void {
    this.patch(id, { x, y, w, h, max: false });
  }

  move(id: string, x: number, y: number): void {
    this.patch(id, { x, y });
  }

  resize(id: string, w: number, h: number): void {
    this.patch(id, { w: Math.max(340, w), h: Math.max(240, h) });
  }

  applySnap(id: string, snap: Snap): void {
    if (!snap || !this.browser) return;
    if (snap === 'top') {
      this.patch(id, { max: true });
      return;
    }
    const vw = innerWidth;
    const w = Math.round(vw / 2);
    const h = innerHeight - MENUBAR - DOCK;
    const left = snap === 'left' ? 0 : vw - w;
    this.patch(id, { x: this.inlineX(left, w), y: MENUBAR, w, h, max: false });
  }

  /** Physical left (px) -> inline-start offset for the current direction. */
  inlineX(left: number, w: number): number {
    return this.i18n.dir() === 'rtl' ? innerWidth - left - w : left;
  }

  physLeft(x: number, w: number): number {
    return this.i18n.dir() === 'rtl' ? innerWidth - x - w : x;
  }

  private cascade(app: AppId): { x: number; y: number; w: number; h: number } {
    const vw = innerWidth;
    const vh = innerHeight;
    const def = APPS[app];
    const w = Math.min(def.w, vw - 48);
    const h = Math.min(def.h, vh - MENUBAR - DOCK - 24);
    const n = this.visible().length;
    const step = 30;
    let x = Math.round((vw - w) / 2 + (n - 1) * step);
    let y = Math.round(MENUBAR + Math.max(12, (vh - MENUBAR - DOCK - h) / 2) + (n - 1) * step * 0.7);
    x = Math.max(12, Math.min(x, vw - w - 12));
    y = Math.max(MENUBAR + 8, Math.min(y, vh - DOCK - h));
    return { x, y, w, h };
  }

  private focusEl(id: string): void {
    if (!this.browser) return;
    requestAnimationFrame(() => this.doc.getElementById('win-' + id.replace(':', '-'))?.focus({ preventScroll: true }));
  }
}
