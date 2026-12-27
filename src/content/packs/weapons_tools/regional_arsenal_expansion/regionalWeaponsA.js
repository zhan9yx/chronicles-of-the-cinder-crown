/**
 * @file src/content/packs/weapons_tools/regional_arsenal_expansion/regionalWeaponsA.js
 * Mastercraft procedural micro-voxel builders for Weapons 1 to 6:
 *   1. rga_desert_scimitar_sunblade       (Desert turquoise-inlaid shamshir)
 *   2. rga_desert_caravan_bronze_buckler  (Desert sunburst hammered-bronze buckler)
 *   3. rga_steppe_khan_compound_bow       (Steppe recurved horn-birch horsebow)
 *   4. rga_steppe_nomad_lance_pennant     (Steppe yak-hair & crimson pennant cavalry lance)
 *   5. rga_frostgate_blueflame_halberd    (Frostgate cold-steel & blue-teal frost halberd)
 *   6. rga_frostgate_glacier_tower_shield (Frostgate riveted oak-and-steel pavise shield)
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

function desertScimitarSunblade(vs) {
  const g = createWeaponGrid(37, 86, 13, vs);
  const cx = 11;
  const cz = 6;
  const brass = pMetal(0xc99638, 0.10);
  const brassDark = darken(0xc99638, 0.66);
  const steel = pMetal(0xc3ccd4, 0.08);
  const darkSteel = pMetal(0x6b7480, 0.11);
  const turq = pGlaze(0x1fa8a0, 0.10);
  const turqGlow = 0x4bf0e0;
  const sunGlow = 0xffc84d;
  const silk = pFabric(0xb8352a, 0.11);

  // Hooded sun-disc pommel grounded at y = 0 with turquoise cabochon
  sculptPommel(g, cx, cz, 4, 2.7, 2.3, 0xc99638, 0x8f6220, MAT.BRASS, MAT.BRASS);
  boxVox(g, cx - 2, 1, cz - 2, cx + 2, 3, cz + 2, brass, MAT.BRASS);
  setVox(g, cx, 2, cz + 2, turq(cx, 2, cz + 2), MAT.GLAZE);
  setVox(g, cx, 2, cz - 2, turq(cx, 2, cz - 2), MAT.GLAZE);
  // Subtle pommel crook hook curving back (-X)
  lineVox(g, [cx - 2, 2, cz], [cx - 4, 4, cz], brassDark, MAT.BRASS);
  setVox(g, cx - 4, 5, cz, brass(cx - 4, 5, cz), MAT.BRASS);

  // Camel-leather wrapped grip with crimson-gold cord rings (y = 5..18)
  sculptWrappedGrip(g, cx, cz, 5, 18, 1.85, {
    baseHex: 0x7b4c28,
    wrapHex: 0xb8894c,
    bandHex: 0x3b2212,
    ferruleHex: 0xc99638,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.SILK,
    ferruleMat: MAT.BRASS,
    wrapPitch: 2.7,
    midBand: true,
  });

  // Crimson silk tassel attached solidly beneath pommel guard (-X)
  setVox(g, cx - 2, 5, cz, brass(cx - 2, 5, cz), MAT.BRASS);
  setVox(g, cx - 3, 5, cz, silk(cx - 3, 5, cz), MAT.SILK);
  sculptHangingStrip(g, cx - 3, 4, cz, 3, (i) => (i === 2 ? 0xd9a742 : silk(cx - 3, 4 - i, cz)), MAT.SILK);

  // S-curved desert brass crossguard with turquoise sunburst inlays (y = 18..23)
  boxVox(g, cx - 3, 18, cz - 2, cx + 4, 21, cz + 2, brass, MAT.BRASS);
  boxVox(g, cx - 2, 19, cz - 3, cx + 3, 20, cz + 3, brassDark, MAT.BRASS);
  setVox(g, cx, 19, cz + 3, turqGlow, MAT.EMISSIVE);
  setVox(g, cx, 19, cz - 3, turqGlow, MAT.EMISSIVE);
  // Quillon arms curving gracefully up on +X and down on -X
  sculptTaperedTube(
    g,
    [
      { x: cx + 3, y: 19, z: cz, r: 1.2 },
      { x: cx + 6, y: 21, z: cz, r: 0.95 },
      { x: cx + 7, y: 23, z: cz, r: 0.7 },
    ],
    (_gt, x, y, z) => brass(x, y, z),
    MAT.BRASS
  );
  sculptTaperedTube(
    g,
    [
      { x: cx - 3, y: 19, z: cz, r: 1.2 },
      { x: cx - 6, y: 17, z: cz, r: 0.95 },
      { x: cx - 7, y: 15, z: cz, r: 0.7 },
    ],
    (_gt, x, y, z) => brass(x, y, z),
    MAT.BRASS
  );
  // Turquoise finial beads seated on quillon ends
  setVox(g, cx + 7, 23, cz, turq(cx + 7, 23, cz), MAT.GLAZE);
  setVox(g, cx - 7, 15, cz, turq(cx - 7, 15, cz), MAT.GLAZE);

  // Brass ricasso collar transitioning into curved shamshir blade
  boxVox(g, cx - 2, 21, cz - 1, cx + 3, 25, cz + 1, brass, MAT.BRASS);
  setVox(g, cx + 1, 23, cz + 1, turq(cx + 1, 23, cz + 1), MAT.GLAZE);
  setVox(g, cx + 1, 23, cz - 1, turq(cx + 1, 23, cz - 1), MAT.GLAZE);

  // Sweeping shamshir crescent blade (y = 22..83) with bold belly sweep
  let prevX = cx - 1;
  for (let y = 22; y <= 83; y += 1) {
    const t = (y - 22) / 61;
    // Graceful accelerating arc sweeping boldly toward +X
    const spineX = cx - 1 + Math.round(Math.pow(t, 1.75) * 19.0);
    const width = t < 0.64
      ? Math.round(5.0 + Math.sin(t * Math.PI * 1.1) * 2.2)
      : Math.max(1, Math.round(6.6 * (1 - (t - 0.64) / 0.36)));

    // Strictly bridge horizontal spine step across Y so 6-connectivity never breaks
    if (y > 22 && spineX !== prevX) {
      const stepDir = spineX > prevX ? 1 : -1;
      for (let bx = prevX + stepDir; bx !== spineX + stepDir; bx += stepDir) {
        setVox(g, bx, y - 1, cz, darkSteel(bx, y - 1, cz), MAT.IRON);
        setVox(g, bx, y, cz, darkSteel(bx, y, cz), MAT.IRON);
      }
    }

    for (let dx = 0; dx < width; dx += 1) {
      const x = spineX + dx;
      if (dx === width - 1) {
        // Razor sunlit steel outer cutting edge
        setVox(g, x, y, cz, mixShade(steel(x, y, cz), 0xe6ecf0, 0.35), MAT.STEEL);
      } else if (dx === 0) {
        // Thick forged spine with slight thickness taper toward tip
        setVox(g, x, y, cz, darkSteel(x, y, cz), MAT.IRON);
        if (t < 0.72) {
          setVox(g, x, y, cz + 1, t < 0.35 ? brass(x, y, cz + 1) : darkSteel(x, y, cz + 1), t < 0.35 ? MAT.BRASS : MAT.IRON);
          setVox(g, x, y, cz - 1, t < 0.35 ? brass(x, y, cz - 1) : darkSteel(x, y, cz - 1), t < 0.35 ? MAT.BRASS : MAT.IRON);
        }
      } else if (dx === 1 && t >= 0.08 && t <= 0.68 && width >= 4) {
        // Turquoise inlaid fuller channel punctuated by golden sun-rune dots
        const isSunRune = (y === 31 || y === 41 || y === 51);
        const col = isSunRune ? sunGlow : turq(x, y, cz);
        const mat = isSunRune ? MAT.EMISSIVE : MAT.GLAZE;
        setVox(g, x, y, cz, col, mat);
        if (t < 0.56) {
          setVox(g, x, y, cz + 1, col, mat);
          setVox(g, x, y, cz - 1, col, mat);
        }
      } else {
        setVox(g, x, y, cz, steel(x, y, cz), MAT.STEEL);
        if (dx === 2 && t < 0.58) {
          setVox(g, x, y, cz + 1, steel(x, y, cz + 1), MAT.STEEL);
          setVox(g, x, y, cz - 1, steel(x, y, cz - 1), MAT.STEEL);
        }
      }
    }
    prevX = spineX;
  }
  setVox(g, prevX, 83, cz, 0xe8eff5, MAT.STEEL);

  return {
    grid: g,
    gripVox: [cx, 11, cz],
    tipVox: [prevX, 83, cz],
    axis: [0.22, 0.975, 0],
    face: [0, 0, 1],
  };
}

function desertCaravanBronzeBuckler(vs) {
  const g = createWeaponGrid(49, 49, 15, vs);
  const cx = 24;
  const cy = 24;
  const cz = 6;
  const bronze = pMetal(0xb88435, 0.11);
  const bronzeBright = pMetal(0xd9a84c, 0.09);
  const bronzeDark = darken(0x9b6b28, 0.72);
  const iron = pMetal(0x4a4d52, 0.12);
  const turq = pGlaze(0x22aba0, 0.09);
  const leather = pLeather(0x6e4323, 0.12);
  const wood = pTimber(0x5c3c22, 0.11);

  const outerR = 23;
  const rimR = 19.6;
  const turqInR = 15.2;
  const turqOutR = 17.6;

  // Convex hammered-bronze sunburst buckler shell
  for (let y = 1; y <= 47; y += 1) {
    for (let x = 1; x <= 47; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r > outerR) continue;
      const dome = Math.round(Math.max(0, 1 - (r / outerR) ** 2) * 3.8);
      const zFront = cz + dome;
      const ang = Math.atan2(dy, dx);
      // 12 crisp radiating sun rays embossed across hammered bronze face
      const rayWave = Math.cos(ang * 12);
      const isRay = rayWave > 0.42 && r >= 7.5 && r < turqInR;

      if (r >= rimR) {
        const rimCol = r > outerR - 1.3 ? bronzeDark : bronzeBright(x, y, zFront);
        setVox(g, x, y, zFront, rimCol, MAT.BRASS);
        setVox(g, x, y, zFront - 1, bronze(x, y, zFront - 1), MAT.BRASS);
      } else if (r >= turqInR && r <= turqOutR) {
        // Turquoise enamel band broken by 12 bronze divider ribs
        const isDivider = Math.abs(Math.sin(ang * 6)) < 0.12;
        const c = isDivider ? bronzeBright(x, y, zFront) : turq(x, y, zFront);
        const m = isDivider ? MAT.BRASS : MAT.GLAZE;
        setVox(g, x, y, zFront, c, m);
        setVox(g, x, y, zFront - 1, wood(x, y, zFront - 1), MAT.TIMBER);
      } else {
        const c = isRay ? bronzeBright(x, y, zFront) : bronze(x, y, zFront);
        setVox(g, x, y, zFront, c, MAT.BRASS);
        // Solid timber-reinforced backing down to cz - 1 in center for grip mount
        const zBack = r <= 12.5 ? cz - 1 : zFront - 1;
        for (let z = zBack; z < zFront; z += 1) {
          setVox(g, x, y, z, wood(x, y, z), MAT.TIMBER);
        }
      }
    }
  }

  // Hammered iron rim rivets seated flush along outer bronze bezel
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(a) * 21.3);
    const ry = Math.round(cy + Math.sin(a) * 21.3);
    const rr = Math.hypot(rx - cx, ry - cy);
    const rz = cz + Math.round(Math.max(0, 1 - (rr / outerR) ** 2) * 3.8);
    setVox(g, rx, ry, rz, iron(rx, ry, rz), MAT.IRON);
  }

  // Raised central sun-dome boss (+Z)
  for (let y = cy - 7; y <= cy + 7; y += 1) {
    for (let x = cx - 7; x <= cx + 7; x += 1) {
      const d2 = (x - cx) ** 2 + (y - cy) ** 2;
      if (d2 <= 49) {
        setVox(g, x, y, cz + 4, bronze(x, y, cz + 4), MAT.BRASS);
      }
      if (d2 <= 25) {
        setVox(g, x, y, cz + 5, bronzeBright(x, y, cz + 5), MAT.BRASS);
      }
      if (d2 <= 9) {
        setVox(g, x, y, cz + 6, d2 <= 2 ? turq(x, y, cz + 6) : bronzeBright(x, y, cz + 6), d2 <= 2 ? MAT.GLAZE : MAT.BRASS);
      }
    }
  }
  // 8 pointed sunburst cheek spikes projecting along dome face
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const sx = Math.round(cx + Math.cos(a) * 7.8);
    const sy = Math.round(cy + Math.sin(a) * 7.8);
    setVox(g, sx, sy, cz + 4, bronzeBright(sx, sy, cz + 4), MAT.BRASS);
    setVox(g, sx, sy, cz + 3, bronze(sx, sy, cz + 3), MAT.BRASS);
  }

  // Riveted rear leather forearm strap pad & sturdy iron grip handle (-Z)
  boxVox(g, cx - 7, cy - 6, cz - 1, cx + 7, cy + 6, cz - 1, leather, MAT.LEATHER);
  for (const ry of [cy - 5, cy + 5]) {
    boxVox(g, cx - 6, ry, cz - 2, cx + 6, ry, cz - 2, leather, MAT.LEATHER);
    setVox(g, cx - 6, ry, cz - 2, bronzeBright(cx - 6, ry, cz - 2), MAT.BRASS);
    setVox(g, cx + 6, ry, cz - 2, bronzeBright(cx + 6, ry, cz - 2), MAT.BRASS);
  }
  // Vertical central grip bar raised on iron mounting brackets
  boxVox(g, cx - 1, cy - 5, cz - 4, cx + 1, cy + 5, cz - 4, leather, MAT.LEATHER);
  lineVox(g, [cx, cy - 5, cz - 1], [cx, cy - 5, cz - 4], iron(cx, cy - 5, cz - 2), MAT.IRON);
  lineVox(g, [cx, cy + 5, cz - 1], [cx, cy + 5, cz - 4], iron(cx, cy + 5, cz - 2), MAT.IRON);
  boxVox(g, cx - 2, cy - 6, cz - 2, cx + 2, cy - 5, cz - 1, iron, MAT.IRON);
  boxVox(g, cx - 2, cy + 5, cz - 2, cx + 2, cy + 6, cz - 1, iron, MAT.IRON);

  return {
    grid: g,
    gripVox: [cx, cy, cz - 4],
    tipVox: null,
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

function steppeKhanCompoundBow(vs) {
  const g = createWeaponGrid(11, 114, 41, vs);
  const cx = 5;
  const birch = pTimber(0xc9b28a, 0.09);
  const horn = pLeather(0x282220, 0.10);
  const lacquer = pGlaze(0x9e241d, 0.09);
  const brass = pMetal(0xc99c3c, 0.10);
  const bone = pBone(0xe0d5bb, 0.08);
  const silk = pFabric(0xd8cbb2, 0.08);

  // Classic Asiatic reflex-deflex composite horsebow oriented in YZ plane:
  // Front (+Z) = target face, rear (-Z) = taut bowstring at z = 9.
  const stringZ = 9;
  const gripY = 56;
  const gripZ = 21;

  // Build lower & upper symmetric limbs from grip outward to recurve knees and red-lacquer siyahs
  for (const dir of [-1, 1]) {
    const limbPts = [
      { x: cx, y: gripY + dir * 7, z: gripZ, r: 1.55 },
      { x: cx, y: gripY + dir * 15, z: 26, r: 1.4 },
      { x: cx, y: gripY + dir * 24, z: 31, r: 1.3 },
      { x: cx, y: gripY + dir * 34, z: 27, r: 1.2 },
      { x: cx, y: gripY + dir * 40, z: 16, r: 1.1 },
    ];
    sculptTaperedTube(
      g,
      limbPts,
      (gt, x, y, z) => {
        if (gt > 0.85) return lacquer(x, y, z);
        return z > (gt < 0.5 ? 27 : 18) ? birch(x, y, z) : horn(x, y, z);
      },
      (gt, _x, _y, z) => {
        if (gt > 0.85) return MAT.GLAZE;
        return z > (gt < 0.5 ? 27 : 18) ? MAT.TIMBER : MAT.LEATHER;
      }
    );

    // Flatten limb slightly into wide authentic composite stave cross-section
    for (let i = 0; i < limbPts.length - 1; i += 1) {
      const a = limbPts[i];
      const b = limbPts[i + 1];
      const steps = 12;
      for (let s = 0; s <= steps; s += 1) {
        const lt = s / steps;
        const py = Math.round(a.y + (b.y - a.y) * lt);
        const pz = Math.round(a.z + (b.z - a.z) * lt);
        setVox(g, cx - 2, py, pz, birch(cx - 2, py, pz), MAT.TIMBER);
        setVox(g, cx + 2, py, pz, birch(cx + 2, py, pz), MAT.TIMBER);
        setVox(g, cx, py, pz + 1, birch(cx, py, pz + 1), MAT.TIMBER);
        setVox(g, cx, py, pz - 1, horn(cx, py, pz - 1), MAT.LEATHER);
      }
    }

    // Gold brass collar splice binding limb knee into rigid red-lacquer siyah
    const kneeY = gripY + dir * 40;
    boxVox(g, cx - 2, kneeY - 1, 14, cx + 2, kneeY + 1, 18, brass, MAT.BRASS);
    // Bone string bridge pad anchored on inner curve
    boxVox(g, cx - 1, kneeY - dir * 1, 12, cx + 1, kneeY + dir * 1, 14, bone, MAT.BONE);

    // Rigid tapered red-lacquer siyah tip curving back to string nock at z = stringZ
    const siyahPts = [
      { x: cx, y: gripY + dir * 40, z: 16, r: 1.15 },
      { x: cx, y: gripY + dir * 46, z: 12, r: 0.95 },
      { x: cx, y: gripY + dir * 52, z: stringZ, r: 0.78 },
      { x: cx, y: gripY + dir * 55, z: stringZ + 2, r: 0.55 },
    ];
    sculptTaperedTube(
      g,
      siyahPts,
      (gt, x, y, z) => (gt > 0.85 ? brass(x, y, z) : lacquer(x, y, z)),
      (gt) => (gt > 0.85 ? MAT.BRASS : MAT.GLAZE)
    );
    // Carved bone nock collar holding bowstring end solidly
    boxVox(g, cx - 1, gripY + dir * 51, stringZ - 1, cx + 1, gripY + dir * 53, stringZ + 1, bone, MAT.BONE);
  }

  // Leather-wrapped birch riser handle centered at gripY (y = 48..64)
  boxVox(g, cx - 1, gripY - 8, gripZ - 2, cx + 1, gripY + 8, gripZ + 2, horn, MAT.LEATHER);
  sculptWrappedGrip(g, cx, gripZ, gripY - 7, gripY + 7, 1.65, {
    baseHex: 0x6b221a,
    wrapHex: 0xb8863f,
    bandHex: 0x3b120e,
    ferruleHex: 0xc99c3c,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.SILK,
    ferruleMat: MAT.BRASS,
    wrapPitch: 2.8,
  });
  // Arrow pass bone plate inlaid on handle side
  boxVox(g, cx + 2, gripY + 1, gripZ - 1, cx + 2, gripY + 5, gripZ + 2, bone, MAT.BONE);

  // Taut silk bowstring running strictly 6-connected between lower and upper nocks
  lineVox(g, [cx, gripY - 52, stringZ], [cx, gripY + 52, stringZ], silk, MAT.SILK);
  // Central crimson-gold silk serving wrap around nocking point
  boxVox(g, cx, gripY - 3, stringZ, cx, gripY + 3, stringZ, 0x9e241d, MAT.SILK);
  setVox(g, cx, gripY, stringZ, 0xd9a84c, MAT.BRASS);

  return {
    grid: g,
    gripVox: [cx, gripY, gripZ],
    secondaryVox: [cx, gripY, stringZ],
    tipVox: [cx, gripY + 52, stringZ],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

function steppeNomadLancePennant(vs) {
  const g = createWeaponGrid(31, 146, 17, vs);
  const cx = 8;
  const cz = 8;
  const birch = pTimber(0x8e6038, 0.11);
  const lacquer = pGlaze(0x87201a, 0.09);
  const iron = pMetal(0x4a5058, 0.12);
  const steel = pMetal(0xbcc6d0, 0.08);
  const brass = pMetal(0xc99638, 0.10);
  const crimson = pFabric(0xb32620, 0.11);
  const goldTrim = 0xd9a84c;
  const yakLight = pLeather(0xd4cbb6, 0.12);
  const yakDark = 0x524638;

  // Iron counterweight butt-cone grounded at y = 0
  cylY(g, cx, cz, 0, 8, (t) => 0.7 + t * 1.45, iron, MAT.IRON);
  discVox(g, cx, 8, cz, 2.2, 2.2, brass, MAT.BRASS);

  // Tapered steppe birch cavalry shaft with red-lacquer collar bands (y = 8..108)
  cylY(g, cx, cz, 8, 108, (t) => 1.65 - t * 0.25, (x, y, z) => (
    (y >= 20 && y <= 26) || (y >= 88 && y <= 94) ? lacquer(x, y, z) : birch(x, y, z)
  ), (_t, y) => ((y >= 20 && y <= 26) || (y >= 88 && y <= 94) ? MAT.GLAZE : MAT.TIMBER));

  // Brass reinforcement rings
  for (const ry of [26, 32, 68, 88, 104, 108]) {
    discVox(g, cx, ry, cz, 2.15, 2.15, brass, MAT.BRASS);
  }

  // Dual leather cavalry grips
  sculptWrappedGrip(g, cx, cz, 33, 47, 1.9, {
    baseHex: 0x5c3720,
    wrapHex: 0xb88644,
    bandHex: 0x331d10,
    ferruleHex: 0xc99638,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.0,
  });
  sculptWrappedGrip(g, cx, cz, 56, 68, 1.85, {
    baseHex: 0x5c3720,
    wrapHex: 0x9e241d,
    bandHex: 0x331d10,
    ferruleHex: 0x4a5058,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.SILK,
    ferruleMat: MAT.IRON,
    wrapPitch: 3.0,
  });

  // Flared iron cavalry vamplate hand-guard cone above lower grip (y = 48..52)
  cylY(g, cx, cz, 48, 52, (t) => 4.4 - t * 2.1, iron, MAT.IRON);
  discVox(g, cx, 48, cz, 4.6, 4.6, brass, MAT.BRASS);

  // Brass-bound neck collar & bushy white/dark yak-hair horsehair tuft (y = 92..106)
  cylY(g, cx, cz, 102, 107, (t) => 2.5 - t * 0.4, brass, MAT.BRASS);
  for (let a = 0; a < 10; a += 1) {
    const ang = (a / 10) * Math.PI * 2;
    const tx = Math.cos(ang);
    const tz = Math.sin(ang);
    const len = 10 + (a % 3) * 2;
    const rOuter = 2.8 + (a % 2) * 0.7;
    sculptTaperedTube(
      g,
      [
        { x: cx + tx * 1.9, y: 103, z: cz + tz * 1.9, r: 0.95 },
        { x: cx + tx * rOuter, y: 103 - len * 0.5, z: cz + tz * rOuter, r: 0.8 },
        { x: cx + tx * (rOuter + 0.8), y: 103 - len, z: cz + tz * (rOuter + 0.8), r: 0.5 },
      ],
      (gt, x, y, z) => (gt > 0.75 && a % 3 === 0 ? yakDark : yakLight(x, y, z)),
      MAT.LEATHER
    );
  }

  // Billowing crimson steppe swallowtail pennant tied solidly to shaft (+X, y = 76..101)
  for (let dx = 1; dx <= 20; dx += 1) {
    const t = dx / 20;
    const waveZ = Math.round(Math.sin(t * Math.PI * 2.0) * 1.4);
    const droop = Math.round(t * t * 3.8);
    const yTop = 101 - droop;
    const yBot = 78 + Math.round(t * 2.5) - droop;
    const notchDepth = Math.round((t - 0.58) / 0.42 * 8.5);
    const midY = Math.round((yTop + yBot) * 0.5);
    for (let y = yBot; y <= yTop; y += 1) {
      // Crisp V-shaped swallowtail notch at trailing edge
      if (t > 0.58 && Math.abs(y - midY) < notchDepth) continue;
      const isBorder = y === yTop || y === yBot || (t > 0.56 && Math.abs(y - midY) === notchDepth);
      const isSunBand = Math.abs(y - midY) <= 1 && dx >= 5 && dx <= 11;
      const col = isBorder || isSunBand ? goldTrim : crimson(cx + dx, y, cz + waveZ);
      setVox(g, cx + dx, y, cz + waveZ, col, isBorder || isSunBand ? MAT.BRASS : MAT.SILK);
      // Guarantee solid 6-connection across Z wave steps
      const prevZ = dx > 1 ? Math.round(Math.sin(((dx - 1) / 20) * Math.PI * 2.0) * 1.4) : 0;
      if (waveZ !== prevZ) {
        setVox(g, cx + dx, y, cz + prevZ, col, isBorder || isSunBand ? MAT.BRASS : MAT.SILK);
      }
    }
  }
  // Brass mounting grommets tying pennant hoist edge to shaft
  for (const gy of [80, 90, 100]) {
    boxVox(g, cx + 1, gy, cz - 1, cx + 2, gy + 1, cz + 1, brass, MAT.BRASS);
  }

  // Faceted armor-piercing forged-steel cavalry lance head (y = 108..144)
  cylY(g, cx, cz, 108, 114, (t) => 2.2 - t * 0.6, iron, MAT.IRON);
  for (let y = 114; y <= 144; y += 1) {
    const t = (y - 114) / 30;
    const hw = Math.max(0, Math.round((t < 0.16 ? 2.8 : 2.8 * (1 - (t - 0.16) / 0.84))));
    for (let dx = -hw; dx <= hw; dx += 1) {
      const adx = Math.abs(dx);
      const col = adx === hw ? steel(cx + dx, y, cz) : mixShade(iron(cx + dx, y, cz), steel(cx + dx, y, cz), 0.5);
      setVox(g, cx + dx, y, cz, col, adx === hw ? MAT.STEEL : MAT.IRON);
    }
    if (t < 0.82) {
      setVox(g, cx, y, cz + 1, steel(cx, y, cz + 1), MAT.STEEL);
      setVox(g, cx, y, cz - 1, steel(cx, y, cz - 1), MAT.STEEL);
    }
  }
  setVox(g, cx, 144, cz, 0xe2eaf2, MAT.STEEL);

  return {
    grid: g,
    gripVox: [cx, 40, cz],
    secondaryVox: [cx, 62, cz],
    tipVox: [cx, 144, cz],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

function frostgateBlueflameHalberd(vs) {
  const g = createWeaponGrid(39, 142, 17, vs);
  const cx = 18;
  const cz = 8;
  const coldSteel = pMetal(0x9fb0c4, 0.08);
  const darkIron = pMetal(0x3a4656, 0.12);
  const frostBrass = pMetal(0x8fa3ad, 0.10);
  const ash = pTimber(0x3f434a, 0.12);
  const ice = pGlaze(0x46b8db, 0.09);
  const blueFlame = 0x26d8f5;
  const flameCore = 0x9cf4ff;

  // Faceted cold-iron spiked butt-cap grounded at y = 0
  cylY(g, cx, cz, 0, 7, (t) => 0.75 + t * 1.4, darkIron, MAT.IRON);

  // Dark frost-charred ash pole (y = 7..110) with cold-steel reinforcing langets
  cylY(g, cx, cz, 7, 110, 1.65, ash, MAT.TIMBER);
  for (const ry of [24, 42, 62, 86, 98]) {
    discVox(g, cx, ry, cz, 2.25, 2.25, frostBrass, MAT.BRASS);
  }
  // Longitudinal steel side langets bolted down upper shaft
  boxVox(g, cx - 2, 86, cz, cx - 2, 108, cz, coldSteel, MAT.STEEL);
  boxVox(g, cx + 2, 86, cz, cx + 2, 108, cz, coldSteel, MAT.STEEL);

  // Dual cold-navy leather grips
  sculptWrappedGrip(g, cx, cz, 43, 61, 2.0, {
    baseHex: 0x2c3440,
    wrapHex: 0x526b82,
    bandHex: 0x1c222b,
    ferruleHex: 0x8fa3ad,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.BRASS,
    wrapPitch: 3.1,
  });
  sculptWrappedGrip(g, cx, cz, 70, 84, 2.0, {
    baseHex: 0x2c3440,
    wrapHex: 0x4b7085,
    bandHex: 0x1c222b,
    ferruleHex: 0x9fb0c4,
    baseMat: MAT.LEATHER,
    wrapMat: MAT.LEATHER,
    ferruleMat: MAT.STEEL,
    wrapPitch: 3.1,
  });

  // Heavy Frostgate socket collar (y = 100..116)
  cylY(g, cx, cz, 100, 116, (t) => (t < 0.25 ? 3.5 - t * 3.0 : 2.8), darkIron, MAT.IRON);
  setVox(g, cx, 108, cz + 3, blueFlame, MAT.EMISSIVE);
  setVox(g, cx, 108, cz - 3, blueFlame, MAT.EMISSIVE);

  // Sweeping alpine crescent halberd blade (+X, y = 94..124) with luminous copper-salt fuller
  for (let y = 94; y <= 124; y += 1) {
    const t = (y - 94) / 30;
    const reach = Math.round(7.5 + Math.sin(t * Math.PI) * 12.0);
    const xStart = cx + 2;
    const xEnd = cx + reach;
    for (let x = xStart; x <= xEnd; x += 1) {
      const dEdge = xEnd - x;
      // Glowing frost fuller arc nestled mid-blade
      const inFuller = y >= 101 && y <= 117 && x === cx + 6 + Math.round(Math.sin(((y - 101) / 16) * Math.PI) * 2.5);
      if (dEdge <= 1) {
        setVox(g, x, y, cz, mixShade(coldSteel(x, y, cz), 0xdff6ff, 0.35), MAT.STEEL);
      } else if (inFuller) {
        const isCore = y >= 106 && y <= 112;
        const c = isCore ? flameCore : blueFlame;
        boxVox(g, x, y, cz - 1, x, y, cz + 1, c, MAT.EMISSIVE);
      } else if (dEdge === 2) {
        setVox(g, x, y, cz, ice(x, y, cz), MAT.ICE);
        setVox(g, x, y, cz + 1, coldSteel(x, y, cz + 1), MAT.STEEL);
        setVox(g, x, y, cz - 1, coldSteel(x, y, cz - 1), MAT.STEEL);
      } else {
        const vein = Math.sin(x * 0.42 + y * 0.25) + Math.cos(y * 0.48 - x * 0.22);
        const steelCol = vein > 0.55 ? darkIron(x, y, cz) : mixShade(coldSteel(x, y, cz), darkIron(x, y, cz), 0.35);
        const matCol = vein > 0.55 ? MAT.IRON : MAT.STEEL;
        boxVox(g, x, y, cz - 1, x, y, cz + 1, steelCol, matCol);
      }
    }
  }

  // Rear armor-piercing hooked alpine fluke (-X)
  sculptTaperedTube(
    g,
    [
      { x: cx - 2, y: 112, z: cz, r: 1.9 },
      { x: cx - 8, y: 113, z: cz, r: 1.4 },
      { x: cx - 13, y: 110, z: cz, r: 0.95 },
      { x: cx - 15, y: 104, z: cz, r: 0.55 },
    ],
    (gt, x, y, z) => (gt > 0.72 ? blueFlame : darkIron(x, y, z)),
    (gt) => (gt > 0.72 ? MAT.ICE : MAT.IRON)
  );
  // Secondary small upper-rear beak spike
  lineVox(g, [cx - 2, 115, cz], [cx - 7, 119, cz], coldSteel(cx - 5, 117, cz), MAT.STEEL);

  // Tall diamond spearhead tip with continuous luminous copper-salt frost fuller (y = 115..140)
  for (let y = 115; y <= 140; y += 1) {
    const t = (y - 115) / 25;
    const hw = Math.max(0, Math.round(3.2 * (1 - t)));
    for (let dx = -hw; dx <= hw; dx += 1) {
      const adx = Math.abs(dx);
      if (adx === 0 && t >= 0.08 && t <= 0.76) {
        setVox(g, cx, y, cz, t > 0.3 && t < 0.58 ? flameCore : blueFlame, MAT.EMISSIVE);
      } else if (adx === hw) {
        setVox(g, cx + dx, y, cz, coldSteel(cx + dx, y, cz), MAT.STEEL);
      } else {
        setVox(g, cx + dx, y, cz, ice(cx + dx, y, cz), MAT.ICE);
      }
    }
    if (t < 0.72) {
      setVox(g, cx, y, cz + 1, t >= 0.14 && t <= 0.62 ? blueFlame : coldSteel(cx, y, cz + 1), t >= 0.14 && t <= 0.62 ? MAT.EMISSIVE : MAT.STEEL);
      setVox(g, cx, y, cz - 1, t >= 0.14 && t <= 0.62 ? blueFlame : coldSteel(cx, y, cz - 1), t >= 0.14 && t <= 0.62 ? MAT.EMISSIVE : MAT.STEEL);
    }
  }
  setVox(g, cx, 140, cz, flameCore, MAT.EMISSIVE);

  return {
    grid: g,
    gripVox: [cx, 52, cz],
    secondaryVox: [cx, 77, cz],
    tipVox: [cx, 140, cz],
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

function frostgateGlacierTowerShield(vs) {
  const g = createWeaponGrid(45, 82, 15, vs);
  const cx = 22;
  const cz = 6;
  const oak = pTimber(0x566475, 0.12);
  const oakSeam = 0x333e4c;
  const steel = pMetal(0xa4b3c4, 0.09);
  const iron = pMetal(0x424d5c, 0.12);
  const brass = pMetal(0xb5a67c, 0.10);
  const ice = pGlaze(0x52c2e6, 0.10);
  const rime = 0xcceeff;
  const frostGlow = 0x3edcff;
  const leather = pLeather(0x4d3728, 0.11);

  // Tall Frostgate pavise shield silhouette (y = 0..80):
  // Flat iron-shod planting base, subtle taper outward to wide battlemented upper shoulders
  for (let y = 0; y <= 79; y += 1) {
    const t = y / 79;
    let hw;
    if (t < 0.15) hw = 14 + Math.round((t / 0.15) * 4);
    else if (t < 0.80) hw = 18 + Math.round(((t - 0.15) / 0.65) * 2.5);
    else hw = 20 - Math.round(((t - 0.80) / 0.20) * 6);
    if (y >= 77) hw = Math.max(8, hw - (y - 76) * 2);

    for (let dx = -hw; dx <= hw; dx += 1) {
      const x = cx + dx;
      const adx = Math.abs(dx);
      // Slight arched pavise cross-section curving forward toward central spine
      const arch = Math.round((1 - (adx / Math.max(1, hw)) ** 2) * 2.2);
      const zFront = cz + arch;
      const isFrame = adx >= hw - 2 || y <= 3 || y >= 76;
      const isCrossBrace = y === 22 || y === 58;
      const isSeam = adx % 6 === 0 && adx > 0;

      if (isFrame) {
        const col = y <= 1 ? iron(x, y, zFront) : steel(x, y, zFront);
        setVox(g, x, y, zFront, col, y <= 1 ? MAT.IRON : MAT.STEEL);
        setVox(g, x, y, zFront - 1, iron(x, y, zFront - 1), MAT.IRON);
        if (adx >= hw - 1 || y <= 2) {
          setVox(g, x, y, zFront + 1, y === 0 ? iron(x, y, zFront + 1) : steel(x, y, zFront + 1), MAT.STEEL);
        }
      } else if (isCrossBrace) {
        setVox(g, x, y, zFront, iron(x, y, zFront), MAT.IRON);
        setVox(g, x, y, zFront + 1, adx % 5 === 0 ? brass(x, y, zFront + 1) : steel(x, y, zFront + 1), adx % 5 === 0 ? MAT.BRASS : MAT.STEEL);
        setVox(g, x, y, zFront - 1, oakSeam, MAT.TIMBER);
      } else {
        setVox(g, x, y, zFront, isSeam ? oakSeam : oak(x, y, zFront), MAT.TIMBER);
        // Solid oak backing flush down to cz - 1 behind grip area
        const zBack = adx <= 10 && y >= 24 && y <= 58 ? cz - 1 : zFront - 1;
        for (let z = zBack; z < zFront; z += 1) {
          setVox(g, x, y, z, oakSeam, MAT.TIMBER);
        }
      }
    }
  }

  // Proud central vertical glacier spine & Frostgate rime-crest heraldry (+Z)
  for (let y = 10; y <= 72; y += 1) {
    const zBase = cz + 2;
    setVox(g, cx, y, zBase + 1, y % 8 === 0 ? brass(cx, y, zBase + 1) : steel(cx, y, zBase + 1), y % 8 === 0 ? MAT.BRASS : MAT.STEEL);
  }
  // Diamond glacier-crystal crest centered at (cx, 44)
  for (let dy = -14; dy <= 14; dy += 1) {
    const maxDx = Math.round((1 - Math.abs(dy) / 14) * 9.5);
    for (let dx = -maxDx; dx <= maxDx; dx += 1) {
      const dist = Math.abs(dx) / 9.5 + Math.abs(dy) / 14;
      const x = cx + dx;
      const y = 44 + dy;
      const zS = cz + Math.round((1 - (Math.abs(dx) / 20) ** 2) * 2.2) + 1;
      if (dist > 0.78) {
        setVox(g, x, y, zS, steel(x, y, zS), MAT.STEEL);
      } else if (Math.abs(dx) <= 1 && Math.abs(dy) <= 4) {
        setVox(g, x, y, zS + 1, frostGlow, MAT.EMISSIVE);
        setVox(g, x, y, zS, ice(x, y, zS), MAT.ICE);
      } else if (Math.abs(dy) <= 1 && Math.abs(dx) <= 4) {
        setVox(g, x, y, zS + 1, frostGlow, MAT.EMISSIVE);
        setVox(g, x, y, zS, ice(x, y, zS), MAT.ICE);
      } else {
        setVox(g, x, y, zS, dist < 0.42 ? rime : ice(x, y, zS), MAT.ICE);
      }
    }
  }

  // Rim rivets and upper-corner rime-frost accents
  for (const ry of [12, 32, 50, 68]) {
    setVox(g, cx - 17, ry, cz + 1, brass(cx - 17, ry, cz + 1), MAT.BRASS);
    setVox(g, cx + 17, ry, cz + 1, brass(cx + 17, ry, cz + 1), MAT.BRASS);
  }
  // Subtle frost-rime glaze hugging upper shoulders
  for (const [fx, fy] of [[cx - 14, 74], [cx - 12, 75], [cx + 13, 74], [cx + 11, 75], [cx, 76]]) {
    setVox(g, fx, fy, cz + 2, rime, MAT.ICE);
  }

  // Horizontal riveted iron bracing straps across rear planks for rich 360-degree craft
  for (const ry of [18, 60]) {
    boxVox(g, cx - 15, ry, cz - 1, cx + 15, ry + 1, cz - 1, iron, MAT.IRON);
    for (const rx of [cx - 13, cx - 6, cx + 6, cx + 13]) {
      setVox(g, rx, ry, cz - 1, brass(rx, ry, cz - 1), MAT.BRASS);
    }
  }
  // Solid rear carry harness & iron grip handle (-Z)
  boxVox(g, cx - 7, 30, cz - 1, cx + 7, 54, cz - 1, leather, MAT.LEATHER);
  for (const sy of [32, 52]) {
    boxVox(g, cx - 7, sy, cz - 2, cx + 7, sy + 1, cz - 2, leather, MAT.LEATHER);
    setVox(g, cx - 7, sy, cz - 2, brass(cx - 7, sy, cz - 2), MAT.BRASS);
    setVox(g, cx + 7, sy, cz - 2, brass(cx + 7, sy, cz - 2), MAT.BRASS);
  }
  // Central vertical grip bar mounted solidly via top/bottom iron brackets
  boxVox(g, cx - 1, 36, cz - 4, cx + 1, 49, cz - 4, leather, MAT.LEATHER);
  lineVox(g, [cx, 36, cz - 1], [cx, 36, cz - 4], iron(cx, 36, cz - 2), MAT.IRON);
  lineVox(g, [cx, 49, cz - 1], [cx, 49, cz - 4], iron(cx, 49, cz - 2), MAT.IRON);
  boxVox(g, cx - 2, 35, cz - 2, cx + 2, 36, cz - 1, iron, MAT.IRON);
  boxVox(g, cx - 2, 49, cz - 2, cx + 2, 50, cz - 1, iron, MAT.IRON);

  return {
    grid: g,
    gripVox: [cx, 42, cz - 4],
    tipVox: null,
    axis: [0, 1, 0],
    face: [0, 0, 1],
  };
}

export const REGIONAL_GROUP_A_BUILDERS = Object.freeze({
  rga_desert_scimitar_sunblade: desertScimitarSunblade,
  rga_desert_caravan_bronze_buckler: desertCaravanBronzeBuckler,
  rga_steppe_khan_compound_bow: steppeKhanCompoundBow,
  rga_steppe_nomad_lance_pennant: steppeNomadLancePennant,
  rga_frostgate_blueflame_halberd: frostgateBlueflameHalberd,
  rga_frostgate_glacier_tower_shield: frostgateGlacierTowerShield,
});
