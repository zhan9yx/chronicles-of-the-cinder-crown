/**
 * @file src/content/packs/wardrobe/signature_relics_and_garments/p5r_pioneer_iron_badge.js
 * Phase 5 Wave P5A29 - c9_sig_relic_pioneer_iron_badge (拓荒者锻铁徽章 / Pioneer Iron Badge).
 * Hard-surface micro-voxel signature frontier relic sculpted at VS = 0.005m:
 * an angled heavy forged-iron eight-pointed star badge (metallic_forged) with battle-scarred
 * steel gouges and notched rim nicks (carved via g.clear()), a riveted iron outer ring framing
 * an inlaid red-copper crossed pickaxes and compass-rose relief with a warm amber compass pivot
 * (emissive_rune), resting on a rugged weathered-oak stand grounded at y = 0 with a dark-crimson
 * lacquered inscribed plaque. Zero fluid, cloth, or vegetation features.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c9_sig_relic_pioneer_iron_badge';
export const id = entryId;

const VS = 0.005;
const DIM_X = 60;
const DIM_Y = 62;
const DIM_Z = 50;

const CX = 30;
const CZ = 25;

const SIZE_M = Object.freeze([0.24, 0.29, 0.19]);

export const spec = Object.freeze({
  id: entryId,
  name: '拓荒者锻铁徽章',
  nameEn: 'Pioneer Iron Badge',
  category: 'small_prop',
  subCategory: 'signature_relic_badge',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['signature_relic', 'badge', 'pioneer_iron_badge', 'relic', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'signature_relic',
  subcategory: 'pioneer_iron_badge',
  functionalSlotType: 'relic_display_stand',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_pioneer_badge_inspect',
      kind: 'inspect',
      role: 'inspect_signature_relic',
      actionId: 'equip_or_inspect_relic',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.44 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.16, z: 0.14 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.5 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_SOLID = 'timber';
const MAT_FORGED = 'forged_metal';
const MAT_EMISSIVE = 'emissive_rune';

const PAL = Object.freeze({
  // Rugged weathered oak display stand
  oakDeep: 0x3b2c1e,
  oakMid: 0x634c36,
  oakWeathered: 0x876e54,
  oakSilver: 0x9c8870,

  // Dark-crimson lacquered inscribed plaque & inner badge backing
  lacquerDeep: 0x4a0f12,
  lacquerMid: 0x73181d,
  lacquerBright: 0x942228,
  plaqueGoldText: 0xd9a84e,

  // Heavy forged iron, gunmetal rivets & battle-scar bright steel scratches (metallic_forged)
  ironDeep: 0x1e222b,
  ironMid: 0x3a404d,
  ironLight: 0x60697a,
  steelRivet: 0x9ba7ba,
  steelScar: 0xcbd5e1,

  // Burnished red-copper crossed pickaxes & compass relief (metallic_forged)
  copperDeep: 0x6b2f15,
  copperMid: 0xb5562b,
  copperBright: 0xe07b48,
  copperSpec: 0xffb382,

  // Warm frontier-amber compass heart & north-star inlay (emissive_rune)
  amberDeep: 0xd97706,
  amberBright: 0xfbbf24,
  amberCore: 0xfef3c7,
});

function setV(g, x, y, z, colorHex, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, colorHex, mat);
}

function clearV(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.clear(ix, iy, iz);
}

/**
 * 1. Rugged weathered-oak display plinth (y = 0..9) with iron corner straps,
 * hollowed underside arch (g.clear()), dark-crimson lacquered inscribed plaque, and rear prop.
 */
function buildWeatheredOakStand(g, isLod1, oakPaint, ironPaint) {
  // Chunky hewn weathered-oak plinth grounded solidly on y = 0..8
  for (let y = 0; y <= 8; y += 1) {
    const hwX = y <= 2 ? 22 : y <= 6 ? 20 : 19;
    const hwZ = y <= 2 ? 15 : y <= 6 ? 13 : 12;
    for (let dz = -hwZ; dz <= hwZ; dz += 1) {
      for (let dx = -hwX; dx <= hwX; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > hwX + hwZ - 3) continue;
        const px = CX + dx;
        const pz = CZ + dz;
        const isCornerIron = Math.abs(dx) >= hwX - 2 && Math.abs(dz) >= hwZ - 2;
        if (isCornerIron) {
          setV(g, px, y, pz, y === 0 ? PAL.ironDeep : ironPaint(px, y, pz), MAT_FORGED);
        } else {
          setV(g, px, y, pz, y === 0 ? PAL.oakDeep : oakPaint(px, y, pz), MAT_SOLID);
        }
      }
    }
  }

  // Hollow underside arch along Z via g.clear() so the stand rests on twin sturdy oak-and-iron feet
  for (let y = 0; y <= 2; y += 1) {
    const hw = 7 - y * 2;
    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        clearV(g, CX + dx, y, CZ + dz);
      }
    }
  }

  // Dark-crimson lacquered inscribed plaque mounted on the front bevel (+Z, x = CX - 9..+9, y = 2..7)
  for (let y = 2; y <= 7; y += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      const px = CX + dx;
      const pz = CZ + 14;
      const isFrame = Math.abs(dx) === 9 || y === 2 || y === 7;
      const isCornerTack = Math.abs(dx) === 8 && (y === 3 || y === 6);
      // Stylized carved pioneer inscription dashes across two lines (y=4 and y=5)
      const isLetter =
        !isFrame &&
        ((y === 5 && Math.abs(dx) <= 6 && (dx + 10) % 3 !== 0) ||
          (!isLod1 && y === 4 && Math.abs(dx) <= 4 && (dx + 10) % 2 === 0));

      if (isCornerTack) {
        setV(g, px, y, pz, PAL.steelRivet, MAT_FORGED);
      } else if (isFrame) {
        setV(g, px, y, pz, ironPaint(px, y, pz), MAT_FORGED);
      } else if (isLetter) {
        setV(g, px, y, pz, PAL.plaqueGoldText, MAT_FORGED);
      } else {
        setV(g, px, y, pz, y === 6 ? PAL.lacquerBright : PAL.lacquerMid, MAT_SOLID);
      }
    }
  }

  // Twin rugged forged-iron U-hooks cradling the lower rays of the angled badge
  for (const sx of [-8, 8]) {
    strand(
      g,
      [
        [CX + sx, 8, CZ + 2],
        [CX + sx, 10, CZ + 8],
        [CX + sx, 14, CZ + 9],
      ],
      ironPaint,
      1.15,
      MAT_FORGED,
    );
  }

  // Rear angled oak & iron-strapped easel prop strut supporting the back of the star badge
  strand(
    g,
    [
      [CX, 8, CZ - 10],
      [CX, 19, CZ - 6],
      [CX, 30, CZ - 3],
    ],
    oakPaint,
    2.0,
    MAT_SOLID,
  );
  for (let dx = -3; dx <= 3; dx += 1) {
    setV(g, CX + dx, 18, CZ - 6, ironPaint(CX + dx, 18, CZ - 6), MAT_FORGED);
    setV(g, CX + dx, 19, CZ - 6, PAL.steelRivet, MAT_FORGED);
  }
}

/**
 * 2. Angled heavy forged-iron eight-pointed star badge (y = 10..56) with riveted outer ring,
 * battle-scar scratches & edge nicks (g.clear()), inlaid red-copper crossed pickaxes & compass rose.
 */
function buildPioneerStarBadge(g, isLod1, ironPaint, copperPaint) {
  const medCy = 31.5;
  const medCz = CZ + 2.2;
  const tiltRad = -0.24; // Tilted ~14 degrees backward on the rugged oak stand
  const cosT = Math.cos(tiltRad);
  const sinT = Math.sin(tiltRad);

  const toWorld = (lx, ly, lz) => [
    CX + lx,
    medCy + ly * cosT - lz * sinT,
    medCz + ly * sinT + lz * cosT,
  ];

  // Eight-pointed star radius boundary: 4 primary cardinal points (r=22.5) + 4 diagonal points (r=18.0)
  function starMaxR(ang) {
    const c4 = Math.abs(Math.cos(ang * 2)); // 1 at 0, 90, 180, 270; 0 at 45, 135...
    const c8 = Math.pow(Math.abs(Math.cos(ang * 4)), 1.5); // 1 at all 8 star tips, 0 in valleys
    const tipPeak = 17.8 + c4 * 4.6;
    return 12.6 + (tipPeak - 12.6) * c8;
  }

  // 1. Heavy forged-iron eight-pointed star body, riveted outer collar, and dark-crimson inner medallion
  for (let lz = -2; lz <= 3; lz += 1) {
    for (let ly = -23; ly <= 23; ly += 1) {
      for (let lx = -23; lx <= 23; lx += 1) {
        const r = Math.hypot(lx, ly);
        const ang = Math.atan2(ly, lx);
        const maxR = starMaxR(ang);
        if (r > maxR) continue;

        const isRivetRing = r >= 11.2 && r <= 14.4;
        const isInnerWell = r < 11.2;
        // Raised bevelled profile: star rays taper toward tips; rivet ring protrudes to lz=3
        if (!isRivetRing && lz > 2) continue;
        if (isInnerWell && lz > 1) continue;
        if (!isRivetRing && !isInnerWell && r > maxR - 2.2 && Math.abs(lz) > 1) continue;

        const [wx, wy, wz] = toWorld(lx, ly, lz);

        if (lz <= -1) {
          setV(g, wx, wy, wz, PAL.ironDeep, MAT_FORGED);
        } else if (isInnerWell) {
          // Deep dark-crimson recessed lacquer field behind the copper pickaxes & compass
          setV(g, wx, wy, wz, r < 6.0 ? PAL.lacquerDeep : PAL.lacquerMid, MAT_SOLID);
        } else if (isRivetRing) {
          // Heavy riveted iron collar ring with 8 proud steel studs
          const rivetAlign = Math.abs(Math.cos(ang * 4));
          const isRivetStud = lz === 3 && Math.abs(r - 12.8) < 0.9 && rivetAlign > 0.94;
          const isRimLip = r < 11.9 || r > 13.7;
          if (isRivetStud) {
            setV(g, wx, wy, wz, PAL.steelScar, MAT_FORGED);
          } else if (isRimLip) {
            setV(g, wx, wy, wz, PAL.ironLight, MAT_FORGED);
          } else {
            setV(g, wx, wy, wz, ironPaint(wx, wy, wz), MAT_FORGED);
          }
        } else {
          // Bevelled 8-pointed forged-iron star rays with battle-scar diagonal steel scratches
          const onRaySpine = Math.abs(Math.sin(ang * 4)) < 0.08 && lz >= 1;
          const isBattleScar =
            !isLod1 &&
            lz >= 1 &&
            ((Math.abs((lx - ly * 0.7) - 9) < 0.75 && ly > 2 && ly < 14) ||
              (Math.abs((lx + ly * 0.6) + 11) < 0.75 && ly > -12 && ly < -1));

          if (isBattleScar) {
            setV(g, wx, wy, wz, PAL.steelScar, MAT_FORGED);
          } else if (onRaySpine) {
            setV(g, wx, wy, wz, PAL.steelRivet, MAT_FORGED);
          } else {
            setV(g, wx, wy, wz, ironPaint(wx, wy, wz), MAT_FORGED);
          }
        }
      }
    }
  }

  // Carve authentic battle-damaged edge notches into the upper-right and lower-left star rays via g.clear()
  for (const [nx, ny] of [
    [12, 13],
    [13, 12],
    [-16, -2],
    [-17, -2],
  ]) {
    for (let lz = -2; lz <= 3; lz += 1) {
      const [wx, wy, wz] = toWorld(nx, ny, lz);
      clearV(g, wx, wy, wz);
    }
  }

  // 2. High-relief inlaid red-copper Crossed Mining Pickaxes (赤铜交叉矿镐) at +/-45 degrees (lz = 2..3)
  for (const dir of [-1, 1]) {
    // Pickaxe handle shaft running diagonally from bottom-corner to top-opposite corner
    for (let t = -9; t <= 9; t += 1) {
      const lx = t * dir * 0.72;
      const ly = t * 0.72;
      for (let lz = 2; lz <= 3; lz += 1) {
        const [wx, wy, wz] = toWorld(lx, ly, lz);
        setV(g, wx, wy, wz, lz === 3 ? PAL.copperBright : copperPaint(wx, wy, wz), MAT_FORGED);
      }
    }
    // Curved double-ended copper mining pick head at the upper end of each shaft (t = 7.5)
    const hx = 6.2 * dir;
    const hy = 6.2;
    for (let p = -5; p <= 5; p += 1) {
      const curveBack = -Math.abs(p) * 0.28;
      const px = hx + p * 0.72 + curveBack * dir;
      const py = hy - p * dir * 0.72 + curveBack;
      const [wx, wy, wz] = toWorld(px, py, 3);
      setV(g, wx, wy, wz, Math.abs(p) >= 4 ? PAL.copperSpec : PAL.copperBright, MAT_FORGED);
      const [wx2, wy2, wz2] = toWorld(px, py, 2);
      setV(g, wx2, wy2, wz2, PAL.copperDeep, MAT_FORGED);
    }
  }

  // 3. Central 4-pointed Compass Rose (罗盘浮雕) superimposed at the hub with warm amber pivot (lz = 3..4)
  for (let d = -7; d <= 7; d += 1) {
    const isTip = Math.abs(d) >= 5;
    const [nx, ny, nz] = toWorld(0, d, 3);
    const [ex, ey, ez] = toWorld(d, 0, 3);
    setV(g, nx, ny, nz, d > 0 ? PAL.steelScar : PAL.copperSpec, MAT_FORGED);
    setV(g, ex, ey, ez, isTip ? PAL.copperSpec : PAL.copperBright, MAT_FORGED);
  }
  // Glowing amber-gold pioneer compass fulcrum jewel & north-star pip
  const [cx0, cy0, cz0] = toWorld(0, 0, 4);
  setV(g, cx0, cy0, cz0, PAL.amberCore, MAT_EMISSIVE);
  for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const [px, py, pz] = toWorld(ox, oy, 3);
    setV(g, px, py, pz, PAL.amberBright, MAT_EMISSIVE);
  }
  const [ntx, nty, ntz] = toWorld(0, 13, 3);
  setV(g, ntx, nty, ntz, PAL.amberDeep, MAT_EMISSIVE);

  // 4. Rugged hollowed forged-iron hanging shackle loop at the top star apex (local ly = 21..27)
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r <= 3.3 && r >= 1.8) {
        for (let lz = -1; lz <= 1; lz += 1) {
          const [wx, wy, wz] = toWorld(dx, 24 + dy, lz);
          setV(g, wx, wy, wz, r > 2.6 ? PAL.steelRivet : ironPaint(wx, wy, wz), MAT_FORGED);
        }
      } else if (r < 1.7) {
        for (let lz = -2; lz <= 2; lz += 1) {
          const [wx, wy, wz] = toWorld(dx, 24 + dy, lz);
          clearV(g, wx, wy, wz);
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const oakPaint = paint('timber', PAL.oakMid);
  const ironPaint = paint('metal', PAL.ironMid);
  const copperPaint = paint('metal', PAL.copperMid);

  buildWeatheredOakStand(g, isLod1, oakPaint, ironPaint);
  buildPioneerStarBadge(g, isLod1, ironPaint, copperPaint);

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');

  return finish(resolvedId, g, ctx, {
    spec,
    atomicSpec,
    furnishingMeta,
    kineticParts,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
});
