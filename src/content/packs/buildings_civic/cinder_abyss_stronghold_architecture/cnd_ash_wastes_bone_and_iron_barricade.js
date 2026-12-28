/**
 * @file src/content/packs/buildings_civic/cinder_abyss_stronghold_architecture/cnd_ash_wastes_bone_and_iron_barricade.js
 * Ash Wastes Bone and Iron Barricade (`cinder_charred_thicket`, `cinder_abyss_cult`).
 *
 * Sculpted at VS = 0.05m (6.60m W x 4.40m H x 3.60m D):
 * - Fortified volcanic canyon roadblock gate straddling a rutted basalt road (`>= 1.40m` portal)
 * - Scorched ash & jagged columnar-basalt side berms anchoring charred forged-iron rib ramparts
 * - Monumental sweeping scorched wyvern-bone arch struts bound with iron straps & brass rivets
 * - Angled defensive forged-iron chevaux-de-frise spike arrays along outer wings & parapet brow
 * - Twin flaming ember-skull signal cages (`emissive_rune`, zero static fluids) crowning
 *   flanking iron bastion towers at exact 4.40m height
 * - Rear defender walkway deck with approach steps & torn crimson cult war-banners
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  drawHexBasaltColumn,
  drawLine6,
  drawPolylineTapered6,
  drawSkullReliefZ,
  drawTatteredBannerZ,
  finishStrongholdHandle,
  hash2,
  makeCinderPalettes,
  pinVolcanicFootprint,
} from './cinder_helpers.js';

export const entryId = 'cnd_ash_wastes_bone_and_iron_barricade';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'cinder_charred_thicket';
export const ATLAS_BELT_ID = 'copper_uplands';
export const POLITY_ID = 'cinder_abyss_cult';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'forged_metal',
  'iron',
  'brass',
  'fabric',
  'soil',
  'emissive_rune',
]);

/**
 * Draw a monumental flaming ember-skull signal cage atop a barricade bastion tower.
 */
function drawSignalSkullCage(g, bx, yBase, bz, dirZ, p, maxY) {
  // Heavy iron plinth & bastion parapet seat
  g.box(bx - 7, yBase, bz - 7, bx + 7, yBase + 4, bz + 7, p.forgedIron, 'forged_metal');
  g.box(bx - 6, yBase + 5, bz - 6, bx + 6, yBase + 7, bz + 6, p.brassTarnished, 'brass');
  g.box(bx - 5, yBase + 8, bz - 5, bx + 5, yBase + 13, bz + 5, p.ironCharred, 'iron');
  // Outward-facing sculpted pale wyvern-bone skull mask!
  drawSkullReliefZ(g, bx, yBase + 9, bz + dirZ * 6, dirZ, p.boneScorched, p.ironCharred, p.emberGlow);

  // Flared cage cradle bowl
  const bowlY = yBase + 14;
  g.box(bx - 6, bowlY, bz - 6, bx + 6, bowlY + 2, bz + 6, p.forgedIron, 'forged_metal');
  g.box(bx - 7, bowlY + 3, bz - 7, bx + 7, bowlY + 4, bz + 7, p.ironCharred, 'iron');
  g.box(bx - 7, bowlY + 2, bz - 7, bx + 7, bowlY + 2, bz + 7, p.brassTarnished, 'brass');

  // Blazing glowing ember beacon mound (`emissive_rune`, zero static fluids!)
  g.ellipsoid(bx, bowlY + 10, bz, 4.3, 6.2, 4.3, (x, y, z) => {
    const hT = clamp((y - (bowlY + 4)) / 12, 0, 1);
    return p.emberGlow(x, y, z, hT);
  }, 'emissive_rune');
  // Secondary interior sculpted bone mini-skull embedded in outer brazier rim
  for (const sx of [-1, 1]) {
    g.box(bx + sx * 6, bowlY + 4, bz - 1, bx + sx * 7, bowlY + 7, bz + 1, p.boneScorched, 'plaster');
    g.set(bx + sx * 7, bowlY + 5, bz - 1, 0xffaa30, 'emissive_rune');
    g.set(bx + sx * 7, bowlY + 5, bz + 1, 0xffaa30, 'emissive_rune');
  }

  // Curved iron signal-cage bars arcing up to horned spark hood at exact maxY (87 = 4.40m!)
  const hoodY = maxY - 5;
  for (const [ox, oz] of [[-6, -6], [6, -6], [-6, 6], [6, 6], [-6, 0], [6, 0], [0, -6], [0, 6]]) {
    drawLine6(g, bx + ox, bowlY + 4, bz + oz, bx + Math.sign(ox) * 4, hoodY, bz + Math.sign(oz) * 4, p.ironCharred, 'iron', 1.15);
  }
  g.box(bx - 5, hoodY, bz - 5, bx + 5, hoodY + 1, bz + 5, p.forgedIron, 'forged_metal');
  g.box(bx - 4, hoodY + 2, bz - 4, bx + 4, hoodY + 2, bz + 4, p.brassTarnished, 'brass');
  // 2x2-minimum thick crown finial hitting exact maxY = 87 (4.40m!)
  g.box(bx - 2, hoodY + 3, bz - 2, bx + 1, maxY, bz + 1, p.forgedIron, 'forged_metal');
  for (const [ox, oz] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) {
    const sxH = Math.sign(ox);
    const szH = Math.sign(oz);
    g.box(bx + ox - (sxH > 0 ? 1 : 0), hoodY, bz + oz - (szH > 0 ? 1 : 0), bx + ox + (sxH < 0 ? 1 : 0), hoodY + 2, bz + oz + (szH < 0 ? 1 : 0), p.ironCharred, 'iron');
    g.box(bx + ox - (sxH > 0 ? 1 : 0), hoodY + 3, bz + oz - (szH > 0 ? 1 : 0), bx + ox + (sxH < 0 ? 1 : 0), hoodY + 3, bz + oz + (szH < 0 ? 1 : 0), p.brassTarnished, 'brass');
  }
}

function buildGrid() {
  const dimX = 140;
  const dimY = 96;
  const dimZ = 80;
  const cx = 70;
  const cz = 40;

  // Exact bounds aligned to 2x2x2 LOD1 bins:
  // x: [4..135] = 132 vox = 6.60m, y: [0..87] = 88 vox = 4.40m, z: [4..75] = 72 vox = 3.60m
  const xMin = 4;
  const xMax = 135;
  const zMin = 4;
  const zMax = 75;
  const yMax = 87;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });
  const p = makeCinderPalettes(317);

  // ---------------------------------------------------------------------------
  // 1. Scorched Canyon Roadbed, Ash Berms & Basalt Talus Base (y = 0..16)
  // ---------------------------------------------------------------------------
  const roadTopY = 3; // 0.20m rutted stone passage straight through portal
  const portalHalf = 14; // x in [cx-14 .. cx+14] -> 29 vox = 1.45m clear width!
  const portalTopClear = 52; // 49 vox = 2.45m clear height!

  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      const keepToe = (ax >= 61 && az <= 7) || (az >= 31 && ax <= 7);
      const ang = Math.atan2(dz, dx);
      const oval = (ax / 64) ** 2 + (az / 34) ** 2;
      const inOrganicApron = oval <= 1.12 + Math.sin(ang * 7) * 0.08;
      if (!inOrganicApron && !keepToe) continue;
      const inRoad = ax <= portalHalf + 3;
      const isRoadCurb = inRoad && ax >= portalHalf + 2 && az > 14;
      const isSoil = !inRoad && (az > 15 || ax > 46) && oval > 0.42;
      g.set(x, 0, z, isSoil ? p.ashSoil(x, 0, z) : p.basaltXZ(x, 0, z), isSoil ? 'soil' : 'stone');
      g.set(x, 1, z, isSoil ? p.ashSoil(x, 1, z) : p.basaltXZ(x, 1, z), isSoil ? 'soil' : 'stone');
      if (inRoad) {
        g.set(x, 2, z, isRoadCurb ? p.basaltRaw(x, 2, z) : p.ashlarDark(x, 2, z), isRoadCurb ? 'stone' : 'ashlar');
        // Subtle twin wagon wheel-rut wear lines down the center road
        const rut = Math.abs(ax - 7) <= 1 ? shadeColorHex(p.basaltXZ(x, 3, z), 0.78) : p.basaltXZ(x, 3, z);
        if (!isRoadCurb || hash2(x, z, 353) > 0.35) {
          g.set(x, roadTopY, z, rut, 'stone');
        }
      }
    }
  }
  pinVolcanicFootprint(g, xMin, xMax, zMin, zMax, cx, cz, p.basaltRaw, 'stone');

  // Flanking volcanic canyon rock berms rising left (-X) and right (+X)
  for (const sx of [-1, 1]) {
    for (let xOff = portalHalf + 6; xOff <= 60; xOff += 1) {
      const bx = cx + sx * xOff;
      const t = clamp((xOff - (portalHalf + 6)) / 42, 0, 1);
      const bermH = Math.round(9 + t * 9 + Math.sin(xOff * 0.22) * 2.2);
      for (let zOff = -18; zOff <= 18; zOff += 1) {
        const zFalloff = Math.max(0, 1 - Math.pow(Math.abs(zOff) / 19, 1.8));
        const h = Math.round(bermH * zFalloff);
        if (h < 2) continue;
        for (let y = 2; y <= h; y += 1) {
          const isAshTop = y === h && Math.abs(zOff) > 10 && hash2(bx, cz + zOff, 337) > 0.4;
          g.set(bx, y, cz + zOff, isAshTop ? p.ashSoil(bx, y, cz + zOff) : p.basaltRaw(bx, y, cz + zOff), isAshTop ? 'soil' : 'stone');
        }
      }
    }
    // Outer jagged basalt teeth anchoring roadblock ends
    drawHexBasaltColumn(g, cx + sx * 55, cz + 14, 1, 22, 6.2, p.basaltRaw, 'stone', sx * 0.14, 0.08);
    drawHexBasaltColumn(g, cx + sx * 58, cz - 10, 1, 28, 6.6, p.basaltRaw, 'stone', sx * 0.12, -0.1);
    drawHexBasaltColumn(g, cx + sx * 48, cz - 16, 1, 20, 5.6, p.basaltRaw, 'stone', -sx * 0.08, -0.09);
  }

  // ---------------------------------------------------------------------------
  // 2. Flanking Iron Bastion Gate Piers & Charred Iron Rib Ramparts
  // ---------------------------------------------------------------------------
  for (const sx of [-1, 1]) {
    // Gate bastion tower framing the 29-vox clear road portal!
    const px = cx + sx * 29;
    g.box(px - 10, 2, cz - 13, px + 10, 54, cz + 13, p.forgedIron, 'forged_metal');
    g.box(px - 9, 4, cz - 12, px + 9, 52, cz + 12, p.basaltStone, 'stone');
    // Outer forged-iron corner pilasters & brass riveted cross-bands
    for (const cxOff of [-9, 9]) {
      for (const czOff of [-12, 12]) {
        g.box(px + cxOff - 1, 2, cz + czOff - 1, px + cxOff + 1, 56, cz + czOff + 1, p.ironCharred, 'iron');
      }
    }
    for (const by of [18, 34, 48, 53]) {
      g.box(px - 11, by, cz - 14, px + 11, by + 1, cz + 14, by === 48 ? p.brassTarnished : p.forgedIron, by === 48 ? 'brass' : 'forged_metal');
    }
    // Glowing narrow sentry embrasure slits facing front (+Z) & rear (-Z)
    for (const dir of [1, -1]) {
      g.clearBox(px - 2, 22, cz + dir * 10, px + 2, 31, cz + dir * 14);
      g.box(px - 1, 22, cz + dir * 10, px + 1, 30, cz + dir * 11, (x, y, z) => p.emberGlow(x, y, z, 0.88), 'emissive_rune');
      g.box(px, 22, cz + dir * 12, px, 30, cz + dir * 12, p.ironCharred, 'iron');
    }

    // Outer wing charred-iron rib rampart walls stretching out to x = cx +/- 56
    const wx0 = sx < 0 ? cx - 57 : cx + 39;
    const wx1 = sx < 0 ? cx - 39 : cx + 57;
    g.box(wx0, 6, cz - 6, wx1, 36, cz + 6, p.forgedIron, 'forged_metal');
    // Rear defender timber/iron firing walkway deck (y = 26 -> 1.35m) with parapet posts & ribs
    g.box(wx0, 22, cz - 14, wx1, 26, cz - 5, p.ashlarDark, 'ashlar');
    g.box(wx0, 26, cz - 14, wx1, 26, cz - 13, p.ironCharred, 'iron');
    for (let rx = wx0 + 2; rx <= wx1 - 2; rx += 5) {
      g.box(rx, 8, cz - 8, rx + 2, 40, cz - 6, p.ironCharred, 'iron');
      g.set(rx + 1, 16, cz - 9, 0xd49c46, 'brass');
      g.set(rx + 1, 30, cz - 9, 0xd49c46, 'brass');
      g.box(rx, 27, cz - 14, rx + 1, 31, cz - 13, p.forgedIron, 'forged_metal');
    }
    g.box(wx0, 30, cz - 14, wx1, 31, cz - 13, p.brassTarnished, 'brass');
    // Grounded wing access stairs dropping down toward -Z canyon road
    for (let s = 0; s < 4; s += 1) {
      const sy = 6 + s * 5;
      const sx0 = sx < 0 ? wx0 + s * 3 : wx1 - s * 3 - 5;
      const sx1 = sx0 + 5;
      g.box(sx0, 2, cz - 22, sx1, sy, cz - 14, p.basaltRaw, 'stone');
    }
    // Vertical forged-iron armor ribs bolted across front rampart face
    for (let rx = wx0 + 2; rx <= wx1 - 2; rx += 5) {
      g.box(rx, 8, cz + 6, rx + 2, 40, cz + 8, p.ironCharred, 'iron');
      g.set(rx + 1, 16, cz + 9, 0xd49c46, 'brass');
      g.set(rx + 1, 30, cz + 9, 0xd49c46, 'brass');
    }
    // Rampart serrated iron crenellation teeth
    for (let rx = wx0; rx <= wx1 - 2; rx += 4) {
      g.box(rx, 37, cz + 3, rx + 2, 43, cz + 6, p.forgedIron, 'forged_metal');
    }

    // Forward-angled chevaux-de-frise forged-iron roadblock spikes (solidly braced!)
    const spikeBeamX0 = sx < 0 ? cx - 60 : cx + 36;
    const spikeBeamX1 = sx < 0 ? cx - 36 : cx + 60;
    // Heavy horizontal iron sleeper beam resting on ash berm
    g.box(spikeBeamX0, 7, cz + 14, spikeBeamX1, 12, cz + 18, p.forgedIron, 'forged_metal');
    // Bracing knees tying sleeper beam back into main rampart wall
    for (let bx = spikeBeamX0 + 3; bx <= spikeBeamX1 - 3; bx += 7) {
      drawBeam6(g, bx, 10, cz + 6, bx, 9, cz + 15, p.ironCharred, 'iron', 1, 1, 1);
    }
    // Jagged diagonal iron defensive spikes angled menacingly outward (+Z, +Y)!
    for (let bx = spikeBeamX0 + 1; bx <= spikeBeamX1 - 2; bx += 6) {
      drawPolylineTapered6(
        g,
        [
          [bx, 11, cz + 16],
          [bx, 19, cz + 24],
          [bx, 25, cz + 30],
        ],
        [1.8, 1.3, 0.9],
        p.ironCharred,
        'iron'
      );
      // Shorter lower anti-cavalry spike between main spears
      if (bx + 3 <= spikeBeamX1 - 1) {
        drawPolylineTapered6(
          g,
          [
            [bx + 3, 9, cz + 17],
            [bx + 3, 13, cz + 25],
          ],
          [1.4, 0.9],
          p.forgedIron,
          'forged_metal'
        );
      }
    }

    // Tattered crimson war-banners hung on both front and rear bastion piers!
    drawTatteredBannerZ(
      g,
      cx + sx * 48,
      cz + 8,
      1,
      36,
      20,
      4,
      p.crimsonCloth,
      p.goldTrim,
      p.forgedIron,
      p.brassTarnished,
      sx < 0 ? 5 : 19
    );
    drawTatteredBannerZ(
      g,
      px,
      cz - 13,
      -1,
      48,
      20,
      4,
      p.crimsonCloth,
      p.goldTrim,
      p.forgedIron,
      p.brassTarnished,
      sx < 0 ? 41 : 53
    );

    // Twin flaming ember-skull signal cages crowning the bastion towers (exact yMax = 87!)
    drawSignalSkullCage(g, px, 55, cz, 1, p, yMax);
  }

  // ---------------------------------------------------------------------------
  // 3. Giant Scorched Wyvern-Bone Arch Struts Framing the Road Portal!
  // ---------------------------------------------------------------------------
  // Outer sweeping wyvern jawbone ribs erupting from left/right berms up over gate lintel
  for (const sx of [-1, 1]) {
    // Primary monumental sweeping wyvern rib arch (front +Z framing!)
    drawPolylineTapered6(
      g,
      [
        [cx + sx * 44, 14, cz + 13],
        [cx + sx * 39, 34, cz + 14],
        [cx + sx * 27, 52, cz + 14],
        [cx + sx * 14, 62, cz + 12],
        [cx + sx * 4, 66, cz + 11],
      ],
      [3.6, 3.0, 2.4, 2.0, 1.6],
      (x, y, z) => (hash2(x >> 1, y >> 2, 349) > 0.72 ? p.boneScorched(x, y, z) : lerpColorHex(p.boneScorched(x, y, z), 0xdad0b8, 0.35)),
      'plaster'
    );
    // Secondary rear wyvern rib arch bracing -Z side of gate
    drawPolylineTapered6(
      g,
      [
        [cx + sx * 42, 16, cz - 12],
        [cx + sx * 36, 36, cz - 12],
        [cx + sx * 22, 53, cz - 11],
        [cx + sx * 6, 62, cz - 10],
      ],
      [3.0, 2.5, 2.0, 1.5],
      p.boneScorched,
      'ashlar'
    );
    // Sweeping outer curved wing-bone tusks flaring above the side ramparts!
    drawPolylineTapered6(
      g,
      [
        [cx + sx * 52, 26, cz + 4],
        [cx + sx * 59, 44, cz + 6],
        [cx + sx * 62, 62, cz + 4],
        [cx + sx * 56, 75, cz + 2],
      ],
      [2.8, 2.2, 1.6, 1.0],
      p.boneScorched,
      'plaster'
    );
    // Dark forged-iron binding collars wrapping the giant wyvern ribs!
    for (const [bx, by, bz] of [
      [cx + sx * 39, 34, cz + 14],
      [cx + sx * 27, 52, cz + 14],
      [cx + sx * 59, 44, cz + 6],
    ]) {
      g.ellipsoid(bx, by, bz, 3.6, 2.2, 3.6, p.forgedIron, 'forged_metal');
      g.set(bx, by, bz + 3, 0xd8a24a, 'brass');
    }
    // Diagonal bone spur bracing front rib into iron bastion tower
    drawBeam6(g, cx + sx * 29, 38, cz + 10, cx + sx * 34, 42, cz + 14, p.ironCharred, 'iron', 1, 1, 1);
  }

  // ---------------------------------------------------------------------------
  // 4. Central Fortified Gate Lintel, Wyvern-Skull Keystone & Raised Portcullis
  // ---------------------------------------------------------------------------
  g.box(cx - 21, portalTopClear + 1, cz - 12, cx + 21, 61, cz + 12, p.forgedIron, 'forged_metal');
  g.box(cx - 20, 56, cz - 13, cx + 20, 58, cz + 13, p.brassTarnished, 'brass');
  // Upper crown parapet bridge connecting left & right towers above portal
  g.box(cx - 19, 62, cz - 9, cx + 19, 66, cz + 9, p.ironCharred, 'iron');
  // Spiked crown iron teeth crowning the central arch bridge
  for (let x = cx - 16; x <= cx + 16; x += 6) {
    drawPolylineTapered6(
      g,
      [
        [x, 66, cz + 5],
        [x, 73, cz + 6],
      ],
      [1.4, 0.9],
      p.forgedIron,
      'forged_metal'
    );
  }
  // Raised portcullis fang spikes strictly ABOVE clear portal height (y = 53..55)
  for (let x = cx - portalHalf + 2; x <= cx + portalHalf - 2; x += 5) {
    g.box(x, portalTopClear + 1, cz + 5, x + 2, portalTopClear + 4, cz + 7, p.ironCharred, 'iron');
  }
  // Monumental central horned skull keystone mounted front (+Z) over portal!
  drawSkullReliefZ(g, cx, 61, cz + 14, 1, p.boneScorched, p.ironCharred, p.emberGlow);
  for (const sx of [-1, 1]) {
    drawPolylineTapered6(
      g,
      [
        [cx + sx * 4, 64, cz + 13],
        [cx + sx * 10, 69, cz + 15],
        [cx + sx * 12, 76, cz + 12],
      ],
      [1.8, 1.3, 0.9],
      p.boneScorched,
      'plaster'
    );
  }

  // Final guarantee: clear generous 29-vox x 49-vox (1.45m x 2.45m) central road portal
  g.clearBox(cx - portalHalf, roadTopY + 1, cz - 18, cx + portalHalf, portalTopClear, cz + 18);

  return g;
}

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_portal_roadbed`,
    minX: -0.7,
    maxX: 0.7,
    minZ: -1.7,
    maxZ: 1.7,
    topY: 0.2,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'stone',
  }),
  Object.freeze({
    id: `span_${entryId}_west_walkway`,
    minX: -2.85,
    maxX: -1.95,
    minZ: -0.7,
    maxZ: -0.25,
    topY: 1.35,
    bottomY: 1.1,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_east_walkway`,
    minX: 1.95,
    maxX: 2.85,
    minZ: -0.7,
    maxZ: -0.25,
    topY: 1.35,
    bottomY: 1.1,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'ashlar',
  }),
]);

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishStrongholdHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    forbidStaticWater,
    heightGroundShade: 0.14,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '灰烬荒原骨铁拒马关隘',
  nameEn: 'Ash Wastes Bone and Iron Barricade',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  forbidStaticWater,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
