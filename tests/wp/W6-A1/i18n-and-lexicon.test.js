/**
 * @file tests/wp/W6-A1/i18n-and-lexicon.test.js
 * Verifies the V20 lightweight i18n service, overridable world lexicon,
 * legacy ID alias preservation, and static copy/IP gate scanner.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  createI18nService,
  t,
  resolveTerm,
  setLocale,
  getLocale,
  DEFAULT_LEXICON,
  LEXICON_LEGACY_ALIASES,
} from '../../../src/i18n/index.js';
import { validateTextHygiene } from '../../../src/contracts/validators.js';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

test('W6-A1.1: I18nService switches locales cleanly, interpolates params, and preserves single-place rename overrides', () => {
  const svc = createI18nService({ locale: 'zh-CN' });
  assert.equal(svc.t('app.title'), '烬冠之门');
  assert.equal(svc.t('hud.tableServed'), '菜上齐了。');
  assert.equal(svc.t('action.hireCamel', { price: 52 }), '雇一头驮驼（52 金镑）');

  assert.equal(svc.setLocale('en-US'), true);
  assert.equal(svc.t('app.title'), 'Chronicles of the Cinder Crown');
  assert.equal(svc.t('action.hireCamel', { price: 52 }), 'Hire Pack Camel (52 gp)');

  // Future-proof single-place rename override
  svc.registerLexiconEntries({
    'race.drow': { 'zh-CN': '夜井精灵', 'en-US': 'Wellnight Elf' },
  });
  assert.equal(svc.resolveTerm('race.drow', { locale: 'zh-CN' }), '夜井精灵');
  assert.equal(svc.resolveTerm('race.drow', { locale: 'en-US' }), 'Wellnight Elf');
});

test('W6-A1.2: World lexicon preserves CC-BY-4.0 SRD races & maps legacy IP IDs cleanly for save compatibility', () => {
  assert.equal(getLocale(), 'zh-CN');
  assert.equal(resolveTerm('race.drow'), '卓尔');
  assert.equal(resolveTerm('race.dwarf'), '矮人');
  assert.equal(resolveTerm('race.tiefling'), '提夫林');

  // Legacy V1-V19 save IDs resolve to original clean names without breaking saves
  assert.equal(resolveTerm('mithril'), '青纹银');
  assert.equal(resolveTerm('mithril', { locale: 'en-US' }), 'Veinsilver');
  assert.equal(resolveTerm('sword_coast'), '四国');
  assert.equal(resolveTerm('aincrad'), '深井');
  assert.equal(resolveTerm('githyanki'), '崖渡人');
  assert.equal(resolveTerm('chocobo'), '苇角鹿');
  assert.equal(resolveTerm('ilfang'), '钟背猪');
  assert.equal(resolveTerm('laios'), '奥托');
  assert.ok(Object.keys(DEFAULT_LEXICON).length >= 40);
  assert.ok(Object.keys(LEXICON_LEGACY_ALIASES).length >= 25);
  assert.equal(t('title.newGame'), '新的开始');
  setLocale('zh-CN');
});

test('W6-A1.3: check-copy-and-ip scanner catches high-risk IP leaks, shader uniforms, and bloated names while src/i18n passes clean', () => {
  const dirtySample = [
    "const a = '典藏正式版 | V20 契约架构';",
    "const b = '积雪层（uSnowAccumulation）';",
    "const c = '艾恩葛朗特百层裂隙';",
    "const d = '剑湾人类';",
    "const e = { nameZh: '直通地下迷宫层的黄铜齿轮升降吊篮竖井架与未鉴定遗物勘验台' };",
  ].join('\n');
  const found = scanSourceForCopyAndIp(dirtySample, 'synthetic.js');
  const ruleIds = new Set(found.map((x) => x.ruleId));
  assert.ok(ruleIds.has('jargon_v20_arch'));
  assert.ok(ruleIds.has('jargon_shader_uniform'));
  assert.ok(ruleIds.has('ip_aincrad_sao'));
  assert.ok(ruleIds.has('ip_sword_coast'));
  assert.ok(ruleIds.has('ai_bloated_name'));

  // All new src/i18n files must have 0 errors and pass validateTextHygiene
  for (const rel of [
    'src/i18n/lexicon.js',
    'src/i18n/locales/zh-CN.js',
    'src/i18n/locales/en-US.js',
    'src/i18n/I18nService.js',
    'src/i18n/index.js',
  ]) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(validateTextHygiene(src, rel).ok, true, `Text hygiene failed on ${rel}`);
    const issues = scanSourceForCopyAndIp(src, rel).filter((x) => x.severity === 'error');
    assert.equal(issues.length, 0, `Unexpected error issues in ${rel}: ${JSON.stringify(issues)}`);
  }

  assert.equal(fs.existsSync(path.join(REPO_ROOT, 'LICENSE_SRD51_CC_BY_4.md')), true);
});

test('uniform bindings and module paths stay separate from player-facing copy', () => {
  const source = [
    'uniform float uSnowAccumulation;',
    'shader.uniforms.uSnowAccumulation = state.uSnowAccumulation;',
    'float mask = clamp(uSnowAccumulation, 0., 1.);',
    "} from './ProceduralAincradLabyrinth3D.js';",
    "const load = () => import('../ProceduralAincradLabyrinth3D.js');",
    "const label = 'uSnowAccumulation';",
    "const text = '积雪（uSnowAccumulation）';",
    "const title = 'Aincrad';",
    "const hint = import('./module.js') && 'Sword Coast';",
  ].join('\n');
  assert.deepEqual(scanSourceForCopyAndIp(source, 'fixture.js').map(i=>i.line), [6,7,8,9]);
});
