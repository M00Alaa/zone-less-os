import { Injectable, signal } from '@angular/core';
import type { AppId } from './apps';

export interface Toast {
  id: number;
  icon: AppId;
  key: 'zone' | 'available' | 'tip';
  action?: AppId;
}

/** System notifications ("toasts"). Real facts only, never fake testimonials. */
@Injectable({ providedIn: 'root' })
export class Toasts {
  private seq = 0;
  readonly list = signal<Toast[]>([]);
  private shown = false;

  push(t: Omit<Toast, 'id'>, ttl = 7000): void {
    const id = ++this.seq;
    this.list.update((l) => [...l, { ...t, id }]);
    setTimeout(() => this.dismiss(id), ttl);
  }

  dismiss(id: number): void {
    this.list.update((l) => l.filter((t) => t.id !== id));
  }

  /** The welcome notifications, once per page load. */
  welcome(delay: number, desktop: boolean): void {
    if (this.shown) return;
    this.shown = true;
    setTimeout(() => this.push({ icon: 'monitor', key: 'zone' }), delay);
    setTimeout(() => this.push({ icon: 'mail', key: 'available', action: 'mail' }, 9000), delay + 1800);
    if (desktop) setTimeout(() => this.push({ icon: 'terminal', key: 'tip' }), delay + 4200);
  }
}
