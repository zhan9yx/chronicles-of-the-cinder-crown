/**
 * @file src/content/packs/weapons_tools/monster_race_arsenal/weaponsGroupA.js
 * Craft-sculpted procedural voxel builders for Group A (11 weapons):
 *   - Goblin (3): jagged shiv, rust choppa, skull shaman staff
 *   - Orc / Redfang (3): notched cleaver, ironjaw battleaxe, redfang warchief greataxe
 *   - Kobold (3): mining pick-spear, candle-fuse crossbow, geode sapper maul
 *   - Boarfolk (2): tusk club, ironbound winged boar spear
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
} from './sculptHelpers.js';

function goblinShiv(vs) {
  const g = createWeaponGrid(21, 56, 11, vs);
  const cx = 10;
  const cz = 5;
  const iron = pMetal(0x524b47, 0.14);
  const rust = pMetal(0x7c4429, 0.15);
  const steel = pMetal(0xa3a9b0, 0.08);
  const rag = pFabric(0x7d6d54, 0.14);
  const ragDark = 0x4d4131;
  const wood = pTimber(0x593d28);

  // Crude iron pommel peg
  sculptPommel(g, cx, cz, 3, 1.8, 1.6, 0x4b443e, 0x805734, MAT.IRON, MAT.BRASS);

  // Skewed rag-wrapped handle (y = 3..16)
  sculptWrappedGrip(g, cx, cz, 3, 16, 1.6, {
    baseHex: 0x593d28,
    wrapHex: 0x827054,
    bandHex: ragDark,
    ferruleHex: 0x4c4540,
    baseMat: MAT.TIMBER,
    wrapMat: MAT.FABRIC,
    ferruleMat: MAT.IRON,
    wrapPitch: 2.6,
  });
  // Loose rag tail hanging along pommel cheek (6-connected)
  setVox(g, cx - 2, 6, cz, rag(cx - 2, 6, cz), MAT.FABRIC);
  sculptHangingStrip(g, cx - 2, 5, cz, 3, (i) => (i === 2 ? ragDark : rag(cx - 2, 5 - i, cz)), MAT.FABRIC);

  // Bent scrap-iron guard flange with rivets
  boxVox(g, cx - 4, 16, cz - 2, cx + 5, 17, cz + 2, iron, MAT.IRON);
  boxVox(g, cx - 5, 17, cz - 1, cx - 4, 18, cz + 1, rust, MAT.IRON);
  setVox(g, cx + 5, 18, cz, 0x9b7240, MAT.BRASS);
  setVox(g, cx - 3, 16, cz + 2, 0x9b7240, MAT.BRASS);
  setVox(g, cx + 3, 16, cz - 2, 0x9b7240, MAT.BRASS);

  // Jagged riveted scrap blade (y = 18..53)
  for (let y = 18; y <= 53; y += 1) {
    const t = (y - 18) / 35;
    const shift = Math.round(t * t * 1.6);
    const left = Math.round(t < 0.72 ? -3 + t * 1.4 : -2 + (t - 0.72) * 8);
    const right = Math.round(t < 0.65 ? 3 : 3 - (t - 0.65) * 8.5);
    const lo = cx + shift + left;
    const hi = cx + shift + right;
    for (let x = lo; x <= hi; x += 1) {
      if (x === hi) {
        setVox(g, x, y, cz, steel(x, y, cz), MAT.STEEL);
      } else if (x === lo) {
        setVox(g, x, y, cz, y % 5 < 2 ? rust(x, y, cz) : iron(x, y, cz), MAT.IRON);
        if (t < 0.65) setVox(g, x, y, cz + 1, iron(x, y, cz + 1), MAT.IRON);
      } else {
        const useRust = (y > 26 && y < 38 && x < cx + shift) || ((x + y) % 11 === 0);
        setVox(g, x, y, cz, useRust ? rust(x, y, cz) : iron(x, y, cz), MAT.IRON);
        if (Math.abs(x - (cx + shift)) <= 1 && t < 0.74) {
          setVox(g, x, y, cz + 1, iron(x, y, cz + 1), MAT.IRON);
          setVox(g, x, y, cz - 1, iron(x, y, cz - 1), MAT.IRON);
        }
      }
    }
    // Jagged saw-teeth notches on spine edge (-X)
    if (y >= 24 && y <= 43 && y % 6 === 0) {
      setVox(g, lo - 1, y, cz, rust(lo - 1, y, cz), MAT.IRON);
      setVox(g, lo - 1, y + 1, cz, steel(lo - 1, y + 1, cz), MAT.STEEL);
    }
  }
  // Scrap patch rivets along mid-blade
  for (const ry of [23, 29, 36]) {
    setVox(g, cx, ry, cz + 1, 0x9b7240, MAT.BRASS);
    setVox(g, cx, ry, cz - 1, 0x9b7240, MAT.BRASS);
  }
  // Wood core peeking through split tang collar
  setVox(g, cx, 18, cz + 2, wood(cx, 18, cz + 2), MAT.TIMBER);

  return { grid: g, gripVox: [cx, 10, cz], tipVox: [cx + 2, 53, cz], axis: [0, 1, 0], face: [0, 0, 1] };
}

function goblinChoppa(vs) {
  const g = createWeaponGrid(33, 72, 13, vs);
  const cx = 13;
  const cz = 6;
  const iron = pMetal(0x4b4642, 0.14);
  const rust = pMetal(0x7d4224, 0.16);
  const steel = pMetal(0xa8afb6, 0.08);
  const wood = pTimber(0x5c3e24, 0.12);
  const brass = pMetal(0x9a7340, 0.10);

  // Heavy iron ring pommel
  sculptPommel(g, cx, cz, 4, 2.5, 2.2, 0x4b4642, 0x7d4224, MAT.IRON, MAT.IRON);

  // Slightly bent oak handle with rope cross-wraps
  for (let y = 4; y <= 63; y += 1) {
    const lean = Math.round(Math.sin((y / 63) * Math.PI) * -1.4);
    discVox(g, cx + lean, y, cz, 1.85, 1.65, wood, MAT.TIMBER);
  }
  sculptWrappedGrip(g, cx - 1, cz, 10, 26, 2.05, {
    baseHex: 0x5c3e24,
    wrapHex: 0x9a825a,
    bandHex: 0x4a3927,
    ferruleHex: 0x524942,
    baseMat: MAT.TIMBER,
    wrapMat: MAT.FABRIC,
    ferruleMat: MAT.IRON,
    wrapPitch: 2.8,
  });

  // Iron clamping bands around socket
  for (const by of [44, 48, 56, 62]) {
    const lean = Math.round(Math.sin((by / 63) * Math.PI) * -1.4);
    boxVox(g, cx + lean - 2, by, cz - 2, cx + lean + 3, by + 1, cz + 2, iron, MAT.IRON);
    setVox(g, cx + lean - 2, by, cz + 2, brass(cx, by, cz), MAT.BRASS);
    setVox(g, cx + lean + 3, by, cz - 2, brass(cx, by, cz), MAT.BRASS);
  }

  // Broad notched cleaver-axe blade (+X)
  for (let y = 42; y <= 68; y += 1) {
    const t = (y - 42) / 26;
    const reach = Math.round(10 + Math.sin(t * Math.PI * 0.85) * 6.5);
    const lean = Math.round(Math.sin((y / 63) * Math.PI) * -1.4);
    const xStart = cx + lean + 1;
    const xEnd = cx + lean + reach;
    for (let x = xStart; x <= xEnd; x += 1) {
      // Two authentic battle notches carved out of edge
      if ((y === 50 || y === 51) && x >= xEnd - 2) continue;
      if ((y === 60) && x >= xEnd - 1) continue;
      const dEdge = xEnd - x;
      if (dEdge <= 1) {
        setVox(g, x, y, cz, steel(x, y, cz), MAT.STEEL);
      } else if (dEdge === 2) {
        setVox(g, x, y, cz, mixShade(iron(x, y, cz), steel(x, y, cz), 0.5), MAT.IRON);
        setVox(g, x, y, cz + 1, iron(x, y, cz + 1), MAT.IRON);
        setVox(g, x, y, cz - 1, iron(x, y, cz - 1), MAT.IRON);
      } else {
        const isRusty = (x + y * 3) % 9 < 2 || y > 62;
        const c = isRusty ? rust(x, y, cz) : iron(x, y, cz);
        boxVox(g, x, y, cz - 1, x, y, cz + 1, c, MAT.IRON);
        if (x < xStart + 4 && y >= 45 && y <= 63) {
          setVox(g, x, y, cz + 2, iron(x, y, cz + 2), MAT.IRON);
          setVox(g, x, y, cz - 2, iron(x, y, cz - 2), MAT.IRON);
        }
      }
    }
  }
  // Copper scrap rivets across blade belly
  for (const [rx, ry] of [[19, 47], [21, 55], [18, 63]]) {
    boxVox(g, rx, ry, cz - 2, rx, ry, cz + 2, brass(rx, ry, cz), MAT.BRASS);
  }

  // Curved back spike (-X) and jagged top beak horn
  sculptTaperedTube(
    g,
    [
      { x: cx - 2, y: 55, z: cz, r: 1.5 },
      { x: cx - 7, y: 56.5, z: cz, r: 1.0 },
      { x: cx - 11, y: 54.5, z: cz, r: 0.5 },
    ],
    (gt) => (gt > 0.7 ? steel(0, 55, cz) : iron(0, 55, cz)),
    (gt) => (gt > 0.7 ? MAT.STEEL : MAT.IRON)
  );
  sculptTaperedTube(
    g,
    [
      { x: cx + 2, y: 65, z: cz, r: 1.6 },
      { x: cx + 4, y: 69, z: cz, r: 1.0 },
      { x: cx + 6, y: 71, z: cz, r: 0.5 },
    ],
    () => rust(cx, 69, cz),
    MAT.IRON
  );

  return { grid: g, gripVox: [cx - 1, 18, cz], tipVox: [28, 56, cz], axis: [0, 1, 0], face: [0, 0, 1] };
}

function goblinSkullStaff(vs) {
  const g = createWeaponGrid(35, 122, 25, vs);
  const cx = 17;
  const cz = 12;
  const bark = pTimber(0x4a3626, 0.14);
  const bone = pBone(0xe0d5bb, 0.08);
  const boneDark = 0x8f826a;
  const hornCol = pBone(0x4d4337, 0.12);
  const rag = pFabric(0x6e4f37, 0.12);

  // Grounded bone-iron ferrule butt
  sculptPommel(g, cx, cz, 5, 2.2, 2.2, 0x4b4642, 0xcabca0, MAT.IRON, MAT.BONE);

  // Gnarled winding deadwood shaft (y = 5..90)
  const shaftPts = [
    { x: cx, y: 5, z: cz, r: 1.9 },
    { x: cx + 1.8, y: 24, z: cz - 1.0, r: 1.75 },
    { x: cx - 1.5, y: 48, z: cz + 1.2, r: 1.8 },
    { x: cx + 1.4, y: 72, z: cz - 0.8, r: 1.95 },
    { x: cx, y: 90, z: cz, r: 2.3 },
  ];
  sculptTaperedTube(g, shaftPts, (_gt, x, y, z) => bark(x, y, z), MAT.TIMBER);

  // Wrapped rag grips along lower and upper hand zones
  sculptWrappedGrip(g, cx - 1, cz + 1, 38, 52, 2.1, {
    baseHex: 0x4a3626,
    wrapHex: 0x8a6445,
    bandHex: 0x3b2a1c,
    ferruleHex: 0x625747,
    baseMat: MAT.TIMBER,
    wrapMat: MAT.FABRIC,
    ferruleMat: MAT.IRON,
    wrapPitch: 3.4,
  });
  sculptWrappedGrip(g, cx + 1, cz - 1, 64, 76, 2.1, {
    baseHex: 0x4a3626,
    wrapHex: 0x7e4230,
    bandHex: 0x3d241c,
    ferruleHex: 0x9b7240,
    baseMat: MAT.TIMBER,
    wrapMat: MAT.FABRIC,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.2,
  });

  // Bone cradle branches & dangling fetish charms (6-connected!)
  for (const dir of [-1, 1]) {
    sculptTaperedTube(
      g,
      [
        { x: cx, y: 84, z: cz, r: 1.5 },
        { x: cx + dir * 7, y: 87, z: cz + dir * 1, r: 1.15 },
        { x: cx + dir * 11, y: 92, z: cz, r: 0.75 },
      ],
      (_gt, x, y, z) => bark(x, y, z),
      MAT.TIMBER
    );
    // Dangling cord + bleached bone beads/ribs anchored solidly into branch underside (y = 89)
    const hx = cx + dir * 8;
    lineVox(g, [hx, 89, cz], [hx, 85, cz], rag(hx, 87, cz), MAT.FABRIC);
    sculptHangingStrip(g, hx, 85, cz, 12, (i) => (i >= 5 && i % 3 !== 0 ? bone(hx, 85 - i, cz) : rag(hx, 85 - i, cz)),
      (i) => (i >= 5 && i % 3 !== 0 ? MAT.BONE : MAT.FABRIC));
    boxVox(g, hx - 1, 74, cz, hx + 1, 75, cz, bone, MAT.BONE);
  }

  // Bone collar necklace at skull base
  boxVox(g, cx - 4, 88, cz - 4, cx + 4, 90, cz + 4, boneDark, MAT.BONE);

  // Sculpted horned skull topper (y = 91..109)
  ellipsoidVox(g, cx, 100, cz - 1, 5.8, 7.0, 5.5, bone, MAT.BONE);
  // Protruding snout / maxilla forward (+Z)
  boxVox(g, cx - 3, 93, cz + 2, cx + 3, 97, cz + 7, bone, MAT.BONE);
  // Upper teeth & mandible rim
  for (let tx = -2; tx <= 2; tx += 2) {
    setVox(g, cx + tx, 92, cz + 7, 0xf2ebd7, MAT.BONE);
  }
  // Hollow deep eye sockets & nasal cavity
  clearBoxVox(g, cx - 4, 98, cz + 3, cx - 1, 102, cz + 6);
  clearBoxVox(g, cx + 1, 98, cz + 3, cx + 4, 102, cz + 6);
  clearBoxVox(g, cx - 1, 95, cz + 6, cx + 1, 97, cz + 8);
  // Ember crystal glowing inside skull cavity & eye embers
  ellipsoidVox(g, cx, 100, cz + 1, 2.2, 2.6, 2.2, 0xff7b29, MAT.EMISSIVE);
  setVox(g, cx - 2, 100, cz + 3, 0xffc652, MAT.EMISSIVE);
  setVox(g, cx + 2, 100, cz + 3, 0xffc652, MAT.EMISSIVE);
  // Exposed brow-ridge ember crystal jewel
  boxVox(g, cx - 1, 104, cz + 4, cx + 1, 106, cz + 5, 0xff8d2e, MAT.EMISSIVE);
  setVox(g, cx, 105, cz + 5, 0xffe28a, MAT.EMISSIVE);

  // Sweeping ridged goat/ram horns curling up & back
  for (const dir of [-1, 1]) {
    sculptTaperedTube(
      g,
      [
        { x: cx + dir * 4, y: 105, z: cz - 1, r: 2.2 },
        { x: cx + dir * 10, y: 110, z: cz - 3, r: 1.7 },
        { x: cx + dir * 14, y: 116, z: cz - 1, r: 1.15 },
        { x: cx + dir * 11, y: 120, z: cz + 3, r: 0.65 },
      ],
      (gt, x, y, z) => (gt < 0.55 ? hornCol(x, y, z) : mixShade(0x6e604b, 0xd8cdb5, (gt - 0.55) / 0.45)),
      (gt) => (gt < 0.5 ? MAT.CHITIN : MAT.BONE)
    );
  }

  return { grid: g, gripVox: [cx - 1, 45, cz + 1], secondaryVox: [cx + 1, 70, cz - 1], tipVox: [cx, 107, cz - 1], axis: [0, 1, 0], face: [0, 0, 1] };
}

function orcCleaver(vs) {
  const g = createWeaponGrid(27, 80, 13, vs);
  const cx = 11;
  const cz = 6;
  const iron = pMetal(0x3f434a, 0.12);
  const steel = pMetal(0xb5bcc4, 0.08);
  const darkMetal = 0x26292e;
  const leather = pLeather(0x523120, 0.10);
  const brass = pMetal(0x9e713c, 0.10);

  // Heavy brutal pommel slab
  sculptPommel(g, cx, cz, 4, 2.8, 2.3, 0x3b3d42, 0x9e713c, MAT.IRON, MAT.BRASS);

  // Broad leather-wrapped grip + heavy looped strap guard
  sculptWrappedGrip(g, cx, cz, 4, 20, 2.0, {
    baseHex: 0x4b2c1d,
    wrapHex: 0x7a4a2f,
    bandHex: 0x2d1a10,
    ferruleHex: 0x3f434a,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.IRON,
    wrapPitch: 3.0,
  });
  // Thick leather knuckle-strap guard bow wrapping forward (+X)
  sculptTaperedTube(
    g,
    [
      { x: cx + 2, y: 3, z: cz, r: 1.0 },
      { x: cx + 5, y: 8, z: cz, r: 1.0 },
      { x: cx + 5, y: 15, z: cz, r: 1.0 },
      { x: cx + 2, y: 20, z: cz, r: 1.0 },
    ],
    (_gt, x, y, z) => leather(x, y, z),
    MAT.LEATHER
  );
  setVox(g, cx + 6, 11, cz, brass(cx + 6, 11, cz), MAT.BRASS);
  setVox(g, cx + 6, 12, cz, brass(cx + 6, 12, cz), MAT.BRASS);

  // Heavy bolted guard plate (y = 20..23)
  boxVox(g, cx - 4, 20, cz - 2, cx + 6, 22, cz + 2, darkMetal, MAT.IRON);
  for (const dx of [-3, 0, 4]) {
    setVox(g, cx + dx, 21, cz + 2, brass(cx, 21, cz), MAT.BRASS);
    setVox(g, cx + dx, 21, cz - 2, brass(cx, 21, cz), MAT.BRASS);
  }

  // Massive forward-flaring butcher cleaver blade (y = 23..77)
  for (let y = 23; y <= 77; y += 1) {
    const t = (y - 23) / 54;
    const xLo = cx - 4;
    const xHi = Math.round(cx + 4 + Math.min(8, t * 9.5) - (t > 0.88 ? (t - 0.88) * 32 : 0));
    for (let x = xLo; x <= xHi; x += 1) {
      // Battle notches carved into cutting edge
      if ((y === 38 || y === 39) && x >= xHi - 2) continue;
      if ((y === 55) && x >= xHi - 1) continue;
      // Classic hanging butcher hole near top front corner
      if (y >= 67 && y <= 71 && x >= cx - 2 && x <= cx + 1) continue;

      if (x >= xHi - 1) {
        setVox(g, x, y, cz, steel(x, y, cz), MAT.STEEL);
      } else if (x <= xLo + 1) {
        boxVox(g, x, y, cz - 2, x, y, cz + 2, darkMetal, MAT.IRON);
      } else if (x === xHi - 2) {
        setVox(g, x, y, cz, mixShade(iron(x, y, cz), steel(x, y, cz), 0.45), MAT.IRON);
        setVox(g, x, y, cz + 1, iron(x, y, cz + 1), MAT.IRON);
        setVox(g, x, y, cz - 1, iron(x, y, cz - 1), MAT.IRON);
      } else {
        boxVox(g, x, y, cz - 1, x, y, cz + 1, iron(x, y, cz), MAT.IRON);
      }
    }
  }
  // Crimson clan hash-marks on flat spine
  for (const ry of [31, 35, 46]) {
    boxVox(g, cx - 1, ry, cz + 2, cx + 1, ry, cz + 2, 0x9b1f1c, MAT.GLAZE);
    boxVox(g, cx - 1, ry, cz - 2, cx + 1, ry, cz - 2, 0x9b1f1c, MAT.GLAZE);
  }

  return { grid: g, gripVox: [cx, 12, cz], tipVox: [cx + 8, 76, cz], axis: [0, 1, 0], face: [0, 0, 1] };
}

function orcIronjawAxe(vs) {
  const g = createWeaponGrid(39, 76, 15, vs);
  const cx = 16;
  const cz = 7;
  const iron = pMetal(0x41464d, 0.12);
  const steel = pMetal(0xb8c0c8, 0.08);
  const darkIron = 0x26292f;
  const wood = pTimber(0x4f3522, 0.12);
  const bone = pBone(0xe6dcc5, 0.08);
  const red = pGlaze(0x9a1e1a, 0.08);

  // Spiked butt cap
  sculptPommel(g, cx, cz, 4, 2.3, 2.3, 0x3b3e45, 0x9a1e1a, MAT.IRON, MAT.GLAZE);
  setVox(g, cx, 0, cz, 0xb8c0c8, MAT.STEEL);

  // Heavy ironwood shaft with leather grip & iron cheek straps
  cylY(g, cx, cz, 4, 68, 2.0, wood, MAT.TIMBER);
  sculptWrappedGrip(g, cx, cz, 12, 30, 2.35, {
    baseHex: 0x4b2e1e,
    wrapHex: 0x7e3124,
    bandHex: 0x2a1811,
    ferruleHex: 0x41464d,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.IRON,
    wrapPitch: 3.0,
    midBand: true,
  });
  for (let y = 34; y <= 67; y += 1) {
    setVox(g, cx + 2, y, cz, darkIron, MAT.IRON);
    setVox(g, cx - 2, y, cz, darkIron, MAT.IRON);
  }

  // Sculpted Iron Jawbone Collar (y = 50..60) with protruding tusks
  boxVox(g, cx - 3, 50, cz - 3, cx + 3, 59, cz + 3, darkIron, MAT.IRON);
  for (const dz of [-3, 3]) {
    for (let dx = -2; dx <= 2; dx += 2) {
      setVox(g, cx + dx, 52, cz + dz, bone(cx + dx, 52, cz + dz), MAT.BONE);
      setVox(g, cx + dx, 57, cz + dz, bone(cx + dx, 57, cz + dz), MAT.BONE);
    }
    // Lower iron jaw tusks curving upward around collar
    sculptTaperedTube(
      g,
      [
        { x: cx + 2, y: 51, z: cz + dz, r: 0.9 },
        { x: cx + 5, y: 53, z: cz + dz * 1.15, r: 0.7 },
        { x: cx + 6, y: 57, z: cz + dz * 0.9, r: 0.45 },
      ],
      () => bone(cx, 54, cz),
      MAT.BONE
    );
  }

  // Thick serrated bearded axe blade (+X) with sweeping lower beard hook
  for (let y = 36; y <= 72; y += 1) {
    const t = (y - 36) / 36;
    const xEnd = Math.round(cx + 11 + (t < 0.48 ? t * 16 : 7.6 + Math.sin((t - 0.48) * Math.PI * 1.25) * 4.0));
    const xStart = t < 0.36 ? cx + 7 - Math.round(t * 14) : cx + 2;
    for (let x = xStart; x <= xEnd; x += 1) {
      const dEdge = xEnd - x;
      if (dEdge === 0) {
        // Serrated lower beard teeth
        if (t < 0.38 && y % 3 === 1) continue;
        setVox(g, x, y, cz, steel(x, y, cz), MAT.STEEL);
      } else if (dEdge === 1) {
        setVox(g, x, y, cz, mixShade(iron(x, y, cz), steel(x, y, cz), 0.55), MAT.IRON);
        setVox(g, x, y, cz + 1, iron(x, y, cz + 1), MAT.IRON);
        setVox(g, x, y, cz - 1, iron(x, y, cz - 1), MAT.IRON);
      } else {
        const isStripe = Math.abs(y - 55) <= 2 && x >= cx + 5 && x <= xEnd - 3;
        boxVox(g, x, y, cz - 1, x, y, cz + 1, isStripe ? red(x, y, cz) : iron(x, y, cz), isStripe ? MAT.GLAZE : MAT.IRON);
      }
    }
  }
  // Rear spike / hammer fluke (-X)
  sculptTaperedTube(
    g,
    [
      { x: cx - 3, y: 56, z: cz, r: 1.9 },
      { x: cx - 8, y: 57, z: cz, r: 1.3 },
      { x: cx - 13, y: 59, z: cz, r: 0.55 },
    ],
    (gt) => (gt > 0.65 ? steel(cx, 58, cz) : darkIron),
    (gt) => (gt > 0.65 ? MAT.STEEL : MAT.IRON)
  );
  // Top crown spike
  cylY(g, cx, cz, 68, 74, (t) => 1.8 * (1 - t * 0.72), (_x, _y, _z, t) => (t > 0.5 ? steel(cx, 72, cz) : darkIron), (t) => (t > 0.5 ? MAT.STEEL : MAT.IRON));

  return { grid: g, gripVox: [cx, 20, cz], tipVox: [34, 62, cz], axis: [0, 1, 0], face: [0, 0, 1] };
}

function orcWarchiefGreataxe(vs) {
  const g = createWeaponGrid(57, 116, 21, vs);
  const cx = 28;
  const cz = 10;
  const iron = pMetal(0x3a3e45, 0.12);
  const darkIron = 0x22252b;
  const steel = pMetal(0xbec6cf, 0.08);
  const lacquer = pGlaze(0x9e1818, 0.09);
  const brass = pMetal(0xb8863d, 0.09);
  const wood = pTimber(0x452b1b, 0.11);

  // Brutal horned pommel
  sculptPommel(g, cx, cz, 6, 3.3, 3.0, 0x2b2e35, 0xb8863d, MAT.IRON, MAT.BRASS);
  cylY(g, cx, cz, 0, 2, (t) => 1.2 + t * 0.8, 0xbec6cf, MAT.STEEL);

  // Reinforced great haft (y = 6..96) with two-handed leather grips
  cylY(g, cx, cz, 6, 96, 2.35, wood, MAT.TIMBER);
  sculptWrappedGrip(g, cx, cz, 22, 42, 2.75, {
    baseHex: 0x3f2318,
    wrapHex: 0x8a241d,
    bandHex: 0x24140e,
    ferruleHex: 0xb8863d,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.SILK,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.4,
    midBand: true,
  });
  sculptWrappedGrip(g, cx, cz, 54, 72, 2.75, {
    baseHex: 0x3f2318,
    wrapHex: 0x8a241d,
    bandHex: 0x24140e,
    ferruleHex: 0x3a3e45,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.SILK,
    ferruleMat: MAT.IRON,
    wrapPitch: 3.4,
  });

  // Heavy iron langet bars & central horned boss
  for (let y = 70; y <= 98; y += 1) {
    boxVox(g, cx - 3, y, cz - 1, cx + 3, y, cz + 1, darkIron, MAT.IRON);
  }
  ellipsoidVox(g, cx, 90, cz, 5.0, 6.2, 4.8, iron, MAT.IRON);
  boxVox(g, cx - 2, 87, cz - 5, cx + 2, 93, cz + 5, lacquer, MAT.GLAZE);
  boxVox(g, cx - 1, 88, cz - 6, cx + 1, 92, cz + 6, brass, MAT.BRASS);

  // Twin Trophy Iron Rings suspended beneath head lugs (6-connected!)
  for (const dir of [-1, 1]) {
    boxVox(g, cx + dir * 3, 74, cz - 1, cx + dir * 6, 76, cz + 1, brass, MAT.BRASS);
    // Hanging solid ring (diamond loop)
    const rx = cx + dir * 5;
    lineVox(g, [rx - 2, 74, cz], [rx - 2, 68, cz], brass(rx, 70, cz), MAT.BRASS);
    lineVox(g, [rx + 2, 74, cz], [rx + 2, 68, cz], brass(rx, 70, cz), MAT.BRASS);
    lineVox(g, [rx - 2, 68, cz], [rx + 2, 68, cz], brass(rx, 68, cz), MAT.BRASS);
    lineVox(g, [rx - 2, 74, cz], [rx + 2, 74, cz], brass(rx, 74, cz), MAT.BRASS);
    // Hanging red-lacquer trophy tag inside ring underside
    sculptHangingStrip(g, rx, 67, cz, 5, (i) => (i < 3 ? 0x9e1818 : 0xdcccb0), (i) => (i < 3 ? MAT.SILK : MAT.BONE));
  }

  // Massive symmetric Double-Bit Spiked Greataxe Wings (y = 75..107)
  for (const dir of [-1, 1]) {
    for (let y = 74; y <= 108; y += 1) {
      const t = (y - 74) / 34;
      const arch = Math.sin(t * Math.PI);
      const xReach = Math.round(11 + arch * 15);
      const xNeck = Math.round(3 + (1 - arch) * 2.5);
      for (let dx = xNeck; dx <= xReach; dx += 1) {
        const x = cx + dir * dx;
        const dEdge = xReach - dx;
        // Cutaway crescent notches along inner top/bottom shoulders
        if ((y < 79 || y > 103) && dx >= 6 && dx <= 12) continue;

        if (dEdge <= 1) {
          setVox(g, x, y, cz, steel(x, y, cz), MAT.STEEL);
        } else if (dEdge === 2) {
          setVox(g, x, y, cz, mixShade(iron(x, y, cz), steel(x, y, cz), 0.55), MAT.IRON);
          setVox(g, x, y, cz + 1, iron(x, y, cz + 1), MAT.IRON);
          setVox(g, x, y, cz - 1, iron(x, y, cz - 1), MAT.IRON);
        } else if (dx >= 9 && dx <= xReach - 5 && y >= 82 && y <= 100 && Math.abs(y - 91) <= 5 - Math.abs(dx - 15) * 0.4) {
          // Recessed crimson lacquer war-inlay emblem
          boxVox(g, x, y, cz - 1, x, y, cz + 1, lacquer(x, y, cz), MAT.GLAZE);
          if (Math.abs(y - 91) <= 1 && dx === 14) {
            setVox(g, x, y, cz + 1, brass(x, y, cz), MAT.BRASS);
            setVox(g, x, y, cz - 1, brass(x, y, cz), MAT.BRASS);
          }
        } else {
          boxVox(g, x, y, cz - 2, x, y, cz + 2, dx < 7 ? darkIron : iron(x, y, cz), MAT.IRON);
        }
      }
    }
    // Ferocious wing spikes top & outer cheeks
    sculptTaperedTube(
      g,
      [
        { x: cx + dir * 13, y: 103, z: cz, r: 1.5 },
        { x: cx + dir * 18, y: 109, z: cz, r: 0.9 },
        { x: cx + dir * 21, y: 112, z: cz, r: 0.45 },
      ],
      (gt) => (gt > 0.6 ? steel(cx, 110, cz) : darkIron),
      (gt) => (gt > 0.6 ? MAT.STEEL : MAT.IRON)
    );
    // Lateral boss horns pointing outward along +/-Z
    for (const sz of [-1, 1]) {
      sculptTaperedTube(
        g,
        [
          { x: cx + dir * 5, y: 90, z: cz + sz * 3, r: 1.4 },
          { x: cx + dir * 6, y: 91, z: cz + sz * 7, r: 0.85 },
          { x: cx + dir * 5, y: 92, z: cz + sz * 9, r: 0.45 },
        ],
        () => 0xe2d6be,
        MAT.BONE
      );
    }
  }

  // Towering central warchief crown spike (y = 95..114)
  for (let y = 96; y <= 114; y += 1) {
    const t = (y - 96) / 18;
    const hw = Math.max(0, Math.round(3.2 * (1 - t)));
    boxVox(g, cx - hw, y, cz - 1, cx + hw, y, cz + 1, t > 0.4 ? steel(cx, y, cz) : iron(cx, y, cz), t > 0.4 ? MAT.STEEL : MAT.IRON);
  }
  setVox(g, cx, 114, cz, 0xd8e1ea, MAT.STEEL);

  return { grid: g, gripVox: [cx, 32, cz], secondaryVox: [cx, 62, cz], tipVox: [cx, 114, cz], axis: [0, 1, 0], face: [0, 0, 1] };
}

function koboldPickSpear(vs) {
  const g = createWeaponGrid(35, 134, 13, vs);
  const cx = 17;
  const cz = 6;
  const ash = pTimber(0x9a784e, 0.12);
  const rope = pFabric(0x8e7248, 0.14);
  const iron = pMetal(0x4a4d54, 0.12);
  const steel = pMetal(0xb5bcc6, 0.08);
  const brass = pMetal(0xa88240, 0.10);

  // Blunt iron butt shoe
  sculptPommel(g, cx, cz, 4, 2.0, 2.0, 0x45484f, 0xa88240, MAT.IRON, MAT.BRASS);

  // Long ash shaft (y = 4..116)
  cylY(g, cx, cz, 4, 116, 1.55, ash, MAT.TIMBER);

  // Dual leather-and-cord grip zones
  sculptWrappedGrip(g, cx, cz, 38, 56, 1.85, {
    baseHex: 0x9a784e,
    wrapHex: 0x5d3d28,
    bandHex: 0x3b2618,
    ferruleHex: 0xa88240,
    baseMat: MAT.TIMBER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.2,
  });
  sculptWrappedGrip(g, cx, cz, 72, 88, 1.85, {
    baseHex: 0x9a784e,
    wrapHex: 0x8e7248,
    bandHex: 0x4c3a22,
    ferruleHex: 0x4a4d54,
    baseMat: MAT.TIMBER,
    wrapMat: MAT.FABRIC,
    ferruleMat: MAT.IRON,
    wrapPitch: 3.0,
  });

  // Heavy lashed cord collar binding pick-head to pole (y = 104..117)
  sculptWrappedGrip(g, cx, cz, 104, 117, 2.6, {
    baseHex: 0x4a4d54,
    wrapHex: 0x9c7f51,
    bandHex: 0x5a4424,
    ferruleHex: 0xa88240,
    baseMat: MAT.IRON,
    wrapMat: MAT.FABRIC,
    ferruleMat: MAT.BRASS,
    wrapPitch: 2.2,
  });
  // Diagonal cross-lashing X straps around pick block
  boxVox(g, cx - 3, 109, cz - 3, cx + 3, 115, cz + 3, rope, MAT.FABRIC);
  boxVox(g, cx - 2, 110, cz - 2, cx + 2, 114, cz + 2, iron, MAT.IRON);

  // Curved iron mining pick-spike (+X)
  sculptTaperedTube(
    g,
    [
      { x: cx + 2, y: 112, z: cz, r: 1.9 },
      { x: cx + 8, y: 111.5, z: cz, r: 1.35 },
      { x: cx + 13, y: 109.5, z: cz, r: 0.9 },
      { x: cx + 16, y: 106, z: cz, r: 0.45 },
    ],
    (gt) => (gt > 0.65 ? steel(cx, 110, cz) : iron(cx, 110, cz)),
    (gt) => (gt > 0.65 ? MAT.STEEL : MAT.IRON)
  );
  // Wide pry-adze chisel blade (-X)
  sculptTaperedTube(
    g,
    [
      { x: cx - 2, y: 112, z: cz, r: 1.8 },
      { x: cx - 8, y: 111, z: cz, r: 1.45 },
      { x: cx - 13, y: 109, z: cz, r: 1.1 },
    ],
    () => iron(cx - 10, 110, cz),
    MAT.IRON
  );
  boxVox(g, cx - 14, 108, cz - 2, cx - 12, 110, cz + 2, steel, MAT.STEEL);

  // Leaf-diamond spearhead tip (y = 117..132)
  for (let y = 117; y <= 132; y += 1) {
    const t = (y - 117) / 15;
    const hw = t < 0.25 ? Math.round(1 + t * 8) : Math.max(0, Math.round(3.2 * (1 - (t - 0.25) / 0.75)));
    for (let dx = -hw; dx <= hw; dx += 1) {
      const adx = Math.abs(dx);
      if (adx === hw) {
        setVox(g, cx + dx, y, cz, steel(cx + dx, y, cz), MAT.STEEL);
      } else {
        setVox(g, cx + dx, y, cz, iron(cx + dx, y, cz), MAT.IRON);
        if (adx === 0 && t < 0.8) {
          setVox(g, cx, y, cz + 1, brass(cx, y, cz), MAT.BRASS);
          setVox(g, cx, y, cz - 1, brass(cx, y, cz), MAT.BRASS);
        }
      }
    }
  }
  setVox(g, cx, 132, cz, 0xd8e0e8, MAT.STEEL);

  return { grid: g, gripVox: [cx, 46, cz], secondaryVox: [cx, 78, cz], tipVox: [cx, 132, cz], axis: [0, 1, 0], face: [0, 0, 1] };
}

function koboldCandleCrossbow(vs) {
  // Horizontal along +Z firing direction, grounded at y = 0 on trigger grip & front stirrup!
  const g = createWeaponGrid(53, 25, 55, vs);
  const cx = 26;
  const wood = pTimber(0x6c4a2b, 0.12);
  const brass = pMetal(0xc49540, 0.09);
  const iron = pMetal(0x4a4d54, 0.12);
  const steel = pMetal(0xb5bcc6, 0.08);
  const wax = pGlaze(0xebdcb3, 0.06);
  const stringCol = 0xcbb689;

  // Curved pistol-butt & shoulder stock (y = 0..10, z = 2..20)
  boxVox(g, cx - 2, 0, 4, cx + 2, 3, 14, iron, MAT.IRON);
  for (let z = 6; z <= 22; z += 1) {
    const t = (z - 6) / 16;
    const yLo = Math.round(t * 5);
    const yHi = Math.round(7 + t * 5);
    boxVox(g, cx - 2, yLo, z, cx + 2, yHi, z, wood, MAT.TIMBER);
  }
  // Leather rear cheek/grip wrap
  boxVox(g, cx - 2, 3, 10, cx + 2, 8, 13, pLeather(0x523120), MAT.LEATHER);

  // Brass trigger guard loop & lever
  lineVox(g, [cx, 6, 17], [cx, 3, 19], brass(cx, 4, 18), MAT.BRASS);
  lineVox(g, [cx, 3, 19], [cx, 4, 24], brass(cx, 3, 22), MAT.BRASS);
  lineVox(g, [cx, 4, 24], [cx, 7, 25], brass(cx, 5, 25), MAT.BRASS);
  setVox(g, cx, 6, 20, 0xd4a448, MAT.BRASS);

  // Main wooden tiller & brass-clad bolt rail (z = 16..49, y = 7..12)
  boxVox(g, cx - 2, 7, 16, cx + 2, 11, 48, wood, MAT.TIMBER);
  // Fore-grip swell grounded flush via front stirrup
  boxVox(g, cx - 3, 5, 27, cx + 3, 8, 34, pLeather(0x4a2c1c), MAT.LEATHER);
  // Brass side reinforcing cheeks
  for (const dx of [-3, 3]) {
    boxVox(g, cx + dx, 8, 22, cx + dx, 11, 47, iron, MAT.IRON);
    boxVox(g, cx + dx, 9, 36, cx + dx, 11, 46, brass, MAT.BRASS);
  }
  // Top split bolt rail (z = 22..51, y = 12) leaving center channel recessed
  boxVox(g, cx - 2, 12, 22, cx - 1, 12, 50, steel, MAT.STEEL);
  boxVox(g, cx + 1, 12, 22, cx + 2, 12, 50, steel, MAT.STEEL);
  boxVox(g, cx, 11, 22, cx, 11, 51, iron, MAT.IRON);
  // Loaded brass latch & bolt groove stop
  boxVox(g, cx - 2, 12, 21, cx + 2, 13, 23, brass, MAT.BRASS);

  // Front foot stirrup grounded at y = 0..11, z = 49..53
  lineVox(g, [cx - 3, 9, 48], [cx - 4, 2, 52], iron(cx - 4, 5, 50), MAT.IRON);
  lineVox(g, [cx + 3, 9, 48], [cx + 4, 2, 52], iron(cx + 4, 5, 50), MAT.IRON);
  boxVox(g, cx - 4, 0, 51, cx + 4, 2, 52, iron, MAT.IRON);
  setVox(g, cx, 11, 52, steel(cx, 11, 52), MAT.STEEL);

  // Compact recurved brass-leaf prod limbs spanning x = 2..50
  for (const dir of [-1, 1]) {
    sculptTaperedTube(
      g,
      [
        { x: cx + dir * 2, y: 10, z: 45, r: 1.85 },
        { x: cx + dir * 12, y: 10, z: 44, r: 1.45 },
        { x: cx + dir * 20, y: 10, z: 40, r: 1.1 },
        { x: cx + dir * 24, y: 10, z: 36, r: 0.75 },
      ],
      (gt, x, y, z) => (gt < 0.7 ? brass(x, y, z) : iron(x, y, z)),
      (gt) => (gt < 0.7 ? MAT.BRASS : MAT.IRON)
    );
    // Tensioned taut bowstring running straight from limb nock to latch (6-connected!)
    lineVox(g, [cx + dir * 23, 11, 36], [cx + dir * 2, 12, 23], stringCol, MAT.FABRIC);
  }
  // Brass prod clamp yoke
  boxVox(g, cx - 4, 8, 43, cx + 4, 13, 47, brass, MAT.BRASS);

  // Iconic Wax-Candle Sight perched on a raised brass sconce atop prod hood
  boxVox(g, cx - 2, 13, 44, cx + 2, 14, 47, brass, MAT.BRASS);
  cylY(g, cx, 45.5, 14, 20, (t) => (t < 0.2 ? 1.4 : 1.05), wax, MAT.GLAZE);
  setVox(g, cx + 1, 17, 46, 0xf2e8c8, MAT.GLAZE);
  setVox(g, cx - 1, 16, 45, 0xe8d4a0, MAT.GLAZE);
  // Candle wick & glowing amber flame
  setVox(g, cx, 21, 45, 0x2b211a, MAT.FABRIC);
  setVox(g, cx, 22, 45, 0xff8c24, MAT.EMISSIVE);
  setVox(g, cx, 23, 45, 0xffe066, MAT.EMISSIVE);

  return {
    grid: g,
    gripVox: [cx, 5, 12],
    secondaryVox: [cx, 7, 30],
    tipVox: [cx, 12, 51],
    axis: [0, 0, 1],
    face: [0, 1, 0],
  };
}

function koboldGeodeMaul(vs) {
  const g = createWeaponGrid(41, 106, 29, vs);
  const cx = 20;
  const cz = 14;
  const iron = pMetal(0x41454d, 0.12);
  const brass = pMetal(0xb88c42, 0.10);
  const wood = pTimber(0x5c4028, 0.12);
  const rock = pStone(0x565963, 0.12);
  const crystalShell = 0x70dfff;
  const crystalVein = 0x3ce0ff;
  const crystalCore = 0xd4fcff;

  // Heavy iron ground butt-cap
  sculptPommel(g, cx, cz, 5, 2.8, 2.8, 0x3b3e46, 0xb88c42, MAT.IRON, MAT.BRASS);

  // Thick sapper haft reinforced with iron bands & twin leather grips
  cylY(g, cx, cz, 5, 76, 2.05, wood, MAT.TIMBER);
  sculptWrappedGrip(g, cx, cz, 18, 34, 2.4, {
    baseHex: 0x5c4028,
    wrapHex: 0x7d4c2c,
    bandHex: 0x332014,
    ferruleHex: 0xb88c42,
    baseMat: MAT.TIMBER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.0,
  });
  sculptWrappedGrip(g, cx, cz, 44, 58, 2.4, {
    baseHex: 0x5c4028,
    wrapHex: 0x7d4c2c,
    bandHex: 0x332014,
    ferruleHex: 0x41454d,
    baseMat: MAT.TIMBER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.IRON,
    wrapPitch: 3.0,
  });
  for (const by of [62, 68, 73]) {
    discVox(g, cx, by, cz, 2.9, 2.9, iron, MAT.IRON);
  }

  // Heavy forged collar socket
  boxVox(g, cx - 5, 74, cz - 5, cx + 5, 78, cz + 5, iron, MAT.IRON);
  boxVox(g, cx - 4, 75, cz - 6, cx + 4, 77, cz + 6, brass, MAT.BRASS);

  // Massive octahedral rocky geode core (y = 77..99)
  ellipsoidVox(g, cx, 88, cz, 12.5, 9.5, 9.5, rock, MAT.STONE);

  // Carve side & top openings revealing glowing crystal heart!
  clearBoxVox(g, cx - 14, 83, cz - 5, cx - 10, 93, cz + 5);
  clearBoxVox(g, cx + 10, 83, cz - 5, cx + 14, 93, cz + 5);
  // Glowing internal crystal vein heart (visible through translucent quartz caps)
  ellipsoidVox(g, cx, 88, cz, 7.5, 5.5, 5.5, crystalVein, MAT.EMISSIVE);
  ellipsoidVox(g, cx, 88, cz, 4.0, 3.0, 3.0, crystalCore, MAT.EMISSIVE);
  // Horizontal glowing fissure cracks wrapping around stone
  for (let ang = 0; ang < 16; ang += 1) {
    const a = (ang / 16) * Math.PI * 2;
    const fx = cx + Math.round(Math.cos(a) * 11.5);
    const fz = cz + Math.round(Math.sin(a) * 8.5);
    const fy = 88 + Math.round(Math.sin(a * 3) * 2.2);
    setVox(g, fx, fy, fz, crystalVein, MAT.EMISSIVE);
  }

  // Translucent faceted quartz clusters bursting from both striking faces!
  for (const dir of [-1, 1]) {
    boxVox(g, cx + dir * 10, 84, cz - 4, cx + dir * 13, 92, cz + 4, crystalShell, MAT.QUARTZ);
    boxVox(g, cx + dir * 13, 86, cz - 2, cx + dir * 15, 90, cz + 2, crystalCore, MAT.QUARTZ);
    // Corner crystal spurs
    setVox(g, cx + dir * 16, 88, cz, crystalCore, MAT.EMISSIVE);
    boxVox(g, cx + dir * 11, 86, cz - 1, cx + dir * 13, 90, cz + 1, crystalVein, MAT.EMISSIVE);
    // Top crystal spikes
    sculptTaperedTube(
      g,
      [
        { x: cx + dir * 6, y: 95, z: cz, r: 1.9 },
        { x: cx + dir * 8, y: 100, z: cz, r: 1.1 },
        { x: cx + dir * 9, y: 103, z: cz, r: 0.55 },
      ],
      (gt) => (gt > 0.5 ? crystalCore : crystalShell),
      (gt) => (gt > 0.7 ? MAT.EMISSIVE : MAT.QUARTZ)
    );
  }

  // Chamfered iron cage ribs tightly clasping the faceted geode with brass rivets
  for (const dz of [-7, 0, 7]) {
    const xSpan = dz === 0 ? 10 : 8;
    boxVox(g, cx - xSpan, 78, cz + dz - 1, cx + xSpan, 79, cz + dz + 1, iron, MAT.IRON);
    boxVox(g, cx - xSpan, 97, cz + dz - 1, cx + xSpan, 98, cz + dz + 1, iron, MAT.IRON);
  }
  for (const dx of [-8, -4, 4, 8]) {
    const zOff = Math.abs(dx) === 8 ? 7 : 8;
    for (const dz of [-zOff, zOff]) {
      boxVox(g, cx + dx, 79, cz + dz - (dz > 0 ? 1 : 0), cx + dx, 97, cz + dz + (dz < 0 ? 1 : 0), iron, MAT.IRON);
      setVox(g, cx + dx, 88, cz + dz + (dz > 0 ? 1 : -1), brass(cx, 88, cz), MAT.BRASS);
    }
    // Top strap bridging -Z to +Z
    boxVox(g, cx + dx, 97, cz - zOff, cx + dx, 98, cz + zOff, iron, MAT.IRON);
  }
  // Angled solid side braces framing the glowing crystal apertures
  for (const dir of [-1, 1]) {
    lineVox(g, [cx + dir * 8, 79, cz - 7], [cx + dir * 10, 84, cz - 5], iron(cx + dir * 9, 82, cz - 6), MAT.IRON);
    lineVox(g, [cx + dir * 8, 97, cz - 7], [cx + dir * 10, 92, cz - 5], iron(cx + dir * 9, 94, cz - 6), MAT.IRON);
    lineVox(g, [cx + dir * 8, 79, cz + 7], [cx + dir * 10, 84, cz + 5], iron(cx + dir * 9, 82, cz + 6), MAT.IRON);
    lineVox(g, [cx + dir * 8, 97, cz + 7], [cx + dir * 10, 92, cz + 5], iron(cx + dir * 9, 94, cz + 6), MAT.IRON);
  }
  // Central glowing crown finial
  cylY(g, cx, cz, 97, 104, (t) => 2.1 * (1 - t * 0.72), (_x, _y, _z, t) => (t > 0.45 ? crystalCore : crystalShell), (t) => (t > 0.55 ? MAT.EMISSIVE : MAT.QUARTZ));

  return { grid: g, gripVox: [cx, 26, cz], secondaryVox: [cx, 50, cz], tipVox: [cx, 103, cz], axis: [0, 1, 0], face: [0, 0, 1] };
}

function boarfolkTuskClub(vs) {
  const g = createWeaponGrid(31, 72, 29, vs);
  const cx = 15;
  const cz = 14;
  const oak = pTimber(0x634224, 0.14);
  const oakDark = darken(0x634224, 0.72);
  const iron = pMetal(0x494d54, 0.12);
  const brass = pMetal(0xa47a3e, 0.10);
  const tusk = (gt) => (gt < 0.35 ? 0xb8a380 : gt < 0.75 ? 0xe6dac0 : 0xf4eee0);

  // Carved bone pommel cap & wrist loop stub
  sculptPommel(g, cx, cz, 4, 2.5, 2.5, 0x8f6b46, 0x494d54, MAT.TIMBER, MAT.IRON);
  boxVox(g, cx - 2, 1, cz - 2, cx + 2, 2, cz + 2, 0xe6dac0, MAT.BONE);

  // Swelling gnarled oak cudgel body (y = 4..67)
  cylY(
    g,
    cx,
    cz,
    4,
    67,
    (t) => {
      if (t < 0.32) return 2.0 + t * 0.9;
      if (t < 0.85) return 2.6 + Math.pow((t - 0.32) / 0.53, 0.75) * 4.4;
      return 7.0 - ((t - 0.85) / 0.15) * 4.6;
    },
    (x, y, z, t) => (t > 0.88 ? oakDark : oak(x, y, z)),
    MAT.TIMBER
  );

  // Wrapped rawhide grip (y = 6..23)
  sculptWrappedGrip(g, cx, cz, 6, 23, 2.35, {
    baseHex: 0x634224,
    wrapHex: 0x996c45,
    bandHex: 0x3b2416,
    ferruleHex: 0x494d54,
    baseMat: MAT.TIMBER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.IRON,
    wrapPitch: 2.8,
  });

  // Heavy forged iron reinforcing bands with brass rivets
  for (const [by, r] of [[31, 4.1], [46, 6.0], [59, 7.2]]) {
    discVox(g, cx, by, cz, r, r, iron, MAT.IRON);
    discVox(g, cx, by + 1, cz, r, r, iron, MAT.IRON);
    for (let a = 0; a < 4; a += 1) {
      const ang = (a * Math.PI) / 2;
      setVox(g, cx + Math.cos(ang) * r, by, cz + Math.sin(ang) * r, brass(cx, by, cz), MAT.BRASS);
    }
  }

  // Two staggered radial rings of curved ivory boar tusks!
  for (let i = 0; i < 4; i += 1) {
    const a1 = (i * Math.PI) / 2;
    const c1 = Math.cos(a1);
    const s1 = Math.sin(a1);
    sculptTaperedTube(
      g,
      [
        { x: cx + c1 * 3.8, y: 38, z: cz + s1 * 3.8, r: 1.4 },
        { x: cx + c1 * 7.8, y: 40, z: cz + s1 * 7.8, r: 0.95 },
        { x: cx + c1 * 10.2, y: 44, z: cz + s1 * 10.2, r: 0.5 },
      ],
      tusk,
      MAT.BONE
    );

    const a2 = a1 + Math.PI / 4;
    const c2 = Math.cos(a2);
    const s2 = Math.sin(a2);
    sculptTaperedTube(
      g,
      [
        { x: cx + c2 * 5.6, y: 52, z: cz + s2 * 5.6, r: 1.55 },
        { x: cx + c2 * 10.2, y: 54.5, z: cz + s2 * 10.2, r: 1.05 },
        { x: cx + c2 * 12.6, y: 59, z: cz + s2 * 12.6, r: 0.55 },
      ],
      tusk,
      MAT.BONE
    );
  }
  // Crown iron spike cap
  cylY(g, cx, cz, 65, 70, (t) => 1.8 * (1 - t * 0.72), iron, MAT.IRON);
  setVox(g, cx, 70, cz, 0xbec5cc, MAT.STEEL);

  return { grid: g, gripVox: [cx, 14, cz], tipVox: [cx, 70, cz], axis: [0, 1, 0], face: [0, 0, 1] };
}

function boarfolkBoarSpear(vs) {
  const g = createWeaponGrid(33, 140, 17, vs);
  const cx = 16;
  const cz = 8;
  const ash = pTimber(0x6e4a2b, 0.12);
  const iron = pMetal(0x454a52, 0.12);
  const steel = pMetal(0xc2cad2, 0.08);
  const brass = pMetal(0xb5863d, 0.10);
  const hide = pLeather(0x6e3222, 0.11);
  const tassel = pFabric(0x8e2920, 0.12);

  // Tapered iron ground butt-spike (y = 0..7)
  cylY(g, cx, cz, 0, 7, (t) => 0.8 + t * 1.15, iron, MAT.IRON);

  // Thick ash shaft ringed with anti-bite iron collars (y = 7..109)
  cylY(g, cx, cz, 7, 109, 1.75, ash, MAT.TIMBER);
  for (const ry of [24, 38, 64, 92, 101]) {
    discVox(g, cx, ry, cz, 2.25, 2.25, iron, MAT.IRON);
    discVox(g, cx, ry + 1, cz, 2.15, 2.15, brass, MAT.BRASS);
  }
  // Two-handed wrapped hide grip zones
  sculptWrappedGrip(g, cx, cz, 41, 60, 2.15, {
    baseHex: 0x6e4a2b,
    wrapHex: 0x7c3b28,
    bandHex: 0x3b1f16,
    ferruleHex: 0x454a52,
    baseMat: MAT.TIMBER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.IRON,
    wrapPitch: 3.0,
  });
  sculptWrappedGrip(g, cx, cz, 71, 88, 2.15, {
    baseHex: 0x6e4a2b,
    wrapHex: 0x7c3b28,
    bandHex: 0x3b1f16,
    ferruleHex: 0xb5863d,
    baseMat: MAT.TIMBER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.0,
  });

  // Twin thick winged boar-spear lugs (y = 106..113) + hanging hide tassels (6-connected!)
  boxVox(g, cx - 3, 104, cz - 3, cx + 3, 112, cz + 3, iron, MAT.IRON);
  for (const dir of [-1, 1]) {
    sculptTaperedTube(
      g,
      [
        { x: cx + dir * 2, y: 108, z: cz, r: 1.85 },
        { x: cx + dir * 8, y: 108.5, z: cz, r: 1.45 },
        { x: cx + dir * 13, y: 111.5, z: cz, r: 0.9 },
      ],
      (gt) => (gt > 0.7 ? brass(cx, 110, cz) : iron(cx, 110, cz)),
      (gt) => (gt > 0.7 ? MAT.BRASS : MAT.IRON)
    );
    // Hide tassel & cord dangling directly from lug underside
    const tx = cx + dir * 6;
    setVox(g, tx, 107, cz, hide(tx, 107, cz), MAT.LEATHER);
    sculptHangingStrip(g, tx, 106, cz, 12, (i) => (i < 4 ? hide(tx, 106 - i, cz) : tassel(tx, 106 - i, cz)),
      (i) => (i < 4 ? MAT.LEATHER : MAT.FABRIC));
    sculptHangingStrip(g, tx + dir, 106, cz, 9, (i) => tassel(tx + dir, 106 - i, cz), MAT.FABRIC);
    // Bridge side tuft directly at y = 106 so both strips share solid connection
    setVox(g, tx + dir, 107, cz, hide(tx + dir, 107, cz), MAT.LEATHER);
  }

  // Broad reinforced leaf-shaped spearhead (y = 112..138)
  for (let y = 112; y <= 138; y += 1) {
    const t = (y - 112) / 26;
    const hw = t < 0.25 ? Math.round(2 + t * 14) : Math.max(0, Math.round(5.5 * Math.pow(1 - (t - 0.25) / 0.75, 0.85)));
    for (let dx = -hw; dx <= hw; dx += 1) {
      const adx = Math.abs(dx);
      if (adx === hw) {
        setVox(g, cx + dx, y, cz, steel(cx + dx, y, cz), MAT.STEEL);
      } else if (adx === 0 && t < 0.86) {
        boxVox(g, cx, y, cz - 2, cx, y, cz + 2, t < 0.2 ? brass(cx, y, cz) : iron(cx, y, cz), t < 0.2 ? MAT.BRASS : MAT.IRON);
      } else {
        boxVox(g, cx + dx, y, cz - 1, cx + dx, y, cz + 1, adx <= 1 ? steel(cx + dx, y, cz) : iron(cx + dx, y, cz), adx <= 1 ? MAT.STEEL : MAT.IRON);
      }
    }
  }
  setVox(g, cx, 138, cz, 0xdfe6ee, MAT.STEEL);

  return { grid: g, gripVox: [cx, 50, cz], secondaryVox: [cx, 78, cz], tipVox: [cx, 138, cz], axis: [0, 1, 0], face: [0, 0, 1] };
}

export const GROUP_A_BUILDERS = Object.freeze({
  mra_goblin_t1_jagged_shiv: goblinShiv,
  mra_goblin_t2_rust_choppa: goblinChoppa,
  mra_goblin_t3_skull_shaman_staff: goblinSkullStaff,
  mra_orc_t1_notched_cleaver: orcCleaver,
  mra_orc_t2_ironjaw_battleaxe: orcIronjawAxe,
  mra_orc_t3_redfang_warchief_greataxe: orcWarchiefGreataxe,
  mra_kobold_t1_mining_pick_spear: koboldPickSpear,
  mra_kobold_t2_candle_fuse_crossbow: koboldCandleCrossbow,
  mra_kobold_t3_geode_sapper_maul: koboldGeodeMaul,
  mra_boarfolk_t1_tusk_club: boarfolkTuskClub,
  mra_boarfolk_t3_ironbound_boar_spear: boarfolkBoarSpear,
});
