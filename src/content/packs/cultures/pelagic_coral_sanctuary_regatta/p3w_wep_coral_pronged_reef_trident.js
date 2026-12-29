/**
 * @file src/content/packs/cultures/pelagic_coral_sanctuary_regatta/p3w_wep_coral_pronged_reef_trident.js
 * Wave P3A36 - Portable Weapon (AtomicSpec v1 `item`):
 * `c4_pi_wep_coral_pronged_reef_trident` - 珊瑚礁三叉戟
 * (Coral-Pronged Reef Trident).
 *
 * Sculpted at 8mm voxel resolution (<= 0.009m, ~2.01m Pelagic Coral Sanctuary Regatta trident
 * resting directly on its spiral conch counterweight spike at Y = 0 - NO welded display base):
 *  - Composite crimson staghorn-coral (`赤红鹿角珊瑚`) & faceted translucent aquamarine
 *    sea-crystal (`translucent_crystal`) three-pronged trident head with organic antler
 *    coral side-tines and barbed crystal spear tips.
 *  - Sculpted shimmering mother-of-pearl curling wave-crest collar (`iridescent_scale`)
 *    cradling a central sea-crystal heart gem and nautical brass clamp rings (`metallic_forged`).
 *  - Deep-blue sea-stained ironwood long shaft with twin braided hemp rope grip wraps
 *    and a helically ribbed ivory-and-nacre conch counterweight spike at the butt.
 */

import {
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c4_pi_wep_coral_pronged_reef_trident';
export const entryId = id;

const VS = 0.008; // 8mm pelagic ceremonial polearm craft (<= 0.009m)
const DIM_X = 58; // 0.464m grid span
const DIM_Y = 256; // 2.048m grid span
const DIM_Z = 26; // 0.208m grid span
const CX = 29;
const CZ = 13;

const MAT_CRYSTAL = 'glass';
const MAT_PEARL = 'scale';
const MAT_METAL = 'brass';
const MAT_CORAL = 'stone';
const MAT_WOOD = 'timber';
const MAT_HEMP = 'fabric';
const MAT_SHELL = 'plaster';

// Outer bounding dimensions in meters (aligned to exact measured build bounds)
const SIZE_M = Object.freeze([0.392, 2.008, 0.072]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'trident',
      'polearm',
      'pelagic_isles',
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

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function pickPalette(palette, t) {
  const idx = Math.max(0, Math.min(palette.length - 1, Math.floor(t * palette.length)));
  return palette[idx];
}

// Crimson staghorn reef coral (`赤红鹿角珊瑚`)
const CORAL_DEEP = 0x8f1a22;
const CORAL_MID = 0xbd2c32;
const CORAL_BRIGHT = 0xdf4b45;
const CORAL_TIP = 0xf57c69;
const CORAL_PAL = [CORAL_DEEP, CORAL_MID, CORAL_BRIGHT, CORAL_TIP];

// Translucent aquamarine sea-crystal (`海蓝晶石`)
const AQUA_DEEP = 0x1d89c4;
const AQUA_MID = 0x48bce8;
const AQUA_BRIGHT = 0x8ee2fc;
const AQUA_PURE = 0xd9f7ff;
const AQUA_PAL = [AQUA_DEEP, AQUA_MID, AQUA_BRIGHT, AQUA_PURE];

// Shimmering mother-of-pearl (`珍珠母贝`)
const PEARL_TEAL = 0x95d8df;
const PEARL_MINT = 0xc2f2ee;
const PEARL_LILAC = 0xe1daf5;
const PEARL_FOAM = 0xf2faf9;
const PEARL_PAL = [PEARL_TEAL, PEARL_MINT, PEARL_LILAC, PEARL_FOAM];

// Deep-blue sea-stained ironwood shaft (`深蓝铁木`)
const BLUEWOOD_DEEP = 0x152233;
const BLUEWOOD_DARK = 0x1f334a;
const BLUEWOOD_MID = 0x2c4766;
const BLUEWOOD_LIGHT = 0x3d5e82;
const BLUEWOOD_PAL = [BLUEWOOD_DEEP, BLUEWOOD_DARK, BLUEWOOD_MID, BLUEWOOD_LIGHT];

// Braided maritime hemp rope (`缠麻`)
const HEMP_SEAM = 0x6b5537;
const HEMP_DARK = 0x8c714b;
const HEMP_MID = 0xad8f63;
const HEMP_LIGHT = 0xc9ad7e;
const HEMP_PAL = [HEMP_DARK, HEMP_MID, HEMP_LIGHT];

// Conch shell outer ivory & blush
const CONCH_BLUSH = 0xdba998;
const CONCH_CREAM = 0xede0cf;
const CONCH_GROOVE = 0xa87c6d;

// Nautical brass binding rings
const BRASS_MID = 0xc49c3f;
const BRASS_BRIGHT = 0xe8c66b;

function sculptReefTrident(g) {
  // ---------------------------------------------------------------------------
  // 1. Spiral Conch-Shell Counterweight Butt Spike (`尾端海螺配重尖`, y = 0..22)
  //    Rests directly on its hardened nacre tip at Y = 0 (NO welded display base)
  // ---------------------------------------------------------------------------
  for (let y = 0; y <= 22; y++) {
    let r;
    if (y <= 12) {
      // Spiral tapering conch cone expanding from sharp tip at y = 0 to broad whorl at y = 12
      const t = y / 12;
      r = 0.85 + Math.pow(t, 0.85) * 3.85;
    } else if (y <= 19) {
      // Upper conch shoulder tapering cleanly into the shaft collar
      const t = (y - 12) / 7;
      r = 4.7 - t * 2.1;
    } else {
      // Brass & hemp transition collar (y = 20..22)
      r = y === 21 ? 2.95 : 2.65;
    }

    const rCeil = Math.ceil(r + 0.8);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const ang = Math.atan2(dz, dx);
        // Subtle helical spiral ridge around the conch cone
        const spiralBump = y <= 18 ? Math.sin(y * 0.72 + ang * 2.0) * 0.45 : 0;
        const dist = Math.hypot(dx, dz);
        if (dist > r + spiralBump) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const n = hash3(x, y, z);

        if (y >= 20) {
          g.set(x, y, z, y === 21 ? BRASS_BRIGHT : BRASS_MID, MAT_METAL);
        } else if (y <= 3) {
          // Iridescent hardened nacre butt point
          g.set(x, y, z, pickPalette(PEARL_PAL, 0.4 + n * 0.55), MAT_PEARL);
        } else {
          // Spiral conch shell ribs: alternating blush/cream whorls with mother-of-pearl lip
          const whorl = ((y * 0.55 + (ang / Math.PI) * 1.5) % 2.4 + 2.4) % 2.4;
          if (whorl < 0.42) {
            g.set(x, y, z, CONCH_GROOVE, MAT_SHELL);
          } else if (whorl > 1.85 && dist > r - 0.9) {
            g.set(x, y, z, pickPalette(PEARL_PAL, n), MAT_PEARL);
          } else {
            g.set(x, y, z, n > 0.45 ? CONCH_CREAM : CONCH_BLUSH, MAT_SHELL);
          }
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Deep-Blue Ironwood Long Shaft with Hemp Rope Grip Wraps (`深蓝铁木缠麻长杆`)
  //    (y = 23..184)
  // ---------------------------------------------------------------------------
  for (let y = 23; y <= 184; y++) {
    const inLowerHemp = y >= 54 && y <= 88;
    const inUpperHemp = y >= 122 && y <= 156;
    const inHemp = inLowerHemp || inUpperHemp;
    const isHempEnd = y === 54 || y === 88 || y === 122 || y === 156;

    let baseR = 2.25;
    if (y >= 170) baseR = 2.25 + ((y - 170) / 14) * 0.85;
    if (inHemp) baseR += 0.38;

    const rCeil = Math.ceil(baseR + 0.5);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const dist = Math.hypot(dx, dz);
        if (dist > baseR) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const n = hash3(x, y, z);

        if (isHempEnd && dist >= baseR - 0.9) {
          // Crimson coral-dyed cord whipping framing the hemp wraps
          g.set(x, y, z, n > 0.4 ? CORAL_BRIGHT : CORAL_MID, MAT_HEMP);
        } else if (inHemp) {
          // Braided hemp spiral grip wrap
          const ang = Math.atan2(dz, dx);
          const coil = ((y * 0.68 + (ang / Math.PI) * 1.2) % 2.1 + 2.1) % 2.1;
          if (coil < 0.36) {
            g.set(x, y, z, HEMP_SEAM, MAT_HEMP);
          } else {
            g.set(x, y, z, pickPalette(HEMP_PAL, 0.2 + n * 0.75), MAT_HEMP);
          }
        } else {
          // Sea-stained deep-blue ironwood with subtle inlaid mother-of-pearl wave ribbon
          const ang = Math.atan2(dz, dx);
          const waveRibbon = Math.abs(((y * 0.22 + (ang / Math.PI) * 2.0) % 6.0 + 6.0) % 6.0 - 3.0);
          const isPearlInlay =
            dist >= baseR - 0.82 &&
            ((y >= 94 && y <= 116) || (y >= 160 && y <= 174)) &&
            waveRibbon < 0.42;

          if (isPearlInlay) {
            g.set(x, y, z, pickPalette(PEARL_PAL, (y % 4) / 4), MAT_PEARL);
          } else {
            const grain = Math.sin(y * 0.14 + dx * 1.2 - dz * 0.9) * 0.5 + 0.5;
            g.set(x, y, z, pickPalette(BLUEWOOD_PAL, grain * 0.65 + n * 0.35), MAT_WOOD);
          }
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Mother-of-Pearl Wave-Crest Guard Collar (`珍珠母贝浪花护领`, y = 180..198)
  //    Curling twin iridescent ocean-wave crests cradling a faceted aquamarine gem
  // ---------------------------------------------------------------------------
  // Brass ferrule ring supporting the wave collar (y = 181..184)
  for (let y = 181; y <= 184; y++) {
    const r = 3.6 + (y - 181) * 0.25;
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        if (Math.hypot(dx, dz) > r) continue;
        g.set(CX + dx, y, CZ + dz, y === 183 ? BRASS_BRIGHT : BRASS_MID, MAT_METAL);
      }
    }
  }

  // Sculpted curling twin mother-of-pearl waves fanning out to +/-X
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 40; i++) {
      const f = i / 40; // 0 at center collar -> 1 at curling foam tip
      // Sweeps outward to +/-13.5 voxels and curls inward like a breaking crest
      const wx = CX + side * (2.5 + Math.sin(f * Math.PI * 0.68) * 11.5);
      const wy = 185 + Math.pow(f, 0.8) * 11.0 - Math.pow(Math.max(0, f - 0.72) / 0.28, 2) * 3.8;
      const halfThickY = Math.max(0.7, (1 - f * 0.65) * 3.0);
      const halfThickZ = Math.max(0.65, (1 - f * 0.6) * 2.5);

      const gx = Math.round(wx);
      for (let dy = -Math.ceil(halfThickY); dy <= Math.ceil(halfThickY); dy++) {
        if (Math.abs(dy) > halfThickY) continue;
        for (let dz = -Math.ceil(halfThickZ); dz <= Math.ceil(halfThickZ); dz++) {
          if (Math.abs(dz) > halfThickZ) continue;
          const gy = Math.round(wy + dy);
          const gz = CZ + dz;
          const n = hash3(gx, gy, gz);
          const col = f > 0.78 ? PEARL_FOAM : pickPalette(PEARL_PAL, (f * 0.7 + n * 0.3) % 1);
          g.set(gx, gy, gz, col, MAT_PEARL);
        }
      }
    }
  }

  // Central faceted translucent aquamarine heart gem embedded in the wave collar (y = 187..197)
  for (let dy = -5; dy <= 5; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        const manh = Math.abs(dx) / 3.8 + Math.abs(dy) / 5.2 + Math.abs(dz) / 3.8;
        if (manh > 1.08) continue;
        const x = CX + dx;
        const y = 192 + dy;
        const z = CZ + dz;
        const facet = ((dx >= 0 ? 1 : 0) + (dy >= 0 ? 2 : 0) + (dz >= 0 ? 4 : 0)) % 4;
        g.set(x, y, z, AQUA_PAL[facet], MAT_CRYSTAL);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Composite Crimson Staghorn-Coral & Aquamarine Crystal Trident Head
  //    (y = 195..250 => 2.008m total height)
  // ---------------------------------------------------------------------------

  // 4a. Central Prong: Crimson coral base-clasp (y = 196..218) + tall faceted
  //     translucent aquamarine crystal spear blade (y = 208..250) with twin barbs
  for (let y = 196; y <= 250; y++) {
    const t = (y - 196) / 54;

    if (y <= 216) {
      // Organic crimson staghorn coral cradle clasping the lower crystal spear
      const u = (y - 196) / 20;
      const rx = 3.2 - u * 1.0 + Math.sin(u * Math.PI * 2) * 0.35;
      const rz = 2.6 - u * 0.7;
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz++) {
          if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) > 1.0) continue;
          const x = CX + dx;
          const z = CZ + dz;
          const n = hash3(x, y, z);
          const isBrassClamp = y === 207 || y === 208;
          if (isBrassClamp && Math.abs(dx) >= Math.floor(rx - 0.5)) {
            g.set(x, y, z, BRASS_BRIGHT, MAT_METAL);
          } else {
            g.set(x, y, z, pickPalette(CORAL_PAL, 0.2 + n * 0.75), MAT_CORAL);
          }
        }
      }
    }

    if (y >= 209) {
      // Tall razor-faceted translucent aquamarine crystal central spear blade
      const u = (y - 209) / 41; // 0 -> 1 at apex y = 250
      let halfW;
      if (u < 0.22) {
        // Flared barbed spearhead shoulders (y = 209..218)
        halfW = 2.4 + (u / 0.22) * 3.1;
      } else {
        // Long graceful crystal blade tapering to razor point at y = 250
        const v = (u - 0.22) / 0.78;
        halfW = Math.max(0.5, 5.5 * Math.pow(1 - v, 1.15));
      }
      const maxZ = Math.max(0.55, 2.55 * (1 - u * 0.72));
      const xCeil = Math.ceil(halfW + 0.5);

      for (let dx = -xCeil; dx <= xCeil; dx++) {
        const adx = Math.abs(dx);
        if (adx > halfW) continue;
        const edgeRatio = adx / Math.max(0.5, halfW);
        const zSpan = Math.max(0, Math.round(maxZ * (1 - edgeRatio * 0.8)));

        for (let dz = -zSpan; dz <= zSpan; dz++) {
          const x = CX + dx;
          const z = CZ + dz;
          const isEdge = edgeRatio > 0.72 || y >= 244;
          const isRidge = adx === 0 && Math.abs(dz) === zSpan;
          const col =
            isEdge || isRidge
              ? (y >= 242 ? AQUA_PURE : AQUA_BRIGHT)
              : (dx + y) % 3 === 0
                ? AQUA_MID
                : AQUA_DEEP;
          g.set(x, y, z, col, MAT_CRYSTAL);
        }
      }
    }
  }

  // Twin small crimson coral clasping spurs flaring out at the base of the center crystal (y = 211..218)
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 6; s++) {
      const f = s / 6;
      const sx = Math.round(CX + side * (2.5 + f * 3.8));
      const sy = Math.round(211 + f * 6.5);
      g.set(sx, sy, CZ, f > 0.65 ? CORAL_TIP : CORAL_BRIGHT, MAT_CORAL);
      if (f < 0.6) {
        g.set(sx, sy - 1, CZ, CORAL_MID, MAT_CORAL);
      }
    }
  }

  // 4b. Twin Sweeping Crimson Staghorn-Coral Outer Prongs (`+/-X` sides)
  //     Arching outward from the wave collar (y = 191) to dx = +/-20, rising to y = 238,
  //     with branching coral reef antlers and barbed translucent aquamarine crystal tips!
  for (const side of [-1, 1]) {
    // Primary staghorn coral arm from (CX + side*4, 192) -> (CX + side*18.5, 224)
    for (let i = 0; i <= 54; i++) {
      const f = i / 54; // 0 at collar -> 1 at crystal socket
      // Sweeps wide outward then curves gracefully upright
      const px = CX + side * (4.0 + Math.sin(f * Math.PI * 0.62) * 14.8);
      const py = 191 + Math.pow(f, 0.82) * 33.5;
      // Organic slightly gnarled coral branch radius
      const rad = Math.max(1.35, (2.6 - f * 1.1) + Math.sin(f * Math.PI * 5) * 0.25);
      const rCeil = Math.ceil(rad + 0.5);

      const gx0 = Math.round(px);
      const gy0 = Math.round(py);
      for (let dx = -rCeil; dx <= rCeil; dx++) {
        for (let dy = -rCeil; dy <= rCeil; dy++) {
          for (let dz = -rCeil; dz <= rCeil; dz++) {
            if (Math.hypot(dx, dy, dz) > rad) continue;
            const x = gx0 + dx;
            const y = gy0 + dy;
            const z = CZ + dz;
            const n = hash3(x, y, z);
            if (f >= 0.92) {
              // Brass socket ring where crystal tip joins coral prong
              g.set(x, y, z, BRASS_BRIGHT, MAT_METAL);
            } else {
              g.set(x, y, z, pickPalette(CORAL_PAL, 0.18 + n * 0.78), MAT_CORAL);
            }
          }
        }
      }
    }

    // Organic staghorn coral outer antler side-tines (`鹿角珊瑚枝杈`) branching off each arm
    const tines = [
      { x0: 14.5, y0: 202, dx: 7.2, dy: 8.5, r0: 1.55 },
      { x0: 17.5, y0: 213, dx: 6.2, dy: 9.2, r0: 1.35 },
      { x0: 13.0, y0: 211, dx: -3.8, dy: 7.5, r0: 1.2 }, // inner reef spur
    ];
    for (const tn of tines) {
      for (let s = 0; s <= 18; s++) {
        const f = s / 18;
        const tx = Math.round(CX + side * (tn.x0 + f * tn.dx));
        const ty = Math.round(tn.y0 + Math.pow(f, 0.85) * tn.dy);
        const tz = Math.round(CZ + Math.sin(f * Math.PI) * (tn.dx > 0 ? 1.1 : -0.8) * side);
        const tr = Math.max(0.65, tn.r0 * (1 - f * 0.58));
        const rCeil = Math.ceil(tr);
        for (let ox = -rCeil; ox <= rCeil; ox++) {
          for (let oy = -rCeil; oy <= rCeil; oy++) {
            for (let oz = -rCeil; oz <= rCeil; oz++) {
              if (Math.hypot(ox, oy, oz) > tr) continue;
              const n = hash3(tx + ox, ty + oy, tz + oz);
              const col = f > 0.75 ? CORAL_TIP : pickPalette(CORAL_PAL, 0.25 + n * 0.65);
              g.set(tx + ox, ty + oy, tz + oz, col, MAT_CORAL);
            }
          }
        }
      }
    }

    // Faceted translucent aquamarine sea-crystal barbed spear tips crowning both outer prongs
    // (rising from y = 223 to sharp inward-canted tip at y = 240)
    for (let s = 0; s <= 28; s++) {
      const f = s / 28; // 0 at brass socket -> 1 at razor crystal tip
      const cxTip = CX + side * (17.6 - Math.pow(f, 1.3) * 2.2);
      const cyTip = 223 + f * 17.5;
      const halfW = f < 0.25 ? 1.6 + (f / 0.25) * 1.4 : Math.max(0.45, 3.0 * (1 - (f - 0.25) / 0.75));
      const halfZ = Math.max(0.45, 1.65 * (1 - f * 0.75));

      const xSpan = Math.ceil(halfW);
      const zSpan = Math.max(0, Math.round(halfZ));
      const gy = Math.round(cyTip);

      for (let ox = -xSpan; ox <= xSpan; ox++) {
        if (Math.abs(ox) > halfW) continue;
        const gx = Math.round(cxTip + ox);
        for (let dz = -zSpan; dz <= zSpan; dz++) {
          const isEdge = Math.abs(ox) >= halfW - 0.7 || f > 0.8;
          const col = isEdge ? (f > 0.82 ? AQUA_PURE : AQUA_BRIGHT) : (s % 2 === 0 ? AQUA_MID : AQUA_DEEP);
          g.set(gx, gy, CZ + dz, col, MAT_CRYSTAL);
        }
      }
    }
  }
}

function computeMinY(root, handle) {
  let minY = Infinity;
  const walk = (node, offsetY) => {
    if (!node) return;
    const py = offsetY + (typeof node.position?.y === 'number' ? node.position.y : (Array.isArray(node.position) ? node.position[1] : 0));
    if (Array.isArray(node.buffers)) {
      for (const b of node.buffers) {
        if (b?.bounds?.min && Number.isFinite(b.bounds.min.y)) {
          const v = py + b.bounds.min.y;
          if (v < minY) minY = v;
        } else if (b?.positions) {
          const p = b.positions;
          for (let i = 1; i < p.length; i += 3) {
            const v = py + p[i];
            if (v < minY) minY = v;
          }
        }
      }
    }
    const arr = node.geometry?.attributes?.position?.array;
    if (arr) {
      for (let i = 1; i < arr.length; i += 3) {
        const v = py + arr[i];
        if (v < minY) minY = v;
      }
    }
    if (Array.isArray(node.children)) {
      for (const child of node.children) walk(child, py);
    }
  };
  walk(root, 0);
  if (!Number.isFinite(minY) && Number.isFinite(handle?.bounds?.min?.y)) {
    minY = handle.bounds.min.y;
  }
  return minY;
}

function alignFloorToZero(handle) {
  const root = handle?.mesh ?? handle?.group ?? handle;
  if (!root || !root.isObject3D) return;
  const minY = computeMinY(root, handle);
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6 && root.position && typeof root.position.y === 'number') {
    root.position.y -= minY;
    root.updateMatrixWorld?.(true);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = [MAT_WOOD];
  g._matIndexByKey = new Map([[MAT_WOOD, 1]]);

  sculptReefTrident(g);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export const spec = Object.freeze({
  id,
  entryId,
  name: '珊瑚礁三叉戟',
  englishName: 'Coral-Pronged Reef Trident',
  category: 'weapon',
  subcategory: 'trident',
  culture: 'pelagic_coral_sanctuary_regatta',
  voxelSizeM: VS,
  sizeM: SIZE_M,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
