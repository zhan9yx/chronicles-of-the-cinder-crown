/**
 * @file src/content/packs/races_classes/modular_parts/astral_bladekin_parts.js
 * Species-unique modular parts for Astral Silver-Blade Kin (`c2_rc_race_astral_bladekin`).
 * Polished silhouette: mirror-symmetric diamond/chevron astral brow circlet (exact integer
 * voxel indexing, zero glitchy bracket) and crisp luminous cyan forearm rune wraps mapped
 * directly onto the real OUTER visible forearm surfaces via `lm.arm` + `opts.grid`.
 * Zero `three` imports. Zero `matte_voxel`. Zero middot. Zero emoji.
 */

export function sculptAstralBladekinParts(brush, lm, opts = {}) {
  const silverHex = opts.trimHex ?? 0xe2e8f0;
  const silverShade = 0x94a3b8;
  const runeCyan = opts.eyeIrisHex ?? 0x38bdf8;
  const runeBright = 0x7dd3fc;
  const bladeBlue = 0x1e3a5f;
  const grid = opts.grid;
  const cx = grid ? Math.floor(grid.dimX / 2) : 0;
  const cz = grid ? Math.floor(grid.dimZ / 2) : 0;

  const findFrontZ = (ix, iy, zStart = 18, zEnd = 4) => {
    if (!grid) return Math.round((lm.faceFrontZ ?? 0.105) / 0.01);
    const gx = cx + ix;
    for (let z = zStart; z >= zEnd; z -= 1) {
      const gz = cz + z;
      if (grid.inBounds(gx, iy, gz) && grid.isSolid(gx, iy, gz)) return z;
    }
    return null;
  };

  // 1. Clean mirror-symmetric silver diamond/chevron astral brow circlet
  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const eyeY = lm.eyeCenterY ?? (lm.chinY + headH * 0.50);
  const baseIY = Math.round((eyeY + 0.045) / 0.01); // comfortably above brows

  // Symmetric central diamond crest (integer ix = -2..+2, exact mirror around 0)
  const diamondRows = [
    { dy: 0, w: 0, core: false },
    { dy: 1, w: 1, core: true },
    { dy: 2, w: 2, core: true },
    { dy: 3, w: 1, core: true },
    { dy: 4, w: 0, core: false },
  ];
  for (const row of diamondRows) {
    const iy = baseIY + row.dy;
    const fz = findFrontZ(0, iy, 16, 6);
    const pz = (fz != null ? fz : 10) + 1;
    for (let ix = -row.w; ix <= row.w; ix += 1) {
      const isCenter = row.core && Math.abs(ix) === 0;
      const isInner = row.core && row.dy === 2 && Math.abs(ix) === 1;
      const col = isCenter ? runeBright : isInner ? runeCyan : silverHex;
      const mat = (isCenter || isInner) ? 'glaze_gem' : 'forged_metal';
      const localFz = findFrontZ(ix, iy, 16, 6);
      const zOut = Math.max(pz - (Math.abs(ix) === 2 ? 1 : 0), localFz != null ? localFz + 1 : pz);
      brush.setM(ix * 0.01, iy * 0.01, zOut * 0.01, col, mat);
    }
  }

  // Symmetric swept chevron brow wings hugging forehead temples
  for (const s of [-1, 1]) {
    const wingPts = [
      { ix: 3, dy: 2, accent: false },
      { ix: 4, dy: 2, accent: true },
      { ix: 5, dy: 1, accent: false },
      { ix: 6, dy: 1, accent: false },
      { ix: 7, dy: 2, accent: false },
    ];
    for (const pt of wingPts) {
      const ix = s * pt.ix;
      const iy = baseIY + pt.dy;
      const fz = findFrontZ(ix, iy, 16, 2);
      if (fz != null) {
        brush.setM(ix * 0.01, iy * 0.01, (fz + 1) * 0.01, pt.accent ? runeCyan : silverHex, pt.accent ? 'glaze_gem' : 'forged_metal');
        brush.setM(ix * 0.01, iy * 0.01, fz * 0.01, silverShade, 'forged_metal');
      }
    }
  }

  // 2. Crisp luminous cyan astral forearm rune wraps on OUTER visible forearm surfaces
  if (!opts.isBaseBody && lm.arm && Array.isArray(lm.arm.elbow) && Array.isArray(lm.arm.wrist)) {
    const elbow = lm.arm.elbow;
    const midFore = lm.arm.midFore || [
      0.5 * (elbow[0] + lm.arm.wrist[0]),
      0.5 * (elbow[1] + lm.arm.wrist[1]),
      0.5 * (elbow[2] + lm.arm.wrist[2]),
    ];
    const wrist = lm.arm.wrist;

    const sampleForearm = (t) => {
      // Piecewise linear through elbow -> midFore -> wrist
      if (t <= 0.5) {
        const u = t / 0.5;
        return [
          elbow[0] + (midFore[0] - elbow[0]) * u,
          elbow[1] + (midFore[1] - elbow[1]) * u,
          elbow[2] + (midFore[2] - elbow[2]) * u,
        ];
      }
      const u = (t - 0.5) / 0.5;
      return [
        midFore[0] + (wrist[0] - midFore[0]) * u,
        midFore[1] + (wrist[1] - midFore[1]) * u,
        midFore[2] + (wrist[2] - midFore[2]) * u,
      ];
    };

    const skinMatId = grid?._matIndexByKey?.get('skin_living') ?? 32;
    const clothMatId = grid?._matIndexByKey?.get('woven_cloth') ?? 1;

    // Band indices along forearm (elbow -> wrist)
    const numSlices = 18;
    for (const s of [-1, 1]) {
      for (let i = 0; i <= numSlices; i += 1) {
        const t = 0.14 + (i / numSlices) * 0.72;
        const p = sampleForearm(t);
        const iy = Math.round(p[1] / 0.01);
        const baseX = s * p[0];
        const baseZ = p[2];

        const isGlowRing = (i === 2 || i === 6 || i === 10 || i === 14 || i === 17);
        const isWrapBand = (i >= 1 && i <= 17);
        if (!isWrapBand) continue;

        const isTrimEdge = (i === 1 || i === 17);
        const ringColor = isGlowRing ? runeCyan : isTrimEdge ? silverHex : bladeBlue;
        const ringMat = isGlowRing ? 'glaze_gem' : isTrimEdge ? 'forged_metal' : 'tanned_leather';

        if (grid) {
          // Find actual occupied arm voxels near (baseX, iy, baseZ) and paint their outer shell
          const cxArm = Math.round(cx + baseX / 0.01);
          const czArm = Math.round(cz + baseZ / 0.01);
          const rSearch = 6;
          for (let dx = -rSearch; dx <= rSearch; dx += 1) {
            for (let dz = -rSearch; dz <= rSearch; dz += 1) {
              if (dx * dx + dz * dz > rSearch * rSearch) continue;
              const gx = cxArm + dx;
              const gz = czArm + dz;
              if (!grid.inBounds(gx, iy, gz)) continue;
              const cell = grid.get(gx, iy, gz);
              if (!cell) continue;
              const mId = (cell >>> 24) & 0xff;
              // Only wrap onto arm skin/cloth voxels (never torso!)
              if (Math.abs(gx - cx) < 16) continue;
              if (mId !== skinMatId && mId !== clothMatId) continue;

              // Check if exposed on any horizontal face
              const exposed =
                !grid.isSolid(gx + 1, iy, gz) ||
                !grid.isSolid(gx - 1, iy, gz) ||
                !grid.isSolid(gx, iy, gz + 1) ||
                !grid.isSolid(gx, iy, gz - 1);
              if (!exposed) continue;

              // Diagonal spiral rune motif between rings
              const onSpiral =
                (i >= 3 && i <= 15) &&
                ((Math.round(Math.atan2(dz, dx) * 4 + i * 0.9) & 3) === 0);
              const isOuterFace = (s > 0 ? dx >= 0 : dx <= 0) || dz >= 1;
              if (isGlowRing || (onSpiral && isOuterFace)) {
                const gc = (i === 10 && isOuterFace) ? runeBright : runeCyan;
                grid.set(gx, iy, gz, gc, 'glaze_gem');
              } else if (isTrimEdge) {
                grid.set(gx, iy, gz, silverHex, 'forged_metal');
              } else {
                grid.set(gx, iy, gz, bladeBlue, 'tanned_leather');
              }
            }
          }
        } else {
          // Fallback without grid reference
          for (let a = 0; a < 12; a += 1) {
            const ang = (a / 12) * Math.PI * 2;
            brush.setM(
              baseX + Math.cos(ang) * 0.036,
              iy * 0.01,
              baseZ + Math.sin(ang) * 0.036,
              ringColor,
              ringMat
            );
          }
        }
      }
    }
  }

  return { floatingAccentParts: [] };
}
