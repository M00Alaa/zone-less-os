import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input } from '@angular/core';
import { I18n } from '../core/i18n.service';
import { CASE_STUDIES, PROJECTS } from '../data/profile';
import { APPS } from './apps';
import { Icon, Tile } from './icon';
import { Snap, Win, WindowManager } from './window-manager';
import { AboutApp } from './apps/about';
import { ProjectsApp } from './apps/projects';
import { ProjectApp } from './apps/project';
import { ExperienceApp } from './apps/experience';
import { SkillsApp } from './apps/skills';
import { CvApp } from './apps/cv';
import { TerminalApp } from './apps/terminal';
import { MailApp } from './apps/mail';
import { MonitorApp } from './apps/monitor';

const PHONE = '(max-width: 760px)';

@Component({
  selector: 'os-window',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon, Tile, AboutApp, ProjectsApp, ProjectApp, ExperienceApp, SkillsApp, CvApp, TerminalApp, MailApp, MonitorApp],
  host: {
    class: 'win',
    role: 'dialog',
    tabindex: '-1',
    '[id]': '"win-" + win().id.replace(":", "-")',
    '[attr.aria-labelledby]': '"wt-" + win().id.replace(":", "-")',
    '[attr.data-app]': 'win().app',
    '[class.win--auto]': 'win().auto',
    '[class.win--placed]': 'win().x !== null',
    '[class.win--focused]': 'focused()',
    '[class.win--max]': 'win().max',
    '[class.win--min]': 'win().min',
    '[class.win--opening]': 'win().phase === "opening"',
    '[class.win--closing]': 'win().phase === "closing"',
    '[attr.style]': 'styleAttr()',
    '[attr.aria-hidden]': 'win().min ? "true" : null',
    '(pointerdown)': 'wm.focus(win().id)',
    '(keydown.escape)': 'onEscape($event)',
  },
  template: `
    <div class="win__bar" (pointerdown)="drag($event)" (dblclick)="wm.toggleMax(win().id)">
      <div class="win__controls">
        <button type="button" class="win__btn win__btn--close" (click)="wm.close(win().id)" [attr.aria-label]="os().win.close + ' ' + title()">
          <os-icon name="close" [stroke]="3" />
        </button>
        <button type="button" class="win__btn win__btn--min" (click)="wm.minimize(win().id)" [attr.aria-label]="os().win.minimize + ' ' + title()">
          <os-icon name="min" [stroke]="3" />
        </button>
        <button type="button" class="win__btn win__btn--max" (click)="wm.toggleMax(win().id)" [attr.aria-label]="(win().max ? os().win.restore : os().win.maximize) + ' ' + title()">
          <os-icon name="max" [stroke]="2.6" />
        </button>
      </div>
      <button type="button" class="win__back" (click)="wm.close(win().id)">
        <os-icon name="back" [stroke]="2.4" /> {{ os().win.back }}
      </button>
      <h2 class="win__title" [id]="'wt-' + win().id.replace(':', '-')"
          tabindex="0" [attr.aria-description]="os().win.dragHint" (keydown)="keyMove($event)">
        <os-tile [name]="win().app" /> <span>{{ title() }}</span>
      </h2>
      <span class="win__spacer"></span>
    </div>
    <div class="win__body" [attr.data-app]="win().app">
      @switch (win().app) {
        @case ('about') { <os-about /> }
        @case ('projects') { @defer (on immediate) { <os-projects /> } @placeholder { <div class="win__loading"></div> } }
        @case ('project') { @defer (on immediate) { <os-project [slug]="win().slug!" /> } @placeholder { <div class="win__loading"></div> } }
        @case ('experience') { @defer (on immediate) { <os-experience /> } @placeholder { <div class="win__loading"></div> } }
        @case ('skills') { @defer (on immediate) { <os-skills /> } @placeholder { <div class="win__loading"></div> } }
        @case ('cv') { @defer (on immediate) { <os-cv /> } @placeholder { <div class="win__loading"></div> } }
        @case ('terminal') { @defer (on immediate) { <os-terminal /> } @placeholder { <div class="win__loading"></div> } }
        @case ('mail') { @defer (on immediate) { <os-mail /> } @placeholder { <div class="win__loading"></div> } }
        @case ('monitor') { @defer (on immediate) { <os-monitor /> } @placeholder { <div class="win__loading"></div> } }
      }
    </div>
    <span class="win__resize" (pointerdown)="resize($event)" aria-hidden="true"></span>
  `,
})
export class OsWindow {
  protected readonly wm = inject(WindowManager);
  private readonly i18n = inject(I18n);
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly win = input.required<Win>();
  protected readonly os = this.i18n.os;
  protected readonly def = computed(() => APPS[this.win().app]);
  /** One inline style string (server-safe: no CSSStyleDeclaration.setProperty during prerender). */
  protected readonly styleAttr = computed(() => {
    const w = this.win();
    const d = this.def();
    const parts = [`z-index:${w.z + 10}`, `--w:${d.w}px`, `--h:${d.h}px`];
    if (w.x !== null) parts.push(`inset-inline-start:${w.x}px`);
    if (w.y !== null) parts.push(`top:${w.y}px`);
    if (w.w !== null) parts.push(`width:${w.w}px`);
    if (w.h !== null) parts.push(`height:${w.h}px`);
    if (w.origin) parts.push(`--ox:${Math.round(w.origin.x)}px`, `--oy:${Math.round(w.origin.y)}px`);
    return parts.join(';');
  });
  protected readonly focused = computed(() => this.wm.focusedId() === this.win().id);
  protected readonly title = computed(() => {
    const w = this.win();
    if (w.app === 'project') {
      const p = PROJECTS.find((p) => p.slug === w.slug);
      return p ? this.i18n.t(p.name) : (CASE_STUDIES.find((c) => c.slug === w.slug)?.name ?? this.os().apps.project);
    }
    return this.os().apps[w.app];
  });

  private phone(): boolean {
    return matchMedia(PHONE).matches;
  }

  /** Freezes CSS placement into explicit coordinates, returns them. */
  private freeze(): { x: number; y: number; w: number; h: number } {
    const w = this.win();
    const r = this.el.nativeElement.getBoundingClientRect();
    if (w.x === null || w.max) {
      const g = { x: this.wm.inlineX(r.left, r.width), y: r.top, w: r.width, h: r.height };
      this.wm.place(w.id, g.x, g.y, g.w, g.h);
      return g;
    }
    return { x: w.x, y: w.y!, w: w.w ?? r.width, h: w.h ?? r.height };
  }

  protected drag(e: PointerEvent): void {
    if (e.button !== 0 || this.phone() || (e.target as Element).closest('button')) return;
    const bar = e.currentTarget as HTMLElement;
    const id = this.win().id;
    let start = this.freeze();
    if (this.win().max) {
      // Restore from maximized, keeping the window under the cursor.
      const w = Math.min(this.def().w, innerWidth - 48);
      const h = Math.min(this.def().h, innerHeight - 140);
      const left = Math.max(0, e.clientX - w / 2);
      start = { x: this.wm.inlineX(left, w), y: e.clientY - 16, w, h };
      this.wm.place(id, start.x, start.y, w, h);
    }
    const rtl = this.i18n.dir() === 'rtl';
    const sx = e.clientX;
    const sy = e.clientY;
    let frame = 0;
    let last = e;
    bar.setPointerCapture(e.pointerId);
    this.el.nativeElement.classList.add('win--dragging');
    const move = (ev: PointerEvent) => {
      last = ev;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const dx = last.clientX - sx;
        const nx = start.x + (rtl ? -dx : dx);
        const ny = Math.max(34, Math.min(start.y + last.clientY - sy, innerHeight - 48));
        const clampedX = Math.max(-(start.w - 96), Math.min(nx, innerWidth - 96));
        this.wm.move(id, Math.round(clampedX), Math.round(ny));
        const snap: Snap = last.clientY <= 36 ? 'top' : last.clientX <= 6 ? 'left' : last.clientX >= innerWidth - 6 ? 'right' : null;
        if (snap !== this.wm.snapPreview()) this.wm.snapPreview.set(snap);
      });
    };
    const up = () => {
      cancelAnimationFrame(frame);
      bar.removeEventListener('pointermove', move);
      bar.removeEventListener('pointerup', up);
      bar.removeEventListener('pointercancel', up);
      this.el.nativeElement.classList.remove('win--dragging');
      const snap = this.wm.snapPreview();
      if (snap) {
        this.wm.applySnap(id, snap);
        this.wm.snapPreview.set(null);
      }
    };
    bar.addEventListener('pointermove', move);
    bar.addEventListener('pointerup', up);
    bar.addEventListener('pointercancel', up);
  }

  protected resize(e: PointerEvent): void {
    if (e.button !== 0 || this.phone()) return;
    e.preventDefault();
    const handle = e.currentTarget as HTMLElement;
    const id = this.win().id;
    const start = this.freeze();
    const rtl = this.i18n.dir() === 'rtl';
    const sx = e.clientX;
    const sy = e.clientY;
    let frame = 0;
    let last = e;
    handle.setPointerCapture(e.pointerId);
    this.el.nativeElement.classList.add('win--dragging');
    const move = (ev: PointerEvent) => {
      last = ev;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const dx = last.clientX - sx;
        this.wm.resize(id, Math.round(start.w + (rtl ? -dx : dx)), Math.round(start.h + last.clientY - sy));
      });
    };
    const up = () => {
      cancelAnimationFrame(frame);
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      this.el.nativeElement.classList.remove('win--dragging');
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
  }

  /** Keyboard window moving: arrow keys on the focused title bar. */
  protected keyMove(e: KeyboardEvent): void {
    const keys: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const k = keys[e.key];
    if (!k || this.phone()) return;
    e.preventDefault();
    const g = this.freeze();
    const step = e.shiftKey ? 64 : 16;
    const rtl = this.i18n.dir() === 'rtl';
    this.wm.move(this.win().id, g.x + k[0] * step * (rtl ? -1 : 1), Math.max(34, g.y + k[1] * step));
  }

  protected onEscape(e: Event): void {
    const t = e.target as HTMLElement;
    if (t.closest('input, textarea')) return;
    this.wm.close(this.win().id);
  }
}
