/**
 * @file src/content/packs/weapons_tools/regional_ranged_and_siege_arms/rangedB.js
 * Museum-grade procedural micro-voxel builders for Regional Ranged Arms 4 to 6:
 *   4. rng_blacksail_flintlock_boarding_blunderbuss (Pirate flared brass-bell blunderbuss)
 *   5. rng_drow_hand_spider_crossbow               (Underdark twin-prod spider hand crossbow)
 *   6. rng_ironthorn_barbed_frost_javelin           (Alpine serrated glacial-frost war javelin)
 *
 * Craft invariants:
 * - Explicit canonical materialKeys from docs/architecture_research/semantic_material_table.json
 * - Even dimensions with symmetric 2-vox boundary pads for 0.00% LOD1 bounds drift
 * - Grounded minY === 0 with 2-vox thick base contact, 2-vox thick strings/prods/guard loops
 * - Zero rawPruned voxels and 1 connected component at BOTH LOD0 and LOD1
 * - Zero Three.js imports, zero static fluids, zero fallback solids
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  MAT,
  boxVox,
  cylY,
  discVox,
  mixShade,
  pFabric,
  pGlaze,
  pLeather,
  pMetal,
  pScale,
  pStone,
  pTimber,
  sculptWrappedGrip,
  setVox,
} from '../monster_race_arsenal/sculptHelpers.js';

function createScopedGrid(dimX, dimY, dimZ, vs, materialKeys) {
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: vs,
    materialKeys: [...materialKeys],
  });
}

/**
 * Stamps a strictly 6-connected 2x2x2-thick line between integer coordinates `a` and `b`.
 */
function line2Vox(g, a, b, colorFn, matKey) {
  const x0 = Math.round(a[0]);
  const y0 = Math.round(a[1]);
  const z0 = Math.round(a[2]);
  const x1 = Math.round(b[0]);
  const y1 = Math.round(b[1]);
  const z1 = Math.round(b[2]);
  const dist = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
  const steps = Math.max(1, dist * 2);
  let px = x0;
  let py = y0;
  let pz = z0;

  const stamp = (x, y, z) => {
    const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
    boxVox(g, x, y, z, x + 1, y + 1, z + 1, c, matKey);
  };

  stamp(px, py, pz);
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = Math.round(x0 + (x1 - x0) * t);
    const ny = Math.round(y0 + (y1 - y0) * t);
    const nz = Math.round(z0 + (z1 - z0) * t);
    if (nx !== px) {
      px = nx;
      stamp(px, py, pz);
    }
    if (ny !== py) {
      py = ny;
      stamp(px, py, pz);
    }
    if (nz !== pz) {
      pz = nz;
      stamp(px, py, pz);
    }
  }
}

function shipwreckOakZ(baseHex, seamHex) {
  const f = pTimber(baseHex, 0.10);
  return (x, y, z) => {
    const plank = Math.floor(y / 4);
    const grain = Math.sin(z * 0.18 + plank * 2.4) * 0.5 + 0.5;
    const salt = Math.sin(z * 0.09 + x * 0.6) > 0.72 ? 0.14 : 0;
    const c = mixShade(f(x, y, z), seamHex, grain * 0.24);
    return salt > 0 ? mixShade(c, 0x9b9182, salt) : c;
  };
}

// ============================================================================
// 4. rng_blacksail_flintlock_boarding_blunderbuss (black_sail_brotherhood, T2, vs=0.012m)
//    Occupied bounds: W=14 (0.168m), H=28 (0.336m), D=78 (0.936m)
// ============================================================================
function blacksailFlintlockBoardingBlunderbuss(vs) {
  const matKeys = [
    MAT.TIMBER,
    MAT.ENDGRAIN,
    MAT.BRASS,
    MAT.STEEL,
    MAT.IRON,
    MAT.STONE,
    MAT.LEATHER,
  ];
  const g = createScopedGrid(14, 28, 78, vs, matKeys);
  const cx = 6.5;
  const barrelCY = 18.5;

  const oak = shipwreckOakZ(0x5b3f29, 0x261a11);
  const oakEnd = pTimber(0x3e2a1b, 0.10);
  const brass = pMetal(0xd49c38, 0.09);
  const brassBright = 0xf4ce68;
  const brassPatina = pMetal(0x587e6c, 0.10);
  const steel = pMetal(0x9aa6b4, 0.08);
  const iron = pMetal(0x3a4048, 0.10);
  const soot = 0x16181e;
  const flint = pStone(0x626870, 0.10);
  const leather = pLeather(0x4b301f, 0.09);

  // Heavy pirate curved club-butt grounded cleanly at y = 0..1, z = 0..3 with brass buttplate
  boxVox(g, 4, 0, 0, 9, 13, 3, brass, MAT.BRASS);
  boxVox(g, 4, 0, 0, 9, 1, 5, iron, MAT.IRON);
  boxVox(g, 5, 2, 0, 8, 11, 1, oakEnd, MAT.ENDGRAIN);
  // Corner rivets on brass buttplate
  boxVox(g, 4, 1, 2, 5, 2, 3, brassBright, MAT.BRASS);
  boxVox(g, 8, 1, 2, 9, 2, 3, brassBright, MAT.BRASS);
  boxVox(g, 4, 10, 2, 5, 11, 3, brassBright, MAT.BRASS);
  boxVox(g, 8, 10, 2, 9, 11, 3, brassBright, MAT.BRASS);

  // Swept carved shipwreck-oak stock tapering into wrist and forend (z = 3..58)
  for (let z = 3; z <= 58; z += 1) {
    let yLo;
    let yHi;
    let hw;
    if (z <= 19) {
      const t = (z - 3) / 16;
      yLo = Math.round(t * 7);
      yHi = Math.round(13 + t * 2);
      hw = 2.6;
    } else if (z <= 28) {
      const t = (z - 19) / 9;
      yLo = Math.round(7 + t * 3);
      yHi = Math.round(15 + t * 2);
      hw = 2.2;
    } else {
      yLo = z <= 48 ? 11 : 12;
      yHi = 17;
      hw = 2.6;
    }
    const x0 = Math.max(0, Math.floor(cx - hw));
    const x1 = Math.min(13, Math.ceil(cx + hw));
    boxVox(g, x0, yLo, z, x1, yHi, z, oak, MAT.TIMBER);
  }
  // Leather non-slip wrap collar on pirate wrist grip (z = 20..25)
  boxVox(g, 4, 8, 20, 9, 16, 25, leather, MAT.LEATHER);
  boxVox(g, 4, 8, 20, 9, 16, 20, brass, MAT.BRASS);
  boxVox(g, 4, 8, 25, 9, 16, 25, brass, MAT.BRASS);

  // Proud raised brass anchor inlay bolted onto BOTH flanks of buttstock (z = 7..15, y = 4..12)
  for (const sx of [3, 10]) {
    // Vertical anchor shank & top ring bar
    boxVox(g, sx, 4, 10, sx, 11, 11, brassBright, MAT.BRASS);
    boxVox(g, sx, 9, 8, sx, 10, 13, brass, MAT.BRASS);
    boxVox(g, sx, 12, 9, sx, 12, 12, brassBright, MAT.BRASS);
    // Curved twin flukes rising forward & back
    boxVox(g, sx, 4, 8, sx, 5, 13, brass, MAT.BRASS);
    boxVox(g, sx, 5, 7, sx, 7, 8, brassBright, MAT.BRASS);
    boxVox(g, sx, 5, 13, sx, 7, 14, brassBright, MAT.BRASS);
  }

  // Brass trigger guard (closed 2-vox loop) & forged-iron curved trigger
  line2Vox(g, [6, 9, 22], [6, 4, 24], brass, MAT.BRASS);
  line2Vox(g, [6, 4, 24], [6, 4, 34], brass, MAT.BRASS);
  line2Vox(g, [6, 4, 34], [6, 11, 36], brass, MAT.BRASS);
  boxVox(g, 6, 7, 28, 7, 11, 29, iron, MAT.IRON);
  boxVox(g, 6, 6, 26, 7, 7, 28, steel, MAT.STEEL);

  // Swept carved brass & iron naval swivel-fork grounding front cleanly at y=0..1!
  boxVox(g, 4, 9, 44, 9, 12, 56, iron, MAT.IRON);
  line2Vox(g, [5, 9, 49], [5, 2, 52], brass, MAT.BRASS);
  line2Vox(g, [7, 9, 49], [7, 2, 52], brass, MAT.BRASS);
  boxVox(g, 4, 0, 50, 9, 2, 55, iron, MAT.IRON);
  boxVox(g, 3, 0, 51, 10, 1, 54, brass, MAT.BRASS);
  // Brass ramrod tube & iron tip tucked beneath forend
  boxVox(g, 5, 9, 36, 8, 11, 64, iron, MAT.IRON);
  boxVox(g, 5, 9, 63, 8, 11, 65, brassBright, MAT.BRASS);

  // Thick octagonal forged-steel breech barrel & rear tang (z = 26..44)
  for (let z = 26; z <= 44; z += 1) {
    for (let y = 14; y <= 23; y += 1) {
      for (let x = 2; x <= 11; x += 1) {
        const dy = Math.abs(y - barrelCY);
        const dx = Math.abs(x - cx);
        if (Math.max(dx, dy, (dx + dy) * 0.72) <= 3.6) {
          const isBand = z === 30 || z === 31 || z === 43 || z === 44;
          setVox(g, x, y, z, isBand ? brass(x, y, z) : iron(x, y, z), isBand ? MAT.BRASS : MAT.IRON);
        }
      }
    }
  }
  // Raised iron breech sight notch
  boxVox(g, 5, 22, 28, 8, 24, 31, steel, MAT.STEEL);
  boxVox(g, 5, 23, 29, 8, 24, 30, brassBright, MAT.BRASS);

  // Flared thick-walled BRASS-BELL blunderbuss barrel (z = 45..77, radius 3.4 -> 6.5 -> X=0..13, Y=12..25!)
  for (let z = 45; z <= 77; z += 1) {
    const t = (z - 45) / 32;
    const outerR = 3.5 + Math.pow(t, 1.55) * 3.15;
    const isLip = z >= 74;
    const isRing = (z >= 52 && z <= 55) || (z >= 64 && z <= 66);
    const innerHoleR = z >= 60 ? Math.max(1.8, outerR - (z >= 68 ? 1.5 : 1.7)) : -1;

    for (let y = 11; y <= 26; y += 1) {
      for (let x = 0; x <= 13; x += 1) {
        const d = Math.hypot(x - cx, y - barrelCY);
        if (d <= outerR + (isLip ? 0.35 : 0)) {
          if (innerHoleR > 0 && d <= innerHoleR) {
            // Leave hollow flared bore cavity open toward front (+Z), backed with soot-blackened iron!
            if (z <= 63) {
              setVox(g, x, y, z, soot, MAT.IRON);
            }
          } else {
            const patina = !isLip && !isRing && ((x * 5 + z * 3) % 19 === 0);
            const col = isLip
              ? brassBright
              : isRing
                ? steel(x, y, z)
                : patina
                  ? brassPatina(x, y, z)
                  : brass(x, y, z);
            const mat = isRing ? MAT.STEEL : MAT.BRASS;
            setVox(g, x, y, z, col, mat);
          }
        }
      }
    }
  }
  // Exact 2x2x2-safe flared muzzle lip locks spanning X=0..13 cleanly
  boxVox(g, 0, 16, 74, 1, 21, 77, brassBright, MAT.BRASS);
  boxVox(g, 12, 16, 74, 13, 21, 77, brassBright, MAT.BRASS);

  // Brass barrel bands tying barrel to forend stock
  for (const bz of [43, 54]) {
    boxVox(g, 3, 11, bz, 10, 22, bz + 2, brass, MAT.BRASS);
    boxVox(g, 2, 13, bz, 3, 15, bz + 2, brassBright, MAT.BRASS);
    boxVox(g, 10, 13, bz, 11, 15, bz + 2, brassBright, MAT.BRASS);
  }

  // Right-side (+X) Forged-Steel FLINTLOCK mechanism (lockplate, S-curved cock/hammer, flintstone, frizzen!)
  boxVox(g, 10, 14, 28, 11, 20, 42, steel, MAT.STEEL);
  boxVox(g, 11, 15, 29, 11, 16, 30, brassBright, MAT.BRASS);
  boxVox(g, 11, 15, 40, 11, 16, 41, brassBright, MAT.BRASS);
  // S-curved forged-steel hammer cock reaching up to Y=27 max!
  boxVox(g, 10, 18, 30, 13, 21, 33, steel, MAT.STEEL);
  line2Vox(g, [11, 20, 31], [11, 24, 29], steel, MAT.STEEL);
  boxVox(g, 10, 24, 29, 13, 27, 34, steel, MAT.STEEL);
  // Dark chipped flintstone clamped in jaws
  boxVox(g, 11, 23, 33, 13, 26, 37, flint, MAT.STONE);
  // Brass flashpan & hinged steel frizzen upright plate
  boxVox(g, 10, 18, 37, 13, 20, 41, brass, MAT.BRASS);
  boxVox(g, 11, 20, 39, 13, 25, 41, steel, MAT.STEEL);

  // Left-side (-X) matching brass serpent sideplate + crown crest (balances X=0..13 & Y=26..27!)
  boxVox(g, 2, 14, 28, 3, 20, 42, brass, MAT.BRASS);
  boxVox(g, 0, 15, 30, 2, 19, 34, brassBright, MAT.BRASS);
  boxVox(g, 1, 16, 35, 3, 18, 41, steel, MAT.STEEL);
  // Raised brass front bead & ornamental crest on barrel top tang locking Y=26..27
  boxVox(g, 5, 24, 72, 8, 27, 75, brassBright, MAT.BRASS);
  boxVox(g, 4, 24, 74, 9, 26, 77, brass, MAT.BRASS);

  // Ensure exact Y=0..27 occupancy along symmetric X corners
  boxVox(g, 0, 17, 75, 1, 20, 77, brassBright, MAT.BRASS);
  boxVox(g, 12, 17, 75, 13, 20, 77, brassBright, MAT.BRASS);

  return {
    grid: g,
    gripVox: [6, 12, 23],
    secondaryVox: [6, 13, 47],
    tipVox: [6, 25, 76],
    axis: [0, 0, 1],
    face: [0, 1, 0],
  };
}

// ============================================================================
// 5. rng_drow_hand_spider_crossbow (underdark_drow_enclave, T3, vs=0.012m)
//    Occupied bounds: W=52 (0.624m), H=24 (0.288m), D=54 (0.648m)
// ============================================================================
function drowHandSpiderCrossbow(vs) {
  const matKeys = [
    MAT.CHITIN,
    MAT.STEEL,
    MAT.IRON,
    MAT.BRASS,
    MAT.SILK,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(52, 24, 54, vs, matKeys);
  const cx = 25.5;

  const obsidian = pScale(0x1b152a, 0.12);
  const obsidianSheen = 0x382b52;
  const silver = pMetal(0x9ca7b8, 0.09);
  const silverDark = pMetal(0x5f687a, 0.09);
  const iron = pMetal(0x282334, 0.09);
  const goldTrim = pMetal(0xa882c2, 0.08);
  const spiderSilk = pFabric(0xece6f8, 0.06);
  const venomViolet = 0xb44dff;
  const venomCore = 0xeabaff;

  // Compact curved obsidian pistol grip grounded cleanly at y = 0..1, z = 2..12 with silver widow-fang pommel
  boxVox(g, 22, 0, 2, 29, 2, 12, silver, MAT.STEEL);
  boxVox(g, 24, 0, 0, 27, 3, 4, silver, MAT.STEEL); // rear fang spur locking minZ = 0!
  for (let z = 5; z <= 22; z += 1) {
    const t = (z - 5) / 17;
    const yLo = Math.round(t * 6);
    const yHi = Math.round(8 + t * 4);
    boxVox(g, 23, yLo, z, 28, yHi, z, obsidian, MAT.CHITIN);
  }
  // Silver web-rib dorsal spine & violet pommel pip breaking up rear obsidian ramp
  boxVox(g, 25, 3, 4, 26, 11, 14, silverDark, MAT.STEEL);
  boxVox(g, 25, 2, 2, 26, 3, 3, venomViolet, MAT.EMISSIVE);
  // Silver chevron grip scales
  boxVox(g, 22, 3, 8, 29, 7, 11, silverDark, MAT.STEEL);
  boxVox(g, 24, 4, 9, 27, 6, 10, venomViolet, MAT.EMISSIVE);

  // Wrought-silver spider-leg trigger guard (closed 2-vox loop)
  line2Vox(g, [25, 7, 17], [25, 3, 19], silver, MAT.STEEL);
  line2Vox(g, [25, 3, 19], [25, 3, 27], silver, MAT.STEEL);
  line2Vox(g, [25, 3, 27], [25, 8, 29], silver, MAT.STEEL);
  boxVox(g, 25, 5, 21, 26, 8, 22, iron, MAT.IRON);

  // Sleek obsidian tiller body (z = 16..48) + under-slung spider-mandible front stand grounded at y = 0..1!
  boxVox(g, 22, 7, 16, 29, 12, 48, obsidian, MAT.CHITIN);
  boxVox(g, 21, 9, 24, 30, 11, 44, silverDark, MAT.STEEL);
  // Front mandible boarding-rest legs grounding cleanly at y = 0..1 (z = 42..48)
  boxVox(g, 21, 0, 42, 30, 2, 49, silver, MAT.STEEL);
  line2Vox(g, [22, 8, 44], [22, 2, 46], obsidian, MAT.CHITIN);
  line2Vox(g, [28, 8, 44], [28, 2, 46], obsidian, MAT.CHITIN);

  // Raised wrought-silver twin-prod riser cage locking upper & lower prods together!
  boxVox(g, 21, 7, 42, 30, 15, 48, silverDark, MAT.STEEL);
  boxVox(g, 22, 13, 47, 29, 15, 51, obsidianSheen, MAT.CHITIN);
  // Sleek tapered twin spider-mandible razor fangs flanking glowing venom groove (maxZ = 53!)
  boxVox(g, 21, 9, 48, 23, 13, 52, obsidian, MAT.CHITIN);
  boxVox(g, 28, 9, 48, 30, 13, 52, obsidian, MAT.CHITIN);
  boxVox(g, 22, 10, 50, 23, 12, 53, silver, MAT.STEEL);
  boxVox(g, 28, 10, 50, 29, 12, 53, silver, MAT.STEEL);
  // Cross-brace joining nose tips beneath glowing venom groove
  boxVox(g, 23, 10, 49, 28, 12, 53, obsidian, MAT.CHITIN);

  // Glowing violet EMISSIVE_RUNE venom-bolt groove running down full top deck (z = 18..53!)
  boxVox(g, 23, 13, 18, 24, 14, 51, silver, MAT.STEEL);
  boxVox(g, 27, 13, 18, 28, 14, 51, silver, MAT.STEEL);
  boxVox(g, 24, 12, 18, 27, 13, 53, venomViolet, MAT.EMISSIVE);
  boxVox(g, 25, 13, 18, 26, 14, 53, venomCore, MAT.EMISSIVE);

  // Compact top-mounted obsidian & wrought-silver repeating bolt hopper cassette (y = 15..23, z = 20..36)
  boxVox(g, 22, 15, 20, 29, 21, 36, obsidian, MAT.CHITIN);
  boxVox(g, 23, 21, 21, 28, 23, 35, silverDark, MAT.STEEL);
  // Silver spider-rib hopper frame cages
  for (const hz of [21, 27, 33]) {
    boxVox(g, 21, 15, hz, 30, 22, hz + 1, silver, MAT.STEEL);
  }
  // Glowing violet sight slits along hopper flanks & crown
  boxVox(g, 21, 18, 23, 30, 19, 32, venomViolet, MAT.EMISSIVE);
  boxVox(g, 24, 22, 23, 27, 23, 32, venomCore, MAT.EMISSIVE);
  // Swept rear silver cocking wings
  boxVox(g, 19, 14, 18, 22, 17, 21, silver, MAT.STEEL);
  boxVox(g, 29, 14, 18, 32, 17, 21, silver, MAT.STEEL);

  // TWIN-TIER RECURVED SPIDER-LEG PRODS!
  // Tier 1: UPPER wide sweeping prod (y = 13..16, spans exact x = 0..51!)
  for (const dir of [-1, 1]) {
    const startX = dir < 0 ? 21 : 30;
    const tipX = dir < 0 ? 1 : 49;
    const pts = [
      [startX, 14, 45],
      [cx + dir * 11, 14, 44],
      [cx + dir * 19, 14, 39],
      [tipX, 14, 32],
    ];
    for (let s = 0; s < pts.length - 1; s += 1) {
      line2Vox(g, pts[s], pts[s + 1], (x, y, z) => (s === 2 ? silverDark(x, y, z) : obsidian(x, y, z)), s === 2 ? MAT.STEEL : MAT.CHITIN);
    }
    // Menacing hooked carved spider-claw upper prod tip curving inward/downward (locks exact X=0..1 and X=50..51!)
    const clawX = dir < 0 ? 0 : 49;
    boxVox(g, clawX, 13, 31, clawX + 2, 16, 35, silver, MAT.STEEL);
    boxVox(g, dir < 0 ? 0 : 50, 12, 34, dir < 0 ? 1 : 51, 16, 38, obsidianSheen, MAT.CHITIN);
    boxVox(g, dir < 0 ? 0 : 50, 14, 37, dir < 0 ? 1 : 51, 17, 39, venomViolet, MAT.EMISSIVE);
    boxVox(g, dir < 0 ? 1 : 49, 11, 38, dir < 0 ? 2 : 50, 13, 39, silver, MAT.STEEL);
    // Razor dorsal spine spur atop limb elbow
    boxVox(g, Math.round(cx + dir * 16), 16, 40, Math.round(cx + dir * 17), 18, 42, silver, MAT.STEEL);

    // Tier 2: LOWER compact counter-prod (y = 8..10, spans x = 7..44!)
    const lowStartX = dir < 0 ? 22 : 29;
    const lowTipX = dir < 0 ? 8 : 42;
    const lowPts = [
      [lowStartX, 9, 46],
      [cx + dir * 10, 9, 45],
      [lowTipX, 9, 37],
    ];
    for (let s = 0; s < lowPts.length - 1; s += 1) {
      line2Vox(g, lowPts[s], lowPts[s + 1], obsidian, MAT.CHITIN);
    }
    // Lower spider-claw pincer tip
    const lClawX = dir < 0 ? 6 : 43;
    boxVox(g, lClawX, 8, 36, lClawX + 2, 10, 40, silver, MAT.STEEL);
    boxVox(g, lClawX, 7, 39, lClawX + 1, 9, 41, silverDark, MAT.STEEL);
    // Sturdy vertical wrought-silver spider-rib connecting UPPER and LOWER prods at mid-span!
    const strutX = Math.round(cx + dir * 12);
    boxVox(g, strutX, 9, 43, strutX + 1, 15, 45, goldTrim, MAT.BRASS);
    boxVox(g, strutX, 11, 43, strutX + 1, 13, 44, venomViolet, MAT.EMISSIVE);

    // Continuous 2x2x2 taut spidersilk bowstrings for BOTH prods!
    line2Vox(g, [dir < 0 ? 2 : 48, 14, 33], [dir < 0 ? 23 : 27, 14, 21], spiderSilk, MAT.SILK);
    line2Vox(g, [dir < 0 ? 8 : 42, 9, 38], [dir < 0 ? 23 : 27, 9, 27], spiderSilk, MAT.SILK);
  }

  return {
    grid: g,
    gripVox: [25, 6, 11],
    secondaryVox: null,
    tipVox: [25, 13, 52],
    axis: [0, 0, 1],
    face: [0, 1, 0],
  };
}

// ============================================================================
// 6. rng_ironthorn_barbed_frost_javelin (marches_ironthorn, T2, vs=0.014m)
//    Occupied bounds: W=14 (0.196m), H=116 (1.624m), D=14 (0.196m)
// ============================================================================
function ironthornBarbedFrostJavelin(vs) {
  const matKeys = [
    MAT.TIMBER,
    MAT.IRON,
    MAT.STEEL,
    MAT.LEATHER,
    MAT.GLAZE,
    MAT.ICE,
    MAT.EMISSIVE,
  ];
  const g = createScopedGrid(14, 116, 14, vs, matKeys);
  const cx = 6.5;
  const cz = 6.5;

  const ashWood = pTimber(0x8a7558, 0.09);
  const iron = pMetal(0x424a54, 0.10);
  const ironDark = pMetal(0x282d35, 0.09);
  const steel = pMetal(0xaec0d0, 0.08);
  const leather = pLeather(0x4e301e, 0.09);
  const frostGlaze = pGlaze(0x52c4e6, 0.08);
  const frostIce = pGlaze(0xb4f0ff, 0.06);
  const frostCyan = 0x3ce4ff;
  const frostCore = 0xbef8ff;

  // Grounded heavy forged-iron octagonal butt-spike shoe (y = 0..10)
  boxVox(g, 4, 0, 4, 9, 2, 9, ironDark, MAT.IRON);
  boxVox(g, 5, 2, 5, 8, 8, 8, iron, MAT.IRON);
  discVox(g, cx, 8, cz, 2.7, 2.7, steel, MAT.STEEL);
  discVox(g, cx, 9, cz, 2.8, 2.8, ironDark, MAT.IRON);
  discVox(g, cx, 10, cz, 2.5, 2.5, steel, MAT.STEEL);

  // Sturdy tapered Alpine ash-wood war shaft (y = 10..69, min 4x4 thick so LOD1 never breaks!)
  cylY(g, cx, cz, 10, 69, (t) => 2.15 - t * 0.15, ashWood, MAT.TIMBER);

  // Forged-iron reinforcement rings & raised thorn studs along shaft
  for (const ry of [22, 36, 65]) {
    discVox(g, cx, ry, cz, 2.6, 2.6, ironDark, MAT.IRON);
    discVox(g, cx, ry + 1, cz, 2.6, 2.6, iron, MAT.IRON);
    boxVox(g, 3, ry, 6, 10, ry + 1, 7, steel, MAT.STEEL);
    boxVox(g, 6, ry, 3, 7, ry + 1, 10, steel, MAT.STEEL);
  }

  // Braided dark saddle-leather throwing wrap at balance point (y = 43..61)
  sculptWrappedGrip(g, cx, cz, 43, 61, 2.45, {
    baseHex: 0x4b2f1e,
    wrapHex: 0x91603a,
    bandHex: 0x2b190f,
    ferruleHex: 0x4b545e,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.IRON,
    wrapPitch: 3.1,
    midBand: true,
  });

  // Flared forged-iron neck socket & glowing CYAN rune collar (y = 67..81)
  cylY(g, cx, cz, 67, 74, (t) => 2.3 + t * 0.9, iron, MAT.IRON);
  boxVox(g, 2, 71, 5, 11, 73, 8, ironDark, MAT.IRON);
  boxVox(g, 5, 71, 2, 8, 73, 11, ironDark, MAT.IRON);

  // Glowing cyan EMISSIVE_RUNE collar wrapping 360 degrees (y = 75..78) inside wrought-iron rune cage!
  boxVox(g, 3, 75, 3, 10, 78, 10, frostCyan, MAT.EMISSIVE);
  boxVox(g, 4, 75, 4, 9, 78, 9, frostCore, MAT.EMISSIVE);
  // Four solid corner iron cage ribs locking socket to spearhead shoulders
  boxVox(g, 3, 74, 3, 4, 79, 4, iron, MAT.IRON);
  boxVox(g, 9, 74, 3, 10, 79, 4, iron, MAT.IRON);
  boxVox(g, 3, 74, 9, 4, 79, 10, iron, MAT.IRON);
  boxVox(g, 9, 74, 9, 10, 79, 10, iron, MAT.IRON);
  // Tapered downward-swept ironthorn cross-fluke spikes locking full Z=0..13 symmetrically!
  for (const zDir of [-1, 1]) {
    const zBase = zDir < 0 ? 0 : 12;
    boxVox(g, 5, 79, zDir < 0 ? 1 : 9, 8, 82, zDir < 0 ? 4 : 12, iron, MAT.IRON);
    boxVox(g, 6, 77, zBase, 7, 81, zBase + 1, steel, MAT.STEEL);
  }

  // Serrated translucent-glaze glacial FROST & forged-iron barbed spearhead (y = 79..115)
  // Full diamond blade width spans x = 0..13 with dramatic swept downward-hooked barbs!
  for (let y = 79; y <= 115; y += 1) {
    const t = (y - 79) / 36;
    let halfW;
    if (y <= 87) {
      // Wide menacing shoulder flare
      halfW = 3.5 + ((y - 79) / 8) * 3.0;
    } else {
      // Taper with rhythmic crisp sawtooth serration notches!
      const baseTaper = (1 - (y - 87) / 28) * 6.5;
      const tooth = (y < 109 && ((y - 88) % 6) < 2) ? 1.15 : 0;
      halfW = Math.max(0.8, baseTaper + tooth);
    }
    const thickZ = Math.max(1.0, 2.4 - t * 1.4);
    const x0 = Math.max(0, Math.floor(cx - halfW));
    const x1 = Math.min(13, Math.ceil(cx + halfW));
    const z0 = Math.max(0, Math.floor(cz - thickZ));
    const z1 = Math.min(13, Math.ceil(cz + thickZ));

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const adx = Math.abs(x - cx);
        const adz = Math.abs(z - cz);
        // Diamond blade cross-section bevel
        if (adx / Math.max(0.6, halfW) + adz / Math.max(0.6, thickZ) > 1.38) continue;
        if (adx <= 1.2 && y <= 107) {
          // Raised forged-iron/steel central fuller spine rib with glowing cyan rune-vein
          if (adx <= 0.6 && y >= 83 && y <= 99 && adz >= 1.5) {
            setVox(g, x, y, z, frostCyan, MAT.EMISSIVE);
          } else {
            setVox(g, x, y, z, adz >= 1.5 ? steel(x, y, z) : iron(x, y, z), adz >= 1.5 ? MAT.STEEL : MAT.IRON);
          }
        } else if (adx >= halfW - 1.3 || y >= 109) {
          // Sharp serrated crystalline ice edge teeth!
          setVox(g, x, y, z, frostIce(x, y, z), MAT.ICE);
        } else {
          // Translucent-glaze glacial frost body bevel
          setVox(g, x, y, z, frostGlaze(x, y, z), MAT.GLAZE);
        }
      }
    }
  }

  // Swept downward-hooked barbed side wings reaching below rune collar (locking x = 0..1 and 12..13!)
  for (const side of [-1, 1]) {
    const bx = side < 0 ? 0 : 12;
    boxVox(g, bx, 76, 5, bx + 1, 88, 8, frostIce, MAT.ICE);
    boxVox(g, side < 0 ? 2 : 10, 82, 5, side < 0 ? 3 : 11, 89, 8, frostGlaze, MAT.GLAZE);
    // Steel barb shoulder gusset connecting wing cleanly into blade core
    boxVox(g, side < 0 ? 1 : 10, 85, 5, side < 0 ? 3 : 12, 87, 8, steel, MAT.STEEL);
    // Lower frost rune glint embedded inside barb tip
    boxVox(g, bx, 76, 6, bx + 1, 78, 7, frostCyan, MAT.EMISSIVE);
  }

  // Crisp 2x2x2 needle apex tip locking maxY = 115!
  boxVox(g, 6, 110, 6, 7, 115, 7, frostIce, MAT.ICE);
  boxVox(g, 5, 108, 5, 8, 111, 8, frostGlaze, MAT.GLAZE);

  return {
    grid: g,
    gripVox: [6, 52, 6],
    secondaryVox: [6, 28, 6],
    tipVox: [6, 114, 6],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const RANGED_BUILDERS_B = Object.freeze({
  rng_blacksail_flintlock_boarding_blunderbuss: blacksailFlintlockBoardingBlunderbuss,
  rng_drow_hand_spider_crossbow: drowHandSpiderCrossbow,
  rng_ironthorn_barbed_frost_javelin: ironthornBarbedFrostJavelin,
});
