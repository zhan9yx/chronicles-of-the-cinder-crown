/**
 * @file src/content/packs/cultures/mistfen_spore_alchemists_market/p3w_wep_jade_pestle_censer_wand.js
 * Wave P3A35 - Portable Wand / Apothecary Tool (AtomicSpec v1 `item`):
 * `c4_mf_wep_jade_pestle_censer_wand` - 翠玉药杵熏炉法杖
 * (Jade Pestle Censer Wand).
 *
 * Sculpted at 5mm voxel resolution (<= 0.006m, ~0.58m Mistfen alchemist pestle-wand
 * resting directly on its rounded translucent jade pestle bulb at Y = 0 - NO welded base):
 *  - Turned translucent emerald chalcedony jade (`translucent_crystal`) lower pestle bulb,
 *    upper calyx collar, and suspended hollow miniature jade bi-ring pendant (`微型玉环坠饰`).
 *  - Segmented dark purple-bamboo grip (`紫竹`) with raised internode rings and spiraled
 *    swamp-vine cord bindings (`缠藤`).
 *  - Truly hollow pierced antique-bronze lotus-bud censer head (`metallic_forged` + `g.clear`
 *    open interior & petal windows) cradling a bioluminescent emerald spore-ember cluster
 *    (`emissive_rune`).
 */

import {
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c4_mf_wep_jade_pestle_censer_wand';
export const entryId = id;

const VS = 0.005; // 5mm fine jade & filigree alchemy craft (<= 0.006m)
const DIM_X = 36; // 0.180m grid span
const DIM_Y = 122; // 0.610m grid span
const DIM_Z = 36; // 0.180m grid span
const CX = 18;
const CZ = 18;

const MAT_BRONZE = 'brass';
const MAT_JADE = 'glass';
const MAT_SPORE = 'emissive_rune';
const MAT_BAMBOO = 'timber';
const MAT_VINE = 'foliage';
const MAT_SILK = 'silk';

// Outer bounding dimensions in meters (aligned to exact measured build bounds)
const SIZE_M = Object.freeze([0.125, 0.58, 0.125]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'wand',
      'censer',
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

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function pickPalette(palette, t) {
  const idx = Math.max(0, Math.min(palette.length - 1, Math.floor(t * palette.length)));
  return palette[idx];
}

// Translucent emerald chalcedony jade (`青翠玉髓`)
const JADE_DEEP = 0x2f8f66;
const JADE_MID = 0x4db584;
const JADE_BRIGHT = 0x79d9a9;
const JADE_MIST = 0xb0f0cf;
const JADE_PAL = [JADE_DEEP, JADE_MID, JADE_BRIGHT, JADE_MIST];

// Mottled dark purple bamboo (`紫竹`)
const BAMBOO_NODE = 0x291526;
const BAMBOO_DARK = 0x3b2037;
const BAMBOO_MID = 0x522e4c;
const BAMBOO_WARM = 0x6b3e62;
const BAMBOO_PAL = [BAMBOO_DARK, BAMBOO_MID, BAMBOO_WARM];

// Swamp-vine cord wrap (`缠藤`)
const VINE_DARK = 0x3d4f2c;
const VINE_MID = 0x597040;
const VINE_LIGHT = 0x779158;
const VINE_PAL = [VINE_DARK, VINE_MID, VINE_LIGHT];

// Silk tassel cord
const CORD_DARK = 0x2a4a3a;
const CORD_MID = 0x3e6b54;

// Antique verdigris-patinated bronze (`青铜`)
const BRONZE_PATINA = 0x4b6352;
const BRONZE_DARK = 0x695934;
const BRONZE_MID = 0x947e47;
const BRONZE_BRIGHT = 0xbfa560;
const BRONZE_SPEC = 0xdec67e;
const BRONZE_PAL = [BRONZE_DARK, BRONZE_MID, BRONZE_BRIGHT, BRONZE_SPEC];

// Bioluminescent emerald spore embers (`碧绿荧光孢子烬`)
const SPORE_DEEP = 0x1fd46b;
const SPORE_BRIGHT = 0x5eff9a;
const SPORE_LIGHT = 0xa8ffc9;
const SPORE_CORE = 0xe3ffee;

function sculptPestleWand(g) {
  // ---------------------------------------------------------------------------
  // 1. Translucent Emerald Jade Apothecary Pestle Bulb (`青翠玉髓药杵端`, y = 0..23)
  //    Rests directly on its smooth ovoid grinding tip at Y = 0 (NO welded base)
  // ---------------------------------------------------------------------------
  for (let y = 0; y <= 23; y++) {
    let r;
    if (y <= 10) {
      // Smooth rounded ovoid pestle grinding head
      const ny = (y - 9.5) / 9.5;
      r = Math.max(1.4, 5.2 * Math.sqrt(Math.max(0.06, 1 - ny * ny)));
    } else if (y <= 21) {
      // Graceful slender hourglass taper up to the bronze collar
      const t = (y - 10) / 11;
      r = 5.2 - Math.sin(t * Math.PI * 0.65) * 2.15;
    } else {
      r = 3.2;
    }

    const rCeil = Math.ceil(r + 0.5);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const dist = Math.hypot(dx, dz);
        if (dist > r) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const n = hash3(x, y, z);
        // Subtle cloudy chalcedony veining inside the translucent jade
        const vein = Math.sin(y * 0.25 + dx * 0.65 - dz * 0.55) * 0.5 + 0.5;
        g.set(x, y, z, pickPalette(JADE_PAL, vein * 0.65 + n * 0.35), MAT_JADE);
      }
    }
  }

  // Bronze lotus-ring collar joining the jade pestle bulb to the purple bamboo grip (y = 22..26)
  for (let y = 22; y <= 26; y++) {
    const r = y === 24 ? 3.85 : 3.45;
    const rCeil = Math.ceil(r + 0.5);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const dist = Math.hypot(dx, dz);
        if (dist > r || dist < 2.1) continue;
        const n = hash3(CX + dx, y, CZ + dz);
        const col = y === 24 ? BRONZE_SPEC : (n < 0.2 ? BRONZE_PATINA : pickPalette(BRONZE_PAL, 0.25 + n * 0.65));
        g.set(CX + dx, y, CZ + dz, col, MAT_BRONZE);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Purple-Bamboo Shaft with Raised Internodes & Vine Wrap (`紫竹缠藤握段`, y = 27..73)
  // ---------------------------------------------------------------------------
  const nodes = [38, 54, 69];
  for (let y = 27; y <= 73; y++) {
    const isNode = nodes.includes(y);
    const nearNode = nodes.some((ny) => Math.abs(y - ny) === 1);
    const inVineWrap = (y >= 31 && y <= 50) || (y >= 57 && y <= 66);

    let r = 2.85;
    if (isNode) r = 3.35;
    else if (nearNode) r = 3.05;
    else if (inVineWrap) r = 3.1;

    const rCeil = Math.ceil(r + 0.5);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const dist = Math.hypot(dx, dz);
        if (dist > r) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const n = hash3(x, y, z);

        if (isNode) {
          g.set(x, y, z, n > 0.5 ? BAMBOO_DARK : BAMBOO_NODE, MAT_BAMBOO);
        } else if (inVineWrap && dist >= r - 0.95) {
          // Spiraled mossy swamp-vine cord wrapped around the bamboo grip
          const ang = Math.atan2(dz, dx);
          const helix = ((y * 0.52 + (ang / Math.PI) * 1.9) % 3.0 + 3.0) % 3.0;
          if (helix < 1.35) {
            g.set(x, y, z, pickPalette(VINE_PAL, 0.2 + n * 0.75), MAT_VINE);
          } else {
            g.set(x, y, z, pickPalette(BAMBOO_PAL, 0.25 + n * 0.7), MAT_BAMBOO);
          }
        } else {
          // Smooth mottled purple bamboo internode grain
          const grain = Math.sin(y * 0.12 + dx * 1.3 - dz * 0.9) * 0.5 + 0.5;
          g.set(x, y, z, pickPalette(BAMBOO_PAL, grain * 0.55 + n * 0.45), MAT_BAMBOO);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Hanging Miniature Jade Bi-Ring Pendant (`微型玉环坠饰`)
  //    Suspended from a bronze eye at the upper bamboo node (y = 69, +X side)
  // ---------------------------------------------------------------------------
  // Bronze suspension bail protruding at (CX + 3..5, 69, CZ)
  for (let dx = 3; dx <= 5; dx++) {
    g.set(CX + dx, 69, CZ, dx === 5 ? BRONZE_SPEC : BRONZE_MID, MAT_BRONZE);
  }
  // Silk cord dropping cleanly from (CX + 5, 68, CZ) to (CX + 7, 58, CZ)
  for (let y = 59; y <= 68; y++) {
    const t = (68 - y) / 9;
    const px = Math.round(CX + 5 + t * 2.2);
    g.set(px, y, CZ, y % 2 === 0 ? CORD_MID : CORD_DARK, MAT_SILK);
  }
  // Miniature hollow translucent emerald jade bi-disc ring centered at (CX + 7, 54, CZ)
  const ringCx = CX + 7;
  const ringCy = 54;
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 4.1 || d < 1.9) continue; // Genuine hollow center hole!
      const n = hash3(ringCx + dx, ringCy + dy, CZ);
      g.set(ringCx + dx, ringCy + dy, CZ, pickPalette(JADE_PAL, 0.35 + n * 0.6), MAT_JADE);
      if (d <= 3.3) {
        g.set(ringCx + dx, ringCy + dy, CZ + 1, JADE_MID, MAT_JADE);
      }
    }
  }
  // Small lower silk tassel hanging below the jade ring (y = 44..49)
  for (let y = 44; y <= 49; y++) {
    const sway = y <= 46 ? 1 : 0;
    g.set(ringCx + sway, y, CZ, y === 49 ? BRONZE_BRIGHT : CORD_MID, y === 49 ? MAT_BRONZE : MAT_SILK);
    if (y <= 46) {
      g.set(ringCx + sway, y, CZ + 1, CORD_DARK, MAT_SILK);
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Translucent Jade Upper Calyx & Bronze Lotus Sepal Base (y = 74..85)
  // ---------------------------------------------------------------------------
  for (let y = 74; y <= 84; y++) {
    const t = (y - 74) / 10;
    const r = 3.1 + Math.pow(t, 1.3) * 4.4;
    const rCeil = Math.ceil(r + 0.5);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const dist = Math.hypot(dx, dz);
        if (dist > r) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const n = hash3(x, y, z);

        if (y <= 78) {
          // Translucent emerald jade collar ring
          g.set(x, y, z, pickPalette(JADE_PAL, 0.3 + n * 0.65), MAT_JADE);
        } else {
          // Flared antique bronze lotus calyx cup with 8 petal ridges
          const ang = Math.atan2(dz, dx);
          const petalRib = Math.cos(ang * 8) * 0.5 + 0.5;
          const col =
            petalRib > 0.78 && dist > r - 1.2
              ? BRONZE_SPEC
              : n < 0.22
                ? BRONZE_PATINA
                : pickPalette(BRONZE_PAL, 0.25 + n * 0.65);
          g.set(x, y, z, col, MAT_BRONZE);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Truly Hollow Pierced Bronze Lotus-Bud Censer Head (`顶部镂空青铜莲苞香炉头`)
  //    8 arched sculpted bronze lotus petals rising from y = 85 to finial tip y = 115
  //    (0.580m total height), with wide open windows & `g.clear` hollowed interior
  // ---------------------------------------------------------------------------
  const BUD_Y0 = 85;
  const BUD_Y1 = 115;

  // First build the delicate lotus-bud shell and carve interior with `g.clear`
  for (let y = BUD_Y0; y <= BUD_Y1; y++) {
    const t = (y - BUD_Y0) / (BUD_Y1 - BUD_Y0); // 0 at calyx -> 1 at bud tip
    // Classic lotus-bud ogee silhouette: swells smoothly to radius ~10.6 at t = 0.38,
    // then tapers gracefully to a slender lotus bud finial point at t = 1.0
    let outerR;
    if (t < 0.38) {
      const u = t / 0.38;
      outerR = 7.4 + Math.sin(u * Math.PI * 0.5) * 3.2;
    } else if (t < 0.88) {
      const u = (t - 0.38) / 0.50;
      outerR = 10.6 * Math.pow(Math.cos(u * Math.PI * 0.48), 0.95) + 1.6;
    } else {
      // Pointed bronze lotus finial spire (y = 112..115)
      const u = (t - 0.88) / 0.12;
      outerR = Math.max(0.55, 2.2 * (1 - u * 0.75));
    }

    const rCeil = Math.ceil(outerR + 0.5);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const dist = Math.hypot(dx, dz);
        if (dist > outerR) continue;
        // Hollow interior shell wall thickness ~1.6 voxels
        if (t < 0.86 && dist < outerR - 1.75) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const n = hash3(x, y, z);

        // Equatorial openwork collar rings at y = 86, y = 96, y = 108
        const isRing = y === 86 || y === 108;
        const isFinial = y >= 110;

        // 8 sculpted lotus petal ribs around circumference
        const ang = Math.atan2(dz, dx);
        const sector = (((ang / (Math.PI * 2)) * 8) % 1 + 1) % 1; // 0..1 within each of 8 petals
        const distFromRib = Math.min(sector, 1 - sector); // 0 on rib center, 0.5 in window center

        // Rib angular half-width narrows in the middle to create big open lancet windows!
        const ribHalfW = t < 0.14 || t > 0.76 ? 0.24 : 0.15;
        const onPetalRib = distFromRib <= ribHalfW;

        // Delicate arched lotus-window lattice bar at y = 96 only on alternating petals
        const onLattice = y === 96 && distFromRib <= 0.28;

        if (!isRing && !isFinial && !onPetalRib && !onLattice) {
          continue; // Open pierced lotus-bud window!
        }

        const isHighlightRib = distFromRib <= 0.06 || isFinial;
        const col = isHighlightRib
          ? BRONZE_SPEC
          : n < 0.18 && !isRing
            ? BRONZE_PATINA
            : pickPalette(BRONZE_PAL, 0.25 + n * 0.68);
        g.set(x, y, z, col, MAT_BRONZE);
      }
    }
  }

  // Explicitly clear the hollow interior cavity of the lotus-bud censer with `g.clear`
  for (let y = 87; y <= 107; y++) {
    const t = (y - BUD_Y0) / (BUD_Y1 - BUD_Y0);
    const clearR = t < 0.38 ? 6.2 + (t / 0.38) * 2.2 : Math.max(2.2, 8.4 * (1 - (t - 0.38) / 0.55));
    const cCeil = Math.ceil(clearR);
    for (let dx = -cCeil; dx <= cCeil; dx++) {
      for (let dz = -cCeil; dz <= cCeil; dz++) {
        if (Math.hypot(dx, dz) < clearR) {
          g.clear(CX + dx, y, CZ + dz);
        }
      }
    }
  }

  // 4 outward-curling decorative bronze lotus sepal tips blooming around the base (y = 83..89)
  for (let k = 0; k < 4; k++) {
    const ang = (k / 4) * Math.PI * 2 + Math.PI / 4;
    const vx = Math.cos(ang);
    const vz = Math.sin(ang);
    for (let s = 0; s <= 4; s++) {
      const f = s / 4;
      const sx = Math.round(CX + vx * (7.5 + f * 3.4));
      const sy = Math.round(85 + Math.sin(f * Math.PI) * 2.5 + f * 1.5);
      const sz = Math.round(CZ + vz * (7.5 + f * 3.4));
      g.set(sx, sy, sz, f > 0.6 ? BRONZE_SPEC : BRONZE_BRIGHT, MAT_BRONZE);
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Bioluminescent Emerald Spore-Ember Core (`碧绿荧光孢子烬`, `emissive_rune`)
  //    Glowing warmly inside the hollowed bronze lotus-bud censer (y = 91..104)
  // ---------------------------------------------------------------------------
  const SPORE_CY = 97;
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        // Organic pulsing spore-cluster silhouette (central glowing bulb + budding nodes)
        const dist = Math.hypot(dx, dy * 0.85, dz);
        const ripple = Math.sin(dx * 0.9 + dy * 0.7) * Math.cos(dz * 0.9 - dy * 0.6) * 0.9;
        if (dist > 4.4 + ripple) continue;

        let col;
        if (dist <= 1.7) col = SPORE_CORE;
        else if (dist <= 2.9) col = SPORE_LIGHT;
        else if (dist <= 3.9) col = SPORE_BRIGHT;
        else col = SPORE_DEEP;
        g.set(CX + dx, SPORE_CY + dy, CZ + dz, col, MAT_SPORE);
      }
    }
  }

  // Floating luminous emerald spore-motes suspended inside the upper hollow chamber
  const motes = [
    [CX + 3, 103, CZ + 2],
    [CX - 3, 102, CZ - 2],
    [CX + 2, 91, CZ - 3],
    [CX - 2, 104, CZ + 2],
  ];
  for (const [mx, my, mz] of motes) {
    g.set(mx, my, mz, SPORE_LIGHT, MAT_SPORE);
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
  g.materialKeys = ['brass'];
  g._matIndexByKey = new Map([['brass', 1]]);

  sculptPestleWand(g);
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
  name: '翠玉药杵熏炉法杖',
  englishName: 'Jade Pestle Censer Wand',
  category: 'weapon',
  subcategory: 'wand',
  culture: 'mistfen_spore_alchemists_market',
  voxelSizeM: VS,
  sizeM: SIZE_M,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
