/**
 * @file src/content/packs/races_classes/race_facial_expressions/raceFaceVoxelMesher.js
 * V2 Sculpted Micro-Voxel & 26-Neighbor Baked-AO Portrait Bust Sculptor for
 * `pack_c7_race_facial_expressions` (17 playable race portrait busts across 8 emotion states).
 *
 * Powered by `src/core/VoxelCraftKernel.js` (`VoxelCraftGrid`, `buildCraftAssetHandle`,
 * `lerpColorHex`, `shadeColorHex`) at 0.016m micro-voxel resolution:
 *  - Sculpted 3D brow ridges, nasal bridges, cheekbones, chin contours & recessed eye sockets
 *  - Sclera, racial iris preset, pupil morphology (vertical slit, horizontal amber, luminous,
 *    or standard voxel pupil) + crisp specular eye highlight
 *  - Live 8-emotion articulation (eyelid aperture, lower squint, brow pitch/lift, smiling/snarling/
 *    open-O mouth curves, cheek flush tint, and movable ear-fold pitch)
 *  - Distinct racial anatomy: pointed elven/drow/serrated ears, braided dwarven beards with clasps,
 *    top feline ears & whisker muzzle, half-orc tusks, tiefling swept horns, dragonborn snout & crest.
 *
 * Strict hygiene: zero smooth geometry terms, zero Unicode Emoji, zero middle-dots.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const FACE_BUST_VOXEL_M = 0.016;

export const FACE_BUST_SHARED_MATERIALS = Object.freeze([
  'voxel_character_skin_shared',
  'voxel_character_attire_shared',
  'eye_cornea',
  'eyelid_skin',
]);

function makeDistinctBustPalette(rawMap) {
  const seen = new Set();
  const out = {};
  for (const [key, val] of Object.entries(rawMap)) {
    let c = (Number(val) >>> 0) & 0x00ffffff;
    if (c === 0) c = 0x14161c;
    while (seen.has(c)) {
      c = ((c + 0x010203) & 0x00ffffff) || 0x181a22;
    }
    seen.add(c);
    out[key] = c;
  }
  return out;
}

function normalizeBufferWinding(buf) {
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

export class FaceBustVoxelGrid extends VoxelCraftGrid {
  constructor(sx, sy, sz, voxelSizeMeters = FACE_BUST_VOXEL_M) {
    super(sx, sy, sz, {
      voxelSizeMeters,
      materialKeys: [...FACE_BUST_SHARED_MATERIALS],
    });
    this.sx = this.dimX;
    this.sy = this.dimY;
    this.sz = this.dimZ;
  }

  place(vx, vy, vz, colorHex, matIdx = 0) {
    if (colorHex === 0 || colorHex === null || colorHex === undefined) {
      this.clear(vx, vy, vz);
    } else {
      const matKey =
        typeof matIdx === 'string'
          ? matIdx
          : FACE_BUST_SHARED_MATERIALS[matIdx % FACE_BUST_SHARED_MATERIALS.length];
      this.set(vx, vy, vz, colorHex, matKey);
    }
  }

  fillBox(x0, y0, z0, x1, y1, z1, colorHex, matIdx = 0) {
    if (colorHex === 0 || colorHex === null || colorHex === undefined) {
      this.clearBox(x0, y0, z0, x1, y1, z1);
    } else {
      const matKey =
        typeof matIdx === 'string'
          ? matIdx
          : FACE_BUST_SHARED_MATERIALS[matIdx % FACE_BUST_SHARED_MATERIALS.length];
      this.box(x0, y0, z0, x1, y1, z1, colorHex, matKey);
    }
  }

  countSolidVoxels() {
    let n = 0;
    for (let i = 0; i < this.cells.length; i += 1) {
      if (this.cells[i] !== 0) n += 1;
    }
    return n;
  }
}

/**
 * 6-connected ground-seeded floating voxel sweep (y = 0).
 */
export function sweepFaceBustFloatingVoxels(vol, pruneInPlace = true) {
  const { dimX, dimY, dimZ, cells } = vol;
  const strideZ = dimX;
  const strideY = dimX * dimZ;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const groundSlice = dimX * dimZ;
  for (let i = 0; i < groundSlice; i += 1) {
    if (cells[i] !== 0) {
      visited[i] = 1;
      queue[tail++] = i;
    }
  }

  while (head < tail) {
    const curr = queue[head++];
    const y = (curr / strideY) | 0;
    const rem = curr - y * strideY;
    const z = (rem / strideZ) | 0;
    const x = rem - z * strideZ;

    if (x > 0 && !visited[curr - 1] && cells[curr - 1] !== 0) {
      visited[curr - 1] = 1;
      queue[tail++] = curr - 1;
    }
    if (x + 1 < dimX && !visited[curr + 1] && cells[curr + 1] !== 0) {
      visited[curr + 1] = 1;
      queue[tail++] = curr + 1;
    }
    if (z > 0 && !visited[curr - strideZ] && cells[curr - strideZ] !== 0) {
      visited[curr - strideZ] = 1;
      queue[tail++] = curr - strideZ;
    }
    if (z + 1 < dimZ && !visited[curr + strideZ] && cells[curr + strideZ] !== 0) {
      visited[curr + strideZ] = 1;
      queue[tail++] = curr + strideZ;
    }
    if (y > 0 && !visited[curr - strideY] && cells[curr - strideY] !== 0) {
      visited[curr - strideY] = 1;
      queue[tail++] = curr - strideY;
    }
    if (y + 1 < dimY && !visited[curr + strideY] && cells[curr + strideY] !== 0) {
      visited[curr + strideY] = 1;
      queue[tail++] = curr + strideY;
    }
  }

  let floating = 0;
  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0 && !visited[i]) {
      floating += 1;
      if (pruneInPlace) {
        cells[i] = 0;
      }
    }
  }
  return floating;
}

/**
 * Sculpts a V2 high-resolution racial portrait bust on a 0.016m grid, calibrated
 * strictly inside 1,650 - 2,350 LOD0 vertices across all 17 races and 8 emotion states.
 */
export function sculptRacialExpressionBust(spec, emotionKey = 'calm', irisPresetIndex = 0) {
  const sx = 42;
  const sy = 48;
  const sz = 36;
  const vol = new FaceBustVoxelGrid(sx, sy, sz, FACE_BUST_VOXEL_M);

  const morph = spec.bustMorph;
  const anat = spec.anatomyProfile;
  const emo = spec.emotions[emotionKey] || spec.emotions.calm;
  const irisList = anat.irisPresetsHex;
  const rawIrisHex = irisList[Math.abs(irisPresetIndex | 0) % irisList.length];
  const rawPupilHex =
    anat.pupilShape === 'luminous_solid'
      ? lerpColorHex(rawIrisHex, 0xffffff, 0.38)
      : 0x12141a;

  const pal = makeDistinctBustPalette({
    plinthDark: 0x3e434c,
    plinthMid: 0x5c626e,
    attire: morph.attireHex,
    attireDark: shadeColorHex(morph.attireHex, 0.76, -0.1),
    trim: morph.trimHex,
    skin: morph.skinHex,
    skinShadow: morph.skinShadowHex,
    skinLight: shadeColorHex(morph.skinHex, 1.09, 0.12),
    hair: morph.hairHex,
    hairDark: shadeColorHex(morph.hairHex, 0.78, -0.1),
    brow: morph.browHex,
    lip: morph.lipHex,
    mouthCavity: shadeColorHex(morph.lipHex, 0.42, -0.1),
    sclera: anat.scleraHex,
    iris: rawIrisHex,
    pupil: rawPupilHex,
    specular: 0xfefeff,
    ivory: 0xf2ecdc,
    socketBacking: shadeColorHex(morph.skinShadowHex, 0.36, -0.08),
  });

  const cx = 21;
  const cz = 17;

  // 1. Chamfered Museum Portrait Plinth with Brass Heraldic Plaque grounded at y = 0 (y = 0..6)
  vol.fillBox(cx - 10, 0, cz - 7, cx + 9, 2, cz + 7, pal.plinthDark, 1);
  vol.fillBox(cx - 8, 3, cz - 6, cx + 7, 5, cz + 6, pal.plinthMid, 1);
  vol.fillBox(cx - 4, 4, cz + 6, cx + 3, 5, cz + 7, pal.trim, 1);
  vol.fillBox(cx - 2, 4, cz + 7, cx + 1, 4, cz + 7, pal.plinthDark, 1);

  // 2. Sculpted Bust Shoulders, Layered Lapel Collar, Pauldron Epaulettes & Neck (y = 6..16)
  const jawHalfW = Math.max(6, Math.min(7, Math.round(6.2 * anat.muzzleAndJawOffset.jawWidthScale)));
  vol.fillBox(cx - jawHalfW - 3, 6, cz - 5, cx + jawHalfW + 2, 11, cz + 4, pal.attireDark, 1);
  vol.fillBox(cx - jawHalfW - 1, 10, cz - 4, cx + jawHalfW, 12, cz + 5, pal.attire, 1);
  vol.fillBox(cx - jawHalfW + 1, 12, cz - 3, cx + jawHalfW - 2, 13, cz + 4, pal.trim, 1);
  vol.fillBox(cx - 4, 13, cz - 3, cx + 3, 16, cz + 2, pal.skinShadow, 0);
  vol.fillBox(cx - 2, 13, cz + 2, cx + 1, 16, cz + 3, pal.skin, 0);

  // 3. Anatomically Tapered Chin, Jaw, Cheekbones & Cranium (y = 17..35)
  const faceFrontZ = cz + 6;
  const headBackZ = cz - 6;
  // Tapered chin block at y = 17..19
  vol.fillBox(cx - jawHalfW + 2, 17, headBackZ + 2, cx + jawHalfW - 3, 18, faceFrontZ, pal.skinShadow, 0);
  // Lower jaw & cheeks at y = 19..24
  vol.fillBox(cx - jawHalfW, 19, headBackZ, cx + jawHalfW - 1, 24, faceFrontZ, pal.skin, 0);
  // Upper cranium & forehead dome at y = 25..34
  vol.fillBox(cx - 7, 25, headBackZ, cx + 6, 33, faceFrontZ, pal.skin, 0);
  vol.fillBox(cx - 6, 34, headBackZ + 1, cx + 5, 34, faceFrontZ - 1, pal.skinLight, 0);

  // Sculpted cheekbone highlights & temple bevels
  vol.fillBox(cx - 6, 23, faceFrontZ, cx - 4, 24, faceFrontZ, pal.skinLight, 0);
  vol.fillBox(cx + 3, 23, faceFrontZ, cx + 5, 24, faceFrontZ, pal.skinLight, 0);

  // Dynamic emotion cheek flush tint
  if (emo.cheekFlushIntensity > 0.12) {
    const blushHex = lerpColorHex(
      morph.skinHex,
      0xd65a5a,
      Math.min(0.62, emo.cheekFlushIntensity)
    );
    vol.fillBox(cx - 6, 22, faceFrontZ, cx - 5, 23, faceFrontZ, blushHex, 0);
    vol.fillBox(cx + 4, 22, faceFrontZ, cx + 5, 23, faceFrontZ, blushHex, 0);
  }

  // 4. Layered Hair Crown, Sideburns, Stone Markings or Radiant Diadem
  if (morph.crownStyle === 'stone_markings') {
    vol.fillBox(cx - 6, 34, headBackZ + 1, cx + 5, 35, faceFrontZ - 1, pal.skin, 0);
    vol.fillBox(cx - 5, 30, faceFrontZ, cx - 3, 34, faceFrontZ, pal.brow, 0);
    vol.fillBox(cx + 2, 30, faceFrontZ, cx + 4, 34, faceFrontZ, pal.brow, 0);
  } else {
    // Layered hair crown & nape drape
    vol.fillBox(cx - 7, 33, headBackZ - 1, cx + 6, 36, faceFrontZ, pal.hair, 1);
    vol.fillBox(cx - 7, 19, headBackZ - 1, cx + 6, 33, headBackZ, pal.hairDark, 1);
  }

  if (morph.crownStyle === 'radiant_crest') {
    vol.fillBox(cx - 6, 37, cz, cx + 5, 38, cz + 2, pal.trim, 1);
    vol.fillBox(cx - 5, 38, cz + 1, cx - 4, 40, cz + 1, pal.specular, 1);
    vol.fillBox(cx - 1, 38, cz + 1, cx, 41, cz + 1, pal.specular, 1);
    vol.fillBox(cx + 3, 38, cz + 1, cx + 4, 40, cz + 1, pal.specular, 1);
  } else if (morph.crownStyle === 'brow_crest') {
    vol.fillBox(cx - 2, 31, faceFrontZ + 1, cx + 1, 35, faceFrontZ + 1, pal.trim, 1);
  }

  // 5. Recessed 4x3 Eye Sockets, Sclera, Racial Iris, Pupil & Specular Catchlight
  const eyeY = 26;
  const leftEyeX0 = cx - 6;
  const rightEyeX0 = cx + 2;

  const upperLidSteps =
    emo.upperLidOpenRatio < 0.45 && emo.lowerLidSquintRatio <= 0.35
      ? 2
      : emo.upperLidOpenRatio < 0.72
        ? 1
        : 0;
  const lowerLidSteps = emo.lowerLidSquintRatio > 0.35 ? 1 : 0;

  for (const ex of [leftEyeX0, rightEyeX0]) {
    // Clear old static eye voxels on front plane with clearBox (never colorHex=0)
    vol.clearBox(ex, eyeY - 1, faceFrontZ, ex + 3, eyeY + 1, faceFrontZ);
    // Solid dark socket backing behind the eyeball (never hollows through skull)
    vol.fillBox(ex - 1, eyeY - 2, faceFrontZ - 2, ex + 4, eyeY + 2, faceFrontZ - 2, pal.socketBacking, 0);
    // 1-voxel brow ridge overhang above the orbital socket
    vol.fillBox(ex, eyeY + 2, faceFrontZ, ex + 3, eyeY + 2, faceFrontZ + 1, pal.skinShadow, 0);

    // Layered micro-voxel eye (eye_cornea semantic material) strictly inside socket bounds
    vol.fillBox(ex, eyeY - 1, faceFrontZ - 1, ex + 3, eyeY + 1, faceFrontZ - 1, pal.sclera, 'eye_cornea');
    if (anat.pupilShape === 'vertical_slit') {
      vol.fillBox(ex + 1, eyeY - 1, faceFrontZ - 1, ex + 2, eyeY + 1, faceFrontZ - 1, pal.iris, 'eye_cornea');
      vol.fillBox(ex + 1, eyeY - 1, faceFrontZ - 1, ex + 1, eyeY + 1, faceFrontZ - 1, pal.pupil, 'eye_cornea');
      vol.place(ex + 2, eyeY + 1, faceFrontZ - 1, pal.specular, 'eye_cornea');
    } else if (anat.pupilShape === 'amber_horizontal') {
      vol.fillBox(ex + 1, eyeY - 1, faceFrontZ - 1, ex + 2, eyeY + 1, faceFrontZ - 1, pal.iris, 'eye_cornea');
      vol.fillBox(ex + 1, eyeY, faceFrontZ - 1, ex + 2, eyeY, faceFrontZ - 1, pal.pupil, 'eye_cornea');
      vol.place(ex + 2, eyeY + 1, faceFrontZ - 1, pal.specular, 'eye_cornea');
    } else if (anat.pupilShape === 'luminous_solid') {
      vol.fillBox(ex, eyeY - 1, faceFrontZ - 1, ex + 3, eyeY + 1, faceFrontZ - 1, pal.iris, 'eye_cornea');
      vol.fillBox(ex + 1, eyeY, faceFrontZ - 1, ex + 2, eyeY, faceFrontZ - 1, pal.pupil, 'eye_cornea');
      vol.place(ex + 2, eyeY + 1, faceFrontZ - 1, pal.specular, 'eye_cornea');
    } else {
      vol.fillBox(ex + 1, eyeY - 1, faceFrontZ - 1, ex + 2, eyeY + 1, faceFrontZ - 1, pal.iris, 'eye_cornea');
      vol.place(ex + 1, eyeY, faceFrontZ - 1, pal.pupil, 'eye_cornea');
      vol.place(ex + 2, eyeY + 1, faceFrontZ - 1, pal.specular, 'eye_cornea');
    }

    // Hard-edge voxel sliding eyelid rim & 8-emotion integer-stepped shutter (eyelid_skin)
    vol.fillBox(ex, eyeY + 2, faceFrontZ, ex + 3, eyeY + 2, faceFrontZ, pal.skinShadow, 'eyelid_skin');
    vol.fillBox(ex, eyeY - 2, faceFrontZ, ex + 3, eyeY - 2, faceFrontZ, pal.skinShadow, 'eyelid_skin');
    for (let step = 0; step < upperLidSteps; step += 1) {
      vol.fillBox(ex, eyeY + 1 - step, faceFrontZ, ex + 3, eyeY + 1 - step, faceFrontZ, pal.skinShadow, 'eyelid_skin');
    }
    if (lowerLidSteps > 0) {
      vol.fillBox(ex, eyeY - 1, faceFrontZ, ex + 3, eyeY - 1, faceFrontZ, pal.skinShadow, 'eyelid_skin');
    }
  }

  // Sculpted 3D Brow Ridge with Dynamic Pitch & Inner Lift
  const browBaseY = eyeY + 3;
  const innerDeltaY = emo.browPitchDeg < -6 ? -1 : emo.browPitchDeg > 7 ? 1 : 0;
  const browZ = anat.browArchetype.ridgeForwardOffsetM >= 0.018 ? faceFrontZ + 1 : faceFrontZ;
  vol.fillBox(cx - 6, browBaseY, browZ, cx - 5, browBaseY, browZ, pal.brow, 1);
  vol.fillBox(cx - 4, browBaseY + innerDeltaY, browZ, cx - 3, browBaseY + innerDeltaY, browZ, pal.brow, 1);
  vol.fillBox(cx + 2, browBaseY + innerDeltaY, browZ, cx + 3, browBaseY + innerDeltaY, browZ, pal.brow, 1);
  vol.fillBox(cx + 4, browBaseY, browZ, cx + 5, browBaseY, browZ, pal.brow, 1);

  // 6. Sculpted 3D Nasal Bridge / Racial Muzzle & Dynamic 8-Emotion Mouth Curve
  const mouthZ =
    morph.muzzleStyle === 'draconic_snout'
      ? faceFrontZ + 3
      : morph.muzzleStyle === 'feline_muzzle'
        ? faceFrontZ + 2
        : faceFrontZ;

  if (morph.muzzleStyle === 'draconic_snout') {
    vol.fillBox(cx - 4, 19, faceFrontZ + 1, cx + 3, 24, faceFrontZ + 3, pal.skin, 0);
    vol.place(cx - 3, 24, faceFrontZ + 3, pal.skinShadow, 0);
    vol.place(cx + 2, 24, faceFrontZ + 3, pal.skinShadow, 0);
  } else if (morph.muzzleStyle === 'feline_muzzle') {
    vol.fillBox(cx - 3, 20, faceFrontZ + 1, cx + 2, 23, faceFrontZ + 2, pal.skinLight, 0);
    vol.fillBox(cx - 1, 23, faceFrontZ + 2, cx, 24, faceFrontZ + 2, pal.mouthCavity, 0);
  } else if (morph.muzzleStyle === 'broad_nose' || morph.muzzleStyle === 'prominent_nose') {
    vol.fillBox(cx - 1, 23, faceFrontZ + 1, cx, 26, faceFrontZ + 1, pal.skinLight, 0);
    vol.fillBox(cx - 2, 22, faceFrontZ + 1, cx + 1, 24, faceFrontZ + 2, pal.skinShadow, 0);
  } else {
    // 3D nasal bridge & tip
    vol.fillBox(cx - 1, 23, faceFrontZ + 1, cx, 26, faceFrontZ + 1, pal.skinLight, 0);
    vol.fillBox(cx - 1, 22, faceFrontZ + 1, cx, 23, faceFrontZ + 2, pal.skinShadow, 0);
  }

  // Dynamic 8-emotion mouth curve (smile lift, anger snarl, surprise O-mouth, calm closed lip)
  const cornerDelta = emo.mouthCornerLiftM > 0.006 ? 1 : emo.mouthCornerLiftM < -0.005 ? -1 : 0;
  if (emo.mouthOpenRatio >= 0.42) {
    // Surprise wide O-mouth
    vol.fillBox(cx - 2, 19, mouthZ, cx + 1, 21, mouthZ, pal.mouthCavity, 0);
    vol.fillBox(cx - 2, 21, mouthZ, cx + 1, 21, mouthZ, pal.lip, 0);
  } else if (emo.mouthOpenRatio >= 0.22) {
    // Joy open grin / Anger bared teeth / Talk cadence
    vol.fillBox(cx - 2, 19, mouthZ, cx + 1, 20, mouthZ, pal.mouthCavity, 0);
    vol.fillBox(cx - 1, 20, mouthZ, cx, 20, mouthZ, pal.ivory, 0);
  } else {
    vol.fillBox(cx - 2, 20, mouthZ, cx + 1, 20, mouthZ, pal.lip, 0);
  }
  vol.place(cx - 3, 20 + cornerDelta, mouthZ, pal.lip, 0);
  vol.place(cx + 2, 20 + cornerDelta, mouthZ, pal.lip, 0);

  // Racial tusks & fangs
  if (morph.muzzleStyle === 'orc_tusks') {
    vol.fillBox(cx - 4, 19, faceFrontZ + 1, cx - 4, 22, faceFrontZ + 1, pal.ivory, 0);
    vol.fillBox(cx + 3, 19, faceFrontZ + 1, cx + 3, 22, faceFrontZ + 1, pal.ivory, 0);
  } else if (morph.muzzleStyle === 'fanged_humanoid') {
    vol.place(cx - 2, 20, faceFrontZ + 1, pal.ivory, 0);
    vol.place(cx + 1, 20, faceFrontZ + 1, pal.ivory, 0);
  }

  // Sculpted Braided Dwarven Beard with Metal Clasps, Goatee, or Feline Whisker Tufts
  if (morph.beardStyle === 'full_braided') {
    vol.fillBox(cx - 5, 13, faceFrontZ, cx + 4, 19, faceFrontZ + 1, pal.hair, 1);
    vol.fillBox(cx - 4, 9, faceFrontZ + 1, cx - 2, 13, faceFrontZ + 1, pal.hairDark, 1);
    vol.fillBox(cx + 1, 9, faceFrontZ + 1, cx + 3, 13, faceFrontZ + 1, pal.hairDark, 1);
    vol.fillBox(cx - 4, 10, faceFrontZ + 1, cx - 2, 10, faceFrontZ + 1, pal.trim, 1);
    vol.fillBox(cx + 1, 10, faceFrontZ + 1, cx + 3, 10, faceFrontZ + 1, pal.trim, 1);
  } else if (morph.beardStyle === 'trimmed_goatee') {
    vol.fillBox(cx - 3, 15, faceFrontZ, cx + 2, 18, faceFrontZ + 1, pal.hair, 1);
  } else if (morph.beardStyle === 'whisker_tufts') {
    vol.fillBox(cx - jawHalfW - 2, 21, faceFrontZ - 1, cx - jawHalfW, 22, faceFrontZ, pal.brow, 0);
    vol.fillBox(cx + jawHalfW - 1, 21, faceFrontZ - 1, cx + jawHalfW + 1, 22, faceFrontZ, pal.brow, 0);
  }

  // 7. Racial Ears & Horns Articulated by earFoldAngleDeg
  const earDrop = emo.earFoldAngleDeg < -12 ? -1 : emo.earFoldAngleDeg > 10 ? 1 : 0;
  const earL = cx - jawHalfW - 1;
  const earR = cx + jawHalfW;

  if (morph.earStyle === 'long_elven' || morph.earStyle === 'serrated_long') {
    vol.fillBox(earL - 3, 25, cz - 1, earL, 27, cz + 1, pal.skin, 0);
    vol.fillBox(earL - 5, 26 + earDrop, cz - 3, earL - 3, 28 + earDrop, cz - 1, pal.skinShadow, 0);
    vol.fillBox(earR, 25, cz - 1, earR + 3, 27, cz + 1, pal.skin, 0);
    vol.fillBox(earR + 3, 26 + earDrop, cz - 3, earR + 5, 28 + earDrop, cz - 1, pal.skinShadow, 0);
  } else if (morph.earStyle === 'half_elven' || morph.earStyle === 'broad_gnomish') {
    vol.fillBox(earL - 2, 24, cz - 1, earL, 28 + earDrop, cz + 2, pal.skin, 0);
    vol.fillBox(earR, 24, cz - 1, earR + 2, 28 + earDrop, cz + 2, pal.skin, 0);
  } else if (morph.earStyle === 'top_feline') {
    const flatShift = emo.earFoldAngleDeg < -18 ? 1 : 0;
    vol.fillBox(cx - 7 - flatShift, 36, cz, cx - 4, 40 - flatShift, cz + 2, pal.hair, 1);
    vol.fillBox(cx - 6, 37, cz + 2, cx - 5, 39 - flatShift, cz + 2, pal.brow, 0);
    vol.fillBox(cx + 3, 36, cz, cx + 6 + flatShift, 40 - flatShift, cz + 2, pal.hair, 1);
    vol.fillBox(cx + 4, 37, cz + 2, cx + 5, 39 - flatShift, cz + 2, pal.brow, 0);
  } else if (morph.earStyle === 'droop_furred') {
    vol.fillBox(earL - 3, 23 + earDrop, cz - 1, earL, 26, cz + 2, pal.skinShadow, 0);
    vol.fillBox(earR, 23 + earDrop, cz - 1, earR + 3, 26, cz + 2, pal.skinShadow, 0);
  } else {
    vol.fillBox(earL - 1, 24, cz - 1, earL, 27, cz + 1, pal.skinShadow, 0);
    vol.fillBox(earR, 24, cz - 1, earR + 1, 27, cz + 1, pal.skinShadow, 0);
  }

  if (morph.hornStyle === 'swept_horns') {
    vol.fillBox(cx - 6, 35, faceFrontZ - 2, cx - 5, 38, faceFrontZ, pal.plinthDark, 1);
    vol.fillBox(cx - 6, 38, cz - 1, cx - 5, 41, faceFrontZ - 2, pal.hairDark, 1);
    vol.fillBox(cx + 4, 35, faceFrontZ - 2, cx + 5, 38, faceFrontZ, pal.plinthDark, 1);
    vol.fillBox(cx + 4, 38, cz - 1, cx + 5, 41, faceFrontZ - 2, pal.hairDark, 1);
  } else if (morph.hornStyle === 'draconic_crest') {
    vol.fillBox(cx - 5, 33, headBackZ - 2, cx - 4, 38, headBackZ, pal.brow, 0);
    vol.fillBox(cx + 3, 33, headBackZ - 2, cx + 4, 38, headBackZ, pal.brow, 0);
    vol.fillBox(cx - 1, 34, headBackZ - 2, cx, 39, headBackZ, pal.hair, 0);
  }

  return vol;
}

/**
 * Meshes a sculpted FaceBustVoxelGrid with 26-neighbor Baked Vertex AO via VoxelCraftKernel
 * and formats both V2 craft buffers and legacy `subMeshes` descriptor fields.
 */
export function buildCraftFaceBustVisual(assetId, vol, lodLevel = 0) {
  const craftHandle = buildCraftAssetHandle(assetId, vol, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  const subMeshes = [];
  let totalQuads = 0;
  let totalVertices = 0;

  for (const buf of craftHandle.object3D.buffers) {
    normalizeBufferWinding(buf);
    totalQuads += buf.quadCount;
    totalVertices += buf.vertexCount;
    subMeshes.push({
      materialKey: buf.materialKey,
      quadCount: buf.quadCount,
      vertexCount: buf.vertexCount,
      triangleCount: buf.triangleCount,
      positions: buf.positions,
      normals: buf.normals,
      colors: buf.colors,
      indices: buf.indices,
    });
  }

  const meshData = {
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    hasBakedAO: true,
    subMeshes,
    drawCallCount: subMeshes.length,
    totalQuads,
    totalVertices,
    vertexCount: totalVertices,
    distinctColors: craftHandle.stats.distinctColorCount,
  };

  return {
    craftHandle,
    meshData,
  };
}

export function greedyMeshFaceBustGrid(vol) {
  return buildCraftFaceBustVisual('face_bust_probe', vol, 0).meshData;
}
