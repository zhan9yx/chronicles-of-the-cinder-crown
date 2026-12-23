/**
 * @file src/content/packs/buildings_civic/megacity_epic_new/w24_colossal_aqueduct_gate_bridge.js
 * Wave-25D Epic Landmark Rebuild: mc_colossal_aqueduct_gate_bridge
 *
 * Monumental two-tier classical arched viaduct gate-bridge combining
 * OPT4_CLASSICAL_COLONNADE_COFFERED and OPT6_BASALT_FORTRESS_CITADEL:
 * - Grounded West & East fortress abutments (12m W each)
 * - Four flanking two-tier viaduct bays (10m W each) with deep semicircular arches,
 *   carved voussoir rings, keystones, stepped cutwater buttresses, and upper classical arcades
 * - Central fortified twin-tower gatehouse (24m W) with grand vaulted carriageway arch,
 *   forged-iron portcullis, crenellated battlements, machicolations, slate tower caps,
 *   and bronze finial lanterns
 * - Continuous watertight DRY top aqueduct channel (zero static water voxels, zero blue/cyan).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'mc_colossal_aqueduct_gate_bridge';
export const entryId = id;
export const category = 'buildings_civic';
export const name = 'Colossal Aqueduct Gate-Bridge';

const VS = 0.0625;
const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'slate',
  'tile',
  'timber',
  'iron',
  'brass',
]);

// 7 distinct hue buckets, zero blue/cyan, zero chaotic pixel noise
const PAL = Object.freeze({
  // 1. Coursed Warm Limestone / Travertine
  limeLight: 0xd0c3ab,
  limeMain: 0xbba98e,
  limeBase: 0xa4957b,
  limeShadow: 0x877964,
  travertineDeck: 0xcbc0aa,
  // 2. Dark Basalt Fortress Plinth
  basaltDark: 0x3b3d42,
  basaltMain: 0x4b4e54,
  basaltTrim: 0x62656c,
  // 3. Dark Slate Tower Caps
  slateDark: 0x3c414a,
  slateMain: 0x4e5460,
  // 4. Aged Terracotta Frieze / Trim Band
  terraMain: 0xa34f38,
  terraDark: 0x843e2c,
  // 5. Weathered Timber
  timberBeam: 0x63452c,
  timberDark: 0x47311e,
  // 6. Forged Iron Portcullis & Hardware
  ironDark: 0x26282e,
  ironMain: 0x373a42,
  // 7. Warm Bronze / Brass Lanterns, Finials & Trim
  bronzeMain: 0xc29848,
  bronzeGlow: 0xdeb660,
  bronzeDark: 0x8a692c,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -44.0, y: 0.0, z: -8.0 }),
  max: Object.freeze({ x: 44.0, y: 32.0, z: 8.0 }),
});

export const plinth = Object.freeze({
  baseY: 0.0,
  depthM: 2.0,
  material: 'stone',
  footingMin: Object.freeze({ x: -44.0, y: 0.0, z: -8.0 }),
  footingMax: Object.freeze({ x: 44.0, y: 2.0, z: 8.0 }),
});

export const slopeBearing = Object.freeze({
  mode: 'grounded_abutments_and_cutwater_piers',
  maxDropM: 4.0,
  bearingPoints: Object.freeze([
    Object.freeze({ x: -38.0, z: 0.0, minEmbedM: 1.5 }),
    Object.freeze({ x: -22.0, z: 0.0, minEmbedM: 1.5 }),
    Object.freeze({ x: -8.0, z: 0.0, minEmbedM: 1.5 }),
    Object.freeze({ x: 8.0, z: 0.0, minEmbedM: 1.5 }),
    Object.freeze({ x: 22.0, z: 0.0, minEmbedM: 1.5 }),
    Object.freeze({ x: 38.0, z: 0.0, minEmbedM: 1.5 }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'fc_gate_bridge_dry_aqueduct_channel',
    closedShell: true,
    initialVolumeLiters: 0,
    initialMass: 0,
    capacityL: 420000,
    spillRimY: 24.0,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'west_flume_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: -43.5, y: 23.0, z: 0.0 }),
        normal: Object.freeze({ x: -1, y: 0, z: 0 }),
        radiusM: 1.4,
      }),
      Object.freeze({
        id: 'east_flume_outlet',
        kind: 'outlet',
        localPos: Object.freeze({ x: 43.5, y: 23.0, z: 0.0 }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 1.4,
      }),
      Object.freeze({
        id: 'channel_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0.0, y: 24.0, z: 0.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 2.0,
      }),
    ]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'west_gate_approach', kind: 'road', at: Object.freeze([0.0, 0.0, 8.0]) }),
    Object.freeze({ id: 'east_gate_approach', kind: 'road', at: Object.freeze([0.0, 0.0, -8.0]) }),
    Object.freeze({ id: 'west_flume_inlet', kind: 'water', at: Object.freeze([-43.5, 23.0, 0.0]) }),
    Object.freeze({ id: 'east_flume_outlet', kind: 'water', at: Object.freeze([43.5, 23.0, 0.0]) }),
  ]),
});

export const megacitySpec = Object.freeze({
  archetype: 'colossal_aqueduct_gate_bridge',
  styleCodes: Object.freeze(['OPT4_CLASSICAL_COLONNADE_COFFERED', 'OPT6_BASALT_FORTRESS_CITADEL']),
  tier: 'EPIC_LANDMARK',
  envelopeM: Object.freeze({ w: 88.0, h: 32.0, d: 16.0 }),
  hasStaticWaterVoxels: false,
  dryChannel: true,
});

// Coarse orthogonal ashlar course accent for monumental faces
const paintCourseStone = paint('ashlar', PAL.limeMain, { plane: 'xy', courseH: 24, blockW: 32, mortar: false, variance: 0.02 });

function cloneHandle(srcHandle, newAssetId, mirrorX = false, mirrorZ = false) {
  const srcBuffers = srcHandle.object3D.buffers || [];
  const flipWinding = (mirrorX ? 1 : 0) ^ (mirrorZ ? 1 : 0);
  const buffers = [];
  const children = [];
  for (const buf of srcBuffers) {
    const mutate = mirrorX || mirrorZ;
    const positions = mutate ? new Float32Array(buf.positions) : buf.positions;
    const normals = mutate ? new Float32Array(buf.normals) : buf.normals;
    const colors = buf.colors;
    const IndexCtor = buf.indices instanceof Uint32Array ? Uint32Array : Uint16Array;
    const indices = flipWinding ? new IndexCtor(buf.indices) : buf.indices;
    if (mutate) {
      for (let i = 0; i < positions.length; i += 3) {
        if (mirrorX) {
          positions[i] = -positions[i];
          normals[i] = -normals[i];
        }
        if (mirrorZ) {
          positions[i + 2] = -positions[i + 2];
          normals[i + 2] = -normals[i + 2];
        }
      }
      if (flipWinding && indices && indices.length) {
        for (let i = 0; i < indices.length; i += 3) {
          const tmp = indices[i + 1];
          indices[i + 1] = indices[i + 2];
          indices[i + 2] = tmp;
        }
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
        index: indices ? { array: indices, count: indices.length } : null,
        vertexCount: buf.vertexCount,
        quadCount: buf.quadCount,
        dispose() {},
      },
      castShadow: true,
      receiveShadow: true,
    });
  }
  const sb = srcHandle.bounds;
  const partBounds = {
    min: {
      x: mirrorX ? -sb.max.x : sb.min.x,
      y: sb.min.y,
      z: mirrorZ ? -sb.max.z : sb.min.z,
    },
    max: {
      x: mirrorX ? -sb.min.x : sb.max.x,
      y: sb.max.y,
      z: mirrorZ ? -sb.min.z : sb.max.z,
    },
  };
  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${newAssetId}_craft_v2`,
    assetId: newAssetId,
    craftTier: srcHandle.craftTier,
    pivotOrigin: 'feet_bottom_center',
    bounds: partBounds,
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
    bounds: partBounds,
    stats: srcHandle.stats,
    get disposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

function fillArchZ(g, x0, x1, yTop, springY, r, z0, z1, color, matKey, step = 4) {
  const cx = Math.floor((x0 + x1) * 0.5);
  const r2 = r * r;
  for (let x = x0; x <= x1; x += step) {
    const xe = Math.min(x + step - 1, x1);
    const xm = (x + xe) * 0.5;
    const dx = xm - cx;
    const ay = springY + Math.ceil(Math.sqrt(Math.max(0, r2 - dx * dx)));
    if (ay <= yTop) g.box(x, ay, z0, xe, yTop, z1, color, matKey);
  }
}

function stampVoussoirRing(g, cx, springY, r, thickness, z0, z1, stoneHex, keyHex, step = 4) {
  const r2 = r * r;
  const ro = r + thickness;
  const ro2 = ro * ro;
  for (let x = cx - ro; x <= cx + ro; x += step) {
    const xe = Math.min(x + step - 1, cx + ro);
    const xm = (x + xe) * 0.5 - cx;
    const yIn = springY + Math.ceil(Math.sqrt(Math.max(0, r2 - xm * xm)));
    const yOut = springY + Math.ceil(Math.sqrt(Math.max(0, ro2 - xm * xm)));
    const isKey = Math.abs(xm) <= 6;
    if (yOut >= yIn) {
      g.box(x, yIn, z0, xe, yOut + (isKey ? 6 : 0), isKey ? z1 + 2 : z1, isKey ? keyHex : stoneHex, 'ashlar');
    }
  }
}

/**
 * 10m W x 14m H x 7m half-D Lower Viaduct Bay (160 x 224 x 112).
 */
function buildViaductLowerHalf(options) {
  const g = new VoxelCraftGrid(160, 224, 112, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  // Grounded dark basalt battered plinth + cutwater footing
  g.box(0, 0, 0, 26, 20, 111, PAL.basaltDark, 'stone');
  g.box(133, 0, 0, 159, 20, 111, PAL.basaltDark, 'stone');
  g.box(0, 21, 0, 24, 34, 102, PAL.basaltMain, 'stone');
  g.box(135, 21, 0, 159, 34, 102, PAL.basaltMain, 'stone');

  // Main pier shafts (limestone)
  g.box(0, 35, 0, 23, 202, 86, PAL.limeBase, 'ashlar');
  g.box(136, 35, 0, 159, 202, 86, PAL.limeBase, 'ashlar');

  // Stepped cutwater buttresses projecting out on +Z (mirrored to -Z)
  g.box(0, 35, 87, 19, 120, 100, PAL.basaltTrim, 'stone');
  g.box(140, 35, 87, 159, 120, 100, PAL.basaltTrim, 'stone');
  g.box(0, 121, 87, 17, 196, 94, PAL.limeMain, 'ashlar');
  g.box(142, 121, 87, 159, 196, 94, PAL.limeMain, 'ashlar');
  // Cutwater sloped cap stones
  g.box(0, 121, 95, 19, 128, 103, PAL.limeLight, 'ashlar');
  g.box(140, 121, 95, 159, 128, 103, PAL.limeLight, 'ashlar');

  // Impost moulding course at arch springline
  g.box(0, 114, 0, 27, 122, 92, PAL.limeLight, 'ashlar');
  g.box(132, 114, 0, 159, 122, 92, PAL.limeLight, 'ashlar');

  // Deep semicircular stone arch barrel
  fillArchZ(g, 24, 135, 202, 118, 55, 0, 86, PAL.limeMain, 'ashlar', 4);
  // Carved proud voussoir ring & keystone
  stampVoussoirRing(g, 80, 118, 55, 9, 87, 91, PAL.limeLight, PAL.travertineDeck, 4);

  // Subtle recessed spandrel relief pilasters
  g.box(30, 172, 87, 42, 198, 90, PAL.limeShadow, 'ashlar');
  g.box(118, 172, 87, 130, 198, 90, PAL.limeShadow, 'ashlar');

  // Continuous terracotta entablature frieze & projecting classical cornice
  g.box(0, 203, 0, 159, 209, 92, PAL.terraMain, 'tile');
  g.box(0, 210, 0, 159, 216, 98, PAL.limeLight, 'ashlar');
  // Full-width bearing slab at Y=14.0m (ZERO air gap with upper tier!)
  g.box(0, 217, 0, 159, 223, 96, PAL.travertineDeck, 'ashlar');

  if (options?.inspectGrid && !options._rootInspected) {
    options._rootInspected = true;
    options.inspectGrid(g, 'root');
  }
  return buildCraftAssetHandle(`${id}_viaduct_lower_half`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * 10m W x 10m H x 6m half-D Upper Classical Arcade + Dry Aqueduct Channel (160 x 160 x 96).
 */
function buildViaductUpperHalf(options) {
  const g = new VoxelCraftGrid(160, 160, 96, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  // Solid base pedestal seated flush on Y=14.0m
  g.box(0, 0, 0, 159, 10, 74, PAL.limeBase, 'ashlar');
  // Pier shafts (3 piers forming 2 classical arcade arches per 10m bay)
  g.box(0, 11, 0, 18, 112, 68, PAL.limeBase, 'ashlar');
  g.box(71, 11, 0, 88, 112, 68, PAL.limeBase, 'ashlar');
  g.box(141, 11, 0, 159, 112, 68, PAL.limeBase, 'ashlar');

  // Fluted pilaster projections + capitals
  for (const [x0, x1] of [[0, 14], [74, 85], [145, 159]]) {
    g.box(x0, 11, 69, x1, 64, 74, PAL.limeLight, 'ashlar');
    g.box(x0, 62, 69, x1, 68, 77, PAL.travertineDeck, 'ashlar');
  }

  // Twin upper semicircular arches
  fillArchZ(g, 19, 70, 112, 66, 25, 0, 68, PAL.limeMain, 'ashlar', 4);
  fillArchZ(g, 89, 140, 112, 66, 25, 0, 68, PAL.limeMain, 'ashlar', 4);

  // Classical entablature & projecting cornice
  g.box(0, 113, 0, 159, 119, 74, PAL.terraMain, 'tile');
  g.box(0, 120, 0, 159, 127, 80, PAL.limeLight, 'ashlar');

  // Watertight DRY top aqueduct channel (world Y = 22..24m, ZERO blue/water!)
  g.box(0, 128, 0, 159, 134, 68, PAL.basaltMain, 'stone');
  g.box(0, 135, 0, 159, 137, 38, PAL.travertineDeck, 'ashlar');
  // Thick stone channel flank walls
  g.box(0, 135, 39, 159, 154, 60, PAL.limeMain, 'ashlar');
  g.box(0, 155, 36, 159, 159, 66, PAL.limeLight, 'ashlar');
  // Iron tie bracket & bronze parapet lantern
  g.box(77, 155, 67, 82, 159, 73, PAL.ironMain, 'iron');

  if (options?.inspectGrid && !options._rootInspected) {
    options._rootInspected = true;
    options.inspectGrid(g, 'root');
  }
  return buildCraftAssetHandle(`${id}_viaduct_upper_half`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * 12m W x 14m H x 8m half-D Grounded Fortress Abutment Lower (192 x 224 x 128).
 */
function buildAbutmentLowerHalf(options) {
  const g = new VoxelCraftGrid(192, 224, 128, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  // Heavy battered dark basalt fortress bastion plinth
  g.box(0, 0, 0, 191, 28, 127, PAL.basaltDark, 'stone');
  g.box(0, 29, 0, 186, 52, 118, PAL.basaltMain, 'stone');
  g.box(0, 53, 0, 182, 60, 122, PAL.basaltTrim, 'stone');

  // Massive limestone abutment core with stepped buttresses
  g.box(0, 61, 0, 180, 202, 108, PAL.limeBase, 'ashlar');
  g.box(10, 61, 109, 44, 198, 118, PAL.limeMain, 'ashlar');
  g.box(128, 61, 109, 162, 198, 118, PAL.limeMain, 'ashlar');

  // Recessed fortified lancet arrow-slit opening
  g.clearBox(82, 100, 96, 94, 166, 108);
  g.box(86, 100, 98, 90, 166, 102, PAL.ironDark, 'iron');

  // Terracotta frieze & projecting cornice
  g.box(0, 203, 0, 184, 209, 116, PAL.terraMain, 'tile');
  g.box(0, 210, 0, 188, 218, 122, PAL.limeLight, 'ashlar');
  g.box(0, 219, 0, 191, 223, 120, PAL.travertineDeck, 'ashlar');

  if (options?.inspectGrid && !options._rootInspected) {
    options._rootInspected = true;
    options.inspectGrid(g, 'root');
  }
  return buildCraftAssetHandle(`${id}_abutment_lower_half`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * 12m W x 12m H x 8m half-D Fortress Abutment Upper + Dry Flume Portal (192 x 192 x 128).
 */
function buildAbutmentUpperHalf(options) {
  const g = new VoxelCraftGrid(192, 192, 128, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  // Upper bastion block flush on Y=14.0m
  g.box(0, 0, 0, 178, 124, 104, PAL.limeMain, 'ashlar');
  // Corner buttress pilasters
  g.box(6, 0, 105, 42, 124, 114, PAL.limeLight, 'ashlar');
  g.box(128, 0, 105, 164, 124, 114, PAL.limeLight, 'ashlar');

  // Dark basalt belt & terracotta frieze
  g.box(0, 112, 0, 182, 120, 118, PAL.terraMain, 'tile');
  g.box(0, 121, 0, 186, 129, 122, PAL.limeLight, 'ashlar');

  // Dry top aqueduct portal running straight through X at Z=0..60
  g.box(0, 128, 0, 191, 134, 68, PAL.basaltMain, 'stone');
  g.box(0, 135, 0, 191, 137, 38, PAL.travertineDeck, 'ashlar');
  g.box(0, 135, 39, 191, 154, 60, PAL.limeMain, 'ashlar');
  g.box(0, 155, 36, 191, 159, 66, PAL.limeLight, 'ashlar');

  // Crenellated fortress parapet & merlons along outer edge (z = 92..118)
  g.box(0, 130, 92, 184, 146, 118, PAL.limeBase, 'ashlar');
  for (let x = 8; x < 176; x += 36) {
    g.box(x, 147, 94, x + 22, 164, 116, PAL.limeLight, 'ashlar');
    g.box(x - 2, 165, 92, x + 24, 169, 118, PAL.basaltTrim, 'stone');
  }

  // Subtle stepped slate guard cap on outer corner (z = 68..112, x = 8..72)
  g.box(10, 130, 68, 68, 154, 96, PAL.basaltMain, 'stone');
  g.box(6, 155, 64, 72, 165, 100, PAL.slateDark, 'slate');
  g.box(16, 166, 70, 62, 178, 94, PAL.slateMain, 'slate');
  g.box(34, 179, 78, 44, 190, 86, PAL.bronzeMain, 'brass');

  if (options?.inspectGrid && !options._rootInspected) {
    options._rootInspected = true;
    options.inspectGrid(g, 'root');
  }
  return buildCraftAssetHandle(`${id}_abutment_upper_half`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * 8m W x 14m H x 8m half-D Central Gatehouse Arch Lower with Iron Portcullis (128 x 224 x 128).
 */
function buildGateArchLowerHalf(options) {
  const g = new VoxelCraftGrid(128, 224, 128, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  // Grounded basalt & limestone flanking jambs
  g.box(0, 0, 0, 12, 28, 124, PAL.basaltDark, 'stone');
  g.box(115, 0, 0, 127, 28, 124, PAL.basaltDark, 'stone');
  g.box(0, 29, 0, 12, 202, 116, PAL.limeBase, 'ashlar');
  g.box(115, 29, 0, 127, 202, 116, PAL.limeBase, 'ashlar');

  // Grand semicircular carriageway gate vault (r=51, spring y=112)
  fillArchZ(g, 13, 114, 202, 112, 51, 0, 116, PAL.limeMain, 'ashlar', 4);
  stampVoussoirRing(g, 64, 112, 51, 10, 117, 122, PAL.limeLight, PAL.bronzeMain, 4);

  // Raised forged-iron portcullis inside gate opening (z = 92..97)
  for (let x = 22; x <= 106; x += 14) {
    g.box(x, 82, 92, x + 4, 162, 97, PAL.ironDark, 'iron');
    // Lower iron spike tips
    g.box(x + 1, 74, 93, x + 3, 81, 96, PAL.ironMain, 'iron');
  }
  for (const hy of [92, 116, 140]) {
    g.box(14, hy, 92, 113, hy + 4, 97, PAL.ironMain, 'iron');
  }
  // Timber gate lintel beam
  g.box(12, 163, 82, 115, 171, 98, PAL.timberDark, 'timber');

  // Entablature frieze & cornice
  g.box(0, 203, 0, 127, 209, 122, PAL.terraMain, 'tile');
  g.box(0, 210, 0, 127, 218, 127, PAL.limeLight, 'ashlar');
  g.box(0, 219, 0, 127, 223, 124, PAL.travertineDeck, 'ashlar');

  if (options?.inspectGrid && !options._rootInspected) {
    options._rootInspected = true;
    options.inspectGrid(g, 'root');
  }
  return buildCraftAssetHandle(`${id}_gate_arch_lower_half`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * 8m W x 12m H x 8m half-D Central Gatehouse Bridge Gallery Upper (128 x 192 x 128).
 */
function buildGateArchUpperHalf(options) {
  const g = new VoxelCraftGrid(128, 192, 128, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  // Coffered classical gallery spanning between the twin towers
  g.box(0, 0, 0, 127, 114, 108, PAL.limeMain, 'ashlar');
  // Recessed colonnade loggia bay
  g.clearBox(18, 22, 92, 110, 92, 108);
  g.box(58, 22, 98, 69, 92, 108, PAL.limeLight, 'ashlar');
  // Bronze royal medallion/shield keystone over arch
  g.box(54, 96, 109, 73, 114, 116, PAL.bronzeMain, 'brass');
  g.box(58, 100, 117, 69, 110, 119, PAL.bronzeGlow, 'brass');

  // Entablature & projecting machicolation gallery
  g.box(0, 115, 0, 127, 122, 116, PAL.terraMain, 'tile');
  g.box(0, 123, 0, 127, 129, 124, PAL.limeLight, 'ashlar');

  // Dry top aqueduct channel passing straight over the gatehouse (zero water/blue!)
  g.box(0, 128, 0, 127, 134, 68, PAL.basaltMain, 'stone');
  g.box(0, 135, 0, 127, 137, 38, PAL.travertineDeck, 'ashlar');
  g.box(0, 135, 39, 127, 154, 60, PAL.limeMain, 'ashlar');
  g.box(0, 155, 36, 127, 159, 66, PAL.limeLight, 'ashlar');

  // Crenellated bridge-gate parapet
  g.box(0, 130, 96, 127, 148, 124, PAL.limeBase, 'ashlar');
  for (let x = 12; x < 118; x += 36) {
    g.box(x, 149, 98, x + 22, 166, 122, PAL.limeLight, 'ashlar');
    g.box(x - 2, 167, 96, x + 24, 171, 124, PAL.basaltTrim, 'stone');
  }

  if (options?.inspectGrid && !options._rootInspected) {
    options._rootInspected = true;
    options.inspectGrid(g, 'root');
  }
  return buildCraftAssetHandle(`${id}_gate_arch_upper_half`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * 8m W x 14m H x 8m half-D Twin Fortress Gate Tower Lower (128 x 224 x 128).
 */
function buildGateTowerLowerHalf(options) {
  const g = new VoxelCraftGrid(128, 224, 128, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  // Heavy battered dark basalt citadel tower plinth
  g.box(0, 0, 0, 127, 32, 127, PAL.basaltDark, 'stone');
  g.box(4, 33, 0, 123, 56, 120, PAL.basaltMain, 'stone');
  g.box(2, 57, 0, 125, 64, 124, PAL.basaltTrim, 'stone');

  // Coursed limestone tower shaft with corner buttress quoins
  g.box(8, 65, 0, 119, 204, 112, PAL.limeBase, 'ashlar');
  g.box(4, 65, 100, 26, 204, 118, PAL.limeLight, 'ashlar');
  g.box(101, 65, 100, 123, 204, 118, PAL.limeLight, 'ashlar');

  // Tall recessed arrow-slit lancet with iron grille
  g.clearBox(56, 98, 100, 71, 174, 112);
  g.box(62, 98, 102, 65, 174, 106, PAL.ironDark, 'iron');
  g.box(56, 134, 102, 71, 138, 106, PAL.ironMain, 'iron');

  // Belt frieze & projecting cornice flush with Y=14.0m
  g.box(2, 205, 0, 125, 211, 120, PAL.terraMain, 'tile');
  g.box(0, 212, 0, 127, 223, 126, PAL.limeLight, 'ashlar');

  if (options?.inspectGrid && !options._rootInspected) {
    options._rootInspected = true;
    options.inspectGrid(g, 'root');
  }
  return buildCraftAssetHandle(`${id}_gate_tower_lower_half`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * 8m W x 14m H x 8m half-D Twin Fortress Gate Tower Upper + Battlements (128 x 224 x 128).
 */
function buildGateTowerUpperHalf(options) {
  const g = new VoxelCraftGrid(128, 224, 128, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  // Upper limestone tower shaft flush on Y=14.0m
  g.box(10, 0, 0, 117, 178, 108, PAL.limeMain, 'ashlar');
  // Corner pilasters
  g.box(6, 0, 96, 26, 178, 114, PAL.limeLight, 'ashlar');
  g.box(101, 0, 96, 121, 178, 114, PAL.limeLight, 'ashlar');

  // Upper recessed arched belfry / lookout window with iron grille
  g.clearBox(48, 86, 94, 79, 148, 108);
  g.box(61, 86, 96, 66, 148, 100, PAL.ironDark, 'iron');
  g.box(48, 116, 96, 79, 120, 100, PAL.ironMain, 'iron');
  g.box(44, 149, 104, 83, 156, 112, PAL.limeLight, 'ashlar');

  // Aqueduct channel portal collar inside tower (Z=0..60, dry!)
  g.box(0, 128, 0, 127, 134, 68, PAL.basaltMain, 'stone');
  g.box(0, 135, 0, 127, 137, 38, PAL.travertineDeck, 'ashlar');

  // Projecting basalt machicolation corbels + terracotta frieze
  g.box(4, 168, 0, 123, 176, 116, PAL.terraMain, 'tile');
  for (let x = 10; x <= 106; x += 24) {
    g.box(x, 162, 112, x + 12, 177, 122, PAL.basaltMain, 'stone');
  }

  // Crenellated tower battlements
  g.box(0, 178, 0, 127, 198, 126, PAL.limeBase, 'ashlar');
  for (let x = 4; x < 120; x += 34) {
    g.box(x, 199, 106, x + 22, 218, 126, PAL.limeLight, 'ashlar');
    g.box(x - 2, 219, 104, x + 24, 223, 127, PAL.basaltTrim, 'stone');
  }
  // Corner bronze lantern sconce
  g.box(106, 199, 114, 116, 212, 124, PAL.bronzeMain, 'brass');
  g.box(108, 202, 116, 114, 209, 122, PAL.bronzeGlow, 'brass');

  if (options?.inspectGrid && !options._rootInspected) {
    options._rootInspected = true;
    options.inspectGrid(g, 'root');
  }
  return buildCraftAssetHandle(`${id}_gate_tower_upper_half`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * 8m W x 4m H x 8m half-D Pyramidal Dark Slate Tower Cap & Bronze Finial (128 x 64 x 128).
 */
function buildGateTowerRoofHalf(options) {
  const g = new VoxelCraftGrid(128, 64, 128, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });

  // Clean stepped pyramidal dark slate roof cap (6 tiers)
  const tiers = [
    [0, 7, 10, 117, 104, PAL.slateDark],
    [8, 15, 18, 109, 88, PAL.slateMain],
    [16, 23, 28, 99, 72, PAL.slateDark],
    [24, 31, 38, 89, 54, PAL.slateMain],
    [32, 39, 46, 81, 36, PAL.slateDark],
    [40, 45, 52, 75, 18, PAL.slateMain],
  ];
  for (const [y0, y1, x0, x1, z1, hex] of tiers) {
    g.box(x0, y0, 0, x1, y1, z1, hex, 'slate');
  }
  // Bronze finial spire at apex
  g.box(59, 46, 0, 68, 56, 8, PAL.bronzeDark, 'brass');
  g.box(61, 57, 0, 66, 63, 4, PAL.bronzeGlow, 'brass');

  if (options?.inspectGrid && !options._rootInspected) {
    options._rootInspected = true;
    options.inspectGrid(g, 'root');
  }
  return buildCraftAssetHandle(`${id}_gate_tower_roof_half`, g, {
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

export function build(ctx = {}) {
  const options = ctx && typeof ctx === 'object' ? { ...ctx, _rootInspected: false } : { _rootInspected: false };

  const vLowP = buildViaductLowerHalf(options);
  const vLowN = cloneHandle(vLowP, `${id}_vlow_n`, false, true);
  const vUpP = buildViaductUpperHalf(options);
  const vUpN = cloneHandle(vUpP, `${id}_vup_n`, false, true);

  const abLowP = buildAbutmentLowerHalf(options);
  const abLowN = cloneHandle(abLowP, `${id}_ablow_n`, false, true);
  const abUpP = buildAbutmentUpperHalf(options);
  const abUpN = cloneHandle(abUpP, `${id}_abup_n`, false, true);

  const gaLowP = buildGateArchLowerHalf(options);
  const gaLowN = cloneHandle(gaLowP, `${id}_galow_n`, false, true);
  const gaUpP = buildGateArchUpperHalf(options);
  const gaUpN = cloneHandle(gaUpP, `${id}_gaup_n`, false, true);

  const gtLowP = buildGateTowerLowerHalf(options);
  const gtLowN = cloneHandle(gtLowP, `${id}_gtlow_n`, false, true);
  const gtUpP = buildGateTowerUpperHalf(options);
  const gtUpN = cloneHandle(gtUpP, `${id}_gtup_n`, false, true);
  const gtRoofP = buildGateTowerRoofHalf(options);
  const gtRoofN = cloneHandle(gtRoofP, `${id}_gtroof_n`, false, true);

  const specs = [];
  const pushPair = (prefix, cx, y, _halfZP, _halfZN, pHandle, nHandle, mirrorX = false) => {
    const ph = mirrorX ? cloneHandle(pHandle, `${prefix}_px`, true, false) : pHandle;
    const nh = mirrorX ? cloneHandle(nHandle, `${prefix}_nx`, true, false) : nHandle;
    // Align each half's z=0 symmetry plane strictly to world Z=0.0 regardless of bounding-box depth
    const ozP = -ph.bounds.min.z;
    const ozN = -nh.bounds.max.z;
    specs.push({
      name: `${prefix}_p`,
      localOffset: [cx, y, ozP],
      handle: ph,
    });
    specs.push({
      name: `${prefix}_n`,
      localOffset: [cx, y, ozN],
      handle: nh,
    });
  };

  // West & East Grounded Fortress Abutments (X: -44..-32 and +32..+44, Z: -8..+8)
  pushPair('abutment_west_low', -38, 0, 4.0, -4.0, abLowP, abLowN, false);
  pushPair('abutment_west_up', -38, 14, 4.0, -4.0, abUpP, abUpN, false);
  pushPair('abutment_east_low', 38, 0, 4.0, -4.0, abLowP, abLowN, true);
  pushPair('abutment_east_up', 38, 14, 4.0, -4.0, abUpP, abUpN, true);

  // Flanking Two-Tier Viaduct Bays (4 x 10m bays: centers -27, -17, +17, +27)
  const bayXs = [-27, -17, 17, 27];
  bayXs.forEach((bx, idx) => {
    pushPair(`viaduct_${idx}_low`, bx, 0, 3.5, -3.5, idx === 0 ? vLowP : cloneHandle(vLowP, `${id}_vlp_${idx}`), idx === 0 ? vLowN : cloneHandle(vLowN, `${id}_vln_${idx}`), false);
    pushPair(`viaduct_${idx}_up`, bx, 14, 3.0, -3.0, idx === 0 ? vUpP : cloneHandle(vUpP, `${id}_vup_${idx}`), idx === 0 ? vUpN : cloneHandle(vUpN, `${id}_vun_${idx}`), false);
  });

  // Central Twin-Tower Gatehouse (West Tower @ -8, Gate Arch @ 0, East Tower @ +8)
  pushPair('tower_west_low', -8, 0, 4.0, -4.0, gtLowP, gtLowN, false);
  pushPair('tower_west_up', -8, 14, 4.0, -4.0, gtUpP, gtUpN, false);
  pushPair('tower_west_roof', -8, 28, 4.0, -4.0, gtRoofP, gtRoofN, false);

  pushPair('tower_east_low', 8, 0, 4.0, -4.0, gtLowP, gtLowN, true);
  pushPair('tower_east_up', 8, 14, 4.0, -4.0, gtUpP, gtUpN, true);
  pushPair('tower_east_roof', 8, 28, 4.0, -4.0, gtRoofP, gtRoofN, true);

  pushPair('gate_arch_low', 0, 0, 4.0, -4.0, gaLowP, gaLowN, false);
  pushPair('gate_arch_up', 0, 14, 4.0, -4.0, gaUpP, gaUpN, false);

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
    position: { x: s.localOffset[0], y: s.localOffset[1], z: s.localOffset[2] },
    localOffset: s.localOffset,
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers: s.handle.object3D.buffers || [],
    children: s.handle.object3D.children || [],
  }));

  const assembledBounds = computeAssembledBounds(parts);
  let vertexCount = 0;
  let triangleCount = 0;
  let solidVoxels = 0;
  for (const p of parts) {
    vertexCount += p.stats?.vertexCount || 0;
    triangleCount += p.stats?.triangleCount || 0;
    solidVoxels += p.stats?.solidVoxels || 0;
  }

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: id,
    assetId: id,
    bounds: assembledBounds,
    buffers: [],
    children,
    userData: {
      assetId: id,
      voxelSizeMeters: VS,
      plinth,
      slopeBearing,
      megacitySpec,
    },
    dispose() {
      for (const s of specs) s.handle.dispose?.();
      this.children.length = 0;
    },
  };

  return {
    id,
    entryId,
    assetId: id,
    name,
    category,
    voxelSizeMeters: VS,
    object3D,
    parts,
    bounds: assembledBounds,
    stats: Object.freeze({
      vertexCount,
      triangleCount,
      solidVoxels,
      partCount: parts.length,
      voxelSizeMeters: VS,
    }),
    plinth,
    slopeBearing,
    fluidContainers,
    atomicSpec,
    megacitySpec,
    get disposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

export const buildVisual = build;
export default build;

export const entry = Object.freeze({
  id,
  entryId,
  name,
  category,
  voxelSizeMeters: VS,
  bounds,
  plinth,
  slopeBearing,
  fluidContainers,
  atomicSpec,
  megacitySpec,
  buildVisual,
  build,
});

export const entries = Object.freeze([entry]);
