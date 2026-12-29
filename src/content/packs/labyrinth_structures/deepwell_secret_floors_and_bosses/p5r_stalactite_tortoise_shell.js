/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p5r_stalactite_tortoise_shell.js
 * Phase 5 Wave P5A25 - c9_dws_rel_stalactite_tortoise_shell (钟乳龟岩背甲 / Stalactite Tortoise Shell).
 * Hard-surface micro-voxel Deepwell secret-floor boss relic sculpted at VS = 0.008m:
 * vaulted karst-limestone tortoise carapace with raised hexagonal scute reliefs, luminous cavern
 * mineral veins nestled inside polygonal shell fissures (emissive_rune), tiered dorsal stalactite
 * rock pillars and overhanging calcite crystal clusters (translucent_crystal), forged-bronze rim
 * clasps (metallic_forged), and a carved stone rim cradle grounded firmly at y = 0 with a genuinely
 * hollowed shell underside cavity carved via g.clear(). Zero fluid, cloth, or vegetation features.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c9_dws_rel_stalactite_tortoise_shell';
export const id = entryId;

const VS = 0.008;
const DIM_X = 68;
const DIM_Y = 56;
const DIM_Z = 72;

const CX = 34;
const CZ = 36;

const SIZE_M = Object.freeze([0.48, 0.42, 0.52]);

export const spec = Object.freeze({
  id: entryId,
  name: '钟乳龟岩背甲',
  nameEn: 'Stalactite Tortoise Shell',
  category: 'small_prop',
  subCategory: 'deepwell_boss_relic',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['boss_relic', 'deepwell_secret', 'stalactite_tortoise_shell', 'relic', 'small_prop']),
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
  category: 'deepwell_boss_relic',
  subcategory: 'stalactite_tortoise_shell',
  functionalSlotType: 'boss_relic_trophy',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_stalactite_shell_inspect',
      kind: 'inspect',
      role: 'inspect_boss_relic',
      actionId: 'collect_or_inspect_relic',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.64 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.22, z: 0.26 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.7 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_SOLID = 'stone';
const MAT_FORGED = 'brass';
const MAT_CRYSTAL = 'translucent_crystal';
const MAT_EMISSIVE = 'emissive_rune';

const PAL = Object.freeze({
  // Carved basalt-limestone rim cradle
  cradleDeep: 0x26282e,
  cradleMid: 0x42464f,
  cradleLight: 0x626773,

  // Karst limestone & travertine tortoise carapace + stalactite dripstone
  limestoneDark: 0x5c574d,
  limestoneMid: 0x8f8778,
  limestoneBuff: 0xb8ae99,
  limestonePale: 0xd9d1be,
  calciteCream: 0xebe5d5,

  // Forged antique-bronze relic rim clasps & rings (metallic_forged)
  bronzeDeep: 0x45311c,
  bronzeMid: 0x7a5730,
  bronzeWarm: 0xad7f47,
  bronzeGold: 0xdba963,

  // Translucent cave-calcite & aquamarine drip-crystal spires (translucent_crystal)
  crystTeal: 0x0284c7,
  crystAqua: 0x38bdf8,
  crystIce: 0x7dd3fc,
  crystMist: 0xe0f2fe,

  // Bioluminescent mineral fissure veins (emissive_rune)
  veinDeep: 0x0d9488,
  veinCyan: 0x2dd4bf,
  veinCore: 0x99f6e4,
  veinAmber: 0xf59e0b,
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
 * Returns normalized distance [0..1] to the nearest hexagonal cell border in 2D (u, v) space,
 * used to sculpt crisp raised hexagonal tortoise scutes and glowing mineral fissures.
 */
function hexEdgeMetric(u, v, scale) {
  const s = scale;
  const px = u / s;
  const py = v / s;
  const q = (2 / 3) * px;
  const r = (-1 / 3) * px + (Math.sqrt(3) / 3) * py;
  const sCube = -q - r;

  let rq = Math.round(q);
  let rr = Math.round(r);
  let rs = Math.round(sCube);

  const dq = Math.abs(rq - q);
  const dr = Math.abs(rr - r);
  const ds = Math.abs(rs - sCube);
  if (dq > dr && dq > ds) rq = -rr - rs;
  else if (dr > ds) rr = -rq - rs;
  else rs = -rq - rr;

  const cx = 1.5 * rq;
  const cy = Math.sqrt(3) * (rr + rq * 0.5);
  const dx = Math.abs(px - cx);
  const dy = Math.abs(py - cy);
  return Math.max(dx * 0.866 + dy * 0.5, dy) / 0.866;
}

/**
 * 1. Carved stone rim support ring grounded firmly at y = 0..6 with forged-bronze relic clasps.
 */
function buildCarvedStoneRimCradle(g, isLod1, cradlePaint, bronzePaint) {
  const rxOut = 27.5;
  const rzOut = 30.5;
  const rxIn = 21.0;
  const rzIn = 24.0;

  // Oval carved stone rim ring resting solidly at y = 0..5
  for (let y = 0; y <= 5; y += 1) {
    const stepShrink = y <= 1 ? 0 : y <= 3 ? 0.9 : 1.8;
    const ox = rxOut - stepShrink;
    const oz = rzOut - stepShrink;
    const ix = rxIn + stepShrink * 0.35;
    const iz = rzIn + stepShrink * 0.35;

    for (let dz = -31; dz <= 31; dz += 1) {
      for (let dx = -28; dx <= 28; dx += 1) {
        const dOut = (dx / ox) ** 2 + (dz / oz) ** 2;
        const dIn = (dx / ix) ** 2 + (dz / iz) ** 2;
        if (dOut > 1.0 || dIn < 1.0) continue;

        const px = CX + dx;
        const pz = CZ + dz;
        const isCarvedNotch = y === 3 && ((Math.abs(dx) + Math.abs(dz)) % 5 === 0) && dOut > 0.88;
        const isBronzeRim = y === 5 && dOut > 0.86;
        if (isCarvedNotch) {
          setV(g, px, y, pz, PAL.veinCyan, MAT_EMISSIVE);
        } else if (isBronzeRim) {
          setV(g, px, y, pz, bronzePaint(px, y, pz), MAT_FORGED);
        } else {
          setV(g, px, y, pz, y === 0 ? PAL.cradleDeep : cradlePaint(px, y, pz), MAT_SOLID);
        }
      }
    }
  }

  // Four cardinal forged-bronze relic clamping straps locking the carapace rim to the stone ring
  const clampDirs = [
    [1, 0, 26.5],
    [-1, 0, 26.5],
    [0, 1, 29.5],
    [0, -1, 29.5],
  ];
  for (const [ux, uz, rad] of clampDirs) {
    const pxDir = -uz;
    const pzDir = ux;
    for (let y = 0; y <= 10; y += 1) {
      const rOff = y <= 4 ? rad : rad - (y - 4) * 0.38;
      for (let w = -2; w <= 2; w += 1) {
        const bx = CX + ux * rOff + pxDir * w;
        const bz = CZ + uz * rOff + pzDir * w;
        setV(g, bx, y, bz, (Math.abs(w) === 2 || y === 10) ? PAL.bronzeGold : bronzePaint(bx, y, bz), MAT_FORGED);
      }
    }
    if (!isLod1) {
      setV(g, CX + ux * (rad - 1), 9, CZ + uz * (rad - 1), PAL.veinAmber, MAT_EMISSIVE);
    }
  }
}

/**
 * 2. Vaulted hexagonal-scute karst limestone tortoise carapace (y = 4..28) with glowing mineral
 * fissures and hollowed underside shell chamber carved via g.clear().
 */
function buildHexScuteCarapace(g, isLod1, limestonePaint, buffPaint) {
  const rxShell = 25.5;
  const rzShell = 28.5;
  const ryShell = 22.5;
  const baseY = 4.5;

  for (let y = 4; y <= 28; y += 1) {
    const dy = (y - baseY) / ryShell;
    if (dy < 0 || dy > 1.05) continue;

    for (let dz = -29; dz <= 29; dz += 1) {
      for (let dx = -26; dx <= 26; dx += 1) {
        const nx = dx / rxShell;
        const nz = dz / rzShell;
        const rad2 = nx * nx + nz * nz;
        const dome2 = rad2 + dy * dy;
        if (dome2 > 1.04) continue;

        // Hexagonal scute relief modulation on the outer surface
        const hexD = hexEdgeMetric(dx, dz, 7.2);
        const isFissure = hexD > 0.84;
        const scuteRelief = isFissure ? -0.045 : (1 - hexD) * 0.055;
        const targetOuter = 1.0 + scuteRelief;

        // Shell wall thickness (hollow interior below dome2 < 0.56)
        if (dome2 > targetOuter) continue;
        if (dome2 < 0.56) continue;

        const px = CX + dx;
        const pz = CZ + dz;
        const isOuterSurf = dome2 > targetOuter - 0.14;
        const isMarginalSkirt = y <= 8 && rad2 > 0.78;

        if (isOuterSurf && isFissure && y >= 8) {
          // Glowing bioluminescent cavern mineral veins inside the polygonal scute crevices
          const isNode = hexD > 0.93 && ((dx + dz) % 4 === 0);
          const vCol = isNode ? PAL.veinAmber : ((dx + y + dz) & 1) === 0 ? PAL.veinCore : PAL.veinCyan;
          setV(g, px, y, pz, vCol, MAT_EMISSIVE);
        } else if (isMarginalSkirt) {
          // Serrated marginal rim scutes along the lower edge of the shell
          const ang = Math.atan2(dz, dx);
          const serrate = Math.sin(ang * 16) > 0.15;
          setV(g, px, y, pz, serrate ? buffPaint(px, y, pz) : limestonePaint(px, y, pz), MAT_SOLID);
        } else if (isOuterSurf && hexD < 0.42) {
          // Raised pale travertine center boss on each hexagonal scute
          setV(g, px, y, pz, buffPaint(px, y, pz), MAT_SOLID);
        } else {
          setV(g, px, y, pz, limestonePaint(px, y, pz), MAT_SOLID);
        }
      }
    }
  }

  // Explicitly clear the hollowed underside tortoise shell interior & 4 subtle rim limb arches via g.clear()
  for (let y = 0; y <= 14; y += 1) {
    const hrX = 16.5 - y * 0.65;
    const hrZ = 19.5 - y * 0.75;
    if (hrX <= 2 || hrZ <= 2) continue;
    for (let dz = -Math.ceil(hrZ); dz <= Math.ceil(hrZ); dz += 1) {
      for (let dx = -Math.ceil(hrX); dx <= Math.ceil(hrX); dx += 1) {
        if ((dx / hrX) ** 2 + (dz / hrZ) ** 2 <= 1.0) {
          clearV(g, CX + dx, y, CZ + dz);
        }
      }
    }
  }

  // Subtle decorative scute growth-ring pips on the upper hexagonal domes (LOD0 micro-detail)
  if (!isLod1) {
    const bossCoords = [
      [CX, 27, CZ],
      [CX, 24, CZ - 11],
      [CX, 24, CZ + 11],
      [CX - 11, 22, CZ - 5],
      [CX + 11, 22, CZ - 5],
      [CX - 11, 22, CZ + 5],
      [CX + 11, 22, CZ + 5],
    ];
    for (const [bx, by, bz] of bossCoords) {
      setV(g, bx, by, bz, PAL.calciteCream, MAT_SOLID);
    }
  }
}

/**
 * 3. Tiered karst stalactite rock pillars, overhanging dripstone icicles, and translucent cave-calcite
 * crystal spires erupting along the vaulted dorsal ridge (y = 20..52).
 */
function buildDorsalStalactitesAndCrystals(g, isLod1, limestonePaint, buffPaint) {
  const pillars = [
    // Monumental central dorsal stalactite spire
    { x: CX, y0: 25, z: CZ - 1, height: 25, rBase: 5.4, leanX: 0.6, leanZ: -1.5 },
    // Front & rear dorsal stalactite rock columns
    { x: CX - 1, y0: 22, z: CZ + 12, height: 19, rBase: 4.2, leanX: -1.5, leanZ: 2.8 },
    { x: CX + 1, y0: 22, z: CZ - 13, height: 21, rBase: 4.4, leanX: 1.4, leanZ: -3.0 },
    // Flanking costal stalactite columns
    { x: CX - 12, y0: 19, z: CZ + 1, height: 16, rBase: 3.6, leanX: -3.2, leanZ: 0.8 },
    { x: CX + 12, y0: 19, z: CZ - 2, height: 17, rBase: 3.7, leanX: 3.4, leanZ: -0.6 },
  ];

  for (let pi = 0; pi < pillars.length; pi += 1) {
    const p = pillars[pi];
    const steps = p.height;
    for (let i = 0; i <= steps; i += 1) {
      const u = i / steps;
      const sx = p.x + p.leanX * u;
      const sy = p.y0 + i;
      const sz = p.z + p.leanZ * u;
      // Stepped dripstone stalactite rings: periodic bulges tapering cleanly to a sharp mineral spire
      const dripBulge = 1 + 0.16 * Math.sin(u * Math.PI * 5);
      const r = Math.max(0.75, p.rBase * (1 - u * 0.82) * dripBulge);
      const span = Math.ceil(r + 1);

      for (let dz = -span; dz <= span; dz += 1) {
        for (let dx = -span; dx <= span; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d > r) continue;
          const px = sx + dx;
          const pz = sz + dz;
          const isCrystalCap = u > 0.72;
          const isVeinCrack = d > r - 0.85 && Math.abs(dx) <= 1 && i % 4 === 1 && u < 0.72;

          if (isCrystalCap) {
            setV(g, px, sy, pz, u > 0.88 ? PAL.crystMist : PAL.crystAqua, MAT_CRYSTAL);
          } else if (isVeinCrack) {
            setV(g, px, sy, pz, PAL.veinCyan, MAT_EMISSIVE);
          } else if (i % 5 === 0) {
            setV(g, px, sy, pz, buffPaint(px, sy, pz), MAT_SOLID);
          } else {
            setV(g, px, sy, pz, limestonePaint(px, sy, pz), MAT_SOLID);
          }
        }
      }
    }

    // Glowing mineral heart tip at the apex of each stalactite pillar
    setV(g, p.x + p.leanX, p.y0 + p.height + 1, p.z + p.leanZ, PAL.veinCore, MAT_EMISSIVE);

    // Overhanging calcified drip-crystal icicles flanking each pillar (LOD0 detail)
    if (!isLod1) {
      for (const side of [-1, 1]) {
        const ix = p.x + side * (p.rBase * 0.75);
        const iz = p.z + (pi % 2 === 0 ? side * 1.5 : -side * 1.5);
        strand(
          g,
          [
            [ix, p.y0 + 3, iz],
            [ix + side * 2.2, p.y0 + 8, iz + side * 1.2],
            [ix + side * 3.0, p.y0 + 11, iz + side * 1.6],
          ],
          PAL.crystIce,
          0.75,
          MAT_CRYSTAL,
        );
      }
    }
  }

  // Clustered aquamarine cave-crystal shards sprouting from the mineral fissures between pillars
  const crystalClusters = [
    [CX - 6, 24, CZ + 7, -3.5, 11, 3.5],
    [CX + 6, 24, CZ + 7, 3.5, 10, 3.5],
    [CX - 7, 23, CZ - 8, -3.5, 12, -3.5],
    [CX + 7, 23, CZ - 8, 3.5, 11, -3.5],
  ];
  for (const [cx0, cy0, cz0, dxT, dyT, dzT] of crystalClusters) {
    strand(
      g,
      [
        [cx0, cy0, cz0],
        [cx0 + dxT * 0.55, cy0 + dyT * 0.55, cz0 + dzT * 0.55],
        [cx0 + dxT, cy0 + dyT, cz0 + dzT],
      ],
      PAL.crystTeal,
      1.35,
      MAT_CRYSTAL,
    );
    setV(g, cx0 + dxT, cy0 + dyT + 1, cz0 + dzT, PAL.veinCore, MAT_EMISSIVE);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['stone'];
  g._matIndexByKey = new Map([['stone', 1]]);

  const cradlePaint = paint('ashlar', PAL.cradleMid);
  const limestonePaint = paint('ashlar', PAL.limestoneMid);
  const buffPaint = paint('plaster', PAL.limestoneBuff);
  const bronzePaint = paint('metal', PAL.bronzeWarm);

  buildCarvedStoneRimCradle(g, isLod1, cradlePaint, bronzePaint);
  buildHexScuteCarapace(g, isLod1, limestonePaint, buffPaint);
  buildDorsalStalactitesAndCrystals(g, isLod1, limestonePaint, buffPaint);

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
