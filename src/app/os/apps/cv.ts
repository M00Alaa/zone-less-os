import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18n } from '../../core/i18n.service';
import { EDUCATION, EXPERIENCE, PROFILE, PROJECTS, SITE, SKILL_GROUPS } from '../../data/profile';
import { Icon } from '../icon';

/** CV.pdf — a document viewer: paper preview built from the same data + the real PDF to download. */
@Component({
  selector: 'os-cv',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  template: `
    <div class="viewer">
      <div class="viewer__bar">
        <span class="viewer__file" dir="ltr">{{ os().cv.file }}</span>
        <a class="btn btn--sm" [href]="site.cvPath" target="_blank" rel="noopener"><os-icon name="external" /> {{ os().cv.openTab }}</a>
        <a class="btn btn--sm btn--primary" [href]="site.cvPath" download><os-icon name="download" /> {{ os().cv.download }}</a>
      </div>
      <div class="viewer__scroll">
        <article class="paper">
          <header class="paper__head">
            <h3>{{ i18n.t(p.name) }}</h3>
            <p class="paper__role">{{ i18n.t(p.role) }}</p>
            <p class="paper__contact" dir="ltr">{{ p.email }} · github.com/M00Alaa · {{ i18n.t(p.location) }} ({{ p.timezone }})</p>
          </header>
          <h4>{{ os().cv.summary }}</h4>
          <p>{{ i18n.t(p.tagline) }}</p>
          <h4>{{ os().cv.experience }}</h4>
          @for (j of jobs; track $index) {
            <div class="paper__job">
              <p class="paper__row"><b>{{ i18n.t(j.role) }} — {{ i18n.t(j.company) }}</b><span>{{ i18n.t(j.period) }}</span></p>
              <p class="paper__muted">{{ i18n.t(j.summary) }}</p>
            </div>
          }
          <h4>{{ os().cv.projects }}</h4>
          <ul class="paper__projects">
            @for (pr of projects; track pr.slug) { <li><b>{{ i18n.t(pr.name) }}</b> — {{ i18n.t(pr.type) }}</li> }
          </ul>
          <h4>{{ os().cv.skills }}</h4>
          @for (g of skills; track $index) {
            <p class="paper__skills"><b>{{ i18n.t(g.title) }}:</b> {{ i18n.t(g.items).join(' · ') }}</p>
          }
          <h4>{{ os().cv.education }}</h4>
          @for (e of education; track $index) {
            <p class="paper__row"><b>{{ i18n.t(e.title) }}</b><span>{{ i18n.t(e.period) }}</span></p>
          }
        </article>
        <p class="viewer__note">{{ os().cv.note }}</p>
      </div>
    </div>
  `,
})
export class CvApp {
  protected readonly i18n = inject(I18n);
  protected readonly os = this.i18n.os;
  protected readonly p = PROFILE;
  protected readonly site = SITE;
  protected readonly jobs = EXPERIENCE;
  protected readonly projects = PROJECTS;
  protected readonly skills = SKILL_GROUPS;
  protected readonly education = EDUCATION;
}
