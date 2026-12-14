/**
 * @file src/content/packs/races_classes/race_facial_expressions/raceFaceVoxelMesher.js
 * Wave 7 Round C7 Agent 1 (`pack_c7_race_facial_expressions`):
 * Grounded Micro-Voxel Portrait Bust Sculptor & 2D Greedy Quad Mesher driven live by
 * `facialExpressionMeta.anatomyProfile` and `facialExpressionMeta.emotions[emotionKey]`.
 */

export const FACE_BUST_VOXEL_M = 0.03;

export const FACE_BUST_SHARED_MATERIALS = Object.freeze([
  'voxel_character_skin_shared',
  'voxel_character_attire_shared',
]);

const FACE_AXES = Object.freeze([
  Object.freeze({ d: 0, u: 2, v: 1, nx: 1, ny: 0, nz: 0, offset: 1, flipWinding: true }),
  Object.freeze({ d: 0, u: 2, v: 1, nx: -1, ny: 0, nz: 0, offset: 0, flipWinding: false }),
  Object.freeze({ d: 1, u: 0, v: 2, nx: 0, ny: 1, nz: 0, offset: 1, flipWinding: true }),
  Object.freeze({ d: 1, u: 0, v: 2, nx: 0, ny: -1, nz: 0, offset: 0, flipWinding: false }),
  Object.freeze({ d: 2, u: 0, v: 1, nx: 0, ny: 0, nz: 1, offset: 1, flipWinding: false }),
  Object.freeze({ d: 2, u: 0, v: 1, nx: 0, ny: 0, nz: -1, offset: 0, flipWinding: true }),
]);

function blendHex(hexA, hexB, t) {
  const k = Math.max(0, Math.min(1, t));
  const ar = (hexA >>> 16) & 0xff;
  const ag = (hexA >>> 8) & 0xff;
  const ab = hexA & 0xff;
  const br = (hexB >>> 16) & 0xff;
  const bg = (hexB >>> 8) & 0xff;
  const bb = hexB & 0xff;
  const r = Math.round(ar + (br - ar) * k);
  const g = Math.round(ag + (bg - ag) * k);
  const b = Math.round(ab + (bb - ab) * k);
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function darkenHex(hex, factor = 0.82) {
  return blendHex(hex, 0x000000, 1 - factor);
}

export class FaceBustVoxelGrid {
  constructor(sx, sy, sz) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    const total = this.sx * this.sy * this.sz;
    this.data = new Uint32Array(total);
    this.mat = new Uint8Array(total);
  }

  get(vx, vy, vz) {
    if (vx < 0 || vx >= this.sx || vy < 0 || vy >= this.sy || vz < 0 || vz >= this.sz) return 0;
    return this.data[vy * this.strideY + vz * this.strideZ + vx];
  }

  getMat(vx, vy, vz) {
    if (vx < 0 || vx >= this.sx || vy < 0 || vy >= this.sy || vz < 0 || vz >= this.sz) return 0;
    return this.mat[vy * this.strideY + vz * this.strideZ + vx];
  }

  set(vx, vy, vz, colorHex, matIdx = 0) {
    const ix = Math.trunc(vx);
    const iy = Math.trunc(vy);
    const iz = Math.trunc(vz);
    if (ix < 0 || ix >= this.sx || iy < 0 || iy >= this.sy || iz < 0 || iz >= this.sz) return;
    const idx = iy * this.strideY + iz * this.strideZ + ix;
    const c = Number(colorHex) >>> 0;
    if (c === 0) {
      this.data[idx] = 0;
      this.mat[idx] = 0;
    } else {
      this.data[idx] = c;
      this.mat[idx] = matIdx & 0xff;
    }
  }

  box(x0, y0, z0, x1, y1, z1, colorHex, matIdx = 0) {
    const minX = Math.max(0, Math.trunc(Math.min(x0, x1)));
    const maxX = Math.min(this.sx - 1, Math.trunc(Math.max(x0, x1)));
    const minY = Math.max(0, Math.trunc(Math.min(y0, y1)));
    const maxY = Math.min(this.sy - 1, Math.trunc(Math.max(y0, y1)));
    const minZ = Math.max(0, Math.trunc(Math.min(z0, z1)));
    const maxZ = Math.min(this.sz - 1, Math.trunc(Math.max(z0, z1)));
    if (minX > maxX || minY > maxY || minZ > maxZ) return;

    const c = Number(colorHex) >>> 0;
    const m = matIdx & 0xff;
    for (let vy = minY; vy <= maxY; vy += 1) {
      for (let vz = minZ; vz <= maxZ; vz += 1) {
        const base = vy * this.strideY + vz * this.strideZ;
        for (let vx = minX; vx <= maxX; vx += 1) {
          this.data[base + vx] = c;
          this.mat[base + vx] = c === 0 ? 0 : m;
        }
      }
    }
  }

  countSolidVoxels() {
    let n = 0;
    for (let i = 0; i < this.data.length; i += 1) {
      if (this.data[i] !== 0) n += 1;
    }
    return n;
  }
}

export function sweepFaceBustFloatingVoxels(vol, pruneInPlace = true) {
  const { sx, sy, sz, strideZ, strideY, data, mat } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const groundSlice = sx * sz;
  for (let i = 0; i < groundSlice; i += 1) {
    if (data[i] !== 0) {
      visited[i] = 1;
      queue[tail] = i;
      tail += 1;
    }
  }

  while (head < tail) {
    const curr = queue[head];
    head += 1;
    const y = (curr / strideY) | 0;
    const rem = curr - y * strideY;
    const z = (rem / strideZ) | 0;
    const x = rem - z * strideZ;

    if (x > 0 && !visited[curr - 1] && data[curr - 1] !== 0) {
      visited[curr - 1] = 1;
      queue[tail++] = curr - 1;
    }
    if (x + 1 < sx && !visited[curr + 1] && data[curr + 1] !== 0) {
      visited[curr + 1] = 1;
      queue[tail++] = curr + 1;
    }
    if (z > 0 && !visited[curr - strideZ] && data[curr - strideZ] !== 0) {
      visited[curr - strideZ] = 1;
      queue[tail++] = curr - strideZ;
    }
    if (z + 1 < sz && !visited[curr + strideZ] && data[curr + strideZ] !== 0) {
      visited[curr + strideZ] = 1;
      queue[tail++] = curr + strideZ;
    }
    if (y > 0 && !visited[curr - strideY] && data[curr - strideY] !== 0) {
      visited[curr - strideY] = 1;
      queue[tail++] = curr - strideY;
    }
    if (y + 1 < sy && !visited[curr + strideY] && data[curr + strideY] !== 0) {
      visited[curr + strideY] = 1;
      queue[tail++] = curr + strideY;
    }
  }

  let floating = 0;
  for (let i = 0; i < total; i += 1) {
    if (data[i] !== 0 && !visited[i]) {
      floating += 1;
      if (pruneInPlace) {
        data[i] = 0;
        mat[i] = 0;
      }
    }
  }
  return floating;
}

/**
 * Sculpts an anatomical racial portrait bust reflecting `anatomyProfile` and `emotions[emotionKey]`.
 */
export function sculptRacialExpressionBust(spec, emotionKey = 'calm', irisPresetIndex = 0) {
  const sx = 26;
  const sy = 32;
  const sz = 24;
  const vol = new FaceBustVoxelGrid(sx, sy, sz);

  const morph = spec.bustMorph;
  const anat = spec.anatomyProfile;
  const emo = spec.emotions[emotionKey] || spec.emotions.calm;
  const irisList = anat.irisPresetsHex;
  const irisHex = irisList[Math.abs(irisPresetIndex | 0) % irisList.length];
  const pupilDarkHex = anat.pupilShape === 'luminous_solid' ? blendHex(irisHex, 0xffffff, 0.35) : 0x121318;

  const cx = 13;
  const cz = 11;

  // 1. Grounded stepped stone & trim pedestal at vy = 0..3
  vol.box(cx - 7, 0, cz - 5, cx + 6, 1, cz + 4, 0x4b4f57, 1);
  vol.box(cx - 5, 2, cz - 4, cx + 4, 3, cz + 3, 0x676c75, 1);
  vol.box(cx - 4, 3, cz + 3, cx + 3, 3, cz + 3, morph.trimHex, 1);

  // 2. Collar & shoulders (vy = 4..8) + neck (vy = 9..11)
  const jawHalfW = Math.max(4, Math.min(6, Math.round(4.6 * anat.muzzleAndJawOffset.jawWidthScale)));
  vol.box(cx - jawHalfW - 2, 4, cz - 3, cx + jawHalfW + 1, 7, cz + 3, morph.attireHex, 1);
  vol.box(cx - jawHalfW, 8, cz - 2, cx + jawHalfW - 1, 8, cz + 2, morph.trimHex, 1);
  vol.box(cx - 3, 9, cz - 2, cx + 2, 11, cz + 2, morph.skinShadowHex, 0);

  // 3. Cranium & facial block (vy = 12..23)
  const faceFrontZ = cz + 4;
  const headBackZ = cz - 4;
  vol.box(cx - jawHalfW, 12, headBackZ, cx + jawHalfW - 1, 16, faceFrontZ, morph.skinHex, 0);
  vol.box(cx - 5, 17, headBackZ, cx + 4, 23, faceFrontZ, morph.skinHex, 0);
  // Subtle cheekbone shading & chin bevel
  vol.box(cx - jawHalfW, 12, faceFrontZ, cx - jawHalfW, 13, faceFrontZ, morph.skinShadowHex, 0);
  vol.box(cx + jawHalfW - 1, 12, faceFrontZ, cx + jawHalfW - 1, 13, faceFrontZ, morph.skinShadowHex, 0);

  // Cheek flush tinting from emotion state
  if (emo.cheekFlushIntensity > 0.12) {
    const blushHex = blendHex(morph.skinHex, 0xd45b5b, Math.min(0.65, emo.cheekFlushIntensity));
    vol.box(cx - 4, 15, faceFrontZ, cx - 3, 16, faceFrontZ, blushHex, 0);
    vol.box(cx + 2, 15, faceFrontZ, cx + 3, 16, faceFrontZ, blushHex, 0);
  }

  // 4. Hair cap / stone markings / crown crest
  if (morph.crownStyle === 'stone_markings') {
    vol.box(cx - 4, 23, headBackZ + 1, cx + 3, 24, faceFrontZ - 1, morph.skinHex, 0);
    vol.box(cx - 3, 20, faceFrontZ, cx - 2, 23, faceFrontZ, morph.browHex, 0);
    vol.box(cx + 1, 20, faceFrontZ, cx + 2, 23, faceFrontZ, morph.browHex, 0);
  } else {
    vol.box(cx - 5, 22, headBackZ - 1, cx + 4, 24, faceFrontZ, morph.hairHex, 1);
    vol.box(cx - 5, 13, headBackZ - 1, cx + 4, 22, headBackZ, morph.hairHex, 1);
  }

  if (morph.crownStyle === 'radiant_crest') {
    vol.box(cx - 4, 25, cz - 1, cx + 3, 25, cz, morph.trimHex, 1);
    vol.set(cx - 4, 26, cz, 0xf7d560, 1);
    vol.set(cx - 1, 26, cz, 0xf7d560, 1);
    vol.set(cx, 26, cz, 0xf7d560, 1);
    vol.set(cx + 3, 26, cz, 0xf7d560, 1);
  } else if (morph.crownStyle === 'brow_crest') {
    vol.box(cx - 1, 21, faceFrontZ + 1, cx, 23, faceFrontZ + 1, morph.trimHex, 1);
  }

  // 5. Recessed eye sockets, iris, pupil shape, eyelids & dynamic eyebrows
  const eyeY = 18;
  const leftEyeX0 = cx - 4;
  const rightEyeX0 = cx + 1;
  for (const ex of [leftEyeX0, rightEyeX0]) {
    // Carve 1-voxel recessed socket on front plane
    vol.box(ex, eyeY - 1, faceFrontZ, ex + 2, eyeY + 1, faceFrontZ, 0, 0);
    // Sclera backdrop at faceFrontZ - 1
    vol.box(ex, eyeY - 1, faceFrontZ - 1, ex + 2, eyeY + 1, faceFrontZ - 1, anat.scleraHex, 0);

    // Iris + pupil shape
    if (anat.pupilShape === 'vertical_slit') {
      vol.box(ex, eyeY - 1, faceFrontZ - 1, ex + 2, eyeY + 1, faceFrontZ - 1, irisHex, 0);
      vol.box(ex + 1, eyeY - 1, faceFrontZ - 1, ex + 1, eyeY + 1, faceFrontZ - 1, pupilDarkHex, 0);
    } else if (anat.pupilShape === 'amber_horizontal') {
      vol.box(ex, eyeY, faceFrontZ - 1, ex + 2, eyeY, faceFrontZ - 1, pupilDarkHex, 0);
      vol.box(ex, eyeY + 1, faceFrontZ - 1, ex + 2, eyeY + 1, faceFrontZ - 1, irisHex, 0);
    } else if (anat.pupilShape === 'luminous_solid') {
      vol.box(ex, eyeY - 1, faceFrontZ - 1, ex + 2, eyeY + 1, faceFrontZ - 1, irisHex, 0);
      vol.set(ex + 1, eyeY, faceFrontZ - 1, pupilDarkHex, 0);
    } else {
      vol.box(ex + 1, eyeY - 1, faceFrontZ - 1, ex + 2, eyeY, faceFrontZ - 1, irisHex, 0);
      vol.set(ex + 1, eyeY, faceFrontZ - 1, pupilDarkHex, 0);
    }

    // Dynamic upper/lower eyelids driven by emotion
    if (emo.upperLidOpenRatio < 0.65) {
      vol.box(ex, eyeY + 1, faceFrontZ, ex + 2, eyeY + 1, faceFrontZ, morph.skinShadowHex, 0);
    }
    if (emo.lowerLidSquintRatio > 0.35) {
      vol.box(ex, eyeY - 1, faceFrontZ, ex + 2, eyeY - 1, faceFrontZ, morph.skinShadowHex, 0);
    }
  }

  // Dynamic brow ridge (forward projection + inner lift / pitch tilt)
  const browBaseY = eyeY + 2;
  const innerDeltaY = emo.browPitchDeg < -6 ? -1 : emo.browPitchDeg > 7 ? 1 : 0;
  const browZ = anat.browArchetype.ridgeForwardOffsetM >= 0.018 ? faceFrontZ + 1 : faceFrontZ;
  // Left brow (outer = cx-4, inner = cx-2)
  vol.set(cx - 4, browBaseY, browZ, morph.browHex, 1);
  vol.set(cx - 3, browBaseY, browZ, morph.browHex, 1);
  vol.set(cx - 2, browBaseY + innerDeltaY, browZ, morph.browHex, 1);
  // Right brow (inner = cx+1, outer = cx+3)
  vol.set(cx + 1, browBaseY + innerDeltaY, browZ, morph.browHex, 1);
  vol.set(cx + 2, browBaseY, browZ, morph.browHex, 1);
  vol.set(cx + 3, browBaseY, browZ, morph.browHex, 1);

  // 6. Nose / Muzzle / Tusks / Beard & Dynamic Mouth
  const mouthZ = morph.muzzleStyle === 'draconic_snout' ? faceFrontZ + 3 : morph.muzzleStyle === 'feline_muzzle' ? faceFrontZ + 1 : faceFrontZ;

  if (morph.muzzleStyle === 'draconic_snout') {
    vol.box(cx - 3, 13, faceFrontZ + 1, cx + 2, 17, faceFrontZ + 3, morph.skinHex, 0);
    vol.set(cx - 2, 17, faceFrontZ + 3, morph.skinShadowHex, 0);
    vol.set(cx + 1, 17, faceFrontZ + 3, morph.skinShadowHex, 0);
  } else if (morph.muzzleStyle === 'feline_muzzle') {
    vol.box(cx - 2, 14, faceFrontZ + 1, cx + 1, 16, faceFrontZ + 1, blendHex(morph.skinHex, 0xffffff, 0.22), 0);
    vol.box(cx - 1, 16, faceFrontZ + 1, cx, 16, faceFrontZ + 1, 0x3b2624, 0);
  } else if (morph.muzzleStyle === 'broad_nose' || morph.muzzleStyle === 'prominent_nose') {
    vol.box(cx - 1, 15, faceFrontZ + 1, cx, 17, faceFrontZ + 2, morph.skinShadowHex, 0);
  } else {
    vol.box(cx - 1, 16, faceFrontZ + 1, cx, 17, faceFrontZ + 1, morph.skinShadowHex, 0);
  }

  // Dynamic mouth opening & smile/frown corners
  const cornerDelta = emo.mouthCornerLiftM > 0.006 ? 1 : emo.mouthCornerLiftM < -0.005 ? -1 : 0;
  if (emo.mouthOpenRatio >= 0.22) {
    vol.box(cx - 1, 13, mouthZ, cx, 14, mouthZ, darkenHex(morph.lipHex, 0.45), 0);
  } else {
    vol.box(cx - 1, 14, mouthZ, cx, 14, mouthZ, morph.lipHex, 0);
  }
  vol.set(cx - 2, 14 + cornerDelta, mouthZ, morph.lipHex, 0);
  vol.set(cx + 1, 14 + cornerDelta, mouthZ, morph.lipHex, 0);

  // Tusks / fangs
  if (morph.muzzleStyle === 'orc_tusks') {
    vol.box(cx - 3, 13, faceFrontZ + 1, cx - 3, 15, faceFrontZ + 1, 0xf0ead8, 0);
    vol.box(cx + 2, 13, faceFrontZ + 1, cx + 2, 15, faceFrontZ + 1, 0xf0ead8, 0);
  } else if (morph.muzzleStyle === 'fanged_humanoid') {
    vol.set(cx - 2, 14, faceFrontZ + 1, 0xf5f0e6, 0);
    vol.set(cx + 1, 14, faceFrontZ + 1, 0xf5f0e6, 0);
  }

  // Braided dwarf beard / goatee / whisker tufts
  if (morph.beardStyle === 'full_braided') {
    vol.box(cx - 4, 8, faceFrontZ, cx + 3, 13, faceFrontZ + 1, morph.hairHex, 1);
    vol.box(cx - 3, 6, faceFrontZ + 1, cx - 2, 8, faceFrontZ + 1, morph.hairHex, 1);
    vol.box(cx + 1, 6, faceFrontZ + 1, cx + 2, 8, faceFrontZ + 1, morph.hairHex, 1);
    vol.set(cx - 3, 7, faceFrontZ + 1, morph.trimHex, 1);
    vol.set(cx + 1, 7, faceFrontZ + 1, morph.trimHex, 1);
  } else if (morph.beardStyle === 'trimmed_goatee') {
    vol.box(cx - 2, 10, faceFrontZ, cx + 1, 12, faceFrontZ + 1, morph.hairHex, 1);
  } else if (morph.beardStyle === 'whisker_tufts') {
    vol.box(cx - jawHalfW - 1, 14, faceFrontZ - 1, cx - jawHalfW, 15, faceFrontZ - 1, morph.browHex, 0);
    vol.box(cx + jawHalfW - 1, 14, faceFrontZ - 1, cx + jawHalfW, 15, faceFrontZ - 1, morph.browHex, 0);
  }

  // 7. Ears & Horns modulated by earFoldAngleDeg
  const earDrop = emo.earFoldAngleDeg < -12 ? -1 : emo.earFoldAngleDeg > 10 ? 1 : 0;
  const earL = cx - jawHalfW - 1;
  const earR = cx + jawHalfW;

  if (morph.earStyle === 'long_elven' || morph.earStyle === 'serrated_long') {
    vol.box(earL - 2, 17, cz - 1, earL, 18, cz, morph.skinHex, 0);
    vol.box(earL - 3, 18 + earDrop, cz - 2, earL - 2, 19 + earDrop, cz - 1, morph.skinShadowHex, 0);
    vol.box(earR, 17, cz - 1, earR + 2, 18, cz, morph.skinHex, 0);
    vol.box(earR + 2, 18 + earDrop, cz - 2, earR + 3, 19 + earDrop, cz - 1, morph.skinShadowHex, 0);
  } else if (morph.earStyle === 'half_elven' || morph.earStyle === 'broad_gnomish') {
    vol.box(earL - 1, 17, cz - 1, earL, 19 + earDrop, cz + 1, morph.skinHex, 0);
    vol.box(earR, 17, cz - 1, earR + 1, 19 + earDrop, cz + 1, morph.skinHex, 0);
  } else if (morph.earStyle === 'top_feline') {
    const flatShift = emo.earFoldAngleDeg < -18 ? 1 : 0;
    vol.box(cx - 5 - flatShift, 24, cz, cx - 3, 26 - flatShift, cz + 1, morph.hairHex, 1);
    vol.set(cx - 4, 25 - flatShift, cz + 1, morph.browHex, 0);
    vol.box(cx + 2, 24, cz, cx + 4 + flatShift, 26 - flatShift, cz + 1, morph.hairHex, 1);
    vol.set(cx + 3, 25 - flatShift, cz + 1, morph.browHex, 0);
  } else if (morph.earStyle === 'droop_furred') {
    vol.box(earL - 2, 16 + earDrop, cz - 1, earL, 18, cz + 1, morph.skinShadowHex, 0);
    vol.box(earR, 16 + earDrop, cz - 1, earR + 2, 18, cz + 1, morph.skinShadowHex, 0);
  } else {
    vol.box(earL, 17, cz - 1, earL, 19, cz + 1, morph.skinShadowHex, 0);
    vol.box(earR, 17, cz - 1, earR, 19, cz + 1, morph.skinShadowHex, 0);
  }

  if (morph.hornStyle === 'swept_horns') {
    vol.box(cx - 4, 23, faceFrontZ - 1, cx - 3, 25, faceFrontZ, 0x26222b, 1);
    vol.box(cx - 5, 25, cz - 1, cx - 4, 27, faceFrontZ - 1, 0x1b1820, 1);
    vol.box(cx + 2, 23, faceFrontZ - 1, cx + 3, 25, faceFrontZ, 0x26222b, 1);
    vol.box(cx + 3, 25, cz - 1, cx + 4, 27, faceFrontZ - 1, 0x1b1820, 1);
  } else if (morph.hornStyle === 'draconic_crest') {
    vol.box(cx - 4, 22, headBackZ - 2, cx - 3, 25, headBackZ, morph.browHex, 0);
    vol.box(cx + 2, 22, headBackZ - 2, cx + 3, 25, headBackZ, morph.browHex, 0);
    vol.box(cx - 1, 23, headBackZ - 2, cx, 26, headBackZ, morph.hairHex, 0);
  }

  return vol;
}

export function greedyMeshFaceBustGrid(vol, voxelSizeMeters = FACE_BUST_VOXEL_M) {
  const vs = Number(voxelSizeMeters);
  const ox = -(vol.sx * vs) * 0.5;
  const oy = 0;
  const oz = -(vol.sz * vs) * 0.5;
  const dims = [vol.sx, vol.sy, vol.sz];

  const buckets = FACE_BUST_SHARED_MATERIALS.map((materialKey, bucketIdx) => ({
    materialKey,
    bucketIdx,
    positions: [],
    normals: [],
    colors: [],
    indices: [],
    quadCount: 0,
  }));

  const distinctColors = new Set();
  const coord = [0, 0, 0];
  const nCoord = [0, 0, 0];

  for (let f = 0; f < FACE_AXES.length; f += 1) {
    const face = FACE_AXES[f];
    const dLen = dims[face.d];
    const uLen = dims[face.u];
    const vLen = dims[face.v];
    const maskCol = new Uint32Array(uLen * vLen);
    const maskMat = new Uint8Array(uLen * vLen);

    for (let d = 0; d < dLen; d += 1) {
      maskCol.fill(0);
      maskMat.fill(0);
      let hasFace = false;

      for (let v = 0; v < vLen; v += 1) {
        for (let u = 0; u < uLen; u += 1) {
          coord[face.d] = d;
          coord[face.u] = u;
          coord[face.v] = v;
          const col = vol.get(coord[0], coord[1], coord[2]);
          if (col === 0) continue;

          nCoord[0] = coord[0] + face.nx;
          nCoord[1] = coord[1] + face.ny;
          nCoord[2] = coord[2] + face.nz;
          if (vol.get(nCoord[0], nCoord[1], nCoord[2]) !== 0) continue;

          const idx = v * uLen + u;
          maskCol[idx] = col;
          maskMat[idx] = Math.min(1, vol.getMat(coord[0], coord[1], coord[2]));
          distinctColors.add(col);
          hasFace = true;
        }
      }

      if (!hasFace) continue;
      const planeD = d + face.offset;

      for (let v = 0; v < vLen; v += 1) {
        for (let u = 0; u < uLen; ) {
          const mIdx = v * uLen + u;
          const col = maskCol[mIdx];
          if (col === 0) {
            u += 1;
            continue;
          }
          const matBucket = maskMat[mIdx];
          let w = 1;
          while (u + w < uLen && maskCol[mIdx + w] === col && maskMat[mIdx + w] === matBucket) {
            w += 1;
          }
          let h = 1;
          let canExpand = true;
          while (v + h < vLen && canExpand) {
            const rowOffset = (v + h) * uLen + u;
            for (let k = 0; k < w; k += 1) {
              if (maskCol[rowOffset + k] !== col || maskMat[rowOffset + k] !== matBucket) {
                canExpand = false;
                break;
              }
            }
            if (canExpand) h += 1;
          }

          for (let dv = 0; dv < h; dv += 1) {
            const clearRow = (v + dv) * uLen + u;
            for (let du = 0; du < w; du += 1) {
              maskCol[clearRow + du] = 0;
            }
          }

          const corners = [
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0],
          ];
          corners[0][face.d] = planeD;
          corners[0][face.u] = u;
          corners[0][face.v] = v;

          corners[1][face.d] = planeD;
          corners[1][face.u] = u + w;
          corners[1][face.v] = v;

          corners[2][face.d] = planeD;
          corners[2][face.u] = u + w;
          corners[2][face.v] = v + h;

          corners[3][face.d] = planeD;
          corners[3][face.u] = u;
          corners[3][face.v] = v + h;

          const bucket = buckets[matBucket];
          const baseVert = bucket.positions.length / 3;
          const r = ((col >>> 16) & 0xff) / 255;
          const g = ((col >>> 8) & 0xff) / 255;
          const b = (col & 0xff) / 255;

          for (let c = 0; c < 4; c += 1) {
            bucket.positions.push(
              ox + corners[c][0] * vs,
              oy + corners[c][1] * vs,
              oz + corners[c][2] * vs
            );
            bucket.normals.push(face.nx, face.ny, face.nz);
            bucket.colors.push(r, g, b);
          }

          if (face.flipWinding) {
            bucket.indices.push(baseVert, baseVert + 2, baseVert + 1, baseVert, baseVert + 3, baseVert + 2);
          } else {
            bucket.indices.push(baseVert, baseVert + 1, baseVert + 2, baseVert, baseVert + 2, baseVert + 3);
          }
          bucket.quadCount += 1;
          u += w;
        }
      }
    }
  }

  const subMeshes = [];
  let totalQuads = 0;
  let totalVertices = 0;
  for (const b of buckets) {
    if (b.quadCount === 0) continue;
    const vertexCount = b.positions.length / 3;
    totalQuads += b.quadCount;
    totalVertices += vertexCount;
    subMeshes.push({
      materialKey: b.materialKey,
      quadCount: b.quadCount,
      vertexCount,
      triangleCount: b.indices.length / 3,
      positions: new Float32Array(b.positions),
      normals: new Float32Array(b.normals),
      colors: new Float32Array(b.colors),
      indices: new Uint16Array(b.indices),
    });
  }

  return {
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    subMeshes,
    drawCallCount: subMeshes.length,
    totalQuads,
    totalVertices,
    vertexCount: totalVertices,
    distinctColors: distinctColors.size,
  };
}
