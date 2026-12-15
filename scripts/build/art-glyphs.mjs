import fs from 'node:fs';
import path from 'node:path';

export function copyArtGlyphsArtifacts(srcDir, destDir) {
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
