import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

function normalizeSiteUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed || trimmed === 'MY_APP_URL') return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.toString().replace(/\/+$/, '');
  } catch {
    return null;
  }
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), '');
  const siteUrl = normalizeSiteUrl(env.VITE_MARKETING_URL) ?? normalizeSiteUrl(env.APP_URL);

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'seo-metadata-url-resolver',
        transformIndexHtml(html: string): string {
          if (!siteUrl) return html;

          let transformed = html
            .replaceAll('"/og-image.jpg"', `"${siteUrl}/og-image.jpg"`)
            .replaceAll(
              '"/assets/aistudio/image_0a16ad96.png"',
              `"${siteUrl}/assets/aistudio/image_0a16ad96.png"`
            );

          if (!transformed.includes('rel="canonical"')) {
            transformed = transformed.replace(
              '</head>',
              `    <link rel="canonical" href="${siteUrl}/" />\n    <meta property="og:url" content="${siteUrl}/" />\n  </head>`
            );
          }

          return transformed;
        },
        closeBundle(error?: Error): void {
          if (error || !siteUrl) return;
          const distDir = path.resolve(__dirname, 'dist');
          const sitemapPath = path.resolve(distDir, 'sitemap.xml');
          const robotsPath = path.resolve(distDir, 'robots.txt');
          const todayIso = new Date().toISOString().slice(0, 10);

          if (fs.existsSync(sitemapPath)) {
            const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${siteUrl}/</loc>\n    <lastmod>${todayIso}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>\n</urlset>\n`;
            fs.writeFileSync(sitemapPath, sitemap, 'utf8');
          }

          if (fs.existsSync(robotsPath)) {
            const current = fs.readFileSync(robotsPath, 'utf8').trimEnd();
            if (!current.includes('Sitemap:')) {
              fs.writeFileSync(robotsPath, `${current}\nSitemap: ${siteUrl}/sitemap.xml\n`, 'utf8');
            }
          }
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
