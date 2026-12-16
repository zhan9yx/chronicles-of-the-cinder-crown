/**
 * c4_ms_furn_heraldic_lance_armor_rack - 纹章长枪铠甲架 (Morningstar Heraldic Lance and Armor Stand)
 * AT2-09 Seat 7 standalone atomic mastercraft module (Skill 16 + 18, pure-local, zero-conflict).
 *
 * Atomic design highlights:
 * - Pure host heraldic panoply stand: zero baked jousting lances, helmets, breastplates,
 *   shields, or swords; all knightly arms and armor dock through atomicSpec interaction ports
 * - Grounded stepped dark-oak plinth (Y = 0.0m flush) with a full-width hinged tack and
 *   armor-care accessory chest (tack_chest_lid) strapped in iron and brass
 * - Left bay: empty 3-slot vertical lance rack with crimson leather-lined U-notches, lower
 *   butt-cup trough, and hinged forged-iron locking clasp bar (lance_lock_bar)
 * - Right bay: empty brass-bound cross-shaped oak armor mannequin stand with leather-padded
 *   shoulder crossbar and turned helmet dome finial post
 * - Royal-azure heraldic backboard with a bare forged-iron center shield hook and a top
 *   gilt-brass Morningstar starburst crest plaque
 * - Full v1 atomicSpec validated by readAtomicSpec: lance/armor/shield displays, chest deck
 *   surface, Morningstar crest text readout, and 8-slot tack chest storage matching storageProfile.slots
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.017;
const W = 100;
const H = 122;
const D = 50;

const CX = 50;
const CZ = 25;

const CHEST_TOP_Y = 21;

function toWorldX(vx) {
  return +((vx - CX) * VS).toFixed(4);
}

function toWorldY(vy) {
  return +(vy * VS).toFixed(4);
}

function toWorldZ(vz) {
  return +((vz - CZ) * VS).toFixed(4);
}

export const entryId = 'c4_ms_furn_heraldic_lance_armor_rack';

export const spec = Object.freeze({
  id: entryId,
  name: '纹章长枪铠甲架',
  nameEn: 'Morningstar Heraldic Lance and Armor Stand',
  category: 'furnishing',
  functionalSlotType: 'display_shelf',
  lore: '晨星丰收比武大会风格的橡木包铜纹章双联枪甲架，重型阶梯底座内嵌翻盖马具配件箱，左侧设软革衬垫凹槽与铁扣锁环的空置长枪竖插架，右侧立十字形包铜空置铠甲假人柱与头盔柱顶，顶嵌晨星徽章铭牌与空置盾牌挂钩。',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: toWorldY(119),
  palette: Object.freeze({
    oakDark: 0x422918,
    oakRich: 0x70492c,
    oakWarm: 0x93643e,
    royalBlue: 0x1e3f86,
    leatherCrimson: 0x8b242c,
    ironDark: 0x2c313a,
    brassGold: 0xe2b243,
  }),
});

export const furnishingMeta = Object.freeze({
  surfaceTopY: toWorldY(CHEST_TOP_Y),
  storageProfile: Object.freeze({
    slots: 8,
    kind: 'tourney_tack_accessory_chest',
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'tack_chest_lid',
      kind: 'hinge_lid',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(50), toWorldY(20), toWorldZ(12)]),
      minRad: 0,
      maxRad: 1.4835,
    }),
    Object.freeze({
      node: 'lance_lock_bar',
      kind: 'hinge_clasp',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toWorldX(14), toWorldY(79), toWorldZ(28)]),
      minRad: 0,
      maxRad: 1.5708,
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_lance_bay',
      actionId: 'rack_tourney_lance',
      part: 'lance_lock_bar',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: -0.36, y: 0.0, z: 0.92 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: -0.36, y: 0.0, z: 0.58 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: -0.36, y: 0.0, z: 1.08 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_armor_stand',
      actionId: 'equip_armor_stand',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.36, y: 0.0, z: 0.92 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.36, y: 0.0, z: 0.58 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.36, y: 0.0, z: 1.08 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_tack_chest',
      actionId: 'open_tourney_tack_chest',
      part: 'tack_chest_lid',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.96 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.62 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.12 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_crest_front',
      actionId: 'inspect_tourney_panoply',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.9 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.56 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.06 }),
      }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'lance_slots_display',
      kind: 'display',
      socket: 'sock_lance_bay',
      node: 'lance_lock_bar',
      at: [toWorldX(29), toWorldY(25), toWorldZ(25)],
      accepts: ['jousting_lance', 'polearm', 'banner_spear', 'longsword'],
      clearanceM: [0.54, 1.85, 0.24],
    },
    {
      id: 'armor_mannequin_display',
      kind: 'display',
      socket: 'sock_armor_stand',
      at: [toWorldX(71), toWorldY(74), toWorldZ(25)],
      accepts: ['plate_cuirass', 'tourney_helm', 'pauldron_set', 'surcoat'],
      clearanceM: [0.62, 1.38, 0.42],
    },
    {
      id: 'shield_hook_display',
      kind: 'display',
      socket: 'sock_crest_front',
      at: [toWorldX(50), toWorldY(62), toWorldZ(21)],
      accepts: ['heater_shield', 'kite_shield', 'heraldic_buckler'],
      clearanceM: [0.5, 0.68, 0.18],
    },
    {
      id: 'chest_deck_surface',
      kind: 'surface',
      socket: 'sock_crest_front',
      at: [toWorldX(50), toWorldY(CHEST_TOP_Y), toWorldZ(32)],
      accepts: ['gauntlets', 'greaves', 'oil_flask', 'polishing_cloth', 'spur_pair'],
      clearanceM: [0.88, 0.34, 0.38],
    },
    {
      id: 'morningstar_crest_text',
      kind: 'text',
      socket: 'sock_crest_front',
      at: [toWorldX(50), toWorldY(110), toWorldZ(19)],
    },
    {
      id: 'tack_chest_storage',
      kind: 'storage',
      socket: 'sock_tack_chest',
      node: 'tack_chest_lid',
      at: [toWorldX(50), toWorldY(13), toWorldZ(26)],
      accepts: ['horse_tack', 'gauntlets', 'armor_oil', 'whetstone', 'heraldic_ribbon', 'spur_pair'],
      slots: 8,
    },
  ],
};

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

  const g = grid(W, H, D, VS);
  const P = spec.palette;

  // 1. Grounded heavy stepped oak plinth & hinged tack/accessory chest (Y = 0..20)
  g.box(6, 0, 7, 93, 4, 42, P.oakDark, 'wood');
  // Brass plinth corner reinforcement shoes
  for (const bx of [6, 90]) {
    for (const bz of [7, 39]) {
      g.box(bx, 0, bz, bx + 3, 4, bz + 3, P.brassGold, 'metal');
    }
  }
  // Full-width tack & armor-care storage chest (y = 5..20, z = 10..39)
  g.box(10, 5, 10, 89, 18, 39, P.oakRich, 'wood');
  g.box(9, 18, 9, 90, 20, 40, P.oakDark, 'wood'); // hinged chest lid (top flush at 21 * VS = 0.357m)
  // Front lock hasp & iron chest straps
  g.box(48, 13, 40, 51, 19, 41, P.brassGold, 'metal');
  for (const sx of [20, 78]) {
    g.box(sx, 5, 39, sx + 2, 20, 40, P.ironDark, 'metal');
  }
  if (detailed) {
    g.box(12, 7, 39, 87, 7, 39, P.brassGold, 'metal');
    g.box(12, 16, 39, 87, 16, 39, P.brassGold, 'metal');
  }

  // 2. Main twin-bay oak heraldic backboard & outer structural pillars (y = 21..106, z = 13..18)
  for (const px of [11, 48, 86]) {
    g.box(px, 21, 13, px + 3, 104, 18, P.oakDark, 'wood');
    if (detailed) {
      g.box(px, 21, 13, px + 3, 24, 18, P.brassGold, 'metal');
      g.box(px, 100, 13, px + 3, 104, 18, P.brassGold, 'metal');
    }
  }
  // Royal-azure heraldic backboard panels framed in oak
  g.box(14, 21, 14, 86, 102, 16, P.royalBlue, 'wood');
  g.box(11, 101, 13, 89, 105, 18, P.oakDark, 'wood');
  // Bare forged-iron double shield suspension hook at center pillar (x = 48..51, y = 58..64, z = 19..23)
  g.box(48, 59, 18, 51, 63, 20, P.ironDark, 'metal');
  g.box(47, 58, 20, 48, 61, 23, P.ironDark, 'metal');
  g.box(51, 58, 20, 52, 61, 23, P.ironDark, 'metal');
  if (detailed) {
    g.set(47, 62, 23, P.brassGold, 'metal');
    g.set(52, 62, 23, P.brassGold, 'metal');
  }

  // 3. Left bay: empty 3-slot vertical lance socket rack with leather notches & iron lock-bar (x = 14..46)
  // Lower recessed lance butt-cup trough on chest deck (y = 21..25, z = 20..30)
  g.box(15, 21, 20, 45, 25, 30, P.oakDark, 'wood');
  for (const lx of [20, 30, 40]) {
    g.clearBox(lx - 2, 22, 23, lx + 2, 25, 27); // empty lance butt socket cup
    g.box(lx - 2, 22, 23, lx + 2, 22, 27, P.leatherCrimson, 'cloth');
  }
  // Upper notched oak lance yoke bar (y = 76..81, z = 19..29) lined with crimson leather U-slots
  g.box(14, 76, 18, 46, 81, 29, P.oakDark, 'wood');
  for (const lx of [20, 30, 40]) {
    g.clearBox(lx - 2, 76, 24, lx + 2, 81, 29); // empty U-notch facing front
    g.box(lx - 2, 76, 23, lx + 2, 81, 23, P.leatherCrimson, 'cloth'); // leather notch cushion
  }
  // Hinged wrought-iron lance retention lock-bar across front of upper yoke (z = 29..30)
  g.box(14, 78, 29, 46, 79, 30, P.ironDark, 'metal');
  if (detailed) {
    g.box(14, 77, 29, 16, 80, 30, P.brassGold, 'metal'); // hinge pivot
    g.box(44, 77, 29, 46, 80, 30, P.brassGold, 'metal'); // locking clasp
  }

  // 4. Right bay: empty brass-bound cross-shaped oak armor mannequin stand & helmet dome post (x = 54..85)
  // Base cross-foot gussets anchoring vertical torso post onto chest deck (y = 21..28)
  g.box(63, 21, 23, 79, 25, 27, P.oakDark, 'wood');
  g.box(69, 21, 18, 73, 25, 32, P.oakDark, 'wood');
  // Main vertical oak torso column (x = 69..73, y = 21..96, z = 23..27)
  g.box(69, 21, 23, 73, 96, 27, P.oakRich, 'wood');
  // Brass waist collar & diagonal support struts
  g.box(68, 48, 22, 74, 51, 28, P.brassGold, 'metal');
  // Horizontal brass-bound shoulder crossbar (x = 55..87, y = 74..79, z = 23..27)
  g.box(55, 74, 23, 87, 79, 27, P.oakDark, 'wood');
  g.box(55, 75, 22, 58, 78, 28, P.brassGold, 'metal');
  g.box(84, 75, 22, 87, 78, 28, P.brassGold, 'metal');
  if (detailed) {
    // Leather shoulder padding strips along top of empty armor crossbar
    g.box(59, 79, 23, 83, 80, 27, P.leatherCrimson, 'cloth');
    // Angled under-arm oak braces
    g.box(63, 68, 24, 68, 73, 26, P.oakWarm, 'wood');
    g.box(74, 68, 24, 79, 73, 26, P.oakWarm, 'wood');
  }
  // Turned oak-and-brass helmet dome finial on top of mannequin column (y = 95..102)
  g.box(68, 95, 22, 74, 99, 28, P.oakWarm, 'wood');
  g.box(69, 100, 23, 73, 102, 27, P.brassGold, 'metal');

  // 5. Top stepped pediment & gilt-brass Morningstar starburst crest plaque (y = 104..119, z = 13..19)
  g.box(22, 105, 13, 78, 113, 18, P.oakDark, 'wood');
  g.box(34, 113, 13, 66, 118, 18, P.oakDark, 'wood');
  // Royal-azure recessed crest panel with gilt-brass Morningstar 8-point starburst
  g.box(36, 106, 17, 64, 115, 18, P.royalBlue, 'wood');
  g.box(46, 108, 18, 54, 113, 19, P.brassGold, 'metal');
  g.box(49, 106, 18, 51, 116, 19, P.brassGold, 'metal'); // vertical star rays
  g.box(42, 110, 18, 58, 111, 19, P.brassGold, 'metal'); // horizontal star rays
  if (detailed) {
    // Diagonal star rays & top brass finial orb
    g.box(45, 107, 18, 46, 108, 19, P.brassGold, 'metal');
    g.box(54, 107, 18, 55, 108, 19, P.brassGold, 'metal');
    g.box(45, 113, 18, 46, 114, 19, P.brassGold, 'metal');
    g.box(54, 113, 18, 55, 114, 19, P.brassGold, 'metal');
    g.box(48, 118, 14, 52, 120, 17, P.brassGold, 'metal');
  }

  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'tack_chest_lid_open',
      targetNode: 'tack_chest_lid',
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(50), toWorldY(20), toWorldZ(12)]),
      minRad: 0,
      maxRad: 1.4835,
    }),
    Object.freeze({
      id: 'lance_lock_bar_swing',
      targetNode: 'lance_lock_bar',
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toWorldX(14), toWorldY(79), toWorldZ(28)]),
      minRad: 0,
      maxRad: 1.5708,
    }),
  ]);

  const handle = finish(id, g, ctx, {
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
  });

  alignBuffersGroundZero(handle);

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = Object.freeze([]);
  handle.kineticMetadata = kineticMetadata;

  return handle;
}
