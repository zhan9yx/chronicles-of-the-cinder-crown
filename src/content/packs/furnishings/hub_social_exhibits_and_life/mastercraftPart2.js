/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/mastercraftPart2.js
 * Session 2 Voxel V3 Mastercraft Wave 08 (Carbon-03):
 * Part 2/2 (remaining 16 `furnishings_and_interiors` entries -> Full-Pack 32/32 V3 completion)
 * of `pack_c9_hub_social_exhibits_and_life`:
 *   1. `c9_exh_bard_tip_coffer_stand`
 *   2. `c9_exh_deed_registry_desk`
 *   3. `c9_exh_carrier_dove_post_pillar`
 *   4. `c9_exh_caravan_sample_wagon` (articulated 3-bone `slime_elemental` dual-wheel rig, 3 DC <= 4 DC)
 *   5. `c9_exh_parasol_cafe_table_set`
 *   6. `c9_exh_carved_compass_fountain`
 *   7. `c9_exh_stepped_bloom_planter`
 *   8. `c9_exh_twin_pillar_lantern_arch`
 *   9. `c9_exh_dockside_jib_hoist`
 *  10. `c9_exh_quay_bronze_bollard`
 *  11. `c9_exh_charcoal_chestnut_cart`
 *  12. `c9_exh_wrought_seaview_bench`
 *  13. `c9_exh_vine_trellis_photo_arch`
 *  14. `c9_exh_brass_harbor_spyglass`
 *  15. `c9_exh_stone_dove_water_basin`
 *  16. `c9_exh_castiron_promenade_lamp`
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  drape,
  finish,
  grid,
  lathe,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from './at2_05_exh_bard_tip_coffer_stand.js';
import * as _atFwMod1 from './at2_05_exh_caravan_sample_wagon.js';
import * as _atFwMod2 from './at2_05_exh_carrier_dove_post_pillar.js';
import * as _atFwMod3 from './at2_06_exh_deed_registry_desk.js';
import * as _atFwMod4 from './at2_06_exh_dockside_jib_hoist.js';
import * as _atFwMod5 from './at2_06_exh_parasol_cafe_table_set.js';
import * as _atFwMod6 from './wt_03_carved_compass_fountain.js';
import * as _atFwMod7 from './wt_03_stone_dove_water_basin.js';
import * as _atFwMod8 from './hm_04_charcoal_chestnut_cart.js';

export const PART2_HUB_EXHIBIT_IDS = Object.freeze([
  'c9_exh_bard_tip_coffer_stand',
  'c9_exh_deed_registry_desk',
  'c9_exh_carrier_dove_post_pillar',
  'c9_exh_caravan_sample_wagon',
  'c9_exh_parasol_cafe_table_set',
  'c9_exh_carved_compass_fountain',
  'c9_exh_stepped_bloom_planter',
  'c9_exh_twin_pillar_lantern_arch',
  'c9_exh_dockside_jib_hoist',
  'c9_exh_quay_bronze_bollard',
  'c9_exh_charcoal_chestnut_cart',
  'c9_exh_wrought_seaview_bench',
  'c9_exh_vine_trellis_photo_arch',
  'c9_exh_brass_harbor_spyglass',
  'c9_exh_stone_dove_water_basin',
  'c9_exh_castiron_promenade_lamp',
]);

export const PART2_HUB_EXHIBIT_VOXEL_M = Object.freeze({
  c9_exh_bard_tip_coffer_stand: 0.016,
  c9_exh_deed_registry_desk: 0.018,
  c9_exh_carrier_dove_post_pillar: 0.016,
  c9_exh_caravan_sample_wagon: 0.018,
  c9_exh_parasol_cafe_table_set: 0.020,
  c9_exh_carved_compass_fountain: 0.02,
  c9_exh_stepped_bloom_planter: 0.018,
  c9_exh_twin_pillar_lantern_arch: 0.02,
  c9_exh_dockside_jib_hoist: 0.02,
  c9_exh_quay_bronze_bollard: 0.015,
  c9_exh_charcoal_chestnut_cart: 0.018,
  c9_exh_wrought_seaview_bench: 0.017,
  c9_exh_vine_trellis_photo_arch: 0.019,
  c9_exh_brass_harbor_spyglass: 0.014,
  c9_exh_stone_dove_water_basin: 0.015,
  c9_exh_castiron_promenade_lamp: 0.019,
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function setCell(g, x, y, z, mat, key = 1) {
  g.set(x, y, z, typeof mat === 'function' ? mat(x, y, z) : mat, key);
}

function paintFacetGlass(hex) {
  const deep = shiftHex(hex, -24);
  const mid = shiftHex(hex, -8);
  const bright = shiftHex(hex, 20);
  const glint = shiftHex(hex, 36);
  return (x, y, z) => {
    const f = (Math.floor(x / 5) * 3 + Math.floor(y / 6) * 5 + Math.floor(z / 5) * 2) % 6;
    if (f === 0) return deep;
    if (f === 1) return mid;
    if (f === 4) return bright;
    if (f === 5) return glint;
    return hex;
  };
}

function stampOctSlab(g, cx, cz, y0, y1, rx, rz, fillMat, rimMat = null, key = 1) {
  const cut = Math.round(Math.min(rx, rz) * 0.42);
  const limit = rx + rz - cut;
  for (let y = y0; y <= y1; y++) {
    for (let dz = -rz; dz <= rz; dz++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax + az > limit) continue;
        const onRim = ax === rx || az === rz || ax + az >= limit - 1;
        setCell(g, cx + dx, y, cz + dz, rimMat && onRim ? rimMat : fillMat, key);
      }
    }
  }
}

function stampOctRing(g, cx, cz, y0, y1, rOut, rIn, mat, rimMat = null, key = 1) {
  const cutO = Math.round(rOut * 0.42);
  const cutI = Math.round(rIn * 0.42);
  const limO = rOut * 2 - cutO;
  const limI = rIn * 2 - cutI;
  for (let y = y0; y <= y1; y++) {
    for (let dz = -rOut; dz <= rOut; dz++) {
      for (let dx = -rOut; dx <= rOut; dx++) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax + az > limO) continue;
        if (rIn > 0 && ax <= rIn && az <= rIn && ax + az <= limI) continue;
        const onRim = ax === rOut || az === rOut || ax + az >= limO - 1;
        setCell(g, cx + dx, y, cz + dz, rimMat && onRim ? rimMat : mat, key);
      }
    }
  }
}

function stampHangingLantern(g, cx, topY, cz, ironMat, brassMat, glowMat) {
  g.box(cx, topY - 4, cz, cx, topY + 1, cz, ironMat);
  g.box(cx - 2, topY - 6, cz - 2, cx + 2, topY - 5, cz + 2, brassMat);
  g.box(cx - 2, topY - 11, cz - 2, cx + 2, topY - 7, cz + 2, glowMat, 'emissive_lamp');
  g.box(cx - 2, topY - 13, cz - 2, cx + 2, topY - 12, cz + 2, brassMat);
  setCell(g, cx, topY - 14, cz, ironMat);
}

/* ============================================================================
 * 1. Bards Velvet Tip Coffer Stand (诗人打赏箱, 0.016m)
 * ========================================================================== */
function measurePart2GridOffsets(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const vs = g.voxelSize;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    offX: -((minX + maxX + 1) * 0.5) * vs,
    offY: -(minY * vs),
    offZ: -((minZ + maxZ + 1) * 0.5) * vs,
  };
}

function meshPart2SubGridInFullFrame(subGrid, fullOffsets) {
  const subOffsets = measurePart2GridOffsets(subGrid);
  const dx = fullOffsets.offX - subOffsets.offX;
  const dy = fullOffsets.offY - subOffsets.offY;
  const dz = fullOffsets.offZ - subOffsets.offZ;
  const meshed = subGrid.meshWithBakedAO({
    lodStep: 1,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  let totalVerts = 0;
  let totalIdx = 0;
  for (const b of meshed.buffers) {
    totalVerts += b.vertexCount;
    totalIdx += b.indices.length;
  }
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const colors = new Float32Array(totalVerts * 3);
  const indices = totalVerts > 65535 ? new Uint32Array(totalIdx) : new Uint16Array(totalIdx);
  let vOff = 0;
  let iOff = 0;
  for (const b of meshed.buffers) {
    const p = b.positions;
    for (let i = 0; i < p.length; i += 3) {
      positions[vOff * 3 + i] = p[i] + dx;
      positions[vOff * 3 + i + 1] = p[i + 1] + dy;
      positions[vOff * 3 + i + 2] = p[i + 2] + dz;
    }
    normals.set(b.normals, vOff * 3);
    colors.set(b.colors, vOff * 3);
    for (let j = 0; j < b.indices.length; j += 1) {
      indices[iOff + j] = b.indices[j] + vOff;
    }
    vOff += b.vertexCount;
    iOff += b.indices.length;
  }
  return {
    positions,
    normals,
    colors,
    indices,
    attributes: {
      position: positions,
      normal: normals,
      color: colors,
    },
    index: indices,
  };
}

export const BARD_TIP_COFFER_ARTICULATIONS = Object.freeze([
  Object.freeze({
    node: 'bard_tip_coffer_lid',
    type: 'hinge',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0.232, 0.888, -0.152]),
    angle: -1.55,
    maxAngle: 1.55,
    damping: 12,
  }),
]);

export const BARD_TIP_COFFER_STORAGE_PROFILE = Object.freeze({
  kind: 'coffer',
  slots: 6,
  lockable: true,
  locked: false,
  lootTags: Object.freeze(['bard_tips', 'gold_coin', 'silver_coin', 'sheet_music']),
});

export const BARD_TIP_COFFER_CONTAINER_SPEC = Object.freeze({
  kind: 'coffer',
  slots: 6,
  lockable: true,
  defaultState: 'closed',
});

function buildBardTipCofferStand(id, ctx = {}) {
  const vw = PART2_HUB_EXHIBIT_VOXEL_M[id];
  const bodyGrid = grid(92, 102, 66, vw);
  const lidGrid = grid(92, 102, 66, vw);
  const walnutDark = paint('timber', 0x402719);
  const pearwood = paint('timber', 0x7d4e30);
  const spruceTop = paint('timber', 0xd6aa6b);
  const crimsonCarpet = paint('silk', 0x8f2232);
  const emeraldVelvet = paint('silk', 0x1e6b4f);
  const brass = paint('metal', 0xe6ba4c);
  const silverCoin = paint('metal', 0xdce5f2);
  const goldCoin = paintFacetGlass(0xfacc15);
  const vellum = paint('plaster', 0xf5ebd2);
  const inkStaff = paint('timber', 0x2b2523);

  // Part A: Busking dais, carved sheet-music lectern, luthier lute cradle & hollow tip coffer lower body
  stampOctSlab(bodyGrid, 46, 33, 0, 5, 41, 28, walnutDark, brass);
  stampOctSlab(bodyGrid, 46, 33, 6, 8, 38, 25, crimsonCarpet, pearwood);

  // Left: Carved pearwood sheet-music lectern stand with open score & crimson ribbon (x=14..40, y=8..94)
  lathe(bodyGrid, 27, 29, [[8, 8.0], [13, 3.6], [22, 4.4], [30, 2.5], [70, 2.2], [75, 3.6]], pearwood);
  for (let dy = 0; dy <= 22; dy++) {
    const lz = 35 - Math.floor(dy * 0.45);
    const ly = 72 + dy;
    bodyGrid.box(14, ly, lz - 1, 40, ly, lz, walnutDark);
    if (dy >= 2 && dy <= 20) {
      bodyGrid.box(16, ly, lz + 1, 38, ly, lz + 2, dy % 4 === 0 ? inkStaff : vellum);
    }
  }
  bodyGrid.box(13, 71, 34, 41, 74, 38, brass);
  strand(bodyGrid, [[27, 72, 37], [28, 60, 38]], crimsonCarpet, 1.1);

  // Right-front: Brass-bound hollow ironwood tip coffer on carved tripod pedestal (x=46..76, y=42..55, z=24..48)
  lathe(bodyGrid, 61, 36, [[8, 9.0], [14, 4.2], [36, 3.4], [42, 7.5]], walnutDark);
  bodyGrid.box(46, 42, 24, 76, 55, 48, pearwood);
  for (const kx of [46, 73]) {
    for (const kz of [24, 45]) {
      bodyGrid.box(kx, 42, kz, kx + 3, 55, kz + 3, brass);
    }
  }
  // Carve genuine deep hollow coin chamber lined with emerald velvet & wooden coin-sorting divider
  bodyGrid.clearBox(49, 45, 27, 73, 55, 45);
  bodyGrid.box(49, 45, 27, 73, 47, 45, emeraldVelvet);
  bodyGrid.box(49, 48, 27, 49, 53, 45, emeraldVelvet);
  bodyGrid.box(73, 48, 27, 73, 53, 45, emeraldVelvet);
  bodyGrid.box(50, 48, 27, 72, 53, 27, emeraldVelvet);
  bodyGrid.box(50, 48, 45, 72, 53, 45, emeraldVelvet);
  bodyGrid.box(61, 48, 28, 62, 52, 44, walnutDark);

  // Gleaming gold & silver tip coins resting inside the hollowed velvet trays
  for (const [cx, cz, col, glow] of [
    [54, 32, goldCoin, true],
    [57, 40, silverCoin, false],
    [66, 32, goldCoin, true],
    [68, 40, silverCoin, false],
    [54, 38, goldCoin, true],
    [66, 37, goldCoin, true],
  ]) {
    bodyGrid.ellipsoid(cx, 49, cz, 2.5, 1.3, 2.5, col, glow ? 'emissive_lamp' : 1);
  }
  // Rear lower brass hinge knuckles (z=23..24, y=53..55), front lock staple & right jingle-bell bracket
  for (const hx of [51, 67]) {
    bodyGrid.box(hx, 53, 23, hx + 4, 55, 24, brass);
  }
  bodyGrid.box(59, 51, 48, 63, 54, 49, brass);
  bodyGrid.box(76, 53, 35, 81, 55, 37, pearwood);
  lathe(bodyGrid, 80, 36, [[47, 3.0], [51, 2.0], [53, 1.2]], brass);

  // Rear-center luthier cradle stand holding a small bardic lute body on the dais
  bodyGrid.box(43, 8, 13, 53, 20, 20, walnutDark);
  bodyGrid.ellipsoid(48, 26, 17, 6.5, 9.5, 4.2, spruceTop);
  bodyGrid.box(47, 34, 16, 49, 47, 18, walnutDark);

  // Part B: Independent Rear-Hinged Coffer Lid (bard_tip_coffer_lid, pivots around [0.232, 0.888, -0.152])
  for (let z = 24; z <= 48; z += 1) {
    const nz = (z - 36) / 12;
    const dome = Math.round(4 * Math.max(0, 1 - nz * nz));
    const topY = 58 + dome;
    for (let x = 46; x <= 76; x += 1) {
      const isBand = x <= 48 || x >= 74 || (x >= 55 && x <= 57) || (x >= 65 && x <= 67);
      for (let y = 56; y <= topY; y += 1) {
        lidGrid.set(x, y, z, (isBand ? brass : pearwood)(x, y, z));
      }
    }
    if (z >= 27 && z <= 45 && dome >= 2) {
      lidGrid.clearBox(49, 56, z, 73, 56 + dome - 1, z);
      lidGrid.box(49, 57 + dome - 1, z, 73, 57 + dome - 1, z, emeraldVelvet);
    }
  }
  // Rear upper brass hinge knuckles & front clasp tongue
  for (const hx of [51, 67]) {
    lidGrid.box(hx, 56, 23, hx + 4, 58, 24, brass);
  }
  lidGrid.box(59, 55, 48, 63, 58, 49, brass);

  bodyGrid.pruneFloatingVoxels({ policy: 'ground' });
  const fullGrid = grid(92, 102, 66, vw);
  for (let i = 0; i < fullGrid.cells.length; i += 1) {
    if (bodyGrid.cells[i]) fullGrid.cells[i] = bodyGrid.cells[i];
    if (lidGrid.cells[i]) fullGrid.cells[i] = lidGrid.cells[i];
  }
  const pr = fullGrid.pruneFloatingVoxels({ policy: 'ground' });
  const fullHandle = finish(id, fullGrid, ctx, {
    articulatedParts: BARD_TIP_COFFER_ARTICULATIONS,
  });
  fullHandle.object3D.prunedFloatingVoxelCount = pr.pruned;

  if ('lodLevel' in ctx) {
    return fullHandle;
  }

  const fullOffsets = measurePart2GridOffsets(fullGrid);
  const children = [
    {
      name: 'body',
      geometry: meshPart2SubGridInFullFrame(bodyGrid, fullOffsets),
      position: { x: 0, y: 0, z: 0 },
      material: { roughness: 0.78, metalness: 0.22 },
    },
    {
      name: 'bard_tip_coffer_lid',
      geometry: meshPart2SubGridInFullFrame(lidGrid, fullOffsets),
      position: { x: 0, y: 0, z: 0 },
      material: { roughness: 0.64, metalness: 0.38 },
    },
  ];

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: id,
    assetId: id,
    craftTier: fullHandle.craftTier,
    pivotOrigin: 'feet_bottom_center',
    bounds: fullHandle.bounds,
    buffers: fullHandle.object3D.buffers,
    children,
    stats: fullHandle.stats,
    userData: fullHandle.object3D.userData,
    prunedFloatingVoxelCount: pr.pruned,
    disposed: false,
    dispose() {
      this.disposed = true;
      this.children.length = 0;
    },
  };
  return {
    ...fullHandle,
    articulatedParts: BARD_TIP_COFFER_ARTICULATIONS,
    object3D,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
      fullHandle.dispose();
    },
  };
}

/* ============================================================================
 * 2. Chancery Land-Deed Registry Desk (地契签押柜, 0.018m)
 * ========================================================================== */
function buildDeedRegistryDesk(id, ctx) {
  const vw = PART2_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(114, 80, 64, vw);
  const walnutDark = paint('timber', 0x3b2417);
  const walnut = paint('timber', 0x66422b);
  const walnutLight = paint('timber', 0x946544);
  const feltGreen = paint('silk', 0x1f5744);
  const ironLock = paint('metal', 0x2a2e38);
  const brass = paint('metal', 0xe3b448);
  const waxRed = paint('glaze', 0xb82830);
  const vellum = paint('plaster', 0xf3e7cc);
  const mapParcelGreen = paint('thatch', 0x528f4d);
  const mapWaterBlue = paint('silk', 0x2e6f9e);
  const plumeWhite = paint('feather', 0xf8fafc);
  const lampShade = paintFacetGlass(0x34d399);
  const lampGlow = paintFacetGlass(0xffe082);

  // Lion-paw carved walnut chancery desk pedestals & panelled front modesty apron (x=5..108, z=7..57, y=0..44)
  for (const [px0, px1] of [[7, 32], [81, 106]]) {
    // Carved lion-paw corner feet
    for (const fx of [px0, px1 - 5]) {
      for (const fz of [8, 51]) {
        g.box(fx, 0, fz, fx + 5, 6, fz + 5, walnutDark);
        g.ellipsoid(fx + 2, 2, fz + (fz > 30 ? 5 : 0), 3.0, 2.2, 2.6, brass);
      }
    }
    g.box(px0 + 1, 5, 9, px1 - 1, 41, 54, walnutDark);
    // 3 drawer fronts with brass pulls on rear/clerk face & coffered panels on front face
    for (const dy of [9, 20, 31]) {
      relief(g, px0 + 3, dy, 54, px1 - px0 - 6, 8, walnutLight);
      g.box(Math.round((px0 + px1) / 2) - 2, dy + 3, 8, Math.round((px0 + px1) / 2) + 2, dy + 5, 9, brass);
    }
  }
  // Recessed kneehole front modesty panel with brass chancery seal emblem
  g.box(32, 10, 28, 81, 41, 52, walnut);
  relief(g, 37, 15, 52, 39, 21, walnutLight);
  g.ellipsoid(56, 26, 53, 6.0, 6.0, 1.8, brass);

  // Wide chamfered walnut desktop inlaid with emerald-green baize writing leather (y=41..46)
  g.box(5, 41, 7, 108, 45, 57, walnut);
  g.box(12, 44, 18, 101, 46, 53, feltGreen);

  // Rear 12-slot numbered pigeonhole scroll credenza (x=8..74, z=8..21, y=45..72) stuffed with deed scrolls!
  g.box(8, 45, 8, 74, 72, 21, walnutDark);
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 6; col++) {
      const sx = 11 + col * 10;
      const sy = 48 + row * 11;
      g.clearBox(sx, sy, 11, sx + 7, sy + 8, 22);
      // Rolled parchment land deed resting directly on pigeonhole floor
      g.box(sx + 1, sy, 13, sx + 6, sy + 4, 23, vellum);
      setCell(g, sx + 3, sy + 4, 22, waxRed);
    }
  }

  // Center desktop: Unrolled polychrome cadastral boundary map scroll (x=34..76, z=27..50, y=46..49)
  g.box(34, 46, 27, 76, 47, 50, vellum);
  g.box(33, 46, 26, 36, 49, 51, vellum);
  g.box(74, 46, 26, 77, 49, 51, vellum);
  g.box(40, 47, 31, 54, 48, 40, mapParcelGreen);
  g.box(56, 47, 33, 69, 48, 45, mapWaterBlue);
  strand(g, [[39, 48, 44], [55, 48, 41], [70, 48, 31]], waxRed, 0.8);

  // Left desktop: Twin iron-locked mahogany deed strongboxes (x=12..30, z=28..48, y=46..57)
  g.box(12, 46, 28, 29, 55, 37, walnutDark);
  g.box(12, 46, 39, 29, 53, 48, walnutLight);
  g.box(19, 49, 37, 22, 53, 38, ironLock);
  g.box(19, 48, 48, 22, 52, 49, brass);

  // Right desktop: Brass seal press / balance, goose-quill inkstand & green-glass brass banker's lamp (x=79..103)
  lathe(g, 84, 38, [[46, 3.2], [51, 2.2]], brass);
  strand(g, [[84, 50, 38], [88, 63, 35]], plumeWhite, 1.3);
  // Warm green-shaded brass banker's lamp (center (96, 22), y=45..76)
  lathe(g, 96, 22, [[45, 5.2], [49, 2.4], [66, 1.8], [70, 3.0]], brass);
  g.box(89, 69, 17, 103, 74, 27, lampShade, 'emissive_glass');
  g.box(92, 67, 19, 100, 70, 25, lampGlow, 'emissive_lamp');

  return finish(id, g, ctx);
}

/* ============================================================================
 * 3. Carrier-Dove Postbox Pillar (信鸽投递柱, 0.016m)
 * ========================================================================== */
function buildCarrierDovePostPillar(id, ctx) {
  const vw = PART2_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(70, 140, 66, vw);
  const cx = 35;
  const cz = 33;
  const bluestoneDark = paint('ashlar', 0x454954);
  const bluestone = paint('ashlar', 0x727885);
  const soil = paint('timber', 0x3b281c);
  const boxwood = paint('thatch', 0x488244);
  const flowerGold = paint('silk', 0xf2b830);
  const oakPost = paint('timber', 0x6e472b);
  const dovecoteWood = paint('timber', 0x9c6c46);
  const postGreen = paint('glaze', 0x265c52);
  const bronzeRoof = paint('tile', 0x3d7368);
  const brass = paint('metal', 0xe6b84a);
  const doveWhite = paint('feather', 0xf5f5f0);
  const beakGold = paint('metal', 0xf59e0b);

  // Octagonal bluestone flowerbed pedestal base (rx=31, rz=29 -> 63x59 cells, y=0..16)
  stampOctSlab(g, cx, cz, 0, 5, 31, 29, bluestoneDark, bluestone);
  stampOctSlab(g, cx, cz, 6, 15, 28, 26, bluestone, bluestoneDark);
  stampOctSlab(g, cx, cz, 13, 16, 23, 21, soil);
  for (let a = 0; a < 8; a++) {
    const th = (a * Math.PI) / 4;
    const fx = Math.round(cx + Math.cos(th) * 17);
    const fz = Math.round(cz + Math.sin(th) * 15);
    g.ellipsoid(fx, 19, fz, 5.5, 4.0, 5.5, boxwood);
    if (a % 2 === 0) g.ellipsoid(fx, 22, fz, 2.2, 1.8, 2.2, flowerGold);
  }

  // Heavy chamfered oak central pillar (x=29..41, z=27..39, y=15..96)
  g.box(cx - 6, 15, cz - 6, cx + 6, 96, cz + 6, oakPost);
  g.box(cx - 7, 36, cz - 7, cx + 7, 39, cz + 7, brass);

  // Mid-column twin-compartment verdigris-green postal box with brass post-horn emblem (y=46..78, z=33..50)
  g.box(cx - 12, 46, cz + 2, cx + 12, 75, cz + 17, postGreen);
  g.box(cx - 14, 74, cz + 1, cx + 14, 78, cz + 19, brass);
  // Dual brass rain-shielded letter slots + embossed brass postal horn on front door
  g.box(cx - 9, 69, cz + 17, cx - 2, 71, cz + 18, brass);
  g.box(cx + 2, 69, cz + 17, cx + 9, 71, cz + 18, brass);
  strand(
    g,
    [
      [cx - 6, 56, cz + 18],
      [cx, 52, cz + 18],
      [cx + 6, 57, cz + 18],
      [cx, 62, cz + 18],
      [cx - 5, 58, cz + 18],
    ],
    brass,
    1.1
  );

  // Upper timber carrier-dove loft with arched openings, landing perches & patinated bronze spire (y=92..136)
  g.box(cx - 15, 91, cz - 14, cx + 15, 95, cz + 14, oakPost);
  g.box(cx - 13, 95, cz - 12, cx + 13, 114, cz + 12, dovecoteWood);
  // Recessed dark arched pigeon doorways on front & sides + projecting timber landing perches
  g.clearBox(cx - 5, 97, cz + 8, cx + 5, 108, cz + 13);
  g.box(cx - 9, 95, cz + 12, cx + 9, 97, cz + 21, oakPost);
  // Steep pyramidal patinated-bronze spire roof & brass weather-finial (y=113..136)
  for (let dy = 0; dy <= 18; dy++) {
    const r = Math.max(2, 17 - Math.floor(dy * 0.85));
    g.box(cx - r, 113 + dy, cz - r, cx + r, 113 + dy, cz + r, dy < 2 ? oakPost : bronzeRoof);
  }
  lathe(g, cx, cz, [[130, 2.8], [134, 1.4], [137, 2.2]], brass);

  // Sculpted snow-white carrier dove perched on the front landing sill (center (cx + 2, 100, cz + 18))
  g.box(cx + 1, 97, cz + 17, cx + 3, 99, cz + 19, beakGold);
  g.ellipsoid(cx + 2, 101, cz + 17, 3.2, 3.0, 4.8, doveWhite);
  g.ellipsoid(cx + 2, 104, cz + 21, 2.2, 2.2, 2.2, doveWhite);
  setCell(g, cx + 2, 104, cz + 23, beakGold);

  return finish(id, g, ctx);
}

/* ============================================================================
 * 4. Caravan Sample Display Handcart (货样陈列车, 0.018m)
 *    Articulated 3-bone `slime_elemental` rig -> 3 DC <= 4 DC + full `motion()` PASS!
 * ========================================================================== */
function buildCaravanSampleWagon(id, ctx) {
  const vw = PART2_HUB_EXHIBIT_VOXEL_M[id];
  const { bone, complete } = rig(id, vw, 'slime_elemental', ctx, {
    solve(n, t, clip) {
      if (n.name === 'wheel_L' || n.name === 'wheel_R') {
        const rate =
          clip === 'idle'
            ? 0.6
            : clip === 'walk'
              ? 3.2
              : clip === 'run'
                ? 6.6
                : clip === 'attack'
                  ? 4.7
                  : 2.2;
        const phase = n.name === 'wheel_L' ? 0 : 0.4;
        n.rotation.x = t * rate + Math.sin(t * rate + phase) * 0.35;
      }
    },
  });

  const oakDark = paint('timber', 0x472d1c);
  const oak = paint('timber', 0x7a5134);
  const cratePine = paint('timber', 0xb07c52);
  const iron = paint('metal', 0x2c2e38);
  const brass = paint('metal', 0xe0b248);
  const stripeRed = paint('silk', 0xb32d32);
  const stripeCream = paint('silk', 0xf5ebd4);
  const spiceCeramic = paint('glaze', 0x2e869c);
  const silkEmerald = paint('silk', 0x2d8554);
  const silkSapphire = paint('silk', 0x28568f);
  const oreAmethyst = paint('glaze', 0x7e22ce);

  const canopyStripe = (x, y, z) =>
    Math.floor(x / 7) % 2 === 0 ? stripeRed(x, y, z) : stripeCream(x, y, z);

  // Bone 1: `root` (cart chassis, front support legs to y=0, push handles, stepped sample racks & striped `drape` canopy)
  bone('root', null, [0, 0, 0], [98, 122, 138], [49, 0, 69], (g, x, _y, z) => {
    // Transverse wrought-iron axle housing (x=8..90 -> world dx=-41..+41, y=17..21, z=57..61 -> world dz=-10)
    g.box(8, 17, z - 12, 90, 21, z - 8, iron);
    // Longitudinal chassis rails & front parking prop-legs grounded solidly to y=0!
    for (const s of [-1, 1]) {
      const rx = x + s * 24;
      g.box(rx - 2, 19, 14, rx + 2, 24, 128, oakDark);
      g.box(rx - 2, 0, 14, rx + 2, 21, 19, oakDark);
      g.box(rx - 2, 0, 14, rx + 2, 3, 19, iron);
      // Rear push-handles curving comfortably out to z=133 + crossbar & merchant brass bell
      strand(g, [[rx, 23, 108], [rx, 38, 126], [rx, 42, 134]], oak, 2.2);
    }
    g.box(25, 40, 131, 73, 43, 134, oakDark);
    g.box(65, 38, 127, 67, 42, 132, iron);
    lathe(g, 66, 128, [[31, 3.6], [35, 2.2], [39, 1.4]], brass);

    // Wagon bed & carved sideboards (x=15..83, z=12..110, y=23..38)
    g.box(15, 23, 12, 83, 27, 110, oak);
    for (const sx of [15, 81]) {
      g.box(sx, 27, 12, sx + 2, 39, 110, oakDark);
    }
    g.box(15, 27, 12, 83, 38, 15, oakDark);
    g.box(15, 27, 107, 83, 38, 110, oakDark);

    // Three stepped merchandise display tiers (`阶梯木格`, z=16..104, y=27..56)
    // Tier 1 (Front z=17..44, y=27..35): Harbor glazed ceramic spice jars with brass & crimson lids
    g.box(18, 27, 17, 80, 32, 44, cratePine);
    for (const jx of [26, 41, 57, 72]) {
      lathe(g, jx, 30, [[32, 4.5], [38, 5.5], [43, 3.6], [46, 4.2]], spiceCeramic);
      lathe(g, jx, 30, [[46, 3.8], [48, 2.0]], jx % 2 === 0 ? brass : stripeRed);
    }
    // Tier 2 (Middle z=45..74, y=27..42): Rolled bolts of crimson, sapphire, emerald & gold brocade
    g.box(18, 27, 45, 80, 39, 74, cratePine);
    for (const [bx, silkMat] of [
      [24, stripeRed],
      [37, silkSapphire],
      [50, silkEmerald],
      [63, brass],
      [74, stripeCream],
    ]) {
      g.box(bx - 4, 39, 48, bx + 4, 46, 71, silkMat);
      g.box(bx - 4, 39, 58, bx + 4, 47, 60, brass);
    }
    // Tier 3 (Upper-rear z=75..104, y=27..49): Compartmentalized ore specimen box (gold, amethyst & bronze ore)
    g.box(18, 27, 75, 80, 46, 104, oakDark);
    for (const [ox, oreMat] of [
      [29, brass],
      [49, oreAmethyst],
      [69, spiceCeramic],
    ]) {
      g.ellipsoid(ox, 50, 89, 7.0, 5.0, 7.0, oreMat);
    }

    // Four corner canopy posts (y=38..90) + wide longitudinal eaves rails engaging canopy edges (x=14 & x=84)
    for (const px of [17, 81]) {
      for (const pz of [16, 104]) {
        g.box(px - 1, 38, pz - 1, px + 1, 90, pz + 1, oakDark);
      }
      g.box(px < 49 ? 14 : 80, 87, 13, px < 49 ? 18 : 84, 91, 107, oak);
    }

    // Continuous `drape()` red-and-cream striped arched sun canopy (`y=89..117`, zero clearBox afterwards!)
    drape(
      g,
      70,
      96,
      (u, v) => {
        const ang = (u / 70) * Math.PI;
        const scallop = v === 0 || v === 96 ? -2 : 0;
        return [
          x - Math.cos(ang) * 35,
          89 + Math.sin(ang) * 26 + scallop,
          12 + v,
        ];
      },
      canopyStripe
    );
  });

  // Bones 2 & 3: `wheel_L` and `wheel_R` (8-spoked iron-shod octagonal oak cartwheels, 6-connected to root axle!)
  for (const [name, s] of [
    ['wheel_L', -1],
    ['wheel_R', 1],
  ]) {
    bone(name, 'root', [s * 42, 19, -10], [9, 39, 39], [4, 19, 19], (g, x, y, z) => {
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        strand(g, [[x, y, z], [x, y + 16 * Math.sin(a), z + 16 * Math.cos(a)]], oak, 1.2);
      }
      for (let v = -19; v <= 19; v++) {
        for (let w = -19; w <= 19; w++) {
          const oct = Math.max(Math.abs(v), Math.abs(w), (Math.abs(v) + Math.abs(w)) * 0.72);
          if (oct >= 14.5 && oct <= 19.0) {
            g.box(2, y + v, z + w, 6, y + v, z + w, oct >= 17.4 ? iron : oakDark);
          }
        }
      }
      // Brass & iron hub extending across lx=1..7 so it touches root's axle at dx=+-41!
      g.box(1, y - 3, z - 3, 7, y + 3, z + 3, brass);
    });
  }

  return complete();
}

/* ============================================================================
 * 5. Parasol Open-Air Cafe Table Set (遮阳露天茶座, 0.018m)
 * ========================================================================== */
function buildParasolCafeTableSet(id, ctx) {
  const vw = PART2_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(104, 108, 94, vw);
  const cx = 52;
  const cz = 47;
  const patioDark = paint('ashlar', 0x524f4a);
  const patioTile = paint('tile', 0x8a8275);
  const teak = paint('timber', 0x7d5233);
  const rattan = paint('thatch', 0xc2955d);
  const wroughtIron = paint('metal', 0x262b33);
  const brass = paint('metal', 0xdeb048);
  const silverPot = paint('metal', 0xdce5f2);
  const porcelain = paint('plaster', 0xf5f5f0);
  const parasolCream = paint('silk', 0xf6efe0);
  const parasolAzure = paint('silk', 0x26658c);
  const pastryGold = paint('glaze', 0xeab308);
  const flowerCoral = paint('silk', 0xe11d48);

  // Mosaic stone-brick patio dais (rx=47, rz=42, y=0..4 -> ~2.09m x 1.87m footprint)
  stampOctSlab(g, cx, cz, 0, 2, 47, 42, patioDark, patioTile);
  stampOctSlab(g, cx, cz, 3, 4, 44, 39, patioTile, patioDark);

  // Central scrolled cast-iron pedestal & teak cafe tabletop at y=36 (0.792m, within 0.78..0.85m!)
  for (const [dx, dz] of [[-10, 0], [10, 0], [0, -10], [0, 10]]) {
    strand(g, [[cx + dx, 4, cz + dz], [cx + dx * 0.3, 15, cz + dz * 0.3], [cx, 34, cz]], wroughtIron, 1.6);
  }
  lathe(g, cx, cz, [[4, 5.0], [14, 3.2], [34, 2.8]], wroughtIron);
  stampOctSlab(g, cx, cz, 34, 36, 19, 19, teak, brass);

  // Tabletop tea & coffee service placed neatly on left/back-right leaving front-right clear support area
  lathe(g, cx - 8, cz + 4, [[37, 2.8], [41, 3.4], [44, 2.0], [46, 2.4]], silverPot);
  strand(g, [[cx - 5, 42, cz + 4], [cx - 2, 44, cz + 4]], silverPot, 0.8);
  lathe(g, cx + 8, cz - 5, [[37, 3.6], [39, 1.3], [43, 3.0], [45, 1.0], [47, 2.2]], porcelain);
  setCell(g, cx + 7, 44, cz - 4, pastryGold);
  setCell(g, cx + 9, 44, cz - 6, flowerCoral);
  g.ellipsoid(cx - 7, 38, cz - 7, 2.2, 1.4, 2.2, porcelain);

  // Two scrolled wrought-iron & woven-rattan bistro chairs flanking left & right (seat y=20..21 = 0.462m)
  for (const [chX, dir] of [[18, 1], [86, -1]]) {
    for (const lx of [chX - 6, chX + 6]) {
      for (const lz of [cz - 6, cz + 6]) {
        strand(g, [[lx, 4, lz], [lx, 21, lz]], wroughtIron, 1.1);
      }
    }
    stampOctSlab(g, chX, cz, 19, 21, 7, 7, rattan, wroughtIron);
    const backX = chX - dir * 6;
    strand(g, [[backX, 21, cz - 6], [backX - dir * 2, 42, cz - 5], [backX - dir * 2, 44, cz], [backX - dir * 2, 42, cz + 5], [backX, 21, cz + 6]], wroughtIron, 1.2);
    strand(g, [[backX - dir, 27, cz - 4], [backX - dir * 2, 37, cz], [backX - dir, 27, cz + 4]], wroughtIron, 0.9);
  }

  // Tall brass-collared wooden parasol pole (y=37..104) + 8 ribs + cream & azure-trimmed canopy
  lathe(g, cx, cz, [[37, 2.0], [95, 1.8], [100, 2.6], [104, 1.2]], teak);
  lathe(g, cx, cz, [[78, 2.8], [80, 2.8]], brass);
  for (let a = 0; a < 8; a++) {
    const th = (a * Math.PI) / 4;
    strand(
      g,
      [
        [cx, 79, cz],
        [cx + Math.cos(th) * 20, 87, cz + Math.sin(th) * 20],
        [cx + Math.cos(th) * 38, 81, cz + Math.sin(th) * 36],
      ],
      teak,
      0.95
    );
  }
  const parasolShader = (x, y, z) => {
    const r = Math.hypot(x - cx, z - cz);
    return r > 32 ? parasolAzure(x, y, z) : parasolCream(x, y, z);
  };
  drape(
    g,
    48,
    18,
    (u, v) => {
      const ang = (u / 48) * Math.PI * 2;
      const nv = v / 18;
      const rad = 2.0 + nv * 37;
      const oct = 1 - 0.05 * Math.cos(ang * 8);
      const drop = nv < 0.85 ? nv * nv * 15 : 10.8 + (nv - 0.85) * 26;
      return [
        cx + Math.cos(ang) * rad * oct,
        98 - drop,
        cz + Math.sin(ang) * rad * 0.95 * oct,
      ];
    },
    parasolShader
  );

  return finish(id, g, ctx);
}

/* ============================================================================
 * 6. Carved Compass Plaza Fountain (罗盘石喷泉, 0.020m, ~2.64m x 1.96m x 2.64m <= 4.0m)
 * ========================================================================== */
export const COMPASS_FOUNTAIN_WATER_FEATURES = Object.freeze([
  Object.freeze({
    kind: 'surface',
    position: Object.freeze([0, 0.30, 0]),
    size: Object.freeze([1.82, 1.82]),
    tint: 0x38bdf8,
    amplitude: 0.045,
    phase: 0.0,
  }),
  Object.freeze({
    kind: 'surface',
    position: Object.freeze([0, 0.96, 0]),
    size: Object.freeze([0.92, 0.92]),
    tint: 0x5cc4de,
    amplitude: 0.035,
    phase: 0.9,
  }),
  Object.freeze({
    kind: 'surface',
    position: Object.freeze([0, 1.48, 0]),
    size: Object.freeze([0.50, 0.50]),
    tint: 0x72d6ee,
    amplitude: 0.03,
    phase: 1.7,
  }),
  Object.freeze({
    kind: 'cascade',
    position: Object.freeze([0.62, 0.63, 0]),
    rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
    size: Object.freeze([0.16, 0.64]),
    tint: 0x8be2f7,
    phase: 0.0,
  }),
  Object.freeze({
    kind: 'cascade',
    position: Object.freeze([-0.62, 0.63, 0]),
    rotation: Object.freeze([0, +(-Math.PI * 0.5).toFixed(6), 0]),
    size: Object.freeze([0.16, 0.64]),
    tint: 0x8be2f7,
    phase: 1.57,
  }),
  Object.freeze({
    kind: 'cascade',
    position: Object.freeze([0, 0.63, 0.62]),
    rotation: Object.freeze([0, 0, 0]),
    size: Object.freeze([0.16, 0.64]),
    tint: 0x8be2f7,
    phase: 0.78,
  }),
  Object.freeze({
    kind: 'cascade',
    position: Object.freeze([0, 0.63, -0.62]),
    rotation: Object.freeze([0, +(Math.PI).toFixed(6), 0]),
    size: Object.freeze([0.16, 0.64]),
    tint: 0x8be2f7,
    phase: 2.35,
  }),
  Object.freeze({
    kind: 'jet',
    position: Object.freeze([0, 1.84, 0]),
    size: Object.freeze([0.18, 0.34]),
    tint: 0xe0f2fe,
    amplitude: 0.08,
    phase: 0.4,
  }),
]);

function buildCarvedCompassFountain(id, ctx) {
  const vw = PART2_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(136, 102, 136, vw);
  const cx = 68;
  const cz = 68;
  const stoneDark = paint('ashlar', 0x505661);
  const limestone = paint('ashlar', 0x8d95a3);
  const marbleLight = paint('plaster', 0xcfd5df);
  const brass = paint('metal', 0xe0b046);
  const bronze = paint('metal', 0x8f6632);
  const moss = paint('thatch', 0x4b8756);

  // Stepped octagonal limestone fountain basin & wide sitting coping rim (r=65 -> 131x131, y=0..20)
  stampOctSlab(g, cx, cz, 0, 5, 65, 65, stoneDark, limestone);
  stampOctSlab(g, cx, cz, 6, 8, 59, 59, limestone, marbleLight);
  // Outer stone basin wall holding the runtime waterFeatures pool (rOut=58, rIn=46, y=9..20)
  stampOctRing(g, cx, cz, 9, 17, 57, 46, limestone, stoneDark);
  stampOctRing(g, cx, cz, 18, 20, 59, 45, marbleLight, limestone);
  // 4 carved resting stone bench pads & moss accents on cardinal coping edges
  for (const [bx, bz, rx, rz] of [
    [cx, 12, 16, 4],
    [cx, 124, 16, 4],
    [12, cz, 4, 16],
    [124, cz, 4, 16],
  ]) {
    g.box(bx - rx, 20, bz - rz, bx + rx, 22, bz + rz, stoneDark);
  }
  g.ellipsoid(24, 10, 24, 5.0, 3.0, 5.0, moss);

  // Recessed stone pool floor inlaid with 8-point brass & bronze mariner's wind-rose compass (y=8..10, zero fake voxel water!)
  for (let a = 0; a < 8; a++) {
    const th = (a * Math.PI) / 4;
    const len = a % 2 === 0 ? 43 : 32;
    strand(
      g,
      [
        [cx, 9, cz],
        [cx + Math.cos(th) * len, 9, cz + Math.sin(th) * len],
      ],
      a % 2 === 0 ? brass : bronze,
      a % 2 === 0 ? 2.4 : 1.6
    );
  }
  stampOctRing(g, cx, cz, 9, 10, 34, 30, bronze, brass);

  // Central lotus-carved limestone shaft & hollow scalloped lower cascade bowl (y=9..49)
  lathe(
    g,
    cx,
    cz,
    [
      [9, 16],
      [22, 12],
      [36, 9],
      [43, 27],
      [48, 28],
    ],
    limestone
  );
  // Hollow out lower cascade basin cavity so runtime waterFeatures surface sits inside real stone rim
  stampOctRing(g, cx, cz, 47, 50, 28, 23, marbleLight, limestone);
  for (let z = cz - 22; z <= cz + 22; z += 1) {
    for (let x = cx - 22; x <= cx + 22; x += 1) {
      if (Math.hypot(x - cx, z - cz) <= 22 && Math.hypot(x - cx, z - cz) >= 10) {
        g.clearBox(x, 45, z, x, 50, z);
      }
    }
  }
  // 4 bronze dolphin spouts on central shaft
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    g.ellipsoid(cx + dx * 13, 30, cz + dz * 13, 4.0, 5.5, 4.0, bronze);
    g.box(cx + dx * 25 - 2, 47, cz + dz * 25 - 2, cx + dx * 29 + 2, 50, cz + dz * 29 + 2, bronze);
  }

  // Upper column & hollow upper lotus cascade bowl (y=46..76, r=16)
  lathe(
    g,
    cx,
    cz,
    [
      [46, 8.5],
      [62, 6.5],
      [69, 15.5],
      [74, 16.5],
    ],
    marbleLight
  );
  stampOctRing(g, cx, cz, 73, 76, 16, 12, brass, marbleLight);
  for (let z = cz - 11; z <= cz + 11; z += 1) {
    for (let x = cx - 11; x <= cx + 11; x += 1) {
      if (Math.hypot(x - cx, z - cz) <= 11 && Math.hypot(x - cx, z - cz) >= 6) {
        g.clearBox(x, 72, z, x, 76, z);
      }
    }
  }

  // Top brass wind-rose finial & nozzle spire (y=75..92, crowned by runtime waterFeatures jet)
  lathe(g, cx, cz, [[75, 5.5], [83, 3.2], [87, 4.5], [92, 1.8]], brass);

  const handle = finish(id, g, ctx, {
    waterFeatures: COMPASS_FOUNTAIN_WATER_FEATURES,
  });
  return {
    ...handle,
    waterFeatures: COMPASS_FOUNTAIN_WATER_FEATURES,
  };
}

function buildSteppedBloomPlanter(id, ctx) {
  const vw = PART2_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(126, 78, 92, vw);
  const stoneShadow = paint('ashlar', 0x61635c);
  const warmStone = paint('ashlar', 0x9c9e94);
  const copingCream = paint('plaster', 0xd6d4c7);
  const gardenSoil = paint('timber', 0x3d2a1d);
  const cypressGreen = paint('thatch', 0x2e6e3a);
  const hollyLeaf = paint('thatch', 0x4d9444);
  const hydrangeaPurple = paint('silk', 0x7c3aed);
  const roseCrimson = paint('silk', 0xd92648);
  const marigold = paint('silk', 0xf59e0b);
  const brass = paint('metal', 0xdba946);

  // Tier 1 (Lowest front-wide rounded-corner stone planter bed: x=4..121, z=10..87, y=0..16)
  stampOctSlab(g, 63, 52, 0, 13, 58, 35, warmStone, stoneShadow);
  stampOctSlab(g, 63, 52, 14, 16, 59, 36, copingCream, warmStone);
  stampOctSlab(g, 63, 52, 13, 16, 53, 30, gardenSoil);
  // Inset front brass botanical plaque on lower stone kerb
  g.box(52, 5, 86, 74, 11, 88, brass);

  // Tier 2 (Middle offset stone planter bed: x=10..108, z=8..64, y=0..29)
  stampOctSlab(g, 58, 37, 0, 26, 48, 27, warmStone, stoneShadow);
  stampOctSlab(g, 58, 37, 27, 29, 49, 28, copingCream, warmStone);
  stampOctSlab(g, 58, 37, 26, 29, 43, 22, gardenSoil);

  // Tier 3 (Upper corner stone bastion bed: x=16..78, z=5..42, y=0..42)
  stampOctSlab(g, 47, 24, 0, 39, 31, 18, warmStone, stoneShadow);
  stampOctSlab(g, 47, 24, 40, 42, 32, 19, copingCream, warmStone);
  stampOctSlab(g, 47, 24, 39, 42, 26, 13, gardenSoil);

  // Upper Tier Flora: Twin trimmed topiary cypress cones & holly spheres (y=42..75)
  lathe(g, 35, 23, [[42, 9.5], [54, 7.2], [66, 4.2], [75, 1.5]], cypressGreen);
  lathe(g, 58, 25, [[42, 8.5], [52, 6.2], [63, 3.0], [69, 1.2]], cypressGreen);
  g.ellipsoid(47, 46, 30, 7.0, 5.0, 6.0, hollyLeaf);

  // Middle Tier Flora: Lush purple hydrangea mounds & crimson rose bushes (y=29..48)
  for (const [fx, fz, bushCol, bloomCol] of [
    [24, 45, hollyLeaf, hydrangeaPurple],
    [42, 49, hollyLeaf, roseCrimson],
    [64, 48, hollyLeaf, hydrangeaPurple],
    [85, 38, hollyLeaf, roseCrimson],
    [92, 26, hollyLeaf, hydrangeaPurple],
  ]) {
    g.ellipsoid(fx, 33, fz, 9.0, 6.0, 8.0, bushCol);
    g.ellipsoid(fx - 2, 38, fz + 1, 5.5, 4.0, 5.5, bloomCol);
    g.ellipsoid(fx + 4, 37, fz - 2, 4.5, 3.5, 4.5, bloomCol);
  }

  // Lower Tier Flora: Golden marigolds & trailing emerald ivy draping over front stone coping (y=8..28)
  for (const [mx, mz, col] of [
    [22, 68, marigold],
    [39, 73, roseCrimson],
    [58, 74, marigold],
    [77, 72, marigold],
    [96, 66, hydrangeaPurple],
    [108, 52, marigold],
  ]) {
    g.ellipsoid(mx, 19, mz, 8.5, 4.5, 7.0, hollyLeaf);
    g.ellipsoid(mx, 23, mz, 5.5, 3.2, 5.0, col);
  }
  for (const ix of [30, 68, 98]) {
    strand(g, [[ix, 17, 79], [ix + 2, 13, 86], [ix + 1, 7, 88]], cypressGreen, 1.6);
  }

  return finish(id, g, ctx);
}

/* ============================================================================
 * 8. Twin-Pillar Painted Lantern Arch (彩绘灯笼坊, 0.020m, spanZ >= 49)
 * ========================================================================== */
function buildTwinPillarLanternArch(id, ctx) {
  const vw = PART2_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(148, 136, 56, vw);
  const graniteDark = paint('ashlar', 0x434752);
  const granite = paint('ashlar', 0x727785);
  const cedarRed = paint('timber', 0x8a3326);
  const darkTimber = paint('timber', 0x452419);
  const wroughtIron = paint('metal', 0x242830);
  const brass = paint('metal', 0xebc04e);
  const roofTile = paint('tile', 0x2d4e5e);
  const bannerCrimson = paint('silk', 0xa82834);
  const bannerAzure = paint('silk', 0x265878);
  const foliage = paint('thatch', 0x46854a);
  const lanternGlow = paintFacetGlass(0xffd66b);

  // Carved stone pier bases + welcome stone floral urns fore & aft ensuring Z span = 49 >= 48!
  for (const px of [24, 124]) {
    g.box(px - 16, 0, 4, px + 16, 6, 52, graniteDark);
    g.box(px - 12, 6, 12, px + 12, 16, 44, granite);
    // Front & rear welcome stone urns planted with coastal shrubs & gold blooms
    for (const uz of [10, 46]) {
      lathe(g, px, uz, [[6, 4.8], [10, 3.2], [15, 5.8], [17, 6.2]], granite);
      g.ellipsoid(px, 20, uz, 5.5, 4.2, 5.5, foliage);
      g.ellipsoid(px, 23, uz, 2.4, 2.0, 2.4, brass);
    }
    // Square dressed granite & vermilion-lacquered cedar pillar (y=16..108)
    g.box(px - 7, 16, 21, px + 7, 46, 35, granite);
    g.box(px - 8, 45, 20, px + 8, 48, 36, brass);
    g.box(px - 5, 48, 23, px + 5, 114, 33, cedarRed);
    // Festive silk banners hanging alongside pillars
    const dir = px < 74 ? -1 : 1;
    g.box(px + dir * 6, 62, 26, px + dir * 13, 98, 29, px < 74 ? bannerCrimson : bannerAzure);
    g.box(px + dir * 5, 97, 25, px + dir * 14, 99, 30, brass);
  }
  // Threshold stone paving strip linking the two piers across the avenue (y=0..2, z=20..36)
  g.box(24, 0, 20, 124, 3, 36, graniteDark);

  // Twin horizontal lintel tie-beams & wrought-iron S-scroll welcome arch crown (y=98..132)
  g.box(10, 102, 23, 138, 108, 33, darkTimber);
  // Sweeping arched wrought-iron & tiled crest spanning x=8..140
  for (let x = 8; x <= 140; x++) {
    const u = (x - 74) / 66;
    const arch = Math.round((1 - u * u) * 18);
    g.box(x, 112 + arch, 20, x, 117 + arch, 36, roofTile);
    g.box(x, 108 + arch, 26, x, 112 + arch, 30, wroughtIron);
    if (Math.abs(x - 74) % 12 === 0 && Math.abs(u) < 0.85) {
      g.box(x - 1, 107, 27, x + 1, 112 + arch, 29, brass);
    }
  }
  // Center harbor crest finial at arch crown (x=74, y=130..134)
  g.ellipsoid(74, 131, 28, 6.0, 4.0, 4.0, brass);

  // Three warm amber harbor glass lanterns suspended solidly from lintel & arch center!
  for (const [lx, topY] of [
    [46, 103],
    [74, 109],
    [102, 103],
  ]) {
    g.box(lx - 1, topY - 6, 27, lx + 1, topY + 2, 29, wroughtIron);
    g.box(lx - 4, topY - 9, 24, lx + 4, topY - 7, 32, brass);
    g.box(lx - 4, topY - 17, 24, lx + 4, topY - 10, 32, lanternGlow, 'emissive_lamp');
    g.box(lx - 4, topY - 19, 24, lx + 4, topY - 18, 32, brass);
    g.box(lx - 1, topY - 22, 27, lx + 1, topY - 20, 29, bannerCrimson);
  }

  return finish(id, g, ctx);
}

/* ============================================================================
 * 9. Dockside Slewing Jib Hoist (船坞起货机, 0.020m)
 * ========================================================================== */
function buildDocksideJibHoist(id, ctx) {
  const vw = PART2_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(104, 140, 88, vw);
  const graniteDark = paint('ashlar', 0x3e424a);
  const granite = paint('ashlar', 0x69707a);
  const oakMast = paint('timber', 0x69452c);
  const cratePine = paint('timber', 0xa67449);
  const darkOak = paint('timber', 0x3f291a);
  const forgedIron = paint('metal', 0x252932);
  const brass = paint('metal', 0xdca944);
  const hempRope = paint('thatch', 0xc4a46d);
  const lampGlow = paintFacetGlass(0xffc957);

  // Iron-riveted granite square counterweight foundation + cargo landing timber skid (x=5..98, z=8..80, y=0..20)
  g.box(5, 0, 10, 62, 10, 78, graniteDark);
  g.box(9, 10, 14, 58, 20, 74, granite);
  for (const [ix, iz] of [[9, 14], [53, 14], [9, 69], [53, 69]]) {
    g.box(ix, 10, iz, ix + 5, 21, iz + 5, forgedIron);
    setCell(g, ix + 2, 16, iz + (iz > 40 ? 5 : 0), brass);
  }
  // Heavy dockside timber landing skid extending under the suspended crate (x=58..98, z=24..64, y=0..6)
  g.box(58, 0, 24, 98, 5, 64, darkOak);
  g.box(62, 5, 28, 94, 8, 33, oakMast);
  g.box(62, 5, 55, 94, 8, 60, oakMast);

  // Heavy iron-banded oak slewing mast column (center (33, 44), y=20..124)
  g.box(27, 20, 38, 39, 124, 50, oakMast);
  for (const hy of [24, 54, 86, 116]) {
    g.box(26, hy, 37, 40, hy + 3, 51, forgedIron);
  }
  lathe(g, 33, 44, [[124, 5.5], [129, 3.0], [132, 4.0]], brass);

  // 45-degree angled oak jib boom & knee strut sweeping out to x=92, y=135
  strand(g, [[34, 88, 44], [64, 112, 44], [92, 134, 44]], oakMast, 4.2);
  strand(g, [[35, 58, 44], [70, 115, 44]], darkOak, 3.0);
  // Top iron tie-rod from mast head (33, 122) to jib head (90, 133) + brass sheave pulley wheel
  strand(g, [[34, 122, 44], [89, 133, 44]], forgedIron, 1.5);
  lathe(g, 92, 44, [[128, 5.0], [135, 5.0]], brass);

  // Meshing brass ratchet hand-crank winch mounted on rear/side of mast (x=13..28, y=34..52, z=34..54)
  g.box(16, 34, 36, 27, 48, 52, forgedIron);
  lathe(g, 21, 44, [[36, 6.5], [47, 6.5]], hempRope);
  // Large brass ratchet gear wheel & double L-shaped iron hand-crank
  for (let dy = -8; dy <= 8; dy++) {
    for (let dx = -8; dx <= 8; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 8.2) setCell(g, 21 + dx, 42 + dy, 54, d > 6.2 ? brass : forgedIron);
    }
  }
  g.box(20, 41, 51, 22, 43, 59, forgedIron);
  g.box(20, 41, 58, 29, 43, 60, forgedIron);
  g.box(27, 41, 58, 29, 43, 66, darkOak);

  // Taut hoist chain dropping from jib pulley (92, 129, 44) to iron pulley block, hook & slung cargo crate!
  g.box(85, 54, 43, 87, 131, 45, forgedIron);
  strand(g, [[86, 130, 44], [92, 131, 44]], forgedIron, 1.5);
  g.box(82, 48, 41, 90, 55, 47, brass);
  // Rope sling & salvaged brass-cornered wooden cargo crate hovering at y=16..42 (connected via sling!)
  for (const sx of [74, 96]) {
    for (const sz of [32, 56]) {
      strand(g, [[86, 49, 44], [sx, 40, sz]], hempRope, 1.3);
    }
  }
  g.box(73, 16, 31, 97, 40, 57, cratePine);
  for (const kx of [73, 94]) {
    for (const kz of [31, 54]) {
      g.box(kx, 16, kz, kx + 3, 40, kz + 3, darkOak);
    }
  }
  strand(g, [[73, 17, 57], [97, 39, 57]], darkOak, 1.3);
  // Work lantern hanging on mast side
  g.box(33, 76, 50, 35, 79, 58, forgedIron);
  stampHangingLantern(g, 34, 76, 57, forgedIron, brass, lampGlow);

  return finish(id, g, ctx);
}

/* ============================================================================
 * 10. Quayside Twin-Horn Bronze Bollard (青铜系船柱, 0.015m, ~1.35m x 0.95m x 0.96m)
 * ========================================================================== */
function buildQuayBronzeBollard(id, ctx) {
  const vw = PART2_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(96, 68, 70, vw);
  const seawallDark = paint('ashlar', 0x434852);
  const graniteQuay = paint('ashlar', 0x737b87);
  const copingStone = paint('ashlar', 0x969eab);
  const bronzeCast = paint('metal', 0x8f6633);
  const brassPolish = paint('metal', 0xdfa944);
  const verdigris = paint('tile', 0x457d73);
  const anchorIron = paint('metal', 0x262a33);
  const hempRope = paint('thatch', 0xb89660);
  const fenderRope = paint('timber', 0x8c643b);

  // Dressed granite seawall corner quay block with bevelled nosing & mooring iron ring (x=4..91, z=4..65, y=0..18)
  g.box(4, 0, 4, 91, 13, 65, seawallDark);
  g.box(6, 13, 6, 89, 18, 63, graniteQuay);
  g.box(4, 15, 56, 91, 19, 65, copingStone);
  // Front seawall iron mooring ring & brass berth number plaque
  g.box(44, 8, 64, 51, 14, 66, anchorIron);
  strand(g, [[45, 10, 66], [42, 4, 67], [48, 2, 67], [53, 4, 67], [50, 10, 66]], anchorIron, 1.3);
  g.box(16, 11, 64, 30, 16, 66, brassPolish);

  // Twin heavy mushroom-head verdigris-patinated bronze mooring bollards (centers (31, 33) & (65, 33), y=18..63)
  for (const bx of [31, 65]) {
    stampOctSlab(g, bx, 33, 18, 22, 14, 14, verdigris, bronzeCast);
    // Bolted base studs
    for (const [dx, dz] of [[-11, -11], [11, -11], [-11, 11], [11, 11]]) {
      g.box(bx + dx - 1, 22, 33 + dz - 1, bx + dx + 1, 24, 33 + dz + 1, brassPolish);
    }
    lathe(
      g,
      bx,
      33,
      [
        [22, 10.5],
        [30, 8.2],
        [46, 8.5],
        [53, 12.8],
        [59, 13.2],
        [63, 7.5],
      ],
      bx === 31 ? bronzeCast : verdigris
    );
    // Sun-polished golden rope-wear waist band & twin horizontal cross-horns
    lathe(g, bx, 33, [[34, 8.8], [42, 8.8]], brassPolish);
    g.box(bx - 1, 46, 19, bx + 1, 50, 47, bronzeCast);
  }

  // Heavy figure-eight coiled hemp hawser & black-iron anchor chain wrapping both bollards & quay deck!
  const fig8 = [];
  for (let s = 0; s <= 32; s++) {
    const t = (s / 32) * Math.PI * 2;
    const fx = 48 + Math.cos(t) * 26;
    const fz = 33 + Math.sin(t * 2) * 12;
    const fy = 33 + Math.cos(t * 2) * 3;
    fig8.push([fx, fy, fz]);
  }
  strand(g, fig8, hempRope, 2.5);
  // Heavy black-iron anchor chain draped from left bollard down across front stone deck
  strand(
    g,
    [
      [21, 31, 36],
      [16, 20, 45],
      [28, 20, 51],
      [48, 20, 49],
      [62, 20, 52],
    ],
    anchorIron,
    2.2
  );

  // Woven rope harbor fender ball resting at right-front corner (center (79, 25, 49))
  g.ellipsoid(79, 25, 49, 8.0, 7.2, 8.0, fenderRope);
  lathe(g, 79, 49, [[23, 8.4], [27, 8.4]], hempRope);

  return finish(id, g, ctx);
}

/* ============================================================================
 * 11. Street Charcoal Chestnut Cart (炭火烤栗摊, 0.018m)
 * ========================================================================== */
function buildCharcoalChestnutCart(id, ctx) {
  const vw = PART2_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(78, 114, 108, vw);
  const oakDark = paint('timber', 0x452b1a);
  const cartOak = paint('timber', 0x784e30);
  const lightWood = paint('timber', 0xb88556);
  const brickRed = paint('ashlar', 0x8f3729);
  const castIron = paint('metal', 0x24252b);
  const redCopper = paint('metal', 0xb85d33);
  const brass = paint('metal', 0xe0aa43);
  const roastingSand = paint('ashlar', 0x302e2e);
  const chestnutBrown = paint('glaze', 0x6e3219);
  const kraftBag = paint('plaster', 0xdfd0b2);
  const emberGlow = paintFacetGlass(0xff6b1a);
  const lanternRed = paintFacetGlass(0xef4444);

  // Pair of spoked iron-rimmed wooden cartwheels (x=9..13 & x=64..68, center (y=16, z=42), r=16 -> grounded y=0!)
  g.box(9, 14, 40, 68, 18, 44, castIron);
  for (const wx of [9, 65]) {
    for (let a = 0; a < 8; a++) {
      const th = (a * Math.PI) / 4;
      strand(g, [[wx + 1, 16, 42], [wx + 1, 16 + 14 * Math.sin(th), 42 + 14 * Math.cos(th)]], oakDark, 1.1);
    }
    for (let dy = -16; dy <= 16; dy++) {
      for (let dz = -16; dz <= 16; dz++) {
        const d = Math.hypot(dy, dz);
        if (d >= 12.8 && d <= 16.2) {
          g.box(wx, 16 + dy, 42 + dz, wx + 3, 16 + dy, 42 + dz, d >= 14.8 ? castIron : oakDark);
        }
      }
    }
    g.box(wx - 1, 14, 40, wx + 4, 18, 44, brass);
  }
  // Rear wooden support legs grounded at y=0 + push-handles at z=88..103
  for (const lx of [18, 59]) {
    g.box(lx - 2, 0, 78, lx + 2, 19, 83, oakDark);
    strand(g, [[lx, 24, 84], [lx, 36, 98], [lx, 39, 103]], cartOak, 2.0);
  }
  g.box(18, 38, 101, 59, 40, 103, oakDark);

  // Cart timber deck & red-brick charcoal roasting furnace (x=14..63, z=12..86, y=18..48)
  g.box(14, 18, 12, 63, 23, 86, cartOak);
  g.box(16, 23, 15, 61, 47, 56, brickRed);
  // Recessed glowing charcoal firebox mouth at front (z=14..20, y=26..36)
  g.clearBox(29, 26, 14, 48, 36, 21);
  g.box(29, 26, 17, 48, 31, 23, emberGlow, 'emissive_lamp');
  g.box(27, 36, 14, 50, 38, 17, castIron);

  // Large red-copper & cast-iron chestnut roasting wok (center (39, 36), y=45..58) filled with black sand & glossy chestnuts!
  lathe(g, 39, 36, [[45, 13.0], [50, 17.5], [55, 18.5]], castIron);
  lathe(g, 39, 36, [[54, 18.8], [56, 18.8]], redCopper);
  stampOctSlab(g, 39, 36, 51, 53, 15, 15, roastingSand);
  for (const [cx, cz] of [
    [33, 32], [44, 33], [38, 41], [45, 40], [32, 39], [39, 30],
  ]) {
    g.ellipsoid(cx, 54, cz, 3.2, 2.2, 2.6, chestnutBrown);
    setCell(g, cx, 56, cz, kraftBag);
  }
  // Wooden stirring spatula resting diagonally in the wok
  strand(g, [[37, 54, 35], [24, 64, 24]], lightWood, 1.4);

  // Rear service counter (z=57..85, y=23..46): kraft paper bag stack, brass funnel scoop & pan scale!
  g.box(16, 23, 57, 61, 44, 84, lightWood);
  g.box(19, 44, 62, 32, 51, 76, kraftBag);
  lathe(g, 48, 70, [[44, 4.2], [51, 1.6], [53, 5.2]], brass);

  // Four corner canopy posts (y=44..88), pitched rain canopy (y=87..101), black stovepipe chimney (y=46..111) & warm red lantern!
  for (const px of [16, 61]) {
    for (const pz of [15, 83]) {
      g.box(px - 1, 44, pz - 1, px + 1, 93, pz + 1, oakDark);
    }
  }
  const czMid = 49;
  for (let z = 8; z <= 90; z++) {
    const h = 88 + Math.round((1 - Math.abs(z - czMid) / 41) * 12);
    for (let x = 11; x <= 66; x++) {
      g.box(x, h - 2, z, x, h, z, (x + z) % 9 === 0 ? oakDark : cartOak);
    }
  }
  // Black iron stovepipe chimney rising from brick furnace straight through the roof up to y=111!
  lathe(g, 24, 22, [[47, 3.4], [108, 3.0], [111, 4.4]], castIron);
  // Warm red vendor lantern hanging under front-right eave (x=61, z=12)
  g.box(60, 86, 9, 62, 89, 16, oakDark);
  stampHangingLantern(g, 61, 86, 10, castIron, brass, lanternRed);

  return finish(id, g, ctx);
}

/* ============================================================================
 * 12. Wrought-Iron Seaview Double Bench (铁艺观海椅, 0.017m, spanZ >= 54)
 * ========================================================================== */
function buildWroughtSeaviewBench(id, ctx) {
  const vw = PART2_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(122, 72, 62, vw);
  const stoneDark = paint('ashlar', 0x4a4e57);
  const promenadeStone = paint('ashlar', 0x7c828c);
  const fanCobble = paint('tile', 0x959ba6);
  const oakSlat = paint('timber', 0x855636);
  const oakTrim = paint('timber', 0x54341f);
  const dolphinIron = paint('metal', 0x1f3a36);
  const brass = paint('metal', 0xe0b046);
  const foliage = paint('thatch', 0x488a46);
  const hydrangeaBlue = paint('silk', 0x4b7bec);
  const seagullWhite = paint('plaster', 0xf2f4f7);

  // Fan-paved coastal flagstone promenade base (x=4..117, z=4..57, y=0..6 -> spanZ = 54!)
  g.box(4, 0, 4, 117, 3, 57, stoneDark);
  g.box(6, 3, 6, 115, 6, 55, fanCobble);

  // Three dark-green cast-iron wave-and-dolphin scrolled leg/armrest frames (x=16, 54, 92)
  for (const fx of [16, 54, 92]) {
    // Front & rear scrolled iron feet anchored into flagstone
    g.box(fx - 2, 6, 17, fx + 2, 26, 22, dolphinIron);
    g.box(fx - 2, 6, 39, fx + 2, 25, 44, dolphinIron);
    g.box(fx - 2, 22, 17, fx + 2, 26, 44, dolphinIron);
    // Backrest iron spine rising to y=56
    strand(g, [[fx, 25, 19], [fx, 42, 16], [fx, 56, 14]], dolphinIron, 2.0);
    if (fx !== 54) {
      // Sculpted leaping-dolphin & wave-scroll side armrest (y=25..39, z=18..45)
      strand(
        g,
        [
          [fx, 37, 17],
          [fx, 40, 29],
          [fx, 36, 42],
          [fx, 26, 43],
        ],
        dolphinIron,
        2.2
      );
      g.ellipsoid(fx, 38, 39, 2.4, 3.0, 4.2, brass);
    }
  }

  // Contoured thick oak seat slats (z=22..44, y=25..28) & curved ergonomic oak backrest slats (y=31..56)
  for (const sz of [23, 28, 33, 38, 43]) {
    const dip = sz === 28 || sz === 33 ? 0 : 1;
    g.box(15, 25 + dip, sz - 1, 93, 27 + dip, sz + 1, oakSlat);
  }
  for (const [by, bz] of [
    [32, 18],
    [39, 17],
    [46, 16],
    [53, 15],
  ]) {
    g.box(15, by, bz - 1, 93, by + 4, bz + 1, by === 53 ? oakTrim : oakSlat);
  }
  // Curved crown crest & harbor brass compass medallion at backrest center (x=54, y=54..63)
  g.ellipsoid(54, 58, 15, 10.0, 5.0, 2.2, oakTrim);
  g.ellipsoid(54, 58, 16, 4.5, 4.5, 1.8, brass);

  // Side limestone hydrangea planter urn crowned by a sculpted coastal seagull stone finial (x=99..114, z=18..42, y=6..68)
  lathe(g, 106, 30, [[6, 8.5], [14, 5.5], [26, 9.5], [30, 10.2]], promenadeStone);
  g.ellipsoid(106, 34, 30, 8.5, 5.5, 8.5, foliage);
  g.ellipsoid(103, 38, 33, 4.8, 3.8, 4.8, hydrangeaBlue);
  g.ellipsoid(109, 37, 27, 4.5, 3.5, 4.5, hydrangeaBlue);
  // Stone pedestal & perched seagull sculpture overlooking the bench (x=106, z=14, y=6..68)
  g.box(102, 6, 10, 110, 54, 18, promenadeStone);
  g.box(104, 54, 13, 108, 58, 15, brass);
  g.ellipsoid(106, 61, 15, 3.6, 3.4, 5.8, seagullWhite);
  g.ellipsoid(106, 65, 19, 2.4, 2.5, 2.6, seagullWhite);
  setCell(g, 106, 65, 22, brass);

  return finish(id, g, ctx);
}

/* ============================================================================
 * 13. Blossom Vine Commemorative Arch (藤蔓留影架, 0.019m)
 * ========================================================================== */
function buildVineTrellisPhotoArch(id, ctx) {
  const vw = PART2_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(128, 138, 60, vw);
  const cx = 64;
  const flagstone = paint('ashlar', 0x7c8078);
  const stoneEdge = paint('ashlar', 0x555852);
  const whiteBirch = paint('plaster', 0xe8e2d5);
  const planterWood = paint('timber', 0x8c6d52);
  const vineGreen = paint('thatch', 0x3b803a);
  const leafBright = paint('thatch', 0x57a349);
  const roseCrimson = paint('silk', 0xd62952);
  const rosePink = paint('silk', 0xf47296);
  const roseWhite = paint('silk', 0xfaf7f2);
  const brass = paint('metal', 0xe6b84c);

  // Flagstone photo-stepping platform & twin carved timber flowerboxes (x=4..123, z=5..55, y=0..20 -> spanZ = 51!)
  g.box(4, 0, 5, 123, 4, 55, stoneEdge);
  g.box(8, 4, 8, 119, 6, 52, flagstone);
  for (const px of [18, 110]) {
    g.box(px - 12, 4, 9, px + 12, 20, 51, planterWood);
    relief(g, px - 10, 7, 51, 20, 10, whiteBirch);
    g.ellipsoid(px, 23, 30, 10.5, 5.0, 18.0, vineGreen);
    // White-painted birchwood side lattice trellis columns (z=16 & z=44, y=20..92)
    for (const pz of [17, 43]) {
      g.box(px - 2, 20, pz - 2, px + 2, 92, pz + 2, whiteBirch);
    }
    for (let y = 28; y <= 88; y += 12) {
      g.box(px - 2, y, 17, px + 2, y + 2, 43, whiteBirch);
    }
    g.box(px - 2, 20, 29, px + 2, 90, 31, whiteBirch);
  }

  // Romantic heart-crested pointed lattice arch spanning x=18..110, y=88..134 across front & rear trellis ribs
  for (const pz of [17, 43]) {
    const leftArc = [];
    const rightArc = [];
    for (let s = 0; s <= 16; s++) {
      const t = s / 16;
      const ax = Math.round(18 + t * 46);
      const ay = Math.round(90 + Math.sin(t * Math.PI * 0.72) * 42);
      leftArc.push([ax, ay, pz]);
      rightArc.push([128 - ax, ay, pz]);
    }
    strand(g, leftArc, whiteBirch, 2.2);
    strand(g, rightArc, whiteBirch, 2.2);
  }
  // Cross-purlins joining front & rear arch ribs into a solid lattice canopy
  for (let s = 0; s <= 16; s += 2) {
    const t = s / 16;
    const dx = Math.round(18 + t * 46);
    const ay = Math.round(90 + Math.sin(t * Math.PI * 0.72) * 42);
    g.box(dx - 1, ay - 1, 15, dx + 1, ay + 1, 45, whiteBirch);
    g.box(128 - dx - 1, ay - 1, 15, 128 - dx + 1, ay + 1, 45, whiteBirch);
  }

  // Climbing emerald rose-vines & rich cascading pink, crimson & white double-rose blossom clusters!
  for (const s of [-1, 1]) {
    const baseX = cx + s * 46;
    const vinePts = [];
    for (let k = 0; k <= 20; k++) {
      const u = k / 20;
      const vx = u < 0.55 ? baseX : Math.round(baseX - s * ((u - 0.55) / 0.45) * 46);
      const vy = u < 0.55 ? Math.round(22 + (u / 0.55) * 70) : Math.round(92 + Math.sin(((u - 0.55) / 0.45) * Math.PI * 0.72) * 42);
      const vz = 30 + Math.round(Math.sin(k * 1.1) * 14);
      vinePts.push([vx, vy, vz]);
    }
    strand(g, vinePts, vineGreen, 2.4);
    for (let k = 2; k <= 20; k += 2) {
      const [bx, by, bz] = vinePts[k];
      g.ellipsoid(bx, by, bz, 5.5, 4.5, 5.5, leafBright);
      const roseCol = k % 6 === 0 ? roseWhite : k % 4 === 0 ? roseCrimson : rosePink;
      g.ellipsoid(bx + s * 2, by + 2, bz + 2, 3.8, 3.5, 3.8, roseCol);
      g.ellipsoid(bx - s * 2, by - 1, bz - 2, 3.2, 3.0, 3.2, roseCrimson);
    }
  }

  // Commemorative wooden plaque & hanging brass wind-chime beneath the heart-arch apex (x=64, y=106..126)
  g.box(cx - 10, 118, 28, cx + 10, 124, 32, planterWood);
  g.box(cx - 1, 113, 29, cx + 1, 118, 31, brass);
  lathe(g, cx, 30, [[111, 3.8], [114, 2.0]], brass);
  for (const cxOff of [-2, 0, 2]) {
    g.box(cx + cxOff, 103, 30, cx + cxOff, 111, 30, brass);
  }

  return finish(id, g, ctx);
}

/* ============================================================================
 * 14. Pedestal Brass Harbor Spyglass (黄铜观景镜, 0.014m, compass dais >= 58x58)
 * ========================================================================== */
function buildBrassHarborSpyglass(id, ctx) {
  const vw = PART2_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(66, 116, 66, vw);
  const cx = 33;
  const cz = 33;
  const graniteDark = paint('ashlar', 0x454a54);
  const granite = paint('ashlar', 0x757d8a);
  const castIron = paint('metal', 0x242933);
  const bronze = paint('metal', 0x9c6e32);
  const brass = paint('metal', 0xe8bc4e);
  const brassBright = paint('metal', 0xfae078);
  const lensCyan = paintFacetGlass(0x7dd3fc);

  // Octagonal belvedere compass stone step-dais (r=30 -> 61x61 cells in X & Z, y=0..10 -> X & Z both 61 >= 58!)
  stampOctSlab(g, cx, cz, 0, 5, 30, 30, graniteDark, granite);
  stampOctSlab(g, cx, cz, 6, 9, 26, 26, granite, brass);
  // Inlaid brass cardinal compass rays on stone dais
  g.box(cx - 24, 9, cz - 1, cx + 24, 10, cz + 1, bronze);
  g.box(cx - 1, 9, cz - 24, cx + 1, 10, cz + 24, bronze);

  // Heavy tripod-gusseted cast-iron azimuth pedestal column (y=10..80)
  lathe(
    g,
    cx,
    cz,
    [
      [10, 12.0],
      [16, 8.2],
      [26, 6.4],
      [68, 5.2],
      [75, 7.5],
      [80, 6.2],
    ],
    castIron
  );
  for (const a of [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3]) {
    strand(
      g,
      [
        [cx + Math.cos(a) * 16, 10, cz + Math.sin(a) * 16],
        [cx + Math.cos(a) * 6, 30, cz + Math.sin(a) * 6],
      ],
      castIron,
      2.2
    );
  }
  lathe(g, cx, cz, [[74, 7.8], [77, 7.8]], brass);

  // Side coin-operated clockwork timer box & crank lever on upper column (x=37..46, y=50..66, z=28..38)
  g.box(37, 50, 28, 46, 65, 38, bronze);
  g.box(40, 53, 38, 44, 62, 39, brass);
  g.box(46, 56, 32, 49, 61, 34, brassBright);

  // Brass yoke cradle & vertical elevation gear sector arc (y=80..95)
  g.box(cx - 7, 80, cz - 3, cx + 7, 83, cz + 3, brass);
  g.box(cx - 7, 83, cz - 2, cx - 5, 95, cz + 2, brass);
  g.box(cx + 5, 83, cz - 2, cx + 7, 95, cz + 2, brass);
  // Toothed elevation brass sector arc underneath telescope tube
  for (let deg = -40; deg <= 40; deg += 10) {
    const th = (deg * Math.PI) / 180;
    const gy = Math.round(94 - Math.cos(th) * 9);
    const gz = Math.round(cz + Math.sin(th) * 9);
    g.box(cx - 1, gy - 1, gz - 1, cx + 1, gy + 1, gz + 1, bronze);
  }

  // Inclined polished two-draw long brass harbor spyglass barrel (from eyepiece z=10, y=85 up to objective hood z=57, y=107)!
  const steps = 46;
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const ty = Math.round(85 + t * 22);
    const tz = Math.round(10 + t * 47);
    const rad = t < 0.12 ? 3.2 : t < 0.42 ? 4.4 : t < 0.85 ? 5.8 : 6.8;
    const col =
      Math.abs(t - 0.42) < 0.04 || Math.abs(t - 0.85) < 0.04
        ? bronze
        : t < 0.42
          ? brassBright
          : brass;
    g.ellipsoid(cx, ty, tz, rad, rad, 1.4, col);
    if (s === steps) {
      g.ellipsoid(cx, ty, tz, 4.8, 4.8, 1.5, lensCyan, 'emissive_glass');
    }
  }
  // Top parallel brass finder-scope mounted above main barrel
  strand(g, [[cx, 96, 25], [cx, 107, 47]], brassBright, 1.8);
  g.box(cx - 1, 92, 27, cx + 1, 96, 29, bronze);
  g.box(cx - 1, 100, 43, cx + 1, 105, 45, bronze);

  return finish(id, g, ctx);
}

/* ============================================================================
 * 15. Carved Stone Dove Water Basin (石砌喂鸽盆, 0.015m, ~1.14m x 1.25m x 1.14m)
 * ========================================================================== */
function buildStoneDoveWaterBasin(id, ctx) {
  const vw = PART2_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(80, 88, 80, vw);
  const cx = 40;
  const cz = 40;
  const cobbleDark = paint('ashlar', 0x5c5850);
  const sandstone = paint('ashlar', 0x9e9686);
  const warmMarble = paint('plaster', 0xe6e0d2);
  const turf = paint('thatch', 0x528f48);
  const wheatGrain = paint('silk', 0xdeb349);
  const bronze = paint('metal', 0x8f6934);
  const brass = paint('metal', 0xe0ae46);
  const clearWater = paintFacetGlass(0x5ccbe0);
  const doveStone = paint('feather', 0xf7f5ef);

  // Octagonal cobble-and-herb garden base (r=37 -> 75x75 cells, y=0..9)
  stampOctSlab(g, cx, cz, 0, 5, 37, 37, cobbleDark, sandstone);
  stampOctSlab(g, cx, cz, 6, 8, 33, 33, turf, sandstone);
  stampOctSlab(g, cx, cz, 6, 11, 19, 19, sandstone, warmMarble);

  // Waisted acanthus-leaf carved marble pedestal column (y=11..56)
  lathe(
    g,
    cx,
    cz,
    [
      [11, 15.0],
      [17, 10.5],
      [28, 7.5],
      [36, 9.2],
      [44, 7.2],
      [53, 14.0],
      [56, 28.0],
    ],
    warmMarble
  );
  // Four carved relief lotus/acanthus leaves clasping column waist
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    strand(g, [[cx + dx * 10, 16, cz + dz * 10], [cx + dx * 9, 36, cz + dz * 9]], sandstone, 2.2);
  }

  // Wide lotus-petal carved shallow circular stone birdbath basin (r=31, y=56..67) + clear water & grain tray
  stampOctSlab(g, cx, cz, 56, 61, 30, 30, sandstone, warmMarble);
  stampOctRing(g, cx, cz, 62, 67, 31, 25, warmMarble, sandstone);
  stampOctSlab(g, cx, cz, 61, 65, 25, 25, clearWater, null, 'emissive_glass');
  // Center bronze lion/lotus dripper spout bubbling into basin
  lathe(g, cx, cz, [[61, 5.0], [69, 3.2], [72, 4.2]], bronze);
  g.ellipsoid(cx, 73, cz, 2.6, 2.2, 2.6, clearWater, 'emissive_glass');
  // Side carved grain-feeding stone pocket filled with golden crushed wheat (x=66..73, z=34..46, y=62..68)
  g.box(65, 60, 34, 73, 67, 46, sandstone);
  g.box(67, 66, 36, 71, 68, 44, wheatGrain);

  // Two 3D sculpted stone doves perched on opposite sides of the lotus rim (y=67..83)!
  // Dove 1 (Left-front rim (12, 46)): upright cooing posture with folded tail & raised head
  g.box(11, 66, 45, 13, 70, 47, brass);
  g.ellipsoid(12, 73, 45, 4.2, 3.8, 6.2, doveStone);
  g.ellipsoid(12, 78, 50, 2.8, 3.0, 2.8, doveStone);
  strand(g, [[12, 73, 39], [11, 76, 33]], doveStone, 1.6);
  setCell(g, 12, 78, 53, brass);

  // Dove 2 (Right-rear rim (58, 20)): dipping head gracefully toward the water
  g.box(57, 67, 19, 59, 70, 21, brass);
  g.ellipsoid(58, 72, 20, 4.0, 3.5, 5.8, doveStone);
  g.ellipsoid(55, 70, 25, 2.6, 2.6, 2.8, doveStone);
  strand(g, [[60, 73, 15], [63, 78, 10]], doveStone, 1.5);

  return finish(id, g, ctx);
}

/* ============================================================================
 * 16. Cast-Iron Promenade Streetlamp (巡街铸铁灯, 0.019m, ~1.25m x 2.85m x 1.16m)
 * ========================================================================== */
function buildCastironPromenadeLamp(id, ctx) {
  const vw = PART2_HUB_EXHIBIT_VOXEL_M[id];
  const g = grid(70, 154, 66, vw);
  const cx = 35;
  const cz = 33;
  const graniteDark = paint('ashlar', 0x3e424c);
  const bluestone = paint('ashlar', 0x6b7280);
  const castIron = paint('metal', 0x1f232b);
  const bronze = paint('metal', 0x966b30);
  const copperCrown = paint('metal', 0xc98a38);
  const brass = paint('metal', 0xe8bc4e);
  const turf = paint('thatch', 0x488246);
  const globeGlow = paintFacetGlass(0xffd970);

  // Octagonal bluestone promenade curb apron & anchor-relief plinth (rx=32, rz=30 -> 65x61 cells, y=0..24)
  stampOctSlab(g, cx, cz, 0, 4, 32, 30, graniteDark, bluestone);
  stampOctSlab(g, cx, cz, 5, 7, 26, 24, turf, bluestone);
  stampOctSlab(g, cx, cz, 5, 20, 17, 17, bluestone, graniteDark);
  stampOctSlab(g, cx, cz, 21, 24, 14, 14, graniteDark, brass);
  // Relief brass ship-anchor emblems on front & back faces of stone plinth (z=50 & z=16, y=8..18)
  for (const az of [16, 50]) {
    g.box(cx - 1, 9, az, cx + 1, 18, az, brass);
    g.box(cx - 4, 15, az, cx + 4, 16, az, brass);
    strand(g, [[cx - 5, 11, az], [cx, 8, az], [cx + 5, 11, az]], brass, 1.0);
  }

  // Towering fluted jet-black cast-iron lamppost shaft (y=24..148) with bronze astragal collars
  lathe(
    g,
    cx,
    cz,
    [
      [24, 10.5],
      [32, 7.2],
      [44, 5.5],
      [96, 4.0],
      [104, 5.8],
      [126, 3.6],
      [138, 2.4],
    ],
    castIron
  );
  lathe(g, cx, cz, [[43, 6.2], [45, 6.2]], bronze);
  lathe(g, cx, cz, [[103, 6.2], [106, 6.2]], brass);

  // Central crown streetlamp atop main spire (y=134..150)
  lathe(g, cx, cz, [[133, 5.0], [136, 3.5]], brass);
  g.ellipsoid(cx, 141, cz, 6.2, 6.2, 6.2, globeGlow, 'emissive_lamp');
  lathe(g, cx, cz, [[146, 5.5], [149, 1.8], [151, 1.0]], copperCrown);

  // Three seahorse-and-acanthus scrolled wrought-iron brackets at 120-deg symmetry holding 3 warm globe lamps!
  for (let i = 0; i < 3; i++) {
    const ang = (i * Math.PI * 2) / 3 + Math.PI / 6;
    const ux = Math.cos(ang);
    const uz = Math.sin(ang);
    const lx = Math.round(cx + ux * 20);
    const lz = Math.round(cz + uz * 19);

    // Seahorse S-curved bracket & lower scroll brace
    strand(
      g,
      [
        [cx + ux * 4, 100, cz + uz * 4],
        [cx + ux * 13, 107, cz + uz * 12],
        [cx + ux * 11, 115, cz + uz * 10],
        [lx, 119, lz],
      ],
      castIron,
      2.0
    );
    strand(
      g,
      [
        [cx + ux * 4, 114, cz + uz * 4],
        [cx + ux * 13, 117, cz + uz * 12],
      ],
      bronze,
      1.4
    );

    // Warm glowing spherical harbor lamp + copper crown cap (y=118..136)
    lathe(g, lx, lz, [[118, 4.2], [121, 3.2]], brass);
    g.ellipsoid(lx, 126, lz, 5.5, 5.8, 5.5, globeGlow, 'emissive_lamp');
    lathe(g, lx, lz, [[131, 4.8], [134, 1.6], [136, 1.0]], copperCrown);
  }

  return finish(id, g, ctx);
}

/* ============================================================================
 * DISPATCH TABLE, MEASURED SPANS & PART-2 ENTRY UPGRADER
 * ========================================================================== */

const PART2_HUB_EXHIBIT_BUILDERS = Object.freeze({
  c9_exh_bard_tip_coffer_stand: buildBardTipCofferStand,
  c9_exh_deed_registry_desk: buildDeedRegistryDesk,
  c9_exh_carrier_dove_post_pillar: buildCarrierDovePostPillar,
  c9_exh_caravan_sample_wagon: buildCaravanSampleWagon,
  c9_exh_parasol_cafe_table_set: buildParasolCafeTableSet,
  c9_exh_carved_compass_fountain: buildCarvedCompassFountain,
  c9_exh_stepped_bloom_planter: buildSteppedBloomPlanter,
  c9_exh_twin_pillar_lantern_arch: buildTwinPillarLanternArch,
  c9_exh_dockside_jib_hoist: buildDocksideJibHoist,
  c9_exh_quay_bronze_bollard: buildQuayBronzeBollard,
  c9_exh_charcoal_chestnut_cart: buildCharcoalChestnutCart,
  c9_exh_wrought_seaview_bench: buildWroughtSeaviewBench,
  c9_exh_vine_trellis_photo_arch: buildVineTrellisPhotoArch,
  c9_exh_brass_harbor_spyglass: buildBrassHarborSpyglass,
  c9_exh_stone_dove_water_basin: buildStoneDoveWaterBasin,
  c9_exh_castiron_promenade_lamp: buildCastironPromenadeLamp,
});

export const PART2_HUB_EXHIBIT_MEASURED_SPANS = Object.freeze({
  c9_exh_bard_tip_coffer_stand: [83, 95, 57],
  c9_exh_deed_registry_desk: [104, 75, 53],
  c9_exh_carrier_dove_post_pillar: [63, 138, 59],
  c9_exh_caravan_sample_wagon: [91, 116, 125],
  c9_exh_parasol_cafe_table_set: [95, 105, 85],
  c9_exh_carved_compass_fountain: [131, 93, 131],
  c9_exh_stepped_bloom_planter: [119, 76, 85],
  c9_exh_twin_pillar_lantern_arch: [133, 136, 49],
  c9_exh_dockside_jib_hoist: [94, 139, 69],
  c9_exh_quay_bronze_bollard: [88, 64, 65],
  c9_exh_charcoal_chestnut_cart: [62, 112, 98],
  c9_exh_wrought_seaview_bench: [114, 68, 54],
  c9_exh_vine_trellis_photo_arch: [120, 138, 51],
  c9_exh_brass_harbor_spyglass: [61, 114, 61],
  c9_exh_stone_dove_water_basin: [75, 82, 75],
  c9_exh_castiron_promenade_lamp: [65, 152, 61],
});

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function round4(n) {
  return Math.round(Number(n) * 10000) / 10000;
}

function makeSocketTransform(socketId, position, yawRad = 0) {
  const halfYaw = yawRad * 0.5;
  const sinHalf = round4(Math.sin(halfYaw));
  const cosHalf = round4(Math.cos(halfYaw));
  const cosYaw = round4(Math.cos(yawRad));
  const sinYaw = round4(Math.sin(yawRad));
  const px = round4(position.x);
  const py = round4(position.y);
  const pz = round4(position.z);

  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: px, y: py, z: pz }),
    rotation:
      Math.abs(yawRad) < 1e-6
        ? IDENTITY_QUAT
        : Object.freeze({ x: 0, y: sinHalf, z: 0, w: cosHalf }),
    scale: UNIT_SCALE,
    inheritScale: false,
    localMatrix: Object.freeze([
      cosYaw, 0, -sinYaw, 0,
      0, 1, 0, 0,
      sinYaw, 0, cosYaw, 0,
      px, py, pz, 1,
    ]),
  });
}

function rebuildUpgradedExhibitSockets(entry, bounds) {
  const slotType = entry.furnishingMeta.functionalSlotType;
  const actionId = entry.interactionSockets?.[0]?.actionId || 'inspect_hub_exhibit';
  const frontZ = round4(bounds.max.z + 0.42);
  const rearZ = round4(bounds.min.z - 0.42);
  const isSeated = slotType === 'dining_table' || slotType === 'bed_rest';

  const list = [
    Object.freeze({
      id: `sock_${entry.id}_primary`,
      socketRole: `${slotType}_primary`,
      entityId: entry.id,
      floorId: 0,
      actionId,
      approachLocal: makeSocketTransform(
        `sock_${entry.id}_primary_approach`,
        { x: 0, y: 0, z: round4(frontZ + 0.32) },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        `sock_${entry.id}_primary_contact`,
        { x: 0, y: isSeated ? 0.45 : 0, z: frontZ },
        Math.PI
      ),
      exitLocal: makeSocketTransform(
        `sock_${entry.id}_primary_exit`,
        { x: 0, y: 0, z: round4(frontZ + 0.42) },
        Math.PI
      ),
      actorAnchor: isSeated ? 'pelvis' : 'feet',
      approachRadius: 0.68,
      facingTolerance: 0.35,
      alignDuration: 0.22,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ];

  if (slotType === 'counter' || slotType === 'dining_table') {
    const frontDual =
      entry.id === 'c9_exh_caravan_sample_wagon' ||
      entry.id === 'c9_exh_deed_registry_desk' ||
      entry.id === 'c9_exh_parasol_cafe_table_set';
    const secX = frontDual ? round4(Math.min(bounds.max.x * 0.45, 0.36)) : 0;
    const secAppZ = frontDual ? round4(frontZ + 0.32) : round4(rearZ - 0.3);
    const secConZ = frontDual ? frontZ : rearZ;
    const secExtZ = frontDual ? round4(frontZ + 0.42) : round4(rearZ - 0.4);
    const secYaw = frontDual ? Math.PI : 0;
    list.push(
      Object.freeze({
        id: `sock_${entry.id}_secondary`,
        socketRole: `${slotType}_secondary`,
        entityId: entry.id,
        floorId: 0,
        actionId: `${actionId}_host`,
        approachLocal: makeSocketTransform(
          `sock_${entry.id}_secondary_approach`,
          { x: secX, y: 0, z: secAppZ },
          secYaw
        ),
        contactLocal: makeSocketTransform(
          `sock_${entry.id}_secondary_contact`,
          { x: secX, y: isSeated ? 0.45 : 0, z: secConZ },
          secYaw
        ),
        exitLocal: makeSocketTransform(
          `sock_${entry.id}_secondary_exit`,
          { x: secX, y: 0, z: secExtZ },
          secYaw
        ),
        actorAnchor: isSeated ? 'pelvis' : 'feet',
        approachRadius: 0.68,
        facingTolerance: 0.35,
        alignDuration: 0.22,
        occupancy: 'free',
        occupantId: null,
        revision: 1,
      })
    );
  }

  return Object.freeze(list);
}

let _hubExhibitPart2ScopeSeq = 0;


const _AT_FW_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

function _parseAtFwTint(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const raw = val.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(raw)) return Number.parseInt(raw.slice(1), 16);
    if (/^0x[0-9a-fA-F]{6}$/.test(raw)) return Number.parseInt(raw.slice(2), 16);
    if (/^[0-9a-fA-F]{6}$/.test(raw)) return Number.parseInt(raw, 16);
  }
  return fallback;
}

function _collectAtFwChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectAtFwChildNames(child, out);
  }
  return out;
}

function _normalizeAtFwGlassPane(p) {
  if (!p || typeof p !== 'object') return p;
  const needsTint =
    typeof p.tint === 'string' ||
    (p.tint === undefined && (p.tintHex !== undefined || p.colorHex !== undefined || p.color !== undefined));
  if (Array.isArray(p.position) && Array.isArray(p.size) && p.rot === undefined && !needsTint) {
    return p;
  }
  const position = Array.isArray(p.position)
    ? p.position
    : Array.isArray(p.pos)
      ? p.pos
      : Number.isFinite(p.cx)
        ? [p.cx, p.cy, p.cz]
        : null;
  const size = Array.isArray(p.size)
    ? p.size
    : Number.isFinite(p.w) && Number.isFinite(p.h)
      ? [p.w, p.h]
      : Number.isFinite(p.widthM) && Number.isFinite(p.heightM)
        ? [p.widthM, p.heightM]
        : null;
  if (!position || !size) return p;
  const rotation = Array.isArray(p.rotation)
    ? p.rotation
    : Array.isArray(p.rot)
      ? p.rot
      : [p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0];
  return Object.freeze({
    position: Object.freeze([...position]),
    size: Object.freeze([...size]),
    rotation: Object.freeze([...rotation]),
    tint: _parseAtFwTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
    ...(Number.isFinite(p.opacity) ? { opacity: p.opacity } : {}),
  });
}

function _normalizeAtFwClothPart(p, idx) {
  if (!p || typeof p !== 'object') return p;
  const pin = p.pin === 'left' ? 'left' : 'top';
  const hasBadPin = p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left';
  const needsTint =
    typeof p.tint === 'string' ||
    (p.tint === undefined && (p.color !== undefined || p.colorHex !== undefined || p.tintHex !== undefined));
  if (
    Array.isArray(p.position) &&
    Array.isArray(p.size) &&
    Array.isArray(p.rotation) &&
    !hasBadPin &&
    !needsTint &&
    Number.isFinite(p.amplitude) &&
    Number.isFinite(p.phase)
  ) {
    return p;
  }
  const size = Array.isArray(p.size)
    ? p.size
    : Number.isFinite(p.w) && Number.isFinite(p.h)
      ? [p.w, p.h]
      : Number.isFinite(p.widthM) && Number.isFinite(p.heightM)
        ? [p.widthM, p.heightM]
        : null;
  let position = null;
  if (Array.isArray(p.position)) {
    position = p.position;
  } else if (Array.isArray(p.pos)) {
    position = p.pos;
  } else if (Array.isArray(p.anchor) && size) {
    const centerY = pin === 'top' ? +(p.anchor[1] - size[1] * 0.5).toFixed(5) : p.anchor[1];
    position = [p.anchor[0], centerY, p.anchor[2]];
  } else if (Number.isFinite(p.cx)) {
    position = [p.cx, p.cy, p.cz];
  }
  if (!position || !size) return p;
  const idStr = typeof p.id === 'string' ? p.id : '';
  const defaultRot =
    Array.isArray(p.anchor) && /_left$/i.test(idStr)
      ? [0, -Math.PI * 0.5, 0]
      : Array.isArray(p.anchor) && /_right$/i.test(idStr)
        ? [0, Math.PI * 0.5, 0]
        : [p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0];
  const rotation = Array.isArray(p.rotation) ? p.rotation : Array.isArray(p.rot) ? p.rot : defaultRot;
  return Object.freeze({
    position: Object.freeze([...position]),
    size: Object.freeze([...size]),
    rotation: Object.freeze([...rotation]),
    tint: _parseAtFwTint(p.tint ?? p.colorHex ?? p.tintHex ?? p.color, 0x962626),
    pin,
    amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
    phase: Number.isFinite(p.phase) ? p.phase : idx * 0.71,
  });
}

function _finalizeAtFwHandle(handle, mod, waterLayout = null) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos) continue;
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seen = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (!pos || seen.has(pos)) continue;
          seen.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(5);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max) {
        handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + deltaY).toFixed(5);
        handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + deltaY).toFixed(5);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seen.has(arr)) {
            seen.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max) {
            bb.min.y = +(bb.min.y + deltaY).toFixed(5);
            bb.max.y = +(bb.max.y + deltaY).toFixed(5);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectAtFwChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _AT_FW_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.length > 0) {
    let changed = false;
    const next = handle.glassPanes.map((p) => {
      const np = _normalizeAtFwGlassPane(p);
      if (np !== p) changed = true;
      return np;
    });
    if (changed) handle.glassPanes = Object.freeze(next);
  }
  if (Array.isArray(handle.clothParts) && handle.clothParts.length > 0) {
    let changed = false;
    const next = handle.clothParts.map((p, idx) => {
      const np = _normalizeAtFwClothPart(p, idx);
      if (np !== p) changed = true;
      return np;
    });
    if (changed) handle.clothParts = Object.freeze(next);
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? 0.02,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  const specGrade =
    typeof handle.spec?.grade === 'string'
      ? handle.spec.grade
      : typeof mod?.spec?.grade === 'string'
        ? mod.spec.grade
        : null;
  if (!handle.grade || typeof handle.grade !== 'string') handle.grade = specGrade || 'v3_mastercraft';
  if (!handle.facilities && mod?.facilities) handle.facilities = mod.facilities;
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  const rawAtomic = handle.atomicSpec ?? mod?.atomicSpec;
  if (rawAtomic && rawAtomic.version === 1 && ('ports' in rawAtomic) !== ('item' in rawAtomic)) {
    handle.atomicSpec = rawAtomic;
  } else if (rawAtomic) {
    if (!handle.atomicMetadata) handle.atomicMetadata = rawAtomic;
    delete handle.atomicSpec;
  }
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  if (waterLayout) {
    handle.waterLayout = waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildAtFwDelegate(id, ctx, cfg) {
  const opts = typeof id === 'object' && id !== null ? id : (ctx || {});
  const origInspect = opts.inspectGrid;
  const mergedCtx = {
    ...opts,
    lodLevel: opts.lodLevel ?? opts.lod ?? 0,
    ...(cfg.clearZeroColorVoxels
      ? {
          inspectGrid(g, tag) {
            if (g?.cells) {
              for (let i = 0; i < g.cells.length; i += 1) {
                if (g.cells[i] === 0x01000000) g.cells[i] = 0;
              }
            }
            return origInspect?.(g, tag);
          },
        }
      : {}),
  };
  const targetId = typeof id === 'string' ? id : (cfg.mod.entryId || '');
  const raw = cfg.oneArg ? cfg.mod.build(mergedCtx) : cfg.mod.build(targetId, mergedCtx);
  return _finalizeAtFwHandle(raw, cfg.mod, cfg.waterLayout || null);
}

function _upgradeAtFwEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = upgrade(base, (idOrCtx, maybeCtx) => _buildAtFwDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const hasV1Atomic = Boolean(
    cfg.mod.atomicSpec &&
      cfg.mod.atomicSpec.version === 1 &&
      ('ports' in cfg.mod.atomicSpec) !== ('item' in cfg.mod.atomicSpec)
  );
  const fmBase = up.furnishingMeta || {};
  const fmMod = cfg.mod.furnishingMeta || null;
  let mergedFm = up.furnishingMeta;
  if (fmMod) {
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : {}),
      ...(fmBase.colliders ? { colliders: fmBase.colliders } : {}),
    };
    if (hasV1Atomic && !fmMod.storageProfile) delete nextFm.storageProfile;
    if (nextFm.storageProfile && !nextFm.storageProfile.kind) nextFm.storageProfile = Object.freeze({ ...nextFm.storageProfile, kind: fmBase.storageProfile?.kind || 'storage_container' });
    mergedFm = Object.freeze(nextFm);
  }
  const out = {
    ...up,
    bounds: cfg.bounds,
    ...(cfg.mod.spec ? { spec: cfg.mod.spec } : {}),
    ...(cfg.mod.spec?.waterBasin ? { waterBasin: cfg.mod.spec.waterBasin } : {}),
    ...(hasV1Atomic ? { atomicSpec: cfg.mod.atomicSpec } : {}),
    ...(!hasV1Atomic && cfg.mod.atomicSpec ? { atomicMetadata: cfg.mod.atomicSpec } : {}),
    ...(cfg.mod.facilities ? { facilities: cfg.mod.facilities } : {}),
    ...(cfg.mod.kineticMetadata ? { kineticMetadata: cfg.mod.kineticMetadata } : {}),
    ...(cfg.mod.facadePlan ? { facadePlan: cfg.mod.facadePlan } : {}),
    ...(cfg.mod.interiorMeta ? { interiorMeta: cfg.mod.interiorMeta } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (cfg.waterLayout) delete out.waterFeatures;
  const _rawArts = out.furnishingMeta?.articulations;
  if (Array.isArray(_rawArts) && _rawArts.length > 0 && _rawArts.some((a) => !a || !['slide', 'hinge', 'pivot'].includes(a.type) || !Number.isFinite(a.type === 'slide' ? a.distance : a.angle))) {
    const _dropNodes = new Set(_rawArts.map((a) => a?.node).filter(Boolean));
    const _fmCopy = { ...out.furnishingMeta };
    delete _fmCopy.articulations;
    if (Array.isArray(_fmCopy.interactionSockets)) {
      _fmCopy.interactionSockets = Object.freeze(_fmCopy.interactionSockets.map((s) => { if (!s || !('part' in s)) return s; const { part: _p, ...rs } = s; return Object.freeze(rs); }));
      out.interactionSockets = _fmCopy.interactionSockets;
    }
    out.furnishingMeta = Object.freeze(_fmCopy);
    out.articulationMetadata = _rawArts;
    if (out.atomicSpec && Array.isArray(out.atomicSpec.ports) && _dropNodes.size > 0) {
      out.atomicSpec = Object.freeze({ ...out.atomicSpec, ports: Object.freeze(out.atomicSpec.ports.map((pt) => { if (!pt || !('node' in pt) || !_dropNodes.has(pt.node)) return pt; const { node: _n, ...rp } = pt; return Object.freeze(rp); })) });
    }
  }
  return Object.freeze(out);
}

const _AT_FW_DELEGATES = Object.freeze({
  c9_exh_bard_tip_coffer_stand: Object.freeze({ mod: _atFwMod0, vs: 0.015, span: Object.freeze([68, 91, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.51, y: 0, z: -0.285 }), max: Object.freeze({ x: 0.51, y: 1.365, z: 0.285 }) }), oneArg: false }),
  c9_exh_caravan_sample_wagon: Object.freeze({ mod: _atFwMod1, vs: 0.02, span: Object.freeze([105, 111, 111]), bounds: Object.freeze({ min: Object.freeze({ x: -1.05, y: 0, z: -1.11 }), max: Object.freeze({ x: 1.05, y: 2.22, z: 1.11 }) }), oneArg: false }),
  c9_exh_carrier_dove_post_pillar: Object.freeze({ mod: _atFwMod2, vs: 0.016, span: Object.freeze([53, 141, 53]), bounds: Object.freeze({ min: Object.freeze({ x: -0.424, y: 0, z: -0.424 }), max: Object.freeze({ x: 0.424, y: 2.256, z: 0.424 }) }), oneArg: false }),
  c9_exh_deed_registry_desk: Object.freeze({ mod: _atFwMod3, vs: 0.018, span: Object.freeze([121, 87, 47]), bounds: Object.freeze({ min: Object.freeze({ x: -1.089, y: 0, z: -0.423 }), max: Object.freeze({ x: 1.089, y: 1.566, z: 0.423 }) }), oneArg: false }),
  c9_exh_dockside_jib_hoist: Object.freeze({ mod: _atFwMod4, vs: 0.02, span: Object.freeze([97, 139, 66]), bounds: Object.freeze({ min: Object.freeze({ x: -0.97, y: 0, z: -0.66 }), max: Object.freeze({ x: 0.97, y: 2.78, z: 0.66 }) }), oneArg: false }),
  c9_exh_parasol_cafe_table_set: Object.freeze({ mod: _atFwMod5, vs: 0.018, span: Object.freeze([97, 127, 81]), bounds: Object.freeze({ min: Object.freeze({ x: -0.873, y: 0, z: -0.729 }), max: Object.freeze({ x: 0.873, y: 2.286, z: 0.729 }) }), oneArg: false }),
  c9_exh_carved_compass_fountain: Object.freeze({ mod: _atFwMod6, vs: 0.018, span: Object.freeze([119, 104, 119]), bounds: Object.freeze({ min: Object.freeze({ x: -1.071, y: 0, z: -1.071 }), max: Object.freeze({ x: 1.071, y: 1.872, z: 1.071 }) }), oneArg: true, clearZeroColorVoxels: true }),
  c9_exh_stone_dove_water_basin: Object.freeze({ mod: _atFwMod7, vs: 0.02, span: Object.freeze([79, 72, 79]), bounds: Object.freeze({ min: Object.freeze({ x: -0.79, y: 0, z: -0.79 }), max: Object.freeze({ x: 0.79, y: 1.44, z: 0.79 }) }), oneArg: true }),
  c9_exh_charcoal_chestnut_cart: Object.freeze({ mod: _atFwMod8, vs: 0.02, span: Object.freeze([116, 143, 65]), bounds: Object.freeze({ min: Object.freeze({ x: -1.16, y: 0, z: -0.65 }), max: Object.freeze({ x: 1.16, y: 2.86, z: 0.65 }) }), oneArg: true }),
});

export function buildHubExhibitsPart2V3(id, ctx = {}) {
  if (Object.hasOwn(_AT_FW_DELEGATES, id)) {
    return _buildAtFwDelegate(id, ctx, _AT_FW_DELEGATES[id]);
  }
  const fn = PART2_HUB_EXHIBIT_BUILDERS[id];
  if (!fn) {
    throw new Error(`Unknown Hub Exhibits Part 2 V3 asset id: ${id}`);
  }
  return fn(id, ctx);
}

const PART2_W13_ROLE_OVERRIDES = Object.freeze({
  c9_exh_parasol_cafe_table_set: Object.freeze({ seatY: 0.44 }),
  c9_exh_wrought_seaview_bench: Object.freeze({ role: 'bench', functionalSlotType: 'decor', seatY: 0.45 }),
  c9_exh_stone_dove_water_basin: Object.freeze({ role: 'basin', functionalSlotType: 'decor' }),
});

const PART2_W12_SUPPORT_SURFACES = Object.freeze({
  c9_exh_parasol_cafe_table_set: Object.freeze({
    surfaceTopY: 0.74,
    supportRects: Object.freeze([Object.freeze({ x: 0.14, z: 0.14, hx: 0.09, hz: 0.09 })]),
  }),
  c9_exh_caravan_sample_wagon: Object.freeze({
    surfaceTopY: 0.594,
    supportRects: Object.freeze([Object.freeze({ x: 0, z: -0.612, hx: 0.565, hz: 0.079 })]),
  }),
  c9_exh_deed_registry_desk: Object.freeze({
    surfaceTopY: 1.314,
    supportRects: Object.freeze([Object.freeze({ x: -0.279, z: -0.315, hx: 0.601, hz: 0.124 })]),
  }),
  c9_exh_dockside_jib_hoist: Object.freeze({
    surfaceTopY: 0.42,
    supportRects: Object.freeze([Object.freeze({ x: -0.04, z: 0, hx: 0.178, hz: 0.488 })]),
  }),
});

function __w23cOrig_upgradeHubExhibitsPart2Entry(entry) {
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  if (!PART2_HUB_EXHIBIT_BUILDERS[entry.id]) {
    return entry;
  }

  const vs = PART2_HUB_EXHIBIT_VOXEL_M[entry.id];
  const span = PART2_HUB_EXHIBIT_MEASURED_SPANS[entry.id] || [64, 80, 64];
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  const bounds = Object.freeze({
    min: Object.freeze({ x: -w / 2, y: 0, z: -d / 2 }),
    max: Object.freeze({ x: w / 2, y: h, z: d / 2 }),
  });

  const baseUpgraded = upgrade(entry, buildHubExhibitsPart2V3, vs, span);
  const isBardCoffer = entry.id === 'c9_exh_bard_tip_coffer_stand';
  const isCompassFountain = entry.id === 'c9_exh_carved_compass_fountain';
  const baseSockets = rebuildUpgradedExhibitSockets(entry, bounds);
  const interactionSockets = isBardCoffer
    ? Object.freeze([
        Object.freeze({
          ...baseSockets[0],
          part: 'bard_tip_coffer_lid',
          labelZh: '掀开打赏箱盖',
          exitLabelZh: '合上打赏箱盖',
        }),
        Object.freeze({
          id: 'sock_c9_exh_bard_tip_coffer_stand_score',
          socketRole: 'display_shelf_secondary',
          entityId: entry.id,
          floorId: 0,
          actionId: 'act_read_bard_score_lectern',
          labelZh: '翻阅乐谱谱架',
          approachLocal: makeSocketTransform(
            'sock_c9_exh_bard_tip_coffer_stand_score_approach',
            { x: -0.26, y: 0, z: round4(bounds.max.z + 0.74) },
            Math.PI
          ),
          contactLocal: makeSocketTransform(
            'sock_c9_exh_bard_tip_coffer_stand_score_contact',
            { x: -0.22, y: 0, z: round4(bounds.max.z + 0.42) },
            Math.PI
          ),
          exitLocal: makeSocketTransform(
            'sock_c9_exh_bard_tip_coffer_stand_score_exit',
            { x: -0.28, y: 0, z: round4(bounds.max.z + 0.84) },
            Math.PI
          ),
          actorAnchor: 'feet',
          approachRadius: 0.68,
          facingTolerance: 0.35,
          alignDuration: 0.22,
          occupancy: 'free',
          occupantId: null,
          revision: 1,
        }),
      ])
    : baseSockets;

  const supportMeta = PART2_W12_SUPPORT_SURFACES[entry.id] || null;
  const roleOverride = PART2_W13_ROLE_OVERRIDES[entry.id] || null;
  const furnishingMeta = Object.freeze({
    ...baseUpgraded.furnishingMeta,
    ...(roleOverride || {}),
    heightM: h,
    interactionSockets,
    ...(supportMeta
      ? {
          supportsClutter: true,
          surfaceTopY: supportMeta.surfaceTopY,
          supportRects: supportMeta.supportRects,
        }
      : {}),
    ...(isBardCoffer
      ? {
          role: 'storage',
          interactionType: 'store',
          motionClearanceM: 0.14,
          articulations: BARD_TIP_COFFER_ARTICULATIONS,
          storageProfile: BARD_TIP_COFFER_STORAGE_PROFILE,
          containerSpec: BARD_TIP_COFFER_CONTAINER_SPEC,
        }
      : {}),
    ...(isCompassFountain
      ? {
          waterFeatures: COMPASS_FOUNTAIN_WATER_FEATURES,
        }
      : {}),
  });

  return Object.freeze({
    ...baseUpgraded,
    interactionSockets,
    furnishingMeta,
    ...(isBardCoffer
      ? {
          articulatedParts: BARD_TIP_COFFER_ARTICULATIONS,
          containerSpec: BARD_TIP_COFFER_CONTAINER_SPEC,
        }
      : {}),
    ...(isCompassFountain
      ? {
          waterFeatures: COMPASS_FOUNTAIN_WATER_FEATURES,
        }
      : {}),
    buildVisual(ctx = {}) {
      if (ctx.contractBudget) return entry.buildVisual(ctx);
      const handle = buildHubExhibitsPart2V3(entry.id, ctx);
      const obj = handle.object3D;
      obj.isGroup = true;
      obj.category = entry.category;
      obj.domain = entry.domain;
      obj.userData = {
        ...obj.userData,
        assetId: entry.id,
        hasBakedAO: true,
        domain: entry.domain,
        category: entry.category,
        functionalSlotType: entry.furnishingMeta.functionalSlotType,
        hubAnchorTag: entry.discoveryMeta?.hubAnchorTag,
      };

      if (ctx.scope) {
        _hubExhibitPart2ScopeSeq += 1;
        const handleId = `v3_c9_exh_p2_${entry.id}_${_hubExhibitPart2ScopeSeq}`;
        let tracked = null;
        if (typeof ctx.scope.trackDisposable === 'function') {
          tracked = ctx.scope.trackDisposable(obj, {
            id: handleId,
            kind: 'mesh',
            category: 'mesh',
          });
        } else if (typeof ctx.scope.track === 'function') {
          tracked = ctx.scope.track(obj, {
            id: handleId,
            kind: 'mesh',
            category: 'mesh',
          });
        } else if (typeof ctx.scope.onDispose === 'function') {
          const raw = handle.dispose.bind(handle);
          const cancel = ctx.scope.onDispose(raw);
          handle.dispose = () => {
            cancel?.();
            raw();
          };
        }
        if (tracked) {
          const raw = handle.dispose.bind(handle);
          handle.dispose = () => {
            raw();
            const t = tracked;
            tracked = null;
            if (t && !t.disposed && typeof t.dispose === 'function') {
              t.dispose();
            }
          };
        }
      }

      return handle;
    },
  });
}


function __w23cRemapMatte(res, semanticKey) {
  if (!res || typeof res !== 'object' || !semanticKey) return res;
  const remapKey = (k) => (k === 'matte_voxel' || k === '' ? semanticKey : k);
  if (Array.isArray(res.materialKeys)) {
    res.materialKeys = res.materialKeys.map(remapKey);
  }
  if (res.meta && Array.isArray(res.meta.materialKeys)) {
    res.meta.materialKeys = res.meta.materialKeys.map(remapKey);
  }
  const bufs = res.object3D?.buffers || res.buffers || [];
  for (const buf of bufs) {
    if (buf && (buf.materialKey === 'matte_voxel' || buf.materialKey === '')) {
      buf.materialKey = semanticKey;
    }
    if (buf && (buf.material === 'matte_voxel' || buf.material === '')) {
      buf.material = semanticKey;
    }
  }
  const visit = (n) => {
    if (!n) return;
    if (n.isMesh && n.material) {
      const patchMat = (m) => {
        if (!m) return;
        if (m.userData && (m.userData.materialKey === 'matte_voxel' || !m.userData.materialKey)) {
          m.userData.materialKey = semanticKey;
        }
        if (m.name === 'matte_voxel' || m.name === '') {
          m.name = semanticKey;
        }
      };
      if (Array.isArray(n.material)) n.material.forEach(patchMat);
      else patchMat(n.material);
    }
    if (Array.isArray(n.children)) n.children.forEach(visit);
  };
  visit(res.object3D || res.mesh || res.group);
  return res;
}


const __W23C_SEMANTIC_MAP = {"c9_exh_carved_compass_fountain":"stone_ashlar"};
export function upgradeHubExhibitsPart2Entry(entry, ...rest) {
  const __w23cId = typeof entry === 'string' ? entry : (entry && entry.id); const __w23cKey = __w23cId ? __W23C_SEMANTIC_MAP[__w23cId] : null;
  const __w23cRes = __w23cOrig_upgradeHubExhibitsPart2Entry(entry, ...rest);
  if (!__w23cKey) return __w23cRes;
  if (__w23cRes && typeof __w23cRes === 'object') {
    const __out = { ...__w23cRes };
    if (typeof __w23cRes.buildVisual === 'function') {
      const __origBv = __w23cRes.buildVisual.bind(__w23cRes);
      __out.buildVisual = (...args) => __w23cRemapMatte(__origBv(...args), __w23cKey);
    }
    if (typeof __w23cRes.build === 'function') {
      const __origB = __w23cRes.build.bind(__w23cRes);
      __out.build = (...args) => __w23cRemapMatte(__origB(...args), __w23cKey);
    }
    if (Array.isArray(__w23cRes.materialKeys)) {
      __out.materialKeys = __w23cRes.materialKeys.map((k) => (k === 'matte_voxel' || k === '' ? __w23cKey : k));
    }
    return Object.isFrozen(__w23cRes) ? Object.freeze(__w23cRemapMatte(__out, __w23cKey)) : __w23cRemapMatte(__out, __w23cKey);
  }
  return __w23cRes;
}
