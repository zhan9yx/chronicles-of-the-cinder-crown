/**
 * c9_exh_party_recruit_board - 小队招募告示架 (A-Frame Dark Oak Party Recruitment Noticeboard)
 * AT2-06 Seat 8 standalone atomic mastercraft module (Skill 16 + 18, pure-local, zero-conflict).
 *
 * Atomic design highlights:
 * - Pure host recruitment noticeboard: zero baked parchment notices, role wooden tags, quills,
 *   inkpots, or open rosters; all notices, badges, and writing supplies dock through atomicSpec ports
 * - Grounded tavern-and-plaza dark-oak A-frame timber trestle legs with iron-shod skids (Y = 0.0m flush)
 *   and a shingled pitched rain hood over the framed posting board
 * - Empty warm cork-and-cedar posting panel divided into four role columns with bare brass peg-hooks
 *   (role_peg_rail), crowned by a gable crest plaque featuring crossed swords and a brass heater shield
 * - Projecting front apron with a gently sloped empty sign-in registration board (surface port) and
 *   a right-side pull-out role-tag storage tray (role_tag_tray) with brass bail handle
 * - Full v1 atomicSpec validated by readAtomicSpec: recruitment text readout, peg-rail display,
 *   sign-in desk surface, and 8-slot tag tray storage matching storageProfile.slots
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.017;
const W = 116;
const H = 124;
const D = 56;

const CX = 58;
const CZ = 28;

const DESK_TOP_Y = 44;

function toWorldX(vx) {
  return +((vx - CX) * VS).toFixed(4);
}

function toWorldY(vy) {
  return +(vy * VS).toFixed(4);
}

function toWorldZ(vz) {
  return +((vz - CZ) * VS).toFixed(4);
}

export const entryId = 'c9_exh_party_recruit_board';

export const spec = Object.freeze({
  id: entryId,
  name: '小队招募告示架',
  nameEn: 'A-Frame Dark Oak Party Recruitment Noticeboard',
  category: 'furnishing',
  functionalSlotType: 'display_shelf',
  lore: '带人字木支架与木瓦小雨檐的广场旅店风格深橡木小队招募告示架，内嵌空置软木杉木张贴板与四列黄铜挂钉，顶部饰盾剑交错黄铜徽记匾额，下方设空置签名登记斜板与小件名牌收纳抽屉。',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: toWorldY(122),
  palette: Object.freeze({
    oakDark: 0x3f291a,
    oakRich: 0x6b472d,
    corkWarm: 0xa97d52,
    cedarBack: 0x936741,
    shingleRoof: 0x573623,
    ironDark: 0x292d34,
    steelBlade: 0xcbd4e0,
    brassGold: 0xe3b448,
    crestCrimson: 0x9e2d2d,
  }),
});

export const furnishingMeta = Object.freeze({
  surfaceTopY: toWorldY(DESK_TOP_Y),
  storageProfile: Object.freeze({
    slots: 8,
    kind: 'party_role_tag_tray',
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'role_tag_tray',
      kind: 'slide_drawer',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(82), toWorldY(39), toWorldZ(42)]),
      minM: 0,
      maxM: 0.26,
    }),
    Object.freeze({
      node: 'role_peg_rail',
      kind: 'hinge_flip',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(58), toWorldY(72), toWorldZ(28)]),
      minRad: 0,
      maxRad: 1.5708,
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_recruit_front',
      actionId: 'post_or_join_party_card',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: -0.14, y: 0.0, z: 0.94 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: -0.14, y: 0.0, z: 0.6 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: -0.14, y: 0.0, z: 1.1 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_peg_rail',
      actionId: 'hang_party_role_tag',
      part: 'role_peg_rail',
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
    Object.freeze({
      id: 'sock_tag_tray',
      actionId: 'open_party_tag_tray',
      part: 'role_tag_tray',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.42, y: 0.0, z: 0.96 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.42, y: 0.0, z: 0.62 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.42, y: 0.0, z: 1.12 }),
      }),
      yawRad: Math.PI,
    }),
  ]),
});

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'party_notices_text',
      kind: 'text',
      socket: 'sock_recruit_front',
      at: [toWorldX(58), toWorldY(74), toWorldZ(28)],
    },
    {
      id: 'recruitment_board_display',
      kind: 'display',
      socket: 'sock_peg_rail',
      node: 'role_peg_rail',
      at: [toWorldX(58), toWorldY(72), toWorldZ(29)],
      accepts: ['recruit_notice', 'role_tag', 'party_badge', 'bounty_flyer'],
      clearanceM: [1.28, 0.78, 0.1],
    },
    {
      id: 'sign_in_desk_surface',
      kind: 'surface',
      socket: 'sock_recruit_front',
      at: [toWorldX(42), toWorldY(DESK_TOP_Y), toWorldZ(37)],
      accepts: ['roster_book', 'quill_pen', 'ink_bottle', 'recruit_notice', 'role_tag'],
      clearanceM: [0.8, 0.32, 0.28],
    },
    {
      id: 'role_tag_tray_storage',
      kind: 'storage',
      socket: 'sock_tag_tray',
      node: 'role_tag_tray',
      at: [toWorldX(82), toWorldY(39), toWorldZ(35)],
      accepts: ['role_tag', 'party_badge', 'chalk_stick', 'quill_pen', 'recruit_notice'],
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

  const g = _w7CraftPaint(grid(W, H, D, VS));
  const P = spec.palette;

  // 1. Grounded dark-oak A-frame timber trestle legs with iron-shod skids (Y = 0..102)
  for (const px of [15, 99]) {
    // Iron-shod timber floor skid grounded flush at y = 0..4
    g.box(px - 2, 0, 8, px + 2, 2, 48, P.ironDark, 'metal');
    g.box(px - 2, 2, 8, px + 2, 6, 48, P.oakDark, 'wood');
    // Main vertical oak post (y = 6..102, z = 23..28)
    g.box(px - 2, 6, 23, px + 2, 102, 28, P.oakDark, 'wood');
    // Splayed front & rear A-frame diagonal struts rising from skid ends to y = 44
    for (let step = 0; step <= 34; step += 1) {
      const sy = 6 + step;
      const zFront = Math.round(45 - (step * 17) / 34);
      const zBack = Math.round(11 + (step * 12) / 34);
      g.box(px - 1, sy, zFront - 1, px + 1, sy + 1, zFront + 1, P.oakRich, 'wood');
      g.box(px - 1, sy, zBack - 1, px + 1, sy + 1, zBack + 1, P.oakRich, 'wood');
    }
    if (detailed) {
      // Wrought-iron gusset straps at A-frame joints
      g.box(px - 2, 42, 22, px + 2, 45, 29, P.ironDark, 'metal');
      g.box(px - 2, 95, 22, px + 2, 98, 29, P.brassGold, 'metal');
    }
  }
  // Lower horizontal oak tie-beam linking both A-frame trestles (y = 14..18)
  g.box(17, 14, 24, 97, 18, 27, P.oakDark, 'wood');

  // 2. Framed empty cork-and-cedar posting board (x = 18..96, y = 46..98, z = 24..28)
  g.box(18, 46, 23, 96, 98, 26, P.cedarBack, 'wood');
  // Outer dark-oak perimeter molding frame
  g.box(17, 95, 23, 97, 99, 29, P.oakDark, 'wood');
  g.box(17, 45, 23, 97, 49, 29, P.oakDark, 'wood');
  g.box(17, 49, 23, 20, 95, 29, P.oakDark, 'wood');
  g.box(94, 49, 23, 97, 95, 29, P.oakDark, 'wood');

  // Empty warm cork posting surface inside frame (x = 20..94, y = 49..95, z = 26..27)
  g.box(20, 49, 26, 94, 95, 27, P.corkWarm, 'cloth');
  // Subtle vertical role-column dividers & bare brass peg-hooks (zero baked notices or tags!)
  for (const dx of [38, 57, 76]) {
    g.box(dx, 49, 27, dx + 1, 95, 28, P.oakRich, 'wood');
  }
  // Horizontal brass peg-hook rails across the 4 role columns
  const railYs = detailed ? [58, 72, 86] : [64, 84];
  for (const ry of railYs) {
    g.box(21, ry, 28, 93, ry, 28, P.brassGold, 'metal');
    if (detailed) {
      for (const colCenter of [29, 47, 66, 85]) {
        g.box(colCenter - 4, ry, 29, colCenter - 4, ry + 1, 29, P.ironDark, 'metal');
        g.box(colCenter + 4, ry, 29, colCenter + 4, ry + 1, 29, P.ironDark, 'metal');
      }
    }
  }

  // 3. Bottom empty slanted sign-in registration board & right-side role-tag storage tray (y = 35..45, z = 28..44)
  // Full-width supporting apron shelf
  g.box(17, 39, 28, 97, 42, 43, P.oakDark, 'wood');
  // Knee brackets under the apron
  for (const bx of [22, 57, 92]) {
    g.box(bx - 1, 30, 28, bx + 1, 39, 32, P.oakDark, 'wood');
    g.box(bx - 1, 35, 32, bx + 1, 39, 39, P.oakDark, 'wood');
  }
  // Left/center gently sloped empty oak sign-in writing surface (x = 19..66, y = 42..44, z = 29..43)
  g.box(19, 42, 29, 66, 44, 34, P.oakRich, 'wood');
  g.box(19, 42, 35, 66, 43, 43, P.oakRich, 'wood');
  // Retention lip at front of slanted writing board (zero baked roster or quill)
  g.box(19, 43, 43, 66, 44, 44, P.oakDark, 'wood');
  if (detailed) {
    g.box(19, 44, 44, 66, 44, 44, P.brassGold, 'metal');
  }

  // Right-side small role-tag pull-out storage tray/drawer (x = 69..95, y = 34..43, z = 28..42)
  g.box(69, 34, 28, 95, 42, 41, P.oakDark, 'wood');
  g.box(71, 36, 41, 93, 41, 42, P.oakRich, 'wood');
  g.box(79, 38, 43, 85, 39, 43, P.brassGold, 'metal'); // brass drawer pull
  if (detailed) {
    g.box(72, 36, 42, 92, 36, 42, P.corkWarm, 'wood');
    g.box(72, 41, 42, 92, 41, 42, P.corkWarm, 'wood');
  }

  // 4. Shingled pitched rain hood over the recruitment board (x = 7..107, y = 98..115, z = 10..44)
  for (let i = 0; i <= 14; i += 1) {
    const ry = 98 + i;
    const zFront = 44 - i;
    const zBack = 10 + i;
    if (zBack <= zFront) {
      g.box(9, ry, zBack, 105, ry, zFront, P.oakDark, 'wood');
      g.box(7, ry, zBack, 107, ry + 1, zBack + 2, P.shingleRoof, 'wood');
      g.box(7, ry, zFront - 2, 107, ry + 1, zFront, P.shingleRoof, 'wood');
    }
  }
  // Ridge beam & decorative brass ridge caps
  g.box(7, 112, 25, 107, 114, 29, P.oakDark, 'wood');
  g.box(7, 114, 26, 107, 115, 28, P.brassGold, 'metal');

  // 5. Top crossed-swords & brass heater-shield emblem plaque (x = 40..76, y = 102..121, z = 34..39)
  // Dark-oak rectangular header frieze plaque
  g.box(40, 102, 34, 76, 113, 36, P.oakDark, 'wood');
  g.box(42, 104, 36, 74, 111, 36, P.oakRich, 'wood');
  // Crossed bright-steel swords behind the shield
  for (let d = -9; d <= 9; d += 1) {
    g.box(58 + d, 111 + Math.round(d * 0.8), 36, 58 + d, 112 + Math.round(d * 0.8), 37, P.steelBlade, 'metal');
    g.box(58 + d, 111 - Math.round(d * 0.8), 36, 58 + d, 112 - Math.round(d * 0.8), 37, P.steelBlade, 'metal');
  }
  // Heraldic crimson & gilt-brass heater shield centered on the crossed swords
  g.box(53, 107, 37, 63, 116, 38, P.brassGold, 'metal');
  g.box(55, 105, 37, 61, 107, 38, P.brassGold, 'metal');
  g.box(54, 108, 38, 62, 115, 38, P.crestCrimson, 'metal');
  if (detailed) {
    // Brass shield center star boss & sword pommels
    g.box(57, 110, 39, 59, 113, 39, P.brassGold, 'metal');
    g.box(48, 103, 36, 50, 105, 37, P.brassGold, 'metal');
    g.box(66, 103, 36, 68, 105, 37, P.brassGold, 'metal');
  }

  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'role_tag_tray_slide',
      targetNode: 'role_tag_tray',
      mode: 'translate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(82), toWorldY(39), toWorldZ(42)]),
      minM: 0,
      maxM: 0.26,
    }),
    Object.freeze({
      id: 'role_peg_rail_flip',
      targetNode: 'role_peg_rail',
      mode: 'rotate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(58), toWorldY(72), toWorldZ(28)]),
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

function _w7CraftPaint(g, defaultPreset = 'scale') {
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
