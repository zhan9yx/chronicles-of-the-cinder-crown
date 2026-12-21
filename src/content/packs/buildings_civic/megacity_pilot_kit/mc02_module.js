/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc02_module.js
 * MC-02: Outer Harbor Breakwater Seawall Segment (Tier 0, Zone A).
 *
 * Nominal envelope: 16m (W) x 6m (D) x 12m (H) -> exact 256 x 192 x 96 voxels at 0.0625m.
 * Bottom-center origin: x in [-8, +8], y in [0, 12], z in [-3, +3].
 * Pure fortified masonry breakwater structure: zero water voxels, zero kinetic parts.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'mc02_outer_harbor_seawall_segment';
export const kitId = 'MC-02';

const VS = 0.0625;
const DIM_X = 256; // 16.0m (4 structural bays of 4.0m = 64 voxels each)
const DIM_Y = 192; // 12.0m
const DIM_Z = 96;  // 6.0m

const NAME_ZH = '外港防波石墙段';
const NAME_EN = 'Outer Harbor Breakwater Seawall Segment';

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'iron',
  'brass',
  'emissive_rune',
]);

export const hydraulicSlots = Object.freeze({
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  hydroRotors: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

export const megacitySpec = Object.freeze({
  moduleId: entryId,
  kitId,
  dryHydraulic: false,
  hasKineticParts: false,
  hasStaticWaterVoxels: false,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_west_signal_brazier',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -7.125, y: 9.0, z: -1.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -7.125, y: 11.4375, z: -2.0625 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -7.125, y: 9.0, z: -0.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_east_signal_brazier',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 7.125, y: 9.0, z: -1.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 7.125, y: 11.4375, z: -2.0625 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 7.125, y: 9.0, z: -0.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_harbor_mooring_west',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -6.0, y: 1.0, z: 3.75 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -6.0, y: 1.5, z: 2.9375 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -6.0, y: 1.0, z: 4.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_harbor_mooring_center',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 3.75 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.5, z: 2.9375 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.0, z: 4.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_harbor_mooring_east',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 6.0, y: 1.0, z: 3.75 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 6.0, y: 1.5, z: 2.9375 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 6.0, y: 1.0, z: 4.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_rampart_stair_access',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 6.5, y: 9.0, z: 1.5 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 5.625, y: 9.0, z: 1.5 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 7.0, y: 9.0, z: 1.5 }), yaw: Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'mc02_west_signal_brazier',
      kind: 'light',
      socket: 'sock_west_signal_brazier',
      at: Object.freeze([-7.125, 11.4375, -2.0625]),
    }),
    Object.freeze({
      id: 'mc02_east_signal_brazier',
      kind: 'light',
      socket: 'sock_east_signal_brazier',
      at: Object.freeze([7.125, 11.4375, -2.0625]),
    }),
    Object.freeze({
      id: 'mc02_harbor_mooring_west',
      kind: 'control',
      socket: 'sock_harbor_mooring_west',
      at: Object.freeze([-6.0, 1.5, 2.9375]),
    }),
    Object.freeze({
      id: 'mc02_harbor_mooring_center',
      kind: 'control',
      socket: 'sock_harbor_mooring_center',
      at: Object.freeze([0.0, 1.5, 2.9375]),
    }),
    Object.freeze({
      id: 'mc02_harbor_mooring_east',
      kind: 'control',
      socket: 'sock_harbor_mooring_east',
      at: Object.freeze([6.0, 1.5, 2.9375]),
    }),
    Object.freeze({
      id: 'mc02_rampart_stair_access',
      kind: 'door',
      socket: 'sock_rampart_stair_access',
      at: Object.freeze([5.625, 9.0, 1.5]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: NAME_ZH,
  nameEn: NAME_EN,
  tierRange: Object.freeze(['Tier 0']),
  nominalSizeM: Object.freeze([16, 6, 12]),
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  dryHydraulic: false,
  hasKineticParts: false,
  semanticMaterials: Object.freeze({
    stone: Object.freeze({
      key: 'stone',
      role: 'battered_basalt_breakwater_masonry',
      paletteHex: Object.freeze([0x464d56, 0x4b5652, 0x525a64, 0x5e6670]),
    }),
    ashlar: Object.freeze({
      key: 'ashlar',
      role: 'dressed_granite_arch_coping_and_walkway',
      paletteHex: Object.freeze([0x6a727b, 0x777f88]),
    }),
    timber: Object.freeze({
      key: 'timber',
      role: 'oak_fender_beams_and_alcove_lintels',
      paletteHex: Object.freeze([0x594230]),
    }),
    iron: Object.freeze({
      key: 'iron',
      role: 'wrought_iron_mooring_rings_grilles_and_brazier_cradles',
      paletteHex: Object.freeze([0x2f343a]),
    }),
    brass: Object.freeze({
      key: 'brass',
      role: 'harbor_signal_brazier_bowls_and_mooring_bosses',
      paletteHex: Object.freeze([0xb58d46]),
    }),
    emissive_rune: Object.freeze({
      key: 'emissive_rune',
      role: 'harbor_signal_brazier_beacon_embers',
      paletteHex: Object.freeze([0xffa83c, 0xffcf6e]),
    }),
  }),
  mateSockets: Object.freeze([
    Object.freeze({
      id: 'mate_west_seam',
      axis: '-x',
      at: Object.freeze([-8.0, 0.0, 0.0]),
      normal: Object.freeze([-1, 0, 0]),
      spanM: Object.freeze([6.0, 12.0]),
    }),
    Object.freeze({
      id: 'mate_east_seam',
      axis: '+x',
      at: Object.freeze([8.0, 0.0, 0.0]),
      normal: Object.freeze([1, 0, 0]),
      spanM: Object.freeze([6.0, 12.0]),
    }),
    Object.freeze({
      id: 'mate_rampart_walkway_west',
      axis: '-x',
      at: Object.freeze([-8.0, 9.0, 0.25]),
      normal: Object.freeze([-1, 0, 0]),
      widthM: 3.875,
    }),
    Object.freeze({
      id: 'mate_rampart_walkway_east',
      axis: '+x',
      at: Object.freeze([8.0, 9.0, 0.25]),
      normal: Object.freeze([1, 0, 0]),
      widthM: 3.875,
    }),
    Object.freeze({
      id: 'mate_harbor_quay_apron',
      axis: '+z',
      at: Object.freeze([0.0, 0.0, 3.0]),
      normal: Object.freeze([0, 0, 1]),
      widthM: 16.0,
    }),
  ]),
  hydraulicSlots,
  kineticParts,
  interactionSockets,
  megacitySpec,
  atomicSpec,
});

export const spec = moduleMeta;

function bindFrameMaterial(frameStamp, defaultMatKey) {
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMatKey) => {
    frameStamp(u0, v0, d0, u1, v1, d1, color, key);
  };
}

function makeTidalBasaltSampler() {
  const wetBasalt = paint('ashlar', 0x464d56);
  const mossBasalt = paint('ashlar', 0x4b5652);
  const midBasalt = paint('ashlar', 0x525a64);
  const upperBasalt = paint('ashlar', 0x5e6670);

  return (x, y, z) => {
    const waveOffset = Math.round(
      Math.sin(x * 0.075) * 3.0 + Math.cos((x + z) * 0.14) * 1.5
    );
    const tideY = y + waveOffset;
    if (tideY < 16) {
      return wetBasalt(x, y, z);
    }
    if (tideY < 32) {
      const t = (tideY - 16) / 16;
      const mossBias = z < 36 ? 0.65 : 0.35;
      const blended = lerpColorHex(wetBasalt(x, y, z), mossBasalt(x, y, z), mossBias);
      return lerpColorHex(blended, midBasalt(x, y, z), t * 0.65);
    }
    if (tideY < 76) {
      const t = (tideY - 32) / 44;
      return lerpColorHex(midBasalt(x, y, z), upperBasalt(x, y, z), t * 0.55);
    }
    return upperBasalt(x, y, z);
  };
}

function stampCutwaterProw(g, centerX, baseY, topY, baseZ, wallZ, basaltFn, graniteFn) {
  const height = topY - baseY;
  for (let y = baseY; y <= topY; y += 1) {
    const t = (y - baseY) / Math.max(1, height);
    const prowZ = Math.round(baseZ + t * (wallZ - baseZ - 4));
    const maxHalfW = Math.max(2, Math.round(9 - t * 3));
    for (let z = prowZ; z <= wallZ; z += 1) {
      const depthFromTip = z - prowZ;
      const halfW = Math.min(maxHalfW, 1 + Math.floor(depthFromTip * 0.85));
      const x0 = Math.max(0, centerX - halfW);
      const x1 = Math.min(DIM_X - 1, centerX + halfW);
      const isCap = y >= topY - 2;
      g.box(x0, y, z, x1, y, z, isCap ? graniteFn : basaltFn, isCap ? 'ashlar' : 'stone');
    }
  }
}

function stampMooringRing(g, cx, cy, zWall, graniteFn, ironFn, brassFn) {
  // Dressed granite backing plate
  g.box(cx - 4, cy - 4, zWall - 1, cx + 4, cy + 4, zWall + 1, graniteFn, 'ashlar');
  // Wrought iron anchor plate and central boss
  g.box(cx - 2, cy - 2, zWall + 1, cx + 2, cy + 2, zWall + 2, ironFn, 'iron');
  g.box(cx - 1, cy - 1, zWall + 2, cx + 1, cy + 1, zWall + 3, brassFn, 'brass');
  // Hanging wrought iron mooring ring loop
  const ringPts = [
    [cx, cy, zWall + 3],
    [cx - 3, cy - 2, zWall + 3],
    [cx - 3, cy - 6, zWall + 3],
    [cx, cy - 8, zWall + 3],
    [cx + 3, cy - 6, zWall + 3],
    [cx + 3, cy - 2, zWall + 3],
    [cx, cy, zWall + 3],
  ];
  strand(g, ringPts, ironFn, 0, 'iron');
  // Reinforce ring thickness slightly for crisp silhouette at 0.0625m
  for (let dy = -6; dy <= -2; dy += 1) {
    g.set(cx - 3, cy + dy, zWall + 2, ironFn, 'iron');
    g.set(cx + 3, cy + dy, zWall + 2, ironFn, 'iron');
  }
  g.box(cx - 1, cy - 8, zWall + 2, cx + 1, cy - 7, zWall + 3, ironFn, 'iron');
}

function stampSignalBrazier(g, cx, baseY, cz, graniteFn, ironFn, brassFn) {
  // Stepped octagonal-feel granite pedestal atop corner pier
  g.box(cx - 7, baseY, cz - 7, cx + 7, baseY + 3, cz + 7, graniteFn, 'ashlar');
  g.box(cx - 6, baseY + 4, cz - 6, cx + 6, baseY + 7, cz + 6, graniteFn, 'ashlar');

  // Four wrought-iron cradle legs rising from pedestal
  const legY0 = baseY + 8;
  const legY1 = baseY + 14;
  for (const sx of [-4, 4]) {
    for (const sz of [-4, 4]) {
      strand(
        g,
        [
          [cx + sx, legY0, cz + sz],
          [cx + Math.round(sx * 0.75), legY0 + 3, cz + Math.round(sz * 0.75)],
          [cx + sx, legY1, cz + sz],
        ],
        ironFn,
        0,
        'iron'
      );
      g.box(
        cx + sx - 1,
        legY0,
        cz + sz - 1,
        cx + sx,
        legY0 + 1,
        cz + sz,
        ironFn,
        'iron'
      );
    }
  }

  // Central iron tie ring
  g.box(cx - 3, legY0 + 2, cz - 3, cx + 3, legY0 + 3, cz + 3, ironFn, 'iron');

  // Brass bowl & flared collar (baseY + 14 .. baseY + 21)
  const bowlY = baseY + 14;
  g.box(cx - 4, bowlY, cz - 4, cx + 4, bowlY + 1, cz + 4, ironFn, 'iron');
  g.box(cx - 5, bowlY + 2, cz - 5, cx + 5, bowlY + 4, cz + 5, brassFn, 'brass');
  g.box(cx - 6, bowlY + 5, cz - 6, cx + 6, bowlY + 6, cz + 6, brassFn, 'brass');

  // Hollow interior of fire bowl
  g.clearBox(cx - 4, bowlY + 3, cz - 4, cx + 4, bowlY + 7, cz + 4);

  // Corner iron fire-basket bars and brass corner finials peaking at baseY + 25 (<= 191)
  for (const sx of [-6, 6]) {
    for (const sz of [-6, 6]) {
      g.box(cx + sx, bowlY + 5, cz + sz, cx + sx, bowlY + 9, cz + sz, ironFn, 'iron');
      g.set(cx + sx, bowlY + 10, cz + sz, brassFn, 'brass');
    }
  }
  // Upper wrought-iron grate rim
  g.box(cx - 6, bowlY + 8, cz - 6, cx + 6, bowlY + 8, cz - 6, ironFn, 'iron');
  g.box(cx - 6, bowlY + 8, cz + 6, cx + 6, bowlY + 8, cz + 6, ironFn, 'iron');
  g.box(cx - 6, bowlY + 8, cz - 6, cx - 6, bowlY + 8, cz + 6, ironFn, 'iron');
  g.box(cx + 6, bowlY + 8, cz - 6, cx + 6, bowlY + 8, cz + 6, ironFn, 'iron');

  // Glowing harbor beacon ember bed & flame core (emissive_rune)
  const emberDark = 0xd96b1f;
  const emberMid = 0xffa83c;
  const emberBright = 0xffcf6e;
  g.box(cx - 4, bowlY + 3, cz - 4, cx + 4, bowlY + 5, cz + 4, emberDark, 'emissive_rune');
  g.box(cx - 3, bowlY + 6, cz - 3, cx + 3, bowlY + 7, cz + 3, emberMid, 'emissive_rune');
  g.box(cx - 2, bowlY + 8, cz - 2, cx + 2, bowlY + 9, cz + 2, emberBright, 'emissive_rune');
  g.box(cx - 1, bowlY + 10, cz - 1, cx + 1, bowlY + 11, cz + 1, emberBright, 'emissive_rune');
}

function buildSeawallGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  // 1-voxel procedural material painters (VoxelV3SurfaceCraft.paint)
  const basaltFn = makeTidalBasaltSampler();
  const darkJointFn = paint('ashlar', 0x464d56);
  const graniteFn = paint('ashlar', 0x6a727b);
  const keystoneFn = paint('ashlar', 0x777f88);
  const oakFn = paint('timber', 0x594230);
  const ironFn = paint('metal', 0x2f343a);
  const brassFn = paint('metal', 0xb58d46);
  const walkwayFn = (x, y, z) => {
    const flagJoint = x % 12 === 0 || z % 12 === 0;
    return flagJoint ? shadeColorHex(graniteFn(x, y, z), 0.78) : graniteFn(x, y, z);
  };

  // -------------------------------------------------------------------------
  // 1. HEAVY BATTERED BASALT BREAKWATER PLINTH (y = 0..51, z = 0..95)
  // Guarantees exact 256 x 96 footprint at y = 0 (minVX=0..maxVX=255, minVZ=0..maxVZ=95).
  // -------------------------------------------------------------------------
  g.box(0, 0, 0, 255, 15, 95, basaltFn, 'stone');
  g.box(0, 16, 4, 255, 27, 94, basaltFn, 'stone');
  g.box(0, 28, 9, 255, 39, 92, basaltFn, 'stone');
  g.box(0, 40, 14, 255, 51, 90, basaltFn, 'stone');

  // Seaward plinth granite bevel coping & harbor quay edge coping
  g.box(0, 14, 0, 255, 15, 4, graniteFn, 'ashlar');
  g.box(0, 26, 4, 255, 27, 9, graniteFn, 'ashlar');
  g.box(0, 38, 9, 255, 39, 14, graniteFn, 'ashlar');
  g.box(0, 49, 13, 255, 51, 17, graniteFn, 'ashlar');
  g.box(0, 13, 88, 255, 15, 95, graniteFn, 'ashlar');

  // Harbor-side quay timber rub-rail bumper beams bolted with iron brackets
  for (const bx of [32, 96, 160, 224]) {
    g.box(bx - 22, 6, 94, bx + 22, 9, 95, oakFn, 'timber');
    for (const clampX of [bx - 18, bx, bx + 18]) {
      g.box(clampX - 1, 5, 94, clampX + 1, 10, 95, ironFn, 'iron');
    }
  }

  // -------------------------------------------------------------------------
  // 2. MAIN FORTIFIED CURTAIN WALL BODY (y = 52..143, z = 18..86)
  // -------------------------------------------------------------------------
  g.box(0, 52, 18, 255, 143, 86, basaltFn, 'stone');

  // Granite horizontal stringcourses along seaward face
  g.box(0, 88, 16, 255, 91, 19, graniteFn, 'ashlar');
  g.box(0, 124, 17, 255, 127, 19, graniteFn, 'ashlar');

  // -------------------------------------------------------------------------
  // 3. SEAWARD WAVE-DEFLECTING CUTWATER BUTTRESSES (4.0m structural bays)
  // Uses ArchitecturalRelief.wallFrame('rear') + steppedPier.
  // -------------------------------------------------------------------------
  const seawardStoneFrame = bindFrameMaterial(wallFrame(g, 'rear', 18), 'stone');
  const seawardBayCenters = [10, 64, 128, 192, 245];
  for (const cx of seawardBayCenters) {
    steppedPier(seawardStoneFrame, {
      center: cx,
      base: 16,
      spring: 136,
      half: 7,
      stone: basaltFn,
      trim: graniteFn,
    });
    // Tapered triangular wave-splitting cutwater prow projecting toward z = 1
    stampCutwaterProw(g, cx, 0, 90, 1, 15, basaltFn, graniteFn);
  }

  // Flush mate-edge granite quoins at x = 0..2 and x = 253..255 so modules lock cleanly
  for (let y = 16; y < 140; y += 12) {
    const longCourse = ((y - 16) / 12) % 2 === 0;
    const w = longCourse ? 5 : 3;
    g.box(0, y, 16, w, y + 7, 22, graniteFn, 'ashlar');
    g.box(255 - w, y, 16, 255, y + 7, 22, graniteFn, 'ashlar');
  }

  // -------------------------------------------------------------------------
  // 4. HARBOR-SIDE BLIND RELIEVING ARCHES, GUARD ALCOVES & MOORING RINGS
  // Uses ArchitecturalRelief.wallFrame('front') + archRing + steppedPier.
  // -------------------------------------------------------------------------
  const harborStoneFrame = bindFrameMaterial(wallFrame(g, 'front', 86), 'stone');
  const harborAshlarFrame = bindFrameMaterial(wallFrame(g, 'front', 86), 'ashlar');

  // Structural bay pilasters on harbor face at exact 4.0m intervals (64, 128, 192) + end piers
  for (const px of [8, 64, 128, 192, 247]) {
    steppedPier(harborStoneFrame, {
      center: px,
      base: 16,
      spring: 128,
      half: 5,
      stone: basaltFn,
      trim: graniteFn,
    });
  }

  // Four blind relieving arches across the 4 structural bays (centers 32, 96, 160, 224)
  const harborBayCenters = [32, 96, 160, 224];
  for (let bi = 0; bi < harborBayCenters.length; bi += 1) {
    const cx = harborBayCenters[bi];
    const springY = bi === 3 ? 80 : 94;
    const archR = bi === 3 ? 16 : 18;
    const recessDepth = bi === 3 ? 14 : 18;

    // Carve deep blind arch alcove recess into harbor wall
    g.clearBox(cx - archR, 16, 86 - recessDepth, cx + archR, springY, 89);
    for (let dx = -archR; dx <= archR; dx += 1) {
      const archH = Math.floor(Math.sqrt(Math.max(0, archR * archR - dx * dx)));
      g.clearBox(cx + dx, springY, 86 - recessDepth, cx + dx, springY + archH, 89);
    }

    // Stamp dressed granite arch ring voussoirs & keystone
    archRing(harborAshlarFrame, {
      center: cx,
      spring: springY,
      radius: archR,
      thickness: 5,
      depth: 8,
      stone: graniteFn,
      joint: darkJointFn,
      key: keystoneFn,
    });

    // Impost granite blocks at arch springline
    g.box(cx - archR - 5, springY - 3, 82, cx - archR + 1, springY, 90, graniteFn, 'ashlar');
    g.box(cx + archR - 1, springY - 3, 82, cx + archR + 5, springY, 90, graniteFn, 'ashlar');

    // Guard alcove interior details (Bays 0 and 1): stone bench, timber lintel, iron lantern hook
    if (bi === 0 || bi === 1) {
      // Recessed stone guard bench
      g.box(cx - 12, 16, 70, cx + 12, 23, 78, graniteFn, 'ashlar');
      // Heavy oak lintel beam & side posts inside alcove
      g.box(cx - 14, 62, 70, cx + 14, 66, 74, oakFn, 'timber');
      g.box(cx - 14, 24, 70, cx - 11, 61, 73, oakFn, 'timber');
      g.box(cx + 11, 24, 70, cx + 14, 61, 73, oakFn, 'timber');
      // Iron wall-mounted mooring / weapon rack rail inside alcove
      g.box(cx - 8, 44, 69, cx + 8, 45, 70, ironFn, 'iron');
      // Small recessed ventilation slit high in alcove back wall
      g.clearBox(cx - 1, 74, 62, cx + 1, 90, 69);
      g.box(cx, 74, 66, cx, 90, 66, ironFn, 'iron');
    } else if (bi === 2) {
      // Bay 2: Harbor master mooring & hawser supply alcove with oak bollards & iron grille
      g.box(cx - 14, 16, 72, cx + 14, 20, 82, graniteFn, 'ashlar');
      g.box(cx - 11, 21, 75, cx - 7, 36, 79, oakFn, 'timber');
      g.box(cx + 7, 21, 75, cx + 11, 36, 79, oakFn, 'timber');
      g.box(cx - 11, 34, 75, cx - 7, 36, 79, ironFn, 'iron');
      g.box(cx + 7, 34, 75, cx + 11, 36, 79, ironFn, 'iron');
      // Timber cross-beam & iron hanging ring
      g.box(cx - 15, 68, 71, cx + 15, 72, 75, oakFn, 'timber');
      g.box(cx - 1, 60, 72, cx + 1, 67, 74, ironFn, 'iron');
    }
  }

  // Harbor-side mooring iron rings on quay face (all 4 structural piers/bays)
  for (const mx of [32, 96, 128, 160, 224]) {
    stampMooringRing(g, mx, 24, 91, graniteFn, ironFn, brassFn);
  }

  // -------------------------------------------------------------------------
  // 5. EMBEDDED STONE RAMPART STAIR FLIGHT (0.1875m x 0.375m = 3 x 6 voxel steps)
  // Upper parapet access flight embedded in Bay 3 harbor side (y = 108..144)
  // ascending 12 steps (36 voxels rise = 2.25m, 72 voxels run = 4.5m) to walkway.
  // -------------------------------------------------------------------------
  const STAIR_RISE = 3;  // 0.1875m
  const STAIR_TREAD = 6; // 0.375m
  const STAIR_STEPS = 12;
  const stairStartX = 176;
  const stairBaseY = 108;
  const stairZ0 = 66;
  const stairZ1 = 83;

  // Carve recessed stair gallery pocket into upper harbor wall
  g.clearBox(stairStartX, stairBaseY, stairZ0, stairStartX + STAIR_STEPS * STAIR_TREAD + 4, 158, 88);

  // Build granite stair landing at bottom of upper flight
  g.box(stairStartX - 10, stairBaseY - 4, stairZ0, stairStartX, stairBaseY - 1, 88, graniteFn, 'ashlar');
  // Corbel support underneath stair landing
  g.box(stairStartX - 10, stairBaseY - 8, 82, stairStartX + 4, stairBaseY - 5, 87, basaltFn, 'stone');

  // Build exact 3-voxel rise x 6-voxel tread stone steps up to y = 144
  for (let s = 0; s < STAIR_STEPS; s += 1) {
    const sx0 = stairStartX + s * STAIR_TREAD;
    const sx1 = sx0 + STAIR_TREAD - 1;
    const stepTopY = stairBaseY + (s + 1) * STAIR_RISE - 1;
    g.box(sx0, stairBaseY - 4, stairZ0, sx1, stepTopY, stairZ1, basaltFn, 'stone');
    g.box(sx0, stepTopY, stairZ0, sx1, stepTopY, stairZ1, graniteFn, 'ashlar');
    // Stepped outer stone safety curb along harbor edge of stair
    g.box(sx0, stepTopY + 1, stairZ1 + 1, sx1, stepTopY + 10, stairZ1 + 4, graniteFn, 'ashlar');
  }

  // Harbor quay apron lower access steps (4 steps of exact 3 x 6 voxels at Bay 3 quay edge)
  for (let s = 0; s < 4; s += 1) {
    const sx0 = 228 + s * STAIR_TREAD;
    const sx1 = Math.min(255, sx0 + STAIR_TREAD - 1);
    const syTop = (s + 1) * STAIR_RISE - 1;
    g.clearBox(sx0, syTop + 1, 88, sx1, 15, 95);
    g.box(sx0, 0, 88, sx1, syTop, 95, graniteFn, 'ashlar');
  }

  // -------------------------------------------------------------------------
  // 6. STONE MACHICOLATION CORBELS & UPPER RAMPART WALKWAY (y = 128..144)
  // -------------------------------------------------------------------------
  // Seaward stepped stone machicolation corbels every 16 voxels (1.0m)
  for (let cx = 8; cx <= 248; cx += 16) {
    g.box(cx - 2, 128, 14, cx + 2, 132, 18, graniteFn, 'ashlar');
    g.box(cx - 2, 133, 11, cx + 2, 137, 18, graniteFn, 'ashlar');
    g.box(cx - 3, 138, 8, cx + 3, 142, 18, graniteFn, 'ashlar');
  }

  // Overhanging seaward parapet cornice & machicolation gallery slab
  g.box(0, 141, 7, 255, 144, 21, graniteFn, 'ashlar');
  // Carve real machicolation drop slots between corbels
  for (let cx = 16; cx <= 240; cx += 16) {
    g.clearBox(cx - 3, 138, 10, cx + 3, 144, 14);
  }

  // Harbor-side upper cornice molding
  g.box(0, 139, 85, 255, 144, 90, graniteFn, 'ashlar');
  // Re-clear stair exit opening through harbor cornice
  g.clearBox(stairStartX + STAIR_STEPS * STAIR_TREAD - 18, 140, stairZ0, stairStartX + STAIR_STEPS * STAIR_TREAD + 4, 158, 90);

  // Rampart patrol walkway paving at y = 144 (9.0m)
  g.box(0, 142, 22, 255, 144, 84, walkwayFn, 'ashlar');

  // Re-clear stair headroom along the embedded stair flight
  for (let s = 0; s < STAIR_STEPS; s += 1) {
    const sx0 = stairStartX + s * STAIR_TREAD;
    const sx1 = sx0 + STAIR_TREAD - 1;
    const stepTopY = stairBaseY + (s + 1) * STAIR_RISE - 1;
    g.clearBox(sx0, stepTopY + 1, stairZ0, sx1, 158, stairZ1);
  }

  // Harbor-side low parapet wall (y = 145..160, z = 83..88), open at stair exit
  g.box(0, 145, 83, 226, 158, 88, basaltFn, 'stone');
  g.box(0, 159, 82, 226, 161, 89, graniteFn, 'ashlar');
  // End parapet return after stair exit
  g.box(250, 145, 83, 255, 158, 88, basaltFn, 'stone');
  g.box(250, 159, 82, 255, 161, 89, graniteFn, 'ashlar');

  // -------------------------------------------------------------------------
  // 7. SEAWARD CRENELLATED BATTLEMENT, MERLONS & ARROW-SLIT EMBRASURES (y = 145..191)
  // -------------------------------------------------------------------------
  // Continuous lower breastwork wall (y = 145..162)
  g.box(0, 145, 9, 255, 162, 21, basaltFn, 'stone');
  // Granite embrasure sill coping across breastwork top
  g.box(0, 161, 8, 255, 163, 22, graniteFn, 'ashlar');

  // Corner brazier bastion pedestals at x = 0..27 and x = 228..255 (height y = 164..166)
  g.box(0, 164, 8, 27, 165, 22, graniteFn, 'ashlar');
  g.box(228, 164, 8, 255, 165, 22, graniteFn, 'ashlar');

  // Heavy battlement merlons peaking at exact y = 191 (12.0m)
  const merlonSpans = [
    [40, 74],
    [92, 126],
    [144, 178],
    [196, 218],
  ];
  for (const [mx0, mx1] of merlonSpans) {
    // Merlon masonry body
    g.box(mx0, 164, 9, mx1, 187, 21, basaltFn, 'stone');
    // Overhanging beveled granite merlon cap reaching exact y = 191
    g.box(mx0 - 1, 188, 7, mx1 + 1, 189, 23, graniteFn, 'ashlar');
    g.box(mx0, 190, 9, mx1, 191, 21, graniteFn, 'ashlar');

    // Recessed arrow-slit embrasure carved into center of each merlon
    const midX = Math.floor((mx0 + mx1) / 2);
    // Narrow exterior firing slit on seaward face
    g.clearBox(midX - 1, 155, 9, midX + 1, 181, 13);
    // Crosslet horizontal sighting notch
    g.clearBox(midX - 3, 171, 9, midX + 3, 173, 13);
    // Splayed interior archer's firing niche on walkway side
    g.clearBox(midX - 4, 153, 14, midX + 4, 182, 21);
    g.clearBox(midX - 2, 155, 12, midX + 2, 181, 15);
    // Granite sill & lintel framing the arrow slit
    g.box(midX - 4, 152, 13, midX + 4, 153, 21, graniteFn, 'ashlar');
    g.box(midX - 4, 182, 13, midX + 4, 183, 21, graniteFn, 'ashlar');
    // Wrought-iron central defense bar inside arrow slit
    g.box(midX, 156, 12, midX, 180, 12, ironFn, 'iron');
  }

  // -------------------------------------------------------------------------
  // 8. CORNER PIER HARBOR SIGNAL BRAZIERS (brass, iron, emissive_rune)
  // Peak at y = 191 (12.0m), mounted atop the west and east corner piers.
  // -------------------------------------------------------------------------
  stampSignalBrazier(g, 14, 166, 15, graniteFn, ironFn, brassFn);
  stampSignalBrazier(g, 241, 166, 15, graniteFn, ironFn, brassFn);

  return g;
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const options = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = buildSeawallGrid();
  const handle = finish(entryId, g, options, {
    kitId,
    voxelSizeMeters: VS,
    metadata: moduleMeta,
    hydraulicSlots,
    kineticParts,
    interactionSockets,
    megacitySpec,
    atomicSpec,
    glassPanes: [],
    clothParts: [],
  });

  const object3D = handle.object3D;
  const parts = Object.freeze([
    Object.freeze({
      name: 'seawall_segment_main',
      localOffset: Object.freeze({ x: 0, y: 0, z: 0 }),
      bounds: handle.bounds,
      stats: handle.stats,
    }),
  ]);

  return {
    assetId: entryId,
    kitId,
    craftTier: handle.craftTier,
    voxelSizeMeters: VS,
    object3D,
    parts,
    bounds: handle.bounds,
    stats: handle.stats,
    metadata: moduleMeta,
    hydraulicSlots,
    kineticParts,
    interactionSockets,
    megacitySpec,
    atomicSpec,
    glassPanes: [],
    clothParts: [],
    get disposed() {
      return handle.disposed;
    },
    isDisposed() {
      return handle.isDisposed();
    },
    dispose() {
      handle.dispose();
    },
  };
}

export const buildVisual = build;
export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[16,12,6],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":6.4,"hz":2.4,"floorY":0,"ceiling":10.2}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
