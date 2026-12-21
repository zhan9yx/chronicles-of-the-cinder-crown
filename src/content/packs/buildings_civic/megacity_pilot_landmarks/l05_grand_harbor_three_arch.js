/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l05_grand_harbor_three_arch.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L05
 * Grand Harbor Three-Arch Bridge (跨港三拱主石桥) - Zone B / Tier 1.
 *
 * Envelope: 64m (W) x 16m (D) x 12m (H), base datum +12.0m, peak elevation +24.0m.
 * Decomposed into 4 modular 16m x 16m x 12m spans on the 4.0m bay grid
 * (localOffset X: -24, -8, +8, +24). Features >= 8.5m central navigational arch
 * clearance, flanking flood arches, triangular starling cutwater piers, vaulted
 * abutment toll niches, pierced limestone balustrades, wrought-iron & brass
 * harbor lanterns, and closed-shell dry rainwater deck scuppers (initialMass: 0).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'l05_grand_harbor_three_arch';
export const entryId = id;
export const category = 'building';

const VS = 0.0625;
const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'tile',
  'iron',
  'brass',
  'emissive_rune',
]);

// Tier 1 Port Market & Harbor Bridge Palette (primary & weathered ashlar variant)
const PAL_PRIMARY = Object.freeze({
  wetBase: 0x545c66,
  stoneMain: 0x7c766a,
  ashlarWarm: 0xd0c2ab,
  ashlarTrim: 0xe0d5c0,
  mortarDark: 0x4b4740,
  cobbleDeck: 0x767067,
  terracotta: 0x9c4e39,
  oakDark: 0x594230,
  ironDark: 0x2f343a,
  brassGold: 0xb58d46,
  lanternGlow: 0xffd27a,
});

const PAL_WEATHERED = Object.freeze({
  wetBase: 0x565f69,
  stoneMain: 0x857e72,
  ashlarWarm: 0xc8baa3,
  ashlarTrim: 0xd9ceb8,
  mortarDark: 0x4f4b44,
  cobbleDeck: 0x7e786e,
  terracotta: 0xa8553e,
  oakDark: 0x5f4835,
  ironDark: 0x333940,
  brassGold: 0xbe9750,
  lanternGlow: 0xffdc91,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -32.0, y: 0.0, z: -8.0 }),
  max: Object.freeze({ x: 32.0, y: 12.0, z: 8.0 }),
});

export const buildingMeta = Object.freeze({
  id,
  nameEn: 'Grand Harbor Three-Arch Bridge',
  nameZh: '跨港三拱主石桥',
  tierId: 'Tier 1',
  zoneId: 'Zone B',
  stories: 1,
  footprintM: Object.freeze({ w: 64.0, d: 16.0, h: 12.0 }),
  floors: Object.freeze([
    Object.freeze({ floorId: 0, name: 'Ceremonial Roadway Deck & Abutment Toll Niches', floorY: 10.25, ceilingHeightM: 1.75 }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'fc_harbor_bridge_scuppers',
    closedShell: true,
    initialMass: 0,
    capacityL: 9600,
    spillRimY: 10.6,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'deck_gutter_inlet', kind: 'inlet', localPos: Object.freeze({ x: 0.0, y: 10.25, z: 6.25 }), normal: Object.freeze({ x: 0, y: -1, z: 0 }), radiusM: 0.2 }),
      Object.freeze({ id: 'side_spout_out', kind: 'outlet', localPos: Object.freeze({ x: 0.0, y: 10.0, z: 8.0 }), normal: Object.freeze({ x: 0, y: 0, z: 1 }), radiusM: 0.18 }),
      Object.freeze({ id: 'gutter_open_top', kind: 'open_top', localPos: Object.freeze({ x: 0.0, y: 10.6, z: -6.25 }), normal: Object.freeze({ x: 0, y: 1, z: 0 }), radiusM: 0.25 }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([]);
export const hydroRotors = Object.freeze([]);
export const kineticParts = Object.freeze([]);

export const megacity = Object.freeze({
  landmarkId: 'L05',
  zoneId: 'Zone B',
  tierId: 'Tier 1',
  centerCoordM: Object.freeze({ x: -148.0, y: 12.0, z: 310.0 }),
  envelopeM: Object.freeze({ w: 64.0, d: 16.0, h: 12.0 }),
  peakElevationYM: 24.0,
  interiorDepth: 'PARTIAL_INTERIOR',
  kits: Object.freeze(['MC-05']),
  complexPrototypeRefs: Object.freeze([]),
  viewpointAnchors: Object.freeze(['V2', 'V6']),
});

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({
      id: 'plan',
      kind: 'plan',
      at: Object.freeze([0, 0, 0]),
      yaw: 0,
      sizeM: Object.freeze([64.0, 12.0, 16.0]),
      options: Object.freeze(['plan_l05_bridge']),
    }),
    Object.freeze({
      id: 'slot_bridge_ashlar',
      kind: 'wall',
      at: Object.freeze([0, 10.25, 6.0]),
      yaw: 0,
      sizeM: Object.freeze([16.0, 1.5, 0.5]),
      options: Object.freeze(['mat_tier1_limestone', 'mat_tier1_weathered']),
    }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'plan_l05_bridge',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({
          roomId: 'bridge_west_toll_vault',
          floorId: 0,
          floorY: 10.25,
          ceiling: 1.75,
          kind: 'toll_approach',
          x: -24.0,
          z: 0.0,
          hx: 8.0,
          hz: 6.0,
        }),
        Object.freeze({
          roomId: 'bridge_center_roadway',
          floorId: 0,
          floorY: 10.25,
          ceiling: 1.75,
          kind: 'roadway_deck',
          x: 0.0,
          z: 0.0,
          hx: 16.0,
          hz: 6.0,
        }),
        Object.freeze({
          roomId: 'bridge_east_toll_vault',
          floorId: 0,
          floorY: 10.25,
          ceiling: 1.75,
          kind: 'toll_approach',
          x: 24.0,
          z: 0.0,
          hx: 8.0,
          hz: 6.0,
        }),
      ]),
      connectors: Object.freeze([
        Object.freeze({
          id: 'conn_west_deck',
          kind: 'roadway',
          from: 'bridge_west_toll_vault',
          to: 'bridge_center_roadway',
          points: Object.freeze([
            Object.freeze([-17.0, 10.25, 0.0]),
            Object.freeze([-15.0, 10.25, 0.0]),
          ]),
        }),
        Object.freeze({
          id: 'conn_east_deck',
          kind: 'roadway',
          from: 'bridge_center_roadway',
          to: 'bridge_east_toll_vault',
          points: Object.freeze([
            Object.freeze([15.0, 10.25, 0.0]),
            Object.freeze([17.0, 10.25, 0.0]),
          ]),
        }),
      ]),
      targets: Object.freeze([
        Object.freeze({ id: 'tgt_west_toll', kind: 'toll_post', at: Object.freeze([-24.0, 10.25, 0.0]) }),
        Object.freeze({ id: 'tgt_center_deck', kind: 'promenade', at: Object.freeze([0.0, 10.25, 0.0]) }),
        Object.freeze({ id: 'tgt_east_toll', kind: 'toll_post', at: Object.freeze([24.0, 10.25, 0.0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'slot_bridge_ashlar', roomId: 'bridge_center_roadway' }),
      ]),
    }),
    Object.freeze({ id: 'mat_tier1_limestone', kind: 'wall', material: 'ashlar' }),
    Object.freeze({ id: 'mat_tier1_weathered', kind: 'wall', material: 'stone' }),
  ]),
});

function isAlternateFinish(layout) {
  if (!layout) return false;
  if (Array.isArray(layout.slots)) {
    const slot = layout.slots.find((s) => s.id === 'slot_bridge_ashlar');
    if (slot && slot.variantId === 'mat_tier1_weathered') return true;
  }
  return typeof layout.variantKey === 'string' && layout.variantKey.includes('mat_tier1_weathered');
}

function makePainters(useAlt) {
  const pal = useAlt ? PAL_WEATHERED : PAL_PRIMARY;
  return {
    pal,
    wetBase: paint('ashlar', pal.wetBase),
    stoneMain: paint('ashlar', pal.stoneMain),
    ashlarWarm: paint('ashlar', pal.ashlarWarm),
    ashlarTrim: paint('ashlar', pal.ashlarTrim),
    cobbleDeck: paint('ashlar', pal.cobbleDeck),
    terracotta: paint('tile', pal.terracotta),
    oakDark: paint('timber', pal.oakDark),
    ironDark: paint('metal', pal.ironDark),
    brassGold: paint('metal', pal.brassGold),
  };
}

function paintMasonryBlock(g, x0, y0, z0, x1, y1, z1, painter, flatCoreHex, matKey, shell = 5) {
  const ax = Math.min(x0, x1);
  const bx = Math.max(x0, x1);
  const ay = Math.min(y0, y1);
  const by = Math.max(y0, y1);
  const az = Math.min(z0, z1);
  const bz = Math.max(z0, z1);
  if (bx - ax > shell * 2 && by - ay > shell * 2 && bz - az > shell * 2) {
    g.box(ax + shell, ay + shell, az + shell, bx - shell, by - shell, bz - shell, flatCoreHex, matKey);
    g.box(ax, ay, az, ax + shell - 1, by, bz, painter, matKey);
    g.box(bx - shell + 1, ay, az, bx, by, bz, painter, matKey);
    g.box(ax + shell, ay, az, bx - shell, ay + shell - 1, bz, painter, matKey);
    g.box(ax + shell, by - shell + 1, az, bx - shell, by, bz, painter, matKey);
    g.box(ax + shell, ay + shell, az, bx - shell, by - shell, az + shell - 1, painter, matKey);
    g.box(ax + shell, ay + shell, bz - shell + 1, bx - shell, by - shell, bz, painter, matKey);
  } else {
    g.box(ax, ay, az, bx, by, bz, painter, matKey);
  }
}

function transformPartHandle(srcHandle, newAssetId, mirrorX) {
  const srcBuffers = srcHandle.object3D.buffers || [];
  const buffers = [];
  const children = [];

  for (const buf of srcBuffers) {
    const positions = new Float32Array(buf.positions);
    const normals = new Float32Array(buf.normals);
    const colors = new Float32Array(buf.colors);
    const IndexCtor = buf.indices instanceof Uint32Array ? Uint32Array : Uint16Array;
    const indices = new IndexCtor(buf.indices);

    if (mirrorX) {
      for (let i = 0; i < positions.length; i += 3) {
        positions[i] = -positions[i];
        normals[i] = -normals[i];
      }
      for (let i = 0; i < indices.length; i += 3) {
        const tmp = indices[i + 1];
        indices[i + 1] = indices[i + 2];
        indices[i + 2] = tmp;
      }
    }

    buffers.push({
      materialKey: buf.materialKey,
      positions,
      normals,
      colors,
      indices,
      vertexCount: buf.vertexCount,
      quadCount: buf.quadCount,
      triangleCount: buf.triangleCount,
    });

    children.push({
      isObject3D: true,
      isMesh: true,
      type: 'Mesh',
      name: `voxel_craft_${buf.materialKey}`,
      materialKey: buf.materialKey,
      sharedMaterialKey: buf.materialKey,
      geometry: {
        attributes: {
          position: { array: positions, itemSize: 3, count: buf.vertexCount },
          normal: { array: normals, itemSize: 3, count: buf.vertexCount },
          color: { array: colors, itemSize: 3, count: buf.vertexCount },
        },
        index: { array: indices, count: indices.length },
        vertexCount: buf.vertexCount,
        quadCount: buf.quadCount,
        dispose() {},
      },
      castShadow: true,
      receiveShadow: true,
    });
  }

  const sb = srcHandle.bounds;
  const b = mirrorX
    ? { min: { x: -sb.max.x, y: sb.min.y, z: sb.min.z }, max: { x: -sb.min.x, y: sb.max.y, z: sb.max.z } }
    : { min: { ...sb.min }, max: { ...sb.max } };

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${newAssetId}_craft_v2`,
    assetId: newAssetId,
    craftTier: srcHandle.craftTier,
    pivotOrigin: 'feet_bottom_center',
    bounds: b,
    buffers,
    children,
    stats: srcHandle.stats,
    userData: { assetId: newAssetId, craftTier: srcHandle.craftTier, hasBakedAO: true, stats: srcHandle.stats },
    disposed: false,
    dispose() {
      this.disposed = true;
      this.buffers.length = 0;
      this.children.length = 0;
    },
  };

  return {
    assetId: newAssetId,
    craftTier: srcHandle.craftTier,
    object3D,
    bounds: b,
    stats: srcHandle.stats,
    get disposed() { return disposed; },
    isDisposed() { return disposed; },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

/**
 * Shared deck crown, dry rainwater scupper gutters, pierced ashlar balustrades,
 * stone side waterspouts, and wrought-iron harbor lanterns (y = 160..191).
 */
function buildDeckAndBalustrades(g, P, lanternXs) {
  // 12m cobbled ceremonial roadway deck (z = 32..223, y = 160..163 => 10.25m)
  g.box(0, 160, 32, 255, 163, 223, P.cobbleDeck, 'stone');

  // Raised curb walkways with recessed dry rainwater scupper gutters (z = 16..31 and z = 224..239)
  g.box(0, 160, 16, 255, 167, 31, P.ashlarWarm, 'ashlar');
  g.box(0, 160, 224, 255, 167, 239, P.ashlarWarm, 'ashlar');
  // Recessed dry gutter channels (zero static water)
  g.clearBox(0, 165, 25, 255, 167, 29);
  g.clearBox(0, 165, 226, 255, 167, 230);

  // Carved stone side waterspout scuppers projecting out at z = 8..16 and z = 239..247
  for (const sx of [64, 192]) {
    g.box(sx - 3, 157, 8, sx + 3, 162, 16, P.ashlarTrim, 'ashlar');
    g.clearBox(sx - 1, 160, 8, sx + 1, 162, 16);
    g.box(sx - 3, 157, 239, sx + 3, 162, 247, P.ashlarTrim, 'ashlar');
    g.clearBox(sx - 1, 160, 239, sx + 1, 162, 247);
  }

  // Pierced ashlar balustrades (y = 168..183 => 11.5m)
  g.box(0, 168, 16, 255, 171, 23, P.ashlarTrim, 'ashlar');
  g.box(0, 180, 15, 255, 183, 24, P.ashlarTrim, 'ashlar');
  g.box(0, 168, 232, 255, 171, 239, P.ashlarTrim, 'ashlar');
  g.box(0, 180, 231, 255, 183, 240, P.ashlarTrim, 'ashlar');
  for (let x = 8; x <= 248; x += 12) {
    g.box(x - 2, 172, 17, x + 2, 179, 22, P.ashlarWarm, 'ashlar');
    g.box(x - 2, 172, 233, x + 2, 179, 238, P.ashlarWarm, 'ashlar');
  }

  // Wrought-iron and brass harbor lanterns rising to y = 191 (12.0m local / +24.0m world)
  for (const lx of lanternXs) {
    for (const lz of [19, 236]) {
      g.box(lx - 4, 168, lz - 4, lx + 4, 184, lz + 4, P.ashlarTrim, 'ashlar');
      g.box(lx - 1, 185, lz - 1, lx + 1, 186, lz + 1, P.ironDark, 'iron');
      g.box(lx - 2, 187, lz - 2, lx + 2, 190, lz + 2, P.pal.lanternGlow, 'emissive_rune');
      g.box(lx - 3, 191, lz - 3, lx + 3, 191, lz + 3, P.brassGold, 'brass');
    }
  }
}

/**
 * Outer West Abutment & Flanking Flood Arch Span (256 x 192 x 256 => 16m W x 12m H x 16m D).
 */
function buildWestAbutmentSpan(P, options) {
  const g = new VoxelCraftGrid(256, 192, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Solid west abutment pier (x = 0..55, z = 16..239)
  paintMasonryBlock(g, 0, 0, 16, 55, 36, 239, P.wetBase, P.pal.wetBase, 'stone', 5);
  paintMasonryBlock(g, 0, 37, 16, 55, 159, 239, P.stoneMain, P.pal.stoneMain, 'stone', 5);
  // Inner pier half at x = 224..255
  paintMasonryBlock(g, 224, 0, 16, 255, 36, 239, P.wetBase, P.pal.wetBase, 'stone', 4);
  paintMasonryBlock(g, 224, 37, 16, 255, 159, 239, P.stoneMain, P.pal.stoneMain, 'stone', 4);

  // Flanking flood arch spandrel (x = 56..223, clear span 10.5m, springY = 64, radius = 84 => crown = 148 = 9.25m)
  const archCx = 140;
  const springY = 64;
  const archR = 84;
  const archR2 = archR * archR;
  paintMasonryBlock(g, 56, 148, 16, 223, 159, 239, P.stoneMain, P.pal.stoneMain, 'stone', 4);
  for (let x = 56; x <= 223; x += 1) {
    const dx = x - archCx;
    const archY = springY + Math.ceil(Math.sqrt(Math.max(0, archR2 - dx * dx)));
    if (archY <= 147) {
      g.box(x, archY, 16, x, 147, 22, P.stoneMain, 'stone');
      g.box(x, archY, 233, x, 147, 239, P.stoneMain, 'stone');
      g.box(x, archY, 23, x, Math.min(147, archY + 4), 232, P.stoneMain, 'stone');
      if (archY + 5 <= 147) {
        g.box(x, archY + 5, 23, x, 147, 232, P.pal.stoneMain, 'stone');
      }
    }
  }

  // Pointed starling cutwater prow on inner pier (x = 224..255, z = 0..15 and 240..255)
  for (let step = 0; step < 16; step += 1) {
    const xStart = 224 + step * 2;
    const zSouth = 240 + step;
    const zNorth = 15 - step;
    g.box(xStart, 0, zSouth, 255, 36, zSouth, P.wetBase, 'stone');
    g.box(xStart, 37, zSouth, 255, 92, zSouth, P.stoneMain, 'stone');
    g.box(xStart, 93, zSouth, 255, 98, zSouth, P.ashlarTrim, 'ashlar');
    g.box(xStart, 0, zNorth, 255, 36, zNorth, P.wetBase, 'stone');
    g.box(xStart, 37, zNorth, 255, 92, zNorth, P.stoneMain, 'stone');
    g.box(xStart, 93, zNorth, 255, 98, zNorth, P.ashlarTrim, 'ashlar');
  }

  // ArchitecturalRelief arch rings and stepped piers on north & south faces
  const frontRaw = wallFrame(g, 'front', 239);
  const rearRaw = wallFrame(g, 'rear', 16);
  const stampFront = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => frontRaw(u0, v0, d0, u1, v1, d1, color, key);
  const stampRear = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => rearRaw(u0, v0, d0, u1, v1, d1, color, key);

  archRing(stampFront, {
    center: archCx,
    spring: springY,
    radius: archR,
    thickness: 8,
    depth: 5,
    stone: P.ashlarWarm,
    joint: P.pal.mortarDark,
    key: P.ashlarTrim,
  });
  archRing(stampRear, {
    center: archCx,
    spring: springY,
    radius: archR,
    thickness: 8,
    depth: 5,
    stone: P.ashlarWarm,
    joint: P.pal.mortarDark,
    key: P.ashlarTrim,
  });
  steppedPier(stampFront, { center: 28, base: 0, spring: 148, half: 14, stone: P.stoneMain, trim: P.ashlarTrim });
  steppedPier(stampRear, { center: 28, base: 0, spring: 148, half: 14, stone: P.stoneMain, trim: P.ashlarTrim });

  buildDeckAndBalustrades(g, P, [28, 240]);

  options.inspectGrid?.(g, 'bridge_west_abutment');
  return buildCraftAssetHandle(`${entryId}_bridge_west_abutment`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Central Grand Navigational Arch West Half (256 x 192 x 256 => 16m W x 12m H x 16m D).
 * Paired with its X-mirrored east half to form a wide 28m central navigational arch
 * with crown clearance >= 9.0m (exceeding 8.5m navClearanceYM).
 */
function buildCenterNavArchHalf(P, options) {
  const g = new VoxelCraftGrid(256, 192, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // West pier half (x = 0..31, z = 16..239)
  paintMasonryBlock(g, 0, 0, 16, 31, 36, 239, P.wetBase, P.pal.wetBase, 'stone', 4);
  paintMasonryBlock(g, 0, 37, 16, 31, 159, 239, P.stoneMain, P.pal.stoneMain, 'stone', 4);

  // Starling cutwater completion on west pier (x = 0..31)
  for (let step = 0; step < 16; step += 1) {
    const xEnd = 31 - step * 2;
    const zSouth = 240 + step;
    const zNorth = 15 - step;
    g.box(0, 0, zSouth, xEnd, 36, zSouth, P.wetBase, 'stone');
    g.box(0, 37, zSouth, xEnd, 92, zSouth, P.stoneMain, 'stone');
    g.box(0, 93, zSouth, xEnd, 98, zSouth, P.ashlarTrim, 'ashlar');
    g.box(0, 0, zNorth, xEnd, 36, zNorth, P.wetBase, 'stone');
    g.box(0, 37, zNorth, xEnd, 92, zNorth, P.stoneMain, 'stone');
    g.box(0, 93, zNorth, xEnd, 98, zNorth, P.ashlarTrim, 'ashlar');
  }

  // Sweeping elliptical central navigational arch (half-span x = 32..255 => 14m half-span, 28m full span;
  // springY = 56 (3.5m), rise = 92 (5.75m) => crown = 148 (9.25m >= 8.5m navClearanceYM))
  const rx = 224;
  const ry = 92;
  const springY = 56;
  paintMasonryBlock(g, 32, 148, 16, 255, 159, 239, P.stoneMain, P.pal.stoneMain, 'stone', 4);

  for (let x = 32; x <= 255; x += 1) {
    const t = (255 - x) / rx;
    const archY = springY + Math.ceil(ry * Math.sqrt(Math.max(0, 1 - t * t)));
    if (archY <= 147) {
      g.box(x, archY, 16, x, 147, 22, P.stoneMain, 'stone');
      g.box(x, archY, 233, x, 147, 239, P.stoneMain, 'stone');
      g.box(x, archY, 23, x, Math.min(147, archY + 4), 232, P.stoneMain, 'stone');
      if (archY + 5 <= 147) {
        g.box(x, archY + 5, 23, x, 147, 232, P.pal.stoneMain, 'stone');
      }
      // Dressed limestone voussoir trim along the arch intrados
      g.box(x, Math.max(springY, archY - 4), 14, x, Math.min(152, archY + 4), 18, P.ashlarWarm, 'ashlar');
      g.box(x, Math.max(springY, archY - 4), 237, x, Math.min(152, archY + 4), 241, P.ashlarWarm, 'ashlar');
    }
  }

  // Relief keystone and spandrel cornice trim
  g.box(248, 142, 13, 255, 157, 18, P.ashlarTrim, 'ashlar');
  g.box(248, 142, 237, 255, 157, 242, P.ashlarTrim, 'ashlar');
  g.box(0, 156, 13, 255, 160, 18, P.ashlarTrim, 'ashlar');
  g.box(0, 156, 237, 255, 160, 242, P.ashlarTrim, 'ashlar');

  buildDeckAndBalustrades(g, P, [128, 248]);

  options.inspectGrid?.(g, 'bridge_center_west');
  return buildCraftAssetHandle(`${entryId}_bridge_center_west`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

function computeAssembledBounds(parts) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const part of parts) {
    const b = part.bounds;
    if (!b) continue;
    const [ox, oy, oz] = part.localOffset;
    if (b.min.x + ox < minX) minX = b.min.x + ox;
    if (b.min.y + oy < minY) minY = b.min.y + oy;
    if (b.min.z + oz < minZ) minZ = b.min.z + oz;
    if (b.max.x + ox > maxX) maxX = b.max.x + ox;
    if (b.max.y + oy > maxY) maxY = b.max.y + oy;
    if (b.max.z + oz > maxZ) maxZ = b.max.z + oz;
  }
  return {
    min: { x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) },
    max: { x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) },
  };
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_west_toll_counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -24.0, y: 10.25, z: 2.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -24.0, y: 10.25, z: 0.75 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -24.0, y: 10.25, z: 2.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_east_toll_counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 24.0, y: 10.25, z: 2.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 24.0, y: 10.25, z: 0.75 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 24.0, y: 10.25, z: 2.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_bridge_plaque',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: 4.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: 5.5 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: 4.5 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_bridge_lantern_south',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: 5.25 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: 6.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: 5.25 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_bridge_scupper_inlet',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: 4.75 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: 5.75 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: 4.75 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'west_toll_counter',
      kind: 'counter',
      socket: 'sock_west_toll_counter',
      at: Object.freeze([-24.0, 10.25, 0.0]),
    }),
    Object.freeze({
      id: 'east_toll_counter',
      kind: 'counter',
      socket: 'sock_east_toll_counter',
      at: Object.freeze([24.0, 10.25, 0.0]),
    }),
    Object.freeze({
      id: 'bridge_harbor_plaque',
      kind: 'text',
      socket: 'sock_bridge_plaque',
      at: Object.freeze([0.0, 11.25, 6.0]),
    }),
    Object.freeze({
      id: 'bridge_lantern_south',
      kind: 'light',
      socket: 'sock_bridge_lantern_south',
      at: Object.freeze([0.0, 11.75, 6.75]),
    }),
    Object.freeze({
      id: 'bridge_scupper_inlet',
      kind: 'water',
      socket: 'sock_bridge_scupper_inlet',
      at: Object.freeze([0.0, 10.25, 6.25]),
    }),
  ]),
});

export function buildVisual(ctx = {}) {
  const options = (typeof ctx === 'object' && ctx !== null) ? ctx : {};
  const useAlt = isAlternateFinish(options.layout);
  const P = makePainters(useAlt);

  const westAbut = buildWestAbutmentSpan(P, options);
  const eastAbut = transformPartHandle(westAbut, `${entryId}_bridge_east_abutment`, true);
  const centerW = buildCenterNavArchHalf(P, options);
  const centerE = transformPartHandle(centerW, `${entryId}_bridge_center_east`, true);

  const specs = [
    { name: 'bridge_west_abutment', localOffset: [-24, 0, 0], handle: westAbut },
    { name: 'bridge_center_west', localOffset: [-8, 0, 0], handle: centerW },
    { name: 'bridge_center_east', localOffset: [8, 0, 0], handle: centerE },
    { name: 'bridge_east_abutment', localOffset: [24, 0, 0], handle: eastAbut },
  ];

  const parts = specs.map((s) => ({
    name: s.name,
    localOffset: s.localOffset,
    isKinetic: false,
    bounds: s.handle.bounds,
    stats: s.handle.stats,
    handle: s.handle,
  }));

  const children = specs.map((s) => ({
    name: s.name,
    position: s.localOffset,
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers: s.handle.object3D.buffers || [],
    children: s.handle.object3D.children || [],
  }));

  const assembledBounds = computeAssembledBounds(parts);
  let totalVertices = 0;
  let totalTriangles = 0;
  let totalSolidVoxels = 0;
  for (const p of parts) {
    totalVertices += p.stats?.vertexCount || 0;
    totalTriangles += p.stats?.triangleCount || 0;
    totalSolidVoxels += p.stats?.solidVoxels || 0;
  }

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: entryId,
    assetId: entryId,
    bounds: assembledBounds,
    buffers: [],
    children,
    userData: { assetId: entryId, landmarkId: megacity.landmarkId, voxelSizeMeters: VS },
    dispose() {
      for (const s of specs) s.handle.dispose?.();
      this.children.length = 0;
    },
  };

  return {
    id,
    assetId: entryId,
    voxelSizeMeters: VS,
    object3D,
    parts,
    bounds: assembledBounds,
    stats: Object.freeze({
      vertexCount: totalVertices,
      triangleCount: totalTriangles,
      solidVoxels: totalSolidVoxels,
      partCount: parts.length,
      voxelSizeMeters: VS,
    }),
    buildingMeta,
    interiorMeta: {
      variantKey: options.layout?.variantKey ?? null,
      floors: buildingMeta.floors,
      interiorDepth: megacity.interiorDepth,
    },
    fluidContainers,
    fluidSources,
    hydroRotors,
    kineticParts,
    interactionSockets,
    atomicSpec,
    megacity,
    glassPanes: [],
    clothParts: [],
    get disposed() { return disposed; },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

export const build = buildVisual;
export default buildVisual;

export const entry = Object.freeze({
  id,
  entryId,
  category,
  bounds,
  buildingMeta,
  roomKit,
  fluidContainers,
  fluidSources,
  hydroRotors,
  kineticParts,
  interactionSockets,
  atomicSpec,
  megacity,
  buildVisual,
});
