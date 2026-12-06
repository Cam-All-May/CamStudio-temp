import { LOCAL_BUILD, type BuildInfo } from '@/lib/release';

declare const __CAM_BUILD__: BuildInfo | undefined;

/** Identity injected by vite.config.ts into the production bundle. Never typed by hand. */
export const BUILD: BuildInfo = typeof __CAM_BUILD__ !== 'undefined' && __CAM_BUILD__ ? __CAM_BUILD__ : LOCAL_BUILD;
