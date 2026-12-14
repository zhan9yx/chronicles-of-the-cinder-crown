/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/rareCropsAndOrchardsCatalog.js
 * 12 three-stage rare mutant crops and heirloom orchard trees (category: 'flora',
 * baseClass: 'BiomeAndLandformBase') resculpted with VoxelCraftKernel organic primitives
 * (`sculptTaperedSpine`, `sculptLayeredCanopy`, `sculptThinMembrane`) and 26-neighbor Baked AO.
 */

import {
  RareHarvestVoxelVolume,
  SHARED_RARE_HARVEST_MATERIALS,
  lerpColorHex,
  normalizeGrowthStage,
  shadeColorHex,
} from './rareHarvestVoxelMesher.js';

function makeThreeStages(cfg) {
  return Object.freeze([
    Object.freeze({
      stageId: 'seedling',
      labelZh: '幼苗期',
      daysToReach: cfg.days[0],
      heightMeters: cfg.heights[0],
      primaryFoliageHex: cfg.sproutHex,
      accentFlowerOrFruitHex: cfg.leafHex,
      yieldMin: 0,
      yieldMax: 0,
    }),
    Object.freeze({
      stageId: 'flowering',
      labelZh: '扬花期',
      daysToReach: cfg.days[1],
      heightMeters: cfg.heights[1],
      primaryFoliageHex: cfg.leafHex,
      accentFlowerOrFruitHex: cfg.flowerHex,
      yieldMin: 0,
      yieldMax: 0,
    }),
    Object.freeze({
      stageId: 'fruiting',
      labelZh: '熟果期',
      daysToReach: cfg.days[2],
      heightMeters: cfg.heights[2],
      primaryFoliageHex: cfg.leafDeepHex,
      accentFlowerOrFruitHex: cfg.fruitHex,
      yieldMin: cfg.yieldRange[0],
      yieldMax: cfg.yieldRange[1],
    }),
  ]);
}

function stampCultivatedPlotBase(vol, p) {
  const maxX = vol.sx - 1;
  const maxZ = vol.sz - 1;
  const stoneDeep = shadeColorHex(p.curbStone, 0.78, -0.2);

  // Clean dressed-stone curb perimeter (`y = 0..2`)
  vol.stampBox(1, 0, 1, maxX - 1, 1, maxZ - 1, stoneDeep);
  vol.stampBox(1, 2, 1, maxX - 1, 2, 1, p.curbStone);
  vol.stampBox(1, 2, maxZ - 1, maxX - 1, 2, maxZ - 1, p.curbStone);
  vol.stampBox(1, 2, 2, 1, 2, maxZ - 2, p.curbStone);
  vol.stampBox(maxX - 1, 2, 2, maxX - 1, 2, maxZ - 2, p.curbStone);

  // Moss cushions on damp stone corners
  vol.stampBox(1, 2, 1, 2, 2, 2, p.curbMoss);
  vol.stampBox(maxX - 2, 2, maxZ - 2, maxX - 1, 2, maxZ - 1, p.curbMoss);

  // Subsoil + fertile loam bed + mineral mulch strip (`y = 0..2`)
  vol.stampBox(2, 0, 2, maxX - 2, 1, maxZ - 2, p.soilDark);
  vol.stampBox(2, 2, 2, maxX - 2, 2, maxZ - 2, p.soilLoam);
  vol.stampBox(3, 2, 3, 5, 2, maxZ - 3, p.mulchFleck);

  // Corner wooden nursery tag stake + painted plaque + color dot
  vol.stampBox(maxX - 3, 2, 2, maxX - 3, 6, 2, p.stakeWood);
  vol.stampBox(maxX - 4, 5, 2, maxX - 2, 6, 2, p.tagPlaque);
  vol.set(maxX - 3, 6, 2, p.flowerCore);
  vol.set(2, 2, maxZ - 3, p.flowerPetal);
}

function sculptGilledMushroomCap(vol, cx, yBase, cz, rx, rz, capH, gillHex, capMainHex, capSpotHex) {
  // Clean orthogonal + diagonal radial gill ribs under cap (`y = yBase`)
  vol.box(cx - Math.floor(rx) + 1, yBase, cz, cx + Math.floor(rx) - 1, yBase, cz, gillHex);
  vol.box(cx, yBase, cz - Math.floor(rz) + 1, cx, yBase, cz + Math.floor(rz) - 1, gillHex);
  // Smooth height-graded cap dome (`y = yBase + 1 .. yBase + capH`)
  vol.stampEllipsoid(cx, yBase + 1, cz, rx, capH, rz, (_x, y) => {
    if (y <= yBase) return gillHex;
    if (y >= yBase + capH) return capSpotHex;
    return capMainHex;
  });
}

export function sculptRareCropOrOrchard(spec, rawStage = 'fruiting') {
  const stage = normalizeGrowthStage(rawStage);
  const p = spec.palette;
  const matKeys = SHARED_RARE_HARVEST_MATERIALS.flora;
  const vol = new RareHarvestVoxelVolume(
    spec.grid.sx,
    spec.grid.sy,
    spec.grid.sz,
    spec.voxelSizeMeters,
    matKeys
  );
  const cx = vol.cx;
  const cz = vol.cz;

  stampCultivatedPlotBase(vol, p);

  const arch = spec.sculptArchetype;
  const isSunflower = spec.id === 'c9_har_gilded_sunflower_crown';

  if (arch === 'crystal_grain_terrace') {
    const stalks = [
      [-3, -2, -1, 0],
      [1, -2, 1, -1],
      [-2, 2, -1, 1],
      [2, 2, 1, 1],
    ];
    const topY = stage === 'seedling' ? 7 : stage === 'flowering' ? 12 : 16;

    for (let i = 0; i < stalks.length; i += 1) {
      const [bx, bz, lx, lz] = stalks[i];
      const sx = cx + bx;
      const sz = cz + bz;
      const midY = Math.floor((2 + topY) * 0.55);
      const tipX = sx + (stage === 'fruiting' ? lx : 0);
      const tipZ = sz + (stage === 'fruiting' ? lz : 0);

      vol.stampSpine(
        [
          { x: sx, y: 2, z: sz, r: 1.0, color: p.stemBase },
          { x: sx, y: midY, z: sz, r: 0.9, color: p.leafMain },
          { x: tipX, y: topY, z: tipZ, r: 0.85, color: stage === 'seedling' ? p.leafSprout : p.leafMain },
        ],
        { stepsPerSeg: 7 }
      );

      const dir = i % 2 === 0 ? -1 : 1;
      vol.stampMembrane(
        { x: sx, y: midY, z: sz },
        { x: sx + dir * 2, y: midY + 1, z: sz + 1 },
        { x: sx + dir * 2, y: midY - 1, z: sz },
        { color: p.leafMain, edgeColor: p.leafSprout, thickness: 2, steps: 6 }
      );

      if (stage === 'seedling') {
        vol.set(tipX, topY + 1, tipZ, p.fruitHighlight);
      } else if (stage === 'flowering') {
        if (isSunflower) {
          vol.stampEllipsoid(tipX, topY + 1, tipZ + 1, 1.8, 1.8, 1.0, p.flowerPetal);
          vol.set(tipX, topY + 1, tipZ + 2, p.flowerCore);
        } else {
          vol.stampBox(tipX, topY, tipZ, tipX + lx, topY + 2, tipZ, p.flowerPetal);
          vol.set(tipX, topY + 2, tipZ, p.flowerCore);
        }
      } else if (isSunflower) {
        vol.stampEllipsoid(tipX, topY + 1, tipZ + 1, 2.2, 2.2, 1.1, p.flowerPetal);
        vol.stampBox(tipX - 1, topY, tipZ + 2, tipX + 1, topY + 2, tipZ + 2, p.fruitMain);
        vol.set(tipX, topY + 1, tipZ + 2, p.fruitHighlight);
      } else {
        // Drooping crystal-grain panicle arch (`星霜晶穗稻`)
        vol.stampSpine(
          [
            { x: tipX, y: topY, z: tipZ, r: 1.0, color: p.fruitMain },
            { x: tipX + lx, y: topY + 1, z: tipZ + 1, r: 1.0, color: p.fruitHighlight },
            { x: tipX + lx * 2, y: topY - 1, z: tipZ + 1, r: 0.85, color: p.flowerPetal },
          ],
          { stepsPerSeg: 6 }
        );
      }
    }
  } else if (arch === 'trellis_vine_crop') {
    const postTop = stage === 'seedling' ? 9 : stage === 'flowering' ? 14 : 16;
    vol.stampBox(3, 2, cz, 4, postTop, cz, p.stemBase);
    vol.stampBox(vol.sx - 5, 2, cz, vol.sx - 4, postTop, cz, p.stemBase);
    vol.stampBox(3, postTop, cz - 1, vol.sx - 4, postTop, cz + 1, p.stakeWood);

    // Climbing vine trunk via sculptTaperedSpine
    vol.stampSpine(
      [
        { x: 5, y: 2, z: cz, r: 1.0, color: p.stemBase },
        { x: 5, y: Math.floor(postTop * 0.65), z: cz + 1, r: 0.95, color: p.stemBase },
        { x: cx, y: postTop, z: cz, r: 0.9, color: p.leafMain },
      ],
      { stepsPerSeg: 8 }
    );

    if (stage === 'seedling') {
      vol.stampMembrane(
        { x: 5, y: 5, z: cz },
        { x: 8, y: 7, z: cz + 2 },
        { x: 7, y: 4, z: cz + 1 },
        { color: p.leafSprout, edgeColor: p.leafMain, thickness: 2, steps: 6 }
      );
      vol.set(cx, postTop + 1, cz, p.fruitHighlight);
    } else if (stage === 'flowering') {
      vol.stampCanopy(cx, postTop, cz, 4.8, 2.2, 3.0, {
        baseColor: p.leafMain,
        highlightColor: p.leafSprout,
        accentColor: p.flowerPetal,
        clusters: 4,
        seed: 31,
      });
      vol.stampBox(cx - 2, postTop - 3, cz + 1, cx - 1, postTop - 1, cz + 1, p.flowerPetal);
      vol.stampBox(cx + 1, postTop - 3, cz - 1, cx + 2, postTop - 1, cz - 1, p.flowerCore);
    } else {
      vol.stampCanopy(cx, postTop + 1, cz, 5.4, 2.5, 3.4, {
        baseColor: p.leafMain,
        highlightColor: p.leafSprout,
        accentColor: p.flowerPetal,
        clusters: 5,
        seed: 47,
      });
      // Hanging grape clusters / vanilla pod bundles
      for (const [gx, gz] of [
        [cx - 3, cz + 1],
        [cx + 1, cz - 1],
        [cx + 3, cz + 1],
      ]) {
        vol.stampSpine(
          [
            { x: gx, y: postTop - 1, z: gz, r: 1.35, color: p.fruitMain },
            { x: gx, y: postTop - 4, z: gz, r: 1.0, color: p.fruitHighlight },
          ],
          { stepsPerSeg: 6 }
        );
      }
    }
  } else if (arch === 'cloud_tea_terrace') {
    const crownY = stage === 'seedling' ? 6 : stage === 'flowering' ? 11 : 14;
    vol.stampSpine(
      [
        { x: cx, y: 2, z: cz, r: 1.4, color: p.stemBase },
        { x: cx - 1, y: crownY - 2, z: cz, r: 1.1, color: p.stemBase },
      ],
      { stepsPerSeg: 6 }
    );
    if (stage === 'seedling') {
      vol.stampCanopy(cx, 6, cz, 3.4, 2.0, 2.8, {
        baseColor: p.leafMain,
        highlightColor: p.leafSprout,
        clusters: 4,
        seed: 19,
      });
      vol.set(cx, 8, cz, p.fruitHighlight);
    } else if (stage === 'flowering') {
      vol.stampCanopy(cx, 8, cz, 4.8, 2.2, 3.8, {
        baseColor: p.leafMain,
        highlightColor: p.leafSprout,
        accentColor: p.flowerPetal,
        clusters: 4,
        seed: 23,
      });
      vol.stampCanopy(cx, 11, cz, 3.4, 1.8, 2.8, {
        baseColor: p.leafSprout,
        highlightColor: p.flowerPetal,
        clusters: 4,
        seed: 29,
      });
    } else {
      vol.stampCanopy(cx, 8, cz, 5.4, 2.4, 4.2, {
        baseColor: p.leafMain,
        highlightColor: p.leafSprout,
        accentColor: p.fruitMain,
        clusters: 5,
        seed: 37,
      });
      vol.stampCanopy(cx, 13, cz, 4.0, 2.2, 3.2, {
        baseColor: p.leafSprout,
        highlightColor: p.fruitHighlight,
        accentColor: p.flowerPetal,
        clusters: 4,
        seed: 41,
      });
    }
  } else if (arch === 'luminescent_fungus_cluster') {
    // Mossy nurse-log grounded on soil bed
    vol.stampSpine(
      [
        { x: 3, y: 3, z: cz, r: 1.6, color: p.stemBase },
        { x: vol.sx - 4, y: 3, z: cz, r: 1.5, color: p.stemBase },
      ],
      { stepsPerSeg: 8 }
    );

    if (stage === 'seedling') {
      vol.stampSpine(
        [
          { x: cx - 1, y: 3, z: cz, r: 1.1, color: p.leafSprout },
          { x: cx - 2, y: 6, z: cz, r: 1.0, color: p.leafSprout },
        ],
        { stepsPerSeg: 5 }
      );
      sculptGilledMushroomCap(vol, cx - 2, 6, cz, 2.2, 2.0, 1.8, p.flowerPetal, p.fruitMain, p.fruitHighlight);
    } else if (stage === 'flowering') {
      vol.stampSpine(
        [
          { x: cx - 2, y: 3, z: cz, r: 1.2, color: p.leafSprout },
          { x: cx - 3, y: 9, z: cz, r: 1.0, color: p.leafSprout },
        ],
        { stepsPerSeg: 6 }
      );
      sculptGilledMushroomCap(vol, cx - 3, 9, cz, 3.2, 3.0, 2.2, p.flowerPetal, p.leafMain, p.flowerCore);
      vol.stampSpine(
        [
          { x: cx + 2, y: 3, z: cz, r: 1.0, color: p.leafSprout },
          { x: cx + 2, y: 7, z: cz + 1, r: 0.95, color: p.leafSprout },
        ],
        { stepsPerSeg: 5 }
      );
      sculptGilledMushroomCap(vol, cx + 2, 7, cz + 1, 2.4, 2.2, 1.8, p.flowerPetal, p.fruitMain, p.fruitHighlight);
    } else {
      vol.stampSpine(
        [
          { x: cx - 2, y: 3, z: cz, r: 1.35, color: p.leafSprout },
          { x: cx - 3, y: 12, z: cz - 1, r: 1.05, color: p.flowerPetal },
        ],
        { stepsPerSeg: 7 }
      );
      sculptGilledMushroomCap(vol, cx - 3, 12, cz - 1, 4.0, 3.8, 2.6, p.fruitHighlight, p.fruitMain, p.flowerPetal);

      vol.stampSpine(
        [
          { x: cx + 2, y: 3, z: cz, r: 1.15, color: p.leafSprout },
          { x: cx + 3, y: 9, z: cz + 1, r: 1.0, color: p.leafSprout },
        ],
        { stepsPerSeg: 6 }
      );
      sculptGilledMushroomCap(vol, cx + 3, 9, cz + 1, 3.0, 2.8, 2.2, p.fruitHighlight, p.leafMain, p.flowerCore);
    }
  } else if (arch === 'bush_fruit_ridge') {
    const topY = stage === 'seedling' ? 6 : stage === 'flowering' ? 10 : 13;
    vol.stampSpine(
      [
        { x: cx, y: 2, z: cz, r: 1.3, color: p.stemBase },
        { x: cx, y: topY - 1, z: cz, r: 1.0, color: p.stemBase },
      ],
      { stepsPerSeg: 6 }
    );
    if (stage === 'seedling') {
      vol.stampCanopy(cx, 6, cz, 3.2, 2.0, 2.8, {
        baseColor: p.leafSprout,
        highlightColor: p.leafMain,
        clusters: 4,
        seed: 13,
      });
      vol.set(cx, 8, cz, p.fruitMain);
    } else if (stage === 'flowering') {
      vol.stampCanopy(cx, 9, cz, 4.8, 2.6, 4.0, {
        baseColor: p.leafMain,
        highlightColor: p.leafSprout,
        accentColor: p.flowerPetal,
        clusters: 4,
        seed: 27,
      });
      vol.stampBox(cx - 3, 9, cz + 2, cx - 2, 10, cz + 2, p.flowerPetal);
      vol.stampBox(cx + 2, 9, cz - 2, cx + 3, 10, cz - 2, p.flowerCore);
    } else {
      vol.stampCanopy(cx, 11, cz, 5.4, 3.0, 4.4, {
        baseColor: p.leafMain,
        highlightColor: p.leafSprout,
        accentColor: p.flowerPetal,
        clusters: 5,
        seed: 53,
      });
      for (const [fx, fy, fz] of [
        [cx - 3, 6, cz + 2],
        [cx + 3, 6, cz + 1],
        [cx, 7, cz - 2],
      ]) {
        vol.stampEllipsoid(fx, fy, fz, 1.8, 2.1, 1.8, (_x, y) =>
          y > fy ? p.fruitHighlight : p.fruitMain
        );
      }
    }
  } else {
    // 'gnarled_orchard_tree' (`雪线冰糖苹`, `古藤血橙树`)
    const trunkTop = stage === 'seedling' ? 8 : stage === 'flowering' ? 12 : 14;
    vol.stampSpine(
      [
        { x: cx, y: 2, z: cz, r: stage === 'seedling' ? 1.3 : 1.9, color: p.stemBase },
        { x: cx - 1, y: Math.floor(trunkTop * 0.6), z: cz + 1, r: stage === 'seedling' ? 1.1 : 1.5, color: p.stemBase },
        { x: cx, y: trunkTop + 3, z: cz, r: 1.3, color: p.stemBase },
      ],
      { stepsPerSeg: 8 }
    );

    if (stage === 'seedling') {
      vol.stampCanopy(cx, trunkTop + 2, cz, 3.4, 2.4, 3.4, {
        baseColor: p.leafMain,
        highlightColor: p.leafSprout,
        clusters: 4,
        seed: 17,
      });
      vol.set(cx, trunkTop + 4, cz, p.fruitMain);
    } else if (stage === 'flowering') {
      vol.stampCanopy(cx, trunkTop + 3, cz, 4.6, 2.8, 4.5, {
        baseColor: p.leafMain,
        highlightColor: p.flowerPetal,
        accentColor: p.flowerCore,
        clusters: 4,
        seed: 61,
      });
    } else {
      vol.stampCanopy(cx, trunkTop + 3, cz, 5.2, 3.3, 5.0, {
        baseColor: p.leafMain,
        highlightColor: p.leafSprout,
        accentColor: p.flowerPetal,
        clusters: 4,
        seed: 73,
      });
      for (const [fx, fy, fz] of [
        [cx - 4, trunkTop + 2, cz + 2],
        [cx + 4, trunkTop + 2, cz - 2],
        [cx - 2, trunkTop + 3, cz - 4],
        [cx + 2, trunkTop + 3, cz + 4],
      ]) {
        vol.stampEllipsoid(fx, fy, fz, 1.4, 1.5, 1.4, (_x, y) =>
          y > fy ? p.fruitHighlight : p.fruitMain
        );
      }
    }
  }

  return vol;
}

export const RARE_CROPS_AND_ORCHARDS_SPECS = Object.freeze([
  {
    id: 'c9_har_starfrost_crystal_rice',
    name: '星霜晶穗稻',
    nameEn: 'Starfrost Crystal Panicle Rice',
    lore: '高山冷泉梯田孕育的异变晚稻，夜露凝结时稻壳泛起细碎星芒，脱壳米粒晶莹弹牙且自带清冽甘香。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    sculptArchetype: 'crystal_grain_terrace',
    rarityTier: 3,
    familyId: 'fam_c9_mutant_grain',
    variantId: 'var_starfrost_rice',
    appearanceSignature: 'sig_c9_starfrost_crystal_panicle',
    biomeTags: ['alpine_terrace', 'cold_spring'],
    climateTags: ['cool_mist', 'frost_night'],
    cultureTags: ['neutral_astral_monastic_order', 'kingdom_morningstar'],
    voxelSizeMeters: 0.036,
    grid: { sx: 18, sy: 22, sz: 16 },
    declaredPrimitives: 44,
    declaredVertices: 2400,
    tags: ['c9', 'flora', 'rare_crop', 'rice', 'three_stage', 'slow_life'],
    palette: {
      curbStone: 0x64748b,
      curbMoss: 0x4d7c0f,
      soilDark: 0x3b2f2f,
      soilLoam: 0x524139,
      mulchFleck: 0x7dd3fc,
      stakeWood: 0x78350f,
      tagPlaque: 0xe2e8f0,
      stemBase: 0x65a30d,
      leafSprout: 0xa3e635,
      leafMain: 0x16a34a,
      flowerPetal: 0xbae6fd,
      flowerCore: 0xfef08a,
      fruitMain: 0x38bdf8,
      fruitHighlight: 0xf8fafc,
    },
    cropGrowthMeta: Object.freeze({
      seasonTags: Object.freeze(['autumn', 'winter']),
      isOrchardTree: false,
      regrowAfterHarvestDays: 0,
      stages: makeThreeStages({
        days: [3, 7, 12],
        heights: [0.35, 0.6, 0.8],
        sproutHex: 0xa3e635,
        leafHex: 0x16a34a,
        leafDeepHex: 0x65a30d,
        flowerHex: 0xbae6fd,
        fruitHex: 0x38bdf8,
        yieldRange: [3, 6],
      }),
    }),
  },
  {
    id: 'c9_har_silvermirror_moon_grape',
    name: '银镜月露葡',
    nameEn: 'Silvermirror Moondew Grapevine',
    lore: '攀附青石棚架生长的厚皮白葡萄，果粉如银镜般映照月色，破皮后涌出沁凉蜜汁与淡雅白花香气。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    sculptArchetype: 'trellis_vine_crop',
    rarityTier: 3,
    familyId: 'fam_c9_trellis_vine',
    variantId: 'var_silvermirror_grape',
    appearanceSignature: 'sig_c9_silvermirror_moon_cluster',
    biomeTags: ['limestone_slope', 'river_valley'],
    climateTags: ['clear_autumn', 'dewy_night'],
    cultureTags: ['concord_emerald_bough', 'kingdom_morningstar'],
    voxelSizeMeters: 0.036,
    grid: { sx: 18, sy: 22, sz: 16 },
    declaredPrimitives: 44,
    declaredVertices: 2400,
    tags: ['c9', 'flora', 'rare_crop', 'grape', 'trellis_vine', 'slow_life'],
    palette: {
      curbStone: 0x71717a,
      curbMoss: 0x3f6212,
      soilDark: 0x422006,
      soilLoam: 0x5c3a21,
      mulchFleck: 0xa1a1aa,
      stakeWood: 0x6b4423,
      tagPlaque: 0xfef3c7,
      stemBase: 0x4a2e16,
      leafSprout: 0x86efac,
      leafMain: 0x15803d,
      flowerPetal: 0xf1f5f9,
      flowerCore: 0xfde047,
      fruitMain: 0xcbd5e1,
      fruitHighlight: 0xf8fafc,
    },
    cropGrowthMeta: Object.freeze({
      seasonTags: Object.freeze(['summer', 'autumn']),
      isOrchardTree: false,
      regrowAfterHarvestDays: 4,
      stages: makeThreeStages({
        days: [3, 8, 13],
        heights: [0.4, 0.65, 0.75],
        sproutHex: 0x86efac,
        leafHex: 0x15803d,
        leafDeepHex: 0x166534,
        flowerHex: 0xf1f5f9,
        fruitHex: 0xcbd5e1,
        yieldRange: [4, 7],
      }),
    }),
  },
  {
    id: 'c9_har_goldvein_cloud_tea',
    name: '金脉云雾茶',
    nameEn: 'Goldvein Cloudcliff Tea Shrub',
    lore: '扎根云雾崖壁的老丛茶树，墨绿叶片嵌着天然金黄叶脉，沸水冲泡后汤色澄明且兰韵回甘绵长。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    sculptArchetype: 'cloud_tea_terrace',
    rarityTier: 4,
    familyId: 'fam_c9_heritage_tea',
    variantId: 'var_goldvein_tea',
    appearanceSignature: 'sig_c9_goldvein_tea_canopy',
    biomeTags: ['cloud_cliff', 'mist_highland'],
    climateTags: ['humid_fog', 'spring_drizzle'],
    cultureTags: ['concord_emerald_bough', 'neutral_astral_monastic_order'],
    voxelSizeMeters: 0.036,
    grid: { sx: 18, sy: 20, sz: 16 },
    declaredPrimitives: 44,
    declaredVertices: 2400,
    tags: ['c9', 'flora', 'rare_crop', 'tea_shrub', 'slow_life'],
    palette: {
      curbStone: 0x57534e,
      curbMoss: 0x365314,
      soilDark: 0x3e2723,
      soilLoam: 0x5d4037,
      mulchFleck: 0xa8a29e,
      stakeWood: 0x7c2d12,
      tagPlaque: 0xfde68a,
      stemBase: 0x451a03,
      leafSprout: 0x4ade80,
      leafMain: 0x065f46,
      flowerPetal: 0xffffff,
      flowerCore: 0xf59e0b,
      fruitMain: 0xeab308,
      fruitHighlight: 0xfef08a,
    },
    cropGrowthMeta: Object.freeze({
      seasonTags: Object.freeze(['spring', 'autumn']),
      isOrchardTree: false,
      regrowAfterHarvestDays: 3,
      stages: makeThreeStages({
        days: [4, 9, 14],
        heights: [0.3, 0.5, 0.65],
        sproutHex: 0x4ade80,
        leafHex: 0x065f46,
        leafDeepHex: 0x064e3b,
        flowerHex: 0xffffff,
        fruitHex: 0xeab308,
        yieldRange: [2, 5],
      }),
    }),
  },
  {
    id: 'c9_har_azure_nightglow_mushroom',
    name: '幽蓝夜光菇',
    nameEn: 'Azure Nightglow Timber Fungus',
    lore: '朽木苔衣间簇生的伞状菌蕈，入夜后菌褶散出柔和幽蓝微光，文火慢煎可激出浓郁鲜醇的森林菌香。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    sculptArchetype: 'luminescent_fungus_cluster',
    rarityTier: 2,
    familyId: 'fam_c9_rare_fungi',
    variantId: 'var_azure_nightglow',
    appearanceSignature: 'sig_c9_azure_nightglow_caps',
    biomeTags: ['moss_woodland', 'damp_grotto'],
    climateTags: ['shaded_humid', 'misty_night'],
    cultureTags: ['neutral_mistfen_apothecary_coven', 'concord_emerald_bough'],
    voxelSizeMeters: 0.034,
    grid: { sx: 18, sy: 20, sz: 16 },
    declaredPrimitives: 44,
    declaredVertices: 2400,
    tags: ['c9', 'flora', 'rare_crop', 'mushroom', 'luminescent', 'slow_life'],
    palette: {
      curbStone: 0x475569,
      curbMoss: 0x15803d,
      soilDark: 0x27272a,
      soilLoam: 0x3f3f46,
      mulchFleck: 0x22d3ee,
      stakeWood: 0x5c3a21,
      tagPlaque: 0xe0f2fe,
      stemBase: 0x4a3525,
      leafSprout: 0xbae6fd,
      leafMain: 0x0284c7,
      flowerPetal: 0x38bdf8,
      flowerCore: 0x818cf8,
      fruitMain: 0x2563eb,
      fruitHighlight: 0x67e8f9,
    },
    cropGrowthMeta: Object.freeze({
      seasonTags: Object.freeze(['spring', 'summer', 'autumn']),
      isOrchardTree: false,
      regrowAfterHarvestDays: 3,
      stages: makeThreeStages({
        days: [2, 5, 8],
        heights: [0.35, 0.5, 0.68],
        sproutHex: 0xbae6fd,
        leafHex: 0x0284c7,
        leafDeepHex: 0x1d4ed8,
        flowerHex: 0x38bdf8,
        fruitHex: 0x67e8f9,
        yieldRange: [3, 6],
      }),
    }),
  },
  {
    id: 'c9_har_crimson_sunwarm_pepper',
    name: '赤砧暖阳椒',
    nameEn: 'Crimson Anvil Sunwarm Pepper',
    lore: '火山砂壤栽种的厚肉灯笼红椒，果皮油亮似锻铁赤砧，辣味温润不呛喉并带有焦糖般的果甜尾韵。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    sculptArchetype: 'bush_fruit_ridge',
    rarityTier: 2,
    familyId: 'fam_c9_solanum_bush',
    variantId: 'var_crimson_pepper',
    appearanceSignature: 'sig_c9_crimson_anvil_pepper',
    biomeTags: ['volcanic_loam', 'warm_terrace'],
    climateTags: ['arid_sun', 'warm_breeze'],
    cultureTags: ['commonwealth_copperanvil', 'marches_ironthorn'],
    voxelSizeMeters: 0.036,
    grid: { sx: 18, sy: 20, sz: 16 },
    declaredPrimitives: 44,
    declaredVertices: 2400,
    tags: ['c9', 'flora', 'rare_crop', 'pepper', 'spice_crop', 'slow_life'],
    palette: {
      curbStone: 0x57534e,
      curbMoss: 0x4d7c0f,
      soilDark: 0x3b1f18,
      soilLoam: 0x5c3224,
      mulchFleck: 0xa8a29e,
      stakeWood: 0x78350f,
      tagPlaque: 0xfef3c7,
      stemBase: 0x3f6212,
      leafSprout: 0x84cc16,
      leafMain: 0x15803d,
      flowerPetal: 0xfef9c3,
      flowerCore: 0xf59e0b,
      fruitMain: 0xdc2626,
      fruitHighlight: 0xf97316,
    },
    cropGrowthMeta: Object.freeze({
      seasonTags: Object.freeze(['summer', 'autumn']),
      isOrchardTree: false,
      regrowAfterHarvestDays: 3,
      stages: makeThreeStages({
        days: [2, 6, 10],
        heights: [0.32, 0.52, 0.66],
        sproutHex: 0x84cc16,
        leafHex: 0x15803d,
        leafDeepHex: 0x166534,
        flowerHex: 0xfef9c3,
        fruitHex: 0xdc2626,
        yieldRange: [4, 7],
      }),
    }),
  },
  {
    id: 'c9_har_snowline_rockcandy_apple',
    name: '雪线冰糖苹',
    nameEn: 'Snowline Rockcandy Apple Tree',
    lore: '耐寒矮化古苹果树在初霜后结出红霞果子，横切果心凝着半透明冰糖蜜块，咬下清脆多汁满口蜜香。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    sculptArchetype: 'gnarled_orchard_tree',
    rarityTier: 3,
    familyId: 'fam_c9_heirloom_orchard',
    variantId: 'var_snowline_apple',
    appearanceSignature: 'sig_c9_snowline_honeycore_apple',
    biomeTags: ['highland_orchard', 'snowline_meadow'],
    climateTags: ['crisp_frost', 'alpine_sun'],
    cultureTags: ['kingdom_morningstar', 'marches_ironthorn'],
    voxelSizeMeters: 0.044,
    grid: { sx: 20, sy: 24, sz: 20 },
    declaredPrimitives: 44,
    declaredVertices: 2400,
    tags: ['c9', 'flora', 'orchard_tree', 'apple', 'three_stage', 'slow_life'],
    palette: {
      curbStone: 0x78716c,
      curbMoss: 0x65a30d,
      soilDark: 0x443126,
      soilLoam: 0x634838,
      mulchFleck: 0xe2e8f0,
      stakeWood: 0x713f12,
      tagPlaque: 0xfef2f2,
      stemBase: 0x5c3a21,
      leafSprout: 0x86efac,
      leafMain: 0x15803d,
      flowerPetal: 0xfbcfe8,
      flowerCore: 0xfef08a,
      fruitMain: 0xe11d48,
      fruitHighlight: 0xfde68a,
    },
    cropGrowthMeta: Object.freeze({
      seasonTags: Object.freeze(['autumn', 'winter']),
      isOrchardTree: true,
      regrowAfterHarvestDays: 5,
      stages: makeThreeStages({
        days: [5, 11, 17],
        heights: [0.55, 0.85, 1.05],
        sproutHex: 0x86efac,
        leafHex: 0x15803d,
        leafDeepHex: 0x166534,
        flowerHex: 0xfbcfe8,
        fruitHex: 0xe11d48,
        yieldRange: [4, 8],
      }),
    }),
  },
  {
    id: 'c9_har_amber_resin_fungus',
    name: '琥珀流脂菌',
    nameEn: 'Amber Pine-Resin Bolete Cluster',
    lore: '松针腐殖层孕育的肥厚黄褐色珍菌，菌盖边缘凝着晶亮琥珀松脂珠，炖汤时能融出醇厚坚果清香。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    sculptArchetype: 'luminescent_fungus_cluster',
    rarityTier: 3,
    familyId: 'fam_c9_rare_fungi',
    variantId: 'var_amber_bolete',
    appearanceSignature: 'sig_c9_amber_resin_bolete',
    biomeTags: ['pine_understory', 'resin_grove'],
    climateTags: ['autumn_dew', 'temperate_forest'],
    cultureTags: ['concord_emerald_bough', 'commonwealth_copperanvil'],
    voxelSizeMeters: 0.034,
    grid: { sx: 18, sy: 20, sz: 16 },
    declaredPrimitives: 44,
    declaredVertices: 2400,
    tags: ['c9', 'flora', 'rare_crop', 'fungus', 'amber_bolete', 'slow_life'],
    palette: {
      curbStone: 0x6b7280,
      curbMoss: 0x4d7c0f,
      soilDark: 0x3b2618,
      soilLoam: 0x573a24,
      mulchFleck: 0xd97706,
      stakeWood: 0x6c4327,
      tagPlaque: 0xfef3c7,
      stemBase: 0x4a2c18,
      leafSprout: 0xfef08a,
      leafMain: 0xb45309,
      flowerPetal: 0xf59e0b,
      flowerCore: 0xfde68a,
      fruitMain: 0xd97706,
      fruitHighlight: 0xfbbf24,
    },
    cropGrowthMeta: Object.freeze({
      seasonTags: Object.freeze(['autumn']),
      isOrchardTree: false,
      regrowAfterHarvestDays: 4,
      stages: makeThreeStages({
        days: [3, 6, 10],
        heights: [0.35, 0.5, 0.66],
        sproutHex: 0xfef08a,
        leafHex: 0xb45309,
        leafDeepHex: 0x92400e,
        flowerHex: 0xf59e0b,
        fruitHex: 0xfbbf24,
        yieldRange: [2, 5],
      }),
    }),
  },
  {
    id: 'c9_har_coral_seasalt_eggplant',
    name: '珊瑚海盐茄',
    nameEn: 'Coral Seasalt Striped Eggplant',
    lore: '海风滩涂菜畦培育的绯红条纹圆茄，果肉细嫩无籽且吸饱天然微咸海雾，炭火炙烤后绵软似膏。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    sculptArchetype: 'bush_fruit_ridge',
    rarityTier: 2,
    familyId: 'fam_c9_solanum_bush',
    variantId: 'var_coral_eggplant',
    appearanceSignature: 'sig_c9_coral_seasalt_eggplant',
    biomeTags: ['coastal_terrace', 'saltmarsh_garden'],
    climateTags: ['sea_breeze', 'warm_summer'],
    cultureTags: ['kingdom_greyharbor_south'],
    voxelSizeMeters: 0.036,
    grid: { sx: 18, sy: 20, sz: 16 },
    declaredPrimitives: 44,
    declaredVertices: 2400,
    tags: ['c9', 'flora', 'rare_crop', 'eggplant', 'coastal_crop', 'slow_life'],
    palette: {
      curbStone: 0x64748b,
      curbMoss: 0x0d9488,
      soilDark: 0x3f342d,
      soilLoam: 0x5c4d42,
      mulchFleck: 0xf1f5f9,
      stakeWood: 0x7c4a2d,
      tagPlaque: 0xffe4e6,
      stemBase: 0x3b5228,
      leafSprout: 0x6ee7b7,
      leafMain: 0x047857,
      flowerPetal: 0xc084fc,
      flowerCore: 0xfacc15,
      fruitMain: 0xf43f5e,
      fruitHighlight: 0xfda4af,
    },
    cropGrowthMeta: Object.freeze({
      seasonTags: Object.freeze(['summer']),
      isOrchardTree: false,
      regrowAfterHarvestDays: 3,
      stages: makeThreeStages({
        days: [2, 5, 9],
        heights: [0.3, 0.5, 0.65],
        sproutHex: 0x6ee7b7,
        leafHex: 0x047857,
        leafDeepHex: 0x065f46,
        flowerHex: 0xc084fc,
        fruitHex: 0xf43f5e,
        yieldRange: [3, 6],
      }),
    }),
  },
  {
    id: 'c9_har_violet_vanilla_orchid',
    name: '紫穗香草兰',
    nameEn: 'Violet Panicle Vanilla Orchid',
    lore: '攀援腐木支架的紫瓣兰科香草，霜降后结出饱满乌亮香荚，晾晒发酵后散出馥郁温暖的奶甜芬芳。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    sculptArchetype: 'trellis_vine_crop',
    rarityTier: 4,
    familyId: 'fam_c9_trellis_vine',
    variantId: 'var_violet_vanilla',
    appearanceSignature: 'sig_c9_violet_vanilla_pod',
    biomeTags: ['warm_glade', 'canopy_terrace'],
    climateTags: ['humid_warm', 'filtered_sun'],
    cultureTags: ['concord_emerald_bough', 'neutral_mistfen_apothecary_coven'],
    voxelSizeMeters: 0.036,
    grid: { sx: 18, sy: 22, sz: 16 },
    declaredPrimitives: 44,
    declaredVertices: 2400,
    tags: ['c9', 'flora', 'rare_crop', 'vanilla_orchid', 'aromatic', 'slow_life'],
    palette: {
      curbStone: 0x6b7280,
      curbMoss: 0x4d7c0f,
      soilDark: 0x3b2316,
      soilLoam: 0x573624,
      mulchFleck: 0xd8b4fe,
      stakeWood: 0x6b4226,
      tagPlaque: 0xf3e8ff,
      stemBase: 0x4a2f1d,
      leafSprout: 0x86efac,
      leafMain: 0x15803d,
      flowerPetal: 0xa855f7,
      flowerCore: 0xfef08a,
      fruitMain: 0x3b1d14,
      fruitHighlight: 0xc084fc,
    },
    cropGrowthMeta: Object.freeze({
      seasonTags: Object.freeze(['summer', 'autumn']),
      isOrchardTree: false,
      regrowAfterHarvestDays: 4,
      stages: makeThreeStages({
        days: [4, 9, 15],
        heights: [0.4, 0.65, 0.75],
        sproutHex: 0x86efac,
        leafHex: 0x15803d,
        leafDeepHex: 0x166534,
        flowerHex: 0xa855f7,
        fruitHex: 0x3b1d14,
        yieldRange: [2, 5],
      }),
    }),
  },
  {
    id: 'c9_har_emerald_honey_melon',
    name: '翡翠蜜甜瓜',
    nameEn: 'Emerald Goldnet Honey Melon',
    lore: '沙地匍匐藤蔓结出的细密金网纹圆瓜，切开可见碧绿如翡翠的厚实瓜肉，冰镇后入口即化清甜沁脾。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    sculptArchetype: 'bush_fruit_ridge',
    rarityTier: 2,
    familyId: 'fam_c9_sweet_melon',
    variantId: 'var_emerald_melon',
    appearanceSignature: 'sig_c9_emerald_goldnet_melon',
    biomeTags: ['oasis_sand', 'riverbank_loam'],
    climateTags: ['hot_day_cool_night', 'dry_summer'],
    cultureTags: ['neutral_steppe_nomad_khanate', 'kingdom_morningstar'],
    voxelSizeMeters: 0.036,
    grid: { sx: 18, sy: 20, sz: 16 },
    declaredPrimitives: 44,
    declaredVertices: 2400,
    tags: ['c9', 'flora', 'rare_crop', 'melon', 'sweet_fruit', 'slow_life'],
    palette: {
      curbStone: 0x78716c,
      curbMoss: 0x65a30d,
      soilDark: 0x573d28,
      soilLoam: 0x78553a,
      mulchFleck: 0xfde68a,
      stakeWood: 0x713f12,
      tagPlaque: 0xd1fae5,
      stemBase: 0x4d7c0f,
      leafSprout: 0xa3e635,
      leafMain: 0x15803d,
      flowerPetal: 0xfacc15,
      flowerCore: 0xea580c,
      fruitMain: 0x10b981,
      fruitHighlight: 0xfbbf24,
    },
    cropGrowthMeta: Object.freeze({
      seasonTags: Object.freeze(['summer']),
      isOrchardTree: false,
      regrowAfterHarvestDays: 0,
      stages: makeThreeStages({
        days: [2, 6, 11],
        heights: [0.3, 0.5, 0.65],
        sproutHex: 0xa3e635,
        leafHex: 0x15803d,
        leafDeepHex: 0x166534,
        flowerHex: 0xfacc15,
        fruitHex: 0x10b981,
        yieldRange: [2, 4],
      }),
    }),
  },
  {
    id: 'c9_har_gilded_sunflower_crown',
    name: '赤金向阳葵',
    nameEn: 'Crimson-Gold Giant Sunflower',
    lore: '挺拔粗壮的重瓣巨型向日葵，金红花盘镶满乌亮饱满油葵籽，烘炒后壳薄仁香且能榨出澄黄香油。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    sculptArchetype: 'crystal_grain_terrace',
    rarityTier: 3,
    familyId: 'fam_c9_oilseed_bloom',
    variantId: 'var_gilded_sunflower',
    appearanceSignature: 'sig_c9_crimson_gold_sunflower',
    biomeTags: ['sunlit_plain', 'hillside_farm'],
    climateTags: ['bright_summer', 'warm_autumn'],
    cultureTags: ['kingdom_morningstar', 'neutral_steppe_nomad_khanate'],
    voxelSizeMeters: 0.036,
    grid: { sx: 18, sy: 22, sz: 16 },
    declaredPrimitives: 44,
    declaredVertices: 2400,
    tags: ['c9', 'flora', 'rare_crop', 'sunflower', 'oilseed', 'slow_life'],
    palette: {
      curbStone: 0x78716c,
      curbMoss: 0x4d7c0f,
      soilDark: 0x432818,
      soilLoam: 0x603a22,
      mulchFleck: 0xfde047,
      stakeWood: 0x78350f,
      tagPlaque: 0xfef9c3,
      stemBase: 0x3f6212,
      leafSprout: 0x84cc16,
      leafMain: 0x15803d,
      flowerPetal: 0xf59e0b,
      flowerCore: 0xb91c1c,
      fruitMain: 0x292524,
      fruitHighlight: 0xfacc15,
    },
    cropGrowthMeta: Object.freeze({
      seasonTags: Object.freeze(['summer', 'autumn']),
      isOrchardTree: false,
      regrowAfterHarvestDays: 0,
      stages: makeThreeStages({
        days: [3, 7, 11],
        heights: [0.35, 0.6, 0.8],
        sproutHex: 0x84cc16,
        leafHex: 0x15803d,
        leafDeepHex: 0x3f6212,
        flowerHex: 0xf59e0b,
        fruitHex: 0x292524,
        yieldRange: [4, 8],
      }),
    }),
  },
  {
    id: 'c9_har_oldvine_blood_orange',
    name: '古藤血橙树',
    nameEn: 'Old-Trunk Ruby Blood Orange Tree',
    lore: '盘根错节的百年柑橘老树挂满橙红果实，剥开薄皮可见玛瑙色果瓣，酸甜浓烈并透着莓果与晨露清香。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    sculptArchetype: 'gnarled_orchard_tree',
    rarityTier: 4,
    familyId: 'fam_c9_heirloom_orchard',
    variantId: 'var_blood_orange',
    appearanceSignature: 'sig_c9_oldvine_ruby_orange',
    biomeTags: ['coastal_orchard', 'warm_valley'],
    climateTags: ['mild_winter', 'mediterranean_sun'],
    cultureTags: ['kingdom_greyharbor_south', 'kingdom_morningstar'],
    voxelSizeMeters: 0.044,
    grid: { sx: 20, sy: 24, sz: 20 },
    declaredPrimitives: 44,
    declaredVertices: 2400,
    tags: ['c9', 'flora', 'orchard_tree', 'blood_orange', 'citrus', 'slow_life'],
    palette: {
      curbStone: 0x71717a,
      curbMoss: 0x4d7c0f,
      soilDark: 0x452719,
      soilLoam: 0x633b27,
      mulchFleck: 0xfdba74,
      stakeWood: 0x78350f,
      tagPlaque: 0xffedd5,
      stemBase: 0x4a2e1b,
      leafSprout: 0x86efac,
      leafMain: 0x166534,
      flowerPetal: 0xffffff,
      flowerCore: 0xfacc15,
      fruitMain: 0xea580c,
      fruitHighlight: 0xbe123c,
    },
    cropGrowthMeta: Object.freeze({
      seasonTags: Object.freeze(['autumn', 'winter']),
      isOrchardTree: true,
      regrowAfterHarvestDays: 5,
      stages: makeThreeStages({
        days: [5, 11, 18],
        heights: [0.55, 0.85, 1.05],
        sproutHex: 0x86efac,
        leafHex: 0x166534,
        leafDeepHex: 0x14532d,
        flowerHex: 0xffffff,
        fruitHex: 0xea580c,
        yieldRange: [5, 9],
      }),
    }),
  },
]);
