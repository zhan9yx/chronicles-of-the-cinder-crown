/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/farmlandPlotsAndFencesSculptors.js
 * V2 Sculpted 21 rural micro-voxel assets for Round C10 `pack_c10_farmlands_pastures_and_fences`:
 *   - Group 1 (11): Farmland grain waves, irrigated paddies, vegetable ridges, trellises & sunning yard
 *   - Group 2 (10): Dry-stone mossy walls, pasture fences, latched gates, wattle hurdles & ditches
 *
 * Every asset is grounded at y = 0, sculpted at 0.050-0.055m resolution with 26-neighbor Baked AO,
 * zero random hash speckles, 0 floating voxels under 6-BFS, and zero smooth primitives.
 */

import { RuralFarmlandVoxelVolume } from './farmlandVoxelEngine.js';

/**
 * Stamps a structured earthen field bund / pasture verge base at y = 0..2 with
 * stepped corner boundary stones and transverse drainage/kerb notches so every
 * plot and fence module sits cleanly in the terrain with crisp Baked-AO contact shadows.
 */
function stampFieldBundApron(vol, _p, { earthA, earthB, turfA, stoneA, density = 'standard' }) {
  const maxX = vol.sx - 1;
  const maxZ = vol.sz - 1;
  vol.box(1, 0, 1, maxX - 1, 0, maxZ - 1, earthA, 1);
  vol.box(2, 1, 2, maxX - 2, 1, maxZ - 2, earthB, 1);
  const stepX = density === 'compact' ? 9 : density === 'rich' ? 4 : 5;
  for (let vx = 3; vx <= maxX - 5; vx += stepX) {
    vol.box(vx, 2, 2, vx + 1, 2, 3, stoneA, 1);
    vol.box(vx + 1, 2, maxZ - 3, vx + 2, 2, maxZ - 2, turfA, 1);
  }
  if (density !== 'compact') {
    for (let vz = 5; vz <= maxZ - 6; vz += 5) {
      vol.box(2, 2, vz, 3, 2, vz + 1, turfA, 1);
      vol.box(maxX - 3, 2, vz, maxX - 2, 2, vz + 1, stoneA, 1);
    }
  }
  if (density === 'rich') {
    for (let vx = 5; vx <= maxX - 6; vx += 4) {
      vol.box(vx, 2, 4, vx + 1, 2, 5, turfA, 1);
      vol.box(vx + 1, 2, maxZ - 5, vx + 2, 2, maxZ - 4, stoneA, 1);
    }
  }
  for (const [cx, cz] of [
    [2, 2],
    [maxX - 3, 2],
    [2, maxZ - 3],
    [maxX - 3, maxZ - 3],
  ]) {
    vol.box(cx, 1, cz, cx + 1, 3, cz + 1, stoneA, 1);
  }
}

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
    stampFieldBundApron(vol, p, {
      density: 'compact',
      earthA: p.soilDark,
      earthB: p.dikeA,
      turfA: p.mossGreen,
      stoneA: p.stoneCurb,
    });
    // Three parallel dry-loam crop ridges with sunken footpath furrows & wind-bent golden wheat panicles
    for (const rz of [5, 12, 19]) {
      vol.box(4, 2, rz, maxX - 4, 3, rz + 2, [p.soilMid, p.dikeB], 1);
      for (let wx = 6; wx <= maxX - 7; wx += 6) {
        const stalkTop = 12 + ((wx + rz) % 3);
        vol.box(wx, 4, rz, wx + 1, stalkTop, rz + 1, [p.stalkB, p.stalkA], 1);
        vol.box(wx, stalkTop, rz + 1, wx + 2, stalkTop + 2, rz + 2, [p.earBright, p.earGold, p.earAmber], 1);
      }
    }
    vol.set(7, 2, 9, p.wildPoppy, 1);
    vol.set(22, 2, 16, p.wildPoppy, 1);
  } else if (id === 'c10_frm_irrigated_rice_paddy') {
    stampFieldBundApron(vol, p, {
      earthA: p.dikeB,
      earthB: p.dikeA,
      turfA: p.sproutB,
      stoneA: p.stoneCurb,
    });
    // Compacted mud bund rim enclosing mirror-flat shallow creek water sheet
    vol.box(3, 2, 3, maxX - 3, 3, maxZ - 3, p.dikeA, 1);
    vol.box(5, 2, 5, maxX - 5, 3, maxZ - 5, 0, 1);
    vol.box(5, 2, 5, maxX - 5, 2, maxZ - 5, p.waterMid, 1);
    vol.box(7, 2, 8, maxX - 7, 2, 9, p.waterGlint, 1);
    vol.box(7, 2, 16, maxX - 7, 2, 17, p.waterDeep, 1);
    // Split-bamboo irrigation inlet flume on West bund with white splash foam
    vol.box(1, 3, cz - 1, 6, 4, cz + 1, [p.bambooB, p.bambooA], 1);
    vol.box(5, 3, cz, 7, 3, cz, p.foamWhite, 1);
    // Ordered grid of tender green rice seedling tufts rising out of mirror water
    const tones = [p.sproutA, p.sproutB, p.sproutTip];
    let idx = 0;
    for (let rx = 7; rx <= maxX - 7; rx += 4) {
      for (let rz = 6; rz <= maxZ - 7; rz += 4) {
        const h = 6 + (idx % 3);
        vol.box(rx, 3, rz, rx + 1, h, rz, tones[idx % 3], 1);
        vol.set(rx, h, rz + 1, p.sproutTip, 1);
        idx += 1;
      }
    }
  } else if (id === 'c10_frm_cucumber_bamboo_trellis') {
    stampFieldBundApron(vol, p, {
      density: 'compact',
      earthA: p.soilDark,
      earthB: p.soilMid,
      turfA: p.vineLeafA,
      stoneA: p.stoneCurb,
    });
    // Twin mulched vegetable ridges under a 4-bay crossed bamboo A-frame trellis
    vol.box(4, 2, 5, maxX - 4, 3, 9, p.mulchStraw, 1);
    vol.box(4, 2, maxZ - 10, maxX - 4, 3, maxZ - 6, p.mulchStraw, 1);
    for (const px of [7, 17, 26]) {
      for (let step = 0; step < 4; step += 1) {
        const y0 = 4 + step * 3;
        vol.box(px, y0, 6 + step * 2, px + 1, y0 + 3, 8 + step * 2, p.bambooA, 1);
        vol.box(px, y0, maxZ - 9 - step * 2, px + 1, y0 + 3, maxZ - 7 - step * 2, p.bambooB, 1);
      }
    }
    // Ridge bamboo pole lashed with hemp twine + climbing vine foliage, yellow blossoms & hanging cucumbers
    vol.box(4, 15, cz - 1, maxX - 4, 16, cz + 1, p.lashTwine, 1);
    vol.box(6, 10, 8, maxX - 6, 13, 10, [p.vineLeafB, p.vineLeafA], 1);
    vol.box(6, 10, maxZ - 11, maxX - 6, 13, maxZ - 9, [p.vineLeafA, p.vineLeafB], 1);
    for (const [gx, gz, col] of [
      [9, 9, p.cukeDark],
      [16, 9, p.cukeLight],
      [23, maxZ - 10, p.cukeDark],
      [11, maxZ - 10, p.cukeLight],
    ]) {
      vol.box(gx, 6, gz, gx, 9, gz, col, 1);
      vol.set(gx, 5, gz, p.blossomYellow, 1);
    }
    vol.set(15, 14, 9, p.blossomYellow, 1);
    vol.set(21, 13, maxZ - 9, p.dewGlint, 1);
  } else if (id === 'c10_frm_cabbage_garden_ridge') {
    stampFieldBundApron(vol, p, {
      earthA: p.furrowMud,
      earthB: p.soilDark,
      turfA: p.outerLeafB,
      stoneA: p.stoneCurb,
    });
    // Three neat raised black-loam ridges with straw mulch &wooden row stakes
    for (const rz of [5, 12, 19]) {
      vol.box(4, 2, rz, maxX - 4, 3, rz + 3, [p.soilMid, p.mulchStraw], 1);
      vol.box(4, 4, rz + 1, 4, 7, rz + 2, p.stakeWood, 1);
      for (const bx of [8, 16, 24]) {
        // Outer ruffled leaves + plump pale-green cabbage heart
        vol.box(bx - 2, 4, rz, bx + 2, 5, rz + 3, [p.outerLeafA, p.outerLeafB], 1);
        vol.box(bx - 1, 6, rz + 1, bx + 1, 8, rz + 2, [p.heartCream, p.heartLight], 1);
      }
    }
    vol.set(8, 9, 6, p.dewGlint, 1);
    vol.set(16, 9, 13, p.ladybugRed, 1);
  } else if (id === 'c10_frm_pumpkin_vine_mound') {
    stampFieldBundApron(vol, p, {
      earthA: p.soilDark,
      earthB: p.soilMid,
      turfA: p.vineLeafA,
      stoneA: p.stoneCurb,
    });
    // Broad mulched autumn loam bed + trailing vine runners + 4 ribbed pumpkins with woody stems
    vol.box(4, 2, 5, maxX - 4, 3, maxZ - 6, [p.soilMid, p.mulchStraw], 1);
    vol.box(6, 4, 7, maxX - 6, 4, 10, [p.vineLeafA, p.vineTendril], 1);
    vol.box(6, 4, 15, maxX - 6, 4, 18, [p.vineLeafB, p.vineTendril], 1);
    for (const [px, pz, rad, topY, toneA, toneB] of [
      [9, 9, 3, 9, p.pumpkinOrange, p.pumpkinDeep],
      [22, 10, 3, 10, p.pumpkinGold, p.pumpkinOrange],
      [14, 17, 2, 8, p.pumpkinOrange, p.pumpkinGold],
      [25, 18, 2, 8, p.pumpkinDeep, p.pumpkinOrange],
    ]) {
      vol.octagonalStack(px, pz, rad, 4, topY, [toneA, toneB], 1);
      vol.box(px, topY + 1, pz, px, topY + 2, pz, p.stemWood, 1);
    }
    vol.set(12, 5, 8, p.blossomYellow, 1);
    vol.set(19, 5, 16, p.blossomYellow, 1);
  } else if (id === 'c10_frm_scarecrow_guard_mound') {
    stampFieldBundApron(vol, p, {
      earthA: p.soilDark,
      earthB: p.soilMid,
      turfA: p.mossGreen,
      stoneA: p.stoneA,
    });
    // Stepped fieldstone mound + cross-timber scarecrow in patched burlap coat, straw hat & iron bell
    vol.octagonalStack(cx, cz, 7, 2, 4, [p.stoneB, p.stoneA], 1);
    vol.octagonalStack(cx, cz, 5, 5, 6, [p.soilMid, p.mossGreen], 1);
    vol.box(cx - 1, 7, cz - 1, cx, 21, cz, p.poleWood, 1);
    vol.box(cx - 8, 15, cz - 1, cx + 7, 16, cz, p.poleWood, 1);
    // Straw wrist cuffs + burlap tunic + blue patch + red neckerchief
    vol.box(cx - 10, 15, cz - 1, cx - 9, 16, cz, p.strawBright, 1);
    vol.box(cx + 8, 15, cz - 1, cx + 9, 16, cz, p.strawGold, 1);
    vol.box(cx - 3, 10, cz - 2, cx + 2, 16, cz + 1, [p.burlapA, p.burlapB], 1);
    vol.box(cx - 2, 12, cz + 1, cx - 1, 13, cz + 1, p.patchBlue, 1);
    vol.box(cx - 2, 16, cz - 2, cx + 1, 17, cz + 1, p.scarfRed, 1);
    // Stuffed burlap head + wide-brimmed straw sun-hat + hanging iron bird-scare bell
    vol.box(cx - 2, 18, cz - 2, cx + 1, 20, cz + 1, p.strawGold, 1);
    vol.box(cx - 5, 21, cz - 4, cx + 4, 21, cz + 3, [p.strawBright, p.strawGold], 1);
    vol.box(cx - 2, 22, cz - 2, cx + 1, 23, cz + 1, p.strawGold, 1);
    vol.box(cx - 6, 13, cz - 1, cx - 6, 14, cz, p.ironBell, 2);
  } else if (id === 'c10_frm_grape_timber_pergola') {
    stampFieldBundApron(vol, p, {
      earthA: p.soilDark,
      earthB: p.stonePaver,
      turfA: p.vineLeafB,
      stoneA: p.footStone,
    });
    // Four stone plinth footings + peeled-fir corner posts + slatted timber rafters
    for (const [px, pz] of [
      [5, 5],
      [maxX - 7, 5],
      [5, maxZ - 7],
      [maxX - 7, maxZ - 7],
    ]) {
      vol.box(px - 1, 2, pz - 1, px + 2, 3, pz + 2, p.footStone, 1);
      vol.box(px, 4, pz, px + 1, 18, pz + 1, [p.firWoodB, p.firWoodA], 1);
    }
    vol.box(4, 18, 4, maxX - 5, 19, 6, p.firWoodA, 1);
    vol.box(4, 18, maxZ - 7, maxX - 5, 19, maxZ - 5, p.firWoodA, 1);
    for (let rx = 5; rx <= maxX - 6; rx += 4) {
      vol.box(rx, 19, 4, rx + 1, 20, maxZ - 5, p.firWoodB, 1);
    }
    // Overhead grapevine canopy + hanging plump purple grape clusters + shaded bamboo rest bench
    vol.box(5, 20, 6, maxX - 6, 21, maxZ - 7, [p.leafHighlight, p.vineLeafA, p.vineLeafB], 1);
    for (const [gx, gz, tone] of [
      [9, 9, p.grapePurple],
      [15, 14, p.grapeDeep],
      [21, 10, p.grapeBloom],
      [24, 16, p.grapePurple],
    ]) {
      vol.box(gx, 15, gz, gx + 1, 19, gz + 1, tone, 1);
    }
    vol.box(10, 2, 10, 22, 5, 14, [p.bambooBench, p.firWoodB], 1);
  } else if (id === 'c10_frm_sunflower_ridge_border') {
    stampFieldBundApron(vol, p, {
      earthA: p.soilDark,
      earthB: p.soilMid,
      turfA: p.grassA,
      stoneA: p.stoneCurb,
    });
    // Raised grassy field-edge berm + 5 tall multi-height golden sunflowers facing South (+Z)
    vol.box(4, 2, 7, maxX - 4, 4, maxZ - 8, [p.grassB, p.grassA], 1);
    for (const [sx, topY] of [
      [6, 17],
      [11, 20],
      [16, 18],
      [21, 21],
      [26, 16],
    ]) {
      vol.box(sx, 5, cz, sx + 1, topY, cz + 1, [p.stalkA, p.stalkB], 1);
      vol.box(sx - 2, 9, cz - 1, sx + 3, 10, cz + 1, p.leafBroad, 1);
      // Golden ray-petal crown + dark roasted-seed center facing sunward
      vol.box(sx - 2, topY - 2, cz + 1, sx + 3, topY + 2, cz + 2, [p.petalGold, p.petalOrange], 1);
      vol.box(sx - 1, topY - 1, cz + 2, sx + 2, topY + 1, cz + 3, [p.seedDark, p.seedBrown], 1);
    }
  } else if (id === 'c10_frm_sweetpotato_redearth_bed') {
    stampFieldBundApron(vol, p, {
      earthA: p.redSoilDark,
      earthB: p.redSoilMid,
      turfA: p.leafGreen,
      stoneA: p.stoneCurb,
    });
    // Three high-mounded red-laterite drainage ridges + lush heart-leaf vines + semi-exposed red tubers
    for (const rz of [5, 12, 19]) {
      vol.box(4, 2, rz, maxX - 4, 5, rz + 3, [p.redSoilLight, p.redSoilMid], 1);
      vol.box(5, 6, rz, maxX - 5, 7, rz + 3, [p.leafGreen, p.leafLight, p.vineStem], 1);
      for (let lx = 7; lx <= maxX - 7; lx += 6) {
        vol.box(lx, 8, rz + 1, lx + 2, 8, rz + 2, p.leafPurple, 1);
      }
    }
    // Plump crimson sweet-potato tubers peeking from cracked red earth
    vol.box(8, 2, 4, 11, 4, 5, p.tuberCrimson, 1);
    vol.set(9, 4, 4, p.tuberFlesh, 1);
    vol.box(21, 2, 22, 24, 4, 23, p.tuberCrimson, 1);
    vol.set(22, 4, 23, p.tuberFlesh, 1);
  } else if (id === 'c10_frm_herb_stonegrid_bed') {
    stampFieldBundApron(vol, p, {
      earthA: p.soilDark,
      earthB: p.stoneB,
      turfA: p.mossGreen,
      stoneA: p.stoneA,
    });
    // Creek-stone tic-tac-toe 4-quadrant apothecary raised bed + wooden herb tags
    vol.box(4, 2, 4, maxX - 4, 5, maxZ - 4, [p.stoneA, p.stoneB], 1);
    vol.box(6, 3, 6, maxX - 6, 5, maxZ - 6, p.soilDark, 1);
    vol.box(cx - 1, 3, 4, cx, 6, maxZ - 4, p.stoneLight, 1);
    vol.box(4, 3, cz - 1, maxX - 4, 6, cz, p.stoneLight, 1);
    // Quadrant 1: Peppermint; Quadrant 2: Tall Mugwort; Quadrant 3: Chamomile; Quadrant 4: Lavender
    vol.box(7, 6, 7, cx - 3, 9, cz - 3, [p.mintBright, p.mintGreen], 1);
    vol.box(cx + 2, 6, 7, maxX - 7, 11, cz - 3, [p.mugwortSage, p.mintGreen], 1);
    vol.box(7, 6, cz + 2, cx - 3, 9, maxZ - 7, [p.chamomileWhite, p.chamomileGold], 1);
    vol.box(cx + 2, 6, cz + 2, maxX - 7, 10, maxZ - 7, p.lavenderViolet, 1);
    for (const [tx, tz] of [
      [7, 7],
      [cx + 2, 7],
      [7, cz + 2],
      [cx + 2, cz + 2],
    ]) {
      vol.box(tx, 6, tz, tx, 12, tz, p.tagWood, 1);
    }
  } else if (id === 'c10_frm_grain_sunning_stone_yard') {
    stampFieldBundApron(vol, p, {
      density: 'rich',
      earthA: p.slateJoint,
      earthB: p.slateB,
      turfA: p.grainAmber,
      stoneA: p.slateA,
    });
    // Dressed bluestone sunning terrace + combed golden paddy waves + bamboo winnowing tray, sacks & wooden rake
    vol.box(4, 2, 4, maxX - 4, 2, maxZ - 4, p.slateA, 1);
    for (let gz = 6; gz <= maxZ - 7; gz += 3) {
      vol.box(5, 3, gz, maxX - 11, 4, gz + 1, [p.grainBright, p.grainGold, p.grainAmber], 1);
    }
    vol.octagonalStack(maxX - 7, 8, 3, 3, 5, [p.bambooRim, p.grainBright], 1);
    for (const gx of [7, 12, 17]) {
      vol.box(gx, 5, 9, gx + 1, 5, 11, p.grainBright, 1);
      vol.box(gx + 1, 5, 15, gx + 2, 5, 17, p.grainAmber, 1);
    }
    vol.box(maxX - 9, 3, 14, maxX - 5, 9, 18, [p.sackHemp, p.sackTie], 1);
    vol.box(maxX - 10, 3, 19, maxX - 7, 7, 21, [p.sackTie, p.sackHemp], 1);
    vol.box(maxX - 7, 3, 12, maxX - 7, 16, 13, p.rakeWood, 1);
    vol.box(maxX - 9, 3, 11, maxX - 5, 4, 12, p.ironStrap, 2);
  } else if (id === 'c10_frm_mossy_drystone_wall') {
    stampFieldBundApron(vol, p, {
      density: 'rich',
      earthA: p.earthBase,
      earthB: p.turfB,
      turfA: p.turfA,
      stoneA: p.stoneDark,
    });
    // Battered interlocking dry-stone courses + upright soldiers coping row + thick north-face moss cushions
    vol.box(3, 2, cz - 3, maxX - 3, 6, cz + 3, [p.stoneMid, p.stoneDark, p.stoneWarm], 1);
    vol.box(4, 7, cz - 2, maxX - 4, 12, cz + 2, [p.stoneWarm, p.stoneMid, p.stoneJoint], 1);
    for (let x = 4; x <= maxX - 5; x += 3) {
      vol.box(x, 13, cz - 2, x + 1, 15, cz + 2, x % 2 === 0 ? p.stonePale : p.stoneWarm, 1);
    }
    vol.box(5, 7, cz - 3, 12, 11, cz - 3, [p.mossBright, p.mossDeep], 1);
    vol.box(19, 3, cz + 3, 26, 7, cz + 4, [p.mossDeep, p.mossBright], 1);
    vol.box(maxX - 5, 13, cz, maxX - 5, 16, cz, p.ironPin, 2);
  } else if (id === 'c10_frm_crossed_log_corral_fence') {
    stampFieldBundApron(vol, p, {
      density: 'compact',
      earthA: p.earthBase,
      earthB: p.turfA,
      turfA: p.turfB,
      stoneA: p.footStone,
    });
    // Four stone-footed peeled pine posts + mortised top/bottom rails + stepped X-braces & hemp lashings
    for (const px of [5, 16, 27]) {
      vol.box(px - 1, 2, cz - 2, px + 2, 3, cz + 2, p.footStone, 1);
      vol.box(px, 4, cz - 1, px + 1, 18, cz + 1, [p.logMid, p.logDark], 1);
      vol.box(px, 15, cz - 1, px + 1, 16, cz + 1, p.hempRope, 1);
    }
    vol.box(3, 15, cz, maxX - 3, 16, cz, [p.railLight, p.logMid], 1);
    vol.box(3, 6, cz, maxX - 3, 7, cz, [p.railLight, p.barkTrim], 1);
    for (const bx of [8, 19]) {
      vol.box(bx, 8, cz - 1, bx + 2, 10, cz, p.railWarm, 1);
      vol.box(bx + 2, 10, cz - 1, bx + 4, 12, cz, p.railWarm, 1);
      vol.box(bx + 3, 12, cz - 1, bx + 5, 14, cz, p.railWarm, 1);
    }
    vol.box(4, 11, cz + 1, 5, 12, cz + 2, p.ironCleat, 2);
    vol.set(9, 2, cz + 3, p.wildflowerGold, 1);
  } else if (id === 'c10_frm_latched_double_wood_gate') {
    stampFieldBundApron(vol, p, {
      earthA: p.sillStoneB,
      earthB: p.sillStoneA,
      turfA: p.turfA,
      stoneA: p.sillStoneA,
    });
    // Heavy square oak gateposts with copper rain-caps + double slatted leaves + forged iron hinges & brass bolt
    for (const gx of [4, maxX - 6]) {
      vol.box(gx, 2, cz - 2, gx + 2, 20, cz + 2, [p.postMid, p.postDark], 1);
      vol.box(gx - 1, 21, cz - 2, gx + 3, 22, cz + 2, p.capCopper, 2);
    }
    // Left and right slatted timber gate panels anchored at threshold sill y = 2
    vol.box(7, 2, cz - 1, cx - 1, 3, cz + 1, p.sillStoneA, 1);
    vol.box(cx + 1, 2, cz - 1, maxX - 7, 3, cz + 1, p.sillStoneA, 1);
    vol.box(7, 4, cz, cx - 1, 16, cz, [p.plankLight, p.plankA, p.plankB], 1);
    vol.box(cx + 1, 4, cz, maxX - 7, 16, cz, [p.plankLight, p.plankB, p.plankA], 1);
    vol.box(cx - 1, 2, cz, cx + 1, 16, cz, p.postDark, 1);
    // Forged strap hinges & central sliding brass latch bar + post lantern
    vol.box(6, 6, cz - 1, 10, 7, cz + 1, p.ironHardware, 2);
    vol.box(maxX - 10, 13, cz - 1, maxX - 6, 14, cz + 1, p.ironHardware, 2);
    vol.box(cx - 3, 10, cz, cx + 3, 11, cz + 1, p.brassBolt, 2);
    vol.box(5, 17, cz + 2, 6, 18, cz + 3, p.lanternAmber, 2);
  } else if (id === 'c10_frm_birch_wattle_hurdle') {
    stampFieldBundApron(vol, p, {
      density: 'compact',
      earthA: p.soilBase,
      earthB: p.turfA,
      turfA: p.mossGreen,
      stoneA: p.stoneCurb,
    });
    // Oak vertical stakes + woven silver-white birch wattle courses alternating front/back relief
    for (let px = 5; px <= maxX - 5; px += 8) {
      vol.box(px, 2, cz - 1, px + 1, 16, cz + 1, p.stakeOak, 1);
    }
    for (let course = 0; course < 4; course += 1) {
      const y0 = 3 + course * 2;
      const zOff = course % 2 === 0 ? cz - 1 : cz;
      vol.box(4, y0, zOff, maxX - 4, y0 + 1, zOff + 1, [p.birchWhite, p.birchSilver, p.birchBark], 1);
    }
    vol.box(3, 13, cz - 1, maxX - 3, 14, cz + 1, [p.twigWarm, p.stakeOak], 1);
    vol.box(maxX - 5, 8, cz + 1, maxX - 4, 10, cz + 2, p.ironHook, 2);
    vol.set(11, 2, cz + 3, p.daisyYellow, 1);
  } else if (id === 'c10_frm_stonepost_hitching_rail') {
    stampFieldBundApron(vol, p, {
      density: 'rich',
      earthA: p.earthBase,
      earthB: p.cobbleB,
      turfA: p.mossGreen,
      stoneA: p.cobbleA,
    });
    // Twin dressed granite hitching pillars + heavy mortised oak tie-beam + iron tie cleats & water trough
    for (const gx of [5, maxX - 8]) {
      vol.box(gx, 2, cz - 3, gx + 3, 18, cz, [p.graniteB, p.graniteA], 1);
    }
    vol.box(3, 13, cz - 2, maxX - 3, 15, cz - 1, [p.oakBeamB, p.oakBeamA], 1);
    vol.box(11, 12, cz, 12, 13, cz, p.ironCleat, 2);
    vol.box(20, 12, cz, 21, 13, cz, p.brassBuckle, 2);
    // Carved timber horse watering trough in front of rail
    vol.box(9, 2, cz + 2, maxX - 9, 7, cz + 7, [p.troughWood, p.oakBeamA], 1);
    vol.box(11, 5, cz + 3, maxX - 11, 7, cz + 6, 0, 1);
    vol.box(11, 5, cz + 3, maxX - 11, 6, cz + 6, [p.waterGlint, p.waterBlue], 2);
  } else if (id === 'c10_frm_morningglory_bamboo_fence') {
    stampFieldBundApron(vol, p, {
      density: 'compact',
      earthA: p.soilDark,
      earthB: p.turfA,
      turfA: p.vineLeafA,
      stoneA: p.stoneCurb,
    });
    // Split-bamboo lattice fence posts & rails + climbing leafy vines & cobalt/violet morning-glory trumpets
    for (let bx = 5; bx <= maxX - 5; bx += 6) {
      vol.box(bx, 2, cz, bx + 1, 17, cz, [p.bambooGold, p.bambooAged], 1);
    }
    for (const ry of [5, 9, 13, 16]) {
      vol.box(3, ry, cz - 1, maxX - 3, ry, cz + 1, ry === 16 ? p.bambooNode : p.bambooGreen, 1);
    }
    vol.box(6, 3, cz, maxX - 6, 15, cz + 1, [p.vineLeafB, p.vineLeafA], 1);
    for (const [fx, fy, col] of [
      [8, 11, p.bloomCobalt],
      [13, 14, p.bloomViolet],
      [19, 8, p.bloomSky],
      [24, 12, p.bloomCobalt],
    ]) {
      vol.box(fx, fy, cz + 1, fx + 2, fy + 2, cz + 2, col, 1);
      vol.set(fx + 1, fy + 1, cz + 2, p.throatWhite, 1);
    }
    vol.box(4, 16, cz + 1, 5, 17, cz + 1, p.ironWire, 2);
  } else if (id === 'c10_frm_field_stone_drain_ditch') {
    stampFieldBundApron(vol, p, {
      density: 'compact',
      earthA: p.cobbleA,
      earthB: p.earthBank,
      turfA: p.turfA,
      stoneA: p.cobbleB,
    });
    vol.box(3, 2, 3, maxX - 3, 6, 7, [p.turfA, p.earthBank, p.mossGreen], 1);
    vol.box(3, 2, maxZ - 8, maxX - 3, 6, maxZ - 4, [p.turfB, p.earthBank, p.mossGreen], 1);
    for (let sx = 4; sx <= maxX - 6; sx += 4) {
      vol.box(sx, 2, 7, sx + 1, 5, 8, p.cobbleB, 1);
      vol.box(sx + 1, 2, maxZ - 9, sx + 2, 5, maxZ - 8, p.cobbleA, 1);
      vol.box(sx, 7, 4, sx + 1, 7, 5, p.mossGreen, 1);
    }
    vol.box(3, 2, 8, maxX - 3, 3, maxZ - 9, [p.waterClear, p.waterDeep, p.waterFoam], 2);
    vol.box(cx - 2, 3, 6, cx + 1, 8, maxZ - 7, p.slateSlab, 1);
    vol.box(cx - 1, 8, cz - 2, cx, 12, cz + 1, p.sluiceWood, 1);
    vol.box(7, 7, 4, 8, 11, 5, p.reedGold, 1);
    vol.box(24, 7, maxZ - 6, 25, 11, maxZ - 5, p.reedGold, 1);
  } else if (id === 'c10_frm_rammed_earth_low_wall') {
    stampFieldBundApron(vol, p, {
      density: 'rich',
      earthA: p.plinthStoneA,
      earthB: p.plinthStoneB,
      turfA: p.mossGreen,
      stoneA: p.plinthStoneB,
    });
    // Rubble stone plinth + layered straw-flecked rammed-earth wall + overhanging pitched grey-tile coping
    vol.box(3, 2, cz - 3, maxX - 3, 4, cz + 3, [p.plinthStoneB, p.plinthStoneA], 1);
    vol.box(4, 5, cz - 2, maxX - 4, 15, cz + 2, [p.rammedWarm, p.rammedOchre, p.rammedStraw, p.rammedTan], 1);
    vol.sculptSolidThatchGable({
      x0: 4,
      x1: maxX - 4,
      yBase: 16,
      z0: cz - 2,
      z1: cz + 2,
      overhang: 2,
      pitchSlope: 0.6,
      ridgeAlongZ: false,
      shinglePrimary: p.tileSlate,
      shingleSecondary: p.tileDark,
      trimColor: p.tileRidge,
      gableFillColor: p.rammedOchre,
      eaveTimberColor: p.tileDark,
    });
    vol.box(6, 2, cz + 4, 9, 4, cz + 5, p.dryGrass, 1);
    vol.box(maxX - 5, 13, cz + 2, maxX - 4, 14, cz + 3, p.ironTie, 2);
  } else if (id === 'c10_frm_sharpened_stake_palisade') {
    stampFieldBundApron(vol, p, {
      density: 'compact',
      earthA: p.earthDark,
      earthB: p.earthMid,
      turfA: p.mossGreen,
      stoneA: p.stoneBase,
    });
    // Tamp-earth defensive berm + row of staggered sharpened hardwood stakes + twin oak binder beams & iron bolts
    vol.box(3, 2, cz - 3, maxX - 3, 4, cz + 3, [p.earthMid, p.stoneBase], 1);
    for (let sx = 5; sx <= maxX - 5; sx += 6) {
      const top = 17 + (sx % 3);
      vol.box(sx, 4, cz - 1, sx + 1, top, cz + 1, [p.stakeWarm, p.stakeMid, p.stakeDark], 1);
      vol.box(sx, top + 1, cz, sx + 1, top + 2, cz, p.tipCharred, 1);
    }
    vol.box(3, 8, cz - 2, maxX - 3, 9, cz + 2, [p.railOak, p.lashRope], 1);
    vol.box(3, 13, cz - 2, maxX - 3, 14, cz + 2, [p.railOak, p.stakeMid], 1);
    vol.box(7, 13, cz + 2, 8, 14, cz + 3, p.ironBolt, 2);
    vol.box(23, 8, cz + 2, 25, 9, cz + 3, p.ironStrap, 2);
  } else {
    // 'c10_frm_shepherd_cairn_marker'
    stampFieldBundApron(vol, p, {
      earthA: p.earthBase,
      earthB: p.turfA,
      turfA: p.turfB,
      stoneA: p.stoneDark,
    });
    // Low dry-stone boundary wall wing + tall stepped shepherd guide cairn + whitewashed capstone & red cloth tie
    vol.box(3, 2, cz - 2, maxX - 3, 7, cz + 2, [p.stoneWarm, p.stoneMid, p.stoneDark], 1);
    vol.octagonalStack(cx, cz, 6, 7, 11, [p.stoneMid, p.stonePale, p.mossGreen], 1);
    vol.octagonalStack(cx, cz, 4, 12, 16, [p.stoneWarm, p.stonePale], 1);
    vol.octagonalStack(cx, cz, 3, 17, 19, p.whitewashStone, 1);
    vol.box(cx + 2, 17, cz, cx + 6, 18, cz + 1, p.ribbonCrimson, 1);
    vol.box(cx, 20, cz, cx, 22, cz, p.brassVanePin, 2);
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
    voxelSizeMeters: 0.05,
    grid: { sx: 34, sy: 20, sz: 26 },
    declaredPrimitives: 46,
    declaredVertices: 2400,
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
    voxelSizeMeters: 0.05,
    grid: { sx: 34, sy: 14, sz: 26 },
    declaredPrimitives: 46,
    declaredVertices: 2400,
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
    voxelSizeMeters: 0.05,
    grid: { sx: 34, sy: 20, sz: 26 },
    declaredPrimitives: 46,
    declaredVertices: 2400,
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
    voxelSizeMeters: 0.05,
    grid: { sx: 34, sy: 14, sz: 26 },
    declaredPrimitives: 46,
    declaredVertices: 2400,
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
    voxelSizeMeters: 0.05,
    grid: { sx: 34, sy: 15, sz: 26 },
    declaredPrimitives: 46,
    declaredVertices: 2400,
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
    voxelSizeMeters: 0.055,
    grid: { sx: 32, sy: 26, sz: 24 },
    declaredPrimitives: 62,
    declaredVertices: 3180,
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
    voxelSizeMeters: 0.055,
    grid: { sx: 32, sy: 24, sz: 24 },
    declaredPrimitives: 46,
    declaredVertices: 2400,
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
    voxelSizeMeters: 0.05,
    grid: { sx: 34, sy: 25, sz: 22 },
    declaredPrimitives: 46,
    declaredVertices: 2400,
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
    voxelSizeMeters: 0.05,
    grid: { sx: 34, sy: 14, sz: 26 },
    declaredPrimitives: 46,
    declaredVertices: 2400,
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
    voxelSizeMeters: 0.05,
    grid: { sx: 30, sy: 15, sz: 28 },
    declaredPrimitives: 46,
    declaredVertices: 2400,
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
    voxelSizeMeters: 0.055,
    grid: { sx: 34, sy: 20, sz: 24 },
    declaredPrimitives: 62,
    declaredVertices: 3180,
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
    voxelSizeMeters: 0.055,
    grid: { sx: 34, sy: 20, sz: 20 },
    declaredPrimitives: 62,
    declaredVertices: 3180,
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
    voxelSizeMeters: 0.055,
    grid: { sx: 34, sy: 22, sz: 20 },
    declaredPrimitives: 62,
    declaredVertices: 3180,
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
    voxelSizeMeters: 0.055,
    grid: { sx: 34, sy: 25, sz: 20 },
    declaredPrimitives: 62,
    declaredVertices: 3180,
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
    voxelSizeMeters: 0.055,
    grid: { sx: 34, sy: 20, sz: 18 },
    declaredPrimitives: 62,
    declaredVertices: 3180,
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
    voxelSizeMeters: 0.055,
    grid: { sx: 34, sy: 22, sz: 22 },
    declaredPrimitives: 62,
    declaredVertices: 3180,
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
    voxelSizeMeters: 0.055,
    grid: { sx: 34, sy: 22, sz: 18 },
    declaredPrimitives: 62,
    declaredVertices: 3180,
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
    voxelSizeMeters: 0.055,
    grid: { sx: 34, sy: 14, sz: 24 },
    declaredPrimitives: 62,
    declaredVertices: 3180,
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
    voxelSizeMeters: 0.055,
    grid: { sx: 34, sy: 24, sz: 20 },
    declaredPrimitives: 62,
    declaredVertices: 3180,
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
    voxelSizeMeters: 0.055,
    grid: { sx: 34, sy: 24, sz: 20 },
    declaredPrimitives: 62,
    declaredVertices: 3180,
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
    voxelSizeMeters: 0.055,
    grid: { sx: 32, sy: 25, sz: 20 },
    declaredPrimitives: 62,
    declaredVertices: 3180,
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
