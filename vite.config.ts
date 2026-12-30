import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { VitePWA } from "vite-plugin-pwa";

const BG_HOME_TITLE = 'SkateGoals | Тренировъчен дневник и ментална подготовка за фигуристи';
const BG_HOME_DESCRIPTION = 'SkateGoals е тренировъчен дневник за фигурно пързаляне с цели, седмичен преглед, подготовка за състезание и AI инструменти, стъпили на спортната психология. За фигуристи над 14 години.';
const BG_HOME_IMAGE = 'https://skategoals.com/og-image.png';

const replaceRequired = (html: string, pattern: RegExp, replacement: string, label: string) => {
  if (!pattern.test(html)) throw new Error(`Bulgarian home HTML: missing ${label}`);
  return html.replace(pattern, replacement);
};

const replaceMeta = (html: string, attribute: 'name' | 'property', name: string, content: string) =>
  replaceRequired(
    html,
    new RegExp(`<meta\\s+${attribute}="${name}"[^>]*>`),
    `<meta ${attribute}="${name}" content="${content}" />`,
    name,
  );

const bulgarianHomeMetadata = (source: string) => {
  let html = replaceRequired(source, /<html lang="en">/, '<html lang="bg">', 'html lang');
  html = replaceRequired(html, /<title>[\s\S]*?<\/title>/, `<title>${BG_HOME_TITLE}</title>`, 'title');
  html = replaceMeta(html, 'name', 'description', BG_HOME_DESCRIPTION);
  html = replaceMeta(html, 'property', 'og:title', BG_HOME_TITLE);
  html = replaceMeta(html, 'property', 'og:description', BG_HOME_DESCRIPTION);
  html = replaceMeta(html, 'property', 'og:url', 'https://skategoals.com/bg');
  html = replaceMeta(html, 'property', 'og:image', BG_HOME_IMAGE);
  html = html.replace(
    `<meta property="og:image" content="${BG_HOME_IMAGE}" />`,
    `<meta property="og:image" content="${BG_HOME_IMAGE}" />\n    <meta property="og:image:width" content="1344" />\n    <meta property="og:image:height" content="768" />`,
  );
  html = replaceMeta(html, 'name', 'twitter:card', 'summary_large_image');
  html = html.replace(
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:card" content="summary_large_image" />\n    <meta name="twitter:title" content="${BG_HOME_TITLE}" />\n    <meta name="twitter:description" content="${BG_HOME_DESCRIPTION}" />`,
  );
  return replaceMeta(html, 'name', 'twitter:image', BG_HOME_IMAGE);
};

const bulgarianHomePage = (): Plugin => ({
  name: 'bulgarian-home-page',
  enforce: 'post',
  transformIndexHtml: {
    order: 'post',
    handler(html, context) {
      const requestPath = (context.originalUrl ?? context.path).split(/[?#]/)[0];
      return ['/bg', '/bg/', '/bg/index.html'].includes(requestPath)
        ? bulgarianHomeMetadata(html)
        : html;
    },
  },
  generateBundle(_options, bundle) {
    const index = bundle['index.html'];
    if (!index || index.type !== 'asset') throw new Error('Bulgarian home HTML: missing index.html asset');
    const source = typeof index.source === 'string' ? index.source : new TextDecoder().decode(index.source);
    this.emitFile({ type: 'asset', fileName: 'bg/index.html', source: bulgarianHomeMetadata(source) });
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [bulgarianHomePage(), react(), mode === "development" && componentTagger(), VitePWA({
    strategies: 'generateSW',
    registerType: 'autoUpdate',
    injectRegister: null,
    manifest: false,
    devOptions: { enabled: false },
    filename: 'sw.js',
    includeAssets: ['manifest.webmanifest', 'icons/*.png', 'favicon.ico', 'skategoals-hero-poster.jpg'],
    workbox: {
      globPatterns: ['**/*.{js,css,html,png,jpg,svg,ico,woff,woff2}'],
      maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      cleanupOutdatedCaches: true,
      navigateFallback: null,
      runtimeCaching: [
        {
          urlPattern: ({ request, url, sameOrigin }) => request.mode === 'navigate' && sameOrigin &&
            !/^\/(?:~oauth|auth|api|functions|rest|storage)(?:\/|$)/.test(url.pathname),
          handler: 'NetworkFirst',
          options: {
            cacheName: 'skategoals-pages',
            networkTimeoutSeconds: 3,
            precacheFallback: { fallbackURL: '/index.html' },
            cacheableResponse: { statuses: [200] },
            expiration: { maxEntries: 20, maxAgeSeconds: 7 * 24 * 60 * 60 },
          },
        },
        {
          urlPattern: ({ url, sameOrigin }) => sameOrigin && /^\/assets\/[^/]+-[\w-]+\.(?:js|css|woff2?|png|jpe?g|svg)$/.test(url.pathname),
          handler: 'CacheFirst',
          options: { cacheName: 'skategoals-static', cacheableResponse: { statuses: [200] } },
        },
      ],
    },
  })].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
