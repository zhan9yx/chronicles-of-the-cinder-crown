import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WAVES = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/asset_standards/deep_polish_waves_v1.json'), 'utf8'));
const REGISTRY = JSON.parse(fs.readFileSync(path.join(ROOT, 'godot/data/full_catalog_registry.json'), 'utf8'));
const FILMSTRIP = path.join(ROOT, 'scripts/engineering/render-creature-motion-filmstrip.mjs');
const FIT_SHEET = path.join(ROOT, 'scripts/engineering/render-garment-fit-sheet.mjs');

/** Decodes the filter-0 RGBA PNGs written by lib/qa-raster.mjs and reports pixel variety. */
function pngStats(file) {
  const buf = fs.readFileSync(file);
  assert.equal(buf.subarray(1, 4).toString('ascii'), 'PNG', `${file} is not a PNG`);
  let off = 8, width = 0, height = 0;
  const idat = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.subarray(off + 4, off + 8).toString('ascii');
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === 'IHDR') { width = data.readUInt32BE(0); height = data.readUInt32BE(4); }
    if (type === 'IDAT') idat.push(data);
    off += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * 4 + 1;
  const colors = new Set();
  let sum = 0, sumSq = 0, n = 0;
  for (let y = 0; y < height; y += 3) {
    for (let x = 0; x < width; x += 3) {
      const o = y * stride + 1 + x * 4;
      const lum = (raw[o] + raw[o + 1] + raw[o + 2]) / 3;
      colors.add((raw[o] << 16) | (raw[o + 1] << 8) | raw[o + 2]);
      sum += lum; sumSq += lum * lum; n += 1;
    }
  }
  const mean = sum / n;
  return { width, height, colors: colors.size, std: Math.sqrt(Math.max(0, sumSq / n - mean * mean)) };
}

function assertNonBlank(file) {
  assert.ok(fs.existsSync(file), `${file} must exist`);
  const s = pngStats(file);
  assert.ok(s.width > 200 && s.height > 200, `${file} too small (${s.width}x${s.height})`);
  assert.ok(s.colors > 200, `${file} looks blank (${s.colors} colours)`);
  assert.ok(s.std > 8, `${file} has no contrast (std ${s.std.toFixed(1)})`);
}

const hasToken = (items, re) => items.some((it) => it.id.toLowerCase().split('_').some((t) => re.test(t)));

test('deep polish waves partition all 408 creatures and 287 garments exactly', () => {
  const registryIds = new Set(REGISTRY.entries.map((e) => e.id));
  const expectCreatures = REGISTRY.entries.filter((e) => ['creature', 'fauna', 'pet'].includes(e.category)).map((e) => e.id);
  const expectGarments = REGISTRY.entries.filter((e) => e.category === 'garment').map((e) => e.id);
  assert.equal(expectCreatures.length, 408);
  assert.equal(expectGarments.length, 287);

  const cw = WAVES.creatures.waves;
  const gw = WAVES.garments.waves;
  assert.equal(cw.length, 17);
  assert.equal(gw.length, 12);
  assert.deepEqual(cw.map((w) => w.waveId), Array.from({ length: 17 }, (_, i) => `CREATURE-DEEP-QA-W${String(i + 1).padStart(2, '0')}`));
  assert.deepEqual(gw.map((w) => w.waveId), Array.from({ length: 12 }, (_, i) => `NPC-GARMENT-FIT-QA-W${String(i + 1).padStart(2, '0')}`));

  const creatureIds = cw.flatMap((w) => w.items.map((i) => i.id));
  const garmentIds = gw.flatMap((w) => w.items.map((i) => i.id));
  assert.equal(creatureIds.length, 408);
  assert.equal(new Set(creatureIds).size, 408, 'creature duplicates');
  assert.equal(garmentIds.length, 287);
  assert.equal(new Set(garmentIds).size, 287, 'garment duplicates');
  assert.deepEqual([...creatureIds].sort(), [...expectCreatures].sort(), 'creature union must equal the registry set');
  assert.deepEqual([...garmentIds].sort(), [...expectGarments].sort(), 'garment union must equal the registry set');
  for (const w of [...cw, ...gw]) {
    assert.ok(w.items.length >= 20 && w.items.length <= 24, `${w.waveId} has ${w.items.length} items`);
    assert.equal(w.itemCount, w.items.length);
    for (const it of w.items) {
      assert.ok(registryIds.has(it.id), `${it.id} missing from registry`);
      assert.ok(it.sourceFile?.startsWith('src/content/packs/'), `${it.id} sourceFile ${it.sourceFile}`);
      assert.ok(fs.existsSync(path.join(ROOT, it.sourceFile)), `${it.id} sourceFile does not exist`);
    }
  }
  assert.deepEqual(WAVES.invariants.errors, []);
  assert.equal(WAVES.invariants.duplicates, 0);

  assert.ok(hasToken(cw[0].items, /^(?:horse|deer|donkey)$/), 'W01 must hold horses/deer/donkeys');
  assert.ok(cw[0].items.every((it) => it.priorityGroup.startsWith('ungulate')), 'W01 is ungulates only');
  assert.ok(hasToken(cw[1].items, /(?:mammoth|rhino|bear)$/), 'W02 must hold mammoths/rhinos/bears');
  assert.ok(hasToken(cw[2].items, /^(?:witch|dryad|elf)$/), 'W03 must hold witch/dryad/elf');
  assert.ok(cw[2].items.every((it) => it.priorityGroup === 'humanoid_fey'), 'W03 is fey/folkloric humanoids');
  assert.ok(cw[3].items.some((it) => /goblin/.test(it.id)) && cw[3].items.some((it) => /giant|goliath/.test(it.id)), 'W04 carries the goblin/giant quality floor');
  assert.ok(!creatureIds.slice(0, 96).some((id) => id.includes('ambient')), 'ambient must never be read as ent');

  const priority = [...gw[0].items, ...gw[1].items];
  assert.ok(priority.every((it) => it.waveLane === 'priority_fit_regression'));
  for (const id of WAVES.garments.d2HoldbackIds) assert.ok(priority.some((it) => it.id === id), `D2 holdback ${id} must land in W01/W02`);

  const text = fs.readFileSync(path.join(ROOT, 'data/asset_standards/deep_polish_waves_v1.json'), 'utf8');
  assert.ok(!text.includes(' · '), 'no spaced middots');
  assert.ok(!/\p{Extended_Pictographic}/u.test(text), 'no emoji');
});

test('all-action filmstrip renders every declared ungulate action, anatomy close-ups and summary.json', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'deep-polish-film-'));
  try {
    execFileSync(process.execPath, [FILMSTRIP, '--entry', 'c4_wildlife_deer', '--all-actions', '--frames', '6', '--anatomy-closeups', '--out-dir', dir], { cwd: ROOT, stdio: 'pipe', timeout: 240_000 });
    const summary = JSON.parse(fs.readFileSync(path.join(dir, 'summary.json'), 'utf8'));
    assert.equal(summary.entryId, 'c4_wildlife_deer');
    assert.equal(summary.frames, 6);
    assert.equal(summary.clade.clade, 'ungulate');
    assert.ok(summary.perAction.length >= 3, `only ${summary.perAction.length} actions`);
    assert.equal(summary.perAction.length, summary.actionCount);
    const keys = summary.perAction.map((a) => a.actionName);
    for (const k of ['idle', 'walk', 'run']) assert.ok(keys.includes(k), `missing ${k}`);
    assert.equal(new Set(keys).size, keys.length);
    for (const a of summary.perAction) {
      assert.equal(a.frameCount, 6);
      assert.deepEqual(a.phases, [0, 0.17, 0.33, 0.5, 0.67, 0.83]);
      for (const field of ['rigidTiltOnly', 'kneeInversionEvents', 'maxHipGapM', 'minPawY', 'maxStanceFootHoverM', 'maxFrameJumpM', 'lowerLimbFlexDeg', 'suspectFlags']) {
        assert.ok(field in a, `${a.actionName} missing ${field}`);
      }
      assert.match(path.basename(a.png), /^action_\d{2}_[a-z0-9_]+\.png$/);
      assertNonBlank(a.png);
    }
    const walk = summary.perAction.find((a) => a.actionName === 'walk');
    assert.ok(walk.lowerLimbFlexDeg > 8, 'walk must articulate the lower limbs');
    assert.ok(Array.isArray(summary.duplicateActionPairs));
    assert.ok(Array.isArray(summary.speciesActionMismatchFlags));
    assert.ok(['P0_CRITICAL', 'P1_POLISH', 'VERIFY_VISUALLY'].includes(summary.overallAuditPriority));
    assert.equal(summary.anatomyChecks.overallAuditPriority, summary.overallAuditPriority);
    assert.equal(summary.anatomyChecks.headNeckGapM, 0);
    assert.equal(summary.anatomyChecks.footGroundContact.patchCount, 4);
    assert.ok(summary.anatomyChecks.footGroundContactSpreadM > 0.2);
    assertNonBlank(path.join(dir, 'anatomy_closeups.png'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('species-action mismatch rules flag carnivore grazing and wingless flight', async () => {
  const { classifyCreatureClade, detectSpeciesActionMismatches } = await import('../scripts/engineering/lib/creature-clade.mjs');
  const hound = classifyCreatureClade({ id: 'c5_pet_courtyard_yellow_hound', tags: ['pet', 'canine'] });
  assert.equal(hound.clade, 'canine');
  const flags = detectSpeciesActionMismatches(['idle', 'walk', 'run', 'graze', 'fly_flap'], hound, { isQuadruped: true, legChainCount: 4 });
  assert.ok(flags.some((f) => f.rule === 'carnivore_herbivore_action' && f.action === 'graze'));
  assert.ok(flags.some((f) => f.rule === 'wingless_flight_action' && f.action === 'fly_flap'));
  assert.ok(flags.some((f) => f.rule === 'quadruped_missing_rest'));
  assert.equal(classifyCreatureClade({ id: 'c10_amb_brook_little_beaver', tags: ['c10_ambient_wildlife'] }).group, 'remaining');
  assert.equal(classifyCreatureClade({ id: 'cfam_werewolf_base' }).clade, 'humanoid');
  assert.equal(classifyCreatureClade({ id: 'c8_end_frostbone_archmammoth' }).clade, 'pachyderm');
});

test('garment fit sheet dresses a real catalog garment and reports clearance telemetry', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'deep-polish-fit-'));
  try {
    const png = path.join(dir, 'apron_fit.png');
    const json = path.join(dir, 'apron_fit.json');
    execFileSync(process.execPath, [FIT_SHEET, '--entry', 'c7_wzone_cook_double_button_apron', '--out', png, '--json-out', json, '--races', 'human_male,catfolk_male'], { cwd: ROOT, stdio: 'pipe', timeout: 240_000 });
    assertNonBlank(png);
    const report = JSON.parse(fs.readFileSync(json, 'utf8'));
    assert.equal(report.entryId, 'c7_wzone_cook_double_button_apron');
    for (const field of ['meanBodyGapMm', 'p90BodyGapMm', 'maxBodyGapMm']) {
      assert.ok(Number.isFinite(report[field]) && report[field] >= 0, `${field} = ${report[field]}`);
    }
    assert.ok(report.p90BodyGapMm >= report.meanBodyGapMm - 1e-6);
    assert.ok(report.maxBodyGapMm >= report.p90BodyGapMm);
    assert.equal(typeof report.balloonGapFlag, 'boolean');
    assert.equal(typeof report.clippingFlag, 'boolean');
    assert.ok(Number.isInteger(report.skinPenetrationCount));
    const status = report.wardrobeIndexStatus;
    assert.equal(status.inIndex, true);
    assert.equal(typeof status.schemaOk, 'boolean');
    assert.ok(Number.isInteger(status.indexAdmittedRaceCount) && Number.isInteger(status.runtimeAdmittedRaceCount));
    assert.ok(Array.isArray(status.admittedRaces) && Array.isArray(status.rejectedRaces));
    assert.equal(status.admittedRaces.length + status.rejectedRaces.length, 17);
    assert.deepEqual(report.races.map((r) => r.bodyKind), ['runtime_race', 'hero_8head']);
    assert.ok(report.races[0].innerSurfaceCells > 100, 'inner garment surface measured');
    assert.ok(Object.keys(report.races[0].regions).length > 0);
    assert.ok(['PASS_VISUAL_CHECK', 'AIR_GAP_LOOSE', 'CLIPPING_OR_FITTER_FAIL'].includes(report.overallFitVerdict));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
