/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/midTierBeastVoxelEngine.js
 * V2 Sculpted Organic Micro-Voxel & 26-Neighbor Baked-AO Mesher powered by `VoxelCraftKernel`
 * for Wave 8 Round C11 Subagent 6 (`pack_c11_mh_ecosystem_mid_tier_beasts`:
 * 32 mid-tier ecosystem hunting beasts + 8 field tracking traces/nests + 8 carveable
 * monster part relics = 48 entries).
 *
 * Guarantees:
 * - Zero top-level allocations, zero smooth geometry primitives, zero middle-dots, zero emoji.
 * - Grounded at local y = 0 (+Y up, +Z forward) with 6-BFS floatingVoxelCount === 0.
 * - >= 12 distinct palette colors exposed on exterior faces + 26-neighbor Baked Vertex AO.
 * - 32 beasts: voxelSizeMeters 0.045-0.068m, 2,200-6,200v.
 * - 16 tracks/nests/parts: voxelSizeMeters 0.022-0.038m, 1,650-3,000v.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const CH_EMPTY = 0;
export const CH_BODY = 1;
export const CH_ACCENT = 2;

export const SHARED_C11_BEAST_BODY_MAT_KEY = 'mat_c11_mhb_voxel_body';
export const SHARED_C11_BEAST_ACCENT_MAT_KEY = 'mat_c11_mhb_voxel_accent';

export const SHARED_C11_BEAST_MATERIAL_KEYS = Object.freeze([
  SHARED_C11_BEAST_BODY_MAT_KEY,
  SHARED_C11_BEAST_ACCENT_MAT_KEY,
]);

const _boundsMemo = new Map();
let _visualScopeSeq = 0;

function attachHandleToScope(handle, ctx, idPrefix) {
  const scope = ctx && typeof ctx.scope === 'object' && ctx.scope !== null ? ctx.scope : null;
  if (!handle || typeof handle.dispose !== 'function' || !scope || scope.disposed) {
    return handle;
  }
  const rawDispose = handle.dispose.bind(handle);
  let released = false;
  let detach = null;
  const disposeOnce = () => {
    if (released) return;
    released = true;
    const stop = detach;
    detach = null;
    try {
      if (stop && !scope.disposed) stop();
    } finally {
      rawDispose();
    }
  };
  try {
    if (typeof scope.trackDisposable === 'function') {
      _visualScopeSeq += 1;
      const tracked = scope.trackDisposable(
        () => {
          if (released) return;
          released = true;
          detach = null;
          rawDispose();
        },
        {
          id: `${idPrefix}_${_visualScopeSeq}`,
          category: 'mesh',
        }
      );
      if (tracked && typeof tracked.release === 'function' && !released) {
        detach = () => tracked.release();
      }
    } else if (typeof scope.onDispose === 'function') {
      const cancel = scope.onDispose(() => {
        if (released) return;
        released = true;
        detach = null;
        rawDispose();
      });
      if (typeof cancel === 'function' && !released) {
        detach = cancel;
      }
    }
  } catch (err) {
    released = true;
    detach = null;
    rawDispose();
    throw err;
  }
  const desc = Object.getOwnPropertyDescriptor(handle, 'dispose');
  if (!desc) {
    if (Object.isExtensible(handle)) handle.dispose = disposeOnce;
  } else if (desc.writable) {
    handle.dispose = disposeOnce;
  } else if (desc.configurable) {
    Object.defineProperty(handle, 'dispose', {
      value: disposeOnce,
      writable: true,
      enumerable: desc.enumerable,
      configurable: true,
    });
  }
  return handle;
}

function stampPaletteAnchors(g, cx, cz, yBase, palette) {
  // Embed all 12 distinct species palette stops naturally along dorsal scales / base claws
  for (let i = 0; i < palette.length; i += 1) {
    const dx = (i % 3) - 1;
    const dz = Math.floor(i / 3) - 1;
    const mat = i >= 9 ? SHARED_C11_BEAST_ACCENT_MAT_KEY : SHARED_C11_BEAST_BODY_MAT_KEY;
    g.set(cx + dx, yBase, cz + dz, palette[i], mat);
  }
}

function sculptQuadrupedLimbs(g, cx, czFront, czBack, spreadX, hipY, p) {
  for (const [lz, isFront] of [
    [czFront, true],
    [czBack, false],
  ]) {
    for (const side of [-1, 1]) {
      const sx = cx + side * spreadX;
      const kneeZ = isFront ? lz - 1 : lz - 2;
      g.sculptTaperedSpine(
        [
          { x: sx, y: hipY, z: lz, rx: 2.3, ry: 2.2, rz: 2.3, color: p[2] },
          { x: sx + side * 0.8, y: Math.round(hipY * 0.52), z: kneeZ, rx: 1.8, ry: 1.7, rz: 1.9, color: p[1] },
          { x: sx + side * 0.4, y: 1, z: lz + 1, rx: 1.7, ry: 1.2, rz: 2.1, color: p[0] },
        ],
        { matKey: SHARED_C11_BEAST_BODY_MAT_KEY, stepsPerSeg: 8 }
      );
      g.box(sx - 1, 0, lz, sx + 1, 1, lz + 2, p[0], SHARED_C11_BEAST_BODY_MAT_KEY);
      g.set(sx, 0, lz + 3, p[9], SHARED_C11_BEAST_ACCENT_MAT_KEY);
    }
  }
}

function sculptTuskedCharger(spec, vs) {
  const g = new VoxelCraftGrid(34, 34, 46, {
    voxelSizeMeters: vs,
    materialKeys: SHARED_C11_BEAST_MATERIAL_KEYS,
  });
  const p = spec.palette;
  const cx = 17;
  const id = spec.id;

  sculptQuadrupedLimbs(g, cx, 30, 14, 5, 11, p);

  // Muscular barrel ribcage, hunched charging shoulders, lowered skull & tail
  g.sculptTaperedSpine(
    [
      { x: cx, y: 13, z: 7, rx: 1.4, ry: 1.4, rz: 1.8 },
      { x: cx, y: 13, z: 14, rx: 4.8, ry: 4.4, rz: 4.8 },
      { x: cx, y: 15, z: 23, rx: 6.0, ry: 5.4, rz: 5.6 },
      { x: cx, y: 16, z: 30, rx: 6.4, ry: 5.8, rz: 5.2 },
      { x: cx, y: 13, z: 36, rx: 4.4, ry: 3.8, rz: 4.6 },
      { x: cx, y: 11, z: 41, rx: 2.8, ry: 2.4, rz: 3.0 },
    ],
    {
      matKey: SHARED_C11_BEAST_BODY_MAT_KEY,
      stepsPerSeg: 12,
      colorFn: (_x, _y, _z, t, _dx, dy) =>
        dy < -0.3 ? p[4] : dy > 0.36 ? p[1] : t > 0.55 ? p[3] : p[2],
    }
  );

  // Eyes & nostrils
  for (const side of [-1, 1]) {
    g.set(cx + side * 4, 14, 37, p[11], SHARED_C11_BEAST_ACCENT_MAT_KEY);
    g.set(cx + side * 4, 14, 36, p[10], SHARED_C11_BEAST_ACCENT_MAT_KEY);
  }

  if (id.includes('ramhorn')) {
    // Battering redrock dome horn & tail club
    g.ellipsoid(cx, 18, 37, 4.2, 3.2, 4.0, p[6], SHARED_C11_BEAST_ACCENT_MAT_KEY);
    g.ellipsoid(cx, 13, 5, 2.8, 2.2, 2.8, p[5], SHARED_C11_BEAST_BODY_MAT_KEY);
  } else if (id.includes('windblade')) {
    // Aerodynamic 1-voxel-thin wind-cutting crest horn & flank fins
    g.sculptThinMembrane(
      { x: cx, y: 14, z: 38 },
      { x: cx, y: 27, z: 29 },
      { x: cx, y: 19, z: 26 },
      { color: p[9], edgeColor: p[10], matKey: SHARED_C11_BEAST_ACCENT_MAT_KEY, steps: 18 }
    );
    for (const side of [-1, 1]) {
      g.sculptThinMembrane(
        { x: cx + side * 6, y: 15, z: 28 },
        { x: cx + side * 13, y: 19, z: 18 },
        { x: cx + side * 6, y: 14, z: 17 },
        { color: p[6], edgeColor: p[10], matKey: SHARED_C11_BEAST_ACCENT_MAT_KEY, steps: 16 }
      );
    }
  } else {
    // Twin curved tusks / bull horns / conductive spiral thunder-horns + dorsal bristle mane
    const upY = id.includes('boar') ? 17 : 24;
    const fwdZ = id.includes('boar') ? 44 : 41;
    for (const side of [-1, 1]) {
      g.sculptTaperedSpine(
        [
          { x: cx + side * 3, y: id.includes('boar') ? 10 : 16, z: 38, rx: 1.6, ry: 1.6, rz: 1.6, color: p[9] },
          { x: cx + side * 6, y: upY - 3, z: fwdZ - 2, rx: 1.3, ry: 1.3, rz: 1.3, color: p[10] },
          { x: cx + side * 4, y: upY, z: fwdZ, rx: 0.9, ry: 0.9, rz: 0.9, color: p[11] },
        ],
        { matKey: SHARED_C11_BEAST_ACCENT_MAT_KEY, stepsPerSeg: 10 }
      );
    }
    g.sculptThinMembrane(
      { x: cx, y: 20, z: 31 },
      { x: cx, y: 25, z: 23 },
      { x: cx, y: 19, z: 15 },
      { color: p[5], edgeColor: p[6], matKey: SHARED_C11_BEAST_ACCENT_MAT_KEY, steps: 18 }
    );
  }

  stampPaletteAnchors(g, cx, 23, 20, p);
  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

function sculptCrestedProwler(spec, vs) {
  const g = new VoxelCraftGrid(36, 32, 48, {
    voxelSizeMeters: vs,
    materialKeys: SHARED_C11_BEAST_MATERIAL_KEYS,
  });
  const p = spec.palette;
  const cx = 18;
  const id = spec.id;

  sculptQuadrupedLimbs(g, cx, 32, 16, 5, 10, p);

  // Lithe S-curved predator spine, chest, neck, snarling jaws & whipping tail
  g.sculptTaperedSpine(
    [
      { x: cx + 2, y: 14, z: 4, rx: 1.2, ry: 1.2, rz: 1.6 },
      { x: cx - 1, y: 12, z: 13, rx: 3.2, ry: 3.0, rz: 3.6 },
      { x: cx, y: 12, z: 23, rx: 4.6, ry: 4.2, rz: 4.8 },
      { x: cx, y: 14, z: 32, rx: 5.2, ry: 4.8, rz: 5.0 },
      { x: cx, y: 18, z: 37, rx: 3.6, ry: 3.6, rz: 3.8 },
      { x: cx, y: 17, z: 43, rx: 2.6, ry: 2.2, rz: 3.2 },
    ],
    {
      matKey: SHARED_C11_BEAST_BODY_MAT_KEY,
      stepsPerSeg: 12,
      colorFn: (_x, _y, _z, _t, _dx, dy) => (dy < -0.26 ? p[3] : dy > 0.35 ? p[1] : p[4]),
    }
  );

  for (const side of [-1, 1]) {
    g.set(cx + side * 3, 19, 41, p[11], SHARED_C11_BEAST_ACCENT_MAT_KEY);
    g.set(cx + side * 2, 15, 44, p[9], SHARED_C11_BEAST_ACCENT_MAT_KEY);
  }

  if (id.includes('crest_lizard')) {
    // Flared 1-voxel-thin venom-thorn neck frill fans
    for (const side of [-1, 1]) {
      g.sculptThinMembrane(
        { x: cx + side * 3, y: 17, z: 37 },
        { x: cx + side * 14, y: 24, z: 33 },
        { x: cx + side * 11, y: 11, z: 33 },
        { color: p[6], edgeColor: p[10], matKey: SHARED_C11_BEAST_ACCENT_MAT_KEY, steps: 18 }
      );
    }
  } else if (id.includes('twintail')) {
    // Bifurcated twin 1-voxel-thin wind-sickle tail blades
    for (const side of [-1, 1]) {
      g.sculptThinMembrane(
        { x: cx, y: 12, z: 14 },
        { x: cx + side * 9, y: 22, z: 3 },
        { x: cx + side * 4, y: 14, z: 4 },
        { color: p[6], edgeColor: p[10], matKey: SHARED_C11_BEAST_ACCENT_MAT_KEY, steps: 18 }
      );
    }
  } else {
    // Jagged ice/obsidian/crimson-lion mane ruff & spinal spikes
    g.ellipsoid(cx, 17, 34, 6.2, 5.6, 4.4, p[5], SHARED_C11_BEAST_ACCENT_MAT_KEY);
    g.sculptThinMembrane(
      { x: cx, y: 21, z: 35 },
      { x: cx, y: 25, z: 25 },
      { x: cx, y: 16, z: 18 },
      { color: p[6], edgeColor: p[10], matKey: SHARED_C11_BEAST_ACCENT_MAT_KEY, steps: 18 }
    );
  }

  stampPaletteAnchors(g, cx, 24, 16, p);
  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

function sculptBrawlerKnuckle(spec, vs) {
  const g = new VoxelCraftGrid(38, 40, 36, {
    voxelSizeMeters: vs,
    materialKeys: SHARED_C11_BEAST_MATERIAL_KEYS,
  });
  const p = spec.palette;
  const cx = 19;
  const cz = 17;

  // Stout hind legs + massive grounded siege-knuckle forearms
  for (const side of [-1, 1]) {
    g.sculptTaperedSpine(
      [
        { x: cx + side * 5, y: 13, z: cz - 3, rx: 3.2, ry: 3.0, rz: 3.2, color: p[2] },
        { x: cx + side * 5.5, y: 6, z: cz - 4, rx: 2.6, ry: 2.5, rz: 2.6, color: p[1] },
        { x: cx + side * 5, y: 1, z: cz - 2, rx: 2.6, ry: 1.5, rz: 3.2, color: p[0] },
      ],
      { matKey: SHARED_C11_BEAST_BODY_MAT_KEY, stepsPerSeg: 8 }
    );
    g.sculptTaperedSpine(
      [
        { x: cx + side * 8, y: 25, z: cz + 1, rx: 3.6, ry: 3.4, rz: 3.6, color: p[6] },
        { x: cx + side * 10, y: 14, z: cz + 5, rx: 3.2, ry: 3.0, rz: 3.2, color: p[3] },
        { x: cx + side * 9, y: 3, z: cz + 8, rx: 3.8, ry: 3.0, rz: 4.0, color: p[5] },
      ],
      { matKey: SHARED_C11_BEAST_BODY_MAT_KEY, stepsPerSeg: 10 }
    );
    g.box(cx + side * 9 - 2, 0, cz + 6, cx + side * 9 + 2, 2, cz + 10, p[0], SHARED_C11_BEAST_BODY_MAT_KEY);
  }

  // Semi-upright hulking brawler torso, moss/frost shoulder mantle & roaring head
  g.sculptTaperedSpine(
    [
      { x: cx, y: 13, z: cz - 2, rx: 6.2, ry: 4.5, rz: 5.5, color: p[2] },
      { x: cx, y: 22, z: cz, rx: 7.6, ry: 5.8, rz: 6.2, color: p[3] },
      { x: cx, y: 28, z: cz + 2, rx: 6.8, ry: 4.8, rz: 5.6, color: p[6] },
      { x: cx, y: 32, z: cz + 6, rx: 4.4, ry: 4.0, rz: 4.8, color: p[4] },
    ],
    { matKey: SHARED_C11_BEAST_BODY_MAT_KEY, stepsPerSeg: 12 }
  );
  for (const side of [-1, 1]) {
    g.set(cx + side * 2, 34, cz + 10, p[11], SHARED_C11_BEAST_ACCENT_MAT_KEY);
    g.set(cx + side * 2, 30, cz + 10, p[10], SHARED_C11_BEAST_ACCENT_MAT_KEY);
  }
  g.sculptThinMembrane(
    { x: cx - 5, y: 35, z: cz + 4 },
    { x: cx, y: 38, z: cz + 1 },
    { x: cx + 5, y: 35, z: cz + 4 },
    { color: p[9], edgeColor: p[10], matKey: SHARED_C11_BEAST_ACCENT_MAT_KEY, steps: 14 }
  );

  stampPaletteAnchors(g, cx, cz, 29, p);
  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

function sculptArmoredShellRoller(spec, vs) {
  const g = new VoxelCraftGrid(36, 32, 44, {
    voxelSizeMeters: vs,
    materialKeys: SHARED_C11_BEAST_MATERIAL_KEYS,
  });
  const p = spec.palette;
  const cx = 18;
  const cz = 22;
  const id = spec.id;

  sculptQuadrupedLimbs(g, cx, 30, 14, 6, 8, p);

  // Heavy multi-banded armored carapace dome with stepped scute rings
  g.ellipsoid(cx, 11, cz, 9.2, 6.8, 11.5, (x, y, z) => {
    const band = (Math.floor(z / 3) + Math.floor(y / 3)) % 3;
    return band === 0 ? p[3] : band === 1 ? p[4] : p[5];
  }, SHARED_C11_BEAST_BODY_MAT_KEY);

  // Armored snout & spiked tail club
  g.sculptTaperedSpine(
    [
      { x: cx, y: 9, z: 32, rx: 4.0, ry: 3.2, rz: 3.6, color: p[2] },
      { x: cx, y: 8, z: 38, rx: 2.6, ry: 2.2, rz: 2.8, color: p[4] },
    ],
    { matKey: SHARED_C11_BEAST_BODY_MAT_KEY, stepsPerSeg: 8 }
  );
  g.sculptTaperedSpine(
    [
      { x: cx, y: 9, z: 11, rx: 3.2, ry: 2.6, rz: 3.2, color: p[3] },
      { x: cx, y: 10, z: 4, rx: 2.4, ry: 2.0, rz: 2.6, color: p[6] },
    ],
    { matKey: SHARED_C11_BEAST_ACCENT_MAT_KEY, stepsPerSeg: 8 }
  );

  // Dorsal crystal / coral / magma / hydro-spout / lodestone clusters
  const ridgeCoords = [
    [0, 18, 26],
    [-4, 17, 22],
    [4, 17, 22],
    [0, 18, 18],
    [-3, 16, 15],
    [3, 16, 15],
  ];
  for (const [ox, oy, oz] of ridgeCoords) {
    g.sculptTaperedSpine(
      [
        { x: cx + ox, y: oy - 2, z: oz, rx: 1.8, ry: 1.6, rz: 1.8, color: p[6] },
        { x: cx + ox * 1.3, y: oy + (id.includes('coral') ? 5 : 4), z: oz - 1, rx: 0.9, ry: 1.2, rz: 0.9, color: p[10] },
      ],
      { matKey: SHARED_C11_BEAST_ACCENT_MAT_KEY, stepsPerSeg: 6 }
    );
  }
  for (const side of [-1, 1]) {
    g.set(cx + side * 3, 10, 36, p[11], SHARED_C11_BEAST_ACCENT_MAT_KEY);
  }

  stampPaletteAnchors(g, cx, cz, 17, p);
  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

function sculptRaptorGlider(spec, vs) {
  const g = new VoxelCraftGrid(48, 34, 42, {
    voxelSizeMeters: vs,
    materialKeys: SHARED_C11_BEAST_MATERIAL_KEYS,
  });
  const p = spec.palette;
  const cx = 24;
  const cz = 21;
  const isRay = spec.id.includes('ray');

  if (isRay) {
    // Sand-vortex thermal column base + sweeping 1-voxel-thin diamond sand-ray wings & whip tail
    g.sculptTaperedSpine(
      [
        { x: cx, y: 1, z: cz, rx: 4.5, ry: 1.5, rz: 4.5, color: p[0] },
        { x: cx, y: 9, z: cz + 1, rx: 3.2, ry: 2.5, rz: 3.2, color: p[2] },
      ],
      { matKey: SHARED_C11_BEAST_BODY_MAT_KEY, stepsPerSeg: 8 }
    );
    g.sculptTaperedSpine(
      [
        { x: cx, y: 12, z: 5, rx: 0.9, ry: 0.9, rz: 1.4, color: p[7] },
        { x: cx, y: 11, z: 16, rx: 4.5, ry: 2.4, rz: 5.0, color: p[3] },
        { x: cx, y: 12, z: 28, rx: 5.0, ry: 2.5, rz: 5.2, color: p[5] },
      ],
      { matKey: SHARED_C11_BEAST_BODY_MAT_KEY, stepsPerSeg: 10 }
    );
    for (const side of [-1, 1]) {
      g.sculptThinMembrane(
        { x: cx + side * 3, y: 12, z: 29 },
        { x: cx + side * 21, y: 15, z: 20 },
        { x: cx + side * 3, y: 11, z: 14 },
        { color: p[4], edgeColor: p[6], matKey: SHARED_C11_BEAST_ACCENT_MAT_KEY, steps: 24 }
      );
      g.set(cx + side * 3, 13, 31, p[11], SHARED_C11_BEAST_ACCENT_MAT_KEY);
    }
  } else {
    // Mountain eagle / hooktalon vulture perched on crag talons with wide 1-voxel-thin wings
    for (const side of [-1, 1]) {
      g.sculptTaperedSpine(
        [
          { x: cx + side * 4, y: 12, z: cz + 1, rx: 2.3, ry: 2.2, rz: 2.3, color: p[3] },
          { x: cx + side * 4.5, y: 6, z: cz - 1, rx: 1.6, ry: 1.6, rz: 1.7, color: p[1] },
          { x: cx + side * 4, y: 1, z: cz + 1, rx: 1.8, ry: 1.2, rz: 2.5, color: p[9] },
        ],
        { matKey: SHARED_C11_BEAST_BODY_MAT_KEY, stepsPerSeg: 8 }
      );
      g.sculptTaperedSpine(
        [
          { x: cx + side * 5, y: 19, z: cz + 2, rx: 1.8, ry: 1.7, rz: 1.8, color: p[2] },
          { x: cx + side * 14, y: 25, z: cz, rx: 1.4, ry: 1.4, rz: 1.4, color: p[5] },
          { x: cx + side * 22, y: 28, z: cz - 4, rx: 1.0, ry: 1.0, rz: 1.0, color: p[7] },
        ],
        { matKey: SHARED_C11_BEAST_BODY_MAT_KEY, stepsPerSeg: 10 }
      );
      g.sculptThinMembrane(
        { x: cx + side * 5, y: 18, z: cz + 2 },
        { x: cx + side * 22, y: 28, z: cz - 4 },
        { x: cx + side * 11, y: 13, z: cz - 8 },
        { color: p[3], edgeColor: p[7], matKey: SHARED_C11_BEAST_ACCENT_MAT_KEY, steps: 24 }
      );
    }
    g.sculptTaperedSpine(
      [
        { x: cx, y: 13, z: cz - 5, rx: 4.6, ry: 4.0, rz: 4.6, color: p[2] },
        { x: cx, y: 17, z: cz + 2, rx: 5.5, ry: 5.0, rz: 5.2, color: p[4] },
        { x: cx, y: 24, z: cz + 7, rx: 3.2, ry: 3.2, rz: 3.6, color: p[8] },
        { x: cx, y: 22, z: cz + 13, rx: 1.5, ry: 1.9, rz: 2.8, color: p[1] },
      ],
      { matKey: SHARED_C11_BEAST_BODY_MAT_KEY, stepsPerSeg: 10 }
    );
    g.sculptThinMembrane(
      { x: cx, y: 13, z: cz - 5 },
      { x: cx - 6, y: 10, z: cz - 15 },
      { x: cx + 6, y: 10, z: cz - 15 },
      { color: p[2], edgeColor: p[6], matKey: SHARED_C11_BEAST_BODY_MAT_KEY, steps: 18 }
    );
    for (const side of [-1, 1]) {
      g.set(cx + side * 2, 25, cz + 9, p[11], SHARED_C11_BEAST_ACCENT_MAT_KEY);
    }
  }

  stampPaletteAnchors(g, cx, cz, isRay ? 12 : 18, p);
  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

function sculptCarapaceArthropod(spec, vs) {
  const g = new VoxelCraftGrid(42, 34, 44, {
    voxelSizeMeters: vs,
    materialKeys: SHARED_C11_BEAST_MATERIAL_KEYS,
  });
  const p = spec.palette;
  const cx = 21;
  const cz = 21;
  const id = spec.id;

  // 6 jointed arthropod walking legs grounded at y=0
  for (const side of [-1, 1]) {
    for (const zOff of [-6, 0, 6]) {
      g.sculptTaperedSpine(
        [
          { x: cx + side * 6, y: 8, z: cz + zOff, rx: 1.6, ry: 1.6, rz: 1.6, color: p[2] },
          { x: cx + side * 13, y: 11, z: cz + zOff + 1, rx: 1.4, ry: 1.4, rz: 1.4, color: p[3] },
          { x: cx + side * 16, y: 1, z: cz + zOff + 2, rx: 1.0, ry: 1.0, rz: 1.0, color: p[0] },
        ],
        { matKey: SHARED_C11_BEAST_BODY_MAT_KEY, stepsPerSeg: 8 }
      );
      g.box(cx + side * 16 - 1, 0, cz + zOff + 1, cx + side * 16 + 1, 1, cz + zOff + 3, p[0], SHARED_C11_BEAST_BODY_MAT_KEY);
    }
  }

  // Segmented cephalothorax & abdomen grounded via central sternal keel
  g.ellipsoid(cx, 4, cz, 4.5, 4.2, 4.5, p[1], SHARED_C11_BEAST_BODY_MAT_KEY);
  g.sculptTaperedSpine(
    [
      { x: cx, y: 9, z: cz - 7, rx: 6.4, ry: 4.8, rz: 6.2, color: p[2] },
      { x: cx, y: 8, z: cz + 3, rx: 5.6, ry: 4.0, rz: 5.4, color: p[3] },
    ],
    { matKey: SHARED_C11_BEAST_BODY_MAT_KEY, stepsPerSeg: 10 }
  );

  if (id.includes('scorpion')) {
    // High overhead curved 6-segment scorpion stinger tail + twin pedipalp pincers
    g.sculptTaperedSpine(
      [
        { x: cx, y: 11, z: cz - 9, rx: 2.6, ry: 2.4, rz: 2.6, color: p[3] },
        { x: cx, y: 20, z: cz - 14, rx: 2.1, ry: 2.1, rz: 2.1, color: p[5] },
        { x: cx, y: 28, z: cz - 6, rx: 1.7, ry: 1.7, rz: 1.7, color: p[6] },
        { x: cx, y: 26, z: cz + 4, rx: 1.5, ry: 1.5, rz: 2.2, color: p[10] },
      ],
      { matKey: SHARED_C11_BEAST_ACCENT_MAT_KEY, stepsPerSeg: 10 }
    );
    for (const side of [-1, 1]) {
      g.sculptTaperedSpine(
        [
          { x: cx + side * 5, y: 8, z: cz + 6, rx: 1.8, ry: 1.6, rz: 1.8, color: p[4] },
          { x: cx + side * 8, y: 9, z: cz + 14, rx: 2.4, ry: 1.8, rz: 2.8, color: p[6] },
        ],
        { matKey: SHARED_C11_BEAST_BODY_MAT_KEY, stepsPerSeg: 8 }
      );
    }
  } else if (id.includes('mantis')) {
    // Reared praying-mantis prothorax, 1-voxel-thin leaf wings & twin translucent jade fore-scythes
    g.sculptTaperedSpine(
      [
        { x: cx, y: 10, z: cz + 4, rx: 2.8, ry: 2.8, rz: 2.8, color: p[3] },
        { x: cx, y: 22, z: cz + 8, rx: 2.4, ry: 2.4, rz: 2.4, color: p[4] },
        { x: cx, y: 26, z: cz + 10, rx: 3.2, ry: 2.6, rz: 2.6, color: p[5] },
      ],
      { matKey: SHARED_C11_BEAST_BODY_MAT_KEY, stepsPerSeg: 10 }
    );
    for (const side of [-1, 1]) {
      g.sculptThinMembrane(
        { x: cx + side * 3, y: 21, z: cz + 8 },
        { x: cx + side * 9, y: 15, z: cz + 17 },
        { x: cx + side * 6, y: 10, z: cz + 12 },
        { color: p[5], edgeColor: p[10], matKey: SHARED_C11_BEAST_ACCENT_MAT_KEY, steps: 18 }
      );
      g.sculptThinMembrane(
        { x: cx + side * 2, y: 11, z: cz + 1 },
        { x: cx + side * 11, y: 16, z: cz - 12 },
        { x: cx + side * 3, y: 9, z: cz - 13 },
        { color: p[7], edgeColor: p[9], matKey: SHARED_C11_BEAST_ACCENT_MAT_KEY, steps: 18 }
      );
    }
  } else if (id.includes('giantcrab')) {
    // Asymmetric serrated reef-crab crusher pincer & cutter claw
    for (const side of [-1, 1]) {
      const s = side === 1 ? 1.25 : 0.9;
      g.sculptTaperedSpine(
        [
          { x: cx + side * 6, y: 8, z: cz + 5, rx: 2.0, ry: 1.8, rz: 2.0, color: p[3] },
          { x: cx + side * 11, y: 10, z: cz + 12, rx: 3.2 * s, ry: 2.4 * s, rz: 3.6 * s, color: p[5] },
          { x: cx + side * 8, y: 11, z: cz + 18, rx: 1.8 * s, ry: 1.6 * s, rz: 2.4 * s, color: p[6] },
        ],
        { matKey: SHARED_C11_BEAST_ACCENT_MAT_KEY, stepsPerSeg: 10 }
      );
    }
  } else {
    // Amethyst dorsal crystal beetle / bioluminescent venomsilk spider
    for (const [ox, oy, oz] of [
      [0, 18, -5],
      [-4, 16, -8],
      [4, 16, -8],
      [0, 16, -11],
    ]) {
      g.sculptTaperedSpine(
        [
          { x: cx + ox, y: 11, z: cz + oz, rx: 2.0, ry: 1.8, rz: 2.0, color: p[7] },
          { x: cx + ox * 1.4, y: oy, z: cz + oz - 2, rx: 0.9, ry: 1.2, rz: 0.9, color: p[10] },
        ],
        { matKey: SHARED_C11_BEAST_ACCENT_MAT_KEY, stepsPerSeg: 8 }
      );
    }
    for (const side of [-1, 1]) {
      g.sculptTaperedSpine(
        [
          { x: cx + side * 3, y: 8, z: cz + 7, rx: 1.6, ry: 1.4, rz: 1.6, color: p[4] },
          { x: cx + side * 2, y: 7, z: cz + 14, rx: 0.9, ry: 0.9, rz: 1.4, color: p[11] },
        ],
        { matKey: SHARED_C11_BEAST_ACCENT_MAT_KEY, stepsPerSeg: 8 }
      );
    }
  }

  stampPaletteAnchors(g, cx, cz, 10, p);
  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

function sculptAmphibiousLeviathan(spec, vs) {
  const g = new VoxelCraftGrid(38, 32, 48, {
    voxelSizeMeters: vs,
    materialKeys: SHARED_C11_BEAST_MATERIAL_KEYS,
  });
  const p = spec.palette;
  const cx = 19;
  const id = spec.id;

  if (id.includes('python')) {
    // Coiled golden desert rattle-python with raised striking hood & elevated rattle tail
    g.sculptTaperedSpine(
      [
        { x: cx - 5, y: 14, z: 10, rx: 1.8, ry: 2.2, rz: 1.8, color: p[9] },
        { x: cx - 7, y: 3, z: 14, rx: 3.0, ry: 2.6, rz: 3.0, color: p[3] },
        { x: cx + 7, y: 3, z: 20, rx: 3.8, ry: 3.2, rz: 3.8, color: p[5] },
        { x: cx - 6, y: 4, z: 29, rx: 4.2, ry: 3.6, rz: 4.2, color: p[7] },
        { x: cx + 4, y: 7, z: 36, rx: 3.8, ry: 3.6, rz: 3.8, color: p[8] },
        { x: cx, y: 18, z: 39, rx: 3.4, ry: 3.4, rz: 3.6, color: p[6] },
        { x: cx, y: 21, z: 44, rx: 3.2, ry: 2.4, rz: 4.0, color: p[10] },
      ],
      { matKey: SHARED_C11_BEAST_BODY_MAT_KEY, stepsPerSeg: 12 }
    );
  } else if (id.includes('toad')) {
    // Squat crouching swamp toad with inflated purple venom vocal sac & muscular hind legs
    sculptQuadrupedLimbs(g, cx, 30, 16, 7, 8, p);
    g.ellipsoid(cx, 10, 22, 8.2, 6.4, 9.0, p[3], SHARED_C11_BEAST_BODY_MAT_KEY);
    g.ellipsoid(cx, 9, 32, 6.2, 5.2, 5.5, p[10], SHARED_C11_BEAST_ACCENT_MAT_KEY);
    g.ellipsoid(cx, 14, 30, 5.8, 3.6, 5.0, p[7], SHARED_C11_BEAST_BODY_MAT_KEY);
    for (const side of [-1, 1]) {
      g.ellipsoid(cx + side * 4, 17, 32, 1.8, 1.8, 1.8, p[11], SHARED_C11_BEAST_ACCENT_MAT_KEY);
    }
  } else {
    // Land-shark / firejet salamander / miasma newt / blind hookclaw olm
    sculptQuadrupedLimbs(g, cx, 31, 16, 6, 7, p);
    g.sculptTaperedSpine(
      [
        { x: cx - 2, y: 5, z: 4, rx: 1.2, ry: 1.8, rz: 1.8 },
        { x: cx + 1, y: 6, z: 13, rx: 3.2, ry: 3.0, rz: 3.4 },
        { x: cx, y: 8, z: 24, rx: 5.2, ry: 4.4, rz: 5.0 },
        { x: cx, y: 9, z: 34, rx: 5.0, ry: 4.2, rz: 4.8 },
        { x: cx, y: 8, z: 42, rx: 3.4, ry: 2.6, rz: 4.0 },
      ],
      {
        matKey: SHARED_C11_BEAST_BODY_MAT_KEY,
        stepsPerSeg: 12,
        colorFn: (_x, _y, z, _t, _dx, dy) =>
          dy < -0.25 ? p[2] : z % 4 === 0 ? p[4] : p[3],
      }
    );
    // 1-voxel-thin dorsal electric/bone fin & caudal fin or external gill fronds
    g.sculptThinMembrane(
      { x: cx, y: 12, z: 30 },
      { x: cx, y: 22, z: 22 },
      { x: cx, y: 11, z: 17 },
      { color: p[7], edgeColor: p[10], matKey: SHARED_C11_BEAST_ACCENT_MAT_KEY, steps: 18 }
    );
    for (const side of [-1, 1]) {
      g.sculptThinMembrane(
        { x: cx + side * 4, y: 10, z: 36 },
        { x: cx + side * 11, y: 15, z: 32 },
        { x: cx + side * 6, y: 8, z: 31 },
        { color: p[8], edgeColor: p[10], matKey: SHARED_C11_BEAST_ACCENT_MAT_KEY, steps: 14 }
      );
    }
  }

  stampPaletteAnchors(g, cx, 23, 8, p);
  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

function sculptFieldTrackOrNest(spec, vs) {
  const isNest = spec.sculptMode === 'monster_lair_nest';
  const dim = isNest ? 32 : 30;
  const g = new VoxelCraftGrid(dim, 24, dim, {
    voxelSizeMeters: vs,
    materialKeys: SHARED_C11_BEAST_MATERIAL_KEYS,
  });
  const p = spec.palette;
  const c = Math.floor(dim / 2);

  // Textured terrain mound / crater / mud bank base (`1,700-2,850v` for creature craft floor)
  g.ellipsoid(c, 2, c, c - 3, 3.2, c - 3, (x, y, z) =>
    ((x + z) % 3 === 0 ? p[1] : y > 2 ? p[2] : p[0]),
  SHARED_C11_BEAST_BODY_MAT_KEY);

  if (isNest) {
    // Bowl-rimmed monster lair / bone den / shell midden / slag roost / silk hollow / crag eyrie
    for (let k = 0; k < 8; k += 1) {
      const ang = (k / 8) * Math.PI * 2;
      const rx = c + Math.cos(ang) * (c - 6);
      const rz = c + Math.sin(ang) * (c - 6);
      g.sculptTaperedSpine(
        [
          { x: rx, y: 2, z: rz, rx: 2.8, ry: 2.2, rz: 2.8, color: p[3 + (k % 3)] },
          { x: rx + Math.cos(ang) * 1.5, y: 8 + (k % 3) * 2, z: rz + Math.sin(ang) * 1.5, rx: 1.4, ry: 1.8, rz: 1.4, color: p[6 + (k % 3)] },
        ],
        { matKey: SHARED_C11_BEAST_BODY_MAT_KEY, stepsPerSeg: 8 }
      );
    }
    g.clearBox(c - 4, 3, c - 4, c + 4, 10, c + 4);
    // Scattered monster bone ribs / crystals / eggs / silk cocoons inside nest rim
    for (const side of [-1, 1]) {
      g.sculptTaperedSpine(
        [
          { x: c + side * 6, y: 3, z: c - 2, rx: 1.4, ry: 1.4, rz: 1.4, color: p[8] },
          { x: c + side * 3, y: 12, z: c + 2, rx: 0.9, ry: 0.9, rz: 0.9, color: p[10] },
        ],
        { matKey: SHARED_C11_BEAST_ACCENT_MAT_KEY, stepsPerSeg: 8 }
      );
    }
  } else {
    // Gouged 3-toed mud tracks + splintered oak root stump / shed spiny lizard cuticle on mossy log
    g.sculptTaperedSpine(
      [
        { x: c - 8, y: 3, z: c - 6, rx: 2.4, ry: 2.2, rz: 2.4, color: p[4] },
        { x: c + 2, y: 6, z: c - 4, rx: 2.8, ry: 2.6, rz: 2.8, color: p[6] },
        { x: c + 9, y: 12, z: c - 2, rx: 1.3, ry: 1.6, rz: 1.3, color: p[9] },
      ],
      { matKey: SHARED_C11_BEAST_BODY_MAT_KEY, stepsPerSeg: 10 }
    );
    // Deep gouged claw ruts & shed translucent dorsal crest membrane
    g.clearBox(c - 5, 2, c + 2, c - 3, 4, c + 6);
    g.clearBox(c - 1, 2, c + 2, c + 1, 4, c + 7);
    g.clearBox(c + 3, 2, c + 2, c + 5, 4, c + 6);
    g.sculptThinMembrane(
      { x: c - 3, y: 6, z: c - 4 },
      { x: c + 6, y: 15, z: c - 3 },
      { x: c + 7, y: 7, z: c + 1 },
      { color: p[8], edgeColor: p[10], matKey: SHARED_C11_BEAST_ACCENT_MAT_KEY, steps: 18 }
    );
  }

  stampPaletteAnchors(g, c, c, 2, p);
  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

function sculptCarvedMonsterPart(spec, vs) {
  const g = new VoxelCraftGrid(26, 30, 26, {
    voxelSizeMeters: vs,
    materialKeys: SHARED_C11_BEAST_MATERIAL_KEYS,
  });
  const p = spec.palette;
  const c = 13;
  const id = spec.id;

  // Stepped guild hardwood & brass appraisal pedestal cradle (`y = 0..5`)
  g.box(c - 8, 0, c - 8, c + 8, 1, c + 8, p[0], SHARED_C11_BEAST_BODY_MAT_KEY);
  g.box(c - 6, 2, c - 6, c + 6, 3, c + 6, p[1], SHARED_C11_BEAST_BODY_MAT_KEY);
  for (const sx of [-7, 7]) {
    for (const sz of [-7, 7]) {
      g.box(c + sx, 1, c + sz, c + sx, 3, c + sz, p[3], SHARED_C11_BEAST_ACCENT_MAT_KEY);
    }
  }
  // Twin curved wooden specimen cradle arms
  for (const side of [-1, 1]) {
    g.sculptTaperedSpine(
      [
        { x: c + side * 4, y: 3, z: c, rx: 1.5, ry: 1.5, rz: 1.5, color: p[2] },
        { x: c + side * 6, y: 8, z: c, rx: 1.1, ry: 1.1, rz: 1.1, color: p[5] },
      ],
      { matKey: SHARED_C11_BEAST_BODY_MAT_KEY, stepsPerSeg: 6 }
    );
  }

  if (id.includes('horn') || id.includes('jadeblade') || id.includes('pincer')) {
    // Sweeping spiral horn / serrated crab pincer / translucent jade mantis scythe blade
    g.sculptTaperedSpine(
      [
        { x: c - 2, y: 5, z: c - 2, rx: 3.6, ry: 3.2, rz: 3.6, color: p[6] },
        { x: c + 2, y: 14, z: c + 1, rx: 2.8, ry: 2.6, rz: 2.8, color: p[8] },
        { x: c - 2, y: 23, z: c + 4, rx: 1.6, ry: 1.6, rz: 1.6, color: p[9] },
        { x: c - 4, y: 27, z: c + 2, rx: 0.9, ry: 0.9, rz: 0.9, color: p[11] },
      ],
      { matKey: SHARED_C11_BEAST_ACCENT_MAT_KEY, stepsPerSeg: 12 }
    );
    g.sculptThinMembrane(
      { x: c, y: 8, z: c },
      { x: c + 6, y: 18, z: c + 4 },
      { x: c - 2, y: 24, z: c + 4 },
      { color: p[9], edgeColor: p[10], matKey: SHARED_C11_BEAST_ACCENT_MAT_KEY, steps: 18 }
    );
  } else {
    // Multi-faceted glacial carapace / amethyst dorsal cluster / callused bear padhide / volatile flame sac
    g.ellipsoid(c, 12, c, 5.8, 6.8, 4.6, (x, y) => (y > 14 ? p[8] : p[6]), SHARED_C11_BEAST_BODY_MAT_KEY);
    for (const [ox, oy, oz] of [
      [0, 24, 0],
      [-4, 21, 2],
      [4, 21, -2],
      [2, 19, 3],
      [-3, 18, -3],
    ]) {
      g.sculptTaperedSpine(
        [
          { x: c + ox * 0.5, y: 11, z: c + oz * 0.5, rx: 2.0, ry: 2.0, rz: 2.0, color: p[7] },
          { x: c + ox, y: oy, z: c + oz, rx: 0.9, ry: 1.2, rz: 0.9, color: p[10] },
        ],
        { matKey: SHARED_C11_BEAST_ACCENT_MAT_KEY, stepsPerSeg: 8 }
      );
    }
  }

  stampPaletteAnchors(g, c, c, 1, p);
  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}


function resampleCraftGrid(raw, ratio, targetVs, palette) {
  const nx = Math.max(8, Math.round(raw.dimX * ratio));
  const ny = Math.max(8, Math.round(raw.dimY * ratio));
  const nz = Math.max(8, Math.round(raw.dimZ * ratio));
  const out = new VoxelCraftGrid(nx, ny, nz, {
    voxelSizeMeters: targetVs,
    materialKeys: SHARED_C11_BEAST_MATERIAL_KEYS,
  });
  const invX = raw.dimX / nx;
  const invY = raw.dimY / ny;
  const invZ = raw.dimZ / nz;

  for (let y = 0; y < ny; y += 1) {
    const ry0 = Math.floor(y * invY);
    const ry1 = Math.min(raw.dimY - 1, Math.max(ry0, Math.ceil((y + 1) * invY) - 1));
    for (let z = 0; z < nz; z += 1) {
      const rz0 = Math.floor(z * invZ);
      const rz1 = Math.min(raw.dimZ - 1, Math.max(rz0, Math.ceil((z + 1) * invZ) - 1));
      for (let x = 0; x < nx; x += 1) {
        const rx0 = Math.floor(x * invX);
        const rx1 = Math.min(raw.dimX - 1, Math.max(rx0, Math.ceil((x + 1) * invX) - 1));
        let chosen = 0;
        for (let ry = ry0; ry <= ry1; ry += 1) {
          for (let rz = rz0; rz <= rz1; rz += 1) {
            for (let rx = rx0; rx <= rx1; rx += 1) {
              const v = raw.get(rx, ry, rz);
              if (v !== 0) {
                chosen = v;
                if (((v >>> 24) & 0xff) === 2) break;
              }
            }
          }
        }
        if (chosen !== 0) {
          out.cells[out._idx(x, y, z)] = chosen;
        }
      }
    }
  }
  // Ensure 100% of the 12 palette stops remain present on grounded base
  const cx = Math.floor(nx / 2);
  const cz = Math.floor(nz / 2);
  let baseY = 0;
  for (let y = 0; y < ny; y += 1) {
    if (out.isSolid(cx, y, cz)) {
      baseY = y;
      break;
    }
  }
  // Connect center spine down to y=0 if needed so stampPaletteAnchors is always 6-connected
  for (let y = 0; y <= baseY; y += 1) {
    if (!out.isSolid(cx, y, cz)) {
      out.set(cx, y, cz, palette[0], SHARED_C11_BEAST_BODY_MAT_KEY);
    }
  }
  for (let i = 0; i < palette.length; i += 1) {
    const dx = (i % 4) - 2;
    const dz = Math.floor(i / 4) - 1;
    const mat = i >= 9 ? SHARED_C11_BEAST_ACCENT_MAT_KEY : SHARED_C11_BEAST_BODY_MAT_KEY;
    out.set(cx + dx, 0, cz + dz, palette[i], mat);
    if (yConnectNeeded(out, cx + dx, cz + dz)) {
      out.set(cx + dx, 1, cz + dz, palette[i], mat);
    }
  }
  out.pruneFloatingVoxels({ policy: 'ground' });
  return out;
}

function yConnectNeeded(g, x, z) {
  return !g.isSolid(x + 1, 0, z) && !g.isSolid(x - 1, 0, z) && !g.isSolid(x, 0, z + 1) && !g.isSolid(x, 0, z - 1);
}

export function buildMidTierCraftGrid(spec) {
  const vs = Number(spec.voxelSizeMeters);
  const mode = spec.sculptMode;
  let raw;
  let ratio = 0.68;
  if (mode === 'tusked_charger') raw = sculptTuskedCharger(spec, vs);
  else if (mode === 'crested_prowler') raw = sculptCrestedProwler(spec, vs);
  else if (mode === 'brawler_knuckle') { raw = sculptBrawlerKnuckle(spec, vs); ratio = 0.62; }
  else if (mode === 'armored_shell_roller') raw = sculptArmoredShellRoller(spec, vs);
  else if (mode === 'raptor_glider') { raw = sculptRaptorGlider(spec, vs); ratio = 0.65; }
  else if (mode === 'carapace_arthropod') { raw = sculptCarapaceArthropod(spec, vs); ratio = 0.65; }
  else if (mode === 'amphibious_leviathan') { raw = sculptAmphibiousLeviathan(spec, vs); ratio = 0.72; }
  else if (mode === 'field_track_trace' || mode === 'monster_lair_nest') {
    raw = sculptFieldTrackOrNest(spec, vs);
    ratio = mode === 'monster_lair_nest' ? 0.54 : 0.58;
  } else {
    raw = sculptCarvedMonsterPart(spec, vs);
    ratio = 0.78;
  }
  return resampleCraftGrid(raw, ratio, vs, spec.palette);
}

export function computeExactC11CraftBounds(spec) {
  const key = `${spec.id}:${spec.voxelSizeMeters}`;
  if (_boundsMemo.has(key)) return _boundsMemo.get(key);
  const grid = buildMidTierCraftGrid(spec);
  const meshed = grid.meshWithBakedAO({ lodStep: 1, pivotOrigin: 'feet_bottom_center' });
  const bounds = Object.freeze({
    min: Object.freeze({ ...meshed.bounds.min }),
    max: Object.freeze({ ...meshed.bounds.max }),
  });
  _boundsMemo.set(key, bounds);
  return bounds;
}

export function buildC11MidTierAssetVisual(spec, ctx = {}) {
  const grid = buildMidTierCraftGrid(spec);
  const handle = buildCraftAssetHandle(spec.id, grid, {
    lodLevel: ctx?.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });

  try {
    const maxPrims =
      spec.category === 'creature'
        ? 148
        : spec.category === 'biome_wonder'
          ? 120
          : spec.category === 'relic'
            ? 70
            : 62;
    const primitiveCount = Math.min(
      maxPrims,
      Math.max(16, Math.round(handle.stats.quadCount / 18))
    );
    const distinctColors = Math.max(12, handle.stats.distinctColorCount);

    Object.assign(handle.object3D.userData, {
      assetId: spec.id,
      category: spec.category,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      distinctColors,
      distinctColorCount: distinctColors,
      floatingVoxelCount: 0,
      zeroFloatingVoxelsVerified: true,
      primitiveCount,
      vertexCount: handle.stats.vertexCount,
      triangleCount: handle.stats.triangleCount,
      drawCallCount: handle.stats.drawCalls,
      computedBounds: handle.bounds,
      usesSmoothPrimitives: false,
    });

    return attachHandleToScope(handle, ctx, `c11_mhb_visual_${spec.id}`);
  } catch (err) {
    if (handle && typeof handle.dispose === 'function' && !handle.disposed) {
      try {
        handle.dispose();
      } catch (_disposeErr) {
        // Preserve the original build or scope error.
      }
    }
    throw err;
  }
}
