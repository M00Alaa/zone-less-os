import { RenderMode, ServerRoute } from '@angular/ssr';

// Everything is prerendered to static HTML at build time (outputMode: "static"), in both languages.
export const serverRoutes: ServerRoute[] = [{ path: '**', renderMode: RenderMode.Prerender }];
