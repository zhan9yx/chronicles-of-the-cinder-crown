/**
 * Node module.register hook intercepting `import ... from 'three'` and redirecting
 * it to the zero-dependency math shim, plus static scanner for src/content/packs/**.
 */

import fs from 'node:fs';
import path from 'node:path';
import { register } from 'node:module';

const MATH_SHIM_URL = new URL('./math-shim.mjs', import.meta.url).href;
const LOADER_SELF_URL = new URL('./three-shim-loader.mjs', import.meta.url).href;

let registered = false;

/**
 * Node ESM resolve hook (invoked inside the loader worker thread when registered).
 */
export async function resolve(specifier, context, nextResolve) {
  // Shader modules need Three.js renderer exports that the math shim does not provide.
  if (specifier === 'three' && !context.parentURL?.includes('/src/engine/shaders/')) {
    return {
      url: MATH_SHIM_URL,
      shortCircuit: true,
    };
  }
  return nextResolve(specifier, context);
}

/**
 * Registers this module as an ESM loader hook so subsequent dynamic imports of
 * `'three'` resolve to `math-shim.mjs` without loading Three.js.
 */
export function registerThreeShim() {
  if (registered) return { registered: true, mathShimUrl: MATH_SHIM_URL };
  if (typeof register !== 'function') {
    throw new Error('Node module.register is unavailable in this runtime');
  }
  register(LOADER_SELF_URL);
  registered = true;
  return { registered: true, mathShimUrl: MATH_SHIM_URL };
}

function collectJsFiles(dirPath, out) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      collectJsFiles(full, out);
    } else if (entry.isFile() && (entry.name.endsWith('.js') || entry.name.endsWith('.mjs'))) {
      out.push(full);
    }
  }
}

const THREE_IMPORT_RE = /^\s*import\s+(.+?)\s+from\s+['"]three['"]\s*;?/gm;
const NAMESPACE_IMPORT_RE = /^\*\s+as\s+([A-Za-z_$][A-Za-z0-9_$]*)$/;
const NAMED_IMPORT_RE = /^\{([^}]+)\}$/;
const THREE_MEMBER_RE = /\bTHREE\.([A-Za-z_$][A-Za-z0-9_$]*)/g;

/**
 * Statically scans `src/content/packs/**` for all `'three'` imports, separating
 * named math-class imports from `import * as THREE` namespace files without
 * swallowing any filesystem errors.
 *
 * @param {string} repoRoot
 */
export function scanThreeImports(repoRoot) {
  const packsDir = path.resolve(repoRoot, 'src/content/packs');
  const stat = fs.statSync(packsDir);
  if (!stat.isDirectory()) {
    throw new Error(`Expected directory at ${packsDir}`);
  }

  const files = [];
  collectJsFiles(packsDir, files);

  const mathImportFiles = [];
  const namespaceImportFiles = [];
  const otherImportFiles = [];
  const importedSymbols = new Set();
  const namespaceMembers = new Set();

  for (const absPath of files) {
    const relPath = path.relative(repoRoot, absPath).split(path.sep).join('/');
    const source = fs.readFileSync(absPath, 'utf8');
    THREE_IMPORT_RE.lastIndex = 0;

    let match;
    while ((match = THREE_IMPORT_RE.exec(source)) !== null) {
      const clause = match[1].trim();
      const nsMatch = NAMESPACE_IMPORT_RE.exec(clause);
      if (nsMatch) {
        const members = new Set();
        THREE_MEMBER_RE.lastIndex = 0;
        let m;
        while ((m = THREE_MEMBER_RE.exec(source)) !== null) {
          members.add(m[1]);
          namespaceMembers.add(m[1]);
        }
        namespaceImportFiles.push({
          file: relPath,
          alias: nsMatch[1],
          members: [...members].sort(),
        });
        continue;
      }

      const namedMatch = NAMED_IMPORT_RE.exec(clause);
      if (namedMatch) {
        const symbols = namedMatch[1]
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .map((s) => s.split(/\s+as\s+/)[0].trim());
        for (const sym of symbols) importedSymbols.add(sym);
        mathImportFiles.push({
          file: relPath,
          symbols: symbols.sort(),
        });
        continue;
      }

      otherImportFiles.push({
        file: relPath,
        clause,
      });
    }
  }

  return {
    packsDir,
    totalFilesScanned: files.length,
    mathImportCount: mathImportFiles.length,
    namespaceImportCount: namespaceImportFiles.length,
    otherImportCount: otherImportFiles.length,
    mathImportFiles,
    namespaceImportFiles,
    otherImportFiles,
    importedSymbols: [...importedSymbols].sort(),
    namespaceMembers: [...namespaceMembers].sort(),
  };
}
