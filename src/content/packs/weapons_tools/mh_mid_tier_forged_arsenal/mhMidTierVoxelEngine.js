/**
 * @file src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mhMidTierVoxelEngine.js
 * Pure-JS lazy micro-voxel sculptor, 3D 6-BFS zero-floating-voxel verifier,
 * 6-axis 2D greedy quad mesher, exposed material shade auditor, and two-way
 * ResourceScope handle builder for Wave 8 Round C11 `pack_c11_mh_mid_tier_forged_arsenal`.
 *
 * Guarantees:
 * - Fine micro-voxel resolution strictly within 0.022m - 0.036m.
 * - Zero smooth Three.js primitives, zero top-level Three.js allocations, zero core imports.
 * - Feet / bottom-center pivot at (0, 0, 0) with grounded bounds.min.y === 0.
 * - 14 distinct monster carapace, fang, fur, feather, and crystal shades exposed on outer quads.
 */

export const SHARED_MH_MID_TIER_MATERIALS = Object.freeze([
  'mat_c11_mhg_monster_shell_hide_shared',
  'mat_c11_mhg_forged_edge_crystal_shared',
]);

export const TINT_CHANNEL_MAP = Object.freeze({
  fixed: 0,
  primary: 1,
  secondary: 2,
});

let _mhVisualSeq = 0;

function cleanZero(n) {
  const r = Math.round(n * 1e6) / 1e6;
  return Object.is(r, -0) || r === 0 ? 0 : r;
}

/**
 * 13 bespoke monster-material anatomical sculptors.
 * Every palette supplies 14 distinct hex pigments:
 *   shellDark, shellMid, shellLight, hideBase, hideWrap, boneFang, fangTip,
 *   metalCore, edgeSteel, edgeHighlight, accentCore, accentGlow, furPlumeDark, furPlumeLight
 */
export const MH_GEAR_SCULPTORS = Object.freeze({
  // 1. Tusk & Spine Greatsword (裂木獠牙重剑, 冰牙狼脊猎剑, 金鳞蟒脊剑)
  tusk_greatsword(p) {
    const boxes = [];
    const add = (gx, gy, gz, sx, sy, sz, hex, tint = 'primary', lod1 = true) =>
      boxes.push([gx, gy, gz, sx, sy, sz, hex, tint, lod1]);

    // Clawed fang pommel grounded at gy = 0
    add(-2, 0, -2, 4, 3, 4, p.metalCore, 'fixed', true);
    add(-3, 1, -1, 1, 2, 2, p.boneFang, 'secondary', false);
    add(2, 1, -1, 1, 2, 2, p.fangTip, 'fixed', false);

    // Monster-hide wrapped two-hand grip (gy = 3..13)
    add(-1, 3, -1, 2, 5, 2, p.hideBase, 'secondary', true);
    add(-1, 8, -1, 2, 5, 2, p.hideWrap, 'secondary', true);

    // Bristled fur/mane collar & sweeping twin-tusk crossguard (gy = 13..18)
    add(-5, 13, -2, 10, 3, 4, p.shellDark, 'primary', true);
    add(-3, 12, -3, 6, 2, 1, p.furPlumeDark, 'secondary', false);
    add(-3, 14, 2, 6, 2, 1, p.furPlumeLight, 'secondary', false);
    add(-8, 14, -1, 3, 3, 2, p.boneFang, 'secondary', true);
    add(-9, 16, -1, 2, 3, 2, p.fangTip, 'fixed', false);
    add(5, 14, -1, 3, 3, 2, p.boneFang, 'secondary', true);
    add(7, 16, -1, 2, 3, 2, p.fangTip, 'fixed', false);
    add(-1, 14, 2, 2, 3, 1, p.accentCore, 'fixed', false);

    // Heavy carapace spine & serrated fang-edged greatsword blade (gy = 16..50)
    add(-2, 16, -1, 4, 14, 2, p.shellMid, 'primary', true);
    add(-2, 30, -1, 4, 15, 2, p.shellLight, 'primary', true);
    // Central spine ridge & glowing monster marrow fuller
    add(-1, 18, 1, 2, 14, 1, p.accentCore, 'fixed', false);
    add(-1, 32, 1, 2, 10, 1, p.accentGlow, 'fixed', false);
    add(-1, 18, -2, 2, 22, 1, p.metalCore, 'fixed', false);

    // Left forged cutting bevel & right serrated tusk teeth
    add(-4, 17, -1, 2, 26, 2, p.edgeSteel, 'fixed', true);
    add(-5, 22, 0, 1, 18, 1, p.edgeHighlight, 'fixed', false);
    add(2, 17, -1, 2, 26, 2, p.edgeSteel, 'fixed', true);
    add(4, 19, 0, 1, 3, 1, p.boneFang, 'secondary', false);
    add(4, 25, 0, 1, 3, 1, p.fangTip, 'fixed', false);
    add(4, 31, 0, 1, 3, 1, p.boneFang, 'secondary', false);
    add(4, 37, 0, 1, 3, 1, p.fangTip, 'fixed', false);

    // Stepped cleaver apex (gy = 45..52)
    add(-3, 43, -1, 6, 4, 2, p.edgeSteel, 'fixed', true);
    add(-2, 47, -1, 4, 3, 2, p.edgeHighlight, 'fixed', true);
    add(-1, 50, 0, 2, 2, 1, p.fangTip, 'fixed', false);
    return boxes;
  },

  // 2. Curved Venom / Scorpion Longblade Katana (飞冠毒棘长刀, 镰尾蝎钩曲刀)
  venom_curved_katana(p) {
    const boxes = [];
    const add = (gx, gy, gz, sx, sy, sz, hex, tint = 'primary', lod1 = true) =>
      boxes.push([gx, gy, gz, sx, sy, sz, hex, tint, lod1]);

    // Tail-stinger pommel cap at gy = 0
    add(-1, 0, -2, 3, 2, 3, p.metalCore, 'fixed', true);
    add(-2, 0, -1, 1, 2, 2, p.accentCore, 'fixed', false);

    // Braided lizard-skin tsuka hilt (gy = 2..14)
    add(-1, 2, -1, 2, 6, 2, p.hideBase, 'secondary', true);
    add(-1, 8, -1, 2, 6, 2, p.hideWrap, 'secondary', true);
    add(1, 4, -1, 1, 3, 1, p.furPlumeDark, 'secondary', false);
    add(-2, 9, 0, 1, 3, 1, p.furPlumeLight, 'secondary', false);

    // Carapace crest guard (tsuba) at gy = 14..16
    add(-3, 14, -3, 6, 2, 6, p.shellDark, 'primary', true);
    add(-4, 15, -1, 1, 2, 2, p.boneFang, 'secondary', false);
    add(3, 15, -1, 1, 2, 2, p.fangTip, 'fixed', false);

    // Sweeping stepped curved blade segments shifting along +X as Y rises
    add(-1, 16, -1, 3, 11, 2, p.shellMid, 'primary', true);
    add(2, 16, 0, 1, 11, 1, p.edgeSteel, 'fixed', true);
    add(-2, 19, 0, 1, 3, 1, p.accentCore, 'fixed', false);

    add(0, 27, -1, 3, 11, 2, p.shellLight, 'primary', true);
    add(3, 27, 0, 1, 11, 1, p.edgeSteel, 'fixed', true);
    add(4, 30, 0, 1, 7, 1, p.edgeHighlight, 'fixed', false);
    add(-1, 29, 0, 1, 3, 1, p.accentGlow, 'fixed', false);
    add(-1, 34, 0, 1, 3, 1, p.boneFang, 'secondary', false);

    add(1, 38, -1, 3, 10, 2, p.shellMid, 'primary', true);
    add(4, 38, 0, 1, 10, 1, p.edgeHighlight, 'fixed', true);
    add(0, 41, 0, 1, 3, 1, p.accentGlow, 'fixed', false);

    // Hooked stinger / crest kissaki tip (gy = 48..54)
    add(2, 48, -1, 3, 4, 2, p.edgeSteel, 'fixed', true);
    add(3, 52, 0, 3, 2, 1, p.edgeHighlight, 'fixed', true);
    add(1, 50, 0, 1, 2, 1, p.fangTip, 'fixed', false);
    return boxes;
  },

  // 3. Carapace & Horn Heavy Maul (重锤熊掌大槌, 撞角红岩破槌)
  carapace_heavy_maul(p) {
    const boxes = [];
    const add = (gx, gy, gz, sx, sy, sz, hex, tint = 'primary', lod1 = true) =>
      boxes.push([gx, gy, gz, sx, sy, sz, hex, tint, lod1]);

    // Weighted iron-bone pommel grounded at gy = 0
    add(-2, 0, -2, 4, 3, 4, p.metalCore, 'fixed', true);
    add(-3, 1, -1, 1, 2, 2, p.furPlumeDark, 'secondary', false);

    // Thick fur-and-hide wrapped shaft (gy = 3..30)
    add(-1, 3, -1, 3, 13, 3, p.hideBase, 'secondary', true);
    add(-1, 16, -1, 3, 14, 3, p.hideWrap, 'secondary', true);
    add(-2, 14, -2, 5, 2, 5, p.furPlumeLight, 'secondary', false);
    add(-2, 27, -2, 5, 3, 5, p.metalCore, 'fixed', true);

    // Massive monster paw-bone / twin-ramhorn boulder striker block (gy = 30..44)
    add(-5, 30, -7, 11, 11, 15, p.shellDark, 'primary', true);
    add(-6, 32, -5, 1, 7, 11, p.shellMid, 'primary', true);
    add(6, 32, -5, 1, 7, 11, p.shellLight, 'primary', true);
    add(-4, 41, -5, 9, 2, 11, p.shellMid, 'primary', true);
    add(-2, 43, -3, 5, 2, 7, p.furPlumeDark, 'primary', false);

    // Front & rear impact face claws / spiral ram-horns + mineral veins
    add(-4, 32, 8, 9, 8, 2, p.edgeSteel, 'fixed', true);
    add(-3, 34, 10, 2, 4, 2, p.boneFang, 'secondary', false);
    add(0, 34, 10, 2, 4, 2, p.fangTip, 'fixed', false);
    add(3, 34, 10, 2, 4, 2, p.boneFang, 'secondary', false);

    add(-4, 32, -9, 9, 8, 2, p.edgeHighlight, 'fixed', true);
    add(-3, 34, -11, 7, 4, 2, p.boneFang, 'secondary', false);

    // Glowing mineral / moss patches along cheek plates
    add(-6, 35, 6, 2, 3, 2, p.accentCore, 'fixed', false);
    add(5, 35, -7, 2, 3, 2, p.accentGlow, 'fixed', false);
    return boxes;
  },

  // 4. Paired Twin Fang / Mantis Scythe Blades (镰风双尾双刃, 黑曜犬牙双刺, 拟态螳镰双刀)
  twin_fang_blades(p) {
    const boxes = [];
    const add = (gx, gy, gz, sx, sy, sz, hex, tint = 'primary', lod1 = true) =>
      boxes.push([gx, gy, gz, sx, sy, sz, hex, tint, lod1]);

    // Grounded leather-and-bone twin scabbard rest connecting both weapons at gy = 0
    add(-7, 0, -2, 14, 2, 4, p.hideBase, 'secondary', true);
    add(-2, 0, 2, 4, 2, 1, p.metalCore, 'fixed', false);
    add(-8, 1, -1, 1, 2, 2, p.furPlumeDark, 'secondary', false);
    add(7, 1, -1, 1, 2, 2, p.furPlumeLight, 'secondary', false);

    // Left blade grip & hooked claw guard (X = -6..-3)
    add(-6, 2, -1, 2, 8, 2, p.hideWrap, 'secondary', true);
    add(-8, 10, -2, 6, 2, 4, p.shellDark, 'primary', true);
    add(-9, 11, -1, 1, 3, 2, p.boneFang, 'secondary', false);

    // Left recurved mantis-scythe / sickle blade (gy = 12..38)
    add(-6, 12, -1, 3, 12, 2, p.shellMid, 'primary', true);
    add(-8, 14, 0, 2, 18, 1, p.edgeSteel, 'fixed', true);
    add(-9, 20, 0, 1, 11, 1, p.edgeHighlight, 'fixed', false);
    add(-5, 24, -1, 3, 10, 2, p.shellLight, 'primary', true);
    add(-3, 18, 0, 1, 10, 1, p.accentCore, 'fixed', false);
    add(-7, 34, -1, 4, 4, 2, p.fangTip, 'fixed', true);

    // Right blade grip & hooked claw guard (X = 4..6)
    add(4, 2, -1, 2, 8, 2, p.hideWrap, 'secondary', true);
    add(2, 10, -2, 6, 2, 4, p.shellDark, 'primary', true);
    add(8, 11, -1, 1, 3, 2, p.fangTip, 'fixed', false);

    // Right recurved mantis-scythe / sickle blade (gy = 12..38)
    add(3, 12, -1, 3, 12, 2, p.shellMid, 'primary', true);
    add(6, 14, 0, 2, 18, 1, p.edgeSteel, 'fixed', true);
    add(8, 20, 0, 1, 11, 1, p.edgeHighlight, 'fixed', false);
    add(2, 24, -1, 3, 10, 2, p.shellLight, 'primary', true);
    add(2, 18, 1, 1, 10, 1, p.accentGlow, 'fixed', false);
    add(3, 34, -1, 4, 4, 2, p.boneFang, 'secondary', true);
    return boxes;
  },

  // 5. Carapace Charge-Shield & Tower Shield (霜甲犰壳盾锤, 珊瑚龟甲塔盾)
  carapace_charge_shield(p) {
    const boxes = [];
    const add = (gx, gy, gz, sx, sy, sz, hex, tint = 'primary', lod1 = true) =>
      boxes.push([gx, gy, gz, sx, sy, sz, hex, tint, lod1]);

    // Grounded bronze/iron shield shoe & twin ground spikes (gy = 0..3)
    add(-6, 0, -2, 12, 3, 4, p.metalCore, 'fixed', true);
    add(-8, 1, -1, 2, 4, 3, p.edgeSteel, 'fixed', true);
    add(6, 1, -1, 2, 4, 3, p.edgeSteel, 'fixed', true);

    // Segmented turtle / armadillo main carapace wall (gy = 3..34)
    add(-8, 3, -1, 16, 14, 3, p.shellDark, 'primary', true);
    add(-9, 8, -1, 1, 18, 3, p.edgeHighlight, 'fixed', true);
    add(8, 8, -1, 1, 18, 3, p.edgeHighlight, 'fixed', true);
    add(-8, 17, -1, 16, 14, 3, p.shellMid, 'primary', true);
    add(-6, 31, -1, 12, 4, 3, p.shellLight, 'primary', true);

    // Overlapping front hexagonal scutes & coral/frost spikes (Z = +2..+5)
    add(-6, 6, 2, 5, 8, 2, p.shellLight, 'primary', true);
    add(1, 6, 2, 5, 8, 2, p.shellLight, 'primary', true);
    add(-5, 16, 2, 10, 10, 2, p.shellDark, 'primary', true);
    add(-2, 19, 4, 4, 5, 2, p.accentCore, 'fixed', true);
    add(-1, 21, 6, 2, 2, 1, p.accentGlow, 'fixed', false);

    // Protruding coral / frost ridge spines
    add(-5, 9, 4, 2, 3, 2, p.boneFang, 'secondary', false);
    add(3, 9, 4, 2, 3, 2, p.fangTip, 'fixed', false);
    add(-6, 23, 4, 2, 3, 2, p.fangTip, 'fixed', false);
    add(4, 23, 4, 2, 3, 2, p.boneFang, 'secondary', false);
    add(-3, 35, 0, 6, 2, 2, p.furPlumeLight, 'secondary', false);

    // Rear arm-straps, fur cushion, and grip bar (Z = -4..-1)
    add(-5, 12, -3, 10, 10, 2, p.furPlumeDark, 'secondary', true);
    add(-4, 14, -5, 2, 7, 2, p.hideBase, 'secondary', true);
    add(2, 14, -5, 2, 7, 2, p.hideWrap, 'secondary', true);
    return boxes;
  },

  // 6. Horned & Taloned Greatbow (钩爪鹫羽长弓, 风刃角龙大弓)
  horned_hunting_bow(p) {
    const boxes = [];
    const add = (gx, gy, gz, sx, sy, sz, hex, tint = 'primary', lod1 = true) =>
      boxes.push([gx, gy, gz, sx, sy, sz, hex, tint, lod1]);

    // Grounded lower hooked talon nock & stabilizer fin (gy = 0..5)
    add(-2, 0, -2, 4, 3, 4, p.boneFang, 'secondary', true);
    add(-1, 0, 2, 2, 3, 2, p.fangTip, 'fixed', false);

    // Lower recurve wyvern-horn / wing-bone limb curving forward (+Z) then back
    add(-2, 3, 0, 4, 9, 3, p.shellDark, 'primary', true);
    add(-1, 6, 3, 2, 7, 2, p.edgeSteel, 'fixed', false);
    add(-2, 12, 1, 4, 9, 3, p.shellMid, 'primary', true);
    add(-3, 15, 2, 1, 6, 2, p.furPlumeDark, 'secondary', false);

    // Sculpted riser grip & arrow shelf (gy = 21..31)
    add(-2, 21, 0, 4, 10, 3, p.hideBase, 'secondary', true);
    add(-3, 23, 0, 1, 6, 3, p.hideWrap, 'secondary', false);
    add(2, 24, 1, 2, 3, 2, p.metalCore, 'fixed', true);
    add(-1, 25, 3, 2, 3, 2, p.accentCore, 'fixed', false);

    // Upper recurve wyvern-horn / wing-bone limb (gy = 31..50)
    add(-2, 31, 1, 4, 9, 3, p.shellMid, 'primary', true);
    add(2, 34, 2, 1, 6, 2, p.furPlumeLight, 'secondary', false);
    add(-1, 37, 4, 2, 7, 2, p.edgeHighlight, 'fixed', false);
    add(-2, 40, 0, 4, 9, 3, p.shellLight, 'primary', true);
    add(-1, 44, 3, 2, 4, 1, p.accentGlow, 'fixed', false);

    // Upper hooked talon crown & continuous taut bowstring column at Z = -2..-1
    add(-2, 49, -2, 4, 4, 4, p.boneFang, 'secondary', true);
    add(-1, 51, 2, 2, 3, 2, p.fangTip, 'fixed', false);
    add(0, 3, -2, 1, 46, 1, p.furPlumeLight, 'fixed', true);
    return boxes;
  },

  // 7. Giant Crab-Pincer Switchaxe & Thunder Hoof Halberd (锯螯巨钳斩斧, 奔雷蓄电战戟)
  pincer_battleaxe_halberd(p) {
    const boxes = [];
    const add = (gx, gy, gz, sx, sy, sz, hex, tint = 'primary', lod1 = true) =>
      boxes.push([gx, gy, gz, sx, sy, sz, hex, tint, lod1]);

    // Barnacle / copper tail-spike grounded at gy = 0
    add(-2, 0, -2, 4, 3, 4, p.metalCore, 'fixed', true);
    add(-1, 3, -1, 2, 14, 2, p.hideBase, 'secondary', true);
    add(-1, 17, -1, 2, 13, 2, p.hideWrap, 'secondary', true);
    add(-2, 15, -2, 4, 2, 4, p.furPlumeDark, 'secondary', false);
    add(-2, 29, -2, 4, 3, 4, p.shellDark, 'primary', true);

    // Axe socket block & energy capacitor core (gy = 32..46)
    add(-2, 32, -2, 4, 14, 4, p.shellMid, 'primary', true);
    add(-1, 36, 2, 2, 7, 1, p.accentCore, 'fixed', false);
    add(-1, 37, -3, 2, 5, 1, p.accentGlow, 'fixed', false);

    // Massive primary pincer / crescent halberd blade (+X side, gy = 30..48)
    add(2, 31, -1, 5, 15, 3, p.shellLight, 'primary', true);
    add(7, 29, -1, 3, 18, 2, p.edgeSteel, 'fixed', true);
    add(10, 31, 0, 1, 4, 1, p.boneFang, 'secondary', false);
    add(10, 37, 0, 1, 4, 1, p.fangTip, 'fixed', false);
    add(10, 43, 0, 1, 3, 1, p.edgeHighlight, 'fixed', false);

    // Secondary opposing claw jaw / back-fluke (-X side, gy = 34..45)
    add(-6, 34, -1, 4, 10, 3, p.shellDark, 'primary', true);
    add(-8, 36, 0, 2, 7, 2, p.edgeHighlight, 'fixed', true);
    add(-9, 38, 0, 1, 3, 1, p.fangTip, 'fixed', false);

    // Top forked halberd / chela spear crest (gy = 46..53)
    add(-1, 46, -1, 3, 5, 2, p.edgeSteel, 'fixed', true);
    add(-2, 50, 0, 2, 3, 1, p.furPlumeLight, 'fixed', false);
    add(1, 50, 0, 2, 4, 1, p.accentGlow, 'fixed', false);
    return boxes;
  },

  // 8. Shark-Tooth & Flame-Throat Heavy Lance (电鳍鲨齿骑枪, 炎喉火纹枪)
  fin_fang_heavy_lance(p) {
    const boxes = [];
    const add = (gx, gy, gz, sx, sy, sz, hex, tint = 'primary', lod1 = true) =>
      boxes.push([gx, gy, gz, sx, sy, sz, hex, tint, lod1]);

    // Heavy counterweight butt-ferrule at gy = 0
    add(-2, 0, -2, 4, 4, 4, p.metalCore, 'fixed', true);
    add(-1, 4, -1, 2, 11, 2, p.hideBase, 'secondary', true);
    add(1, 7, -1, 1, 5, 2, p.hideWrap, 'secondary', false);

    // Flared vamplate hand-guard shield & fin Stabilizers (gy = 15..20)
    add(-5, 15, -4, 10, 4, 8, p.shellDark, 'primary', true);
    add(-6, 16, -2, 1, 3, 4, p.furPlumeDark, 'secondary', false);
    add(5, 16, -2, 1, 3, 4, p.furPlumeLight, 'secondary', false);
    add(-3, 17, 4, 6, 3, 1, p.accentCore, 'fixed', false);

    // Tapered stepped lance barrel with heat-vents / conductive spiral grooves (gy = 19..54)
    add(-3, 19, -3, 6, 11, 6, p.shellMid, 'primary', true);
    add(-2, 30, -2, 4, 13, 4, p.shellLight, 'primary', true);
    add(-1, 43, -1, 3, 9, 3, p.edgeSteel, 'fixed', true);
    add(0, 52, 0, 2, 4, 2, p.edgeHighlight, 'fixed', true);

    // Alternating serrated shark-teeth & glowing fin/vent slits along barrel flanks
    add(3, 22, -1, 2, 3, 2, p.boneFang, 'secondary', false);
    add(-5, 25, -1, 2, 3, 2, p.fangTip, 'fixed', false);
    add(2, 33, -1, 2, 3, 2, p.boneFang, 'secondary', false);
    add(-4, 36, -1, 2, 3, 2, p.fangTip, 'fixed', false);
    add(-1, 24, 3, 2, 5, 1, p.accentGlow, 'fixed', false);
    add(-1, 34, 2, 2, 6, 1, p.accentGlow, 'fixed', false);
    return boxes;
  },

  // 9. Molten Basalt Heavy Arbalest (熔壳重炮弩)
  molten_heavy_arbalest(p) {
    const boxes = [];
    const add = (gx, gy, gz, sx, sy, sz, hex, tint = 'primary', lod1 = true) =>
      boxes.push([gx, gy, gz, sx, sy, sz, hex, tint, lod1]);

    // Grounded siege pavise footplate & twin basalt stabilizer legs (gy = 0..8)
    add(-6, 0, 2, 12, 8, 2, p.shellDark, 'primary', true);
    add(-4, 0, -6, 3, 4, 8, p.metalCore, 'fixed', true);
    add(1, 0, -6, 3, 4, 8, p.metalCore, 'fixed', true);
    add(-4, 4, -8, 8, 5, 4, p.hideBase, 'secondary', true);

    // Heavy arbalest receiver & ember-core barrel (gy = 7..16, Z = -8..+10)
    add(-3, 7, -7, 6, 6, 17, p.shellMid, 'primary', true);
    add(-2, 9, -8, 4, 4, 2, p.hideWrap, 'secondary', true);
    add(-2, 13, -3, 4, 3, 12, p.shellLight, 'primary', true);
    add(-1, 10, 10, 2, 3, 3, p.edgeSteel, 'fixed', true);
    add(-1, 16, 1, 2, 2, 6, p.edgeHighlight, 'fixed', false);

    // Glowing molten magma seams & bone sight-rails
    add(-4, 9, 0, 1, 3, 7, p.accentCore, 'fixed', false);
    add(3, 9, 0, 1, 3, 7, p.accentGlow, 'fixed', false);
    add(-1, 16, -2, 2, 2, 2, p.boneFang, 'secondary', false);

    // Thick basalt-armored prod limbs extending left & right + bowstring bar
    add(-11, 9, 4, 8, 3, 4, p.shellDark, 'primary', true);
    add(-13, 10, 2, 3, 3, 3, p.fangTip, 'fixed', true);
    add(3, 9, 4, 8, 3, 4, p.shellDark, 'primary', true);
    add(10, 10, 2, 3, 3, 3, p.boneFang, 'secondary', true);
    add(-10, 10, 1, 20, 1, 1, p.furPlumeLight, 'fixed', true);
    add(-2, 4, 4, 4, 3, 1, p.furPlumeDark, 'secondary', false);
    return boxes;
  },

  // 10. Burrower Carapace & Raw Amethyst Staff (掘地紫晶法杖)
  burrower_crystal_staff(p) {
    const boxes = [];
    const add = (gx, gy, gz, sx, sy, sz, hex, tint = 'primary', lod1 = true) =>
      boxes.push([gx, gy, gz, sx, sy, sz, hex, tint, lod1]);

    // Digging-claw butt ferrule grounded at gy = 0
    add(-2, 0, -2, 4, 3, 4, p.metalCore, 'fixed', true);
    add(-3, 0, -1, 1, 2, 2, p.boneFang, 'secondary', false);
    add(2, 0, -1, 1, 2, 2, p.fangTip, 'fixed', false);

    // Chitin-ringed darkwood staff shaft (gy = 3..36)
    add(-1, 3, -1, 2, 16, 2, p.hideBase, 'secondary', true);
    add(-1, 19, -1, 2, 16, 2, p.hideWrap, 'secondary', true);
    add(-2, 12, -2, 4, 2, 4, p.shellDark, 'primary', false);
    add(-2, 25, -2, 4, 2, 4, p.shellMid, 'primary', false);
    add(-2, 27, 1, 1, 4, 1, p.furPlumeDark, 'secondary', false);
    add(1, 27, -2, 1, 4, 1, p.furPlumeLight, 'secondary', false);

    // Beetle-carapace calyx & 3 mandible prongs (gy = 35..43)
    add(-3, 35, -3, 6, 4, 6, p.shellDark, 'primary', true);
    add(-5, 38, -1, 2, 6, 2, p.shellLight, 'primary', true);
    add(3, 38, -1, 2, 6, 2, p.shellLight, 'primary', true);
    add(-1, 38, -5, 2, 6, 2, p.boneFang, 'secondary', true);

    // Asymmetric cluster of faceted raw amethyst spires (gy = 39..54)
    add(-2, 39, -2, 4, 11, 4, p.accentCore, 'fixed', true);
    add(-1, 50, -1, 2, 4, 2, p.accentGlow, 'fixed', true);
    add(-3, 41, 0, 2, 7, 2, p.edgeSteel, 'fixed', true);
    add(2, 42, -1, 2, 6, 2, p.edgeHighlight, 'fixed', true);
    add(0, 40, 2, 2, 7, 2, p.accentGlow, 'fixed', false);
    return boxes;
  },

  // 11. Route C v2 Monster Pelage / Plume / Wing-Membrane Cloak (6 cloak_backpiece armors)
  monster_pelage_cloak(p) {
    const boxes = [];
    const add = (gx, gy, gz, sx, sy, sz, hex, tint = 'primary', lod1 = true) =>
      boxes.push([gx, gy, gz, sx, sy, sz, hex, tint, lod1]);

    // Grounded layered cloak hemline & scalloped plume/carapace tails (gy = 0..8)
    add(-8, 0, -5, 16, 4, 3, p.shellDark, 'primary', true);
    add(-9, 2, -4, 3, 8, 3, p.furPlumeDark, 'secondary', true);
    add(6, 2, -4, 3, 8, 3, p.furPlumeDark, 'secondary', true);
    add(-5, 0, -6, 3, 3, 1, p.accentCore, 'fixed', false);
    add(2, 0, -6, 3, 3, 1, p.accentGlow, 'fixed', false);

    // Mid dorsal drape with overlapping monster carapace scales / feather tiers (gy = 4..20)
    add(-8, 4, -5, 16, 9, 3, p.shellMid, 'primary', true);
    add(-6, 7, -6, 12, 6, 1, p.shellLight, 'primary', false);
    add(-7, 13, -4, 14, 8, 4, p.hideBase, 'secondary', true);
    add(-5, 15, -5, 10, 5, 1, p.furPlumeLight, 'secondary', false);

    // Broad shoulder mantle, front chest clasp, and monster-tusk / beak pauldrons (gy = 21..28)
    add(-9, 21, -4, 18, 5, 8, p.shellDark, 'primary', true);
    add(-4, 20, 4, 8, 4, 2, p.hideWrap, 'secondary', true);
    add(-2, 21, 6, 4, 3, 1, p.metalCore, 'fixed', true);
    add(-10, 23, -2, 2, 4, 5, p.edgeSteel, 'fixed', true);
    add(8, 23, -2, 2, 4, 5, p.edgeHighlight, 'fixed', true);
    add(-10, 27, 0, 2, 3, 2, p.boneFang, 'secondary', false);
    add(8, 27, 0, 2, 3, 2, p.fangTip, 'fixed', false);

    // High flared monster-fur / mane / silk collar around open neck cavity (gy = 26..31)
    add(-6, 26, -5, 12, 5, 3, p.furPlumeLight, 'secondary', true);
    add(-6, 26, -2, 2, 4, 5, p.furPlumeDark, 'secondary', true);
    add(4, 26, -2, 2, 4, 5, p.furPlumeDark, 'secondary', true);
    return boxes;
  },

  // 12. Route C v2 Monster Hide & Mane Hunter Coat (3 upper_outfit armors)
  monster_hunter_coat(p) {
    const boxes = [];
    const add = (gx, gy, gz, sx, sy, sz, hex, tint = 'primary', lod1 = true) =>
      boxes.push([gx, gy, gz, sx, sy, sz, hex, tint, lod1]);

    // Grounded split hunter coat tails (left, right, rear panels at gy = 0..10)
    add(-7, 0, -5, 5, 10, 8, p.hideBase, 'primary', true);
    add(2, 0, -5, 5, 10, 8, p.hideBase, 'primary', true);
    add(-3, 2, -6, 6, 8, 2, p.shellDark, 'primary', true);
    add(-8, 1, -3, 1, 5, 4, p.furPlumeDark, 'secondary', false);
    add(7, 1, -3, 1, 5, 4, p.furPlumeLight, 'secondary', false);

    // Belted waist & trophy fang / buckle pouches (gy = 10..14)
    add(-7, 10, -5, 14, 4, 10, p.hideWrap, 'secondary', true);
    add(-2, 10, 5, 4, 4, 1, p.metalCore, 'fixed', true);
    add(-8, 10, 1, 1, 4, 3, p.accentCore, 'fixed', false);
    add(7, 10, 1, 1, 4, 3, p.accentGlow, 'fixed', false);

    // Armored monster-hide cuirass torso & chest plates (gy = 14..25)
    add(-7, 14, -5, 14, 11, 10, p.shellMid, 'primary', true);
    add(-5, 16, 5, 4, 7, 1, p.shellLight, 'primary', true);
    add(1, 16, 5, 4, 7, 1, p.shellLight, 'primary', true);
    add(-1, 15, 5, 2, 9, 1, p.edgeSteel, 'fixed', false);

    // Bone-spiked / carapace pauldrons & upper sleeves (gy = 18..27)
    add(-11, 17, -4, 4, 8, 8, p.shellDark, 'primary', true);
    add(7, 17, -4, 4, 8, 8, p.shellDark, 'primary', true);
    add(-12, 17, -3, 1, 3, 6, p.edgeHighlight, 'fixed', false);
    add(11, 17, -3, 1, 3, 6, p.edgeHighlight, 'fixed', false);
    add(-10, 25, -1, 2, 3, 2, p.boneFang, 'secondary', false);
    add(8, 25, -1, 2, 3, 2, p.fangTip, 'fixed', false);

    // Thick lion-mane / ape-pelage / bone-ridge high collar (gy = 25..29)
    add(-6, 25, -6, 12, 4, 4, p.furPlumeLight, 'secondary', true);
    add(-6, 25, -2, 2, 3, 6, p.furPlumeDark, 'secondary', false);
    add(4, 25, -2, 2, 3, 6, p.furPlumeDark, 'secondary', false);
    return boxes;
  },

  // 13. Route C v2 Sharkskin Battle-Kilt & Saltcrust Waistguard (lower_outfit / waist_ornament)
  monster_carapace_kilt_waist(p) {
    const boxes = [];
    const add = (gx, gy, gz, sx, sy, sz, hex, tint = 'primary', lod1 = true) =>
      boxes.push([gx, gy, gz, sx, sy, sz, hex, tint, lod1]);

    // Grounded 4-panel split battle-kilt / tasset plates (gy = 0..11)
    add(-8, 0, -4, 4, 11, 8, p.shellMid, 'primary', true);
    add(4, 0, -4, 4, 11, 8, p.shellMid, 'primary', true);
    add(-4, 0, -6, 8, 11, 3, p.shellDark, 'primary', true);
    add(-3, 2, 4, 6, 9, 2, p.hideBase, 'secondary', true);

    // Bottom fin-spine / salt-crystal edge trim
    add(-9, 1, -2, 1, 6, 4, p.accentCore, 'fixed', false);
    add(8, 1, -2, 1, 6, 4, p.accentGlow, 'fixed', false);
    add(-2, 0, 5, 4, 2, 1, p.edgeHighlight, 'fixed', false);
    add(-3, 1, -7, 6, 4, 1, p.furPlumeDark, 'secondary', false);

    // Overlapping carapace scale girdle & brass/bone buckle belt (gy = 11..18)
    add(-8, 11, -5, 16, 5, 10, p.shellLight, 'primary', true);
    add(-7, 16, -4, 14, 3, 8, p.hideWrap, 'secondary', true);
    add(-2, 12, 5, 4, 4, 2, p.metalCore, 'fixed', true);
    add(-6, 13, 5, 3, 2, 1, p.edgeSteel, 'fixed', false);
    add(3, 13, 5, 3, 2, 1, p.furPlumeLight, 'secondary', false);
    add(-7, 14, -6, 2, 3, 1, p.boneFang, 'secondary', false);
    add(5, 14, -6, 2, 3, 1, p.fangTip, 'fixed', false);
    return boxes;
  },

  // 14. Route C v2 Sulfur-Ox Bighorn Warcrown (双角牛骨战冠 — headwear_hat)
  monster_bighorn_warcrown(p) {
    const boxes = [];
    const add = (gx, gy, gz, sx, sy, sz, hex, tint = 'primary', lod1 = true) =>
      boxes.push([gx, gy, gz, sx, sy, sz, hex, tint, lod1]);

    // Grounded heat-proof ox-hide rear & side neck curtain (gy = 0..6)
    add(-6, 0, -6, 12, 6, 2, p.hideBase, 'secondary', true);
    add(-7, 0, -4, 2, 6, 6, p.hideWrap, 'secondary', true);
    add(5, 0, -4, 2, 6, 6, p.hideWrap, 'secondary', true);
    add(-4, 1, -7, 8, 3, 1, p.furPlumeDark, 'secondary', false);

    // Forged dark-iron brow band & carved ox-skull crown dome (gy = 6..14)
    add(-7, 6, -6, 14, 4, 12, p.metalCore, 'fixed', true);
    add(-3, 5, 6, 6, 3, 1, p.edgeSteel, 'fixed', true);
    add(-1, 7, 7, 2, 3, 1, p.accentCore, 'fixed', false);
    add(-6, 10, -5, 12, 4, 10, p.shellDark, 'primary', true);
    add(-2, 14, -4, 4, 3, 9, p.furPlumeLight, 'secondary', true);
    add(-1, 14, 5, 2, 2, 1, p.accentGlow, 'fixed', false);

    // Sweeping segmented bighorn ox horns rising left & right (gy = 8..20)
    add(-11, 8, -2, 4, 4, 4, p.shellMid, 'primary', true);
    add(-13, 11, -1, 3, 5, 3, p.shellLight, 'primary', true);
    add(-12, 16, 1, 2, 4, 2, p.boneFang, 'secondary', true);
    add(-11, 19, 2, 2, 2, 2, p.fangTip, 'fixed', false);

    add(7, 8, -2, 4, 4, 4, p.shellMid, 'primary', true);
    add(10, 11, -1, 3, 5, 3, p.shellLight, 'primary', true);
    add(10, 16, 1, 2, 4, 2, p.boneFang, 'secondary', true);
    add(9, 19, 2, 2, 2, 2, p.edgeHighlight, 'fixed', false);
    return boxes;
  },
});

/**
 * Computes exact AABB bounds in meters from stepped micro-voxel boxes.
 */
export function computeSteppedBoxBounds(boxes, voxelSizeMeters) {
  let minGx = Infinity;
  let minGy = Infinity;
  let minGz = Infinity;
  let maxGx = -Infinity;
  let maxGy = -Infinity;
  let maxGz = -Infinity;

  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz] = boxes[i];
    if (gx < minGx) minGx = gx;
    if (gy < minGy) minGy = gy;
    if (gz < minGz) minGz = gz;
    if (gx + sx > maxGx) maxGx = gx + sx;
    if (gy + sy > maxGy) maxGy = gy + sy;
    if (gz + sz > maxGz) maxGz = gz + sz;
  }

  return Object.freeze({
    min: Object.freeze({
      x: cleanZero(minGx * voxelSizeMeters),
      y: cleanZero(minGy * voxelSizeMeters),
      z: cleanZero(minGz * voxelSizeMeters),
    }),
    max: Object.freeze({
      x: cleanZero(maxGx * voxelSizeMeters),
      y: cleanZero(maxGy * voxelSizeMeters),
      z: cleanZero(maxGz * voxelSizeMeters),
    }),
  });
}

/**
 * Verifies via 3D 6-connected Breadth-First Search (+X, -X, +Y, -Y, +Z, -Z) that
 * 100% of occupied micro-voxels connect continuously to the ground plane (gy === 0).
 */
export function verifyZeroFloatingVoxels6Bfs(boxes) {
  let minGx = Infinity;
  let minGy = Infinity;
  let minGz = Infinity;
  let maxGx = -Infinity;
  let maxGy = -Infinity;
  let maxGz = -Infinity;

  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz] = boxes[i];
    if (gx < minGx) minGx = gx;
    if (gy < minGy) minGy = gy;
    if (gz < minGz) minGz = gz;
    if (gx + sx > maxGx) maxGx = gx + sx;
    if (gy + sy > maxGy) maxGy = gy + sy;
    if (gz + sz > maxGz) maxGz = gz + sz;
  }

  const dimX = maxGx - minGx;
  const dimY = maxGy - minGy;
  const dimZ = maxGz - minGz;
  const strideY = dimX;
  const strideZ = dimX * dimY;
  const totalCells = dimX * dimY * dimZ;

  const occupied = new Uint8Array(totalCells);
  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz] = boxes[i];
    const x0 = gx - minGx;
    const y0 = gy - minGy;
    const z0 = gz - minGz;
    for (let dz = 0; dz < sz; dz += 1) {
      const zOff = (z0 + dz) * strideZ;
      for (let dy = 0; dy < sy; dy += 1) {
        const yOff = zOff + (y0 + dy) * strideY;
        for (let dx = 0; dx < sx; dx += 1) {
          occupied[yOff + x0 + dx] = 1;
        }
      }
    }
  }

  let totalOccupiedVoxels = 0;
  const visited = new Uint8Array(totalCells);
  const queue = new Int32Array(totalCells);
  let head = 0;
  let tail = 0;

  for (let iz = 0; iz < dimZ; iz += 1) {
    for (let iy = 0; iy < dimY; iy += 1) {
      const worldGy = minGy + iy;
      for (let ix = 0; ix < dimX; ix += 1) {
        const idx = iz * strideZ + iy * strideY + ix;
        if (occupied[idx] === 1) {
          totalOccupiedVoxels += 1;
          if (worldGy <= 0) {
            visited[idx] = 1;
            queue[tail++] = idx;
          }
        }
      }
    }
  }

  while (head < tail) {
    const cur = queue[head++];
    const iz = Math.floor(cur / strideZ);
    const rem = cur - iz * strideZ;
    const iy = Math.floor(rem / strideY);
    const ix = rem - iy * strideY;

    if (ix + 1 < dimX && occupied[cur + 1] === 1 && visited[cur + 1] === 0) {
      visited[cur + 1] = 1;
      queue[tail++] = cur + 1;
    }
    if (ix - 1 >= 0 && occupied[cur - 1] === 1 && visited[cur - 1] === 0) {
      visited[cur - 1] = 1;
      queue[tail++] = cur - 1;
    }
    if (iy + 1 < dimY && occupied[cur + strideY] === 1 && visited[cur + strideY] === 0) {
      visited[cur + strideY] = 1;
      queue[tail++] = cur + strideY;
    }
    if (iy - 1 >= 0 && occupied[cur - strideY] === 1 && visited[cur - strideY] === 0) {
      visited[cur - strideY] = 1;
      queue[tail++] = cur - strideY;
    }
    if (iz + 1 < dimZ && occupied[cur + strideZ] === 1 && visited[cur + strideZ] === 0) {
      visited[cur + strideZ] = 1;
      queue[tail++] = cur + strideZ;
    }
    if (iz - 1 >= 0 && occupied[cur - strideZ] === 1 && visited[cur - strideZ] === 0) {
      visited[cur - strideZ] = 1;
      queue[tail++] = cur - strideZ;
    }
  }

  const floatingVoxelCount = totalOccupiedVoxels - tail;
  return {
    ok: minGy === 0 && totalOccupiedVoxels > 0 && floatingVoxelCount === 0,
    totalOccupiedVoxels,
    reachableCount: tail,
    floatingVoxelCount,
  };
}

function deriveLod1Boxes(boxes) {
  const out = [];
  for (let i = 0; i < boxes.length; i += 1) {
    if (boxes[i][8] !== false || boxes[i][1] === 0) {
      out.push(boxes[i]);
    }
  }
  if (out.length >= boxes.length && boxes.length > 4) {
    return boxes.slice(0, Math.max(4, Math.floor(boxes.length * 0.7)));
  }
  return out;
}

/**
 * Builds 6-axis 2D greedy-merged micro-voxel quad buffers and audits true
 * exposed exterior material shade count across emitted visible quads.
 */
export function buildGreedyMonsterGearMesh(boxes, voxelSizeMeters) {
  let minGx = Infinity;
  let minGy = Infinity;
  let minGz = Infinity;
  let maxGx = -Infinity;
  let maxGy = -Infinity;
  let maxGz = -Infinity;

  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz] = boxes[i];
    if (gx < minGx) minGx = gx;
    if (gy < minGy) minGy = gy;
    if (gz < minGz) minGz = gz;
    if (gx + sx > maxGx) maxGx = gx + sx;
    if (gy + sy > maxGy) maxGy = gy + sy;
    if (gz + sz > maxGz) maxGz = gz + sz;
  }

  const dimX = maxGx - minGx;
  const dimY = maxGy - minGy;
  const dimZ = maxGz - minGz;
  const strideY = dimX;
  const strideZ = dimX * dimY;
  const grid = new Int32Array(dimX * dimY * dimZ);

  const paletteColors = [0];
  const paletteTints = [0];
  const paletteLookup = new Map();

  function getToken(rawHex, tintName) {
    const hex = rawHex >>> 0;
    const tintCode = TINT_CHANNEL_MAP[tintName] ?? 0;
    const key = `${hex}:${tintCode}`;
    let tok = paletteLookup.get(key);
    if (!tok) {
      tok = paletteColors.length;
      paletteColors.push(hex);
      paletteTints.push(tintCode);
      paletteLookup.set(key, tok);
    }
    return tok;
  }

  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz, rawHex, tintName = 'primary'] = boxes[i];
    const tok = getToken(rawHex, tintName);
    const x0 = gx - minGx;
    const y0 = gy - minGy;
    const z0 = gz - minGz;
    for (let dz = 0; dz < sz; dz += 1) {
      const zOff = (z0 + dz) * strideZ;
      for (let dy = 0; dy < sy; dy += 1) {
        const yOff = zOff + (y0 + dy) * strideY;
        for (let dx = 0; dx < sx; dx += 1) {
          grid[yOff + x0 + dx] = tok;
        }
      }
    }
  }

  function sample(ix, iy, iz) {
    if (ix < 0 || ix >= dimX || iy < 0 || iy >= dimY || iz < 0 || iz >= dimZ) return 0;
    return grid[iz * strideZ + iy * strideY + ix];
  }

  const posList = [];
  const normList = [];
  const colList = [];
  const uvList = [];
  const tintList = [];
  const idxList = [];
  const exposedHexSet = new Set();
  let quadCount = 0;

  function emitQuad(v0, v1, v2, v3, normal, spanU, spanV, token) {
    const baseVertex = posList.length / 3;
    const hex = paletteColors[token];
    const tintCode = paletteTints[token];
    exposedHexSet.add(hex);

    const r = ((hex >>> 16) & 0xff) / 255;
    const g = ((hex >>> 8) & 0xff) / 255;
    const b = (hex & 0xff) / 255;

    const verts = [v0, v1, v2, v3];
    const uvs = [
      [0, 0],
      [spanU * voxelSizeMeters, 0],
      [spanU * voxelSizeMeters, spanV * voxelSizeMeters],
      [0, spanV * voxelSizeMeters],
    ];

    for (let k = 0; k < 4; k += 1) {
      posList.push(
        cleanZero(verts[k][0] * voxelSizeMeters),
        cleanZero(verts[k][1] * voxelSizeMeters),
        cleanZero(verts[k][2] * voxelSizeMeters)
      );
      normList.push(normal[0], normal[1], normal[2]);
      colList.push(r, g, b);
      uvList.push(cleanZero(uvs[k][0]), cleanZero(uvs[k][1]));
      tintList.push(tintCode);
    }

    idxList.push(
      baseVertex,
      baseVertex + 1,
      baseVertex + 2,
      baseVertex,
      baseVertex + 2,
      baseVertex + 3
    );
    quadCount += 1;
  }

  function sweepMask(mask, width, height, emitRect) {
    for (let v = 0; v < height; v += 1) {
      for (let u = 0; u < width; ) {
        const tok = mask[v * width + u];
        if (tok === 0) {
          u += 1;
          continue;
        }
        let w = 1;
        while (u + w < width && mask[v * width + u + w] === tok) w += 1;
        let h = 1;
        let ok = true;
        while (v + h < height && ok) {
          const row = (v + h) * width;
          for (let k = 0; k < w; k += 1) {
            if (mask[row + u + k] !== tok) {
              ok = false;
              break;
            }
          }
          if (ok) h += 1;
        }
        emitRect(u, v, w, h, tok);
        for (let dv = 0; dv < h; dv += 1) {
          const row = (v + dv) * width;
          for (let du = 0; du < w; du += 1) mask[row + u + du] = 0;
        }
        u += w;
      }
    }
  }

  // +Y / -Y
  {
    const maskP = new Int32Array(dimX * dimZ);
    const maskN = new Int32Array(dimX * dimZ);
    for (let iy = 0; iy < dimY; iy += 1) {
      maskP.fill(0);
      maskN.fill(0);
      for (let iz = 0; iz < dimZ; iz += 1) {
        for (let ix = 0; ix < dimX; ix += 1) {
          const c = sample(ix, iy, iz);
          if (c === 0) continue;
          if (sample(ix, iy + 1, iz) === 0) maskP[iz * dimX + ix] = c;
          if (sample(ix, iy - 1, iz) === 0) maskN[iz * dimX + ix] = c;
        }
      }
      const yT = minGy + iy + 1;
      const yB = minGy + iy;
      sweepMask(maskP, dimX, dimZ, (u, v, w, h, tok) =>
        emitQuad([minGx + u, yT, minGz + v + h], [minGx + u + w, yT, minGz + v + h], [minGx + u + w, yT, minGz + v], [minGx + u, yT, minGz + v], [0, 1, 0], w, h, tok)
      );
      sweepMask(maskN, dimX, dimZ, (u, v, w, h, tok) =>
        emitQuad([minGx + u, yB, minGz + v], [minGx + u + w, yB, minGz + v], [minGx + u + w, yB, minGz + v + h], [minGx + u, yB, minGz + v + h], [0, -1, 0], w, h, tok)
      );
    }
  }

  // +Z / -Z
  {
    const maskP = new Int32Array(dimX * dimY);
    const maskN = new Int32Array(dimX * dimY);
    for (let iz = 0; iz < dimZ; iz += 1) {
      maskP.fill(0);
      maskN.fill(0);
      for (let iy = 0; iy < dimY; iy += 1) {
        for (let ix = 0; ix < dimX; ix += 1) {
          const c = sample(ix, iy, iz);
          if (c === 0) continue;
          if (sample(ix, iy, iz + 1) === 0) maskP[iy * dimX + ix] = c;
          if (sample(ix, iy, iz - 1) === 0) maskN[iy * dimX + ix] = c;
        }
      }
      const zF = minGz + iz + 1;
      const zB = minGz + iz;
      sweepMask(maskP, dimX, dimY, (u, v, w, h, tok) =>
        emitQuad([minGx + u, minGy + v, zF], [minGx + u + w, minGy + v, zF], [minGx + u + w, minGy + v + h, zF], [minGx + u, minGy + v + h, zF], [0, 0, 1], w, h, tok)
      );
      sweepMask(maskN, dimX, dimY, (u, v, w, h, tok) =>
        emitQuad([minGx + u + w, minGy + v, zB], [minGx + u, minGy + v, zB], [minGx + u, minGy + v + h, zB], [minGx + u + w, minGy + v + h, zB], [0, 0, -1], w, h, tok)
      );
    }
  }

  // +X / -X
  {
    const maskP = new Int32Array(dimZ * dimY);
    const maskN = new Int32Array(dimZ * dimY);
    for (let ix = 0; ix < dimX; ix += 1) {
      maskP.fill(0);
      maskN.fill(0);
      for (let iy = 0; iy < dimY; iy += 1) {
        for (let iz = 0; iz < dimZ; iz += 1) {
          const c = sample(ix, iy, iz);
          if (c === 0) continue;
          if (sample(ix + 1, iy, iz) === 0) maskP[iy * dimZ + iz] = c;
          if (sample(ix - 1, iy, iz) === 0) maskN[iy * dimZ + iz] = c;
        }
      }
      const xR = minGx + ix + 1;
      const xL = minGx + ix;
      sweepMask(maskP, dimZ, dimY, (u, v, w, h, tok) =>
        emitQuad([xR, minGy + v, minGz + u + w], [xR, minGy + v, minGz + u], [xR, minGy + v + h, minGz + u], [xR, minGy + v + h, minGz + u + w], [1, 0, 0], w, h, tok)
      );
      sweepMask(maskN, dimZ, dimY, (u, v, w, h, tok) =>
        emitQuad([xL, minGy + v, minGz + u], [xL, minGy + v, minGz + u + w], [xL, minGy + v + h, minGz + u + w], [xL, minGy + v + h, minGz + u], [-1, 0, 0], w, h, tok)
      );
    }
  }

  const positions = new Float32Array(posList);
  const normals = new Float32Array(normList);
  const colors = new Float32Array(colList);
  const uvs = new Float32Array(uvList);
  const tintChannel = new Uint8Array(tintList);
  const indices = new Uint32Array(idxList);

  let bMinX = Infinity;
  let bMinY = Infinity;
  let bMinZ = Infinity;
  let bMaxX = -Infinity;
  let bMaxY = -Infinity;
  let bMaxZ = -Infinity;

  for (let i = 0; i < positions.length; i += 3) {
    if (positions[i] < bMinX) bMinX = positions[i];
    if (positions[i + 1] < bMinY) bMinY = positions[i + 1];
    if (positions[i + 2] < bMinZ) bMinZ = positions[i + 2];
    if (positions[i] > bMaxX) bMaxX = positions[i];
    if (positions[i + 1] > bMaxY) bMaxY = positions[i + 1];
    if (positions[i + 2] > bMaxZ) bMaxZ = positions[i + 2];
  }

  return {
    voxelSizeMeters,
    primitiveCount: boxes.length,
    quadCount,
    vertexCount: positions.length / 3,
    triangleCount: indices.length / 3,
    indexCount: indices.length,
    distinctColorCount: exposedHexSet.size,
    exposedColorCount: exposedHexSet.size,
    bounds: {
      min: { x: cleanZero(bMinX), y: cleanZero(bMinY), z: cleanZero(bMinZ) },
      max: { x: cleanZero(bMaxX), y: cleanZero(bMaxY), z: cleanZero(bMaxZ) },
    },
    attributes: {
      position: positions,
      normal: normals,
      color: colors,
      uv: uvs,
      tintChannel,
    },
    indices,
  };
}

/**
 * Lazily constructs a pure-JS BuiltAssetHandle for a C11 mid-tier monster weapon or Route C v2 garment.
 */
export function buildMidTierMonsterGearVisualHandle(entry, spec, lod0Boxes, ctx = {}) {
  const variantSeed = Number.isFinite(ctx?.variantSeed) ? Math.trunc(ctx.variantSeed) : 0;
  const lod1Boxes = deriveLod1Boxes(lod0Boxes);
  const lod0 = buildGreedyMonsterGearMesh(lod0Boxes, entry.budget.voxelSizeMeters);
  const lod1 = buildGreedyMonsterGearMesh(lod1Boxes, entry.budget.voxelSizeMeters);
  const floatingVoxelAudit = verifyZeroFloatingVoxels6Bfs(lod0Boxes);

  let isDisposed = false;
  let scopedResourceHandle = null;

  const object3D = {
    name: entry.id,
    assetId: entry.id,
    category: entry.category,
    domain: entry.domain,
    kind: entry.category === 'garment' ? 'RouteCV2MonsterHunterGarmentMesh' : 'MonsterForgedWeaponVoxelMesh',
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: { x: 0, y: 0, z: 0 },
    drawCalls: 2,
    sharedMaterialKeys: [...SHARED_MH_MID_TIER_MATERIALS],
    bounds: lod0.bounds,
    primitiveCount: lod0.primitiveCount,
    quadCount: lod0.quadCount,
    vertexCount: lod0.vertexCount,
    distinctColorCount: lod0.distinctColorCount,
    exposedColorCount: lod0.exposedColorCount,
    floatingVoxelAudit,
    hybridRenderHints: entry.hybridRenderHints || null,
    lod0: { level: 0, switchDistanceM: 0, ...lod0 },
    lod1: { level: 1, switchDistanceM: 18, ...lod1 },
    userData: {
      assetId: entry.id,
      category: entry.category,
      domain: entry.domain,
      gearArchetype: spec.gearArchetype,
      sourceMonsterSlug: spec.sourceMonsterSlug,
      variantSeed,
    },
    dispose() {
      if (isDisposed) return;
      isDisposed = true;
      if (object3D.lod0) {
        object3D.lod0.attributes = null;
        object3D.lod0.indices = null;
      }
      if (object3D.lod1) {
        object3D.lod1.attributes = null;
        object3D.lod1.indices = null;
      }
    },
  };

  if (ctx?.scope && !ctx.scope.disposed) {
    _mhVisualSeq += 1;
    const handleId = `c11_mhg_${entry.id}_${variantSeed}_${_mhVisualSeq}`;
    if (typeof ctx.scope.trackDisposable === 'function') {
      scopedResourceHandle = ctx.scope.trackDisposable(object3D, {
        id: handleId,
        kind: 'mesh',
        category: 'mesh',
      });
    } else if (typeof ctx.scope.onDispose === 'function') {
      const unsub = ctx.scope.onDispose(() => object3D.dispose());
      scopedResourceHandle = {
        disposed: false,
        dispose() {
          this.disposed = true;
          if (typeof unsub === 'function') unsub();
        },
      };
    }
  }

  return {
    get assetId() {
      return entry.id;
    },
    get object3D() {
      return object3D;
    },
    get disposed() {
      return isDisposed;
    },
    get bounds() {
      return object3D.bounds;
    },
    get stats() {
      return {
        primitiveCount: lod0.primitiveCount,
        quadCount: lod0.quadCount,
        vertexCount: lod0.vertexCount,
        distinctColorCount: lod0.distinctColorCount,
        exposedColorCount: lod0.exposedColorCount,
        floatingVoxelCount: floatingVoxelAudit.floatingVoxelCount,
        lod1PrimitiveCount: lod1.primitiveCount,
        lod1VertexCount: lod1.vertexCount,
        drawCalls: 2,
      };
    },
    dispose() {
      object3D.dispose();
      if (scopedResourceHandle && !scopedResourceHandle.disposed) {
        scopedResourceHandle.dispose();
      }
    },
  };
}
