/**
 * @file src/content/packs/weapons_tools/p3w_wep_astral_starchart_scribe_rapier.js
 * Phase 3 Wave P3A17 (Part B Portable Weapon - AtomicSpec v1 item):
 * `c5_wt_wep_astral_starchart_scribe_rapier` (星图书记官刺剑 / Astral Starchart Scribe Rapier).
 *
 * High-detail Skill 06 & 13 craft (0.008m voxel scale, <= 0.009m fine weapon standard):
 * - Slender diamond-section astral-silver rapier blade (`forged_metal`, >= 2x2 to tip for LOD1 safety).
 * - Openwork brass armillary-sphere swept-hilt guard with intersecting ecliptic rings,
 *   S-curved quillons, and knuckle-bow (`forged_metal`).
 * - Glowing faceted starlight sapphire inlaid at the guard heart (`emissive_rune`, LOD0 & LOD1 vivid).
 * - Deep-blue velvet grip spirally wrapped with gleaming silver wire and spherical astrolabe pommel.
 * - Zero heavy pedestal or stand; pommel rests cleanly at y = 0 (groundOffsetY = 0, bufMinY = 0).
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c5_wt_wep_astral_starchart_scribe_rapier';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.008; // <= 0.009m portable weapon fine detail standard
const DIM_X = 44;
const DIM_Y = 160;
const DIM_Z = 36;
const CX = 22;
const CZ = 18;

const BLADE_TOP_Y = 149;

// Positive bounding box matching built LOD0 geometry (w, h, d in meters)
const SIZE_M = Object.freeze([0.272, 1.2, 0.152]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'rapier',
      'forged_blade',
      'one_handed_sword',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

const PAL = Object.freeze({
  astralDark: 0x6f7f99,
  astralMid: 0xa8bad4,
  astralBright: 0xd4e2f5,
  astralEdge: 0xf0f7ff,
  brassDeep: 0x7d5a1c,
  brassMid: 0xb88b32,
  brassBright: 0xe3ba5b,
  brassHighlight: 0xf5da84,
  velvetDeep: 0x16224a,
  velvetMid: 0x223670,
  velvetBright: 0x324d96,
  enamelNavy: 0x101833,
  silverWire: 0xd8e4f2,
  sapphireDeep: 0x1b64e8,
  sapphireMid: 0x3b9eff,
  sapphireBright: 0x8ce0ff,
});

function setSafe(g, x, y, z, col, mat = 'matte') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
  g.set(ix, iy, iz, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'matte') {
  const ax = Math.max(0, Math.min(Math.round(x0), Math.round(x1)));
  const bx = Math.min(DIM_X - 1, Math.max(Math.round(x0), Math.round(x1)));
  const ay = Math.max(0, Math.min(Math.round(y0), Math.round(y1)));
  const by = Math.min(DIM_Y - 1, Math.max(Math.round(y0), Math.round(y1)));
  const az = Math.max(0, Math.min(Math.round(z0), Math.round(z1)));
  const bz = Math.min(DIM_Z - 1, Math.max(Math.round(z0), Math.round(z1)));
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.set(x, y, z, col, mat);
      }
    }
  }
}

function drawArc2x2(g, pts, col, mat = 'forged_metal') {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0, z0] = pts[i];
    const [x1, y1, z1] = pts[i + 1];
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const fx = Math.round(x0 + (x1 - x0) * t);
      const fy = Math.round(y0 + (y1 - y0) * t);
      const fz = Math.round(z0 + (z1 - z0) * t);
      boxSafe(g, fx, fy, fz, fx + 1, fy + 1, fz + 1, col, mat);
    }
  }
}

function buildAstrolabePommelAndVelvetGrip(g) {
  // Spherical astrolabe counterweight pommel resting cleanly at y = 0 (bufMinY === 0)
  const pommelCy = 4.5;
  for (let y = 0; y <= 9; y++) {
    for (let dz = -5; dz <= 5; dz++) {
      for (let dx = -5; dx <= 5; dx++) {
        const dy = y - pommelCy;
        const dist = Math.hypot(dx, dy * 1.05, dz);
        if (y === 0) {
          // Flat brass pommel cap base pad at y = 0
          if (dx * dx + dz * dz <= 6.2) {
            setSafe(g, CX + dx, 0, CZ + dz, PAL.brassDeep, 'forged_metal');
          }
          continue;
        }
        if (dist > 4.4) continue;
        // Raised brass equatorial & meridian astrolabe rings around deep-navy enameled sphere
        const isEquatorial = Math.abs(dy) <= 0.7;
        const isMeridianX = Math.abs(dx) <= 0.7;
        const isMeridianZ = Math.abs(dz) <= 0.7;
        if (isEquatorial || isMeridianX || isMeridianZ) {
          const col = isEquatorial ? PAL.brassHighlight : PAL.brassBright;
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        } else {
          // Midnight-blue starfield enamel quadrants with tiny silver star specks
          const isStar = Math.abs(dx) === 2 && Math.abs(dz) === 2 && (y === 3 || y === 6);
          if (isStar) {
            setSafe(g, CX + dx, y, CZ + dz, PAL.silverWire, 'forged_metal');
          } else {
            setSafe(g, CX + dx, y, CZ + dz, PAL.enamelNavy, 'matte');
          }
        }
      }
    }
  }

  // Deep-blue velvet grip spirally wrapped with gleaming silver wire (y = 10..28)
  for (let y = 10; y <= 28; y++) {
    const t = (y - 10) / 18;
    const swell = Math.sin(t * Math.PI); // subtle ergonomic barrel swell at mid-grip
    const rx = 2.25 + swell * 0.55;
    const rz = 2.05 + swell * 0.45;
    const isFerrule = y === 10 || y === 11 || y === 27 || y === 28;

    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        const norm = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (norm > 1.0) continue;

        if (isFerrule) {
          const col = y === 11 || y === 27 ? PAL.brassBright : PAL.brassDeep;
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        } else {
          // Spiral silver wire flute winding around the velvet grip
          const ang = Math.atan2(dz, dx);
          const wirePhase = Math.sin(y * 0.85 + ang * 2);
          if (norm > 0.55 && wirePhase > 0.72) {
            setSafe(g, CX + dx, y, CZ + dz, PAL.silverWire, 'forged_metal');
          } else {
            const sheen = dx < 0 ? PAL.velvetBright : (dz > 0 ? PAL.velvetMid : PAL.velvetDeep);
            setSafe(g, CX + dx, y, CZ + dz, sheen, 'matte');
          }
        }
      }
    }
  }
}

function buildArmillaryGuardAndSapphire(g) {
  const guardCy = 35;

  // Central sculpted brass hilt block & collar seating the blade tang (y = 29..34)
  for (let y = 29; y <= 34; y++) {
    const rx = y <= 31 ? 4.2 : 3.4;
    const rz = y <= 31 ? 3.5 : 2.8;
    for (let dz = -4; dz <= 4; dz++) {
      for (let dx = -5; dx <= 5; dx++) {
        if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) > 1.0) continue;
        const col = y === 30 || y === 31 ? PAL.brassBright : PAL.brassMid;
        setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
      }
    }
  }

  // S-curved astronomical brass quillons spanning X = CX-15 .. CX+15
  const rightQuillon = [
    [CX + 3, 30, CZ - 1],
    [CX + 8, 31, CZ - 1],
    [CX + 12, 33, CZ - 1],
    [CX + 15, 36, CZ - 1],
  ];
  const leftQuillon = [
    [CX - 4, 30, CZ - 1],
    [CX - 9, 29, CZ - 1],
    [CX - 13, 27, CZ - 1],
    [CX - 16, 25, CZ - 1],
  ];
  drawArc2x2(g, rightQuillon, PAL.brassBright, 'forged_metal');
  drawArc2x2(g, leftQuillon, PAL.brassBright, 'forged_metal');
  // Star-cap brass quillon finials
  boxSafe(g, CX + 14, 35, CZ - 2, CX + 16, 38, CZ + 1, PAL.brassHighlight, 'forged_metal');
  boxSafe(g, CX - 17, 23, CZ - 2, CX - 15, 26, CZ + 1, PAL.brassHighlight, 'forged_metal');

  // Swept knuckle-bow curving from +X quillon down to the astrolabe pommel
  const knuckleBow = [
    [CX + 12, 32, CZ - 1],
    [CX + 14, 24, CZ - 1],
    [CX + 13, 15, CZ - 1],
    [CX + 9, 8, CZ - 1],
    [CX + 4, 5, CZ - 1],
  ];
  drawArc2x2(g, knuckleBow, PAL.brassMid, 'forged_metal');

  // Openwork brass armillary-sphere rings encircling the ricasso (center y = 37, r = 8.5)
  const armCy = 37;
  const ringR = 8.4;
  const sampleRing = (tiltX, tiltZ, col) => {
    const steps = 64;
    const cosX = Math.cos(tiltX);
    const sinX = Math.sin(tiltX);
    const cosZ = Math.cos(tiltZ);
    const sinZ = Math.sin(tiltZ);
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const ux = Math.cos(a) * ringR;
      const uy = 0;
      const uz = Math.sin(a) * ringR;
      // Rotate around X then Z
      const y1 = uy * cosX - uz * sinX;
      const z1 = uy * sinX + uz * cosX;
      const x2 = ux * cosZ - y1 * sinZ;
      const y2 = ux * sinZ + y1 * cosZ;
      const gx = Math.round(CX + x2);
      const gy = Math.round(armCy + y2);
      const gz = Math.round(CZ + z1);
      // 2x2 ring cross-section ensures clean openwork rings at both LOD0 and LOD1
      boxSafe(g, gx, gy, gz, gx + 1, gy + 1, gz, col, 'forged_metal');
    }
  };

  // Three intersecting celestial armillary bands: equatorial, ecliptic (+42 deg), meridian (-42 deg)
  sampleRing(0.18, 0.0, PAL.brassBright);
  sampleRing(0.75, 0.55, PAL.brassMid);
  sampleRing(-0.75, -0.55, PAL.brassHighlight);

  // Starlight sapphire gem inlaid at the guard heart on both +Z and -Z faces (`emissive_rune`)
  const mountSapphire = (zSign) => {
    const zBase = CZ + zSign * 7;
    // Clawed brass bezel setting framing the sapphire
    boxSafe(g, CX - 3, guardCy - 1, zBase - 1, CX + 3, guardCy + 5, zBase + 1, PAL.brassDeep, 'forged_metal');
    // Four golden corner bezel prongs
    boxSafe(g, CX - 3, guardCy - 1, zBase + zSign, CX - 2, guardCy, zBase + zSign * 2, PAL.brassHighlight, 'forged_metal');
    boxSafe(g, CX + 2, guardCy - 1, zBase + zSign, CX + 3, guardCy, zBase + zSign * 2, PAL.brassHighlight, 'forged_metal');
    boxSafe(g, CX - 3, guardCy + 4, zBase + zSign, CX - 2, guardCy + 5, zBase + zSign * 2, PAL.brassHighlight, 'forged_metal');
    boxSafe(g, CX + 2, guardCy + 4, zBase + zSign, CX + 3, guardCy + 5, zBase + zSign * 2, PAL.brassHighlight, 'forged_metal');

    // Glowing faceted starlight sapphire core (4x4x2 solid emissive_rune for vivid LOD0 & LOD1 glow)
    const zGem0 = Math.min(zBase, zBase + zSign * 2);
    const zGem1 = Math.max(zBase, zBase + zSign * 2);
    boxSafe(g, CX - 2, guardCy, zGem0, CX + 2, guardCy + 4, zGem1, PAL.sapphireDeep, 'emissive_rune');
    boxSafe(g, CX - 1, guardCy + 1, zGem0, CX + 1, guardCy + 3, zGem1, PAL.sapphireMid, 'emissive_rune');
    boxSafe(g, CX, guardCy + 2, zBase + zSign * 2, CX, guardCy + 2, zBase + zSign * 2, PAL.sapphireBright, 'emissive_rune');
  };

  mountSapphire(1);
  mountSapphire(-1);
}

function buildDiamondAstralBlade(g) {
  // Ricasso & blade collar (y = 35..49) with engraved brass starchart calibration ticks
  for (let y = 35; y <= 49; y++) {
    const isTick = y === 39 || y === 43 || y === 47;
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -2; dx <= 2; dx++) {
        // Diamond chamfer on corners
        if (Math.abs(dx) === 2 && Math.abs(dz) === 1) continue;
        let col = Math.abs(dx) === 2 ? PAL.astralEdge : (dz === 0 ? PAL.astralMid : PAL.astralDark);
        if (isTick && Math.abs(dx) <= 1) col = PAL.brassBright;
        setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
      }
    }
  }

  // Small inlaid starlight rune dot on the upper ricasso fuller (`emissive_rune`, 2x2x3)
  boxSafe(g, CX - 1, 45, CZ - 1, CX, 46, CZ + 1, PAL.sapphireBright, 'emissive_rune');

  // Slender diamond-section astral-silver rapier blade (y = 50..BLADE_TOP_Y)
  for (let y = 50; y <= BLADE_TOP_Y; y++) {
    const t = (y - 50) / (BLADE_TOP_Y - 50);

    if (t < 0.62) {
      // Lower & middle diamond-section rapier blade (5-wide bevel X, 3-deep central spine Z)
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) === 2 && Math.abs(dz) === 1) continue;
          let col;
          if (dx === 0 && Math.abs(dz) === 1) {
            // Gleaming central diamond ridge line
            col = PAL.astralEdge;
          } else if (Math.abs(dx) === 2) {
            // Razor-bright bevel cutting edge
            col = PAL.astralBright;
          } else {
            col = dx < 0 ? PAL.astralMid : PAL.astralDark;
          }
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        }
      }
    } else if (t < 0.85) {
      // Upper tapered diamond blade (3x3 diamond cross-section)
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
          const col = dx === 0 ? PAL.astralEdge : (dx < 0 ? PAL.astralBright : PAL.astralMid);
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        }
      }
    } else {
      // Acute thrusting needle point: strictly >= 2x2 solid core to prevent LOD1 breakage
      const col = y >= BLADE_TOP_Y - 4 ? PAL.astralEdge : PAL.astralBright;
      boxSafe(g, CX - 1, y, CZ - 1, CX, y, CZ, col, 'forged_metal');
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : ITEM_ID;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  }));

  buildAstrolabePommelAndVelvetGrip(g);
  buildArmillaryGuardAndSapphire(g);
  buildDiamondAstralBlade(g);

  return finish(id, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '星图书记官刺剑',
  nameZh: '星图书记官刺剑',
  nameEn: 'Astral Starchart Scribe Rapier',
  category: 'weapon',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;

function _w7CraftPaint(g, defaultPreset = 'metal') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
