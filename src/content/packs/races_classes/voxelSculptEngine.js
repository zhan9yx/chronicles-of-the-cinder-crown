/**
 * @file src/content/packs/races_classes/voxelSculptEngine.js
 * V2 Sculpted Micro-Voxel & 26-Neighbor Baked-AO Sculpting Engine for
 * `pack_c2_races_classes_builds` (17 playable race/subrace full-body character statues
 * and 12 D&D 5e class emblem & signature armament display pedestals).
 *
 * Powered by `src/core/VoxelCraftKernel.js` (`VoxelCraftGrid`, `buildCraftAssetHandle`,
 * `lerpColorHex`, `shadeColorHex`) at 0.022m-0.025m micro-voxel resolution with:
 *  - Full 26-neighbor 4-corner Baked Vertex AO + directional hemisphere shading
 *  - Distinct racial anatomy (pointed elven/drow ears, braided dwarven beards, half-orc tusks,
 *    swept tiefling horns & tail, dragonborn snout/crest/tail, sporelight myconid gill-cap,
 *    aasimar radiant crown, astral psionic crest, flowing thin-membrane capes)
 *  - Ascending stature calibration (halfling < dwarf < human < goliath) grounded at y = 0
 *  - 12 bespoke class armament & heraldic pedestals (paladin shield & fullered sword, barbarian
 *    twin-bit greataxe, ranger recurve bow & quiver, bard ribbed lute, wizard astral codex & staff)
 *  - Monotonic 3-LOD decimation, outward CCW triangle normals, and ResourceScope callback cleanup.
 *
 * Strict hygiene: zero smooth analytic primitives, zero Unicode Emoji, zero middle-dots.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';


const MAT_EYE_CORNEA = 'eye_cornea';
const MAT_EYELID_SKIN = 'eyelid_skin';

/**
 * Option B recessed micro-voxel eye sculptor (front-facing `+Z` humanoid socket).
 * Clears original static eye voxels first, carves a 1-voxel recessed socket with solid
 * dark socket backing behind it, adds a 1-voxel brow overhang above, and places layered
 * `eye_cornea` (ID 30) + hard-edge sliding `eyelid_skin` (ID 31) shutter voxels inside.
 */
export function sculptOptionBEyeFront(w, opts) {
  const {
    xInner,
    xOuter,
    eyeY,
    faceZ,
    irisHex,
    eyelidHex,
    browColor,
    pupilShape = 'Round',
    nocturnal = false,
  } = opts;
  const x0 = Math.min(xInner, xOuter);
  const x1 = Math.max(xInner, xOuter);
  const midX = Math.round((x0 + x1) * 0.5);
  const outerX = Math.abs(x1) >= Math.abs(x0) ? x1 : x0;
  const pupilHex = pupilShape === 'Core' ? 0xf8fafc : 0x0c0b10;
  const specHex = 0xf8fafc;
  const scleraHex = nocturnal ? shadeColorHex(irisHex, 0.55, -0.1) : 0xeef2f6;
  const socketBackHex = 0x16141a;

  // 1. Clear original static surface eye voxels first (1-voxel recessed socket opening)
  for (let y = eyeY; y <= eyeY + 1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      w.clear(x, y, faceZ);
    }
  }

  // 2. Solid dark socket backing behind the recessed eye (never hollows through skull)
  w.box(x0, eyeY - 1, faceZ - 3, x1, eyeY + 2, faceZ - 3, socketBackHex);

  // 3. Layered micro-voxel eye (`eye_cornea`, semantic ID 30) recessed at `faceZ - 1` (depth 2 for LOD1)
  for (let y = eyeY; y <= eyeY + 1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      let col = irisHex;
      if (pupilShape === 'VerticalSlit') {
        if (x === midX) col = pupilHex;
        else if (y === eyeY + 1 && x === outerX) col = specHex;
      } else if (pupilShape === 'Core') {
        if ((x === midX && y === eyeY) || (y === eyeY + 1 && x === outerX)) col = specHex;
      } else {
        if (x === midX && y === eyeY) col = pupilHex;
        else if (y === eyeY + 1 && x === outerX) col = specHex;
        else if (x === outerX && y === eyeY) col = scleraHex;
      }
      w.set(x, y, faceZ - 2, col, MAT_EYE_CORNEA);
      w.set(x, y, faceZ - 1, col, MAT_EYE_CORNEA);
    }
  }

  // 4. Hard-edge voxel sliding eyelid shutter (`eyelid_skin`, semantic ID 31)
  w.box(x0, eyeY + 2, faceZ - 1, x1, eyeY + 2, faceZ, eyelidHex, MAT_EYELID_SKIN);
  w.box(x0, eyeY - 1, faceZ - 1, x1, eyeY - 1, faceZ, eyelidHex, MAT_EYELID_SKIN);

  // 5. 1-voxel brow ridge overhang above for real brow shadow
  if (browColor != null) {
    w.box(x0, eyeY + 3, faceZ, x1, eyeY + 3, faceZ + 1, browColor);
  }
}

/**
 * Option B recessed micro-voxel eye sculptor (lateral `+/-X` draconic/snout socket).
 */
export function sculptOptionBEyeLateral(w, opts) {
  const {
    sideSign,
    surfaceX,
    eyeY,
    z0,
    z1,
    irisHex,
    eyelidHex,
    browColor,
    pupilShape = 'VerticalSlit',
    nocturnal = false,
  } = opts;
  const s = sideSign < 0 ? -1 : 1;
  const midZ = Math.round((z0 + z1) * 0.5);
  const frontZ = Math.max(z0, z1);
  const pupilHex = pupilShape === 'Core' ? 0xf8fafc : 0x0c0b10;
  const specHex = 0xf8fafc;
  const scleraHex = nocturnal ? shadeColorHex(irisHex, 0.55, -0.1) : 0xeef2f6;
  const socketBackHex = 0x16141a;

  // 1. Clear original static surface eye voxels first
  for (let y = eyeY; y <= eyeY + 1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      w.clear(surfaceX, y, z);
    }
  }

  // 2. Solid dark socket backing inward (never hollows through skull)
  w.box(surfaceX - s * 3, eyeY - 1, z0, surfaceX - s * 3, eyeY + 2, z1, socketBackHex);

  // 3. Recessed layered micro-voxel eye (`eye_cornea`, semantic ID 30)
  for (let y = eyeY; y <= eyeY + 1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      let col = irisHex;
      if (pupilShape === 'VerticalSlit') {
        if (z === midZ) col = pupilHex;
        else if (y === eyeY + 1 && z === frontZ) col = specHex;
      } else if (pupilShape === 'Core') {
        if ((z === midZ && y === eyeY) || (y === eyeY + 1 && z === frontZ)) col = specHex;
      } else {
        if (z === midZ && y === eyeY) col = pupilHex;
        else if (y === eyeY + 1 && z === frontZ) col = specHex;
        else if (z === frontZ && y === eyeY) col = scleraHex;
      }
      w.set(surfaceX - s * 2, y, z, col, MAT_EYE_CORNEA);
      w.set(surfaceX - s, y, z, col, MAT_EYE_CORNEA);
    }
  }

  // 4. Hard-edge voxel sliding eyelid shutter (`eyelid_skin`, semantic ID 31)
  w.box(surfaceX - s, eyeY + 2, z0, surfaceX, eyeY + 2, z1, eyelidHex, MAT_EYELID_SKIN);
  w.box(surfaceX - s, eyeY - 1, z0, surfaceX, eyeY - 1, z1, eyelidHex, MAT_EYELID_SKIN);

  // 5. 1-voxel brow ridge overhang above
  if (browColor != null) {
    w.box(surfaceX, eyeY + 3, z0, surfaceX + s, eyeY + 3, z1, browColor);
  }
}

/**
 * Computes frozen pure-data `eyeSockets` (L + R) in head-bone local meters for a race entry.
 */
export function buildRaceEyeSockets({
  eyeProfile,
  voxelSize,
  headY,
  leftMin,
  leftMax,
  rightMin,
  rightMax,
  facingL = { x: 0, y: 0, z: 1 },
  facingR = { x: 0, y: 0, z: 1 },
}) {
  const toM = (v) => Number((v * voxelSize).toFixed(5));
  const makeSide = (side, minV, maxV, facing) => {
    const min = Object.freeze([
      toM(Math.min(minV[0], maxV[0])),
      toM(Math.min(minV[1], maxV[1]) - headY),
      toM(Math.min(minV[2], maxV[2])),
    ]);
    const max = Object.freeze([
      toM(Math.max(minV[0], maxV[0]) + 1),
      toM(Math.max(minV[1], maxV[1]) + 1 - headY),
      toM(Math.max(minV[2], maxV[2]) + 1),
    ]);
    const center = Object.freeze(min.map((v, i) => Number(((v + max[i]) * 0.5).toFixed(5))));
    return Object.freeze({
      side,
      bone: 'head',
      bounds: Object.freeze({ min, max }),
      center,
      facing: Object.freeze([facing.x, facing.y, facing.z]),
      voxelSize,
      pupilShape: eyeProfile.pupilShape,
      irisHex: eyeProfile.irisHex,
      eyelidHex: eyeProfile.eyelidHex,
      nocturnal: Boolean(eyeProfile.nocturnal),
    });
  };
  return Object.freeze([
    makeSide('L', leftMin, leftMax, facingL),
    makeSide('R', rightMin, rightMax, facingR),
  ]);
}

function makeRolePalette(rawColors) {
  const seen = new Set();
  const out = {};
  for (const [k, hex] of Object.entries(rawColors)) {
    let c = (Number(hex) >>> 0) & 0x00ffffff;
    if (c === 0) c = 0x16181d;
    while (seen.has(c)) {
      c = ((c + 0x010203) & 0x00ffffff) || 0x1a1c22;
    }
    seen.add(c);
    out[k] = c;
  }
  return out;
}

function normalizeBufferOutwardWinding(buf) {
  const pos = buf.positions;
  const norm = buf.normals;
  const idx = buf.indices;
  for (let t = 0; t + 2 < idx.length; t += 3) {
    const i0 = idx[t] * 3;
    const i1 = idx[t + 1] * 3;
    const i2 = idx[t + 2] * 3;
    const ux = pos[i1] - pos[i0];
    const uy = pos[i1 + 1] - pos[i0 + 1];
    const uz = pos[i1 + 2] - pos[i0 + 2];
    const vx = pos[i2] - pos[i0];
    const vy = pos[i2 + 1] - pos[i0 + 1];
    const vz = pos[i2 + 2] - pos[i0 + 2];
    const cx = uy * vz - uz * vy;
    const cy = uz * vx - ux * vz;
    const cz = ux * vy - uy * vx;
    if (cx * norm[i0] + cy * norm[i0 + 1] + cz * norm[i0 + 2] < 0) {
      const tmp = idx[t + 1];
      idx[t + 1] = idx[t + 2];
      idx[t + 2] = tmp;
    }
  }
}

function mergeCraftBuffersToGeometryData(meshed) {
  let totalVerts = 0;
  let totalIndices = 0;
  let totalQuads = 0;

  for (const buf of meshed.buffers) {
    normalizeBufferOutwardWinding(buf);
    totalVerts += buf.vertexCount;
    totalIndices += buf.indices.length;
    totalQuads += buf.quadCount;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const colors = new Float32Array(totalVerts * 3);
  const indices = new Uint32Array(totalIndices);

  let vOffset = 0;
  let iOffset = 0;
  for (const buf of meshed.buffers) {
    positions.set(buf.positions, vOffset * 3);
    normals.set(buf.normals, vOffset * 3);
    colors.set(buf.colors, vOffset * 3);
    for (let i = 0; i < buf.indices.length; i += 1) {
      indices[iOffset + i] = buf.indices[i] + vOffset;
    }
    vOffset += buf.vertexCount;
    iOffset += buf.indices.length;
  }

  return {
    positions,
    normals,
    colors,
    indices,
    quadCount: totalQuads,
    vertexCount: totalVerts,
    indexCount: totalIndices,
    solidVoxelCount: meshed.stats.solidVoxels,
    voxelSizeMeters: meshed.stats.voxelSizeMeters,
    bounds: {
      min: { ...meshed.bounds.min },
      max: { ...meshed.bounds.max },
    },
  };
}

/**
 * Sculpts a V2 full-body playable race character statue on a 0.025m VoxelCraftGrid.
 * Calibrated for 1,650 - 2,900 LOD0 vertices, >= 8 distinct colors, 0 floating voxels,
 * and strict ascending stature (halfling < dwarf < human < goliath).
 */
export function sculptRacialCharacterVolume(grid, morph, variantSeed = 0) {
  const cx = grid.dimX >> 1;
  const cz = grid.dimZ >> 1;
  const shift = (variantSeed & 1) ? 1 : 0;

  const hScale = Number(morph.heightScale ?? 1.0);
  const wScale = Number(morph.widthScale ?? 1.0);
  const isSmall = hScale < 0.68;

  const matSkin = grid.materialKeys[0] || 'voxel_character_skin_shared';
  const matAttire = grid.materialKeys[1] || 'voxel_character_attire_shared';

  const baseSkin = morph.skinHex ?? 0xd9a982;
  const baseHair = morph.hairHex ?? 0x3b2c20;
  const baseTunic = morph.attirePrimaryHex ?? 0x2b4c7e;
  const baseTrim = morph.attireSecondaryHex ?? 0xc89b3c;
  const baseBoot = morph.bootHex ?? 0x3b2a1e;
  const baseTrouser = morph.trouserHex ?? 0x475569;

  const pal = makeRolePalette({
    skin: baseSkin,
    skinShade: shadeColorHex(baseSkin, 0.84, -0.08),
    skinLight: shadeColorHex(baseSkin, 1.10, 0.12),
    hair: baseHair,
    hairDark: shadeColorHex(baseHair, 0.76, -0.1),
    eye: morph.eyeHex ?? 0x2b4c7e,
    sclera: 0xf4f1ea,
    tunic: baseTunic,
    tunicDark: shadeColorHex(baseTunic, 0.78, -0.1),
    trim: baseTrim,
    trimBright: shadeColorHex(baseTrim, 1.18, 0.2),
    trouser: baseTrouser,
    boot: baseBoot,
    bootSole: shadeColorHex(baseBoot, 0.68, -0.1),
  });

  // Proportional voxel dimensions at 0.028m/voxel (calibrated for 1,700 - 2,850v)
  const legH = Math.max(12, Math.round(22 * hScale));
  const bootH = Math.max(5, Math.round(7 * hScale));
  const pelvisH = 3;
  const torsoH = Math.max(10, Math.round(17 * hScale));
  const headH = isSmall ? 9 : (hScale > 1.14 ? 11 : 10);

  const halfTorsoW = wScale >= 1.18 ? 5 : (wScale <= 0.88 ? 4 : 4);
  const halfDepth = 3;
  const legOuter = halfTorsoW;
  const legInner = 1;

  // 1. Boots with extended toe cap, sole welt & cuffed tops grounded strictly at y = 0
  grid.box(cx - legOuter, 0, cz - 3, cx - legInner, 1, cz + 4, pal.bootSole, matAttire);
  grid.box(cx + legInner, 0, cz - 3, cx + legOuter, 1, cz + 4, pal.bootSole, matAttire);
  grid.box(cx - legOuter, 2, cz - 3, cx - legInner, bootH, cz + 3, pal.boot, matAttire);
  grid.box(cx + legInner, 2, cz - 3, cx + legOuter, bootH, cz + 3, pal.boot, matAttire);

  // Sculpted greaves / trousers
  grid.box(cx - legOuter, bootH + 1, cz - 2, cx - legInner, legH - 1, cz + 2, pal.trouser, matAttire);
  grid.box(cx + legInner, bootH + 1, cz - 2, cx + legOuter, legH - 1, cz + 2, pal.trouser, matAttire);

  // 2. Pelvis, layered war-belt & center buckle
  const pelvisY0 = legH;
  const pelvisY1 = pelvisY0 + pelvisH - 1;
  grid.box(cx - halfTorsoW, pelvisY0, cz - halfDepth, cx + halfTorsoW, pelvisY1, cz + halfDepth, pal.boot, matAttire);
  grid.box(cx - 1, pelvisY0, cz + halfDepth, cx + 1, pelvisY1, cz + halfDepth + 1, pal.trimBright, matAttire);

  // 3. Layered Tunic / Cuirass, Lapel Collar & Cultural Tabard
  const torsoY0 = pelvisY1 + 1;
  const torsoY1 = torsoY0 + torsoH - 1;
  // Slightly tapered waist to broad chest
  const waistW = Math.max(3, halfTorsoW - 1);
  const midTorsoY = torsoY0 + Math.floor(torsoH * 0.35);
  grid.box(cx - waistW, torsoY0, cz - halfDepth, cx + waistW, midTorsoY, cz + halfDepth, pal.tunicDark, matAttire);
  grid.box(cx - halfTorsoW, midTorsoY + 1, cz - halfDepth, cx + halfTorsoW, torsoY1, cz + halfDepth, pal.tunic, matAttire);
  // Raised heraldic tabard strip & collar gorget
  grid.box(cx - 2, torsoY0 + 1, cz + halfDepth, cx + 2, torsoY1 - 2, cz + halfDepth + 1, pal.trim, matAttire);
  grid.box(cx - 3, torsoY1 - 1, cz - halfDepth, cx + 3, torsoY1, cz + halfDepth + 1, pal.trimBright, matAttire);

  // Small-folk explorer satchel on back
  if (isSmall) {
    grid.box(cx - 3, torsoY0 + 2, cz - halfDepth - 2, cx + 3, torsoY1 - 1, cz - halfDepth - 1, pal.boot, matAttire);
    grid.box(cx - 3, torsoY1 - 1, cz - halfDepth - 2, cx + 3, torsoY1, cz - halfDepth - 1, pal.trim, matAttire);
  }

  // Flowing stepped billowing cape for caped cultures
  if (morph.hasCape) {
    const capeTopY = torsoY1 - 1;
    const capeMidY = pelvisY0;
    const capeBotY = Math.max(4, bootH + 1);
    grid.box(cx - halfTorsoW, capeMidY, cz - halfDepth - 1, cx + halfTorsoW, capeTopY, cz - halfDepth - 1, pal.tunicDark, matAttire);
    grid.box(cx - halfTorsoW - 1, capeBotY, cz - halfDepth - 2, cx + halfTorsoW + 1, capeMidY, cz - halfDepth - 2, pal.tunicDark, matAttire);
    grid.box(cx - halfTorsoW - 1, capeBotY, cz - halfDepth - 2, cx + halfTorsoW + 1, capeBotY + 1, cz - halfDepth - 2, pal.trim, matAttire);
  }

  // 4. Layered Pauldrons, Sleeves, Vambraces & Hands + Compact Sidearm Hilt at Belt
  const armW = wScale >= 1.18 ? 3 : 2;
  const armX0L = cx - halfTorsoW - armW;
  const armX1L = cx - halfTorsoW - 1;
  const armX0R = cx + halfTorsoW + 1;
  const armX1R = cx + halfTorsoW + armW;
  const armBotY = pelvisY0;

  // Stepped pauldrons
  grid.box(armX0L - 1, torsoY1 - 3, cz - 2, armX1L, torsoY1, cz + 2, pal.trim, matAttire);
  grid.box(armX0R, torsoY1 - 3, cz - 2, armX1R + 1, torsoY1, cz + 2, pal.trim, matAttire);
  // Upper sleeves & forearm bracers
  const elbowY = armBotY + Math.floor((torsoY1 - 3 - armBotY) * 0.5);
  grid.box(armX0L, elbowY + 1, cz - 2, armX1L, torsoY1 - 4, cz + 2, pal.tunic, matAttire);
  grid.box(armX0R, elbowY + 1, cz - 2, armX1R, torsoY1 - 4, cz + 2, pal.tunic, matAttire);
  grid.box(armX0L, armBotY + 3, cz - 2, armX1L, elbowY, cz + 2, pal.boot, matAttire);
  grid.box(armX0R, armBotY + 3, cz - 2, armX1R, elbowY, cz + 2, pal.boot, matAttire);
  // Sculpted hands
  grid.box(armX0L, armBotY, cz - 1, armX1L, armBotY + 2, cz + 2 + shift, pal.skin, matSkin);
  grid.box(armX0R, armBotY, cz - 1, armX1R, armBotY + 2, cz + 2, pal.skin, matSkin);

  // Compact belt pouch at left hip
  grid.box(cx - halfTorsoW - 1, pelvisY0 - 1, cz - 1, cx - halfTorsoW, pelvisY1, cz + 1, pal.bootSole, matAttire);

  // 5. Neck, Sculpted Cranium, Brow Ridge, Nose & Multi-Voxel Eyes
  const neckY0 = torsoY1 + 1;
  const neckY1 = torsoY1 + 2;
  grid.box(cx - 2, neckY0, cz - 2, cx + 2, neckY1, cz + 2, pal.skinShade, matSkin);

  const headY0 = neckY1 + 1;
  const headY1 = headY0 + headH - 1;
  const headHW = isSmall ? 5 : 4;
  const headHD = 4;
  const faceZ = cz + headHD;
  const backZ = cz - headHD;

  // Tapered chin/jaw + upper cranium
  grid.box(cx - headHW + 1, headY0, backZ + 1, cx + headHW - 1, headY0 + 2, faceZ, pal.skinShade, matSkin);
  grid.box(cx - headHW, headY0 + 2, backZ, cx + headHW, headY1 - 1, faceZ, pal.skin, matSkin);
  grid.box(cx - headHW + 1, headY1, backZ + 1, cx + headHW - 1, headY1, faceZ - 1, pal.skinLight, matSkin);

  // Nose bridge & Option B recessed micro-voxel eyes with brow overhang and eyelid shutters
  const eyeY = headY0 + Math.floor(headH * 0.48);
  grid.box(cx - 1, eyeY - 2, faceZ + 1, cx + 1, eyeY, faceZ + 1, pal.skinLight, matSkin);
  const v2PupilShape = morph.snoutType === 'dragonborn' || morph.hornType === 'tiefling_swept'
    ? 'VerticalSlit'
    : (morph.auraType === 'spore_glow' || morph.auraType === 'aasimar_halo' || morph.auraType === 'astral_psionic')
      ? 'Core'
      : 'Round';
  const v2Nocturnal = morph.earType === 'drow_long' || morph.hornType === 'tiefling_swept' || morph.auraType === 'spore_glow';
  for (const sgn of [-1, 1]) {
    sculptOptionBEyeFront(grid, {
      xInner: cx + sgn * 2,
      xOuter: cx + sgn * Math.max(3, headHW - 1),
      eyeY,
      faceZ,
      irisHex: pal.eye,
      eyelidHex: pal.skinShade,
      browColor: pal.hairDark,
      pupilShape: v2PupilShape,
      nocturnal: v2Nocturnal,
    });
  }

  // Hair / Crown / Sporelight Myconid Cap
  if (morph.auraType === 'spore_glow') {
    const capY = headY1;
    const gillHex = 0xdbeafe;
    const glowHex = 0x5eead4;
    grid.box(cx - 7, capY, cz - 7, cx + 7, capY, cz + 7, gillHex, matAttire);
    grid.box(cx - 9, capY + 1, cz - 9, cx + 9, capY + 3, cz + 9, pal.hair, matAttire);
    grid.box(cx - 7, capY + 4, cz - 7, cx + 7, capY + 6, cz + 7, pal.hairDark, matAttire);
    grid.box(cx - 4, capY + 7, cz - 4, cx + 4, capY + 8, cz + 4, glowHex, matAttire);
    // Bioluminescent spore spots on cap rim
    for (const [sx, sz] of [[-7, 4], [7, 4], [-5, -6], [6, -5]]) {
      grid.box(cx + sx, capY + 3, cz + sz, cx + sx + 1, capY + 4, cz + sz + 1, glowHex, matAttire);
    }
  } else if (morph.snoutType !== 'dragonborn') {
    // Layered sculpted hair crown, sideburns & back locks
    grid.box(cx - headHW - 1, headY1 - 1, backZ - 1, cx + headHW + 1, headY1 + 1, faceZ, pal.hair, matAttire);
    grid.box(cx - headHW + 1, headY1 + 2, backZ, cx + headHW - 1, headY1 + 2, faceZ - 1, pal.hairDark, matAttire);
    grid.box(cx - headHW - 1, headY0 + 1, backZ - 1, cx + headHW + 1, headY1 - 1, backZ, pal.hairDark, matAttire);
    grid.box(cx - headHW - 1, eyeY - 1, cz - 2, cx - headHW, headY1 - 1, cz + 1, pal.hair, matAttire);
    grid.box(cx + headHW, eyeY - 1, cz - 2, cx + headHW + 1, headY1 - 1, cz + 1, pal.hair, matAttire);

    // Rock gnome brass forehead tinker goggles
    if (morph.earType === 'gnomish') {
      grid.box(cx - headHW - 1, headY1, faceZ, cx + headHW + 1, headY1 + 1, faceZ + 1, pal.bootSole, matAttire);
      grid.box(cx - 3, headY1, faceZ + 1, cx - 1, headY1 + 2, faceZ + 2, pal.trimBright, matAttire);
      grid.box(cx + 1, headY1, faceZ + 1, cx + 3, headY1 + 2, faceZ + 2, pal.trimBright, matAttire);
    }
  }

  // 6. Racial Ear Morphs
  if (morph.earType === 'elf_long') {
    grid.box(cx - headHW - 3, eyeY, cz - 1, cx - headHW - 1, eyeY + 1, cz + 1, pal.skin, matSkin);
    grid.box(cx - headHW - 5, eyeY + 1, cz - 2, cx - headHW - 3, eyeY + 2, cz, pal.skinLight, matSkin);
    grid.box(cx + headHW + 1, eyeY, cz - 1, cx + headHW + 3, eyeY + 1, cz + 1, pal.skin, matSkin);
    grid.box(cx + headHW + 3, eyeY + 1, cz - 2, cx + headHW + 5, eyeY + 2, cz, pal.skinLight, matSkin);
  } else if (morph.earType === 'drow_long') {
    grid.box(cx - headHW - 3, eyeY, cz - 2, cx - headHW - 1, eyeY + 1, cz + 1, pal.skin, matSkin);
    grid.box(cx - headHW - 6, eyeY + 1, cz - 4, cx - headHW - 3, eyeY + 2, cz - 1, pal.skinShade, matSkin);
    grid.box(cx + headHW + 1, eyeY, cz - 2, cx + headHW + 3, eyeY + 1, cz + 1, pal.skin, matSkin);
    grid.box(cx + headHW + 3, eyeY + 1, cz - 4, cx + headHW + 6, eyeY + 2, cz - 1, pal.skinShade, matSkin);
  } else if (morph.earType === 'gnomish') {
    grid.box(cx - headHW - 3, eyeY - 1, cz - 1, cx - headHW - 1, eyeY + 2, cz + 2, pal.skinLight, matSkin);
    grid.box(cx + headHW + 1, eyeY - 1, cz - 1, cx + headHW + 3, eyeY + 2, cz + 2, pal.skinLight, matSkin);
  } else {
    grid.box(cx - headHW - 1, eyeY - 1, cz - 1, cx - headHW - 1, eyeY + 1, cz + 1, pal.skinShade, matSkin);
    grid.box(cx + headHW + 1, eyeY - 1, cz - 1, cx + headHW + 1, eyeY + 1, cz + 1, pal.skinShade, matSkin);
  }

  // 7. Snout, Tusk & Draconic Tail Morphs
  if (morph.snoutType === 'orc_tusks') {
    grid.box(cx - 3, headY0, faceZ + 1, cx + 3, headY0 + 2, faceZ + 2, pal.skinShade, matSkin);
    grid.box(cx - 3, headY0 + 2, faceZ + 2, cx - 2, headY0 + 4, faceZ + 2, pal.sclera, matSkin);
    grid.box(cx + 2, headY0 + 2, faceZ + 2, cx + 3, headY0 + 4, faceZ + 2, pal.sclera, matSkin);
  } else if (morph.snoutType === 'dragonborn') {
    // Sculpted draconic muzzle, jaw plates & nostril ridges
    grid.box(cx - 3, headY0 + 1, faceZ + 1, cx + 3, eyeY, faceZ + 4, pal.skin, matSkin);
    grid.box(cx - 2, headY0, faceZ + 1, cx + 2, headY0, faceZ + 3, pal.trim, matSkin);
    // Stepped tapered draconic tail extending backward (`dragonborn` Z-span > `human` Z-span)
    grid.box(cx - 2, pelvisY0 - 1, cz - halfDepth - 4, cx + 2, pelvisY0 + 2, cz - halfDepth - 1, pal.skinShade, matSkin);
    grid.box(cx - 1, pelvisY0 - 4, cz - halfDepth - 8, cx + 1, pelvisY0, cz - halfDepth - 4, pal.skinShade, matSkin);
    grid.box(cx - 1, bootH + 1, cz - halfDepth - 11, cx + 1, pelvisY0 - 3, cz - halfDepth - 8, pal.skin, matSkin);
  }

  // 8. Twin-Braided Dwarven Beard with Forged Gold/Copper Beard Clasps
  if (morph.beardType === 'dwarf_braided') {
    grid.box(cx - 4, headY0 - 2, faceZ, cx + 4, headY0 + 2, faceZ + 2, pal.hair, matAttire);
    grid.box(cx - 3, torsoY0 + 3, cz + halfDepth + 1, cx - 1, headY0 - 2, cz + halfDepth + 3, pal.hair, matAttire);
    grid.box(cx + 1, torsoY0 + 3, cz + halfDepth + 1, cx + 3, headY0 - 2, cz + halfDepth + 3, pal.hair, matAttire);
    grid.box(cx - 3, torsoY0 + 5, cz + halfDepth + 1, cx - 1, torsoY0 + 6, cz + halfDepth + 3, pal.trimBright, matAttire);
    grid.box(cx + 1, torsoY0 + 5, cz + halfDepth + 1, cx + 3, torsoY0 + 6, cz + halfDepth + 3, pal.trimBright, matAttire);
  }

  // 9. Swept Tiefling Horns + Spade Tail & Draconic Crest Horns
  if (morph.hornType === 'tiefling_swept') {
    grid.box(cx - 4, headY1 + 1, cz - 1, cx - 3, headY1 + 5, faceZ - 1, pal.hairDark, matAttire);
    grid.box(cx - 4, headY1 + 4, backZ - 2, cx - 3, headY1 + 6, cz, pal.hairDark, matAttire);
    grid.box(cx + 3, headY1 + 1, cz - 1, cx + 4, headY1 + 5, faceZ - 1, pal.hairDark, matAttire);
    grid.box(cx + 3, headY1 + 4, backZ - 2, cx + 4, headY1 + 6, cz, pal.hairDark, matAttire);
    grid.box(cx, pelvisY0 - 2, cz - halfDepth - 5, cx + 1, pelvisY0 + 1, cz - halfDepth - 1, pal.skinShade, matSkin);
  } else if (morph.hornType === 'dragon_crest') {
    grid.box(cx - 3, headY1, backZ - 2, cx - 2, headY1 + 3, cz, pal.hair, matAttire);
    grid.box(cx - 3, headY1 + 2, backZ - 4, cx - 2, headY1 + 4, backZ - 1, pal.hairDark, matAttire);
    grid.box(cx + 2, headY1, backZ - 2, cx + 3, headY1 + 3, cz, pal.hair, matAttire);
    grid.box(cx + 2, headY1 + 2, backZ - 4, cx + 3, headY1 + 4, backZ - 1, pal.hairDark, matAttire);
    grid.box(cx - 1, headY0 + 2, backZ - 1, cx + 1, headY1 + 2, backZ, pal.trim, matAttire);
  }

  // 10. Grounded Radiant Crown Halo & Astral Psionic Crest
  if (morph.auraType === 'aasimar_halo') {
    const haloHex = 0xfbbf24;
    grid.box(cx - 1, headY1 + 1, backZ, cx + 1, headY1 + 5, backZ, haloHex, matAttire);
    grid.box(cx - 6, headY1 + 5, backZ, cx + 6, headY1 + 6, backZ, haloHex, matAttire);
    grid.box(cx - 6, headY1 + 6, cz - 3, cx - 5, headY1 + 6, cz + 3, haloHex, matAttire);
    grid.box(cx + 5, headY1 + 6, cz - 3, cx + 6, headY1 + 6, cz + 3, haloHex, matAttire);
    grid.box(cx - 5, headY1 + 6, cz + 3, cx + 5, headY1 + 6, cz + 3, haloHex, matAttire);
  } else if (morph.auraType === 'astral_psionic') {
    const psiHex = 0x38bdf8;
    grid.box(cx - 1, headY1 + 1, cz, cx + 1, headY1 + 8, cz, psiHex, matAttire);
    grid.box(cx - 5, headY1 + 4, cz, cx + 5, headY1 + 5, cz, psiHex, matAttire);
    grid.box(cx - 3, headY1 + 6, cz, cx + 3, headY1 + 7, cz, pal.trimBright, matAttire);
  }
}

/**
 * Sculpts a V2 class emblem & signature armament display pedestal on a 0.022m VoxelCraftGrid.
 * Calibrated for 1,650 - 2,900 LOD0 vertices, >= 8 distinct colors, and 0 floating voxels.
 */
export function sculptClassEmblemVolume(grid, emblemType, rawPal, variantSeed = 0) {
  const cx = grid.dimX >> 1;
  const cz = grid.dimZ >> 1;
  const topShift = (variantSeed & 1) ? 1 : 0;

  const matPedestal = grid.materialKeys[0] || 'voxel_class_pedestal_shared';
  const matEmblem = grid.materialKeys[1] || 'voxel_class_emblem_shared';

  const pal = makeRolePalette({
    stone: rawPal.stone ?? 0x64748b,
    stoneDark: shadeColorHex(rawPal.stone ?? 0x64748b, 0.74, -0.1),
    stoneLight: shadeColorHex(rawPal.stone ?? 0x64748b, 1.16, 0.1),
    trim: rawPal.trim ?? 0xd9a441,
    trimDark: shadeColorHex(rawPal.trim ?? 0xd9a441, 0.75, -0.1),
    primary: rawPal.primary ?? 0x1e3a8a,
    primaryDark: shadeColorHex(rawPal.primary ?? 0x1e3a8a, 0.75, -0.1),
    accent: rawPal.accent ?? 0xe2e8f0,
    accentBright: lerpColorHex(rawPal.accent ?? 0xe2e8f0, 0xffffff, 0.45),
    leather: 0x4a3222,
  });

  // 1. Stepped Chamfered Guild Armoury Display Pedestal (y = 0..12, ~1100v base relief)
  grid.box(cx - 13, 0, cz - 10, cx + 13, 2, cz + 10, pal.stoneDark, matPedestal);
  grid.box(cx - 10, 0, cz - 13, cx + 10, 2, cz + 13, pal.stoneDark, matPedestal);
  grid.box(cx - 11, 3, cz - 9, cx + 11, 4, cz + 9, pal.stone, matPedestal);
  grid.box(cx - 9, 3, cz - 11, cx + 9, 4, cz + 11, pal.stone, matPedestal);
  grid.box(cx - 8, 5, cz - 8, cx + 8, 9, cz + 8, pal.stoneDark, matPedestal);
  for (const px of [cx - 9, cx + 8]) {
    for (const pz of [cz - 9, cz + 8]) {
      grid.box(px, 5, pz, px + 1, 9, pz + 1, pal.trimDark, matEmblem);
    }
  }
  grid.box(cx - 4, 6, cz + 8, cx + 4, 8, cz + 9, pal.trim, matEmblem);
  grid.box(cx - 2, 7, cz + 9, cx + 2, 8, cz + 10, pal.accent, matEmblem);
  grid.box(cx - 9, 10, cz - 9, cx + 9, 11, cz + 9, pal.stoneLight, matPedestal);
  grid.box(cx - 7, 12, cz - 7, cx + 7, 13, cz + 7, pal.primaryDark, matEmblem);

  // 2. Class-Specific Sculpted Armament & Heraldic Trophy (y = 13..44 -> <= 1.17m)
  switch (emblemType) {
    case 'paladin': {
      grid.box(cx - 7, 19, cz + 2, cx + 7, 33, cz + 3, pal.primary, matEmblem);
      grid.box(cx - 5, 16, cz + 2, cx + 5, 19, cz + 3, pal.primary, matEmblem);
      grid.box(cx - 2, 13, cz + 2, cx + 2, 16, cz + 3, pal.trim, matEmblem);
      grid.box(cx - 1, 18, cz + 4, cx + 1, 31, cz + 4, pal.trim, matEmblem);
      grid.box(cx - 4, 25, cz + 4, cx + 4, 27, cz + 4, pal.trim, matEmblem);
      grid.box(cx - 1, 13, cz - 2, cx + 1, 20, cz - 1, pal.leather, matEmblem);
      grid.box(cx - 6, 20, cz - 2, cx + 6, 22, cz - 1, pal.trim, matEmblem);
      grid.sculptTaperedBlade({
        cx,
        cz: cz - 1,
        yStart: 23,
        yTip: 43 + topShift,
        baseHalfW: 2,
        edgeColor: pal.accentBright,
        coreColor: pal.accent,
        fullerColor: pal.stone,
        matKey: matEmblem,
      });
      break;
    }
    case 'barbarian': {
      grid.box(cx - 6, 13, cz + 2, cx + 6, 18, cz + 5, pal.accent, matEmblem);
      grid.box(cx - 8, 16, cz + 3, cx - 6, 21, cz + 5, pal.trim, matEmblem);
      grid.box(cx + 6, 16, cz + 3, cx + 8, 21, cz + 5, pal.trim, matEmblem);
      grid.box(cx - 1, 13, cz - 1, cx + 1, 43 + topShift, cz + 1, pal.leather, matEmblem);
      for (const dir of [-1, 1]) {
        grid.box(cx + dir * 2, 28, cz - 1, cx + dir * 6, 38, cz + 1, pal.primary, matEmblem);
        grid.box(cx + dir * 6, 26, cz, cx + dir * 9, 40, cz, pal.accentBright, matEmblem);
      }
      grid.box(cx - 2, 31, cz - 2, cx + 2, 35, cz + 2, pal.trim, matEmblem);
      break;
    }
    case 'fighter': {
      grid.box(cx - 5, 13, cz + 1, cx + 3, 22, cz + 6, pal.primary, matEmblem);
      grid.box(cx - 4, 17, cz + 6, cx + 2, 20, cz + 7, pal.trim, matEmblem);
      grid.box(cx - 1, 22, cz + 1, cx - 1, 26, cz + 6, pal.trim, matEmblem);
      grid.box(cx + 4, 13, cz - 2, cx + 6, 19, cz - 1, pal.leather, matEmblem);
      grid.box(cx + 1, 19, cz - 2, cx + 9, 21, cz - 1, pal.trim, matEmblem);
      grid.sculptTaperedBlade({
        cx: cx + 5,
        cz: cz - 1,
        yStart: 22,
        yTip: 42 + topShift,
        baseHalfW: 2,
        edgeColor: pal.accentBright,
        coreColor: pal.accent,
        fullerColor: pal.stone,
        matKey: matEmblem,
      });
      grid.box(cx - 8, 13, cz - 4, cx - 2, 24, cz - 2, pal.stoneLight, matPedestal);
      break;
    }
    case 'ranger': {
      // Stepped recurve longbow + leather quiver with 3 feathered arrows
      grid.box(cx - 4, 13, cz + 2, cx - 2, 17, cz + 3, pal.trim, matEmblem);
      grid.box(cx - 8, 17, cz + 2, cx - 5, 25, cz + 3, pal.trim, matEmblem);
      grid.box(cx - 9, 25, cz + 2, cx - 7, 33, cz + 3, pal.primary, matEmblem);
      grid.box(cx - 8, 33, cz + 2, cx - 5, 40, cz + 3, pal.trim, matEmblem);
      grid.box(cx - 5, 40, cz + 2, cx - 2, 43 + topShift, cz + 3, pal.trim, matEmblem);
      grid.box(cx - 2, 14, cz + 2, cx - 2, 42 + topShift, cz + 2, pal.accent, matEmblem);
      // Quiver & arrows
      grid.box(cx + 2, 13, cz - 2, cx + 7, 30, cz + 2, pal.primary, matEmblem);
      grid.box(cx + 1, 28, cz - 3, cx + 8, 30, cz + 3, pal.trim, matEmblem);
      for (const [ax, az, ay] of [[cx + 3, cz - 1, 39], [cx + 5, cz + 1, 42], [cx + 6, cz - 1, 38]]) {
        grid.box(ax, 30, az, ax, ay, az, pal.leather, matEmblem);
        grid.box(ax - 1, ay - 2, az, ax + 1, ay, az, pal.accentBright, matEmblem);
      }
      break;
    }
    case 'rogue': {
      grid.box(cx - 5, 13, cz - 3, cx + 5, 25, cz + 3, pal.primary, matEmblem);
      grid.box(cx - 4, 25, cz - 2, cx + 4, 30, cz + 4, pal.primaryDark, matEmblem);
      grid.clearBox(cx - 2, 22, cz + 2, cx + 2, 27, cz + 4);
      for (const [dx, tipY] of [[-7, 40 + topShift], [7, 38]]) {
        grid.box(cx + dx - 1, 13, cz + 1, cx + dx + 1, 17, cz + 2, pal.leather, matEmblem);
        grid.box(cx + dx - 3, 17, cz + 1, cx + dx + 3, 19, cz + 2, pal.trim, matEmblem);
        grid.box(cx + dx - 1, 19, cz + 1, cx + dx + 1, tipY - 4, cz + 2, pal.accent, matEmblem);
        grid.box(cx + dx, tipY - 4, cz + 1, cx + dx, tipY, cz + 2, pal.accentBright, matEmblem);
      }
      break;
    }
    case 'cleric': {
      grid.box(cx - 5, 13, cz + 2, cx + 5, 18, cz + 6, pal.accent, matEmblem);
      grid.box(cx - 1, 13, cz + 2, cx + 1, 19, cz + 6, pal.trim, matEmblem);
      grid.box(cx - 1, 13, cz - 2, cx + 1, 31, cz, pal.trimDark, matEmblem);
      grid.box(cx - 4, 31, cz - 5, cx + 4, 40 + topShift, cz + 3, pal.primary, matEmblem);
      grid.box(cx - 7, 33, cz - 1, cx + 7, 38, cz - 1, pal.trim, matEmblem);
      grid.box(cx, 33, cz - 6, cx, 38, cz + 4, pal.trim, matEmblem);
      grid.box(cx - 2, 40 + topShift, cz - 3, cx + 2, 43 + topShift, cz + 1, pal.accentBright, matEmblem);
      break;
    }
    case 'druid': {
      grid.box(cx - 6, 13, cz - 4, cx + 6, 16, cz + 4, pal.trim, matEmblem);
      grid.box(cx - 2, 16, cz - 1, cx + 1, 31, cz + 1, pal.leather, matEmblem);
      // Stepped gnarled oak-antler boughs cradling glowing mistfen heart-gem
      grid.box(cx - 6, 31, cz - 1, cx + 6, 34, cz + 1, pal.primary, matEmblem);
      grid.box(cx - 8, 34, cz - 1, cx - 5, 42 + topShift, cz + 1, pal.primary, matEmblem);
      grid.box(cx + 5, 34, cz - 1, cx + 8, 42 + topShift, cz + 1, pal.primary, matEmblem);
      grid.box(cx - 6, 41 + topShift, cz - 1, cx - 3, 43 + topShift, cz + 1, pal.trim, matEmblem);
      grid.box(cx + 3, 41 + topShift, cz - 1, cx + 6, 43 + topShift, cz + 1, pal.trim, matEmblem);
      grid.box(cx - 2, 34, cz - 2, cx + 2, 40, cz + 2, pal.accentBright, matEmblem);
      break;
    }
    case 'wizard': {
      grid.box(cx - 6, 13, cz + 1, cx + 2, 20, cz + 5, pal.primary, matEmblem);
      grid.box(cx - 7, 20, cz, cx + 3, 23, cz + 6, pal.trim, matEmblem);
      grid.box(cx - 6, 23, cz + 1, cx + 2, 25, cz + 5, pal.accentBright, matEmblem);
      grid.box(cx + 5, 13, cz - 2, cx + 7, 36, cz, pal.leather, matEmblem);
      grid.box(cx + 3, 36, cz - 4, cx + 9, 38, cz + 2, pal.trim, matEmblem);
      grid.box(cx + 4, 38, cz - 3, cx + 8, 43 + topShift, cz + 1, pal.accent, matEmblem);
      grid.box(cx - 8, 13, cz - 5, cx - 2, 15, cz, pal.primaryDark, matEmblem);
      grid.box(cx - 7, 15, cz - 4, cx - 3, 21, cz - 1, pal.primary, matEmblem);
      break;
    }
    case 'sorcerer': {
      grid.box(cx - 2, 13, cz - 2, cx + 2, 41 + topShift, cz + 2, pal.accent, matEmblem);
      grid.box(cx - 1, 41 + topShift, cz - 1, cx + 1, 44 + topShift, cz + 1, pal.accentBright, matEmblem);
      // Stepped twin cinder-flame crystal obelisks flanking central focus
      grid.box(cx - 8, 13, cz - 2, cx - 5, 26, cz + 2, pal.primary, matEmblem);
      grid.box(cx - 7, 26, cz - 1, cx - 4, 35, cz + 2, pal.primary, matEmblem);
      grid.box(cx - 5, 35, cz, cx - 2, 38, cz + 1, pal.trim, matEmblem);
      grid.box(cx + 5, 13, cz - 2, cx + 8, 25, cz + 2, pal.trim, matEmblem);
      grid.box(cx + 4, 25, cz - 2, cx + 7, 34, cz + 1, pal.trim, matEmblem);
      grid.box(cx + 2, 34, cz - 1, cx + 5, 37, cz, pal.primary, matEmblem);
      break;
    }
    case 'warlock': {
      grid.box(cx - 6, 13, cz - 3, cx + 2, 34, cz + 2, pal.primary, matEmblem);
      grid.box(cx - 7, 16, cz - 4, cx + 3, 18, cz + 3, pal.trim, matEmblem);
      grid.box(cx - 7, 28, cz - 4, cx + 3, 30, cz + 3, pal.trim, matEmblem);
      grid.box(cx - 4, 21, cz + 2, cx, 26, cz + 3, pal.accent, matEmblem);
      grid.set(cx - 2, 23, cz + 3, pal.primaryDark, matEmblem);
      grid.box(cx + 5, 13, cz + 1, cx + 7, 19, cz + 2, pal.leather, matEmblem);
      grid.box(cx + 3, 19, cz + 1, cx + 9, 21, cz + 2, pal.trim, matEmblem);
      grid.box(cx + 5, 21, cz + 1, cx + 7, 38, cz + 2, pal.accent, matEmblem);
      grid.box(cx + 6, 38, cz + 1, cx + 6, 42 + topShift, cz + 2, pal.accentBright, matEmblem);
      break;
    }
    case 'bard': {
      // Stepped pear-bodied Master Luthier lute + fretted neck, pegbox & sheet-music scroll
      grid.box(cx - 5, 13, cz - 2, cx + 3, 17, cz + 2, pal.primaryDark, matEmblem);
      grid.box(cx - 6, 17, cz - 3, cx + 4, 25, cz + 2, pal.primary, matEmblem);
      grid.box(cx - 5, 25, cz - 2, cx + 3, 29, cz + 2, pal.primary, matEmblem);
      grid.box(cx - 4, 18, cz + 3, cx + 2, 27, cz + 3, pal.trim, matEmblem);
      grid.box(cx - 2, 22, cz + 3, cx, 24, cz + 3, pal.leather, matEmblem);
      grid.box(cx - 2, 29, cz - 1, cx, 40, cz + 1, pal.leather, matEmblem);
      grid.box(cx - 3, 40, cz - 2, cx + 1, 43 + topShift, cz + 1, pal.accentBright, matEmblem);
      grid.box(cx + 4, 13, cz + 2, cx + 8, 16, cz + 5, pal.accent, matEmblem);
      break;
    }
    default: {
      grid.box(cx - 6, 13, cz - 2, cx + 1, 19, cz + 4, pal.trim, matEmblem);
      grid.box(cx - 4, 19, cz, cx - 1, 22, cz + 2, pal.accentBright, matEmblem);
      grid.box(cx + 4, 13, cz - 1, cx + 6, 42 + topShift, cz + 1, pal.primary, matEmblem);
      grid.box(cx + 3, 13, cz - 2, cx + 7, 17, cz + 2, pal.trim, matEmblem);
      grid.box(cx + 3, 39 + topShift, cz - 2, cx + 7, 43 + topShift, cz + 2, pal.trim, matEmblem);
      grid.box(cx - 1, 16, cz + 2, cx + 4, 19, cz + 4, pal.accent, matEmblem);
      break;
    }
  }
}

/**
 * Legacy-compatible MicroVoxelVolume wrapper backed directly by VoxelCraftGrid.
 */
export class MicroVoxelVolume extends VoxelCraftGrid {
  constructor(sx, sy, sz, voxelSizeMeters = 0.025, materialKeys = ['matte_voxel']) {
    super(sx, sy, sz, { voxelSizeMeters, materialKeys });
    this.sx = this.dimX;
    this.sy = this.dimY;
    this.sz = this.dimZ;
  }

  countSolidVoxels() {
    let n = 0;
    for (let i = 0; i < this.cells.length; i += 1) {
      if (this.cells[i] !== 0) n += 1;
    }
    return n;
  }
}

export function pruneFloatingVoxels(vol) {
  const res = vol.pruneFloatingVoxels({ policy: 'ground' });
  return res.pruned;
}

export function downsampleVolumeForLod(src, factor) {
  return src.downsample(Math.max(2, factor | 0));
}

export function greedyMeshMicroVoxelVolume(vol) {
  const meshed = vol.meshWithBakedAO({ lodStep: 1, pivotOrigin: 'feet_bottom_center' });
  return mergeCraftBuffersToGeometryData(meshed);
}

/**
 * Creates a lazy 3-LOD V2 sculpted BuiltAssetHandle powered by VoxelCraftKernel and binds
 * deterministic cleanup onto `ctx?.scope?.onDispose`.
 */
export function buildLazyVoxelHandle(options, ctx = {}) {
  const variantSeed = Number.isFinite(ctx?.variantSeed) ? (ctx.variantSeed | 0) : 0;
  const requestedLod = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const polityId =
    typeof ctx?.polityId === 'string' && ctx.polityId.length > 0
      ? ctx.polityId
      : options.defaultPolityId;
  const prosperityState =
    typeof ctx?.prosperityState === 'string' && ctx.prosperityState.length > 0
      ? ctx.prosperityState
      : 'flourishing';

  const vs = options.grid.voxelSizeMeters ?? 0.025;
  const matKeys = Array.isArray(options.sharedMaterialKeys) && options.sharedMaterialKeys.length > 0
    ? [...options.sharedMaterialKeys]
    : ['matte_voxel'];

  const grid0 = new MicroVoxelVolume(options.grid.sx, options.grid.sy, options.grid.sz, vs, matKeys);
  options.sculptFn(grid0, variantSeed);
  grid0.pruneFloatingVoxels({ policy: 'ground' });

  const craftHandle = buildCraftAssetHandle(options.assetId, grid0, {
    lodLevel: requestedLod,
    aoStrength: 1.0,
    heightGroundShade: 0.11,
    pivotOrigin: 'feet_bottom_center',
  });

  const meshed0 = requestedLod === 0
    ? { buffers: craftHandle.object3D.buffers, bounds: craftHandle.bounds, stats: craftHandle.stats }
    : grid0.meshWithBakedAO({ lodStep: 1, pivotOrigin: 'feet_bottom_center' });
  const meshed1 = grid0.meshWithBakedAO({ lodStep: 2, pivotOrigin: 'feet_bottom_center' });
  const meshed2 = grid0.meshWithBakedAO({ lodStep: 4, pivotOrigin: 'feet_bottom_center' });

  const geo0 = mergeCraftBuffersToGeometryData(meshed0);
  const geo1 = mergeCraftBuffersToGeometryData(meshed1);
  const geo2 = mergeCraftBuffersToGeometryData(meshed2);

  const lodLevels = [
    {
      lod: 0,
      label: 'near_full_micro_voxel',
      maxDistanceM: 28,
      voxelSizeMeters: geo0.voxelSizeMeters,
      quadCount: geo0.quadCount,
      vertexCount: geo0.vertexCount,
      geometryData: geo0,
    },
    {
      lod: 1,
      label: 'mid_stepped_voxel',
      maxDistanceM: 72,
      voxelSizeMeters: geo1.voxelSizeMeters,
      quadCount: geo1.quadCount,
      vertexCount: geo1.vertexCount,
      geometryData: geo1,
    },
    {
      lod: 2,
      label: 'far_silhouette_voxel',
      maxDistanceM: 160,
      voxelSizeMeters: geo2.voxelSizeMeters,
      quadCount: geo2.quadCount,
      vertexCount: geo2.vertexCount,
      geometryData: geo2,
    },
  ];

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: options.assetId,
    assetId: options.assetId,
    craftTier: 'v2_sculpted',
    category: options.category,
    domain: options.domain,
    polityId,
    prosperityState,
    variantSeed,
    isMicroVoxelConstruct: true,
    castShadow: true,
    receiveShadow: true,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivot: { x: 0, y: 0, z: 0 },
    bounds: {
      min: { ...geo0.bounds.min },
      max: { ...geo0.bounds.max },
    },
    buffers: craftHandle.object3D.buffers,
    stats: craftHandle.stats,
    userData: {
      assetId: options.assetId,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      stats: craftHandle.stats,
    },
    sharedMaterialKeys: [...matKeys],
    lodLevels,
    geometryData: {
      positions: geo0.positions,
      normals: geo0.normals,
      colors: geo0.colors,
      indices: geo0.indices,
      quadCount: geo0.quadCount,
      vertexCount: geo0.vertexCount,
    },
    disposed: false,
  };

  let isDisposed = false;
  let cancelScopeHook = null;

  const dispose = () => {
    if (isDisposed) return;
    isDisposed = true;
    object3D.disposed = true;

    if (typeof cancelScopeHook === 'function') {
      const cancel = cancelScopeHook;
      cancelScopeHook = null;
      cancel();
    }

    craftHandle.dispose();
    const emptyF32 = new Float32Array(0);
    const emptyU32 = new Uint32Array(0);
    object3D.geometryData = {
      positions: emptyF32,
      normals: emptyF32,
      colors: emptyF32,
      indices: emptyU32,
      quadCount: 0,
      vertexCount: 0,
    };
    for (let i = 0; i < object3D.lodLevels.length; i += 1) {
      object3D.lodLevels[i].geometryData = null;
    }
  };

  if (ctx?.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
    cancelScopeHook = ctx.scope.onDispose(() => {
      cancelScopeHook = null;
      dispose();
    });
  }

  return {
    assetId: options.assetId,
    craftTier: 'v2_sculpted',
    stats: craftHandle.stats,
    bounds: craftHandle.bounds,
    object3D,
    get disposed() {
      return isDisposed;
    },
    dispose,
  };
}
