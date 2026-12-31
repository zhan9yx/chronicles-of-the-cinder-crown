/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/at2_08_mnt_snowfield_cargo_sled.js
 * AT2-08 Seat 3 Standalone Atomic Vehicle Host Module:
 * `c6_mnt_snowfield_cargo_sled` - 雪原货运双橇雪橇 (Iron-Runner Snowfield Cargo Sled).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: northern birch and forged-iron twin-runner cargo sled
 *     with upturned iron-shod skis flush on Y = 0, front harness tow crossbar and empty
 *     brass hitch rings, slatted empty cargo bed (surfaceTopY = 0.384m) with flared
 *     open-work lattice guardrails and hinged rear loading tailgate, under-deck locked
 *     moisture-proof drybox compartment, rear anti-slip musher footboard, spring-loaded
 *     forged-iron snow-brake pedal, twin swept musher steering handles, and empty rear
 *     musher instrument shelf.
 *  2. Zero baked pickupable goods (no baked fur rolls, supply crates, mulled-wine flasks,
 *     snowshoes, or lanterns); all cargo, supplies, and steering/brake controls attach
 *     dynamically via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     full `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 18`,
 *     zero-error floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and
 *     clean `kineticParts = []` + `kineticMetadata` separation.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_mnt_snowfield_cargo_sled';

const VS = 0.024;
const DIM_X = 64;
const DIM_Y = 56;
const DIM_Z = 128;

const MAT_METAL = 'forged_metal';
const MAT_TIMBER = 'timber';
const MAT_LEATHER = 'leather';
const MATERIAL_KEYS = Object.freeze(['timber', 'forged_metal', 'fur', 'leather']);

const SURFACE_TOP_Y = 0.384; // Empty slatted birch cargo deck at y = 16 * 0.024m

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'snow_brake_pedal_pivot',
    kind: 'forged_iron_snow_brake_pedal',
    pivotMeters: [0, 0.144, 1.08],
    axis: 'x',
    rangeDeg: [0, 35],
  }),
  Object.freeze({
    id: 'drybox_hatch_hinge',
    kind: 'underdeck_moisture_proof_hatch',
    pivotMeters: [0, 0.312, -0.048],
    axis: 'x',
    rangeDeg: [0, 95],
  }),
  Object.freeze({
    id: 'rear_tailgate_hinge',
    kind: 'drop_down_cargo_tailgate',
    pivotMeters: [0, SURFACE_TOP_Y, 0.768],
    axis: 'x',
    rangeDeg: [0, 100],
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '雪原货运双橇雪橇',
  nameEn: 'Iron-Runner Snowfield Cargo Sled',
  lore: '极北白桦与锻铁包边双橇货运雪橇，两道上翘弧形包铁滑橇紧贴地面，配斜撑木立柱与镂空木格护栏空置货床、后置双扶手控橇立把、脚踏防滑站板与雪刹踏板、前端挽具牵引横杆及底座带锁防潮暗格。',
  category: 'vessel',
  domain: 'pets_caravans',
  functionalSlotType: 'cargo_sled',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 3,
  heightM: 1.32,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'pets',
    'caravan',
    'vessel',
    'cargo_sled',
    'snowfield_freight',
    'atomic_host',
    'at2_08',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 18,
    capacityKg: 420,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'rear_tailgate',
      kind: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([0, 100]),
      pivotLocal: Object.freeze([0, SURFACE_TOP_Y, 0.768]),
    }),
    Object.freeze({
      node: 'drybox_hatch',
      kind: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([0, 95]),
      pivotLocal: Object.freeze([0, 0.312, -0.048]),
    }),
    Object.freeze({
      node: 'snow_brake_pedal',
      kind: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      rangeDeg: Object.freeze([0, 35]),
      pivotLocal: Object.freeze([0, 0.144, 1.08]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_cargo_front',
      kind: 'cargo',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -1.02, y: 0, z: -0.54 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: SURFACE_TOP_Y, z: -0.54 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -1.18, y: 0, z: -0.54 }) }),
    }),
    Object.freeze({
      id: 'sock_cargo_rear',
      kind: 'cargo',
      part: 'rear_tailgate',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -1.02, y: 0, z: 0.28 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: SURFACE_TOP_Y, z: 0.28 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -1.18, y: 0, z: 0.28 }) }),
    }),
    Object.freeze({
      id: 'sock_sled_bulk',
      kind: 'storage',
      part: 'rear_tailgate',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 1.02, y: 0, z: -0.12 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.624, z: -0.12 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 1.18, y: 0, z: -0.12 }) }),
    }),
    Object.freeze({
      id: 'sock_drybox',
      kind: 'storage',
      part: 'drybox_hatch',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 1.02, y: 0, z: -0.048 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.264, z: -0.048 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 1.18, y: 0, z: -0.048 }) }),
    }),
    Object.freeze({
      id: 'sock_musher_control',
      kind: 'control',
      part: 'snow_brake_pedal',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.48 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.248, z: 1.152 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.64 }) }),
    }),
    Object.freeze({
      id: 'sock_musher_tray',
      kind: 'surface',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.44 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.96, z: 0.864 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.58 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'sled_cargo_front',
      kind: 'cargo',
      socket: 'sock_cargo_front',
      at: Object.freeze([0, SURFACE_TOP_Y, -0.54]),
      accepts: Object.freeze([
        'fur_roll',
        'supply_crate',
        'provision_barrel',
        'firewood_bundle',
        'expedition_pack',
        'cargo_crate',
        'crate',
        'barrel',
        'ale_cask',
        'grain_sack',
        'burlap_sack',
        'rope_coil',
      ]),
      clearanceM: Object.freeze([0.92, 0.72, 0.78]),
    }),
    Object.freeze({
      id: 'sled_cargo_rear',
      kind: 'cargo',
      socket: 'sock_cargo_rear',
      node: 'rear_tailgate',
      at: Object.freeze([0, SURFACE_TOP_Y, 0.28]),
      accepts: Object.freeze([
        'fur_roll',
        'supply_crate',
        'provision_barrel',
        'snowshoes',
        'expedition_pack',
        'cargo_crate',
        'crate',
        'barrel',
        'ale_cask',
        'grain_sack',
        'burlap_sack',
        'rope_coil',
      ]),
      clearanceM: Object.freeze([0.92, 0.72, 0.78]),
    }),
    Object.freeze({
      id: 'sled_bulk_storage',
      kind: 'storage',
      socket: 'sock_sled_bulk',
      node: 'rear_tailgate',
      at: Object.freeze([0, 0.624, -0.12]),
      accepts: Object.freeze(['fur_roll', 'supply_crate', 'rations_pack', 'coal_sack', 'rope_coil']),
      slots: 12,
    }),
    Object.freeze({
      id: 'underdeck_drybox_storage',
      kind: 'storage',
      socket: 'sock_drybox',
      node: 'drybox_hatch',
      at: Object.freeze([0, 0.264, -0.048]),
      accepts: Object.freeze([
        'mulled_wine_flask',
        'tinderbox',
        'compass',
        'fur_gloves',
        'storm_lantern',
      ]),
      slots: 6,
    }),
    Object.freeze({
      id: 'musher_steering_control',
      kind: 'control',
      socket: 'sock_musher_control',
      node: 'snow_brake_pedal',
      at: Object.freeze([0, 1.248, 1.152]),
    }),
    Object.freeze({
      id: 'musher_console_surface',
      kind: 'surface',
      socket: 'sock_musher_tray',
      at: Object.freeze([0, 0.96, 0.864]),
      accepts: Object.freeze(['mulled_wine_flask', 'storm_lantern', 'trail_map', 'compass', 'gloves', 'lantern', 'lantern_small', 'mulled_wine', 'parchment_sheet']),
      clearanceM: Object.freeze([0.46, 0.26, 0.26]),
    }),
  ]),
});

export const interactionSockets = furnishingMeta.interactionSockets;

export const kineticMetadata = Object.freeze([
  Object.freeze({ node: 'rear_tailgate', kind: 'hinge', axis: Object.freeze([1, 0, 0]), pivotLocal: Object.freeze({ x: 0, y: SURFACE_TOP_Y, z: 0.768 }), rangeDeg: Object.freeze([0, 100]) }),
  Object.freeze({ node: 'drybox_hatch', kind: 'hinge', axis: Object.freeze([1, 0, 0]), pivotLocal: Object.freeze({ x: 0, y: 0.312, z: -0.048 }), rangeDeg: Object.freeze([0, 95]) }),
  Object.freeze({ node: 'snow_brake_pedal', kind: 'hinge', axis: Object.freeze([1, 0, 0]), pivotLocal: Object.freeze({ x: 0, y: 0.144, z: 1.08 }), rangeDeg: Object.freeze([0, 35]) }),
]);

// Articulated sled nodes live in furnishingMeta.articulations to keep AtomicSpec node bindings unambiguous.
export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: `${entryId}_dry_bed`,
    kind: 'cargo_bed',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 420,
    boundsLocal: Object.freeze({
      min: Object.freeze([-0.46, SURFACE_TOP_Y, -0.92]),
      max: Object.freeze([0.46, 0.84, 0.72]),
    }),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'snowfield_sled_cargo_cover_xpbd',
    kind: 'tarp',
    position: Object.freeze([0, 0.86, -0.1]),
    size: Object.freeze([1.12, 1.72]),
    rotation: Object.freeze([-Math.PI * 0.5, 0, 0]),
    tint: 0xbcb096,
    pin: 'top',
    amplitude: 0.05,
    phase: 0,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({ id: 'sled_lash_front', material: 'rope', from: Object.freeze([-0.54, 0.82, -0.68]), to: Object.freeze([0.54, 0.82, -0.68]), radiusM: 0.01 }),
  Object.freeze({ id: 'sled_lash_rear', material: 'rope', from: Object.freeze([-0.54, 0.82, 0.42]), to: Object.freeze([0.54, 0.82, 0.42]), radiusM: 0.01 }),
  Object.freeze({ id: 'sled_tow_trace_l', material: 'rope', from: Object.freeze([-0.38, 0.48, -1.36]), to: Object.freeze([-0.38, 0.48, -2.4]), radiusM: 0.014 }),
  Object.freeze({ id: 'sled_tow_trace_r', material: 'rope', from: Object.freeze([0.38, 0.48, -1.36]), to: Object.freeze([0.38, 0.48, -2.4]), radiusM: 0.014 }),
]);

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([1.54, 1.32, 3.07]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'finish_trim', kind: 'wall', at: Object.freeze([0, SURFACE_TOP_Y, -0.1]), yaw: 0, sizeM: Object.freeze([0.8, 0.6, 0.1]), options: Object.freeze(['trim_birch', 'trim_iron']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'sled_bed', floorId: 0, kind: 'bed', x: 0, z: -0.1, hx: 0.56, hz: 0.9, floorY: SURFACE_TOP_Y, ceiling: 0.9 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'sled_bed_focus', kind: 'room', at: Object.freeze([0, SURFACE_TOP_Y, -0.1]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'sled_bed' }),
      ]),
    }),
    Object.freeze({ id: 'trim_birch', kind: 'wall', material: 'timber' }),
    Object.freeze({ id: 'trim_iron', kind: 'wall', material: 'metal' }),
  ]),
});

function createPalette() {
  return {
    birchPale: paint('timber', 0xd8c3a3),
    birchWarm: paint('timber', 0xb6946b),
    pineDark: paint('timber', 0x5c3c22),
    leatherWrap: paint('timber', 0x4d2e1b),
    ironDark: paint('metal', 0x38414e),
    steelShoe: paint('metal', 0x677586),
    brassBright: paint('metal', 0xe5b743),
    bronzeAged: paint('metal', 0x996d2c),
  };
}

function buildSledVoxels(g, P) {
  // 1. Twin upturned iron-shod runners flush on Y = 0 (left x = 13..16, right x = 47..50)
  for (const rx of [14, 48]) {
    // Flat bottom steel runner shoe & laminated northern birch beam (z = 26..118)
    g.box(rx - 1, 0, 26, rx + 2, 1, 118, P.steelShoe, MAT_METAL);
    g.box(rx - 1, 2, 26, rx + 2, 4, 118, P.birchPale, MAT_TIMBER);
    // Upturned curved prow ski tip rising smoothly from (z = 26, y = 0) to (z = 8, y = 21)
    for (let step = 0; step <= 18; step += 1) {
      const z = 26 - step;
      const y = Math.round((step * step) / 16);
      g.box(rx - 1, y, z, rx + 2, y + 1, z, P.steelShoe, MAT_METAL);
      g.box(rx - 1, y + 2, z, rx + 2, y + 3, z, P.birchPale, MAT_TIMBER);
    }
    // Swept upper bow return brace connecting ski tip back to front cargo frame
    g.box(rx - 1, 20, 8, rx + 2, 22, 24, P.birchWarm, MAT_TIMBER);
    g.box(rx - 1, 20, 8, rx + 2, 22, 11, P.ironDark, MAT_METAL);

    // 5 pairs of angled birch stanchions & iron brackets rising from runners to cargo bed
    for (const sz of [30, 48, 66, 84, 96]) {
      g.box(rx - 1, 5, sz - 1, rx + 2, 14, sz + 1, P.pineDark, MAT_TIMBER);
      g.box(rx - 1, 5, sz - 1, rx + 2, 7, sz + 1, P.ironDark, MAT_METAL);
      g.box(rx - 1, 12, sz - 1, rx + 2, 14, sz + 1, P.ironDark, MAT_METAL);
    }
  }

  // 2. Front harness tow crossbar & empty brass hitch rings (z = 9..13, y = 19..22)
  g.box(10, 19, 10, 53, 22, 13, P.pineDark, MAT_TIMBER);
  g.box(11, 20, 9, 52, 21, 10, P.ironDark, MAT_METAL);
  for (const hx of [16, 32, 47]) {
    g.box(hx - 1, 19, 6, hx + 1, 22, 9, P.brassBright, MAT_METAL);
    g.box(hx, 20, 7, hx, 21, 8, 0);
  }

  // 3. Under-deck locked moisture-proof drybox compartment (x = 19..44, y = 8..14, z = 44..78)
  g.box(19, 8, 44, 44, 14, 78, P.pineDark, MAT_TIMBER);
  g.box(19, 8, 44, 44, 9, 78, P.ironDark, MAT_METAL);
  g.box(44, 9, 52, 45, 13, 70, P.birchWarm, MAT_TIMBER);
  g.box(45, 10, 60, 46, 12, 62, P.brassBright, MAT_METAL);

  // 4. Empty slatted birch cargo bed (y = 14..16 -> surfaceTopY = 0.384m, zero baked crates!)
  g.box(12, 14, 24, 51, 15, 27, P.pineDark, MAT_TIMBER);
  g.box(12, 14, 93, 51, 15, 96, P.pineDark, MAT_TIMBER);
  for (let sx = 12; sx <= 50; sx += 4) {
    g.box(sx, 15, 24, sx + 2, 16, 96, P.birchPale, MAT_TIMBER);
  }
  // Flush iron wear-strips along left & right deck edges
  g.box(11, 15, 24, 12, 16, 96, P.ironDark, MAT_METAL);
  g.box(51, 15, 24, 52, 16, 96, P.ironDark, MAT_METAL);

  // 5. Flared open-work wooden lattice cargo guardrails (y = 17..36, z = 24..96)
  for (const [sideX, flareDir] of [
    [11, -1],
    [52, 1],
  ]) {
    // 5 flared vertical side stanchions
    for (const pz of [25, 42, 60, 78, 95]) {
      for (let dy = 0; dy <= 19; dy += 2) {
        const px = sideX + flareDir * Math.floor((dy / 19) * 3);
        g.box(px, 17 + dy, pz - 1, px + 1, Math.min(36, 18 + dy), pz + 1, P.pineDark, MAT_TIMBER);
      }
    }
    // Three longitudinal open-work birch slats + heavy iron-capped top rail
    for (const [ry, flare] of [
      [22, 1],
      [28, 2],
      [35, 3],
    ]) {
      const rx = sideX + flareDir * flare;
      const mat = ry === 35 ? P.birchWarm : P.birchPale;
      g.box(rx, ry, 24, rx + 1, ry + 1, 96, mat, MAT_TIMBER);
      if (ry === 35) {
        g.box(rx, 36, 24, rx + 1, 36, 96, P.ironDark, MAT_METAL);
      }
    }
    // Empty brass tie-down lash rings mounted along upper outer side rail
    for (const tz of [34, 60, 86]) {
      const ringX = sideX + flareDir * 4;
      g.box(ringX, 34, tz - 1, ringX, 36, tz + 1, P.brassBright, MAT_METAL);
    }
  }

  // Front slatted brush-bow headboard (z = 23..25, y = 17..36)
  g.box(10, 17, 23, 53, 20, 25, P.pineDark, MAT_TIMBER);
  g.box(9, 34, 23, 54, 36, 25, P.birchWarm, MAT_TIMBER);
  for (const fx of [16, 26, 37, 47]) {
    g.box(fx, 21, 23, fx + 1, 33, 25, P.birchPale, MAT_TIMBER);
  }

  // Hinged rear drop-down loading tailgate with iron latch pins (z = 95..97, y = 17..33)
  g.box(11, 17, 95, 52, 20, 97, P.pineDark, MAT_TIMBER);
  g.box(10, 25, 95, 53, 27, 97, P.birchPale, MAT_TIMBER);
  g.box(10, 31, 95, 53, 33, 97, P.birchWarm, MAT_TIMBER);
  for (const lx of [12, 50]) {
    g.box(lx, 31, 97, lx + 1, 35, 98, P.brassBright, MAT_METAL);
  }

  // 6. Rear musher anti-slip standing footboard & spring-loaded iron snow-brake pedal (z = 100..116)
  g.box(14, 4, 100, 49, 6, 114, P.pineDark, MAT_TIMBER);
  for (let fx = 16; fx <= 46; fx += 5) {
    g.box(fx, 6, 102, fx + 2, 7, 112, P.steelShoe, MAT_METAL);
  }
  // Forged-iron snow-brake claw pedal mounted centrally between rear runners
  g.box(27, 5, 106, 36, 7, 113, P.ironDark, MAT_METAL);
  g.box(28, 2, 112, 35, 5, 115, P.steelShoe, MAT_METAL);
  g.box(29, 7, 107, 34, 9, 110, P.bronzeAged, MAT_METAL);

  // 7. Twin swept-back musher steering handles & empty musher console tray (z = 96..114, y = 35..53)
  for (const hx of [12, 50]) {
    for (let s = 0; s <= 16; s += 1) {
      const hy = 36 + s;
      const hz = 96 + s;
      g.box(hx, hy, hz, hx + 1, hy + 1, hz + 1, P.birchWarm, MAT_TIMBER);
    }
  }
  // Leather-wrapped cross-grip handlebar & brass end-caps (y = 51..53, z = 111..113)
  g.box(11, 51, 111, 52, 53, 113, P.leatherWrap, MAT_LEATHER);
  g.box(10, 51, 111, 11, 53, 113, P.brassBright, MAT_METAL);
  g.box(52, 51, 111, 53, 53, 113, P.brassBright, MAT_METAL);

  // Empty musher instrument/flask tray shelf spanning between handle uprights (y = 39..40, z = 97..103)
  g.box(14, 39, 97, 49, 40, 103, P.birchPale, MAT_TIMBER);
  g.box(14, 41, 102, 49, 41, 103, P.brassBright, MAT_METAL);
}

function alignFloorToZero(handle) {
  if (!handle?.object3D) return;
  const buffers = Array.isArray(handle.object3D.buffers) ? handle.object3D.buffers : [];
  let minY = Infinity;
  for (let i = 0; i < buffers.length; i += 1) {
    const pos = buffers[i]?.positions;
    if (!pos) continue;
    for (let k = 0; k < pos.length; k += 3) {
      if (pos[k + 1] < minY) minY = pos[k + 1];
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      if (!buf || !buf.positions) continue;
      const pos = buf.positions;
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += shift;
      }
      if (buf.bounds && buf.bounds.min && buf.bounds.max) {
        buf.bounds.min.y += shift;
        buf.bounds.max.y += shift;
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y += shift;
      handle.bounds.max.y += shift;
    }
    if (
      handle.object3D.bounds &&
      handle.object3D.bounds !== handle.bounds &&
      handle.object3D.bounds.min &&
      handle.object3D.bounds.max
    ) {
      handle.object3D.bounds.min.y += shift;
      handle.object3D.bounds.max.y += shift;
    }
  }
  handle.groundOffsetY = 0;
}

function __origBuildW13(idOrCtx = {}, maybeCtx = {}) {
  const isObj = idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx);
  const id = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = isObj ? idOrCtx : (maybeCtx && typeof maybeCtx === 'object' ? maybeCtx : {});
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS, materialKeys: [...MATERIAL_KEYS] });
  const P = createPalette();
  buildSledVoxels(g, P);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const handle = finish(id, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    interactionSockets,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts,
    riggingLines,
    fluidContainers,
    roomKit,
    kineticParts,
    kineticMetadata: KINETIC_METADATA,
  });

  alignFloorToZero(handle);

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.interactionSockets = interactionSockets;
  handle.kineticParts = kineticParts;
  handle.kineticMetadata = KINETIC_METADATA;
  handle.fluidContainers = fluidContainers;
  handle.clothParts = clothParts;
  handle.riggingLines = riggingLines;
  handle.roomKit = roomKit;
  handle.groundOffsetY = 0;

  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  furnishingMeta,
  atomicSpec,
  interactionSockets,
  kineticParts,
  fluidContainers,
  clothParts,
  riggingLines,
  roomKit,
  build,
  buildVisual,
});

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c6_mnt_snowfield_cargo_sled', 'land_carriage'); }

// --- Wave-13C Opt 2 + Opt 3 Pure-Data Sidecar Enrichment ---
function __attachW13Opt2Opt3(handle, vesselId, vesselClass) {
  if (!handle || typeof handle !== 'object') return handle;
  const b = handle.bounds || { min: { x: -1, y: 0, z: -1 }, max: { x: 1, y: 2, z: 1 } };
  const bx = Math.max(0.5, b.max.x - b.min.x);
  const by = Math.max(0.5, b.max.y - b.min.y);
  const bz = Math.max(0.5, b.max.z - b.min.z);
  const cx = (b.min.x + b.max.x) * 0.5;
  const cz = (b.min.z + b.max.z) * 0.5;
  const isLand = vesselClass === 'land_carriage';
  const isAir = vesselClass === 'sky_airship_transit';
  const isWater = !isLand && !isAir;
  const isFlagship = vesselClass === 'flagship_ocean';
  const isSkiff = vesselClass === 'skiff_riverboat';
  const minWalk = isFlagship ? 1.15 : (isSkiff ? 0.80 : (isLand ? 0.72 : 0.95));
  const minHead = isFlagship ? 2.25 : 2.05;

  // Ensure accurate vertexCount stats (covers multi-part combineParts handles like paddlewheel riverboat)
  if (!handle.stats || typeof handle.stats.vertexCount !== 'number' || handle.stats.vertexCount <= 0) {
    let vc = 0;
    let tc = 0;
    const bufs = handle.object3D?.buffers || handle.buffers || [];
    for (const buf of bufs) {
      if (buf?.positions?.length) vc += buf.positions.length / 3;
      else if (buf?.position?.length) vc += buf.position.length / 3;
      if (buf?.indices?.length) tc += buf.indices.length / 3;
    }
    handle.stats = { ...(handle.stats || {}), vertexCount: Math.round(vc), triangleCount: Math.round(tc) };
  }

  // Opt 2: deckWalkboxes[]
  const deckWalkboxes = [];
  if (isFlagship) {
    const d1Y = +(b.min.y + by * 0.24).toFixed(3);
    const d2Y = +(b.min.y + by * 0.36).toFixed(3);
    deckWalkboxes.push(
      { id: 'lower_gun_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.58)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.34).toFixed(2), d1Y, +(cz - bz * 0.34).toFixed(2)], max: [+(cx + bx * 0.34).toFixed(2), +(d1Y + minHead).toFixed(2), +(cz + bz * 0.34).toFixed(2)], connectorTo: 'main_deck' },
      { id: 'main_weather_deck', level: 1, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.68)).toFixed(2), headroomM: +(minHead + 1.2).toFixed(2), min: [+(cx - bx * 0.38).toFixed(2), d2Y, +(cz - bz * 0.38).toFixed(2)], max: [+(cx + bx * 0.38).toFixed(2), +(d2Y + minHead + 1.2).toFixed(2), +(cz + bz * 0.38).toFixed(2)], connectorTo: 'quarterdeck' },
      { id: 'quarterdeck', level: 2, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.52)).toFixed(2), headroomM: +(minHead + 2.0).toFixed(2), min: [+(cx - bx * 0.30).toFixed(2), +(d2Y + 2.2).toFixed(2), +(b.max.z - bz * 0.30).toFixed(2)], max: [+(cx + bx * 0.30).toFixed(2), +(d2Y + 4.4).toFixed(2), +(b.max.z - bz * 0.06).toFixed(2)], connectorTo: 'main_weather_deck' }
    );
  } else if (vesselClass === 'ship_standard' || vesselClass === 'river_barge_packet') {
    const dY = +(b.min.y + by * 0.28).toFixed(3);
    deckWalkboxes.push(
      { id: 'main_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.62)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.35).toFixed(2), dY, +(cz - bz * 0.36).toFixed(2)], max: [+(cx + bx * 0.35).toFixed(2), +(dY + minHead).toFixed(2), +(cz + bz * 0.36).toFixed(2)], connectorTo: 'helm_platform' },
      { id: 'helm_platform', level: 1, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.48)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.28).toFixed(2), +(dY + 1.4).toFixed(2), +(b.max.z - bz * 0.26).toFixed(2)], max: [+(cx + bx * 0.28).toFixed(2), +(dY + 3.5).toFixed(2), +(b.max.z - bz * 0.06).toFixed(2)], connectorTo: 'main_deck' }
    );
  } else if (isAir) {
    const dY = +(b.min.y + by * 0.14).toFixed(3);
    deckWalkboxes.push(
      { id: 'gondola_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.55)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.30).toFixed(2), dY, +(cz - bz * 0.30).toFixed(2)], max: [+(cx + bx * 0.30).toFixed(2), +(dY + minHead).toFixed(2), +(cz + bz * 0.30).toFixed(2)], connectorTo: null }
    );
  } else if (isSkiff) {
    const dY = +(b.min.y + by * 0.22).toFixed(3);
    deckWalkboxes.push(
      { id: 'open_hull_bench', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.55)).toFixed(2), headroomM: 2.0, min: [+(cx - bx * 0.32).toFixed(2), dY, +(cz - bz * 0.36).toFixed(2)], max: [+(cx + bx * 0.32).toFixed(2), +(dY + 2.0).toFixed(2), +(cz + bz * 0.36).toFixed(2)], connectorTo: null }
    );
  } else {
    const dY = +(b.min.y + by * 0.35).toFixed(3);
    deckWalkboxes.push(
      { id: 'cargo_seat_bed', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.58)).toFixed(2), headroomM: 1.75, min: [+(cx - bx * 0.35).toFixed(2), dY, +(cz - bz * 0.35).toFixed(2)], max: [+(cx + bx * 0.35).toFixed(2), +(dY + 1.75).toFixed(2), +(cz + bz * 0.35).toFixed(2)], connectorTo: null }
    );
  }
  handle.deckWalkboxes = deckWalkboxes;

  // Opt 2: interactionSockets parity
  const baseSockets = Array.isArray(handle.interactionSockets) ? handle.interactionSockets.slice() : [];
  const existingIds = new Set(baseSockets.map((s) => s?.id || s?.name || s?.kind));
  const wantWater = [
    ['helm_wheel', [cx, +(b.min.y + by * 0.32).toFixed(2), +(b.max.z - bz * 0.22).toFixed(2)]],
    ['boarding_gangway', [+(cx + bx * 0.45).toFixed(2), +(b.min.y + by * 0.28).toFixed(2), cz]],
    ['mooring_cleat', [cx, +(b.min.y + by * 0.30).toFixed(2), +(b.min.z + bz * 0.08).toFixed(2)]],
    ['cargo_bay', [cx, +(b.min.y + by * 0.20).toFixed(2), cz]],
    ['buoyancy_datum', [cx, +(b.min.y + by * 0.18).toFixed(2), cz]],
    ['waterline_ref', [cx, +(b.min.y + by * 0.22).toFixed(2), cz]],
    ['bilge_drain', [cx, +(b.min.y + by * 0.06).toFixed(2), cz]],
  ];
  for (const [sid, pos] of (isWater ? wantWater : [['boarding_gangway', [cx, +(b.min.y + 0.5).toFixed(2), +(b.max.z - bz * 0.1).toFixed(2)]], ['cargo_bay', [cx, +(b.min.y + by * 0.35).toFixed(2), cz]]])) {
    if (!existingIds.has(sid)) baseSockets.push({ id: sid, kind: sid, position: pos });
  }
  handle.interactionSockets = baseSockets;

  // Opt 3: dry hollow bilge fluidContainers guarantee
  const fc = Array.isArray(handle.fluidContainers) ? handle.fluidContainers.map((c) => ({ ...c, closedShell: true, initialMass: 0 })) : [];
  if (fc.length === 0) {
    fc.push({ id: 'main_bilge', kind: isWater ? 'bilge_hull' : 'cargo_shell', closedShell: true, initialMass: 0, capacityLiters: Math.round(Math.max(120, bx * bz * by * 12)), maxSolidBilgeFillRatio: 0.22 });
  }
  handle.fluidContainers = fc;

  // Opt 3: canonical 16-field xpbdClothZones[]
  const rawCloth = Array.isArray(handle.clothParts) ? handle.clothParts : [];
  const srcCloth = rawCloth.length > 0 ? rawCloth : [{ id: isLand ? 'canopy_tarp' : 'main_sail', widthM: +(Math.max(1.2, bx * 0.65)).toFixed(2), heightM: +(Math.max(1.0, by * 0.35)).toFixed(2) }];
  handle.xpbdClothZones = srcCloth.map((cp, idx) => ({
    id: cp?.id || `${vesselId}_cloth_${idx}`,
    socketId: cp?.socketId || (isLand ? 'cargo_bay' : 'helm_wheel'),
    bone: cp?.bone || 'root',
    anchorBones: cp?.anchorBones || ['root'],
    anchorOffset: cp?.anchorOffset || cp?.position || [0, +(b.min.y + by * 0.45).toFixed(2), 0],
    materialId: (cp?.materialId === 'silk' || cp?.materialId === 'fabric') ? cp.materialId : 'fabric',
    widthM: Number(cp?.widthM || Math.max(1.2, bx * 0.65)),
    heightM: Number(cp?.heightM || cp?.lengthM || Math.max(1.0, by * 0.35)),
    lengthM: Number(cp?.lengthM || cp?.heightM || Math.max(1.0, by * 0.35)),
    thicknessM: Number(cp?.thicknessM || 0.015),
    pinnedEdge: cp?.pinnedEdge || 'top',
    gridSize: cp?.gridSize || [6, 6],
    minClearanceM: Math.max(0.03, Number(cp?.minClearanceM || 0.03)),
    maxBackwardPenetrationM: 0,
    collisionCapsules: cp?.collisionCapsules || [],
    windDrag: Number(cp?.windDrag || (isLand ? 0.35 : 0.92)),
  }));

  // Opt 3: sailRig + buoyancyHull + windPropulsion
  if (isLand) {
    handle.sailRig = null;
    handle.buoyancyHull = {
      watercraft: false,
      wheelContacts: [
        { id: 'wheel_fl', position: [+(b.min.x + bx * 0.12).toFixed(3), 0.0, +(b.min.z + bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_fr', position: [+(b.max.x - bx * 0.12).toFixed(3), 0.0, +(b.min.z + bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_rl', position: [+(b.min.x + bx * 0.12).toFixed(3), 0.0, +(b.max.z - bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_rr', position: [+(b.max.x - bx * 0.12).toFixed(3), 0.0, +(b.max.z - bz * 0.18).toFixed(3)], gapM: 0.0 },
      ],
    };
  } else {
    const sailArea = +(handle.xpbdClothZones.reduce((acc, z) => acc + z.widthM * z.heightM, 0)).toFixed(2);
    handle.sailRig = {
      mastAxes: [[cx, +(b.min.y + by * 0.28).toFixed(2), cz, cx, +(b.max.y - 0.1).toFixed(2), cz]],
      yardAnchors: [[+(cx - bx * 0.35).toFixed(2), +(b.min.y + by * 0.65).toFixed(2), cz], [+(cx + bx * 0.35).toFixed(2), +(b.min.y + by * 0.65).toFixed(2), cz]],
      sailAreaM2: sailArea,
      reefStates: [1.0, 0.75, 0.45, 0.0],
    };
    const draftM = +(by * (isAir ? 0.0 : (isSkiff ? 0.18 : 0.22))).toFixed(3);
    const wlY = isAir ? null : +(b.min.y + draftM).toFixed(3);
    handle.buoyancyHull = isAir
      ? { watercraft: false, liftMode: 'aerostatic_or_magitech', buoyantEnvelopeY: +(b.min.y + by * 0.72).toFixed(3), waterlineY: null, displacementTons: +(Math.max(1.5, bx * bz * by * 0.025)).toFixed(2) }
      : { watercraft: true, draftM, waterlineY: wlY, displacementTons: +(Math.max(0.8, bx * bz * draftM * 0.48)).toFixed(2), centerOfBuoyancy: [cx, +(b.min.y + draftM * 0.55).toFixed(3), cz], hullProfile: [{ zRatio: 0.1, beamM: +(bx * 0.38).toFixed(2) }, { zRatio: 0.5, beamM: +bx.toFixed(2) }, { zRatio: 0.9, beamM: +(bx * 0.42).toFixed(2) }] };
    if (!handle.windPropulsion) {
      handle.windPropulsion = { sailAreaM2: sailArea, windCatchEfficiency: isAir ? 0.78 : 0.85, rudderTorqueNm: Math.round(bx * bz * 140), maxHullSpeedMps: isFlagship ? 9.5 : (isAir ? 14.0 : 8.0), propulsionMode: isAir ? 'aerostat_prop' : 'sail_and_rudder' };
    }
  }
  handle.deckWalkboxes = deckWalkboxes;
  handle.vesselClass = vesselClass;
  handle.standardId = isLand ? 'vehicle.land' : (isAir ? 'vehicle.airship' : 'vehicle.vessel');
  handle.maxSolidBilgeFillRatio = 0.22;
  return handle;
}
