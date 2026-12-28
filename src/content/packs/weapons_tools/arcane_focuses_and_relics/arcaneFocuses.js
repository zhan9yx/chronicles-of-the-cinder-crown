/**
 * @file src/content/packs/weapons_tools/arcane_focuses_and_relics/arcaneFocuses.js
 * Mastercraft procedural micro-voxel builders for 8 signature spell catalysts:
 *   1. arc_wep_pyroclasm_ember_wand        (Fire: charred bronze brazier wand + caged ember core)
 *   2. arc_wep_glacier_prism_staff         (Frost: silver-banded birch stave + tri-faceted ice prism)
 *   3. arc_wep_tempest_copper_coil_staff   (Lightning: riveted twin-coil rod + cyan storm crystal)
 *   4. arc_wep_astral_orrery_scepter       (Arcane: nested brass armillary rings + sapphire star-sphere)
 *   5. arc_wep_void_obsidian_wand          (Shadow: faceted obsidian blades + silver spiderweb cage)
 *   6. arc_wep_emerald_briar_heart_staff   (Nature: double-helix oak roots + emerald dew-crystal)
 *   7. arc_wep_dawn_sunburst_scepter_mace  (Holy: six-flanged gilt sunburst mace + golden relic core)
 *   8. arc_wep_runestone_basalt_greatstaff (Earth/Blood: iron-ringed basalt monolith + bloodstone core)
 *
 * Strictly zero Three.js imports, zero floating voxels (preC = postC = 1, dropped = 0),
 * strictly <= 10 canonical semantic materials per weapon, rich multi-angle relief.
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
  pStone,
  pTimber,
  sculptHangingStrip,
  sculptPommel,
  sculptTaperedTube,
  sculptWrappedGrip,
  setVox,
} from '../monster_race_arsenal/sculptHelpers.js';

const MAT_FOLIAGE = 'foliage';

function foliageColor(baseHex, accentHex) {
  return (x, y, z) => {
    const wave = Math.sin(x * 0.55 + y * 0.37) + Math.cos(z * 0.65 - y * 0.42);
    return wave > 0.3 ? accentHex : wave < -0.55 ? darken(baseHex, 0.78) : baseHex;
  };
}

/**
 * Sculpts a strictly 6-connected closed circular ring centered at (cx, cy, cz)
 * with basis vectors `u` and `v` (unit-length orthogonal vectors).
 */
function ring6(g, cx, cy, cz, r, u, v, colorFn, matFn, thickness = 0.65, steps = 48) {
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

/**
 * Sculpts a faceted octahedral crystal spire with an emissive inner heart core.
 */
function sculptCrystalSpire(g, cx, cyBase, cz, height, maxRx, maxRz, outerFn, outerMat, innerColor, waistRatio = 0.32, coreThick = 1.0) {
  const iy0 = Math.round(cyBase);
  const iy1 = Math.round(cyBase + height);
  const span = Math.max(1, iy1 - iy0);
  for (let y = iy0; y <= iy1; y += 1) {
    const t = (y - iy0) / span;
    const profile = t <= waistRatio
      ? 0.25 + 0.75 * (t / Math.max(0.05, waistRatio))
      : 1.0 - (t - waistRatio) / Math.max(0.05, 1 - waistRatio);
    const rx = Math.max(0, maxRx * profile);
    const rz = Math.max(0, maxRz * profile);
    const irx = Math.ceil(rx);
    const irz = Math.ceil(rz);
    for (let dz = -irz; dz <= irz; dz += 1) {
      for (let dx = -irx; dx <= irx; dx += 1) {
        const manh = (rx > 0.2 ? Math.abs(dx) / rx : Math.abs(dx)) + (rz > 0.2 ? Math.abs(dz) / rz : Math.abs(dz));
        if (manh > 1.08) continue;
        const isCore = t > 0.14 && t < 0.86 && Math.hypot(dx, dz) <= coreThick;
        if (isCore) {
          setVox(g, cx + dx, y, cz + dz, innerColor, MAT.EMISSIVE);
        } else {
          const col = typeof outerFn === 'function' ? outerFn(cx + dx, y, cz + dz, t, manh) : outerFn;
          setVox(g, cx + dx, y, cz + dz, col, outerMat);
        }
      }
    }
  }
}

// ============================================================================
// 1. Fire: Pyroclasm Caged-Ember Bronze Wand
// ============================================================================
function pyroclasmEmberWand(vs) {
  const g = createWeaponGrid(29, 68, 29, vs);
  const cx = 14;
  const cz = 14;
  const bronze = pMetal(0x9a642e, 0.11);
  const bronzeChar = pMetal(0x4f3524, 0.13);
  const bronzeBright = pMetal(0xc98b3e, 0.09);
  const iron = pMetal(0x363438, 0.12);
  const ebony = pTimber(0x2e211b, 0.12);
  const basalt = pStone(0x2a2526, 0.12);
  const rubyGlaze = pGlaze(0x8e2418, 0.10);
  const emberDeep = 0xff4612;
  const emberMid = 0xff8b1f;
  const emberCore = 0xffea72;

  // Grounded flared bronze ember-ash finial pommel (y = 0..6)
  sculptPommel(g, cx, cz, 5, 2.8, 2.8, 0x4f3524, 0xc98b3e, MAT.BRASS, MAT.BRASS);
  setVox(g, cx, 2, cz + 2, emberDeep, MAT.EMISSIVE);
  setVox(g, cx, 2, cz - 2, emberDeep, MAT.EMISSIVE);
  setVox(g, cx + 2, 2, cz, emberDeep, MAT.EMISSIVE);
  setVox(g, cx - 2, 2, cz, emberDeep, MAT.EMISSIVE);

  // Fluted charred-oak shaft with raised forged-bronze heat-sink collars (y = 5..39)
  cylY(g, cx, cz, 5, 39, (t) => 1.55 + Math.pow(t, 1.8) * 0.45, ebony, MAT.TIMBER);
  for (const [ry, rr] of [[25, 2.6], [29, 2.9], [33, 3.2], [37, 3.5]]) {
    discVox(g, cx, ry, cz, rr, rr, ry === 33 ? bronzeBright : bronzeChar, MAT.BRASS);
  }
  // Crimson heat-cured leather cross-wrapped grip (y = 10..23)
  sculptWrappedGrip(g, cx, cz, 10, 23, 2.0, {
    baseHex: 0x5c2019,
    wrapHex: 0xb85226,
    bandHex: 0x2b100c,
    ferruleHex: 0x9a642e,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.SILK,
    ferruleMat: MAT.BRASS,
    wrapPitch: 2.6,
    midBand: true,
  });
  // Hearth-silk crimson tassel hanging cleanly off lower pommel ferrule
  setVox(g, cx - 2, 10, cz, bronzeBright(cx - 2, 10, cz), MAT.BRASS);
  setVox(g, cx - 3, 10, cz, 0xb83520, MAT.SILK);
  sculptHangingStrip(g, cx - 3, 9, cz, 4, (i) => (i === 3 ? 0xd99e36 : 0x9c2818), MAT.SILK);

  // Stepped bronze brazier collar cup (y = 38..43)
  for (let y = 38; y <= 43; y += 1) {
    const t = (y - 38) / 5;
    const rad = 3.2 + t * 3.8;
    discVox(g, cx, y, cz, rad, rad, y >= 42 ? bronzeBright : bronze, MAT.BRASS);
  }
  // Hollow upper cup recess lined with charred basalt ash bed
  discVox(g, cx, 43, cz, 4.3, 4.3, basalt, MAT.STONE);

  // Central bronze spindle pedestal pinning the ember core solidly into the cup
  cylY(g, cx, cz, 42, 61, 0.85, iron, MAT.IRON);

  // Caged glowing ember core (y = 45..57) — layered basalt cracks, glaze ruby, orange & white-gold heart
  for (let y = 45; y <= 57; y += 1) {
    for (let z = cz - 5; z <= cz + 5; z += 1) {
      for (let x = cx - 5; x <= cx + 5; x += 1) {
        const dx = x - cx;
        const dy = (y - 51) * 0.86;
        const dz = z - cz;
        const d = Math.hypot(dx, dy, dz);
        if (d > 4.4) continue;
        const crack = Math.sin(dx * 1.1 + y * 0.8) + Math.cos(dz * 1.2 - y * 0.9);
        if (d <= 2.45) {
          setVox(g, x, y, z, emberCore, MAT.EMISSIVE);
        } else if (d <= 3.55) {
          setVox(g, x, y, z, crack > -0.35 ? emberMid : emberDeep, MAT.EMISSIVE);
        } else {
          if (crack > 0.2) {
            setVox(g, x, y, z, crack > 0.75 ? emberCore : emberMid, MAT.EMISSIVE);
          } else if (crack < -0.65) {
            setVox(g, x, y, z, basalt(x, y, z), MAT.STONE);
          } else {
            setVox(g, x, y, z, rubyGlaze(x, y, z), MAT.GLAZE);
          }
        }
      }
    }
  }

  // Four sweeping curved bronze cage claw-ribs hugging the ember & converging into crown ring
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    const dx = Math.cos(ang);
    const dz = Math.sin(ang);
    sculptTaperedTube(
      g,
      [
        { x: cx + dx * 5.2, y: 42, z: cz + dz * 5.2, r: 1.25 },
        { x: cx + dx * 8.4, y: 46, z: cz + dz * 8.4, r: 1.15 },
        { x: cx + dx * 8.6, y: 52, z: cz + dz * 8.6, r: 1.05 },
        { x: cx + dx * 6.6, y: 58, z: cz + dz * 6.6, r: 0.95 },
        { x: cx + dx * 3.4, y: 61, z: cz + dz * 3.4, r: 0.85 },
      ],
      (gt, x, y, z) => (gt > 0.65 ? bronzeBright(x, y, z) : gt < 0.2 ? iron(x, y, z) : bronzeChar(x, y, z)),
      MAT.BRASS
    );
    // Raised ember flame-thorn flare halfway up each cage rib
    sculptTaperedTube(
      g,
      [
        { x: cx + dx * 8.4, y: 47, z: cz + dz * 8.4, r: 0.85 },
        { x: cx + dx * 10.6, y: 51, z: cz + dz * 10.6, r: 0.55 },
      ],
      () => emberMid,
      MAT.BRASS
    );
  }

  // Equatorial riveted bronze retaining ring around cage mid-waist (y = 51)
  ring6(g, cx, 51, cz, 8.2, [1, 0, 0], [0, 0, 1], (_a, x, y, z) => bronze(x, y, z), MAT.BRASS, 0.72, 48);

  // Upper crown collar & sharp flame-spire finial peaking at y = 66
  discVox(g, cx, 61, cz, 4.0, 4.0, bronzeBright, MAT.BRASS);
  cylY(g, cx, cz, 61, 66, (t) => 2.1 * (1 - t * 0.72), bronzeBright, MAT.BRASS);
  setVox(g, cx, 66, cz, emberCore, MAT.EMISSIVE);
  setVox(g, cx, 65, cz, emberMid, MAT.EMISSIVE);

  return {
    grid: g,
    gripVox: [cx, 16, cz],
    tipVox: [cx, 66, cz],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 2. Frost: Glacier Tri-Prism Silver-Birch Staff
// ============================================================================
function glacierPrismStaff(vs) {
  const g = createWeaponGrid(35, 124, 35, vs);
  const cx = 17;
  const cz = 17;
  const birch = pTimber(0xd2cbc0, 0.08);
  const birchKnot = 0x7b7166;
  const silver = pMetal(0xbcc8d6, 0.08);
  const darkSilver = pMetal(0x5b6a7d, 0.10);
  const iceOuter = (x, y, z, t) => mixShade(0x6bd4f5, 0xd8f6ff, Math.min(1, t * 0.7 + ((x + z) & 1) * 0.15));
  const iceDeep = (x, y, z) => mixShade(0x2890c8, 0x7be0fa, 0.5 + 0.5 * Math.sin(y * 0.25 + x * 0.4));
  const frostCore = 0xcafaff;
  const frostGlow = 0x45d8ff;

  // Grounded silver-steel ice-spike ferrule shoe (y = 0..8)
  sculptPommel(g, cx, cz, 6, 2.7, 2.7, 0x5b6a7d, 0xbcc8d6, MAT.STEEL, MAT.METAL);
  setVox(g, cx, 3, cz + 2, frostGlow, MAT.EMISSIVE);
  setVox(g, cx, 3, cz - 2, frostGlow, MAT.EMISSIVE);

  // Silver-banded white birch stave (y = 6..90)
  cylY(
    g,
    cx,
    cz,
    6,
    90,
    (t) => 1.75 + Math.pow(t, 2.2) * 0.55,
    (x, y, z) => ((Math.abs(y * 3 + x * 7) % 29 === 0) ? birchKnot : birch(x, y, z)),
    MAT.TIMBER
  );
  // Crisp silver bandings with micro frost-inlays along the stave
  for (const ry of [16, 27, 54, 77, 84, 88]) {
    discVox(g, cx, ry, cz, ry >= 84 ? 2.85 : 2.3, ry >= 84 ? 2.85 : 2.3, ry === 88 ? silver : darkSilver, MAT.METAL);
    if (ry === 27 || ry === 77) {
      setVox(g, cx + 2, ry, cz, frostGlow, MAT.EMISSIVE);
      setVox(g, cx - 2, ry, cz, frostGlow, MAT.EMISSIVE);
      setVox(g, cx, ry, cz + 2, frostGlow, MAT.EMISSIVE);
      setVox(g, cx, ry, cz - 2, frostGlow, MAT.EMISSIVE);
    }
  }

  // Dual frost-silk and navy-leather two-handed grips
  sculptWrappedGrip(g, cx, cz, 37, 51, 2.15, {
    baseHex: 0x26384d,
    wrapHex: 0x7ab8de,
    bandHex: 0x162230,
    ferruleHex: 0xbcc8d6,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.SILK,
    ferruleMat: MAT.METAL,
    wrapPitch: 3.1,
  });
  sculptWrappedGrip(g, cx, cz, 61, 74, 2.2, {
    baseHex: 0x26384d,
    wrapHex: 0x7ab8de,
    bandHex: 0x162230,
    ferruleHex: 0xbcc8d6,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.SILK,
    ferruleMat: MAT.METAL,
    wrapPitch: 3.1,
  });

  // Ornate tri-symmetric silver cryo-calyx shoulder cradle (y = 87..96)
  for (let y = 87; y <= 93; y += 1) {
    const t = (y - 87) / 6;
    discVox(g, cx, y, cz, 2.6 + t * 3.1, 2.6 + t * 3.1, y % 2 === 0 ? silver : darkSilver, MAT.METAL);
  }
  // Three sweeping silver talon prongs cradling the glacier prism at 120 deg intervals
  for (let i = 0; i < 3; i += 1) {
    const ang = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const dx = Math.cos(ang);
    const dz = Math.sin(ang);
    sculptTaperedTube(
      g,
      [
        { x: cx + dx * 3.0, y: 90, z: cz + dz * 3.0, r: 1.55 },
        { x: cx + dx * 8.2, y: 95, z: cz + dz * 8.2, r: 1.25 },
        { x: cx + dx * 10.6, y: 103, z: cz + dz * 10.6, r: 0.95 },
        { x: cx + dx * 9.0, y: 111, z: cz + dz * 9.0, r: 0.68 },
      ],
      (gt, x, y, z) => (gt > 0.72 ? 0xe0eeff : silver(x, y, z)),
      MAT.METAL
    );
    // Strut connecting each silver prong solidly into its adjacent glacier side-facet
    lineVox(
      g,
      [Math.round(cx + dx * 8.4), 96, Math.round(cz + dz * 8.4)],
      [Math.round(cx + dx * 4.2), 96, Math.round(cz + dz * 4.2)],
      silver(cx, 96, cz),
      MAT.METAL
    );
    // Flanking canted glacier prism side-shard nested directly atop each prong root!
    sculptTaperedTube(
      g,
      [
        { x: cx + dx * 2.5, y: 92, z: cz + dz * 2.5, r: 2.45 },
        { x: cx + dx * 5.2, y: 101, z: cz + dz * 5.2, r: 2.6 },
        { x: cx + dx * 6.5, y: 109, z: cz + dz * 6.5, r: 1.7 },
        { x: cx + dx * 7.2, y: 115, z: cz + dz * 7.2, r: 0.78 },
      ],
      (gt, x, y, z) => (gt > 0.45 && gt < 0.78 ? frostGlow : iceDeep(x, y, z)),
      (_gt) => MAT.ICE
    );
  }

  // Silver snowflake halo band seated tightly around the prism calyx waist (y = 96)
  ring6(g, cx, 96, cz, 8.0, [1, 0, 0], [0, 0, 1], (_a, x, y, z) => silver(x, y, z), MAT.METAL, 0.72, 42);

  // Towering central tri-faceted translucent glacier-ice prism (y = 91..121)
  sculptCrystalSpire(g, cx, 91, cz, 30, 5.2, 5.2, iceOuter, MAT.ICE, frostCore, 0.34, 1.9);
  // Crisp glass highlight edges along cardinal prism ridges
  for (let y = 96; y <= 116; y += 2) {
    const t = (y - 91) / 30;
    const prof = t <= 0.34 ? 0.25 + 0.75 * (t / 0.34) : 1.0 - (t - 0.34) / 0.66;
    const r = Math.max(1, Math.round(5.0 * prof));
    setVox(g, cx + r, y, cz, 0xe8fbff, MAT.QUARTZ);
    setVox(g, cx - r, y, cz, 0xe8fbff, MAT.QUARTZ);
    setVox(g, cx, y, cz + r, 0xe8fbff, MAT.QUARTZ);
    setVox(g, cx, y, cz - r, 0xe8fbff, MAT.QUARTZ);
  }
  // Radiant cyan core crown tip at y = 121
  setVox(g, cx, 121, cz, frostCore, MAT.EMISSIVE);

  return {
    grid: g,
    gripVox: [cx, 44, cz],
    secondaryVox: [cx, 67, cz],
    tipVox: [cx, 121, cz],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 3. Lightning: Copperanvil Twin-Coil Tempest Staff
// ============================================================================
function tempestCopperCoilStaff(vs) {
  const g = createWeaponGrid(39, 122, 29, vs);
  const cx = 19;
  const cz = 14;
  const brass = pMetal(0xc9963c, 0.09);
  const copper = pMetal(0xc46b38, 0.11);
  const verdigris = pMetal(0x4f907a, 0.12);
  const iron = pMetal(0x424750, 0.12);
  const steel = pMetal(0xa8b4c4, 0.09);
  const walnut = pTimber(0x503320, 0.11);
  const porcelain = pGlaze(0xdbe3ea, 0.06);
  const stormGlow = 0x4ef6ff;
  const stormCore = 0xdffeff;

  // Grounded heavy octagonal iron grounding shoe & brass collar (y = 0..8)
  sculptPommel(g, cx, cz, 6, 3.1, 3.1, 0x424750, 0xc9963c, MAT.IRON, MAT.BRASS);
  boxVox(g, cx - 2, 0, cz - 2, cx + 2, 1, cz + 2, brass, MAT.BRASS);

  // Stout oiled walnut conduit shaft (y = 6..84) with dual copper busbars front/back
  cylY(g, cx, cz, 6, 84, 1.85, walnut, MAT.TIMBER);
  for (let y = 10; y <= 82; y += 1) {
    setVox(g, cx, y, cz + 2, copper(cx, y, cz + 2), MAT.BRASS);
    setVox(g, cx, y, cz - 2, copper(cx, y, cz - 2), MAT.BRASS);
  }
  for (const ry of [18, 32, 52, 74, 80]) {
    discVox(g, cx, ry, cz, 2.5, 2.5, iron, MAT.IRON);
  }

  // Dual leather-insulated artisan grips (y = 35..49 & y = 57..70)
  sculptWrappedGrip(g, cx, cz, 35, 49, 2.25, {
    baseHex: 0x3b2619,
    wrapHex: 0x8f562e,
    bandHex: 0x24160e,
    ferruleHex: 0xc9963c,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.0,
  });
  sculptWrappedGrip(g, cx, cz, 57, 70, 2.25, {
    baseHex: 0x3b2619,
    wrapHex: 0x8f562e,
    bandHex: 0x24160e,
    ferruleHex: 0xc9963c,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.0,
  });

  // Broad riveted Copperanvil brass-and-iron manifold yoke (y = 82..88) with stout Z-depth
  boxVox(g, cx - 12, 84, cz - 4, cx + 12, 87, cz + 4, iron, MAT.IRON);
  boxVox(g, cx - 13, 85, cz - 3, cx + 13, 86, cz + 3, brass, MAT.BRASS);
  // Decorative rivets along yoke cheeks
  for (const rx of [-10, -6, 6, 10]) {
    setVox(g, cx + rx, 86, cz + 4, brass(cx + rx, 86, cz + 4), MAT.BRASS);
    setVox(g, cx + rx, 86, cz - 4, brass(cx + rx, 86, cz - 4), MAT.BRASS);
  }

  // Central glazed porcelain insulator column with 3 corrugated flared sheds (y = 87..102)
  cylY(g, cx, cz, 87, 103, 2.0, porcelain, MAT.GLAZE);
  for (const sy of [90, 94, 98]) {
    discVox(g, cx, sy, cz, 4.3, 4.3, porcelain, MAT.GLAZE);
    discVox(g, cx, sy + 1, cz, 3.4, 3.4, iron, MAT.IRON);
  }

  // Upper brass capacitor cross-arm yoke (y = 102..105) with sturdy side profile
  boxVox(g, cx - 12, 102, cz - 3, cx + 12, 104, cz + 3, brass, MAT.BRASS);
  boxVox(g, cx - 4, 102, cz - 4, cx + 4, 105, cz + 4, iron, MAT.IRON);

  // Twin vertical riveted copper-coil inductors on -X and +X (x = cx ± 9, y = 86..103)
  for (const side of [-1, 1]) {
    const lx = cx + side * 9;
    // Heavy iron coil spindle core joining bottom & top yokes solidly
    cylY(g, lx, cz, 85, 104, 1.5, iron, MAT.IRON);
    // 5 crisp stacked copper torus coil windings with verdigris accents
    for (let k = 0; k < 5; k += 1) {
      const cy = 88 + k * 3;
      const coilCol = k === 2 ? (_a, x, y, z) => mixShade(copper(x, y, z), verdigris(x, y, z), 0.32) : copper;
      ring6(g, lx, cy, cz, 3.6, [1, 0, 0], [0, 0, 1], coilCol, MAT.BRASS, 0.92, 32);
    }
    // Glowing cyan bus-arc conduit linking inner coil midpoint into insulator collar
    lineVox(g, [lx - side * 3, 95, cz], [cx + side * 3, 95, cz], stormGlow, MAT.EMISSIVE);
    // Outer brass tie-rod stabilizer bar linking bottom and top end-caps
    cylY(g, lx + side * 4, cz, 86, 103, 0.78, brass, MAT.BRASS);
    lineVox(g, [lx, 86, cz], [lx + side * 4, 86, cz], brass(lx, 86, cz), MAT.BRASS);
    lineVox(g, [lx, 103, cz], [lx + side * 4, 103, cz], brass(lx, 103, cz), MAT.BRASS);
    // Riveted brass mounting cuff at electrode base
    boxVox(g, lx - 2, 103, cz - 2, lx + 2, 106, cz + 2, iron, MAT.IRON);
    // Sweeping upper spark-horn electrode arching gracefully over central crystal
    sculptTaperedTube(
      g,
      [
        { x: lx, y: 104, z: cz, r: 1.38 },
        { x: cx + side * 11.5, y: 109, z: cz, r: 1.1 },
        { x: cx + side * 9.5, y: 115, z: cz, r: 0.88 },
        { x: cx + side * 4.2, y: 117, z: cz, r: 0.68 },
      ],
      (gt, x, y, z) => (gt > 0.75 ? steel(x, y, z) : brass(x, y, z)),
      MAT.BRASS
    );
    // Faint glowing cyan arc discharge node facing central crystal (attached to electrode tip)
    setVox(g, cx + side * 3, 117, cz, stormGlow, MAT.EMISSIVE);
  }

  // Central glowing cyan storm-crystal insulator capacitor (y = 104..119)
  sculptCrystalSpire(
    g,
    cx,
    104,
    cz,
    14,
    3.9,
    3.9,
    (x, y, z) => mixShade(0x1b96c4, 0x86f2ff, 0.4 + 0.4 * Math.sin(y * 0.5 + x * 0.3)),
    MAT.QUARTZ,
    stormCore,
    0.38,
    1.8
  );
  // Crisp cyan arc ring around base & sharp brass lightning-rod tip peaking at y = 120
  ring6(g, cx, 105, cz, 4.4, [1, 0, 0], [0, 0, 1], stormGlow, MAT.EMISSIVE, 0.6, 28);
  cylY(g, cx, cz, 117, 120, 0.7, steel, MAT.STEEL);
  setVox(g, cx, 120, cz, stormCore, MAT.EMISSIVE);

  return {
    grid: g,
    gripVox: [cx, 42, cz],
    secondaryVox: [cx, 63, cz],
    tipVox: [cx, 120, cz],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 4. Arcane: Astral Monastery Orrery Astrolabe Scepter
// ============================================================================
function astralOrreryScepter(vs) {
  const g = createWeaponGrid(35, 78, 35, vs);
  const cx = 17;
  const cz = 17;
  const gold = pMetal(0xd4a442, 0.08);
  const bronze = pMetal(0x9a7330, 0.11);
  const silver = pMetal(0xc4d0e0, 0.08);
  const midnightWood = pTimber(0x1e2540, 0.11);
  const sapphireOuter = (x, y, z) => mixShade(0x1c46a8, 0x4b8eff, 0.5 + 0.5 * Math.sin(y * 0.5 + x * 0.4 + z * 0.4));
  const starCore = 0x99dcff;
  const starBright = 0xe8f7ff;

  // Grounded gilt-brass plumb-bob star pommel (y = 0..7)
  sculptPommel(g, cx, cz, 6, 2.8, 2.8, 0xd4a442, 0x9a7330, MAT.BRASS, MAT.BRASS);
  setVox(g, cx, 3, cz + 2, starCore, MAT.EMISSIVE);
  setVox(g, cx, 3, cz - 2, starCore, MAT.EMISSIVE);
  setVox(g, cx + 2, 3, cz, starCore, MAT.EMISSIVE);
  setVox(g, cx - 2, 3, cz, starCore, MAT.EMISSIVE);

  // Midnight-blue lacquered shaft & crossed silk/silver grip (y = 6..38)
  cylY(g, cx, cz, 6, 38, (t) => 1.5 + Math.pow(t, 1.5) * 0.45, midnightWood, MAT.TIMBER);
  sculptWrappedGrip(g, cx, cz, 11, 25, 1.95, {
    baseHex: 0x202747,
    wrapHex: 0x9cb4e0,
    bandHex: 0x10142a,
    ferruleHex: 0xd4a442,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.SILK,
    ferruleMat: MAT.BRASS,
    wrapPitch: 2.8,
    midBand: true,
  });
  for (const ry of [29, 34, 37]) {
    discVox(g, cx, ry, cz, ry === 37 ? 3.2 : 2.35, ry === 37 ? 3.2 : 2.35, ry === 34 ? silver : gold, ry === 34 ? MAT.METAL : MAT.BRASS);
  }

  // Flared lotus-brass celestial cradle cup supporting the outer armillary meridian (y = 37..43)
  for (let y = 37; y <= 41; y += 1) {
    const t = (y - 37) / 4;
    discVox(g, cx, y, cz, 2.5 + t * 3.1, 2.5 + t * 3.1, gold, MAT.BRASS);
  }
  const oryY = 54;

  // Vertical forged-silver celestial polar axis spindle running right through cradle -> star-sphere -> finial
  cylY(g, cx, cz, 40, 74, 0.72, silver, MAT.METAL);

  // Ring 1 (Outer Meridian, XY plane, r = 12) solidly seated in cradle at y = 42 and crowned at y = 66
  ring6(
    g,
    cx,
    oryY,
    cz,
    12.0,
    [1, 0, 0],
    [0, 1, 0],
    (a, x, y, z) => (Math.cos(a * 12) > 0.65 ? bronze(x, y, z) : gold(x, y, z)),
    MAT.BRASS,
    0.98,
    60
  );

  // Ring 2 (Equatorial Ecliptic, XZ plane, r = 10.2) bolted directly into meridian at ±X & ±Z support lugs
  ring6(
    g,
    cx,
    oryY,
    cz,
    10.2,
    [1, 0, 0],
    [0, 0, 1],
    (a, x, y, z) => (Math.sin(a * 8) > 0.5 ? silver(x, y, z) : gold(x, y, z)),
    MAT.BRASS,
    0.88,
    56
  );
  // Rigid bridge struts locking ecliptic ring directly into meridian ring at ±X
  lineVox(g, [cx - 12, oryY, cz], [cx - 10, oryY, cz], gold(cx - 11, oryY, cz), MAT.BRASS);
  lineVox(g, [cx + 10, oryY, cz], [cx + 12, oryY, cz], gold(cx + 11, oryY, cz), MAT.BRASS);
  // Tiny brass planetoid orb mounted directly on equatorial ring (+Z) and sapphire bead (-Z)
  ellipsoidVox(g, cx, oryY, cz + 10.2, 1.55, 1.55, 1.55, gold, MAT.BRASS);
  ellipsoidVox(g, cx, oryY, cz - 10.2, 1.45, 1.45, 1.45, sapphireOuter, MAT.QUARTZ);

  // Ring 3 (Inclined Zodiacal Astrolabe, tilted YZ plane, r = 8.4) fused cleanly into polar spindle & ecliptic
  const tilt = 0.52;
  ring6(
    g,
    cx,
    oryY,
    cz,
    8.4,
    [0, Math.cos(tilt), Math.sin(tilt)],
    [Math.sin(tilt), 0, Math.cos(tilt)],
    (_a, x, y, z) => mixShade(silver(x, y, z), gold(x, y, z), 0.35),
    MAT.METAL,
    0.78,
    52
  );
  // Two crisp horizontal silver cross-struts anchoring inner zodiac ring to the central axis spindle
  lineVox(g, [cx - 8, oryY, cz], [cx + 8, oryY, cz], silver(cx, oryY, cz), MAT.METAL);
  lineVox(g, [cx, oryY, cz - 10], [cx, oryY, cz + 10], silver(cx, oryY, cz), MAT.METAL);

  // Central glowing sapphire star-sphere (r = 4.1, richer translucent sapphire shell + blazing star core)
  for (let y = oryY - 4; y <= oryY + 4; y += 1) {
    for (let z = cz - 4; z <= cz + 4; z += 1) {
      for (let x = cx - 4; x <= cx + 4; x += 1) {
        const d = Math.hypot(x - cx, y - oryY, z - cz);
        if (d > 4.1) continue;
        if (d <= 2.35) {
          setVox(g, x, y, z, starBright, MAT.EMISSIVE);
        } else if (d <= 3.3) {
          setVox(g, x, y, z, 0x4fb8ff, MAT.EMISSIVE);
        } else {
          setVox(g, x, y, z, sapphireOuter(x, y, z), MAT.QUARTZ);
        }
      }
    }
  }

  // North-pole crescent moon cradling a blazing sapphire-white star finial (y = 66..76)
  discVox(g, cx, 66, cz, 2.6, 2.6, gold, MAT.BRASS);
  cylY(g, cx, cz, 66, 68, 1.4, gold, MAT.BRASS);
  sculptTaperedTube(
    g,
    [
      { x: cx - 4.0, y: 74, z: cz, r: 0.72 },
      { x: cx - 3.6, y: 70, z: cz, r: 1.0 },
      { x: cx, y: 68, z: cz, r: 1.15 },
      { x: cx + 3.6, y: 70, z: cz, r: 1.0 },
      { x: cx + 4.0, y: 74, z: cz, r: 0.72 },
    ],
    (_gt, x, y, z) => gold(x, y, z),
    MAT.BRASS
  );
  // Floating-look star pinned solidly to crescent belly via vertical silver wire
  cylY(g, cx, cz, 68, 72, 0.55, silver, MAT.METAL);
  ellipsoidVox(g, cx, 72.5, cz, 1.65, 1.65, 1.65, 0x4fb8ff, MAT.EMISSIVE);
  setVox(g, cx, 72.5, cz, starBright, MAT.EMISSIVE);
  setVox(g, cx, 74, cz, starBright, MAT.EMISSIVE);

  return {
    grid: g,
    gripVox: [cx, 18, cz],
    tipVox: [cx, 75, cz],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 5. Shadow: Void-Obsidian Filigree Shadow Wand
// ============================================================================
function voidObsidianWand(vs) {
  const g = createWeaponGrid(31, 72, 31, vs);
  const cx = 15;
  const cz = 15;
  const obsidian = pGlaze(0x1f182a, 0.10);
  const obsEdge = (x, y, z) => mixShade(0x3a2c54, 0x624d85, ((x + y + z) & 1) * 0.3);
  const slate = pStone(0x282433, 0.11);
  const silver = pMetal(0xbec6d6, 0.09);
  const darkIron = pMetal(0x33303d, 0.12);
  const voidMid = 0xa238ff;
  const voidCore = 0xe8b4ff;

  // Grounded obsidian spike-pommel caged in wrought-silver claw ferrule (y = 0..7)
  sculptPommel(g, cx, cz, 5, 2.3, 2.3, 0x33303d, 0xbec6d6, MAT.IRON, MAT.METAL);
  setVox(g, cx, 2, cz + 2, voidMid, MAT.EMISSIVE);
  setVox(g, cx, 2, cz - 2, voidMid, MAT.EMISSIVE);

  // Fluted obsidian & dark-slate wand shaft wrapped in plum silk (y = 5..36)
  cylY(g, cx, cz, 5, 36, (t) => 1.5 + Math.pow(t, 1.7) * 0.45, slate, MAT.STONE);
  sculptWrappedGrip(g, cx, cz, 10, 23, 1.9, {
    baseHex: 0x261a36,
    wrapHex: 0x683c8f,
    bandHex: 0x160d21,
    ferruleHex: 0xbec6d6,
    baseMat: MAT.SILK,
    wrapMat: MAT.SILK,
    ferruleMat: MAT.METAL,
    wrapPitch: 2.7,
    midBand: true,
  });
  for (const ry of [28, 33, 36]) {
    discVox(g, cx, ry, cz, ry === 36 ? 3.2 : 2.3, ry === 36 ? 3.2 : 2.3, silver, MAT.METAL);
  }

  // Wrought-silver filigree neck spider-calyx supporting the obsidian shard crown (y = 35..41)
  const shardAngles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
  for (const ang of shardAngles) {
    const dx = Math.cos(ang);
    const dz = Math.sin(ang);
    const tipH = ang === 0 ? 69 : 65;
    // Tall faceted razor obsidian shard blade sweeping gracefully outward then converging inward
    sculptTaperedTube(
      g,
      [
        { x: cx + dx * 2.2, y: 36, z: cz + dz * 2.2, r: 1.55 },
        { x: cx + dx * 6.5, y: 42, z: cz + dz * 6.5, r: 1.85 },
        { x: cx + dx * 8.4, y: 50, z: cz + dz * 8.4, r: 1.95 },
        { x: cx + dx * 6.2, y: 59, z: cz + dz * 6.2, r: 1.45 },
        { x: cx + dx * 3.0, y: tipH, z: cz + dz * 3.0, r: 0.72 },
      ],
      (gt, x, y, z) => (gt > 0.75 || ((Math.round(x) + Math.round(z)) & 1) === 0 ? obsidian(x, y, z) : obsEdge(x, y, z)),
      MAT.GLAZE
    );
    // Razor-sharp side obsidian fin thorn jutting outward at mid-belly
    sculptTaperedTube(
      g,
      [
        { x: cx + dx * 8.2, y: 48, z: cz + dz * 8.2, r: 1.15 },
        { x: cx + dx * 11.2, y: 54, z: cz + dz * 11.2, r: 0.65 },
      ],
      (_gt, x, y, z) => obsEdge(x, y, z),
      MAT.GLAZE
    );
    // Wrought-silver radial spiderweb anchor-spokes locking central void-core cleanly to every shard
    lineVox(
      g,
      [Math.round(cx + dx * 7.8), 50, Math.round(cz + dz * 7.8)],
      [cx, 50, cz],
      silver(cx, 50, cz),
      MAT.METAL
    );
    lineVox(
      g,
      [Math.round(cx + dx * 6.0), 43, Math.round(cz + dz * 6.0)],
      [cx, 46, cz],
      silver(cx, 45, cz),
      MAT.METAL
    );
    lineVox(
      g,
      [Math.round(cx + dx * 5.8), 57, Math.round(cz + dz * 5.8)],
      [cx, 54, cz],
      silver(cx, 55, cz),
      MAT.METAL
    );
  }

  // Concentric wrought-silver spiderweb filigree rings lacing around the 3 obsidian shards!
  ring6(g, cx, 43, cz, 6.2, [1, 0, 0], [0, 0, 1], (_a, x, y, z) => silver(x, y, z), MAT.METAL, 0.55, 40);
  ring6(g, cx, 50, cz, 8.2, [1, 0, 0], [0, 0, 1], (_a, x, y, z) => silver(x, y, z), MAT.METAL, 0.58, 44);
  ring6(g, cx, 58, cz, 6.1, [1, 0, 0], [0, 0, 1], (_a, x, y, z) => silver(x, y, z), MAT.METAL, 0.55, 40);

  // Solid obsidian central core spire pinning the glowing violet orb down into the neck
  cylY(g, cx, cz, 36, 46, 1.0, darkIron, MAT.IRON);

  // Glowing violet void-core diamond suspended inside the spiderweb cage (y = 45..56)
  sculptCrystalSpire(
    g,
    cx,
    45,
    cz,
    11,
    3.6,
    3.6,
    (x, y, z) => mixShade(0x6b20c4, voidMid, 0.45 + 0.35 * Math.sin(y * 0.7 + x * 0.4 + z * 0.3)),
    MAT.QUARTZ,
    voidCore,
    0.5,
    1.8
  );

  // Dark silver crown needle rising past main obsidian shard peak to y = 70
  setVox(g, cx + 3, 69, cz, voidCore, MAT.EMISSIVE);
  setVox(g, cx + 3, 68, cz, voidMid, MAT.EMISSIVE);

  return {
    grid: g,
    gripVox: [cx, 16, cz],
    tipVox: [cx + 3, 69, cz],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 6. Nature: Emerald Briar-Heart Living Oak Staff
// ============================================================================
function emeraldBriarHeartStaff(vs) {
  const g = createWeaponGrid(37, 124, 33, vs);
  const cx = 18;
  const cz = 16;
  const oakBark = pTimber(0x5a4128, 0.13);
  const heartwood = pTimber(0x8c6e46, 0.11);
  const stone = pStone(0x5d6459, 0.12);
  const brass = pMetal(0xb89342, 0.10);
  const leaf = foliageColor(0x2d7a3c, 0x5cc462);
  const moss = foliageColor(0x418c44, 0x82d86e);
  const jadeOuter = (x, y, z, t) => mixShade(0x13804e, 0x3ed98a, 0.35 + t * 0.45 + ((x + z) & 1) * 0.12);
  const emeraldCore = 0x8cffbe;

  // Triple splayed living-oak root buttresses clutching a mossy stone knuckle grounded at y = 0
  ellipsoidVox(g, cx, 2.5, cz, 2.7, 2.5, 2.7, stone, MAT.STONE);
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2;
    const dx = Math.cos(a);
    const dz = Math.sin(a);
    sculptTaperedTube(
      g,
      [
        { x: cx + dx * 3.6, y: 0, z: cz + dz * 3.6, r: 1.35 },
        { x: cx + dx * 2.5, y: 4, z: cz + dz * 2.5, r: 1.45 },
        { x: cx, y: 9, z: cz, r: 1.8 },
      ],
      (_gt, x, y, z) => oakBark(x, y, z),
      MAT.TIMBER
    );
  }
  discVox(g, cx, 1, cz, 2.6, 2.6, moss, MAT_FOLIAGE);

  // Double-helix intertwined living-oak root stave (y = 8..88)
  const strandA = [];
  const strandB = [];
  for (let y = 8; y <= 88; y += 4) {
    const t = (y - 8) / 80;
    const ang = t * Math.PI * 5.0;
    const sep = 1.65 + Math.sin(t * Math.PI * 3) * 0.45;
    strandA.push({ x: cx + Math.cos(ang) * sep, y, z: cz + Math.sin(ang) * sep, r: 1.38 });
    strandB.push({ x: cx - Math.cos(ang) * sep, y, z: cz - Math.sin(ang) * sep, r: 1.38 });
  }
  sculptTaperedTube(g, strandA, (_gt, x, y, z) => oakBark(x, y, z), MAT.TIMBER);
  sculptTaperedTube(g, strandB, (_gt, x, y, z) => heartwood(x, y, z), MAT.TIMBER);

  // Solid inner core spine keeping twisted grips sturdy
  cylY(g, cx, cz, 33, 73, 1.4, oakBark, MAT.TIMBER);
  sculptWrappedGrip(g, cx, cz, 36, 49, 2.25, {
    baseHex: 0x3b3123,
    wrapHex: 0x5c8044,
    bandHex: 0x221b14,
    ferruleHex: 0xb89342,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.1,
  });
  sculptWrappedGrip(g, cx, cz, 58, 71, 2.25, {
    baseHex: 0x3b3123,
    wrapHex: 0x5c8044,
    bandHex: 0x221b14,
    ferruleHex: 0xb89342,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.1,
  });

  // Brass leaf-clasp collar gathering the roots beneath the briar heart-cage (y = 85..89)
  discVox(g, cx, 86, cz, 3.3, 3.3, brass, MAT.BRASS);
  discVox(g, cx, 88, cz, 3.8, 3.8, oakBark, MAT.TIMBER);

  // Four braided twisted briar-arch ribs forming a cathedral heart-cage (y = 88..118)
  for (let i = 0; i < 4; i += 1) {
    const baseAng = (i / 4) * Math.PI * 2;
    const ribPts = [
      { x: cx + Math.cos(baseAng) * 2.5, y: 88, z: cz + Math.sin(baseAng) * 2.5, r: 1.55 },
      { x: cx + Math.cos(baseAng + 0.25) * 9.0, y: 94, z: cz + Math.sin(baseAng + 0.25) * 8.2, r: 1.45 },
      { x: cx + Math.cos(baseAng + 0.45) * 11.4, y: 103, z: cz + Math.sin(baseAng + 0.45) * 10.0, r: 1.25 },
      { x: cx + Math.cos(baseAng + 0.25) * 7.6, y: 112, z: cz + Math.sin(baseAng + 0.25) * 6.8, r: 1.05 },
      { x: cx + Math.cos(baseAng) * 1.4, y: 117, z: cz + Math.sin(baseAng) * 1.4, r: 0.9 },
    ];
    sculptTaperedTube(
      g,
      ribPts,
      (gt, x, y, z) => (gt > 0.6 ? heartwood(x, y, z) : oakBark(x, y, z)),
      MAT.TIMBER
    );
    // Outward sprouting thorny oak antler horn off upper shoulder
    const sa = baseAng + 0.35;
    sculptTaperedTube(
      g,
      [
        { x: cx + Math.cos(sa) * 10.6, y: 105, z: cz + Math.sin(sa) * 9.4, r: 0.9 },
        { x: cx + Math.cos(sa) * 13.8, y: 111, z: cz + Math.sin(sa) * 12.2, r: 0.55 },
      ],
      (_gt, x, y, z) => (x + y) % 3 === 0 ? moss(x, y, z) : heartwood(x, y, z),
      MAT.TIMBER
    );
    // Living briar pin anchoring emerald crystal waist to every cage rib
    lineVox(
      g,
      [Math.round(cx + Math.cos(baseAng + 0.45) * 10.5), 102, Math.round(cz + Math.sin(baseAng + 0.45) * 9.2)],
      [cx, 102, cz],
      heartwood(cx, 102, cz),
      MAT.TIMBER
    );
    // Lush emerald leaf buds clustered along outer ribs
    ellipsoidVox(g, cx + Math.cos(sa) * 11.2, 103, cz + Math.sin(sa) * 9.6, 2.2, 1.8, 2.0, leaf, MAT_FOLIAGE);
    ellipsoidVox(g, cx + Math.cos(baseAng + 0.15) * 6.5, 113, cz + Math.sin(baseAng + 0.15) * 5.8, 1.9, 1.5, 1.8, moss, MAT_FOLIAGE);
  }

  // Solid mossy calyx pedestal supporting the emerald dew-crystal from below
  cylY(g, cx, cz, 88, 95, 1.9, oakBark, MAT.TIMBER);

  // Radiant faceted emerald dew-crystal heart (y = 93..113)
  sculptCrystalSpire(g, cx, 93, cz, 20, 4.8, 4.5, jadeOuter, MAT.QUARTZ, emeraldCore, 0.36, 2.1);

  // Blooming sunlit leaf crest finial rising above top rib knot (y = 117..122)
  ellipsoidVox(g, cx, 118, cz, 3.0, 2.2, 3.0, leaf, MAT_FOLIAGE);
  cylY(g, cx, cz, 117, 122, (t) => 1.8 * (1 - t * 0.6), moss, MAT_FOLIAGE);
  setVox(g, cx, 122, cz, emeraldCore, MAT.EMISSIVE);

  return {
    grid: g,
    gripVox: [cx, 42, cz],
    secondaryVox: [cx, 64, cz],
    tipVox: [cx, 122, cz],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 7. Holy: Morningstar Dawn-Sunburst Scepter Mace
// ============================================================================
function dawnSunburstScepterMace(vs) {
  const g = createWeaponGrid(35, 82, 35, vs);
  const cx = 17;
  const cz = 17;
  const gold = pMetal(0xd9a638, 0.08);
  const goldBright = 0xf6d86e;
  const goldDark = pMetal(0x9a6d20, 0.10);
  const steel = pMetal(0xbcc6d4, 0.08);
  const ivory = pBone(0xede6d5, 0.07);
  const amberGlass = (x, y, z) => mixShade(0xd98518, 0xffd04a, 0.5 + 0.5 * Math.sin(y * 0.6 + x * 0.3));
  const holyCore = 0xfff3a8;
  const holyMid = 0xffbc2e;

  // Grounded gilt-bronze & alabaster faceted counterweight pommel (y = 0..9)
  sculptPommel(g, cx, cz, 7, 3.4, 3.4, 0xd9a638, 0x9a6d20, MAT.BRASS, MAT.BRASS);
  discVox(g, cx, 4, cz, 3.9, 3.9, ivory, MAT.BONE);
  setVox(g, cx, 4, cz + 4, holyMid, MAT.EMISSIVE);
  setVox(g, cx, 4, cz - 4, holyMid, MAT.EMISSIVE);
  setVox(g, cx + 4, 4, cz, holyMid, MAT.EMISSIVE);
  setVox(g, cx - 4, 4, cz, holyMid, MAT.EMISSIVE);

  // Fluted silvered-steel & gilt haft with ornate rondel guard (y = 7..48)
  cylY(g, cx, cz, 7, 48, (t) => 1.85 + Math.pow(t, 1.8) * 0.55, steel, MAT.STEEL);
  // Clerical crimson-leather & ivory-silk wrapped grip (y = 10..25)
  sculptWrappedGrip(g, cx, cz, 10, 25, 2.25, {
    baseHex: 0x7c1f24,
    wrapHex: 0xe6dbc4,
    bandHex: 0x451013,
    ferruleHex: 0xd9a638,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.SILK,
    ferruleMat: MAT.BRASS,
    wrapPitch: 2.8,
  });
  // Gilded sun-disc rondel handguard (y = 26..29)
  discVox(g, cx, 26, cz, 4.9, 4.9, goldDark, MAT.BRASS);
  discVox(g, cx, 27, cz, 5.4, 5.4, gold, MAT.BRASS);
  discVox(g, cx, 28, cz, 4.7, 4.7, ivory, MAT.BONE);

  // Raised gilded collar rings climbing toward mace chalice head
  for (const ry of [35, 41, 46]) {
    discVox(g, cx, ry, cz, ry === 46 ? 4.2 : 2.9, ry === 46 ? 4.2 : 2.9, gold, MAT.BRASS);
  }
  // Sculpted chalice crown pedestal (y = 46..51)
  for (let y = 46; y <= 51; y += 1) {
    const t = (y - 46) / 5;
    discVox(g, cx, y, cz, 3.8 + t * 2.2, 3.8 + t * 2.2, y === 50 ? goldBright : gold, MAT.BRASS);
  }

  // Split steel-and-gold core spindles framing the hollow sunlit reliquary cage (open center y=56..66!)
  cylY(g, cx, cz, 50, 56, 1.4, steel, MAT.STEEL);
  cylY(g, cx, cz, 66, 74, 1.4, steel, MAT.STEEL);

  // Six radiating gilded sunburst armor-piercing flanges (every 60 deg, y = 50..73)
  for (let f = 0; f < 6; f += 1) {
    const ang = (f / 6) * Math.PI * 2;
    const dx = Math.cos(ang);
    const dz = Math.sin(ang);
    for (let y = 50; y <= 72; y += 1) {
      const t = (y - 50) / 22;
      // Bold Gothic flame-ray flange silhouette flaring wide near y = 62..64
      const reach = 4.6 + Math.sin(t * Math.PI * 0.94) * 8.4 + (y === 62 || y === 63 ? 1.8 : 0);
      const steps = Math.ceil(reach);
      let prevPt = null;
      for (let r = 4; r <= steps; r += 1) {
        const fx = cx + dx * r;
        const fz = cz + dz * r;
        const ix = Math.round(fx);
        const iz = Math.round(fz);
        const isEdge = r >= steps - 1.2;
        const isCutout = t > 0.22 && t < 0.74 && r >= 4.0 && r <= reach - 3.3;
        if (isCutout) {
          prevPt = null;
          continue; // Airy cathedral sunburst piercing revealing the glowing golden relic orb!
        }
        const mat = isEdge ? MAT.STEEL : MAT.BRASS;
        const col = isEdge ? steel(ix, y, iz) : r > steps - 2.6 ? goldBright : gold(ix, y, iz);
        if (prevPt) {
          // Bridge any diagonal XZ step so every flange voxel is strictly 6-connected
          if (ix !== prevPt[0] && iz !== prevPt[1]) {
            setVox(g, ix, y, prevPt[1], col, mat);
          }
        }
        setVox(g, ix, y, iz, col, mat);
        prevPt = [ix, iz];
        // Side bevel thickening along tangent axis near outer edge & root
        if (r <= 6 && (t <= 0.22 || t >= 0.74)) {
          const tx = -dz * 0.85;
          const tz = dx * 0.85;
          setVox(g, fx + tx, y, fz + tz, goldDark(fx, y, fz), MAT.BRASS);
          setVox(g, fx - tx, y, fz - tz, goldDark(fx, y, fz), MAT.BRASS);
        }
      }
      // Guarantee upper & lower inner edge rays bridge back to the central spindle
      if (t >= 0.74 || t <= 0.22) {
        lineVox(g, [cx, y, cz], [Math.round(cx + dx * Math.min(4, steps)), y, Math.round(cz + dz * Math.min(4, steps))], gold(cx, y, cz), MAT.BRASS);
      }
    }
    // Single slender brass pin linking each flange mid-waist straight into the glowing relic orb
    lineVox(
      g,
      [Math.round(cx + dx * 11.2), 62, Math.round(cz + dz * 11.2)],
      [Math.round(cx + dx * 4.5), 62, Math.round(cz + dz * 4.5)],
      goldBright,
      MAT.BRASS
    );
  }

  // Blazing golden relic sun-orb shining unobstructed inside the six-wing sunburst cage (y = 56..67)
  for (let y = 56; y <= 67; y += 1) {
    for (let z = cz - 5; z <= cz + 5; z += 1) {
      for (let x = cx - 5; x <= cx + 5; x += 1) {
        const d = Math.hypot(x - cx, (y - 61.5) * 0.9, z - cz);
        if (d > 4.65) continue;
        if (d <= 2.9) {
          setVox(g, x, y, z, holyCore, MAT.EMISSIVE);
        } else if (d <= 3.95) {
          setVox(g, x, y, z, holyMid, MAT.EMISSIVE);
        } else {
          setVox(g, x, y, z, amberGlass(x, y, z), MAT.QUARTZ);
        }
      }
    }
  }

  // Upper gilded crown cap & faceted helm-breaker dawn-star spike reaching y = 80
  discVox(g, cx, 71, cz, 4.2, 4.2, gold, MAT.BRASS);
  cylY(g, cx, cz, 72, 80, (t) => 2.5 * (1 - t * 0.72), (x, y, z, t) => (t > 0.45 ? steel(x, y, z) : gold(x, y, z)), (t) => (t > 0.45 ? MAT.STEEL : MAT.BRASS));
  setVox(g, cx, 80, cz, holyCore, MAT.EMISSIVE);

  return {
    grid: g,
    gripVox: [cx, 17, cz],
    tipVox: [cx, 80, cz],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

// ============================================================================
// 8. Earth/Blood: Runestone Basalt Bloodstone Greatstaff
// ============================================================================
function runestoneBasaltGreatstaff(vs) {
  const g = createWeaponGrid(35, 120, 31, vs);
  const cx = 17;
  const cz = 15;
  const basalt = pStone(0x32353d, 0.13);
  const basaltEdge = pStone(0x5b616e, 0.11);
  const iron = pMetal(0x42454c, 0.13);
  const brass = pMetal(0xb58638, 0.10);
  const bloodstone = (x, y, z, t) => mixShade(0x590f18, 0x9e2128, 0.35 + t * 0.45 + ((x + z) & 1) * 0.15);
  const runeGlow = 0xff4028;
  const runeCore = 0xff9b38;

  // Grounded heavy iron-shod basalt monolith plinth butt (y = 0..8)
  boxVox(g, cx - 3, 0, cz - 3, cx + 3, 2, cz + 3, iron, MAT.IRON);
  boxVox(g, cx - 3, 2, cz - 3, cx + 3, 6, cz + 3, basalt, MAT.STONE);
  boxVox(g, cx - 2, 6, cz - 2, cx + 2, 8, cz + 2, basaltEdge, MAT.BONE);
  setVox(g, cx, 4, cz + 3, runeGlow, MAT.EMISSIVE);
  setVox(g, cx, 4, cz - 3, runeGlow, MAT.EMISSIVE);

  // Heavy chamfered columnar basalt stave (y = 8..84) with carved glowing rune channels
  for (let y = 8; y <= 84; y += 1) {
    const t = (y - 8) / 76;
    const hw = t > 0.78 ? 3 : 2;
    for (let dz = -hw; dz <= hw; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (Math.abs(dx) === hw && Math.abs(dz) === hw && hw >= 2) continue; // Chamfered octagon column!
        const isBevel = Math.abs(dx) + Math.abs(dz) === hw * 2 - 1;
        setVox(g, cx + dx, y, cz + dz, isBevel ? basaltEdge(cx + dx, y, cz + dz) : basalt(cx + dx, y, cz + dz), isBevel ? MAT.BONE : MAT.STONE);
      }
    }
    // Glowing crimson-amber carved glyph notches along front/back spine
    if ((y >= 13 && y <= 31 && y % 5 === 0) || (y >= 73 && y <= 82 && y % 3 === 0)) {
      setVox(g, cx, y, cz + hw, runeGlow, MAT.EMISSIVE);
      setVox(g, cx, y, cz - hw, runeGlow, MAT.EMISSIVE);
      if (y % 10 === 0 || y === 79) {
        setVox(g, cx + 1, y, cz + hw, runeCore, MAT.EMISSIVE);
        setVox(g, cx - 1, y, cz - hw, runeCore, MAT.EMISSIVE);
      }
    }
  }

  // Dual coarse oxblood-leather two-handed grips (y = 35..50 & y = 55..69)
  sculptWrappedGrip(g, cx, cz, 35, 50, 2.55, {
    baseHex: 0x451f1e,
    wrapHex: 0x7a342c,
    bandHex: 0x240f0f,
    ferruleHex: 0x42454c,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.IRON,
    wrapPitch: 3.1,
  });
  sculptWrappedGrip(g, cx, cz, 55, 69, 2.55, {
    baseHex: 0x451f1e,
    wrapHex: 0x7a342c,
    bandHex: 0x240f0f,
    ferruleHex: 0x42454c,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.IRON,
    wrapPitch: 3.1,
  });

  // Heavy forged-iron knuckle-rings with brass studs clamping the monolith shaft
  for (const ry of [18, 34, 52, 70, 81]) {
    const r = ry >= 70 ? 3.9 : 3.2;
    discVox(g, cx, ry, cz, r, r, iron, MAT.IRON);
    discVox(g, cx, ry + 1, cz, r - 0.3, r - 0.3, iron, MAT.IRON);
    for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const kx = Math.round(cx + ox * (r + 0.3));
      const kz = Math.round(cz + oz * (r + 0.3));
      lineVox(g, [cx, ry, cz], [kx, ry, kz], iron(kx, ry, kz), MAT.IRON);
      setVox(g, kx, ry, kz, brass(kx, ry, kz), MAT.BRASS);
      setVox(g, kx, ry + 1, kz, iron(kx, ry + 1, kz), MAT.IRON);
    }
  }

  // Stepped monolith shoulder pedestal flaring into twin split-obelisk basalt jaws (y = 82..90)
  boxVox(g, cx - 5, 83, cz - 4, cx + 5, 88, cz + 4, basalt, MAT.STONE);
  boxVox(g, cx - 7, 86, cz - 3, cx + 7, 90, cz + 3, iron, MAT.IRON);
  // Decorative carved ashlar face plates front & back
  boxVox(g, cx - 3, 84, cz - 5, cx + 3, 88, cz + 5, basaltEdge, MAT.BONE);
  setVox(g, cx, 86, cz + 5, runeCore, MAT.EMISSIVE);
  setVox(g, cx, 86, cz - 5, runeCore, MAT.EMISSIVE);

  // Twin imposing split-obelisk basalt monolith jaws flanking left (-X) and right (+X)
  for (const side of [-1, 1]) {
    const peakY = side === 1 ? 117 : 114;
    for (let y = 89; y <= peakY; y += 1) {
      const t = (y - 89) / (peakY - 89);
      const jx = cx + side * Math.round(7.5 + Math.sin(t * Math.PI * 0.85) * 3.8);
      const thickX = Math.max(1, Math.round(3.1 * (1 - t * 0.55)));
      const thickZ = Math.max(1, Math.round(3.5 * (1 - t * 0.45)));
      boxVox(g, jx - thickX, y, cz - thickZ, jx + thickX, y, cz + thickZ, (x, yy, z) => (Math.abs(z - cz) === thickZ ? basaltEdge(x, yy, z) : basalt(x, yy, z)), MAT.STONE);
      // Glowing carved rune notch along outer jaw spine
      if (y % 4 === 1 && t > 0.15 && t < 0.85) {
        setVox(g, jx + side * thickX, y, cz, runeGlow, MAT.EMISSIVE);
      }
    }
    // Rear iron knuckle-brace clamping jaw waist across back (-Z) leaving bloodstone crystal unobstructed!
    boxVox(
      g,
      Math.min(cx, cx + side * 12),
      98,
      cz - 4,
      Math.max(cx, cx + side * 12),
      100,
      cz - 2,
      iron,
      MAT.IRON
    );
    // Lateral iron claw clamping the outer jaw shoulder without crossing the front crystal face
    boxVox(
      g,
      Math.min(cx + side * 6, cx + side * 12),
      98,
      cz - 4,
      Math.max(cx + side * 6, cx + side * 12),
      100,
      cz + 4,
      iron,
      MAT.IRON
    );
    // Brass knuckle studs projecting outside the basalt jaw clamps
    setVox(g, cx + side * 13, 99, cz, brass(cx + side * 13, 99, cz), MAT.BRASS);
    setVox(g, cx + side * 13, 99, cz + 2, brass(cx + side * 13, 99, cz + 2), MAT.BRASS);
    setVox(g, cx + side * 13, 99, cz - 2, brass(cx + side * 13, 99, cz - 2), MAT.BRASS);
    // Upper iron retaining prong pinning the bloodstone shoulder
    lineVox(g, [cx + side * 10, 108, cz], [cx + side * 3, 106, cz], iron(cx, 107, cz), MAT.IRON);
  }

  // Heavy iron rear spine strap joining both jaws solidly across y = 92..94
  boxVox(g, cx - 9, 92, cz - 4, cx + 9, 94, cz - 2, iron, MAT.IRON);
  // Central basalt anchor wedge seating the bloodstone lozenge
  cylY(g, cx, cz, 89, 94, 2.2, basaltEdge, MAT.BONE);

  // Crimson-amber carved bloodstone focus crystal shining unobstructed between the split basalt jaws (y = 92..116)
  sculptCrystalSpire(g, cx, 92, cz, 24, 5.4, 4.8, bloodstone, MAT.GLAZE, runeCore, 0.40, 2.3);
  // Glowing crimson-amber vertical rune heart crack exposed cleanly down front/back bloodstone faces
  for (let y = 95; y <= 112; y += 1) {
    const t = (y - 92) / 24;
    const prof = t <= 0.40 ? 0.25 + 0.75 * (t / 0.40) : 1.0 - (t - 0.40) / 0.60;
    const surfZ = Math.max(1, Math.floor(4.8 * prof));
    const isCoreLine = y >= 99 && y <= 108;
    const col = isCoreLine ? (y % 2 === 0 ? runeCore : runeGlow) : runeGlow;
    setVox(g, cx, y, cz + surfZ, col, MAT.EMISSIVE);
    setVox(g, cx, y, cz - surfZ, col, MAT.EMISSIVE);
  }
  // Sharp amber-crimson tip capping bloodstone & towering jaw crest
  setVox(g, cx, 116, cz, runeCore, MAT.EMISSIVE);
  setVox(g, cx + 9, 117, cz, basaltEdge(cx + 9, 117, cz), MAT.BONE);

  return {
    grid: g,
    gripVox: [cx, 42, cz],
    secondaryVox: [cx, 62, cz],
    tipVox: [cx, 116, cz],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const ARCANE_FOCUS_BUILDERS = Object.freeze({
  arc_wep_pyroclasm_ember_wand: pyroclasmEmberWand,
  arc_wep_glacier_prism_staff: glacierPrismStaff,
  arc_wep_tempest_copper_coil_staff: tempestCopperCoilStaff,
  arc_wep_astral_orrery_scepter: astralOrreryScepter,
  arc_wep_void_obsidian_wand: voidObsidianWand,
  arc_wep_emerald_briar_heart_staff: emeraldBriarHeartStaff,
  arc_wep_dawn_sunburst_scepter_mace: dawnSunburstScepterMace,
  arc_wep_runestone_basalt_greatstaff: runestoneBasaltGreatstaff,
});
