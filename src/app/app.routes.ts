import { inject } from '@angular/core';
import { CanActivateFn, Routes } from '@angular/router';
import { I18n } from './core/i18n.service';
import { Lang } from './core/lang';

/** Sets the language before any page of that branch renders (also during prerender). */
const lang = (l: Lang): CanActivateFn => () => {
  inject(I18n).setLang(l);
  return true;
};

const pages: Routes = [
  { path: '', loadComponent: () => import('./os/desktop').then((m) => m.Desktop) },
  { path: 'classic', loadComponent: () => import('./classic/classic').then((m) => m.ClassicPage) },
  { path: '404', loadComponent: () => import('./classic/not-found').then((m) => m.NotFoundPage) },
  { path: '**', loadComponent: () => import('./classic/not-found').then((m) => m.NotFoundPage) },
];

/** English at the root (default), Arabic under /ar. Both fully prerendered. */
export const routes: Routes = [
  { path: 'ar', canActivate: [lang('ar')], children: pages },
  { path: '', canActivate: [lang('en')], children: pages },
];
