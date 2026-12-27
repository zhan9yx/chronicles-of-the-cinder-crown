/**
 * @file src/content/packs/weapons_tools/regional_arsenal_expansion/regionalWeaponsB.js
 * Mastercraft procedural micro-voxel builders for Weapons 7 to 12:
 *   7.  rga_mistfen_abbey_bell_flail      (Corroded iron handle + 6-connected chain + verdigris cracked bell)
 *   8.  rga_mistfen_willow_druid_staff    (Living-willow crook cradling emerald dew-crystal)
 *   9.  rga_underdark_myconid_spore_wand  (Mycelium focus wand + cyan-amber bioluminescent shelf-cap)
 *   10. rga_underdark_drow_twin_daggers   (Paired crossed obsidian-silver spider-fang daggers)
 *   11. rga_blacksail_boarding_greataxe   (Anchor-forged boarding axe + belaying pommel + rope grip)
 *   12. rga_copperanvil_steam_warhammer   (Dwarven brass-piston pneumatic warhammer + forge vents)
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

function mistfenAbbeyBellFlail(vs) {
  const g = createWeaponGrid(31, 60, 21, vs);
  const cx = 9;
  const cz = 10;
  const iron = pMetal(0x464a4f, 0.14);
  const rust = pMetal(0x78442c, 0.15);
  const bronze = pMetal(0x8a7342, 0.12);
  const verdigris = pMetal(0x43876e, 0.14);
  const bellFn = (x, y, z) => {
    const patch = Math.sin(x * 0.5 + y * 0.35) + Math.cos(z * 0.65 - y * 0.3);
    return patch > 0.2 ? verdigris(x, y, z) : bronze(x, y, z);
  };
  const ghostGlow = 0x52eb9f;

  // Corroded iron end-cap pommel grounded at y = 0
  sculptPommel(g, cx, cz, 4, 2.3, 2.2, 0x464a4f, 0x78442c, MAT.IRON, MAT.IRON);

  // Corroded iron & bog-oak flanged handle (y = 4..48)
  cylY(g, cx, cz, 4, 48, 1.45, (x, y, z) => ((x + y * 2) % 9 < 2 ? rust(x, y, z) : iron(x, y, z)), MAT.IRON);
  sculptWrappedGrip(g, cx, cz, 8, 26, 1.85, {
    baseHex: 0x3b2f24,
    wrapHex: 0x615948,
    bandHex: 0x241d17,
    ferruleHex: 0x78442c,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.FABRIC,
    ferruleMat: MAT.IRON,
    wrapPitch: 2.8,
  });
  for (const ry of [33, 41, 46]) {
    discVox(g, cx, ry, cz, 2.0, 2.0, bellFn, MAT.BRASS);
  }

  // Flared iron flail head-cap & clevis lug (y = 47..51)
  boxVox(g, cx - 2, 47, cz - 2, cx + 2, 49, cz + 2, iron, MAT.IRON);
  boxVox(g, cx - 1, 49, cz - 1, cx + 1, 51, cz + 1, rust, MAT.IRON);

  // Strictly 6-connected articulated sagging forged-iron chain links!
  // Anchor Ring 0 (vertical XY loop seated solidly on top of clevis lug at y=51)
  boxVox(g, cx - 1, 51, cz, cx + 2, 51, cz, iron, MAT.IRON);
  boxVox(g, cx - 1, 54, cz, cx + 2, 54, cz, iron, MAT.IRON);
  boxVox(g, cx - 1, 51, cz, cx - 1, 54, cz, iron, MAT.IRON);
  boxVox(g, cx + 2, 51, cz, cx + 2, 54, cz, iron, MAT.IRON);

  // Link 1 (compact horizontal XZ link bridging x=11..15 at y=54)
  boxVox(g, 11, 54, cz - 1, 15, 54, cz - 1, iron, MAT.IRON);
  boxVox(g, 11, 54, cz + 1, 15, 54, cz + 1, iron, MAT.IRON);
  boxVox(g, 11, 54, cz - 1, 11, 54, cz + 1, rust, MAT.IRON);
  boxVox(g, 15, 54, cz - 1, 15, 54, cz + 1, rust, MAT.IRON);

  // Link 2 (compact vertical XY loop sweeping down x=15..19, y=49..54)
  boxVox(g, 15, 54, cz, 18, 54, cz, iron, MAT.IRON);
  boxVox(g, 16, 49, cz, 19, 49, cz, iron, MAT.IRON);
  boxVox(g, 15, 50, cz, 15, 54, cz, iron, MAT.IRON);
  boxVox(g, 16, 49, cz, 16, 51, cz, iron, MAT.IRON);
  boxVox(g, 19, 49, cz, 19, 53, cz, iron, MAT.IRON);
  setVox(g, 18, 53, cz, rust(18, 53, cz), MAT.IRON);

  // Link 3 (vertical YZ loop dropping straight down x=19, y=43..49, z=cz-1..cz+1)
  boxVox(g, 19, 49, cz - 1, 19, 49, cz + 1, rust, MAT.IRON);
  boxVox(g, 19, 43, cz - 1, 19, 43, cz + 1, rust, MAT.IRON);
  boxVox(g, 19, 43, cz - 1, 19, 49, cz - 1, iron, MAT.IRON);
  boxVox(g, 19, 43, cz + 1, 19, 49, cz + 1, iron, MAT.IRON);

  // Link 4 (vertical XY loop plunging x=18..21, y=38..43)
  boxVox(g, 18, 43, cz, 21, 43, cz, iron, MAT.IRON);
  boxVox(g, 18, 38, cz, 21, 38, cz, iron, MAT.IRON);
  boxVox(g, 18, 38, cz, 18, 43, cz, iron, MAT.IRON);
  boxVox(g, 21, 38, cz, 21, 43, cz, iron, MAT.IRON);

  // Link 5 (vertical YZ bail ring clamped solidly into bell crown at x=20, y=35..38)
  boxVox(g, 20, 38, cz - 1, 20, 38, cz + 1, rust, MAT.IRON);
  boxVox(g, 20, 35, cz - 1, 20, 35, cz + 1, rust, MAT.IRON);
  boxVox(g, 20, 35, cz - 1, 20, 38, cz - 1, iron, MAT.IRON);
  boxVox(g, 20, 35, cz + 1, 20, 38, cz + 1, iron, MAT.IRON);

  // Cracked Verdigris Abbey Bell mace-head (center x = 20, z = 10, y = 18..36)
  const bx = 20;
  boxVox(g, bx - 2, 34, cz - 2, bx + 2, 36, cz + 2, bellFn, MAT.BRASS);
  for (let y = 19; y <= 34; y += 1) {
    const t = (34 - y) / 15; // 0 at crown, 1 at flared lip
    const outerR = 3.2 + Math.pow(t, 1.4) * 3.8;
    const innerR = Math.max(0, outerR - 1.65);
    for (let dz = -Math.ceil(outerR); dz <= Math.ceil(outerR); dz += 1) {
      for (let dx = -Math.ceil(outerR); dx <= Math.ceil(outerR); dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > outerR) continue;
        // Hollow interior cavity from bell waist downward
        if (y <= 28 && r < innerR) continue;
        // Dramatic jagged abbey-bell crack split facing +Z
        if (dz > 0 && Math.abs(dx - Math.round(Math.sin(y * 0.6))) === 0 && y >= 19 && y <= 27) {
          continue;
        }
        setVox(g, bx + dx, y, cz + dz, bellFn(bx + dx, y, cz + dz), MAT.BRASS);
      }
    }
  }
  // Raised spiked bronze flange studs around bell flared lip (y = 20)
  for (let a = 0; a < 6; a += 1) {
    const ang = (a / 6) * Math.PI * 2;
    const sx = Math.round(bx + Math.cos(ang) * 6.9);
    const sz = Math.round(cz + Math.sin(ang) * 6.9);
    setVox(g, sx, 20, sz, 0xc7a354, MAT.BRASS);
    setVox(g, sx, 21, sz, 0xc7a354, MAT.BRASS);
  }
  // Heavy iron bell clapper hanging down from inner crown (y = 29 -> 17) with spectral emerald gleam
  cylY(g, bx, cz, 19, 30, 0.75, iron, MAT.IRON);
  ellipsoidVox(g, bx, 18.5, cz, 1.8, 1.9, 1.8, ghostGlow, MAT.EMISSIVE);
  // Subtle eerie moss-glow rim echoing inside cracked bell cavity (6-connected to clapper)
  setVox(g, bx, 23, cz + 1, ghostGlow, MAT.EMISSIVE);
  setVox(g, bx, 22, cz + 1, ghostGlow, MAT.EMISSIVE);
  setVox(g, bx, 22, cz + 2, ghostGlow, MAT.EMISSIVE);

  return {
    grid: g,
    gripVox: [cx, 17, cz],
    tipVox: [bx, 18, cz],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

function mistfenWillowDruidStaff(vs) {
  const g = createWeaponGrid(35, 122, 25, vs);
  const cx = 17;
  const cz = 12;
  const bark = pTimber(0x524532, 0.14);
  const sapwood = pTimber(0x7c6e4b, 0.11);
  const brass = pMetal(0xb59142, 0.10);
  const leaf = foliageColor(0x3a7a44, 0x62ab57);
  const moss = foliageColor(0x4b874b, 0x7bc268);
  const dewCrystal = pGlaze(0x28c77f, 0.08);
  const dewCore = 0x7effbf;

  // Root-knurl butt grounded solidly at y = 0..6
  cylY(g, cx, cz, 0, 6, (t) => 2.5 - t * 0.6, bark, MAT.TIMBER);
  discVox(g, cx, 1, cz, 2.8, 2.8, moss, MAT_FOLIAGE);
  for (const [rx, rz] of [[cx - 2, cz], [cx + 2, cz], [cx, cz - 2], [cx, cz + 2]]) {
    lineVox(g, [rx, 0, rz], [cx, 4, cz], bark(rx, 2, rz), MAT.TIMBER);
  }

  // Gnarled living-willow sinuous shaft (y = 5..88)
  const shaftPts = [
    { x: cx, y: 5, z: cz, r: 1.9 },
    { x: cx + 2.0, y: 24, z: cz - 1.2, r: 1.75 },
    { x: cx - 1.6, y: 46, z: cz + 1.0, r: 1.8 },
    { x: cx + 1.8, y: 68, z: cz - 0.8, r: 1.9 },
    { x: cx, y: 88, z: cz, r: 2.15 },
  ];
  sculptTaperedTube(g, shaftPts, (_gt, x, y, z) => bark(x, y, z), MAT.TIMBER);

  // Dual wrapped leather-and-brass druid grips
  sculptWrappedGrip(g, cx - 1, cz + 1, 38, 52, 2.1, {
    baseHex: 0x45392a,
    wrapHex: 0x5c7d4b,
    bandHex: 0x262119,
    ferruleHex: 0xb59142,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.3,
  });
  sculptWrappedGrip(g, cx + 1, cz - 1, 62, 74, 2.1, {
    baseHex: 0x45392a,
    wrapHex: 0x5c7d4b,
    bandHex: 0x262119,
    ferruleHex: 0xb59142,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.3,
  });

  // Living spiral moss/vine tendril climbing lower shaft
  let prevV = null;
  for (let y = 18; y <= 88; y += 2) {
    const t = (y - 18) / 70;
    const ang = t * Math.PI * 6;
    const vx = Math.round(cx + Math.sin(t * Math.PI * 2) * 1.4 + Math.cos(ang) * 2.2);
    const vz = Math.round(cz + Math.sin(ang) * 2.2);
    if (prevV) {
      lineVox(g, prevV, [vx, y, vz], moss(vx, y, vz), MAT_FOLIAGE);
    } else {
      setVox(g, vx, y, vz, moss(vx, y, vz), MAT_FOLIAGE);
    }
    prevV = [vx, y, vz];
  }

  // Sweeping gnarled shepherd's crook (y = 88..119)
  const crookPts = [
    { x: cx, y: 88, z: cz, r: 2.2 },
    { x: cx - 5.5, y: 96, z: cz + 1.0, r: 1.95 },
    { x: cx - 9.5, y: 106, z: cz + 0.5, r: 1.75 },
    { x: cx - 4.0, y: 116, z: cz - 0.5, r: 1.55 },
    { x: cx + 5.0, y: 117, z: cz, r: 1.35 },
    { x: cx + 10.0, y: 109, z: cz + 0.8, r: 1.1 },
    { x: cx + 8.5, y: 99, z: cz, r: 0.85 },
  ];
  sculptTaperedTube(
    g,
    crookPts,
    (gt, x, y, z) => (gt > 0.72 ? sapwood(x, y, z) : bark(x, y, z)),
    MAT.TIMBER
  );

  // Brass collar cuff cradling crook junction
  discVox(g, cx, 87, cz, 2.8, 2.8, brass, MAT.BRASS);

  // Secondary twig branch wrapping forward & upward from crook base to cradle crystal bottom
  sculptTaperedTube(
    g,
    [
      { x: cx, y: 88, z: cz, r: 1.35 },
      { x: cx + 4.5, y: 93, z: cz - 1.0, r: 1.05 },
      { x: cx + 1.0, y: 97, z: cz, r: 0.85 },
    ],
    (_gt, x, y, z) => sapwood(x, y, z),
    MAT.TIMBER
  );

  // Glowing emerald dew-crystal suspended inside crook loop (connected top & bottom via living vines!)
  lineVox(g, [cx + 1, 117, cz], [cx + 1, 108, cz], moss(cx + 1, 112, cz), MAT_FOLIAGE);
  for (let dy = -6; dy <= 6; dy += 1) {
    const hw = Math.max(0, Math.round((1 - Math.abs(dy) / 6.3) * 3.4));
    for (let dz = -hw; dz <= hw; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > hw + 0.3) continue;
        const isCore = Math.abs(dy) <= 2 && Math.abs(dx) <= 1 && Math.abs(dz) <= 1;
        setVox(g, cx + 1 + dx, 103 + dy, cz + dz,
          isCore ? dewCore : dewCrystal(cx + 1 + dx, 103 + dy, cz + dz),
          isCore ? MAT.EMISSIVE : MAT.QUARTZ);
      }
    }
  }
  // Tiny bright emerald sparkle tip points
  setVox(g, cx + 1, 103, cz + 3, dewCore, MAT.EMISSIVE);
  setVox(g, cx + 1, 103, cz - 3, dewCore, MAT.EMISSIVE);

  // Cascading weeping-willow foliage clusters draped over crook shoulder & hanging cleanly
  const vineAnchors = [
    [cx - 8, 107, cz + 1, 13],
    [cx - 10, 104, cz - 1, 10],
    [cx - 6, 114, cz + 2, 11],
    [cx - 2, 117, cz - 2, 9],
    [cx + 6, 116, cz + 2, 12],
    [cx + 9, 108, cz - 1, 10],
  ];
  for (const [ax, ay, az, len] of vineAnchors) {
    ellipsoidVox(g, ax, ay, az, 1.8, 1.5, 1.8, leaf, MAT_FOLIAGE);
    sculptHangingStrip(g, ax, ay - 1, az, len, (i) => (i % 3 === 0 ? moss(ax, ay - 1 - i, az) : leaf(ax, ay - 1 - i, az)), MAT_FOLIAGE);
  }

  return {
    grid: g,
    gripVox: [cx, 45, cz],
    secondaryVox: [cx, 68, cz],
    tipVox: [cx + 1, 118, cz],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

function underdarkMyconidSporeWand(vs) {
  const g = createWeaponGrid(27, 68, 27, vs);
  const cx = 13;
  const cz = 13;
  const stalk = pBone(0xd4cab2, 0.09);
  const stalkDark = 0x8f8370;
  const capTeal = pGlaze(0x1f6e80, 0.11);
  const gillDark = 0x7d4c1c;
  const cyanGlow = 0x4ef0f5;
  const amberGlow = 0xffb338;
  const leather = pLeather(0x3f334a, 0.10);

  // Bulbous fungal root-tendril base grounded at y = 0..6
  ellipsoidVox(g, cx, 2.2, cz, 2.6, 2.4, 2.6, stalk, MAT.BONE);
  boxVox(g, cx - 2, 0, cz - 2, cx + 2, 1, cz + 2, stalkDark, MAT.BONE);

  // Gently curving carved mycelium shaft (y = 4..48)
  sculptTaperedTube(
    g,
    [
      { x: cx, y: 4, z: cz, r: 1.9 },
      { x: cx - 1.1, y: 18, z: cz + 0.6, r: 1.55 },
      { x: cx + 1.0, y: 34, z: cz - 0.5, r: 1.65 },
      { x: cx, y: 48, z: cz, r: 2.35 },
    ],
    (_gt, x, y, z) => ((x + y) % 7 === 0 ? stalkDark : stalk(x, y, z)),
    MAT.BONE
  );

  // Dark cave-moss leather wand grip (y = 11..24)
  sculptWrappedGrip(g, cx - 1, cz + 1, 11, 24, 1.85, {
    baseHex: 0x3f334a,
    wrapHex: 0x5c7c7d,
    bandHex: 0x261d2e,
    ferruleHex: 0xcabca0,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BONE,
    wrapPitch: 2.6,
  });

  // Two miniature sprouting side shelf-mushrooms on upper stem
  const shelves = [
    { sx: cx - 4, sy: 33, sz: cz + 1, rx: 3.4, rz: 2.8 },
    { sx: cx + 4, sy: 39, sz: cz - 1, rx: 3.8, rz: 3.1 },
  ];
  for (const sh of shelves) {
    // Solid mycelium neck bridging shelf directly into wand shaft
    lineVox(g, [cx, sh.sy, cz], [sh.sx, sh.sy, sh.sz], stalk(sh.sx, sh.sy, sh.sz), MAT.BONE);
    for (let dz = -Math.ceil(sh.rz); dz <= Math.ceil(sh.rz); dz += 1) {
      for (let dx = -Math.ceil(sh.rx); dx <= Math.ceil(sh.rx); dx += 1) {
        const d2 = (dx / sh.rx) ** 2 + (dz / sh.rz) ** 2;
        if (d2 > 1.0) continue;
        setVox(g, sh.sx + dx, sh.sy, sh.sz + dz, (dx + dz) % 2 === 0 ? amberGlow : gillDark, (dx + dz) % 2 === 0 ? MAT.EMISSIVE : MAT.GLAZE);
        setVox(g, sh.sx + dx, sh.sy + 1, sh.sz + dz, d2 < 0.25 ? cyanGlow : capTeal(sh.sx + dx, sh.sy + 1, sh.sz + dz), d2 < 0.25 ? MAT.EMISSIVE : MAT.GLAZE);
      }
    }
  }

  // Primary Bioluminescent Layered Shelf-Cap Crown (y = 46..58)
  const capR = 10.2;
  for (let y = 46; y <= 57; y += 1) {
    const t = (y - 46) / 11;
    const rad = y === 46 ? capR * 0.92 : capR * Math.sqrt(Math.max(0, 1 - Math.pow(t, 1.5)));
    if (rad < 0.8) continue;
    for (let dz = -Math.ceil(rad); dz <= Math.ceil(rad); dz += 1) {
      for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rad) continue;
        const ang = Math.atan2(dz, dx);
        if (y <= 47) {
          // Tuck glowing amber gills cleanly underneath an overhanging teal cap lip rim!
          if (r >= rad - 1.15) {
            setVox(g, cx + dx, y, cz + dz, capTeal(cx + dx, y, cz + dz), MAT.GLAZE);
          } else {
            const isLitGill = Math.cos(ang * 14) > 0.1 && r > 2.2;
            setVox(g, cx + dx, y, cz + dz, isLitGill ? amberGlow : gillDark, isLitGill ? MAT.EMISSIVE : MAT.GLAZE);
          }
        } else {
          // Deep cyan glazed dome speckled with glowing bioluminescent spots
          const isSpot = ((Math.abs(dx * 7 + dz * 13 + y * 5) % 19) === 0 && r > 2.0) || (r > rad - 1.1 && y === 48);
          setVox(g, cx + dx, y, cz + dz, isSpot ? cyanGlow : capTeal(cx + dx, y, cz + dz), isSpot ? MAT.EMISSIVE : MAT.GLAZE);
        }
      }
    }
  }

  // Offset upper secondary mushroom turret cap crowning the wand silhouette (y = 54..65)
  const ux = cx + 2;
  const uz = cz - 1;
  cylY(g, ux, uz, 53, 59, 1.6, stalk, MAT.BONE);
  const topR = 5.4;
  for (let y = 58; y <= 65; y += 1) {
    const t = (y - 58) / 7;
    const rad = topR * Math.sqrt(Math.max(0, 1 - t * t));
    if (rad < 0.8) continue;
    for (let dz = -Math.ceil(rad); dz <= Math.ceil(rad); dz += 1) {
      for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rad) continue;
        if (y === 58) {
          const isRim = r >= rad - 1.0;
          setVox(g, ux + dx, y, uz + dz, isRim ? capTeal(ux + dx, y, uz + dz) : amberGlow, isRim ? MAT.GLAZE : MAT.EMISSIVE);
        } else {
          const isCyanSpot = (Math.abs(dx + dz * 3 + y) % 5 === 0) || y === 65;
          setVox(g, ux + dx, y, uz + dz, isCyanSpot ? cyanGlow : capTeal(ux + dx, y, uz + dz), isCyanSpot ? MAT.EMISSIVE : MAT.GLAZE);
        }
      }
    }
  }
  // Tiny translucent cyan spore bulb anchored on crown rim
  setVox(g, cx + 10, 48, cz, cyanGlow, MAT.QUARTZ);
  setVox(g, cx - 10, 48, cz, amberGlow, MAT.QUARTZ);

  return {
    grid: g,
    gripVox: [cx - 1, 18, cz + 1],
    tipVox: [ux, 65, uz],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

function sculptSingleDrowDagger(g, baseX, cz, dirX, palette) {
  const { obsidian, silver, steel, silk, venom, venomCore } = palette;
  // dirX = -1 leans blade up-left (\), dirX = +1 leans blade up-right (/)
  const dx = (y) => Math.round(dirX * y * 0.48);

  // Clawed sterling-silver pommel grounded solidly at y = 0..4
  boxVox(g, baseX - 2, 0, cz - 1, baseX + 2, 2, cz + 1, silver, MAT.METAL);
  boxVox(g, baseX - 1, 2, cz - 1, baseX + 1, 4, cz + 1, silver, MAT.METAL);

  // Spider-silk wrapped leaning grip (y = 4..17)
  let prevX = baseX;
  for (let y = 4; y <= 17; y += 1) {
    const x = baseX + dx(y);
    if (x !== prevX) {
      boxVox(g, Math.min(prevX, x), y - 1, cz - 1, Math.max(prevX, x), y - 1, cz + 1, silk, MAT.SILK);
    }
    const isBand = y === 4 || y === 10 || y === 17;
    boxVox(g, x - 1, y, cz - 1, x + 1, y, cz + 1, isBand ? silver(x, y, cz) : silk(x, y, cz), isBand ? MAT.METAL : MAT.SILK);
    prevX = x;
  }

  // Sweeping spider-mandible silver crossguard (centered at y = 18)
  const gx = baseX + dx(18);
  boxVox(g, gx - 5, 17, cz - 1, gx + 5, 19, cz + 1, silver, MAT.METAL);
  sculptTaperedTube(
    g,
    [
      { x: gx - 4, y: 18, z: cz, r: 0.9 },
      { x: gx - 6.5, y: 21, z: cz, r: 0.65 },
    ],
    () => silver(gx, 20, cz),
    MAT.METAL
  );
  sculptTaperedTube(
    g,
    [
      { x: gx + 4, y: 18, z: cz, r: 0.9 },
      { x: gx + 6.5, y: 21, z: cz, r: 0.65 },
    ],
    () => silver(gx, 20, cz),
    MAT.METAL
  );
  setVox(g, gx, 18, cz + 2, venomCore, MAT.EMISSIVE);
  setVox(g, gx, 18, cz - 2, venomCore, MAT.EMISSIVE);

  // Bold curved obsidian-silver spider-fang blade with vivid violet venom groove (y = 19..58)
  prevX = gx;
  for (let y = 19; y <= 58; y += 1) {
    const t = (y - 19) / 39;
    // Pronounced spider-fang crescent arc
    const curve = Math.round(Math.sin(t * Math.PI * 0.95) * dirX * 3.8);
    const bx = baseX + dx(y) + curve;
    const hw = t < 0.25 ? 3.5 : Math.max(0, Math.round(3.8 * (1 - Math.pow((t - 0.15) / 0.85, 1.45))));

    // Strictly bridge horizontal steps across Y
    if (bx !== prevX) {
      const lo = Math.min(prevX, bx);
      const hi = Math.max(prevX, bx);
      for (let mx = lo; mx <= hi; mx += 1) {
        setVox(g, mx, y - 1, cz, obsidian(mx, y - 1, cz), MAT.GLAZE);
        setVox(g, mx, y, cz, obsidian(mx, y, cz), MAT.GLAZE);
      }
    }

    if (hw === 0) {
      setVox(g, bx, y, cz, steel(bx, y, cz), MAT.STEEL);
    } else {
      const ihw = Math.round(hw);
      for (let ox = -ihw; ox <= ihw; ox += 1) {
        const isLeadEdge = ox === (dirX > 0 ? ihw : -ihw);
        const isSpine = ox === (dirX > 0 ? -ihw : ihw);
        if (isLeadEdge) {
          setVox(g, bx + ox, y, cz, steel(bx + ox, y, cz), MAT.STEEL);
        } else if (isSpine && y >= 24 && y <= 46 && y % 5 === 0) {
          setVox(g, bx + ox, y, cz, silver(bx + ox, y, cz), MAT.METAL);
          setVox(g, bx + ox - dirX, y, cz, steel(bx + ox, y, cz), MAT.STEEL);
        } else if (Math.abs(ox) <= 0.5 && t >= 0.06 && t <= 0.78) {
          setVox(g, bx + ox, y, cz, t > 0.22 && t < 0.62 ? venomCore : venom, MAT.EMISSIVE);
          if (t < 0.68) {
            setVox(g, bx + ox, y, cz + (cz > 6 ? 1 : -1), venom, MAT.EMISSIVE);
          }
        } else {
          setVox(g, bx + ox, y, cz, obsidian(bx + ox, y, cz), MAT.GLAZE);
        }
      }
      if (t < 0.68) {
        setVox(g, bx, y, cz + 1, obsidian(bx, y, cz + 1), MAT.GLAZE);
        setVox(g, bx, y, cz - 1, obsidian(bx, y, cz - 1), MAT.GLAZE);
      }
    }
    prevX = bx;
  }

  return {
    gripVox: [baseX + dx(11), 11, cz],
    tipVox: [prevX, 58, cz],
  };
}

function underdarkDrowTwinDaggers(vs) {
  const g = createWeaponGrid(49, 62, 13, vs);
  const palette = {
    obsidian: pGlaze(0x1e1928, 0.11),
    silver: pMetal(0xb5bec9, 0.09),
    steel: pMetal(0xcbd4df, 0.08),
    silk: pFabric(0x472f5c, 0.11),
    venom: 0xa442ff,
    venomCore: 0xdca8ff,
  };

  // Paired X-crossed spider-fang daggers with generous hilt separation & curved blades.
  // Crossing center meets cleanly around (x=23..24, y=28..33, z=6) for 100% 6-connectivity!
  const rightDag = sculptSingleDrowDagger(g, 39, 7, -1, palette);
  const leftDag = sculptSingleDrowDagger(g, 9, 5, 1, palette);

  // Solid 6-connected spider-silver crossing clasp bonding the twin blades cleanly at their X intersection
  boxVox(g, 21, 29, 5, 27, 34, 7, palette.silver, MAT.METAL);
  setVox(g, 24, 31, 8, palette.venomCore, MAT.EMISSIVE);
  setVox(g, 24, 31, 4, palette.venomCore, MAT.EMISSIVE);

  return {
    grid: g,
    gripVox: rightDag.gripVox,
    secondaryVox: leftDag.gripVox,
    tipVox: rightDag.tipVox,
    axis: [-0.43, 0.903, 0],
    face: [0, 0, 1],
  };
}

function blacksailBoardingGreataxe(vs) {
  const g = createWeaponGrid(45, 108, 17, vs);
  const cx = 20;
  const cz = 8;
  const brass = pMetal(0xc2923c, 0.11);
  const iron = pMetal(0x3f464e, 0.14);
  const rust = pMetal(0x6e4732, 0.14);
  const steel = pMetal(0xbec8d2, 0.09);
  const oak = pTimber(0x4f3926, 0.13);
  const rope = pFabric(0xa88f62, 0.13);
  const ropeDark = 0x6b5638;

  // Heavy turned brass ship belaying-pin pommel grounded at y = 0..8
  sculptPommel(g, cx, cz, 5, 3.0, 2.7, 0xc2923c, 0x7d5a24, MAT.BRASS, MAT.BRASS);
  cylY(g, cx, cz, 5, 9, (t) => 1.8 + Math.sin(t * Math.PI) * 0.9, brass, MAT.BRASS);

  // Stout weathered oak ship-spar haft (y = 9..94)
  cylY(g, cx, cz, 9, 94, 2.05, oak, MAT.TIMBER);
  for (const ry of [17, 38, 47, 64, 71]) {
    discVox(g, cx, ry, cz, 2.55, 2.55, iron, MAT.IRON);
  }

  // Thick braided hemp rope two-handed grip wraps (y = 18..37 & y = 48..63)
  sculptWrappedGrip(g, cx, cz, 18, 37, 2.4, {
    baseHex: 0x6b5638,
    wrapHex: 0xa88f62,
    bandHex: 0x453520,
    ferruleHex: 0xc2923c,
    baseMat: MAT.ENDGRAIN,
    wrapMat: MAT.FABRIC,
    ferruleMat: MAT.BRASS,
    wrapPitch: 2.6,
  });
  sculptWrappedGrip(g, cx, cz, 48, 63, 2.35, {
    baseHex: 0x6b5638,
    wrapHex: 0xa88f62,
    bandHex: 0x453520,
    ferruleHex: 0xc2923c,
    baseMat: MAT.ENDGRAIN,
    wrapMat: MAT.FABRIC,
    ferruleMat: MAT.BRASS,
    wrapPitch: 2.6,
  });

  // Short tarred rope lanyard hanging below lower pommel collar
  setVox(g, cx - 3, 18, cz, rope(cx - 3, 18, cz), MAT.FABRIC);
  sculptHangingStrip(g, cx - 3, 17, cz, 5, (i) => (i === 4 ? ropeDark : rope(cx - 3, 17 - i, cz)), MAT.FABRIC);

  // Heavy anchor-eye forged socket collar (y = 70..94) with brass compass-rose rivets
  boxVox(g, cx - 3, 72, cz - 3, cx + 3, 93, cz + 3, iron, MAT.IRON);
  for (const sy of [75, 83, 91]) {
    boxVox(g, cx - 3, sy, cz - 4, cx + 3, sy, cz + 4, (x) => (x === cx ? brass(x, sy, cz) : iron(x, sy, cz)), MAT.BRASS);
  }
  // Brass cross-star emblem on both flat socket cheeks
  boxVox(g, cx - 1, 81, cz - 4, cx + 1, 85, cz + 4, brass, MAT.BRASS);
  boxVox(g, cx - 2, 82, cz - 4, cx + 2, 84, cz + 4, brass, MAT.BRASS);

  // Sweeping anchor-forged bearded boarding axe blade (+X, y = 66..99)
  for (let y = 66; y <= 99; y += 1) {
    const t = (y - 66) / 33;
    const reach = Math.round(8.5 + Math.sin(t * Math.PI * 0.92) * 14.5);
    const xStart = cx + 2;
    const xEnd = cx + reach;
    for (let x = xStart; x <= xEnd; x += 1) {
      // Decorative anchor fluke cutout window in blade web
      if (y >= 79 && y <= 84 && x >= cx + 6 && x <= cx + 8) continue;
      // Cut curved boarding-beard notch underneath upper cheek
      if (y <= 70 && x >= cx + 3 && x <= cx + 6) continue;
      const dEdge = xEnd - x;
      if (dEdge <= 1) {
        setVox(g, x, y, cz, mixShade(steel(x, y, cz), 0xe6edf5, 0.3), MAT.STEEL);
      } else if (dEdge === 2) {
        setVox(g, x, y, cz, steel(x, y, cz), MAT.STEEL);
        setVox(g, x, y, cz + 1, iron(x, y, cz + 1), MAT.IRON);
        setVox(g, x, y, cz - 1, iron(x, y, cz - 1), MAT.IRON);
      } else {
        const rustPatch = Math.sin(x * 0.45 + y * 0.30) + Math.cos(y * 0.52 - x * 0.28);
        const useRust = rustPatch > 0.72;
        boxVox(g, x, y, cz - 1, x, y, cz + 1, useRust ? rust(x, y, cz) : iron(x, y, cz), MAT.IRON);
        if (x < xStart + 4 && y >= 72 && y <= 93) {
          setVox(g, x, y, cz + 2, iron(x, y, cz + 2), MAT.IRON);
          setVox(g, x, y, cz - 2, iron(x, y, cz - 2), MAT.IRON);
        }
      }
    }
  }
  // Brass rivets down anchor blade cheek
  for (const [rx, ry] of [[cx + 5, 76], [cx + 5, 89], [cx + 11, 82]]) {
    boxVox(g, rx, ry, cz - 2, rx, ry, cz + 2, brass, MAT.BRASS);
  }

  // Curved ship-anchor rear fluke hook (-X) for pulling enemy shields & gunwales
  sculptTaperedTube(
    g,
    [
      { x: cx - 3, y: 84, z: cz, r: 2.3 },
      { x: cx - 9, y: 86, z: cz, r: 1.8 },
      { x: cx - 14, y: 81, z: cz, r: 1.45 },
      { x: cx - 17, y: 74, z: cz, r: 1.0 },
      { x: cx - 15, y: 69, z: cz, r: 0.65 },
    ],
    (gt, x, y, z) => (gt > 0.72 ? steel(x, y, z) : iron(x, y, z)),
    (gt) => (gt > 0.72 ? MAT.STEEL : MAT.IRON)
  );
  // Broad anchor-bill palm tip
  boxVox(g, cx - 17, 72, cz - 1, cx - 14, 76, cz + 1, steel, MAT.STEEL);

  // Anchor-stock brass & iron top spear finial (y = 93..106)
  cylY(g, cx, cz, 93, 98, (t) => 2.5 - t * 0.5, brass, MAT.BRASS);
  for (let y = 98; y <= 106; y += 1) {
    const hw = Math.max(0, Math.round(2.4 * (1 - (y - 98) / 8)));
    for (let dx = -hw; dx <= hw; dx += 1) {
      setVox(g, cx + dx, y, cz, Math.abs(dx) === hw ? steel(cx + dx, y, cz) : iron(cx + dx, y, cz),
        Math.abs(dx) === hw ? MAT.STEEL : MAT.IRON);
    }
  }
  setVox(g, cx, 106, cz, 0xe0e8f0, MAT.STEEL);

  return {
    grid: g,
    gripVox: [cx, 28, cz],
    secondaryVox: [cx, 55, cz],
    tipVox: [cx, 106, cz],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

function copperanvilSteamWarhammer(vs) {
  const g = createWeaponGrid(43, 114, 23, vs);
  const cx = 21;
  const cz = 11;
  const iron = pMetal(0x41474f, 0.12);
  const steel = pMetal(0xa8b3bf, 0.09);
  const brass = pMetal(0xc48b3b, 0.10);
  const copper = pMetal(0xa85f32, 0.11);
  const ash = pTimber(0x45352b, 0.12);
  const ember = 0xff621a;
  const emberCore = 0xffd24d;

  // Cog-flanged dwarven iron & brass pressure-valve pommel grounded at y = 0..7
  sculptPommel(g, cx, cz, 6, 3.2, 3.2, 0x41474f, 0xc48b3b, MAT.IRON, MAT.BRASS);
  for (let a = 0; a < 4; a += 1) {
    const ang = (a * Math.PI) / 2;
    setVox(g, cx + Math.round(Math.cos(ang) * 3.5), 3, cz + Math.round(Math.sin(ang) * 3.5), brass(cx, 3, cz), MAT.BRASS);
  }

  // Heavy ash & steel core two-handed haft (y = 6..84)
  cylY(g, cx, cz, 6, 84, 2.0, ash, MAT.TIMBER);
  sculptWrappedGrip(g, cx, cz, 19, 36, 2.35, {
    baseHex: 0x3b2a20,
    wrapHex: 0x6e472c,
    bandHex: 0x241710,
    ferruleHex: 0xc48b3b,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BRASS,
    wrapPitch: 2.8,
  });
  sculptWrappedGrip(g, cx, cz, 43, 57, 2.35, {
    baseHex: 0x3b2a20,
    wrapHex: 0x6e472c,
    bandHex: 0x241710,
    ferruleHex: 0xc48b3b,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BRASS,
    wrapPitch: 2.8,
  });

  // Waist brass steam pressure-manifold collar (y = 59..66) with ember pressure gauge
  cylY(g, cx, cz, 59, 66, 3.3, (x, y, z) => (y % 2 === 0 ? copper(x, y, z) : brass(x, y, z)), MAT.BRASS);
  setVox(g, cx, 62, cz + 3, emberCore, MAT.EMISSIVE);
  setVox(g, cx, 63, cz + 3, ember, MAT.EMISSIVE);
  setVox(g, cx, 62, cz - 3, emberCore, MAT.EMISSIVE);

  // Twin curved copper/brass steam-feed pipes rising symmetrically into hammerhead valves
  for (const dir of [-1, 1]) {
    sculptTaperedTube(
      g,
      [
        { x: cx + dir * 3, y: 63, z: cz, r: 1.2 },
        { x: cx + dir * 7.5, y: 69, z: cz, r: 1.1 },
        { x: cx + dir * 8.5, y: 76, z: cz, r: 1.1 },
        { x: cx + dir * 6, y: 82, z: cz, r: 1.25 },
      ],
      (_gt, x, y, z) => (Math.round(y) % 4 === 0 ? brass(x, y, z) : copper(x, y, z)),
      MAT.BRASS
    );
  }

  // Massive Dwarven Furnace Warhammer Head (y = 81..106)
  // Central riveted iron firebox housing
  boxVox(g, cx - 8, 81, cz - 7, cx + 8, 105, cz + 7, iron, MAT.IRON);
  // Chamfered steel top & bottom corner armor plates
  boxVox(g, cx - 7, 106, cz - 6, cx + 7, 106, cz + 6, steel, MAT.STEEL);
  boxVox(g, cx - 7, 80, cz - 6, cx + 7, 80, cz + 6, steel, MAT.STEEL);
  // Brass reinforcement vertical frame ribs around furnace box
  for (const rx of [cx - 8, cx - 4, cx + 4, cx + 8]) {
    boxVox(g, rx, 81, cz - 8, rx, 105, cz - 8, brass, MAT.BRASS);
    boxVox(g, rx, 81, cz + 8, rx, 105, cz + 8, brass, MAT.BRASS);
  }

  // Recessed glowing coal-forge vents behind vertical iron grate bars on BOTH +Z & -Z faces!
  for (const faceDir of [-1, 1]) {
    const zFace = cz + faceDir * 7;
    const zRecess = cz + faceDir * 6;
    clearBoxVox(g, cx - 5, 86, zFace, cx + 5, 100, zFace);
    // Glowing coal core recessed inside firebox cavity
    boxVox(g, cx - 5, 86, zRecess, cx + 5, 100, zRecess, (x, y) => (
      y >= 90 && y <= 96 && Math.abs(x - cx) <= 3 ? emberCore : ember
    ), MAT.EMISSIVE);
    // Vertical iron grate louver bars proud across glowing coal vents
    for (const bx of [cx - 3, cx, cx + 3]) {
      boxVox(g, bx, 86, zFace, bx, 100, zFace, iron, MAT.IRON);
    }
    boxVox(g, cx - 5, 93, zFace, cx + 5, 93, zFace, iron, MAT.IRON);
  }

  // Twin flanking brass pneumatic piston cylinders (+X and -X)
  for (const dir of [-1, 1]) {
    for (let dx = 8; dx <= 12; dx += 1) {
      const px = cx + dir * dx;
      const isRing = dx === 9 || dx === 11;
      for (let dz = -6; dz <= 6; dz += 1) {
        for (let dy = -9; dy <= 9; dy += 1) {
          if ((dy / 9) ** 2 + (dz / 6) ** 2 > 1.0) continue;
          setVox(g, px, 93 + dy, cz + dz, isRing ? copper(px, 93 + dy, cz + dz) : brass(px, 93 + dy, cz + dz), MAT.BRASS);
        }
      }
    }
  }

  // +X Heavy octagonal riveted steel impact ram block
  for (let dx = 13; dx <= 19; dx += 1) {
    const px = cx + dx;
    const ry = dx >= 18 ? 9.8 : 8.8;
    const rz = dx >= 18 ? 7.0 : 6.2;
    for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 1) {
        if (Math.abs(dy) / ry + Math.abs(dz) / rz > 1.38) continue;
        const isEdge = Math.abs(dy) >= ry - 1 || Math.abs(dz) >= rz - 1;
        setVox(g, px, 93 + dy, cz + dz, dx === 19 && isEdge ? brass(px, 93 + dy, cz + dz) : steel(px, 93 + dy, cz + dz),
          dx === 19 && isEdge ? MAT.BRASS : MAT.STEEL);
      }
    }
  }
  // 4 forged knock studs proud on +X ram face
  for (const [sy, sz] of [[88, cz - 3], [88, cz + 3], [98, cz - 3], [98, cz + 3]]) {
    setVox(g, cx + 20, sy, sz, steel(cx + 20, sy, sz), MAT.STEEL);
  }

  // -X Heavy sloped dwarven armor-breaker wedge block + glowing side vent slit
  for (let dx = 13; dx <= 19; dx += 1) {
    const px = cx - dx;
    const t = (dx - 13) / 6;
    const ry = Math.max(2, Math.round(9 * (1 - t * 0.65)));
    const rz = Math.max(2, Math.round(6 * (1 - t * 0.5)));
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dy = -ry; dy <= ry; dy += 1) {
        const isHot = Math.abs(dy) <= 1 && Math.abs(dz) <= 1 && dx === 19;
        setVox(g, px, 93 + dy, cz + dz,
          isHot ? ember : dx >= 17 ? steel(px, 93 + dy, cz + dz) : iron(px, 93 + dy, cz + dz),
          isHot ? MAT.EMISSIVE : dx >= 17 ? MAT.STEEL : MAT.IRON);
      }
    }
  }

  // Top dwarven steam-whistle crown chimney (y = 106..113)
  cylY(g, cx, cz, 106, 111, 2.8, copper, MAT.BRASS);
  discVox(g, cx, 111, cz, 3.4, 3.4, brass, MAT.BRASS);
  discVox(g, cx, 112, cz, 2.2, 2.2, ember, MAT.EMISSIVE);
  setVox(g, cx, 112, cz, emberCore, MAT.EMISSIVE);

  return {
    grid: g,
    gripVox: [cx, 28, cz],
    secondaryVox: [cx, 50, cz],
    tipVox: [cx + 20, 93, cz],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const REGIONAL_GROUP_B_BUILDERS = Object.freeze({
  rga_mistfen_abbey_bell_flail: mistfenAbbeyBellFlail,
  rga_mistfen_willow_druid_staff: mistfenWillowDruidStaff,
  rga_underdark_myconid_spore_wand: underdarkMyconidSporeWand,
  rga_underdark_drow_twin_daggers: underdarkDrowTwinDaggers,
  rga_blacksail_boarding_greataxe: blacksailBoardingGreataxe,
  rga_copperanvil_steam_warhammer: copperanvilSteamWarhammer,
});
