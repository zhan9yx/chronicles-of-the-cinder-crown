/**
 * @file trl_deepwell_crystal_crown_vault_pillar.js
 * Trophy Monument 5: Subterranean banded-stone & riveted-bronze delve victory
 * column crowned with a ringed crystalline amethyst-cyan diadem beacon.
 *
 * Grid: 112 x 128 x 112 @ 0.0625 m = 7.00 m x 8.00 m x 7.00 m
 * Materials (4 = biome_wonder maxDrawCalls): stone, ashlar, brass, emissive_rune
 * Sub-biome: deepwell_salt_karst_darkriver | Polity: deepwell_delvers | Rarity: 3
 */

import {
  VOXEL_SIZE_METERS,
  carveOuterFaceRuneBand,
  drawTiltedRing,
  fillPolygonSlab,
  inspectAndFinalizeTrophy,
  lerp,
  makeBandedKarstPainter,
  makeDualCrystalPainter,
  makeEmissiveCrystalPainter,
  makeStoneTriPainter,
  makeTrophyGrid,
  putEven2x2,
  putVox,
  reinforceGroundFoot,
  sampleTiltedRingPoint,
  stampCeremonialRingInlay,
  stampCeremonialStair,
  stampCrystalBipyramid,
  sweepTube6,
  triBox,
} from './helpers.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'trl_deepwell_crystal_crown_vault_pillar';
export const MATERIAL_KEYS = Object.freeze(['stone', 'ashlar', 'brass', 'emissive_rune']);
export { VOXEL_SIZE_METERS };

const VAULT_SEAL_RUNE = [
  '#.#',
  '.#.',
  '###',
  '#.#',
  '###',
];

export function buildVisual(ctx = {}) {
  const g = makeTrophyGrid(112, 128, 112, MATERIAL_KEYS, VOXEL_SIZE_METERS);
  const cx = 55.5;
  const cz = 55.5;

  // Palettes: subterranean banded salt-karst stone, pale calcite vault ashlar, riveted antique bronze (brass), amethyst-cyan diadem
  const karstStone = makeBandedKarstPainter({
    seed: 211,
    dampTopY: 16,
    dampFactor: 0.78,
    peakY: 80,
    peakLift: 1.07,
  });
  const vaultAshlar = makeStoneTriPainter('ashlar', 0x627082, {
    courseH: 5,
    blockW: 8,
    blockD: 8,
    variance: 0.08,
    dampTopY: 18,
    dampFactor: 0.80,
    peakY: 80,
    peakLift: 1.07,
  });
  const lightCalcite = makeStoneTriPainter('ashlar', 0x8ea0b2, {
    courseH: 4,
    blockW: 6,
    blockD: 6,
    variance: 0.06,
  });
  const agedBronze = paint('metal', 0x7c542e, { variance: 0.08 });
  const rivetedBronze = paint('metal', 0xb27e42, { variance: 0.07 });
  const bronzeHighlight = paint('metal', 0xd6a65a, { variance: 0.05 });
  const diademCore = makeDualCrystalPainter(0xc8dcf0, 0x9c46e4, 0x2ed0ea, 811);
  const amethystGlow = makeEmissiveCrystalPainter(0xdcb4f0, 0x963ee2, 0x521ca4, 829);
  const cyanGlow = makeEmissiveCrystalPainter(0xaeeef0, 0x28cde8, 0x1270a6, 853);

  // 1. Subterranean Banded Salt-Karst Base & Vault Stepped Dais (y = 0..22)
  // Radius 45.5 octagon centered at (55.5, 55.5) -> exact even-min (10) / odd-max (101) footprint
  fillPolygonSlab(g, cx, 0, 5, cz, 45.5, 0, karstStone, 'stone', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 5, 11, cz, 37.5, 0, vaultAshlar, 'ashlar', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 11, 13, cz, 34.5, 0, agedBronze, 'brass', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 13, 19, cz, 27.5, 0, karstStone, 'stone', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 19, 22, cz, 24.5, 0, rivetedBronze, 'brass', { sides: 8, rotRad: Math.PI / 8 });

  // Four cardinal delver approach stairs with bronze cheeks
  for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    stampCeremonialStair(g, cx, cz, dx, dz, {
      startDist: 39,
      endDist: 25,
      yStart: 2,
      yEnd: 18,
      halfWidth: 6,
      steps: 5,
      slabCol: lightCalcite,
      slabMat: 'ashlar',
      cheekCol: agedBronze,
      cheekMat: 'brass',
      runeCol: cyanGlow,
    });
  }

  // Inlaid bronze delve-survey ring with cyan & amethyst rune ticks on middle terrace y = 13
  stampCeremonialRingInlay(g, cx, 13, cz, {
    outerR: 31.5,
    innerR: 25.0,
    rayStart: 19.0,
    rayEnd: 33.2,
    metalCol: agedBronze,
    metalBrightCol: bronzeHighlight,
    metalMat: 'brass',
    runeCol: diademCore,
    spokes: 8,
    glowTicks: 16,
  });

  // Four diagonal riveted-bronze delve vault anchor bollards with crystal finials
  for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const px = cx + dx * 28.5;
    const pz = cz + dz * 28.5;
    fillPolygonSlab(g, px, 2, 16, pz, 4.6, 0, karstStone, 'stone', { sides: 6 });
    fillPolygonSlab(g, px, 16, 18, pz, 5.2, 0, rivetedBronze, 'brass', { sides: 6 });
    fillPolygonSlab(g, px, 18, 19, pz, 2.6, 0, (dx * dz > 0) ? amethystGlow : cyanGlow, 'emissive_rune', { sides: 0 });
    stampCrystalBipyramid(g, px, 21.8, pz, 2.7, 6.6, 3.6, 2.7, (dx * dz > 0) ? amethystGlow : cyanGlow, 'emissive_rune');
  }

  // 2. Banded-Stone & Riveted-Bronze Victory Column (y = 22..78)
  // Four curved flanged bronze vault-gate arch buttresses locking column base smoothly to terrace
  for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    sweepTube6(g, [
      [cx + dx * 18.5, 13.0, cz + dz * 18.5],
      [cx + dx * 16.5, 25.0, cz + dz * 16.5],
      [cx + dx * 12.8, 36.5, cz + dz * 12.8],
      [cx + dx * 7.6, 46.5, cz + dz * 7.6],
    ], 3.4, 1.9, agedBronze, 'brass', { stepsMul: 2.2 });
    sweepTube6(g, [
      [cx + dx * 19.6, 13.5, cz + dz * 19.6],
      [cx + dx * 17.5, 25.5, cz + dz * 17.5],
      [cx + dx * 13.8, 37.0, cz + dz * 13.8],
      [cx + dx * 8.4, 46.5, cz + dz * 8.4],
    ], 1.4, 1.1, bronzeHighlight, 'brass', { stepsMul: 2.0 });
  }

  // Alternating horizontal banded-stone and calcite-ashlar octagonal victory shaft
  for (let y = 22; y <= 76; y += 1) {
    const t = (y - 22) / 54;
    const rOuter = lerp(12.8, 9.8, t);
    const band = Math.floor((y - 22) / 6);
    const isKarstBand = band % 2 === 0;
    const isTrim = (y - 22) % 6 === 0 && band > 0;
    if (isTrim) {
      fillPolygonSlab(g, cx, y, y, cz, rOuter + 0.9, 0, lightCalcite, 'ashlar', { sides: 8, rotRad: Math.PI / 8 });
    } else {
      fillPolygonSlab(g, cx, y, y, cz, rOuter, 0, isKarstBand ? karstStone : vaultAshlar, isKarstBand ? 'stone' : 'ashlar', {
        sides: 8,
        rotRad: Math.PI / 8,
      });
    }
  }

  // Vertical bronze corner girder rails & recessed glowing cyan-amethyst conduit seams along shaft
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    sweepTube6(g, [
      [cx + Math.cos(ang) * 13.0, 22.0, cz + Math.sin(ang) * 13.0],
      [cx + Math.cos(ang) * 10.2, 76.0, cz + Math.sin(ang) * 10.2],
    ], 1.45, 1.25, rivetedBronze, 'brass', { stepsMul: 1.8 });
  }
  // Four prominent riveted-bronze structural ring-collars with projecting rivet studs!
  for (const [cy0, cy1, rad, col] of [
    [22, 25, 14.4, agedBronze],
    [38, 41, 13.2, rivetedBronze],
    [54, 57, 12.2, rivetedBronze],
    [70, 73, 11.4, agedBronze],
  ]) {
    fillPolygonSlab(g, cx, cy0, cy1, cz, rad, 0, col, 'brass', { sides: 8, rotRad: Math.PI / 8 });
    // Sculpted bronze rivet studs circling each collar band
    for (let i = 0; i < 8; i += 1) {
      const ang = (i / 8) * Math.PI * 2;
      const rx = cx + Math.cos(ang) * (rad - 0.15);
      const rz = cz + Math.sin(ang) * (rad - 0.15);
      g.ellipsoid(rx, (cy0 + cy1) * 0.5, rz, 1.55, 1.45, 1.55, bronzeHighlight, 'brass');
    }
  }

  // Crisp glowing amethyst-cyan delve-seal glyphs carved onto all 4 cardinal shaft faces
  carveOuterFaceRuneBand(g, VAULT_SEAL_RUNE, {
    cx: Math.round(cx),
    cz: Math.round(cz),
    y0: 42,
    faces: ['+z', '-z', '+x', '-x'],
    color: cyanGlow,
    depth: 2,
    scanHalf: 15,
    onlyReplaceMats: ['ashlar', 'stone'],
  });
  // Secondary vertical glowing power conduit strips on upper and lower column drums
  for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    for (const [y0, y1] of [[26, 36], [58, 68]]) {
      for (let y = y0; y <= y1; y += 2) {
        const r = lerp(12.2, 9.6, (y - 22) / 54);
        const px = cx + dx * r;
        const pz = cz + dz * r;
        putEven2x2(
          g,
          dx > 0 ? px - 1 : dx < 0 ? px : px - 1,
          y,
          dz > 0 ? pz - 1 : dz < 0 ? pz : pz - 1,
          y < 50 ? cyanGlow : amethystGlow,
          'emissive_rune',
          dx !== 0 ? 'x' : 'z',
          2
        );
      }
    }
  }

  // 3. Vault Capital Gallery & Dry Bronze Crown Bezel (y = 75..88)
  fillPolygonSlab(g, cx, 75, 79, cz, 12.6, 0, vaultAshlar, 'ashlar', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 79, 83, cz, 15.6, 0, lightCalcite, 'ashlar', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 83, 87, cz, 16.8, 0, agedBronze, 'brass', { sides: 8, rotRad: Math.PI / 8 });
  // Projecting machined bronze corbel brackets ringing the capital underside
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    sweepTube6(g, [
      [cx + Math.cos(ang) * 10.6, 73.0, cz + Math.sin(ang) * 10.6],
      [cx + Math.cos(ang) * 15.8, 83.0, cz + Math.sin(ang) * 15.8],
    ], 1.7, 1.5, bronzeHighlight, 'brass');
  }
  // Ornate open bronze crown rim seat
  fillPolygonSlab(g, cx, 87, 90, cz, 15.2, 11.2, bronzeHighlight, 'brass', { sides: 8, rotRad: Math.PI / 8 });

  // 4. Ringed Crystalline Amethyst-Cyan Diadem Beacon (y = 87..119 exact odd maxY!)
  // Glowing crystal energy bed seated inside the dry bronze crown bezel
  fillPolygonSlab(g, cx, 87, 89, cz, 11.2, 0, cyanGlow, 'emissive_rune', { sides: 0 });

  // Eight regal alternating tall/medium crystalline diadem crown prongs fanning outward!
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    const isTall = i % 2 === 0;
    const rBase = 12.2;
    const rMid = isTall ? 15.8 : 14.0;
    const rTip = isTall ? 14.6 : 12.8;
    const yTip = isTall ? 109.5 : 102.5;
    sweepTube6(g, [
      [cx + Math.cos(ang) * rBase, 88.0, cz + Math.sin(ang) * rBase],
      [cx + Math.cos(ang) * rMid, 97.0, cz + Math.sin(ang) * rMid],
      [cx + Math.cos(ang) * rTip, yTip, cz + Math.sin(ang) * rTip],
    ], isTall ? 2.5 : 2.0, 1.15, isTall ? amethystGlow : cyanGlow, 'emissive_rune', { stepsMul: 2.0 });
    // Bronze claw clasp gripping lower base of each crystal diadem prong
    sweepTube6(g, [
      [cx + Math.cos(ang) * 14.6, 87.5, cz + Math.sin(ang) * 14.6],
      [cx + Math.cos(ang) * 15.4, 93.0, cz + Math.sin(ang) * 15.4],
    ], 1.45, 1.05, rivetedBronze, 'brass');
  }

  // Central towering faceted amethyst-cyan beacon spire crystal (solid pair locked at odd maxY = 119!)
  stampCrystalBipyramid(g, cx, 98.5, cz, 7.8, 18.0, 10.5, 7.8, diademCore, 'emissive_rune', { octagonal: true });
  sweepTube6(g, [
    [cx, 111.0, cz],
    [cx, 118.5, cz],
  ], 2.2, 1.15, amethystGlow, 'emissive_rune', { stepsMul: 2.0 });
  triBox(g, cx - 1.0, 115, cz - 1.0, cx + 1.0, 119, cz + 1.0, amethystGlow, 'emissive_rune');

  // Twin tilted concentric delver halo rings framing the crystalline diadem beacon!
  const ringCY = 100.5;
  const outerRotX = 0.34;
  const outerRotY = 0.22;
  const outerRotZ = -0.24;
  drawTiltedRing(g, cx, ringCY, cz, 21.0, 1.65, outerRotX, outerRotY, outerRotZ, rivetedBronze, 'brass', {
    segs: 120,
    bandStep: 12,
    bandCol: bronzeHighlight,
  });
  drawTiltedRing(g, cx, ringCY, cz, 17.6, 1.25, -outerRotX * 0.8, outerRotY + 0.45, -outerRotZ * 0.8, diademCore, 'emissive_rune', {
    segs: 108,
    bandStep: 10,
    bandCol: amethystGlow,
  });

  // Four cardinal structural bronze clamp struts anchoring both tilted rings solidly into the crown bezel & beacon!
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2;
    const pOut = sampleTiltedRingPoint(cx, ringCY, cz, 21.0, ang, outerRotX, outerRotY, outerRotZ);
    const pIn = sampleTiltedRingPoint(cx, ringCY, cz, 17.6, ang, -outerRotX * 0.8, outerRotY + 0.45, -outerRotZ * 0.8);
    sweepTube6(g, [[cx, ringCY, cz], pOut], 1.4, 1.2, agedBronze, 'brass');
    sweepTube6(g, [[cx, ringCY, cz], pIn], 1.3, 1.15, cyanGlow, 'emissive_rune');
    putVox(g, pOut[0], pOut[1], pOut[2], bronzeHighlight, 'brass', 'xy');
  }

  reinforceGroundFoot(g, 'stone');

  return inspectAndFinalizeTrophy(entryId, g, ctx, {
    subBiome: 'deepwell_salt_karst_darkriver',
    polity: 'deepwell_delvers',
    emissiveHex: '#7a6ee8',
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export default { entryId, VOXEL_SIZE_METERS, MATERIAL_KEYS, buildVisual, build };
