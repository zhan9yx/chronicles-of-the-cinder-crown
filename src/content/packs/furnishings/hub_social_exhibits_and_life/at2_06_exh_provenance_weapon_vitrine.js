/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/at2_06_exh_provenance_weapon_vitrine.js
 * AT2-06 Seat 9 Standalone Atomic Furnishing Module:
 * `c9_exh_provenance_weapon_vitrine` - 名器溯源玻璃展柜 (Provenance Heirloom Weapon Vitrine).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Empty host structure only: carved gilded-ebony lower cabinet pedestal flush on Y = 0
 *     with locked provenance dossier drawer, slanted front brass inscription plaque, crimson
 *     velvet display deck (surfaceTopY = 0.768m) with sloped velvet riser and empty twin-fork
 *     brass weapon cradles, four-sided brass-framed transparent `glassPanes` hood with hinged
 *     lockable front glass door, and carved ebony crown canopy.
 *  2. Zero baked pickupable goods (no baked heirloom swords, scepters, medallions, provenance
 *     scrolls, or appraisal books); all relics, certificates, and archive dossiers attach
 *     dynamically via `atomicSpec` ports.
 *  3. Exact 5 named exports (`entryId`, `spec`, `furnishingMeta`, `atomicSpec`, `build`) with
 *     full `readAtomicSpec()` validation, `storageProfile.slots === sum(storage port slots) = 6`,
 *     zero-error floor grounding (`bufMinY === bounds.min.y === 0`, `groundOffsetY = 0`), and
 *     clean `kineticParts = []` + `kineticMetadata` separation.
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_provenance_weapon_vitrine';

const VS = 0.016;
const DIM_X = 104;
const DIM_Y = 126;
const DIM_Z = 56;

const MAT_METAL = 'forged_metal';

const SURFACE_TOP_Y = 0.768; // Interior crimson velvet display deck at y = 48 * 0.016m

const KINETIC_METADATA = Object.freeze([
  Object.freeze({
    id: 'vitrine_front_door_hinge',
    kind: 'hinged_glazed_vitrine_door',
    pivotMeters: [-0.608, 1.312, 0.24],
    axis: 'y',
    rangeDeg: [0, 115],
  }),
  Object.freeze({
    id: 'provenance_drawer_slide',
    kind: 'locked_provenance_dossier_drawer',
    pivotMeters: [0, 0.32, 0.32],
    axis: 'z',
    travelMeters: 0.28,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '名器溯源玻璃展柜',
  nameEn: 'Provenance Heirloom Weapon Vitrine',
  lore: '雕花乌木镶金底座展柜，正面设可开启锁扣透明四面琉璃展示罩，内铺深红天鹅绒斜托架与空置兵器双叉铜托，底层配带锁鉴定档案抽屉与前侧黄铜铭文展签，静待陈列传世名器与溯源卷轴。',
  category: 'furnishing',
  domain: 'hub_exhibit',
  functionalSlotType: 'display_shelf',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: 1.98,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'furnishings',
    'hub_exhibit',
    'provenance',
    'weapon_vitrine',
    'atomic_host',
    'at2_06',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 6,
    capacityKg: 14,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'vitrine_front_door',
      kind: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      rangeDeg: Object.freeze([0, 115]),
      pivotLocal: Object.freeze([-0.608, 1.312, 0.24]),
    }),
    Object.freeze({
      node: 'provenance_drawer',
      kind: 'slide',
      axis: Object.freeze([0, 0, 1]),
      rangeM: Object.freeze([0, 0.28]),
      pivotLocal: Object.freeze([0, 0.32, 0.32]),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_heirloom_weapon',
      kind: 'display',
      part: 'vitrine_front_door',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.82 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.312, z: -0.048 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
    }),
    Object.freeze({
      id: 'sock_velvet_riser',
      kind: 'display',
      part: 'vitrine_front_door',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.28, y: 0, z: 0.82 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.28, y: SURFACE_TOP_Y, z: 0.128 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.28, y: 0, z: 0.96 }) }),
    }),
    Object.freeze({
      id: 'sock_provenance_scroll',
      kind: 'surface',
      part: 'vitrine_front_door',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.28, y: 0, z: 0.82 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.28, y: SURFACE_TOP_Y, z: 0.128 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.28, y: 0, z: 0.96 }) }),
    }),
    Object.freeze({
      id: 'sock_vitrine_crown',
      kind: 'surface',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.82 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.968, z: 0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
    }),
    Object.freeze({
      id: 'sock_dossier_drawer',
      kind: 'storage',
      part: 'provenance_drawer',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.84 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.32, z: 0.32 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.98 }) }),
    }),
    Object.freeze({
      id: 'sock_provenance_plaque',
      kind: 'text',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.84 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.576, z: 0.336 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.98 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'heirloom_weapon_display',
      kind: 'display',
      socket: 'sock_heirloom_weapon',
      node: 'vitrine_front_door',
      at: Object.freeze([0, 1.312, -0.048]),
      accepts: Object.freeze([
        'heirloom_sword',
        'longsword',
        'scepter',
        'ceremonial_blade',
        'relic_weapon',
      ]),
      clearanceM: Object.freeze([1.14, 0.34, 0.24]),
    }),
    Object.freeze({
      id: 'velvet_riser_display',
      kind: 'display',
      socket: 'sock_velvet_riser',
      node: 'vitrine_front_door',
      at: Object.freeze([-0.28, SURFACE_TOP_Y, 0.128]),
      accepts: Object.freeze(['medallion', 'guild_badge', 'signet_ring', 'relic_curio', 'wax_seal']),
      clearanceM: Object.freeze([0.42, 0.24, 0.22]),
    }),
    Object.freeze({
      id: 'provenance_scroll_surface',
      kind: 'surface',
      socket: 'sock_provenance_scroll',
      node: 'vitrine_front_door',
      at: Object.freeze([0.28, SURFACE_TOP_Y, 0.128]),
      accepts: Object.freeze([
        'provenance_scroll',
        'appraisal_ledger',
        'parchment_certificate',
        'wax_seal',
      ]),
      clearanceM: Object.freeze([0.42, 0.22, 0.22]),
    }),
    Object.freeze({
      id: 'vitrine_crown_surface',
      kind: 'surface',
      socket: 'sock_vitrine_crown',
      at: Object.freeze([0, 1.968, 0]),
      accepts: Object.freeze(['brass_lantern', 'trophy_urn', 'small_bust', 'candelabra']),
      clearanceM: Object.freeze([1.12, 0.42, 0.48]),
    }),
    Object.freeze({
      id: 'dossier_drawer_storage',
      kind: 'storage',
      socket: 'sock_dossier_drawer',
      node: 'provenance_drawer',
      at: Object.freeze([0, 0.32, 0.32]),
      accepts: Object.freeze([
        'provenance_scroll',
        'appraisal_ledger',
        'wax_seal',
        'polishing_cloth',
        'medallion',
      ]),
      slots: 6,
    }),
    Object.freeze({
      id: 'provenance_plaque_text',
      kind: 'text',
      socket: 'sock_provenance_plaque',
      at: Object.freeze([0, 0.576, 0.336]),
    }),
  ]),
});

function createPalette() {
  return {
    ebonyDeep: paint('timber', 0x261a14),
    ebonyMain: paint('timber', 0x3b281e),
    ebonyTrim: paint('timber', 0x563b2c),
    brassBright: paint('metal', 0xe2b64c),
    bronzeAged: paint('metal', 0x9b7034),
    ironDark: paint('metal', 0x262a32),
    velvetDeep: paint('ashlar', 0x7c1f2c),
    velvetBright: paint('ashlar', 0xa32d3d),
    ivoryPlaque: paint('ashlar', 0xefe7d5),
  };
}

function buildEmptyBrassWeaponFork(g, P, fx, fz, yBase) {
  // Stepped gilded brass pedestal foot on sloped velvet riser
  g.box(fx - 3, yBase, fz - 3, fx + 3, yBase + 1, fz + 3, P.bronzeAged, MAT_METAL);
  g.box(fx - 2, yBase + 2, fz - 2, fx + 2, yBase + 3, fz + 2, P.brassBright, MAT_METAL);
  // Slender turned brass stem
  g.box(fx - 1, yBase + 4, fz - 1, fx + 1, yBase + 20, fz + 1, P.brassBright, MAT_METAL);
  g.box(fx - 2, yBase + 12, fz - 2, fx + 2, yBase + 13, fz + 2, P.bronzeAged, MAT_METAL);
  // Empty U-shaped twin-fork weapon cradle lined with crimson velvet (zero baked weapon!)
  g.box(fx - 2, yBase + 21, fz - 3, fx + 2, yBase + 22, fz + 3, P.brassBright, MAT_METAL);
  g.box(fx - 2, yBase + 23, fz - 3, fx + 2, yBase + 26, fz - 2, P.brassBright, MAT_METAL);
  g.box(fx - 2, yBase + 23, fz + 2, fx + 2, yBase + 26, fz + 3, P.brassBright, MAT_METAL);
  g.box(fx - 1, yBase + 23, fz - 1, fx + 1, yBase + 23, fz + 1, P.velvetBright);
}

function buildVitrineVoxels(g, P, glassPanes) {
  // 1. Stepped carved ebony & gilded brass plinth flush on Y = 0 (y = 0..6, x = 6..97, z = 6..49)
  g.box(6, 0, 6, 97, 3, 49, P.ebonyDeep);
  g.box(8, 4, 8, 95, 6, 47, P.ebonyMain);
  // Gilded brass corner kick-plates & molding bead
  for (const [cx0, cx1] of [
    [6, 11],
    [92, 97],
  ]) {
    for (const [cz0, cz1] of [
      [6, 11],
      [44, 49],
    ]) {
      g.box(cx0, 0, cz0, cx1, 3, cz1, P.bronzeAged, MAT_METAL);
    }
  }
  g.box(8, 6, 47, 95, 6, 47, P.brassBright, MAT_METAL);
  g.box(8, 6, 8, 95, 6, 8, P.brassBright, MAT_METAL);

  // 2. Carved ebony lower pedestal cabinet (y = 7..45, x = 10..93, z = 10..45)
  g.box(10, 7, 10, 93, 45, 45, P.ebonyDeep);
  // Recessed gilded side & rear decorative wainscot panels
  g.box(9, 11, 14, 10, 41, 41, P.ebonyMain);
  g.box(93, 11, 14, 94, 41, 41, P.ebonyMain);
  g.box(14, 11, 9, 89, 41, 10, P.ebonyMain);
  g.box(9, 13, 16, 9, 39, 39, P.bronzeAged, MAT_METAL);
  g.box(94, 13, 16, 94, 39, 39, P.bronzeAged, MAT_METAL);

  // Locked provenance dossier drawer front (+Z, y = 11..28, x = 20..83)
  g.box(20, 11, 45, 83, 28, 46, P.ebonyMain);
  g.box(22, 13, 46, 81, 26, 46, P.ebonyTrim);
  // Gold inlay trim & twin brass drawer pulls + central lock escutcheon
  g.box(22, 13, 47, 81, 13, 47, P.brassBright, MAT_METAL);
  g.box(22, 26, 47, 81, 26, 47, P.brassBright, MAT_METAL);
  for (const px of [34, 69]) {
    g.box(px - 3, 19, 47, px + 3, 20, 47, P.brassBright, MAT_METAL);
    g.box(px - 2, 18, 48, px + 2, 19, 48, P.bronzeAged, MAT_METAL);
  }
  g.box(50, 18, 47, 53, 21, 47, P.brassBright, MAT_METAL);
  g.box(51, 19, 47, 52, 20, 47, P.ironDark, MAT_METAL);

  // Front slanted brass provenance inscription plaque (y = 32..40, x = 32..71, z = 46..48)
  for (let step = 0; step < 6; step += 1) {
    const py = 32 + step;
    const pz = 48 - Math.floor(step / 3);
    g.box(32, py, pz - 1, 71, py, pz, P.brassBright, MAT_METAL);
    if (step >= 1 && step <= 4) {
      g.box(35, py, pz, 68, py, pz, P.ivoryPlaque);
    }
  }

  // 3. Molded ebony deck cornice & interior crimson velvet display floor (y = 46..48 -> 0.768m)
  g.box(8, 46, 8, 95, 48, 47, P.ebonyMain);
  g.box(8, 47, 47, 95, 47, 47, P.brassBright, MAT_METAL);
  g.box(8, 47, 8, 95, 47, 8, P.brassBright, MAT_METAL);
  // Crimson velvet presentation floor inside vitrine (x = 14..89, z = 14..41, y = 48)
  g.box(14, 48, 14, 89, 48, 41, P.velvetDeep);
  g.box(16, 48, 16, 87, 48, 39, P.velvetBright);

  // 4. Interior sloped velvet display riser & twin empty brass weapon forks (zero baked relics!)
  g.box(20, 49, 17, 83, 53, 31, P.ebonyDeep);
  g.box(21, 54, 18, 82, 57, 29, P.velvetDeep);
  g.box(22, 57, 19, 81, 58, 28, P.velvetBright);
  // Gold braided trim border along riser edge
  g.box(21, 54, 30, 82, 54, 30, P.brassBright, MAT_METAL);

  // Empty twin-fork brass weapon pedestals at left (x = 32) and right (x = 71)
  buildEmptyBrassWeaponFork(g, P, 32, 24, 59);
  buildEmptyBrassWeaponFork(g, P, 71, 24, 59);

  // Two low empty velvet-lined accessory display pads on front interior deck (zero baked badges)
  for (const cx of [34, 69]) {
    g.box(cx - 8, 49, 33, cx + 8, 49, 39, P.bronzeAged, MAT_METAL);
    g.box(cx - 7, 50, 34, cx + 7, 50, 38, P.velvetDeep);
  }

  // 5. Four-sided gilded brass & ebony vitrine hood frame (y = 49..115, open glazing bays)
  for (const mx of [12, 90]) {
    for (const mz of [12, 42]) {
      g.box(mx, 49, mz, mx + 1, 115, mz + 1, P.ebonyDeep);
      g.box(mx, 50, mz, mx + 1, 52, mz + 1, P.brassBright, MAT_METAL);
      g.box(mx, 112, mz, mx + 1, 114, mz + 1, P.brassBright, MAT_METAL);
    }
  }
  // Slender gilded horizontal brass glazing rails at bottom & top of glass panels
  g.box(14, 49, 12, 89, 50, 13, P.brassBright, MAT_METAL);
  g.box(14, 49, 42, 89, 50, 43, P.brassBright, MAT_METAL);
  g.box(12, 49, 14, 13, 50, 41, P.brassBright, MAT_METAL);
  g.box(90, 49, 14, 91, 50, 41, P.brassBright, MAT_METAL);
  g.box(14, 114, 12, 89, 115, 13, P.brassBright, MAT_METAL);
  g.box(14, 114, 42, 89, 115, 43, P.brassBright, MAT_METAL);
  g.box(12, 114, 14, 13, 115, 41, P.brassBright, MAT_METAL);
  g.box(90, 114, 14, 91, 115, 41, P.brassBright, MAT_METAL);

  // Hinged front glass door brass hinges (left x = 14) and brass clasp lock (right x = 89)
  for (const hy of [62, 100]) {
    g.box(13, hy, 43, 15, hy + 3, 44, P.brassBright, MAT_METAL);
  }
  g.box(88, 80, 43, 90, 84, 44, P.brassBright, MAT_METAL);
  g.box(89, 81, 44, 89, 83, 45, P.ironDark, MAT_METAL);

  // 6. Carved ebony & gilded brass crown canopy (y = 116..123, flat top at y = 123 -> 1.968m)
  g.box(10, 116, 10, 93, 118, 45, P.ebonyMain);
  g.box(8, 119, 8, 95, 121, 47, P.ebonyDeep);
  g.box(10, 122, 10, 93, 123, 45, P.ebonyMain);
  g.box(8, 120, 47, 95, 120, 47, P.brassBright, MAT_METAL);
  g.box(8, 120, 8, 95, 120, 8, P.brassBright, MAT_METAL);

  // 7. Four-sided transparent crystal glass panes (front door, rear, left, right)
  const midY = 82 * VS;
  const paneH = 62 * VS;
  const frontRearW = 74 * VS;
  const sideW = 26 * VS;
  const cxM = 52;
  const czM = 28;
  glassPanes.push(
    // Front hinged glass door pane
    {
      position: [(51.5 - cxM) * VS, midY, (42.5 - czM) * VS],
      size: [frontRearW, paneH],
      rotation: [0, 0, 0],
      tint: 0xbce6ee,
    },
    // Rear glass pane
    {
      position: [(51.5 - cxM) * VS, midY, (12.5 - czM) * VS],
      size: [frontRearW, paneH],
      rotation: [0, 0, 0],
      tint: 0xbce6ee,
    },
    // Left side glass pane
    {
      position: [(12.5 - cxM) * VS, midY, (27.5 - czM) * VS],
      size: [sideW, paneH],
      rotation: [0, Math.PI / 2, 0],
      tint: 0xbce6ee,
    },
    // Right side glass pane
    {
      position: [(90.5 - cxM) * VS, midY, (27.5 - czM) * VS],
      size: [sideW, paneH],
      rotation: [0, Math.PI / 2, 0],
      tint: 0xbce6ee,
    }
  );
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

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const P = createPalette();
  const glassPanes = [];
  buildVitrineVoxels(g, P, glassPanes);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
  };

  const handle = finish(id, g, effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes,
    clothParts: [],
    kineticParts: [],
    kineticMetadata: KINETIC_METADATA,
  });

  alignFloorToZero(handle);

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;
  handle.groundOffsetY = 0;

  return handle;
}
