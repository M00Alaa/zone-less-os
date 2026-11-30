import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { NgOptimizedImage, NgTemplateOutlet } from '@angular/common';
import { I18n } from '../../core/i18n.service';
import { CASE_STUDIES, PROJECTS } from '../../data/profile';
import { Icon } from '../icon';

/** One project. Broken/offline sites have no `url` in profile.ts, so no link is shown. */
@Component({
  selector: 'os-project',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgOptimizedImage, NgTemplateOutlet, Icon],
  template: `
    @if (study() && !project()) {
      <article class="proj">
        <header class="proj__head">
          <div>
            <p class="proj__type">{{ i18n.t(study()!.kicker) }}</p>
            <h3 class="proj__name">{{ study()!.name }}</h3>
          </div>
        </header>
        <ng-container *ngTemplateOutlet="caseTpl" />
      </article>
    }
    @if (project(); as p) {
      <article class="proj">
        <header class="proj__head">
          <div>
            <p class="proj__type">{{ i18n.t(p.type) }}</p>
            <h3 class="proj__name">{{ i18n.t(p.name) }}</h3>
          </div>
          @if (p.url) {
            <a class="btn btn--primary" [href]="p.url" target="_blank" rel="noopener">
              {{ os().project.visit }} <span dir="ltr">{{ p.urlLabel }}</span> <os-icon name="external" />
            </a>
          }
        </header>
        @if (p.image) {
          <div class="proj__shot">
            <img [ngSrc]="p.image" width="1280" height="715" sizes="(max-width: 760px) 100vw, 780px" [ngSrcset]="'640w, 1280w, 1920w'" [alt]="i18n.t(p.name) + ' — ' + i18n.t(p.type)" />
          </div>
        }
        <p class="proj__summary">{{ i18n.t(p.summary) }}</p>
        <h4>{{ os().project.highlights }}</h4>
        <ul class="ticks">
          @for (b of i18n.t(p.bullets); track $index) { <li>{{ b }}</li> }
        </ul>
        <h4>{{ os().project.stack }}</h4>
        <ul class="chips" role="list" dir="ltr">
          @for (s of p.stack; track s) { <li>{{ s }}</li> }
        </ul>
        <ng-container *ngTemplateOutlet="caseTpl" />
      </article>
    }
    <ng-template #caseTpl>
        @if (study(); as c) {
          <section class="proj__case">
            <p class="eyebrow">{{ os().project.caseStudy }}</p>
            <p class="proj__intro">{{ i18n.t(c.intro) }}</p>
            <dl class="facts">
              @for (f of c.facts; track $index) { <div><dt>{{ i18n.t(f.label) }}</dt><dd>{{ i18n.t(f.value) }}</dd></div> }
            </dl>
            <h4>{{ os().project.context }}</h4>
            <p>{{ i18n.t(c.context) }}</p>
            <h4>{{ os().project.built }}</h4>
            <ul class="ticks">@for (b of i18n.t(c.built); track $index) { <li>{{ b }}</li> }</ul>
            <h4>{{ os().project.how }}</h4>
            <ul class="ticks">@for (b of i18n.t(c.engineering); track $index) { <li>{{ b }}</li> }</ul>
            @if (c.privacyNote) { <p class="note">{{ i18n.t(c.privacyNote) }}</p> }
            @if (shots(c).length) {
              <h4>{{ os().project.screens }}</h4>
              <div class="proj__screens">
                @for (s of shots(c); track s.image) {
                  <figure>
                    <img [ngSrc]="s.image!" width="640" height="357" sizes="(max-width: 760px) 90vw, 380px" [ngSrcset]="'640w, 1280w'" [alt]="i18n.t(s.label)" />
                    <figcaption>{{ i18n.t(s.label) }}</figcaption>
                  </figure>
                }
              </div>
            }
          </section>
        }
    </ng-template>
  `,
})
export class ProjectApp {
  protected readonly i18n = inject(I18n);
  protected readonly os = this.i18n.os;
  readonly slug = input.required<string>();
  protected readonly project = computed(() => PROJECTS.find((p) => p.slug === this.slug()));
  protected readonly study = computed(() => CASE_STUDIES.find((c) => c.slug === this.slug()));
  protected shots(c: (typeof CASE_STUDIES)[number]) {
    return c.screens.filter((s) => s.image && s.image !== this.project()?.image);
  }
}
