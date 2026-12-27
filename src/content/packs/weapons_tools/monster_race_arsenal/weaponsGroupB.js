/**
 * @file src/content/packs/weapons_tools/monster_race_arsenal/weaponsGroupB.js
 * Craft-sculpted procedural voxel builders for Group B (13 weapons):
 *   - Skeleton / Sunken Bell Undead (3): corroded gladius, bellbronze halberd, crypt warden greatsword
 *   - Lizardfolk (2): reed-bone harpoon, obsidian macuahuitl
 *   - Ogre / Troll Brutes (2): ironbanded tree maul, mammoth rib greatclub
 *   - Drow Underdark Raiders (2): venom curved sabre, spidersilk hand crossbow
 *   - Cinder Abyss Cult (2): cinder ritual dagger, cracked crown censer staff
 *   - Black Sail Pirates (2): boarding cutlass, barnacle buckler
 */

import {
  MAT,
  boxVox,
  clearBoxVox,
  createWeaponGrid,
  cylY,
  darken,
  discVox,
  ellipsoidVox,
  lineVox,
  mixShade,
  pBone,
  pEndgrain,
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
} from './sculptHelpers.js';

function skeletonGladius(vs) {
  const g = createWeaponGrid(23, 76, 13, vs);
  const cx = 11;
  const cz = 6;
  const bronze = pMetal(0x8a7444, 0.12);
  const verdigris = pMetal(0x4b8772, 0.14);
  const iron = pMetal(0x52524f, 0.13);
  const steel = pMetal(0x9ca2a8, 0.09);
  const patinaFn = (x, y, z) => ((x * 3 + y * 5 + z) % 7 < 3 ? verdigris(x, y, z) : bronze(x, y, z));

  // Round verdigris-bronze pommel
  sculptPommel(g, cx, cz, 4, 2.7, 2.4, 0x8a7444, 0x4b8772, MAT.BRASS, MAT.BRASS);

  // Fluted ancient bone & leather grip (y = 4..18)
  sculptWrappedGrip(g, cx, cz, 4, 18, 1.85, {
    baseHex: 0xd4c7ab,
    wrapHex: 0x4a3d31,
    bandHex: 0x2f261e,
    ferruleHex: 0x6b7c54,
    baseMat: MAT.BONE,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.1,
  });

  // Oval Roman-style verdigris crossguard (y = 18..22)
  boxVox(g, cx - 6, 18, cz - 2, cx + 6, 21, cz + 2, patinaFn, MAT.BRASS);
  boxVox(g, cx - 4, 19, cz - 3, cx + 4, 20, cz + 3, verdigris, MAT.BRASS);
  boxVox(g, cx - 7, 19, cz - 1, cx - 6, 20, cz + 1, bronze, MAT.BRASS);
  boxVox(g, cx + 6, 19, cz - 1, cx + 7, 20, cz + 1, bronze, MAT.BRASS);

  // Chipped ancient bronze-iron shortsword blade (y = 22..74)
  for (let y = 22; y <= 74; y += 1) {
    const t = (y - 22) / 52;
    let hw;
    if (t < 0.72) hw = t > 0.25 && t < 0.55 ? 3 : 4;
    else hw = Math.max(0, Math.round(4 * (1 - (t - 0.72) / 0.28)));
    if (hw === 0) {
      setVox(g, cx, y, cz, steel(cx, y, cz), MAT.STEEL);
      continue;
    }
    for (let dx = -hw; dx <= hw; dx += 1) {
      const adx = Math.abs(dx);
      // Corroded edge chips
      if (y === 34 && dx === hw) continue;
      if (y === 49 && dx === -hw) continue;
      if (adx === hw) {
        setVox(g, cx + dx, y, cz, steel(cx + dx, y, cz), MAT.STEEL);
      } else if (adx === 0) {
        const usePatina = y < 38 || (y > 54 && y < 61);
        setVox(g, cx, y, cz, usePatina ? verdigris(cx, y, cz) : bronze(cx, y, cz), MAT.BRASS);
        setVox(g, cx, y, cz + 1, usePatina ? verdigris(cx, y, cz + 1) : iron(cx, y, cz + 1), usePatina ? MAT.BRASS : MAT.IRON);
        setVox(g, cx, y, cz - 1, usePatina ? verdigris(cx, y, cz - 1) : iron(cx, y, cz - 1), usePatina ? MAT.BRASS : MAT.IRON);
      } else {
        setVox(g, cx + dx, y, cz, iron(cx + dx, y, cz), MAT.IRON);
      }
    }
  }

  return { grid: g, gripVox: [cx, 11, cz], tipVox: [cx, 74, cz], axis: [0, 1, 0], face: [0, 0, 1] };
}

function skeletonHalberd(vs) {
  const g = createWeaponGrid(39, 140, 17, vs);
  const cx = 18;
  const cz = 8;
  const bronze = pMetal(0x88723f, 0.12);
  const verdigris = pMetal(0x468872, 0.14);
  const bellFn = (x, y, z) => {
    const patch = Math.sin(x * 0.48 + y * 0.31) + Math.cos(y * 0.62 - x * 0.29) + Math.sin(z * 0.9 + x * 0.15) * 0.5;
    return patch > 0.35 ? verdigris(x, y, z) : bronze(x, y, z);
  };
  const steel = pMetal(0xa8b2ba, 0.08);
  const iron = pMetal(0x41474d, 0.12);
  const bogOak = pTimber(0x3a322c, 0.12);

  // Bronze spiked butt-cap
  cylY(g, cx, cz, 0, 6, (t) => 0.7 + t * 1.4, bellFn, MAT.BRASS);

  // Bog-oak pole ringed with verdigris abbey bands (y = 6..106)
  cylY(g, cx, cz, 6, 106, 1.65, bogOak, MAT.TIMBER);
  for (const ry of [24, 42, 66, 86, 98]) {
    discVox(g, cx, ry, cz, 2.25, 2.25, bellFn, MAT.BRASS);
  }
  sculptWrappedGrip(g, cx, cz, 44, 62, 2.0, {
    baseHex: 0x3a322c,
    wrapHex: 0x4b5c54,
    bandHex: 0x262b29,
    ferruleHex: 0x468872,
    baseMat: MAT.TIMBER,
    wrapMat: MAT.FABRIC,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.1,
  });
  sculptWrappedGrip(g, cx, cz, 72, 84, 2.0, {
    baseHex: 0x3a322c,
    wrapHex: 0x4b5c54,
    bandHex: 0x262b29,
    ferruleHex: 0x88723f,
    baseMat: MAT.TIMBER,
    wrapMat: MAT.FABRIC,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.1,
  });

  // Flared Sunken-Bell Bronze Socket Collar (y = 100..115)
  cylY(
    g,
    cx,
    cz,
    100,
    115,
    (t) => (t < 0.3 ? 4.2 - t * 4.5 : 2.8),
    bellFn,
    MAT.BRASS
  );
  // Clapper bead ring accents around bell rim
  for (let a = 0; a < 8; a += 1) {
    const ang = (a / 8) * Math.PI * 2;
    setVox(g, cx + Math.cos(ang) * 4.2, 100, cz + Math.sin(ang) * 4.2, 0xc7a354, MAT.BRASS);
  }

  // Sweeping verdigris axe blade (+X, y = 96..121)
  for (let y = 96; y <= 121; y += 1) {
    const t = (y - 96) / 25;
    const reach = Math.round(7 + Math.sin(t * Math.PI) * 12);
    const xStart = cx + 2;
    const xEnd = cx + reach;
    for (let x = xStart; x <= xEnd; x += 1) {
      // Decorative bell-cutout crescent inside blade body
      if (y >= 106 && y <= 111 && x >= cx + 5 && x <= cx + 7) continue;
      const dEdge = xEnd - x;
      if (dEdge <= 1) {
        setVox(g, x, y, cz, steel(x, y, cz), MAT.STEEL);
      } else if (dEdge === 2) {
        setVox(g, x, y, cz, mixShade(bronze(x, y, cz), steel(x, y, cz), 0.45), MAT.BRASS);
        setVox(g, x, y, cz + 1, bellFn(x, y, cz + 1), MAT.BRASS);
        setVox(g, x, y, cz - 1, bellFn(x, y, cz - 1), MAT.BRASS);
      } else {
        boxVox(g, x, y, cz - 1, x, y, cz + 1, bellFn(x, y, cz), MAT.BRASS);
      }
    }
  }

  // Cruel hooked abbey bill fluke (-X)
  sculptTaperedTube(
    g,
    [
      { x: cx - 2, y: 111, z: cz, r: 1.9 },
      { x: cx - 8, y: 112, z: cz, r: 1.45 },
      { x: cx - 13, y: 110, z: cz, r: 1.0 },
      { x: cx - 15, y: 105, z: cz, r: 0.55 },
    ],
    (gt, x, y, z) => (gt > 0.7 ? steel(x, y, z) : bellFn(x, y, z)),
    (gt) => (gt > 0.7 ? MAT.STEEL : MAT.BRASS)
  );
  // Secondary small upper-rear beak spike
  lineVox(g, [cx - 2, 114, cz], [cx - 7, 117, cz], iron(cx - 5, 116, cz), MAT.IRON);

  // Tall diamond piercing pike tip (y = 115..138)
  for (let y = 115; y <= 138; y += 1) {
    const t = (y - 115) / 23;
    const hw = Math.max(0, Math.round(3.1 * (1 - t)));
    for (let dx = -hw; dx <= hw; dx += 1) {
      setVox(g, cx + dx, y, cz, Math.abs(dx) === hw ? steel(cx + dx, y, cz) : bellFn(cx + dx, y, cz),
        Math.abs(dx) === hw ? MAT.STEEL : MAT.BRASS);
    }
    if (t < 0.78) {
      setVox(g, cx, y, cz + 1, iron(cx, y, cz + 1), MAT.IRON);
      setVox(g, cx, y, cz - 1, iron(cx, y, cz - 1), MAT.IRON);
    }
  }
  setVox(g, cx, 138, cz, 0xd8e0e8, MAT.STEEL);

  return { grid: g, gripVox: [cx, 52, cz], secondaryVox: [cx, 78, cz], tipVox: [cx, 138, cz], axis: [0, 1, 0], face: [0, 0, 1] };
}

function skeletonGreatsword(vs) {
  const g = createWeaponGrid(45, 120, 15, vs);
  const cx = 22;
  const cz = 7;
  const iron = pMetal(0x41464f, 0.12);
  const steel = pMetal(0xadb7c2, 0.08);
  const bronze = pMetal(0x88723f, 0.11);
  const verdigris = pMetal(0x468872, 0.14);
  const patinaFn = (x, y, z) => ((x * 2 + y * 3 + z) % 6 < 2 ? verdigris(x, y, z) : bronze(x, y, z));

  // Cracked Sunken-Bell counterweight pommel (y = 0..6)
  cylY(g, cx, cz, 0, 6, (t) => (t < 0.35 ? 3.2 - t * 2.5 : 2.3), patinaFn, MAT.BRASS);
  clearBoxVox(g, cx, 0, cz + 2, cx, 3, cz + 3);
  setVox(g, cx, 1, cz + 1, 0x5be3cb, MAT.EMISSIVE);

  // Two-handed funeral-linen wrapped hilt (y = 6..24)
  sculptWrappedGrip(g, cx, cz, 6, 24, 2.0, {
    baseHex: 0x3b3530,
    wrapHex: 0x62736d,
    bandHex: 0x262928,
    ferruleHex: 0x88723f,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.FABRIC,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.2,
    midBand: true,
  });

  // Gothic bell-eave downward-swept claymore crossguard (y = 22..32)
  boxVox(g, cx - 4, 23, cz - 3, cx + 4, 27, cz + 3, patinaFn, MAT.BRASS);
  // Central cracked bell emblem boss
  boxVox(g, cx - 2, 24, cz - 4, cx + 2, 26, cz + 4, bronze, MAT.BRASS);
  setVox(g, cx, 25, cz + 4, 0x64f0d8, MAT.EMISSIVE);
  setVox(g, cx, 25, cz - 4, 0x64f0d8, MAT.EMISSIVE);

  for (const dir of [-1, 1]) {
    sculptTaperedTube(
      g,
      [
        { x: cx + dir * 4, y: 25, z: cz, r: 1.9 },
        { x: cx + dir * 12, y: 28, z: cz, r: 1.45 },
        { x: cx + dir * 17, y: 31, z: cz, r: 1.0 },
      ],
      (_gt, x, y, z) => patinaFn(x, y, z),
      MAT.BRASS
    );
    // Quatrefoil ring tips flanking claymore quillons
    ellipsoidVox(g, cx + dir * 18, 32, cz, 1.8, 1.8, 1.2, verdigris, MAT.BRASS);
    // Small ricasso side-parrying lugs
    boxVox(g, cx + dir * 4, 34, cz - 1, cx + dir * 6, 36, cz + 1, patinaFn, MAT.BRASS);
  }

  // Long fluted funerary claymore blade (y = 27..118)
  for (let y = 27; y <= 118; y += 1) {
    const t = (y - 27) / 91;
    let hw;
    if (t < 0.08) hw = 4;
    else if (t < 0.16) hw = 3;
    else if (t < 0.72) hw = 5 - (t > 0.48 ? 1 : 0);
    else if (t < 0.84) hw = 3;
    else if (t < 0.92) hw = 2;
    else if (t < 0.98) hw = 1;
    else hw = 0;

    if (hw === 0) {
      setVox(g, cx, y, cz, 0xd8e6ea, MAT.STEEL);
      continue;
    }
    const inFuller = t >= 0.09 && t <= 0.70 && hw >= 3;
    for (let dx = -hw; dx <= hw; dx += 1) {
      const adx = Math.abs(dx);
      if (adx === hw) {
        // Battle notches on lower blade edge
        if (y === 48 && dx === -hw) continue;
        if (y === 65 && dx === hw) continue;
        setVox(g, cx + dx, y, cz, steel(cx + dx, y, cz), MAT.STEEL);
      } else if (adx === 0 && inFuller) {
        // Deep recessed cracked bell-sigil fuller (1 vox thick!)
        const isSigil = (y % 11 === 0) || (y >= 42 && y <= 46);
        setVox(g, cx, y, cz, isSigil ? 0x62e8d0 : verdigris(cx, y, cz), isSigil ? MAT.EMISSIVE : MAT.BRASS);
      } else if (adx === 1 && hw >= 2) {
        // Fluted steel raised cheek ribs flanking fuller
        boxVox(g, cx + dx, y, cz - 1, cx + dx, y, cz + 1, iron(cx + dx, y, cz), MAT.IRON);
      } else {
        setVox(g, cx + dx, y, cz, iron(cx + dx, y, cz), MAT.IRON);
      }
    }
  }
  setVox(g, cx, 118, cz, 0xdbe8f0, MAT.STEEL);

  return { grid: g, gripVox: [cx, 12, cz], secondaryVox: [cx, 20, cz], tipVox: [cx, 118, cz], axis: [0, 1, 0], face: [0, 0, 1] };
}

function lizardfolkHarpoon(vs) {
  const g = createWeaponGrid(27, 136, 13, vs);
  const cx = 13;
  const cz = 6;
  const marshWood = pTimber(0x524b31, 0.13);
  const reed = pFabric(0x9b9252, 0.14);
  const reedDark = 0x5c572b;
  const bone = pBone(0xe2d8bf, 0.09);
  const boneDark = darken(0xe2d8bf, 0.72);
  const scale = pScale(0x3a6144, 0.12);

  // Charred hardwood butt cap
  sculptPommel(g, cx, cz, 4, 1.9, 1.9, 0x3b3523, 0x9b9252, MAT.TIMBER, MAT.FABRIC);

  // Marsh-wood pole (y = 4..108)
  cylY(g, cx, cz, 4, 108, 1.5, marshWood, MAT.TIMBER);

  // Braided fen-reed lashings & lizard-hide grip wraps
  sculptWrappedGrip(g, cx, cz, 40, 56, 1.85, {
    baseHex: 0x524b31,
    wrapHex: 0x9b9252,
    bandHex: reedDark,
    ferruleHex: 0x3a6144,
    baseMat: MAT.TIMBER,
    wrapMat: MAT.FABRIC,
    ferruleMat: MAT.CHITIN,
    wrapPitch: 2.6,
  });
  sculptWrappedGrip(g, cx, cz, 72, 86, 1.85, {
    baseHex: 0x524b31,
    wrapHex: 0x9b9252,
    bandHex: reedDark,
    ferruleHex: 0x3a6144,
    baseMat: MAT.TIMBER,
    wrapMat: MAT.FABRIC,
    ferruleMat: MAT.CHITIN,
    wrapPitch: 2.6,
  });

  // Heavy reed lashing socket collar binding bone harpoon head (y = 98..112)
  sculptWrappedGrip(g, cx, cz, 98, 112, 2.35, {
    baseHex: 0x3a6144,
    wrapHex: 0xaba25f,
    bandHex: reedDark,
    ferruleHex: 0x807840,
    baseMat: MAT.CHITIN,
    wrapMat: MAT.FABRIC,
    ferruleMat: MAT.FABRIC,
    wrapPitch: 2.0,
  });
  // Green reptile scale strip accent
  boxVox(g, cx - 2, 102, cz - 2, cx + 2, 105, cz + 2, scale, MAT.CHITIN);
  // Short trailing braided marsh reed tie (6-connected)
  sculptHangingStrip(g, cx - 3, 101, cz, 9, (i) => (i % 2 === 0 ? reed(cx - 3, 101 - i, cz) : reedDark), MAT.FABRIC);
  setVox(g, cx - 2, 101, cz, reed(cx - 2, 101, cz), MAT.FABRIC);

  // Carved bone harpoon spine (y = 109..134)
  sculptTaperedTube(
    g,
    [
      { x: cx, y: 109, z: cz, r: 2.1 },
      { x: cx, y: 121, z: cz, r: 1.45 },
      { x: cx, y: 130, z: cz, r: 0.85 },
      { x: cx, y: 134, z: cz, r: 0.45 },
    ],
    (gt, x, y, z) => (gt < 0.25 ? boneDark : bone(x, y, z)),
    MAT.BONE
  );
  // Asymmetrical razor bone barbs hooking sharply downward!
  const barbs = [
    { dir: 1, y0: 126, y1: 120, dx: 6 },
    { dir: -1, y0: 122, y1: 115, dx: 7 },
    { dir: 1, y0: 116, y1: 110, dx: 6 },
  ];
  for (const b of barbs) {
    sculptTaperedTube(
      g,
      [
        { x: cx + b.dir, y: b.y0, z: cz, r: 1.15 },
        { x: cx + b.dir * (b.dx - 1), y: (b.y0 + b.y1) * 0.5, z: cz, r: 0.8 },
        { x: cx + b.dir * b.dx, y: b.y1, z: cz, r: 0.45 },
      ],
      (gt) => (gt > 0.7 ? 0xf5eed8 : bone(cx, b.y0, cz)),
      MAT.BONE
    );
  }
  setVox(g, cx, 134, cz, 0xf7f2e3, MAT.BONE);

  return { grid: g, gripVox: [cx, 48, cz], secondaryVox: [cx, 78, cz], tipVox: [cx, 134, cz], axis: [0, 1, 0], face: [0, 0, 1] };
}

function lizardfolkMacuahuitl(vs) {
  const g = createWeaponGrid(29, 84, 13, vs);
  const cx = 14;
  const cz = 6;
  const teak = pTimber(0x4a2f1d, 0.13);
  const jadeScale = pScale(0x3a8264, 0.12);
  const obsidian = pGlaze(0x161923, 0.10);
  const obsEdge = 0x3f4761;
  const gold = pMetal(0xb58d3e, 0.09);
  const reed = pFabric(0x9b9252, 0.12);

  // Carved bone & jade pommel disc
  sculptPommel(g, cx, cz, 4, 2.5, 2.2, 0xd8ccb2, 0x3a8264, MAT.BONE, MAT.CHITIN);

  // Reed-and-hide handle (y = 4..21)
  sculptWrappedGrip(g, cx, cz, 4, 21, 1.85, {
    baseHex: 0x4a2f1d,
    wrapHex: 0x9b9252,
    bandHex: 0x3a5234,
    ferruleHex: 0xb58d3e,
    baseMat: MAT.TIMBER,
    wrapMat: MAT.FABRIC,
    ferruleMat: MAT.BRASS,
    wrapPitch: 2.8,
  });

  // Flared carved hardwood flatblade body (y = 20..82)
  for (let y = 20; y <= 82; y += 1) {
    const t = (y - 20) / 62;
    const hw = t < 0.12 ? 3 : t < 0.84 ? Math.round(4 + t * 2.2) : Math.max(2, Math.round(6 - (t - 0.84) * 20));
    for (let dx = -hw; dx <= hw; dx += 1) {
      const adx = Math.abs(dx);
      const isInlay = adx <= 1 && y >= 28 && y <= 72 && (y % 6 < 3);
      const c = isInlay ? jadeScale(cx + dx, y, cz) : teak(cx + dx, y, cz);
      const m = isInlay ? MAT.CHITIN : MAT.TIMBER;
      boxVox(g, cx + dx, y, cz - 1, cx + dx, y, cz + 1, c, m);
    }
    // Gold stepped band accents along blade flat
    if (y === 24 || y === 46 || y === 68) {
      boxVox(g, cx - 3, y, cz - 2, cx + 3, y, cz + 2, gold, MAT.BRASS);
    }
  }
  // Carved round obsidian-eye totem near upper blade
  boxVox(g, cx - 1, 56, cz - 2, cx + 1, 58, cz + 2, 0x4bc296, MAT.CHITIN);
  setVox(g, cx, 57, cz + 2, 0xd8a848, MAT.BRASS);
  setVox(g, cx, 57, cz - 2, 0xd8a848, MAT.BRASS);

  // Staggered razor-sharp glossy obsidian glass teeth set along BOTH sides!
  for (const dir of [-1, 1]) {
    for (let ty = 26; ty <= 74; ty += 8) {
      const t = (ty - 20) / 62;
      const hw = t < 0.12 ? 3 : t < 0.84 ? Math.round(4 + t * 2.2) : 5;
      const tx = cx + dir * (hw + 1);
      for (let k = 0; k < 6; k += 1) {
        const y = ty + k;
        if (y > 80) break;
        const proj = k >= 1 && k <= 4 ? 2 : 1;
        for (let p = 0; p < proj; p += 1) {
          const x = tx + dir * p;
          const isEdge = p === proj - 1;
          setVox(g, x, y, cz, isEdge ? obsEdge : obsidian(x, y, cz), MAT.GLAZE);
        }
      }
      // Reed resin binding wedge between teeth
      setVox(g, cx + dir * (hw + 1), ty - 1, cz, reed(cx, ty - 1, cz), MAT.FABRIC);
    }
  }
  // Top obsidian crown tooth
  boxVox(g, cx - 2, 81, cz, cx + 2, 82, cz, obsidian, MAT.GLAZE);
  boxVox(g, cx - 1, 83, cz, cx + 1, 83, cz, obsEdge, MAT.GLAZE);

  return { grid: g, gripVox: [cx, 12, cz], tipVox: [cx, 83, cz], axis: [0, 1, 0], face: [0, 0, 1] };
}

function ogreTreeMaul(vs) {
  const g = createWeaponGrid(45, 98, 31, vs);
  const cx = 22;
  const cz = 15;
  const bark = pTimber(0x523926, 0.14);
  const endgrain = pEndgrain(0x9a754c, 0.12);
  const iron = pMetal(0x41464d, 0.13);
  const stone = pStone(0x6e6f73, 0.12);
  const rope = pFabric(0x947b50, 0.14);

  // Heavy lashed boulder counterweight at butt (y = 0..10)
  ellipsoidVox(g, cx, 5.5, cz, 5.2, 5.5, 4.8, stone, MAT.STONE);
  // Rope harness binding boulder to log base
  for (const dz of [-4, 4]) {
    lineVox(g, [cx, 1, cz + dz], [cx, 11, cz + dz * 0.5], rope(cx, 6, cz + dz), MAT.FABRIC);
  }
  for (const dx of [-5, 5]) {
    lineVox(g, [cx + dx, 5, cz], [cx + dx * 0.5, 11, cz], rope(cx + dx, 8, cz), MAT.FABRIC);
  }
  discVox(g, cx, 11, cz, 3.6, 3.6, rope, MAT.FABRIC);

  // Thick uprooted trunk shaft (y = 10..76)
  cylY(g, cx, cz, 10, 76, (t) => 2.8 + t * 1.1, bark, MAT.TIMBER);
  sculptWrappedGrip(g, cx, cz, 20, 38, 3.2, {
    baseHex: 0x523926,
    wrapHex: 0x6b452c,
    bandHex: 0x2e1e12,
    ferruleHex: 0x41464d,
    baseMat: MAT.TIMBER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.IRON,
    wrapPitch: 3.4,
  });
  sculptWrappedGrip(g, cx, cz, 44, 60, 3.4, {
    baseHex: 0x523926,
    wrapHex: 0x947b50,
    bandHex: 0x4a3d27,
    ferruleHex: 0x41464d,
    baseMat: MAT.TIMBER,
    wrapMat: MAT.FABRIC,
    ferruleMat: MAT.IRON,
    wrapPitch: 3.2,
  });

  // Colossal cross-mounted tree-log maul head (x = 4..40, y = 66..92, z = 4..26)
  for (let x = 4; x <= 40; x += 1) {
    const isEnd = x === 4 || x === 40;
    const isBand = (x >= 8 && x <= 10) || (x >= 20 && x <= 24) || (x >= 34 && x <= 36);
    const ry = 11.2 + Math.sin(x * 0.45) * 0.6;
    const rz = 10.2 + Math.cos(x * 0.35) * 0.5;
    for (let y = 67; y <= 92; y += 1) {
      const dy = (y - 79.5) / ry;
      for (let z = 4; z <= 26; z += 1) {
        const dz = (z - cz) / rz;
        const d2 = dy * dy + dz * dz;
        if (d2 <= 1.02) {
          if (isEnd) {
            // Exposed ring-patterned cut endgrain faces!
            const ring = Math.round(Math.sqrt(d2) * 5) % 2 === 0;
            const c = ring ? endgrain(x, y, z) : darken(endgrain(x, y, z), 0.72);
            setVox(g, x, y, z, c, MAT.ENDGRAIN);
          } else if (isBand && d2 > 0.72) {
            setVox(g, x, y, z, iron(x, y, z), MAT.IRON);
          } else if (d2 > 0.65) {
            setVox(g, x, y, z, bark(x, y, z), MAT.TIMBER);
          } else {
            setVox(g, x, y, z, endgrain(x, y, z), MAT.TIMBER);
          }
        }
      }
    }
  }
  // Raised iron studs seated directly on hoops
  for (const hx of [9, 22, 35]) {
    for (let a = 0; a < 8; a += 1) {
      const ang = (a / 8) * Math.PI * 2;
      const sy = Math.round(79.5 + Math.cos(ang) * 10.6);
      const sz = Math.round(cz + Math.sin(ang) * 9.8);
      setVox(g, hx, sy, sz, 0x9aa0a8, MAT.METAL);
    }
  }
  // Iron socket cleat cap piercing top of log
  cylY(g, cx, cz, 88, 96, (t) => 2.8 * (1 - t * 0.65), iron, MAT.IRON);
  setVox(g, cx, 96, cz, 0x9aa0a8, MAT.STEEL);

  return { grid: g, gripVox: [cx, 29, cz], secondaryVox: [cx, 52, cz], tipVox: [cx, 96, cz], axis: [0, 1, 0], face: [0, 0, 1] };
}

function trollMammothClub(vs) {
  const g = createWeaponGrid(41, 106, 31, vs);
  const cx = 20;
  const cz = 15;
  const bone = pBone(0xdfd5be, 0.09);
  const boneDark = darken(0xdfd5be, 0.70);
  const hide = pLeather(0x523b2c, 0.12);
  const iron = pMetal(0x45505e, 0.12);
  const iceShell = 0x9ae8ff;
  const iceGlow = 0x52d4ff;
  const iceBright = 0xdff8ff;

  // Massive knuckle-joint bone pommel grounded at y = 0
  ellipsoidVox(g, cx - 2.5, 4, cz, 3.2, 3.8, 3.2, bone, MAT.BONE);
  ellipsoidVox(g, cx + 2.5, 4, cz, 3.2, 3.8, 3.2, bone, MAT.BONE);
  boxVox(g, cx - 3, 0, cz - 2, cx + 3, 4, cz + 2, boneDark, MAT.BONE);

  // Thick curved mammoth-rib spine shaft (y = 5..90)
  sculptTaperedTube(
    g,
    [
      { x: cx, y: 5, z: cz, r: 2.6 },
      { x: cx - 1.5, y: 30, z: cz - 1, r: 2.9 },
      { x: cx + 1.0, y: 58, z: cz + 1, r: 4.1 },
      { x: cx + 2.5, y: 80, z: cz, r: 5.0 },
      { x: cx + 1.0, y: 94, z: cz, r: 3.4 },
    ],
    (gt, x, y, z) => (gt < 0.25 ? boneDark : bone(x, y, z)),
    MAT.BONE
  );

  // Heavy rawhide & sinew bindings
  sculptWrappedGrip(g, cx - 1, cz, 18, 35, 3.2, {
    baseHex: 0x523b2c,
    wrapHex: 0x7c5c43,
    bandHex: 0x2e2118,
    ferruleHex: 0x45505e,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.IRON,
    wrapPitch: 3.4,
  });
  sculptWrappedGrip(g, cx, cz, 42, 56, 3.9, {
    baseHex: 0x523b2c,
    wrapHex: 0x8f755a,
    bandHex: 0x2e2118,
    ferruleHex: 0x45505e,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.FABRIC,
    ferruleMat: MAT.IRON,
    wrapPitch: 3.2,
  });

  // Hulking arched mammoth ribcage cluster lashed around upper club head (y = 58..95)
  for (const [yOff, dir, radX, radZ] of [
    [66, -1, 10, 8],
    [72, 1, 11, 9],
    [79, -1, 12, 9],
    [86, 1, 10, 8],
  ]) {
    sculptTaperedTube(
      g,
      [
        { x: cx + 1, y: yOff - 5, z: cz - radZ * 0.6, r: 2.3 },
        { x: cx + dir * radX, y: yOff, z: cz, r: 2.0 },
        { x: cx + 1, y: yOff + 5, z: cz + radZ * 0.6, r: 2.2 },
      ],
      (_gt, x, y, z) => bone(x, y, z),
      MAT.BONE
    );
  }
  // Frost-rime iron lashing straps clamping ribcage tight
  for (const by of [62, 75, 88]) {
    discVox(g, cx + 1, by, cz, 7.2, 6.2, iron, MAT.IRON);
    boxVox(g, cx - 3, by, cz - 7, cx + 5, by + 1, cz + 7, hide, MAT.LEATHER);
  }

  // Translucent Glacier Crystal Spikes & glowing frost core bursting out!
  ellipsoidVox(g, cx + 1, 78, cz, 4.8, 7.5, 4.8, iceGlow, MAT.EMISSIVE);
  const iceSpikes = [
    [{ x: cx + 8, y: 74, z: cz, r: 2.2 }, { x: cx + 15, y: 78, z: cz + 1, r: 1.2 }, { x: cx + 18, y: 81, z: cz + 2, r: 0.6 }],
    [{ x: cx - 7, y: 78, z: cz, r: 2.2 }, { x: cx - 14, y: 83, z: cz - 1, r: 1.2 }, { x: cx - 17, y: 87, z: cz - 1, r: 0.6 }],
    [{ x: cx + 3, y: 84, z: cz + 6, r: 2.0 }, { x: cx + 5, y: 90, z: cz + 11, r: 1.1 }, { x: cx + 6, y: 94, z: cz + 13, r: 0.6 }],
    [{ x: cx - 2, y: 82, z: cz - 6, r: 2.0 }, { x: cx - 4, y: 89, z: cz - 11, r: 1.1 }, { x: cx - 5, y: 93, z: cz - 13, r: 0.6 }],
    [{ x: cx + 1, y: 92, z: cz, r: 2.5 }, { x: cx, y: 100, z: cz, r: 1.4 }, { x: cx - 1, y: 104, z: cz, r: 0.65 }],
  ];
  for (const sp of iceSpikes) {
    sculptTaperedTube(g, sp, (gt) => (gt > 0.65 ? iceBright : iceShell), (gt) => (gt > 0.8 ? MAT.EMISSIVE : MAT.ICE));
  }

  return { grid: g, gripVox: [cx - 1, 26, cz], secondaryVox: [cx, 50, cz], tipVox: [cx - 1, 104, cz], axis: [0, 1, 0], face: [0, 0, 1] };
}

function drowVenomSabre(vs) {
  const g = createWeaponGrid(29, 88, 13, vs);
  const baseX = 11;
  const cz = 6;
  const obsSteel = pGlaze(0x1f2230, 0.10);
  const silver = pMetal(0xbcc6d4, 0.08);
  const chitin = pScale(0x282138, 0.12);
  const venom = 0xa942ff;
  const venomBright = 0xe3a8ff;

  // Faceted obsidian-silver teardrop pommel
  sculptPommel(g, baseX, cz, 4, 2.0, 1.8, 0x282138, 0xbcc6d4, MAT.CHITIN, MAT.METAL);
  setVox(g, baseX, 1, cz + 2, venom, MAT.EMISSIVE);

  // Dark spidersilk wrapped grip (y = 4..18)
  sculptWrappedGrip(g, baseX, cz, 4, 18, 1.55, {
    baseHex: 0x1e1928,
    wrapHex: 0x5d3d7a,
    bandHex: 0x14101c,
    ferruleHex: 0xbcc6d4,
    baseMat: MAT.SILK,
    wrapMat: MAT.SILK,
    ferruleMat: MAT.METAL,
    wrapPitch: 2.6,
  });

  // Sleek S-curved chitin & silver crescent handguard (y = 18..25)
  boxVox(g, baseX - 3, 18, cz - 2, baseX + 3, 20, cz + 2, chitin, MAT.CHITIN);
  sculptTaperedTube(
    g,
    [
      { x: baseX + 2, y: 19, z: cz, r: 1.0 },
      { x: baseX + 6, y: 16, z: cz, r: 0.85 },
      { x: baseX + 7, y: 11, z: cz, r: 0.7 },
      { x: baseX + 4, y: 6, z: cz, r: 0.6 },
    ],
    (gt) => (gt > 0.7 ? silver(baseX, 8, cz) : chitin(baseX, 15, cz)),
    (gt) => (gt > 0.7 ? MAT.METAL : MAT.CHITIN)
  );
  sculptTaperedTube(
    g,
    [
      { x: baseX - 2, y: 19, z: cz, r: 1.0 },
      { x: baseX - 5, y: 22, z: cz, r: 0.8 },
      { x: baseX - 7, y: 25, z: cz, r: 0.55 },
    ],
    () => silver(baseX - 4, 22, cz),
    MAT.METAL
  );
  setVox(g, baseX, 19, cz + 2, venomBright, MAT.EMISSIVE);
  setVox(g, baseX, 19, cz - 2, venomBright, MAT.EMISSIVE);

  // Sweeping obsidian-steel crescent sabre blade with luminous violet venom fuller!
  let prevX = baseX;
  for (let y = 21; y <= 86; y += 1) {
    const t = (y - 21) / 65;
    const curve = baseX + Math.round(t * t * 9.5);
    const width = t < 0.72 ? 4 : Math.max(1, Math.round(4 * (1 - (t - 0.72) / 0.28)));
    if (y > 21 && curve !== prevX) {
      const stepDir = curve > prevX ? 1 : -1;
      for (let bx = prevX + stepDir; bx !== curve + stepDir; bx += stepDir) {
        setVox(g, bx, y - 1, cz, obsSteel(bx, y - 1, cz), MAT.GLAZE);
      }
    }
    for (let dx = 0; dx < width; dx += 1) {
      const x = curve + dx;
      if (dx === width - 1) {
        // Razor silvered cutting edge (+X outer curve)
        setVox(g, x, y, cz, silver(x, y, cz), MAT.STEEL);
      } else if (dx === 1 && t > 0.08 && t < 0.82 && width >= 3) {
        // Luminous violet venom fuller groove!
        setVox(g, x, y, cz, t > 0.55 ? venomBright : venom, MAT.EMISSIVE);
      } else {
        setVox(g, x, y, cz, obsSteel(x, y, cz), MAT.GLAZE);
        if (dx === 0 && t < 0.82) {
          setVox(g, x, y, cz + 1, chitin(x, y, cz + 1), MAT.CHITIN);
          setVox(g, x, y, cz - 1, chitin(x, y, cz - 1), MAT.CHITIN);
        }
      }
    }
    prevX = curve;
  }
  setVox(g, prevX, 86, cz, venomBright, MAT.EMISSIVE);

  return { grid: g, gripVox: [baseX, 11, cz], tipVox: [prevX, 86, cz], axis: [0, 1, 0], face: [0, 0, 1] };
}

function drowHandCrossbow(vs) {
  // Horizontal along +Z firing direction, grounded at y = 0 on pistol butt & fore-spur!
  const g = createWeaponGrid(53, 23, 53, vs);
  const cx = 26;
  const chitin = pScale(0x231d30, 0.12);
  const chitinLight = 0x3b2e52;
  const silver = pMetal(0xc9d2de, 0.08);
  const silk = 0xdad5eb;
  const venom = 0xb44fff;

  // Compact curved chitin pistol grip grounded at y = 0
  boxVox(g, cx - 2, 0, 5, cx + 2, 2, 13, silver, MAT.METAL);
  for (let z = 6; z <= 22; z += 1) {
    const t = (z - 6) / 16;
    const yLo = Math.round(t * 5);
    const yHi = Math.round(7 + t * 5);
    boxVox(g, cx - 2, yLo, z, cx + 2, yHi, z, chitin, MAT.CHITIN);
  }
  boxVox(g, cx - 2, 3, 9, cx + 2, 8, 12, pFabric(0x4c3463), MAT.SILK);

  // Silver filigree trigger bow & spur
  lineVox(g, [cx, 6, 17], [cx, 3, 20], silver(cx, 4, 19), MAT.METAL);
  lineVox(g, [cx, 3, 20], [cx, 5, 26], silver(cx, 4, 23), MAT.METAL);
  setVox(g, cx, 6, 20, silver(cx, 6, 20), MAT.METAL);

  // Sleek chitin tiller body + fore-support spur grounded at y = 0 (z = 44..48)
  boxVox(g, cx - 2, 7, 17, cx + 2, 11, 47, chitin, MAT.CHITIN);
  boxVox(g, cx - 2, 5, 28, cx + 2, 7, 36, chitinLight, MAT.CHITIN);
  // Subtle front stand/bayonet foot grounding front at y = 0
  lineVox(g, [cx, 7, 45], [cx, 1, 47], chitin(cx, 4, 46), MAT.CHITIN);
  boxVox(g, cx - 3, 0, 46, cx + 3, 1, 48, silver, MAT.METAL);

  // Bright silvered repeating bolt magazine & guide rail (y = 12..19)
  boxVox(g, cx - 2, 12, 22, cx - 1, 13, 50, silver, MAT.METAL);
  boxVox(g, cx + 1, 12, 22, cx + 2, 13, 50, silver, MAT.METAL);
  boxVox(g, cx, 11, 22, cx, 11, 51, chitinLight, MAT.CHITIN);
  // Sleek chamfered repeating top hopper cassette
  boxVox(g, cx - 2, 13, 24, cx + 2, 16, 36, chitin, MAT.CHITIN);
  boxVox(g, cx - 1, 17, 25, cx + 1, 17, 35, chitinLight, MAT.CHITIN);
  boxVox(g, cx - 1, 14, 25, cx + 1, 16, 35, silver, MAT.METAL);
  // Violet venom sight bead at rail front & chamber window
  setVox(g, cx, 15, 36, venom, MAT.EMISSIVE);
  setVox(g, cx, 13, 49, venom, MAT.EMISSIVE);

  // Gracefully recurved serrated dark-chitin prod limbs spanning x = 2..50
  for (const dir of [-1, 1]) {
    sculptTaperedTube(
      g,
      [
        { x: cx + dir * 2, y: 10, z: 44, r: 1.75 },
        { x: cx + dir * 11, y: 10, z: 43, r: 1.4 },
        { x: cx + dir * 20, y: 11, z: 38, r: 1.05 },
        { x: cx + dir * 24, y: 11, z: 33, r: 0.7 },
      ],
      (gt, x, y, z) => (gt > 0.72 ? silver(x, y, z) : chitin(x, y, z)),
      (gt) => (gt > 0.72 ? MAT.METAL : MAT.CHITIN)
    );
    // Razor chitin spine spur anchored solidly atop limb elbow
    setVox(g, cx + dir * 19, 11, 39, chitin(cx + dir * 19, 11, 39), MAT.CHITIN);
    setVox(g, cx + dir * 19, 12, 39, silver(cx + dir * 19, 12, 39), MAT.STEEL);
    // Spidersilk taut bowstring running straight to latch (6-connected!)
    lineVox(g, [cx + dir * 23, 11, 33], [cx + dir * 2, 12, 23], silk, MAT.SILK);
  }
  boxVox(g, cx - 4, 8, 42, cx + 4, 13, 46, silver, MAT.METAL);

  return {
    grid: g,
    gripVox: [cx, 5, 11],
    secondaryVox: [cx, 7, 32],
    tipVox: [cx, 12, 50],
    axis: [0, 0, 1],
    face: [0, 1, 0],
  };
}

function cultRitualDagger(vs) {
  const g = createWeaponGrid(21, 58, 13, vs);
  const cx = 10;
  const cz = 6;
  const obsidian = pGlaze(0x1b1719, 0.10);
  const bronze = pMetal(0x8e6134, 0.12);
  const darkIron = 0x262123;
  const ember = 0xff621a;
  const emberCore = 0xffd65e;

  // Clawed bronze pommel cradling glowing ember core (y = 0..5)
  boxVox(g, cx - 2, 0, cz - 2, cx + 2, 2, cz + 2, bronze, MAT.BRASS);
  ellipsoidVox(g, cx, 3.2, cz, 1.8, 1.8, 1.8, ember, MAT.EMISSIVE);
  setVox(g, cx, 3, cz + 2, emberCore, MAT.EMISSIVE);
  setVox(g, cx, 3, cz - 2, emberCore, MAT.EMISSIVE);
  // Claw prongs clutching ember core
  for (const dx of [-2, 2]) {
    lineVox(g, [cx + dx, 1, cz], [cx + dx, 5, cz], darkIron, MAT.IRON);
  }

  // Obsidian-and-ash-linen wrapped grip (y = 5..17)
  sculptWrappedGrip(g, cx, cz, 5, 17, 1.6, {
    baseHex: 0x262123,
    wrapHex: 0x6e241b,
    bandHex: 0x161214,
    ferruleHex: 0x8e6134,
    baseMat: MAT.IRON,
    wrapMat: MAT.SILK,
    ferruleMat: MAT.BRASS,
    wrapPitch: 2.6,
  });

  // Asymmetric ritual kris horned guard (y = 17..22)
  boxVox(g, cx - 5, 17, cz - 2, cx + 5, 19, cz + 2, bronze, MAT.BRASS);
  for (const dir of [-1, 1]) {
    sculptTaperedTube(
      g,
      [
        { x: cx + dir * 4, y: 18, z: cz, r: 1.05 },
        { x: cx + dir * 7, y: 21, z: cz, r: 0.7 },
        { x: cx + dir * 6, y: 24, z: cz, r: 0.45 },
      ],
      (gt) => (gt > 0.65 ? ember : bronze(cx, 20, cz)),
      (gt) => (gt > 0.75 ? MAT.EMISSIVE : MAT.BRASS)
    );
  }
  setVox(g, cx, 18, cz + 2, emberCore, MAT.EMISSIVE);

  // Serpentine wavy 5-bend obsidian-bronze kris blade (y = 20..56)
  let prevX = cx;
  for (let y = 20; y <= 56; y += 1) {
    const t = (y - 20) / 36;
    const wave = Math.round(Math.sin(t * Math.PI * 3.8) * (1 - t * 0.45) * 2.6);
    const bx = cx + wave;
    const hw = t < 0.14 ? 3 : Math.max(0, Math.round(2.8 * (1 - t * 0.92)));
    // Guarantee strict 6-connection across wave inflections
    if (bx !== prevX) {
      setVox(g, Math.round((bx + prevX) * 0.5), y, cz, obsidian(bx, y, cz), MAT.GLAZE);
    }
    if (hw === 0) {
      setVox(g, bx, y, cz, emberCore, MAT.EMISSIVE);
    } else {
      for (let dx = -hw; dx <= hw; dx += 1) {
        const adx = Math.abs(dx);
        if (adx === hw) {
          setVox(g, bx + dx, y, cz, t > 0.62 ? 0xc28a45 : 0x453d47, t > 0.62 ? MAT.BRASS : MAT.GLAZE);
        } else if (adx === 0 && t < 0.68) {
          setVox(g, bx, y, cz, t < 0.3 ? ember : bronze(bx, y, cz), t < 0.3 ? MAT.EMISSIVE : MAT.BRASS);
        } else {
          setVox(g, bx + dx, y, cz, obsidian(bx + dx, y, cz), MAT.GLAZE);
        }
      }
      if (t < 0.65) {
        setVox(g, bx, y, cz + 1, bronze(bx, y, cz + 1), MAT.BRASS);
        setVox(g, bx, y, cz - 1, bronze(bx, y, cz - 1), MAT.BRASS);
      }
    }
    prevX = bx;
  }

  return { grid: g, gripVox: [cx, 11, cz], tipVox: [prevX, 56, cz], axis: [0, 1, 0], face: [0, 0, 1] };
}

function cultCenserStaff(vs) {
  const g = createWeaponGrid(39, 128, 29, vs);
  const cx = 19;
  const cz = 14;
  const iron = pMetal(0x2d2c32, 0.12);
  const ashIron = pMetal(0x4d4a4e, 0.13);
  const brass = pMetal(0x9a6d36, 0.10);
  const ember = 0xff5a19;
  const emberCore = 0xffe066;

  // Pointed blackened-iron butt spike (y = 0..7)
  cylY(g, cx, cz, 0, 7, (t) => 0.7 + t * 1.4, iron, MAT.IRON);

  // Fluted blackened iron staff shaft (y = 7..92)
  cylY(g, cx, cz, 7, 92, 1.85, iron, MAT.IRON);
  for (const ry of [24, 42, 60, 78, 88]) {
    discVox(g, cx, ry, cz, 2.5, 2.5, brass, MAT.BRASS);
  }
  sculptWrappedGrip(g, cx, cz, 44, 60, 2.2, {
    baseHex: 0x2d2c32,
    wrapHex: 0x7d231c,
    bandHex: 0x1a1518,
    ferruleHex: 0x9a6d36,
    baseMat: MAT.IRON,
    wrapMat: MAT.SILK,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.2,
  });
  sculptWrappedGrip(g, cx, cz, 66, 78, 2.2, {
    baseHex: 0x2d2c32,
    wrapHex: 0x7d231c,
    bandHex: 0x1a1518,
    ferruleHex: 0x4d4a4e,
    baseMat: MAT.IRON,
    wrapMat: MAT.SILK,
    ferruleMat: MAT.IRON,
    wrapPitch: 3.2,
  });

  // Flared crown base bowl / yoke (y = 89..95)
  cylY(g, cx, cz, 89, 95, (t) => 2.6 + t * 6.4, ashIron, MAT.IRON);
  discVox(g, cx, 94, cz, 9.2, 9.2, iron, MAT.IRON);

  // Cracked Ash-Crown Ring & 6 asymmetrical jagged crown spires (y = 95..124)
  const spireConfigs = [
    { ang: 0, h: 120, tilt: 2.5 },
    { ang: Math.PI / 3, h: 112, tilt: 1.8 }, // cracked shorter prong!
    { ang: (2 * Math.PI) / 3, h: 122, tilt: 2.2 },
    { ang: Math.PI, h: 119, tilt: 3.0 },
    { ang: (4 * Math.PI) / 3, h: 110, tilt: 2.0 }, // cracked shorter prong!
    { ang: (5 * Math.PI) / 3, h: 124, tilt: 1.6 },
  ];
  for (const sp of spireConfigs) {
    const bx = cx + Math.cos(sp.ang) * 8.0;
    const bz = cz + Math.sin(sp.ang) * 8.0;
    sculptTaperedTube(
      g,
      [
        { x: bx, y: 94, z: bz, r: 1.85 },
        { x: bx + Math.cos(sp.ang) * 2.0, y: 106, z: bz + Math.sin(sp.ang) * 2.0, r: 1.3 },
        { x: bx + Math.cos(sp.ang) * sp.tilt, y: sp.h, z: bz + Math.sin(sp.ang) * sp.tilt, r: 0.65 },
      ],
      (gt, x, y, z) => (gt > 0.72 ? brass(x, y, z) : ashIron(x, y, z)),
      (gt) => (gt > 0.72 ? MAT.BRASS : MAT.IRON)
    );
    // Arch cross-rib linking opposite sides inward at crown top for the hanging censer bar
    if (sp.ang === 0 || sp.ang === Math.PI) {
      sculptTaperedTube(
        g,
        [
          { x: bx + Math.cos(sp.ang) * 2.0, y: 116, z: bz, r: 1.2 },
          { x: cx + Math.cos(sp.ang) * 4.5, y: 124, z: cz, r: 1.1 },
          { x: cx, y: 126, z: cz, r: 1.35 },
        ],
        (_gt, x, y, z) => iron(x, y, z),
        MAT.IRON
      );
    }
  }
  // Open cracked brass crown ring anchored solidly to bowl rim via vertical iron struts
  let prevPt = null;
  for (let a = 0; a <= 24; a += 1) {
    const ang = (a / 24) * Math.PI * 2;
    const x = Math.round(cx + Math.cos(ang) * 8.2);
    const z = Math.round(cz + Math.sin(ang) * 8.2);
    if (a === 6 || a === 17) {
      prevPt = null;
      continue;
    }
    if (prevPt !== null) {
      lineVox(g, [prevPt[0], 99, prevPt[1]], [x, 99, z], brass(x, 99, z), MAT.BRASS);
    } else {
      setVox(g, x, 99, z, brass(x, 99, z), MAT.BRASS);
    }
    if (a % 3 === 0) {
      lineVox(g, [x, 94, z], [x, 99, z], ashIron(x, 96, z), MAT.IRON);
    }
    prevPt = [x, z];
  }

  // Hanging openwork Ember Censer suspended from apex arch by solid iron chain!
  lineVox(g, [cx, 126, cz], [cx, 113, cz], iron(cx, 118, cz), MAT.IRON);
  setVox(g, cx, 122, cz, brass(cx, 122, cz), MAT.BRASS);
  setVox(g, cx, 117, cz, brass(cx, 117, cz), MAT.BRASS);
  // Censer iron cage & glowing coals
  ellipsoidVox(g, cx, 108, cz, 4.4, 4.6, 4.4, ember, MAT.EMISSIVE);
  ellipsoidVox(g, cx, 108, cz, 2.5, 2.6, 2.5, emberCore, MAT.EMISSIVE);
  // Openwork cage bars wrapping glowing ember heart
  discVox(g, cx, 104, cz, 4.8, 4.8, iron, MAT.IRON);
  discVox(g, cx, 112, cz, 4.8, 4.8, iron, MAT.IRON);
  for (let a = 0; a < 4; a += 1) {
    const ang = (a * Math.PI) / 2;
    const rx = Math.round(cx + Math.cos(ang) * 4.8);
    const rz = Math.round(cz + Math.sin(ang) * 4.8);
    lineVox(g, [rx, 103, rz], [rx, 113, rz], iron(rx, 108, rz), MAT.IRON);
  }
  // Censer bottom drop finial pointing toward crown bowl
  lineVox(g, [cx, 103, cz], [cx, 99, cz], brass(cx, 101, cz), MAT.BRASS);

  return { grid: g, gripVox: [cx, 52, cz], secondaryVox: [cx, 72, cz], tipVox: [cx, 126, cz], axis: [0, 1, 0], face: [0, 0, 1] };
}

function pirateCutlass(vs) {
  const g = createWeaponGrid(27, 84, 15, vs);
  const baseX = 11;
  const cz = 7;
  const brass = pMetal(0xc4953f, 0.11);
  const brassDark = darken(0xc4953f, 0.68);
  const steel = pMetal(0xafb8c2, 0.10);
  const seaIron = pMetal(0x525d66, 0.14);
  const leather = pLeather(0x3a281c, 0.11);

  // Brass cap pommel
  sculptPommel(g, baseX, cz, 4, 2.4, 2.2, 0xc4953f, 0x7d5a24, MAT.BRASS, MAT.BRASS);

  // Ribbed dark leather/sharkskin grip (y = 4..18)
  sculptWrappedGrip(g, baseX, cz, 4, 18, 1.8, {
    baseHex: 0x3a281c,
    wrapHex: 0x5c3e2a,
    bandHex: 0x22160e,
    ferruleHex: 0xc4953f,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BRASS,
    wrapPitch: 2.8,
  });

  // Classic Brass Basket Knuckle-Bow & cupped shell guard (y = 3..21)
  boxVox(g, baseX - 3, 18, cz - 3, baseX + 5, 20, cz + 3, brass, MAT.BRASS);
  // Wide outer knuckle bow sweeping down into pommel
  sculptTaperedTube(
    g,
    [
      { x: baseX + 5, y: 19, z: cz, r: 1.15 },
      { x: baseX + 7, y: 12, z: cz, r: 1.1 },
      { x: baseX + 5, y: 5, z: cz, r: 1.0 },
      { x: baseX + 2, y: 3, z: cz, r: 0.9 },
    ],
    (_gt, x, y, z) => brass(x, y, z),
    MAT.BRASS
  );
  // Side basket ribs wrapping forward around knuckles (+/-Z)
  for (const sz of [-1, 1]) {
    sculptTaperedTube(
      g,
      [
        { x: baseX + 4, y: 19, z: cz + sz * 3, r: 0.85 },
        { x: baseX + 6, y: 12, z: cz + sz * 3, r: 0.8 },
        { x: baseX + 4, y: 6, z: cz + sz * 2, r: 0.75 },
        { x: baseX + 2, y: 3, z: cz + sz, r: 0.7 },
      ],
      () => brassDark,
      MAT.BRASS
    );
  }
  // Leather cheek pad inside guard
  setVox(g, baseX + 4, 18, cz, leather(baseX + 4, 18, cz), MAT.LEATHER);

  // Heavy sea-worn curved steel cutlass blade (y = 20..82)
  let prevX = baseX;
  for (let y = 20; y <= 82; y += 1) {
    const t = (y - 20) / 62;
    const curve = baseX + Math.round(t * t * 7.5);
    const width = t < 0.68 ? 5 : Math.max(1, Math.round(5 * (1 - (t - 0.68) / 0.32)));
    if (y > 20 && curve !== prevX) {
      const stepDir = curve > prevX ? 1 : -1;
      for (let bx = prevX + stepDir; bx !== curve + stepDir; bx += stepDir) {
        setVox(g, bx, y - 1, cz, seaIron(bx, y - 1, cz), MAT.IRON);
      }
    }
    for (let dx = 0; dx < width; dx += 1) {
      const x = curve + dx;
      if (dx === width - 1) {
        if (y === 44) continue; // small boarding parry nick
        setVox(g, x, y, cz, steel(x, y, cz), MAT.STEEL);
      } else if (dx === 0) {
        boxVox(g, x, y, cz - 1, x, y, cz + 1, seaIron(x, y, cz), MAT.IRON);
      } else {
        setVox(g, x, y, cz, mixShade(seaIron(x, y, cz), steel(x, y, cz), 0.55), MAT.STEEL);
      }
    }
    prevX = curve;
  }
  setVox(g, prevX, 82, cz, 0xd8e2ec, MAT.STEEL);

  return { grid: g, gripVox: [baseX, 11, cz], tipVox: [prevX, 82, cz], axis: [0, 1, 0], face: [0, 0, 1] };
}

function pirateBarnacleBuckler(vs) {
  const g = createWeaponGrid(53, 53, 17, vs);
  const cx = 26;
  const cy = 26;
  const cz = 6;
  const drift = pTimber(0x6b5842, 0.14);
  const driftDark = 0x3f3224;
  const brass = pMetal(0xb88b3f, 0.12);
  const verdigris = pMetal(0x4b8770, 0.14);
  const iron = pMetal(0x3f464d, 0.12);
  const barnacle = pStone(0xbeb8a8, 0.12);
  const barnacleRim = 0xded9ca;
  const leather = pLeather(0x4d3120, 0.11);

  const outerR = 25;
  const rimR = 21.5;

  // Arched convex circular driftwood buckler with brass rim & solid oak center backing
  for (let y = 1; y <= 51; y += 1) {
    for (let x = 1; x <= 51; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r > outerR) continue;
      const dome = Math.round(Math.max(0, 1 - (r / outerR) ** 2) * 3.5);
      const zFront = cz + dome;
      const isRim = r >= rimR;
      const isSeam = Math.abs((x + 2) % 8) === 0;

      if (isRim) {
        const usePatina = (x * 3 + y * 5) % 13 < 3;
        const c = usePatina ? verdigris(x, y, zFront) : brass(x, y, zFront);
        setVox(g, x, y, zFront, c, MAT.BRASS);
        setVox(g, x, y, zFront - 1, c, MAT.BRASS);
        // Outer iron bumper stud flush on rim face
        if (r > outerR - 1.4 && (Math.round(Math.atan2(dy, dx) * 4) % 2 === 0)) {
          setVox(g, x, y, zFront, 0x707780, MAT.IRON);
        }
      } else {
        const c = isSeam ? driftDark : drift(x, y, zFront);
        setVox(g, x, y, zFront, c, MAT.TIMBER);
        // Solid oak dome backing connecting flush down to cz - 1 behind central grip
        const zBack = r <= 12 ? cz - 1 : zFront - 1;
        for (let z = zBack; z < zFront; z += 1) {
          setVox(g, x, y, z, driftDark, MAT.TIMBER);
        }
      }
    }
  }

  // Brass rim rivets seated flush on convex rim face
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(a) * 23);
    const ry = Math.round(cy + Math.sin(a) * 23);
    const rr = Math.hypot(rx - cx, ry - cy);
    const rz = cz + Math.round(Math.max(0, 1 - (rr / outerR) ** 2) * 3.5);
    setVox(g, rx, ry, rz, 0x626970, MAT.IRON);
  }

  // Proud Cast Brass Anchor Boss bolted dead center on convex front face (+Z)
  for (let y = cy - 7; y <= cy + 7; y += 1) {
    for (let x = cx - 7; x <= cx + 7; x += 1) {
      if ((x - cx) ** 2 + (y - cy) ** 2 <= 49) {
        setVox(g, x, y, cz + 4, verdigris(x, y, cz + 4), MAT.BRASS);
        if ((x - cx) ** 2 + (y - cy) ** 2 <= 30) {
          setVox(g, x, y, cz + 5, brass(x, y, cz + 5), MAT.BRASS);
        }
      }
    }
  }
  // Anchor shank, cross-stock, ring, and twin curved flukes proud at z = cz + 6..7
  boxVox(g, cx - 1, cy - 5, cz + 6, cx + 1, cy + 5, cz + 6, brass, MAT.BRASS);
  boxVox(g, cx - 5, cy + 2, cz + 6, cx + 5, cy + 3, cz + 6, brass, MAT.BRASS);
  boxVox(g, cx - 2, cy + 6, cz + 6, cx + 2, cy + 6, cz + 6, 0xdeba66, MAT.BRASS);
  // Curved anchor flukes
  lineVox(g, [cx, cy - 5, cz + 6], [cx - 5, cy - 3, cz + 6], 0xdeba66, MAT.BRASS);
  lineVox(g, [cx - 5, cy - 3, cz + 6], [cx - 6, cy, cz + 6], 0xdeba66, MAT.BRASS);
  lineVox(g, [cx, cy - 5, cz + 6], [cx + 5, cy - 3, cz + 6], 0xdeba66, MAT.BRASS);
  lineVox(g, [cx + 5, cy - 3, cz + 6], [cx + 6, cy, cz + 6], 0xdeba66, MAT.BRASS);

  // Encrusted Barnacle Clusters clinging naturally to rim & lower-left/upper-right quadrants
  const barnacles = [
    [13, 16, 2.8], [17, 13, 2.1], [11, 21, 1.9],
    [38, 36, 2.6], [41, 32, 2.0], [34, 40, 1.8],
    [14, 37, 2.2], [36, 15, 2.3],
  ];
  for (const [bx, by, br] of barnacles) {
    const r = Math.hypot(bx - cx, by - cy);
    const zBase = cz + Math.round(Math.max(0, 1 - (r / outerR) ** 2) * 3.5);
    ellipsoidVox(g, bx, by, zBase + 1, br, br, 1.8, barnacle, MAT.STONE);
    setVox(g, bx, by, zBase + 3, barnacleRim, MAT.BONE);
    // Tiny hollow volcano crater inside larger barnacles
    if (br >= 2.2) {
      setVox(g, bx, by, zBase + 3, 0x3b3832, MAT.STONE);
    }
  }

  // Sturdy rear iron hand-grip & riveted leather forearm brace (-Z) flush against solid wood
  boxVox(g, cx - 7, cy - 6, cz - 1, cx + 7, cy + 6, cz - 1, leather, MAT.LEATHER);
  boxVox(g, cx - 7, cy - 5, cz - 2, cx - 6, cy + 5, cz - 2, brass, MAT.BRASS);
  boxVox(g, cx + 6, cy - 5, cz - 2, cx + 7, cy + 5, cz - 2, brass, MAT.BRASS);
  // Central vertical grip bar with raised iron brackets
  boxVox(g, cx - 1, cy - 5, cz - 4, cx + 1, cy + 5, cz - 4, leather, MAT.LEATHER);
  lineVox(g, [cx, cy - 5, cz - 1], [cx, cy - 5, cz - 4], iron(cx, cy - 5, cz - 2), MAT.IRON);
  lineVox(g, [cx, cy + 5, cz - 1], [cx, cy + 5, cz - 4], iron(cx, cy + 5, cz - 2), MAT.IRON);
  boxVox(g, cx - 2, cy - 6, cz - 2, cx + 2, cy - 5, cz - 1, iron, MAT.IRON);
  boxVox(g, cx - 2, cy + 5, cz - 2, cx + 2, cy + 6, cz - 1, iron, MAT.IRON);

  return { grid: g, gripVox: [cx, cy, cz - 4], tipVox: null, axis: [0, 1, 0], face: [0, 0, 1] };
}

export const GROUP_B_BUILDERS = Object.freeze({
  mra_skeleton_t1_corroded_gladius: skeletonGladius,
  mra_skeleton_t2_bellbronze_halberd: skeletonHalberd,
  mra_skeleton_t3_crypt_warden_greatsword: skeletonGreatsword,
  mra_lizardfolk_t1_reed_bone_harpoon: lizardfolkHarpoon,
  mra_lizardfolk_t2_obsidian_macuahuitl: lizardfolkMacuahuitl,
  mra_ogre_t2_ironbanded_tree_maul: ogreTreeMaul,
  mra_troll_t3_mammoth_rib_greatclub: trollMammothClub,
  mra_drow_t2_venom_curved_sabre: drowVenomSabre,
  mra_drow_t3_spidersilk_hand_crossbow: drowHandCrossbow,
  mra_cult_t2_cinder_ritual_dagger: cultRitualDagger,
  mra_cult_t3_cracked_crown_censer_staff: cultCenserStaff,
  mra_pirate_t1_boarding_cutlass: pirateCutlass,
  mra_pirate_t2_barnacle_buckler: pirateBarnacleBuckler,
});
