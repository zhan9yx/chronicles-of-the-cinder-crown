import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ART_GLYPHS_SRC_DIR = path.resolve(__dirname, 'art/glyphs');

function copyArtGlyphsArtifacts(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(destDir, { recursive: true });
  for (const fileName of ['manifest.json', 'sprite.svg']) {
    const srcFile = path.join(srcDir, fileName);
    if (fs.existsSync(srcFile)) {
      fs.copyFileSync(srcFile, path.join(destDir, fileName));
    }
  }
  const svgSrcDir = path.join(srcDir, 'svg');
  if (fs.existsSync(svgSrcDir)) {
    const svgDestDir = path.join(destDir, 'svg');
    fs.mkdirSync(svgDestDir, { recursive: true });
    for (const entry of fs.readdirSync(svgSrcDir, { withFileTypes: true })) {
      if (entry.isFile() && entry.name.endsWith('.svg')) {
        fs.copyFileSync(path.join(svgSrcDir, entry.name), path.join(svgDestDir, entry.name));
      }
    }
  }
}

/**
 * Multi-page GitHub Pages static preview build plugin:
 * - Copies Track 1 runtime glyph artifacts (`art/glyphs/**`) into `dist-pages/art/glyphs/`.
 * - Promotes `dist-pages/preview-portal.html` to `dist-pages/index.html` as the Pages root.
 * - Writes an empty `dist-pages/.nojekyll` marker so GitHub Pages serves asset bundles verbatim.
 */
function githubPagesStaticShowcasePlugin() {
  let resolvedOutDir = path.resolve(__dirname, 'dist-pages');
  return {
    name: 'cinder-crown-github-pages-showcase',
    configResolved(config) {
      resolvedOutDir = path.resolve(config.root || __dirname, config.build?.outDir || 'dist-pages');
    },
    closeBundle() {
      copyArtGlyphsArtifacts(ART_GLYPHS_SRC_DIR, path.join(resolvedOutDir, 'art/glyphs'));

      const portalHtml = path.join(resolvedOutDir, 'preview-portal.html');
      const indexHtml = path.join(resolvedOutDir, 'index.html');
      if (fs.existsSync(portalHtml)) {
        fs.copyFileSync(portalHtml, indexHtml);
      }

      fs.writeFileSync(path.join(resolvedOutDir, '.nojekyll'), '', 'utf8');
    },
  };
}

export default defineConfig({
  base: './',
  publicDir: 'public',
  clearScreen: false,
  plugins: [githubPagesStaticShowcasePlugin()],
  esbuild: {
    keepNames: true,
  },
  build: {
    target: ['es2020', 'safari14'],
    minify: 'esbuild',
    sourcemap: false,
    outDir: 'dist-pages',
    emptyOutDir: true,
    assetsDir: 'assets',
    assetsInlineLimit: 4096,
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      input: {
        portal: path.resolve(__dirname, 'preview-portal.html'),
        pilot3d: path.resolve(__dirname, '3d-pilot-viewer.html'),
        assetViewer: path.resolve(__dirname, 'asset-viewer.html'),
        lightingPreview: path.resolve(__dirname, 'lighting-preview.html'),
        uiPreview: path.resolve(__dirname, 'ui-preview.html'),
      },
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) {
            return 'vendor-three';
          }
          return undefined;
        },
      },
    },
  },
});
