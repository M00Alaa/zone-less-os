import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { I18n } from '../../core/i18n.service';
import { ARCHIVE, PROJECTS, ProjectKind } from '../../data/profile';
import { WindowManager } from '../window-manager';
import { Icon } from '../icon';

type Folder = 'all' | ProjectKind | 'archive';

/** Finder-style browser for the 9 projects + the archive. */
@Component({
  selector: 'os-projects',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgOptimizedImage, Icon],
  template: `
    <div class="finder">
      <nav class="finder__side" [attr.aria-label]="os().projects.sidebarAria">
        @for (f of folders; track f) {
          <button type="button" class="finder__folder" [class.is-active]="folder() === f" [attr.aria-pressed]="folder() === f" (click)="folder.set(f)">
            <os-icon [name]="f === 'archive' ? 'classic' : 'projects'" /> {{ os().projects[f] }}
            <span class="finder__count">{{ count(f) }}</span>
          </button>
        }
      </nav>
      <div class="finder__main">
        @if (folder() !== 'archive') {
          <ul class="finder__grid" role="list">
            @for (p of list(); track p.slug) {
              <li>
                <button type="button" class="pcard" (click)="wm.open('project', { slug: p.slug, from: $any($event.currentTarget) })"
                        [attr.aria-label]="fill(os().projects.open, { name: i18n.t(p.name) }) + ' — ' + i18n.t(p.type)">
                  <span class="pcard__shot" [attr.data-accent]="p.accent">
                    @if (p.image) {
                      <img [ngSrc]="p.image" width="640" height="357" sizes="(max-width: 760px) 90vw, 260px" [ngSrcset]="'640w, 1280w'" alt="" />
                    } @else {
                      <span class="pcard__ph">{{ i18n.t(p.name) }}</span>
                    }
                  </span>
                  <span class="pcard__name">{{ i18n.t(p.name) }}</span>
                  <span class="pcard__type">{{ i18n.t(p.type) }}</span>
                </button>
              </li>
            }
          </ul>
        } @else {
          <p class="finder__lead">{{ os().projects.archiveLead }}</p>
          <ul class="archive" role="list">
            @for (a of archive; track a.name) {
              <li class="archive__row">
                <span class="archive__name">
                  @if (a.url) {
                    <a [href]="a.url" target="_blank" rel="noopener">{{ a.name }} <os-icon name="external" /></a>
                  } @else {
                    {{ a.name }}
                  }
                </span>
                <span class="archive__note">{{ i18n.t(a.note) }}</span>
                <span class="archive__stack" dir="ltr">{{ a.stack }}</span>
              </li>
            }
          </ul>
        }
      </div>
    </div>
  `,
})
export class ProjectsApp {
  protected readonly i18n = inject(I18n);
  protected readonly wm = inject(WindowManager);
  protected readonly os = this.i18n.os;
  protected readonly folders: Folder[] = ['all', 'saas', 'website', 'archive'];
  protected readonly folder = signal<Folder>('all');
  protected readonly archive = ARCHIVE;
  protected readonly list = computed(() => {
    const f = this.folder();
    return f === 'all' ? PROJECTS : PROJECTS.filter((p) => p.kind === f);
  });
  protected count(f: Folder): number {
    return f === 'all' ? PROJECTS.length : f === 'archive' ? ARCHIVE.length : PROJECTS.filter((p) => p.kind === f).length;
  }
  protected fill(t: string, v: Record<string, string>): string {
    return this.i18n.fill(t, v);
  }
}
