/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/p5p_sharpened_stake_palisade.js
 * Phase 5 Wave P5A31 - c10_frm_sharpened_stake_palisade (削尖拒马木栅栏 / Sharpened Stake Palisade).
 * Hard-surface micro-voxel rural defensive palisade sculpted at VS = 0.025m (1/40m):
 * nine staggered sharpened timber stakes with rough weathered bark, axe-hewn pale sapwood bevels,
 * and fire-hardened charred tips; three forward-raking cheval-de-frise defense spears; two heavy
 * rear reinforcing crossbeams with diagonal rear buttress struts; forged-iron strapping bands and
 * square-headed spikes (metallic_forged); and a compacted earth and fieldstone footing embankment
 * grounded cleanly at y = 0. Zero fluid, cloth, or vegetation features.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c10_frm_sharpened_stake_palisade';
export const id = entryId;

const VS = 0.025; // 1/40m per voxel
const DIM_X = 80;
const DIM_Y = 72;
const DIM_Z = 42;

const CZ = 21;

const SIZE_M = Object.freeze([1.85, 1.68, 0.95]);

export const spec = Object.freeze({
  id: entryId,
  name: '削尖拒马木栅栏',
  nameEn: 'Sharpened Stake Palisade',
  category: 'furnishing',
  subCategory: 'rural_defensive_palisade',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'rural_fence',
      'palisade',
      'defensive_barricade',
      'sharpened_stakes',
      'farmland_prop',
      'furnishing',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'rural_fence',
  subcategory: 'sharpened_stake_palisade',
  functionalSlotType: 'farmland_defensive_palisade',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_palisade_rear_guard',
      kind: 'inspect',
      role: 'inspect_or_reinforce_palisade',
      actionId: 'inspect_defensive_palisade',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: -0.88 }),
        yawRad: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.95, z: -0.24 }),
        yawRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: -0.94 }),
        yawRad: 0,
      }),
    }),
  ]),
});

const MAT_TIMBER = 'timber';
const MAT_ENDGRAIN = 'endgrain';
const MAT_SOIL = 'soil';
const MAT_STONE = 'stone';
const MAT_FORGED = 'forged_metal';
const MAT_ROPE = 'fabric';
const MAT_BONE = 'ashlar';

const PAL = Object.freeze({
  // Weathered rough pine/oak log bark & split timber
  barkDark: 0x453224,
  barkMid: 0x5c422e,
  barkWarm: 0x735339,
  beamMid: 0x876342,
  beamLight: 0x9e7750,

  // Freshly axe-hewn pale sapwood bevel cuts
  sapCream: 0xe6d3ae,
  sapWarm: 0xd6ba8b,
  sapEdge: 0xbda071,

  // Fire-hardened charred stake tips
  charBlack: 0x1d1a18,
  charSoot: 0x2e2722,
  charScorch: 0x4a382b,

  // Hemp rope lashings
  ropeLight: 0xb89a67,
  ropeDark: 0x856a41,

  // Bleached bone/skull warning charm
  boneLight: 0xe6decb,
  boneShade: 0xbcb196,
  boneHollow: 0x26211d,

  // Compacted earth embankment & fieldstones
  earthDark: 0x523e2c,
  earthMid: 0x6b523b,
  earthLight: 0x856a4e,
  stoneWarm: 0x8a8072,
  stoneGrey: 0x686d75,
  stoneDark: 0x474b52,

  // Forged-iron strapping bands, rivets & heavy spikes (forged_metal)
  ironDark: 0x262a30,
  ironMid: 0x444b57,
  ironSpec: 0x768094,
  ironRust: 0x6b4531,
});

function setV(g, x, y, z, colorHex, mat = MAT_TIMBER) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, colorHex, mat);
}

function clearV(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.clear(ix, iy, iz);
}

const MAIN_STAKES = [
  { x: 11, h: 56, r: 2.8, zOff: 0.4, leanZ: 0.04 },
  { x: 18, h: 63, r: 3.0, zOff: -0.3, leanZ: 0.03 },
  { x: 25, h: 54, r: 2.7, zOff: 0.5, leanZ: 0.05 },
  { x: 32, h: 66, r: 3.1, zOff: -0.2, leanZ: 0.03 },
  { x: 40, h: 60, r: 2.9, zOff: 0.4, leanZ: 0.04 },
  { x: 48, h: 65, r: 3.0, zOff: -0.3, leanZ: 0.03 },
  { x: 55, h: 55, r: 2.7, zOff: 0.5, leanZ: 0.05 },
  { x: 62, h: 62, r: 3.0, zOff: -0.2, leanZ: 0.03 },
  { x: 69, h: 57, r: 2.8, zOff: 0.3, leanZ: 0.04 },
];

/**
 * 1. Nine staggered vertical sharpened timber stakes with rough bark, axe-hewn pale sapwood bevels,
 * and fire-hardened charred tips, grounded firmly at y = 0.
 */
function buildSharpenedStakes(g, isLod1, barkPaintA, barkPaintB, sapPaint) {
  for (let si = 0; si < MAIN_STAKES.length; si += 1) {
    const st = MAIN_STAKES[si];
    const bPaint = si % 2 === 0 ? barkPaintA : barkPaintB;
    const bevelStart = st.h - 14;
    const charStart = st.h - 5;

    for (let y = 0; y <= st.h; y += 1) {
      const zCenter = CZ + st.zOff + y * st.leanZ;
      const inBevel = y >= bevelStart;
      const tBevel = inBevel ? (y - bevelStart) / (st.h - bevelStart) : 0;
      const rad = inBevel ? Math.max(0.45, st.r * (1 - tBevel * 0.88)) : st.r;
      const span = Math.ceil(rad + 0.5);

      for (let dz = -span; dz <= span; dz += 1) {
        for (let dx = -span; dx <= span; dx += 1) {
          // Slight faceted axe-hewn taper on the sharpened top
          const facetDist = inBevel
            ? Math.max(Math.abs(dx) * 0.92 + Math.abs(dz) * 0.52, Math.hypot(dx, dz) * 0.95)
            : Math.hypot(dx, dz);
          if (facetDist > rad) continue;

          const px = st.x + dx;
          const pz = zCenter + dz;

          let col;
          let mat = MAT_TIMBER;
          if (y >= charStart) {
            // Fire-hardened charred tip gradient
            const charFrac = (y - charStart) / Math.max(1, st.h - charStart);
            col = charFrac > 0.55 ? PAL.charBlack : charFrac > 0.25 ? PAL.charSoot : PAL.charScorch;
          } else if (inBevel) {
            // Diagonal axe-hewn pale sapwood bevel with darker bark collar at base of cut
            const cutLine = bevelStart + (dz + st.r) * 0.45;
            if (y >= cutLine) {
              col = y >= charStart - 2
                ? PAL.charScorch
                : facetDist > rad - 0.75
                  ? PAL.sapWarm
                  : sapPaint(px, y, pz);
              mat = y >= charStart - 2 ? MAT_TIMBER : MAT_ENDGRAIN;
            } else {
              col = bPaint(px, y, pz);
            }
          } else {
            // Rough vertical bark grooves on the lower shaft
            const groove = !isLod1 && ((Math.round(dx * 2 + si) & 1) === 0) && facetDist > rad - 0.65;
            col = groove ? PAL.barkDark : bPaint(px, y, pz);
          }

          setV(g, px, y, pz, col, mat);
        }
      }
    }

    // Crisp axe-cut notch carve near the shoulder of alternating tall stakes via g.clear()
    if (!isLod1 && si % 2 === 1) {
      const ny = bevelStart - 2;
      const nz = Math.round(CZ + st.zOff + ny * st.leanZ);
      clearV(g, st.x + Math.round(st.r), ny, nz);
      clearV(g, st.x - Math.round(st.r), ny - 1, nz);
    }
  }
}

/**
 * 2. Three forward-raking cheval-de-frise defense spears braced through the palisade toward +Z.
 */
function buildForwardRakingSpears(g, barkPaintA, sapPaint, ironPaint) {
  const spearXs = [15, 40, 65];
  for (let i = 0; i < spearXs.length; i += 1) {
    const sx = spearXs[i];
    const startY = 8;
    const endY = 39 + (i === 1 ? 3 : 0);
    const startZ = CZ - 6;
    const endZ = CZ + 15;
    const steps = 42;

    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const py = startY + (endY - startY) * t;
      const pz = startZ + (endZ - startZ) * t;
      const isBevel = t >= 0.76;
      const isChar = t >= 0.90;
      const rad = isBevel ? Math.max(0.45, 2.0 * (1 - (t - 0.76) / 0.28)) : 2.0;
      const span = Math.ceil(rad);

      for (let dx = -span; dx <= span; dx += 1) {
        for (let dy = -span; dy <= span; dy += 1) {
          if (Math.hypot(dx, dy) > rad) continue;
          let col;
          let mat = MAT_TIMBER;
          if (isChar) {
            col = t > 0.94 ? PAL.ironSpec : PAL.ironDark;
            mat = MAT_FORGED;
          } else if (isBevel) {
            col = t > 0.86 ? PAL.charScorch : sapPaint(sx + dx, py + dy, pz);
            mat = t > 0.86 ? MAT_TIMBER : MAT_ENDGRAIN;
          } else {
            col = barkPaintA(sx + dx, py + dy, pz);
          }
          setV(g, sx + dx, py + dy, pz, col, mat);
        }
      }
    }

    // Crude forged-iron spear barb collar near tip
    const barbY = startY + (endY - startY) * 0.86;
    const barbZ = startZ + (endZ - startZ) * 0.86;
    setV(g, sx - 2, barbY, barbZ, PAL.ironDark, MAT_FORGED);
    setV(g, sx + 2, barbY, barbZ, PAL.ironDark, MAT_FORGED);
    setV(g, sx - 1, barbY, barbZ, PAL.ironRust, MAT_FORGED);
    setV(g, sx + 1, barbY, barbZ, PAL.ironRust, MAT_FORGED);

    // Grounded rear anchor block pinning the spear heel at y = 0..9
    for (let y = 0; y <= 9; y += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          if (Math.hypot(dx, dz) > 2.2) continue;
          setV(g, sx + dx, y, startZ + dz, y <= 2 ? PAL.barkDark : barkPaintA(sx + dx, y, startZ + dz), MAT_TIMBER);
        }
      }
    }

    // Forged-iron collar clamping the cheval-de-frise spear where it crosses the main palisade
    const clampY = 17;
    const clampZ = CZ + 1;
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d >= 1.6 && d <= 2.65) {
          setV(g, sx + dx, clampY + dy, clampZ, ironPaint(sx + dx, clampY + dy, clampZ), MAT_FORGED);
          setV(g, sx + dx, clampY + dy, clampZ + 1, PAL.ironDark, MAT_FORGED);
        }
      }
    }
    setV(g, sx, clampY + 2, clampZ + 2, PAL.ironSpec, MAT_FORGED);
  }
}

/**
 * 3. Two heavy rear reinforcing horizontal crossbeams + diagonal rear buttress struts
 * + forged-iron strapping bands, hemp rope lashings, and warning skull/bone charm.
 */
function buildRearBeamsAndIronwork(g, isLod1, beamPaint, barkPaintB, ironPaint) {
  const beamYs = [18, 37];
  const beamZ = CZ - 4;
  const xMin = 7;
  const xMax = 73;

  for (const by of beamYs) {
    for (let x = xMin; x <= xMax; x += 1) {
      const edge = Math.min(x - xMin, xMax - x);
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dz = -2; dz <= 1; dz += 1) {
          // Chamfer corners slightly for rough-hewn squared timber
          if (Math.abs(dy) === 2 && (dz === -2 || dz === 1)) continue;
          if (edge === 0 && Math.abs(dy) >= 2) continue;
          const col = edge === 0
            ? PAL.sapEdge
            : dy === 2
              ? PAL.beamLight
              : beamPaint(x, by + dy, beamZ + dz);
          setV(g, x, by + dy, beamZ + dz, col, edge === 0 ? MAT_ENDGRAIN : MAT_TIMBER);
        }
      }
    }

    // Forged-iron strapping bands & criss-crossed hemp rope lashings at every stake junction
    for (let si = 0; si < MAIN_STAKES.length; si += 1) {
      const st = MAIN_STAKES[si];
      const strapFrontZ = Math.round(CZ + st.zOff + by * st.leanZ + st.r);
      const strapBackZ = beamZ - 2;

      if (si % 2 === 0) {
        // Forged iron strap band
        for (let z = strapBackZ; z <= strapFrontZ; z += 1) {
          setV(g, st.x - 2, by, z, ironPaint(st.x - 2, by, z), MAT_FORGED);
          setV(g, st.x + 2, by, z, ironPaint(st.x + 2, by, z), MAT_FORGED);
        }
        for (let dx = -2; dx <= 2; dx += 1) {
          setV(g, st.x + dx, by, strapFrontZ, dx === 0 ? PAL.ironSpec : ironPaint(st.x + dx, by, strapFrontZ), MAT_FORGED);
          setV(g, st.x + dx, by, strapBackZ, ironPaint(st.x + dx, by, strapBackZ), MAT_FORGED);
        }
      } else {
        // Thick diagonal hemp rope cross-lashing wrapping front & back
        for (let k = -2; k <= 2; k += 1) {
          const rCol = (k & 1) === 0 ? PAL.ropeLight : PAL.ropeDark;
          setV(g, st.x + k, by + k, strapFrontZ, rCol, MAT_ROPE);
          setV(g, st.x + k, by - k, strapFrontZ, rCol, MAT_ROPE);
          setV(g, st.x + k, by + 1, strapFrontZ, rCol, MAT_ROPE);
          setV(g, st.x + k, by - 1, strapBackZ, rCol, MAT_ROPE);
        }
        for (let z = strapBackZ; z <= strapFrontZ; z += 1) {
          const rCol = (z & 1) === 0 ? PAL.ropeLight : PAL.ropeDark;
          setV(g, st.x - 2, by + 2, z, rCol, MAT_ROPE);
          setV(g, st.x + 2, by - 2, z, rCol, MAT_ROPE);
        }
      }

      // Square-headed forged iron spike driven through the rear crossbeam
      for (let dy = -1; dy <= 1; dy += 1) {
        setV(g, st.x, by + dy, strapBackZ - 1, dy === 0 ? PAL.ironSpec : PAL.ironDark, MAT_FORGED);
      }
      setV(g, st.x - 1, by, strapBackZ - 1, PAL.ironMid, MAT_FORGED);
      setV(g, st.x + 1, by, strapBackZ - 1, PAL.ironMid, MAT_FORGED);
    }
  }

  // Hanging warning bone/skull charm tied with hemp cord on tall central stake (x=32, front +Z)
  const skX = 32;
  const skY = 42;
  const skZ = Math.round(CZ + MAIN_STAKES[3].zOff + 48 * MAIN_STAKES[3].leanZ + 4);
  for (let y = 46; y <= 50; y += 1) {
    setV(g, skX, y, skZ - 1, PAL.ropeLight, MAT_ROPE);
  }
  setV(g, skX - 2, 48, skZ - 2, PAL.ropeDark, MAT_ROPE);
  setV(g, skX + 2, 48, skZ - 2, PAL.ropeDark, MAT_ROPE);
  setV(g, skX - 1, 47, skZ - 1, PAL.ropeLight, MAT_ROPE);
  setV(g, skX + 1, 47, skZ - 1, PAL.ropeLight, MAT_ROPE);
  // Bleached miniature beast skull trophy
  for (let dy = -2; dy <= 3; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      if (Math.abs(dx) === 2 && (dy === -2 || dy === 3)) continue;
      if (dy === 0 && Math.abs(dx) === 1) {
        setV(g, skX + dx, skY + dy, skZ, PAL.boneHollow, MAT_STONE);
        continue;
      }
      setV(g, skX + dx, skY + dy, skZ - 1, PAL.boneShade, MAT_BONE);
      setV(g, skX + dx, skY + dy, skZ, dy >= 1 ? PAL.boneLight : PAL.boneShade, MAT_BONE);
    }
  }
  // Curved miniature horns flanking trophy skull
  setV(g, skX - 3, skY + 3, skZ - 1, PAL.boneLight, MAT_BONE);
  setV(g, skX + 3, skY + 3, skZ - 1, PAL.boneLight, MAT_BONE);
  setV(g, skX - 3, skY + 4, skZ - 1, PAL.boneShade, MAT_BONE);
  setV(g, skX + 3, skY + 4, skZ - 1, PAL.boneShade, MAT_BONE);

  // Two sturdy rear diagonal timber buttress struts braced down to y = 0 at -Z
  for (const bx of [21, 59]) {
    const footZ = CZ - 15;
    strand(
      g,
      [
        [bx, 0, footZ],
        [bx, 18, CZ - 10],
        [bx, 37, beamZ - 1],
      ],
      barkPaintB,
      2.1,
      MAT_TIMBER,
    );

    // Grounded timber foot block & forged-iron anchor cleat at y = 0..3
    for (let y = 0; y <= 2; y += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          setV(g, bx + dx, y, footZ + dz, y === 0 ? PAL.barkDark : beamPaint(bx + dx, y, footZ + dz), MAT_TIMBER);
        }
      }
    }
    // Iron pin anchoring buttress foot into the ground
    for (let y = 0; y <= 4; y += 1) {
      setV(g, bx, y, footZ - 2, y === 4 ? PAL.ironSpec : ironPaint(bx, y, footZ - 2), MAT_FORGED);
    }
    // Forged-iron knee bracket joining buttress to upper crossbeam
    for (let dy = -2; dy <= 2; dy += 1) {
      setV(g, bx - 2, 36 + dy, beamZ - 2, ironPaint(bx - 2, 36 + dy, beamZ - 2), MAT_FORGED);
      setV(g, bx + 2, 36 + dy, beamZ - 2, ironPaint(bx + 2, 36 + dy, beamZ - 2), MAT_FORGED);
    }
    setV(g, bx, 37, beamZ - 3, PAL.ironSpec, MAT_FORGED);
  }
}

/**
 * 4. Compacted earth embankment and angular fieldstone footing berm at y = 0..7.
 * Strictly hard earth and stone only (zero grass or foliage).
 */
function buildEarthAndStoneBerm(g, isLod1, earthPaint, stoneWarmPaint, stoneGreyPaint) {
  // Compacted rammed-earth footing bank hugging the stake line at y = 0..6
  for (let x = 7; x <= 73; x += 1) {
    const endFade = Math.min(1, Math.min(x - 6, 74 - x) / 6);
    const waveH = 4.6 + Math.sin(x * 0.27) * 1.1 + Math.cos(x * 0.61) * 0.6;
    const maxH = Math.max(1, Math.round(waveH * endFade));

    for (let z = CZ - 8; z <= CZ + 9; z += 1) {
      const dz = Math.abs(z - (CZ + 0.5));
      const slopeH = Math.round(maxH - dz * 0.62);
      if (slopeH < 0) continue;

      for (let y = 0; y <= slopeH; y += 1) {
        const col = y === 0
          ? PAL.earthDark
          : y === slopeH
            ? PAL.earthLight
            : earthPaint(x, y, z);
        setV(g, x, y, z, col, MAT_SOIL);
      }
    }
  }

  // Wedged fieldstones reinforcing the front and rear earth embankment
  const stones = [
    { x: 13, z: CZ + 6, rx: 3.4, ry: 2.6, rz: 2.8, warm: true },
    { x: 22, z: CZ + 7, rx: 2.9, ry: 2.2, rz: 2.4, warm: false },
    { x: 30, z: CZ + 5, rx: 3.6, ry: 3.0, rz: 2.9, warm: true },
    { x: 43, z: CZ + 7, rx: 3.2, ry: 2.5, rz: 2.6, warm: false },
    { x: 52, z: CZ + 6, rx: 3.5, ry: 2.8, rz: 2.7, warm: true },
    { x: 63, z: CZ + 6, rx: 3.0, ry: 2.3, rz: 2.5, warm: false },
    { x: 70, z: CZ + 4, rx: 2.8, ry: 2.2, rz: 2.3, warm: true },
    { x: 17, z: CZ - 7, rx: 3.1, ry: 2.4, rz: 2.5, warm: false },
    { x: 36, z: CZ - 7, rx: 3.5, ry: 2.6, rz: 2.7, warm: true },
    { x: 54, z: CZ - 7, rx: 3.2, ry: 2.5, rz: 2.6, warm: false },
    { x: 67, z: CZ - 6, rx: 2.9, ry: 2.2, rz: 2.4, warm: true },
  ];

  for (let i = 0; i < stones.length; i += 1) {
    const st = stones[i];
    const sPaint = st.warm ? stoneWarmPaint : stoneGreyPaint;
    const x0 = Math.floor(st.x - st.rx);
    const x1 = Math.ceil(st.x + st.rx);
    const z0 = Math.floor(st.z - st.rz);
    const z1 = Math.ceil(st.z + st.rz);
    const y1 = Math.ceil(st.ry * 1.9);

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - st.x) / st.rx;
        const dz = (z - st.z) / st.rz;
        for (let y = 0; y <= y1; y += 1) {
          const dy = (y - st.ry * 0.5) / (st.ry * 1.15);
          if (dx * dx + dy * dy + dz * dz <= 1.0) {
            setV(g, x, y, z, y === 0 ? PAL.stoneDark : sPaint(x, y, z), MAT_STONE);
          }
        }
      }
    }
  }

  // Smaller loose gravel cobbles along the front toe in LOD0
  if (!isLod1) {
    for (const [cx, cz] of [
      [18, CZ + 9],
      [26, CZ + 8],
      [37, CZ + 9],
      [47, CZ + 9],
      [58, CZ + 8],
      [66, CZ + 9],
    ]) {
      setV(g, cx, 0, cz, PAL.stoneDark, MAT_STONE);
      setV(g, cx, 1, cz, PAL.stoneGrey, MAT_STONE);
      setV(g, cx + 1, 0, cz, PAL.stoneWarm, MAT_STONE);
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const barkPaintA = paint('timber', PAL.barkMid);
  const barkPaintB = paint('timber', PAL.barkWarm);
  const beamPaint = paint('timber', PAL.beamMid);
  const sapPaint = paint('endgrain', PAL.sapCream);
  const earthPaint = paint('ashlar', PAL.earthMid);
  const stoneWarmPaint = paint('ashlar', PAL.stoneWarm);
  const stoneGreyPaint = paint('ashlar', PAL.stoneGrey);
  const ironPaint = paint('metal', PAL.ironMid);

  buildSharpenedStakes(g, isLod1, barkPaintA, barkPaintB, sapPaint);
  buildForwardRakingSpears(g, barkPaintA, sapPaint, ironPaint);
  buildRearBeamsAndIronwork(g, isLod1, beamPaint, barkPaintB, ironPaint);
  buildEarthAndStoneBerm(g, isLod1, earthPaint, stoneWarmPaint, stoneGreyPaint);

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === 'function' && ctx.inspectGrid(g, 'root');

  return finish(resolvedId, g, ctx, {
    spec,
    atomicSpec,
    furnishingMeta,
    kineticParts,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
});
