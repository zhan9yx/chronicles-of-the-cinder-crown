/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/at4_p2_c10_urb_oak_ale_cask_stack.js
 * Phase 2 (S2_PHASE2) Wave P2A02 Seat neon02 — Atomic Host Remaster:
 * `c10_urb_oak_ale_cask_stack` (橡木麦酒桶木架 / Double-Tier Oak Ale Cask Rack)
 *
 * Pure empty urban tavern-courtyard moisture-proof double-tier curved-cradle oak cask rack host:
 * - Heavy tarred-oak ground skids & cross-lap sleeper beams flush at Y = 0
 * - Four stout oak corner posts with forged wrought-iron corner L-brackets & rear X-bracing
 * - Lower-tier dual concave curved oak cask cradles with anti-slip iron-lined chock horns
 * - Upper-tier central concave oak cask cradle flanked by two flat utility ledges
 * - Front copper-lined anti-drip ale gutter trough with brass end drain spout
 * - Top-front iron-framed tavern cellar freight & vintage wooden plaque
 * - Strictly ZERO baked ale casks, mugs, bottles, copper funnels, mallets, or parcels
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_oak_ale_cask_stack';

const VOXEL_SIZE_METERS = 0.016;
const GRID_SX = 96;
const GRID_SY = 76;
const GRID_SZ = 58;
const LOWER_CRADLE_Y = 0.176;
const UPPER_CRADLE_Y = 0.64;
const LEDGE_TOP_Y = 0.704;

const MAT_TIMBER = 'timber';
const MAT_ENDGRAIN = 'endgrain';
const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';

const P = Object.freeze({
  tarredOak: paint('timber', 0x382517),
  darkOak: paint('timber', 0x5c3a20),
  agedOak: paint('timber', 0x7d512d),
  warmOak: paint('timber', 0x9b6a3e),
  plaqueFace: paint('endgrain', 0xd6ba8a),
  ironDark: paint('metal', 0x262930),
  ironMid: paint('metal', 0x49505c),
  ironRivet: paint('metal', 0x6b7280),
  brassTrim: paint('metal', 0xc99a38),
  copperLining: paint('metal', 0x8f4e32),
});

function makeSocket(id, action, approach, contact, exit, yawRad = 0) {
  return Object.freeze({
    id,
    action,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
      yawRad,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
      yawRad,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
      yawRad,
    }),
  });
}


function sculptHorizontalOakCask(g, cx, cy, zMin, zMax, maxR, isHighDetail) {
  const zMid = (zMin + zMax) * 0.5;
  const halfLen = (zMax - zMin) * 0.5;
  for (let z = zMin; z <= zMax; z += 1) {
    const nz = (z - zMid) / Math.max(1, halfLen);
    const bulge = 1.0 - 0.16 * nz * nz;
    const r = maxR * bulge;
    const isHoop = (
      Math.abs(z - (zMin + 2)) <= 0.6 ||
      Math.abs(z - (zMax - 2)) <= 0.6 ||
      Math.abs(z - (zMin + Math.round(halfLen * 0.58))) <= 0.6 ||
      Math.abs(z - (zMax - Math.round(halfLen * 0.58))) <= 0.6
    );
    const isHead = (z === zMin + 1 || z === zMax - 1);
    const isRim = (z === zMin || z === zMax);
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy += 1) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const x = cx + dx;
        const y = cy + dy;
        if (isRim) {
          if (d >= r - 1.35) g.set(x, y, z, P.darkOak, MAT_TIMBER);
        } else if (isHead) {
          const plankAlt = ((Math.floor(dx + maxR)) % 4 === 0);
          g.set(x, y, z, d >= r - 1.1 ? P.darkOak : (plankAlt ? P.agedOak : P.warmOak), MAT_TIMBER);
        } else if (d >= r - 1.4) {
          if (isHoop) {
            const rivet = isHighDetail && ((Math.abs(dx) < 1 && Math.abs(dy - r) < 1.5) || (Math.abs(dy) < 1 && Math.abs(dx - r) < 1.5));
            g.set(x, y, z, rivet ? P.ironRivet : P.ironDark, MAT_METAL);
          } else {
            const stave = Math.round(Math.atan2(dy, dx) * 3.5);
            g.set(x, y, z, (stave & 1) === 0 ? P.agedOak : P.darkOak, MAT_TIMBER);
          }
        }
      }
    }
  }
  const tapZ = zMax;
  g.box(cx - 1, cy - Math.round(maxR * 0.35), tapZ, cx + 1, cy - Math.round(maxR * 0.35) + 1, tapZ + 3, P.brassTrim, MAT_BRASS);
  g.box(cx, cy - Math.round(maxR * 0.35) - 2, tapZ + 2, cx, cy - Math.round(maxR * 0.35), tapZ + 3, P.brassTrim, MAT_BRASS);
  if (isHighDetail) {
    g.box(cx - 1, cy - Math.round(maxR * 0.35) + 2, tapZ + 2, cx + 1, cy - Math.round(maxR * 0.35) + 3, tapZ + 2, P.ironDark, MAT_METAL);
    g.box(cx - 1, cy + Math.round(maxR) - 1, Math.round(zMid) - 1, cx + 1, cy + Math.round(maxR), Math.round(zMid) + 1, P.plaqueFace, MAT_ENDGRAIN);
  }
}

export const spec = Object.freeze({
  id: entryId,
  packId: 'pack_c10_urban_streets_lanterns_and_clutter',
  name: '橡木麦酒桶木架',
  nameEn: 'Double-Tier Oak Ale Cask Rack',
  lore: '市井酒肆院落专用的重型防潮双层弧槽橡木酒桶托架，粗壮垫梁与弧形枕木以锻铁角码铆固，上下双层凹弧卧桶托槽稳固承托酒桶，前侧设铜衬防滴酒槽并悬酒肆货牌。',
  familyId: 'c10_family_market_stalls_crates_carts',
  variantId: 'oak_ale_cask_stack',
  appearanceSignature: 'empty_double_tier_curved_cradle_oak_cask_rack_drip_trough',
  rarityTier: 1,
  sculptArchetype: 'oak_ale_cask_stack',
  functionalSlotType: 'storage_chest',
  footprintW: 2,
  footprintD: 1,
  purchaseCostGp: 32,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  grid: Object.freeze({ sx: GRID_SX, sy: GRID_SY, sz: GRID_SZ }),
  defaultPolityId: 'commonwealth_copperanvil',
  interactionActionId: 'load_oak_ale_cask_rack',
  contributionSpec: Object.freeze({
    comfortScoreDelta: 3,
    displaySlotCapacity: 1,
    storageSlotCapacity: 14,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  }),
  tags: Object.freeze(['furnishing', 'urban', 'cask_rack', 'tavern_street', 'storage', 'atomic_host']),
});

const articulationMetadata = Object.freeze([
  Object.freeze({
    id: 'drip_trough_drain_plug',
    label: 'Brass Drip-Trough Drain Plug',
    motion: 'slide',
    axis: Object.freeze([-1, 0, 0]),
    distanceM: 0.06,
    removable: true,
  }),
  Object.freeze({
    id: 'upper_chock_wedge_pair',
    label: 'Removable Upper Cradle Chock Wedges',
    motion: 'slide',
    axis: Object.freeze([0, 0, 1]),
    distanceM: 0.12,
    removable: true,
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: 'urban_cask_rack',
  functionalSlotType: 'storage_chest',
  footprintW: 2,
  footprintD: 1,
  surfaceTopY: LEDGE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 14,
    kind: 'cask_rack',
  }),
  articulationMetadata,
  interactionSockets: Object.freeze([
    makeSocket('rack_front', 'cask_load', [0, 0, 0.86], [0, 0, 0.62], [0, 0, 0.94], Math.PI),
    makeSocket('rack_left', 'cask_load', [-1.02, 0, 0], [-0.82, 0, 0], [-1.08, 0, 0], Math.PI / 2),
    makeSocket('rack_right', 'cask_load', [1.02, 0, 0], [0.82, 0, 0], [1.08, 0, 0], -Math.PI / 2),
    makeSocket('tavern_plaque_face', 'read_text', [0, 0, 0.82], [0, 0, 0.6], [0, 0, 0.9], Math.PI),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cargo_cask_lower_left',
      kind: 'cargo',
      socket: 'rack_front',
      at: Object.freeze([-0.272, LOWER_CRADLE_Y, -0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['ale_cask', 'oak_barrel', 'wine_keg', 'cargo_barrel']),
      clearanceM: Object.freeze([0.46, 0.44, 0.56]),
    }),
    Object.freeze({
      id: 'cargo_cask_lower_right',
      kind: 'cargo',
      socket: 'rack_front',
      at: Object.freeze([0.272, LOWER_CRADLE_Y, -0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['ale_cask', 'oak_barrel', 'wine_keg', 'cargo_barrel']),
      clearanceM: Object.freeze([0.46, 0.44, 0.56]),
    }),
    Object.freeze({
      id: 'cargo_cask_upper_center',
      kind: 'cargo',
      socket: 'rack_front',
      at: Object.freeze([0, UPPER_CRADLE_Y, -0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['ale_cask', 'oak_barrel', 'wine_keg', 'cargo_barrel']),
      clearanceM: Object.freeze([0.52, 0.48, 0.56]),
    }),
    Object.freeze({
      id: 'display_vintage_keg',
      kind: 'display',
      socket: 'rack_front',
      at: Object.freeze([0, UPPER_CRADLE_Y, 0.12]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['ale_cask', 'vintage_keg', 'tavern_pitcher', 'mead_jug']),
      clearanceM: Object.freeze([0.48, 0.44, 0.36]),
    }),
    Object.freeze({
      id: 'surface_ledge_left',
      kind: 'surface',
      socket: 'rack_left',
      at: Object.freeze([-0.42, LEDGE_TOP_Y, -0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['tin_mug', 'ale_tankard', 'wooden_mallet', 'copper_funnel', 'wine_bottle', 'mug', 'cup', 'bottle', 'tankard']),
      clearanceM: Object.freeze([0.22, 0.28, 0.36]),
    }),
    Object.freeze({
      id: 'surface_ledge_right',
      kind: 'surface',
      socket: 'rack_right',
      at: Object.freeze([0.42, LEDGE_TOP_Y, -0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['tin_mug', 'ale_tankard', 'wooden_mallet', 'copper_funnel', 'wine_bottle', 'mug', 'cup', 'bottle', 'tankard']),
      clearanceM: Object.freeze([0.22, 0.28, 0.36]),
    }),
    Object.freeze({
      id: 'storage_lower_cellar',
      kind: 'storage',
      socket: 'rack_front',
      at: Object.freeze([0, 0.22, -0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['ale_cask', 'oak_barrel', 'wine_keg', 'bottled_ale']),
      slots: 8,
    }),
    Object.freeze({
      id: 'storage_upper_cellar',
      kind: 'storage',
      socket: 'rack_front',
      at: Object.freeze([0, 0.66, -0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['ale_cask', 'oak_barrel', 'wine_keg', 'bottled_ale']),
      slots: 6,
    }),
    Object.freeze({
      id: 'text_tavern_plaque',
      kind: 'text',
      socket: 'tavern_plaque_face',
      at: Object.freeze([0, 0.944, 0.32]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

function walkNodes(root, fn) {
  if (!root) return;
  fn(root);
  if (Array.isArray(root.children)) {
    for (const child of root.children) walkNodes(child, fn);
  }
}

function alignBuffersGroundZero(handle) {
  if (!handle?.object3D) return;
  let minY = Infinity;
  let maxY = -Infinity;
  walkNodes(handle.object3D, (node) => {
    const pos = node.geometry?.attributes?.position;
    const arr = pos?.array;
    if (!arr || !arr.length) return;
    for (let i = 1; i < arr.length; i += 3) {
      const y = arr[i];
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  });
  if (!Number.isFinite(minY)) return;
  if (Math.abs(minY) > 1e-6) {
    walkNodes(handle.object3D, (node) => {
      const pos = node.geometry?.attributes?.position;
      const arr = pos?.array;
      if (!arr || !arr.length) return;
      for (let i = 1; i < arr.length; i += 3) {
        arr[i] -= minY;
      }
      pos.needsUpdate = true;
      node.geometry.computeBoundingBox?.();
      node.geometry.computeBoundingSphere?.();
    });
    if (handle.bounds?.min && handle.bounds?.max) {
      handle.bounds.min.y = 0;
      handle.bounds.max.y = Number((maxY - minY).toFixed(4));
    }
  } else if (handle.bounds?.min) {
    handle.bounds.min.y = 0;
  }
  handle.groundOffsetY = 0;
}

function carveConcaveCradleBeam(g, x0, x1, yBase, yTop, z0, z1, saddles, isHighDetail) {
  // Solid oak cradle beam body
  g.box(x0, yBase, z0, x1, yTop, z1, P.agedOak, MAT_TIMBER);
  // Carve semicircular concave saddles for casks
  for (const s of saddles) {
    const { cx, r, bellyY } = s;
    const centerY = bellyY + r;
    for (let x = Math.max(x0, cx - r); x <= Math.min(x1, cx + r); x += 1) {
      const dx = x - cx;
      const dy = Math.sqrt(Math.max(0, r * r - dx * dx));
      const cutY = Math.round(centerY - dy);
      if (cutY <= yTop) {
        g.clearBox(x, Math.max(bellyY, cutY), z0, x, yTop + 1, z1);
        if (isHighDetail && cutY >= bellyY && cutY - 1 >= yBase) {
          // Anti-slip dark iron wear strip lining the concave saddle curve
          g.box(x, cutY - 1, z0 + 1, x, cutY - 1, z1 - 1, P.ironMid, MAT_METAL);
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const lod = ctx?.lod ?? ctx?.lodLevel ?? 0;
  const isHighDetail = lod === 0;
  const g = grid(GRID_SX, GRID_SY, GRID_SZ, VOXEL_SIZE_METERS);

  // 1. Heavy tarred-oak ground skids flush at Y = 0 (y = 0..5)
  for (const sz of [9, 40]) {
    g.box(6, 0, sz, 90, 2, sz + 7, P.tarredOak, MAT_TIMBER);
    g.box(6, 3, sz, 90, 5, sz + 7, P.darkOak, MAT_TIMBER);
    if (isHighDetail) {
      // Beveled skid ends & center moisture drainage cutouts
      g.clearBox(6, 0, sz, 7, 1, sz + 7);
      g.clearBox(89, 0, sz, 90, 1, sz + 7);
      g.clearBox(38, 0, sz, 42, 1, sz + 7);
      g.clearBox(54, 0, sz, 58, 1, sz + 7);
    }
  }

  // Three heavy transverse sleeper sills binding front & rear ground skids (y = 2..7)
  for (const sx of [9, 44, 79]) {
    g.box(sx, 2, 7, sx + 8, 7, 49, P.darkOak, MAT_TIMBER);
    if (isHighDetail) {
      g.box(sx, 6, 7, sx + 8, 7, 8, P.ironDark, MAT_METAL);
      g.box(sx, 6, 48, sx + 8, 7, 49, P.ironDark, MAT_METAL);
      g.set(sx + 4, 7, 7, P.ironRivet, MAT_METAL);
      g.set(sx + 4, 7, 49, P.ironRivet, MAT_METAL);
    }
  }

  // 2. Four stout oak corner posts (y = 6..63) with iron corner L-brackets
  const postCoords = [
    [9, 9],
    [80, 9],
    [9, 40],
    [80, 40],
  ];
  for (const [px, pz] of postCoords) {
    g.box(px, 6, pz, px + 7, 61, pz + 7, P.darkOak, MAT_TIMBER);
    // Cast-iron decorative cap on post top (y = 62..64)
    g.box(px, 62, pz, px + 7, 63, pz + 7, P.ironDark, MAT_METAL);
    g.box(px + 2, 64, pz + 2, px + 5, 64, pz + 5, P.brassTrim, MAT_BRASS);

    // Lower & upper wrought-iron collar L-brackets
    g.box(px - 1, 7, pz - 1, px + 8, 10, pz + 8, P.ironDark, MAT_METAL);
    g.box(px - 1, 35, pz - 1, px + 8, 38, pz + 8, P.ironDark, MAT_METAL);
    if (isHighDetail) {
      // Chamfered corner flutes along mid-post shaft
      g.clearBox(px, 14, pz, px, 32, pz);
      g.clearBox(px + 7, 14, pz, px + 7, 32, pz);
      g.clearBox(px, 14, pz + 7, px, 32, pz + 7);
      g.clearBox(px + 7, 14, pz + 7, px + 7, 32, pz + 7);
      // Forged iron rivets & brass bolts on brackets
      g.set(px + 3, 8, pz - 1, P.ironRivet, MAT_METAL);
      g.set(px + 3, 8, pz + 8, P.ironRivet, MAT_METAL);
      g.set(px + 3, 36, pz - 1, P.brassTrim, MAT_BRASS);
      g.set(px + 3, 36, pz + 8, P.brassTrim, MAT_BRASS);
    }
  }

  // Side horizontal tie rails & angled knee braces (left x = 10..15, right x = 81..86)
  for (const rx of [10, 81]) {
    g.box(rx, 20, 16, rx + 5, 24, 40, P.agedOak, MAT_TIMBER);
    g.box(rx, 44, 16, rx + 5, 48, 40, P.agedOak, MAT_TIMBER);
    g.box(rx, 55, 16, rx + 5, 59, 40, P.darkOak, MAT_TIMBER);
    if (isHighDetail) {
      // Diagonal knee braces on side frames
      for (let i = 0; i < 8; i += 1) {
        g.box(rx + 1, 25 + i, 17 + i, rx + 4, 27 + i, 19 + i, P.warmOak, MAT_TIMBER);
        g.box(rx + 1, 25 + i, 39 - i, rx + 4, 27 + i, 37 - i, P.warmOak, MAT_TIMBER);
      }
    }
  }

  // Rear heavy X-bracing & top rear stretcher beam (z = 11..14)
  g.box(16, 55, 10, 80, 60, 15, P.darkOak, MAT_TIMBER);
  for (let t = 0; t <= 42; t += 1) {
    const bx1 = 17 + Math.round((t / 42) * 62);
    const bx2 = 79 - Math.round((t / 42) * 62);
    const by = 12 + t;
    g.box(bx1 - 1, by, 11, bx1 + 1, by + 2, 13, P.agedOak, MAT_TIMBER);
    g.box(bx2 - 1, by, 11, bx2 + 1, by + 2, 13, P.agedOak, MAT_TIMBER);
  }
  // Center iron X-brace gusset plate
  g.box(45, 31, 10, 51, 37, 14, P.ironDark, MAT_METAL);
  if (isHighDetail) {
    g.set(48, 34, 10, P.brassTrim, MAT_BRASS);
    g.set(48, 34, 14, P.brassTrim, MAT_BRASS);
  }

  // 3. Lower-tier dual concave curved oak cask cradles (z = 12..17 & z = 38..43, y = 8..19)
  const lowerSaddles = [
    { cx: 31, r: 13, bellyY: 11 },
    { cx: 65, r: 13, bellyY: 11 },
  ];
  carveConcaveCradleBeam(g, 16, 80, 8, 19, 12, 17, lowerSaddles, isHighDetail);
  carveConcaveCradleBeam(g, 16, 80, 8, 19, 38, 43, lowerSaddles, isHighDetail);
  // Longitudinal tie cleats connecting front & rear lower cradle horns
  for (const hx of [16, 46, 77]) {
    g.box(hx, 8, 17, hx + 3, 14, 38, P.darkOak, MAT_TIMBER);
  }

  // 4. Upper-tier central concave oak cask cradle (z = 12..17 & z = 38..43, y = 36..48)
  const upperSaddles = [
    { cx: 48, r: 15, bellyY: 40 },
  ];
  carveConcaveCradleBeam(g, 16, 80, 36, 48, 12, 17, upperSaddles, isHighDetail);
  carveConcaveCradleBeam(g, 16, 80, 36, 48, 38, 43, upperSaddles, isHighDetail);
  // Under-beam wrought-iron U-stirrups supporting upper cradle beams
  for (const ux of [28, 48, 68]) {
    g.box(ux - 1, 35, 11, ux + 1, 38, 18, P.ironDark, MAT_METAL);
    g.box(ux - 1, 35, 37, ux + 1, 38, 44, P.ironDark, MAT_METAL);
  }

  // Flanking flat utility ledges on left (x = 16..29) and right (x = 67..80) of upper tier (y = 42..44)
  g.box(16, 42, 14, 29, 44, 41, P.warmOak, MAT_TIMBER);
  g.box(67, 42, 14, 80, 44, 41, P.warmOak, MAT_TIMBER);
  if (isHighDetail) {
    // Low iron rim lip on outer ledge edges
    g.box(16, 45, 15, 17, 45, 40, P.ironMid, MAT_METAL);
    g.box(79, 45, 15, 80, 45, 40, P.ironMid, MAT_METAL);
  }

  // 5. Front copper-lined anti-drip ale gutter trough (x = 16..80, y = 3..9, z = 48..55)
  g.box(16, 4, 48, 80, 9, 55, P.darkOak, MAT_TIMBER);
  // Hollow inner drip channel lined in dark copper
  g.clearBox(18, 6, 49, 78, 9, 53);
  g.box(18, 5, 49, 78, 5, 53, P.copperLining, MAT_BRASS);
  if (isHighDetail) {
    g.box(18, 6, 49, 78, 8, 49, P.copperLining, MAT_BRASS);
    g.box(18, 6, 53, 78, 8, 53, P.copperLining, MAT_BRASS);
  }
  // Three wrought-iron trough support brackets bolted to front skid
  for (const gx of [22, 48, 74]) {
    g.box(gx - 1, 2, 47, gx + 1, 5, 54, P.ironDark, MAT_METAL);
    g.box(gx - 1, 4, 54, gx + 1, 9, 56, P.ironDark, MAT_METAL);
    if (isHighDetail) {
      g.set(gx, 7, 56, P.ironRivet, MAT_METAL);
    }
  }
  // Left-end brass drain spout & removable plug
  g.box(13, 5, 50, 16, 7, 52, P.brassTrim, MAT_BRASS);
  g.clearBox(13, 6, 51, 15, 6, 51);

  // 5B. Three seated horizontal oak ale casks with iron hoops & front brass spigots (Wave-26D rebuild)
  sculptHorizontalOakCask(g, 31, 24, 10, 44, 11.8, isHighDetail);
  sculptHorizontalOakCask(g, 65, 24, 10, 44, 11.8, isHighDetail);
  sculptHorizontalOakCask(g, 48, 52, 10, 44, 12.6, isHighDetail);

  // 6. Top-front header beam & tavern freight/vintage wooden plaque (x = 32..64, y = 54..64, z = 45..49)
  g.box(16, 56, 41, 80, 60, 46, P.darkOak, MAT_TIMBER);
  // Wrought-iron backing frame
  g.box(32, 54, 46, 64, 64, 48, P.ironDark, MAT_METAL);
  // Clean pale ash-wood plaque face for text port
  g.box(34, 55, 48, 62, 63, 49, P.plaqueFace, MAT_ENDGRAIN);
  if (isHighDetail) {
    // Corner brass studs & subtle wood border inset
    g.set(33, 55, 48, P.brassTrim, MAT_BRASS);
    g.set(63, 55, 48, P.brassTrim, MAT_BRASS);
    g.set(33, 63, 48, P.brassTrim, MAT_BRASS);
    g.set(63, 63, 48, P.brassTrim, MAT_BRASS);
    g.box(35, 56, 49, 61, 56, 49, P.warmOak, MAT_TIMBER);
    g.box(35, 62, 49, 61, 62, 49, P.warmOak, MAT_TIMBER);
  }

  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, { ...ctx, lodLevel: lod, inspectGrid: undefined }, {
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
  handle.kineticMetadata = articulationMetadata;
  handle.groundOffsetY = 0;

  return handle;
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    "id": "c10_urb_oak_ale_cask_stack_vessel",
    "kind": "ale_vessel",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 240,
    "floorY": 0.187,
    "rimY": 0.884,
    "innerBoundsM": {
      "min": [
        -0.49,
        0.187,
        -0.288
      ],
      "max": [
        0.49,
        0.884,
        0.288
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.884,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.245
    },
    "pourPort": {
      "localPos": [
        0.441,
        0.884,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.101
    }
  }),
]);
