import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18n } from '../../core/i18n.service';
import { EDUCATION, EXPERIENCE } from '../../data/profile';
import { WindowManager } from '../window-manager';

/** Experience.log — the work history as a commit-log style timeline. */
@Component({
  selector: 'os-experience',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ol class="log">
      @for (j of jobs; track $index) {
        <li class="log__item" [class.log__item--now]="$first">
          <span class="log__dot" aria-hidden="true"></span>
          <p class="log__period">{{ i18n.t(j.period) }} · {{ i18n.t(j.where) }}</p>
          <h3 class="log__role">{{ i18n.t(j.role) }} <span>@ {{ i18n.t(j.company) }}</span></h3>
          <p>{{ i18n.t(j.summary) }}</p>
          @if (i18n.t(j.bullets).length) {
            <ul class="ticks">@for (b of i18n.t(j.bullets); track $index) { <li>{{ b }}</li> }</ul>
          }
          <ul class="chips" role="list" dir="ltr">@for (s of j.stack; track s) { <li>{{ s }}</li> }</ul>
          @if (j.links?.length) {
            <p class="log__links">
              @for (l of j.links!; track l.href) {
                <button type="button" class="btn btn--sm" (click)="openCase(l.href, $event)">{{ i18n.t(l.label) }}</button>
              }
            </p>
          }
        </li>
      }
    </ol>
    <h3 class="sub">{{ os().cv.education }}</h3>
    <ul class="edu">
      @for (e of education; track $index) {
        <li><b>{{ i18n.t(e.title) }}</b><span>{{ i18n.t(e.period) }} · {{ i18n.t(e.note) }}</span></li>
      }
    </ul>
  `,
})
export class ExperienceApp {
  protected readonly i18n = inject(I18n);
  private readonly wm = inject(WindowManager);
  protected readonly os = this.i18n.os;
  protected readonly jobs = EXPERIENCE;
  protected readonly education = EDUCATION;
  protected openCase(href: string, e: Event): void {
    this.wm.open('project', { slug: href.split('/').pop()!, from: e.currentTarget as Element });
  }
}
