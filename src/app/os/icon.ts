import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ICON_PATHS, IconName } from './apps';

/** Tiny inline SVG icon (decorative: always aria-hidden). */
@Component({
  selector: 'os-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', class: 'ico', '[innerHTML]': 'body()' },
  template: ``,
})
export class Icon {
  private readonly san = inject(DomSanitizer);
  readonly name = input.required<IconName>();
  readonly stroke = input(1.8);
  protected readonly body = computed(() =>
    this.san.bypassSecurityTrustHtml(
      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${this.stroke()}" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS[this.name()]}</svg>`,
    ),
  );
}

/** Squircle app tile (gradient + glyph), used on the desktop, dock and window title bars. */
@Component({
  selector: 'os-tile',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  host: { 'aria-hidden': 'true', '[class]': '"tile tile--" + name()' },
  template: `<os-icon [name]="name()" [stroke]="2" />`,
})
export class Tile {
  readonly name = input.required<IconName>();
}
