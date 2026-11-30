import { ChangeDetectionStrategy, Component, DOCUMENT, DestroyRef, afterNextRender, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../core/i18n.service';
import { ThemeService } from '../core/theme.service';
import { SeoService } from '../core/seo.service';
import { localizedPath } from '../core/lang';
import { PROFILE } from '../data/profile';
import { AppId, IconName } from './apps';
import { Icon, Tile } from './icon';
import { OsWindow } from './window';
import { WindowManager } from './window-manager';
import { Toasts } from './toasts';

interface Launcher {
  id: string;
  icon: IconName;
  app?: AppId;
  href?: string;
  external?: boolean;
  /** Shown in the phone dock instead of the home grid. */
  dock?: boolean;
}

@Component({
  selector: 'os-desktop',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Icon, Tile, OsWindow],
  host: { class: 'os', '[class.has-app]': 'hasApp()', '(window:keydown)': 'hotkeys($event)' },
  template: `
    @let o = i18n.os();
    <a class="skip" [href]="i18n.link('/') + '#main'">{{ i18n.ui().header.skip }}</a>
    <div class="wall" aria-hidden="true">
      <i class="wall__blob wall__blob--a"></i><i class="wall__blob wall__blob--b"></i><i class="wall__blob wall__blob--c"></i>
      <div class="wall__grid"></div>
      <p class="wall__mark" dir="ltr"></p>
    </div>

    <header class="menubar">
      <span class="menubar__logo"><os-icon name="logo" [stroke]="2.6" /><b>{{ o.menubar.os }}</b></span>
      <span class="menubar__app">{{ focusedTitle() }}</span>
      <a class="menubar__link menubar__classic" [routerLink]="i18n.link('/classic')" [title]="o.menubar.classicHint">
        <os-icon name="classic" /> {{ o.menubar.classic }}
      </a>
      <span class="menubar__spacer"></span>
      <a class="menubar__btn menubar__lang" [routerLink]="otherLangPath()" (click)="i18n.remember(otherLang())"
         [attr.aria-label]="o.menubar.langAria" [attr.lang]="otherLang()" hreflang="{{ otherLang() }}">
        <os-icon name="globe" /> <span>{{ o.menubar.lang }}</span>
      </a>
      <button type="button" class="menubar__btn" (click)="toggleTheme($event)"
              [attr.aria-label]="theme.theme() === 'dark' ? o.menubar.themeToLight : o.menubar.themeToDark">
        <os-icon [name]="theme.theme() === 'dark' ? 'sun' : 'moon'" />
      </button>
      <time class="menubar__clock">{{ clock() }}</time>
    </header>

    <section class="widget" [attr.aria-label]="i18n.t(profile.name)">
      <p class="widget__time" dir="ltr">{{ clockBig() }}</p>
      <p class="widget__where">{{ o.widget.local }}</p>
      <p class="widget__name">{{ i18n.t(profile.name) }}</p>
      <p class="widget__role">{{ i18n.t(profile.role) }}</p>
      <p class="widget__status"><i></i>{{ o.widget.available }}</p>
    </section>

    <nav class="launcher" [attr.aria-label]="o.menubar.launcherAria">
      <ul role="list">
        @for (l of launchers; track l.id) {
          <li [class.launcher__dock]="l.dock">
            @if (l.app) {
              <button type="button" class="icon" [class.is-running]="wm.runningApps().has(l.app)" (click)="open(l.app, $event)">
                <os-tile [name]="l.icon" /><span class="icon__label">{{ label(l) }}</span>
              </button>
            } @else if (l.external) {
              <a class="icon" [href]="l.href" target="_blank" rel="noopener"><os-tile [name]="l.icon" /><span class="icon__label">{{ label(l) }}</span></a>
            } @else {
              <a class="icon" [routerLink]="i18n.link(l.href!)"><os-tile [name]="l.icon" /><span class="icon__label">{{ label(l) }}</span></a>
            }
          </li>
        }
      </ul>
    </nav>

    <main id="main" tabindex="-1" class="windows" [attr.aria-label]="o.menubar.windowsAria">
      @for (w of wm.windows(); track w.id) {
        <os-window [win]="w" />
      }
    </main>
    <div class="snap" [class.is-on]="wm.snapPreview()" [attr.data-snap]="wm.snapPreview()" aria-hidden="true"></div>

    <nav class="dock" [attr.aria-label]="o.menubar.dockAria">
      <ul role="list">
        @for (a of dockApps; track a) {
          <li [class.dock__desk]="!phoneDock.includes(a)">
            <button type="button" class="dock__item" [class.is-running]="wm.runningApps().has(a)" (click)="open(a, $event)" [attr.aria-label]="o.apps[a]">
              <os-tile [name]="a" /><span class="dock__tip" aria-hidden="true">{{ o.apps[a] }}</span>
            </button>
          </li>
        }
        @for (w of minimized(); track w.id) {
          <li class="dock__desk dock__min">
            <button type="button" class="dock__item" (click)="wm.focus(w.id)" [attr.aria-label]="o.win.restore + ' ' + (w.slug ?? o.apps[w.app])">
              <os-tile [name]="w.app" /><span class="dock__tip" aria-hidden="true">{{ w.slug ?? o.apps[w.app] }}</span>
            </button>
          </li>
        }
      </ul>
    </nav>

    <div class="toasts" aria-live="polite">
      @for (t of toasts.list(); track t.id) {
        <div class="toast" role="status">
          <os-tile [name]="t.icon" />
          <p>{{ o.toast[t.key] }}</p>
          @if (t.action) {
            <button type="button" class="btn btn--sm btn--primary" (click)="open(t.action, $event); toasts.dismiss(t.id)">{{ o.toast.availableCta }}</button>
          }
          <button type="button" class="toast__x" (click)="toasts.dismiss(t.id)" [attr.aria-label]="o.toast.dismiss"><os-icon name="close" [stroke]="2.4" /></button>
        </div>
      }
    </div>
  `,
})
export class Desktop {
  protected readonly i18n = inject(I18n);
  protected readonly wm = inject(WindowManager);
  protected readonly theme = inject(ThemeService);
  protected readonly toasts = inject(Toasts);
  private readonly doc = inject(DOCUMENT);
  protected readonly profile = PROFILE;

  protected readonly launchers: Launcher[] = [
    { id: 'about', icon: 'about', app: 'about' },
    { id: 'projects', icon: 'projects', app: 'projects', dock: true },
    { id: 'experience', icon: 'experience', app: 'experience' },
    { id: 'skills', icon: 'skills', app: 'skills' },
    { id: 'cv', icon: 'cv', app: 'cv', dock: true },
    { id: 'terminal', icon: 'terminal', app: 'terminal', dock: true },
    { id: 'mail', icon: 'mail', app: 'mail', dock: true },
    { id: 'monitor', icon: 'monitor', app: 'monitor' },
    { id: 'classic', icon: 'classic', href: '/classic' },
    { id: 'github', icon: 'github', href: PROFILE.links.github, external: true },
    { id: 'linkedin', icon: 'linkedin', href: PROFILE.links.linkedin, external: true },
  ];
  protected readonly dockApps: AppId[] = ['about', 'projects', 'experience', 'skills', 'cv', 'terminal', 'mail', 'monitor'];
  protected readonly phoneDock: AppId[] = ['projects', 'cv', 'terminal', 'mail'];
  protected readonly hasApp = computed(() => this.wm.visible().some((w) => !w.auto));
  protected readonly minimized = computed(() => this.wm.windows().filter((w) => w.min));
  protected readonly otherLang = computed(() => (this.i18n.lang() === 'ar' ? 'en' : 'ar'));
  protected readonly otherLangPath = computed(() => localizedPath('/', this.otherLang()));
  protected readonly focusedTitle = computed(() => {
    const w = this.wm.focused();
    return w ? this.i18n.os().apps[w.app] : this.i18n.os().menubar.desktop;
  });

  private readonly now = signal<Date | null>(null);
  protected readonly clock = computed(() => this.fmt({ weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }));
  protected readonly clockBig = computed(() => this.fmt({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }));

  constructor() {
    const seo = this.i18n.os().seo.home;
    inject(SeoService).set({ title: seo.title, description: seo.description, path: '/' });
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      this.now.set(new Date());
      const t = setInterval(() => this.now.set(new Date()), 15000);
      destroy.onDestroy(() => clearInterval(t));
      const booting = this.doc.documentElement.classList.contains('is-booting');
      this.toasts.welcome(booting ? 2200 : 900, matchMedia('(min-width: 761px)').matches);
    });
  }

  private fmt(o: Intl.DateTimeFormatOptions): string {
    const d = this.now();
    if (!d) return '--:--';
    const loc = this.i18n.lang() === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB';
    return new Intl.DateTimeFormat(loc, { timeZone: 'Africa/Cairo', ...o }).format(d);
  }

  protected label(l: Launcher): string {
    const f = this.i18n.os().files as Record<string, string>;
    return f[l.id] ?? (l.id === 'github' ? 'GitHub' : 'LinkedIn');
  }

  protected open(app: AppId, e: Event): void {
    this.wm.open(app, { from: e.currentTarget as Element });
  }

  protected toggleTheme(e: MouseEvent): void {
    this.theme.toggle({ x: e.clientX, y: e.clientY });
  }

  protected hotkeys(e: KeyboardEvent): void {
    const t = e.target as HTMLElement;
    if (t.closest('input, textarea, [contenteditable]')) return;
    if (e.key === '`' || e.key === '~' || e.key === 'ذ') {
      e.preventDefault();
      this.wm.open('terminal');
    }
  }
}
