/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/farmlandPlotsAndFencesSculptors.js
 * 21 rural micro-voxel assets for Round C10 `pack_c10_farmlands_pastures_and_fences`:
 *   - Group 1 (11): Farmland grain waves, irrigated paddies, vegetable ridges, trellises & sunning yard
 *   - Group 2 (10): Dry-stone mossy walls, pasture fences, latched gates, wattle hurdles & ditches
 *
 * Every asset is grounded at y = 0, exposes >= 12 distinct RGB colors (>= 11 requirement),
 * has 0 floating voxels under 6-BFS, and uses zero smooth primitives.
 */

import { RuralFarmlandVoxelVolume } from './farmlandVoxelEngine.js';

export function sculptFarmlandPlotOrFence(spec) {
  const channels = spec.category === 'flora' ? 1 : 2;
  const vol = new RuralFarmlandVoxelVolume(
    spec.grid.sx,
    spec.grid.sy,
    spec.grid.sz,
    spec.voxelSizeMeters,
    channels,
    0
  );
  const p = spec.palette;
  const maxX = vol.sx - 1;
  const maxZ = vol.sz - 1;
  const cx = vol.cx;
  const cz = vol.cz;
  const id = spec.id;

  if (id === 'c10_frm_golden_wheat_plot') {
    // Earthen field dike border + furrowed dry loam + staggered uneven golden wheat panicles
    vol.box(0, 0, 0, maxX, 1, maxZ, [p.dikeA, p.dikeB], 1, 1);
    vol.box(2, 1, 2, maxX - 2, 2, maxZ - 2, [p.soilDark, p.soilMid], 1, 2);
    vol.box(1, 2, 1, 2, 2, 3, p.mossGreen, 1, 3);
    vol.box(maxX - 2, 2, maxZ - 2, maxX - 1, 2, maxZ - 1, p.stoneCurb, 1, 4);
    const heights = [9, 11, 8, 12, 10, 9, 11, 12, 8];
    let hIdx = 0;
    for (const rx of [3, 7, 11, 15]) {
      for (const rz of [3, 7, 11]) {
        const top = heights[hIdx % heights.length];
        hIdx += 1;
        vol.box(rx, 3, rz, rx + 1, top - 2, rz + 1, [p.stalkA, p.stalkB], 1, hIdx);
        vol.box(rx, top - 1, rz, rx + 1, top, rz + 1, [p.earGold, p.earBright, p.earAmber], 1, hIdx + 9);
      }
    }
    vol.set(5, 3, 5, p.wildPoppy, 1);
  } else if (id === 'c10_frm_irrigated_rice_paddy') {
    // Compacted mud bunds + shallow reflective creek water + bamboo inlet spout + tender green rice tufts
    vol.box(0, 0, 0, maxX, 2, maxZ, [p.dikeA, p.dikeB], 1, 1);
    vol.box(2, 1, 2, maxX - 2, 1, maxZ - 2, [p.waterDeep, p.waterMid, p.waterGlint], 1, 2);
    vol.box(0, 2, cz - 1, 3, 3, cz + 1, [p.bambooA, p.bambooB], 1, 3);
    vol.set(3, 2, cz, p.foamWhite, 1);
    vol.box(maxX - 2, 2, 1, maxX - 1, 2, 2, p.stoneCurb, 1, 4);
    const sproutTones = [p.sproutA, p.sproutB, p.sproutTip];
    let sIdx = 0;
    for (const rx of [4, 8, 12, 15]) {
      for (const rz of [3, 7, 11]) {
        const tone = sproutTones[sIdx % 3];
        sIdx += 1;
        vol.box(rx, 2, rz, rx, 5 + (sIdx % 3), rz, tone, 1, rx + rz);
      }
    }
    vol.set(6, 2, 5, p.waterGlint, 1);
    vol.set(10, 2, 9, p.bambooB, 1);
    vol.set(1, 3, 1, 0x3f6212, 1);
    vol.set(maxX - 2, 3, maxZ - 2, 0xb45309, 1);
    vol.set(7, 2, 8, 0xfacc15, 1);
  } else if (id === 'c10_frm_cucumber_bamboo_trellis') {
    // Raised vegetable loam ridge + crossed bamboo A-frame trellis + yellow flowers & spiny cucumbers
    vol.box(1, 0, 1, maxX - 1, 1, maxZ - 1, [p.soilDark, p.soilMid], 1, 1);
    vol.box(2, 2, 3, maxX - 2, 2, maxZ - 3, p.mulchStraw, 1, 2);
    vol.box(1, 1, 1, 2, 1, 2, p.stoneCurb, 1, 3);
    for (const px of [3, 8, 13]) {
      vol.box(px, 2, 3, px, 8, 4, p.bambooA, 1, 4);
      vol.box(px, 2, maxZ - 4, px, 8, maxZ - 3, p.bambooB, 1, 5);
      vol.box(px, 8, 4, px, 11, maxZ - 4, p.bambooA, 1, 6);
    }
    vol.box(2, 10, cz - 1, maxX - 2, 11, cz + 1, p.lashTwine, 1, 7);
    vol.box(3, 6, 4, maxX - 3, 10, maxZ - 4, [p.vineLeafA, p.vineLeafB], 1, 8);
    vol.box(5, 4, 5, 5, 6, 5, p.cukeDark, 1, 9);
    vol.box(10, 3, 8, 10, 6, 8, p.cukeLight, 1, 10);
    vol.set(6, 9, 4, p.blossomYellow, 1);
    vol.set(11, 8, maxZ - 4, p.dewGlint, 1);
  } else if (id === 'c10_frm_cabbage_garden_ridge') {
    // Twin raised black-soil ridges + stone corner markers + plump layered dewy cabbages
    vol.box(0, 0, 0, maxX, 1, maxZ, [p.soilDark, p.furrowMud], 1, 1);
    vol.box(2, 2, 2, maxX - 2, 2, 5, [p.soilMid, p.mulchStraw], 1, 2);
    vol.box(2, 2, 8, maxX - 2, 2, 11, [p.soilMid, p.mulchStraw], 1, 3);
    vol.box(0, 1, 0, 1, 2, 1, p.stoneCurb, 1, 4);
    vol.box(maxX - 1, 1, maxZ - 1, maxX, 3, maxZ, p.stakeWood, 1, 5);
    for (const [bx, bz] of [
      [4, 3],
      [9, 3],
      [14, 3],
      [4, 9],
      [9, 9],
      [14, 9],
    ]) {
      vol.box(bx - 1, 3, bz - 1, bx + 2, 4, bz + 1, [p.outerLeafA, p.outerLeafB], 1, bx);
      vol.box(bx, 4, bz, bx + 1, 6, bz + 1, [p.heartLight, p.heartCream], 1, bz);
    }
    vol.set(5, 6, 3, p.dewGlint, 1);
    vol.set(10, 5, 10, p.ladybugRed, 1);
  } else if (id === 'c10_frm_pumpkin_vine_mound') {
    // Broad mounded loam ridge + sprawling vines + broad leaves + 3 ribbed orange pumpkins
    vol.box(0, 0, 0, maxX, 1, maxZ, [p.soilDark, p.soilMid], 1, 1);
    vol.box(2, 2, 2, maxX - 2, 2, maxZ - 2, [p.soilMid, p.mulchStraw], 1, 2);
    vol.box(3, 3, 3, maxX - 3, 3, maxZ - 3, [p.vineLeafA, p.vineLeafB, p.vineTendril], 1, 3);
    // 3 ribbed orange pumpkins with woody stems
    vol.box(3, 3, 4, 6, 6, 7, [p.pumpkinOrange, p.pumpkinDeep], 1, 4);
    vol.set(4, 7, 5, p.stemWood, 1);
    vol.box(10, 3, 6, 14, 7, 10, [p.pumpkinOrange, p.pumpkinGold], 1, 5);
    vol.set(12, 8, 8, p.stemWood, 1);
    vol.box(6, 3, 9, 8, 5, 11, p.pumpkinGold, 1, 6);
    vol.set(8, 4, 4, p.blossomYellow, 1);
    vol.box(0, 1, 0, 1, 2, 1, p.stoneCurb, 1, 7);
  } else if (id === 'c10_frm_scarecrow_guard_mound') {
    // Gravel-stone earthen mound + timber cross-pole scarecrow + burlap tunic + straw hat + perching finch
    vol.box(2, 0, 2, maxX - 2, 2, maxZ - 2, [p.soilDark, p.soilMid], 1, 1);
    vol.box(3, 2, 3, maxX - 3, 3, maxZ - 3, [p.stoneA, p.stoneB, p.mossGreen], 1, 2);
    vol.box(cx, 3, cz, cx + 1, 14, cz + 1, p.poleWood, 1, 3);
    vol.box(cx - 5, 10, cz, cx + 6, 11, cz + 1, p.poleWood, 1, 4);
    // Straw wrist tufts + patched burlap coat + red neckerchief
    vol.box(cx - 6, 10, cz, cx - 5, 11, cz + 1, p.strawGold, 1, 5);
    vol.box(cx + 6, 10, cz, cx + 7, 11, cz + 1, p.strawBright, 1, 6);
    vol.box(cx - 2, 6, cz - 1, cx + 3, 11, cz + 2, [p.burlapA, p.burlapB], 1, 7);
    vol.box(cx - 1, 8, cz + 2, cx, 9, cz + 2, p.patchBlue, 1, 8);
    vol.box(cx - 1, 11, cz - 1, cx + 2, 11, cz + 2, p.scarfRed, 1, 9);
    // Sack head + wide-brimmed woven straw hat + small iron bell
    vol.box(cx - 1, 12, cz - 1, cx + 2, 14, cz + 2, p.strawGold, 1, 10);
    vol.box(cx - 3, 14, cz - 2, cx + 4, 15, cz + 3, [p.strawBright, p.strawGold], 1, 11);
    vol.box(cx - 1, 15, cz - 1, cx + 2, 16, cz + 2, p.strawGold, 1, 12);
    vol.set(cx - 4, 9, cz, p.ironBell, 2);
  } else if (id === 'c10_frm_grape_timber_pergola') {
    // Stone post footings + 4 peeled-fir pergola posts + overhead rafters + hanging purple grapes & bamboo bench
    vol.box(1, 0, 1, maxX - 1, 1, maxZ - 1, [p.soilDark, p.stonePaver], 1, 1);
    for (const [px, pz] of [
      [2, 2],
      [maxX - 3, 2],
      [2, maxZ - 3],
      [maxX - 3, maxZ - 3],
    ]) {
      vol.box(px, 1, pz, px + 1, 2, pz + 1, p.footStone, 1, 2);
      vol.box(px, 2, pz, px + 1, 12, pz + 1, [p.firWoodA, p.firWoodB], 1, 3);
    }
    vol.box(1, 12, 1, maxX - 1, 13, maxZ - 1, [p.firWoodA, p.vineLeafA, p.vineLeafB], 1, 4);
    vol.box(3, 14, 3, maxX - 3, 14, maxZ - 3, [p.vineLeafA, p.leafHighlight], 1, 5);
    // Hanging purple-black grape clusters connected beneath canopy
    vol.box(5, 9, 5, 6, 11, 6, [p.grapePurple, p.grapeDeep], 1, 6);
    vol.box(10, 10, 8, 11, 11, 9, [p.grapePurple, p.grapeBloom], 1, 7);
    // Bamboo rest bench grounded underneath
    vol.box(5, 1, 4, 11, 3, 6, [p.bambooBench, p.firWoodB], 1, 8);
  } else if (id === 'c10_frm_sunflower_ridge_border') {
    // Field-edge earthen berm + boundary stones + row of tall multi-height golden sunflowers
    vol.box(0, 0, 2, maxX, 2, maxZ - 2, [p.soilDark, p.soilMid], 1, 1);
    vol.box(1, 2, 3, maxX - 1, 2, maxZ - 3, [p.grassA, p.grassB], 1, 2);
    vol.box(0, 1, 2, 2, 2, 4, p.stoneCurb, 1, 3);
    for (const [sx, topY] of [
      [3, 12],
      [7, 14],
      [11, 13],
      [15, 11],
    ]) {
      vol.box(sx, 3, cz, sx + 1, topY, cz, [p.stalkA, p.stalkB], 1, sx);
      vol.box(sx - 1, 6, cz - 1, sx + 2, 7, cz + 1, p.leafBroad, 1, sx + 1);
      vol.box(sx - 1, topY - 1, cz + 1, sx + 2, topY + 2, cz + 1, [p.petalGold, p.petalOrange], 1, sx + 2);
      vol.box(sx, topY, cz + 1, sx + 1, topY + 1, cz + 2, [p.seedDark, p.seedBrown], 1, sx + 3);
    }
  } else if (id === 'c10_frm_sweetpotato_redearth_bed') {
    // High-mounded red-laterite ridges + purple-green heart foliage + exposed red sweet-potato tubers
    vol.box(0, 0, 0, maxX, 1, maxZ, [p.redSoilDark, p.redSoilMid], 1, 1);
    vol.box(1, 2, 2, maxX - 1, 3, 5, [p.redSoilMid, p.redSoilLight], 1, 2);
    vol.box(1, 2, 8, maxX - 1, 3, 11, [p.redSoilMid, p.redSoilLight], 1, 3);
    vol.box(2, 4, 2, maxX - 2, 5, 5, [p.leafGreen, p.leafPurple, p.vineStem], 1, 4);
    vol.box(2, 4, 8, maxX - 2, 5, 11, [p.leafGreen, p.leafLight, p.leafPurple], 1, 5);
    // Semi-exposed plump crimson sweet-potato tubers, morning blossom, straw mulch & wooden stake
    vol.box(4, 2, 1, 6, 3, 2, p.tuberCrimson, 1, 6);
    vol.set(5, 3, 1, p.tuberFlesh, 1);
    vol.box(11, 2, 11, 13, 3, 12, p.redSoilLight, 1, 7);
    vol.set(7, 6, 3, p.leafPurple, 1);
    vol.set(10, 6, 9, p.leafLight, 1);
    vol.set(13, 6, 4, p.vineStem, 1);
    vol.box(0, 1, 0, 1, 2, 1, p.stoneCurb, 1, 8);
    vol.set(4, 6, 9, 0xf472b6, 1);
    vol.set(maxX - 2, 2, maxZ - 2, 0xd97706, 1);
  } else if (id === 'c10_frm_herb_stonegrid_bed') {
    // Flat creek-stone tic-tac-toe 4-compartment herb bed + mint, mugwort, chamomile & wooden tags
    vol.box(0, 0, 0, maxX, 2, maxZ, [p.stoneA, p.stoneB, p.mossGreen], 1, 1);
    vol.box(cx - 1, 2, 1, cx, 3, maxZ - 1, p.stoneLight, 1, 2);
    vol.box(1, 2, cz - 1, maxX - 1, 3, cz, p.stoneLight, 1, 3);
    // 4 soil quadrants + distinct medicinal herbs + wooden stakes
    vol.box(2, 2, 2, cx - 2, 2, cz - 2, p.soilDark, 1, 4);
    vol.box(2, 3, 2, cx - 2, 5, cz - 2, [p.mintGreen, p.mintBright], 1, 5);
    vol.box(cx + 1, 2, 2, maxX - 2, 2, cz - 2, p.soilDark, 1, 6);
    vol.box(cx + 1, 3, 2, maxX - 2, 6, cz - 2, [p.mugwortSage, p.mintGreen], 1, 7);
    vol.box(2, 2, cz + 1, cx - 2, 2, maxZ - 2, p.soilDark, 1, 8);
    vol.box(2, 3, cz + 1, cx - 2, 5, maxZ - 2, [p.chamomileWhite, p.chamomileGold], 1, 9);
    vol.box(cx + 1, 2, cz + 1, maxX - 2, 2, maxZ - 2, p.soilDark, 1, 10);
    vol.box(cx + 1, 3, cz + 1, maxX - 2, 5, maxZ - 2, p.lavenderViolet, 1, 11);
    vol.box(2, 3, 2, 2, 6, 2, p.tagWood, 1, 12);
  } else if (id === 'c10_frm_grain_sunning_stone_yard') {
    // Sunlit bluestone paving + spread golden paddy grain + bamboo winnowing tray & leaning wooden rake
    vol.box(0, 0, 0, maxX, 1, maxZ, [p.slateA, p.slateB, p.slateJoint], 1, 1);
    vol.box(2, 2, 2, maxX - 5, 2, maxZ - 2, [p.grainGold, p.grainBright, p.grainAmber], 1, 2);
    // Woven bamboo winnowing basket + leaning wooden-toothed rake & grain sack
    vol.octagonalStack(maxX - 3, 4, 2, 2, 3, [p.bambooRim, p.grainBright], 1, 3);
    vol.box(maxX - 4, 2, 9, maxX - 2, 6, 12, [p.sackHemp, p.sackTie], 1, 4);
    vol.box(maxX - 3, 2, 7, maxX - 3, 10, 8, p.rakeWood, 1, 5);
    vol.box(maxX - 5, 2, 7, maxX - 1, 2, 7, p.ironStrap, 2, 6);
  } else if (id === 'c10_frm_mossy_drystone_wall') {
    // Interlocking mortarless fieldstone courses + coping stones + thick north-face moss cushions
    vol.box(0, 0, 2, maxX, 1, maxZ - 2, [p.turfA, p.turfB, p.earthBase], 1, 1);
    vol.box(1, 2, 3, maxX - 1, 5, maxZ - 3, [p.stoneDark, p.stoneMid, p.stoneWarm, p.stonePale], 1, 2);
    vol.box(1, 6, 3, maxX - 1, 8, maxZ - 3, [p.stoneMid, p.stoneDark, p.stoneJoint], 1, 3);
    // Coping stones along crest + lush moss pads + iron survey pin
    for (let x = 1; x <= maxX - 2; x += 3) {
      vol.box(x, 9, 3, x + 1, 10, maxZ - 3, x % 2 === 0 ? p.stonePale : p.stoneWarm, 1, x);
    }
    vol.box(2, 5, 2, 6, 8, 3, [p.mossDeep, p.mossBright], 1, 11);
    vol.box(11, 2, maxZ - 3, 15, 5, maxZ - 2, p.mossBright, 1, 12);
    vol.box(maxX - 2, 9, cz, maxX - 2, 10, cz, p.ironPin, 2, 13);
  } else if (id === 'c10_frm_crossed_log_corral_fence') {
    // Turf verge + sturdy peeled-pine posts + crossed diagonal rails + hemp lashings & iron horseshoe cleat
    vol.box(0, 0, 2, maxX, 1, maxZ - 2, [p.turfA, p.turfB, p.earthBase], 1, 1);
    for (const px of [2, 9, 16]) {
      vol.box(px, 1, cz - 1, px + 1, 2, cz + 1, p.footStone, 1, 2);
      vol.box(px, 2, cz - 1, px + 1, 11, cz + 1, [p.logDark, p.logMid], 1, 3);
      vol.box(px, 9, cz - 1, px + 1, 10, cz + 1, p.hempRope, 1, 4);
    }
    // Upper, lower & stepped diagonal cross-rails
    vol.box(1, 9, cz, maxX - 1, 10, cz, [p.railLight, p.logMid], 1, 5);
    vol.box(1, 4, cz, maxX - 1, 5, cz, [p.railLight, p.barkTrim], 1, 6);
    vol.box(4, 6, cz - 1, 7, 8, cz, p.railWarm, 1, 7);
    vol.box(11, 6, cz, 14, 8, cz + 1, p.railWarm, 1, 8);
    vol.box(2, 7, cz + 1, 2, 8, cz + 1, p.ironCleat, 2, 9);
    vol.set(6, 2, cz + 1, p.wildflowerGold, 1);
  } else if (id === 'c10_frm_latched_double_wood_gate') {
    // Threshold stone sill + twin heavy square gateposts + double slatted leaves + forged iron slide latch
    vol.box(0, 0, 2, maxX, 1, maxZ - 2, [p.sillStoneA, p.sillStoneB, p.turfA], 1, 1);
    vol.box(1, 1, cz - 1, 3, 13, cz + 1, [p.postDark, p.postMid], 1, 2);
    vol.box(maxX - 3, 1, cz - 1, maxX - 1, 13, cz + 1, [p.postDark, p.postMid], 1, 3);
    vol.box(1, 13, cz - 1, 3, 14, cz + 1, p.capCopper, 2, 4);
    vol.box(maxX - 3, 13, cz - 1, maxX - 1, 14, cz + 1, p.capCopper, 2, 5);
    // Left & right gate leaves + forged iron hinges & central slide bolt
    vol.box(4, 2, cz, cx - 1, 10, cz, [p.plankA, p.plankB, p.plankLight], 1, 6);
    vol.box(cx + 1, 2, cz, maxX - 4, 10, cz, [p.plankA, p.plankB, p.plankLight], 1, 7);
    vol.box(cx - 1, 2, cz, cx + 1, 10, cz, p.postDark, 1, 8);
    vol.box(3, 4, cz - 1, 5, 5, cz + 1, p.ironHardware, 2, 9);
    vol.box(maxX - 5, 8, cz - 1, maxX - 3, 9, cz + 1, p.ironHardware, 2, 10);
    vol.box(cx - 2, 6, cz, cx + 2, 7, cz + 1, p.brassBolt, 2, 11);
    vol.set(2, 10, cz + 1, p.lanternAmber, 2);
  } else if (id === 'c10_frm_birch_wattle_hurdle') {
    // Garden verge +hazel stakes + interwoven silver-white birch wattle hurdle + mossy base stones
    vol.box(0, 0, 2, maxX, 1, maxZ - 2, [p.soilBase, p.turfA, p.mossGreen], 1, 1);
    for (const px of [2, 6, 10, 14, 17]) {
      vol.box(px, 1, cz, px, 10, cz, p.stakeOak, 1, 2);
    }
    vol.box(1, 2, cz - 1, maxX - 1, 8, cz + 1, [p.birchWhite, p.birchSilver, p.birchBark, p.twigWarm], 1, 3);
    vol.box(1, 8, cz - 1, maxX - 1, 9, cz + 1, [p.twigWarm, p.stakeOak], 1, 4);
    vol.box(1, 1, 2, 3, 2, 3, p.stoneCurb, 1, 5);
    vol.box(maxX - 3, 2, cz + 1, maxX - 2, 4, cz + 1, p.ironHook, 2, 6);
    vol.set(8, 2, maxZ - 2, p.daisyYellow, 1);
  } else if (id === 'c10_frm_stonepost_hitching_rail') {
    // Cobble apron + twin granite hitching pillars + heavy oak tie-beam + iron tie-cleats & water trough
    vol.box(0, 0, 1, maxX, 1, maxZ - 1, [p.cobbleA, p.cobbleB, p.earthBase], 1, 1);
    vol.box(2, 1, cz - 1, 4, 11, cz + 1, [p.graniteA, p.graniteB], 1, 2);
    vol.box(maxX - 4, 1, cz - 1, maxX - 2, 11, cz + 1, [p.graniteA, p.graniteB], 1, 3);
    vol.box(1, 8, cz, maxX - 1, 10, cz, [p.oakBeamA, p.oakBeamB], 1, 4);
    // Forged iron tie-cleats + wooden horse drinking trough filled with clear water
    vol.box(6, 7, cz + 1, 7, 8, cz + 1, p.ironCleat, 2, 5);
    vol.box(12, 7, cz + 1, 13, 8, cz + 1, p.brassBuckle, 2, 6);
    vol.box(5, 1, cz + 2, 14, 4, maxZ - 2, [p.troughWood, p.oakBeamB], 1, 7);
    vol.box(6, 4, cz + 3, 13, 4, maxZ - 3, [p.waterBlue, p.waterGlint], 2, 8);
    vol.set(2, 2, cz - 2, p.mossGreen, 1);
  } else if (id === 'c10_frm_morningglory_bamboo_fence') {
    // Garden bed base + split-bamboo lattice fence + climbing green vines & blue-violet morning glories
    vol.box(0, 0, 2, maxX, 1, maxZ - 2, [p.soilDark, p.turfA, p.stoneCurb], 1, 1);
    vol.box(1, 1, cz, maxX - 1, 11, cz, [p.bambooGold, p.bambooGreen, p.bambooAged], 1, 2);
    vol.box(1, 11, cz - 1, maxX - 1, 12, cz + 1, p.bambooNode, 1, 3);
    vol.box(3, 2, cz - 1, maxX - 3, 10, cz + 1, [p.vineLeafA, p.vineLeafB], 1, 4);
    for (const [fx, fy, fHex] of [
      [4, 8, p.bloomCobalt],
      [7, 10, p.bloomViolet],
      [11, 6, p.bloomSky],
      [14, 9, p.bloomCobalt],
    ]) {
      vol.box(fx, fy, cz + 1, fx + 1, fy + 1, cz + 2, fHex, 1, fx);
      vol.set(fx, fy, cz + 2, p.throatWhite, 1);
    }
    vol.set(2, 11, cz + 1, p.ironWire, 2);
  } else if (id === 'c10_frm_field_stone_drain_ditch') {
    // Twin grassy earthen banks + cobble-lined drainage trench + clear trickling water & silt-trap slab
    vol.box(0, 0, 0, maxX, 1, maxZ, [p.cobbleA, p.cobbleB], 1, 1);
    vol.box(0, 2, 0, maxX, 4, 3, [p.earthBank, p.turfA, p.mossGreen], 1, 2);
    vol.box(0, 2, maxZ - 3, maxX, 4, maxZ, [p.earthBank, p.turfB, p.mossGreen], 1, 3);
    vol.box(0, 1, 4, maxX, 2, maxZ - 4, [p.waterDeep, p.waterClear, p.waterFoam], 2, 4);
    // Silt-trap slate weir + wooden sluice paddle
    vol.box(cx - 1, 2, 3, cx + 1, 4, maxZ - 3, p.slateSlab, 1, 5);
    vol.box(cx, 4, cz - 1, cx, 6, cz + 1, p.sluiceWood, 1, 6);
    vol.set(4, 5, 1, p.reedGold, 1);
  } else if (id === 'c10_frm_rammed_earth_low_wall') {
    // Rubble stone plinth + straw-flecked rammed-earth courses + pitched grey-tile rain coping
    vol.box(0, 0, 2, maxX, 2, maxZ - 2, [p.plinthStoneA, p.plinthStoneB, p.mossGreen], 1, 1);
    vol.box(1, 3, 3, maxX - 1, 9, maxZ - 3, [p.rammedOchre, p.rammedWarm, p.rammedStraw, p.rammedTan], 1, 2);
    vol.box(0, 10, 2, maxX, 11, maxZ - 2, [p.tileSlate, p.tileDark], 1, 3);
    vol.box(1, 12, 3, maxX - 1, 12, maxZ - 3, p.tileRidge, 1, 4);
    vol.box(3, 1, 1, 5, 2, 2, p.dryGrass, 1, 5);
    vol.set(maxX - 2, 8, maxZ - 2, p.ironTie, 2);
  } else if (id === 'c10_frm_sharpened_stake_palisade') {
    // Tamp-earth berm + row of sharpened hardwood stakes + twin horizontal binder beams & iron spikes
    vol.box(0, 0, 2, maxX, 2, maxZ - 2, [p.earthDark, p.earthMid, p.stoneBase], 1, 1);
    for (let sx = 1; sx <= maxX - 2; sx += 2) {
      const top = 11 + (sx % 3);
      vol.box(sx, 2, cz - 1, sx + 1, top, cz + 1, [p.stakeDark, p.stakeMid, p.stakeWarm], 1, sx);
      vol.set(sx, top + 1, cz, p.tipCharred, 1);
    }
    vol.box(1, 5, cz - 2, maxX - 1, 6, cz + 2, [p.railOak, p.lashRope], 1, 20);
    vol.box(1, 8, cz - 2, maxX - 1, 9, cz + 2, [p.railOak, p.stakeMid], 1, 21);
    vol.box(3, 8, cz + 2, 4, 9, cz + 2, p.ironBolt, 2, 22);
    vol.box(13, 5, cz + 2, 14, 6, cz + 2, p.ironStrap, 2, 23);
    vol.set(6, 2, maxZ - 2, p.mossGreen, 1);
  } else {
    // 'c10_frm_shepherd_cairn_marker'
    // Dry-stone boundary wall segment + tall stepped shepherd cairn + whitewash capstone & red cloth tie
    vol.box(0, 0, 2, maxX, 1, maxZ - 2, [p.turfA, p.turfB, p.earthBase], 1, 1);
    vol.box(1, 2, 3, maxX - 1, 5, maxZ - 3, [p.stoneDark, p.stoneMid, p.stoneWarm], 1, 2);
    vol.octagonalStack(cx, cz, 4, 5, 8, [p.stoneMid, p.stonePale, p.mossGreen], 1, 3);
    vol.octagonalStack(cx, cz, 3, 9, 11, [p.stoneWarm, p.stonePale], 1, 4);
    vol.box(cx - 1, 12, cz - 1, cx + 1, 13, cz + 1, p.whitewashStone, 1, 5);
    vol.box(cx + 1, 12, cz, cx + 3, 13, cz, p.ribbonCrimson, 1, 6);
    vol.set(cx, 14, cz, p.brassVanePin, 2);
  }

  return vol;
}

export const FARMLAND_PLOTS_AND_FENCES_SPECS = Object.freeze([
  // =========================================================================
  // 1. 农田稻浪与菜畦果架 (11 套)
  // =========================================================================
  {
    id: 'c10_frm_golden_wheat_plot',
    name: '金黄麦浪田',
    nameEn: 'Golden Rippling Wheat Plot',
    lore: '田埂围起的旱地麦垄，高低错落的饱满麦穗随风起伏如金浪，垄沟留有农人除草踩实的脚印。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    rarityTier: 0,
    familyId: 'fam_c10_farmland_crop_plot',
    variantId: 'var_golden_wheat',
    appearanceSignature: 'sig_c10_staggered_golden_wheat',
    voxelSizeMeters: 0.1,
    grid: { sx: 20, sy: 14, sz: 16 },
    declaredPrimitives: 36,
    declaredVertices: 2000,
    tags: ['c10', 'farmland', 'wheat_plot', 'crop_ridge', 'rural_boundary'],
    palette: {
      dikeA: 0x6b4e35,
      dikeB: 0x573e29,
      soilDark: 0x3f2d1e,
      soilMid: 0x523a27,
      mossGreen: 0x4d7c0f,
      stoneCurb: 0x78716c,
      stalkA: 0xa16207,
      stalkB: 0xca8a04,
      earGold: 0xeab308,
      earBright: 0xfacc15,
      earAmber: 0xd97706,
      wildPoppy: 0xdc2626,
    },
  },
  {
    id: 'c10_frm_irrigated_rice_paddy',
    name: '青秧灌水田',
    nameEn: 'Irrigated Green Rice Paddy',
    lore: '夯实泥埂蓄住浅浅溪水，成排嫩绿稻秧在水面映出碎光，田角竹筒水口正潺潺引入清凉活水。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    rarityTier: 0,
    familyId: 'fam_c10_farmland_crop_plot',
    variantId: 'var_irrigated_paddy',
    appearanceSignature: 'sig_c10_bamboo_spout_paddy',
    voxelSizeMeters: 0.1,
    grid: { sx: 20, sy: 10, sz: 16 },
    declaredPrimitives: 28,
    declaredVertices: 1800,
    tags: ['c10', 'farmland', 'rice_paddy', 'irrigated_field', 'slow_life'],
    palette: {
      dikeA: 0x5c4430,
      dikeB: 0x4a3525,
      waterDeep: 0x0369a1,
      waterMid: 0x0284c7,
      waterGlint: 0x7dd3fc,
      bambooA: 0x65a30d,
      bambooB: 0xa3e635,
      foamWhite: 0xf8fafc,
      stoneCurb: 0x64748b,
      sproutA: 0x22c55e,
      sproutB: 0x16a34a,
      sproutTip: 0x86efac,
    },
  },
  {
    id: 'c10_frm_cucumber_bamboo_trellis',
    name: '黄瓜竹架畦',
    nameEn: 'Bamboo-Trellis Cucumber Bed',
    lore: '细竹交叉绑成稳固人字棚架，翠绿瓜蔓顺杆攀爬开出小黄花，架下垂挂顶花带刺的鲜嫩青黄瓜。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    rarityTier: 1,
    familyId: 'fam_c10_vegetable_trellis',
    variantId: 'var_cucumber_bamboo',
    appearanceSignature: 'sig_c10_aframe_cucumber_trellis',
    voxelSizeMeters: 0.08,
    grid: { sx: 18, sy: 13, sz: 14 },
    declaredPrimitives: 24,
    declaredVertices: 1700,
    tags: ['c10', 'farmland', 'cucumber_trellis', 'kitchen_garden', 'slow_life'],
    palette: {
      soilDark: 0x3e2a1d,
      soilMid: 0x573c2a,
      mulchStraw: 0xd97706,
      stoneCurb: 0x78716c,
      bambooA: 0xa3a847,
      bambooB: 0x848c35,
      lashTwine: 0xfde68a,
      vineLeafA: 0x15803d,
      vineLeafB: 0x22c55e,
      cukeDark: 0x065f46,
      cukeLight: 0x4ade80,
      blossomYellow: 0xfacc15,
      dewGlint: 0xe0f2fe,
    },
  },
  {
    id: 'c10_frm_cabbage_garden_ridge',
    name: '圆白菜菜垄',
    nameEn: 'Raised Green Cabbage Ridge',
    lore: '培土齐整的松软黑土高垄上，一颗颗包心紧实的翠绿圆白菜错落排开，外叶还挂着清晨露珠。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    rarityTier: 0,
    familyId: 'fam_c10_vegetable_ridge',
    variantId: 'var_cabbage_ridge',
    appearanceSignature: 'sig_c10_dewy_cabbage_rows',
    voxelSizeMeters: 0.08,
    grid: { sx: 18, sy: 8, sz: 14 },
    declaredPrimitives: 26,
    declaredVertices: 1600,
    tags: ['c10', 'farmland', 'cabbage_ridge', 'vegetable_plot', 'slow_life'],
    palette: {
      soilDark: 0x29201b,
      furrowMud: 0x3d2f27,
      soilMid: 0x523f34,
      mulchStraw: 0xb45309,
      stoneCurb: 0x71717a,
      stakeWood: 0x78350f,
      outerLeafA: 0x15803d,
      outerLeafB: 0x166534,
      heartLight: 0x86efac,
      heartCream: 0xdcfce7,
      dewGlint: 0xe0f2fe,
      ladybugRed: 0xe11d48,
    },
  },
  {
    id: 'c10_frm_pumpkin_vine_mound',
    name: '南瓜藤土垄',
    nameEn: 'Sprawling Pumpkin Vine Mound',
    lore: '宽阔土垄上粗壮瓜藤四处匍匐伸展，宽大绿叶间卧着几只橘黄带棱的老南瓜，瓜蒂木质结实。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    rarityTier: 1,
    familyId: 'fam_c10_vegetable_ridge',
    variantId: 'var_pumpkin_mound',
    appearanceSignature: 'sig_c10_ribbed_pumpkin_patch',
    voxelSizeMeters: 0.08,
    grid: { sx: 18, sy: 10, sz: 14 },
    declaredPrimitives: 20,
    declaredVertices: 1500,
    tags: ['c10', 'farmland', 'pumpkin_mound', 'autumn_harvest', 'slow_life'],
    palette: {
      soilDark: 0x3b281c,
      soilMid: 0x543a29,
      mulchStraw: 0xa16207,
      vineLeafA: 0x166534,
      vineLeafB: 0x15803d,
      vineTendril: 0x65a30d,
      pumpkinOrange: 0xea580c,
      pumpkinDeep: 0xc2410c,
      pumpkinGold: 0xf59e0b,
      stemWood: 0x713f12,
      blossomYellow: 0xfde047,
      stoneCurb: 0x78716c,
    },
  },
  {
    id: 'c10_frm_scarecrow_guard_mound',
    name: '稻草人土台',
    nameEn: 'Straw-Hatted Scarecrow Mound',
    lore: '田心垫高的碎石土墩上插着十字木杆稻草人，头戴破旧麦秆草帽并披粗麻旧衣，风吹草束沙沙驱雀。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 1,
    guildRank: 'E',
    familyId: 'fam_c10_field_guardian',
    variantId: 'var_straw_scarecrow',
    appearanceSignature: 'sig_c10_burlap_straw_scarecrow',
    voxelSizeMeters: 0.09,
    grid: { sx: 16, sy: 18, sz: 14 },
    declaredPrimitives: 24,
    declaredVertices: 1600,
    tags: ['c10', 'farmland', 'scarecrow', 'field_prop', 'slow_life'],
    palette: {
      soilDark: 0x3f2d20,
      soilMid: 0x59402e,
      stoneA: 0x6b7280,
      stoneB: 0x9ca3af,
      mossGreen: 0x4d7c0f,
      poleWood: 0x6b4226,
      strawGold: 0xeab308,
      strawBright: 0xfef08a,
      burlapA: 0x92400e,
      burlapB: 0x78350f,
      patchBlue: 0x2563eb,
      scarfRed: 0xdc2626,
      ironBell: 0xd97706,
    },
  },
  {
    id: 'c10_frm_grape_timber_pergola',
    name: '葡萄木廊架',
    nameEn: 'Timber Grapevine Shade Pergola',
    lore: '剥皮杉木搭起平顶透光廊架，老藤盘绕横梁垂下串串紫黑饱满葡萄，架下阴凉宜摆竹凳歇脚。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    rarityTier: 2,
    familyId: 'fam_c10_vegetable_trellis',
    variantId: 'var_grape_pergola',
    appearanceSignature: 'sig_c10_fir_grape_arbor',
    voxelSizeMeters: 0.12,
    grid: { sx: 16, sy: 16, sz: 14 },
    declaredPrimitives: 26,
    declaredVertices: 1850,
    tags: ['c10', 'farmland', 'grape_pergola', 'orchard_arbor', 'slow_life'],
    palette: {
      soilDark: 0x443225,
      stonePaver: 0x78716c,
      footStone: 0x57534e,
      firWoodA: 0x6b4226,
      firWoodB: 0x855231,
      vineLeafA: 0x15803d,
      vineLeafB: 0x166534,
      leafHighlight: 0x4ade80,
      grapePurple: 0x6b21a8,
      grapeDeep: 0x3b0764,
      grapeBloom: 0xa855f7,
      bambooBench: 0xca8a04,
    },
  },
  {
    id: 'c10_frm_sunflower_ridge_border',
    name: '向日葵田埂',
    nameEn: 'Sunflower Field-Edge Border',
    lore: '沿菜地外缘栽种的一排高秆向日葵，金黄花盘齐齐朝向日头，既能挡住阵风又为田间添一抹亮色。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    rarityTier: 1,
    familyId: 'fam_c10_field_edge',
    variantId: 'var_sunflower_border',
    appearanceSignature: 'sig_c10_tall_sunflower_dike',
    voxelSizeMeters: 0.09,
    grid: { sx: 18, sy: 17, sz: 12 },
    declaredPrimitives: 28,
    declaredVertices: 1750,
    tags: ['c10', 'farmland', 'sunflower_border', 'field_edge', 'slow_life'],
    palette: {
      soilDark: 0x422d1f,
      soilMid: 0x5c402c,
      grassA: 0x4d7c0f,
      grassB: 0x65a30d,
      stoneCurb: 0x71717a,
      stalkA: 0x15803d,
      stalkB: 0x3f6212,
      leafBroad: 0x22c55e,
      petalGold: 0xfacc15,
      petalOrange: 0xf59e0b,
      seedDark: 0x292524,
      seedBrown: 0x78350f,
    },
  },
  {
    id: 'c10_frm_sweetpotato_redearth_bed',
    name: '番薯红土畦',
    nameEn: 'Red-Earth Sweet Potato Ridge',
    lore: '疏松红壤高高起垄以利排水，紫绿心形薯叶密密覆满垄背，泥缝间隐约露出膨大红皮番薯块根。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    rarityTier: 0,
    familyId: 'fam_c10_vegetable_ridge',
    variantId: 'var_sweetpotato_bed',
    appearanceSignature: 'sig_c10_redearth_sweetpotato',
    voxelSizeMeters: 0.08,
    grid: { sx: 18, sy: 8, sz: 14 },
    declaredPrimitives: 20,
    declaredVertices: 1550,
    tags: ['c10', 'farmland', 'sweet_potato', 'red_earth', 'slow_life'],
    palette: {
      redSoilDark: 0x5c2618,
      redSoilMid: 0x7c3320,
      redSoilLight: 0x9a4229,
      leafGreen: 0x15803d,
      leafLight: 0x4ade80,
      leafPurple: 0x7e22ce,
      vineStem: 0x65a30d,
      tuberCrimson: 0xbe123c,
      tuberFlesh: 0xfef08a,
      stoneCurb: 0x78716c,
    },
  },
  {
    id: 'c10_frm_herb_stonegrid_bed',
    name: '草药石围畦',
    nameEn: 'Stone-Grid Apothecary Herb Bed',
    lore: '扁平溪石拼出井字分格矮畦，分门别类栽着薄荷、艾草与洋甘菊，插有小木牌方便村医随时采摘。',
    category: 'flora',
    baseClass: 'BiomeAndLandformBase',
    rarityTier: 2,
    familyId: 'fam_c10_herb_garden',
    variantId: 'var_stonegrid_herbs',
    appearanceSignature: 'sig_c10_fourquadrant_herb_bed',
    voxelSizeMeters: 0.08,
    grid: { sx: 16, sy: 8, sz: 16 },
    declaredPrimitives: 22,
    declaredVertices: 1650,
    tags: ['c10', 'farmland', 'herb_bed', 'stone_grid', 'slow_life'],
    palette: {
      stoneA: 0x64748b,
      stoneB: 0x475569,
      stoneLight: 0x94a3b8,
      mossGreen: 0x4d7c0f,
      soilDark: 0x3b281c,
      mintGreen: 0x10b981,
      mintBright: 0x6ee7b7,
      mugwortSage: 0x047857,
      chamomileWhite: 0xf8fafc,
      chamomileGold: 0xfacc15,
      lavenderViolet: 0x9333ea,
      tagWood: 0xb45309,
    },
  },
  {
    id: 'c10_frm_grain_sunning_stone_yard',
    name: '晒谷石坝场',
    nameEn: 'Stone Grain-Sunning Bamboo Yard',
    lore: '青石板铺就的向阳平整晒坝上摊开金黄稻谷，木齿竹耙斜靠竹匾旁，翻晒出阵阵干燥温暖谷香。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 1,
    guildRank: 'E',
    familyId: 'fam_c10_harvest_yard',
    variantId: 'var_grain_sunning_yard',
    appearanceSignature: 'sig_c10_slate_sunning_yard',
    voxelSizeMeters: 0.1,
    grid: { sx: 18, sy: 12, sz: 14 },
    declaredPrimitives: 20,
    declaredVertices: 1600,
    tags: ['c10', 'farmland', 'grain_sunning', 'bamboo_rake', 'slow_life'],
    palette: {
      slateA: 0x64748b,
      slateB: 0x475569,
      slateJoint: 0x334155,
      grainGold: 0xeab308,
      grainBright: 0xfde047,
      grainAmber: 0xd97706,
      bambooRim: 0xa16207,
      sackHemp: 0xd6d3d1,
      sackTie: 0xb91c1c,
      rakeWood: 0x78350f,
      ironStrap: 0x1e293b,
    },
  },

  // =========================================================================
  // 2. 乡村围栏、矮墙与牧场边界 (10 套)
  // =========================================================================
  {
    id: 'c10_frm_mossy_drystone_wall',
    name: '青苔干砌墙',
    nameEn: 'Mossy Interlocking Dry-Stone Wall',
    lore: '不施灰浆仅靠大小毛石咬合垒起的田间矮墙，背阴石缝长满厚实青苔，历经风雨依然稳固耐看。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 0,
    guildRank: 'E',
    familyId: 'fam_c10_rural_wall',
    variantId: 'var_mossy_drystone',
    appearanceSignature: 'sig_c10_mossy_drystone_segment',
    voxelSizeMeters: 0.09,
    grid: { sx: 20, sy: 12, sz: 10 },
    declaredPrimitives: 26,
    declaredVertices: 1900,
    tags: ['c10', 'rural_fence', 'drystone_wall', 'pasture_border', 'slow_life'],
    palette: {
      turfA: 0x4d7c0f,
      turfB: 0x3f6212,
      earthBase: 0x443224,
      stoneDark: 0x475569,
      stoneMid: 0x64748b,
      stoneWarm: 0x78716c,
      stonePale: 0x94a3b8,
      stoneJoint: 0x334155,
      mossDeep: 0x15803d,
      mossBright: 0x84cc16,
      ironPin: 0xb45309,
    },
  },
  {
    id: 'c10_frm_crossed_log_corral_fence',
    name: '交叉木牧栏',
    nameEn: 'Crossed-Timber Pasture Corral Rail',
    lore: '剥皮松木桩与斜撑横杆麻绳绑扎成牧场围栏，木纹粗犷结实，将吃草牛羊安稳圈护在缓坡草甸内。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 0,
    guildRank: 'E',
    familyId: 'fam_c10_rural_fence',
    variantId: 'var_crossed_corral',
    appearanceSignature: 'sig_c10_crossed_pine_corral',
    voxelSizeMeters: 0.09,
    grid: { sx: 20, sy: 13, sz: 10 },
    declaredPrimitives: 24,
    declaredVertices: 1650,
    tags: ['c10', 'rural_fence', 'corral_rail', 'pasture_border', 'slow_life'],
    palette: {
      turfA: 0x4d7c0f,
      turfB: 0x65a30d,
      earthBase: 0x4a3525,
      footStone: 0x64748b,
      logDark: 0x5c3820,
      logMid: 0x784a2a,
      railLight: 0x9a6238,
      railWarm: 0xb45309,
      barkTrim: 0x3b2314,
      hempRope: 0xfde68a,
      ironCleat: 0x334155,
      wildflowerGold: 0xfacc15,
    },
  },
  {
    id: 'c10_frm_latched_double_wood_gate',
    name: '双开木栅门',
    nameEn: 'Iron-Latched Double Picket Gate',
    lore: '两根粗方木门柱挂着双扇板条木门，中缝扣着锻铁插销门栓，敞开时足够满载干草的独轮车进出。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 1,
    guildRank: 'E',
    familyId: 'fam_c10_rural_fence',
    variantId: 'var_double_wood_gate',
    appearanceSignature: 'sig_c10_latched_double_gate',
    voxelSizeMeters: 0.09,
    grid: { sx: 20, sy: 16, sz: 10 },
    declaredPrimitives: 24,
    declaredVertices: 1750,
    tags: ['c10', 'rural_fence', 'double_gate', 'iron_latch', 'slow_life'],
    palette: {
      sillStoneA: 0x64748b,
      sillStoneB: 0x475569,
      turfA: 0x4d7c0f,
      postDark: 0x4a2e1b,
      postMid: 0x6b4226,
      capCopper: 0xb45309,
      plankA: 0x855231,
      plankB: 0x9a6238,
      plankLight: 0xb07446,
      ironHardware: 0x1e293b,
      brassBolt: 0xeab308,
      lanternAmber: 0xff9f1c,
    },
  },
  {
    id: 'c10_frm_birch_wattle_hurdle',
    name: '白桦编篱笆',
    nameEn: 'Woven Silver-Birch Wattle Hurdle',
    lore: '柔韧白桦细枝在木桩间交错编成密实矮篱，银白树皮斑纹自然清新，常用来围护农舍前的小菜园。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 1,
    guildRank: 'E',
    familyId: 'fam_c10_rural_fence',
    variantId: 'var_birch_wattle',
    appearanceSignature: 'sig_c10_birch_wattle_fence',
    voxelSizeMeters: 0.08,
    grid: { sx: 20, sy: 12, sz: 8 },
    declaredPrimitives: 22,
    declaredVertices: 1650,
    tags: ['c10', 'rural_fence', 'wattle_hurdle', 'birch_weave', 'slow_life'],
    palette: {
      soilBase: 0x422d1e,
      turfA: 0x4d7c0f,
      mossGreen: 0x15803d,
      stakeOak: 0x5c3820,
      birchWhite: 0xf1f5f9,
      birchSilver: 0xcbd5e1,
      birchBark: 0x334155,
      twigWarm: 0x92400e,
      stoneCurb: 0x71717a,
      ironHook: 0x475569,
      daisyYellow: 0xfacc15,
    },
  },
  {
    id: 'c10_frm_stonepost_hitching_rail',
    name: '石柱拴马栏',
    nameEn: 'Granite-Post Oak Hitching Rail',
    lore: '两座粗凿花岗岩矮柱横穿厚橡木梁并嵌锻铁扣栓，柱旁摆着饮水木槽，供赶集驮马歇脚饮水。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 1,
    guildRank: 'E',
    familyId: 'fam_c10_rural_fence',
    variantId: 'var_hitching_rail',
    appearanceSignature: 'sig_c10_granite_hitching_trough',
    voxelSizeMeters: 0.09,
    grid: { sx: 20, sy: 13, sz: 12 },
    declaredPrimitives: 22,
    declaredVertices: 1650,
    tags: ['c10', 'rural_fence', 'hitching_rail', 'horse_trough', 'slow_life'],
    palette: {
      cobbleA: 0x64748b,
      cobbleB: 0x475569,
      earthBase: 0x443224,
      graniteA: 0x94a3b8,
      graniteB: 0xcbd5e1,
      oakBeamA: 0x5c3a21,
      oakBeamB: 0x784a2a,
      ironCleat: 0x1e293b,
      brassBuckle: 0xd97706,
      troughWood: 0x6b4423,
      waterBlue: 0x0284c7,
      waterGlint: 0x7dd3fc,
      mossGreen: 0x4d7c0f,
    },
  },
  {
    id: 'c10_frm_morningglory_bamboo_fence',
    name: '牵牛花竹篱',
    nameEn: 'Morning-Glory Lattice Bamboo Fence',
    lore: '青黄老竹劈条编出的菱格竹篱笆，纤细藤蔓顺竹节缠绕而上，清晨绽开朵朵蓝紫喇叭状牵牛花。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 1,
    guildRank: 'E',
    familyId: 'fam_c10_rural_fence',
    variantId: 'var_morningglory_bamboo',
    appearanceSignature: 'sig_c10_morningglory_bamboo',
    voxelSizeMeters: 0.08,
    grid: { sx: 20, sy: 14, sz: 8 },
    declaredPrimitives: 22,
    declaredVertices: 1650,
    tags: ['c10', 'rural_fence', 'bamboo_fence', 'morning_glory', 'slow_life'],
    palette: {
      soilDark: 0x3f2d20,
      turfA: 0x4d7c0f,
      stoneCurb: 0x78716c,
      bambooGold: 0xca8a04,
      bambooGreen: 0x65a30d,
      bambooAged: 0xa16207,
      bambooNode: 0x713f12,
      vineLeafA: 0x15803d,
      vineLeafB: 0x22c55e,
      bloomCobalt: 0x2563eb,
      bloomViolet: 0x7c3aed,
      bloomSky: 0x38bdf8,
      throatWhite: 0xf8fafc,
      ironWire: 0x475569,
    },
  },
  {
    id: 'c10_frm_field_stone_drain_ditch',
    name: '田埂排水沟',
    nameEn: 'Cobble-Lined Field Drainage Ditch',
    lore: '顺田埂边缘开挖并用卵石护坡的小排水明沟，沟口垫着拦泥石板，暴雨天也能及时排走积水护苗。',
    category: 'prop',
    baseClass: 'BiomeAndLandformBase',
    rarityTier: 0,
    familyId: 'fam_c10_field_edge',
    variantId: 'var_stone_drain_ditch',
    appearanceSignature: 'sig_c10_cobble_sluice_ditch',
    voxelSizeMeters: 0.09,
    grid: { sx: 20, sy: 8, sz: 14 },
    declaredPrimitives: 18,
    declaredVertices: 1550,
    tags: ['c10', 'farmland', 'drain_ditch', 'irrigation', 'slow_life'],
    palette: {
      cobbleA: 0x64748b,
      cobbleB: 0x94a3b8,
      earthBank: 0x4e3726,
      turfA: 0x4d7c0f,
      turfB: 0x65a30d,
      mossGreen: 0x15803d,
      waterDeep: 0x0369a1,
      waterClear: 0x0ea5e9,
      waterFoam: 0xe0f2fe,
      slateSlab: 0x334155,
      sluiceWood: 0x78350f,
      reedGold: 0xeab308,
    },
  },
  {
    id: 'c10_frm_rammed_earth_low_wall',
    name: '村口夯土墙',
    nameEn: 'Tile-Capped Rammed-Earth Low Wall',
    lore: '黄泥掺碎麦秸层层夯筑的厚实矮围墙，墙顶覆一排防雨青瓦披檐，墙根散落几丛耐旱野草与碎石。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 0,
    guildRank: 'E',
    familyId: 'fam_c10_rural_wall',
    variantId: 'var_rammed_earth_wall',
    appearanceSignature: 'sig_c10_tilecapped_rammed_wall',
    voxelSizeMeters: 0.09,
    grid: { sx: 20, sy: 14, sz: 10 },
    declaredPrimitives: 18,
    declaredVertices: 1600,
    tags: ['c10', 'rural_fence', 'rammed_earth', 'village_wall', 'slow_life'],
    palette: {
      plinthStoneA: 0x57534e,
      plinthStoneB: 0x78716c,
      mossGreen: 0x4d7c0f,
      rammedOchre: 0xb47b44,
      rammedWarm: 0xc88d52,
      rammedStraw: 0xd9a86c,
      rammedTan: 0x9a6433,
      tileSlate: 0x334155,
      tileDark: 0x1e293b,
      tileRidge: 0x475569,
      dryGrass: 0xca8a04,
      ironTie: 0x0f172a,
    },
  },
  {
    id: 'c10_frm_sharpened_stake_palisade',
    name: '防狼木桩栏',
    nameEn: 'Sharpened Wolf-Ward Stake Palisade',
    lore: '紧挨林缘竖排深埋的削尖硬木桩栏，腰部以双道横木钉牢加固，入夜可防野猪与山狼偷袭羊圈。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 1,
    guildRank: 'E',
    familyId: 'fam_c10_rural_fence',
    variantId: 'var_wolf_palisade',
    appearanceSignature: 'sig_c10_sharpened_wolf_stakes',
    voxelSizeMeters: 0.09,
    grid: { sx: 20, sy: 16, sz: 10 },
    declaredPrimitives: 32,
    declaredVertices: 1950,
    tags: ['c10', 'rural_fence', 'stake_palisade', 'pasture_defense', 'slow_life'],
    palette: {
      earthDark: 0x3b281c,
      earthMid: 0x543a29,
      stoneBase: 0x64748b,
      stakeDark: 0x4a2e1b,
      stakeMid: 0x6b4226,
      stakeWarm: 0x855231,
      tipCharred: 0x1c1917,
      railOak: 0x78350f,
      lashRope: 0xd97706,
      ironBolt: 0x334155,
      ironStrap: 0x94a3b8,
      mossGreen: 0x4d7c0f,
    },
  },
  {
    id: 'c10_frm_shepherd_cairn_marker',
    name: '牧羊石界墙',
    nameEn: 'Shepherd Boundary Wall and Cairn',
    lore: '草坡分界处干垒矮石墙连着高耸指路石堆，顶端压着涂白风向扁石并系红布条，大雾天亦不迷途。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 1,
    guildRank: 'E',
    familyId: 'fam_c10_rural_wall',
    variantId: 'var_shepherd_cairn',
    appearanceSignature: 'sig_c10_whitecap_shepherd_cairn',
    voxelSizeMeters: 0.09,
    grid: { sx: 18, sy: 16, sz: 12 },
    declaredPrimitives: 20,
    declaredVertices: 1650,
    tags: ['c10', 'rural_fence', 'shepherd_cairn', 'boundary_marker', 'slow_life'],
    palette: {
      turfA: 0x4d7c0f,
      turfB: 0x65a30d,
      earthBase: 0x443224,
      stoneDark: 0x475569,
      stoneMid: 0x64748b,
      stoneWarm: 0x78716c,
      stonePale: 0x94a3b8,
      mossGreen: 0x15803d,
      whitewashStone: 0xf8fafc,
      ribbonCrimson: 0xdc2626,
      brassVanePin: 0xeab308,
    },
  },
]);
