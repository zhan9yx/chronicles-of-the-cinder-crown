/**
 * @file src/content/packs/weapons_tools/legendary_boss_weapons/legendaryWeapons.js
 * Museum-grade procedural micro-voxel sculptors for the 6 T4_legendary endgame boss weapons:
 *   1. lgd_wep_magmacore_crusher_warhammer    (Magma Behemoth Crab obsidian pincer maul)
 *   2. lgd_wep_bog_lantern_halberd            (Mire Lantern Bog Stalker antler bill & decoy lantern)
 *   3. lgd_wep_dune_scorpion_glaive           (Dune Scorpion King segmented tail & venom stinger blade)
 *   4. lgd_wep_frostspine_glacier_greatsword  (Frostspine Yeti Alpha glacier-ice & tusk-quillon blade)
 *   5. lgd_wep_cinder_crown_claymore          (Cinder Abyss Throne cracked-crown obsidian claymore)
 *   6. lgd_wep_drow_matron_web_longbow        (Drow Matron Weaver chitin-silver & violet-silk longbow)
 *
 * Strictly zero Three.js imports, zero matte_voxel fallbacks, zero fluid placeholders,
 * prePruneComponents === postPruneComponents === 1, droppedVoxels === 0, drawCalls <= 10.
 * Text hygiene: zero spaced middle dots and zero Unicode emoji.
 */

import {
  MAT,
  boxVox,
  createWeaponGrid,
  cylY,
  darken,
  discVox,
  ellipsoidVox,
  lineVox,
  mixShade,
  pBone,
  pFabric,
  pGlaze,
  pLeather,
  pMetal,
  pScale,
  pStone,
  pTimber,
  sculptHangingStrip,
  sculptPommel,
  sculptTaperedTube,
  sculptWrappedGrip,
  setVox,
} from '../monster_race_arsenal/sculptHelpers.js';

const MAT_THATCH = 'thatch';
const MAT_FOLIAGE = 'foliage';

function hashWave(x, y, z, s = 0.7) {
  return Math.sin(x * s + y * 0.43 + z * 0.29) + Math.cos(z * (s * 0.88) - y * 0.51 + x * 0.19);
}

/**
 * Sculpts a strictly 6-connected closed circular ring centered at (cx, cy, cz).
 */
function ring6(g, cx, cy, cz, r, u, v, colorFn, matFn, thickness = 0.65, steps = 40) {
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    const ca = Math.cos(a) * r;
    const sa = Math.sin(a) * r;
    const px = cx + u[0] * ca + v[0] * sa;
    const py = cy + u[1] * ca + v[1] * sa;
    const pz = cz + u[2] * ca + v[2] * sa;
    const ix = Math.round(px);
    const iy = Math.round(py);
    const iz = Math.round(pz);
    const col = typeof colorFn === 'function' ? colorFn(a, ix, iy, iz) : colorFn;
    const mat = typeof matFn === 'function' ? matFn(a, ix, iy, iz) : matFn;
    if (prev) {
      lineVox(g, prev, [ix, iy, iz], col, mat);
    }
    if (thickness >= 0.85) {
      ellipsoidVox(g, px, py, pz, thickness, thickness, thickness, col, mat);
    } else {
      setVox(g, ix, iy, iz, col, mat);
    }
    prev = [ix, iy, iz];
  }
}

function emberRamp(v) {
  if (v > 0.72) return 0xffef8f;
  if (v > 0.25) return 0xffa62b;
  if (v > -0.25) return 0xf06518;
  return 0xc92b12;
}

function mossColor(x, y, z, baseHex = 0x2d4531, lightHex = 0x4e7045) {
  const w = hashWave(x, y, z, 0.62);
  if (w > 0.45) return lightHex;
  if (w < -0.5) return darken(baseHex, 0.78);
  return baseHex;
}

// ============================================================================
// 1. lgd_wep_magmacore_crusher_warhammer (cfam_cinder_magma_behemoth_crab)
//    Canonical materials (8): stone, scale, emissive_rune, iron, brass, ashlar, timber, fur
// ============================================================================
function magmacoreCrusherWarhammer(vs) {
  const g = createWeaponGrid(49, 108, 31, vs);
  const cx = 24;
  const cz = 15;

  const basaltDark = pStone(0x2d2930, 0.10);
  const basaltMid = pStone(0x463d42, 0.11);
  const basaltWarm = pStone(0x5f4742, 0.10);
  const obsidian = pScale(0x1f1c28, 0.08);
  const obsidianEdge = pScale(0x3b364a, 0.09);
  const cinderTooth = pBone(0x78655d, 0.09);
  const iron = pMetal(0x3d3a42, 0.11);
  const ironLight = pMetal(0x635d68, 0.09);
  const brass = pMetal(0x9b642c, 0.10);
  const brassBright = pMetal(0xd49642, 0.08);
  const charredWood = pTimber(0x32231c, 0.11);

  // Grounded volcanic-basalt counterweight butt-pommel with ember vents (y = 0..10)
  sculptPommel(g, cx, cz, 7, 3.6, 3.6, 0x26242a, 0xc98b3e, MAT.STONE, MAT.BRASS);
  boxVox(g, cx - 1, 0, cz - 1, cx + 1, 2, cz + 1, iron, MAT.IRON);
  for (const [ox, oz] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) {
    setVox(g, cx + ox, 3, cz + oz, 0xff8d24, MAT.EMISSIVE);
    setVox(g, cx + ox, 4, cz + oz, 0xffdf6e, MAT.EMISSIVE);
    lineVox(g, [cx + Math.sign(ox) * 2, 1, cz + Math.sign(oz) * 2], [cx + ox, 6, cz + oz], brass(cx, 3, cz), MAT.BRASS);
  }
  discVox(g, cx, 8, cz, 3.2, 3.2, ironLight, MAT.IRON);

  // Heavy charred ironwood shaft braced with carapace bands & brass rivets (y = 8..78)
  cylY(g, cx, cz, 8, 76, (t) => 1.85 + Math.pow(t, 1.9) * 0.65, charredWood, MAT.TIMBER);

  // Lower & upper helical scorched-wyrmhide two-handed grips
  sculptWrappedGrip(g, cx, cz, 12, 26, 2.35, {
    baseHex: 0x4e211c,
    wrapHex: 0x8a3d27,
    bandHex: 0x29110e,
    ferruleHex: 0x9b642c,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.1,
    midBand: true,
  });
  sculptWrappedGrip(g, cx, cz, 32, 48, 2.45, {
    baseHex: 0x4e211c,
    wrapHex: 0x99452a,
    bandHex: 0x29110e,
    ferruleHex: 0xc98b3e,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.0,
    midBand: true,
  });

  // Obsidian carapace knuckle collar & forged iron spine straps (y = 49..72)
  for (const ry of [52, 59, 65]) {
    discVox(g, cx, ry, cz, 3.1, 3.1, obsidianEdge, MAT.CHITIN);
    for (const [ox, oz] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) {
      setVox(g, cx + ox, ry, cz + oz, brassBright(cx + ox, ry, cz + oz), MAT.BRASS);
    }
  }
  // Vertical iron reinforcement splints along front/back shaft
  for (const dz of [-2, 2]) {
    boxVox(g, cx, 48, cz + dz, cx, 72, cz + dz, iron, MAT.IRON);
  }
  // Glowing ember channel tucked along upper haft collar
  for (const dx of [-2, 2]) {
    lineVox(g, [cx + dx, 66, cz], [cx + dx, 75, cz], 0xff8d24, MAT.EMISSIVE);
  }

  // Flared volcanic socket cradle with 4 obsidian claw brackets (y = 68..80)
  for (let y = 68; y <= 78; y += 1) {
    const t = (y - 68) / 10;
    const rx = 3.2 + t * 5.2;
    const rz = 3.0 + t * 4.4;
    discVox(g, cx, y, cz, rx, rz, y >= 76 ? basaltMid : iron, y >= 76 ? MAT.STONE : MAT.IRON);
  }
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      sculptTaperedTube(
        g,
        [
          { x: cx + sx * 3.5, y: 69, z: cz + sz * 3.0, r: 1.3 },
          { x: cx + sx * 7.8, y: 74, z: cz + sz * 6.5, r: 1.25 },
          { x: cx + sx * 10.5, y: 80, z: cz + sz * 7.6, r: 1.05 },
        ],
        (gt, x, y, z) => (gt > 0.7 ? obsidianEdge(x, y, z) : obsidian(x, y, z)),
        MAT.CHITIN
      );
    }
  }

  // Central terraced volcanic basalt caldera block (x = 13..35, y = 76..99, z = 6..24)
  for (let y = 76; y <= 99; y += 1) {
    const vy = (y - 87.5) / 11.5;
    for (let z = 6; z <= 24; z += 1) {
      const vz = (z - cz) / 9.0;
      for (let x = 13; x <= 35; x += 1) {
        const vx = (x - cx) / 11.5;
        const superD = Math.pow(Math.abs(vx), 2.5) + Math.pow(Math.abs(vy), 2.6) + Math.pow(Math.abs(vz), 2.4);
        if (superD > 1.05) continue;

        // Cracked molten caldera fissures radiating cleanly across all faces
        const cleftH = Math.abs(y - 87 + Math.sin(x * 0.45 + z * 0.3) * 2.1);
        const cleftV = Math.abs(x - cx + Math.cos(y * 0.42 - z * 0.35) * 1.9);
        const cleftDiag = Math.abs((x - cx) * 0.65 - (y - 88) * 0.8 + Math.sin(z * 0.5) * 1.2);
        const isDeepCore = superD < 0.42;
        const isCleft = cleftH < 1.35 || cleftV < 1.15 || (Math.abs(vz) > 0.55 && cleftDiag < 1.05);

        if (isDeepCore || (isCleft && superD > 0.52)) {
          const heat = 1.0 - Math.min(1, superD) * 0.55 + Math.sin(x * 0.8 + y * 0.7) * 0.25;
          setVox(g, x, y, z, emberRamp(heat), MAT.EMISSIVE);
        } else if (isCleft && superD <= 0.52) {
          setVox(g, x, y, z, 0xffef8f, MAT.EMISSIVE);
        } else {
          const useObs = Math.abs(vy) > 0.68 || Math.abs(vx) > 0.72;
          if (useObs) {
            setVox(g, x, y, z, superD > 0.86 ? obsidianEdge(x, y, z) : obsidian(x, y, z), MAT.CHITIN);
          } else {
            const col = vy > 0.25 ? basaltWarm(x, y, z) : vy < -0.25 ? basaltDark(x, y, z) : basaltMid(x, y, z);
            setVox(g, x, y, z, col, MAT.STONE);
          }
        }
      }
    }
  }

  // Strained forged-iron staple clamps & brass rivets bracing the split basalt caldera
  for (const sz of [-1, 1]) {
    const faceZ = cz + sz * 9;
    for (const sy of [82, 92]) {
      boxVox(g, cx - 5, sy, faceZ, cx + 5, sy + 1, faceZ + sz, ironLight, MAT.IRON);
      boxVox(g, cx - 5, sy - 1, faceZ - sz, cx - 4, sy + 2, faceZ + sz, iron, MAT.IRON);
      boxVox(g, cx + 4, sy - 1, faceZ - sz, cx + 5, sy + 2, faceZ + sz, iron, MAT.IRON);
      setVox(g, cx - 4, sy, faceZ + sz, brassBright(cx - 4, sy, faceZ + sz), MAT.BRASS);
      setVox(g, cx + 4, sy, faceZ + sz, brassBright(cx + 4, sy, faceZ + sz), MAT.BRASS);
    }
  }

  // RIGHT (+X): Colossal Obsidian Crusher-Pincer Maul Face (x = 32..46)
  for (let x = 32; x <= 45; x += 1) {
    const tx = (x - 32) / 13;
    const ry = 8.4 + Math.sin(tx * Math.PI * 0.75) * 3.1;
    const rz = 6.8 + Math.sin(tx * Math.PI * 0.78) * 3.4;
    for (let z = cz - Math.ceil(rz); z <= cz + Math.ceil(rz); z += 1) {
      for (let y = Math.round(88 - ry); y <= Math.round(88 + ry); y += 1) {
        const ny = (y - 88) / ry;
        const nz = (z - cz) / rz;
        const d = Math.pow(Math.abs(ny), 2.2) + Math.pow(Math.abs(nz), 2.2);
        if (d > 1.02) continue;

        // Exposed smashing anvil plate with organic forked volcanic fissure crack & rim collar
        const dy = y - 88;
        const dz = z - cz;
        const forkMain = Math.abs(dy + Math.sin(dz * 0.48) * 1.4 - dz * 0.35);
        const forkBranch = dz > 0 ? Math.abs(dy + dz * 0.72 - 1.2) : 99;
        const forkLow = dz < -1 ? Math.abs(dy - dz * 0.55 + 1.0) : 99;
        const isAnvilCrack = forkMain < 0.95 || forkBranch < 0.85 || forkLow < 0.85;
        if (x === 45 && d <= 0.84) {
          if (isAnvilCrack) {
            setVox(g, x, y, z, emberRamp(0.95 - d * 0.45), MAT.EMISSIVE);
          } else {
            setVox(g, x, y, z, basaltWarm(x, y, z), MAT.STONE);
          }
        } else if (x >= 42 && d > 0.78) {
          setVox(g, x, y, z, brassBright(x, y, z), MAT.BRASS);
        } else if (x >= 35 && x <= 41 && Math.abs(dy + Math.cos(dz * 0.5) * 1.5) < 1.1 && d > 0.55) {
          setVox(g, x, y, z, emberRamp(0.65 - Math.abs(tx - 0.5) * 0.4), MAT.EMISSIVE);
        } else {
          setVox(g, x, y, z, d > 0.78 ? obsidianEdge(x, y, z) : obsidian(x, y, z), MAT.CHITIN);
        }
      }
    }
  }
  // Crusher pincer overhanging cinder-tooth studs rimming +X anvil
  for (const [ty, tz] of [[97, cz - 3], [97, cz + 3], [79, cz - 3], [79, cz + 3], [88, cz - 7], [88, cz + 7]]) {
    boxVox(g, 41, ty - 1, tz - 1, 45, ty + 1, tz + 1, cinderTooth, MAT.BONE);
    setVox(g, 46, ty, tz, cinderTooth(46, ty, tz), MAT.BONE);
  }
  // Curved pincer thumb claw arching over top of +X head
  sculptTaperedTube(
    g,
    [
      { x: 32, y: 97, z: cz, r: 2.3 },
      { x: 37, y: 100, z: cz, r: 2.0 },
      { x: 43, y: 98, z: cz, r: 1.5 },
      { x: 46, y: 94, z: cz, r: 0.9 },
    ],
    (gt, x, y, z) => (gt > 0.65 ? obsidianEdge(x, y, z) : obsidian(x, y, z)),
    MAT.CHITIN
  );

  // LEFT (-X): Wicked Serrated Cutter-Pincer Armor-Piercing Beak (x = 2..16)
  sculptTaperedTube(
    g,
    [
      { x: 16, y: 91, z: cz, r: 5.2 },
      { x: 11, y: 91, z: cz, r: 3.9 },
      { x: 6, y: 88, z: cz, r: 2.6 },
      { x: 3, y: 83, z: cz, r: 1.5 },
      { x: 2, y: 79, z: cz, r: 0.85 },
    ],
    (gt, x, y, z) => {
      if (gt > 0.78) return 0xffa62b;
      if (Math.abs(z - cz) <= 1 && y <= 88 && gt > 0.25 && gt < 0.75) return 0xf06518;
      return gt > 0.45 ? obsidianEdge(x, y, z) : obsidian(x, y, z);
    },
    (gt, _x, y, z) => {
      if (gt > 0.78 || (Math.abs(z - cz) <= 1 && y <= 88 && gt > 0.25 && gt < 0.75)) {
        return MAT.EMISSIVE;
      }
      return MAT.CHITIN;
    }
  );
  // Serrated cinder-tooth ventral jaw spikes beneath the cutter beak
  for (const [bx, by] of [[12, 85], [8, 83], [5, 81]]) {
    sculptTaperedTube(
      g,
      [
        { x: bx, y: by + 1, z: cz, r: 1.0 },
        { x: bx - 1, y: by - 2, z: cz, r: 0.6 },
      ],
      (gt, x, y, z) => (gt > 0.6 ? 0xffdf6e : cinderTooth(x, y, z)),
      (gt) => (gt > 0.6 ? MAT.EMISSIVE : MAT.BONE)
    );
  }
  // Sculpted sloped obsidian-and-brass pincer brow arch over -X beak root
  sculptTaperedTube(
    g,
    [
      { x: 18, y: 97, z: cz, r: 2.4 },
      { x: 13, y: 95.5, z: cz, r: 1.9 },
      { x: 9, y: 93, z: cz, r: 1.35 },
    ],
    (gt, x, y, z) => (gt > 0.3 && gt < 0.72 ? brass(x, y, z) : obsidianEdge(x, y, z)),
    (gt) => (gt > 0.3 && gt < 0.72 ? MAT.BRASS : MAT.CHITIN)
  );

  // Dorsal twin fumarole chimneys crowning the caldera top (y = 97..106)
  for (const [fx, fz, h] of [[cx - 5, cz, 105], [cx + 4, cz, 106]]) {
    cylY(g, fx, fz, 96, h, (t) => 2.7 - t * 0.7, (x, y, z) => (
      y >= h - 1 ? obsidianEdge(x, y, z) : basaltDark(x, y, z)
    ), (_t, y) => (y >= h - 1 ? MAT.CHITIN : MAT.STONE));
    discVox(g, fx, h - 1, fz, 1.35, 1.35, 0xffef8f, MAT.EMISSIVE);
    setVox(g, fx, h, fz, 0xffdf6e, MAT.EMISSIVE);
  }
  // Central glowing dorsal magma ridge spine connecting chimneys
  lineVox(g, [cx - 4, 99, cz], [cx + 4, 99, cz], 0xff8d24, MAT.EMISSIVE);
  setVox(g, cx, 100, cz, 0xffef8f, MAT.EMISSIVE);

  return {
    grid: g,
    gripVox: [cx, 40, cz],
    secondaryVox: [cx, 19, cz],
    tipVox: [cx, 106, cz],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 2. lgd_wep_bog_lantern_halberd (cfam_mire_lantern_bog_stalker)
//    Canonical materials (8): timber, thatch, foliage, ashlar, emissive_rune, iron, brass, fur
// ============================================================================
function bogLanternHalberd(vs) {
  const g = createWeaponGrid(43, 150, 21, vs);
  const cx = 20;
  const cz = 10;

  const barkDark = pTimber(0x2e2a21, 0.11);
  const barkMid = pTimber(0x453d2e, 0.11);
  const barkPale = pTimber(0x5f5540, 0.09);
  const boneBright = pBone(0xdcd4be, 0.07);
  const boneShade = pBone(0xa89f8b, 0.09);
  const iron = pMetal(0x333836, 0.12);
  const ironEdge = pMetal(0x545e59, 0.09);
  const verdigris = pMetal(0x6c8266, 0.10);
  const brassAged = pMetal(0xa39252, 0.09);
  const tealCore = 0xd2fff6;
  const tealMid = 0x62f2db;
  const tealDeep = 0x2ab8a8;

  const shaftX = (y) => cx + Math.sin(y * 0.055) * 1.15;

  // Grounded gnarled root butt-spike shod in dark bog-iron (y = 0..11)
  cylY(g, cx, cz, 0, 6, (t) => 1.0 + t * 1.4, iron, MAT.IRON);
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    sculptTaperedTube(
      g,
      [
        { x: cx + Math.cos(a) * 1.5, y: 11, z: cz + Math.sin(a) * 1.5, r: 1.0 },
        { x: cx + Math.cos(a) * 2.8, y: 6, z: cz + Math.sin(a) * 2.8, r: 0.75 },
        { x: cx + Math.cos(a) * 1.2, y: 1, z: cz + Math.sin(a) * 1.2, r: 0.6 },
      ],
      (_gt, x, y, z) => barkDark(x, y, z),
      MAT.TIMBER
    );
  }
  discVox(g, cx, 11, cz, 2.3, 2.3, verdigris, MAT.BRASS);

  // Serpentine gnarled mossy bog-willow shaft (y = 9..114)
  for (let y = 9; y <= 114; y += 1) {
    const sx = Math.round(shaftX(y));
    const r = y < 28 ? 1.65 : y > 96 ? 1.95 : 1.55;
    discVox(g, sx, y, cz, r, r, (x, yy, z) => (
      hashWave(x, yy, z, 0.85) > 0.7 ? barkPale(x, yy, z) : barkMid(x, yy, z)
    ), MAT.TIMBER);
    // Keep strict 6-connectivity step where serpentine curve shifts X
    if (y > 9 && Math.round(shaftX(y - 1)) !== sx) {
      discVox(g, Math.round(shaftX(y - 1)), y, cz, 1.35, 1.35, barkDark, MAT.TIMBER);
    }
  }

  // Twin peat-soaked leather grip wraps (secondary near y = 33, primary near y = 60)
  sculptWrappedGrip(g, Math.round(shaftX(33)), cz, 26, 40, 1.95, {
    baseHex: 0x383024,
    wrapHex: 0x62533e,
    bandHex: 0x221c15,
    ferruleHex: 0x6c8266,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.1,
  });
  sculptWrappedGrip(g, Math.round(shaftX(60)), cz, 52, 68, 1.95, {
    baseHex: 0x383024,
    wrapHex: 0x6e5e46,
    bandHex: 0x221c15,
    ferruleHex: 0xa39252,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.0,
    midBand: true,
  });

  // Bog-iron bindings & hanging willow-moss clumps along upper shaft
  for (const ry of [76, 90, 102]) {
    const sx = Math.round(shaftX(ry));
    discVox(g, sx, ry, cz, 2.25, 2.25, ironEdge, MAT.IRON);
    if (ry !== 90) {
      sculptHangingStrip(g, sx + 2, ry, cz, 5, (i) => mossColor(sx + 2, ry - i, cz), MAT_THATCH);
      sculptHangingStrip(g, sx - 2, ry, cz + 1, 4, (i) => mossColor(sx - 2, ry - i, cz + 1, 0x3a613c, 0x638c52), MAT_FOLIAGE);
    }
  }

  // Stag-Skull Socket Collar with glowing pale-teal decoy eye-slots (y = 104..119)
  const hx = Math.round(shaftX(110));
  for (let y = 104; y <= 118; y += 1) {
    const t = (y - 104) / 14;
    const rx = 2.6 + Math.sin(t * Math.PI) * 2.1;
    const rz = 2.6 + Math.sin(t * Math.PI) * 2.4;
    discVox(g, hx, y, cz, rx, rz, (x, yy, z) => (
      y < 107 || Math.abs(x - hx) > rx - 0.8 ? boneShade(x, yy, z) : boneBright(x, yy, z)
    ), MAT.BONE);
  }
  // Recessed glowing teal eyes visible symmetrically on both +Z and -Z faces at LOD0 & LOD1
  for (const sz of [-1, 1]) {
    for (const sx of [-2, 2]) {
      boxVox(g, hx + sx - (sx > 0 ? 0 : 0), 112, cz + sz * 2, hx + sx, 114, cz + sz * 3, tealMid, MAT.EMISSIVE);
      setVox(g, hx + sx, 113, cz + sz * 3, tealCore, MAT.EMISSIVE);
    }
  }

  // Draped moss shawl wrapping lower skull collar
  for (let a = 0; a < 10; a += 1) {
    const ang = (a / 10) * Math.PI * 2;
    const mx = Math.round(hx + Math.cos(ang) * 3.1);
    const mz = Math.round(cz + Math.sin(ang) * 3.1);
    setVox(g, mx, 105, mz, mossColor(mx, 105, mz), MAT_THATCH);
    if (a % 2 === 0) {
      sculptHangingStrip(g, mx, 104, mz, 5 + (a % 3), (i) => (
        i < 2 ? mossColor(mx, 104 - i, mz) : mossColor(mx, 104 - i, mz, 0x3a613c, 0x638c52)
      ), (i) => (i < 2 ? MAT_THATCH : MAT_FOLIAGE));
    }
  }

  // Sweeping branching bone antler crown rising behind/around the socket
  for (const sz of [-1, 1]) {
    sculptTaperedTube(
      g,
      [
        { x: hx, y: 116, z: cz + sz * 2, r: 1.4 },
        { x: hx - 2, y: 123, z: cz + sz * 5, r: 1.1 },
        { x: hx - 4, y: 130, z: cz + sz * 7, r: 0.85 },
        { x: hx - 2, y: 136, z: cz + sz * 6, r: 0.55 },
      ],
      (gt, x, y, z) => (gt < 0.25 ? boneShade(x, y, z) : boneBright(x, y, z)),
      MAT.BONE
    );
    // Secondary forked antler tine
    sculptTaperedTube(
      g,
      [
        { x: hx - 2, y: 123, z: cz + sz * 5, r: 0.85 },
        { x: hx + 1, y: 129, z: cz + sz * 7, r: 0.55 },
      ],
      (_gt, x, y, z) => boneBright(x, y, z),
      MAT.BONE
    );
  }

  // Towering bleached-bone & forged-iron spear spike (y = 117..148)
  for (let y = 117; y <= 148; y += 1) {
    const t = (y - 117) / 31;
    const hw = Math.max(0.55, (1 - Math.pow(t, 1.35)) * 3.1 + (t < 0.14 ? 0.8 : 0));
    const hd = Math.max(0.55, (1 - t * 0.78) * 1.65);
    const ix = Math.ceil(hw);
    for (let dx = -ix; dx <= ix; dx += 1) {
      const ad = Math.abs(dx);
      const depth = Math.max(0, Math.round(hd * (1 - ad / (hw + 0.6))));
      for (let dz = -depth; dz <= depth; dz += 1) {
        if (ad === 0 && y >= 120 && y <= 141 && Math.abs(dz) === depth) {
          setVox(g, hx + dx, y, cz + dz, t > 0.6 ? tealCore : tealMid, MAT.EMISSIVE);
        } else if (ad >= ix - 1 && t < 0.85) {
          setVox(g, hx + dx, y, cz + dz, boneBright(hx + dx, y, cz + dz), MAT.BONE);
        } else {
          setVox(g, hx + dx, y, cz + dz, t > 0.5 ? boneBright(hx + dx, y, cz + dz) : ironEdge(hx + dx, y, cz + dz), t > 0.5 ? MAT.BONE : MAT.IRON);
        }
      }
    }
  }
  setVox(g, hx, 148, cz, tealCore, MAT.EMISSIVE);

  // RIGHT (+X): Curved Hooked Bone Bill-Blade (y = 104..136, reaching x = 39)
  for (let y = 103; y <= 135; y += 1) {
    const t = (y - 103) / 32;
    const innerX = hx + 2 + Math.round(Math.sin(t * Math.PI) * 5.2);
    const outerX = hx + 7 + Math.round(Math.sin(Math.pow(t, 0.78) * Math.PI) * 11.5);
    const bladeDepth = t > 0.15 && t < 0.85 ? 1 : 0;
    for (let x = innerX; x <= outerX; x += 1) {
      const bx = (x - innerX) / Math.max(1, outerX - innerX);
      const thick = bx > 0.72 ? 0 : bladeDepth;
      for (let dz = -thick; dz <= thick; dz += 1) {
        if (bx < 0.24) {
          setVox(g, x, y, cz + dz, iron(x, y, cz + dz), MAT.IRON);
        } else if (bx > 0.36 && bx < 0.54 && t > 0.18 && t < 0.82 && dz === 0) {
          setVox(g, x, y, cz, bx > 0.44 ? tealMid : tealDeep, MAT.EMISSIVE);
        } else if (bx > 0.72) {
          setVox(g, x, y, cz + dz, boneBright(x, y, cz + dz), MAT.BONE);
        } else {
          setVox(g, x, y, cz + dz, (x + y) % 5 === 0 ? boneShade(x, y, cz + dz) : boneBright(x, y, cz + dz), MAT.BONE);
        }
      }
    }
    // Iron bridge struts tying bill-blade throat solidly into main socket
    if (y === 107 || y === 115 || y === 123) {
      boxVox(g, hx + 1, y - 1, cz - 1, innerX + 1, y + 1, cz + 1, verdigris, MAT.BRASS);
    }
  }
  // Wicked curved downward beak hook at top of bill-blade
  sculptTaperedTube(
    g,
    [
      { x: hx + 15, y: 129, z: cz, r: 1.5 },
      { x: hx + 19, y: 125, z: cz, r: 1.05 },
      { x: hx + 20, y: 120, z: cz, r: 0.65 },
    ],
    (gt, x, y, z) => (gt > 0.7 ? tealMid : boneBright(x, y, z)),
    (gt) => (gt > 0.7 ? MAT.EMISSIVE : MAT.BONE)
  );
  // Lower counter-barb spur under bill-blade
  sculptTaperedTube(
    g,
    [
      { x: hx + 11, y: 105, z: cz, r: 1.1 },
      { x: hx + 15, y: 100, z: cz, r: 0.65 },
    ],
    (_gt, x, y, z) => boneShade(x, y, z),
    MAT.BONE
  );

  // LEFT (-X): Gnarled Antler-Tendril Crook & Suspended Pale-Teal Willow Decoy Lantern
  const lantX = 8;
  const lantTopY = 114;
  sculptTaperedTube(
    g,
    [
      { x: hx - 2, y: 113, z: cz, r: 1.65 },
      { x: hx - 6, y: 122, z: cz, r: 1.35 },
      { x: lantX + 3, y: 127, z: cz, r: 1.15 },
      { x: lantX, y: 125, z: cz, r: 1.0 },
      { x: lantX, y: 120, z: cz, r: 0.85 },
    ],
    (gt, x, y, z) => (gt < 0.35 ? boneShade(x, y, z) : barkPale(x, y, z)),
    (gt) => (gt < 0.35 ? MAT.BONE : MAT.TIMBER)
  );
  // Moss tuft draped cleanly over the lantern crook shoulder
  for (let ox = -2; ox <= 2; ox += 1) {
    setVox(g, lantX + 2 + ox, 127, cz + 1, mossColor(lantX + 2 + ox, 127, cz + 1), MAT_THATCH);
    setVox(g, lantX + 2 + ox, 127, cz - 1, mossColor(lantX + 2 + ox, 127, cz - 1), MAT_THATCH);
  }
  sculptHangingStrip(g, lantX + 4, 126, cz + 1, 7, (i) => mossColor(lantX + 4, 126 - i, cz + 1, 0x3a613c, 0x638c52), MAT_FOLIAGE);

  // Strictly 6-connected brass chain hanger down into decoy lantern cap
  lineVox(g, [lantX, 120, cz], [lantX, lantTopY, cz], brassAged(lantX, 117, cz), MAT.BRASS);
  discVox(g, lantX, 116, cz, 1.3, 1.3, verdigris, MAT.BRASS);

  // Decoy Willow Lantern Cap (y = 113..115) & Bottom Base Cup (y = 96..98)
  discVox(g, lantX, 115, cz, 2.8, 2.8, brassAged, MAT.BRASS);
  discVox(g, lantX, 114, cz, 4.2, 4.2, barkDark, MAT.TIMBER);
  discVox(g, lantX, 113, cz, 4.8, 4.8, ironEdge, MAT.IRON);
  discVox(g, lantX, 98, cz, 4.4, 4.4, ironEdge, MAT.IRON);
  discVox(g, lantX, 97, cz, 3.4, 3.4, barkDark, MAT.TIMBER);
  cylY(g, lantX, cz, 93, 97, (t) => 0.65 + t * 1.15, verdigris, MAT.BRASS);

  // Glowing pale-teal spirit flame core anchored cleanly to base cup and cap (y = 99..112)
  for (let y = 99; y <= 112; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const d = Math.hypot(dx, (y - 105.5) * 0.56, dz);
        if (d > 3.25) continue;
        const c = d < 1.55 ? tealCore : d < 2.45 ? tealMid : tealDeep;
        setVox(g, lantX + dx, y, cz + dz, c, MAT.EMISSIVE);
      }
    }
  }
  // Vertical spirit-wick pedestal & crown tie ensuring 6-connected core grounding
  cylY(g, lantX, cz, 98, 113, 0.55, tealDeep, MAT.EMISSIVE);
  // 4 strictly 6-connected twisted-bark/iron lantern cage ribs anchoring cap to base
  for (const [rx, rz] of [[3, 3], [3, -3], [-3, 3], [-3, -3]]) {
    lineVox(g, [lantX + rx, 113, cz + rz], [lantX + rx, 98, cz + rz], iron(lantX + rx, 105, cz + rz), MAT.IRON);
    setVox(g, lantX + rx, 105, cz + rz, brassAged(lantX + rx, 105, cz + rz), MAT.BRASS);
  }
  // Bottom moss beard tassel grounded into lantern base cup
  for (const [mx, mz] of [[-2, 1], [2, -1], [0, 2]]) {
    sculptHangingStrip(g, lantX + mx, 97, cz + mz, 5, (i) => mossColor(lantX + mx, 97 - i, cz + mz), MAT_THATCH);
  }

  return {
    grid: g,
    gripVox: [Math.round(shaftX(60)), 60, cz],
    secondaryVox: [Math.round(shaftX(33)), 33, cz],
    tipVox: [hx, 148, cz],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 3. lgd_wep_dune_scorpion_glaive (cfam_sandstone_dune_scorpion_king)
//    Canonical materials (8): ashlar, scale, emissive_rune, brass, timber, fur, silk, iron
// ============================================================================
function duneScorpionGlaive(vs) {
  const g = createWeaponGrid(37, 150, 20, vs);
  const cx = 14;
  // Even center Z ensures symmetric LOD1 (2x2x2) pooling across front (+Z) & back (-Z) faces
  const cz = 10;

  const sandLight = pBone(0xd6a65a, 0.08);
  const sandMid = pBone(0xb67f3c, 0.09);
  const sandDark = pBone(0x7d4e24, 0.09);
  const obsidian = pScale(0x1b1a22, 0.07);
  const obsidianHi = pScale(0x3a364a, 0.09);
  const bronze = pMetal(0x9c6e2c, 0.10);
  const bronzeBright = pMetal(0xd9a84c, 0.08);
  const iron = pMetal(0x3e3b3f, 0.11);
  const acacia = pTimber(0x6f4d2e, 0.10);
  const crimsonSilk = pFabric(0xb03020, 0.10);
  const saffronSilk = pFabric(0xd49630, 0.09);
  const venomCore = 0xffef7a;
  const venomMid = 0xffb324;
  const venomDeep = 0xe67210;

  // Grounded obsidian pincer-claw butt-spike (y = 0..12)
  cylY(g, cx, cz, 0, 8, (t) => 0.75 + t * 1.45, (x, y, z) => (y < 4 ? obsidian(x, y, z) : iron(x, y, z)), (_t, y) => (y < 4 ? MAT.CHITIN : MAT.IRON));
  for (const sx of [-1, 1]) {
    sculptTaperedTube(
      g,
      [
        { x: cx + sx * 1.5, y: 10, z: cz, r: 0.9 },
        { x: cx + sx * 3.1, y: 6, z: cz, r: 0.65 },
      ],
      (_gt, x, y, z) => obsidianHi(x, y, z),
      MAT.CHITIN
    );
  }
  discVox(g, cx, 10, cz, 2.5, 2.5, bronzeBright, MAT.BRASS);

  // Acacia core shaft wrapped in interlocking segmented sandstone-scorpion carapace plates (y = 10..104)
  cylY(g, cx, cz, 10, 104, 1.55, acacia, MAT.TIMBER);

  // Two-handed dune-hide wrapped grip zones (secondary y = 32, primary y = 60)
  sculptWrappedGrip(g, cx, cz, 24, 40, 2.0, {
    baseHex: 0x5b3c22,
    wrapHex: 0x9c6e38,
    bandHex: 0x352010,
    ferruleHex: 0xd1a24a,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.1,
  });
  sculptWrappedGrip(g, cx, cz, 52, 68, 2.0, {
    baseHex: 0x5b3c22,
    wrapHex: 0xad7b40,
    bandHex: 0x352010,
    ferruleHex: 0xd9a84c,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.0,
    midBand: true,
  });

  // Interlocking segmented ochre-sandstone & obsidian tail-plate rings (varied organic cadence)
  for (const ry of [14, 21, 43, 50, 71, 79, 87, 95]) {
    discVox(g, cx, ry, cz, 2.35, 2.15, sandLight, MAT.BONE);
    discVox(g, cx, ry + 1, cz, 2.55, 2.35, sandMid, MAT.BONE);
    discVox(g, cx, ry + 2, cz, 2.4, 2.2, sandMid, MAT.BONE);
    discVox(g, cx, ry + 3, cz, 2.05, 1.95, obsidian, MAT.CHITIN);
    setVox(g, cx, ry + 1, cz + 2, bronzeBright(cx, ry + 1, cz + 2), MAT.BRASS);
    setVox(g, cx, ry + 1, cz - 2, bronzeBright(cx, ry + 1, cz - 2), MAT.BRASS);
    setVox(g, cx - 3, ry + 1, cz, sandDark(cx - 3, ry + 1, cz), MAT.BONE);
  }

  // Bronze & obsidian chela wing guard collar (y = 100..112)
  discVox(g, cx, 102, cz, 3.2, 2.8, bronze, MAT.BRASS);
  discVox(g, cx, 105, cz, 3.8, 3.2, bronzeBright, MAT.BRASS);
  for (const sx of [-1, 1]) {
    sculptTaperedTube(
      g,
      [
        { x: cx + sx * 2.5, y: 104, z: cz, r: 1.4 },
        { x: cx + sx * 6.8, y: 109, z: cz, r: 1.15 },
        { x: cx + sx * 9.0, y: 115, z: cz, r: 0.7 },
      ],
      (gt, x, y, z) => (gt < 0.35 ? sandLight(x, y, z) : gt > 0.75 ? obsidianHi(x, y, z) : obsidian(x, y, z)),
      (gt) => (gt < 0.35 ? MAT.BONE : MAT.CHITIN)
    );
  }

  // Fluttering knotted crimson & saffron silk war-tassel dangling off -X guard ring
  setVox(g, cx - 4, 104, cz, bronzeBright(cx - 4, 104, cz), MAT.BRASS);
  boxVox(g, cx - 6, 102, cz - 1, cx - 5, 104, cz + 1, saffronSilk, MAT.SILK);
  let prevTasselX = cx - 5;
  for (let i = 0; i < 18; i += 1) {
    const wy = 102 - i;
    const waveX = Math.round(cx - 5 - Math.sin(i * 0.34) * 1.4 - (i > 12 ? 1 : 0));
    const col = i < 3 || i >= 15 ? saffronSilk(waveX, wy, cz) : crimsonSilk(waveX, wy, cz);
    setVox(g, waveX, wy, cz, col, MAT.SILK);
    if (i % 5 === 0) {
      // Strictly 6-connected ribbon flutter rib along +Z anchored to main cz column
      setVox(g, waveX, wy, cz + 1, col, MAT.SILK);
    }
    if (i > 1 && i < 14) {
      setVox(g, waveX - 1, wy, cz, crimsonSilk(waveX - 1, wy, cz), MAT.SILK);
    }
    // Keep strict 6-connectivity step if X shifted
    if (prevTasselX !== waveX) {
      const step = waveX > prevTasselX ? 1 : -1;
      for (let bx = prevTasselX; bx !== waveX; bx += step) {
        setVox(g, bx, wy, cz, col, MAT.SILK);
      }
    }
    prevTasselX = waveX;
  }

  // Bulbous obsidian & ochre-sandstone telson venom reservoir (y = 106..123)
  for (let y = 106; y <= 123; y += 1) {
    const t = (y - 106) / 17;
    const rx = 3.2 + Math.sin(t * Math.PI) * 3.1;
    const rz = 2.6 + Math.sin(t * Math.PI) * 2.5;
    for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
        const d = Math.hypot(dx / rx, dz / rz);
        if (d > 1.04) continue;
        // Symmetric vertical glowing amber venom slits bursting between obsidian ribs
        const slit = Math.abs(Math.abs(dx) - 2.0) < 0.85 && t > 0.16 && t < 0.84;
        const midSeam = Math.abs(dx) <= 0.8 && Math.abs(dz) >= rz * 0.55 && t > 0.2 && t < 0.8;
        if (slit || midSeam) {
          setVox(g, cx + dx, y, cz + dz, Math.abs(t - 0.5) < 0.18 ? venomCore : venomMid, MAT.EMISSIVE);
        } else if (t < 0.22 || (y % 4 === 0 && d > 0.8)) {
          setVox(g, cx + dx, y, cz + dz, sandLight(cx + dx, y, cz + dz), MAT.BONE);
        } else {
          setVox(g, cx + dx, y, cz + dz, d > 0.85 ? obsidianHi(cx + dx, y, cz + dz) : obsidian(cx + dx, y, cz + dz), MAT.CHITIN);
        }
      }
    }
  }

  // Wicked curved scorpion venom-stinger glaive blade (y = 119..148, arching +X then hooking sharply)
  for (let y = 119; y <= 148; y += 1) {
    const t = (y - 119) / 29;
    // Sweep out aggressively to +X, peaking around t = 0.58 then curving tightly toward spear tip
    const spineX = cx + Math.sin(t * Math.PI * 0.92) * 8.5 + t * 5.2;
    const width = t < 0.65
      ? 4.2 + Math.sin((t / 0.65) * Math.PI) * 5.4
      : Math.max(0.8, 4.2 * (1 - (t - 0.65) / 0.35));
    const leadX = Math.round(spineX + width);
    const backX = Math.round(spineX - (t < 0.72 ? 2.1 : 1.0));
    for (let x = backX; x <= leadX; x += 1) {
      const bx = (x - backX) / Math.max(1, leadX - backX);
      const thick = bx > 0.7 ? 0 : bx < 0.3 && t < 0.78 ? 1 : t < 0.55 ? 1 : 0;
      for (let dz = -thick; dz <= thick; dz += 1) {
        if (bx >= 0.68) {
          // Razor glowing amber venom cutting edge
          const heat = bx > 0.86 || t > 0.75 ? venomCore : venomMid;
          setVox(g, x, y, cz + dz, heat, MAT.EMISSIVE);
        } else if (bx >= 0.45 && bx < 0.68 && Math.abs(dz) === 0 && t > 0.08 && t < 0.92) {
          setVox(g, x, y, cz, venomDeep, MAT.EMISSIVE);
        } else if (bx < 0.25 && y % 4 < 2) {
          // Segmented sandstone ridge plates lining the curved spine
          setVox(g, x, y, cz + dz, sandMid(x, y, cz + dz), MAT.BONE);
        } else {
          setVox(g, x, y, cz + dz, bx < 0.38 ? obsidianHi(x, y, cz + dz) : obsidian(x, y, cz + dz), MAT.CHITIN);
        }
      }
    }
    // Keep dorsal serrated teeth along upper-back spine strictly 6-connected
    if (y === 126 || y === 132 || y === 138) {
      setVox(g, backX - 1, y, cz, sandLight(backX - 1, y, cz), MAT.BONE);
      setVox(g, backX - 1, y - 1, cz, sandMid(backX - 1, y - 1, cz), MAT.BONE);
      setVox(g, backX - 2, y - 1, cz, bronzeBright(backX - 2, y - 1, cz), MAT.BRASS);
    }
  }
  // Sharp hooked amber-glowing stinger tip
  const tipX = Math.round(cx + Math.sin(0.92 * Math.PI) * 8.5 + 5.2);
  sculptTaperedTube(
    g,
    [
      { x: tipX + 1, y: 147, z: cz, r: 0.9 },
      { x: tipX - 1, y: 149, z: cz, r: 0.55 },
    ],
    () => venomCore,
    MAT.EMISSIVE
  );

  return {
    grid: g,
    gripVox: [cx, 60, cz],
    secondaryVox: [cx, 32, cz],
    tipVox: [tipX - 1, 149, cz],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 4. lgd_wep_frostspine_glacier_greatsword (cfam_frostspine_glacier_yeti_alpha)
//    Canonical materials (8): ice, glaze, forged_metal, iron, emissive_rune, fur, fabric, metal
// ============================================================================
function frostspineGlacierGreatsword(vs) {
  const g = createWeaponGrid(43, 134, 20, vs);
  const cx = 21;
  // Even center Z ensures symmetric front/back glowing frostspine survival at LOD1
  const cz = 10;

  const steelDark = pMetal(0x5b7085, 0.09);
  const steelMid = pMetal(0x90a8bd, 0.08);
  const steelBright = pMetal(0xc4d8e8, 0.07);
  const ironSlate = pMetal(0x334454, 0.10);
  const silverTrim = pMetal(0xcbd9e6, 0.06);
  const iceCore = pGlaze(0x8ce0ff, 0.09);
  const iceDeep = pGlaze(0x56b2e3, 0.10);
  const iceTip = pGlaze(0xdbf8ff, 0.06);
  const tuskIvory = pGlaze(0xe2d4b4, 0.06);
  const tuskBase = pGlaze(0xa89778, 0.07);
  const furBright = pLeather(0xe4edf4, 0.07);
  const furSilver = pLeather(0xbacbd9, 0.09);
  const furSlate = pLeather(0x73899e, 0.09);
  const cyanCore = 0xdcfaff;
  const cyanMid = 0x52ebff;
  const cyanDeep = 0x22bce0;

  // Grounded faceted glacier-crystal pommel clutched in 4 slate-iron talons (y = 0..11)
  boxVox(g, cx - 1, 0, cz - 1, cx + 1, 2, cz + 1, ironSlate, MAT.IRON);
  ellipsoidVox(g, cx, 5, cz, 3.0, 4.2, 3.0, (x, y, z) => (
    y <= 2 ? ironSlate(x, y, z) : iceCore(x, y, z)
  ), MAT.ICE);
  setVox(g, cx, 5, cz + 3, cyanCore, MAT.EMISSIVE);
  setVox(g, cx, 5, cz - 3, cyanCore, MAT.EMISSIVE);
  for (const [ox, oz] of [[2, 2], [2, -2], [-2, 2], [-2, -2]]) {
    sculptTaperedTube(
      g,
      [
        { x: cx + ox * 0.5, y: 1, z: cz + oz * 0.5, r: 0.7 },
        { x: cx + ox * 1.4, y: 5, z: cz + oz * 1.4, r: 0.7 },
        { x: cx + ox * 0.9, y: 9, z: cz + oz * 0.9, r: 0.75 },
      ],
      (_gt, x, y, z) => ironSlate(x, y, z),
      MAT.IRON
    );
  }
  discVox(g, cx, 9, cz, 3.0, 3.0, furSilver, MAT.LEATHER);
  discVox(g, cx, 10, cz, 2.5, 2.5, silverTrim, MAT.METAL);

  // Two-handed deep slate-blue wrapped grip (secondary y = 15, primary y = 27)
  sculptWrappedGrip(g, cx, cz, 10, 33, 2.05, {
    baseHex: 0x29394a,
    wrapHex: 0x5c758f,
    bandHex: 0x1b2633,
    ferruleHex: 0xcbd9e6,
    baseMat: MAT.FABRIC,
    wrapMat: MAT.FABRIC,
    ferruleMat: MAT.METAL,
    wrapPitch: 3.1,
    midBand: true,
  });

  // Forged slate-iron crossguard housing studded with cyan glacier hearts (y = 32..40)
  boxVox(g, cx - 7, 33, cz - 3, cx + 7, 39, cz + 3, ironSlate, MAT.IRON);
  boxVox(g, cx - 9, 34, cz - 2, cx + 9, 38, cz + 2, steelDark, MAT.STEEL);
  for (const sz of [-1, 1]) {
    boxVox(g, cx - 1, 34, cz + sz * 3, cx + 1, 38, cz + sz * 3, cyanMid, MAT.EMISSIVE);
    setVox(g, cx, 36, cz + sz * 4, cyanCore, MAT.EMISSIVE);
  }

  // Thick silver-white Yeti-mane fur collar wrapping the ricasso (y = 38..45)
  for (let y = 38; y <= 44; y += 1) {
    const rx = 8.4 - (y - 38) * 0.45;
    const rz = 4.9 - (y - 38) * 0.25;
    for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
        if (Math.hypot(dx / rx, dz / rz) > 1.05) continue;
        const n = hashWave(cx + dx, y, cz + dz, 0.9);
        const col = n > 0.25 ? furBright(cx + dx, y, cz + dz) : n < -0.55 ? furSlate(cx + dx, y, cz + dz) : furSilver(cx + dx, y, cz + dz);
        setVox(g, cx + dx, y, cz + dz, col, MAT.LEATHER);
      }
    }
  }

  // Iconic twin curled ivory frost-tusk quillons sweeping outward & upward
  for (const sx of [-1, 1]) {
    sculptTaperedTube(
      g,
      [
        { x: cx + sx * 7, y: 36, z: cz, r: 2.35 },
        { x: cx + sx * 12, y: 36.5, z: cz, r: 2.0 },
        { x: cx + sx * 16.5, y: 40, z: cz, r: 1.55 },
        { x: cx + sx * 18.5, y: 45, z: cz, r: 1.15 },
        { x: cx + sx * 16.2, y: 50, z: cz, r: 0.72 },
      ],
      (gt, x, y, z) => (gt < 0.22 ? tuskBase(x, y, z) : tuskIvory(x, y, z)),
      MAT.GLAZE
    );
    // Silver tusk ferrule ring clamping each fang to the guard
    boxVox(g, cx + sx * 9, 34, cz - 2, cx + sx * 10, 39, cz + 2, silverTrim, MAT.METAL);
    // Lower hanging frost-claw fang spur for silhouette richness
    sculptTaperedTube(
      g,
      [
        { x: cx + sx * 9, y: 34, z: cz, r: 1.05 },
        { x: cx + sx * 11, y: 30, z: cz, r: 0.6 },
      ],
      (_gt, x, y, z) => iceTip(x, y, z),
      MAT.ICE
    );
  }

  // Broad jagged translucent glacier-ice & forged-steel greatsword blade (y = 41..132)
  const jagNotches = new Set([54, 68, 82, 96, 110]);
  for (let y = 41; y <= 132; y += 1) {
    const t = (y - 41) / 91;
    let hw = t < 0.08 ? 6.8 + t * 18
      : t < 0.74 ? 8.0 - (t - 0.08) * 2.2
        : Math.max(0.6, 6.55 * (1 - (t - 0.74) / 0.26));

    // Asymmetric jagged dorsal glacier crystal teeth along both edges
    const sawWave = Math.sin(y * 0.48) * 1.4;
    const extraL = sawWave > 0.55 && t > 0.1 && t < 0.85 ? 2.1 : jagNotches.has(y) ? -1.4 : 0;
    const extraR = sawWave < -0.55 && t > 0.1 && t < 0.85 ? 2.1 : jagNotches.has(y + 4) ? -1.3 : 0;

    const x0 = Math.round(cx - hw - extraL);
    const x1 = Math.round(cx + hw + extraR);
    for (let x = x0; x <= x1; x += 1) {
      const dist = Math.abs(x - cx);
      const frac = dist / Math.max(1, hw);
      const thick = dist <= 1 ? (t < 0.85 ? 2 : 1) : frac < 0.52 ? 1 : 0;
      for (let dz = -thick; dz <= thick; dz += 1) {
        if (dist <= 0.6 && t > 0.04 && t < 0.88 && Math.abs(dz) >= Math.max(0, thick - 1)) {
          // Symmetric blazing cyan frostspine inner rune vein (survives LOD1 on both faces)
          setVox(g, x, y, cz + dz, t > 0.55 ? cyanCore : cyanMid, MAT.EMISSIVE);
        } else if (dist <= 1 && t < 0.9) {
          setVox(g, x, y, cz + dz, steelBright(x, y, cz + dz), MAT.STEEL);
        } else if (dist <= 2.6 && t < 0.82) {
          setVox(g, x, y, cz + dz, steelMid(x, y, cz + dz), MAT.STEEL);
        } else if (frac > 0.84) {
          // Specular crystalline glacier glaze edge
          setVox(g, x, y, cz + dz, iceTip(x, y, cz + dz), MAT.GLAZE);
        } else {
          // Faceted translucent glacier ice body
          const iceCol = (y + dist) % 7 === 0 ? iceDeep(x, y, cz + dz) : iceCore(x, y, cz + dz);
          setVox(g, x, y, cz + dz, iceCol, MAT.ICE);
        }
      }
    }
    // Forged steel ricasso brace bands & frostspine collar ribs
    if (y === 48 || y === 62 || y === 78) {
      boxVox(g, cx - 3, y, cz - 2, cx + 3, y + 1, cz + 2, steelDark, MAT.STEEL);
      setVox(g, cx, y, cz + 2, cyanDeep, MAT.EMISSIVE);
      setVox(g, cx, y, cz - 2, cyanDeep, MAT.EMISSIVE);
    }
  }
  // Spear-point crystalline tip
  setVox(g, cx, 132, cz, cyanCore, MAT.EMISSIVE);
  setVox(g, cx, 131, cz, iceTip(cx, 131, cz), MAT.GLAZE);

  return {
    grid: g,
    gripVox: [cx, 27, cz],
    secondaryVox: [cx, 15, cz],
    tipVox: [cx, 132, cz],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 5. lgd_wep_cinder_crown_claymore (boss_cinder_abyss_cracked_throne) — FLAGSHIP
//    Canonical materials (8): scale, stone, brass, emissive_rune, forged_metal, iron, fabric, glaze
// ============================================================================
function cinderCrownClaymore(vs) {
  const g = createWeaponGrid(45, 140, 20, vs);
  const cx = 22;
  // Even center Z ensures symmetric front/back blazing molten fuller survival at LOD1!
  const cz = 10;

  const obsidian = pScale(0x16141b, 0.08);
  const obsidianMid = pScale(0x282433, 0.09);
  const obsidianHi = pScale(0x3f394c, 0.09);
  const basalt = pStone(0x2c272c, 0.11);
  const bronzeDark = pMetal(0x7c501c, 0.10);
  const bronzeMid = pMetal(0xc9943c, 0.09);
  const bronzeGold = pMetal(0xe6be63, 0.07);
  const edgeSteel = pMetal(0x7b7f8c, 0.09);
  const edgeBright = pMetal(0xc2c6d1, 0.07);
  const ironBlack = pMetal(0x2d2b33, 0.11);
  const ironClamp = pMetal(0x524e59, 0.09);
  const rubyGlaze = pGlaze(0x6e1a18, 0.09);
  const crimsonSilk = pFabric(0x8a201c, 0.10);

  // Grounded Shattered Sovereign Crown Pommel split by a molten fissure (y = 0..12)
  sculptPommel(g, cx, cz, 8, 3.6, 3.2, 0x2d2b33, 0xc9943c, MAT.IRON, MAT.BRASS);
  for (const [ox, oz] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) {
    sculptTaperedTube(
      g,
      [
        { x: cx + ox, y: 6, z: cz + oz, r: 0.7 },
        { x: cx + ox * 1.15, y: 10, z: cz + oz * 1.15, r: 0.55 },
      ],
      (_gt, x, y, z) => bronzeGold(x, y, z),
      MAT.BRASS
    );
  }
  // Incandescent fissure heart inside pommel
  for (let y = 2; y <= 7; y += 1) {
    setVox(g, cx, y, cz + 3, emberRamp(0.9 - Math.abs(y - 4.5) * 0.25), MAT.EMISSIVE);
    setVox(g, cx, y, cz - 3, emberRamp(0.9 - Math.abs(y - 4.5) * 0.25), MAT.EMISSIVE);
  }
  discVox(g, cx, 10, cz, 2.6, 2.6, bronzeMid, MAT.BRASS);

  // Charred crimson royal two-handed grip (secondary y = 16, primary y = 28)
  sculptWrappedGrip(g, cx, cz, 11, 35, 2.05, {
    baseHex: 0x5c1816,
    wrapHex: 0xa82a22,
    bandHex: 0x2b0b0a,
    ferruleHex: 0xc9943c,
    baseMat: MAT.FABRIC,
    wrapMat: MAT.FABRIC,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.1,
    midBand: true,
  });
  // Gold wire signet rib & charred crimson tattered ribbon stub off lower ferrule
  discVox(g, cx, 11, cz, 2.55, 2.55, bronzeGold, MAT.BRASS);
  setVox(g, cx - 3, 12, cz, bronzeMid(cx - 3, 12, cz), MAT.BRASS);
  for (let i = 0; i < 8; i += 1) {
    const ry = 12 - i;
    const rx = cx - 4 - (i > 4 ? 1 : 0);
    setVox(g, rx, ry, cz, i === 7 ? 0xd49c3a : crimsonSilk(rx, ry, cz), i === 7 ? MAT.BRASS : MAT.FABRIC);
    if (i === 5) setVox(g, cx - 4, ry, cz, crimsonSilk(cx - 4, ry, cz), MAT.FABRIC);
  }

  // ICONIC Cracked Gilded-Bronze Cinder Crown Crossguard (y = 34..53, spanning x = 2..42)
  // Core basalt & bronze throne-bezel housing
  boxVox(g, cx - 6, 35, cz - 3, cx + 6, 43, cz + 3, basalt, MAT.STONE);
  boxVox(g, cx - 7, 36, cz - 3, cx + 7, 42, cz + 3, bronzeDark, MAT.BRASS);

  // Sweeping upturned sovereign crown arc wings
  for (const sx of [-1, 1]) {
    const isCrackedSide = sx === 1;
    sculptTaperedTube(
      g,
      [
        { x: cx + sx * 5, y: 37, z: cz, r: 2.5 },
        { x: cx + sx * 10, y: 38.5, z: cz, r: 2.1 },
        { x: cx + sx * 15, y: 42, z: cz, r: 1.75 },
        { x: cx + sx * 19, y: 48, z: cz, r: 1.3 },
        { x: cx + sx * 20, y: 53, z: cz, r: 0.72 },
      ],
      (gt, x, y, z) => {
        // Jagged glowing crack ripping across the right crown wing
        if (isCrackedSide && gt > 0.3 && gt < 0.44) return emberRamp(0.85);
        return gt > 0.68 ? bronzeGold(x, y, z) : gt < 0.25 ? bronzeDark(x, y, z) : bronzeMid(x, y, z);
      },
      (gt) => (isCrackedSide && gt > 0.3 && gt < 0.44 ? MAT.EMISSIVE : MAT.BRASS)
    );

    // Mid crown flame-tines flanking the central sovereign bezel
    sculptTaperedTube(
      g,
      [
        { x: cx + sx * 10, y: 40, z: cz, r: 1.45 },
        { x: cx + sx * 12, y: 46, z: cz, r: 1.05 },
        { x: cx + sx * 11, y: 51, z: cz, r: 0.62 },
      ],
      (gt, x, y, z) => (gt > 0.75 ? bronzeGold(x, y, z) : bronzeMid(x, y, z)),
      MAT.BRASS
    );
    // Lower drooping bronze throne-claw hooks protecting the upper grip
    sculptTaperedTube(
      g,
      [
        { x: cx + sx * 7, y: 36, z: cz, r: 1.15 },
        { x: cx + sx * 9, y: 32, z: cz, r: 0.7 },
      ],
      (_gt, x, y, z) => bronzeDark(x, y, z),
      MAT.BRASS
    );

    // Forged-iron throne staple clamps bridging the cracked right crown wing
    if (isCrackedSide) {
      boxVox(g, cx + 10, 39, cz - 3, cx + 14, 40, cz + 3, ironClamp, MAT.IRON);
      boxVox(g, cx + 10, 37, cz - 3, cx + 11, 41, cz + 3, ironBlack, MAT.IRON);
      boxVox(g, cx + 13, 37, cz - 3, cx + 14, 41, cz + 3, ironBlack, MAT.IRON);
    }
  }
  // Towering central crown keystone housing a cracked glowing ember-ruby medallion (+Z / -Z)
  for (const sz of [-1, 1]) {
    boxVox(g, cx - 3, 37, cz + sz * 3, cx + 3, 43, cz + sz * 3, bronzeGold, MAT.BRASS);
    boxVox(g, cx - 2, 38, cz + sz * 3, cx + 2, 41, cz + sz * 3, rubyGlaze, MAT.GLAZE);
    lineVox(g, [cx, 36, cz + sz * 3], [cx, 45, cz + sz * 3], 0xffdf6e, MAT.EMISSIVE);
    boxVox(g, cx - 1, 39, cz + sz * 4, cx + 1, 41, cz + sz * 4, 0xfff4a8, MAT.EMISSIVE);
  }
  // Subtle molten crown fissure peeking across left wing front/back too for bilateral balance
  for (const sz of [-1, 1]) {
    lineVox(g, [cx - 8, 37, cz + sz * 2], [cx - 6, 40, cz + sz * 2], 0xf27d1c, MAT.EMISSIVE);
  }
  // Crown central spire peaking onto ricasso base
  cylY(g, cx, cz, 42, 46, (t) => 2.8 - t * 1.1, bronzeGold, MAT.BRASS);

  // Monumental Blackened-Obsidian Sovereign Claymore Blade (y = 43..138)
  for (let y = 43; y <= 138; y += 1) {
    const t = (y - 43) / 95;
    const hw = t < 0.14 ? 5.6
      : t < 0.78 ? 6.4 - (t - 0.14) * 1.35
        : Math.max(0.55, 5.53 * (1 - (t - 0.78) / 0.22));
    const x0 = Math.round(cx - hw);
    const x1 = Math.round(cx + hw);
    const fullerHalf = t < 0.82 ? 1.4 : 0.6;
    const fissureShift = Math.round(Math.sin(y * 0.28) * 0.65);

    for (let x = x0; x <= x1; x += 1) {
      const dist = Math.abs(x - cx);
      const frac = dist / Math.max(1, hw);
      const thick = dist <= 2 ? (t < 0.86 ? 2 : 1) : frac < 0.68 ? 1 : 0;
      for (let dz = -thick; dz <= thick; dz += 1) {
        const isFullerCore = t > 0.02 && t < 0.83 && Math.abs(x - (cx + fissureShift)) <= fullerHalf && Math.abs(dz) >= Math.max(0, thick - 1);
        const isSideCrack = t > 0.18 && t < 0.72 && Math.abs(dz) === 1 && (
          Math.abs(y - 68 - (x - cx) * 0.9) < 0.72 || Math.abs(y - 95 + (x - cx) * 0.85) < 0.72
        );
        if (isFullerCore) {
          const heat = 1.0 - Math.abs(x - (cx + fissureShift)) * 0.35 - t * 0.15;
          setVox(g, x, y, cz + dz, heat > 0.68 ? 0xfff4a8 : emberRamp(heat), MAT.EMISSIVE);
        } else if (isSideCrack && frac < 0.78) {
          setVox(g, x, y, cz + dz, emberRamp(0.55 - frac * 0.5), MAT.EMISSIVE);
        } else if (frac >= 0.78) {
          // Razor beveled dark-forged-steel cutting edge
          setVox(g, x, y, cz + dz, frac > 0.92 ? edgeBright(x, y, cz + dz) : edgeSteel(x, y, cz + dz), MAT.STEEL);
        } else if (t < 0.14 && dist >= 3) {
          // Cracked basalt & bronze ricasso sleeve
          setVox(g, x, y, cz + dz, y % 4 === 0 ? bronzeMid(x, y, cz + dz) : basalt(x, y, cz + dz), y % 4 === 0 ? MAT.BRASS : MAT.STONE);
        } else {
          // Glossy blackened-obsidian sovereign blade flat
          setVox(g, x, y, cz + dz, frac > 0.56 ? obsidianHi(x, y, cz + dz) : obsidianMid(x, y, cz + dz) && (hashWave(x, y, cz + dz, 0.5) > 0.35 ? obsidianMid(x, y, cz + dz) : obsidian(x, y, cz + dz)), MAT.CHITIN);
        }
      }
    }
  }

  // Twin classic diagonal claymore parrying lugs flanking upper ricasso (y = 56..63)
  for (const sx of [-1, 1]) {
    sculptTaperedTube(
      g,
      [
        { x: cx + sx * 5.2, y: 56, z: cz, r: 1.55 },
        { x: cx + sx * 9.8, y: 60.5, z: cz, r: 1.15 },
        { x: cx + sx * 12.2, y: 63.5, z: cz, r: 0.7 },
      ],
      (gt, x, y, z) => (gt > 0.7 ? bronzeGold(x, y, z) : ironBlack(x, y, z)),
      (gt) => (gt > 0.7 ? MAT.BRASS : MAT.IRON)
    );
  }

  // Iconic forged-iron throne staple clamps biting across the blazing molten blade fuller!
  for (const sy of [69, 94]) {
    for (const sz of [-1, 1]) {
      const fz = cz + sz * 2;
      boxVox(g, cx - 4, sy, fz, cx + 4, sy + 1, fz, ironClamp, MAT.IRON);
      setVox(g, cx - 3, sy, fz, bronzeGold(cx - 3, sy, fz), MAT.BRASS);
      setVox(g, cx + 3, sy, fz, bronzeGold(cx + 3, sy, fz), MAT.BRASS);
    }
    boxVox(g, cx - 4, sy, cz - 2, cx - 3, sy + 1, cz + 2, ironBlack, MAT.IRON);
    boxVox(g, cx + 3, sy, cz - 2, cx + 4, sy + 1, cz + 2, ironBlack, MAT.IRON);
  }

  // Sovereign molten-gold blade tip
  setVox(g, cx, 138, cz, 0xfff4a8, MAT.EMISSIVE);
  setVox(g, cx, 137, cz, 0xf27d1c, MAT.EMISSIVE);

  return {
    grid: g,
    gripVox: [cx, 28, cz],
    secondaryVox: [cx, 16, cz],
    tipVox: [cx, 138, cz],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 6. lgd_wep_drow_matron_web_longbow (cfam_drow_matron_weaver)
//    Canonical materials (7): scale, metal, forged_metal, emissive_rune, silk, glaze, fur
//    Orientation: Y = length (~1.56m), Z = recurve depth (~0.49m), X = spider-fang width (~0.19m)
// ============================================================================
function drowMatronWebLongbow(vs) {
  const g = createWeaponGrid(17, 126, 45, vs);
  const cx = 8;
  const gripY = 62;
  const gripZ = 27;
  const stringZ = 8;

  const chitinDark = pScale(0x252036, 0.08);
  const chitinMid = pScale(0x3a3254, 0.09);
  const chitinSheen = pScale(0x564b7a, 0.09);
  const silverBright = pMetal(0xd2dceb, 0.06);
  const silverMid = pMetal(0x96a1b5, 0.08);
  const silverDark = pMetal(0x5c6478, 0.09);
  const fangSteel = pMetal(0xdfe7f2, 0.06);
  const violetSilk = pFabric(0x7a3fc0, 0.09);
  const violetDark = pFabric(0x42206a, 0.08);
  const venomGlaze = pGlaze(0xa860f2, 0.08);
  const stringCore = 0xe3ccff;
  const stringMid = 0xb672ff;

  // Symmetric recurved dark-chitin & wrought-silver spider-fang limbs (lower & upper)
  for (const dir of [-1, 1]) {
    const limbPts = [
      { x: cx, y: gripY + dir * 7, z: gripZ, r: 1.85 },
      { x: cx, y: gripY + dir * 16, z: 33, r: 1.65 },
      { x: cx, y: gripY + dir * 28, z: 37, r: 1.5 },
      { x: cx, y: gripY + dir * 39, z: 33, r: 1.35 },
      { x: cx, y: gripY + dir * 47, z: 22, r: 1.25 },
      { x: cx, y: gripY + dir * 52, z: 13, r: 1.1 },
    ];
    sculptTaperedTube(
      g,
      limbPts,
      (gt, x, y, z) => {
        // Wrought-silver dorsal spine filigree & dark chitin layered carapace
        if (z >= 35 && Math.abs(x - cx) <= 0.5) return silverBright(x, y, z);
        if (gt > 0.78) return silverMid(x, y, z);
        return Math.floor(Math.abs(y - gripY) / 5) % 2 === 0 ? chitinMid(x, y, z) : chitinDark(x, y, z);
      },
      (gt, x, _y, z) => {
        if ((z >= 35 && Math.abs(x - cx) <= 0.5) || gt > 0.78) return MAT.METAL;
        return MAT.CHITIN;
      }
    );

    // Flared sculpted spider-chitin limb plates & wrought-silver side veins
    for (let i = 0; i < limbPts.length - 1; i += 1) {
      const a = limbPts[i];
      const b = limbPts[i + 1];
      for (let s = 0; s <= 10; s += 1) {
        const lt = s / 10;
        const py = Math.round(a.y + (b.y - a.y) * lt);
        const pz = Math.round(a.z + (b.z - a.z) * lt);
        setVox(g, cx - 2, py, pz, chitinSheen(cx - 2, py, pz), MAT.CHITIN);
        setVox(g, cx + 2, py, pz, chitinSheen(cx + 2, py, pz), MAT.CHITIN);
        if ((i + s) % 4 === 0) {
          setVox(g, cx - 2, py, pz + 1, silverMid(cx - 2, py, pz + 1), MAT.METAL);
          setVox(g, cx + 2, py, pz + 1, silverMid(cx + 2, py, pz + 1), MAT.METAL);
        }
      }
    }

    // Swept dorsal chitin thorns giving unmistakable Arachnid Matron silhouette
    for (const [ty, tz] of [[24, 38], [34, 37], [43, 29]]) {
      const py = gripY + dir * ty;
      sculptTaperedTube(
        g,
        [
          { x: cx, y: py, z: tz - 1, r: 0.9 },
          { x: cx, y: py + dir * 2, z: tz + 3, r: 0.55 },
        ],
        (gt, x, y, z) => (gt > 0.65 ? silverBright(x, y, z) : chitinSheen(x, y, z)),
        (gt) => (gt > 0.65 ? MAT.METAL : MAT.CHITIN)
      );
    }

    // Wrought-silver spider-knee collar splice + glowing venom bead
    const kneeY = gripY + dir * 47;
    boxVox(g, cx - 3, kneeY - 1, 20, cx + 3, kneeY + 1, 24, silverBright, MAT.METAL);
    setVox(g, cx - 3, kneeY, 22, venomGlaze(cx - 3, kneeY, 22), MAT.GLAZE);
    setVox(g, cx + 3, kneeY, 22, venomGlaze(cx + 3, kneeY, 22), MAT.GLAZE);

    // Wicked recurved wrought-silver spider-fang siyah tips terminating at stringZ = 8
    const nockY = gripY + dir * 55;
    sculptTaperedTube(
      g,
      [
        { x: cx, y: gripY + dir * 51, z: 14, r: 1.25 },
        { x: cx, y: nockY, z: stringZ, r: 0.95 },
        { x: cx, y: gripY + dir * 59, z: stringZ + 2, r: 0.7 },
        { x: cx, y: gripY + dir * 61, z: stringZ + 5, r: 0.48 },
      ],
      (gt, x, y, z) => (gt > 0.55 ? fangSteel(x, y, z) : silverMid(x, y, z)),
      (gt) => (gt > 0.55 ? MAT.STEEL : MAT.METAL)
    );
    // Silver nock horn saddle bracing the glowing violet silk string firmly
    boxVox(g, cx - 1, nockY - 1, stringZ - 1, cx + 1, nockY + 1, stringZ + 1, silverBright, MAT.METAL);
    setVox(g, cx - 2, nockY, stringZ, stringMid, MAT.EMISSIVE);
    setVox(g, cx + 2, nockY, stringZ, stringMid, MAT.EMISSIVE);
  }

  // Sculpted Spider-Clasp Riser & Arrow-Pass Cage (y = 50..74)
  boxVox(g, cx - 2, gripY - 10, gripZ - 2, cx + 2, gripY + 10, gripZ + 2, chitinDark, MAT.CHITIN);
  sculptWrappedGrip(g, cx, gripZ, gripY - 8, gripY + 8, 1.85, {
    baseHex: 0x282334,
    wrapHex: 0x7a3fc0,
    bandHex: 0x171422,
    ferruleHex: 0xc8d2e2,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.SILK,
    ferruleMat: MAT.METAL,
    wrapPitch: 2.8,
  });

  // Wrought-silver spider-leg filigree riser guard arching forward (+Z) around a violet venom core
  for (const sx of [-1, 1]) {
    for (const dy of [-1, 1]) {
      sculptTaperedTube(
        g,
        [
          { x: cx + sx * 2, y: gripY + dy * 7, z: gripZ + 2, r: 0.85 },
          { x: cx + sx * 5.2, y: gripY + dy * 4, z: gripZ + 5.5, r: 0.72 },
          { x: cx + sx * 2.5, y: gripY, z: gripZ + 7.5, r: 0.7 },
        ],
        (gt, x, y, z) => (gt < 0.35 ? silverDark(x, y, z) : silverBright(x, y, z)),
        MAT.METAL
      );
    }
    // Arrow-pass wrought-silver rest flange
    boxVox(g, cx + sx * 3, gripY + 3, gripZ - 2, cx + sx * 4, gripY + 5, gripZ + 2, silverBright, MAT.METAL);
  }
  // Faceted glowing violet venom crystal heart cradled at front (+Z) of riser cage
  ellipsoidVox(g, cx, gripY, gripZ + 7, 1.8, 3.2, 1.8, (x, y, z) => (
    Math.abs(y - gripY) <= 1 ? stringCore : venomGlaze(x, y, z)
  ), MAT.GLAZE);
  boxVox(g, cx - 1, gripY - 1, gripZ + 8, cx + 1, gripY + 1, gripZ + 9, stringCore, MAT.EMISSIVE);
  // Bridge crystal back solidly to riser grip
  boxVox(g, cx - 1, gripY - 2, gripZ + 2, cx + 1, gripY + 2, gripZ + 6, silverMid, MAT.METAL);

  // Subtle violet silk tassel trailing cleanly off lower riser knuckle
  setVox(g, cx, gripY - 10, gripZ + 3, silverBright(cx, gripY - 10, gripZ + 3), MAT.METAL);
  sculptHangingStrip(g, cx, gripY - 11, gripZ + 3, 7, (i) => (
    i === 6 ? 0xc8d2e2 : i % 2 === 0 ? violetSilk(cx, gripY - 11 - i, gripZ + 3) : violetDark(cx, gripY - 11 - i, gripZ + 3)
  ), (i) => (i === 6 ? MAT.METAL : MAT.SILK));

  // Taut luminous violet silk bowstring strictly 6-connected between lower and upper nocks
  for (let y = gripY - 55; y <= gripY + 55; y += 1) {
    const distCenter = Math.abs(y - gripY);
    if (distCenter <= 3) {
      setVox(g, cx, y, stringZ, y === gripY ? silverBright(cx, y, stringZ) : violetSilk(cx, y, stringZ), y === gripY ? MAT.METAL : MAT.SILK);
    } else {
      // Smooth continuous violet glow brightening softly toward nocks & center serving (no zebra striping)
      const nearEnd = distCenter > 47 || distCenter < 8;
      setVox(g, cx, y, stringZ, nearEnd ? stringCore : stringMid, MAT.EMISSIVE);
    }
  }

  return {
    grid: g,
    gripVox: [cx, gripY, gripZ],
    secondaryVox: [cx, gripY, stringZ],
    tipVox: [cx, gripY + 55, stringZ],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const LEGENDARY_BOSS_WEAPON_BUILDERS = Object.freeze({
  lgd_wep_magmacore_crusher_warhammer: magmacoreCrusherWarhammer,
  lgd_wep_bog_lantern_halberd: bogLanternHalberd,
  lgd_wep_dune_scorpion_glaive: duneScorpionGlaive,
  lgd_wep_frostspine_glacier_greatsword: frostspineGlacierGreatsword,
  lgd_wep_cinder_crown_claymore: cinderCrownClaymore,
  lgd_wep_drow_matron_web_longbow: drowMatronWebLongbow,
});
