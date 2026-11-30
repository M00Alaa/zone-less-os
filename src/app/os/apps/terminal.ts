import { ChangeDetectionStrategy, Component, ElementRef, Injectable, VERSION, afterRenderEffect, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { I18n } from '../../core/i18n.service';
import { ThemeService } from '../../core/theme.service';
import { Lang, localizedPath, neutralPath } from '../../core/lang';
import { PROFILE, PROJECTS, SITE, CASE_STUDIES } from '../../data/profile';
import { WindowManager } from '../window-manager';
import { AppId } from '../apps';

type Kind = 'in' | 'out' | 'ok' | 'err' | 'dim' | 'accent';
interface Line {
  kind: Kind;
  text: string;
}

/** Terminal scrollback lives in a root service so it survives the EN ⇄ AR switch. */
@Injectable({ providedIn: 'root' })
export class TerminalState {
  readonly lines = signal<Line[]>([]);
  readonly history: string[] = [];
  started = false;
}

const APP_WORDS: Record<string, AppId> = {
  about: 'about', whoami: 'about', 'نبذة': 'about', 'من': 'about',
  projects: 'projects', 'مشاريع': 'projects', 'المشاريع': 'projects',
  experience: 'experience', 'خبرات': 'experience', 'الخبرات': 'experience',
  skills: 'skills', 'مهارات': 'skills', 'المهارات': 'skills',
  cv: 'cv', resume: 'cv', 'سيرة': 'cv', 'السيرة': 'cv',
  contact: 'mail', hire: 'mail', mail: 'mail', 'تواصل': 'mail', 'بريد': 'mail',
  monitor: 'monitor', top: 'monitor', 'مراقب': 'monitor',
};

@Component({
  selector: 'os-terminal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'term', '(click)': 'focusInput()' },
  template: `
    <div class="term__out" #out role="log" aria-live="polite">
      @for (l of state.lines(); track $index) {
        <p class="term__line term__line--{{ l.kind }}" dir="auto">@if (l.kind === 'in') {<span class="term__ps" dir="ltr">mohamed@zone-less:~$ </span>}{{ l.text }}</p>
      }
    </div>
    <form class="term__row" (submit)="run($event)">
      <label class="term__ps" for="term-input" dir="ltr">mohamed@zone-less:~$</label>
      <input #input id="term-input" class="term__input" dir="auto" autocomplete="off" autocapitalize="off" spellcheck="false"
 (input)="value.set($any($event.target).value)" (keydown)="keys($event)" enterkeyhint="send" />
    </form>
  `,
})
export class TerminalApp {
  protected readonly state = inject(TerminalState);
  private readonly i18n = inject(I18n);
  private readonly wm = inject(WindowManager);
  private readonly theme = inject(ThemeService);
  private readonly router = inject(Router);
  private readonly out = viewChild.required<ElementRef<HTMLElement>>('out');
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');
  protected readonly value = signal('');
  private cursor = -1;

  constructor() {
    if (!this.state.started) {
      this.state.started = true;
      this.print('accent', 'zone-less OS terminal — zsh-ish, zone-free');
      this.print('dim', this.t('Type `help` to see what I can do. Try `ng serve mohamed`.', 'اكتب `مساعدة` لعرض الأوامر. جرّب `ng serve mohamed`.'));
    }
    afterRenderEffect(() => {
      this.state.lines();
      const el = this.out().nativeElement;
      el.scrollTop = el.scrollHeight;
    });
    afterRenderEffect(() => this.input().nativeElement.focus({ preventScroll: true }));
  }

  /** Writes both the signal and the DOM (the input is uncontrolled to avoid stale [value] diffs). */
  private setValue(v: string): void {
    this.value.set(v);
    this.input().nativeElement.value = v;
  }

  private t(en: string, ar: string): string {
    return this.i18n.lang() === 'ar' ? ar : en;
  }

  private print(kind: Kind, text: string): void {
    this.state.lines.update((l) => [...l, { kind, text }]);
  }

  protected focusInput(): void {
    if (!getSelection()?.toString()) this.input().nativeElement.focus({ preventScroll: true });
  }

  protected keys(e: KeyboardEvent): void {
    const h = this.state.history;
    if (e.key === 'ArrowUp' && h.length) {
      e.preventDefault();
      this.cursor = this.cursor < 0 ? h.length - 1 : Math.max(0, this.cursor - 1);
      this.setValue(h[this.cursor]);
    } else if (e.key === 'ArrowDown' && this.cursor >= 0) {
      e.preventDefault();
      this.cursor = this.cursor + 1 >= h.length ? -1 : this.cursor + 1;
      this.setValue(this.cursor < 0 ? '' : h[this.cursor]);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const v = this.input().nativeElement.value;
      const words = ['help', 'whoami', 'projects', 'open ', 'experience', 'skills', 'cv', 'contact', 'monitor', 'ng serve mohamed', 'ng version', 'lang ar', 'lang en', 'theme light', 'theme dark', 'classic', 'social', 'date', 'clear', ...PROJECTS.map((p) => 'open ' + p.slug)];
      const hit = words.find((w) => w.startsWith(v) && w !== v);
      if (hit && v) this.setValue(hit);
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      this.state.lines.set([]);
    }
  }

  protected run(e: Event): void {
    e.preventDefault();
    const raw = this.input().nativeElement.value.trim();
    this.setValue('');
    this.cursor = -1;
    this.print('in', raw);
    if (!raw) return;
    this.state.history.push(raw);
    this.exec(raw);
  }

  private exec(raw: string): void {
    const cmd = raw.toLowerCase().replace(/\s+/g, ' ');
    const [head, ...rest] = cmd.split(' ');
    const arg = rest.join(' ');

    if (['help', 'مساعدة', '?', 'man'].includes(head)) return this.help();
    if (['clear', 'cls', 'مسح'].includes(head)) return this.state.lines.set([]);
    if (cmd.startsWith('ng serve')) return this.serve();
    if (cmd === 'ng version' || cmd === 'ng v' || cmd === 'ng --version') return this.ngVersion();
    if (['lang', 'لغة', 'اللغة'].includes(head)) return this.lang(arg);
    if (['theme', 'ثيم', 'وضع'].includes(head)) return this.setTheme(arg);
    if (['classic', 'كلاسيك'].includes(head)) {
      this.print('ok', '→ /classic');
      void this.router.navigateByUrl(this.i18n.link('/classic'));
      return;
    }
    if (['social', 'links', 'روابط'].includes(head)) {
      this.print('out', `LinkedIn  ${PROFILE.links.linkedin}`);
      this.print('out', `GitHub    ${PROFILE.links.github}`);
      this.print('out', `X         ${PROFILE.links.x}`);
      this.print('out', `Email     ${PROFILE.email}`);
      return;
    }
    if (['date', 'time', 'تاريخ', 'الوقت'].includes(head)) {
      const s = new Date().toLocaleString(this.i18n.lang() === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { timeZone: 'Africa/Cairo', dateStyle: 'full', timeStyle: 'short' });
      return this.print('out', `${s} — ${this.t('Cairo', 'القاهرة')} (UTC+2)`);
    }
    if (head === 'echo') return this.print('out', raw.slice(5));
    if (head === 'sudo') {
      if (arg.includes('hire')) {
        this.print('ok', this.t('[sudo] permission granted. Opening Mail…', '[sudo] تم منح الصلاحية. جارٍ فتح البريد…'));
        return this.wm.open('mail');
      }
      return this.print('err', this.t('mohamed is not in the sudoers file. This incident will be reported. 😄', 'محمد ليس ضمن ملف sudoers. سيتم الإبلاغ عن هذه الحادثة. 😄'));
    }
    if (head === 'rm') return this.print('err', this.t('rm: refusing to delete a portfolio that ships.', 'rm: لن أحذف معرض أعمال يعمل في الإنتاج.'));
    if (head === 'zone.js' || cmd.includes('zone')) return this.print('ok', this.t('zone.js: not found ✓ (by design — Angular 22 zoneless + Signals)', 'zone.js: غير موجود ✓ (عن قصد — Angular 22 بدون zone + Signals)'));
    if (head === 'ls' && (!arg || arg.startsWith('projects'))) return this.listProjects();
    if (['open', 'افتح', 'cat'].includes(head)) return this.open(arg);
    if ((head === 'whoami' || cmd === 'من أنا') ) return this.whoami();
    if (head === 'projects' || head === 'مشاريع' || head === 'المشاريع') {
      this.listProjects();
      return this.wm.open('projects');
    }
    const app = APP_WORDS[head];
    if (app) {
      this.print('ok', `→ ${this.i18n.os().apps[app]}`);
      return this.wm.open(app);
    }
    this.print('err', this.t(`command not found: ${head}. Type \`help\`.`, `الأمر غير موجود: ${head}. اكتب \`مساعدة\`.`));
  }

  private help(): void {
    const rows: [string, string, string][] = [
      ['whoami', 'من أنا', this.t('who is Mohamed', 'مين محمد')],
      ['projects', 'مشاريع', this.t('list + open the 9 projects', 'عرض وفتح المشاريع التسعة')],
      ['open <slug>', 'افتح <slug>', this.t('open a project, e.g. open vult', 'فتح مشروع، مثلًا افتح vult')],
      ['experience', 'خبرات', this.t('work history', 'الخبرات العملية')],
      ['skills', 'مهارات', this.t('skills.json', 'المهارات')],
      ['cv', 'سيرة', this.t('open the CV app', 'فتح السيرة الذاتية')],
      ['contact | hire', 'تواصل', this.t('open Mail', 'فتح البريد')],
      ['ng serve mohamed', 'ng serve mohamed', this.t('start the developer', 'تشغيل المطوّر')],
      ['lang ar | lang en', 'لغة عربي | لغة إنجليزي', this.t('switch system language', 'تغيير لغة النظام')],
      ['theme light | dark', 'ثيم فاتح | غامق', this.t('day mode / night shift', 'الوضع النهاري / الليلي')],
      ['classic', 'كلاسيك', this.t('fast one-page résumé', 'سيرة سريعة في صفحة واحدة')],
      ['monitor · social · date · clear', 'مراقب · روابط · تاريخ · مسح', this.t('misc', 'أوامر أخرى')],
    ];
    const ar = this.i18n.lang() === 'ar';
    for (const [en, a, d] of rows) this.print('out', ar ? `${a}  —  ${d}` : `${en.padEnd(32, ' ')} ${d}`);
  }

  private whoami(): void {
    this.print('accent', `${this.i18n.t(PROFILE.name)} — ${this.i18n.t(PROFILE.role)}`);
    this.print('out', this.i18n.t(PROFILE.tagline));
  }

  private listProjects(): void {
    for (const p of PROJECTS) this.print('out', `${p.slug.padEnd(18, ' ')} ${this.i18n.t(p.type)}`);
    this.print('dim', this.t('→ open <slug>', '→ افتح <slug>'));
  }

  private open(arg: string): void {
    const slug = arg.trim();
    if (PROJECTS.some((p) => p.slug === slug) || CASE_STUDIES.some((c) => c.slug === slug)) {
      this.print('ok', `→ ${slug}`);
      return this.wm.open('project', { slug });
    }
    const app = APP_WORDS[slug.replace(/\.(md|pdf|json|log|eml)$/, '')];
    if (app) return this.wm.open(app);
    this.print('err', this.t(`open: no such project: ${slug || '(empty)'}. Try \`projects\`.`, `افتح: لا يوجد مشروع بهذا الاسم: ${slug || '(فارغ)'}. جرّب \`مشاريع\`.`));
  }

  private serve(): void {
    const steps: [number, Kind, string][] = [
      [0, 'dim', '❯ Building…'],
      [260, 'ok', '✔ Browser application bundle generation complete.'],
      [480, 'ok', '✔ zone.js … not found (zoneless). Change detection → signals.'],
      [700, 'out', `  Angular ${VERSION.full} · TypeScript · RxJS · Signals · SSR`],
      [920, 'accent', `➜  Local:   ${SITE.url}/`],
      [1100, 'ok', this.t('✔ mohamed is up — available immediately for remote roles.', '✔ محمد شغّال — متاح فورًا للعمل عن بُعد.')],
    ];
    for (const [d, k, s] of steps) setTimeout(() => this.print(k, s), d);
    setTimeout(() => this.wm.open('about'), 1250);
  }

  private ngVersion(): void {
    this.print('accent', '╭───────────────────────────────────────────╮');
    this.print('accent', '│   ▲  Angular CLI  ·  zone-less OS edition  │');
    this.print('accent', '╰───────────────────────────────────────────╯');
    this.print('out', `Angular: ${VERSION.full}   zone.js: —   change detection: zoneless`);
    this.print('out', this.t('Experience: Angular 12 → latest, 3+ years in production.', 'الخبرة: من Angular 12 حتى أحدث إصدار، أكثر من 3 سنوات في الإنتاج.'));
  }

  private lang(arg: string): void {
    const to: Lang | null = /^(ar|arabic|عربي|العربية)$/.test(arg) ? 'ar' : /^(en|english|إنجليزي|انجليزي|الإنجليزية)$/.test(arg) ? 'en' : null;
    if (!to) return this.print('err', this.t('usage: lang ar | lang en', 'الاستخدام: لغة عربي | لغة إنجليزي'));
    if (to === this.i18n.lang()) return this.print('dim', this.t('already in English.', 'النظام بالعربية بالفعل.'));
    this.print('ok', to === 'ar' ? '✔ system language → العربية (RTL)' : '✔ لغة النظام ← English (LTR)');
    this.i18n.remember(to);
    setTimeout(() => void this.router.navigateByUrl(localizedPath(neutralPath(this.router.url), to)), 250);
  }

  private setTheme(arg: string): void {
    const want = /light|day|فاتح|نهار/.test(arg) ? 'light' : /dark|night|غامق|ليل/.test(arg) ? 'dark' : null;
    if (!want) return this.print('err', this.t('usage: theme light | theme dark', 'الاستخدام: ثيم فاتح | ثيم غامق'));
    if (want !== this.theme.theme()) this.theme.toggle();
    this.print('ok', `✔ theme → ${want}`);
  }
}
