import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18n } from '../../core/i18n.service';
import { PROFILE } from '../../data/profile';
import { ContactForm } from '../../shared/contact-form';
import { Icon } from '../icon';

@Component({
  selector: 'os-mail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ContactForm, Icon],
  template: `
    <div class="mail">
      <p class="mail__to"><span>{{ os().mail.to }}:</span> <b>{{ i18n.t(p.name) }}</b> <span dir="ltr" class="muted">&lt;{{ p.email }}&gt;</span></p>
      <app-contact-form prefix="mail-" />
      <div class="mail__direct">
        <p class="muted">{{ os().mail.direct }}</p>
        <ul class="links" role="list">
          <li><a [href]="'mailto:' + p.email"><os-icon name="mail" /> <span dir="ltr">{{ p.email }}</span></a></li>
          <li><a [href]="p.links.linkedin" target="_blank" rel="noopener"><os-icon name="linkedin" /> LinkedIn</a></li>
          <li><a [href]="p.links.github" target="_blank" rel="noopener"><os-icon name="github" /> GitHub</a></li>
          <li><a [href]="p.links.x" target="_blank" rel="noopener"><os-icon name="x" /> <span dir="ltr">{{ p.links.xHandle }}</span></a></li>
        </ul>
      </div>
    </div>
  `,
})
export class MailApp {
  protected readonly i18n = inject(I18n);
  protected readonly os = this.i18n.os;
  protected readonly p = PROFILE;
}
