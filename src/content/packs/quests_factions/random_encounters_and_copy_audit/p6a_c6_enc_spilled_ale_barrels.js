/**
 * @file src/content/packs/quests_factions/random_encounters_and_copy_audit/p6a_c6_enc_spilled_ale_barrels.js
 * Phase 6 (Wave P6A01) Pure-Deterministic Hard-Surface Voxel Prop:
 * `c6_enc_spilled_ale_barrels` - 倾倒麦酒桶堆 (Spilled Caravan Ale Barrels).
 * Pack: `pack_c6_random_encounters_and_copy_audit`.
 *
 * Pure deterministic hard-voxel roadside encounter prop. Zero `three` imports, zero static blue water voxels,
 * zero top-level build calls.
 * Semantic materials aligned with `docs/architecture_research/semantic_material_table.json`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_enc_spilled_ale_barrels';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '倾倒麦酒桶堆',
  nameEn: 'Spilled Caravan Ale Barrels',
  lore: '商队翻车遗落的橡木麦酒桶与补给木箱堆，两只完整铁箍酒桶立于碎裂垫木上，一侧倾倒破裂的酒桶滚出桶盖、铁箍、木塞与散落桶板，旁堆干草捆与麻绳。',
  category: 'prop',
  pack: 'pack_c6_random_encounters_and_copy_audit',
  functionalSlotType: 'encounter_prop',
  interactionPurpose: 'salvage_spilled_caravan_ale_barrels',
  tags: Object.freeze(['quests_factions', 'random_encounter', 'ale_barrels', 'caravan', 'prop', 'c6', 'phase6']),
});

const VS = 0.02; // 20mm fine hard-surface prop resolution
const GRID_W = 112; // 2.24m
const GRID_H = 72; // 1.44m
const GRID_D = 96; // 1.92m

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"inspect_barrels","kind":"clue","socket":"sock_barrels_salvage","at":[0,0.55,0.85]}),
    Object.freeze({"id":"tap_spigot","kind":"control","socket":"sock_barrels_salvage","at":[-0.42,0.44,0.36]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  assetId: entryId,
  category: 'prop',
  placement: 'outdoor_ground',
  footprint: Object.freeze({ widthM: 2.0, depthM: 1.7, heightM: 1.2 }),
  semanticMaterialCategory: 'timber_oak_barrel_stave',
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_barrels_salvage","role":"salvage","approachLocal":{"position":{"x":0,"y":0,"z":1.3}},"contactLocal":{"position":{"x":0,"y":0,"z":1.05}},"exitLocal":{"position":{"x":0,"y":0,"z":1.4}}}),
  ]),
});

function stampUprightBarrel(g, cx, y0, cz, height, maxR, oak, oakDark, iron, brass, cork) {
  for (let dy = 0; dy < height; dy += 1) {
    const t = dy / Math.max(1, height - 1);
    const bulge = Math.sin(t * Math.PI);
    const r = maxR - 2 + Math.round(bulge * 2.4);
    const isHoop = dy === 3 || dy === 4 || dy === 11 || dy === 12 || dy === height - 13 || dy === height - 12 || dy === height - 5 || dy === height - 4;
    const isHead = dy === 1 || dy === height - 2;
    const isRim = dy === 0 || dy === height - 1;
    for (let dx = -r; dx <= r; dx += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist > r + 0.25) continue;
        if (isRim && dist < r - 1.5) continue;
        if (!isHead && !isRim && dist < r - 2.1) continue;
        if (isHoop && dist >= r - 1.0) {
          g.set(cx + dx, y0 + dy, cz + dz, iron, 'forged_metal');
        } else if (isHead) {
          g.set(cx + dx, y0 + dy, cz + dz, oakDark, 'timber');
        } else {
          const staveSeam = Math.abs(Math.sin(Math.atan2(dz, dx) * 8)) < 0.08;
          g.set(cx + dx, y0 + dy, cz + dz, staveSeam ? oakDark : oak, 'timber');
        }
      }
    }
  }
  // Top cork bung & front brass spigot tap
  g.box(cx + 3, y0 + height - 2, cz - 1, cx + 5, y0 + height - 1, cz + 1, cork, 'endgrain');
  g.box(cx - 1, y0 + 10, cz + maxR - 1, cx + 1, y0 + 12, cz + maxR + 4, brass, 'forged_metal');
  g.box(cx, y0 + 8, cz + maxR + 3, cx, y0 + 11, cz + maxR + 4, brass, 'forged_metal');
}

function stampFallenBrokenBarrel(g, x0, cy, cz, length, maxR, oak, oakDark, iron) {
  for (let dx = 0; dx < length; dx += 1) {
    const t = dx / Math.max(1, length - 1);
    const bulge = Math.sin(t * Math.PI);
    const r = maxR - 2 + Math.round(bulge * 2.2);
    const isHoop = dx === 3 || dx === 4 || dx === 11 || dx === 12 || dx === length - 13 || dx === length - 12 || dx === length - 5 || dx === length - 4;
    const isRearHead = dx === 1;
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        const dist = Math.hypot(dy, dz);
        if (dist > r + 0.25) continue;
        // Broken open front end & cracked top staves near dx > length - 12
        if (dx > length - 11 && dy > 2 && dz > -3) continue;
        if (!isRearHead && dist < r - 2.2) continue;
        const wy = cy + dy;
        if (wy < 2) continue;
        if (isHoop && dist >= r - 1.0) {
          g.set(x0 + dx, wy, cz + dz, iron, 'forged_metal');
        } else if (isRearHead) {
          g.set(x0 + dx, wy, cz + dz, oakDark, 'timber');
        } else {
          const staveSeam = Math.abs(Math.sin(Math.atan2(dz, dy) * 8)) < 0.08;
          g.set(x0 + dx, wy, cz + dz, staveSeam ? oakDark : oak, 'timber');
        }
      }
    }
  }
}

function buildSpilledAleBarrelsGrid(isHighDetail) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Semantic material palette aligned with docs/architecture_research/semantic_material_table.json
  // 1-voxel (0.02m) paint() sampling; zero static blue liquid/water voxels
  const roadCobble = isHighDetail ? paint('ashlar', 0x635c54) : shadeColorHex(0x635c54, 1.0); // stone_road_cobble
  const oakBarrel = isHighDetail ? paint('timber', 0x7d5432) : shadeColorHex(0x7d5432, 1.0); // timber_oak_barrel_stave
  const oakDark = isHighDetail ? paint('timber', 0x4f331d) : shadeColorHex(0x4f331d, 1.0); // timber_oak_dark_damp
  const pineCrate = isHighDetail ? paint('timber', 0xa3784a) : shadeColorHex(0xa3784a, 1.0); // timber_crate_pine
  const ironHoop = isHighDetail ? paint('metal', 0x2f343a) : shadeColorHex(0x2f343a, 1.0); // metal_iron_hoop
  const brassTap = isHighDetail ? paint('metal', 0xc8983c) : shadeColorHex(0xc8983c, 1.0); // metal_brass_spigot
  const strawGold = isHighDetail ? paint('thatch', 0xbda058) : shadeColorHex(0xbda058, 1.0); // thatch_straw_bundle
  const corkWood = isHighDetail ? paint('endgrain', 0xb58d63) : shadeColorHex(0xb58d63, 1.0); // timber_cork_stop

  // 1. Grounded roadside stone apron & broken wooden wagon skid pallet (flush on y = 0)
  g.box(10, 0, 12, 101, 1, 84, roadCobble, 'ashlar');
  // Splintered pallet runners & deck slats
  for (const rz of [20, 38, 56]) {
    g.box(16, 2, rz, 68, 4, rz + 3, oakDark, 'timber');
  }
  for (let sx = 18; sx <= 64; sx += 7) {
    g.box(sx, 5, 18, sx + 4, 6, 62, pineCrate, 'timber');
  }

  // 2. Two upright full oak ale barrels on the skid pallet
  stampUprightBarrel(g, 32, 7, 36, 44, 15, oakBarrel, oakDark, ironHoop, brassTap, corkWood);
  stampUprightBarrel(g, 56, 7, 30, 40, 13, oakBarrel, oakDark, ironHoop, brassTap, corkWood);

  // 3. Fallen, cracked & burst-open dry ale barrel resting on its side (East-South side)
  stampFallenBrokenBarrel(g, 52, 16, 64, 42, 14, oakBarrel, oakDark, ironHoop);
  // Wooden chock wedges stabilizing the fallen barrel on the ground
  g.box(62, 2, 48, 70, 5, 52, oakDark, 'timber');
  g.box(64, 2, 76, 72, 5, 80, oakDark, 'timber');

  // 4. Popped-out circular barrel head disc, loose iron hoop, scattered oak staves & cork bungs (dry solid debris only)
  // Popped barrel head resting flat on cobbles near broken barrel mouth
  for (let dx = -10; dx <= 10; dx += 1) {
    for (let dz = -10; dz <= 10; dz += 1) {
      if (Math.hypot(dx, dz) <= 9.6) {
        g.set(96 + dx, 2, 50 + dz, oakDark, 'timber');
        g.set(96 + dx, 3, 50 + dz, oakBarrel, 'timber');
      }
    }
  }
  // Loose detached forged-iron barrel hoop ring lying on cobbles
  for (let dx = -12; dx <= 12; dx += 1) {
    for (let dz = -12; dz <= 12; dz += 1) {
      const d = Math.hypot(dx, dz);
      if (d >= 10.2 && d <= 12.0) {
        g.set(34 + dx, 2, 72 + dz, ironHoop, 'forged_metal');
        g.set(34 + dx, 3, 72 + dz, ironHoop, 'forged_metal');
      }
    }
  }
  // Scattered splintered oak barrel staves & cork bungs
  g.box(16, 2, 66, 36, 3, 69, oakBarrel, 'timber');
  g.box(22, 2, 75, 44, 3, 78, oakDark, 'timber');
  g.box(78, 2, 24, 96, 3, 27, oakBarrel, 'timber');
  g.box(88, 2, 68, 92, 4, 71, corkWood, 'endgrain');
  g.box(46, 2, 64, 49, 4, 67, corkWood, 'endgrain');

  // 5. Cracked merchant pine supply crate & tied golden straw cushion bundle (North-East)
  g.box(74, 2, 14, 98, 22, 36, pineCrate, 'timber');
  g.clearBox(77, 5, 17, 95, 22, 33);
  // Corner framing battens & iron straps on crate
  for (const [cx, cz] of [[74, 14], [96, 14], [74, 34], [96, 34]]) {
    g.box(cx, 2, cz, cx + 2, 22, cz + 2, oakDark, 'timber');
  }
  g.box(74, 2, 14, 98, 4, 36, oakDark, 'timber');
  g.box(74, 20, 14, 98, 22, 36, oakDark, 'timber');
  g.box(74, 11, 14, 98, 12, 36, ironHoop, 'forged_metal');
  // Crooked half-open crate lid resting on top
  g.box(72, 23, 18, 96, 24, 34, pineCrate, 'timber');
  // Straw packing bundle tucked inside crate and spilled beside barrels
  g.box(78, 5, 18, 94, 16, 32, strawGold, 'thatch');
  g.box(14, 2, 42, 26, 10, 56, strawGold, 'thatch');
  g.box(14, 5, 47, 26, 6, 49, oakDark, 'fabric'); // twine band

  // 6. Small brass tavern tankard sitting atop the upright barrel
  g.box(52, 47, 26, 58, 55, 32, brassTap, 'forged_metal');
  g.clearBox(54, 49, 28, 56, 55, 30);
  g.box(58, 49, 28, 60, 53, 30, brassTap, 'forged_metal');

  return g;
}

export function buildSpilledAleBarrels(id = entryId, ctx = {}) {
  const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const lodLevel = rawCtx.lodLevel ?? rawCtx.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const effectiveCtx = { ...rawCtx, lodLevel };

  const g = buildSpilledAleBarrelsGrid(isHighDetail);
  effectiveCtx?.inspectGrid?.(g, 'root');

  return finish(resolvedId, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.22,
    groundOffsetY: 0,
    furnishingMeta,
    atomicSpec,
  });
}

export const build = buildSpilledAleBarrels;
export const buildVisual = buildSpilledAleBarrels;
export default buildSpilledAleBarrels;

export const fluidContainers = Object.freeze([
  Object.freeze({
    "id": "c6_enc_spilled_ale_barrels_vessel",
    "kind": "ale_vessel",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 240,
    "floorY": 0.202,
    "rimY": 0.952,
    "innerBoundsM": {
      "min": [
        -0.691,
        0.202,
        -0.526
      ],
      "max": [
        0.691,
        0.952,
        0.526
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.952,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.447
    },
    "pourPort": {
      "localPos": [
        0.622,
        0.952,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.184
    }
  }),
]);
