/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/p5p_calamity_rift_stele.js
 * Phase 5 Wave P5A22 Craft - c8_war_calamity_rift_stele (灾厄裂隙镇碑 / Calamity Rift Stele).
 * High-precision hard-surface micro-voxel warfront calamity setpiece sculpted at 0.025m grain:
 * tiered fractured bluestone and obsidian stepped plinth with radiating rift conduits and four
 * forged-iron corner anchor bollards, supporting a monumental tapered obsidian obelisk split by a
 * deep jagged vertical rift (`g.clear()`) housing crimson-and-violet calamity crystal cores
 * (`translucent_crystal` + `emissive_rune`), bound by three heavy riveted forged-iron containment
 * bands (`metallic_forged`) with front/rear warding seal plaques and taut diagonal anchor chains
 * with hollowed link apertures (`g.clear()`), resting stably on y = 0, groundOffsetY = 0.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_war_calamity_rift_stele';
export const id = entryId;

const VS = 0.025; // 2.5cm per voxel
const DIM_X = 66;
const DIM_Y = 104;
const DIM_Z = 58;

const CX = 33;
const CZ = 29;

const SIZE_M = Object.freeze([1.425, 2.475, 1.225]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'front_ward_seal',
      kind: 'control',
      socket: 'reinforce_seal_front',
      at: Object.freeze([0, 1.05, 0.42]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'rear_ward_inscription',
      kind: 'clue',
      socket: 'inspect_seal_rear',
      at: Object.freeze([0, 1.05, -0.42]),
      rotation: Object.freeze([0, 1, 0, 0]),
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  category: 'warfront_setpiece',
  style: 'calamity_monolith',
  portable: false,
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'reinforce_seal_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.78 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.15 }) }),
    }),
    Object.freeze({
      id: 'inspect_seal_rear',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.05 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.78 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.15 }) }),
    }),
  ]),
});

const PAL = Object.freeze({
  // Fractured bluestone plinth tones (stone_basalt)
  bluestoneDeep: 0x2c3540,
  bluestoneDark: 0x3f4c5c,
  bluestoneMid: 0x566578,
  bluestoneLight: 0x738499,

  // Obsidian monolith body tones (stone_obsidian)
  obsidianVoid: 0x13111c,
  obsidianDark: 0x1e1a2b,
  obsidianMid: 0x2d2840,
  obsidianEdge: 0x453e5e,

  // Heavy forged iron bands, chains & bronze seal plaques (metallic_forged)
  ironDeep: 0x262930,
  ironMid: 0x424854,
  ironHighlight: 0x6b7485,
  bronzeDark: 0x735229,
  bronzeBright: 0xb88642,

  // Calamity violet crystal shards (translucent_crystal)
  riftVioletDeep: 0x4c1d95,
  riftPurple: 0x7c3aed,
  riftOrchid: 0xa855f7,

  // Crimson-violet calamity energy veins & core (emissive_rune)
  riftCrimson: 0xbe123c,
  riftScarlet: 0xf43f5e,
  riftCore: 0xffd1dc,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function setMat(g, x, y, z, color, mat = 'stone_basalt') {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi < 0 || xi >= DIM_X || yi < 0 || yi >= DIM_Y || zi < 0 || zi >= DIM_Z) return;
  g.set(xi, yi, zi, color, mat);
}

function clearAt(g, x, y, z) {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi < 0 || xi >= DIM_X || yi < 0 || yi >= DIM_Y || zi < 0 || zi >= DIM_Z) return;
  g.clear(xi, yi, zi);
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

/**
 * Computes the horizontal center X of the jagged vertical rift at a given height y.
 */
function riftCenterX(y) {
  return CX + Math.sin(y * 0.145 - 1.2) * 2.4 + Math.cos(y * 0.31) * 0.9;
}

/**
 * Computes the half-width of the obelisk shaft at height y (y in [16..98]).
 */
function obeliskHalfExtents(y) {
  if (y <= 82) {
    const t = clamp((y - 16) / (82 - 16), 0, 1);
    const hx = 13.4 - t * 4.2;
    const hz = 10.6 - t * 3.2;
    return { hx, hz };
  }
  const t = clamp((y - 82) / (98 - 82), 0, 1);
  const hx = Math.max(0.6, 9.2 * (1 - t));
  const hz = Math.max(0.6, 7.4 * (1 - t));
  return { hx, hz };
}

/**
 * Tiered fractured bluestone & obsidian stepped plinth (y = 0..16)
 * with radiating crimson-violet energy channels and corner iron anchor bollards.
 */
function buildPlinth(g) {
  // Tier 1: Wide chamfered bluestone slab (y = 0..5)
  for (let y = 0; y <= 5; y++) {
    const inset = y >= 5 ? 1 : 0;
    const hx = 28 - inset;
    const hz = 24 - inset;
    const cham = 7;
    for (let x = CX - hx; x <= CX + hx; x++) {
      for (let z = CZ - hz; z <= CZ + hz; z++) {
        const ax = Math.abs(x - CX);
        const az = Math.abs(z - CZ);
        if (ax + az > hx + hz - cham) continue;

        // Subtle battle-chipped outer corners on upper slab edges
        const n = hash3(x, y, z);
        if (y >= 4 && ax + az >= hx + hz - cham - 1 && n < 0.24) continue;

        const isEdge = ax >= hx - 1 || az >= hz - 1 || ax + az >= hx + hz - cham - 1;
        let col = PAL.bluestoneMid;
        if (y === 0) col = PAL.bluestoneDeep;
        else if (isEdge && y >= 3) col = n > 0.45 ? PAL.bluestoneLight : PAL.bluestoneMid;
        else col = n > 0.65 ? PAL.bluestoneLight : n < 0.25 ? PAL.bluestoneDark : PAL.bluestoneMid;

        setMat(g, x, y, z, col, 'stone_basalt');
      }
    }
  }

  // Tier 2: Stepped obsidian & bluestone sacrificial dais (y = 6..11)
  for (let y = 6; y <= 11; y++) {
    const inset = y >= 11 ? 1 : 0;
    const hx = 22 - inset;
    const hz = 18 - inset;
    const cham = 6;
    for (let x = CX - hx; x <= CX + hx; x++) {
      for (let z = CZ - hz; z <= CZ + hz; z++) {
        const ax = Math.abs(x - CX);
        const az = Math.abs(z - CZ);
        if (ax + az > hx + hz - cham) continue;

        const n = hash3(x, y, z);
        const isBorder = ax >= hx - 2 || az >= hz - 2 || ax + az >= hx + hz - cham - 2;
        let col;
        if (isBorder) {
          col = y >= 10 ? PAL.bluestoneLight : n > 0.5 ? PAL.bluestoneMid : PAL.bluestoneDark;
        } else {
          col = n > 0.7 ? PAL.obsidianEdge : n < 0.3 ? PAL.obsidianVoid : PAL.obsidianDark;
        }
        setMat(g, x, y, z, col, 'stone_obsidian');
      }
    }
  }

  // Tier 3: Tapered obsidian collar plinth directly gripping the stele base (y = 12..16)
  for (let y = 12; y <= 16; y++) {
    const t = (y - 12) / 4;
    const hx = Math.round(17 - t * 2.5);
    const hz = Math.round(14 - t * 2.2);
    const cham = 4;
    for (let x = CX - hx; x <= CX + hx; x++) {
      for (let z = CZ - hz; z <= CZ + hz; z++) {
        const ax = Math.abs(x - CX);
        const az = Math.abs(z - CZ);
        if (ax + az > hx + hz - cham) continue;
        const n = hash3(x, y, z);
        const isRim = ax >= hx - 1 || az >= hz - 1;
        const col = isRim
          ? (n > 0.5 ? PAL.obsidianEdge : PAL.obsidianMid)
          : (n > 0.6 ? PAL.obsidianMid : PAL.obsidianDark);
        setMat(g, x, y, z, col, 'stone_obsidian');
      }
    }
  }

  // Cardinal glowing calamity rune conduits inlaid into Tier 1 & Tier 2
  for (let d = 10; d <= 25; d++) {
    const yConduit = d <= 19 ? 11 : 5;
    const isCore = d % 3 === 0;
    const col = isCore ? PAL.riftScarlet : PAL.riftCrimson;
    // +Z and -Z channels
    if (d <= 21) {
      setMat(g, CX, yConduit, CZ + d, col, 'emissive_rune');
      setMat(g, CX, yConduit, CZ - d, col, 'emissive_rune');
    }
    // +X and -X channels
    setMat(g, CX + d, yConduit, CZ, col, 'emissive_rune');
    setMat(g, CX - d, yConduit, CZ, col, 'emissive_rune');
  }

  // Four forged-iron corner anchor bollards with hollowed chain eyelets (g.clear())
  const corners = [
    [-21, -17],
    [21, -17],
    [-21, 17],
    [21, 17],
  ];
  for (const [ox, oz] of corners) {
    const bx = CX + ox;
    const bz = CZ + oz;
    // Heavy stone socket & forged-iron stake
    for (let y = 5; y <= 14; y++) {
      const r = y <= 7 ? 2.4 : y <= 11 ? 1.8 : 1.4;
      for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -3; dz <= 3; dz++) {
          if (dx * dx + dz * dz > r * r) continue;
          const isTop = y >= 13;
          const col = y <= 6
            ? PAL.bluestoneDark
            : isTop
              ? PAL.bronzeBright
              : (dx + dz) % 2 === 0
                ? PAL.ironHighlight
                : PAL.ironMid;
          const mat = y <= 6 ? 'stone_basalt' : 'metallic_forged';
          setMat(g, bx + dx, y, bz + dz, col, mat);
        }
      }
    }
    // Forged-iron shackle loop extending inward with hollow eyelet
    const sx = ox > 0 ? -1 : 1;
    const sz = oz > 0 ? -1 : 1;
    for (let y = 11; y <= 15; y++) {
      for (let k = 1; k <= 3; k++) {
        setMat(g, bx + sx * k, y, bz + sz * k, PAL.ironHighlight, 'metallic_forged');
      }
    }
    // Hollow out the eyelet center via g.clear()
    clearAt(g, bx + sx * 2, 13, bz + sz * 2);
  }
}

/**
 * Monumental tapered obsidian obelisk (y = 16..98) with a deep vertical jagged rift
 * carved via g.clear(), packed with violet calamity crystal shards and crimson energy veins.
 */
function buildObeliskAndRift(g) {
  for (let y = 16; y <= 98; y++) {
    const { hx, hz } = obeliskHalfExtents(y);
    const cham = Math.max(1.2, hx * 0.24);
    const rxCenter = riftCenterX(y);
    // Rift widens at mid-shaft and pinches near base and apex
    const riftEnv = Math.sin(clamp((y - 18) / (89 - 18), 0, 1) * Math.PI);
    const riftHalfW = y >= 19 && y <= 88 ? 1.15 + riftEnv * 2.05 : 0;

    for (let x = Math.floor(CX - hx - 1); x <= Math.ceil(CX + hx + 1); x++) {
      for (let z = Math.floor(CZ - hz - 1); z <= Math.ceil(CZ + hz + 1); z++) {
        const ax = Math.abs(x - CX);
        const az = Math.abs(z - CZ);
        if (ax > hx || az > hz) continue;
        if (ax + az > hx + hz - cham) continue;

        const n = hash3(x, y, z);
        // Sculpted stepped reliefs & battle scars along outer flanks
        const onOuterX = ax >= hx - 1.1;
        const onOuterZ = az >= hz - 1.1;
        const onChamfer = ax + az >= hx + hz - cham - 1.1;
        if ((onOuterX || onChamfer) && y > 22 && y < 86 && n < 0.08) continue;

        // Horizontal carved rune-groove bands every 12 voxels
        const isGroove = (y === 25 || y === 44 || y === 65) && (onOuterX || onOuterZ) && !onChamfer;
        if (isGroove && n > 0.25) continue;

        let col = PAL.obsidianDark;
        if (onChamfer) {
          col = n > 0.45 ? PAL.obsidianEdge : PAL.obsidianMid;
        } else if (onOuterX || onOuterZ) {
          col = n > 0.65 ? PAL.obsidianEdge : n > 0.28 ? PAL.obsidianMid : PAL.obsidianDark;
        } else {
          col = n > 0.5 ? PAL.obsidianDark : PAL.obsidianVoid;
        }
        setMat(g, x, y, z, col, 'stone_obsidian');

        // Carve the jagged vertical calamity rift across front and back
        if (riftHalfW > 0) {
          const jagged = (hash3(Math.round(x * 0.5), y, Math.round(z * 0.5)) - 0.5) * 1.1;
          const distRift = Math.abs(x - rxCenter + jagged);

          if (distRift < riftHalfW) {
            // Deep hollow rift cavity from both front and back faces, keeping a jagged spine
            if (az > 2.2) {
              clearAt(g, x, y, z);
            } else {
              // Deep inner core: crimson/violet crystal heart
              const corePulse = Math.abs(Math.sin(y * 0.28 + z * 0.4));
              if (distRift < 0.85 && az <= 1.2) {
                const c = corePulse > 0.72 ? PAL.riftCore : PAL.riftScarlet;
                setMat(g, x, y, z, c, 'emissive_rune');
              } else {
                const c = n > 0.55 ? PAL.riftOrchid : n > 0.22 ? PAL.riftPurple : PAL.riftVioletDeep;
                setMat(g, x, y, z, c, 'translucent_crystal');
              }
            }
          } else if (distRift < riftHalfW + 1.35 && (onOuterZ || az >= hz - 2.2)) {
            // Searing glowing fracture rim along the rift lips
            const rimCol = n > 0.55 ? PAL.riftScarlet : PAL.riftCrimson;
            setMat(g, x, y, z, rimCol, 'emissive_rune');
          }
        }
      }
    }

    // Secondary branching fracture veins radiating sideways from the rift
    if (y >= 24 && y <= 80 && y % 9 === 0) {
      const dir = (y / 9) % 2 === 0 ? 1 : -1;
      for (let step = 1; step <= 6; step++) {
        const fx = Math.round(rxCenter + dir * (riftHalfW + step));
        const fy = y + Math.round(step * 0.45 * dir);
        const { hx: chx, hz: chz } = obeliskHalfExtents(fy);
        if (Math.abs(fx - CX) <= chx - 1) {
          const zf = Math.round(CZ + chz - 0.5);
          const zb = Math.round(CZ - chz + 0.5);
          const vCol = step <= 2 ? PAL.riftScarlet : step <= 4 ? PAL.riftCrimson : PAL.riftPurple;
          const vMat = step <= 4 ? 'emissive_rune' : 'translucent_crystal';
          setMat(g, fx, fy, zf, vCol, vMat);
          setMat(g, fx, fy, zb, vCol, vMat);
        }
      }
    }
  }

  // Jagged calamity crystal clusters jutting slightly out of the rift recess (3 focal clusters)
  const crystalNodes = [
    { y0: 39, dirZ: 1, len: 5, tiltY: 1 },
    { y0: 41, dirZ: -1, len: 4, tiltY: 1 },
    { y0: 61, dirZ: 1, len: 6, tiltY: 1 },
    { y0: 63, dirZ: -1, len: 5, tiltY: -1 },
    { y0: 81, dirZ: 1, len: 4, tiltY: 1 },
  ];
  for (const cn of crystalNodes) {
    const rx = Math.round(riftCenterX(cn.y0));
    const { hz } = obeliskHalfExtents(cn.y0);
    for (let s = 0; s <= cn.len; s++) {
      const t = s / cn.len;
      const cz = Math.round(CZ + cn.dirZ * (1.5 + t * (hz + 1.2)));
      const cy = Math.round(cn.y0 + s * 0.55 * cn.tiltY);
      const rad = s < cn.len - 1 ? 1 : 0;
      for (let dx = -rad; dx <= rad; dx++) {
        for (let dy = -rad; dy <= rad; dy++) {
          if (Math.abs(dx) + Math.abs(dy) > rad + 0.2) continue;
          const isTip = s >= cn.len - 1;
          const col = isTip
            ? PAL.riftCore
            : s >= cn.len - 2
              ? PAL.riftScarlet
              : (dx === 0 && dy === 0)
                ? PAL.riftOrchid
                : PAL.riftPurple;
          const mat = isTip || s >= cn.len - 2 ? 'emissive_rune' : 'translucent_crystal';
          setMat(g, rx + dx, cy + dy, cz, col, mat);
        }
      }
    }
  }
}

/**
 * Three heavy riveted forged-iron containment collars wrapping the fractured obelisk,
 * each fitted with front/rear bronze-rimmed octagonal warding seal plaques,
 * plus four diagonal forged-iron restraining chains anchored to the plinth bollards.
 */
function buildContainmentBandsAndChains(g) {
  const bands = [
    { yMin: 28, yMax: 34, plaqueH: 5, plaqueW: 5 },
    { yMin: 50, yMax: 55, plaqueH: 4, plaqueW: 4 },
    { yMin: 71, yMax: 75, plaqueH: 4, plaqueW: 4 },
  ];

  for (const b of bands) {
    const yMid = Math.round((b.yMin + b.yMax) * 0.5);
    for (let y = b.yMin; y <= b.yMax; y++) {
      const { hx, hz } = obeliskHalfExtents(y);
      const bx = Math.ceil(hx) + 2;
      const bz = Math.ceil(hz) + 2;
      const cham = Math.max(1.5, bx * 0.24);
      const isEdgeRow = y === b.yMin || y === b.yMax;

      for (let x = CX - bx; x <= CX + bx; x++) {
        for (let z = CZ - bz; z <= CZ + bz; z++) {
          const ax = Math.abs(x - CX);
          const az = Math.abs(z - CZ);
          if (ax > bx || az > bz) continue;
          if (ax + az > bx + bz - cham) continue;
          // Shell thickness 2 voxels around obelisk perimeter
          const insideObelisk = ax <= hx - 0.5 && az <= hz - 0.5 && ax + az <= hx + hz - cham + 0.5;
          if (insideObelisk) continue;

          const isRivet = !isEdgeRow && y === yMid && ((ax % 4 === 0 && az >= bz - 1) || (az % 4 === 0 && ax >= bx - 1));
          const col = isRivet
            ? PAL.bronzeBright
            : isEdgeRow
              ? PAL.ironHighlight
              : (x + y + z) % 3 === 0
                ? PAL.ironMid
                : PAL.ironDeep;
          setMat(g, x, y, z, col, 'metallic_forged');
        }
      }
    }

    // Front (+Z) and Rear (-Z) octagonal bronze-rimmed warding seal plaques
    const { hz: midHz } = obeliskHalfExtents(yMid);
    const pzFront = CZ + Math.ceil(midHz) + 3;
    const pzRear = CZ - Math.ceil(midHz) - 3;

    for (const pz of [pzFront, pzRear]) {
      const dirZ = pz > CZ ? 1 : -1;
      for (let dy = -b.plaqueH; dy <= b.plaqueH; dy++) {
        for (let dx = -b.plaqueW; dx <= b.plaqueW; dx++) {
          const manh = Math.abs(dx) + Math.abs(dy);
          if (manh > b.plaqueW + b.plaqueH - 2) continue;

          const isRim =
            Math.abs(dx) === b.plaqueW ||
            Math.abs(dy) === b.plaqueH ||
            manh >= b.plaqueW + b.plaqueH - 3;
          const isRuneCross = (dx === 0 && Math.abs(dy) <= 2) || (dy === 0 && Math.abs(dx) <= 2);

          // Backing iron plate connecting cleanly to the collar
          setMat(g, CX + dx, yMid + dy, pz - dirZ, PAL.ironDeep, 'metallic_forged');

          if (isRuneCross) {
            const c = dx === 0 && dy === 0 ? PAL.riftCore : PAL.riftScarlet;
            setMat(g, CX + dx, yMid + dy, pz, c, 'emissive_rune');
          } else if (isRim) {
            setMat(g, CX + dx, yMid + dy, pz, PAL.bronzeBright, 'metallic_forged');
          } else {
            const c = (dx + dy) % 2 === 0 ? PAL.bronzeDark : PAL.ironMid;
            setMat(g, CX + dx, yMid + dy, pz, c, 'metallic_forged');
          }
        }
      }
    }
  }

  // Four taut diagonal forged-iron restraining chains from Band 1 (y=31) to the 4 corner bollards (y=13)
  const { hx: b1x, hz: b1z } = obeliskHalfExtents(31);
  const chainSpecs = [
    { x0: CX - Math.ceil(b1x) - 1, y0: 31, z0: CZ - Math.ceil(b1z) - 1, x1: CX - 20, y1: 13, z1: CZ - 16 },
    { x0: CX + Math.ceil(b1x) + 1, y0: 31, z0: CZ - Math.ceil(b1z) - 1, x1: CX + 20, y1: 13, z1: CZ - 16 },
    { x0: CX - Math.ceil(b1x) - 1, y0: 31, z0: CZ + Math.ceil(b1z) + 1, x1: CX - 20, y1: 13, z1: CZ + 16 },
    { x0: CX + Math.ceil(b1x) + 1, y0: 31, z0: CZ + Math.ceil(b1z) + 1, x1: CX + 20, y1: 13, z1: CZ + 16 },
  ];

  for (const ch of chainSpecs) {
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      // Slight heavy iron catenary sag
      const sag = Math.sin(t * Math.PI) * 1.6;
      const cx = ch.x0 + (ch.x1 - ch.x0) * t;
      const cy = ch.y0 + (ch.y1 - ch.y0) * t - sag;
      const cz = ch.z0 + (ch.z1 - ch.z0) * t;

      const linkPhase = i % 4;
      const thick = linkPhase === 0 || linkPhase === 2 ? 1 : 0;
      for (let dx = -thick; dx <= thick; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          for (let dz = -thick; dz <= thick; dz++) {
            if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > 2) continue;
            const col = (dx === 0 && dy === 1) ? PAL.ironHighlight : linkPhase === 1 ? PAL.ironDeep : PAL.ironMid;
            setMat(g, cx + dx, cy + dy, cz + dz, col, 'metallic_forged');
          }
        }
      }
      // Carve alternating chain-link apertures via g.clear() on every 6th interior step
      if (i > 4 && i < steps - 4 && i % 6 === 0) {
        clearAt(g, cx, cy, cz);
      }
    }
  }
}

/**
 * Dual-signature build entry point.
 */
export function build(idOrCtx = {}, maybeCtx) {
  const isStr = typeof idOrCtx === 'string';
  const resolvedId = isStr && idOrCtx.trim() ? idOrCtx : entryId;
  const ctx = (isStr ? maybeCtx : idOrCtx) || {};
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  buildPlinth(g);
  buildObeliskAndRift(g);
  buildContainmentBandsAndChains(g);

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');

  return finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: '灾厄裂隙镇碑',
  nameEn: 'Calamity Rift Stele',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});
