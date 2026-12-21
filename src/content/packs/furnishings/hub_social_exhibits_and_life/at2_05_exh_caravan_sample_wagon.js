/**
 * c9_exh_caravan_sample_wagon - 商队样品展示篷车 (Painted Caravan Sample Display Wagon)
 * AT2-05 Seat 8 standalone atomic mastercraft module (Skill 16 + 18, pure-local, zero-conflict).
 *
 * Atomic design highlights:
 * - Pure host merchant display wagon: zero baked spice jars, fabric bolts, ceramic vases,
 *   hanging lanterns, or cargo crates; all wares and cargo dock through atomicSpec ports
 * - Grounded iron-shod 8-spoked wooden wagon wheels and front iron-shod parking prop-legs
 *   flush at Y = 0.0m, with twin curved pulling shafts and painted crimson-and-gold timber rails
 * - Fold-out left and right side-wing sample counter flaps (side_wing_counter_left / right)
 *   supported by iron braces, empty stepped interior display ledges, and an empty rear cargo
 *   compartment with hinged drop tailgate (rear_tailgate)
 * - Arched striped crimson-and-cream canvas canopy over curved oak hoop ribs, paired with
 *   top-pinned clothParts eaves valances and a gilt-compass caravan crest wooden signboard
 * - Full v1 atomicSpec validated by readAtomicSpec: dual side-wing surfaces, stepped sample
 *   display, rear cargo bay, 10-slot cargo storage matching storageProfile.slots, and crest text
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.02;
const W = 114;
const H = 114;
const D = 136;

const CX = 57;
const CZ = 68;

const WING_TOP_Y = 44;

function toWorldX(vx) {
  return +((vx - CX) * VS).toFixed(4);
}

function toWorldY(vy) {
  return +(vy * VS).toFixed(4);
}

function toWorldZ(vz) {
  return +((vz - CZ) * VS).toFixed(4);
}

export const entryId = 'c9_exh_caravan_sample_wagon';

export const spec = Object.freeze({
  id: entryId,
  name: '商队样品展示篷车',
  nameEn: 'Painted Caravan Sample Display Wagon',
  category: 'furnishing',
  functionalSlotType: 'counter',
  lore: '铁箍辐条木轮支撑的彩绘木栏商队展车，车身两侧装有可展开样品货架台板，车内设阶梯空置展台与尾部空置货舱格，上方架起红白条纹弧形帆布篷架，车头悬商队罗盘徽章木牌与拉车木辕。',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 2,
  heightM: toWorldY(112),
  palette: Object.freeze({
    oakDark: 0x452b1b,
    oakMain: 0x7b5233,
    pineLight: 0xb68454,
    paintCrimson: 0x9f2c2f,
    paintTeal: 0x2a5f68,
    canvasCream: 0xf1e6ce,
    ironDark: 0x2b2d34,
    brassGold: 0xe2b349,
  }),
});

export const furnishingMeta = Object.freeze({
  surfaceTopY: toWorldY(WING_TOP_Y),
  storageProfile: Object.freeze({
    slots: 10,
    kind: 'caravan_underbed_cargo_locker',
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'side_wing_counter_left',
      kind: 'hinge_flap',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(22), toWorldY(42), toWorldZ(53)]),
      minRad: 0,
      maxRad: 1.5708,
    }),
    Object.freeze({
      node: 'side_wing_counter_right',
      kind: 'hinge_flap',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(92), toWorldY(42), toWorldZ(53)]),
      minRad: -1.5708,
      maxRad: 0,
    }),
    Object.freeze({
      node: 'rear_tailgate',
      kind: 'hinge_flap',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(57), toWorldY(28), toWorldZ(108)]),
      minRad: 0,
      maxRad: 1.5708,
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_wing_left',
      actionId: 'inspect_caravan_samples_left',
      part: 'side_wing_counter_left',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: -1.48, y: 0.0, z: -0.3 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: -1.16, y: 0.0, z: -0.3 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: -1.66, y: 0.0, z: -0.3 }),
      }),
      yawRad: Math.PI / 2,
    }),
    Object.freeze({
      id: 'sock_wing_right',
      actionId: 'inspect_caravan_samples_right',
      part: 'side_wing_counter_right',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 1.48, y: 0.0, z: -0.3 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 1.16, y: 0.0, z: -0.3 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 1.66, y: 0.0, z: -0.3 }),
      }),
      yawRad: -Math.PI / 2,
    }),
    Object.freeze({
      id: 'sock_center_display',
      actionId: 'inspect_caravan_samples',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 1.44, y: 0.0, z: -0.18 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 1.12, y: 0.0, z: -0.18 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 1.62, y: 0.0, z: -0.18 }),
      }),
      yawRad: -Math.PI / 2,
    }),
    Object.freeze({
      id: 'sock_rear_cargo',
      actionId: 'load_caravan_cargo',
      part: 'rear_tailgate',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.44 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.06 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.62 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_crest_sign',
      actionId: 'read_caravan_crest_board',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: -1.52 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: -1.16 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: -1.7 }),
      }),
      yawRad: 0,
    }),
  ]),
});

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'left_wing_sample_surface',
      kind: 'surface',
      socket: 'sock_wing_left',
      node: 'side_wing_counter_left',
      at: [toWorldX(13), toWorldY(WING_TOP_Y), toWorldZ(53)],
      accepts: ['spice_jar', 'ceramic_vase', 'fabric_bolt', 'trade_sample', 'lantern'],
      clearanceM: [0.32, 0.42, 0.92],
    },
    {
      id: 'right_wing_sample_surface',
      kind: 'surface',
      socket: 'sock_wing_right',
      node: 'side_wing_counter_right',
      at: [toWorldX(101), toWorldY(WING_TOP_Y), toWorldZ(53)],
      accepts: ['spice_jar', 'ceramic_vase', 'fabric_bolt', 'trade_sample', 'lantern'],
      clearanceM: [0.32, 0.42, 0.92],
    },
    {
      id: 'stepped_sample_tier_display',
      kind: 'display',
      socket: 'sock_center_display',
      at: [toWorldX(57), toWorldY(38), toWorldZ(52)],
      accepts: ['spice_jar', 'fabric_bolt', 'ceramic_vase', 'ore_specimen', 'trade_sample'],
      clearanceM: [1.16, 0.56, 0.94],
    },
    {
      id: 'rear_bed_cargo_bay',
      kind: 'cargo',
      socket: 'sock_rear_cargo',
      node: 'rear_tailgate',
      at: [toWorldX(57), toWorldY(29), toWorldZ(92)],
      accepts: ['trade_crate', 'cargo_sack', 'fabric_bolt', 'supply_barrel'],
      clearanceM: [1.22, 0.72, 0.56],
    },
    {
      id: 'underbed_cargo_storage',
      kind: 'storage',
      socket: 'sock_rear_cargo',
      node: 'rear_tailgate',
      at: [toWorldX(57), toWorldY(24), toWorldZ(92)],
      accepts: ['trade_crate', 'spice_jar', 'fabric_bolt', 'ledger_book', 'trade_sample'],
      slots: 10,
    },
    {
      id: 'caravan_crest_signboard_text',
      kind: 'text',
      socket: 'sock_crest_sign',
      at: [toWorldX(57), toWorldY(83), toWorldZ(21)],
    },
  ],
};

function drawSpokedWheel(g, x0, x1, cy, cz, radius, P, detailed) {
  const rimInner = radius - 3;
  const tireInner = radius - 1.4;
  // Iron-shod wooden rim ring grounded cleanly at y = cy - radius = 0
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      const dist = Math.hypot(dy, dz);
      if (dist <= radius && dist >= rimInner) {
        const y = cy + dy;
        const z = cz + dz;
        if (y >= 0 && y < H && z >= 0 && z < D) {
          const isTire = dist >= tireInner;
          g.box(x0, y, z, x1, y, z, isTire ? P.ironDark : P.oakDark, isTire ? 'metal' : 'wood');
        }
      }
    }
  }
  // Hub nave & brass axle cap
  g.box(x0 - 1, cy - 3, cz - 3, x1 + 1, cy + 3, cz + 3, P.oakMain, 'wood');
  g.box(x0 - 1, cy - 1, cz - 1, x1 + 1, cy + 1, cz + 1, P.brassGold, 'metal');

  // Cardinal spokes (vertical and horizontal)
  g.box(x0 + 1, cy - rimInner, cz - 1, x1 - 1, cy + rimInner, cz + 1, P.oakMain, 'wood');
  g.box(x0 + 1, cy - 1, cz - rimInner, x1 - 1, cy + 1, cz + rimInner, P.oakMain, 'wood');

  // Diagonal spokes in LOD0 for 8-spoked merchant craft detail
  if (detailed) {
    const diagMax = Math.floor(rimInner * 0.72);
    for (let d = -diagMax; d <= diagMax; d += 1) {
      g.box(x0 + 1, cy + d, cz + d, x1 - 1, cy + d, cz + d, P.oakMain, 'wood');
      g.box(x0 + 1, cy + d, cz - d, x1 - 1, cy + d, cz - d, P.oakMain, 'wood');
    }
  }
}

function alignBuffersGroundZero(handle) {
  if (!handle?.object3D?.buffers) return;
  let minY = Infinity;
  for (let bi = 0; bi < handle.object3D.buffers.length; bi += 1) {
    const pos = handle.object3D.buffers[bi].positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  const deltaY = Number.isFinite(minY) ? -minY : 0;
  if (Math.abs(deltaY) > 1e-6) {
    for (let bi = 0; bi < handle.object3D.buffers.length; bi += 1) {
      const buf = handle.object3D.buffers[bi];
      const pos = buf.positions;
      if (pos) {
        for (let i = 1; i < pos.length; i += 3) {
          pos[i] += deltaY;
        }
      }
      if (buf.bounds) {
        buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(4);
      }
    }
    if (handle.bounds) {
      handle.bounds.min.y = +(handle.bounds.min.y + deltaY).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + deltaY).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
  if (handle.object3D) {
    handle.object3D.bounds = handle.bounds;
  }
}

export function build(id = entryId, ctx = {}) {
  const lod = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const detailed = lod === 0;

  const g = _w7CraftPaint(grid(W, H, D, VS));
  const P = spec.palette;

  // 1. Grounded iron-shod 8-spoked wheels (radius 18, center y = 18, z = 68 -> bottom flush at y = 0)
  drawSpokedWheel(g, 13, 17, 18, 68, 18, P, detailed);
  drawSpokedWheel(g, 97, 101, 18, 68, 18, P, detailed);

  // Transverse wrought-iron axle housing spanning both wheels
  g.box(16, 17, 66, 98, 20, 70, P.ironDark, 'metal');

  // 2. Longitudinal chassis rails, grounded front parking prop-legs (Y = 0), and twin pulling shafts
  for (const rx of [28, 86]) {
    g.box(rx - 2, 20, 22, rx + 2, 24, 110, P.oakDark, 'wood');
    // Front parking prop-legs grounded solidly to Y = 0
    g.box(rx - 2, 0, 27, rx + 2, 3, 31, P.ironDark, 'metal');
    g.box(rx - 2, 4, 27, rx + 2, 20, 31, P.oakDark, 'wood');
    // Twin forward pulling wooden shafts (z = 2..22)
    g.box(rx - 1, 22, 2, rx + 1, 25, 22, P.oakMain, 'wood');
    if (detailed) {
      g.box(rx - 1, 22, 2, rx + 1, 25, 4, P.brassGold, 'metal'); // brass shaft tip ferrule
    }
  }
  // Front singletree yoke crossbar linking both pulling shafts
  g.box(27, 22, 8, 87, 24, 11, P.oakDark, 'wood');
  if (detailed) {
    g.box(55, 22, 6, 59, 24, 9, P.brassGold, 'metal'); // center hitch ring
  }

  // 3. Wagon bed deck & painted crimson-and-gold timber sideboards (x = 22..92, y = 24..42, z = 24..108)
  g.box(22, 24, 24, 92, 27, 108, P.oakMain, 'wood');
  // Left & right painted sideboards
  for (const sx of [22, 90]) {
    g.box(sx, 28, 24, sx + 2, 42, 108, P.oakDark, 'wood');
    g.box(sx, 31, 28, sx + 2, 39, 104, P.paintCrimson, 'wood');
    if (detailed) {
      // Decorative gold-painted trim band & vertical teal panel dividers
      g.box(sx, 30, 28, sx + 2, 30, 104, P.brassGold, 'metal');
      g.box(sx, 40, 28, sx + 2, 40, 104, P.brassGold, 'metal');
      for (let pz = 34; pz <= 98; pz += 16) {
        g.box(sx, 31, pz, sx + 2, 39, pz + 2, P.paintTeal, 'wood');
      }
    }
  }
  // Front headboard & rear hinged tailgate panel (z = 24..26 and z = 106..108)
  g.box(22, 28, 24, 92, 42, 26, P.oakDark, 'wood');
  g.box(26, 31, 24, 88, 39, 26, P.paintCrimson, 'wood');
  g.box(24, 28, 106, 90, 40, 108, P.oakMain, 'wood');
  if (detailed) {
    // Iron tailgate strap hinges at rear
    for (const hx of [34, 80]) {
      g.box(hx, 27, 107, hx + 2, 37, 109, P.ironDark, 'metal');
    }
  }

  // 4. Empty stepped interior sample ledges (z = 28..74) & empty rear cargo bay (z = 76..105)
  // Front lower step ledge & mid upper step ledge (zero baked wares)
  g.box(25, 28, 28, 89, 32, 50, P.pineLight, 'wood');
  g.box(25, 28, 51, 89, 37, 74, P.pineLight, 'wood');
  g.box(25, 28, 75, 89, 40, 77, P.oakDark, 'wood'); // divider bulkhead separating sample zone from cargo bay
  if (detailed) {
    // Low oak cargo floor cleats inside the empty rear cargo bay
    for (const czCleat of [84, 94, 102]) {
      g.box(26, 28, czCleat, 88, 28, czCleat + 1, P.oakDark, 'wood');
    }
    // Brass lip edging along empty sample display steps
    g.box(25, 32, 28, 89, 32, 28, P.brassGold, 'metal');
    g.box(25, 37, 51, 89, 37, 51, P.brassGold, 'metal');
  }

  // 5. Fold-out side-wing sample shelf counter flaps (left: x = 6..21, right: x = 93..108, y = 41..43, z = 30..76)
  g.box(6, 41, 30, 21, 43, 76, P.pineLight, 'wood');
  g.box(93, 41, 30, 108, 43, 76, P.pineLight, 'wood');
  // Dark-oak trim edges & iron angled support braces beneath each wing flap
  g.box(5, 41, 29, 7, 43, 77, P.oakDark, 'wood');
  g.box(107, 41, 29, 109, 43, 77, P.oakDark, 'wood');
  for (const bz of [36, 70]) {
    g.box(11, 37, bz, 22, 40, bz + 1, P.ironDark, 'metal');
    g.box(92, 37, bz, 103, 40, bz + 1, P.ironDark, 'metal');
  }
  if (detailed) {
    g.box(6, 43, 30, 6, 43, 76, P.brassGold, 'metal');
    g.box(108, 43, 30, 108, 43, 76, P.brassGold, 'metal');
  }

  // 6. Four corner canopy posts & longitudinal eaves beams (y = 42..87)
  for (const px of [23, 89]) {
    for (const pz of [25, 105]) {
      g.box(px, 42, pz, px + 2, 87, pz + 2, P.oakDark, 'wood');
      if (detailed) {
        g.box(px, 56, pz, px + 2, 58, pz + 2, P.brassGold, 'metal');
        g.box(px, 84, pz, px + 2, 87, pz + 2, P.brassGold, 'metal');
      }
    }
    g.box(px - 1, 84, 22, px + 3, 87, 110, P.oakMain, 'wood');
  }

  // 7. Caravan crest wooden signboard mounted on front header (x = 36..78, y = 78..88, z = 21..24)
  g.box(36, 78, 22, 78, 88, 24, P.oakDark, 'wood');
  g.box(39, 80, 21, 75, 86, 22, P.paintTeal, 'wood');
  // Central gilt-brass caravan compass-wheel crest emblem
  g.box(54, 81, 21, 60, 85, 21, P.brassGold, 'metal');
  if (detailed) {
    g.box(56, 80, 21, 58, 86, 21, P.brassGold, 'metal');
    g.box(52, 83, 21, 62, 83, 21, P.brassGold, 'metal');
    g.box(38, 79, 21, 76, 79, 21, P.brassGold, 'metal');
    g.box(38, 87, 21, 76, 87, 21, P.brassGold, 'metal');
  }

  // 8. Arched striped crimson-and-cream canvas canopy over oak hoop ribs (y = 87..111, z = 20..112)
  const archHalfW = 36;
  const archBaseY = 87;
  const archHeight = 22;
  const zStep = detailed ? 1 : 2;
  for (let u = 0; u <= 60; u += 1) {
    const ang = (u / 60) * Math.PI;
    const ax = Math.round(CX - Math.cos(ang) * archHalfW);
    const ay = Math.round(archBaseY + Math.sin(ang) * archHeight);
    for (let az = 20; az <= 112; az += zStep) {
      const stripeMat = Math.floor((az - 20) / 8) % 2 === 0 ? P.paintCrimson : P.canvasCream;
      const zEnd = Math.min(112, az + zStep - 1);
      g.box(ax, ay, az, ax, ay + 1, zEnd, stripeMat, 'cloth');
    }
  }
  // Curved interior oak hoop ribs supporting the canvas arch
  if (detailed) {
    for (const hz of [26, 54, 82, 106]) {
      for (let u = 4; u <= 56; u += 2) {
        const ang = (u / 60) * Math.PI;
        const ax = Math.round(CX - Math.cos(ang) * (archHalfW - 2));
        const ay = Math.round(archBaseY + Math.sin(ang) * (archHeight - 2));
        g.box(ax, ay, hz, ax, ay, hz + 1, P.oakDark, 'wood');
      }
    }
  }

  ctx.inspectGrid?.(g, 'root');

  const clothParts = Object.freeze([
    Object.freeze({
      id: 'canopy_valance_left',
      pin: 'top',
      anchor: Object.freeze([toWorldX(21), toWorldY(86), toWorldZ(66)]),
      widthM: 1.8,
      heightM: 0.22,
      color: P.paintCrimson,
    }),
    Object.freeze({
      id: 'canopy_valance_right',
      pin: 'top',
      anchor: Object.freeze([toWorldX(93), toWorldY(86), toWorldZ(66)]),
      widthM: 1.8,
      heightM: 0.22,
      color: P.paintCrimson,
    }),
  ]);

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'wagon_wheel_left_spin',
      targetNode: 'wheel_left',
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(15), toWorldY(18), toWorldZ(68)]),
      minRad: 0,
      maxRad: 6.2832,
    }),
    Object.freeze({
      id: 'wagon_wheel_right_spin',
      targetNode: 'wheel_right',
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(99), toWorldY(18), toWorldZ(68)]),
      minRad: 0,
      maxRad: 6.2832,
    }),
    Object.freeze({
      id: 'side_wing_left_hinge',
      targetNode: 'side_wing_counter_left',
      mode: 'rotate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(22), toWorldY(42), toWorldZ(53)]),
      minRad: 0,
      maxRad: 1.5708,
    }),
    Object.freeze({
      id: 'side_wing_right_hinge',
      targetNode: 'side_wing_counter_right',
      mode: 'rotate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(92), toWorldY(42), toWorldZ(53)]),
      minRad: -1.5708,
      maxRad: 0,
    }),
    Object.freeze({
      id: 'rear_tailgate_hinge',
      targetNode: 'rear_tailgate',
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(57), toWorldY(28), toWorldZ(108)]),
      minRad: 0,
      maxRad: 1.5708,
    }),
  ]);

  const handle = finish(id, g, ctx, {
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts,
    kineticParts: [],
  });

  alignBuffersGroundZero(handle);

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.clothParts = clothParts;
  handle.kineticParts = Object.freeze([]);
  handle.kineticMetadata = kineticMetadata;

  return handle;
}

function _w7CraftPaint(g, defaultPreset = 'timber') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
