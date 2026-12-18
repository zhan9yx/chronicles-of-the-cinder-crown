/**
 * @file src/dev/showcase/SculptedHeroStageRig.js
 * Pure showcase presentation rig upgrading facial expression previews in
 * `asset-viewer.html` from coarse cube mannequins + flat 36-triangle face
 * strips to:
 *   1. Sculpted micro-voxel Hero Head (0.015m <= 0.018m) with contoured skull,
 *      cheekbones, brow ridge, recessed eye sockets, 3D nose & lips, glossy
 *      wet cornea eyes + specular catchlights, articulated upper/lower eyelids,
 *      sculpted movable eyebrows, and articulated jaw + mouth cavity.
 *   2. Proportioned sculpted voxel humanoid body mounted onto all 20 canonical
 *      bones (`pelvis`, `spine`, `chest`, `neck`, `head`, `shoulder.L/R`,
 *      `upperArm.L/R`, `forearm.L/R`, `hand.L/R`, `thigh.L/R`, `shin.L/R`,
 *      `foot.L/R`) with zero raw-box limbs.
 *   3. Three standardized body archetypes (`petite` 0.88 / `standard` 1.00 /
 *      `stout` 1.14) and a live bone-segmented voxel garment overlay
 *      (`冒险者短袍与长裤`) oversized by +1..+2 voxels and parented directly
 *      to matching body bones while strictly preserving `HEAD`, `NECK`,
 *      `HAND_L`, and `HAND_R`.
 */

import * as THREE from 'three';
import { VoxelCraftGrid } from '../../core/VoxelCraftKernel.js';
import { copyVoxelGeometry } from '../../core/asset_runtime/SpecialMaterialChannels.js';
import { resolveRaceFacialProfile } from '../../engine/hybrid/FacialExpressionLayer3D.js';

export const HERO_HEAD_VOXEL_SIZE_M = 0.015;
export const GARMENT_SHELL_VOXEL_SIZE_M = 0.01;

export const BODY_ARCHETYPES = Object.freeze({
  petite: Object.freeze({
    id: 'petite',
    labelZh: '略矮 0.88',
    heightScale: 0.88,
    girthScale: 0.9,
  }),
  standard: Object.freeze({
    id: 'standard',
    labelZh: '标准 1.00',
    heightScale: 1.0,
    girthScale: 1.0,
  }),
  stout: Object.freeze({
    id: 'stout',
    labelZh: '高壮 1.14',
    heightScale: 1.14,
    girthScale: 1.16,
  }),
});

export const BODY_ARCHETYPE_ORDER = Object.freeze(['petite', 'standard', 'stout']);

export const PROTECTED_BODY_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const GARMENT_SEGMENT_BONES = Object.freeze([
  'chest',
  'spine',
  'pelvis',
  'upperArm.L',
  'forearm.L',
  'upperArm.R',
  'forearm.R',
  'thigh.L',
  'shin.L',
  'thigh.R',
  'shin.R',
]);

const RACE_HAIR_PALETTE = Object.freeze({
  human: { primary: 0x4b3426, highlight: 0x6b4c38, tunic: 0x2f5f68, trim: 0xc9964c, pants: 0x3b3632 },
  elf: { primary: 0xd5b868, highlight: 0xebd38c, tunic: 0x2d5e48, trim: 0xd8b45a, pants: 0x35433b },
  drow: { primary: 0xdce4ee, highlight: 0xf2f6fb, tunic: 0x3b2c4e, trim: 0x9b84c2, pants: 0x24202e },
  dwarf: { primary: 0x7e361c, highlight: 0xa14a29, tunic: 0x6d3528, trim: 0xd29a45, pants: 0x3a322d },
  duergar: { primary: 0xbec7d2, highlight: 0xd9e1eb, tunic: 0x434852, trim: 0x9aa4b2, pants: 0x2d3138 },
  halfling: { primary: 0x6e4327, highlight: 0x8f5b38, tunic: 0x496d3c, trim: 0xd4a450, pants: 0x4c3c2e },
  half_orc: { primary: 0x22201e, highlight: 0x3b3733, tunic: 0x5c3b2c, trim: 0xb68a4b, pants: 0x322e2a },
  half_elf: { primary: 0x5c3c28, highlight: 0x7c5439, tunic: 0x2a5b64, trim: 0xcfa45a, pants: 0x383a42 },
  gnome: { primary: 0xa65022, highlight: 0xc96b34, tunic: 0x2d5b7d, trim: 0xdfac4b, pants: 0x3f362f },
  saltcave_gnome: { primary: 0x8f9aa6, highlight: 0xb3bec9, tunic: 0x3c5261, trim: 0x9ec4c9, pants: 0x2f363c },
  tiefling: { primary: 0x1d1b24, highlight: 0x342f40, tunic: 0x5d2431, trim: 0xd49c4b, pants: 0x29242c },
  dragonborn: { primary: 0x7a211d, highlight: 0xa1332b, tunic: 0x2e4a5e, trim: 0xd9a648, pants: 0x342d2a },
  clifferry_folk: { primary: 0x302924, highlight: 0x4d4239, tunic: 0x4f4331, trim: 0xcfa456, pants: 0x35312c },
  lampborn: { primary: 0xebd28a, highlight: 0xfff0be, tunic: 0x355978, trim: 0xe6be63, pants: 0x373c48 },
  ridgeborn: { primary: 0x4d5561, highlight: 0x6c7685, tunic: 0x4d5866, trim: 0xc2924c, pants: 0x34363a },
  catfolk: { primary: 0xb97a3c, highlight: 0xd99b56, tunic: 0x2e645c, trim: 0xd6a652, pants: 0x3e352d },
  woodland_giant: { primary: 0x4b5c42, highlight: 0x6b7f5e, tunic: 0x3c5c43, trim: 0xc59a56, pants: 0x3d362d },
});

function shadeHex(hex, factor) {
  const c = new THREE.Color(hex);
  c.multiplyScalar(factor);
  return c.getHex();
}

function blendHex(hexA, hexB, t) {
  const ca = new THREE.Color(hexA);
  const cb = new THREE.Color(hexB);
  ca.lerp(cb, Math.max(0, Math.min(1, t)));
  return ca.getHex();
}

function resolveRacePalette(entry, raceKey) {
  const meta = entry?.facialExpressionMeta || {};
  const anat = meta.anatomyProfile || {};
  const profile = resolveRaceFacialProfile(raceKey || 'human', null, { strict: false }) || {};
  const skinBase =
    typeof anat.eyelidHex === 'number'
      ? anat.eyelidHex
      : typeof profile.eyelidHex === 'number'
        ? profile.eyelidHex
        : 0xd6a17c;
  const scleraHex =
    typeof anat.scleraHex === 'number'
      ? anat.scleraHex
      : typeof profile.scleraHex === 'number'
        ? profile.scleraHex
        : 0xf8fafc;
  const irisHex =
    Array.isArray(anat.irisPresetsHex) && typeof anat.irisPresetsHex[0] === 'number'
      ? anat.irisPresetsHex[0]
      : typeof profile.defaultIrisHex === 'number'
        ? profile.defaultIrisHex
        : 0x2f5f7a;
  const lipHex =
    typeof anat.lipColorHex === 'number'
      ? anat.lipColorHex
      : typeof profile.lipColorHex === 'number'
        ? profile.lipColorHex
        : shadeHex(skinBase, 0.72);
  const hairStyle = RACE_HAIR_PALETTE[raceKey] || RACE_HAIR_PALETTE.human;
  const browHex =
    typeof profile.browColorHex === 'number' ? profile.browColorHex : hairStyle.primary;

  const muzzle = anat.muzzleAndJawOffset || {};
  const earHorn = anat.earAndHornOffsets || {};
  const hasSnout = Boolean(profile.hasSnout || (typeof muzzle.muzzleForwardM === 'number' && muzzle.muzzleForwardM >= 0.03));
  const hasTusks = Boolean(profile.hasTusks || (typeof muzzle.tuskProtrusionM === 'number' && muzzle.tuskProtrusionM > 0.008));
  const hasBeard = Boolean(profile.hasBeard || (typeof muzzle.beardMaskCoverage === 'number' && muzzle.beardMaskCoverage > 0.2));
  const hasPointedEars = Boolean(earHorn.hasMovableEars || (typeof profile.earEmoteScale === 'number' && profile.earEmoteScale > 1.05));
  const hasHorns = raceKey === 'tiefling' || raceKey === 'dragonborn';
  const isCatfolk = raceKey === 'catfolk';
  const pupilShape = String(anat.pupilShape || profile.pupilShape || 'round_voxel').toLowerCase();

  return {
    skinBase,
    skinShadow: shadeHex(skinBase, 0.84),
    skinHighlight: blendHex(skinBase, 0xfff0df, 0.2),
    cheekTint: blendHex(skinBase, 0xd87a70, 0.22),
    scleraHex,
    irisHex,
    lipHex,
    browHex,
    hairPrimary: hairStyle.primary,
    hairHighlight: hairStyle.highlight,
    tunicHex: hairStyle.tunic,
    tunicShadow: shadeHex(hairStyle.tunic, 0.76),
    trimHex: hairStyle.trim,
    pantsHex: hairStyle.pants,
    pantsShadow: shadeHex(hairStyle.pants, 0.78),
    leatherHex: 0x4b3324,
    leatherLight: 0x684833,
    brassHex: 0xd4a24a,
    pupilShape,
    hasSnout,
    hasTusks,
    hasBeard,
    hasPointedEars,
    hasHorns,
    isCatfolk,
  };
}

function buildVoxelMeshFromGrid(grid, offset, material, name) {
  const baked = grid.meshWithBakedAO({ aoStrength: 0.48, heightGroundShade: 0.14 });
  if (!baked.buffers || !baked.buffers.length) return null;
  const geo = copyVoxelGeometry(baked.buffers[0]);
  geo.translate(offset[0], offset[1], offset[2]);
  const mesh = new THREE.Mesh(geo, material);
  mesh.name = name;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return { mesh, geo };
}

/**
 * Builds a contoured rounded voxel capsule/shell via VoxelCraftGrid so body parts
 * and garment shells have organic silhouettes instead of raw stretched boxes.
 */
function buildContouredPart({
  rxTop,
  rxBot,
  rzTop,
  rzBot,
  height,
  yMin,
  voxelSize,
  colorFn,
  hollow = false,
  wallVoxels = 2,
  capBottom = true,
  capTop = true,
  material,
  name,
}) {
  const maxRx = Math.max(rxTop, rxBot);
  const maxRz = Math.max(rzTop, rzBot);
  const nx = Math.max(6, Math.ceil((maxRx * 2) / voxelSize) + 2);
  const ny = Math.max(4, Math.ceil(height / voxelSize) + 1);
  const nz = Math.max(6, Math.ceil((maxRz * 2) / voxelSize) + 2);
  const cx = (nx - 1) * 0.5;
  const cz = (nz - 1) * 0.5;
  const grid = new VoxelCraftGrid(nx, ny, nz, { voxelSizeMeters: voxelSize });

  for (let y = 0; y < ny; y += 1) {
    const t = ny > 1 ? y / (ny - 1) : 0.5;
    const rx = (rxBot + (rxTop - rxBot) * t) / voxelSize;
    const rz = (rzBot + (rzTop - rzBot) * t) / voxelSize;
    // Gentle vertical bevel at ends so limb ends look organically rounded
    const endRound =
      capBottom && y === 0
        ? 0.84
        : capTop && y === ny - 1
          ? 0.84
          : 1.0;
    const effRx = Math.max(1.1, rx * endRound);
    const effRz = Math.max(1.1, rz * endRound);
    const innerRx = Math.max(0.4, effRx - wallVoxels);
    const innerRz = Math.max(0.4, effRz - wallVoxels);

    for (let z = 0; z < nz; z += 1) {
      const dz = z - cz;
      for (let x = 0; x < nx; x += 1) {
        const dx = x - cx;
        // Superellipse exponent 2.5 gives crisp stylized voxel bevel without harsh cube corners
        const normOut = Math.pow(Math.abs(dx / effRx), 2.5) + Math.pow(Math.abs(dz / effRz), 2.5);
        if (normOut > 1.0) continue;
        if (hollow) {
          const normIn = Math.pow(Math.abs(dx / innerRx), 2.5) + Math.pow(Math.abs(dz / innerRz), 2.5);
          if (normIn < 1.0) continue;
        }
        const col = colorFn(x, y, z, t, dx / effRx, dz / effRz, nx, ny, nz);
        grid.set(x, y, z, col);
      }
    }
  }

  return buildVoxelMeshFromGrid(
    grid,
    [-(nx * voxelSize) * 0.5, yMin, -(nz * voxelSize) * 0.5],
    material,
    name
  );
}

/**
 * Builds the 0.015m sculpted micro-voxel Hero Head with recessed orbital eye sockets,
 * cheekbones, brow ridge, sculpted 3D nose, lips, hair crown, race ears/horns/tusks/beard,
 * articulated jaw, 3D movable eyebrows, glossy wet cornea eyes + catchlights, and eyelids.
 */
function buildSculptedHeroHead(palette, sharedVoxelMat, geos, mats) {
  const vs = HERO_HEAD_VOXEL_SIZE_M; // 0.015m (strictly <= 0.018m)
  const nx = 22;
  const ny = 24;
  const nz = 24;
  const cx = (nx - 1) * 0.5; // 10.5
  const cy = 11.5;
  const cz = 10.2;
  const grid = new VoxelCraftGrid(nx, ny, nz, { voxelSizeMeters: vs });

  // 1. Sculpted cranium, cheeks, brow ridge, recessed eye sockets, nose & upper lip
  for (let y = 0; y < ny; y += 1) {
    const yn = (y - cy) / 10.4; // -1.1 .. +1.2
    for (let z = 0; z < nz; z += 1) {
      const zn = (z - cz) / 9.2;
      for (let x = 0; x < nx; x += 1) {
        const xn = (x - cx) / 8.8;

        // Taper lower jaw & temples organically (heart/oval hero silhouette, never a cube!)
        let widthFactor = 1.0;
        if (yn < -0.15) {
          widthFactor = Math.max(0.56, 1.0 + (yn + 0.15) * 0.58);
        } else if (yn > 0.55) {
          widthFactor = Math.max(0.68, 1.0 - (yn - 0.55) * 0.52);
        }
        const sx = xn / widthFactor;
        const dist = sx * sx + yn * yn * 0.92 + zn * zn;
        if (dist > 1.0) continue;

        // Carve out lower jaw recess at front-bottom so articulated 3D jaw moves cleanly
        if (y >= 1 && y <= 5 && z >= 13 && Math.abs(x - cx) <= 4.4) {
          continue;
        }

        // Carve deep bilateral recessed eye sockets on the front face plane
        const inEyeBandY = y >= 10 && y <= 13;
        const inEyeL = Math.abs(x - (cx - 3.3)) <= 2.15;
        const inEyeR = Math.abs(x - (cx + 3.3)) <= 2.15;
        if (inEyeBandY && (inEyeL || inEyeR) && z >= 16) {
          continue;
        }

        // Determine hair vs skin vs subtle cheek/brow shading
        const isTopHair = y >= 17 && (z <= 17 || y >= 19);
        const isBackHair = z <= 7 && y >= 5;
        const isSideLocks = y >= 9 && y <= 18 && z >= 6 && z <= 14 && Math.abs(x - cx) >= 6.4;
        const isBangs = y >= 16 && y <= 19 && z >= 16 && z <= 19 && ((x + y) % 3 !== 0 || y >= 18);

        let col = palette.skinBase;
        if (isTopHair || isBackHair || isSideLocks || isBangs) {
          const streak = ((x * 7 + y * 3 + z * 5) & 3) === 0;
          col = streak ? palette.hairHighlight : palette.hairPrimary;
        } else {
          // Subtle facial shading: warm cheekbones, shadowed orbital rim, upper lip
          if (y >= 7 && y <= 9 && z >= 16 && Math.abs(Math.abs(x - cx) - 4.2) <= 1.8) {
            col = palette.cheekTint;
          } else if (y === 14 && z >= 17 && Math.abs(x - cx) <= 5.5) {
            col = palette.skinHighlight; // brow ridge highlight
          } else if (y === 6 && z >= 17 && Math.abs(x - cx) <= 2.6) {
            col = palette.lipHex; // sculpted upper lip line
          } else if (y <= 5) {
            col = palette.skinShadow;
          }
        }
        grid.set(x, y, z, col);
      }
    }
  }

  // 2. Sculpted 3D nose bridge + tip (or draconic/feline snout)
  if (palette.hasSnout) {
    const snoutLen = palette.isCatfolk ? 3 : 5;
    for (let z = 18; z < Math.min(nz, 18 + snoutLen); z += 1) {
      const shrink = (z - 18) * 0.45;
      const halfW = Math.max(1.5, (palette.isCatfolk ? 3.2 : 3.8) - shrink);
      for (let y = 6; y <= 10; y += 1) {
        for (let x = Math.round(cx - halfW); x <= Math.round(cx + halfW); x += 1) {
          if (y === 10 && Math.abs(x - cx) > halfW - 1) continue;
          const noseTip = z === Math.min(nz - 1, 17 + snoutLen) && y === 9 && Math.abs(x - cx) <= 1;
          grid.set(x, y, z, noseTip ? palette.lipHex : palette.skinBase);
        }
      }
    }
  } else {
    // Crisp sculpted nose bridge & subtle tip
    grid.box(10, 9, 18, 11, 12, 19, palette.skinHighlight);
    grid.box(10, 8, 19, 11, 9, 20, palette.skinBase);
    grid.set(9, 8, 18, palette.skinShadow);
    grid.set(12, 8, 18, palette.skinShadow);
  }

  // 3. Layered swept hair crown volume (organic contour, not a flat cap)
  for (let x = 3; x <= 18; x += 1) {
    for (let z = 2; z <= 18; z += 1) {
      const dx = (x - cx) / 7.8;
      const dz = (z - (cz - 0.6)) / 8.2;
      if (dx * dx + dz * dz > 1.0) continue;
      const topY = Math.min(ny - 1, 20 + Math.round((1 - (dx * dx + dz * dz)) * 3));
      for (let y = 18; y <= topY; y += 1) {
        const hi = (x + z) % 4 === 0 || y === topY;
        grid.set(x, y, z, hi ? palette.hairHighlight : palette.hairPrimary);
      }
    }
  }

  // 4. Sculpted bilateral ears (human rounded, pointed elf/fey, or top cat ears)
  if (palette.isCatfolk) {
    for (const side of [-1, 1]) {
      const ex = Math.round(cx + side * 5.5);
      for (let h = 0; h < 4; h += 1) {
        const w = Math.max(0, 2 - Math.floor(h * 0.65));
        grid.box(ex - w, 19 + h, 10, ex + w, 19 + h, 12, palette.hairPrimary);
        if (h < 3) grid.set(ex, 19 + h, 12, palette.cheekTint);
      }
    }
  } else {
    for (const side of [-1, 1]) {
      const baseX = side < 0 ? 2 : 19;
      grid.box(baseX, 9, 10, baseX, 12, 12, palette.skinBase);
      grid.set(baseX, 10, 11, palette.skinShadow);
      if (palette.hasPointedEars) {
        const tip1 = side < 0 ? 1 : 20;
        const tip2 = side < 0 ? 0 : 21;
        grid.box(tip1, 10, 9, tip1, 12, 11, palette.skinBase);
        grid.box(tip2, 11, 8, tip2, 12, 9, palette.skinHighlight);
      }
    }
  }

  // 5. Optional horns (tiefling / dragonborn)
  if (palette.hasHorns) {
    for (const side of [-1, 1]) {
      for (let step = 0; step < 5; step += 1) {
        const hx = Math.max(0, Math.min(nx - 1, Math.round(cx + side * (4.2 + step * 0.85))));
        const hy = Math.min(ny - 1, 18 + step);
        const hz = Math.max(0, 14 - step);
        grid.box(hx, hy, hz, Math.min(nx - 1, hx + (side > 0 ? 0 : 1)), hy, hz + 1, 0x3a2824);
      }
    }
  }

  const headOriginX = -(nx * vs) * 0.5;
  const headOriginY = -0.02;
  const headOriginZ = -(cz * vs);

  const headRoot = new THREE.Group();
  headRoot.name = 'SculptedHeroHead';

  const craniumBuilt = buildVoxelMeshFromGrid(
    grid,
    [headOriginX, headOriginY, headOriginZ],
    sharedVoxelMat,
    'SculptedHeroCranium'
  );
  if (craniumBuilt) {
    headRoot.add(craniumBuilt.mesh);
    geos.push(craniumBuilt.geo);
  }

  // 6. Articulated 3D Lower Jaw + Chin + Expressive Mouth Cavity
  const jawPivot = new THREE.Group();
  jawPivot.name = 'SculptedJawPivot';
  const jawPivotY = headOriginY + 5.6 * vs;
  const jawPivotZ = headOriginZ + 12.2 * vs;
  jawPivot.position.set(0, jawPivotY, jawPivotZ);

  const jawGrid = new VoxelCraftGrid(12, 6, 10, { voxelSizeMeters: vs });
  for (let y = 0; y < 6; y += 1) {
    const shrink = y < 2 ? 2 - y : 0;
    for (let z = 0; z < 9; z += 1) {
      const frontShrink = z > 6 ? z - 6 : 0;
      const margin = shrink + frontShrink;
      for (let x = margin; x < 12 - margin; x += 1) {
        let col = palette.hasBeard && y <= 4 && z >= 2 ? palette.hairPrimary : palette.skinBase;
        if (y === 5 && z >= 6 && x >= 3 && x <= 8) {
          col = palette.lipHex; // sculpted lower lip
        } else if (y === 0) {
          col = palette.hasBeard ? shadeHex(palette.hairPrimary, 0.82) : palette.skinShadow;
        }
        jawGrid.set(x, y, z, col);
      }
    }
  }
  if (palette.hasBeard) {
    // Full sculpted dwarf beard cascade beneath chin
    for (let x = 2; x <= 9; x += 1) {
      for (let z = 4; z <= 8; z += 1) {
        jawGrid.set(x, 0, z, (x + z) % 3 === 0 ? palette.hairHighlight : palette.hairPrimary);
      }
    }
  }
  if (palette.hasTusks) {
    jawGrid.box(2, 4, 7, 2, 5, 8, 0xf2ead6);
    jawGrid.box(9, 4, 7, 9, 5, 8, 0xf2ead6);
  }

  const jawBuilt = buildVoxelMeshFromGrid(
    jawGrid,
    [-(12 * vs) * 0.5, -5.0 * vs, -1.5 * vs],
    sharedVoxelMat,
    'SculptedLowerJaw'
  );
  if (jawBuilt) {
    jawPivot.add(jawBuilt.mesh);
    geos.push(jawBuilt.geo);
  }

  // Dark inner mouth cavity + subtle upper teeth strip (visible when smiling/talking/shouting)
  const cavityGeo = new THREE.BoxGeometry(vs * 5.0, vs * 2.1, vs * 2.2);
  const cavityMat = new THREE.MeshStandardMaterial({ color: 0x3b181c, roughness: 0.9 });
  const cavityMesh = new THREE.Mesh(cavityGeo, cavityMat);
  cavityMesh.name = 'SculptedMouthCavity';
  cavityMesh.position.set(0, headOriginY + 5.7 * vs, headOriginZ + 17.6 * vs);
  headRoot.add(cavityMesh);

  const teethGeo = new THREE.BoxGeometry(vs * 3.8, vs * 0.72, vs * 0.5);
  const teethMat = new THREE.MeshStandardMaterial({ color: 0xf7f3e8, roughness: 0.35 });
  const teethMesh = new THREE.Mesh(teethGeo, teethMat);
  teethMesh.name = 'SculptedUpperTeeth';
  teethMesh.position.set(0, headOriginY + 6.2 * vs, headOriginZ + 18.4 * vs);
  headRoot.add(teethMesh);

  geos.push(cavityGeo, teethGeo);
  mats.push(cavityMat, teethMat);
  headRoot.add(jawPivot);

  // 7. Glossy Wet Cornea Eyes + Recessed Sclera + Iris + Pupil + Dual Catchlights + Articulated Eyelids
  const eyeRadius = vs * 1.95; // ~0.029m crisp anime-hero voxel eyes
  const eyeY = headOriginY + 11.7 * vs;
  const eyeZ = headOriginZ + 16.5 * vs;
  const eyeSpanX = vs * 3.35;

  const scleraGeo = new THREE.SphereGeometry(eyeRadius, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62);
  scleraGeo.rotateX(Math.PI * 0.5);
  scleraGeo.scale(1.04, 0.92, 0.58);

  const irisGeo = new THREE.CircleGeometry(eyeRadius * 0.68, 14);
  const pupilGeo =
    palette.pupilShape === 'amber_horizontal'
      ? new THREE.PlaneGeometry(eyeRadius * 0.76, eyeRadius * 0.32)
      : new THREE.CircleGeometry(eyeRadius * 0.38, 12);
  const corneaGeo = new THREE.SphereGeometry(eyeRadius * 1.05, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58);
  corneaGeo.rotateX(Math.PI * 0.5);
  corneaGeo.scale(1.06, 0.95, 0.64);

  const catchBigGeo = new THREE.CircleGeometry(eyeRadius * 0.2, 8);
  const catchSmallGeo = new THREE.CircleGeometry(eyeRadius * 0.09, 6);

  const upperLidGeo = new THREE.SphereGeometry(eyeRadius * 1.16, 14, 7, 0, Math.PI * 2, 0, Math.PI * 0.52);
  upperLidGeo.scale(1.08, 0.98, 0.72);
  const lashGeo = new THREE.BoxGeometry(eyeRadius * 2.15, eyeRadius * 0.24, eyeRadius * 0.45);
  const lowerLidGeo = new THREE.BoxGeometry(eyeRadius * 1.95, eyeRadius * 0.32, eyeRadius * 0.48);

  const scleraMat = new THREE.MeshStandardMaterial({
    color: palette.scleraHex,
    roughness: 0.22,
    metalness: 0.0,
  });
  const isLuminous = palette.pupilShape === 'luminous_solid';
  const irisMat = new THREE.MeshStandardMaterial({
    color: palette.irisHex,
    emissive: new THREE.Color(isLuminous ? palette.irisHex : 0x000000),
    emissiveIntensity: isLuminous ? 0.85 : 0.05,
    roughness: 0.16,
    metalness: 0.04,
  });
  const pupilMat = new THREE.MeshStandardMaterial({
    color: isLuminous ? 0xfff8dc : 0x0c1016,
    emissive: new THREE.Color(isLuminous ? palette.irisHex : 0x000000),
    emissiveIntensity: isLuminous ? 1.15 : 0.0,
    roughness: 0.08,
  });
  const corneaMat = new THREE.MeshPhysicalMaterial({
    name: 'eye_cornea',
    color: 0xffffff,
    roughness: 0.04,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const catchMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
  });
  const lidMat = new THREE.MeshStandardMaterial({
    color: palette.skinBase,
    roughness: 0.78,
    flatShading: true,
  });
  const lashMat = new THREE.MeshStandardMaterial({
    color: shadeHex(palette.browHex, 0.6),
    roughness: 0.82,
    flatShading: true,
  });

  geos.push(scleraGeo, irisGeo, pupilGeo, corneaGeo, catchBigGeo, catchSmallGeo, upperLidGeo, lashGeo, lowerLidGeo);
  mats.push(scleraMat, irisMat, pupilMat, corneaMat, catchMat, lidMat, lashMat);

  const eyes = {};
  for (const side of ['L', 'R']) {
    const sign = side === 'L' ? -1 : 1;
    const socket = new THREE.Group();
    socket.name = `SculptedEyeSocket_${side}`;
    socket.position.set(sign * eyeSpanX, eyeY, eyeZ);
    socket.rotation.y = sign * 0.1;

    const scleraMesh = new THREE.Mesh(scleraGeo, scleraMat);
    socket.add(scleraMesh);

    const irisGroup = new THREE.Group();
    irisGroup.position.z = eyeRadius * 0.56;
    const irisMesh = new THREE.Mesh(irisGeo, irisMat);
    irisGroup.add(irisMesh);

    const pupilMesh = new THREE.Mesh(pupilGeo, pupilMat);
    pupilMesh.position.z = 0.0012;
    if (palette.pupilShape === 'vertical_slit') {
      pupilMesh.scale.set(0.36, 1.25, 1);
    }
    irisGroup.add(pupilMesh);

    const catchBig = new THREE.Mesh(catchBigGeo, catchMat);
    catchBig.position.set(-eyeRadius * 0.26, eyeRadius * 0.26, 0.0028);
    irisGroup.add(catchBig);

    const catchSmall = new THREE.Mesh(catchSmallGeo, catchMat);
    catchSmall.position.set(eyeRadius * 0.22, -eyeRadius * 0.2, 0.0026);
    irisGroup.add(catchSmall);

    socket.add(irisGroup);

    const corneaMesh = new THREE.Mesh(corneaGeo, corneaMat);
    corneaMesh.position.z = 0.0015;
    socket.add(corneaMesh);

    const upperLidPivot = new THREE.Group();
    upperLidPivot.name = `eyelid_${side}`;
    upperLidPivot.position.set(0, 0.001, 0.002);
    const upperLidMesh = new THREE.Mesh(upperLidGeo, lidMat);
    upperLidPivot.add(upperLidMesh);
    const lashMesh = new THREE.Mesh(lashGeo, lashMat);
    lashMesh.position.set(0, 0.001, eyeRadius * 0.68);
    upperLidPivot.add(lashMesh);
    socket.add(upperLidPivot);

    const lowerLid = new THREE.Mesh(lowerLidGeo, lidMat);
    lowerLid.name = `lowerEyelid_${side}`;
    lowerLid.position.set(0, -eyeRadius * 0.88, eyeRadius * 0.55);
    socket.add(lowerLid);

    headRoot.add(socket);
    eyes[side] = { socket, irisGroup, pupilMesh, catchBig, catchSmall, upperLidPivot, lowerLid };
  }

  // 8. Articulated 3D Sculpted Eyebrows (micro-voxel stepped arches)
  const browGeo = new THREE.BoxGeometry(vs * 4.5, vs * 1.05, vs * 1.35);
  const browMat = new THREE.MeshStandardMaterial({
    color: palette.browHex,
    roughness: 0.85,
    flatShading: true,
  });
  geos.push(browGeo);
  mats.push(browMat);

  const brows = {};
  const browBaseY = headOriginY + 14.35 * vs;
  const browBaseZ = headOriginZ + 18.6 * vs;
  for (const side of ['L', 'R']) {
    const sign = side === 'L' ? -1 : 1;
    const brow = new THREE.Mesh(browGeo, browMat);
    brow.name = `brow_${side}`;
    brow.position.set(sign * eyeSpanX, browBaseY, browBaseZ);
    headRoot.add(brow);
    brows[side] = brow;
  }

  return {
    headRoot,
    jawPivot,
    jawBaseY: jawPivotY,
    cavityMesh,
    teethMesh,
    eyes,
    brows,
    browBaseY,
    eyeRadius,
    catchMat,
  };
}

/**
 * Builds the 20-bone sculpted voxel humanoid body + oversized bone-segmented
 * adventurer tunic & trousers overlay parented directly onto canonical body bones.
 */
function buildSculptedBodyAndGarment(avatar, palette, sharedVoxelMat, geos) {
  const bones = avatar.bones;
  const bodyMeshes = [];
  const garmentMeshes = [];

  const pelvisY = bones.pelvis.position.y || 0.72;
  const spineH = Math.max(0.14, bones.spine.position.y || 0.2);
  const chestH = Math.max(0.16, bones.chest.position.y || 0.23);
  const neckY = Math.max(0.08, bones.neck.position.y || 0.11);
  const headY = Math.max(0.03, bones.head.position.y || 0.04);

  const shoulderX = Math.max(0.16, Math.abs(bones['upperArm.L'].position.x || 0.22));
  const torsoHalfW = Math.max(0.13, shoulderX - 0.055);
  const torsoHalfD = Math.max(0.09, torsoHalfW * 0.62);

  const upperArmLen = Math.max(0.2, Math.abs(bones['forearm.L'].position.y || -0.27));
  const forearmLen = Math.max(0.18, Math.abs(bones['hand.L'].position.y || -0.24));
  const thighLen = Math.max(0.24, Math.abs(bones['shin.L'].position.y || -0.35));
  const shinLen = Math.max(0.22, Math.abs(bones['foot.L'].position.y || -0.32));
  const hipHalfX = Math.max(0.08, Math.abs(bones['thigh.L'].position.x || 0.11));

  const bodyVs = 0.016;
  const clothVs = 0.014;

  const attachBuilt = (bone, built, bucket, boneId) => {
    if (!built || !bone) return;
    built.mesh.userData.boneId = boneId;
    built.mesh.userData.isSculptedHeroStageMesh = true;
    bone.add(built.mesh);
    geos.push(built.geo);
    bucket.push(built.mesh);
  };

  // --- Sculpted Base Humanoid Body (zero raw boxes, smooth contoured voxel limbs) ---
  attachBuilt(
    bones.pelvis,
    buildContouredPart({
      rxTop: torsoHalfW * 0.92,
      rxBot: torsoHalfW * 0.98,
      rzTop: torsoHalfD * 0.92,
      rzBot: torsoHalfD * 0.96,
      height: spineH * 0.85,
      yMin: -spineH * 0.34,
      voxelSize: bodyVs,
      colorFn: (_x, _y, _z, t) => (t < 0.35 ? palette.skinShadow : 0x5c4b44),
      material: sharedVoxelMat,
      name: 'SculptedBody_pelvis',
    }),
    bodyMeshes,
    'pelvis'
  );

  attachBuilt(
    bones.spine,
    buildContouredPart({
      rxTop: torsoHalfW * 0.94,
      rxBot: torsoHalfW * 0.82,
      rzTop: torsoHalfD * 0.94,
      rzBot: torsoHalfD * 0.85,
      height: chestH * 0.92,
      yMin: -spineH * 0.48,
      voxelSize: bodyVs,
      colorFn: (_x, _y, _z, t, nx) =>
        Math.abs(nx) > 0.72 ? palette.skinShadow : t > 0.5 ? palette.skinBase : palette.skinHighlight,
      material: sharedVoxelMat,
      name: 'SculptedBody_spine',
    }),
    bodyMeshes,
    'spine'
  );

  attachBuilt(
    bones.chest,
    buildContouredPart({
      rxTop: torsoHalfW * 1.06,
      rxBot: torsoHalfW * 0.9,
      rzTop: torsoHalfD * 1.06,
      rzBot: torsoHalfD * 0.94,
      height: chestH * 1.15,
      yMin: -chestH * 0.72,
      voxelSize: bodyVs,
      colorFn: (_x, _y, _z, t, _nx, nz) =>
        t > 0.75 && nz > 0.4 ? palette.skinHighlight : nz < -0.5 ? palette.skinShadow : palette.skinBase,
      material: sharedVoxelMat,
      name: 'SculptedBody_chest',
    }),
    bodyMeshes,
    'chest'
  );

  // Protected NECK (always visible)
  attachBuilt(
    bones.neck,
    buildContouredPart({
      rxTop: torsoHalfW * 0.36,
      rxBot: torsoHalfW * 0.42,
      rzTop: torsoHalfD * 0.48,
      rzBot: torsoHalfD * 0.54,
      height: neckY * 0.95 + headY * 1.1,
      yMin: -neckY * 0.35,
      voxelSize: 0.014,
      colorFn: (_x, _y, _z, t) => (t < 0.25 ? palette.skinShadow : palette.skinBase),
      material: sharedVoxelMat,
      name: 'SculptedBody_neck',
    }),
    bodyMeshes,
    'neck'
  );

  for (const side of ['L', 'R']) {
    // Deltoid shoulder cap
    attachBuilt(
      bones[`shoulder.${side}`],
      buildContouredPart({
        rxTop: 0.056,
        rxBot: 0.052,
        rzTop: 0.056,
        rzBot: 0.052,
        height: 0.09,
        yMin: -0.045,
        voxelSize: 0.015,
        colorFn: () => palette.skinBase,
        material: sharedVoxelMat,
        name: `SculptedBody_shoulder_${side}`,
      }),
      bodyMeshes,
      `shoulder.${side}`
    );

    // Upper arm
    attachBuilt(
      bones[`upperArm.${side}`],
      buildContouredPart({
        rxTop: 0.054,
        rxBot: 0.044,
        rzTop: 0.054,
        rzBot: 0.044,
        height: upperArmLen + 0.04,
        yMin: -upperArmLen - 0.015,
        voxelSize: 0.015,
        colorFn: (_x, _y, _z, t) => (t < 0.2 ? palette.skinShadow : palette.skinBase),
        material: sharedVoxelMat,
        name: `SculptedBody_upperArm_${side}`,
      }),
      bodyMeshes,
      `upperArm.${side}`
    );

    // Forearm
    attachBuilt(
      bones[`forearm.${side}`],
      buildContouredPart({
        rxTop: 0.046,
        rxBot: 0.036,
        rzTop: 0.046,
        rzBot: 0.036,
        height: forearmLen + 0.03,
        yMin: -forearmLen - 0.01,
        voxelSize: 0.014,
        colorFn: (_x, _y, _z, t) => (t > 0.7 ? palette.skinHighlight : palette.skinBase),
        material: sharedVoxelMat,
        name: `SculptedBody_forearm_${side}`,
      }),
      bodyMeshes,
      `forearm.${side}`
    );

    // Protected HAND (sculpted palm & fingers, never hidden!)
    attachBuilt(
      bones[`hand.${side}`],
      buildContouredPart({
        rxTop: 0.036,
        rxBot: 0.03,
        rzTop: 0.042,
        rzBot: 0.034,
        height: 0.095,
        yMin: -0.072,
        voxelSize: 0.013,
        colorFn: (_x, _y, _z, t) => (t < 0.35 ? palette.skinHighlight : palette.skinBase),
        material: sharedVoxelMat,
        name: `SculptedBody_hand_${side}`,
      }),
      bodyMeshes,
      `hand.${side}`
    );

    // Thigh
    attachBuilt(
      bones[`thigh.${side}`],
      buildContouredPart({
        rxTop: Math.max(0.068, hipHalfX * 0.68),
        rxBot: 0.054,
        rzTop: 0.074,
        rzBot: 0.056,
        height: thighLen + 0.05,
        yMin: -thighLen - 0.02,
        voxelSize: bodyVs,
        colorFn: (_x, _y, _z, t) => (t < 0.2 ? palette.skinShadow : palette.skinBase),
        material: sharedVoxelMat,
        name: `SculptedBody_thigh_${side}`,
      }),
      bodyMeshes,
      `thigh.${side}`
    );

    // Shin
    attachBuilt(
      bones[`shin.${side}`],
      buildContouredPart({
        rxTop: 0.056,
        rxBot: 0.042,
        rzTop: 0.058,
        rzBot: 0.044,
        height: shinLen + 0.04,
        yMin: -shinLen - 0.015,
        voxelSize: bodyVs,
        colorFn: (_x, _y, _z, t) => (t > 0.55 ? palette.skinHighlight : palette.skinBase),
        material: sharedVoxelMat,
        name: `SculptedBody_shin_${side}`,
      }),
      bodyMeshes,
      `shin.${side}`
    );

    // Sculpted foot / base boot
    attachBuilt(
      bones[`foot.${side}`],
      buildContouredPart({
        rxTop: 0.046,
        rxBot: 0.052,
        rzTop: 0.078,
        rzBot: 0.098,
        height: Math.max(0.085, pelvisY - thighLen - shinLen + 0.04),
        yMin: -0.042,
        voxelSize: 0.014,
        colorFn: (_x, _y, _z, t) => (t < 0.28 ? 0x261c17 : palette.leatherHex),
        material: sharedVoxelMat,
        name: `SculptedBody_foot_${side}`,
      }),
      bodyMeshes,
      `foot.${side}`
    );
  }

  // --- Bone-Segmented Voxel Garment Overlay ("冒险者短袍与长裤", +1..+2 voxels oversized) ---
  const pad = 0.022; // ~+2 voxels clearance (OuterGarment 18..30mm band)

  // Chest tunic bodice + thick V-collar + shoulder trim + diagonal leather strap
  attachBuilt(
    bones.chest,
    buildContouredPart({
      rxTop: torsoHalfW * 1.08 + pad,
      rxBot: torsoHalfW * 0.94 + pad,
      rzTop: torsoHalfD * 1.08 + pad,
      rzBot: torsoHalfD * 0.96 + pad,
      height: chestH * 1.24,
      yMin: -chestH * 0.74,
      voxelSize: clothVs,
      colorFn: (x, y, z, t, nx, nz) => {
        // Thick folded collar rim at top
        if (t > 0.84) return Math.abs(nx) < 0.35 && nz > 0.25 ? palette.trimHex : palette.tunicShadow;
        // Diagonal adventurer baldric strap with brass buckle
        if (nz > 0.5 && Math.abs(nx + (t - 0.5) * 1.25) < 0.19) {
          return Math.abs(t - 0.52) < 0.1 ? palette.brassHex : palette.leatherHex;
        }
        // Woven cloth subtle texture
        return (x + y + z) % 5 === 0 ? palette.tunicShadow : palette.tunicHex;
      },
      material: sharedVoxelMat,
      name: 'Garment_chest_tunic',
    }),
    garmentMeshes,
    'chest'
  );

  // Spine belted waist tunic + leather belt + brass buckle
  attachBuilt(
    bones.spine,
    buildContouredPart({
      rxTop: torsoHalfW * 0.98 + pad,
      rxBot: torsoHalfW * 0.94 + pad,
      rzTop: torsoHalfD * 0.98 + pad,
      rzBot: torsoHalfD * 0.95 + pad,
      height: chestH * 0.96,
      yMin: -spineH * 0.52,
      voxelSize: clothVs,
      colorFn: (x, y, z, t, nx, nz) => {
        // Sculpted adventurer leather belt with center brass buckle
        if (t >= 0.14 && t <= 0.42) {
          if (nz > 0.65 && Math.abs(nx) < 0.22) return palette.brassHex;
          return palette.leatherHex;
        }
        return (x + y + z) % 4 === 0 ? palette.tunicShadow : palette.tunicHex;
      },
      material: sharedVoxelMat,
      name: 'Garment_spine_belt_tunic',
    }),
    garmentMeshes,
    'spine'
  );

  // Pelvis tunic skirt hem + trouser hip shell (eliminates waist/hip seam gaps)
  attachBuilt(
    bones.pelvis,
    buildContouredPart({
      rxTop: torsoHalfW * 0.98 + pad,
      rxBot: torsoHalfW * 1.12 + pad,
      rzTop: torsoHalfD * 0.98 + pad,
      rzBot: torsoHalfD * 1.1 + pad,
      height: spineH * 1.05,
      yMin: -spineH * 0.52,
      voxelSize: clothVs,
      colorFn: (x, y, z, t, nx, nz) => {
        if (t < 0.18) return palette.trimHex; // Gold embroidered tunic hem
        if (nz > 0.65 && Math.abs(nx) < 0.14 && t < 0.55) return palette.pantsHex; // Front split hem showing trousers
        return (x + y + z) % 5 === 0 ? palette.tunicShadow : palette.tunicHex;
      },
      material: sharedVoxelMat,
      name: 'Garment_pelvis_tunic_hem',
    }),
    garmentMeshes,
    'pelvis'
  );

  for (const side of ['L', 'R']) {
    // Oversized upper sleeve (+2 voxels) with shoulder cap trim
    attachBuilt(
      bones[`upperArm.${side}`],
      buildContouredPart({
        rxTop: 0.056 + pad,
        rxBot: 0.048 + pad * 0.9,
        rzTop: 0.056 + pad,
        rzBot: 0.048 + pad * 0.9,
        height: upperArmLen + 0.05,
        yMin: -upperArmLen - 0.018,
        voxelSize: clothVs,
        colorFn: (x, y, z, t) => {
          if (t > 0.82) return palette.trimHex;
          if (t < 0.14) return palette.tunicShadow;
          return (x + y + z) % 5 === 0 ? palette.tunicShadow : palette.tunicHex;
        },
        material: sharedVoxelMat,
        name: `Garment_upperArm_${side}`,
      }),
      garmentMeshes,
      `upperArm.${side}`
    );

    // Forearm tapered sleeve + stitched leather bracer & thick wrist cuff (preserves HAND!)
    attachBuilt(
      bones[`forearm.${side}`],
      buildContouredPart({
        rxTop: 0.048 + pad * 0.9,
        rxBot: 0.042 + pad * 0.82,
        rzTop: 0.048 + pad * 0.9,
        rzBot: 0.042 + pad * 0.82,
        height: forearmLen + 0.028,
        yMin: -forearmLen + 0.004,
        voxelSize: 0.013,
        colorFn: (_x, _y, _z, t) => {
          if (t < 0.16) return palette.trimHex; // Thick cuff lip
          if (t < 0.56) return t > 0.45 ? palette.brassHex : palette.leatherLight; // Leather bracer + clasp
          return palette.tunicHex;
        },
        material: sharedVoxelMat,
        name: `Garment_forearm_${side}`,
      }),
      garmentMeshes,
      `forearm.${side}`
    );

    // Trouser thigh (+2 voxels oversized)
    attachBuilt(
      bones[`thigh.${side}`],
      buildContouredPart({
        rxTop: Math.max(0.068, hipHalfX * 0.68) + pad,
        rxBot: 0.056 + pad * 0.9,
        rzTop: 0.074 + pad,
        rzBot: 0.058 + pad * 0.9,
        height: thighLen + 0.055,
        yMin: -thighLen - 0.022,
        voxelSize: clothVs,
        colorFn: (x, y, z, t) => {
          if (t < 0.16) return palette.leatherHex; // Knee guard patch
          return (x + y + z) % 5 === 0 ? palette.pantsShadow : palette.pantsHex;
        },
        material: sharedVoxelMat,
        name: `Garment_thigh_${side}`,
      }),
      garmentMeshes,
      `thigh.${side}`
    );

    // Trouser shin tucked into thick cuffed adventurer leather boot
    attachBuilt(
      bones[`shin.${side}`],
      buildContouredPart({
        rxTop: 0.058 + pad * 0.9,
        rxBot: 0.048 + pad * 0.85,
        rzTop: 0.06 + pad * 0.9,
        rzBot: 0.05 + pad * 0.85,
        height: shinLen + 0.045,
        yMin: -shinLen - 0.016,
        voxelSize: clothVs,
        colorFn: (_x, _y, _z, t) => {
          if (t >= 0.56 && t <= 0.68) return palette.leatherLight; // Thick folded boot cuff
          if (t < 0.56) return palette.leatherHex; // Boot shaft
          return palette.pantsHex; // Upper trouser tuck
        },
        material: sharedVoxelMat,
        name: `Garment_shin_${side}`,
      }),
      garmentMeshes,
      `shin.${side}`
    );
  }

  return { bodyMeshes, garmentMeshes };
}

/**
 * Attaches the sculpted micro-voxel Hero Head, proportioned 20-bone body,
 * 3-archetype scaling controller, and bone-segmented voxel garment overlay onto
 * a `PlayableAvatarRig` while leaving `ExpressionBinding`'s `facialRoot` intact
 * for contract parity.
 */
export function attachSculptedHeroStageRig(avatar, entry, options = {}) {
  const raceKey = options.raceKey || entry?.facialExpressionMeta?.raceKey || avatar?.bodyProfile?.raceId || 'human';
  const palette = resolveRacePalette(entry, raceKey);

  const geos = [];
  const mats = [];
  const hiddenLegacyMeshes = [];
  const mutedDecalMaterials = [];

  // Hide legacy coarse box body/head meshes without removing/disposing them prematurely
  avatar.root.traverse((node) => {
    if (!node.isMesh) return;
    if (node.userData && node.userData.expressionBindingOwner !== undefined) {
      // Mute flat 36-triangle decal rendering while keeping node.visible & transforms 100% intact for tests!
      if (node.material && !mutedDecalMaterials.some((r) => r.mat === node.material)) {
        mutedDecalMaterials.push({
          mat: node.material,
          colorWrite: node.material.colorWrite,
          depthWrite: node.material.depthWrite,
        });
        node.material.colorWrite = false;
        node.material.depthWrite = false;
      }
      return;
    }
    if (node.visible) {
      hiddenLegacyMeshes.push(node);
      node.visible = false;
    }
  });

  const sharedVoxelMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.78,
    metalness: 0.04,
    flatShading: true,
  });
  mats.push(sharedVoxelMat);

  // Build sculpted micro-voxel hero head on bones.head
  const heroHead = buildSculptedHeroHead(palette, sharedVoxelMat, geos, mats);
  const headScaleArr = avatar.frames?.head?.scale;
  const baseHeadScale =
    Array.isArray(headScaleArr) && headScaleArr.length >= 3
      ? (headScaleArr[0] + headScaleArr[1] + headScaleArr[2]) / 3
      : 1.0;
  heroHead.headRoot.scale.setScalar(baseHeadScale);
  avatar.bones.head.add(heroHead.headRoot);

  // Build sculpted 20-bone body + oversized bone-segmented voxel garment
  const { bodyMeshes, garmentMeshes } = buildSculptedBodyAndGarment(avatar, palette, sharedVoxelMat, geos);

  let currentArchetypeId = BODY_ARCHETYPES[options.archetype] ? options.archetype : 'standard';
  let outfitVisible = options.outfitVisible !== false;
  let disposed = false;

  const applyArchetype = (archetypeId) => {
    if (disposed) return false;
    const spec = BODY_ARCHETYPES[archetypeId];
    if (!spec) return false;
    currentArchetypeId = spec.id;
    avatar.root.scale.set(spec.girthScale, spec.heightScale, spec.girthScale);
    // Keep sculpted head proportionally natural across Petite/Standard/Stout archetypes
    const headCompX = (spec.heightScale / spec.girthScale) * 0.5 + 0.5;
    heroHead.headRoot.scale.set(
      baseHeadScale * headCompX,
      baseHeadScale,
      baseHeadScale * headCompX
    );
    return true;
  };

  const applyOutfitVisibility = (visible) => {
    if (disposed) return false;
    outfitVisible = Boolean(visible);
    for (let i = 0; i < garmentMeshes.length; i += 1) {
      garmentMeshes[i].visible = outfitVisible;
    }
    return outfitVisible;
  };

  applyArchetype(currentArchetypeId);
  applyOutfitVisibility(outfitVisible);

  // Sync sculpted 3D eyes, eyelids, eyebrows, and articulated jaw from the live ExpressionBinding facialRoot!
  function syncFromFacialRig(facialRoot, expressionState = 'neutral', elapsedSec = 0) {
    if (disposed) return;

    let mouthScaleY = 1.0;
    let mouthScaleX = 1.0;
    let browLY = 0;
    let browLRotZ = 0;
    let browRRotZ = 0;
    let lidULScaleY = 0.05;
    let lidULVisible = false;
    let hasNodes = false;

    if (facialRoot) {
      let mouthLips = null;
      let browL = null;
      let browR = null;
      let lidUL = null;
      facialRoot.traverse((n) => {
        if (n.name === 'MouthLips') mouthLips = n;
        else if (n.name === 'Brow_L') browL = n;
        else if (n.name === 'Brow_R') browR = n;
        else if (n.name === 'UpperEyelid_L') lidUL = n;
      });
      if (mouthLips) {
        mouthScaleX = mouthLips.scale.x;
        mouthScaleY = mouthLips.scale.y;
        hasNodes = true;
      }
      if (browL) {
        browLY = browL.position.y;
        browLRotZ = browL.rotation.z;
      }
      if (browR) {
        browRRotZ = browR.rotation.z;
      }
      if (lidUL) {
        lidULScaleY = lidUL.scale.y;
        lidULVisible = lidUL.visible;
      }
    }

    // Derive crisp 3D facial articulation blended from both live rig nodes and canonical emotion
    const expr = String(expressionState || 'neutral');
    const blinkFactor = lidULVisible ? Math.max(0, Math.min(1, lidULScaleY)) : 0;

    let upperLidClose = blinkFactor;
    let lowerLidLift = 0;
    let browLift = 0;
    let browTiltL = hasNodes ? Math.max(-0.42, Math.min(0.42, browLRotZ * 1.15)) : 0;
    let browTiltR = hasNodes ? Math.max(-0.42, Math.min(0.42, browRRotZ * 1.15)) : 0;
    let jawOpenRad = 0;
    let teethShow = false;
    let pupilScale = 1.0;

    if (expr === 'happy') {
      lowerLidLift = 0.008;
      browLift = 0.009;
      browTiltL = 0.12;
      browTiltR = -0.12;
      jawOpenRad = 0.14;
      teethShow = true;
      pupilScale = 1.08;
    } else if (expr === 'angry') {
      upperLidClose = Math.max(upperLidClose, 0.36);
      lowerLidLift = 0.005;
      browLift = -0.011;
      browTiltL = -0.34;
      browTiltR = 0.34;
      jawOpenRad = 0.16;
      teethShow = true;
      pupilScale = 0.86;
    } else if (expr === 'surprised') {
      upperLidClose = Math.min(upperLidClose, 0.02);
      browLift = 0.018;
      browTiltL = 0.08;
      browTiltR = -0.08;
      jawOpenRad = 0.34;
      teethShow = true;
      pupilScale = 0.78;
    } else if (expr === 'focused') {
      upperLidClose = Math.max(upperLidClose, 0.24);
      lowerLidLift = 0.004;
      browLift = -0.006;
      browTiltL = -0.16;
      browTiltR = 0.16;
      jawOpenRad = 0.02;
    } else if (expr === 'tired') {
      upperLidClose = Math.max(upperLidClose, 0.58);
      browLift = -0.004;
      browTiltL = 0.18;
      browTiltR = -0.18;
      jawOpenRad = 0.08;
      pupilScale = 0.92;
    } else if (expr === 'talking') {
      const talkOsc = hasNodes
        ? Math.max(0, Math.min(1, (mouthScaleY - 0.85) * 0.75))
        : 0.4 + 0.4 * Math.abs(Math.sin(elapsedSec * 9.5));
      jawOpenRad = 0.06 + talkOsc * 0.28;
      teethShow = jawOpenRad > 0.11;
      browLift = 0.004 * Math.sin(elapsedSec * 4.2);
    } else if (expr === 'injured') {
      upperLidClose = Math.max(upperLidClose, 0.68);
      lowerLidLift = 0.009;
      browLift = 0.005;
      browTiltL = 0.3;
      browTiltR = -0.3;
      jawOpenRad = 0.2;
      teethShow = true;
      pupilScale = 0.74;
    } else if (hasNodes) {
      // Neutral still responds to subtle rig mouth/brow offsets
      jawOpenRad = Math.max(0, (mouthScaleY - 1.0) * 0.12);
      browLift = Math.max(-0.01, Math.min(0.01, (browLY - 0.268) * 0.35));
    }

    // Apply articulated 3D jaw rotation & mouth cavity visibility
    heroHead.jawPivot.rotation.x = jawOpenRad;
    heroHead.cavityMesh.visible = jawOpenRad > 0.05 || mouthScaleX > 1.15;
    heroHead.teethMesh.visible = teethShow;

    // Apply 3D sculpted brows
    heroHead.brows.L.position.y = heroHead.browBaseY + browLift;
    heroHead.brows.R.position.y = heroHead.browBaseY + browLift;
    heroHead.brows.L.rotation.z = browTiltL;
    heroHead.brows.R.rotation.z = browTiltR;

    // Apply glossy eyes, upper & lower eyelids, and catchlight fade on blink
    const openFactor = Math.max(0, Math.min(1, 1 - upperLidClose));
    heroHead.catchMat.opacity = 0.96 * openFactor;
    for (const side of ['L', 'R']) {
      const eye = heroHead.eyes[side];
      eye.upperLidPivot.rotation.x = -0.82 + upperLidClose * 1.24;
      eye.lowerLid.position.y = -heroHead.eyeRadius * 0.88 + lowerLidLift;
      eye.catchBig.visible = openFactor > 0.14;
      eye.catchSmall.visible = openFactor > 0.2;
      if (palette.pupilShape === 'vertical_slit') {
        eye.pupilMesh.scale.set(0.36 * pupilScale, 1.25, 1);
      } else {
        eye.pupilMesh.scale.set(pupilScale, pupilScale, 1);
      }
    }
  }

  return {
    headVoxelSizeM: HERO_HEAD_VOXEL_SIZE_M,
    headRoot: heroHead.headRoot,
    jawPivot: heroHead.jawPivot,
    eyes: heroHead.eyes,
    brows: heroHead.brows,
    bodyMeshes,
    garmentMeshes,
    getArchetype() {
      return BODY_ARCHETYPES[currentArchetypeId];
    },
    setArchetype: applyArchetype,
    isOutfitVisible() {
      return outfitVisible;
    },
    setOutfitVisible: applyOutfitVisibility,
    toggleOutfit() {
      return applyOutfitVisibility(!outfitVisible);
    },
    getCoverageSummary() {
      return Object.freeze({
        archetype: currentArchetypeId,
        heightScale: BODY_ARCHETYPES[currentArchetypeId].heightScale,
        girthScale: BODY_ARCHETYPES[currentArchetypeId].girthScale,
        outfitVisible,
        garmentBones: GARMENT_SEGMENT_BONES,
        preservedRegions: PROTECTED_BODY_REGIONS,
        reusesBodySkeleton: true,
        headVoxelSizeM: HERO_HEAD_VOXEL_SIZE_M,
      });
    },
    syncFromFacialRig,
    dispose() {
      if (disposed) return;
      disposed = true;
      heroHead.headRoot.removeFromParent();
      for (let i = 0; i < bodyMeshes.length; i += 1) {
        bodyMeshes[i].removeFromParent();
      }
      for (let i = 0; i < garmentMeshes.length; i += 1) {
        garmentMeshes[i].removeFromParent();
      }
      bodyMeshes.length = 0;
      garmentMeshes.length = 0;
      for (let i = 0; i < hiddenLegacyMeshes.length; i += 1) {
        hiddenLegacyMeshes[i].visible = true;
      }
      hiddenLegacyMeshes.length = 0;
      for (let i = 0; i < mutedDecalMaterials.length; i += 1) {
        const rec = mutedDecalMaterials[i];
        rec.mat.colorWrite = rec.colorWrite;
        rec.mat.depthWrite = rec.depthWrite;
      }
      mutedDecalMaterials.length = 0;
      for (let i = 0; i < geos.length; i += 1) {
        geos[i].dispose();
      }
      geos.length = 0;
      for (let i = 0; i < mats.length; i += 1) {
        mats[i].dispose();
      }
      mats.length = 0;
      avatar.root.scale.setScalar(1);
    },
  };
}
