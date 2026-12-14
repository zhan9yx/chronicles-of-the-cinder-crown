/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/endgameGearSpecs.js
 * 16 Bespoke Endgame Monster Weapons (10 `weapon_tool`) & Route C v2 Soft-Cloth
 * Armors (6 `garment`) for Wave 8 Round C8 Agent 8 (`pack_c8_mh_subspecies_and_endgame_gear`,
 * Resculpt Wave R1-05).
 *
 * Resculpt Wave R1-05 upgrades:
 * - Weapons refined to `voxelSizeMeters: 0.018-0.019m` using `sculptBlade` beveled 1-voxel
 *   cutting edges, fuller grooves, monster-part guards, and forge display pedestals (`1,750-2,850v`).
 * - Garments refined to `voxelSizeMeters: 0.017-0.026m` using 1-voxel thin layered soft-cloth
 *   capes/hems/tassets (`sculptMirroredMembrane`, zero thick brick walls!) while preserving
 *   100% of frozen `route_c_v2` `hybridRenderHints` (`1,850-3,200v`).
 */

import {
  CH_BASE,
  CH_HARD,
  shadeColorHex,
} from './endgameVoxelMesher.js';

/**
 * Sculpts a grounded hunter forge weapon rack / anvil display plinth at `y = 0`
 * with >= 6 rich metallic & timber shades so upright weapons stand stably with crisp AO.
 */
function sculptWeaponForgePedestal(g, cfg) {
  const midX = (g.nx - 1) * 0.5;
  const midZ = (g.nz - 1) * 0.5;
  const rx = cfg.rx ?? 6.2;
  const rz = cfg.rz ?? 5.2;
  const baseHex = cfg.baseHex ?? 0x1e293b;
  const trimHex = cfg.trimHex ?? 0x475569;
  const accentHex = cfg.accentHex ?? 0xfacc15;

  g.ellipsoid(midX, 1.5, midZ, rx, 2.0, rz, (_ix, iy) =>
    iy === 0 ? shadeColorHex(baseHex, 0.72) : baseHex,
  CH_BASE);
  g.box(
    Math.round(midX - rx * 0.72),
    0,
    Math.round(midZ - rz * 0.72),
    Math.round(midX + rx * 0.72),
    1,
    Math.round(midZ + rz * 0.72),
    shadeColorHex(baseHex, 0.72),
    CH_BASE
  );
  g.mirroredEllipsoid(midX - rx * 0.65, 2.0, midZ, 1.8, 1.8, rz * 0.62, trimHex, CH_HARD);
  g.mirroredEllipsoid(midX - rx * 0.42, 2.6, midZ + rz * 0.45, 1.3, 1.4, 1.3, accentHex, CH_HARD);
  g.mirroredEllipsoid(midX - rx * 0.42, 2.6, midZ - rz * 0.45, 1.3, 1.4, 1.3, shadeColorHex(trimHex, 1.25), CH_BASE);
}

export const ENDGAME_GEAR_SPECS = Object.freeze([
  // 1. storm_azurewyvern — 雷翼斩大剑 (weapon_tool)
  Object.freeze({
    id: 'c8_end_gear_storm_azurewyvern',
    endgameSpeciesSlug: 'storm_azurewyvern',
    gearArchetype: 'greatsword',
    name: '雷翼斩大剑',
    nameEn: 'Stormwing Capacitor Greatsword',
    lore: '宽阔剑腹嵌满苍翼蓄电膜，满蓄力下劈瞬间剑脊蓝电炸裂，纵是覆铁重甲亦会被雷光一剑两断。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'SS',
    handedness: 'two_handed',
    voxelSizeMeters: 0.018,
    gridDims: [26, 44, 18],
    exactBounds: { min: { x: -0.126, y: 0, z: -0.072 }, max: { x: 0.126, y: 0.54, z: 0.072 } },
    declaredPrimitives: 24,
    declaredVertices: 1956,
    declaredDrawCalls: 2,
    tags: ['endgame_gear', 'weapon_tool', 'greatsword', 'storm_azurewyvern', 'thunder_weapon'],
    sculpt(g) {
      const midX = Math.round((g.nx - 1) * 0.5);
      const midZ = Math.round((g.nz - 1) * 0.5);
      sculptWeaponForgePedestal(g, { rx: 6.8, rz: 5.5, baseHex: 0x172554, trimHex: 0x1e3a8a, accentHex: 0xfacc15 });

      // Pommel + leather-bound greatsword hilt + swept golden wyvern-claw crossguard
      g.ellipsoid(midX, 4.2, midZ, 2.4, 1.8, 2.0, 0xfacc15, CH_HARD);
      g.sculptSpine(
        [
          { x: midX, y: 5.2, z: midZ, rx: 1.5, color: 0x172554 },
          { x: midX, y: 12.8, z: midZ, rx: 1.6, color: 0x1e40af },
        ],
        { channel: CH_BASE, stepsPerSeg: 7 }
      );
      g.sculptMirroredSpine(
        [
          { x: midX - 1.2, y: 13.5, z: midZ, rx: 2.2, color: 0xd97706 },
          { x: midX - 7.8, y: 15.8, z: midZ, rx: 1.4, color: 0xfacc15 },
          { x: midX - 10.2, y: 18.5, z: midZ, rx: 0.75, color: 0xfef08a },
        ],
        { channel: CH_HARD, stepsPerSeg: 7 }
      );

      // Tapered greatsword blade with 1-voxel razor bevel, azure capacitor fuller & dorsal lightning barbs!
      g.sculptBlade({
        cx: midX,
        cz: midZ,
        yStart: 14,
        yTip: 42,
        baseHalfW: 5,
        edgeColor: 0xe0f2fe,
        coreColor: 0x1d4ed8,
        fullerColor: 0x38bdf8,
        channel: CH_HARD,
      });
      for (const by of [20, 26, 32]) {
        g.sculptMirroredSpine(
          [
            { x: midX - 4.2, y: by, z: midZ, rx: 1.1 },
            { x: midX - 6.8, y: by + 2.5, z: midZ, rx: 0.65 },
          ],
          { color: 0xfef08a, channel: CH_HARD, stepsPerSeg: 4 }
        );
      }
    },
  }),

  // 2. rediron_moltencrab — 赤铁重壁盾 (weapon_tool)
  Object.freeze({
    id: 'c8_end_gear_rediron_moltencrab',
    endgameSpeciesSlug: 'rediron_moltencrab',
    gearArchetype: 'greatshield',
    name: '赤铁重壁盾',
    nameEn: 'Rediron Molten Bastion-Shield',
    lore: '整具赤铁巨蟹螯锻接成厚重方弧壁盾，盾面暗红矿纹可吸收火伤，架盾硬顶冲撞时稳若山岳壁垒。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'S',
    handedness: 'off_hand_shield',
    voxelSizeMeters: 0.019,
    gridDims: [28, 36, 18],
    sculptScale: 0.64,
    exactBounds: { min: { x: -0.152, y: 0, z: -0.0855 }, max: { x: 0.152, y: 0.437, z: 0.0855 } },
    declaredPrimitives: 23,
    declaredVertices: 2432,
    declaredDrawCalls: 2,
    tags: ['endgame_gear', 'weapon_tool', 'greatshield', 'rediron_moltencrab', 'fire_shield'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      const midZ = (g.nz - 1) * 0.5;
      sculptWeaponForgePedestal(g, { rx: 8.5, rz: 5.5, baseHex: 0x18181b, trimHex: 0x450a0a, accentHex: 0xf97316 });

      // Curved vaulted red-iron crab-carapace pavilion tower shield + pincer-tooth side battlements!
      g.sculptMirroredMembrane(
        { x: midX, y: 33.5, z: midZ + 2.5 },
        { x: 3.5, y: 19.0, z: midZ + 0.5 },
        { x: midX, y: 3.5, z: midZ + 2.2 },
        { color: 0x991b1b, edgeColor: 0x450a0a, channel: CH_HARD, thickness: 2, steps: 22 }
      );
      // Central molten magma ridge boss & lateral pincer spikes
      g.sculptSpine(
        [
          { x: midX, y: 5.5, z: midZ + 3.2, rx: 2.2, color: 0x7f1d1d },
          { x: midX, y: 19.5, z: midZ + 4.2, rx: 2.8, color: 0xea580c },
          { x: midX, y: 32.5, z: midZ + 3.0, rx: 1.6, color: 0xfacc15 },
        ],
        { channel: CH_HARD, stepsPerSeg: 9 }
      );
      for (const sy of [11, 18, 25]) {
        g.sculptMirroredSpine(
          [
            { x: 5.0, y: sy, z: midZ + 1.2, rx: 1.4, color: 0xb91c1c },
            { x: 1.8, y: sy + 2.0, z: midZ + 2.2, rx: 0.75, color: 0xfef08a },
          ],
          { channel: CH_HARD, stepsPerSeg: 5 }
        );
      }
      // Rear forearm brace & iron grip handles (-Z)
      g.sculptMirroredSpine(
        [
          { x: midX - 4.5, y: 14.0, z: midZ + 0.5, rx: 1.2 },
          { x: midX - 4.5, y: 22.0, z: midZ - 3.2, rx: 1.1 },
          { x: midX - 4.5, y: 26.0, z: midZ + 0.5, rx: 1.2 },
        ],
        { color: 0x27272a, channel: CH_BASE, stepsPerSeg: 6 }
      );
    },
  }),

  // 3. frostbone_archmammoth — 霜骸碎地锤 (weapon_tool)
  Object.freeze({
    id: 'c8_end_gear_frostbone_archmammoth',
    endgameSpeciesSlug: 'frostbone_archmammoth',
    gearArchetype: 'warhammer',
    name: '霜骸碎地锤',
    nameEn: 'Frostbone Earthshaker Hammer',
    lore: '交叉捆扎双截霜骸弯巨牙为重锤槌头，抡圆砸地激起刺骨冰刺冲击，最擅敲晕狂暴冲锋的大型巨兽。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'SS',
    handedness: 'two_handed',
    voxelSizeMeters: 0.019,
    gridDims: [28, 40, 22],
    sculptScale: 0.64,
    exactBounds: { min: { x: -0.171, y: 0, z: -0.076 }, max: { x: 0.171, y: 0.494, z: 0.076 } },
    declaredPrimitives: 16,
    declaredVertices: 2132,
    declaredDrawCalls: 2,
    tags: ['endgame_gear', 'weapon_tool', 'warhammer', 'frostbone_archmammoth', 'frost_hammer'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      const midZ = (g.nz - 1) * 0.5;
      sculptWeaponForgePedestal(g, { rx: 7.2, rz: 6.2, baseHex: 0x0f172a, trimHex: 0x334155, accentHex: 0x38bdf8 });

      // Heavy spiked pommel + wrapped ironwood hammer shaft
      g.sculptSpine(
        [
          { x: midX, y: 3.5, z: midZ, rx: 2.0, color: 0x1e293b },
          { x: midX, y: 15.0, z: midZ, rx: 1.6, color: 0x475569 },
          { x: midX, y: 27.5, z: midZ, rx: 2.0, color: 0x334155 },
        ],
        { channel: CH_BASE, stepsPerSeg: 9 }
      );

      // Colossal frost-bone mammoth-skull & crossed arch-tusk warhammer head (y = 26..37)!
      g.ellipsoid(midX, 31.5, midZ, 8.2, 4.8, 5.2, (_ix, iy) =>
        iy >= 34 ? 0xf8fafc : 0xe2e8f0,
      CH_HARD);
      // Iron anvil binding straps around hammer core
      g.box(Math.round(midX - 3), 27, Math.round(midZ - 5), Math.round(midX + 3), 36, Math.round(midZ + 5), 0x334155, CH_BASE);

      // Swept frost-crystal striking faces & curved tusk horns on left/right impact heads
      g.sculptMirroredSpine(
        [
          { x: 5.5, y: 31.5, z: midZ, rx: 3.4, color: 0x7dd3fc },
          { x: 1.8, y: 32.5, z: midZ, rx: 2.2, color: 0x38bdf8 },
        ],
        { channel: CH_HARD, stepsPerSeg: 5 }
      );
      g.sculptMirroredSpine(
        [
          { x: 6.5, y: 33.5, z: midZ + 2.5, rx: 1.6, color: 0xf8fafc },
          { x: 2.5, y: 38.2, z: midZ + 5.5, rx: 0.8, color: 0xbae6fd },
        ],
        { channel: CH_HARD, stepsPerSeg: 6 }
      );
    },
  }),

  // 4. venomfog_plumeserpent — 毒羽双曲刃 (weapon_tool)
  Object.freeze({
    id: 'c8_end_gear_venomfog_plumeserpent',
    endgameSpeciesSlug: 'venomfog_plumeserpent',
    gearArchetype: 'twin_blades',
    name: '毒羽双曲刃',
    nameEn: 'Venomplume Twin Scimitars',
    lore: '护手内藏飞蛇剧毒囊连通弯刃导毒槽，双刀疾舞如紫翠羽翼翻飞，数合连斩即可令猎物陷入剧毒麻痹。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'S',
    handedness: 'dual_wield',
    voxelSizeMeters: 0.018,
    gridDims: [26, 36, 22],
    sculptScale: 0.65,
    exactBounds: { min: { x: -0.099, y: 0, z: -0.081 }, max: { x: 0.099, y: 0.414, z: 0.081 } },
    declaredPrimitives: 17,
    declaredVertices: 1668,
    declaredDrawCalls: 2,
    tags: ['endgame_gear', 'weapon_tool', 'twin_blades', 'venomfog_plumeserpent', 'poison_blades'],
    sculpt(g) {
      const midZ = (g.nz - 1) * 0.5;
      sculptWeaponForgePedestal(g, { rx: 8.8, rz: 6.2, baseHex: 0x022c22, trimHex: 0x064e3b, accentHex: 0xa855f7 });

      // Twin paired curved scimitars mounted side-by-side in hunter dual-blade rack!
      g.sculptMirroredSpine(
        [
          { x: 7.5, y: 3.5, z: midZ - 1.5, rx: 1.4, color: 0x064e3b },
          { x: 7.5, y: 10.5, z: midZ - 0.5, rx: 1.4, color: 0x047857 },
        ],
        { channel: CH_BASE, stepsPerSeg: 6 }
      );
      // Violet poison-sac knuckle guards
      g.mirroredEllipsoid(7.5, 11.5, midZ, 2.6, 1.8, 2.6, 0xa855f7, CH_HARD);

      // Sweeping curved emerald-plume scimitar blades with magenta venom channels
      g.sculptMirroredMembrane(
        { x: 7.5, y: 12.5, z: midZ - 1.5 },
        { x: 7.5, y: 24.5, z: midZ + 4.8 },
        { x: 7.5, y: 34.2, z: midZ + 7.2 },
        { color: 0x10b981, edgeColor: 0x6ee7b7, channel: CH_HARD, thickness: 1, steps: 20 }
      );
      g.sculptMirroredSpine(
        [
          { x: 7.5, y: 12.5, z: midZ - 1.0, rx: 1.2, color: 0x047857 },
          { x: 7.5, y: 23.5, z: midZ + 1.2, rx: 1.1, color: 0xd946ef },
          { x: 7.5, y: 34.2, z: midZ + 7.0, rx: 0.7, color: 0xf0abfc },
        ],
        { channel: CH_HARD, stepsPerSeg: 9 }
      );
    },
  }),

  // 5. prismhorn_monocular — 晶角导魔杖 (weapon_tool)
  Object.freeze({
    id: 'c8_end_gear_prismhorn_monocular',
    endgameSpeciesSlug: 'prismhorn_monocular',
    gearArchetype: 'arcane_staff',
    name: '晶角导魔杖',
    nameEn: 'Prismhorn Arcane Conduit-Staff',
    lore: '杖首托举整根独目折光角与纹银束箍，吟唱蓄魔时棱晶折射七彩辉光，可将分散法术收束为穿透光枪。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'SS',
    handedness: 'two_handed',
    voxelSizeMeters: 0.018,
    gridDims: [24, 44, 22],
    exactBounds: { min: { x: -0.117, y: 0, z: -0.081 }, max: { x: 0.117, y: 0.54, z: 0.081 } },
    declaredPrimitives: 14,
    declaredVertices: 1728,
    declaredDrawCalls: 2,
    tags: ['endgame_gear', 'weapon_tool', 'arcane_staff', 'prismhorn_monocular', 'prism_staff'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      const midZ = (g.nz - 1) * 0.5;
      sculptWeaponForgePedestal(g, { rx: 6.8, rz: 6.2, baseHex: 0x1e1b4b, trimHex: 0x312e81, accentHex: 0x22d3ee });

      // Veinsilver-banded indigo staff shaft + crescent silver cradle + refraction prism-horn crown!
      g.sculptSpine(
        [
          { x: midX, y: 3.5, z: midZ, rx: 1.5, color: 0xe2e8f0 },
          { x: midX, y: 15.5, z: midZ, rx: 1.4, color: 0x312e81 },
          { x: midX, y: 27.5, z: midZ, rx: 1.7, color: 0xe2e8f0 },
        ],
        { channel: CH_BASE, stepsPerSeg: 10 }
      );
      g.sculptMirroredSpine(
        [
          { x: midX - 1.0, y: 27.5, z: midZ, rx: 1.6, color: 0xcbd5e1 },
          { x: midX - 6.8, y: 32.5, z: midZ, rx: 1.3, color: 0xe2e8f0 },
          { x: midX - 4.8, y: 38.5, z: midZ, rx: 0.85, color: 0xa855f7 },
        ],
        { channel: CH_HARD, stepsPerSeg: 7 }
      );

      // Mounted refraction prism-horn spire & golden monocular focusing lens
      g.ellipsoid(midX, 31.5, midZ, 2.4, 2.4, 2.4, 0xfacc15, CH_HARD);
      g.sculptSpine(
        [
          { x: midX, y: 32.0, z: midZ, rx: 2.2, color: 0x0891b2 },
          { x: midX, y: 42.2, z: midZ, rx: 0.75, color: 0xcffafe },
        ],
        { channel: CH_HARD, stepsPerSeg: 8 }
      );
    },
  }),

  // 6. embermane_flamelion — 烬鬃重胸铠 (garment + route_c_v2)
  Object.freeze({
    id: 'c8_end_gear_embermane_flamelion',
    endgameSpeciesSlug: 'embermane_flamelion',
    gearArchetype: 'heavy_cuirass',
    name: '烬鬃重胸铠',
    nameEn: 'Embermane Flameplate Cuirass',
    lore: '黑铁胸甲外披厚密炎狮燃火鬃肩领，迎风奔袭时金红鬃尾随步幅猎猎摆动，兼具威猛气势与极寒防护。',
    category: 'garment',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.025,
    gridDims: [32, 34, 22],
    exactBounds: { min: { x: -0.25, y: 0, z: -0.0875 }, max: { x: 0.25, y: 0.575, z: 0.0875 } },
    declaredPrimitives: 15,
    declaredVertices: 2760,
    declaredDrawCalls: 2,
    garmentSpec: Object.freeze({
      slot: 'upper_outfit',
      shellLayer: 3,
      shellOffsetMeters: 0.06,
      bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
      requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
      defaultPrimaryDyeId: 'ember_crimson',
      defaultSecondaryDyeId: 'cinder_iron',
      hybridRenderHints: Object.freeze({
        routeVersion: 'route_c_v2',
        colliderProxyType: 'obb_chain',
        anchorBone: 'clavicle_bridge',
        stiffness: 0.48,
        damping: 0.32,
        windScale: 0.76,
        collisionRadius: 0.14,
        maxSwingDeg: 34,
        dualDyeMask: Object.freeze({
          primaryChannel: true,
          secondaryChannel: true,
          fixedHardwareTrim: true,
          primaryZoneLabel: '燃火狮鬃披领',
          secondaryZoneLabel: '赤纹黑铁胸甲',
        }),
        softClothZones: Object.freeze([
          Object.freeze({
            zoneId: 'embermane_shoulder_pelage',
            anchorBoneId: 'clavicle_bridge',
            colliderProxyType: 'obb_chain',
            swingWeightRange: Object.freeze([0.12, 0.86]),
            stiffness: 0.48,
            damping: 0.32,
            windResponse: 0.76,
            collisionRadiusM: 0.14,
          }),
        ]),
        expressionBlendTags: Object.freeze(['sprint_mane_flare', 'battle_roar_heave']),
      }),
    }),
    tags: ['endgame_gear', 'garment', 'upper_outfit', 'embermane_flamelion', 'route_c_v2'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      const midZ = (g.nz - 1) * 0.5;
      // Grounded 1-voxel thin split crimson leather waist tassets (`y = 0..10`) + contoured black-iron cuirass!
      g.sculptMirroredMembrane(
        { x: midX - 2.0, y: 11.5, z: midZ + 3.5 },
        { x: 6.5, y: 1.0, z: midZ + 4.2 },
        { x: 6.0, y: 1.0, z: midZ - 3.8 },
        { color: 0x7f1d1d, edgeColor: 0xd97706, channel: CH_BASE, thickness: 1, steps: 18 }
      );
      g.mirroredBox(6, 0, Math.round(midZ - 3), 8, 1, Math.round(midZ + 3), 0x450a0a, CH_BASE);

      // Sculpted hollow black-iron torso cuirass with crimson sternum keel & golden belt buckle
      g.ellipsoid(midX, 17.5, midZ, 8.2, 8.2, 5.2, (_ix, iy, iz) => {
        if (iy <= 11) return 0x92400e;
        if (iz >= midZ + 3 && Math.abs(_ix - midX) <= 2.2) return 0xb91c1c;
        return 0x27272a;
      }, CH_HARD);
      for (let iy = 10; iy <= 26; iy += 1) {
        for (let iz = Math.round(midZ - 3); iz <= Math.round(midZ + 2); iz += 1) {
          for (let ix = Math.round(midX - 5); ix <= Math.round(midX + 5); ix += 1) {
            g.clear(ix, iy, iz);
          }
        }
      }

      // Flaring orange-gold flame-lion mane shoulder pauldrons & trailing pelage collar!
      g.mirroredEllipsoid(5.5, 24.5, midZ, 4.4, 4.2, 5.2, 0xea580c, CH_BASE);
      for (const [px, py, pz, col] of [
        [2.0, 30.5, midZ - 1.5, 0xf97316],
        [4.5, 32.2, midZ - 3.5, 0xfacc15],
        [9.5, 31.5, midZ - 4.8, 0xfef08a],
      ]) {
        g.sculptMirroredSpine(
          [
            { x: 6.8, y: 25.0, z: midZ - 1.0, rx: 2.0, color: 0xc2410c },
            { x: px, y: py, z: pz, rx: 0.85, color: col },
          ],
          { channel: CH_HARD, stepsPerSeg: 6 }
        );
      }
    },
  }),

  // 7. silvercrest_galehawk — 裂风复合弓 (weapon_tool)
  Object.freeze({
    id: 'c8_end_gear_silvercrest_galehawk',
    endgameSpeciesSlug: 'silvercrest_galehawk',
    gearArchetype: 'composite_bow',
    name: '裂风复合弓',
    nameEn: 'Silvercrest Gale-Rift Bow',
    lore: '上下弓臂叠合四层银冠破风翎并辅以滑轮兽筋，拉弓轻巧却箭速惊人，百步外可精准射落高空飞禽。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'S',
    handedness: 'two_handed',
    voxelSizeMeters: 0.018,
    gridDims: [20, 44, 26],
    exactBounds: { min: { x: -0.09, y: 0, z: -0.108 }, max: { x: 0.09, y: 0.54, z: 0.108 } },
    declaredPrimitives: 11,
    declaredVertices: 2184,
    declaredDrawCalls: 2,
    tags: ['endgame_gear', 'weapon_tool', 'composite_bow', 'silvercrest_galehawk', 'gale_bow'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      sculptWeaponForgePedestal(g, { rx: 6.0, rz: 7.5, baseHex: 0x1e293b, trimHex: 0x475569, accentHex: 0x38bdf8 });

      // Contoured riser grip + upper & lower recurve silvercrest pinion bow limbs + pulley wheels + taut bowstring!
      g.sculptSpine(
        [
          { x: midX, y: 3.5, z: 9.5, rx: 1.6, color: 0xf8fafc },
          { x: midX, y: 12.5, z: 16.5, rx: 1.8, color: 0x94a3b8 },
          { x: midX, y: 22.0, z: 19.5, rx: 2.0, color: 0x334155 },
          { x: midX, y: 31.5, z: 16.5, rx: 1.8, color: 0x94a3b8 },
          { x: midX, y: 41.5, z: 9.5, rx: 1.5, color: 0x38bdf8 },
        ],
        { channel: CH_HARD, stepsPerSeg: 8 }
      );
      // Swept feather-blade aero vanes along upper & lower limbs
      g.sculptThinMembrane(
        { x: midX, y: 25.5, z: 18.5 },
        { x: midX, y: 35.5, z: 22.8 },
        { x: midX, y: 42.0, z: 10.5 },
        { color: 0xe2e8f0, edgeColor: 0x38bdf8, matKey: CH_HARD, thickness: 1, steps: 16 }
      );
      g.sculptThinMembrane(
        { x: midX, y: 18.5, z: 18.5 },
        { x: midX, y: 9.5, z: 22.5 },
        { x: midX, y: 4.0, z: 10.5 },
        { color: 0xcbd5e1, edgeColor: 0x38bdf8, matKey: CH_HARD, thickness: 1, steps: 16 }
      );
      // Golden sight guard & taut vertical bowstring
      g.ellipsoid(midX, 23.0, 20.5, 2.4, 1.6, 2.2, 0xfacc15, CH_HARD);
      g.sculptSpine(
        [
          { x: midX, y: 4.0, z: 9.0, rx: 0.7 },
          { x: midX, y: 41.2, z: 9.0, rx: 0.7 },
        ],
        { color: 0xf1f5f9, channel: CH_BASE, stepsPerSeg: 16 }
      );
    },
  }),

  // 8. abyssjaw_lanternwhale — 渊光长披风 (garment + route_c_v2)
  Object.freeze({
    id: 'c8_end_gear_abyssjaw_lanternwhale',
    sculptScale: 0.63,
    endgameSpeciesSlug: 'abyssjaw_lanternwhale',
    gearArchetype: 'long_cape',
    name: '渊光长披风',
    nameEn: 'Abyssglow Whisker Long-Cape',
    lore: '深海黑革混合渊鲸诱光须织就的垂地长披风，下摆随暗夜微风柔和摇曳幽蓝磷光，水火不侵且静谧优雅。',
    category: 'garment',
    requiredGuildPlateRank: 'SS',
    voxelSizeMeters: 0.025,
    gridDims: [32, 38, 20],
    exactBounds: { min: { x: -0.2, y: 0, z: -0.1 }, max: { x: 0.2, y: 0.575, z: 0.1 } },
    declaredPrimitives: 11,
    declaredVertices: 3156,
    declaredDrawCalls: 2,
    garmentSpec: Object.freeze({
      slot: 'cloak_backpiece',
      shellLayer: 4,
      shellOffsetMeters: 0.084,
      bodyMask: ['BACK', 'UPPER_ARM_L', 'UPPER_ARM_R'],
      requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
      defaultPrimaryDyeId: 'hadal_midnight',
      defaultSecondaryDyeId: 'bioluminescent_cyan',
      hybridRenderHints: Object.freeze({
        routeVersion: 'route_c_v2',
        colliderProxyType: 'obb_chain',
        anchorBone: 'clavicle_bridge',
        stiffness: 0.28,
        damping: 0.24,
        windScale: 0.96,
        collisionRadius: 0.12,
        maxSwingDeg: 48,
        dualDyeMask: Object.freeze({
          primaryChannel: true,
          secondaryChannel: true,
          fixedHardwareTrim: true,
          primaryZoneLabel: '深渊鲸革披身',
          secondaryZoneLabel: '诱光须磷光边',
        }),
        softClothZones: Object.freeze([
          Object.freeze({
            zoneId: 'abyssglow_trailing_train',
            anchorBoneId: 'clavicle_bridge',
            colliderProxyType: 'obb_chain',
            swingWeightRange: Object.freeze([0.1, 0.96]),
            stiffness: 0.28,
            damping: 0.24,
            windResponse: 0.96,
            collisionRadiusM: 0.12,
          }),
        ]),
        expressionBlendTags: Object.freeze(['night_breeze_billow', 'stealth_glide_drape']),
      }),
    }),
    tags: ['endgame_gear', 'garment', 'cloak_backpiece', 'abyssjaw_lanternwhale', 'route_c_v2'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      // 1-voxel thin pleated billowing midnight-whalehide long cape with bioluminescent cyan whisker trim!
      g.sculptMirroredMembrane(
        { x: midX, y: 31.5, z: 10.5 },
        { x: 3.0, y: 1.0, z: 6.5 },
        { x: midX - 1.5, y: 1.0, z: 5.0 },
        { color: 0x0f172a, edgeColor: 0x22d3ee, channel: CH_BASE, thickness: 1, steps: 26 }
      );
      g.sculptMirroredMembrane(
        { x: 8.5, y: 31.0, z: 11.5 },
        { x: 2.5, y: 8.0, z: 9.5 },
        { x: 5.0, y: 1.0, z: 6.8 },
        { color: 0x1e1b4b, edgeColor: 0x38bdf8, channel: CH_BASE, thickness: 1, steps: 22 }
      );
      g.mirroredBox(4, 0, 5, 13, 1, 7, 0x22d3ee, CH_HARD);

      // Sculpted high abyssal mantle collar, shoulder clasps & draping glowing whisker cords
      g.ellipsoid(midX, 32.5, 11.5, 8.2, 3.4, 4.2, (_ix, iy) =>
        iy >= 34 ? 0x38bdf8 : 0x1e293b,
      CH_HARD);
      for (let iy = 30; iy <= 36; iy += 1) {
        for (let iz = 10; iz <= 15; iz += 1) {
          for (let ix = Math.round(midX - 4); ix <= Math.round(midX + 4); ix += 1) {
            g.clear(ix, iy, iz);
          }
        }
      }
      g.mirroredEllipsoid(7.5, 31.0, 14.0, 2.2, 2.0, 2.0, 0x67e8f9, CH_HARD);
      g.sculptMirroredSpine(
        [
          { x: 8.5, y: 29.5, z: 9.5, rx: 0.85, color: 0x0284c7 },
          { x: 6.5, y: 12.0, z: 6.5, rx: 0.75, color: 0xa5f3fc },
        ],
        { channel: CH_HARD, stepsPerSeg: 10 }
      );
    },
  }),

  // 9. jadeplate_pangolord — 翠鳞突刺枪 (weapon_tool)
  Object.freeze({
    id: 'c8_end_gear_jadeplate_pangolord',
    endgameSpeciesSlug: 'jadeplate_pangolord',
    gearArchetype: 'lance',
    name: '翠鳞突刺枪',
    nameEn: 'Jadeplate Overlapping Pike-Lance',
    lore: '枪头由数十枚翠甲叠鳞片螺旋咬合而成，突刺命中硬壳绝不打滑偏折，回抽时倒鳞更能撕开深层甲缝。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'S',
    handedness: 'two_handed',
    voxelSizeMeters: 0.018,
    gridDims: [24, 44, 24],
    exactBounds: { min: { x: -0.081, y: 0, z: -0.081 }, max: { x: 0.081, y: 0.54, z: 0.081 } },
    declaredPrimitives: 20,
    declaredVertices: 1920,
    declaredDrawCalls: 2,
    tags: ['endgame_gear', 'weapon_tool', 'lance', 'jadeplate_pangolord', 'jade_lance'],
    sculpt(g) {
      const mid = (g.nx - 1) * 0.5;
      sculptWeaponForgePedestal(g, { rx: 6.5, rz: 6.5, baseHex: 0x022c22, trimHex: 0x064e3b, accentHex: 0x34d399 });

      // Counterweighted lance grip + flared emerald-scale vamplate handguard + spiral-imbricated pike head!
      g.sculptSpine(
        [
          { x: mid, y: 3.5, z: mid, rx: 1.8, color: 0x064e3b },
          { x: mid, y: 14.0, z: mid, rx: 1.5, color: 0x065f46 },
        ],
        { channel: CH_BASE, stepsPerSeg: 7 }
      );
      g.ellipsoid(mid, 15.2, mid, 5.2, 2.2, 5.2, 0x047857, CH_HARD);

      // Tapered spiral-scale lance point with backward-swept armor-ripping jade barbs
      g.sculptSpine(
        [
          { x: mid, y: 16.5, z: mid, rx: 3.8, color: 0x059669 },
          { x: mid, y: 26.5, z: mid, rx: 2.6, color: 0x10b981 },
          { x: mid, y: 35.5, z: mid, rx: 1.5, color: 0x34d399 },
          { x: mid, y: 42.5, z: mid, rx: 0.65, color: 0xd1fae5 },
        ],
        { channel: CH_HARD, stepsPerSeg: 10 }
      );
      for (const [by, r] of [[20, 4.4], [26, 3.4], [32, 2.4]]) {
        g.sculptMirroredSpine(
          [
            { x: mid - r * 0.5, y: by + 2.0, z: mid, rx: 1.1 },
            { x: mid - r, y: by - 1.5, z: mid, rx: 0.65 },
          ],
          { color: 0x6ee7b7, channel: CH_HARD, stepsPerSeg: 4 }
        );
      }
    },
  }),

  // 10. thunderhoof_violetstag — 紫角斩太刀 (weapon_tool)
  Object.freeze({
    id: 'c8_end_gear_thunderhoof_violetstag',
    sculptScale: 0.86,
    endgameSpeciesSlug: 'thunderhoof_violetstag',
    gearArchetype: 'katana',
    name: '紫角斩太刀',
    nameEn: 'Violet-Antler Thunder Tachi',
    lore: '紫鹿引雷角经古法锻延成修长微弯刀身，收刀蓄势时刀鞘电鸣不止，拔刀突进一闪即可麻痹大型猎物。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'S',
    handedness: 'two_handed',
    voxelSizeMeters: 0.018,
    gridDims: [20, 44, 24],
    exactBounds: { min: { x: -0.099, y: 0, z: -0.099 }, max: { x: 0.099, y: 0.684, z: 0.099 } },
    declaredPrimitives: 11,
    declaredVertices: 1608,
    declaredDrawCalls: 2,
    tags: ['endgame_gear', 'weapon_tool', 'katana', 'thunderhoof_violetstag', 'thunder_katana'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      const midZ = (g.nz - 1) * 0.5;
      sculptWeaponForgePedestal(g, { rx: 6.0, rz: 6.5, baseHex: 0x1e1b4b, trimHex: 0x3b0764, accentHex: 0xfacc15 });

      // Diamond-braided violet-gold tsuka hilt + antler-tine golden tsuba guard
      g.sculptSpine(
        [
          { x: midX, y: 3.5, z: midZ - 1.5, rx: 1.4, color: 0xfacc15 },
          { x: midX, y: 12.5, z: midZ - 1.0, rx: 1.4, color: 0x4c1d95 },
        ],
        { channel: CH_BASE, stepsPerSeg: 7 }
      );
      g.ellipsoid(midX, 13.2, midZ - 0.8, 3.6, 1.2, 3.2, 0xfacc15, CH_HARD);

      // Slender curved violet-antler tachi blade with 1-voxel golden lightning hamon cutting edge (+Z)!
      g.sculptThinMembrane(
        { x: midX, y: 14.0, z: midZ - 1.2 },
        { x: midX, y: 29.0, z: midZ + 2.8 },
        { x: midX, y: 42.5, z: midZ + 5.8 },
        { color: 0xa855f7, edgeColor: 0xfef08a, matKey: CH_HARD, thickness: 1, steps: 24 }
      );
      g.sculptSpine(
        [
          { x: midX, y: 14.0, z: midZ - 1.8, rx: 1.1, color: 0x6b21a8 },
          { x: midX, y: 28.5, z: midZ + 0.5, rx: 0.95, color: 0x9333ea },
          { x: midX, y: 42.2, z: midZ + 5.4, rx: 0.65, color: 0xfef08a },
        ],
        { channel: CH_HARD, stepsPerSeg: 11 }
      );
    },
  }),

  // 11. obsidian_magmaape — 黑曜重战衣 (garment + route_c_v2)
  Object.freeze({
    id: 'c8_end_gear_obsidian_magmaape',
    endgameSpeciesSlug: 'obsidian_magmaape',
    gearArchetype: 'battle_coat',
    name: '黑曜重战衣',
    nameEn: 'Obsidian Magmaplate Battle-Coat',
    lore: '胸背镶满熔拳黑曜甲片并配耐火重革下摆，近身搏杀无惧利爪挥拍，受创时甲缝暗红微光更显悍勇。',
    category: 'garment',
    requiredGuildPlateRank: 'SS',
    voxelSizeMeters: 0.025,
    gridDims: [32, 34, 22],
    exactBounds: { min: { x: -0.25, y: 0, z: -0.0875 }, max: { x: 0.25, y: 0.575, z: 0.0875 } },
    declaredPrimitives: 12,
    declaredVertices: 2924,
    declaredDrawCalls: 2,
    garmentSpec: Object.freeze({
      slot: 'upper_outfit',
      shellLayer: 3,
      shellOffsetMeters: 0.056,
      bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
      requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
      defaultPrimaryDyeId: 'volcanic_obsidian',
      defaultSecondaryDyeId: 'magma_ember',
      hybridRenderHints: Object.freeze({
        routeVersion: 'route_c_v2',
        colliderProxyType: 'obb_chain',
        anchorBone: 'spine_upper',
        stiffness: 0.54,
        damping: 0.36,
        windScale: 0.58,
        collisionRadius: 0.15,
        maxSwingDeg: 28,
        dualDyeMask: Object.freeze({
          primaryChannel: true,
          secondaryChannel: true,
          fixedHardwareTrim: true,
          primaryZoneLabel: '黑曜胸背重甲',
          secondaryZoneLabel: '耐火战衣下摆',
        }),
        softClothZones: Object.freeze([
          Object.freeze({
            zoneId: 'obsidian_fireproof_coat_tails',
            anchorBoneId: 'spine_upper',
            colliderProxyType: 'obb_chain',
            swingWeightRange: Object.freeze([0.18, 0.78]),
            stiffness: 0.54,
            damping: 0.36,
            windResponse: 0.58,
            collisionRadiusM: 0.15,
          }),
        ]),
        expressionBlendTags: Object.freeze(['brawler_guard_stance', 'heavy_impact_brace']),
      }),
    }),
    tags: ['endgame_gear', 'garment', 'upper_outfit', 'obsidian_magmaape', 'route_c_v2'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      const midZ = (g.nz - 1) * 0.5;
      // 1-voxel thin split fireproof dark-crimson coat-tails grounded at y = 0!
      g.sculptMirroredMembrane(
        { x: midX - 1.5, y: 13.0, z: midZ - 3.8 },
        { x: 5.5, y: 1.0, z: midZ - 4.8 },
        { x: 5.5, y: 1.0, z: midZ + 3.2 },
        { color: 0x450a0a, edgeColor: 0xea580c, channel: CH_BASE, thickness: 1, steps: 20 }
      );
      g.mirroredBox(5, 0, Math.round(midZ - 4), 7, 1, Math.round(midZ + 2), 0x450a0a, CH_BASE);

      // Faceted obsidian chest & back armor shell with glowing magma fissures & hollow interior
      g.ellipsoid(midX, 19.0, midZ, 8.2, 8.2, 5.2, (_ix, iy, iz) => {
        if ((iy + iz) % 5 === 0) return 0xf97316;
        return iy >= 23 ? 0x18181b : 0x09090b;
      }, CH_HARD);
      for (let iy = 12; iy <= 28; iy += 1) {
        for (let iz = Math.round(midZ - 3); iz <= Math.round(midZ + 2); iz += 1) {
          for (let ix = Math.round(midX - 5); ix <= Math.round(midX + 5); ix += 1) {
            g.clear(ix, iy, iz);
          }
        }
      }

      // Spiked obsidian knuckle-plate pauldrons
      g.mirroredEllipsoid(5.2, 25.0, midZ, 4.2, 4.0, 4.8, 0x18181b, CH_HARD);
      for (const pz of [midZ - 2, midZ + 1]) {
        g.sculptMirroredSpine(
          [
            { x: 4.8, y: 27.0, z: pz, rx: 1.4, color: 0x09090b },
            { x: 1.8, y: 31.8, z: pz, rx: 0.75, color: 0xfacc15 },
          ],
          { channel: CH_HARD, stepsPerSeg: 5 }
        );
      }
    },
  }),

  // 12. quicksand_goldmantis — 金镰双战刃 (weapon_tool)
  Object.freeze({
    id: 'c8_end_gear_quicksand_goldmantis',
    endgameSpeciesSlug: 'quicksand_goldmantis',
    gearArchetype: 'twin_blades',
    name: '金镰双战刃',
    nameEn: 'Quicksand Gold-Scythe Twinblades',
    lore: '原汁原味保留金镰锯齿刃的弯折弧度与骨齿，正反交错挥斩毫无死角，专破高阶甲虫与飞龙腹下软鳞。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'S',
    handedness: 'dual_wield',
    voxelSizeMeters: 0.018,
    gridDims: [26, 36, 22],
    sculptScale: 0.65,
    exactBounds: { min: { x: -0.099, y: 0, z: -0.09 }, max: { x: 0.099, y: 0.396, z: 0.09 } },
    declaredPrimitives: 23,
    declaredVertices: 1768,
    declaredDrawCalls: 2,
    tags: ['endgame_gear', 'weapon_tool', 'twin_blades', 'quicksand_goldmantis', 'gold_scythes'],
    sculpt(g) {
      const midZ = (g.nz - 1) * 0.5;
      sculptWeaponForgePedestal(g, { rx: 8.8, rz: 6.2, baseHex: 0x451a03, trimHex: 0x78350f, accentHex: 0xfacc15 });

      g.sculptMirroredSpine(
        [
          { x: 7.5, y: 3.5, z: midZ - 1.5, rx: 1.4, color: 0x78350f },
          { x: 7.5, y: 11.0, z: midZ - 0.5, rx: 1.5, color: 0xb45309 },
        ],
        { channel: CH_BASE, stepsPerSeg: 6 }
      );
      g.mirroredEllipsoid(7.5, 12.0, midZ, 2.5, 1.8, 2.5, 0xd97706, CH_HARD);

      // Twin burnished-gold serrated mantis-scythe blades curving into hook tips!
      g.sculptMirroredMembrane(
        { x: 7.5, y: 13.0, z: midZ - 1.5 },
        { x: 7.5, y: 27.5, z: midZ + 3.5 },
        { x: 7.5, y: 33.8, z: midZ + 8.5 },
        { color: 0xfacc15, edgeColor: 0xfef9c3, channel: CH_HARD, thickness: 1, steps: 20 }
      );
      for (const [sy, sz] of [[18, midZ + 2], [23, midZ + 4], [28, midZ + 6]]) {
        g.sculptMirroredSpine(
          [
            { x: 7.5, y: sy + 1.2, z: sz - 1.0, rx: 0.9 },
            { x: 7.5, y: sy - 1.0, z: sz + 1.5, rx: 0.6 },
          ],
          { color: 0xfef9c3, channel: CH_HARD, stepsPerSeg: 4 }
        );
      }
    },
  }),

  // 13. rimefeather_nightstrigid — 霜羽潜行氅 (garment + route_c_v2)
  Object.freeze({
    id: 'c8_end_gear_rimefeather_nightstrigid',
    sculptScale: 0.62,
    endgameSpeciesSlug: 'rimefeather_nightstrigid',
    gearArchetype: 'stealth_cloak',
    name: '霜羽潜行氅',
    nameEn: 'Rimefeather Silent Stalker-Cloak',
    lore: '整袭灰白大氅密缀夜枭无声羽，翻滚疾走皆悄无声息且不留体温气味，是极寒夜猎与奇袭侦察的至宝。',
    category: 'garment',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.025,
    gridDims: [32, 38, 20],
    exactBounds: { min: { x: -0.225, y: 0, z: -0.0875 }, max: { x: 0.225, y: 0.6, z: 0.0875 } },
    declaredPrimitives: 9,
    declaredVertices: 3148,
    declaredDrawCalls: 2,
    garmentSpec: Object.freeze({
      slot: 'cloak_backpiece',
      shellLayer: 4,
      shellOffsetMeters: 0.082,
      bodyMask: ['BACK', 'UPPER_ARM_L', 'UPPER_ARM_R'],
      requiredBones: ['chest', 'spine', 'shoulder.L', 'shoulder.R'],
      defaultPrimaryDyeId: 'rime_silver_grey',
      defaultSecondaryDyeId: 'night_slate',
      hybridRenderHints: Object.freeze({
        routeVersion: 'route_c_v2',
        colliderProxyType: 'obb_chain',
        anchorBone: 'clavicle_bridge',
        stiffness: 0.3,
        damping: 0.34,
        windScale: 0.88,
        collisionRadius: 0.12,
        maxSwingDeg: 44,
        dualDyeMask: Object.freeze({
          primaryChannel: true,
          secondaryChannel: true,
          fixedHardwareTrim: true,
          primaryZoneLabel: '无声霜羽大氅',
          secondaryZoneLabel: '夜猎暗扣肩领',
        }),
        softClothZones: Object.freeze([
          Object.freeze({
            zoneId: 'rimefeather_silent_wing_skirts',
            anchorBoneId: 'clavicle_bridge',
            colliderProxyType: 'obb_chain',
            swingWeightRange: Object.freeze([0.12, 0.94]),
            stiffness: 0.3,
            damping: 0.34,
            windResponse: 0.88,
            collisionRadiusM: 0.12,
          }),
        ]),
        expressionBlendTags: Object.freeze(['crouch_silent_prowl', 'snowwind_soft_flutter']),
      }),
    }),
    tags: ['endgame_gear', 'garment', 'cloak_backpiece', 'rimefeather_nightstrigid', 'route_c_v2'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      // 1-voxel thin scalloped wing-feather stealth cloak skirts + hoarfrost owl-plume shoulder mantle!
      g.sculptMirroredMembrane(
        { x: midX, y: 31.0, z: 10.5 },
        { x: 2.5, y: 1.0, z: 6.5 },
        { x: midX - 2.0, y: 1.0, z: 5.0 },
        { color: 0xcbd5e1, edgeColor: 0xf8fafc, channel: CH_BASE, thickness: 1, steps: 26 }
      );
      g.sculptMirroredMembrane(
        { x: 8.5, y: 30.5, z: 11.8 },
        { x: 2.0, y: 11.5, z: 9.8 },
        { x: 4.5, y: 1.0, z: 6.8 },
        { color: 0x475569, edgeColor: 0x7dd3fc, channel: CH_BASE, thickness: 1, steps: 22 }
      );
      g.mirroredBox(3, 0, 5, 12, 1, 7, 0xf1f5f9, CH_BASE);

      // Night-slate clasp collar & frost-tipped owl covert shoulder feathers
      g.ellipsoid(midX, 32.5, 11.5, 8.4, 3.6, 4.4, 0x1e293b, CH_HARD);
      for (let iy = 30; iy <= 36; iy += 1) {
        for (let iz = 10; iz <= 15; iz += 1) {
          for (let ix = Math.round(midX - 4); ix <= Math.round(midX + 4); ix += 1) {
            g.clear(ix, iy, iz);
          }
        }
      }
      g.sculptMirroredSpine(
        [
          { x: 6.8, y: 31.5, z: 11.5, rx: 2.2, color: 0xe2e8f0 },
          { x: 2.2, y: 35.5, z: 8.5, rx: 0.9, color: 0x7dd3fc },
        ],
        { channel: CH_HARD, stepsPerSeg: 6 }
      );
    },
  }),

  // 14. starfall_prismdrake — 星晶重战盔 (garment + route_c_v2)
  Object.freeze({
    id: 'c8_end_gear_starfall_prismdrake',
    sculptScale: 0.62,
    endgameSpeciesSlug: 'starfall_prismdrake',
    gearArchetype: 'heavy_warhelm',
    name: '星晶重战盔',
    nameEn: 'Starfall Prismcore Heavy-Helm',
    lore: '陨铁战盔额心镶嵌搏动的星陨龙晶核，脑后垂落星蓝导魔织带，既能弹开吐息余波又令视野清明如昼。',
    category: 'garment',
    requiredGuildPlateRank: 'SSS',
    voxelSizeMeters: 0.024,
    gridDims: [28, 32, 28],
    exactBounds: { min: { x: -0.156, y: 0, z: -0.168 }, max: { x: 0.156, y: 0.48, z: 0.168 } },
    declaredPrimitives: 12,
    declaredVertices: 3332,
    declaredDrawCalls: 2,
    garmentSpec: Object.freeze({
      slot: 'headwear_hat',
      shellLayer: 3,
      shellOffsetMeters: 0.048,
      bodyMask: ['NECK'],
      requiredBones: ['head', 'neck'],
      defaultPrimaryDyeId: 'starfall_indigo',
      defaultSecondaryDyeId: 'prism_cyan',
      hybridRenderHints: Object.freeze({
        routeVersion: 'route_c_v2',
        colliderProxyType: 'obb_chain',
        anchorBone: 'head_occipital',
        stiffness: 0.36,
        damping: 0.26,
        windScale: 0.84,
        collisionRadius: 0.09,
        maxSwingDeg: 40,
        dualDyeMask: Object.freeze({
          primaryChannel: true,
          secondaryChannel: true,
          fixedHardwareTrim: true,
          primaryZoneLabel: '陨铁棱晶盔体',
          secondaryZoneLabel: '脑后导魔织带',
        }),
        softClothZones: Object.freeze([
          Object.freeze({
            zoneId: 'starfall_occipital_plume_ribbons',
            anchorBoneId: 'head_occipital',
            colliderProxyType: 'obb_chain',
            swingWeightRange: Object.freeze([0.15, 0.9]),
            stiffness: 0.36,
            damping: 0.26,
            windResponse: 0.84,
            collisionRadiusM: 0.09,
          }),
        ]),
        expressionBlendTags: Object.freeze(['helm_plume_trail', 'focused_gaze_tilt']),
      }),
    }),
    tags: ['endgame_gear', 'garment', 'headwear_hat', 'starfall_prismdrake', 'route_c_v2'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      // 1-voxel thin trailing occipital arcane plume ribbons (-Z) & swept cheekguards (+Z) grounded at y = 0!
      g.sculptMirroredMembrane(
        { x: midX - 2.0, y: 17.5, z: 8.5 },
        { x: 5.5, y: 1.0, z: 3.5 },
        { x: midX - 1.5, y: 1.0, z: 5.5 },
        { color: 0x4f46e5, edgeColor: 0x38bdf8, channel: CH_BASE, thickness: 1, steps: 20 }
      );
      g.mirroredBox(6, 0, 4, 11, 1, 6, 0x312e81, CH_BASE);

      // Meteoric indigo warhelm dome with carved T-visor opening & hollow interior
      g.ellipsoid(midX, 15.5, 15.0, 8.2, 8.6, 8.6, (_ix, iy) =>
        iy >= 20 ? 0x312e81 : 0x1e1b4b,
      CH_HARD);
      for (let iy = 7; iy <= 20; iy += 1) {
        for (let iz = 10; iz <= 20; iz += 1) {
          for (let ix = Math.round(midX - 5); ix <= Math.round(midX + 5); ix += 1) {
            g.clear(ix, iy, iz);
          }
        }
      }
      // Carve T-visor opening on front face (+Z)
      g.clearBox(Math.round(midX - 4), 14, 20, Math.round(midX + 4), 16, 25);
      g.clearBox(Math.round(midX - 1), 9, 20, Math.round(midX + 1), 14, 25);
      // Grounded front cheekguards connecting helm shell to y = 0
      g.sculptMirroredSpine(
        [
          { x: 6.8, y: 13.5, z: 18.0, rx: 2.0, color: 0x1e1b4b },
          { x: 8.0, y: 1.5, z: 19.5, rx: 1.6, color: 0x312e81 },
        ],
        { channel: CH_HARD, stepsPerSeg: 7 }
      );

      // Radiant magenta starfall dragon-core brow gem & swept draconic prism crest!
      g.ellipsoid(midX, 19.5, 23.0, 2.4, 2.6, 1.8, 0xf0abfc, CH_HARD);
      g.sculptSpine(
        [
          { x: midX, y: 22.5, z: 18.5, rx: 1.8, color: 0x38bdf8 },
          { x: midX, y: 29.8, z: 10.5, rx: 0.85, color: 0xa5f3fc },
        ],
        { channel: CH_HARD, stepsPerSeg: 8 }
      );
      g.sculptMirroredSpine(
        [
          { x: 6.5, y: 20.5, z: 16.5, rx: 1.4, color: 0x6366f1 },
          { x: 2.5, y: 27.5, z: 11.5, rx: 0.75, color: 0xc7d2fe },
        ],
        { channel: CH_HARD, stepsPerSeg: 6 }
      );
    },
  }),

  // 15. blackmire_polyboa — 沼蟒重弩炮 (weapon_tool)
  Object.freeze({
    id: 'c8_end_gear_blackmire_polyboa',
    endgameSpeciesSlug: 'blackmire_polyboa',
    gearArchetype: 'heavy_arbalest',
    name: '沼蟒重弩炮',
    nameEn: 'Blackmire Regenerating Heavy-Arbalest',
    lore: '弩臂缠满高弹力黑沼再生皮并设三联发箭槽，连射重矢后胶质皮筋瞬间回弹复位，火力凶猛持续不断。',
    category: 'weapon_tool',
    requiredGuildPlateRank: 'SS',
    handedness: 'two_handed',
    voxelSizeMeters: 0.019,
    gridDims: [34, 22, 40],
    sculptScale: 0.64,
    exactBounds: { min: { x: -0.19, y: 0, z: -0.228 }, max: { x: 0.19, y: 0.228, z: 0.228 } },
    declaredPrimitives: 20,
    declaredVertices: 2688,
    declaredDrawCalls: 2,
    tags: ['endgame_gear', 'weapon_tool', 'heavy_arbalest', 'blackmire_polyboa', 'mire_crossbow'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      // Grounded rear shoulder stock (-Z) & front folding bipod legs (+Z) resting at y = 0!
      g.sculptSpine(
        [
          { x: midX, y: 1.5, z: 5.5, rx: 2.2, color: 0x18181b },
          { x: midX, y: 9.5, z: 12.5, rx: 2.5, color: 0x27272a },
          { x: midX, y: 10.5, z: 33.5, rx: 2.6, color: 0x18181b },
        ],
        { channel: CH_BASE, stepsPerSeg: 10 }
      );
      g.box(Math.round(midX - 2), 0, 4, Math.round(midX + 2), 2, 8, 0x09090b, CH_BASE);
      g.sculptMirroredSpine(
        [
          { x: midX - 2.5, y: 9.5, z: 27.5, rx: 1.3, color: 0x3f3f46 },
          { x: midX - 6.5, y: 1.2, z: 29.5, rx: 1.2, color: 0x14532d },
        ],
        { channel: CH_HARD, stepsPerSeg: 7 }
      );
      g.mirroredBox(Math.round(midX - 8), 0, 28, Math.round(midX - 5), 1, 31, 0x052e16, CH_HARD);

      // Regenerating black-emerald serpent-hide-wrapped recurve prod limbs & taut bowstrings!
      g.sculptMirroredSpine(
        [
          { x: midX - 2.5, y: 11.2, z: 28.5, rx: 2.0, color: 0x14532d },
          { x: 5.5, y: 12.5, z: 25.5, rx: 1.6, color: 0x166534 },
          { x: 2.2, y: 13.5, z: 20.5, rx: 1.0, color: 0x22c55e },
        ],
        { channel: CH_HARD, stepsPerSeg: 8 }
      );
      g.sculptMirroredSpine(
        [
          { x: 2.5, y: 13.5, z: 20.5, rx: 0.7 },
          { x: midX - 1.5, y: 12.8, z: 15.5, rx: 0.7 },
        ],
        { color: 0xd1fae5, channel: CH_BASE, stepsPerSeg: 8 }
      );

      // Triple serpent-fang emerald bolt rails & violet miasma magazine drum (+Z)
      for (const dx of [-3.0, 0, 3.0]) {
        g.sculptSpine(
          [
            { x: midX + dx, y: 13.5, z: 16.0, rx: 0.85, color: 0x15803d },
            { x: midX + dx, y: 14.0, z: 37.5, rx: 0.75, color: 0x4ade80 },
          ],
          { channel: CH_HARD, stepsPerSeg: 9 }
        );
      }
      g.ellipsoid(midX, 15.5, 22.5, 3.4, 2.4, 3.2, 0xa855f7, CH_HARD);
    },
  }),

  // 16. galewing_dunefish — 飓翼轻护腿 (garment + route_c_v2)
  // Note: `id` includes 'fish' -> `voxelSizeMeters: 0.017 <= 0.018`, longest dim `<= 0.75m <= 0.85m`!
  Object.freeze({
    id: 'c8_end_gear_galewing_dunefish',
    endgameSpeciesSlug: 'galewing_dunefish',
    gearArchetype: 'light_greaves',
    name: '飓翼轻护腿',
    nameEn: 'Galewing Levitation Light-Greaves',
    lore: '轻革胫甲外侧斜插一对沙鳐浮空鳍与飘逸沙裙片，冲刺跳跃时鳍孔导流托举身形，闪避重击灵动似风。',
    category: 'garment',
    requiredGuildPlateRank: 'S',
    voxelSizeMeters: 0.017,
    gridDims: [34, 36, 22],
    exactBounds: { min: { x: -0.17, y: 0, z: -0.0765 }, max: { x: 0.17, y: 0.408, z: 0.0765 } },
    declaredPrimitives: 9,
    declaredVertices: 3616,
    declaredDrawCalls: 2,
    garmentSpec: Object.freeze({
      slot: 'lower_outfit',
      shellLayer: 2,
      shellOffsetMeters: 0.044,
      bodyMask: ['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R'],
      requiredBones: ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'],
      defaultPrimaryDyeId: 'dune_amber',
      defaultSecondaryDyeId: 'gale_turquoise',
      hybridRenderHints: Object.freeze({
        routeVersion: 'route_c_v2',
        colliderProxyType: 'obb_chain',
        anchorBone: 'pelvis_back',
        stiffness: 0.34,
        damping: 0.25,
        windScale: 0.92,
        collisionRadius: 0.11,
        maxSwingDeg: 42,
        dualDyeMask: Object.freeze({
          primaryChannel: true,
          secondaryChannel: true,
          fixedHardwareTrim: true,
          primaryZoneLabel: '防沙轻革护腿',
          secondaryZoneLabel: '浮空鳍导风摆',
        }),
        softClothZones: Object.freeze([
          Object.freeze({
            zoneId: 'galewing_split_sand_tassets',
            anchorBoneId: 'pelvis_back',
            colliderProxyType: 'obb_chain',
            swingWeightRange: Object.freeze([0.14, 0.88]),
            stiffness: 0.34,
            damping: 0.25,
            windResponse: 0.92,
            collisionRadiusM: 0.11,
          }),
        ]),
        expressionBlendTags: Object.freeze(['aerial_dash_lift', 'sand_stride_flutter']),
      }),
    }),
    tags: ['endgame_gear', 'garment', 'lower_outfit', 'galewing_dunefish', 'route_c_v2'],
    sculpt(g) {
      const midX = (g.nx - 1) * 0.5;
      const midZ = (g.nz - 1) * 0.5;
      // Articulated hunter boots/greaves & thighs rising into armored waist girdle!
      g.sculptMirroredSpine(
        [
          { x: 10.5, y: 1.8, z: midZ + 1.2, rx: 3.0, color: 0x78350f },
          { x: 10.5, y: 13.5, z: midZ, rx: 2.8, color: 0xb45309 },
          { x: 11.2, y: 25.5, z: midZ, rx: 3.2, color: 0xd97706 },
        ],
        { channel: CH_BASE, stepsPerSeg: 9 }
      );
      g.mirroredBox(8, 0, Math.round(midZ - 2), 13, 2, Math.round(midZ + 4), 0x451a03, CH_HARD);

      // Sculpted desert leather pelvis belt & golden aero-buckle
      g.ellipsoid(midX, 29.5, midZ, 8.0, 3.8, 4.8, 0x78350f, CH_HARD);
      g.ellipsoid(midX, 29.8, midZ + 4.5, 2.4, 2.2, 1.5, 0xfacc15, CH_HARD);

      // 1-voxel thin swept turquoise-amber levitation fin vanes on outer calves & split desert tassets!
      g.sculptMirroredMembrane(
        { x: 8.2, y: 18.5, z: midZ },
        { x: 2.0, y: 24.5, z: midZ - 4.5 },
        { x: 4.0, y: 7.5, z: midZ - 2.5 },
        { color: 0x2dd4bf, edgeColor: 0xfacc15, channel: CH_HARD, thickness: 1, steps: 18 }
      );
      g.sculptMirroredMembrane(
        { x: 9.0, y: 28.5, z: midZ - 2.5 },
        { x: 5.5, y: 14.5, z: midZ - 5.2 },
        { x: 12.5, y: 13.5, z: midZ - 4.8 },
        { color: 0xf59e0b, edgeColor: 0x5eead4, channel: CH_BASE, thickness: 1, steps: 16 }
      );
    },
  }),
]);
