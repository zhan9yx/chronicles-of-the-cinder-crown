/**
 * @file src/content/packs/races_classes/modular_parts/dragonborn_parts.js
 * Species-unique modular parts for Ancient Bronze and Frost-Silver Dragonborn (`c2_rc_race_ancient_dragonborn`).
 * Polished silhouette: tapered angled reptilian snout (strictly below eye row), raised beveled
 * brow ridge leaving BOTH vertical-slit eyes 100% visible and unshadowed, elongated ridged
 * swept-back draconic horns, dorsal scale crest, and heavy plated tail.
 * Zero `three` imports. Zero `matte_voxel`. Zero middot. Zero emoji.
 */

export function sculptDragonbornParts(brush, lm, opts = {}) {
  const scaleHex = opts.skinToneHex ?? 0x9b7236;
  const scaleLight = 0xb88c4b;
  const scaleMid = 0x855e2b;
  const scaleDark = 0x563c1c;
  const bellyHex = 0xc8a974;
  const mouthSeam = 0x24170e;
  const nostrilDark = 0x18100a;
  const frostTrim = opts.trimHex ?? 0xcbd5e1;
  const hornBase = 0x3b2a17;
  const hornRidge = 0x6e5332;
  const hornTip = 0xdbe4ee;

  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const eyeY = lm.eyeCenterY ?? (lm.chinY + headH * 0.50);
  const faceZ = lm.faceFrontZ ?? 0.105;

  // Preserve eye_cornea and eyelid_skin voxels unconditionally
  const grid = opts.grid;
  const cx = grid ? Math.floor(grid.dimX / 2) : 0;
  const cz = grid ? Math.floor(grid.dimZ / 2) : 0;
  const eyeMatId = grid?._matIndexByKey?.get('eye_cornea') ?? 30;
  const lidMatId = grid?._matIndexByKey?.get('eyelid_skin') ?? 31;

  const setSafe = (xm, ym, zm, col, mat) => {
    if (grid) {
      const ix = Math.round(cx + xm / 0.01);
      const iy = Math.round(ym / 0.01);
      const iz = Math.round(cz + zm / 0.01);
      if (!grid.inBounds(ix, iy, iz)) return;
      const prev = grid.get(ix, iy, iz);
      if (prev) {
        const pm = (prev >>> 24) & 0xff;
        if (pm === eyeMatId || pm === lidMatId) return;
      }
      brush.setM(xm, ym, zm, col, mat);
      return;
    }
    brush.setM(xm, ym, zm, col, mat);
  };

  // 1. Tapered, angled reptilian snout (strictly below eye aperture so BOTH eyes stay 100% open)
  const snoutRearZ = faceZ - 0.025; // overlaps face cleanly for solid weld
  const snoutTipZ = faceZ + 0.105;
  const snoutMaxTopY = eyeY - 0.022; // strictly 2+ voxels below eye_cornea bottom row
  const snoutMinBotY = lm.chinY + 0.016;
  const zRearIdx = Math.round(snoutRearZ / 0.01);
  const zTipIdx = Math.round(snoutTipZ / 0.01);
  const zSpan = Math.max(1, zTipIdx - zRearIdx);

  for (let iz = zRearIdx; iz <= zTipIdx; iz += 1) {
    const t = (iz - zRearIdx) / zSpan;
    const zm = iz * 0.01;
    // Taper smoothly in width and height with subtle downward nasal slope
    const hw = (0.064 * (1 - t * 0.56)) + (1 - t) * 0.004;
    const yTop = snoutMaxTopY - t * 0.024 - Math.pow(t, 2.2) * 0.010;
    const yBot = snoutMinBotY + t * 0.012 + Math.pow(t, 2.0) * 0.006;
    const yMid = 0.5 * (yTop + yBot);
    const hh = Math.max(0.015, 0.5 * (yTop - yBot));
    const ixMax = Math.ceil(hw / 0.01);
    const iyMin = Math.floor((yBot - 0.005) / 0.01);
    const iyMax = Math.ceil((yTop + 0.005) / 0.01);

    for (let ix = -ixMax; ix <= ixMax; ix += 1) {
      const xm = ix * 0.01;
      const absX = Math.abs(xm);
      const nx = absX / Math.max(0.01, hw);
      for (let iy = iyMin; iy <= iyMax; iy += 1) {
        const ym = iy * 0.01;
        const ny = (ym - yMid) / hh;
        // Rounded trapezoidal cross-section (slightly fuller jaw bottom, sloped upper muzzle)
        const exp = ny > 0 ? 2.4 : 2.8;
        const widthMod = ny > 0 ? 1.0 - ny * 0.24 : 1.0;
        if (Math.pow(nx / widthMod, exp) + Math.pow(Math.abs(ny), exp) > 1.0) continue;

        const isTip = t > 0.88;
        const isDorsalBridge = ny > 0.52 && absX <= 0.012;
        const isNostril =
          t >= 0.68 && t <= 0.84 &&
          absX >= 0.010 && absX <= 0.022 &&
          ny >= 0.25 && ny <= 0.72;
        const isMouthLine =
          t >= 0.14 && t <= 0.94 &&
          Math.abs(ym - (yBot + (yTop - yBot) * 0.34)) <= 0.0055 &&
          (nx > 0.72 || isTip);
        const isLowerJaw = ny < -0.35;
        const isScaleBand = ((iz + Math.abs(ix)) % 3 === 0) && ny > 0.15;

        let col = scaleHex;
        let mat = 'skin_living';
        if (isNostril) {
          col = nostrilDark;
        } else if (isMouthLine) {
          col = mouthSeam;
        } else if (isDorsalBridge) {
          col = (iz % 2 === 0) ? scaleLight : scaleMid;
        } else if (isLowerJaw) {
          col = ny < -0.68 ? bellyHex : scaleMid;
        } else if (isScaleBand) {
          col = scaleDark;
        } else if (ny > 0.28 && t < 0.75) {
          col = scaleLight;
        }
        setSafe(xm, ym, zm, col, mat);
      }
    }
  }

  // Smooth chamfered nasal bridge step linking upper snout to forehead between eyes (x in [-0.01, 0.01])
  for (let iy = Math.round((snoutMaxTopY - 0.01) / 0.01); iy <= Math.round((eyeY + 0.01) / 0.01); iy += 1) {
    const ym = iy * 0.01;
    const bridgeZ = faceZ + 0.01;
    setSafe(0, ym, bridgeZ, scaleLight, 'skin_living');
    setSafe(-0.01, ym, bridgeZ - 0.01, scaleHex, 'skin_living');
    setSafe(0.01, ym, bridgeZ - 0.01, scaleHex, 'skin_living');
  }

  // 2. Raised beveled draconic brow ridge strictly ABOVE the eyes (zero downward overhang/shadow!)
  const browY = eyeY + 0.020; // 2 voxels above eye_cornea upper row (at eyeY)
  for (const s of [-1, 1]) {
    for (let ix = 1; ix <= 6; ix += 1) {
      const xm = s * ix * 0.01;
      const arch = ix >= 2 && ix <= 5 ? 0.01 : 0.0;
      const ym = browY + arch;
      const col = ix >= 4 ? scaleDark : scaleMid;
      setSafe(xm, ym, faceZ + 0.01, col, 'skin_living');
      setSafe(xm, ym + 0.01, faceZ, ix === 6 ? frostTrim : scaleHex, ix === 6 ? 'bone_horn' : 'skin_living');
    }
    // Small cheekbone scale plates framing outer eye corners
    setSafe(s * 0.07, eyeY - 0.01, faceZ - 0.01, scaleLight, 'skin_living');
    setSafe(s * 0.08, eyeY, faceZ - 0.02, scaleDark, 'skin_living');
    setSafe(s * 0.08, eyeY + 0.01, faceZ - 0.03, scaleMid, 'skin_living');
  }

  // 3. Elongated swept-back ridged draconic horns (+8..10v longer, heroic upward curve, ring ridges)
  const hornY = lm.chinY + headH * 0.78;
  const hornSteps = 26;
  for (const s of [-1, 1]) {
    for (let k = 0; k <= hornSteps; k += 1) {
      const t = k / hornSteps;
      const hx = s * (0.058 + t * 0.095 + Math.sin(t * Math.PI * 0.85) * 0.012);
      const hy = hornY + t * 0.135 - Math.sin(t * Math.PI) * 0.018 + Math.pow(t, 2.6) * 0.028;
      const hz = 0.015 - t * 0.255;
      const isRing = k >= 2 && k <= 20 && (k % 3 === 0);
      const baseR = 0.024 * (1 - t * 0.70);
      const r = Math.max(0.008, baseR + (isRing ? 0.005 : 0));
      const col = t > 0.78 ? hornTip : isRing ? hornRidge : hornBase;
      const ri = Math.ceil(r / 0.01);
      for (let dx = -ri; dx <= ri; dx += 1) {
        for (let dy = -ri; dy <= ri; dy += 1) {
          const dxm = dx * 0.01;
          const dym = dy * 0.01;
          if (dxm * dxm + dym * dym <= r * r + 0.00004) {
            setSafe(hx + dxm, hy + dym, hz, col, 'bone_horn');
          }
        }
      }
      // Also anchor horn root solidly into temple skull
      if (k === 0) {
        setSafe(s * 0.055, hornY - 0.01, 0.01, hornBase, 'bone_horn');
        setSafe(s * 0.055, hornY, 0.00, hornBase, 'bone_horn');
      }
    }
    // Secondary swept lower cheek-crest hornlet (shorter, adds unmistakable draconic crown silhouette)
    for (let k = 0; k <= 10; k += 1) {
      const t = k / 10;
      const hx = s * (0.072 + t * 0.048);
      const hy = lm.chinY + headH * 0.56 + t * 0.036;
      const hz = -0.01 - t * 0.11;
      const col = t > 0.65 ? hornTip : hornBase;
      setSafe(hx, hy, hz, col, 'bone_horn');
      if (k < 6) setSafe(hx, hy + 0.01, hz, hornRidge, 'bone_horn');
    }
  }

  // 4. Heavy plated draconic tail anchored to pelvis
  const baseY = Math.max(0.78, lm.pelvisY + 0.02);
  const steps = 60;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const z = -0.05 - t * 0.50;
    const y = baseY - t * 0.42 + Math.sin(t * Math.PI) * 0.04;
    const rad = Math.max(0.018, 0.068 * (1 - t * 0.72));
    const ri = Math.ceil(rad / 0.01);
    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dy = -ri; dy <= ri; dy += 1) {
        const dxm = dx * 0.01;
        const dym = dy * 0.01;
        if (dxm * dxm + dym * dym <= rad * rad) {
          const isBelly = dym < -rad * 0.35;
          const isScute = dym > rad * 0.65 && Math.abs(dxm) < 0.014;
          const col = isScute ? frostTrim : isBelly ? bellyHex : (i % 5 < 2 ? scaleDark : scaleHex);
          brush.setM(dxm, y + dym, z, col, isScute ? 'forged_metal' : 'skin_living');
        }
      }
    }
  }

  // 5. Crisp dorsal scale crest down upper spine & neck nape
  for (let iy = Math.round(lm.waistY / 0.01); iy <= Math.round((lm.shoulderY + 0.14) / 0.01); iy += 3) {
    const ym = iy * 0.01;
    const zBack = ym > lm.shoulderY + 0.02 ? -0.08 : -0.11;
    brush.setM(0, ym, zBack, frostTrim, 'forged_metal');
    brush.setM(0, ym + 0.01, zBack, scaleDark, 'skin_living');
    brush.setM(0, ym, zBack + 0.01, scaleMid, 'skin_living');
  }

  return { floatingAccentParts: [] };
}
