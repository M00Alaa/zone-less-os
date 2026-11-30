import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import { I18n } from '../core/i18n.service';
import { ThemeService } from '../core/theme.service';
import { SeoService } from '../core/seo.service';
import { localizedPath } from '../core/lang';
import { ARCHIVE, EDUCATION, EXPERIENCE, PROFILE, PROJECTS, SITE, SKILL_GROUPS, SKILLS_SECONDARY, STATS } from '../data/profile';
import { Icon } from '../os/icon';
import { ContactForm } from '../shared/contact-form';

/** Fast, prerendered one-page résumé for recruiters (no boot, no windows). */
@Component({
  selector: 'app-classic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgOptimizedImage, RouterLink, Icon, ContactForm],
  host: { class: 'classic' },
  template: `
    @let o = i18n.os();
    <a class="skip" [href]="here() + '#c-main'">{{ o.classic.skip }}</a>
    <header class="c-top">
      <a class="c-top__brand" [routerLink]="i18n.link('/')"><os-icon name="logo" [stroke]="2.6" /> zone-less OS</a>
      <nav class="c-top__nav" [attr.aria-label]="i18n.ui().header.navAria">
        <a [href]="here() + '#projects'">{{ o.classic.projects }}</a>
        <a [href]="here() + '#experience'">{{ o.classic.experience }}</a>
        <a [href]="here() + '#skills'">{{ o.classic.skills }}</a>
        <a [href]="here() + '#contact'">{{ o.classic.contact }}</a>
      </nav>
      <span class="c-top__tools">
        <a class="menubar__btn" [routerLink]="otherLangPath()" (click)="i18n.remember(otherLang())" [attr.aria-label]="o.menubar.langAria" [attr.lang]="otherLang()">
          <os-icon name="globe" /> {{ o.menubar.lang }}
        </a>
        <button type="button" class="menubar__btn" (click)="theme.toggle({ x: $event.clientX, y: $event.clientY })"
                [attr.aria-label]="theme.theme() === 'dark' ? o.menubar.themeToLight : o.menubar.themeToDark">
          <os-icon [name]="theme.theme() === 'dark' ? 'sun' : 'moon'" />
        </button>
        <a class="btn btn--sm btn--primary" [routerLink]="i18n.link('/')">{{ o.classic.backToOs }}</a>
      </span>
    </header>

    <main id="c-main" tabindex="-1" class="c-main">
      <section class="c-hero">
        <img [ngSrc]="p.photo" width="480" height="600" priority sizes="160px" [ngSrcset]="'480w'" [alt]="i18n.t(p.name)" class="c-hero__photo" />
        <div>
          <p class="widget__status"><i></i>{{ o.widget.available }}</p>
          <h1>{{ i18n.t(p.name) }}</h1>
          <p class="c-hero__role">{{ i18n.t(p.role) }} · {{ i18n.t(p.location) }} (<span dir="ltr">{{ p.timezone }}</span>)</p>
          <p class="c-hero__lead">{{ i18n.t(p.tagline) }}</p>
          <p class="c-hero__cta">
            <a class="btn btn--primary" [href]="site.cvPath" download><os-icon name="download" /> {{ o.classic.downloadCv }}</a>
            <a class="btn" [href]="'mailto:' + p.email"><os-icon name="mail" /> <span dir="ltr">{{ p.email }}</span></a>
            <a class="btn" [href]="p.links.linkedin" target="_blank" rel="noopener"><os-icon name="linkedin" /> LinkedIn</a>
            <a class="btn" [href]="p.links.github" target="_blank" rel="noopener"><os-icon name="github" /> GitHub</a>
          </p>
        </div>
      </section>
      <ul class="c-stats" role="list">
        @for (s of stats; track s.value) { <li><b>{{ s.value }}{{ s.suffix }}</b><span>{{ i18n.t(s.label) }}</span></li> }
      </ul>

      <section id="projects" class="c-sec">
        <h2>{{ o.classic.projects }}</h2>
        <div class="c-projects">
          @for (pr of projects; track pr.slug) {
            <article class="c-proj">
              @if (pr.image) {
                <img [ngSrc]="pr.image" width="640" height="357" sizes="(max-width: 760px) 92vw, 420px" [ngSrcset]="'640w, 1280w'" [alt]="i18n.t(pr.name)" />
              } @else {
                <div class="c-proj__ph" [attr.data-accent]="pr.accent" aria-hidden="true">{{ i18n.t(pr.name) }}</div>
              }
              <div class="c-proj__body">
                <p class="c-proj__type">{{ i18n.t(pr.type) }}</p>
                <h3>{{ i18n.t(pr.name) }}</h3>
                <p>{{ i18n.t(pr.summary) }}</p>
                <ul class="chips" role="list" dir="ltr">@for (s of pr.stack; track s) { <li>{{ s }}</li> }</ul>
                @if (pr.url) {
                  <a class="c-link" [href]="pr.url" target="_blank" rel="noopener"><span dir="ltr">{{ pr.urlLabel }}</span> <os-icon name="external" /></a>
                }
              </div>
            </article>
          }
        </div>
        <h3 class="c-sub">{{ o.classic.archive }}</h3>
        <ul class="archive" role="list">
          @for (a of archive; track a.name) {
            <li class="archive__row">
              <span class="archive__name">
                @if (a.url) { <a [href]="a.url" target="_blank" rel="noopener">{{ a.name }}</a> } @else { {{ a.name }} }
              </span>
              <span class="archive__note">{{ i18n.t(a.note) }}</span>
              <span class="archive__stack" dir="ltr">{{ a.stack }}</span>
            </li>
          }
        </ul>
      </section>

      <section id="experience" class="c-sec">
        <h2>{{ o.classic.experience }}</h2>
        <ol class="log">
          @for (j of jobs; track $index) {
            <li class="log__item" [class.log__item--now]="$first">
              <span class="log__dot" aria-hidden="true"></span>
              <p class="log__period">{{ i18n.t(j.period) }} · {{ i18n.t(j.where) }}</p>
              <h3 class="log__role">{{ i18n.t(j.role) }} <span>@ {{ i18n.t(j.company) }}</span></h3>
              <p>{{ i18n.t(j.summary) }}</p>
              @if (i18n.t(j.bullets).length) { <ul class="ticks">@for (b of i18n.t(j.bullets); track $index) { <li>{{ b }}</li> }</ul> }
            </li>
          }
        </ol>
        <h3 class="c-sub">{{ o.classic.education }}</h3>
        <ul class="edu">
          @for (e of education; track $index) { <li><b>{{ i18n.t(e.title) }}</b><span>{{ i18n.t(e.period) }} · {{ i18n.t(e.note) }}</span></li> }
        </ul>
      </section>

      <section id="skills" class="c-sec">
        <h2>{{ o.classic.skills }}</h2>
        <div class="c-skills">
          @for (g of skills; track $index) {
            <div><h3>{{ i18n.t(g.title) }}</h3><ul class="chips" role="list">@for (s of i18n.t(g.items); track s) { <li>{{ s }}</li> }</ul></div>
          }
          <div><h3>{{ i18n.t(secondary.title) }}</h3><ul class="chips" role="list">@for (s of i18n.t(secondary.items); track s) { <li>{{ s }}</li> }</ul></div>
        </div>
      </section>

      <section id="contact" class="c-sec c-contact">
        <div>
          <h2>{{ o.classic.contact }}</h2>
          <p class="c-hero__lead">{{ i18n.ui().contact.lead }}</p>
          <ul class="links" role="list">
            <li><a [href]="'mailto:' + p.email"><os-icon name="mail" /> <span dir="ltr">{{ p.email }}</span></a></li>
            <li><a [href]="p.links.linkedin" target="_blank" rel="noopener"><os-icon name="linkedin" /> LinkedIn</a></li>
            <li><a [href]="p.links.github" target="_blank" rel="noopener"><os-icon name="github" /> GitHub</a></li>
            <li><a [href]="p.links.x" target="_blank" rel="noopener"><os-icon name="x" /> <span dir="ltr">{{ p.links.xHandle }}</span></a></li>
          </ul>
        </div>
        <app-contact-form prefix="c-" />
      </section>
    </main>
    <footer class="c-foot"><p dir="ltr">© {{ year }} Mohamed Alaa · Angular {{ '22' }} · zoneless · signals · prerendered SSR</p></footer>
  `,
})
export class ClassicPage {
  protected readonly i18n = inject(I18n);
  protected readonly theme = inject(ThemeService);
  protected readonly p = PROFILE;
  protected readonly site = SITE;
  protected readonly stats = STATS;
  protected readonly projects = PROJECTS;
  protected readonly archive = ARCHIVE;
  protected readonly jobs = EXPERIENCE;
  protected readonly education = EDUCATION;
  protected readonly skills = SKILL_GROUPS;
  protected readonly secondary = SKILLS_SECONDARY;
  protected readonly year = 2026;
  protected readonly here = computed(() => this.i18n.link('/classic'));
  protected readonly otherLang = computed(() => (this.i18n.lang() === 'ar' ? 'en' : 'ar'));
  protected readonly otherLangPath = computed(() => localizedPath('/classic', this.otherLang()));

  constructor() {
    const seo = this.i18n.os().seo.classic;
    inject(SeoService).set({ title: seo.title, description: seo.description, path: '/classic' });
  }
}
