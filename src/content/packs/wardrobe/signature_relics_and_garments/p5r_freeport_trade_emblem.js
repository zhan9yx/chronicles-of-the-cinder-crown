/**
 * @file src/content/packs/wardrobe/signature_relics_and_garments/p5r_freeport_trade_emblem.js
 * Phase 5 Wave P5A28 - c9_sig_relic_freeport_trade_emblem (自由港商会徽章 / Freeport Trade Emblem).
 * Hard-surface micro-voxel signature maritime-guild relic sculpted at VS = 0.005m:
 * an angled octagonal ocean-blue cloisonne enamel medallion (glazed_ceramic) framed by a riveted
 * anchor-and-gear forged-gold bezel (metallic_forged), embossed with a high-relief golden ship's
 * helm wheel and balanced merchant scales with subtle guild starlight inlays (emissive_rune),
 * topped by a brass clasp bail and genuinely hollowed miniature seal ring (carved via g.clear()),
 * resting on a dark-walnut & brass-inlaid easel stand grounded firmly at y = 0.
 * Zero fluid, cloth, or vegetation features.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c9_sig_relic_freeport_trade_emblem';
export const id = entryId;

const VS = 0.005;
const DIM_X = 60;
const DIM_Y = 64;
const DIM_Z = 50;

const CX = 30;
const CZ = 25;

const SIZE_M = Object.freeze([0.24, 0.3, 0.2]);

export const spec = Object.freeze({
  id: entryId,
  name: '自由港商会徽章',
  nameEn: 'Freeport Trade Emblem',
  category: 'small_prop',
  subCategory: 'signature_relic_emblem',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['signature_relic', 'emblem', 'freeport_trade_emblem', 'relic', 'small_prop']),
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
  subcategory: 'freeport_trade_emblem',
  functionalSlotType: 'relic_display_stand',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_freeport_emblem_inspect',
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
const MAT_GLAZE = 'glaze';
const MAT_FORGED = 'brass';
const MAT_EMISSIVE = 'emissive_rune';

const PAL = Object.freeze({
  // Dark-brown walnut display stand
  walnutDeep: 0x26140b,
  walnutMid: 0x452616,
  walnutWarm: 0x633922,
  walnutGrain: 0x7d4c30,

  // Ocean-blue cloisonne enamel field (glazed_ceramic)
  enamelNavy: 0x0b254a,
  enamelDeep: 0x133c73,
  enamelMid: 0x1b569c,
  enamelAzure: 0x2a76c7,
  enamelHighlight: 0x5ca4e6,

  // Forged antique brass & imperial gold emblem relief, gears, and clasp (metallic_forged)
  bronzeDeep: 0x4d3316,
  brassMid: 0x8c6326,
  goldMid: 0xc99636,
  goldBright: 0xebb94f,
  goldSpec: 0xffe494,

  // Subtle harbor-gold & azure-white guild seal highlights (emissive_rune)
  sealGold: 0xfbbf24,
  sealAzure: 0x38bdf8,
  sealWhite: 0xf0f9ff,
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

function octDist(dx, dy) {
  return Math.max(Math.abs(dx), Math.abs(dy), (Math.abs(dx) + Math.abs(dy)) * 0.7071);
}

/**
 * 1. Grounded dark-walnut & brass-inlaid easel display pedestal at y = 0..11,
 * with hollowed underside arch (g.clear()), front brass cradle hooks, and rear prop strut.
 */
function buildWalnutBrassStand(g, isLod1, walnutPaint, brassPaint, goldPaint) {
  // Stepped chamfered walnut base grounded solidly at y = 0..8
  for (let y = 0; y <= 8; y += 1) {
    const hwX = y <= 2 ? 22 : y <= 5 ? 20 : 18;
    const hwZ = y <= 2 ? 15 : y <= 5 ? 13 : 11;
    for (let dz = -hwZ; dz <= hwZ; dz += 1) {
      for (let dx = -hwX; dx <= hwX; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > hwX + hwZ - 4) continue;
        const px = CX + dx;
        const pz = CZ + dz;
        const isEdge = Math.abs(dx) >= hwX - 1 || Math.abs(dz) >= hwZ - 1;

        if (y === 6 && isEdge) {
          setV(g, px, y, pz, goldPaint(px, y, pz), MAT_FORGED);
        } else if (y === 0 && isEdge) {
          setV(g, px, y, pz, PAL.bronzeDeep, MAT_FORGED);
        } else {
          setV(g, px, y, pz, y === 0 ? PAL.walnutDeep : walnutPaint(px, y, pz), MAT_SOLID);
        }
      }
    }
  }

  // Hollow a neat underside arch along Z via g.clear() (keeps two wide walnut-and-brass feet grounded at y = 0)
  for (let y = 0; y <= 2; y += 1) {
    const hw = 7 - y * 2;
    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        clearV(g, CX + dx, y, CZ + dz);
      }
    }
  }

  // Front inlaid brass merchant guild nameplate strip on the +Z bevel
  for (let y = 3; y <= 5; y += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const isBorder = Math.abs(dx) === 7 || y === 3 || y === 5;
      setV(g, CX + dx, y, CZ + 13, isBorder ? PAL.goldBright : brassPaint(CX + dx, y, CZ + 13), MAT_FORGED);
    }
  }

  // Twin curved forged-brass easel cradle hooks holding the lower rim of the octagonal emblem (+Z front)
  for (const sx of [-9, 9]) {
    strand(
      g,
      [
        [CX + sx, 8, CZ + 2],
        [CX + sx, 10, CZ + 9],
        [CX + sx, 14, CZ + 10],
      ],
      goldPaint,
      1.1,
      MAT_FORGED,
    );
    if (!isLod1) {
      setV(g, CX + sx, 14, CZ + 11, PAL.goldSpec, MAT_FORGED);
    }
  }

  // Rear angled walnut-and-brass easel prop strut bracing the tilted back of the emblem (y = 8..31)
  strand(
    g,
    [
      [CX, 8, CZ - 10],
      [CX, 19, CZ - 6],
      [CX, 30, CZ - 3],
    ],
    walnutPaint,
    1.9,
    MAT_SOLID,
  );
  // Brass hinge collar on the easel prop
  for (let dx = -3; dx <= 3; dx += 1) {
    setV(g, CX + dx, 20, CZ - 6, brassPaint(CX + dx, 20, CZ - 6), MAT_FORGED);
    setV(g, CX + dx, 21, CZ - 6, PAL.goldBright, MAT_FORGED);
  }
}

/**
 * 2. Angled octagonal ocean-blue enamel & forged-gold maritime guild medallion (y = 10..50)
 * with riveted anchor-gear bezel, high-relief ship's helm wheel + balanced merchant scales,
 * top brass clasp bail, and hollowed miniature seal ring (g.clear()).
 */
function buildFreeportEmblemMedallion(g, isLod1, enamelPaint, brassPaint, goldPaint) {
  const medCy = 30.5;
  const medCz = CZ + 2.5;
  const tiltRad = -0.26; // Tilted ~15 degrees backward on the easel so the emblem face looks slightly upward
  const cosT = Math.cos(tiltRad);
  const sinT = Math.sin(tiltRad);

  const toWorld = (lx, ly, lz) => [
    CX + lx,
    medCy + ly * cosT - lz * sinT,
    medCz + ly * sinT + lz * cosT,
  ];

  // 1. Octagonal medallion body: riveted anchor-gear outer bezel (R = 16.5..20.4) + ocean-blue enamel disc (R < 16.5)
  for (let lz = -3; lz <= 3; lz += 1) {
    for (let ly = -22; ly <= 22; ly += 1) {
      for (let lx = -22; lx <= 22; lx += 1) {
        const od = octDist(lx, ly);
        const r = Math.hypot(lx, ly);
        const ang = Math.atan2(ly, lx);

        // 16 perimeter gear-tooth cogs along the outer octagonal rim
        const gearTooth = Math.cos(ang * 16) > 0.35 ? 1.45 : 0;
        const maxOct = 19.6 + gearTooth;
        if (od > maxOct) continue;

        // Tapered coin/medallion profile along Z: thicker rim, recessed enamel field, flat solid brass back
        const isOuterBezel = od >= 16.0;
        if (!isOuterBezel && lz > 1) continue;
        if (isOuterBezel && gearTooth > 0 && Math.abs(lz) > 1) continue;

        const [wx, wy, wz] = toWorld(lx, ly, lz);

        if (lz <= -2) {
          // Solid engraved antique-brass reverse plate
          setV(g, wx, wy, wz, brassPaint(wx, wy, wz), MAT_FORGED);
        } else if (isOuterBezel) {
          // Riveted forged-gold & antique-bronze anchor-gear outer frame
          const isOuterRim = od > 18.6;
          const isInnerFillet = od < 16.9 && lz >= 1;
          const isCornerRivet =
            !isLod1 &&
            lz === 3 &&
            Math.abs(od - 17.8) < 0.8 &&
            Math.abs(Math.sin(ang * 4)) > 0.92;
          const isCardinalPip =
            lz === 3 &&
            Math.abs(od - 17.8) < 0.9 &&
            (Math.abs(lx) <= 0.7 || Math.abs(ly) <= 0.7);

          if (isCardinalPip) {
            setV(g, wx, wy, wz, PAL.sealAzure, MAT_EMISSIVE);
          } else if (isCornerRivet || isInnerFillet) {
            setV(g, wx, wy, wz, PAL.goldSpec, MAT_FORGED);
          } else if (isOuterRim) {
            setV(g, wx, wy, wz, gearTooth > 0 ? PAL.goldBright : brassPaint(wx, wy, wz), MAT_FORGED);
          } else {
            setV(g, wx, wy, wz, goldPaint(wx, wy, wz), MAT_FORGED);
          }
        } else {
          // Deep ocean-blue cloisonne enamel field with subtle concentric wave guilloche
          const waveRing = !isLod1 && lz === 1 && Math.abs(Math.sin(r * 1.15)) > 0.92;
          const col = waveRing ? PAL.enamelHighlight : enamelPaint(wx, wy, wz);
          setV(g, wx, wy, wz, col, MAT_GLAZE);
        }
      }
    }
  }

  // 2. High-relief forged-gold Ship's Helm Wheel (舵轮) embossed on the front enamel face (lz = 2..3)
  for (let ly = -15; ly <= 15; ly += 1) {
    for (let lx = -15; lx <= 15; lx += 1) {
      const r = Math.hypot(lx, ly);
      const ang = Math.atan2(ly, lx);
      // Circular wheel rim (r = 10.6..12.2)
      const onHelmRim = r >= 10.5 && r <= 12.3;
      // 8 radiating helm spoke handles extending from r = 11.5 to r = 15.0
      const spokeAlign = Math.abs(Math.sin(ang * 4));
      const onSpokeHandle = r >= 11.8 && r <= 15.0 && spokeAlign < 0.14;
      const onInnerSpoke = r >= 4.0 && r <= 10.6 && spokeAlign < 0.09 && Math.abs(ly) > 2;

      if (onHelmRim || onSpokeHandle || onInnerSpoke) {
        const zTop = onHelmRim ? 3 : 2;
        for (let lz = 2; lz <= zTop; lz += 1) {
          const [wx, wy, wz] = toWorld(lx, ly, lz);
          setV(g, wx, wy, wz, lz === 3 || r > 14.0 ? PAL.goldSpec : goldPaint(wx, wy, wz), MAT_FORGED);
        }
      }
    }
  }

  // 3. High-relief Merchant Balance Scale (天平) centered proudly inside the ship's helm wheel (lz = 2..4)
  // Central vertical pillar & horizontal crossbeam
  for (let ly = -8; ly <= 8; ly += 1) {
    for (let lz = 2; lz <= 3; lz += 1) {
      const [wx, wy, wz] = toWorld(0, ly, lz);
      setV(g, wx, wy, wz, lz === 3 ? PAL.goldSpec : PAL.goldBright, MAT_FORGED);
    }
  }
  for (let lx = -8; lx <= 8; lx += 1) {
    for (let lz = 2; lz <= 3; lz += 1) {
      const [wx, wy, wz] = toWorld(lx, 5, lz);
      setV(g, wx, wy, wz, lz === 3 ? PAL.goldSpec : PAL.goldBright, MAT_FORGED);
    }
  }
  // Curved balance base foot & central fulcrum glowing starlight keystone
  for (let lx = -4; lx <= 4; lx += 1) {
    const [wx, wy, wz] = toWorld(lx, -8, 3);
    setV(g, wx, wy, wz, PAL.goldBright, MAT_FORGED);
  }
  const [fx, fy, fz] = toWorld(0, 5, 4);
  setV(g, fx, fy, fz, PAL.sealWhite, MAT_EMISSIVE);
  const [fx2, fy2, fz2] = toWorld(0, 0, 3);
  setV(g, fx2, fy2, fz2, PAL.sealGold, MAT_EMISSIVE);

  // Twin hanging merchant weighing pans suspended from the ends of the crossbeam (lx = +/-7, ly = -3..4)
  for (const s of [-1, 1]) {
    const px0 = s * 7;
    // Delicate V-chains
    strand(g, [toWorld(px0, 5, 2), toWorld(px0 - 2, -1, 2)], PAL.goldBright, 0, MAT_FORGED);
    strand(g, [toWorld(px0, 5, 2), toWorld(px0 + 2, -1, 2)], PAL.goldBright, 0, MAT_FORGED);
    // Hammered-gold dish pan
    for (let dx = -3; dx <= 3; dx += 1) {
      const panY = Math.abs(dx) === 3 ? -1 : -2;
      const [wx, wy, wz] = toWorld(px0 + dx, panY, 3);
      setV(g, wx, wy, wz, Math.abs(dx) <= 1 ? PAL.goldSpec : PAL.goldBright, MAT_FORGED);
    }
  }

  // Miniature bottom anchor fluke relief overlapping the lower bezel (ly = -16..-19)
  for (let dx = -4; dx <= 4; dx += 1) {
    const ay = -18 + Math.round(Math.abs(dx) * 0.45);
    const [wx, wy, wz] = toWorld(dx, ay, 3);
    setV(g, wx, wy, wz, PAL.goldSpec, MAT_FORGED);
  }

  // 4. Top forged-brass clasp bail & genuinely hollowed miniature seal ring (local ly = 20..30)
  for (let ly = 19; ly <= 23; ly += 1) {
    for (let lx = -3; lx <= 3; lx += 1) {
      for (let lz = -2; lz <= 2; lz += 1) {
        const [wx, wy, wz] = toWorld(lx, ly, lz);
        setV(g, wx, wy, wz, Math.abs(lx) <= 1 && lz === 2 ? PAL.sealGold : brassPaint(wx, wy, wz), Math.abs(lx) <= 1 && lz === 2 ? MAT_EMISSIVE : MAT_FORGED);
      }
    }
  }
  // Hollowed miniature circular seal ring crowning the brass clasp (local center ly = 27.5, r = 2.6..4.5)
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r <= 4.5 && r >= 2.6) {
        for (let lz = -1; lz <= 1; lz += 1) {
          const [wx, wy, wz] = toWorld(dx, 27.5 + dy, lz);
          setV(g, wx, wy, wz, r > 3.7 ? PAL.goldSpec : goldPaint(wx, wy, wz), MAT_FORGED);
        }
      } else if (r < 2.4) {
        for (let lz = -2; lz <= 2; lz += 1) {
          const [wx, wy, wz] = toWorld(dx, 27.5 + dy, lz);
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

  const walnutPaint = paint('timber', PAL.walnutMid);
  const enamelPaint = paint('glaze', PAL.enamelMid);
  const brassPaint = paint('metal', PAL.brassMid);
  const goldPaint = paint('metal', PAL.goldMid);

  buildWalnutBrassStand(g, isLod1, walnutPaint, brassPaint, goldPaint);
  buildFreeportEmblemMedallion(g, isLod1, enamelPaint, brassPaint, goldPaint);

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
