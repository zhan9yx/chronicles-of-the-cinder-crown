#!/usr/bin/env node
/**
 * @file scripts/engineering/check-copy-and-ip.mjs
 * Static copy hygiene & high-risk external IP scanner for V20 Wave 6+.
 *
 * Modes:
 *   node scripts/engineering/check-copy-and-ip.mjs                 # Report-only summary (exit 0)
 *   node scripts/engineering/check-copy-and-ip.mjs --strict <path> # Fail (exit 1) on any violation in target path(s)
 *   node scripts/engineering/check-copy-and-ip.mjs --json          # Emit machine-readable JSON
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');

export const HIGH_RISK_IP_RULES = Object.freeze([
  { id: 'ip_sword_coast', severity: 'error', pattern: /Sword Coast|剑湾/g, label: 'Sword Coast / 剑湾 (FR setting)' },
  { id: 'ip_baldur', severity: 'error', pattern: /博德之门|博德王城|Baldur's Gate/g, label: 'Baldur / 博德之门' },
  { id: 'ip_githyanki', severity: 'error', pattern: /Githyanki|吉斯洋基|星界吉斯|图纳拉斯|Tu'narath/g, label: 'Githyanki / Tu-narath (WotC PI)' },
  { id: 'ip_mind_flayer', severity: 'error', pattern: /Mind Flayer|Illithid|夺心魔|Elder Brain/g, label: 'Mind Flayer / Elder Brain (WotC PI)' },
  { id: 'ip_beholder', severity: 'error', pattern: /浮空眼魔|眼魔解剖|Beholder/g, label: 'Beholder (WotC PI)' },
  { id: 'ip_menzoberranzan', severity: 'error', pattern: /Menzoberranzan|魔索布莱城/g, label: 'Menzoberranzan (FR setting)' },
  { id: 'ip_van_richten', severity: 'error', pattern: /Van Richten|范里希腾/g, label: 'Van Richten (WotC PI)' },
  { id: 'ip_aincrad_sao', severity: 'error', pattern: /艾恩葛朗特|Aincrad|伊尔方格|Ilfang|闪耀魔眼|Gleam Eyes|Skull Reaper|水平四方斩|星爆十六连击|亚丝娜/g, label: 'SAO / Aincrad' },
  { id: 'ip_dungeon_meshi', severity: 'error', pattern: /迷宫饭|Dungeon Meshi|莱欧斯|森西·岩炉|玛露·星叶|奇尔·铜锁|先西精金/g, label: 'Dungeon Meshi direct clone' },
  { id: 'ip_log_horizon', severity: 'error', pattern: /记录的地平线|喵太班长|新月同盟/g, label: 'Log Horizon direct clone' },
  { id: 'ip_chocobo', severity: 'error', pattern: /陆行鸟|Chocobo/g, label: 'Chocobo (FF trademark)' },
  { id: 'ip_metal_king_slime', severity: 'error', pattern: /金属史莱姆王|Metal King Slime/g, label: 'Metal King Slime (DQ)' },
  { id: 'ip_mithril_en', severity: 'warn', pattern: /\bMithril\b/g, label: 'English Mithril spelling (prefer Veinsilver)' },
]);

export const DEV_JARGON_RULES = Object.freeze([
  { id: 'jargon_v20_arch', severity: 'error', pattern: /V20\s*契约架构|V11\s*存档\s*JSON/g, label: 'Engine architecture version leaked into player copy' },
  { id: 'jargon_shader_uniform', severity: 'error', pattern: /uSnowAccumulation|uWaterDepth|uWindStrength/g, label: 'Shader uniform leaked into player copy' },
  { id: 'jargon_voxel_ui', severity: 'error', pattern: /微体素佳肴|微体素模型|微体素双彩虹|地域多态|三维试衣|三维灵兽/g, label: 'Rendering jargon leaked into player copy' },
  { id: 'jargon_underdeveloped', severity: 'error', pattern: /欠发达泥路边村|欠发达乡村|原生欠发达聚落/g, label: 'Modern economic report wording in medieval world' },
  { id: 'jargon_raw_action_id', severity: 'error', pattern: /【[a-z][a-z0-9_]{4,}】|（[a-z]+_[a-z0-9_]+）/g, label: 'Raw snake_case identifier leaked into Chinese text' },
]);

export function scanSourceForCopyAndIp(content, relPath) {
  const issues = [];
  const lines = content.split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const trimmed = line.trim();
    // Skip pure comments and static import/export lines
    if (
      trimmed.startsWith('//') ||
      trimmed.startsWith('*') ||
      trimmed.startsWith('/*') ||
      trimmed.startsWith('import ') ||
      trimmed.startsWith('export {') ||
      trimmed.startsWith('export *')
    ) {
      continue;
    }

    // A module specifier is an internal path, including the final line of a
    // multiline import. Preserve any adjacent strings on the same line.
    const copyLine = line
      .replace(/^\s*}\s*from\s*['"][^'"]+['"]/, '')
      .replace(/\bimport\(\s*['"]\.\.?\/[^'"]+['"]\s*\)/g, '');
    for (const rule of [...HIGH_RISK_IP_RULES, ...DEV_JARGON_RULES]) {
      // Check the literal uniform name in player copy, not its JS binding or
      // GLSL declaration / arithmetic. Quoted labels and prose still fail.
      if (rule.id === 'jargon_shader_uniform' &&
          !/['"`\p{Script=Han}]/u.test(copyLine) &&
          /(?:\buniform\s+float\s+|\.u[A-Z]|^\s*u\w+\s*:|\b(?:smoothstep|clamp|if)\s*\(|[\d.]\s*[-+*/]\s*u[A-Z])/.test(copyLine)) {
        continue;
      }
      rule.pattern.lastIndex = 0;
      const m = rule.pattern.exec(copyLine);
      if (m) {
        issues.push({
          file: relPath,
          line: i + 1,
          ruleId: rule.id,
          severity: rule.severity,
          match: m[0],
          label: rule.label,
        });
      }
    }

    // Detect overly bloated blueprint-style Chinese names (>= 18 CJK chars inside nameZh/titleZh)
    const nameMatch = /\b(?:nameZh|titleZh|labelZh)\s*:\s*['"]([^'"]+)['"]/.exec(line);
    if (nameMatch) {
      const cjkCount = (nameMatch[1].match(/[\u4e00-\u9fff]/g) || []).length;
      if (cjkCount >= 18) {
        issues.push({
          file: relPath,
          line: i + 1,
          ruleId: 'ai_bloated_name',
          severity: 'warn',
          match: nameMatch[1].slice(0, 32),
          label: `Bloated ${cjkCount}-char Chinese display name (target <= 8 chars)`,
        });
      }
    }
  }

  return issues;
}

function walkJsFiles(targetAbs) {
  const out = [];
  if (!fs.existsSync(targetAbs)) return out;
  const stat = fs.statSync(targetAbs);
  if (stat.isFile()) {
    return targetAbs.endsWith('.js') || targetAbs.endsWith('.mjs') ? [targetAbs] : [];
  }
  const stack = [targetAbs];
  while (stack.length > 0) {
    const dir = stack.pop();
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name.startsWith('.')) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        stack.push(full);
      } else if (entry.isFile() && (entry.name.endsWith('.js') || entry.name.endsWith('.mjs'))) {
        out.push(full);
      }
    }
  }
  return out.sort();
}

function main() {
  const args = process.argv.slice(2);
  const strict = args.includes('--strict');
  const jsonMode = args.includes('--json');
  const targets = args.filter((a) => !a.startsWith('--'));
  const scanRoots = targets.length > 0 ? targets : ['src'];

  const files = [];
  for (const rel of scanRoots) {
    files.push(...walkJsFiles(path.resolve(REPO_ROOT, rel)));
  }

  const allIssues = [];
  for (const abs of files) {
    const rel = path.relative(REPO_ROOT, abs);
    const content = fs.readFileSync(abs, 'utf8');
    allIssues.push(...scanSourceForCopyAndIp(content, rel));
  }

  const errorCount = allIssues.filter((x) => x.severity === 'error').length;
  const warnCount = allIssues.filter((x) => x.severity === 'warn').length;
  const byRule = {};
  for (const issue of allIssues) {
    byRule[issue.ruleId] = (byRule[issue.ruleId] || 0) + 1;
  }

  if (jsonMode) {
    console.log(JSON.stringify({ filesScanned: files.length, errorCount, warnCount, byRule, issues: allIssues }, null, 2));
  } else {
    console.log(
      `[check-copy-and-ip] scanned=${files.length} files, errors=${errorCount}, warnings=${warnCount}, strict=${strict}`
    );
    if (errorCount > 0 || warnCount > 0) {
      for (const [ruleId, count] of Object.entries(byRule).sort((a, b) => b[1] - a[1])) {
        console.log(`  - ${ruleId}: ${count}`);
      }
    }
  }

  if (strict && errorCount > 0) {
    process.exitCode = 1;
  }
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isCli) {
  main();
}
