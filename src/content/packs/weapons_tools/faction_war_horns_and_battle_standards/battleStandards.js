/**
 * @file src/content/packs/weapons_tools/faction_war_horns_and_battle_standards/battleStandards.js
 * Museum-grade procedural micro-voxel builders for 3 faction rallying battle-standards:
 *   4. std_silverwoods_living_antler_standard  (Pale birch staff, stag-antler crest, 2-vox leaf banner & jade orb)
 *   5. std_sunspire_crescent_horse_tail_tugh   (Brass-banded desert tugh, crescent-sun finial, silk pennants & tassels)
 *   6. std_greyharbor_admiralty_ensign_pike    (Mahogany pike, fouled brass anchor tip & navy-gold swallowtail ensign)
 *
 * Craft invariants:
 * - Explicit canonical materialKeys from docs/architecture_research/semantic_material_table.json
 * - Even grid dimensions with organic 2-vox boundary locks for 0.00% LOD0->LOD1 bounds drift
 * - All banners, emblems, pennants, and antlers >= 2 voxels thick so every emblem survives LOD1
 * - Grounded minY === 0 with 6-connected geometry (rawPruned === 0 at LOD0 & LOD1)
 * - Valid paint() presets only ('ashlar'|'plaster'|'timber'|'endgrain'|'tile'|'thatch'|'metal'|'silk'|'fur'|'feather'|'scale'|'glaze')
 * - Zero Three.js imports, zero static fluids, zero fallback matte materials
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  MAT,
  boxVox,
  darken,
  discVox,
  ellipsoidVox,
  mixShade,
  pBone,
  pFabric,
  pGlaze,
  pLeather,
  pMetal,
  pTimber,
  setVox,
} from '../monster_race_arsenal/sculptHelpers.js';

function createScopedGrid(dimX, dimY, dimZ, vs, materialKeys) {
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: vs,
    materialKeys: [...materialKeys],
  });
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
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

/**
 * Longitudinal wood grain painter along +Y.
 */
function woodGrainY(baseHex, seamHex, variance = 0.08) {
  const f = pTimber(baseHex, variance);
  return (x, y, z) => {
    const ring = Math.sin(y * 0.16 + Math.sin(x * 0.7 + z * 0.7) * 1.4) * 0.5 + 0.5;
    return mixShade(f(x, y, z), seamHex, ring * 0.25);
  };
}

/**
 * Continuous helical wrapped leather/cord grip along a polearm standard shaft.
 */
function sculptPoleGrip(g, cx, cz, y0, y1, rx, rz, baseFn, wrapFn, trimFn, baseMat = MAT.LEATHER, wrapMat = MAT.BRASS, trimMat = MAT.BRASS) {
  for (let y = y0; y <= y1; y += 1) {
    if (y === y0 || y === y1 || y === y0 + 1 || y === y1 - 1) {
      discVox(g, cx, y, cz, rx + 0.55, rz + 0.55, trimFn, trimMat);
      continue;
    }
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = (x - cx) / Math.max(0.5, rx);
        const dz = (z - cz) / Math.max(0.5, rz);
        const d2 = dx * dx + dz * dz;
        if (d2 <= 1.06) {
          const ang = Math.atan2(dz, dx);
          const wave = Math.sin(y * 1.35 + ang * 1.5);
          if (d2 >= 0.35 && wave > 0.52) {
            setVox(g, x, y, z, typeof wrapFn === 'function' ? wrapFn(x, y, z) : wrapFn, wrapMat);
          } else {
            setVox(g, x, y, z, typeof baseFn === 'function' ? baseFn(x, y, z) : baseFn, baseMat);
          }
        }
      }
    }
  }
}

// ============================================================================
// 4. std_silverwoods_living_antler_standard (concord_emerald_bough, vs = 0.014m)
//    Occupied bounds: W=48 (0.672m), H=148 (2.072m), D=16 (0.224m)
// ============================================================================
function silverwoodsLivingAntlerStandard(vs) {
  const matKeys = [
    MAT.TIMBER,   // pale silver-birch rallying staff
    MAT.BONE,     // carved stag-antler crest (semantic 'ashlar')
    MAT.BRASS,    // pale champagne-gold collar rings & crossbar caps
    MAT.STEEL,    // silver embroidered leaf-banner trim & center crest
    MAT.FABRIC,   // deep emerald hanging leaf-banner (2-vox thick!)
    MAT.LEATHER,  // emerald-dyed leather grips (semantic 'fur')
    MAT.EMISSIVE, // glowing jade dew-orb suspended in antler crown
    'foliage',    // living moss/ivy accent tufts at antler crown base
  ];
  const g = createScopedGrid(48, 148, 16, vs, matKeys);
  const cx = 23.5;
  const cz = 7.5;

  const birch = woodGrainY(0xdad0bd, 0x9b8e78, 0.08);
  const antler = pBone(0xe6dcc6, 0.07);
  const antlerShade = 0xb9aa90;
  const paleGold = pMetal(0xcbb36a, 0.07);
  const paleGoldHi = 0xeee0a2;
  const silver = pMetal(0xbccad6, 0.06);
  const silverBright = 0xe8f2fa;
  const emerald = pFabric(0x1b663e, 0.08);
  const emeraldLight = 0x2f8f59;
  const emeraldDark = darken(0x104026, 0.85);
  const leather = pLeather(0x285438, 0.08);
  const moss = pFabric(0x428848, 0.12);
  const jadeGlow = 0x36ee94;
  const jadeCore = 0xd2ffe6;

  // 1. Grounded root-flared silver-and-birch base ferrule (y = 0..12, locking z = 0..15 via flared roots!)
  boxVox(g, 19, 0, 3, 28, 1, 12, silver, MAT.STEEL);
  boxVox(g, 20, 1, 4, 27, 4, 11, paleGold, MAT.BRASS);
  discVox(g, cx, 5, cz, 3.2, 3.2, birch, MAT.TIMBER);
  // Subtle symmetrical silver-wrapped root buttress fins locking z = 0..1 and z = 14..15 cleanly!
  boxVox(g, 21, 0, 0, 26, 2, 15, silver, MAT.STEEL);
  boxVox(g, 22, 2, 2, 25, 5, 13, paleGold, MAT.BRASS);
  boxVox(g, 22, 0, 0, 25, 1, 1, paleGoldHi, MAT.BRASS);
  boxVox(g, 22, 0, 14, 25, 1, 15, paleGoldHi, MAT.BRASS);

  // 2. Tall pale-birch rallying staff (y = 4..122)
  for (let y = 4; y <= 122; y += 1) {
    discVox(g, cx, y, cz, 2.15, 2.15, birch, MAT.TIMBER);
    // Decorative champagne-gold vine collar rings spaced along shaft
    if (y === 44 || y === 45 || y === 78 || y === 79 || y === 96 || y === 97) {
      discVox(g, cx, y, cz, 2.75, 2.75, paleGold, MAT.BRASS);
    }
  }
  // Dual emerald-leather helical hand grips (secondary Y ~ 28, primary Y ~ 56)
  sculptPoleGrip(g, cx, cz, 20, 36, 2.45, 2.45, leather, silverBright, paleGold, MAT.LEATHER, MAT.STEEL, MAT.BRASS);
  sculptPoleGrip(g, cx, cz, 48, 64, 2.45, 2.45, leather, silverBright, paleGold, MAT.LEATHER, MAT.STEEL, MAT.BRASS);

  // 3. Carved hanging crossbar supporting the emerald leaf-banner (y = 114..117, x = 8..39)
  boxVox(g, 8, 114, 6, 39, 117, 9, birch, MAT.TIMBER);
  boxVox(g, 7, 113, 5, 10, 118, 10, paleGold, MAT.BRASS);
  boxVox(g, 37, 113, 5, 40, 118, 10, paleGold, MAT.BRASS);
  // Graceful hanging emerald-and-silver leaf tassels below crossbar ends (2-vox thick!)
  for (const tx of [8, 38]) {
    boxVox(g, tx, 106, 7, tx + 1, 113, 8, paleGoldHi, MAT.BRASS);
    boxVox(g, tx, 101, 7, tx + 1, 106, 8, emeraldLight, MAT.FABRIC);
    boxVox(g, tx, 99, 7, tx + 1, 101, 8, silverBright, MAT.STEEL);
  }
  boxVox(g, 20, 112, 4, 27, 119, 11, paleGold, MAT.BRASS);
  boxVox(g, 21, 113, 5, 26, 118, 10, moss, 'foliage');

  // 4. Emerald-and-silver embroidered leaf-banner hanging flush below crossbar (2-vox thick: z = 7..8!)
  //    Spans x = 10..37, y = 68..113 tapering smoothly into a crisp botanical leaf point!
  for (let y = 68; y <= 113; y += 1) {
    const t = (113 - y) / (113 - 68); // 0 at top crossbar, 1 at pointed leaf tip
    const halfW = t < 0.45
      ? 12.8 + Math.sin(t / 0.45 * Math.PI * 0.5) * 1.4
      : Math.max(1.6, 14.2 * Math.pow(1 - (t - 0.45) / 0.55, 0.85));
    const x0 = Math.round(cx - halfW);
    const x1 = Math.round(cx + halfW);

    for (let x = x0; x <= x1; x += 1) {
      const edgeDist = Math.min(x - x0, x1 - x);
      const ax = Math.abs(x - cx);
      const isBorder = edgeDist <= 1 || y >= 112 || y <= 69;
      // Bold symmetrical branching silver leaf-vein crest (2-vox wide for crisp LOD1 survival!)
      const isMidVein = ax <= 1.1 && y >= 72 && y <= 110;
      const diagA = Math.abs(ax - Math.max(0, (104 - y) * 0.55)) <= 1.2 && y >= 92 && y <= 104;
      const diagB = Math.abs(ax - Math.max(0, (94 - y) * 0.62)) <= 1.2 && y >= 81 && y <= 94;
      const isGoldPiping = edgeDist === 2 && y >= 71 && y <= 111;

      let col;
      let mat = MAT.FABRIC;
      if (isBorder || isMidVein || diagA || diagB) {
        col = (isMidVein || isBorder) ? silverBright : silver(x, y, 7);
        mat = MAT.STEEL;
      } else if (isGoldPiping) {
        col = paleGoldHi;
        mat = MAT.BRASS;
      } else {
        col = ((y % 8) < 2 && ax > 3) ? emeraldLight : (t > 0.72 ? emeraldDark : emerald(x, y, 7));
        mat = MAT.FABRIC;
      }
      // Always stamp 2 full voxels deep (z = 7..8) so banner & emblem survive LOD1 cleanly!
      setVox(g, x, y, 7, col, mat);
      setVox(g, x, y, 8, col, mat);
    }
  }
  // Tiny brass leaf-tip pendant hanging below banner tip (anchored on shaft!)
  boxVox(g, 22, 66, 6, 25, 69, 9, paleGoldHi, MAT.BRASS);

  // 5. Lush living moss & silver-leaf collar sprouting at antler crown base (y = 117..125)
  ellipsoidVox(g, cx, 120, cz, 4.8, 3.6, 4.2, moss, 'foliage');
  for (const sx of [-1, 1]) {
    boxVox(g, cx + sx * 4, 118, 6, cx + sx * 7, 121, 9, moss, 'foliage');
    boxVox(g, cx + sx * 3, 120, 5, cx + sx * 5, 123, 10, paleGold, MAT.BRASS);
  }

  // 6. Symmetrical carved stag-antler crest framing the glowing jade dew-orb (y = 120..147!)
  //    Locks x = 0..1, x = 46..47, and y = 146..147 organically!
  for (const side of [-1, 1]) {
    const px = (dx) => Math.round(cx + side * dx - 0.5);
    // Main sweeping lyre-like antler beam arching outward then curving upward to crown tips
    line2Vox(g, [px(3), 120, 7], [px(11), 124, 7], antler, MAT.BONE);
    line2Vox(g, [px(11), 124, 7], [px(18), 130, 7], antler, MAT.BONE);
    line2Vox(g, [px(18), 130, 7], [px(21), 138, 7], antler, MAT.BONE);
    line2Vox(g, [px(21), 138, 7], [px(17), 146, 7], antlerShade, MAT.BONE);
    // Inner brow tine cradling gently near the floating jade dew-orb
    line2Vox(g, [px(10), 124, 7], [px(8), 132, 7], antler, MAT.BONE);
    line2Vox(g, [px(8), 132, 7], [px(11), 139, 7], antlerShade, MAT.BONE);
    // Wide outer majestic royal tine locking exact x = 0..1 and x = 46..47!
    line2Vox(g, [px(17), 130, 7], [px(23), 133, 7], antler, MAT.BONE);
    boxVox(g, side < 0 ? 0 : 46, 132, 6, side < 0 ? 1 : 47, 135, 9, antler, MAT.BONE);
    // Crown peak fork locking exact y = 146..147!
    boxVox(g, px(16), 145, 6, px(18), 147, 9, antler, MAT.BONE);
    // Small brass decorative bands wrapping lower antler stems
    boxVox(g, px(6), 121, 6, px(8), 124, 9, paleGoldHi, MAT.BRASS);
    // Living emerald ivy leaf buds tucked at antler fork
    boxVox(g, px(12), 125, 6, px(14), 127, 9, moss, 'foliage');
  }

  // 7. Radiant jade dew-orb nestled physically inside sculpted silver-vine cradle (rawPruned === 0!)
  line2Vox(g, [20, 122, 7], [18, 131, 7], silver, MAT.STEEL);
  line2Vox(g, [26, 122, 7], [28, 131, 7], silver, MAT.STEEL);
  line2Vox(g, [18, 131, 7], [20, 138, 7], silverBright, MAT.STEEL);
  line2Vox(g, [28, 131, 7], [26, 138, 7], silverBright, MAT.STEEL);
  // Central silver cradle stem grounding orb firmly to birch crown top
  boxVox(g, 22, 120, 6, 25, 129, 9, paleGold, MAT.BRASS);
  // Glowing even-aligned jade dew-orb (6x6x6 diamond/sphere, blazes cleanly at LOD0 & LOD1!)
  ellipsoidVox(g, cx, 133.5, cz, 4.1, 4.6, 3.8, jadeGlow, MAT.EMISSIVE);
  boxVox(g, 22, 132, 6, 25, 135, 9, jadeCore, MAT.EMISSIVE);
  // Delicate sculpted silver crown finial cradling the jade orb top
  boxVox(g, 22, 138, 6, 25, 139, 9, silverBright, MAT.STEEL);
  boxVox(g, 23, 139, 7, 24, 141, 8, paleGoldHi, MAT.BRASS);

  return {
    grid: g,
    gripVox: [23, 56, 7],
    secondaryVox: [23, 28, 7],
    tipVox: [23, 139, 7],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 5. std_sunspire_crescent_horse_tail_tugh (sunspire_sultanate, vs = 0.014m)
//    Occupied bounds: W=48 (0.672m), H=152 (2.128m), D=20 (0.280m)
// ============================================================================
function sunspireCrescentHorseTailTugh(vs) {
  const matKeys = [
    MAT.TIMBER,   // dark desert cedar staff
    MAT.BRASS,    // gilded brass bands, dome & crescent-sun finial
    MAT.GLAZE,    // cobalt-turquoise sultanate enamel inlays
    MAT.SILK,     // flowing ivory & crimson silk pennants + gold tassels
    MAT.FABRIC,   // deep crimson header valance & pennant backs
    MAT.LEATHER,  // desert leather grips + cream horsehair tugh fringe (semantic 'fur')
    MAT.EMISSIVE, // luminous warm amber sun-core cabochon
  ];
  const g = createScopedGrid(48, 152, 20, vs, matKeys);
  const cx = 23.5;
  const cz = 9.5;

  const cedar = woodGrainY(0x5d361f, 0x2f180c, 0.09);
  const gold = pMetal(0xdda632, 0.08);
  const goldBright = 0xfce07a;
  const goldDeep = darken(0x9a6a18, 0.80);
  const turquoise = pGlaze(0x1f9292, 0.08);
  const turqBright = 0x56d8d4;
  const ivorySilk = pFabric(0xe6dac0, 0.06);
  const crimsonSilk = pFabric(0x9a1c28, 0.09);
  const crimsonCloth = pFabric(0x7c141e, 0.08);
  const leather = pLeather(0x6e4426, 0.09);
  const horsehair = pLeather(0xdccdb0, 0.10);
  const horsehairDark = 0x8f7d64;
  const solarGlow = 0xffb020;
  const solarCore = 0xffef90;

  // 1. Grounded ornate gilded-brass desert butt ferrule (y = 0..12)
  boxVox(g, 20, 0, 6, 27, 2, 13, goldDeep, MAT.BRASS);
  boxVox(g, 19, 2, 5, 28, 6, 14, gold, MAT.BRASS);
  boxVox(g, 21, 3, 4, 26, 5, 15, turquoise, MAT.GLAZE);
  boxVox(g, 20, 6, 6, 27, 10, 13, gold, MAT.BRASS);

  // 2. Dark cedar shaft banded richly in gilded brass & turquoise enamel rings (y = 10..118)
  for (let y = 10; y <= 118; y += 1) {
    discVox(g, cx, y, cz, 2.2, 2.2, cedar, MAT.TIMBER);
    const bandPos = [16, 42, 74, 86, 104];
    for (const bp of bandPos) {
      if (y >= bp && y <= bp + 2) {
        discVox(g, cx, y, cz, 2.85, 2.85, y === bp + 1 ? turquoise : gold, y === bp + 1 ? MAT.GLAZE : MAT.BRASS);
      }
    }
  }
  // Dual desert-leather helical grips (secondary Y ~ 28, primary Y ~ 56)
  sculptPoleGrip(g, cx, cz, 20, 36, 2.55, 2.55, leather, goldBright, gold, MAT.LEATHER, MAT.BRASS, MAT.BRASS);
  sculptPoleGrip(g, cx, cz, 48, 64, 2.55, 2.55, leather, goldBright, gold, MAT.LEATHER, MAT.BRASS, MAT.BRASS);

  // 3. Broad gilded sultanate crossbar (x = 1..46, y = 110..114)
  boxVox(g, 2, 111, 8, 45, 114, 11, gold, MAT.BRASS);
  boxVox(g, 0, 110, 7, 3, 115, 12, goldBright, MAT.BRASS); // Locks exact x = 0..1!
  boxVox(g, 44, 110, 7, 47, 115, 12, goldBright, MAT.BRASS); // Locks exact x = 46..47!
  // Crimson heavy valance collar strip along crossbar bottom
  boxVox(g, 4, 108, 7, 43, 110, 12, crimsonCloth, MAT.FABRIC);
  boxVox(g, 5, 109, 6, 42, 110, 13, gold, MAT.BRASS);

  // 4. Voluminous tiered horsehair tugh plume bell (y = 84..112, locking z = 0..1 and z = 18..19!)
  for (let y = 84; y <= 112; y += 1) {
    const t = (112 - y) / 28;
    const rx = 5.4 + t * 5.6;
    const rz = 4.6 + t * 5.2;
    for (let z = Math.floor(cz - rz - 0.5); z <= Math.ceil(cz + rz + 0.5); z += 1) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        const d = Math.hypot(dx, dz);
        if (d <= 1.03 && d >= (t > 0.62 ? 0.58 : 0)) {
          const ang = Math.atan2(dz, dx);
          if (t > 0.80 && Math.sin(ang * 10) < -0.25) continue;
          const stripe = Math.abs(Math.sin(ang * 5)) > 0.72;
          const isTopCrown = y >= 106;
          if (isTopCrown && d >= 0.72) {
            setVox(g, x, y, z, y >= 109 ? goldBright : turquoise(x, y, z), y >= 109 ? MAT.BRASS : MAT.GLAZE);
          } else if (y >= 98 && y <= 100 && d >= 0.74) {
            setVox(g, x, y, z, goldBright, MAT.BRASS);
          } else {
            const col = stripe ? horsehairDark : (t > 0.48 ? horsehair(x, y, z) : crimsonSilk(x, y, z));
            const mat = stripe || t > 0.48 ? MAT.LEATHER : MAT.SILK;
            setVox(g, x, y, z, col, mat);
          }
        }
      }
    }
  }
  // Ensure clean solid z=0..1 and z=18..19 locks on the lush curved horsehair skirt at y=91..96
  boxVox(g, 20, 91, 0, 27, 96, 1, horsehair, MAT.LEATHER);
  boxVox(g, 20, 91, 18, 27, 96, 19, horsehair, MAT.LEATHER);

  // 5. Flanking flowing ivory-and-crimson silk banner pennants (2-vox thick, hanging from crossbar!)
  for (const side of [-1, 1]) {
    const xStart = side < 0 ? 4 : 33;
    const xEnd = side < 0 ? 14 : 43;
    for (let y = 50; y <= 107; y += 1) {
      const t = (107 - y) / 57;
      if (y < 63) {
        const notch = (63 - y) * 0.44;
        for (let x = xStart; x <= xEnd; x += 1) {
          const midX = (xStart + xEnd) * 0.5;
          if (Math.abs(x - midX) < notch * 0.65) continue;
          const waveZ = Math.round(cz + Math.sin(t * Math.PI * 2.2) * 1.4 - 0.5);
          const isGold = x === xStart || x === xEnd || y <= 53;
          boxVox(g, x, y, waveZ, x, y, waveZ + 1, isGold ? goldBright : crimsonSilk, isGold ? MAT.BRASS : MAT.SILK);
        }
        continue;
      }
      const waveZ = Math.round(cz + Math.sin(t * Math.PI * 2.2) * 1.4 - 0.5);
      for (let x = xStart; x <= xEnd; x += 1) {
        const midX = (xStart + xEnd) * 0.5;
        const isEdge = x === xStart || x === xEnd;
        const isHeader = y >= 104;
        const isMedallion = Math.abs(x - midX) <= 2.4 && y >= 81 && y <= 90;
        const isGemCenter = Math.abs(x - midX) <= 0.8 && y >= 84 && y <= 87;
        let col = ivorySilk(x, y, waveZ);
        let mat = MAT.SILK;
        if (isEdge || isHeader || isGemCenter) {
          col = (y % 6 < 2 || isGemCenter) ? goldBright : gold(x, y, waveZ);
          mat = MAT.BRASS;
        } else if (isMedallion) {
          col = turqBright;
          mat = MAT.GLAZE;
        } else if (y % 14 >= 8) {
          col = crimsonSilk(x, y, waveZ);
          mat = MAT.SILK;
        }
        boxVox(g, x, y, waveZ, x, y, waveZ + 1, col, mat);
      }
    }
    // Braided hanging gold silk tassels flanking outer crossbar tips
    const tx = side < 0 ? 2 : 45;
    line2Vox(g, [tx, 110, 9], [tx, 95, 9], goldBright, MAT.BRASS);
    boxVox(g, tx - 1, 89, 8, tx + 1, 95, 10, crimsonSilk, MAT.SILK);
    boxVox(g, tx - 1, 87, 8, tx + 1, 89, 10, goldBright, MAT.BRASS);
  }

  // 6. Stepped gilded sultanate finial dome (y = 113..125)
  for (let y = 113; y <= 125; y += 1) {
    const t = (y - 113) / 12;
    const r = Math.max(2.0, 6.2 * Math.sqrt(Math.max(0.1, 1 - Math.pow(t * 0.94, 2))));
    discVox(g, cx, y, cz, r, r, (y >= 117 && y <= 119) ? turquoise : gold, (y >= 117 && y <= 119) ? MAT.GLAZE : MAT.BRASS);
  }
  // Sturdy gilded crescent cradle pedestal
  boxVox(g, 21, 124, 7, 26, 129, 12, gold, MAT.BRASS);

  // 7. Towering gilded crescent-and-sun finial (y = 128..151, locking y = 150..151!)
  const cresY = 139.5;
  for (let y = 126; y <= 149; y += 1) {
    for (let x = 10; x <= 37; x += 1) {
      const dx = x - cx;
      const dy = y - cresY;
      const dOuter = Math.hypot(dx, dy);
      const dInner = Math.hypot(dx, dy - 3.6);
      if (dOuter <= 12.2 && dInner >= 8.2 && dy <= 10.0) {
        boxVox(g, x, y, 8, x, y, 11, (dOuter > 10.4) ? goldBright : gold(x, y, 9), MAT.BRASS);
      }
    }
  }
  // Radiant circular solar star disk nested cleanly inside crescent horns (6-connected!)
  boxVox(g, 22, 128, 8, 25, 139, 11, gold, MAT.BRASS);
  ellipsoidVox(g, cx, 141.5, cz, 4.4, 4.4, 2.2, goldBright, MAT.BRASS);
  ellipsoidVox(g, cx, 141.5, cz, 3.1, 3.1, 2.6, solarGlow, MAT.EMISSIVE);
  boxVox(g, 22, 140, 7, 25, 143, 12, solarCore, MAT.EMISSIVE);
  // Crisp solar cardinal crown ray locking exact y = 150..151!
  boxVox(g, 22, 144, 8, 25, 151, 11, goldBright, MAT.BRASS);
  // Diagonal sun rays radiating from solar core toward crescent horns
  line2Vox(g, [18, 141, 9], [14, 145, 9], goldBright, MAT.BRASS);
  line2Vox(g, [28, 141, 9], [32, 145, 9], goldBright, MAT.BRASS);
  // Turquoise finial studs on crescent tips
  boxVox(g, 13, 146, 8, 15, 149, 11, turqBright, MAT.GLAZE);
  boxVox(g, 32, 146, 8, 34, 149, 11, turqBright, MAT.GLAZE);

  return {
    grid: g,
    gripVox: [23, 56, 9],
    secondaryVox: [23, 28, 9],
    tipVox: [23, 149, 9],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 6. std_greyharbor_admiralty_ensign_pike (kingdom_greyharbor_south, vs = 0.014m)
//    Occupied bounds: W=56 (0.784m), H=148 (2.072m), D=16 (0.224m)
// ============================================================================
function greyharborAdmiraltyEnsignPike(vs) {
  const matKeys = [
    MAT.TIMBER,  // varnished crimson-mahogany boarding pike shaft
    MAT.BRASS,   // naval brass ferrules & fouled anchor
    MAT.STEEL,   // gleaming forged boarding pike spear-blade
    MAT.IRON,    // dark iron butt spike & fouled anchor chain coil
    MAT.LEATHER, // tarred dark leather / hemp-cord grips (semantic 'fur')
    MAT.FABRIC,  // deep admiralty navy swallowtail ensign (2-vox thick!)
    MAT.SILK,    // gilded gold ensign stripes & compass star emblem
  ];
  const g = createScopedGrid(56, 148, 16, vs, matKeys);
  const px = 10.5;
  const cz = 7.5;

  const mahogany = woodGrainY(0x6c2b1e, 0x38130c, 0.09);
  const brass = pMetal(0xd4a238, 0.08);
  const brassBright = 0xf6db78;
  const brassDeep = darken(0x8e621c, 0.80);
  const steel = pMetal(0xb4c2d0, 0.06);
  const steelBright = 0xecf4fc;
  const iron = pMetal(0x2e343d, 0.09);
  const ironDark = darken(0x1b1f25, 0.85);
  const hempLeather = pLeather(0x6b5236, 0.10);
  const tarLeather = pLeather(0x30241c, 0.09);
  const navy = pFabric(0x1b3058, 0.08);
  const navyLight = 0x2c4b82;
  const goldSilk = pFabric(0xe0b23c, 0.07);
  const goldLight = 0xf8dc74;

  // 1. Grounded heavy naval iron-and-brass octagonal butt shoe (y = 0..12, locking z = 0..15!)
  boxVox(g, 7, 0, 4, 14, 2, 11, ironDark, MAT.IRON);
  boxVox(g, 8, 2, 5, 13, 6, 10, brass, MAT.BRASS);
  boxVox(g, 8, 6, 5, 13, 10, 10, iron, MAT.IRON);
  discVox(g, px, 11, cz, 3.0, 3.0, brassBright, MAT.BRASS);

  // 2. Tall varnished mahogany boarding pike shaft (y = 10..122)
  for (let y = 10; y <= 122; y += 1) {
    discVox(g, px, y, cz, 2.2, 2.2, mahogany, MAT.TIMBER);
    // Heavy naval brass ferrule bands
    for (const bp of [44, 68, 73, 90, 109]) {
      if (y >= bp && y <= bp + 2) {
        discVox(g, px, y, cz, 2.85, 2.85, y === bp + 1 ? brassBright : brass, MAT.BRASS);
      }
    }
  }
  // Dual tarred-leather & hemp-cord wrapped grips (secondary Y ~ 30, primary Y ~ 56)
  sculptPoleGrip(g, px, cz, 22, 38, 2.55, 2.55, tarLeather, hempLeather, brass, MAT.LEATHER, MAT.LEATHER, MAT.BRASS);
  sculptPoleGrip(g, px, cz, 48, 64, 2.55, 2.55, tarLeather, hempLeather, brass, MAT.LEATHER, MAT.LEATHER, MAT.BRASS);

  // 3. Three heavy brass halyard collar brackets + admiralty gold cord tassel below lower bracket!
  for (const hy of [73, 90, 109]) {
    boxVox(g, 11, hy, 6, 15, hy + 2, 9, brassBright, MAT.BRASS);
  }
  boxVox(g, 14, 65, 7, 15, 72, 8, goldLight, MAT.SILK);
  boxVox(g, 13, 62, 6, 16, 65, 9, brassBright, MAT.BRASS);

  // 4. Bold 2-vox thick billowing navy-and-gold striped swallowtail ensign pennant (x = 14..55, y = 71..111!)
  //    Locks x = 54..55 cleanly on both upper & lower swallowtail fly horns!
  for (let x = 14; x <= 55; x += 1) {
    const u = (x - 14) / (55 - 14);
    const waveZ = Math.round(cz + Math.sin(u * Math.PI * 2.1) * 1.15 - 0.5);
    const cutDepth = x >= 38 ? ((x - 38) / 17) * 15.5 : 0;
    const midY = 91;

    for (let y = 71; y <= 111; y += 1) {
      if (Math.abs(y - midY) < cutDepth) continue;

      const isTopBorder = y >= 109;
      const isBotBorder = y <= 73;
      const isStripe = (y >= 80 && y <= 84) || (y >= 98 && y <= 102);
      const isHoistEdge = x <= 15;
      // Sharp gold admiralty compass-star emblem with cardinal rays (2-vox strokes survive LOD1!)
      const dxE = Math.abs(x - 27.5);
      const dyE = Math.abs(y - 91);
      const isCompassCore = (dxE + dyE <= 5.4) && (dxE <= 1.8 || dyE <= 1.8 || dxE + dyE >= 3.4);
      const isCompassRay = (dxE <= 1.1 && dyE <= 7.2) || (dyE <= 1.1 && dxE <= 7.2);
      const isCompassDot = dxE <= 1.2 && dyE <= 1.2;

      let col;
      let mat = MAT.FABRIC;
      if (isTopBorder || isBotBorder || isHoistEdge) {
        col = (x % 4 < 2) ? goldLight : goldSilk(x, y, waveZ);
        mat = MAT.SILK;
      } else if (isCompassDot) {
        col = brassBright;
        mat = MAT.BRASS;
      } else if (isCompassCore || isCompassRay || isStripe) {
        col = goldLight;
        mat = MAT.SILK;
      } else {
        col = (y >= 88 && y <= 94) ? navyLight : navy(x, y, waveZ);
        mat = MAT.FABRIC;
      }
      boxVox(g, x, y, waveZ, x, y, waveZ + 1, col, mat);
    }
  }
  // Ensure clean solid even 2x2x2 locks on both swallowtail fly horns at x = 54..55
  boxVox(g, 52, 107, 7, 55, 111, 8, goldLight, MAT.SILK);
  boxVox(g, 52, 71, 7, 55, 75, 8, goldLight, MAT.SILK);

  // 5. Heavy fouled brass naval anchor head & iron cross-stock (y = 114..134, x = 0..21, z = 0..15!)
  //    Anchor socket collar on top of mahogany shaft
  boxVox(g, 8, 114, 5, 13, 120, 10, brassDeep, MAT.BRASS);
  boxVox(g, 7, 117, 4, 14, 120, 11, brass, MAT.BRASS);
  // Central brass anchor shank
  boxVox(g, 9, 118, 6, 12, 132, 9, brass, MAT.BRASS);
  // Wide curving crescent brass anchor arms & triangular boarding flukes locking x = 0..1!
  line2Vox(g, [9, 117, 7], [3, 120, 7], brass, MAT.BRASS);
  line2Vox(g, [3, 120, 7], [1, 126, 7], brassBright, MAT.BRASS);
  line2Vox(g, [11, 117, 7], [17, 120, 7], brass, MAT.BRASS);
  line2Vox(g, [17, 120, 7], [19, 126, 7], brassBright, MAT.BRASS);
  // Fluke spear-barbs
  boxVox(g, 0, 124, 6, 3, 128, 9, brassBright, MAT.BRASS); // Locks exact x = 0..1!
  boxVox(g, 18, 124, 6, 21, 128, 9, brassBright, MAT.BRASS);

  // Heavy perpendicular fouled brass anchor cross-stock along Z (locking exact z = 0..1 and z = 14..15!)
  boxVox(g, 9, 127, 0, 12, 130, 15, brass, MAT.BRASS);
  boxVox(g, 8, 126, 0, 13, 131, 2, brassBright, MAT.BRASS);
  boxVox(g, 8, 126, 13, 13, 131, 15, brassBright, MAT.BRASS);

  // Dark forged-iron fouled chain coil wrapping tightly around anchor shank & cross-stock
  line2Vox(g, [7, 128, 5], [13, 125, 5], iron, MAT.IRON);
  line2Vox(g, [13, 125, 5], [13, 122, 10], ironDark, MAT.IRON);
  line2Vox(g, [13, 122, 10], [7, 120, 10], iron, MAT.IRON);
  line2Vox(g, [7, 120, 10], [7, 128, 5], ironDark, MAT.IRON);

  // 6. Towering gleaming forged-steel boarding pike leaf spear-tip (y = 130..147, locking y = 146..147!)
  boxVox(g, 8, 130, 5, 13, 133, 10, brassBright, MAT.BRASS);
  for (let y = 133; y <= 147; y += 1) {
    const t = (y - 133) / 14;
    const hw = Math.max(0.8, 3.3 * (t < 0.35 ? 0.72 + t * 0.8 : Math.pow(1 - (t - 0.35) / 0.65, 0.85)));
    const x0 = Math.round(px - hw);
    const x1 = Math.round(px + hw);
    for (let x = x0; x <= x1; x += 1) {
      const isEdge = x === x0 || x === x1;
      const isRidge = Math.abs(x - px) <= 0.7;
      const col = isEdge || t > 0.82 ? steelBright : (isRidge ? brass : steel(x, y, 7));
      const mat = isRidge && t < 0.55 ? MAT.BRASS : MAT.STEEL;
      boxVox(g, x, y, 7, x, y, 8, col, mat);
    }
  }
  // Ensure clean 2x2x2 apex lock on spear tip at y = 146..147
  boxVox(g, 10, 145, 7, 11, 147, 8, steelBright, MAT.STEEL);

  return {
    grid: g,
    gripVox: [10, 56, 7],
    secondaryVox: [10, 30, 7],
    tipVox: [10, 146, 7],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const BATTLE_STANDARD_BUILDERS = Object.freeze({
  std_silverwoods_living_antler_standard: silverwoodsLivingAntlerStandard,
  std_sunspire_crescent_horse_tail_tugh: sunspireCrescentHorseTailTugh,
  std_greyharbor_admiralty_ensign_pike: greyharborAdmiraltyEnsignPike,
});
