#!/usr/bin/env node
/**
 * Deterministic UI Art Exporter for Godot 4.7 (V05-UI-PARITY)
 *
 * Extracts all baked oil bust portraits from src/ui/BakedFantasyArtAtlases.js
 * into godot/assets/ui/portraits/<id>.webp + manifest.json, and copies the
 * canonical 3D micro-voxel isometric icon atlas sheets & icon-manifest.json
 * from public/art/atlas/ into godot/assets/ui/atlas/.
 *
 * Idempotent & deterministic: byte-identical outputs on repeated runs.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');

const SRC_PORTRAITS_JS = path.join(REPO_ROOT, 'src', 'ui', 'BakedFantasyArtAtlases.js');
const SRC_ATLAS_DIR = path.join(REPO_ROOT, 'public', 'art', 'atlas');
const OUT_UI_DIR = path.join(REPO_ROOT, 'godot', 'assets', 'ui');
const OUT_PORTRAITS_DIR = path.join(OUT_UI_DIR, 'portraits');
const OUT_ATLAS_DIR = path.join(OUT_UI_DIR, 'atlas');

const ATLAS_FILES = [
  'items-00.png',
  'items-01.png',
  'items-02.png',
  'garments-00.png',
  'icon-manifest.json',
];

const RACE_PORTRAIT_MAP = Object.freeze({
  race_morningstar_human: 'hero_human_paladin',
  race_shield_dwarf: 'hero_dwarf_ranger',
  race_clockwork_gnome: 'hero_gnome_artificer',
  race_rivervale_halfling: 'hero_halfling_bard',
  race_ironthorn_half_orc: 'hero_halforc_barbarian',
  race_dawn_aasimar: 'hero_aasimar_cleric',
  human: 'hero_human_paladin',
  dwarf: 'hero_dwarf_ranger',
  gnome: 'hero_gnome_artificer',
  halfling: 'hero_halfling_bard',
  half_orc: 'hero_halforc_barbarian',
  aasimar: 'hero_aasimar_cleric',
  elf: 'hero_high_elf_wizard',
  wood_elf: 'hero_woodelf_druid',
  drow: 'hero_drow_rogue',
  tiefling: 'hero_tiefling_warlock',
  dragonborn: 'hero_dragonborn_fighter',
});

const ROLE_PORTRAIT_MAP = Object.freeze({
  leader: 'hero_dwarf_ranger',
  thorin: 'hero_dwarf_ranger',
  party_1: 'hero_dwarf_ranger',
  party_2: 'hero_woodelf_druid',
  party_3: 'hero_human_mercenary',
  erin: 'hero_woodelf_druid',
  kael: 'hero_human_mercenary',
  miller: 'npc_blacksmith',
  tomas: 'npc_blacksmith',
  npc_miller_tomas: 'npc_blacksmith',
  blacksmith: 'npc_blacksmith',
  smith: 'npc_blacksmith',
  guildmaster: 'npc_guildmaster_reinhardt',
  guild: 'npc_guild_alicia',
  merchant: 'npc_merchant_lord',
  chef: 'npc_chef_balto',
  guard: 'npc_city_guard',
  scholar: 'npc_abbey_scholar',
  farmer: 'npc_homestead_farmer',
  default_hero: 'hero_dwarf_ranger',
  default_npc: 'npc_homestead_farmer',
});

function sha256Hex(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function writeIfChanged(filePath, contentBuf) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  if (fs.existsSync(filePath)) {
    const existing = fs.readFileSync(filePath);
    if (existing.equals(contentBuf)) {
      return false;
    }
  }
  fs.writeFileSync(filePath, contentBuf);
  return true;
}

function classifyPortrait(id) {
  if (id.startsWith('hero_')) return 'hero';
  if (id.startsWith('npc_')) return 'npc';
  if (id.startsWith('boss_')) return 'boss';
  if (id.startsWith('foe_')) return 'foe';
  if (id.startsWith('mount_')) return 'mount';
  if (id.startsWith('fauna_')) return 'fauna';
  return 'other';
}

function extractPortraits() {
  const src = fs.readFileSync(SRC_PORTRAITS_JS, 'utf8');
  const marker = 'export const BAKED_OIL_PORTRAITS = {';
  const startIdx = src.indexOf(marker);
  if (startIdx < 0) {
    throw new Error(`Could not find '${marker}' in ${SRC_PORTRAITS_JS}`);
  }
  const endIdx = src.indexOf('};', startIdx);
  if (endIdx < 0) {
    throw new Error('Could not find closing brace for BAKED_OIL_PORTRAITS');
  }
  const block = src.slice(startIdx, endIdx + 2);
  const rx = /"([a-zA-Z0-9_]+)"\s*:\s*"data:image\/(webp|png);base64,([A-Za-z0-9+/=]+)"/g;

  const entries = {};
  const ids = [];
  let written = 0;
  let m;
  while ((m = rx.exec(block)) !== null) {
    const id = m[1];
    const fmt = m[2];
    const b64 = m[3];
    const buf = Buffer.from(b64, 'base64');
    const filename = `${id}.${fmt}`;
    const outPath = path.join(OUT_PORTRAITS_DIR, filename);
    if (writeIfChanged(outPath, buf)) {
      written += 1;
    }
    ids.push(id);
    entries[id] = {
      id,
      file: filename,
      res_path: `res://assets/ui/portraits/${filename}`,
      category: classifyPortrait(id),
      format: fmt,
      bytes: buf.length,
      sha256: sha256Hex(buf).slice(0, 16),
    };
  }

  ids.sort();
  const sortedPortraits = {};
  for (const id of ids) {
    sortedPortraits[id] = entries[id];
  }

  const manifestObj = {
    schema: 'seed_ui_portraits_manifest_v1',
    source: 'src/ui/BakedFantasyArtAtlases.js',
    count: ids.length,
    portraits: sortedPortraits,
    race_map: RACE_PORTRAIT_MAP,
    role_map: ROLE_PORTRAIT_MAP,
  };
  const manifestBuf = Buffer.from(`${JSON.stringify(manifestObj, null, 2)}\n`, 'utf8');
  writeIfChanged(path.join(OUT_PORTRAITS_DIR, 'manifest.json'), manifestBuf);

  return { count: ids.length, written, ids };
}

function copyAtlases() {
  fs.mkdirSync(OUT_ATLAS_DIR, { recursive: true });
  let copied = 0;
  let totalAssets = 0;
  const filesInfo = [];
  for (const fname of ATLAS_FILES) {
    const srcPath = path.join(SRC_ATLAS_DIR, fname);
    if (!fs.existsSync(srcPath)) {
      throw new Error(`Missing atlas asset: ${srcPath}`);
    }
    const buf = fs.readFileSync(srcPath);
    const dstPath = path.join(OUT_ATLAS_DIR, fname);
    if (writeIfChanged(dstPath, buf)) {
      copied += 1;
    }
    filesInfo.push({ file: fname, bytes: buf.length });
    if (fname === 'icon-manifest.json') {
      const parsed = JSON.parse(buf.toString('utf8'));
      totalAssets = Object.keys(parsed.assets || {}).length;
    }
  }
  return { fileCount: ATLAS_FILES.length, copied, totalAssets, filesInfo };
}

function main() {
  const portraits = extractPortraits();
  const atlases = copyAtlases();
  console.log(
    `[export-ui-art-to-godot] portraits=${portraits.count} (written=${portraits.written}) `
    + `atlas_files=${atlases.fileCount} (copied=${atlases.copied}) atlas_sprites=${atlases.totalAssets}`
  );
}

main();
