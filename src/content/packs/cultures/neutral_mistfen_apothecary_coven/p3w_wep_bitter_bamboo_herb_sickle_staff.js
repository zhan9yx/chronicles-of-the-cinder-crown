/**
 * @file src/content/packs/cultures/neutral_mistfen_apothecary_coven/p3w_wep_bitter_bamboo_herb_sickle_staff.js
 * Phase 3 Wave P3A30 (Part B Apothecary Portable Staff Weapon - AtomicSpec v1 item):
 * `c3_mf_wep_bitter_bamboo_herb_sickle_staff` (苦竹采药镰杖 / Bitter-Bamboo Herb Sickle Staff).
 *
 * High-detail Skill 06 & 13 craft (0.008m voxel scale, <= 0.008m staff craft standard):
 * - Segmented emerald-black bitter-bamboo long staff with raised bamboo nodes, bronze butt cap,
 *   and criss-cross hemp-cord mid-grip (`thatch` + `timber` + `forged_metal`).
 * - Top sweeping crescent forged-bronze herb-gathering sickle blade with engraved botanical motifs
 *   (`forged_metal`, >= 2x2 hooked tip for LOD1 stability).
 * - Side-hung pear-shaped translucent crystal potion vial (`translucent_crystal`) filled with
 *   luminous emerald-green elixir (`emissive_rune`, vivid in LOD0 & LOD1) and a tied dried-herb bundle.
 * - Zero heavy pedestal or stand; bronze butt cap rests cleanly at y = 0 (groundOffsetY = 0, bufMinY = 0).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c3_mf_wep_bitter_bamboo_herb_sickle_staff';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.008; // <= 0.008m apothecary staff precision scale
const DIM_X = 56;
const DIM_Y = 216;
const DIM_Z = 24;
const CX = 24;
const CZ = 12;

// Positive bounding box matching built LOD0 geometry (w, h, d in meters)
const SIZE_M = Object.freeze([0.336, 1.688, 0.072]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'sickle_staff',
      'staff',
      'mistfen',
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
  bambooBlack: 0x16241d,
  bambooDeep: 0x203b2c,
  bambooJade: 0x2f5940,
  bambooHighlight: 0x457856,
  bambooNode: 0x121c16,
  hempDark: 0x6b5539,
  hempMid: 0x997c54,
  hempLight: 0xc2a576,
  bronzeDeep: 0x5c421d,
  bronzeMid: 0x9c7232,
  bronzeBright: 0xcfa04c,
  bronzeEdge: 0xedd07e,
  verdigris: 0x4a8c76,
  herbDark: 0x3b522c,
  herbSage: 0x67854b,
  herbBlossom: 0x9e63b8,
  glassTint: 0x9ad9c8,
  elixirDeep: 0x10a85c,
  elixirJade: 0x32f08a,
  elixirBright: 0x9effc7,
});

function setSafe(g, x, y, z, col, mat = 'timber') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
  g.set(ix, iy, iz, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'timber') {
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

function staffCenterX(y) {
  // Subtle wild-bamboo organic curve along the shaft
  return CX - Math.sin((y / 176) * Math.PI) * 1.4;
}

function buildBitterBambooShaftAndGrip(g) {
  const nodeYs = [24, 48, 72, 120, 144, 166];

  // 1. Weathered forged-bronze butt ferrule cap resting cleanly flat at y = 0 (bufMinY === 0)
  for (let y = 0; y <= 5; y++) {
    const r = y === 0 ? 2.2 : 2.65;
    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dz * dz > r * r) continue;
        const col = y === 5 ? PAL.bronzeBright : (y <= 1 ? PAL.bronzeDeep : PAL.bronzeMid);
        setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
      }
    }
  }

  // 2. Segmented dark-emerald bitter-bamboo staff & criss-cross hemp-cord mid-grip (y = 6..176)
  for (let y = 6; y <= 176; y++) {
    const sx = Math.round(staffCenterX(y));
    const isGrip = y >= 78 && y <= 112;
    const isGripCollar = y === 77 || y === 113;
    const isNode = !isGrip && nodeYs.some((ny) => Math.abs(y - ny) <= 1);
    const isNodeCrease = !isGrip && nodeYs.some((ny) => y === ny);

    const r = isNode || isGripCollar ? 2.75 : (isGrip ? 2.6 : 2.3);
    const rad = Math.ceil(r);

    for (let dz = -rad; dz <= rad; dz++) {
      for (let dx = -rad; dx <= rad; dx++) {
        if (dx * dx + dz * dz > r * r) continue;

        if (isGripCollar) {
          const col = (dx + dz) % 2 === 0 ? PAL.bronzeBright : PAL.bronzeMid;
          setSafe(g, sx + dx, y, CZ + dz, col, 'forged_metal');
        } else if (isGrip) {
          // Criss-cross woven hemp rope grip wrap
          const wrapA = ((y + dx + dz) % 4 + 4) % 4;
          const wrapB = ((y - dx + dz) % 4 + 4) % 4;
          let col = PAL.hempMid;
          if (wrapA === 0 || wrapB === 0) col = PAL.hempDark;
          else if (wrapA === 2) col = PAL.hempLight;
          setSafe(g, sx + dx, y, CZ + dz, col, 'thatch');
        } else if (isNodeCrease) {
          setSafe(g, sx + dx, y, CZ + dz, PAL.bambooNode, 'timber');
        } else if (isNode) {
          const col = dx < 0 ? PAL.bambooHighlight : PAL.bambooJade;
          setSafe(g, sx + dx, y, CZ + dz, col, 'timber');
        } else {
          // Vertical emerald-black bitter-bamboo culm grain
          const stripe = Math.abs((dx * 5 + dz * 3) % 4);
          let col = PAL.bambooDeep;
          if (dx < 0 && stripe === 0) col = PAL.bambooHighlight;
          else if (stripe <= 1) col = PAL.bambooJade;
          else if (dx > 0) col = PAL.bambooBlack;
          setSafe(g, sx + dx, y, CZ + dz, col, 'timber');
        }
      }
    }
  }
}

function buildBronzeCrescentSickleHead(g) {
  const topX = Math.round(staffCenterX(176));

  // Heavy forged-bronze socket collar with botanical verdigris & leaf rivets (y = 170..183)
  for (let y = 170; y <= 183; y++) {
    const r = y >= 179 ? 3.3 : 2.95;
    for (let dz = -4; dz <= 4; dz++) {
      for (let dx = -4; dx <= 4; dx++) {
        if (dx * dx + dz * dz > r * r) continue;
        const isRing = y === 171 || y === 177 || y === 182;
        const isPatina = (y === 174 || y === 175) && Math.abs(dz) >= 2;
        let col = PAL.bronzeMid;
        if (isRing) col = PAL.bronzeBright;
        else if (isPatina) col = PAL.verdigris;
        else if (dx > 0) col = PAL.bronzeDeep;
        setSafe(g, topX + dx, y, CZ + dz, col, 'forged_metal');
      }
    }
  }

  // Sweeping Crescent Forged-Bronze Herb-Gathering Sickle Blade (arches up to y = 207 & hooks to x = topX+24)
  const arcSteps = 68;
  for (let i = 0; i <= arcSteps; i++) {
    const t = i / arcSteps; // 0 at staff crown -> 1 at downward-hooked sickle beak
    // Parametric sickle arc: rises cleanly out of collar, sweeps wide over +X, hooks downward
    const ang = Math.PI * 0.96 - t * Math.PI * 1.14; // ~173 deg -> -32 deg
    const bx = topX + 11.5 + Math.cos(ang) * 13.5;
    const by = 191.5 + Math.sin(ang) * 14.2;

    // Blade chord width: stout near tang, broad curved belly at apex, tapering cleanly to >= 2x2 beak
    const chord = t < 0.72
      ? 2.8 + Math.sin(t * Math.PI) * 2.2
      : Math.max(1.2, 4.4 * (1 - ((t - 0.72) / 0.28) * 0.72));

    // Radial outward direction from arc center (topX + 11.5, 191.5)
    const rx = Math.cos(ang);
    const ry = Math.sin(ang);

    for (let dr = -chord; dr <= chord; dr += 0.5) {
      const px = bx + rx * dr;
      const py = by + ry * dr;
      const isInnerCuttingEdge = dr <= -chord + 1.2;
      const isOuterSpine = dr >= chord - 1.1;
      const halfZ = isInnerCuttingEdge ? 0 : (Math.abs(dr) > chord - 1.8 ? 1 : 2);

      for (let dz = -halfZ; dz <= halfZ; dz++) {
        let col = PAL.bronzeMid;
        if (isInnerCuttingEdge || t > 0.88) {
          col = PAL.bronzeEdge;
        } else if (isOuterSpine) {
          col = PAL.bronzeDeep;
        } else {
          // Engraved botanical herb-vine & verdigris filigree motif along sickle blade flat
          const motif = Math.sin(t * 26 + dr * 1.4);
          if (Math.abs(dz) === halfZ && motif > 0.72) col = PAL.verdigris;
          else if (Math.abs(dz) === halfZ && motif < -0.55) col = PAL.bronzeBright;
        }
        setSafe(g, px, py, CZ + dz, col, 'forged_metal');
      }
      // Guarantee >= 2 voxels thickness along inner razor edge for LOD1 stability
      if (halfZ === 0) {
        setSafe(g, px, py, CZ - 1, PAL.bronzeEdge, 'forged_metal');
      }
    }
  }
}

function buildHangingPotionVialAndHerbBundle(g) {
  const topX = Math.round(staffCenterX(174));

  // 1. Forged-bronze side lantern/vial hook extending toward -X (x = topX-10..topX-2, y = 171..176)
  boxSafe(g, topX - 9, 174, CZ - 1, topX - 2, 175, CZ, PAL.bronzeBright, 'forged_metal');
  boxSafe(g, topX - 10, 171, CZ - 1, topX - 9, 175, CZ, PAL.bronzeBright, 'forged_metal');

  // Taut 2x2 hemp suspension cord descending from hook to vial neck (y = 163..172)
  const vx = topX - 9;
  boxSafe(g, vx, 163, CZ - 1, vx + 1, 172, CZ, PAL.hempLight, 'thatch');

  // 2. Pear-Shaped Translucent Crystal Potion Vial filled with Luminous Emerald-Green Elixir (y = 143..165)
  // Cork stopper & hemp neck-tie (y = 162..165)
  boxSafe(g, vx - 1, 163, CZ - 1, vx + 1, 165, CZ + 1, PAL.hempMid, 'timber');
  boxSafe(g, vx - 1, 161, CZ - 2, vx + 2, 162, CZ + 1, PAL.hempDark, 'thatch');

  // Bottle neck (`translucent_crystal`, y = 158..161)
  for (let y = 158; y <= 161; y++) {
    for (let dz = -2; dz <= 2; dz++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.hypot(dx, dz) > 1.9) continue;
        setSafe(g, vx + dx, y, CZ + dz, PAL.glassTint, 'translucent_crystal');
      }
    }
  }

  // Round pear-shaped glass belly (y = 144..157): outer `translucent_crystal` shell + glowing `emissive_rune` elixir
  const bellyCy = 150.5;
  for (let y = 144; y <= 157; y++) {
    const ny = (y - bellyCy) / 6.5; // -1..1
    const r = Math.sqrt(Math.max(0, 1 - ny * ny)) * (ny < 0 ? 4.2 : 3.9);
    const rad = Math.ceil(r);
    for (let dz = -rad; dz <= rad; dz++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const dist = Math.hypot(dx, dz);
        if (dist > r) continue;

        const isOuterGlassShell = dist >= r - 1.1 || y >= 155 || y === 144;
        if (isOuterGlassShell && y >= 154) {
          // Upper empty air-space glass wall (`translucent_crystal`)
          setSafe(g, vx + dx, y, CZ + dz, PAL.glassTint, 'translucent_crystal');
        } else if (y >= 145 && y <= 154 && dist <= r - 0.5) {
          // Luminous emerald-green apothecary elixir (`emissive_rune`, thick core for vivid LOD0 & LOD1 glow)
          const col = dist <= 1.6
            ? PAL.elixirBright
            : (y >= 152 ? PAL.elixirJade : PAL.elixirDeep);
          setSafe(g, vx + dx, y, CZ + dz, col, 'emissive_rune');
        } else {
          setSafe(g, vx + dx, y, CZ + dz, PAL.glassTint, 'translucent_crystal');
        }
      }
    }
  }

  // 3. Tied Dried-Herb Bundle hanging from the +X side of the bronze socket collar (y = 149..171)
  const hx = topX + 5;
  // Hemp tie cord linking bundle top to collar
  boxSafe(g, topX + 2, 169, CZ - 1, hx + 1, 171, CZ, PAL.hempLight, 'thatch');
  // Upside-down flaring dried mistfen herb sprigs & muted lavender blossoms
  for (let y = 150; y <= 169; y++) {
    const t = (169 - y) / 19; // 0 at tied stem top -> 1 at splayed leaf tips
    const spread = 1.4 + t * 2.6;
    const isTwineTie = y >= 164 && y <= 166;
    const rad = Math.ceil(spread);
    for (let dz = -rad; dz <= rad; dz++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const dist = Math.hypot(dx, dz);
        if (dist > spread) continue;
        // Organic ragged sprig silhouette near bottom tips
        if (t > 0.65 && (Math.abs(dx * 3 + dz * 5 + y) % 3 === 0) && dist > spread - 1.1) continue;
        if (isTwineTie) {
          setSafe(g, hx + dx, y, CZ + dz, PAL.hempLight, 'thatch');
        } else {
          const isBlossom = t > 0.55 && ((dx + y * 2 + dz) % 7 === 0);
          const col = isBlossom
            ? PAL.herbBlossom
            : ((dx + y) % 2 === 0 ? PAL.herbSage : PAL.herbDark);
          setSafe(g, hx + dx, y, CZ + dz, col, 'foliage');
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  });

  buildBitterBambooShaftAndGrip(g);
  buildBronzeCrescentSickleHead(g);
  buildHangingPotionVialAndHerbBundle(g);

  return finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id,
  name: '苦竹采药镰杖',
  nameZh: '苦竹采药镰杖',
  nameEn: 'Bitter-Bamboo Herb Sickle Staff',
  category: 'weapon',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
