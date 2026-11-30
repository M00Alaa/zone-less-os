import { ChangeDetectionStrategy, Component, PLATFORM_ID, inject, input, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { I18n } from '../core/i18n.service';
import { PROFILE, SITE } from '../data/profile';

type Status = 'idle' | 'sending' | 'sent' | 'error';

/**
 * Contact form delivered by Web3Forms to Mohamed's inbox (config in data/site.config.json;
 * the access key is public by design). On failure the visitor gets a pre-filled mailto link.
 */
@Component({
  selector: 'app-contact-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    @let ui = i.ui().contact;
    @let id = prefix();
    <form class="cform" #f="ngForm" (ngSubmit)="submit(f)" novalidate>
      <div class="field">
        <label [for]="id + 'name'">{{ ui.name }}</label>
        <input [id]="id + 'name'" name="name" type="text" autocomplete="name" required [(ngModel)]="model.name" #name="ngModel"
          [attr.aria-invalid]="name.invalid && (name.touched || f.submitted)" [attr.aria-describedby]="id + 'name-err'" />
        @if (name.invalid && (name.touched || f.submitted)) { <p [id]="id + 'name-err'" class="field__err">{{ ui.nameErr }}</p> }
      </div>
      <div class="field">
        <label [for]="id + 'email'">{{ ui.email }}</label>
        <input [id]="id + 'email'" name="email" type="email" autocomplete="email" required email [(ngModel)]="model.email" #email="ngModel" dir="ltr"
          [attr.aria-invalid]="email.invalid && (email.touched || f.submitted)" [attr.aria-describedby]="id + 'email-err'" />
        @if (email.invalid && (email.touched || f.submitted)) { <p [id]="id + 'email-err'" class="field__err">{{ ui.emailErr }}</p> }
      </div>
      <div class="field">
        <label [for]="id + 'company'">{{ ui.company }} <span class="muted">{{ ui.optional }}</span></label>
        <input [id]="id + 'company'" name="company" type="text" autocomplete="organization" [(ngModel)]="model.company" />
      </div>
      <div class="field">
        <label [for]="id + 'message'">{{ ui.message }}</label>
        <textarea [id]="id + 'message'" name="message" rows="5" required minlength="10" [(ngModel)]="model.message" #msg="ngModel"
          [attr.aria-invalid]="msg.invalid && (msg.touched || f.submitted)" [attr.aria-describedby]="id + 'msg-err'"></textarea>
        @if (msg.invalid && (msg.touched || f.submitted)) { <p [id]="id + 'msg-err'" class="field__err">{{ ui.messageErr }}</p> }
      </div>
      <div class="hp" aria-hidden="true">
        <label [for]="id + 'botcheck'">{{ ui.honeypot }}</label>
        <input [id]="id + 'botcheck'" name="botcheck" type="checkbox" tabindex="-1" autocomplete="off" [(ngModel)]="model.botcheck" />
      </div>
      <button type="submit" class="btn btn--primary btn--block" [disabled]="status() === 'sending'">
        {{ status() === 'sending' ? ui.sending : ui.send }}
      </button>
      <p class="form-status" role="status" aria-live="polite">
        @switch (status()) {
          @case ('sent') { <span class="ok">{{ ui.sent }}</span> }
          @case ('error') {
            <span class="err">{{ ui.error }} <a [href]="'mailto:' + p.email" dir="ltr">{{ p.email }}</a></span>
            <a [href]="mailto()">{{ ui.openMailApp }}</a>
          }
        }
      </p>
    </form>
  `,
})
export class ContactForm {
  protected readonly i = inject(I18n);
  protected readonly p = PROFILE;
  readonly prefix = input('cf-');
  protected readonly status = signal<Status>('idle');
  protected readonly mailto = signal('');
  protected readonly model = { name: '', email: '', company: '', message: '', botcheck: false };
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  protected async submit(form: NgForm): Promise<void> {
    if (form.invalid || !this.isBrowser || this.model.botcheck) return;
    const { name, email, company, message } = this.model;
    const cfg = SITE.contactForm;
    this.status.set('sending');
    try {
      const res = await fetch(cfg.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: cfg.accessKey,
          subject: cfg.subject,
          from_name: 'zone-less OS portfolio',
          name,
          email,
          company,
          message,
          language: this.i.lang(),
          botcheck: false,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { success?: boolean };
      if (!res.ok || data.success === false) throw new Error(String(res.status));
      this.status.set('sent');
      form.resetForm();
    } catch {
      const subject = this.i.fill(this.i.ui().contact.mailSubject, { name }) + (company ? ` (${company})` : '');
      const body = `${message}\n\n— ${name}\n${email}${company ? `\n${company}` : ''}`;
      this.mailto.set(`mailto:${this.p.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
      this.status.set('error');
    }
  }
}
