import { ChangeDetectionStrategy, Component, DestroyRef, VERSION, computed, inject, signal } from '@angular/core';
import { I18n } from '../../core/i18n.service';
import { WindowManager } from '../window-manager';

/** System Monitor — live view of the window manager's signal state. */
@Component({
  selector: 'os-monitor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let m = os().monitor;
    <div class="mon">
      <h3 class="sub">{{ m.runtime }}</h3>
      <dl class="mon__grid">
        <div><dt>{{ m.angular }}</dt><dd dir="ltr">v{{ version }}</dd></div>
        <div><dt>{{ m.zone }}</dt><dd class="ok">{{ zoneless ? m.zoneVal : 'loaded' }}</dd></div>
        <div><dt>{{ m.cd }}</dt><dd>{{ m.cdVal }}</dd></div>
        <div><dt>{{ m.render }}</dt><dd>{{ m.renderVal }}</dd></div>
        <div><dt>{{ m.dir }}</dt><dd dir="ltr">{{ i18n.lang() }} · {{ i18n.dir() }}</dd></div>
        <div><dt>{{ m.uptime }}</dt><dd dir="ltr">{{ uptime() }}</dd></div>
      </dl>
      <div class="mon__meter" aria-hidden="true">
        @for (b of bars(); track $index) { <i [style.height.%]="b"></i> }
      </div>
      <h3 class="sub">{{ m.windows }} <span class="mon__writes">{{ m.writes }}: <b dir="ltr">{{ wm.writes() }}</b></span></h3>
      <table class="mon__table">
        <thead><tr><th scope="col">{{ m.app }}</th><th scope="col">{{ m.state }}</th><th scope="col">{{ m.z }}</th></tr></thead>
        <tbody>
          @for (w of wm.windows(); track w.id) {
            <tr [class.is-focused]="w.id === wm.focusedId()">
              <td dir="ltr">{{ w.id }}</td>
              <td>{{ w.id === wm.focusedId() ? m.focused : w.min ? m.minimized : w.max ? m.maximized : m.open }}</td>
              <td dir="ltr">{{ w.z }}</td>
            </tr>
          }
        </tbody>
      </table>
      <p class="note">{{ m.note }}</p>
    </div>
  `,
})
export class MonitorApp {
  protected readonly i18n = inject(I18n);
  protected readonly wm = inject(WindowManager);
  protected readonly os = this.i18n.os;
  protected readonly version = VERSION.full;
  protected readonly zoneless = typeof (globalThis as { Zone?: unknown }).Zone === 'undefined';
  private readonly now = signal(Date.now());
  private readonly history = signal<number[]>(Array(32).fill(0));
  private lastWrites = this.wm.writes();
  protected readonly bars = computed(() => this.history().map((v) => Math.min(100, 6 + v * 8)));
  protected readonly uptime = computed(() => {
    const s = Math.floor((this.now() - this.wm.bootedAt) / 1000);
    return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`;
  });

  constructor() {
    const t = setInterval(() => {
      this.now.set(Date.now());
      const w = this.wm.writes();
      this.history.update((h) => [...h.slice(1), w - this.lastWrites]);
      this.lastWrites = w;
    }, 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(t));
  }
}
