/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/p6b_c8_war_purifying_brazier_array.js
 * Pack: pack_c8_warfront_and_calamity_setpieces
 * Standalone hard-surface micro-voxel calamity-tide prop:
 * `c8_war_purifying_brazier_array` (净界火盆阵 / Purifying Salt Brazier Array).
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - ashlar: two-tier stepped bluestone triangular ward dais and central salt-offering trough
 *  - forged_metal: three cast-iron tripod braziers, fluted fire bowls, claw legs and ward chains
 *  - brass: inlaid dais ward rings, tripod rivets and bowl handle bosses
 *  - timber: pale white camphor firewood billets and wooden salt offering scoop
 *  - plaster: heaped coarse white purifying salt crystals in bowls and central trough
 *  - emissive_glow: three-tier purifying golden-amber flames and glowing ember beds
 */

import { grid, paint, lathe, strand, relief, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_war_purifying_brazier_array';

const VS = 0.022; // 2.2cm micro-voxel -> ~2.46m W x 1.89m H x 2.46m D
const GRID_W = 116;
const GRID_H = 88;
const GRID_D = 116;
const CX = 58;
const CZ = 58;

export const spec = Object.freeze({
  id: entryId,
  name: '净界火盆阵',
  nameEn: 'Purifying Salt Brazier Array',
  lore: '三座铸铁高脚火盆按三角石座排布，盆内粗盐与白樟木燃起澄黄净火，驱散村口湿冷的灾潮紫瘴。',
  category: 'prop',
  subCategory: 'calamity_ward_brazier',
  eventTrack: 'calamity_tide',
  civilianAidActionTag: 'toss_coarse_salt_into_brazier',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze([
    'ashlar',
    'forged_metal',
    'brass',
    'timber',
    'plaster',
    'emissive_glow',
  ]),
  tags: Object.freeze(['c8', 'calamity_tide', 'purifying_brazier', 'village_ward']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subcategory: 'calamity_ward_brazier',
  functionalSlotType: 'calamity_purifying_brazier',
  socketRole: 'toss_coarse_salt_into_brazier',
  actionId: 'toss_coarse_salt_into_brazier',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_purifying_salt_trough',
      role: 'toss_coarse_salt_into_brazier',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.24 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.62, z: 0.22 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.38 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'toss_coarse_salt_into_brazier',
      kind: 'control',
      socket: 'sock_purifying_salt_trough',
      at: Object.freeze([0, 0.62, 0.22]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'brazier_ward_clue',
      kind: 'clue',
      socket: 'sock_purifying_salt_trough',
      at: Object.freeze([0, 1.32, -0.58]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function drawTripodBrazier(g, bx, yBase, bz, stemH, ironDark, ironMid, brassGold, camphorWood, saltWhite, stoneLight) {
  // Circular stone pedestal pad
  lathe(g, bx, bz, [
    [yBase, 15],
    [yBase + 3, 14],
    [yBase + 4, 13],
  ], stoneLight, 'ashlar');

  const legY0 = yBase + 4;
  const bowlY0 = legY0 + stemH;

  // 3 splayed cast-iron tripod legs with claw feet
  for (let k = 0; k < 3; k++) {
    const ang = (k * Math.PI * 2) / 3 + Math.PI / 6;
    const fx0 = bx + Math.cos(ang) * 11.5;
    const fz0 = bz + Math.sin(ang) * 11.5;
    const fx1 = bx + Math.cos(ang) * 6.2;
    const fz1 = bz + Math.sin(ang) * 6.2;
    // Claw foot block
    g.box(Math.round(fx0) - 2, legY0, Math.round(fz0) - 2, Math.round(fx0) + 2, legY0 + 3, Math.round(fz0) + 2, ironDark, 'forged_metal');
    // Splayed iron leg strut
    for (let i = 0; i <= stemH * 2; i++) {
      const t = i / (stemH * 2);
      const lx = Math.round(fx0 + (fx1 - fx0) * t);
      const ly = Math.round(legY0 + stemH * t);
      const lz = Math.round(fz0 + (fz1 - fz0) * t);
      g.box(lx - 1, ly, lz - 1, lx + 1, ly + 1, lz + 1, (i % 7 === 0 ? ironMid : ironDark), 'forged_metal');
    }
    // Brass rivet boss at mid-height
    const mx = Math.round(fx0 + (fx1 - fx0) * 0.52);
    const my = Math.round(legY0 + stemH * 0.52);
    const mz = Math.round(fz0 + (fz1 - fz0) * 0.52);
    g.box(mx - 1, my - 1, mz - 1, mx + 1, my + 1, mz + 1, brassGold, 'brass');
  }

  // Mid-height iron stabilizing ring & central pedestal shaft
  const ringY = Math.round(legY0 + stemH * 0.52);
  for (let dx = -10; dx <= 10; dx++) {
    for (let dz = -10; dz <= 10; dz++) {
      const d = Math.hypot(dx, dz);
      if (d >= 7.2 && d <= 9.2) {
        g.set(bx + dx, ringY, bz + dz, ironMid(bx + dx, ringY, bz + dz), 'forged_metal');
        g.set(bx + dx, ringY + 1, bz + dz, ironDark(bx + dx, ringY + 1, bz + dz), 'forged_metal');
      }
    }
  }
  lathe(g, bx, bz, [
    [legY0, 3.5],
    [legY0 + Math.floor(stemH * 0.5), 2.8],
    [legY0 + stemH, 4.2],
  ], ironDark, 'forged_metal');

  // Fluted cast-iron fire bowl
  lathe(g, bx, bz, [
    [bowlY0, 6.5],
    [bowlY0 + 3, 10.5],
    [bowlY0 + 7, 13.8],
    [bowlY0 + 11, 15.2],
    [bowlY0 + 13, 16.0],
    [bowlY0 + 14, 14.8],
  ], ironDark, 'forged_metal');

  // Hollow interior of bowl & ornamental rim flutes + brass ring handles
  for (let dy = 6; dy <= 14; dy++) {
    const innerR = 7.0 + (dy - 6) * 0.72;
    for (let dx = -14; dx <= 14; dx++) {
      for (let dz = -14; dz <= 14; dz++) {
        if (dx * dx + dz * dz <= innerR * innerR) {
          g.clear(bx + dx, bowlY0 + dy, bz + dz);
        }
      }
    }
  }
  // Rim brass bosses
  for (let k = 0; k < 4; k++) {
    const ang = (k * Math.PI) / 2;
    const hx = Math.round(bx + Math.cos(ang) * 15.5);
    const hz = Math.round(bz + Math.sin(ang) * 15.5);
    g.box(hx - 1, bowlY0 + 9, hz - 1, hx + 1, bowlY0 + 12, hz + 1, brassGold, 'brass');
  }

  // White camphor firewood billets crisscrossed inside the bowl
  const fuelY = bowlY0 + 10;
  g.box(bx - 10, fuelY, bz - 2, bx + 10, fuelY + 3, bz + 2, camphorWood, 'timber');
  g.box(bx - 2, fuelY + 1, bz - 10, bx + 2, fuelY + 4, bz + 10, camphorWood, 'timber');

  // Coarse white salt crystal mounds around the camphor wood
  for (let dx = -10; dx <= 10; dx++) {
    for (let dz = -10; dz <= 10; dz++) {
      const d = Math.hypot(dx, dz);
      if (d <= 10.5 && d >= 4.5) {
        const h = Math.max(1, Math.round(4.5 - (d - 4.5) * 0.65));
        for (let dy = 0; dy < h; dy++) {
          g.set(bx + dx, fuelY + 2 + dy, bz + dz, saltWhite(bx + dx, fuelY + 2 + dy, bz + dz), 'plaster');
        }
      }
    }
  }

  // Sculpted 3-tier purifying golden-amber flame
  const flameY0 = fuelY + 3;
  const flameH = 22;
  for (let dy = 0; dy <= flameH; dy++) {
    const t = dy / flameH;
    const baseR = (1.0 - t * 0.88) * 8.2;
    const swayX = Math.sin(dy * 0.35 + bx * 0.1) * 1.4 * t;
    const swayZ = Math.cos(dy * 0.31 + bz * 0.1) * 1.4 * t;
    const rCeil = Math.ceil(baseR + 1);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const d = Math.hypot(dx - swayX, dz - swayZ);
        if (d <= baseR) {
          let hex = 0xe85d04; // deep amber outer tongue
          if (d <= baseR * 0.66 && t < 0.82) hex = 0xff9f1c; // bright golden mid
          if (d <= baseR * 0.36 && t < 0.58) hex = 0xffe66d; // luminous purifying core
          g.set(bx + dx, flameY0 + dy, bz + dz, hex, 'emissive_glow');
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const stoneDark = paint('ashlar', 0x3e434d);
  const stoneMid = paint('ashlar', 0x545b68);
  const stoneLight = paint('ashlar', 0x6f7787);
  const ironDark = paint('metal', 0x2f3640);
  const ironMid = paint('metal', 0x46505e);
  const brassGold = paint('metal', 0xcfa044);
  const camphorWood = paint('timber', 0xc4b59d);
  const scoopWood = paint('timber', 0x7c5432);
  const saltWhite = paint('plaster', 0xebeff2);

  // =========================================================================
  // 1. TWO-TIER STEPPED HEXAGONAL BLUESTONE WARD DAIS (y = 0..10)
  // =========================================================================
  for (let x = 4; x < GRID_W - 4; x++) {
    for (let z = 4; z < GRID_D - 4; z++) {
      const dx = Math.abs(x - CX);
      const dz = Math.abs(z - CZ);
      const oct = Math.max(dx, dz, (dx + dz) * 0.72);
      if (oct <= 52) {
        for (let y = 0; y <= 4; y++) {
          g.set(x, y, z, (y === 4 ? stoneMid : stoneDark)(x, y, z), 'ashlar');
        }
      }
      if (oct <= 45) {
        for (let y = 5; y <= 9; y++) {
          const isBrassRing = y === 9 && oct >= 41.5 && oct <= 43.2;
          g.set(x, y, z, (isBrassRing ? brassGold : (y === 9 ? stoneLight : stoneMid))(x, y, z), isBrassRing ? 'brass' : 'ashlar');
        }
      }
    }
  }

  // =========================================================================
  // 2. CENTRAL STONE SALT-OFFERING TROUGH & WOODEN SCOOP (y = 10..25)
  // =========================================================================
  g.box(CX - 11, 10, CZ - 9, CX + 11, 19, CZ + 9, stoneMid, 'ashlar');
  g.box(CX - 12, 18, CZ - 10, CX + 12, 20, CZ + 10, stoneLight, 'ashlar');
  g.clearBox(CX - 9, 14, CZ - 7, CX + 9, 21, CZ + 7);
  // Heaped coarse white purifying salt mound inside trough
  for (let dx = -8; dx <= 8; dx++) {
    for (let dz = -6; dz <= 6; dz++) {
      const d = Math.hypot(dx / 8.5, dz / 6.5);
      if (d <= 1.0) {
        const h = Math.round(7 * (1 - d * d));
        for (let y = 14; y <= 18 + h; y++) {
          g.set(CX + dx, y, CZ + dz, saltWhite(CX + dx, y, CZ + dz), 'plaster');
        }
      }
    }
  }
  // Wooden salt offering scoop resting on the salt mound
  g.box(CX + 2, 22, CZ + 1, CX + 14, 24, CZ + 3, scoopWood, 'timber');
  g.box(CX - 2, 21, CZ, CX + 3, 24, CZ + 4, scoopWood, 'timber');
  for (let i = 0; i < 2; i++) {
    strand(g, [
      [CX - 10 + i, 12 + i, CZ + 9 + i],
      [CX + 10 - i, 12 + i, CZ + 9 + i],
      [CX + 10 - i, 14 - i, CZ + 9 + i],
      [CX - 10 + i, 14 - i, CZ + 9 + i],
      [CX - 10 + i, 12 + i, CZ + 9 + i],
    ], brassGold, 0, 'brass');
  }

  // =========================================================================
  // 3. THREE CAST-IRON TRIPOD PURIFYING BRAZIERS IN EQUILATERAL TRIANGLE
  // =========================================================================
  const pRear = [CX, 10, CZ - 30, 34];       // Taller rear hero brazier
  const pLeft = [CX - 28, 10, CZ + 22, 27];  // Front-left brazier
  const pRight = [CX + 28, 10, CZ + 22, 27]; // Front-right brazier

  for (const [bx, by, bz, sh] of [pRear, pLeft, pRight]) {
    drawTripodBrazier(g, bx, by, bz, sh, ironDark, ironMid, brassGold, camphorWood, saltWhite, stoneLight);
  }

  // Hanging forged-iron ward chains linking the three braziers
  strand(g, [[pLeft[0] + 6, 30, pLeft[2] - 8], [Math.round((pLeft[0] + pRear[0]) * 0.5), 25, Math.round((pLeft[2] + pRear[2]) * 0.5)], [pRear[0] - 8, 34, pRear[2] + 8]], ironMid, 1, 'forged_metal');
  strand(g, [[pRight[0] - 6, 30, pRight[2] - 8], [Math.round((pRight[0] + pRear[0]) * 0.5), 25, Math.round((pRight[2] + pRear[2]) * 0.5)], [pRear[0] + 8, 34, pRear[2] + 8]], ironMid, 1, 'forged_metal');
  strand(g, [[pLeft[0] + 10, 28, pLeft[2] + 2], [CX, 22, pLeft[2] + 2], [pRight[0] - 10, 28, pRight[2] + 2]], ironMid, 1, 'forged_metal');

  g.pruneFloatingVoxels?.({ policy: 'ground' });
  effectiveCtx?.inspectGrid?.(g, 'root');

  const handle = finish(targetId, g, effectiveCtx, {
    spec,
    propMeta,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    groundOffsetY: 0,
  });
  handle.spec = spec;
  handle.propMeta = propMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;
  return handle;
}

export const buildVisual = build;
export default build;
