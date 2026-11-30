import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18n } from '../../core/i18n.service';
import { SKILL_GROUPS, SKILLS_SECONDARY } from '../../data/profile';

/** skills.json — the skill groups rendered as a syntax-highlighted JSON document. */
@Component({
  selector: 'os-skills',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="json" role="document">
      <span class="json__b">{{ '{' }}</span>
      @for (g of groups; track $index; let last = $last) {
        <div class="json__group">
          <h3 class="json__key"><span class="q">"</span>{{ i18n.t(g.title) }}<span class="q">"</span><span class="p">: [</span></h3>
          <ul class="json__list" role="list">
            @for (s of i18n.t(g.items); track s; let l = $last) {
              <li><span class="json__str">"{{ s }}"</span>@if (!l) {<span class="p">,</span>}</li>
            }
          </ul>
          <span class="p">]{{ last ? '' : ',' }}</span>
        </div>
      }
      <span class="json__b">{{ '}' }}</span>
    </div>
    <div class="json__aside">
      <h3>// {{ i18n.t(secondary.title) }}</h3>
      <ul class="chips" role="list">@for (s of i18n.t(secondary.items); track s) { <li>{{ s }}</li> }</ul>
      @if (secondary.note) { <p class="note">{{ i18n.t(secondary.note) }}</p> }
    </div>
  `,
})
export class SkillsApp {
  protected readonly i18n = inject(I18n);
  protected readonly groups = SKILL_GROUPS;
  protected readonly secondary = SKILLS_SECONDARY;
}
