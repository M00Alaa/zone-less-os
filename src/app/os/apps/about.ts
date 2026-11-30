import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { I18n } from '../../core/i18n.service';
import { PROFILE, STATS } from '../../data/profile';
import { WindowManager } from '../window-manager';
import { Icon } from '../icon';

@Component({
  selector: 'os-about',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgOptimizedImage, Icon],
  template: `
    <div class="about">
      <div class="about__photo">
        <img [ngSrc]="profile.photo" width="480" height="600" priority sizes="(max-width: 760px) 40vw, 220px"
             [ngSrcset]="'480w, 960w'" [alt]="i18n.t(profile.name)" />
        <span class="about__status"><i></i>{{ os().widget.available }}</span>
      </div>
      <div class="about__text">
        <p class="about__code" dir="ltr"><span class="tk-k">const</span> dev = <span class="tk-f">signal</span>(<span class="tk-s">'{{ i18n.t(profile.name) }}'</span>);</p>
        <h1 class="about__h1"><span class="about__hi">{{ os().about.hi }}</span> <span class="grad">{{ i18n.t(profile.name) }}</span></h1>
        <p class="about__role">{{ i18n.t(profile.role) }}</p>
        <p class="about__lead">{{ i18n.t(profile.tagline) }}</p>
        <ul class="about__stats">
          @for (s of stats; track s.value) {
            <li><b>{{ s.value }}{{ s.suffix }}</b><span>{{ i18n.t(s.label) }}</span></li>
          }
        </ul>
        <div class="about__actions">
          <button type="button" class="btn btn--primary" (click)="wm.open('projects', { from: $any($event.currentTarget) })">
            <os-icon name="projects" /> {{ os().about.open }}
          </button>
          <button type="button" class="btn" (click)="wm.open('cv', { from: $any($event.currentTarget) })"><os-icon name="cv" /> {{ os().about.cv }}</button>
          <button type="button" class="btn" (click)="wm.open('mail', { from: $any($event.currentTarget) })"><os-icon name="mail" /> {{ os().about.hire }}</button>
        </div>
        <p class="about__tip">{{ os().about.tip }} <code dir="ltr">ng serve mohamed</code> · <em>{{ i18n.t(profile.joke) }}</em></p>
      </div>
    </div>
  `,
})
export class AboutApp {
  protected readonly i18n = inject(I18n);
  protected readonly wm = inject(WindowManager);
  protected readonly os = this.i18n.os;
  protected readonly profile = PROFILE;
  protected readonly stats = STATS;
}
