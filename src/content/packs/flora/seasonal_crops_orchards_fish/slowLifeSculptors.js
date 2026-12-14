/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/slowLifeSculptors.js
 * V2 High-Craft Micro-Voxel Sculptors for `pack_c7_seasonal_crops_orchards_fish` (54 entries).
 *
 * Powered by `VoxelCraftGrid` (`sculptTaperedSpine`, `sculptThinMembrane`, `ellipsoid`,
 * 6-connected curve builders, and 26-neighbor Baked Vertex AO):
 *   - 24 Aquatic Fish & Shellfish: streamlined fusiform / deep-backed / sinuous bodies,
 *     narrow caudal peduncle waists, dorsal-to-belly natural gradients, scattered fine
 *     speckles, curved gill grooves, 2-color sclera+pupil eyes, 1-voxel thin forked fins,
 *     zero per-voxel checkerboard noise, and ZERO fake standing legs at vy=0.
 *   - 24 Seasonal Crops & Orchard Trees: furrowed ridges, trellises, gripping roots,
 *     curved forked trunks, multi-tier overhanging leaf sub-crowns, 3D hanging fruits,
 *     and strict monotonic 3-stage growth (`seedling` -> `flowering` -> `fruiting`).
 *   - 6 Angling & Husbandry Props: fine multi-material joinery, reels, floats, woven nets,
 *     forged shears, brass pasture bells, and braided brood nests.
 */

import { lerpColorHex, shadeColorHex } from './voxelSlowLifeMesher.js';

function hash3(x, y, z, seed = 0) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/**
 * Draws a 100% 6-neighbor face-connected voxel chain through 3D control points
 * so fine barbels, antennae, twigs, stems, and fishing lines are never pruned.
 */
function drawConnectedCurve(grid, points, colorOrFn, matKey = 1, radius = 0) {
  if (!Array.isArray(points) || points.length === 0) return;
  const totalSegs = Math.max(1, points.length - 1);

  const stampAt = (ix, iy, iz, t) => {
    const col = typeof colorOrFn === 'function' ? colorOrFn(ix, iy, iz, t) : colorOrFn;
    if (radius <= 0) {
      grid.set(ix, iy, iz, col, matKey);
      return;
    }
    const r = Math.ceil(radius);
    const r2 = radius * radius;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dy = -r; dy <= r; dy += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dy * dy + dz * dz <= r2) {
            grid.set(ix + dx, iy + dy, iz + dz, col, matKey);
          }
        }
      }
    }
  };

  let cx = Math.round(points[0].x);
  let cy = Math.round(points[0].y);
  let cz = Math.round(points[0].z);
  stampAt(cx, cy, cz, 0);

  for (let s = 0; s < points.length - 1; s += 1) {
    const p0 = points[s];
    const p1 = points[s + 1];
    const dist = Math.max(
      1,
      Math.ceil(Math.hypot(p1.x - p0.x, p1.y - p0.y, p1.z - p0.z) * 2.5)
    );
    for (let i = 1; i <= dist; i += 1) {
      const localT = i / dist;
      const globalT = (s + localT) / totalSegs;
      const tx = Math.round(p0.x + (p1.x - p0.x) * localT);
      const ty = Math.round(p0.y + (p1.y - p0.y) * localT);
      const tz = Math.round(p0.z + (p1.z - p0.z) * localT);

      while (cx !== tx || cy !== ty || cz !== tz) {
        if (cx !== tx) {
          cx += tx > cx ? 1 : -1;
          stampAt(cx, cy, cz, globalT);
        }
        if (cy !== ty) {
          cy += ty > cy ? 1 : -1;
          stampAt(cx, cy, cz, globalT);
        }
        if (cz !== tz) {
          cz += tz > cz ? 1 : -1;
          stampAt(cx, cy, cz, globalT);
        }
      }
    }
  }
}

function stampBilateralFishEyes(grid, cx, eyeY, eyeZ, pupilHex, scleraHex, blindPit = false) {
  for (const side of [-1, 1]) {
    let surfX = cx;
    for (let step = 1; step < grid.dimX >> 1; step += 1) {
      const tx = cx + side * step;
      if (grid.isSolid(tx, eyeY, eyeZ)) {
        surfX = tx;
      }
    }
    if (blindPit) {
      grid.set(surfX, eyeY, eyeZ, scleraHex, 1);
      grid.set(surfX, eyeY, eyeZ - 1, shadeColorHex(scleraHex, 0.88), 1);
      continue;
    }
    grid.set(surfX, eyeY, eyeZ - 1, scleraHex, 1);
    grid.set(surfX, eyeY + 1, eyeZ, scleraHex, 1);
    grid.set(surfX, eyeY, eyeZ, pupilHex, 1);
  }
}

function carveGillGrooves(grid, cx, cy, gillZ, rySpan, gillShadowHex) {
  for (const side of [-1, 1]) {
    for (let dy = -rySpan; dy <= rySpan; dy += 1) {
      const curveZ = gillZ - (Math.abs(dy) >= rySpan ? 1 : 0);
      let outerX = -1;
      for (let step = 1; step < grid.dimX >> 1; step += 1) {
        const tx = cx + side * step;
        if (grid.isSolid(tx, cy + dy, curveZ)) {
          outerX = tx;
        }
      }
      if (outerX !== -1 && Math.abs(outerX - cx) >= 2) {
        grid.set(outerX, cy + dy, curveZ, gillShadowHex, 1);
      }
    }
  }
}

// ============================================================================
// SECTION 1: 24 FISH & AQUATIC FAUNA SCULPTORS (10 ARCHETYPES, 700-2200v)
// ============================================================================

/**
 * 1.1 Streamlined Fusiform Salmonid / Pelagic Swimmer (`fish_fusiform_trout`)
 * Covers: 红点溪鳟, 银鳞白条, 银腹海鲈, 蓝背鲭鱼, 盲眼洞白鱼, 冷泉哲罗鱼
 */
function sculptFishFusiformTrout(grid, spec, _stage, seed) {
  const p = spec.palette;
  const sx = grid.dimX;
  const sy = grid.dimY;
  const sz = grid.dimZ;
  const cx = Math.floor(sx * 0.5);
  const cy = Math.floor(sy * 0.50);

  const isBrookTrout = spec.id === 'c7_life_redspot_brook_trout';
  const isMackerel = spec.id === 'c7_life_blueback_mackerel';
  const isBlindCave = spec.id === 'c7_life_blind_cave_whitefish';
  const isTaimen = spec.id === 'c7_life_coldspring_taimen';
  const isMinnow = spec.id === 'c7_life_silverscale_minnow';

  const zNose = sz - 2;
  const zTailFork = 2;
  const bodySpan = zNose - 5;
  const zAt = (u) => Math.round(5 + u * bodySpan);

  const rxMax = isMinnow ? 1.7 : isTaimen ? 2.15 : 2.0;
  const ryMax = isMinnow ? 2.3 : isTaimen ? 2.95 : 2.75;

  const spinePts = [
    { x: cx + 0.4, y: cy, z: zAt(0.0), rx: 0.85, ry: 1.25, rz: 1.1 },
    { x: cx + 0.2, y: cy, z: zAt(0.12), rx: 0.95, ry: 1.10, rz: 1.2 },
    { x: cx, y: cy + 0.1, z: zAt(0.30), rx: rxMax * 0.72, ry: ryMax * 0.76, rz: 1.5 },
    { x: cx - 0.1, y: cy + 0.15, z: zAt(0.50), rx: rxMax * 0.96, ry: ryMax * 0.98, rz: 1.7 },
    { x: cx - 0.1, y: cy + 0.15, z: zAt(0.66), rx: rxMax, ry: ryMax, rz: 1.7 },
    { x: cx, y: cy + 0.05, z: zAt(0.82), rx: rxMax * 0.82, ry: ryMax * 0.80, rz: 1.5 },
    { x: cx, y: cy - 0.1, z: zAt(0.93), rx: rxMax * 0.56, ry: ryMax * 0.52, rz: 1.3 },
    { x: cx, y: cy - 0.2, z: zNose, rx: 1.0, ry: 1.0, rz: 1.1 },
  ];

  const backDeep = shadeColorHex(p.backMain, 0.84);
  const upperFlank = lerpColorHex(p.backMain, p.flankMid, 0.52);
  const lowerFlank = lerpColorHex(p.flankMid, p.bellyLight, 0.58);
  const haloHex = lerpColorHex(p.bellyLight, p.flankMid, 0.35);

  grid.sculptTaperedSpine(spinePts, {
    matKey: 1,
    stepsPerSeg: 6,
    colorFn: (x, y, z, globalT, _dx, dy) => {
      const hNorm = Math.max(-1, Math.min(1, dy / Math.max(1.4, ryMax)));
      let base;
      if (hNorm > 0.52) base = backDeep;
      else if (hNorm > 0.18) base = p.backMain;
      else if (hNorm > -0.16) base = upperFlank;
      else if (hNorm > -0.52) base = lowerFlank;
      else base = p.bellyLight;

      if (isTaimen && globalT < 0.24) {
        base = p.finMain;
      }

      const surfaceSide = Math.abs(x - cx) >= 1;
      if (surfaceSide && globalT > 0.18 && globalT < 0.76) {
        if (isBrookTrout && hNorm > -0.22 && hNorm < 0.40) {
          const n = hash3(x, y, z, seed + 17);
          if (n > 0.91) return p.spotAccent;
          if (n > 0.86) return haloHex;
        } else if (isMackerel && hNorm > 0.10) {
          if ((Math.floor((z + y) * 0.5) % 3) === 0) return p.spotAccent;
        } else if (!isBlindCave && !isMinnow && hNorm > 0.10) {
          if (hash3(x, y, z, seed + 31) > 0.91) return p.spotAccent;
        } else if ((isMinnow || isBlindCave) && Math.abs(hNorm) < 0.14) {
          return p.spotAccent;
        }
      }
      return base;
    },
  });

  const gillZ = zAt(0.79);
  carveGillGrooves(grid, cx, cy, gillZ, 2, isBlindCave ? p.spotAccent : shadeColorHex(p.backMain, 0.58));
  grid.clear(cx, cy - 1, zNose);

  const scleraHex = isBlindCave ? p.spotAccent : lerpColorHex(p.bellyLight, 0xfef08a, 0.45);
  stampBilateralFishEyes(grid, cx, cy + 1, zAt(0.88), p.eye, scleraHex, isBlindCave);

  // 1-voxel forked V-shaped caudal fin
  const tailRootZ = zAt(0.05);
  const finShade = shadeColorHex(p.finMain, 0.82);
  for (const dirY of [1, -1]) {
    grid.sculptThinMembrane(
      { x: cx + 0.3, y: cy + dirY * 0.3, z: tailRootZ },
      { x: cx + 0.3, y: cy + dirY * 1.0, z: tailRootZ - 1 },
      { x: cx + 0.5, y: cy + dirY * Math.round(ryMax + 1.5), z: zTailFork },
      {
        matKey: 1,
        thickness: 1,
        steps: 18,
        colorFn: (_u, _v, w, isEdge) => (isEdge ? p.finEdge : w > 0.6 ? p.finMain : finShade),
      }
    );
  }

  // Primary dorsal fin + salmonid adipose fin
  grid.sculptThinMembrane(
    { x: cx, y: cy + Math.round(ryMax * 0.7), z: zAt(0.58) },
    { x: cx, y: cy + Math.round(ryMax * 0.6), z: zAt(0.38) },
    { x: cx, y: Math.min(sy - 2, cy + Math.round(ryMax + 2.2)), z: zAt(0.43) },
    {
      matKey: 1,
      thickness: 1,
      steps: 18,
      colorFn: (_u, _v, _w, isEdge) => (isEdge ? p.finEdge : p.finMain),
    }
  );
  if (isBrookTrout || isTaimen) {
    const adZ = zAt(0.20);
    const adY = cy + Math.round(ryMax * 0.55);
    grid.set(cx, adY, adZ, p.finMain, 1);
    grid.set(cx, adY + 1, adZ - 1, p.spotAccent, 1);
    grid.set(cx, adY, adZ - 1, p.finMain, 1);
  }

  // Swept 1-voxel pectoral fins, pelvic fins & anal fin
  const pecZ = zAt(0.73);
  for (const side of [-1, 1]) {
    grid.sculptThinMembrane(
      { x: cx + side * 1.3, y: cy - 0.8, z: pecZ },
      { x: cx + side * 1.3, y: cy - 1.3, z: pecZ - 2 },
      { x: cx + side * Math.min((sx >> 1) - 1, Math.round(rxMax + 2.2)), y: cy - 2.2, z: pecZ - 3 },
      {
        matKey: 1,
        thickness: 1,
        steps: 14,
        colorFn: (_u, _v, _w, isEdge) => (isEdge ? p.finEdge : p.finMain),
      }
    );
    grid.sculptThinMembrane(
      { x: cx + side * 0.8, y: cy - Math.round(ryMax * 0.65), z: zAt(0.47) },
      { x: cx + side * 0.8, y: cy - Math.round(ryMax * 0.60), z: zAt(0.40) },
      { x: cx + side * 1.8, y: cy - Math.round(ryMax + 1.3), z: zAt(0.37) },
      {
        matKey: 1,
        thickness: 1,
        steps: 12,
        colorFn: (_u, _v, _w, isEdge) => (isEdge ? p.finEdge : p.finMain),
      }
    );
  }

  grid.sculptThinMembrane(
    { x: cx, y: cy - Math.round(ryMax * 0.55), z: zAt(0.26) },
    { x: cx + 0.1, y: cy - Math.round(ryMax * 0.45), z: zAt(0.15) },
    { x: cx + 0.2, y: Math.max(1, cy - Math.round(ryMax + 1.4)), z: zAt(0.14) },
    {
      matKey: 1,
      thickness: 1,
      steps: 14,
      colorFn: (_u, _v, _w, isEdge) => (isEdge ? p.finEdge : finShade),
    }
  );
}

/**
 * 1.2 Arched Deep-Bodied Carp, Bass & Sea Bream (`fish_deep_carp_bream`)
 * Covers: 金须河鲤 (2 pairs of fine golden barbels!), 宽口黑鲈, 宽背青鱼, 金鳍黄鲷
 */
function sculptFishDeepCarpBream(grid, spec, _stage, seed) {
  const p = spec.palette;
  const sx = grid.dimX;
  const sy = grid.dimY;
  const sz = grid.dimZ;
  const cx = Math.floor(sx * 0.5);
  const cy = Math.floor(sy * 0.48);

  const isRiverCarp = spec.id === 'c7_life_goldwhisker_river_carp';
  const isBlackBass = spec.id === 'c7_life_largemouth_black_bass';
  const isSeaBream = spec.id === 'c7_life_goldfin_sea_bream';

  const zNose = sz - 3;
  const zTailFork = 2;
  const bodySpan = zNose - 6;
  const zAt = (u) => Math.round(6 + u * bodySpan);

  const rxMax = isSeaBream ? 1.95 : 2.15;
  const ryMax = isSeaBream ? 3.5 : 3.15;

  const spinePts = [
    { x: cx - 0.3, y: cy, z: zAt(0.0), rx: 0.9, ry: 1.4, rz: 1.2 },
    { x: cx - 0.15, y: cy, z: zAt(0.12), rx: 1.05, ry: 1.3, rz: 1.3 },
    { x: cx, y: cy + 0.15, z: zAt(0.30), rx: rxMax * 0.74, ry: ryMax * 0.78, rz: 1.6 },
    { x: cx + 0.1, y: cy + 0.35, z: zAt(0.50), rx: rxMax * 0.97, ry: ryMax, rz: 1.8 },
    { x: cx + 0.05, y: cy + 0.3, z: zAt(0.68), rx: rxMax, ry: ryMax * 0.95, rz: 1.7 },
    { x: cx, y: cy + 0.05, z: zAt(0.83), rx: rxMax * 0.80, ry: ryMax * 0.74, rz: 1.5 },
    { x: cx, y: cy - 0.2, z: zAt(0.94), rx: rxMax * 0.54, ry: ryMax * 0.48, rz: 1.2 },
    { x: cx, y: cy - 0.35, z: zNose, rx: 1.15, ry: 1.1, rz: 1.1 },
  ];

  const backDeep = shadeColorHex(p.backMain, 0.82);
  const scaleMidA = lerpColorHex(p.backMain, p.flankMid, 0.48);
  const scaleLow = lerpColorHex(p.flankMid, p.bellyLight, 0.55);

  grid.sculptTaperedSpine(spinePts, {
    matKey: 1,
    stepsPerSeg: 6,
    colorFn: (x, y, z, globalT, _dx, dy) => {
      const hNorm = Math.max(-1, Math.min(1, dy / Math.max(1.6, ryMax)));
      let col;
      if (hNorm > 0.56) col = backDeep;
      else if (hNorm > 0.22) col = p.backMain;
      else if (hNorm > -0.05) col = scaleMidA;
      else if (hNorm > -0.32) col = p.flankMid;
      else if (hNorm > -0.58) col = scaleLow;
      else col = p.bellyLight;

      if (isBlackBass && Math.abs(hNorm) < 0.14 && globalT > 0.16 && globalT < 0.76) {
        return p.spotAccent;
      }
      if (isSeaBream && hNorm > 0.08 && hash3(x, y, z, seed + 41) > 0.92) {
        return p.spotAccent;
      }
      if (isRiverCarp && globalT < 0.15) {
        return p.spotAccent;
      }
      return col;
    },
  });

  carveGillGrooves(grid, cx, cy, zAt(0.79), 2, shadeColorHex(p.backMain, 0.55));
  grid.clear(cx, cy - 1, zNose);

  const scleraHex = lerpColorHex(p.bellyLight, 0xfde047, 0.5);
  stampBilateralFishEyes(grid, cx, cy + 1, zAt(0.88), p.eye, scleraHex, false);

  // Two pairs of fine golden barbels on 金须河鲤!
  if (isRiverCarp) {
    const lipY = cy - 1;
    for (const side of [-1, 1]) {
      drawConnectedCurve(
        grid,
        [
          { x: cx + side * 1, y: lipY, z: zNose - 1 },
          { x: cx + side * 2, y: lipY - 1, z: zNose },
          { x: cx + side * 3, y: lipY - 2, z: zNose + 1 },
        ],
        p.finEdge,
        1
      );
      drawConnectedCurve(
        grid,
        [
          { x: cx + side * 1, y: lipY, z: zNose },
          { x: cx + side * 2, y: lipY - 1, z: zNose + 1 },
        ],
        p.flankMid,
        1
      );
    }
  }

  // Broad 1-voxel forked caudal fin
  const tailRootZ = zAt(0.05);
  const tailTipColor = isRiverCarp ? p.spotAccent : shadeColorHex(p.finMain, 0.85);
  for (const dirY of [1, -1]) {
    grid.sculptThinMembrane(
      { x: cx - 0.2, y: cy + dirY * 0.3, z: tailRootZ },
      { x: cx - 0.2, y: cy + dirY * 1.1, z: tailRootZ - 1 },
      {
        x: cx - 0.4,
        y: Math.max(1, Math.min(sy - 2, cy + dirY * Math.round(ryMax + 1.6))),
        z: zTailFork,
      },
      {
        matKey: 1,
        thickness: 1,
        steps: 20,
        colorFn: (_u, _v, w, isEdge) => (isEdge ? p.finEdge : w > 0.55 ? tailTipColor : p.finMain),
      }
    );
  }

  // Long 1-voxel dorsal crest fin
  grid.sculptThinMembrane(
    { x: cx, y: cy + Math.round(ryMax * 0.72), z: zAt(0.62) },
    { x: cx, y: cy + Math.round(ryMax * 0.58), z: zAt(0.28) },
    { x: cx, y: Math.min(sy - 2, cy + Math.round(ryMax + 2.2)), z: zAt(0.48) },
    {
      matKey: 1,
      thickness: 1,
      steps: 20,
      colorFn: (_u, _v, _w, isEdge) => (isEdge ? p.finEdge : p.finMain),
    }
  );

  // Swept pectoral, pelvic, and anal 1-voxel fins
  const pecZ = zAt(0.74);
  for (const side of [-1, 1]) {
    grid.sculptThinMembrane(
      { x: cx + side * 1.4, y: cy - 1.0, z: pecZ },
      { x: cx + side * 1.4, y: cy - 1.5, z: pecZ - 2 },
      { x: cx + side * Math.min((sx >> 1) - 1, Math.round(rxMax + 2.4)), y: cy - 2.4, z: pecZ - 3.5 },
      {
        matKey: 1,
        thickness: 1,
        steps: 15,
        colorFn: (_u, _v, _w, isEdge) => (isEdge ? p.finEdge : p.finMain),
      }
    );
    grid.sculptThinMembrane(
      { x: cx + side * 0.8, y: cy - Math.round(ryMax * 0.68), z: zAt(0.48) },
      { x: cx + side * 0.8, y: cy - Math.round(ryMax * 0.62), z: zAt(0.40) },
      { x: cx + side * 2.0, y: Math.max(1, cy - Math.round(ryMax + 1.3)), z: zAt(0.36) },
      {
        matKey: 1,
        thickness: 1,
        steps: 12,
        colorFn: (_u, _v, _w, isEdge) => (isEdge ? p.finEdge : p.finMain),
      }
    );
  }

  grid.sculptThinMembrane(
    { x: cx, y: cy - Math.round(ryMax * 0.56), z: zAt(0.25) },
    { x: cx - 0.1, y: cy - Math.round(ryMax * 0.42), z: zAt(0.14) },
    { x: cx - 0.1, y: Math.max(1, cy - Math.round(ryMax + 1.3)), z: zAt(0.14) },
    {
      matKey: 1,
      thickness: 1,
      steps: 14,
      colorFn: (_u, _v, _w, isEdge) => (isEdge ? p.finEdge : shadeColorHex(p.finMain, 0.85)),
    }
  );
}

/**
 * 1.3 Sinuous S-Curved Eel & Pond Loach (`fish_sinuous_eel`)
 */
function sculptFishSinuousEel(grid, spec, _stage, seed) {
  const p = spec.palette;
  const sx = grid.dimX;
  const sy = grid.dimY;
  const sz = grid.dimZ;
  const cx = Math.floor(sx * 0.5);
  const cy = Math.floor(sy * 0.50);
  const isLoach = spec.id === 'c7_life_yellowbelly_pond_loach';

  const zStart = 2;
  const zNose = sz - 3;
  const segCount = 9;
  const ampX = isLoach ? 2.0 : 2.6;
  const spinePts = [];

  for (let i = 0; i <= segCount; i += 1) {
    const t = i / segCount;
    const z = zStart + t * (zNose - zStart);
    const waveX = cx + Math.sin(t * Math.PI * 2.0) * ampX * (0.35 + 0.65 * Math.sin(t * Math.PI));
    const waveY = cy + Math.cos(t * Math.PI * 1.3) * 0.5;
    const env =
      t < 0.15
        ? 0.45 + (t / 0.15) * 0.55
        : t > 0.86
          ? 0.55 + ((1 - t) / 0.14) * 0.45
          : 1.0;
    const rBase = isLoach ? 1.55 : 1.65;
    spinePts.push({
      x: waveX,
      y: waveY,
      z,
      rx: Math.max(0.8, rBase * env),
      ry: Math.max(0.9, (rBase + 0.2) * env),
      rz: 1.3,
    });
  }

  const upperMid = lerpColorHex(p.backMain, p.flankMid, 0.5);
  const lowerMid = lerpColorHex(p.flankMid, p.bellyLight, 0.55);

  grid.sculptTaperedSpine(spinePts, {
    matKey: 1,
    stepsPerSeg: 5,
    colorFn: (x, y, z, _t, _dx, dy) => {
      if (dy > 0.7) {
        if (isLoach && hash3(x, y, z, seed + 13) > 0.88) return p.spotAccent;
        return p.backMain;
      }
      if (dy > 0.05) return upperMid;
      if (dy > -0.55) return lowerMid;
      return p.bellyLight;
    },
  });

  for (let i = 1; i < segCount - 2; i += 1) {
    const a = spinePts[i];
    const b = spinePts[i + 1];
    grid.sculptThinMembrane(
      { x: a.x, y: a.y + a.ry * 0.6, z: a.z },
      { x: b.x, y: b.y + b.ry * 0.6, z: b.z },
      { x: (a.x + b.x) * 0.5, y: Math.min(sy - 2, (a.y + b.y) * 0.5 + a.ry + 1.5), z: (a.z + b.z) * 0.5 },
      {
        matKey: 1,
        thickness: 1,
        steps: 10,
        colorFn: (_u, _v, _w, isEdge) => (isEdge ? p.finEdge : p.finMain),
      }
    );
  }

  const headPt = spinePts[segCount - 1];
  const nosePt = spinePts[segCount];
  stampBilateralFishEyes(grid, Math.round(headPt.x), Math.round(headPt.y) + 1, Math.round(headPt.z), p.eye, p.finEdge, false);

  const neckPt = spinePts[segCount - 2];
  for (const side of [-1, 1]) {
    const px = Math.round(neckPt.x) + side * 2;
    const py = Math.round(neckPt.y);
    const pz = Math.round(neckPt.z);
    grid.set(px, py, pz, p.finMain, 1);
    grid.set(px, py - 1, pz - 1, p.finEdge, 1);
  }

  if (isLoach) {
    const nx = Math.round(nosePt.x);
    const ny = Math.round(nosePt.y);
    const nz = Math.round(nosePt.z);
    for (const side of [-1, 1]) {
      drawConnectedCurve(
        grid,
        [
          { x: nx, y: ny, z: nz },
          { x: nx + side * 2, y: ny - 1, z: nz + 1 },
        ],
        p.finEdge,
        1
      );
    }
  }
}

/**
 * 1.4 Broad-Headed Whiskered Catfish & Chevron Snakehead (`fish_whiskered_catfish`)
 */
function sculptFishWhiskeredCatfish(grid, spec, _stage, seed) {
  const p = spec.palette;
  const sx = grid.dimX;
  const sy = grid.dimY;
  const sz = grid.dimZ;
  const cx = Math.floor(sx * 0.5);
  const cy = Math.floor(sy * 0.50);
  const isSnakehead = spec.id === 'c7_life_deeppool_snakehead';

  const zNose = sz - 3;
  const bodySpan = zNose - 5;
  const zAt = (u) => Math.round(5 + u * bodySpan);

  const spinePts = [
    { x: cx + 0.3, y: cy, z: zAt(0.0), rx: 0.85, ry: 1.35, rz: 1.2 },
    { x: cx + 0.15, y: cy, z: zAt(0.15), rx: 1.05, ry: 1.55, rz: 1.3 },
    { x: cx, y: cy + 0.1, z: zAt(0.36), rx: 1.75, ry: 2.05, rz: 1.6 },
    { x: cx - 0.1, y: cy + 0.1, z: zAt(0.58), rx: 2.15, ry: 2.25, rz: 1.7 },
    { x: cx, y: cy, z: zAt(0.78), rx: isSnakehead ? 2.25 : 2.65, ry: 1.95, rz: 1.6 },
    { x: cx, y: cy - 0.1, z: zAt(0.90), rx: isSnakehead ? 1.95 : 2.35, ry: 1.55, rz: 1.3 },
    { x: cx, y: cy - 0.2, z: zNose, rx: 1.45, ry: 1.05, rz: 1.1 },
  ];

  const midTone = lerpColorHex(p.backMain, p.flankMid, 0.5);
  const bellyFade = lerpColorHex(p.flankMid, p.bellyLight, 0.58);

  grid.sculptTaperedSpine(spinePts, {
    matKey: 1,
    stepsPerSeg: 6,
    colorFn: (x, y, z, globalT, _dx, dy) => {
      if (isSnakehead && globalT > 0.15 && globalT < 0.78 && dy > -0.6) {
        const band = (Math.floor(z * 0.5) % 3) === 0;
        if (band && Math.abs(x - cx) >= 1) return p.spotAccent;
      }
      if (dy > 0.9) return p.backMain;
      if (dy > 0.1) return midTone;
      if (dy > -0.8) return hash3(x, y, z, seed + 19) > 0.90 ? p.spotAccent : bellyFade;
      return p.bellyLight;
    },
  });

  carveGillGrooves(grid, cx, cy, zAt(0.74), 2, shadeColorHex(p.backMain, 0.6));
  stampBilateralFishEyes(grid, cx, cy + 1, zAt(0.86), p.eye, p.finEdge, false);

  // Rounded paddle caudal fin
  grid.sculptThinMembrane(
    { x: cx + 0.3, y: cy + 1.3, z: zAt(0.04) },
    { x: cx + 0.3, y: cy - 1.3, z: zAt(0.04) },
    { x: cx + 0.5, y: cy, z: 1 },
    {
      matKey: 1,
      thickness: 1,
      steps: 18,
      colorFn: (_u, _v, _w, isEdge) => (isEdge ? p.finEdge : p.finMain),
    }
  );
  grid.sculptThinMembrane(
    { x: cx + 0.3, y: cy, z: zAt(0.04) },
    { x: cx + 0.4, y: cy + 2.0, z: 2 },
    { x: cx + 0.4, y: cy - 2.0, z: 2 },
    {
      matKey: 1,
      thickness: 1,
      steps: 18,
      colorFn: (_u, _v, _w, isEdge) => (isEdge ? p.finEdge : p.finMain),
    }
  );

  // Dorsal & anal fins + pectoral paddles
  grid.sculptThinMembrane(
    { x: cx, y: cy + 1.6, z: zAt(isSnakehead ? 0.64 : 0.54) },
    { x: cx + 0.1, y: cy + 1.2, z: zAt(0.18) },
    { x: cx, y: Math.min(sy - 2, cy + 3.5), z: zAt(0.42) },
    {
      matKey: 1,
      thickness: 1,
      steps: 18,
      colorFn: (_u, _v, _w, isEdge) => (isEdge ? p.finEdge : p.finMain),
    }
  );
  grid.sculptThinMembrane(
    { x: cx, y: cy - 1.4, z: zAt(0.44) },
    { x: cx + 0.1, y: cy - 1.1, z: zAt(0.16) },
    { x: cx, y: Math.max(1, cy - 3.0), z: zAt(0.28) },
    {
      matKey: 1,
      thickness: 1,
      steps: 16,
      colorFn: (_u, _v, _w, isEdge) => (isEdge ? p.finEdge : shadeColorHex(p.finMain, 0.85)),
    }
  );

  for (const side of [-1, 1]) {
    grid.sculptThinMembrane(
      { x: cx + side * 1.7, y: cy - 0.6, z: zAt(0.71) },
      { x: cx + side * 1.5, y: cy - 1.0, z: zAt(0.62) },
      { x: cx + side * Math.min((sx >> 1) - 1, 5), y: cy - 1.9, z: zAt(0.58) },
      {
        matKey: 1,
        thickness: 1,
        steps: 14,
        colorFn: (_u, _v, _w, isEdge) => (isEdge ? p.finEdge : p.finMain),
      }
    );

    if (!isSnakehead) {
      drawConnectedCurve(
        grid,
        [
          { x: cx + side * 2, y: cy - 1, z: zNose },
          { x: cx + side * 4, y: cy - 1, z: zNose + 1 },
          { x: cx + side * 6, y: cy - 2, z: zNose - 3 },
        ],
        p.finEdge,
        1
      );
      drawConnectedCurve(
        grid,
        [
          { x: cx + side * 1, y: cy - 1, z: zNose },
          { x: cx + side * 2, y: cy - 2, z: zNose + 1 },
        ],
        p.spotAccent,
        1
      );
    }
  }
}

/**
 * 1.5 Segmented Arched Prawn & Translucent Shrimp (`aquatic_shrimp`)
 */
function sculptAquaticShrimp(grid, spec) {
  const p = spec.palette;
  const sx = grid.dimX;
  const sy = grid.dimY;
  const sz = grid.dimZ;
  const cx = Math.floor(sx * 0.5);
  const cy = Math.floor(sy * 0.52);

  const zNose = sz - 4;
  const spinePts = [
    { x: cx, y: cy - 1.8, z: 5, rx: 0.95, ry: 0.9, rz: 1.1 },
    { x: cx, y: cy - 0.4, z: 8, rx: 1.25, ry: 1.3, rz: 1.3 },
    { x: cx, y: cy + 0.9, z: 11, rx: 1.5, ry: 1.6, rz: 1.4 },
    { x: cx, y: cy + 1.3, z: 14, rx: 1.7, ry: 1.8, rz: 1.5 },
    { x: cx, y: cy + 0.9, z: 17, rx: 1.8, ry: 1.9, rz: 1.6 },
    { x: cx, y: cy + 0.2, z: zNose, rx: 1.15, ry: 1.2, rz: 1.1 },
  ];

  const shellMid = lerpColorHex(p.backMain, p.flankMid, 0.55);
  const shellBelly = lerpColorHex(p.flankMid, p.bellyLight, 0.6);

  grid.sculptTaperedSpine(spinePts, {
    matKey: 1,
    stepsPerSeg: 5,
    colorFn: (_x, _y, z, _t, _dx, dy) => {
      if ((z % 4) === 0 && z < 16 && dy > 0) return p.spotAccent;
      if (dy > 0.7) return p.backMain;
      if (dy > -0.2) return shellMid;
      return shellBelly;
    },
  });

  drawConnectedCurve(
    grid,
    [
      { x: cx, y: cy + 1, z: zNose },
      { x: cx, y: cy + 2, z: Math.min(sz - 2, zNose + 2) },
    ],
    p.finEdge,
    1
  );

  for (const side of [-1, 1]) {
    grid.set(cx + side * 2, cy + 1, zNose - 1, p.finMain, 1);
    grid.set(cx + side * 2, cy + 2, zNose - 1, p.eye, 1);

    drawConnectedCurve(
      grid,
      [
        { x: cx + side * 1, y: cy + 1, z: zNose },
        { x: cx + side * 3, y: cy + 2, z: zNose },
        { x: cx + side * 4, y: cy + 2, z: zNose - 5 },
      ],
      p.finEdge,
      1
    );

    for (let k = 0; k < 3; k += 1) {
      const lz = zNose - 2 - k * 3;
      drawConnectedCurve(
        grid,
        [
          { x: cx + side * 1, y: cy - 1, z: lz },
          { x: cx + side * 2, y: cy - 3, z: lz },
        ],
        k === 0 ? p.finMain : p.bellyLight,
        1
      );
    }

    grid.sculptThinMembrane(
      { x: cx, y: cy - 1.8, z: 5.5 },
      { x: cx + side * 0.7, y: cy - 2.0, z: 4.5 },
      { x: cx + side * 2.8, y: cy - 2.6, z: 1.5 },
      {
        matKey: 1,
        thickness: 1,
        steps: 14,
        colorFn: (_u, _v, _w, isEdge) => (isEdge ? p.finEdge : p.finMain),
      }
    );
  }
}

/**
 * 1.6 Sculpted Carapace Creek Crab & Spined Swimming Crab (`aquatic_crab`)
 */
function sculptAquaticCrab(grid, spec, _stage, seed) {
  const p = spec.palette;
  const sx = grid.dimX;
  const sy = grid.dimY;
  const sz = grid.dimZ;
  const cx = Math.floor(sx * 0.5);
  const cy = Math.floor(sy * 0.52);
  const cz = Math.floor(sz * 0.45);
  const isSwimmer = spec.id === 'c7_life_mottled_swimming_crab';

  const rxShell = isSwimmer ? 5.8 : 4.8;
  const rzShell = 3.6;
  const shellMid = lerpColorHex(p.backMain, p.flankMid, 0.5);

  grid.ellipsoid(cx, cy, cz, rxShell, 2.0, rzShell, (x, y, z) => {
    const dy = y - cy;
    if (dy < -0.5) return p.bellyLight;
    if (dy >= 1 && Math.abs(x - cx) <= 1 && Math.abs(z - cz) <= 1) {
      return shadeColorHex(p.backMain, 0.72);
    }
    if (isSwimmer && dy >= 1 && hash3(x, y, z, seed + 23) > 0.84) {
      return p.spotAccent;
    }
    return dy > 0.5 ? p.backMain : shellMid;
  });

  for (const side of [-1, 1]) {
    if (isSwimmer) {
      drawConnectedCurve(
        grid,
        [
          { x: cx + side * 5, y: cy, z: cz },
          { x: cx + side * 8, y: cy, z: cz + 1 },
        ],
        p.finEdge,
        1
      );
    }
    grid.set(cx + side * 2, cy + 1, cz + 3, p.flankMid, 1);
    grid.set(cx + side * 2, cy + 2, cz + 4, p.eye, 1);

    drawConnectedCurve(
      grid,
      [
        { x: cx + side * 3, y: cy, z: cz + 2 },
        { x: cx + side * 6, y: cy, z: cz + 4 },
        { x: cx + side * 5, y: cy, z: cz + 7 },
      ],
      p.finMain,
      1
    );
    grid.set(cx + side * 4, cy + 1, cz + 8, p.finEdge, 1);
    grid.set(cx + side * 4, cy, cz + 7, p.finMain, 1);
    grid.set(cx + side * 4, cy - 1, cz + 8, p.spotAccent, 1);

    for (let leg = 0; leg < 4; leg += 1) {
      const zBase = cz + 2 - leg * 2;
      const xTip = cx + side * Math.min((sx >> 1) - 1, Math.round(rxShell) + 4);
      drawConnectedCurve(
        grid,
        [
          { x: cx + side * Math.round(rxShell - 1), y: cy, z: zBase },
          { x: cx + side * (Math.round(rxShell) + 2), y: cy + 1, z: zBase },
          { x: xTip, y: cy - 2, z: zBase - (leg >= 2 ? 1 : 0) },
        ],
        leg === 3 && isSwimmer ? p.finEdge : p.flankMid,
        1
      );
    }
  }
}

/**
 * 1.7 Ribbed Fan Scallop & Nacreous River Mussel (`aquatic_bivalve`)
 */
function sculptAquaticBivalve(grid, spec) {
  const p = spec.palette;
  const sx = grid.dimX;
  const sy = grid.dimY;
  const sz = grid.dimZ;
  const cx = Math.floor(sx * 0.5);
  const cy = Math.floor(sy * 0.44);
  const isScallop = spec.id === 'c7_life_thickmeat_sea_scallop';

  const zHinge = 3;
  const zFront = sz - 3;
  const spanZ = zFront - zHinge;

  // Clean cupped lower valve + slightly agape upper valve + plump inner adductor core
  for (let z = zHinge; z <= zFront; z += 1) {
    const t = (z - zHinge) / spanZ;
    const halfW = isScallop
      ? t < 0.18
        ? 2.8
        : 1.8 + Math.sin(t * Math.PI * 0.88) * 5.7
      : 1.8 + Math.sin(t * Math.PI * 0.92) * 5.8;

    const maxX = Math.floor(halfW);
    for (let dx = -maxX; dx <= maxX; dx += 1) {
      const rNorm = Math.hypot(dx / Math.max(1, halfW), (t - 0.52) * 1.75);
      if (rNorm > 1.05 && !(isScallop && t < 0.18 && Math.abs(dx) <= 3)) continue;

      const isMargin = rNorm > 0.80;
      const isMidBand = rNorm > 0.45 && rNorm <= 0.80;
      const yLow = cy - (rNorm < 0.55 ? 1 : 0);

      const lowCol = isMargin ? p.finEdge : isMidBand ? p.flankMid : p.backMain;
      grid.set(cx + dx, yLow, z, lowCol, 1);

      const gapeLift = Math.round(t * 2.6);
      const yHigh = cy + 1 + gapeLift - Math.round(rNorm * 0.6);
      const highCol = isMargin
        ? p.spotAccent
        : isMidBand
          ? p.flankMid
          : shadeColorHex(p.backMain, 0.86);
      grid.set(cx + dx, yHigh, z, highCol, 1);

      if (rNorm <= 0.78) {
        for (let ym = yLow + 1; ym < yHigh; ym += 1) {
          grid.set(cx + dx, ym, z, rNorm > 0.62 ? p.finMain : p.bellyLight, 1);
        }
      } else if (isScallop && t > 0.55 && Math.abs(dx) === 4) {
        grid.set(cx + dx, yLow + 1, z, p.eye, 1);
      }
    }
  }

  // Solid hinge bridge & plump snow-white / golden adductor muscle core uniting both valves
  grid.box(cx - 2, cy - 1, zHinge, cx + 2, cy + 2, zHinge + 2, p.backMain, 1);
  grid.ellipsoid(cx, cy + 1, zHinge + Math.round(spanZ * 0.50), 3.0, 2.0, 2.8, (_x, y) =>
    y > cy + 1 ? p.finMain : p.bellyLight
  );
}

/**
 * 1.8 Leathery Softshell Pond Turtle (`aquatic_softshell_turtle`)
 */
function sculptAquaticSoftshellTurtle(grid, spec, _stage, seed) {
  const p = spec.palette;
  const sx = grid.dimX;
  const sy = grid.dimY;
  const sz = grid.dimZ;
  const cx = Math.floor(sx * 0.5);
  const cy = Math.floor(sy * 0.48);
  const cz = Math.floor(sz * 0.45);

  grid.ellipsoid(cx, cy, cz, 5.8, 2.1, 7.2, (x, y, z) => {
    const dy = y - cy;
    const edgeNorm = Math.hypot((x - cx) / 5.8, (z - cz) / 7.2);
    if (dy < -0.5) return p.bellyLight;
    if (edgeNorm > 0.78) return dy >= 0 ? p.finEdge : p.bellyLight;
    if (Math.abs(x - cx) <= 1 && dy >= 1) return p.backMain;
    if (dy >= 1 && hash3(x, y, z, seed + 29) > 0.88) return p.spotAccent;
    return dy > 0.3 ? p.flankMid : p.finMain;
  });

  const headZ = cz + 10;
  drawConnectedCurve(
    grid,
    [
      { x: cx, y: cy, z: cz + 6 },
      { x: cx, y: cy + 1, z: cz + 8 },
      { x: cx, y: cy + 2, z: headZ },
    ],
    p.finMain,
    1,
    1.2
  );
  drawConnectedCurve(
    grid,
    [
      { x: cx, y: cy + 2, z: headZ },
      { x: cx, y: cy + 2, z: Math.min(sz - 2, headZ + 2) },
    ],
    p.finEdge,
    1
  );
  stampBilateralFishEyes(grid, cx, cy + 2, headZ - 1, p.eye, p.bellyLight, false);

  for (const side of [-1, 1]) {
    grid.sculptThinMembrane(
      { x: cx + side * 4, y: cy - 1, z: cz + 4 },
      { x: cx + side * 5, y: cy - 1, z: cz + 2 },
      { x: cx + side * 9, y: cy - 1, z: cz + 5 },
      {
        matKey: 1,
        thickness: 1,
        steps: 14,
        colorFn: (_u, _v, _w, isEdge) => (isEdge ? p.bellyLight : p.finMain),
      }
    );
    grid.sculptThinMembrane(
      { x: cx + side * 4, y: cy - 1, z: cz - 3 },
      { x: cx + side * 3, y: cy - 1, z: cz - 5 },
      { x: cx + side * 8, y: cy - 1, z: cz - 7 },
      {
        matKey: 1,
        thickness: 1,
        steps: 14,
        colorFn: (_u, _v, _w, isEdge) => (isEdge ? p.bellyLight : p.finMain),
      }
    );
  }
  drawConnectedCurve(
    grid,
    [
      { x: cx, y: cy, z: cz - 6 },
      { x: cx, y: cy - 1, z: Math.max(1, cz - 9) },
    ],
    p.backMain,
    1
  );
}

/**
 * 1.9 Bioluminescent Cold-Water Squid (`aquatic_cold_squid`)
 */
function sculptAquaticColdSquid(grid, spec, _stage, seed) {
  const p = spec.palette;
  const sx = grid.dimX;
  const sy = grid.dimY;
  const sz = grid.dimZ;
  const cx = Math.floor(sx * 0.5);
  const cy = Math.floor(sy * 0.50);

  const spinePts = [
    { x: cx, y: cy, z: 2, rx: 0.85, ry: 0.85, rz: 1.1 },
    { x: cx, y: cy + 0.1, z: 7, rx: 1.75, ry: 1.65, rz: 1.5 },
    { x: cx, y: cy + 0.2, z: 12, rx: 2.2, ry: 2.0, rz: 1.6 },
    { x: cx, y: cy + 0.1, z: 17, rx: 2.0, ry: 1.85, rz: 1.5 },
    { x: cx, y: cy, z: 21, rx: 1.8, ry: 1.7, rz: 1.4 },
  ];

  const mantleMid = lerpColorHex(p.backMain, p.flankMid, 0.55);
  grid.sculptTaperedSpine(spinePts, {
    matKey: 1,
    stepsPerSeg: 5,
    colorFn: (x, y, z, _t, _dx, dy) => {
      if (dy > 0 && hash3(x, y, z, seed + 37) > 0.90) return p.spotAccent;
      if (dy > 0.6) return p.backMain;
      if (dy > -0.5) return mantleMid;
      return p.bellyLight;
    },
  });

  for (const side of [-1, 1]) {
    grid.sculptThinMembrane(
      { x: cx + side * 1, y: cy + 0.2, z: 2.5 },
      { x: cx + side * 1.6, y: cy + 0.3, z: 10 },
      { x: cx + side * 6.5, y: cy + 0.1, z: 6 },
      {
        matKey: 1,
        thickness: 1,
        steps: 16,
        colorFn: (_u, _v, _w, isEdge) => (isEdge ? p.finEdge : p.finMain),
      }
    );
  }

  stampBilateralFishEyes(grid, cx, cy + 1, 20, 0x0f172a, p.eye, false);

  const armOffsets = [
    [-2, 1], [2, 1],
    [-2, -1], [2, -1],
  ];
  for (const [ox, oy] of armOffsets) {
    drawConnectedCurve(
      grid,
      [
        { x: cx + Math.sign(ox), y: cy + oy, z: 21 },
        { x: cx + ox, y: cy + oy, z: 26 },
      ],
      p.flankMid,
      1
    );
  }
  for (const side of [-1, 1]) {
    drawConnectedCurve(
      grid,
      [
        { x: cx + side * 1, y: cy, z: 21 },
        { x: cx + side * 3, y: cy, z: sz - 3 },
      ],
      p.finMain,
      1
    );
    grid.set(cx + side * 3, cy + 1, sz - 2, p.spotAccent, 1);
    grid.set(cx + side * 3, cy, sz - 2, p.finEdge, 1);
  }
}

/**
 * 1.10 Asymmetrical Sand-Camouflaged Flat Flounder (`aquatic_flat_flounder`)
 */
function sculptAquaticFlatFlounder(grid, spec) {
  const p = spec.palette;
  const sx = grid.dimX;
  const sy = grid.dimY;
  const sz = grid.dimZ;
  const cx = Math.floor(sx * 0.5);
  const cy = Math.floor(sy * 0.50);

  const zNose = sz - 3;
  const spinePts = [
    { x: cx, y: cy, z: 5, rx: 1.5, ry: 0.85, rz: 1.1 },
    { x: cx, y: cy, z: 9, rx: 4.2, ry: 1.15, rz: 1.5 },
    { x: cx, y: cy + 0.1, z: 15, rx: 6.2, ry: 1.6, rz: 1.8 },
    { x: cx, y: cy + 0.1, z: 21, rx: 5.8, ry: 1.5, rz: 1.7 },
    { x: cx, y: cy, z: 26, rx: 3.6, ry: 1.2, rz: 1.4 },
    { x: cx + 0.3, y: cy, z: zNose, rx: 1.5, ry: 0.9, rz: 1.1 },
  ];

  const sandDark = shadeColorHex(p.backMain, 0.82);
  const sandLight = lerpColorHex(p.flankMid, p.finEdge, 0.45);

  grid.sculptTaperedSpine(spinePts, {
    matKey: 1,
    stepsPerSeg: 5,
    colorFn: (x, _y, z, _t, _dx, dy) => {
      if (dy < -0.2) return p.bellyLight;
      // Smooth macro camouflage patches instead of per-voxel noise!
      const patch = ((Math.floor(x * 0.35) + Math.floor(z * 0.3)) % 4 + 4) % 4;
      if (patch === 0 && Math.abs(x - cx) >= 2 && (z % 5 === 0)) return p.spotAccent;
      if (patch === 1) return sandDark;
      if (patch === 2) return sandLight;
      return dy > 0.5 ? p.backMain : p.flankMid;
    },
  });

  // Both migrated turret eyes on the right-dorsal head side
  grid.set(cx + 1, cy + 2, zNose - 4, p.finEdge, 1);
  grid.set(cx + 1, cy + 2, zNose - 3, p.eye, 1);
  grid.set(cx + 3, cy + 2, zNose - 5, p.finEdge, 1);
  grid.set(cx + 3, cy + 2, zNose - 4, p.eye, 1);

  for (const side of [-1, 1]) {
    grid.sculptThinMembrane(
      { x: cx + side * 3.5, y: cy, z: 8 },
      { x: cx + side * 3.5, y: cy, z: 25 },
      { x: cx + side * Math.min((sx >> 1) - 1, 9.5), y: cy + (side > 0 ? 0.4 : -0.3), z: 16.5 },
      {
        matKey: 1,
        thickness: 1,
        steps: 20,
        colorFn: (_u, _v, _w, isEdge) => (isEdge ? p.finEdge : p.finMain),
      }
    );
  }
  grid.sculptThinMembrane(
    { x: cx - 1.2, y: cy, z: 5.5 },
    { x: cx + 1.2, y: cy, z: 5.5 },
    { x: cx - 2.6, y: cy + 0.3, z: 1.5 },
    {
      matKey: 1,
      thickness: 1,
      steps: 14,
      colorFn: (_u, _v, _w, isEdge) => (isEdge ? p.finEdge : p.finMain),
    }
  );
  grid.sculptThinMembrane(
    { x: cx + 1.2, y: cy, z: 5.5 },
    { x: cx - 0.8, y: cy, z: 5.0 },
    { x: cx + 2.6, y: cy - 0.2, z: 1.5 },
    {
      matKey: 1,
      thickness: 1,
      steps: 14,
      colorFn: (_u, _v, _w, isEdge) => (isEdge ? p.finEdge : p.finMain),
    }
  );
}

// ============================================================================
// SECTION 2: 24 SEASONAL CROPS & ORCHARD TREES (7 ARCHETYPES, 680-2350v)
// Strict Stage Color Progression:
//   - seedling:  6 quantized colors
//   - flowering: 10 quantized colors
//   - fruiting:  15 quantized colors
// ============================================================================

function makeStageColors(p) {
  return {
    soilDark: p.soilDark,
    soilMid: lerpColorHex(p.soilDark, p.soilTop, 0.5),
    soilTop: p.soilTop,
    sproutShadow: shadeColorHex(p.sproutGreen, 0.78),
    sproutGreen: p.sproutGreen,
    sproutTip: shadeColorHex(p.sproutGreen, 1.16),
    // Flowering (+4 = 10):
    stemWood: p.stemWood,
    leafMid: p.leafMid,
    flowerPetal: p.flowerPetal,
    flowerCore: p.flowerCore,
    // Fruiting (+5 = 15):
    barkShadow: shadeColorHex(p.stemWood, 0.74),
    leafDeep: p.leafDeep,
    fruitShadow: shadeColorHex(p.fruitMain, 0.76),
    fruitMain: p.fruitMain,
    fruitHighlight: p.fruitHighlight,
  };
}

/**
 * Clean, greedy-merge-friendly twin-ridge garden bed with chamfered corners (~320v).
 */
function stampCompactGardenBed(grid, c, framed = false) {
  const sx = grid.dimX;
  const sz = grid.dimZ;
  if (framed) {
    grid.box(1, 0, 1, sx - 2, 2, sz - 2, (_x, y) => (y === 0 ? c.soilDark : c.soilMid), 1);
    grid.box(2, 1, 2, sx - 3, 2, sz - 3, c.soilTop, 1);
    return;
  }
  grid.box(2, 0, 2, sx - 3, 1, sz - 3, (_x, y) => (y === 0 ? c.soilDark : c.soilMid), 1);
  grid.box(1, 0, 3, sx - 2, 1, sz - 4, (_x, y) => (y === 0 ? c.soilDark : c.soilMid), 1);
  // Two raised soil planting ridges along X
  const r1z0 = 3;
  const r1z1 = Math.max(4, Math.floor(sz * 0.42));
  const r2z0 = Math.min(sz - 5, Math.ceil(sz * 0.58));
  const r2z1 = sz - 4;
  grid.box(2, 2, r1z0, sx - 3, 2, r1z1, c.soilTop, 1);
  grid.box(2, 2, r2z0, sx - 3, 2, r2z1, c.soilTop, 1);
}

/**
 * 2.1 Orchard Fruit Tree (`orchard_fruit_tree`, 5 entries)
 * Compact 22x42x22 grid at 0.045m voxel -> ~1.0m x 1.85m, ~1,600 - 2,250v (<= 2400v cap).
 */
function sculptOrchardFruitTree(grid, spec, stage) {
  const c = makeStageColors(spec.palette);
  const cx = Math.floor(grid.dimX * 0.5);
  const cz = Math.floor(grid.dimZ * 0.5);

  // Clean chamfered orchard root mound at vy=0 (~140v)
  grid.box(cx - 3, 0, cz - 4, cx + 3, 1, cz + 4, (_x, y) => (y === 0 ? c.soilDark : c.soilMid), 1);
  grid.box(cx - 4, 0, cz - 3, cx + 4, 1, cz + 3, (_x, y) => (y === 0 ? c.soilDark : c.soilMid), 1);
  grid.box(cx - 2, 2, cz - 2, cx + 2, 2, cz + 2, c.soilTop, 1);

  if (stage === 'seedling') {
    grid.box(cx, 2, cz, cx, 13, cz, c.soilDark, 1);
    grid.ellipsoid(cx, 15, cz, 2.6, 2.2, 2.6, (_x, y) =>
      y >= 16 ? c.sproutTip : y <= 14 ? c.sproutShadow : c.sproutGreen
    );
    return;
  }

  const isFruiting = stage === 'fruiting';
  const trunkTopY = isFruiting ? 18 : 13;

  // Gripping root flares at base
  grid.box(cx - 2, 2, cz, cx + 2, 3, cz, isFruiting ? c.barkShadow : c.stemWood, 1);
  grid.box(cx, 2, cz - 2, cx, 3, cz + 2, isFruiting ? c.barkShadow : c.stemWood, 1);

  // Organic curved trunk + forked primary boughs
  drawConnectedCurve(
    grid,
    [
      { x: cx, y: 2, z: cz },
      { x: cx + 1, y: Math.round(trunkTopY * 0.55), z: cz },
      { x: cx, y: trunkTopY, z: cz },
    ],
    (_x, y) => (isFruiting && y < 7 ? c.barkShadow : c.stemWood),
    1,
    0.8
  );

  const crowns = isFruiting
    ? [
        { x: cx - 3, y: 24, z: cz + 2, rx: 2.6, ry: 2.1, rz: 2.6 },
        { x: cx + 3, y: 25, z: cz - 2, rx: 2.6, ry: 2.1, rz: 2.6 },
        { x: cx, y: 29, z: cz, rx: 3.1, ry: 2.5, rz: 3.1 },
      ]
    : [
        { x: cx - 2, y: 19, z: cz + 1, rx: 2.3, ry: 1.9, rz: 2.3 },
        { x: cx + 2, y: 20, z: cz - 1, rx: 2.3, ry: 1.9, rz: 2.3 },
        { x: cx, y: 23, z: cz, rx: 2.7, ry: 2.2, rz: 2.7 },
      ];

  for (let b = 0; b < 2; b += 1) {
    const cr = crowns[b];
    drawConnectedCurve(
      grid,
      [
        { x: cx, y: trunkTopY - 1, z: cz },
        { x: cr.x, y: cr.y - 1, z: cr.z },
      ],
      c.stemWood,
      1
    );
  }

  for (const cr of crowns) {
    grid.ellipsoid(cr.x, cr.y, cr.z, cr.rx, cr.ry, cr.rz, (_x, y) => {
      const dy = y - cr.y;
      if (!isFruiting) {
        return dy > 1.0 ? c.sproutTip : dy >= 0 ? c.sproutGreen : dy >= -1.0 ? c.leafMid : c.sproutShadow;
      }
      return dy > 1.1 ? c.sproutTip : dy >= 0 ? c.sproutGreen : dy >= -1.1 ? c.leafMid : c.leafDeep;
    });
  }

  if (!isFruiting) {
    for (const [ox, by, oz] of [[-4, 20, 2], [4, 21, -2], [0, 26, 0], [2, 23, 2]]) {
      grid.set(cx + ox, by, cz + oz, c.flowerPetal, 1);
      grid.set(cx + ox, by + 1, cz + oz, c.flowerCore, 1);
    }
  } else {
    // Plump 3D hanging fruits suspended directly under the outer canopy overhangs
    const fruits = [
      [-4, 22, 2], [-2, 22, 4],
      [4, 23, -2], [2, 27, 2],
    ];
    for (const [ox, fy, oz] of fruits) {
      const fx = cx + ox;
      const fz = cz + oz;
      grid.set(fx, fy + 1, fz, c.flowerCore, 1);
      grid.box(fx, fy - 1, fz, fx, fy, fz + 1, (_x, y) =>
        y === fy ? c.fruitHighlight : c.fruitMain
      , 1);
      grid.set(fx, fy - 1, fz + 1, c.fruitShadow, 1);
    }
    grid.set(cx + 2, 2, cz + 1, c.flowerPetal, 1);
    grid.set(cx - 1, 23, cz + 1, c.sproutShadow, 1);
  }
}

/**
 * 2.2 Grain & Leek Furrow Plot (`crop_grain_plot`, 3 entries)
 */
function sculptCropGrainPlot(grid, spec, stage) {
  const c = makeStageColors(spec.palette);
  const isLeek = spec.id === 'c7_life_winter_white_leek_bed';
  const isRice = spec.id === 'c7_life_ripe_rice_paddy_plot';

  stampCompactGardenBed(grid, c, isRice);

  const rowZs = [4, 9];
  const colXs = [5, 11];

  for (let r = 0; r < rowZs.length; r += 1) {
    for (let k = 0; k < colXs.length; k += 1) {
      const bx = colXs[k];
      const bz = rowZs[r];
      const lean = ((r + k) & 1) === 0 ? 1 : -1;

      if (stage === 'seedling') {
        const topY = 7 + ((r + k) % 2);
        grid.box(bx, 2, bz, bx, topY, bz, (_x, y) =>
          y >= topY - 1 ? c.sproutTip : y <= 3 ? c.sproutShadow : c.sproutGreen
        , 1);
        grid.set(bx + lean, topY - 1, bz, c.sproutGreen, 1);
      } else if (stage === 'flowering') {
        const topY = 14 + ((r + k) % 2);
        grid.box(bx, 2, bz, bx, topY - 2, bz, (_x, y) =>
          y < 6 ? c.stemWood : y < 10 ? c.leafMid : c.sproutGreen
        , 1);
        drawConnectedCurve(
          grid,
          [
            { x: bx, y: 9, z: bz },
            { x: bx - lean * 2, y: 12, z: bz + 1 },
          ],
          c.sproutTip,
          1
        );
        grid.box(bx + lean, topY - 2, bz, bx + lean, topY, bz, c.flowerPetal, 1);
        grid.set(bx + lean, topY + 1, bz, c.flowerCore, 1);
        grid.set(bx, 7, bz + 1, c.sproutShadow, 1);
      } else {
        const topY = 21 + ((r + k) % 2);
        if (isLeek) {
          grid.box(bx, 2, bz, bx + 1, 10, bz, (_x, y) =>
            y < 4 ? c.fruitShadow : y < 9 ? c.fruitMain : c.stemWood
          , 1);
          drawConnectedCurve(
            grid,
            [
              { x: bx, y: 10, z: bz },
              { x: bx - 2, y: topY, z: bz - 1 },
            ],
            (_x, y) => (y > 18 ? c.sproutTip : c.leafDeep),
            1
          );
          drawConnectedCurve(
            grid,
            [
              { x: bx + 1, y: 10, z: bz },
              { x: bx + 2, y: topY + 1, z: bz + 1 },
            ],
            (_x, y) => (y > 18 ? c.fruitHighlight : c.leafMid),
            1
          );
          if (r === 0 && k === 1) {
            grid.box(bx, topY + 1, bz, bx + 1, topY + 2, bz, c.flowerPetal, 1);
            grid.set(bx, topY + 2, bz + 1, c.flowerCore, 1);
          }
          grid.set(bx, 9, bz + 1, c.barkShadow, 1);
          grid.set(bx + 1, 11, bz, c.sproutShadow, 1);
          grid.set(bx, 12, bz, c.sproutGreen, 1);
        } else {
          grid.box(bx, 2, bz, bx, topY - 3, bz, (_x, y) =>
            y < 6 ? c.barkShadow : y < 13 ? c.stemWood : c.leafDeep
          , 1);
          drawConnectedCurve(
            grid,
            [
              { x: bx, y: 10, z: bz },
              { x: bx - lean * 2, y: 14, z: bz + 1 },
            ],
            c.leafMid,
            1
          );
          const earEndZ = isRice ? bz + 2 : bz + 1;
          const earEndY = isRice ? topY - 3 : topY + 2;
          drawConnectedCurve(
            grid,
            [
              { x: bx, y: topY - 3, z: bz },
              { x: bx + lean, y: topY, z: bz + 1 },
              { x: bx + lean * 2, y: earEndY, z: earEndZ },
            ],
            (_x, y) => (y >= topY ? c.fruitHighlight : c.fruitMain),
            1
          );
          grid.set(bx + lean, topY - 2, bz, c.fruitShadow, 1);
          grid.set(bx, 8, bz + 1, c.sproutGreen, 1);
          grid.set(bx, 7, bz + 1, c.sproutShadow, 1);
          grid.set(bx, 9, bz + 1, c.sproutTip, 1);
          grid.set(bx + lean, topY + 1, bz + 1, c.flowerPetal, 1);
          grid.set(bx + lean, topY, bz, c.flowerCore, 1);
        }
      }
    }
  }
}

/**
 * 2.3 Swollen Root Vegetable Ridge & Oyster Glow-Mushroom Bed (`crop_root_ridge`, 4 entries)
 */
function sculptCropRootRidge(grid, spec, stage) {
  const c = makeStageColors(spec.palette);
  const isMushroom = spec.id === 'c7_life_crevice_glow_mushroom';

  stampCompactGardenBed(grid, c, false);

  const spots = [
    [5, 4],
    [11, 4],
    [8, 9],
  ];

  for (let i = 0; i < spots.length; i += 1) {
    const [bx, bz] = spots[i];

    if (stage === 'seedling') {
      const h = 6 + (i % 2);
      grid.box(bx, 2, bz, bx, h, bz, (_x, y) =>
        y === h ? c.sproutTip : y <= 3 ? c.sproutShadow : c.sproutGreen
      , 1);
      grid.set(bx + 1, h - 1, bz, c.sproutGreen, 1);
    } else if (stage === 'flowering') {
      const h = 12 + (i % 2);
      if (isMushroom) {
        grid.box(bx, 2, bz, bx + 1, h - 2, bz, c.stemWood, 1);
        grid.ellipsoid(bx + 0.5, h - 1, bz, 2.0, 1.2, 1.8, (_x, y) =>
          y >= h ? c.flowerPetal : y === h - 1 ? c.sproutGreen : c.leafMid
        );
        grid.set(bx, h + 1, bz, c.flowerCore, 1);
        grid.set(bx + 1, 4, bz, c.sproutShadow, 1);
        grid.set(bx, 5, bz, c.sproutTip, 1);
      } else {
        grid.box(bx, 2, bz, bx, 5, bz, c.stemWood, 1);
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          drawConnectedCurve(
            grid,
            [
              { x: bx, y: 5, z: bz },
              { x: bx + dx * 2, y: 9, z: bz + dz * 2 },
            ],
            (_x, y) => (y >= 9 ? c.sproutTip : y >= 7 ? c.sproutGreen : c.leafMid),
            1
          );
        }
        grid.box(bx, 5, bz, bx, h, bz, c.sproutShadow, 1);
        grid.set(bx, h + 1, bz, c.flowerPetal, 1);
        grid.set(bx + 1, h, bz, c.flowerCore, 1);
      }
    } else {
      const h = 17 + (i % 2);
      if (isMushroom) {
        grid.box(bx, 2, bz, bx + 1, h - 3, bz + 1, (_x, y) => (y < 5 ? c.barkShadow : c.stemWood), 1);
        grid.ellipsoid(bx + 0.5, h - 1, bz + 0.5, 2.8, 1.5, 2.6, (_x, y) =>
          y >= h ? c.fruitHighlight : y === h - 1 ? c.fruitMain : c.leafDeep
        );
        grid.box(bx + 1, h - 5, bz + 1, bx + 3, h - 4, bz + 2, (_x, y) =>
          y === h - 4 ? c.flowerPetal : c.fruitShadow
        , 1);
        grid.set(bx, h + 1, bz, c.flowerCore, 1);
        grid.set(bx, 6, bz, c.leafMid, 1);
        grid.set(bx + 1, 6, bz, c.sproutGreen, 1);
        grid.set(bx, 7, bz, c.sproutTip, 1);
        grid.set(bx + 1, 5, bz, c.sproutShadow, 1);
      } else {
        // Swollen crisp root shoulder emerging from soil ridge
        grid.ellipsoid(bx, 5, bz, 1.8, 2.8, 1.8, (_x, y) =>
          y >= 7 ? c.fruitHighlight : y >= 4 ? c.fruitMain : c.fruitShadow
        );
        grid.set(bx, 8, bz, c.barkShadow, 1);
        grid.set(bx + 1, 8, bz, c.stemWood, 1);
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          drawConnectedCurve(
            grid,
            [
              { x: bx, y: 8, z: bz },
              { x: bx + dx * 2, y: h, z: bz + dz * 2 },
            ],
            (_x, y) => (y > 15 ? c.sproutTip : y > 13 ? c.sproutGreen : y > 10 ? c.leafMid : c.leafDeep),
            1
          );
        }
        grid.set(bx, 9, bz + 1, c.sproutShadow, 1);
        if (i === 0) {
          grid.set(bx, h + 1, bz, c.flowerPetal, 1);
          grid.set(bx + 1, h, bz, c.flowerCore, 1);
        }
      }
    }
  }
}

/**
 * 2.4 Bamboo/Timber A-Frame & Vineyard Stake Trellis (`crop_stake_trellis`, 3 entries)
 */
function sculptCropStakeTrellis(grid, spec, stage) {
  const c = makeStageColors(spec.palette);
  const isGrape = spec.id === 'c7_life_purple_wine_grape_rack';
  const isPea = spec.id === 'c7_life_purple_pea_trellis';

  stampCompactGardenBed(grid, c, false);

  const postXs = [4, 11];

  if (stage === 'seedling') {
    for (const px of postXs) {
      grid.box(px, 2, 7, px, 11, 7, c.soilDark, 1);
      drawConnectedCurve(
        grid,
        [
          { x: px + 1, y: 2, z: 6 },
          { x: px + 1, y: 10, z: 7 },
        ],
        (_x, y) => (y >= 9 ? c.sproutTip : y <= 4 ? c.sproutShadow : c.sproutGreen),
        1
      );
    }
    return;
  }

  const isFruiting = stage === 'fruiting';
  const topBarY = isFruiting ? 24 : 18;
  const woodCol = (_x, y) => (isFruiting && y < 7 ? c.barkShadow : c.stemWood);

  for (const px of postXs) {
    grid.box(px, 2, 6, px, topBarY, 7, woodCol, 1);
    grid.box(px, topBarY - 1, 4, px, topBarY - 1, 9, woodCol, 1);
  }
  grid.box(3, topBarY, 6, 12, topBarY, 7, woodCol, 1);
  const midRailY = Math.round(topBarY * 0.56);
  grid.box(3, midRailY, 6, 12, midRailY, 7, woodCol, 1);

  for (const px of postXs) {
    drawConnectedCurve(
      grid,
      [
        { x: px + 1, y: 2, z: 5 },
        { x: px + 1, y: topBarY + 2, z: 6 },
      ],
      (_x, y) => (isFruiting && y < 10 ? c.leafDeep : y > topBarY - 2 ? c.sproutTip : c.leafMid),
      1
    );
    grid.ellipsoid(px + 1, midRailY + 1, 6, 1.8, 1.5, 1.6, (_x, y) =>
      isFruiting && y < midRailY + 1 ? c.leafDeep : y > midRailY + 1 ? c.sproutGreen : c.leafMid
    );
    grid.ellipsoid(px + 1, topBarY - 1, 7, 1.9, 1.5, 1.6, (_x, y) =>
      y >= topBarY ? c.sproutTip : y < topBarY - 1 ? c.sproutShadow : c.sproutGreen
    );

    if (!isFruiting) {
      grid.box(px + 1, midRailY + 2, 4, px + 2, midRailY + 2, 4, c.flowerPetal, 1);
      grid.set(px + 1, midRailY + 3, 4, c.flowerCore, 1);
      grid.box(px + 2, topBarY - 1, 9, px + 3, topBarY - 1, 9, c.flowerPetal, 1);
      grid.set(px + 2, topBarY, 9, c.flowerCore, 1);
    } else {
      for (const fz of [4, 9]) {
        const fy = fz === 4 ? midRailY - 1 : topBarY - 3;
        if (isGrape) {
          grid.box(px + 1, fy - 1, fz, px + 2, fy, fz, c.fruitMain, 1);
          grid.set(px + 1, fy - 2, fz, c.fruitHighlight, 1);
          grid.set(px + 1, fy - 3, fz, c.fruitShadow, 1);
        } else if (isPea) {
          drawConnectedCurve(
            grid,
            [
              { x: px + 1, y: fy, z: fz },
              { x: px + 2, y: fy - 2, z: fz },
            ],
            (_x, y) => (y === fy - 1 ? c.fruitHighlight : y < fy - 1 ? c.fruitShadow : c.fruitMain),
            1
          );
        } else {
          grid.box(px + 1, fy - 2, fz, px + 2, fy - 1, fz + 1, (_x, y) =>
            y === fy - 1 ? c.fruitHighlight : c.fruitMain
          , 1);
          grid.set(px + 1, fy - 2, fz + 1, c.fruitShadow, 1);
        }
        grid.set(px + 1, fy + 1, fz, c.flowerCore, 1);
        grid.set(px + 2, fy + 1, fz, c.flowerPetal, 1);
      }
    }
  }
}

/**
 * 2.5 Mulched Berry Ridge, Trimmed Tea Hedge, Eggplant Bush & Framed Herb Bed (`crop_low_bush_ridge`, 4 entries)
 */
function sculptCropLowBushRidge(grid, spec, stage) {
  const c = makeStageColors(spec.palette);
  const isHerb = spec.id === 'c7_life_warmhouse_herb_plot';
  const isTea = spec.id === 'c7_life_tender_green_tea_bush';
  const isEggplant = spec.id === 'c7_life_purple_eggplant_ridge';

  stampCompactGardenBed(grid, c, isHerb);

  const mounds = [
    [5, 5],
    [10, 8],
  ];

  for (let i = 0; i < mounds.length; i += 1) {
    const [bx, bz] = mounds[i];

    if (stage === 'seedling') {
      grid.ellipsoid(bx, 4, bz, 2.0, 1.8, 1.8, (_x, y) =>
        y >= 5 ? c.sproutTip : y <= 3 ? c.sproutShadow : c.sproutGreen
      );
    } else if (stage === 'flowering') {
      const cy = isTea || isEggplant ? 8 : 7;
      grid.box(bx, 2, bz, bx, cy - 1, bz, c.stemWood, 1);
      grid.ellipsoid(bx, cy, bz, 2.8, isTea ? 2.8 : 2.4, 2.6, (_x, y) =>
        y > cy + 1 ? c.sproutTip : y >= cy ? c.sproutGreen : y === cy - 1 ? c.leafMid : c.sproutShadow
      );
      grid.box(bx - 1, cy + 2, bz, bx, cy + 2, bz, c.flowerPetal, 1);
      grid.set(bx, cy + 3, bz, c.flowerCore, 1);
    } else {
      const cy = isTea || isEggplant ? 12 : 10;
      grid.box(bx, 2, bz, bx + 1, cy - 1, bz, (_x, y) => (y < 5 ? c.barkShadow : c.stemWood), 1);
      grid.ellipsoid(bx + 0.5, cy, bz, 3.3, isTea ? 3.5 : 2.8, 3.0, (_x, y) =>
        y > cy + 1 ? c.sproutTip : y >= cy ? c.sproutGreen : y >= cy - 1 ? c.leafMid : c.leafDeep
      );
      grid.set(bx - 2, cy - 1, bz, c.sproutShadow, 1);

      if (isEggplant) {
        for (const side of [-2, 3]) {
          grid.box(bx + side, cy - 4, bz, bx + side, cy - 1, bz + 1, (_x, y) =>
            y === cy - 1 ? c.fruitHighlight : y === cy - 4 ? c.fruitShadow : c.fruitMain
          , 1);
          grid.set(bx + side, cy, bz, c.flowerPetal, 1);
          grid.set(bx + side, cy + 1, bz, c.flowerCore, 1);
        }
      } else if (isHerb) {
        for (const ox of [-1, 1]) {
          grid.box(bx + ox, cy + 2, bz, bx + ox, cy + 5, bz, (_x, y) =>
            y >= cy + 4 ? c.fruitHighlight : y === cy + 3 ? c.flowerCore : c.fruitMain
          , 1);
        }
        grid.set(bx, cy + 3, bz + 1, c.flowerPetal, 1);
        grid.set(bx - 1, cy + 2, bz + 1, c.fruitShadow, 1);
      } else if (isTea) {
        for (const [ox, oz] of [[-1, 0], [1, 1], [2, -1]]) {
          grid.set(bx + ox, cy + 4, bz + oz, c.fruitHighlight, 1);
          grid.set(bx + ox, cy + 3, bz + oz, c.fruitMain, 1);
        }
        grid.set(bx - 2, cy + 2, bz, c.fruitShadow, 1);
        grid.set(bx - 2, cy, bz + 2, c.flowerPetal, 1);
        grid.set(bx - 2, cy + 1, bz + 2, c.flowerCore, 1);
      } else {
        for (const [ox, oz] of [[-2, 2], [3, -1]]) {
          grid.box(bx + ox, cy - 3, bz + oz, bx + ox + 1, cy - 2, bz + oz, (_x, y) =>
            y === cy - 2 ? c.fruitMain : c.fruitShadow
          , 1);
          grid.set(bx + ox, cy - 2, bz + oz + 1, c.fruitHighlight, 1);
        }
        grid.set(bx, cy + 3, bz, c.flowerPetal, 1);
        grid.set(bx + 1, cy + 3, bz, c.flowerCore, 1);
      }
    }
  }
}

/**
 * 2.6 Sprawling Melon/Pumpkin Vine Patch & Rosette Winter Cabbage (`crop_sprawling_gourd`, 3 entries)
 */
function sculptCropSprawlingGourd(grid, spec, stage) {
  const c = makeStageColors(spec.palette);
  const isCabbage = spec.id === 'c7_life_hardy_winter_cabbage';
  const isPumpkin = spec.id === 'c7_life_golden_pumpkin_patch';

  stampCompactGardenBed(grid, c, false);

  if (stage === 'seedling') {
    for (const [bx, bz] of [[6, 6], [12, 10]]) {
      grid.ellipsoid(bx, 4, bz, 2.2, 1.6, 2.0, (_x, y) =>
        y >= 5 ? c.sproutTip : y <= 3 ? c.sproutShadow : c.sproutGreen
      );
    }
    return;
  }

  drawConnectedCurve(
    grid,
    [
      { x: 4, y: 3, z: 5 },
      { x: 9, y: 3, z: 8 },
      { x: 14, y: 3, z: 11 },
    ],
    stage === 'fruiting' ? c.barkShadow : c.stemWood,
    1
  );

  for (const [lx, lz] of [[5, 5], [13, 11]]) {
    const ly = stage === 'fruiting' ? 5 : 5;
    grid.ellipsoid(lx, ly, lz, 2.6, 1.8, 2.4, (_x, y) =>
      y > ly ? c.sproutTip : y === ly ? c.sproutGreen : stage === 'fruiting' ? c.leafDeep : c.leafMid
    );
    grid.set(lx, ly - 1, lz, c.sproutShadow, 1);

    if (stage === 'flowering') {
      grid.box(lx, ly + 1, lz, lx + 1, ly + 2, lz, c.flowerPetal, 1);
      grid.set(lx, ly + 3, lz, c.flowerCore, 1);
    }
  }

  if (stage === 'fruiting') {
    grid.set(5, 5, 7, c.leafMid, 1);
    const fruitCenters = [[7, 9], [12, 7]];
    for (let f = 0; f < fruitCenters.length; f += 1) {
      const [fx, fz] = fruitCenters[f];
      const rScale = f === 0 ? 1.0 : 0.82;
      const rx = 3.2 * rScale;
      const ry = (isPumpkin ? 3.0 : 3.3) * rScale;
      const rz = 3.2 * rScale;
      const cy = Math.round(2 + ry);

      if (isCabbage) {
        grid.ellipsoid(fx, 4, fz, rx + 0.6, 1.2, rz + 0.6, (_x, y) => (y > 4 ? c.leafMid : c.leafDeep));
        grid.ellipsoid(fx, cy + 1.5, fz, rx * 0.80, ry * 0.88, rz * 0.80, (_x, y) =>
          y > cy + 2 ? c.fruitHighlight : y < cy + 1 ? c.fruitShadow : c.fruitMain
        );
      } else {
        grid.ellipsoid(fx, cy + 1, fz, rx, ry, rz, (x, y) => {
          const band = ((x - fx) & 1) === 0;
          if (isPumpkin) {
            return y > cy + 2 ? c.fruitHighlight : band ? c.fruitMain : c.fruitShadow;
          }
          return band ? c.fruitHighlight : y < cy + 1 ? c.fruitShadow : c.fruitMain;
        });
        grid.box(fx, cy + 1 + Math.round(ry), fz, fx, cy + 2 + Math.round(ry), fz, c.stemWood, 1);
      }
      grid.set(fx + 2, 5, fz + 2, c.flowerPetal, 1);
      grid.set(fx + 2, 6, fz + 2, c.flowerCore, 1);
    }
  }
}

/**
 * 2.7 Tall Corn Stalks & Sun-Tracking Sunflowers (`crop_tall_stalk_plot`, 2 entries)
 */
function sculptCropTallStalkPlot(grid, spec, stage) {
  const c = makeStageColors(spec.palette);
  const isSunflower = spec.id === 'c7_life_sunflower_plot';

  stampCompactGardenBed(grid, c, false);

  const stalks = [
    [5, 5],
    [11, 9],
  ];

  for (let i = 0; i < stalks.length; i += 1) {
    const [sx0, sz0] = stalks[i];
    const dir = (i & 1) === 0 ? 1 : -1;

    if (stage === 'seedling') {
      const h = 11 + (i % 2);
      grid.box(sx0, 2, sz0, sx0, h, sz0, (_x, y) =>
        y >= h - 1 ? c.sproutTip : y <= 4 ? c.sproutShadow : c.sproutGreen
      , 1);
      drawConnectedCurve(
        grid,
        [
          { x: sx0, y: 7, z: sz0 },
          { x: sx0 + dir * 2, y: 9, z: sz0 + 1 },
        ],
        c.sproutGreen,
        1
      );
      continue;
    }

    const isFruiting = stage === 'fruiting';
    const topY = isFruiting ? 32 + (i % 2) : 22 + (i % 2);

    grid.box(sx0, 2, sz0, sx0, topY, sz0, (_x, y) =>
      isFruiting && y < 7 ? c.barkShadow : (y % 6 === 0) ? c.stemWood : c.leafMid
    , 1);

    const leafNodes = isFruiting ? [8, 15, 22, 27] : [8, 14, 19];
    for (let n = 0; n < leafNodes.length; n += 1) {
      const ly = leafNodes[n];
      const lxDir = (n & 1) === 0 ? dir : -dir;
      drawConnectedCurve(
        grid,
        [
          { x: sx0, y: ly, z: sz0 },
          { x: sx0 + lxDir * 3, y: ly + 1, z: sz0 + (n % 2) },
        ],
        (_x, y) =>
          y > ly
            ? c.sproutTip
            : isFruiting && n === 0
              ? c.leafDeep
              : n === 1
                ? c.sproutShadow
                : c.sproutGreen,
        1
      );
    }

    if (isSunflower) {
      const hx = sx0;
      const hy = topY;
      const hz = sz0 + 1;
      const rHead = isFruiting ? 2.6 : 2.1;
      grid.ellipsoid(hx, hy, hz, rHead, rHead, 1.2, (x, y) => {
        const d = Math.hypot(x - hx, y - hy);
        if (d > rHead - 0.95) return isFruiting ? c.fruitMain : c.flowerPetal;
        if (!isFruiting) return c.flowerCore;
        return y >= hy ? c.fruitHighlight : c.fruitShadow;
      });
      if (isFruiting) {
        grid.set(hx, hy + 2, hz, c.flowerPetal, 1);
        grid.set(hx, hy + 1, hz, c.flowerCore, 1);
      }
    } else {
      grid.box(sx0, topY + 1, sz0, sx0, topY + 3, sz0, c.flowerPetal, 1);
      grid.set(sx0 + 1, topY + 2, sz0, c.flowerCore, 1);

      if (isFruiting) {
        const cobY = 16 + (i % 2) * 3;
        grid.box(sx0 + dir, cobY, sz0, sx0 + dir * 2, cobY + 4, sz0 + 1, (x, y) =>
          y === cobY ? c.leafDeep : x === sx0 + dir * 2 && y >= cobY + 2 ? c.fruitHighlight : c.fruitMain
        , 1);
        grid.set(sx0 + dir * 2, cobY + 5, sz0, c.fruitShadow, 1);
      }
    }
  }
}

// ============================================================================
// SECTION 3: 6 PASTORAL ANGLING & LIVESTOCK HUSBANDRY PROPS (800-2800v)
// ============================================================================

function sculptToolBambooFishingRod(grid, spec) {
  const p = spec.palette;
  const cx = Math.floor(grid.dimX * 0.5);

  grid.box(cx - 4, 0, 4, cx + 4, 1, 16, p.woodDark, 1);
  grid.box(cx - 2, 2, 6, cx + 2, 6, 7, p.woodDark, 1);
  grid.clear(cx, 5, 6);
  grid.clear(cx, 6, 6);
  grid.box(cx - 2, 2, 13, cx + 2, 10, 14, p.woodDark, 1);
  grid.clear(cx, 9, 13);
  grid.clear(cx, 10, 13);

  const rodPts = [
    { x: cx, y: 4, z: 3, rx: 1.3, ry: 1.3, rz: 1.3 },
    { x: cx, y: 10, z: 14, rx: 1.1, ry: 1.1, rz: 1.1 },
    { x: cx, y: 20, z: 26, rx: 0.95, ry: 0.95, rz: 0.95 },
    { x: cx, y: 29, z: 35, rx: 0.8, ry: 0.8, rz: 0.8 },
    { x: cx, y: 31, z: 40, rx: 0.7, ry: 0.7, rz: 0.7 },
  ];
  grid.sculptTaperedSpine(rodPts, {
    matKey: 1,
    stepsPerSeg: 9,
    colorFn: (_x, _y, z) => {
      if (z <= 9) return shadeColorHex(p.woodDark, 1.15);
      if ((z % 7) === 0) return p.bambooGold;
      return z > 26 ? p.bambooGold : p.bambooGreen;
    },
  });

  grid.ellipsoid(cx + 2, 8, 11, 1.2, 2.2, 2.2, (_x, y, z) =>
    Math.hypot(y - 8, z - 11) > 1.5 ? p.brassMetal : shadeColorHex(p.brassMetal, 0.78)
  , 2);
  grid.set(cx + 3, 9, 12, p.woodDark, 1);

  drawConnectedCurve(
    grid,
    [
      { x: cx, y: 31, z: 40 },
      { x: cx, y: 12, z: 40 },
    ],
    p.lineSilk,
    1
  );
  grid.box(cx - 1, 15, 39, cx + 1, 17, 41, p.floatWhite, 2);
  grid.box(cx - 1, 18, 39, cx + 1, 20, 41, p.floatRed, 2);
  grid.set(cx, 11, 40, p.brassMetal, 2);
}

function sculptToolTackleBox(grid, spec) {
  const p = spec.palette;

  grid.box(3, 0, 4, 22, 9, 17, (x, y, z) => {
    const border = x === 3 || x === 22 || z === 4 || z === 17 || y === 0;
    return border ? p.woodDark : p.woodLight;
  }, 1);
  grid.clearBox(5, 3, 6, 20, 9, 15);

  grid.box(12, 3, 6, 13, 8, 15, p.woodDark, 1);
  grid.box(5, 3, 10, 20, 8, 11, p.woodDark, 1);

  grid.box(6, 3, 7, 10, 5, 9, p.floatRed, 2);
  grid.box(8, 3, 7, 10, 6, 8, p.floatWhite, 2);
  grid.box(15, 3, 7, 19, 6, 9, p.baitAmber, 2);
  grid.box(6, 3, 12, 10, 5, 14, p.sinkerLead, 2);
  grid.box(15, 3, 12, 19, 6, 14, shadeColorHex(p.baitAmber, 0.82), 2);

  grid.box(4, 10, 13, 21, 13, 19, (x, y) => (y === 13 || x === 4 || x === 21 ? p.woodDark : p.woodLight), 1);
  grid.clearBox(6, 11, 14, 19, 13, 18);
  grid.box(7, 11, 15, 11, 12, 17, p.floatRed, 2);
  grid.box(14, 11, 15, 18, 12, 17, p.floatWhite, 2);

  grid.box(3, 13, 18, 22, 19, 20, (x, y) => (y === 19 || x === 3 || x === 22 ? p.woodDark : p.woodLight), 1);

  grid.box(11, 6, 3, 14, 9, 4, p.brassMetal, 2);
  grid.box(3, 0, 3, 4, 3, 4, p.brassMetal, 2);
  grid.box(21, 0, 3, 22, 3, 4, p.brassMetal, 2);
  drawConnectedCurve(
    grid,
    [
      { x: 7, y: 9, z: 10 },
      { x: 7, y: 15, z: 10 },
      { x: 18, y: 15, z: 10 },
      { x: 18, y: 9, z: 10 },
    ],
    p.brassMetal,
    2
  );
}

function sculptToolLandingNet(grid, spec) {
  const p = spec.palette;
  const cx = Math.floor(grid.dimX * 0.5);

  grid.sculptTaperedSpine(
    [
      { x: cx, y: 8, z: 2, rx: 1.25, ry: 1.25, rz: 1.25 },
      { x: cx, y: 8, z: 16, rx: 1.25, ry: 1.25, rz: 1.25 },
    ],
    {
      matKey: 1,
      stepsPerSeg: 8,
      colorFn: (_x, _y, z) => (z < 6 ? p.woodDark : p.woodLight),
    }
  );
  grid.box(cx - 2, 7, 15, cx + 2, 9, 18, p.brassMetal, 2);

  const hoopCz = 24.5;
  const hoopRx = 6.8;
  const hoopRz = 6.8;

  for (let z = 17; z <= 32; z += 1) {
    for (let x = cx - 7; x <= cx + 7; x += 1) {
      const rNorm = Math.hypot((x - cx) / hoopRx, (z - hoopCz) / hoopRz);
      if (rNorm > 1.06) continue;

      if (rNorm >= 0.82) {
        const rimCol = rNorm > 0.95 ? p.woodDark : z > 29 ? p.waterMoss : p.woodLight;
        grid.box(x, 7, z, x, 8, z, rimCol, 1);
      } else {
        const sagY = Math.max(0, Math.round(7 * Math.pow(rNorm / 0.82, 1.5)));
        const col = sagY <= 2 ? p.netShadow : p.netHemp;
        grid.set(x, sagY, z, col, 1);
        grid.set(x, Math.min(7, sagY + 1), z, p.netHemp, 1);
      }
    }
  }
}

function sculptToolWoolShears(grid, spec) {
  const p = spec.palette;

  grid.box(3, 0, 3, 20, 2, 24, (_x, y) =>
    y === 0 ? shadeColorHex(p.stoneBase, 0.84) : p.stoneBase
  , 1);
  grid.box(15, 2, 6, 19, 5, 14, shadeColorHex(p.stoneBase, 0.76), 1);
  grid.ellipsoid(6, 4, 18, 2.6, 1.8, 3.0, (_x, y) =>
    y > 4 ? p.woolTuft : shadeColorHex(p.woolTuft, 0.88)
  , 1);

  drawConnectedCurve(
    grid,
    [
      { x: 8, y: 4, z: 9 },
      { x: 7, y: 4, z: 5 },
      { x: 10, y: 5, z: 4 },
      { x: 13, y: 4, z: 5 },
      { x: 12, y: 4, z: 9 },
    ],
    p.steelDark,
    2,
    0.85
  );
  // Brass keeper clasp collar at neck of bow
  grid.box(8, 3, 8, 12, 5, 9, p.brassClasp, 2);

  drawConnectedCurve(
    grid,
    [
      { x: 8, y: 4, z: 9 },
      { x: 7, y: 4, z: 14 },
    ],
    p.leatherWrap,
    1,
    0.95
  );
  drawConnectedCurve(
    grid,
    [
      { x: 12, y: 4, z: 9 },
      { x: 13, y: 4, z: 14 },
    ],
    p.leatherWrap,
    1,
    0.95
  );

  grid.sculptThinMembrane(
    { x: 6, y: 4, z: 14 },
    { x: 9, y: 5, z: 14 },
    { x: 8, y: 4, z: 23 },
    {
      matKey: 2,
      thickness: 1,
      steps: 18,
      colorFn: (_u, _v, _w, isEdge) => (isEdge ? p.woolTuft : p.steelBlade),
    }
  );
  grid.sculptThinMembrane(
    { x: 14, y: 4, z: 14 },
    { x: 11, y: 5, z: 14 },
    { x: 12, y: 4, z: 23 },
    {
      matKey: 2,
      thickness: 1,
      steps: 18,
      colorFn: (_u, _v, _w, isEdge) => (isEdge ? p.woolTuft : p.steelDark),
    }
  );
}

function sculptToolShepherdCrook(grid, spec) {
  const p = spec.palette;
  const cz = Math.floor(grid.dimZ * 0.5);

  grid.ellipsoid(8, 1, cz, 4.4, 2.0, 4.2, (_x, y) =>
    y <= 0 ? shadeColorHex(p.standStone, 0.78) : p.standStone
  , 1);

  grid.box(7, 2, cz - 1, 9, 7, cz + 1, p.ironFerrule, 2);

  const crookPts = [
    { x: 8, y: 7, z: cz, rx: 1.2, ry: 1.2, rz: 1.2 },
    { x: 8, y: 22, z: cz, rx: 1.15, ry: 1.15, rz: 1.15 },
    { x: 7.8, y: 35, z: cz, rx: 1.1, ry: 1.1, rz: 1.1 },
    { x: 8.8, y: 42, z: cz, rx: 1.05, ry: 1.05, rz: 1.05 },
    { x: 12.5, y: 45, z: cz, rx: 1.0, ry: 1.0, rz: 1.0 },
    { x: 15.5, y: 42, z: cz, rx: 0.95, ry: 0.95, rz: 0.95 },
    { x: 14.5, y: 37, z: cz, rx: 0.9, ry: 0.9, rz: 0.9 },
  ];
  grid.sculptTaperedSpine(crookPts, {
    matKey: 1,
    stepsPerSeg: 7,
    colorFn: (_x, y) => (y >= 19 && y <= 23 ? p.tasselRed : y > 34 ? p.hazelLight : p.hazelWood),
  });

  drawConnectedCurve(
    grid,
    [
      { x: 12, y: 44, z: cz },
      { x: 12, y: 40, z: cz },
    ],
    p.tasselRed,
    1
  );
  grid.box(11, 37, cz - 1, 13, 39, cz + 1, p.bellBrass, 2);
  grid.box(10, 35, cz - 2, 14, 36, cz + 2, shadeColorHex(p.bellBrass, 0.88), 2);
  grid.set(12, 34, cz, p.ironFerrule, 2);
}

function sculptToolStrawBroodNest(grid, spec) {
  const p = spec.palette;
  const cx = Math.floor(grid.dimX * 0.5);
  const cz = Math.floor(grid.dimZ * 0.5);

  const rOuter = 7.8;
  const rInner = 4.8;

  for (let z = 1; z < grid.dimZ - 1; z += 1) {
    for (let x = 1; x < grid.dimX - 1; x += 1) {
      const d = Math.hypot(x - cx, z - cz);
      if (d > rOuter) continue;

      if (d >= rInner) {
        const wallT = (d - rInner) / (rOuter - rInner);
        const wallH = Math.round(4 + Math.sin(wallT * Math.PI) * 3.0);
        for (let y = 0; y <= wallH; y += 1) {
          const col =
            y === 0 || (y === wallH && wallT > 0.35 && wallT < 0.75)
              ? p.willowRim
              : (y & 1) === 0
                ? p.strawGold
                : p.strawLight;
          grid.set(x, y, z, col, 1);
        }
      } else {
        for (let y = 0; y <= 2; y += 1) {
          grid.set(x, y, z, y < 2 ? p.strawGold : p.downFeather, 1);
        }
      }
    }
  }

  const eggCoords = [
    [cx - 2, cz - 2],
    [cx + 2, cz - 2],
    [cx - 2, cz + 2],
    [cx + 2, cz + 2],
  ];
  for (let e = 0; e < eggCoords.length; e += 1) {
    const [ex, ez] = eggCoords[e];
    grid.ellipsoid(ex, 4.5, ez, 1.6, 2.2, 1.6, (_x, y) =>
      y >= 6 ? p.eggCream : (e & 1) === 0 ? p.eggCream : p.eggSpeckled
    , 2);
  }
}

// ============================================================================
// REGISTRY EXPORT
// ============================================================================

export const SLOW_LIFE_SCULPTORS = Object.freeze({
  fish_fusiform_trout: sculptFishFusiformTrout,
  fish_deep_carp_bream: sculptFishDeepCarpBream,
  fish_sinuous_eel: sculptFishSinuousEel,
  fish_whiskered_catfish: sculptFishWhiskeredCatfish,
  aquatic_shrimp: sculptAquaticShrimp,
  aquatic_crab: sculptAquaticCrab,
  aquatic_bivalve: sculptAquaticBivalve,
  aquatic_softshell_turtle: sculptAquaticSoftshellTurtle,
  aquatic_cold_squid: sculptAquaticColdSquid,
  aquatic_flat_flounder: sculptAquaticFlatFlounder,

  orchard_fruit_tree: sculptOrchardFruitTree,
  crop_grain_plot: sculptCropGrainPlot,
  crop_root_ridge: sculptCropRootRidge,
  crop_stake_trellis: sculptCropStakeTrellis,
  crop_low_bush_ridge: sculptCropLowBushRidge,
  crop_sprawling_gourd: sculptCropSprawlingGourd,
  crop_tall_stalk_plot: sculptCropTallStalkPlot,

  tool_bamboo_fishing_rod: sculptToolBambooFishingRod,
  tool_tackle_box: sculptToolTackleBox,
  tool_landing_net: sculptToolLandingNet,
  tool_wool_shears: sculptToolWoolShears,
  tool_shepherd_crook: sculptToolShepherdCrook,
  tool_straw_brood_nest: sculptToolStrawBroodNest,
});
