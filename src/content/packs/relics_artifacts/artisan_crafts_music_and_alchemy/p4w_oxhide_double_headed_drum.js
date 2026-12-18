/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p4w_oxhide_double_headed_drum.js
 * Phase 4 Part B Craft - c8_art_oxhide_double_headed_drum (牛皮双面鼓 / Oxhide Double-Headed March Drum).
 * High-precision portable master-luthier percussion instrument sculpted at 1/80m (0.0125m) grain
 * for 1.75m human scale (~0.40m tall x 0.43m wide): swelled red-lacquer hard-oak barrel shell
 * with ebony-lacquer waist band and hammered bronze trim (`metallic_forged`), tensioned oiled
 * yellow-amber oxhide top and bottom drumheads studded with 16 brass tacks per hoop, criss-cross
 * braided hemp tension ropes with bronze lugs and sliding leather tuning ears, twin forged-bronze
 * march-sling carry rings, and a pair of felt-headed oak drumsticks tucked cleanly into the front
 * lacing (minY = 0, groundOffsetY = 0, zero display stand or pedestal).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_art_oxhide_double_headed_drum';
export const id = entryId;

const VS = 1 / 80; // 0.0125m per voxel
const DIM_X = 40;
const DIM_Y = 36;
const DIM_Z = 40;

const CX = 20;
const CZ = 20;

const SIZE_M = Object.freeze([0.4626, 0.4, 0.4125]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['instrument', 'drum', 'percussion', 'artisan', 'portable']),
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
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'instrument',
  style: 'artisan_luthier',
  portable: true,
  interactionSockets: Object.freeze([]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '牛皮双面鼓',
  nameEn: 'Oxhide Double-Headed March Drum',
  category: 'weapon_tool',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  atomicSpec,
  furnishingMeta,
});

const PAL = Object.freeze({
  // Vermilion-chestnut lacquered hard-oak barrel shell
  lacquerDeep: 0x6b141a,
  lacquerMid: 0x991f26,
  lacquerBright: 0xbf2c32,
  waistDark: 0x261014,
  oakDark: 0x4f2e1a,
  oakMid: 0x7d4c2a,
  oakLight: 0xa86f42,

  // Oiled yellow-amber oxhide drumheads
  oxhideCenter: 0xc29e68,
  oxhideRim: 0xb58f59,
  oxhideAmber: 0xd9bc8c,
  oxhideWarm: 0xead4ab,
  oxhideLight: 0xf5e6c8,

  // Braided hemp tension ropes & sliding leather tuning ears
  ropeDark: 0x7d6542,
  ropeMid: 0xb09464,
  ropeLight: 0xd4bc8a,
  leatherDark: 0x331d12,
  leatherMid: 0x5c3622,

  // Hammered bronze carry rings, lugs & brass dome tacks (metallic_forged)
  bronzeDark: 0x6b4a1c,
  bronzeMid: 0xb07e2e,
  brassBright: 0xebb94c,

  // Wool-felt mallet heads
  feltCream: 0xe3e8ef,
  feltWhite: 0xf7f9fc,
});

function drawConnectedLine(g, x0, y0, z0, x1, y1, z1, col, mat = 'wood', thick = false) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  let prevX = Math.round(x0);
  let prevY = Math.round(y0);
  let prevZ = Math.round(z0);
  const stamp = (x, y, z) => {
    g.set(x, y, z, col, mat);
    if (thick) {
      g.set(x + 1, y, z, col, mat);
      g.set(x, y, z + 1, col, mat);
    }
  };
  stamp(prevX, prevY, prevZ);
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = Math.round(x0 + (x1 - x0) * t);
    const ny = Math.round(y0 + (y1 - y0) * t);
    const nz = Math.round(z0 + (z1 - z0) * t);
    if (nx !== prevX) {
      stamp(nx, prevY, prevZ);
      prevX = nx;
    }
    if (ny !== prevY) {
      stamp(prevX, ny, prevZ);
      prevY = ny;
    }
    if (nz !== prevZ) {
      stamp(prevX, prevY, nz);
      prevZ = nz;
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  // =========================================================================
  // 1. SWELLED RED-LACQUER HARD-OAK BARREL SHELL & DUAL OXHIDE HEADS (y = 0..31)
  // =========================================================================
  for (let y = 0; y <= 31; y += 1) {
    const u = y / 31;
    const isHoop = y <= 3 || y >= 28;
    const isHeadCap = y === 1 || y === 30;
    const isRimLip = y === 0 || y === 31;
    const isWaist = y >= 14 && y <= 17;
    const isBronzeBand = y === 13 || y === 18;

    // Gentle barrel swell from r = 13.6 at ends to r = 15.6 at waist
    const shellR = isHoop ? 14.3 : (13.6 + 2.0 * Math.sin(u * Math.PI));
    const ri = Math.ceil(shellR);

    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dz = -ri; dz <= ri; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d > shellR + 0.15) continue;

        if (isRimLip) {
          // Raised rolled counterhoop edge around both top & bottom drumheads (minY = 0)
          if (d >= shellR - 1.7) {
            g.set(CX + dx, y, CZ + dz, d >= shellR - 0.8 ? PAL.oakDark : PAL.oakMid, 'wood');
          }
          continue;
        }

        if (isHeadCap) {
          // Taut oiled yellow-amber oxhide drumhead with strike-center medallion & steppe ring
          if (d >= shellR - 1.6) {
            g.set(CX + dx, y, CZ + dz, PAL.oakMid, 'wood');
          } else if (d <= 4.2) {
            const col = d <= 1.8 ? PAL.oxhideRim : PAL.oxhideCenter;
            g.set(CX + dx, y, CZ + dz, col, 'wood');
          } else if (Math.abs(d - 9.2) <= 0.65) {
            g.set(CX + dx, y, CZ + dz, PAL.lacquerMid, 'wood');
          } else {
            const tex = (dx * 3 + dz * 5 + y) % 5;
            const col = tex === 0 ? PAL.oxhideLight : (tex === 3 ? PAL.oxhideAmber : PAL.oxhideWarm);
            g.set(CX + dx, y, CZ + dz, col, 'wood');
          }
          continue;
        }

        // Solid interior prevents unseen inner shell faces while keeping outer surface detailed
        if (d < shellR - 1.6) {
          g.set(CX + dx, y, CZ + dz, PAL.oakDark, 'wood');
          continue;
        }

        const ang = Math.atan2(dz, dx);
        if (isHoop) {
          // Rolled oak-and-leather counterhoop studded with 16 brass dome tacks
          const isTackRow = y === 3 || y === 28;
          const isTack = isTackRow && d >= shellR - 0.9 && Math.abs(Math.sin(ang * 8)) > 0.92;
          if (isTack) {
            g.set(CX + dx, y, CZ + dz, PAL.brassBright, 'metallic_forged');
          } else {
            g.set(CX + dx, y, CZ + dz, (y === 2 || y === 29) ? PAL.lacquerDeep : PAL.oakMid, 'wood');
          }
        } else if (isBronzeBand) {
          g.set(CX + dx, y, CZ + dz, (Math.floor((ang + Math.PI) * 6) % 2 === 0) ? PAL.brassBright : PAL.bronzeMid, 'metallic_forged');
        } else if (isWaist) {
          // Deep ebony-lacquer waist sash with subtle gold dots
          const isDot = (y === 15 || y === 16) && Math.abs(Math.sin(ang * 8)) > 0.95;
          g.set(CX + dx, y, CZ + dz, isDot ? PAL.brassBright : PAL.waistDark, isDot ? 'metallic_forged' : 'wood');
        } else {
          // Rich vermilion-chestnut lacquered stave grain
          const stave = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 16);
          const col = (stave % 3 === 0) ? PAL.lacquerDeep : ((y + stave) % 4 === 0 ? PAL.lacquerBright : PAL.lacquerMid);
          g.set(CX + dx, y, CZ + dz, col, 'wood');
        }
      }
    }
  }

  // =========================================================================
  // 2. CRISS-CROSS HEMP TENSION ROPES, BRONZE LUGS & LEATHER TUNING EARS
  // =========================================================================
  const numLugs = 8;
  for (let i = 0; i < numLugs; i += 1) {
    const aTop = (i / numLugs) * Math.PI * 2;
    const aBotL = ((i - 0.5) / numLugs) * Math.PI * 2;
    const aBotR = ((i + 0.5) / numLugs) * Math.PI * 2;

    const topR = 14.8;
    const tx = Math.round(CX + Math.cos(aTop) * topR);
    const tz = Math.round(CZ + Math.sin(aTop) * topR);

    // Forged bronze tension lug ear at top hoop (y = 28..29)
    g.box(tx, 28, tz, tx, 29, tz, PAL.brassBright, 'metallic_forged');

    // Forged bronze tension lug ear at bottom hoop (y = 2..3)
    const bxR = Math.round(CX + Math.cos(aBotR) * topR);
    const bzR = Math.round(CZ + Math.sin(aBotR) * topR);
    g.box(bxR, 2, bzR, bxR, 3, bzR, PAL.brassBright, 'metallic_forged');

    // Two diagonal braided hemp rope legs descending from each top lug to adjacent bottom lugs
    for (const aBot of [aBotL, aBotR]) {
      const steps = 26;
      let px = tx;
      let py = 28;
      let pz = tz;
      for (let s = 1; s <= steps; s += 1) {
        const t = s / steps;
        const y = Math.round(28 - t * 25);
        const ang = aTop + (aBot - aTop) * t;
        const r = 14.7 + 1.55 * Math.sin(t * Math.PI);
        const nx = Math.round(CX + Math.cos(ang) * r);
        const nz = Math.round(CZ + Math.sin(ang) * r);
        const col = s % 3 === 0 ? PAL.ropeLight : (s % 3 === 1 ? PAL.ropeMid : PAL.ropeDark);
        drawConnectedLine(g, px, py, pz, nx, y, nz, col, 'wood', false);
        px = nx;
        py = y;
        pz = nz;
      }
    }

    // Sliding saddle-leather tuning ear sleeve cinching the rope crossing near the waist
    const aMid = aTop + (0.25 / numLugs) * Math.PI * 2;
    const mx = Math.round(CX + Math.cos(aMid) * 16.0);
    const mz = Math.round(CZ + Math.sin(aMid) * 16.0);
    g.box(mx, 14, mz, mx, 17, mz, PAL.leatherMid, 'wood');
    g.set(mx, 15, mz, PAL.leatherDark, 'wood');
  }

  // =========================================================================
  // 3. TWIN FORGED-BRONZE MARCH-SLING CARRY RINGS (left -X & right +X waist)
  // =========================================================================
  for (const side of [-1, 1]) {
    const mountX = CX + side * 16;
    // Riveted bronze mounting boss plate
    g.box(mountX, 14, CZ - 1, mountX, 17, CZ + 1, PAL.bronzeMid, 'metallic_forged');
    // Solidly connected forged-bronze D-ring handle
    drawConnectedLine(g, mountX, 17, CZ - 1, mountX + side * 2, 16, CZ - 2, PAL.brassBright, 'metallic_forged', false);
    drawConnectedLine(g, mountX + side * 2, 16, CZ - 2, mountX + side * 2, 15, CZ + 2, PAL.bronzeMid, 'metallic_forged', false);
    drawConnectedLine(g, mountX + side * 2, 15, CZ + 2, mountX, 14, CZ + 1, PAL.brassBright, 'metallic_forged', false);
  }

  // =========================================================================
  // 4. PAIR OF FELT-HEADED OAK DRUMSTICKS TUCKED IN FRONT LACING (+Z)
  // =========================================================================
  // Two crossed march drumsticks seated cleanly against the front waist & tension ropes
  const sticks = [
    { x0: CX - 8, y0: 9, z0: CZ + 15, x1: CX + 7, y1: 25, z1: CZ + 15 },
    { x0: CX + 8, y0: 9, z0: CZ + 16, x1: CX - 7, y1: 25, z1: CZ + 15 },
  ];
  for (const st of sticks) {
    // Oak shaft
    drawConnectedLine(g, st.x0, st.y0, st.z0, st.x1, st.y1, st.z1, PAL.oakLight, 'wood', false);
    // Anchor tie cleanly into shell waist
    drawConnectedLine(g, Math.round((st.x0 + st.x1) / 2), 16, CZ + 14, Math.round((st.x0 + st.x1) / 2), 16, st.z0, PAL.leatherDark, 'wood', false);
    // Soft wool-felt spherical mallet head at upper tip
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > 2) continue;
          g.set(st.x1 + dx, st.y1 + dy, st.z1 + dz, (dy >= 0 ? PAL.feltWhite : PAL.feltCream), 'wood');
        }
      }
    }
  }

  // =========================================================================
  // 5. STRUCTURAL INTEGRITY PRUNE & FINISH
  // =========================================================================
  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  return finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export default spec;
