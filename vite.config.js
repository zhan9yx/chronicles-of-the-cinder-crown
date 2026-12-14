import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const host = process.env.TAURI_DEV_HOST;

const ART_GLYPHS_SRC_DIR = path.resolve(__dirname, 'art/glyphs');
const STATIC_MIME_TYPES = Object.freeze({
  '.svg': 'image/svg+xml; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.png': 'image/png'
});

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
 * Serves `art/glyphs/**` in Vite dev and copies runtime Track 1 glyph artifacts
 * (`manifest.json`, `sprite.svg`, `svg/*.svg`) into `dist/art/glyphs/` during builds
 * without inlining them into the cold-start JS bundle.
 * Track 2 offline voxel atlases (`public/art/atlas/**`) are served and copied via `publicDir`.
 */
function cinderCrownStaticArtPlugin() {
  let resolvedOutDir = path.resolve(__dirname, 'dist');
  return {
    name: 'cinder-crown-static-art-assets',
    configResolved(config) {
      resolvedOutDir = path.resolve(config.root || __dirname, config.build?.outDir || 'dist');
    },
    configureServer(server) {
      server.middlewares.use('/art/glyphs', (req, res, next) => {
        const cleanUrl = String(req.url || '').split('?')[0].replace(/^\/+/, '');
        if (!cleanUrl || cleanUrl.includes('..')) {
          next();
          return;
        }
        const absFile = path.resolve(ART_GLYPHS_SRC_DIR, cleanUrl);
        if (
          !absFile.startsWith(ART_GLYPHS_SRC_DIR + path.sep) ||
          !fs.existsSync(absFile) ||
          !fs.statSync(absFile).isFile()
        ) {
          next();
          return;
        }
        const ext = path.extname(absFile).toLowerCase();
        res.setHeader('Content-Type', STATIC_MIME_TYPES[ext] || 'application/octet-stream');
        fs.createReadStream(absFile).pipe(res);
      });
    },
    closeBundle() {
      copyArtGlyphsArtifacts(ART_GLYPHS_SRC_DIR, path.join(resolvedOutDir, 'art/glyphs'));
    }
  };
}

export default defineConfig({
  base: './',
  publicDir: 'public',
  clearScreen: false,
  plugins: [cinderCrownStaticArtPlugin()],
  esbuild: {
    keepNames: true
  },
  server: {
    port: 1420,
    strictPort: true,
    host: host || false,
    hmr: host
      ? {
          protocol: 'ws',
          host,
          port: 1421
        }
      : undefined,
    watch: {
      ignored: ['**/src-tauri/**']
    }
  },
  envPrefix: ['VITE_', 'TAURI_ENV_*'],
  build: {
    target:
      process.env.TAURI_ENV_PLATFORM === 'windows'
        ? 'chrome105'
        : 'safari14',
    minify: !process.env.TAURI_ENV_DEBUG ? 'esbuild' : false,
    sourcemap: Boolean(process.env.TAURI_ENV_DEBUG),
    outDir: 'dist',
    assetsDir: 'assets',
    assetsInlineLimit: 4096,
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) {
            return 'vendor-three';
          }
          return undefined;
        }
      }
    }
  }
});
