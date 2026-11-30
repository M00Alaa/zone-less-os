import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Meta } from '@angular/platform-browser';
import { I18n } from '../core/i18n.service';
import { SeoService } from '../core/seo.service';

@Component({
  selector: 'app-not-found',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  host: { class: 'panic' },
  template: `
    <main class="panic__box">
      <p class="panic__code" dir="ltr">ERR_ROUTE_NOT_FOUND · 0x404</p>
      <h1>{{ i18n.os().notFound.title }}</h1>
      <p>{{ i18n.os().notFound.lead }}</p>
      <a class="btn btn--primary" [routerLink]="i18n.link('/')">{{ i18n.os().notFound.home }}</a>
    </main>
  `,
})
export class NotFoundPage {
  protected readonly i18n = inject(I18n);
  constructor() {
    const s = this.i18n.ui().seo.notFound;
    inject(SeoService).set({ title: s.title, description: s.description, path: '/404' });
    inject(Meta).updateTag({ name: 'robots', content: 'noindex' });
  }
}
