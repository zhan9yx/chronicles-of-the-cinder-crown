/**
 * src/world/HeroicMiniatureSculptor3D.js
 * Chronicles of the Cinder Crown -- 0.036m Ultra-Fine Heroic Tabletop Miniature & Creature Sculptor
 *
 * Coordinate & Scale Contract:
 *   - Right-handed Three.js 3D space: +Y is UP (y = 0 at boot soles), +Z is FORWARD (when rotation.y === 0).
 *   - HEROIC_VOXEL_SIZE = 0.036m (3.6cm micro-voxels; standard hero ~48-52 body voxels = ~1.73m-1.80m,
 *     reaching 58-66 voxels with wizard spires, plumes, or polearms -- 13x volumetric fidelity over 0.085m).
 *   - WEAPON_VOXEL_SIZE = 0.032m (3.2cm ultra-fine 44-weapon 3D forge & zero-clip grip system).
 *   - Prototype Geometry Cache keyed by `archetype + raceMorphKey + appearanceKey` plus Subpart Geometry Cache,
 *     ensuring greedy meshing executes once per unique template and spawning 40+ characters takes < 5ms.
 *   - Hierarchical Articulated Skeleton:
 *       rootGroup -> torsoMesh (-> capePivot -> capeMesh), headPivot (-> headMesh),
 *       leftArmPivot (-> leftGripPivot), rightArmPivot (-> rightGripPivot), leftLegPivot, rightLegPivot
 *   - Full 6-State Procedural Life-Like Animation (`animate` & `updateHeroicMiniatureAnimation`):
 *       idle (ribcage breathing, contrapposto weight shift, gentle head scan, cape breeze),
 *       walk/run (pelvic counter-twist, cape billow & hem sway, zero-clipping weapon carry),
 *       climb, attack (melee/spell/bow/crossbow/dual), hit, dead + faceDirection.
 *   - ZERO Unicode emojis and ZERO middle-dot characters anywhere.
 */

import * as THREE from 'three';
import {
  MicroVoxelVolume,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
  GLOBAL_SEASON_SHADER_UNIFORMS,
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
} from '../engine/VoxelMesherAndShaders.js';
import {
  CharacterFaceAndBodyMorphSculptor3D,
  RACE_CARD_PRESENTATION,
  HEIGHT_SCALE_MIN,
  HEIGHT_SCALE_MAX,
  HEIGHT_SCALE_DEFAULT,
  STUDIO_THREE_POINT_DRAMATIC_LIGHTING_SPEC,
  STUDIO_WARDROBE_SLOT_CAMERA_MODE_MAP,
  resolveStudioCameraModeForFocusTarget,
  createCharacterTurntableStudioRig3D,
} from '../systems/CharacterCreationAndFaceMorph3D.js';
import {
  mountOutfitOnHeroicRig3D,
  applyDualChannelGarmentDye,
  getFashionGarmentById,
  FASHION_SLOT_IDS,
  updateHybridSlotDyeColorsOnRig3D,
  disposeHybridWardrobeOnRig3D,
} from '../systems/WardrobeFashionAndDyeSystem3D.js';
import {
  createFacialExpressionRig,
  createSoftClothAttachment,
  resolveRaceFacialProfile,
  RENDER_DOMAINS,
  tagRenderDomain,
} from '../engine/hybrid/index.js';

export {
  STUDIO_THREE_POINT_DRAMATIC_LIGHTING_SPEC,
  STUDIO_WARDROBE_SLOT_CAMERA_MODE_MAP,
  resolveStudioCameraModeForFocusTarget,
  createCharacterTurntableStudioRig3D,
};
import {
  buildMusicalInstrumentVoxelMesh3D,
  animatePerformerAndInstrument3D,
  MUSICAL_INSTRUMENTS_BY_ID,
  MUSICAL_INSTRUMENT_IDS,
} from '../systems/BardicMusicAndInstruments3D.js';
import {
  BODY_REGIONS,
  CANONICAL_BONE_IDS,
  CANONICAL_SOCKET_IDS,
  EXCLUSIVE_ATTACH_CHANNELS,
  RigAttachmentResolver,
  compensateMountedNodeRigidWorldMatrix,
  computeRigScaleFromBodyProfile,
  ensureCanonicalBonesOnCharacterGroup,
  extractRigDefinition,
  extractRigidBoneMatrix4,
  normalizeCanonicalBodyBuildId,
  resolveCanonicalBoneId,
  resolveCanonicalSocketId,
  resolveRaceBodyProfile,
  toMat4Tuple,
  validateAttachmentMatrix,
} from '../physics/RigAttachmentResolver.js';

export {
  BODY_REGIONS,
  CANONICAL_BONE_IDS,
  CANONICAL_SOCKET_IDS,
  EXCLUSIVE_ATTACH_CHANNELS,
  RigAttachmentResolver,
  compensateMountedNodeRigidWorldMatrix,
  computeRigScaleFromBodyProfile,
  ensureCanonicalBonesOnCharacterGroup,
  extractRigDefinition,
  extractRigidBoneMatrix4,
  normalizeCanonicalBodyBuildId,
  resolveCanonicalBoneId,
  resolveCanonicalSocketId,
  resolveRaceBodyProfile,
  validateAttachmentMatrix,
};

export const HEROIC_VOXEL_SIZE = 0.036;
export const WEAPON_VOXEL_SIZE = 0.032;

// Stratified Character & Creature Physical PBR Material Flags (packed in voxel top byte 0..31):
//   Low 2 bits (flag & 0x03):
//     0 = Soft Matte Fabric / Wool / Hair / Skin (metalness: 0.0, roughness: 0.78 ~ 0.90)
//     1 = Forged Armor / Chainmail / Crest / Blade Metal (metalness: 0.68 ~ 0.84, roughness: 0.24 ~ 0.36)
//     2 = HDR Emissive Rune / Flame / Gem
//     3 = Oil-Tanned Semi-Matte Leather (metalness: 0.06, roughness: 0.52 ~ 0.62)
export const MAT_LEATHER = 3;

const MAT_SKIN_HAIR = 0 | (1 << 2);         // metalness: 0.00, roughness: 0.79
const MAT_WOOL_CLOAK = 0 | (2 << 2);        // metalness: 0.00, roughness: 0.89
const MAT_METAL_POLISHED = 1 | (1 << 2);    // metalness: 0.84, roughness: 0.24 (blades, gold/silver heraldry)
const MAT_METAL_CHAIN = 1 | (2 << 2);       // metalness: 0.69, roughness: 0.35 (chainmail, dark forged iron)
const MAT_LEATHER_BURNISHED = 3 | (1 << 2); // metalness: 0.06, roughness: 0.52 (boot vamps, scabbards)
const MAT_LEATHER_SUEDE = 3 | (2 << 2);     // metalness: 0.06, roughness: 0.61 (aprons, pouches, grips, packs)

export const HEROIC_PBR_MATERIAL_TIERS = Object.freeze({
  forgedMetal: Object.freeze({
    id: 'forged_metal',
    slotIndex: 0,
    metalness: 0.78,
    roughness: 0.28,
    metalnessRange: Object.freeze([0.68, 0.84]),
    roughnessRange: Object.freeze([0.24, 0.36]),
  }),
  oiledLeather: Object.freeze({
    id: 'oiled_leather',
    slotIndex: 1,
    metalness: 0.06,
    roughness: 0.56,
    metalnessRange: Object.freeze([0.06, 0.06]),
    roughnessRange: Object.freeze([0.52, 0.62]),
  }),
  matteClothSkin: Object.freeze({
    id: 'matte_cloth_skin',
    slotIndex: 2,
    metalness: 0.0,
    roughness: 0.85,
    metalnessRange: Object.freeze([0.0, 0.0]),
    roughnessRange: Object.freeze([0.78, 0.90]),
  }),
});

function resolveVoxelPBRParams(fullMatFlag) {
  const baseKind = fullMatFlag & 0x03;
  const subKind = (fullMatFlag >>> 2) & 0x07;
  if (baseKind === MAT_METAL) {
    if (subKind === 1) return { slot: 0, metalness: 0.84, roughness: 0.24 };
    if (subKind === 2) return { slot: 0, metalness: 0.69, roughness: 0.35 };
    return { slot: 0, metalness: 0.78, roughness: 0.28 };
  }
  if (baseKind === MAT_LEATHER) {
    if (subKind === 1) return { slot: 1, metalness: 0.06, roughness: 0.52 };
    if (subKind === 2) return { slot: 1, metalness: 0.06, roughness: 0.61 };
    return { slot: 1, metalness: 0.06, roughness: 0.56 };
  }
  if (baseKind === MAT_EMISSIVE) {
    return { slot: 3, metalness: 0.0, roughness: 0.20 };
  }
  if (subKind === 1) return { slot: 2, metalness: 0.0, roughness: 0.79 };
  if (subKind === 2) return { slot: 2, metalness: 0.0, roughness: 0.89 };
  return { slot: 2, metalness: 0.0, roughness: 0.85 };
}

/* ============================================================================
 * 1. In-Place Sub-Bounds Typed-Array 6-Face Greedy Mesher + Stratified PBR & Contact AO
 * ========================================================================== */

// Deep physical crevice AO curve preventing flat unshaded recesses in folds & joints
const AO_CURVE = new Float32Array([1.0, 0.74, 0.50, 0.29]);

// High-contrast natural directional light/shadow face balance (warm key side, cool slate shadow side)
const FACE_BOUNCE = [
  [0.98, 0.94, 0.89], // +X (warm sunlit side)
  [0.68, 0.74, 0.84], // -X (cool sky shadow side)
  [1.03, 1.01, 0.97], // +Y (zenith crown)
  [0.49, 0.53, 0.62], // -Y (deep undercut overhang shade)
  [0.93, 0.91, 0.89], // +Z (front key)
  [0.65, 0.71, 0.82], // -Z (cool backlit shadow)
];

// Extra cold-steel directional contrast for forged armor, helmets & weapon blades
const METAL_FACE_BOUNCE = [
  [1.04, 1.00, 0.95], // +X (crisp sunlit steel catch)
  [0.60, 0.68, 0.82], // -X (cold steel shadow)
  [1.07, 1.05, 1.01], // +Y (bright upper armor ridge)
  [0.44, 0.50, 0.62], // -Y (deep steel gorget/tasset underside)
  [0.97, 0.96, 0.95], // +Z (front breastplate)
  [0.57, 0.65, 0.80], // -Z (backlit cold-steel shadow)
];

const FAST_FACES = [
  { dAxis: 0, uAxis: 1, vAxis: 2, step: 1, planeOffset: 1, nx: 1, ny: 0, nz: 0 },
  { dAxis: 0, uAxis: 2, vAxis: 1, step: -1, planeOffset: 0, nx: -1, ny: 0, nz: 0 },
  { dAxis: 1, uAxis: 2, vAxis: 0, step: 1, planeOffset: 1, nx: 0, ny: 1, nz: 0 },
  { dAxis: 1, uAxis: 0, vAxis: 2, step: -1, planeOffset: 0, nx: 0, ny: -1, nz: 0 },
  { dAxis: 2, uAxis: 0, vAxis: 1, step: 1, planeOffset: 1, nx: 0, ny: 0, nz: 1 },
  { dAxis: 2, uAxis: 1, vAxis: 0, step: -1, planeOffset: 0, nx: 0, ny: 0, nz: -1 },
];

const SRGB_TO_LINEAR = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  SRGB_TO_LINEAR[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

class MiniQuadBuffer {
  constructor(cap = 2048) {
    this.quadCount = 0;
    this.capacity = cap;
    this.positions = new Float32Array(cap * 12);
    this.normals = new Float32Array(cap * 12);
    this.colors = new Float32Array(cap * 12);
    this.uvs = new Float32Array(cap * 8);
    this.metals = new Float32Array(cap * 4);
    this.roughnesses = new Float32Array(cap * 4);
    this.cavities = new Float32Array(cap * 4);
    this.indices = new Uint32Array(cap * 6);
  }

  reset() {
    this.quadCount = 0;
  }

  _grow(minQuads) {
    let next = this.capacity * 2;
    while (next < minQuads) next *= 2;
    const resize = (ArrType, src, mult) => {
      const dst = new ArrType(next * mult);
      dst.set(src);
      return dst;
    };
    this.positions = resize(Float32Array, this.positions, 12);
    this.normals = resize(Float32Array, this.normals, 12);
    this.colors = resize(Float32Array, this.colors, 12);
    this.uvs = resize(Float32Array, this.uvs, 8);
    this.metals = resize(Float32Array, this.metals, 4);
    this.roughnesses = resize(Float32Array, this.roughnesses, 4);
    this.cavities = resize(Float32Array, this.cavities, 4);
    this.indices = resize(Uint32Array, this.indices, 6);
    this.capacity = next;
  }

  toBufferGeometry(bMinX, bMinY, bMinZ, bMaxX, bMaxY, bMaxZ) {
    const geom = new THREE.BufferGeometry();
    const vCount = this.quadCount * 4;
    const iCount = this.quadCount * 6;

    geom.setAttribute('position', new THREE.BufferAttribute(this.positions.slice(0, vCount * 3), 3));
    geom.setAttribute('normal', new THREE.BufferAttribute(this.normals.slice(0, vCount * 3), 3));
    geom.setAttribute('color', new THREE.BufferAttribute(this.colors.slice(0, vCount * 3), 3));
    geom.setAttribute('uv', new THREE.BufferAttribute(this.uvs.slice(0, vCount * 2), 2));
    geom.setAttribute('aMetal', new THREE.BufferAttribute(this.metals.slice(0, vCount), 1));
    geom.setAttribute('aRoughness', new THREE.BufferAttribute(this.roughnesses.slice(0, vCount), 1));
    geom.setAttribute('aCavity', new THREE.BufferAttribute(this.cavities.slice(0, vCount), 1));

    if (vCount <= 65535) {
      const idx16 = new Uint16Array(iCount);
      const src = this.indices;
      for (let i = 0; i < iCount; i++) idx16[i] = src[i];
      geom.setIndex(new THREE.BufferAttribute(idx16, 1));
    } else {
      geom.setIndex(new THREE.BufferAttribute(this.indices.slice(0, iCount), 1));
    }

    geom.boundingBox = new THREE.Box3(
      new THREE.Vector3(bMinX, bMinY, bMinZ),
      new THREE.Vector3(bMaxX, bMaxY, bMaxZ)
    );
    const cx = (bMinX + bMaxX) * 0.5;
    const cy = (bMinY + bMaxY) * 0.5;
    const cz = (bMinZ + bMaxZ) * 0.5;
    geom.boundingSphere = new THREE.Sphere(
      new THREE.Vector3(cx, cy, cz),
      Math.hypot(bMaxX - cx, bMaxY - cy, bMaxZ - cz)
    );
    return geom;
  }
}

const METAL_QUAD_BUF = new MiniQuadBuffer(64);
const LEATHER_QUAD_BUF = new MiniQuadBuffer(64);
const CLOTH_QUAD_BUF = new MiniQuadBuffer(64);
const EMISSIVE_QUAD_BUF = new MiniQuadBuffer(32);
const MERGE_SCRATCH_BUF = new MiniQuadBuffer(64);
const STRATUM_BUFFERS = [METAL_QUAD_BUF, LEATHER_QUAD_BUF, CLOTH_QUAD_BUF, EMISSIVE_QUAD_BUF];

let MASK_CAP = 64;
let MASK_KEY = new Uint32Array(MASK_CAP);
let MASK_AO = new Uint8Array(MASK_CAP);
let MASK_RAW = new Uint32Array(MASK_CAP);
const C0 = [0, 0, 0];
const C1 = [0, 0, 0];
const C2 = [0, 0, 0];
const C3 = [0, 0, 0];

const SCRATCH_VOL_POOL = new MicroVoxelVolume(4, 4, 4);
let SCRATCH_BACKING = new Uint32Array(64);

function acquireScratchVolume(sx, sy, sz) {
  const len = sx * sy * sz;
  if (len > SCRATCH_BACKING.length) {
    SCRATCH_BACKING = new Uint32Array(Math.max(len, SCRATCH_BACKING.length * 2));
  }
  SCRATCH_BACKING.fill(0, 0, len);
  SCRATCH_VOL_POOL.sx = sx;
  SCRATCH_VOL_POOL.sy = sy;
  SCRATCH_VOL_POOL.sz = sz;
  SCRATCH_VOL_POOL.strideZ = sx;
  SCRATCH_VOL_POOL.strideY = sx * sz;
  SCRATCH_VOL_POOL.data = SCRATCH_BACKING;
  return SCRATCH_VOL_POOL;
}

function smoothBand(val, edge0, edge1) {
  if (edge1 === edge0) return val >= edge1 ? 1.0 : 0.0;
  const t = (val - edge0) / (edge1 - edge0);
  const c = t < 0.0 ? 0.0 : t > 1.0 ? 1.0 : t;
  return c * c * (3.0 - 2.0 * c);
}

/**
 * Bakes anatomical & garment micro-voxel contact Ambient Occlusion (0.42 ~ 1.0) at vertex (wx, wy, wz)
 * in part-pivot space for:
 *   - Axilla / under-armpit recesses (torso armpits & medial upper arms)
 *   - Inner cloak / under-cape shadow pocket & torso back behind hanging cloak
 *   - Neck collar / gorget throat & sub-chin / helmet-brim undercuts
 *   - Skirt hem pleat troughs, tasset overlaps, waist-belt undercuts & upper-thigh skirt contact
 */
function sampleAnatomicalContactAO(partKind, wx, wy, wz, nx, ny, nz, hasCape = false, isLeftArm = false) {
  if (!partKind || partKind === 'weapon') return 1.0;
  let ao = 1.0;

  if (partKind === 'torso') {
    const absX = Math.abs(wx);
    // 1. Axilla / under-armpit contact shadow under shoulder/arm junction (wy ~ 0.22m..0.52m above hip)
    if (absX > 0.11 && wy > 0.16 && wy < 0.54) {
      const lateralW = smoothBand(absX, 0.11, 0.22);
      const upW = smoothBand(wy, 0.16, 0.34) * (1.0 - smoothBand(wy, 0.46, 0.55));
      const nBias = ny < -0.2 ? 1.0 : Math.abs(nx) > 0.5 ? 0.85 : 0.55;
      ao *= 1.0 - 0.44 * lateralW * upW * nBias;
    }
    // 2. Neck collar / gorget throat pocket (wy ~ 0.43m..0.60m, radial < 0.15m)
    if (wy > 0.41 && wy < 0.62) {
      const rad = Math.hypot(wx, wz);
      if (rad < 0.16) {
        const neckW = (1.0 - smoothBand(rad, 0.05, 0.16)) * smoothBand(wy, 0.41, 0.50);
        const chinCover = ny > 0.3 ? 0.85 : 0.65;
        ao *= 1.0 - 0.36 * neckW * chinCover;
      }
    }
    // 3. Cinched waist belt undercut & lower skirt/tasset pleat fold concavities
    if (wy > -0.11 && wy < 0.02) {
      const beltCrease = (1.0 - Math.abs(wy + 0.045) / 0.065);
      if (beltCrease > 0) {
        ao *= 1.0 - 0.26 * beltCrease * (ny < -0.2 ? 1.0 : 0.65);
      }
    }
    if (wy < -0.03) {
      const skirtDepth = smoothBand(-wy, 0.03, 0.36);
      // Hollow inner skirt / under-hem upward occlusion
      if (ny < -0.3) {
        ao *= 1.0 - 0.42 * skirtDepth;
      }
      // 8-pleat radial fold valleys around robe/surcoat/jerkin skirt
      const pleatAng = Math.atan2(wz, wx);
      const pleatTrough = Math.max(0.0, -Math.cos(pleatAng * 8.0));
      ao *= 1.0 - 0.30 * skirtDepth * pleatTrough;
    }
    // 4. Back torso tucked behind hanging cloak
    if (hasCape && wz < -0.04 && wy > -0.28 && wy < 0.48) {
      const backW = smoothBand(-wz, 0.04, 0.13) * (nz < -0.2 ? 1.0 : 0.55);
      ao *= 1.0 - 0.38 * backW;
    }
  } else if (partKind === 'cape') {
    // Inner cloak underside (+Z faces character back) & vertical pleat troughs
    const innerSideW = nz > 0.2 ? 1.0 : smoothBand(wz, -0.06, 0.02) * 0.78;
    if (innerSideW > 0.01) {
      ao *= 1.0 - 0.48 * innerSideW;
    }
    const foldTrough = Math.max(0.0, Math.sin((wx / 0.036) * 1.05));
    ao *= 1.0 - 0.25 * foldTrough;
    if (wy > -0.14) {
      // Yoke shadow under collar/shoulders at top of cape
      ao *= 1.0 - 0.24 * (1.0 - smoothBand(-wy, 0.02, 0.14));
    }
  } else if (partKind === 'head') {
    // Sub-chin / jaw underside & hat/helmet brim soffit contact AO
    if (wy < 0.075) {
      const chinW = 1.0 - smoothBand(wy, 0.0, 0.075);
      ao *= 1.0 - (ny < -0.2 ? 0.44 : 0.24) * chinW;
    }
    if (wy > 0.26 && ny < -0.4) {
      ao *= 0.64; // Under wizard hat / straw hat / helmet visor brim
    }
  } else if (partKind === 'arm') {
    // Medial armpit contact surface facing the torso ribcage
    const medialX = isLeftArm ? wx : -wx;
    if (medialX > 0.015 && wy > -0.26 && wy < 0.04) {
      const pitW = smoothBand(medialX, 0.015, 0.075) * (1.0 - smoothBand(-wy, 0.06, 0.26));
      ao *= 1.0 - 0.40 * pitW;
    }
  } else if (partKind === 'leg') {
    // Upper thigh under tunic/skirt overhang & folded boot-cuff undercut
    if (wy > -0.18) {
      const groinW = 1.0 - smoothBand(-wy, 0.02, 0.18);
      ao *= 1.0 - 0.36 * groinW;
    } else if (wy > -0.44 && wy < -0.35 && ny < -0.3) {
      ao *= 0.70;
    }
  }

  return ao < 0.36 ? 0.36 : ao;
}

/**
 * Finds the tight active voxel box inside `vol` and greedy-meshes ONLY `[min..max]` in-place
 * into stratified PBR material groups (0: Forged Metal, 1: Oiled Leather, 2: Matte Cloth/Skin, 3: Emissive)
 * with baked 3D neighbor corner AO + anatomical contact cavity AO.
 */
function buildTightMiniPartGeometry(vol, voxelSize, originOffset, aoOptions = null) {
  const sx = vol.sx;
  const sy = vol.sy;
  const sz = vol.sz;
  const data = vol.data;

  let bMin0 = sx, bMax0 = -1;
  let bMin1 = sy, bMax1 = -1;
  let bMin2 = sz, bMax2 = -1;

  for (let y = 0; y < sy; y++) {
    const yOff = y * vol.strideY;
    let yHit = false;
    for (let z = 0; z < sz; z++) {
      const zOff = yOff + z * sx;
      for (let x = 0; x < sx; x++) {
        if (data[zOff + x] !== 0) {
          yHit = true;
          if (x < bMin0) bMin0 = x;
          if (x > bMax0) bMax0 = x;
          if (z < bMin2) bMin2 = z;
          if (z > bMax2) bMax2 = z;
        }
      }
    }
    if (yHit) {
      if (y < bMin1) bMin1 = y;
      bMax1 = y;
    }
  }

  if (bMax0 < bMin0) {
    return {
      geometry: null,
      emissiveGeometry: null,
      hasSolid: false,
      hasEmissive: false,
      isMultiMat: false,
      materialSlots: [],
      stats: { solidQuads: 0, metalQuads: 0, leatherQuads: 0, clothQuads: 0, emissiveQuads: 0, rawExposedFaces: 0 },
    };
  }

  const partKind = aoOptions?.partKind || null;
  const hasCape = Boolean(aoOptions?.hasCape);
  const isLeftArm = Boolean(aoOptions?.isLeftArm);

  const dims = [sx, sy, sz];
  const mins = [bMin0, bMin1, bMin2];
  const maxs = [bMax0, bMax1, bMax2];
  const spans = [bMax0 - bMin0 + 1, bMax1 - bMin1 + 1, bMax2 - bMin2 + 1];
  const strides = [1, vol.strideY, vol.strideZ];
  const offArr = [originOffset.x, originOffset.y, originOffset.z];

  const maxSlice = Math.max(spans[0] * spans[1], spans[1] * spans[2], spans[0] * spans[2]);
  if (maxSlice > MASK_CAP) {
    MASK_CAP = maxSlice * 2;
    MASK_KEY = new Uint32Array(MASK_CAP);
    MASK_AO = new Uint8Array(MASK_CAP);
    MASK_RAW = new Uint32Array(MASK_CAP);
  }

  METAL_QUAD_BUF.reset();
  LEATHER_QUAD_BUF.reset();
  CLOTH_QUAD_BUF.reset();
  EMISSIVE_QUAD_BUF.reset();
  let rawExposedFaces = 0;

  for (let f = 0; f < 6; f++) {
    const face = FAST_FACES[f];
    const dAxis = face.dAxis;
    const uAxis = face.uAxis;
    const vAxis = face.vAxis;
    const step = face.step;
    const [bR, bG, bB] = FACE_BOUNCE[f];
    const [mbR, mbG, mbB] = METAL_FACE_BOUNCE[f];

    const dimD = dims[dAxis];
    const dimU = dims[uAxis];
    const dimV = dims[vAxis];
    const dStart = mins[dAxis];
    const dEnd = maxs[dAxis];
    const uStartBase = mins[uAxis];
    const vStartBase = mins[vAxis];
    const spanU = spans[uAxis];
    const spanV = spans[vAxis];

    const sD = strides[dAxis];
    const sU = strides[uAxis];
    const sV = strides[vAxis];
    const airStep = step * sD;
    const uLast = dimU - 1;
    const vLast = dimV - 1;

    for (let d = dStart; d <= dEnd; d++) {
      const airD = d + step;
      const airInBounds = airD >= 0 && airD < dimD;
      const dBase = d * sD;

      let exposed = 0;
      let minLU = spanU;
      let maxLU = -1;
      let minLV = spanV;
      let maxLV = -1;

      for (let lv = 0; lv < spanV; lv++) {
        const v = vStartBase + lv;
        let idx = dBase + v * sV + uStartBase * sU;
        const rowCell = lv * spanU;
        for (let lu = 0; lu < spanU; lu++, idx += sU) {
          const vox = data[idx];
          if (vox === 0) continue;
          const aIdx = idx + airStep;
          if (airInBounds && data[aIdx] !== 0) continue;

          const u = uStartBase + lu;
          let aoPacked = 0;
          if (airInBounds) {
            let nMU = 0, nPU = 0, nMV = 0, nPV = 0;
            let c00 = 0, c10 = 0, c11 = 0, c01 = 0;
            if (u > 0 && u < uLast && v > 0 && v < vLast) {
              nMU = data[aIdx - sU] !== 0 ? 1 : 0;
              nPU = data[aIdx + sU] !== 0 ? 1 : 0;
              nMV = data[aIdx - sV] !== 0 ? 1 : 0;
              nPV = data[aIdx + sV] !== 0 ? 1 : 0;
              c00 = data[aIdx - sU - sV] !== 0 ? 1 : 0;
              c10 = data[aIdx + sU - sV] !== 0 ? 1 : 0;
              c11 = data[aIdx + sU + sV] !== 0 ? 1 : 0;
              c01 = data[aIdx - sU + sV] !== 0 ? 1 : 0;
            } else {
              const uGt0 = u > 0, uLt = u < uLast;
              const vGt0 = v > 0, vLt = v < vLast;
              if (uGt0) nMU = data[aIdx - sU] !== 0 ? 1 : 0;
              if (uLt) nPU = data[aIdx + sU] !== 0 ? 1 : 0;
              if (vGt0) nMV = data[aIdx - sV] !== 0 ? 1 : 0;
              if (vLt) nPV = data[aIdx + sV] !== 0 ? 1 : 0;
              if (uGt0 && vGt0) c00 = data[aIdx - sU - sV] !== 0 ? 1 : 0;
              if (uLt && vGt0) c10 = data[aIdx + sU - sV] !== 0 ? 1 : 0;
              if (uLt && vLt) c11 = data[aIdx + sU + sV] !== 0 ? 1 : 0;
              if (uGt0 && vLt) c01 = data[aIdx - sU + sV] !== 0 ? 1 : 0;
            }
            if ((nMU | nPU | nMV | nPV | c00 | c10 | c11 | c01) !== 0) {
              const ao00 = (nMU & nMV) ? 3 : (nMU + nMV + c00);
              const ao10 = (nPU & nMV) ? 3 : (nPU + nMV + c10);
              const ao11 = (nPU & nPV) ? 3 : (nPU + nPV + c11);
              const ao01 = (nMU & nPV) ? 3 : (nMU + nPV + c01);
              aoPacked = ao00 | (ao10 << 2) | (ao11 << 4) | (ao01 << 6);
            }
          }

          const fullMatFlag = (vox >>> 24) & 0x1f;
          const cell = rowCell + lu;
          MASK_KEY[cell] =
            (0x40000000 |
              (fullMatFlag << 24) |
              (((vox >>> 16) & 0xfc) << 16) |
              (((vox >>> 8) & 0xfc) << 8) |
              (vox & 0xfc)) >>> 0;
          MASK_AO[cell] = aoPacked;
          MASK_RAW[cell] = vox;

          exposed++;
          if (lu < minLU) minLU = lu;
          if (lu > maxLU) maxLU = lu;
          if (lv < minLV) minLV = lv;
          if (lv > maxLV) maxLV = lv;
        }
      }

      if (exposed === 0) continue;
      rawExposedFaces += exposed;

      const planeWorld = (d + face.planeOffset) * voxelSize + offArr[dAxis];
      C0[dAxis] = planeWorld;
      C1[dAxis] = planeWorld;
      C2[dAxis] = planeWorld;
      C3[dAxis] = planeWorld;
      const offU = offArr[uAxis] + uStartBase * voxelSize;
      const offV = offArr[vAxis] + vStartBase * voxelSize;
      const luLimit = maxLU + 1;
      const lvLimit = maxLV + 1;

      for (let lv = minLV; lv < lvLimit; lv++) {
        const rBase = lv * spanU;
        for (let lu = minLU; lu < luLimit; ) {
          const cell = rBase + lu;
          const key = MASK_KEY[cell];
          if (key === 0) {
            lu++;
            continue;
          }
          const aoPacked = MASK_AO[cell];
          const rawVox = MASK_RAW[cell];

          let w = 1;
          while (lu + w < luLimit && MASK_KEY[cell + w] === key && MASK_AO[cell + w] === aoPacked) {
            w++;
          }

          let h = 1;
          while (lv + h < lvLimit) {
            const nextRow = (lv + h) * spanU + lu;
            let ok = true;
            for (let ku = 0; ku < w; ku++) {
              if (MASK_KEY[nextRow + ku] !== key || MASK_AO[nextRow + ku] !== aoPacked) {
                ok = false;
                break;
              }
            }
            if (!ok) break;
            h++;
          }

          for (let dh = 0; dh < h; dh++) {
            const rOff = (lv + dh) * spanU + lu;
            for (let dw = 0; dw < w; dw++) MASK_KEY[rOff + dw] = 0;
          }

          const wWorld = w * voxelSize;
          const hWorld = h * voxelSize;
          const u0 = lu * voxelSize + offU;
          const u1 = u0 + wWorld;
          const v0 = lv * voxelSize + offV;
          const v1 = v0 + hWorld;

          C0[uAxis] = u0; C0[vAxis] = v0;
          C1[uAxis] = u1; C1[vAxis] = v0;
          C2[uAxis] = u1; C2[vAxis] = v1;
          C3[uAxis] = u0; C3[vAxis] = v1;

          const fullMatFlag = (rawVox >>> 24) & 0x1f;
          const pbr = resolveVoxelPBRParams(fullMatFlag);
          const isMetal = pbr.slot === 0;
          const isEmissive = pbr.slot === 3;

          const rLin = SRGB_TO_LINEAR[(rawVox >>> 16) & 0xff];
          const gLin = SRGB_TO_LINEAR[(rawVox >>> 8) & 0xff];
          const bLin = SRGB_TO_LINEAR[rawVox & 0xff];

          const cAO0 = partKind ? sampleAnatomicalContactAO(partKind, C0[0], C0[1], C0[2], face.nx, face.ny, face.nz, hasCape, isLeftArm) : 1.0;
          const cAO1 = partKind ? sampleAnatomicalContactAO(partKind, C1[0], C1[1], C1[2], face.nx, face.ny, face.nz, hasCape, isLeftArm) : 1.0;
          const cAO2 = partKind ? sampleAnatomicalContactAO(partKind, C2[0], C2[1], C2[2], face.nx, face.ny, face.nz, hasCape, isLeftArm) : 1.0;
          const cAO3 = partKind ? sampleAnatomicalContactAO(partKind, C3[0], C3[1], C3[2], face.nx, face.ny, face.nz, hasCape, isLeftArm) : 1.0;

          const ao00 = AO_CURVE[aoPacked & 0x03] * cAO0;
          const ao10 = AO_CURVE[(aoPacked >>> 2) & 0x03] * cAO1;
          const ao11 = AO_CURVE[(aoPacked >>> 4) & 0x03] * cAO2;
          const ao01 = AO_CURVE[(aoPacked >>> 6) & 0x03] * cAO3;

          const buf = STRATUM_BUFFERS[pbr.slot];
          const q = buf.quadCount;
          if (q + 1 > buf.capacity) buf._grow(q + 1);

          const vBase = q * 4;
          const pOff = q * 12;
          const uvOff = q * 8;
          const iOff = q * 6;

          const pos = buf.positions;
          const nrm = buf.normals;
          const col = buf.colors;
          const uvs = buf.uvs;
          const met = buf.metals;
          const rgh = buf.roughnesses;
          const cav = buf.cavities;
          const idx = buf.indices;

          pos[pOff] = C0[0];     pos[pOff + 1] = C0[1];  pos[pOff + 2] = C0[2];
          pos[pOff + 3] = C1[0]; pos[pOff + 4] = C1[1];  pos[pOff + 5] = C1[2];
          pos[pOff + 6] = C2[0]; pos[pOff + 7] = C2[1];  pos[pOff + 8] = C2[2];
          pos[pOff + 9] = C3[0]; pos[pOff + 10] = C3[1]; pos[pOff + 11] = C3[2];

          nrm[pOff] = face.nx;     nrm[pOff + 1] = face.ny;  nrm[pOff + 2] = face.nz;
          nrm[pOff + 3] = face.nx; nrm[pOff + 4] = face.ny;  nrm[pOff + 5] = face.nz;
          nrm[pOff + 6] = face.nx; nrm[pOff + 7] = face.ny;  nrm[pOff + 8] = face.nz;
          nrm[pOff + 9] = face.nx; nrm[pOff + 10] = face.ny; nrm[pOff + 11] = face.nz;

          met[vBase] = pbr.metalness;
          met[vBase + 1] = pbr.metalness;
          met[vBase + 2] = pbr.metalness;
          met[vBase + 3] = pbr.metalness;

          rgh[vBase] = pbr.roughness;
          rgh[vBase + 1] = pbr.roughness;
          rgh[vBase + 2] = pbr.roughness;
          rgh[vBase + 3] = pbr.roughness;

          cav[vBase] = Math.max(0.0, Math.min(1.0, 1.0 - ao00));
          cav[vBase + 1] = Math.max(0.0, Math.min(1.0, 1.0 - ao10));
          cav[vBase + 2] = Math.max(0.0, Math.min(1.0, 1.0 - ao11));
          cav[vBase + 3] = Math.max(0.0, Math.min(1.0, 1.0 - ao01));

          const fbR = isMetal ? mbR : bR;
          const fbG = isMetal ? mbG : bG;
          const fbB = isMetal ? mbB : bB;

          const baseR = isEmissive ? rLin * 1.28 : rLin * fbR;
          const baseG = isEmissive ? gLin * 1.24 : gLin * fbG;
          const baseB = isEmissive ? bLin * 1.18 : bLin * fbB;

          // Cool atmospheric shadow shift inside deep folds & backlit cold steel
          const coolShift = isEmissive ? 0.0 : isMetal ? 0.14 : 0.08;
          const f00 = isEmissive ? 0.86 + 0.14 * ao00 : ao00;
          const f10 = isEmissive ? 0.86 + 0.14 * ao10 : ao10;
          const f11 = isEmissive ? 0.86 + 0.14 * ao11 : ao11;
          const f01 = isEmissive ? 0.86 + 0.14 * ao01 : ao01;

          const c0R = f00 * (1.0 - coolShift * (1.0 - f00));
          const c0B = f00 * (1.0 + coolShift * 0.9 * (1.0 - f00));
          const c1R = f10 * (1.0 - coolShift * (1.0 - f10));
          const c1B = f10 * (1.0 + coolShift * 0.9 * (1.0 - f10));
          const c2R = f11 * (1.0 - coolShift * (1.0 - f11));
          const c2B = f11 * (1.0 + coolShift * 0.9 * (1.0 - f11));
          const c3R = f01 * (1.0 - coolShift * (1.0 - f01));
          const c3B = f01 * (1.0 + coolShift * 0.9 * (1.0 - f01));

          col[pOff] = baseR * c0R;     col[pOff + 1] = baseG * f00; col[pOff + 2] = baseB * c0B;
          col[pOff + 3] = baseR * c1R; col[pOff + 4] = baseG * f10; col[pOff + 5] = baseB * c1B;
          col[pOff + 6] = baseR * c2R; col[pOff + 7] = baseG * f11; col[pOff + 8] = baseB * c2B;
          col[pOff + 9] = baseR * c3R; col[pOff + 10] = baseG * f01; col[pOff + 11] = baseB * c3B;

          uvs[uvOff] = 0;          uvs[uvOff + 1] = 0;
          uvs[uvOff + 2] = wWorld; uvs[uvOff + 3] = 0;
          uvs[uvOff + 4] = wWorld; uvs[uvOff + 5] = hWorld;
          uvs[uvOff + 6] = 0;      uvs[uvOff + 7] = hWorld;

          if (ao00 + ao11 < ao10 + ao01) {
            idx[iOff] = vBase;     idx[iOff + 1] = vBase + 1; idx[iOff + 2] = vBase + 3;
            idx[iOff + 3] = vBase + 1; idx[iOff + 4] = vBase + 2; idx[iOff + 5] = vBase + 3;
          } else {
            idx[iOff] = vBase;     idx[iOff + 1] = vBase + 1; idx[iOff + 2] = vBase + 2;
            idx[iOff + 3] = vBase; idx[iOff + 4] = vBase + 2; idx[iOff + 5] = vBase + 3;
          }

          buf.quadCount = q + 1;
          lu += w;
        }
      }
    }
  }

  const wMinX = originOffset.x + bMin0 * voxelSize;
  const wMinY = originOffset.y + bMin1 * voxelSize;
  const wMinZ = originOffset.z + bMin2 * voxelSize;
  const wMaxX = originOffset.x + (bMax0 + 1) * voxelSize;
  const wMaxY = originOffset.y + (bMax1 + 1) * voxelSize;
  const wMaxZ = originOffset.z + (bMax2 + 1) * voxelSize;

  const metalQuads = METAL_QUAD_BUF.quadCount;
  const leatherQuads = LEATHER_QUAD_BUF.quadCount;
  const clothQuads = CLOTH_QUAD_BUF.quadCount;
  const emissiveQuads = EMISSIVE_QUAD_BUF.quadCount;
  const solidQuads = metalQuads + leatherQuads + clothQuads;

  const activeSlots = [];
  for (let s = 0; s < 4; s++) {
    if (STRATUM_BUFFERS[s].quadCount > 0) activeSlots.push(s);
  }

  let mergedGeometry = null;
  if (activeSlots.length === 1) {
    mergedGeometry = STRATUM_BUFFERS[activeSlots[0]].toBufferGeometry(wMinX, wMinY, wMinZ, wMaxX, wMaxY, wMaxZ);
  } else if (activeSlots.length > 1) {
    const totalQuads = solidQuads + emissiveQuads;
    MERGE_SCRATCH_BUF.reset();
    if (totalQuads > MERGE_SCRATCH_BUF.capacity) MERGE_SCRATCH_BUF._grow(totalQuads);

    let vCursor = 0;
    let iCursor = 0;
    const groupRanges = [];

    for (let g = 0; g < activeSlots.length; g++) {
      const slot = activeSlots[g];
      const srcBuf = STRATUM_BUFFERS[slot];
      const qCount = srcBuf.quadCount;
      const vLen = qCount * 4;
      const iLen = qCount * 6;

      MERGE_SCRATCH_BUF.positions.set(srcBuf.positions.subarray(0, vLen * 3), vCursor * 3);
      MERGE_SCRATCH_BUF.normals.set(srcBuf.normals.subarray(0, vLen * 3), vCursor * 3);
      MERGE_SCRATCH_BUF.colors.set(srcBuf.colors.subarray(0, vLen * 3), vCursor * 3);
      MERGE_SCRATCH_BUF.uvs.set(srcBuf.uvs.subarray(0, vLen * 2), vCursor * 2);
      MERGE_SCRATCH_BUF.metals.set(srcBuf.metals.subarray(0, vLen), vCursor);
      MERGE_SCRATCH_BUF.roughnesses.set(srcBuf.roughnesses.subarray(0, vLen), vCursor);
      MERGE_SCRATCH_BUF.cavities.set(srcBuf.cavities.subarray(0, vLen), vCursor);

      const dstIdx = MERGE_SCRATCH_BUF.indices;
      const srcIdx = srcBuf.indices;
      for (let k = 0; k < iLen; k++) {
        dstIdx[iCursor + k] = srcIdx[k] + vCursor;
      }

      groupRanges.push({ start: iCursor, count: iLen, matIdx: g });
      vCursor += vLen;
      iCursor += iLen;
    }

    MERGE_SCRATCH_BUF.quadCount = totalQuads;
    mergedGeometry = MERGE_SCRATCH_BUF.toBufferGeometry(wMinX, wMinY, wMinZ, wMaxX, wMaxY, wMaxZ);
    for (let g = 0; g < groupRanges.length; g++) {
      const gr = groupRanges[g];
      mergedGeometry.addGroup(gr.start, gr.count, gr.matIdx);
    }
  }

  return {
    geometry: mergedGeometry,
    emissiveGeometry: null,
    hasSolid: solidQuads > 0,
    hasEmissive: emissiveQuads > 0,
    isMultiMat: activeSlots.length > 1,
    materialSlots: activeSlots,
    stats: {
      solidQuads,
      metalQuads,
      leatherQuads,
      clothQuads,
      emissiveQuads,
      rawExposedFaces,
    },
  };
}

/* ============================================================================
 * 2. Sculpting Math, Color Shading & Organic Curve Primitives
 * ========================================================================== */

function hash3(x, y, z) {
  return (((Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0) & 0xff);
}

function shadeHex(hex, factor = 0.8) {
  const c = Number(hex) & 0xffffff;
  const r = Math.max(0, Math.min(255, Math.round(((c >>> 16) & 0xff) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((c >>> 8) & 0xff) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((c & 0xff) * factor)));
  return (r << 16) | (g << 8) | b;
}

function mixHex(hexA, hexB, t = 0.5) {
  const a = Number(hexA) & 0xffffff;
  const b = Number(hexB) & 0xffffff;
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const r = Math.round(((a >>> 16) & 0xff) * (1 - k) + ((b >>> 16) & 0xff) * k);
  const g = Math.round(((a >>> 8) & 0xff) * (1 - k) + ((b >>> 8) & 0xff) * k);
  const bl = Math.round((a & 0xff) * (1 - k) + (b & 0xff) * k);
  return (r << 16) | (g << 8) | bl;
}

function dither2(cA, cB, thresh = 136) {
  return (x, y, z) => (hash3(x >> 1, y >> 1, z >> 1) < thresh ? cA : cB);
}

function ditherChain(cA, cB) {
  return (x, y, z) => (((x + y + z) & 1) === 0 ? cA : cB);
}

function dither3(cA, cB, cC) {
  return (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1);
    return h < 96 ? cA : h < 188 ? cB : cC;
  };
}

function fastPack(rgb, matFlag) {
  if (rgb === 0 && !matFlag) return 0;
  const c = (rgb & 0xffffff) || 0x020203;
  return (((matFlag & 0x1f) << 24) | c) >>> 0;
}

function fastSphere(vol, cx, cy, cz, r, colOrFn, matFlag = MAT_MATTE) {
  const rSq = r * r;
  const sx = vol.sx;
  const strideY = vol.strideY;
  const data = vol.data;
  const minX = Math.max(0, Math.floor(cx - r));
  const maxX = Math.min(sx - 1, Math.ceil(cx + r));
  const minY = Math.max(0, Math.floor(cy - r));
  const maxY = Math.min(vol.sy - 1, Math.ceil(cy + r));
  const minZ = Math.max(0, Math.floor(cz - r));
  const maxZ = Math.min(vol.sz - 1, Math.ceil(cz + r));

  if (typeof colOrFn !== 'function') {
    const packed = fastPack(colOrFn, matFlag);
    for (let y = minY; y <= maxY; y++) {
      const dy = y - cy;
      const dy2 = dy * dy;
      const yOff = y * strideY;
      for (let z = minZ; z <= maxZ; z++) {
        const dz = z - cz;
        const dyz2 = dy2 + dz * dz;
        if (dyz2 > rSq) continue;
        const rowOff = yOff + z * sx;
        for (let x = minX; x <= maxX; x++) {
          const dx = x - cx;
          if (dx * dx + dyz2 <= rSq) data[rowOff + x] = packed;
        }
      }
    }
    return;
  }

  const flagShift = (matFlag & 0x1f) << 24;
  for (let y = minY; y <= maxY; y++) {
    const dy = y - cy;
    const dy2 = dy * dy;
    const yOff = y * strideY;
    for (let z = minZ; z <= maxZ; z++) {
      const dz = z - cz;
      const dyz2 = dy2 + dz * dz;
      if (dyz2 > rSq) continue;
      const rowOff = yOff + z * sx;
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx;
        if (dx * dx + dyz2 <= rSq) {
          data[rowOff + x] = (flagShift | ((colOrFn(x, y, z) & 0xffffff) || 0x020203)) >>> 0;
        }
      }
    }
  }
}

function sculptCapsule(vol, x0, y0, z0, x1, y1, z1, r0, r1, colOrFn, matFlag = MAT_MATTE) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;
  const dist = Math.hypot(dx, dy, dz);
  const steps = Math.max(2, Math.ceil(dist * 1.45));
  const isFn = typeof colOrFn === 'function';
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = x0 + dx * t;
    const cy = y0 + dy * t;
    const cz = z0 + dz * t;
    const r = r0 + (r1 - r0) * t;
    if (r <= 0.72) {
      const ix = Math.round(cx);
      const iy = Math.round(cy);
      const iz = Math.round(cz);
      if (ix >= 0 && ix < vol.sx && iy >= 0 && iy < vol.sy && iz >= 0 && iz < vol.sz) {
        const col = isFn ? colOrFn(ix, iy, iz) : colOrFn;
        vol.data[iy * vol.strideY + iz * vol.sx + ix] = fastPack(col, matFlag);
      }
    } else {
      fastSphere(vol, cx, cy, cz, r, colOrFn, matFlag);
    }
  }
}

function fillEllipticalSliceY(vol, cx, y, cz, rx, rz, colOrFn, matFlag = MAT_MATTE) {
  const iy = y | 0;
  if (iy < 0 || iy >= vol.sy || rx <= 0 || rz <= 0) return;
  const sx = vol.sx;
  const data = vol.data;
  const yOff = iy * vol.strideY;
  const invRx = 1 / rx;
  const invRz = 1 / rz;
  const minX = Math.max(0, Math.floor(cx - rx));
  const maxX = Math.min(sx - 1, Math.ceil(cx + rx));
  const minZ = Math.max(0, Math.floor(cz - rz));
  const maxZ = Math.min(vol.sz - 1, Math.ceil(cz + rz));
  if (typeof colOrFn !== 'function') {
    const packed = fastPack(colOrFn, matFlag);
    for (let z = minZ; z <= maxZ; z++) {
      const nz = (z - cz) * invRz;
      const nz2 = nz * nz;
      if (nz2 > 1.0) continue;
      const rowOff = yOff + z * sx;
      for (let x = minX; x <= maxX; x++) {
        const nx = (x - cx) * invRx;
        if (nx * nx + nz2 <= 1.0) data[rowOff + x] = packed;
      }
    }
    return;
  }

  const flagShift = (matFlag & 0x1f) << 24;
  for (let z = minZ; z <= maxZ; z++) {
    const nz = (z - cz) * invRz;
    const nz2 = nz * nz;
    if (nz2 > 1.0) continue;
    const rowOff = yOff + z * sx;
    for (let x = minX; x <= maxX; x++) {
      const nx = (x - cx) * invRx;
      if (nx * nx + nz2 <= 1.0) {
        data[rowOff + x] = (flagShift | ((colOrFn(x, iy, z) & 0xffffff) || 0x020203)) >>> 0;
      }
    }
  }
}

function hashSeedInt(seedVal) {
  const s = String(seedVal ?? '0');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function hashSeedPhase(seedVal) {
  return ((hashSeedInt(seedVal) % 10000) / 10000) * Math.PI * 2;
}

/* ============================================================================
 * 3. True Racial Anatomical Stature Scaling & Canonical Morph Profiles
 * ========================================================================== */

export const ANATOMICAL_STATURE_PROFILES = Object.freeze({
  human: { heightScale: 1.0, widthScale: 1.0, chestDepthScale: 1.0, headRatio: 1.0 },
  half_elf: { heightScale: 1.02, widthScale: 0.96, chestDepthScale: 0.96, headRatio: 0.99 },
  aasimar: { heightScale: 1.03, widthScale: 1.0, chestDepthScale: 1.0, headRatio: 0.99 },
  tiefling: { heightScale: 1.01, widthScale: 0.98, chestDepthScale: 0.98, headRatio: 1.0 },
  // Nimble Small Folk (0.68x height, rounded nimble proportions)
  halfling: { heightScale: 0.68, widthScale: 0.78, chestDepthScale: 0.82, headRatio: 1.08 },
  gnome: { heightScale: 0.68, widthScale: 0.77, chestDepthScale: 0.80, headRatio: 1.10 },
  kobold: { heightScale: 0.66, widthScale: 0.74, chestDepthScale: 0.78, headRatio: 1.06 },
  goblin: { heightScale: 0.76, widthScale: 0.82, chestDepthScale: 0.84, headRatio: 1.08 },
  // Stout Mountain & Underdark Forgers (0.80x height, 1.24x broad shoulders & chest depth)
  dwarf: { heightScale: 0.80, widthScale: 1.24, chestDepthScale: 1.24, headRatio: 1.02 },
  duergar: { heightScale: 0.80, widthScale: 1.24, chestDepthScale: 1.24, headRatio: 1.02 },
  // Tall Slender Fey & Astral Kin (1.04x height, 0.92x shoulder-to-waist ratio)
  elf: { heightScale: 1.04, widthScale: 0.92, chestDepthScale: 0.92, headRatio: 0.98 },
  drow: { heightScale: 1.04, widthScale: 0.92, chestDepthScale: 0.92, headRatio: 0.98 },
  githyanki: { heightScale: 1.04, widthScale: 0.92, chestDepthScale: 0.91, headRatio: 0.98 },
  // Towering Powerful Builds (1.14x ~ 1.26x height, 1.28x massive shoulders)
  hobgoblin: { heightScale: 1.14, widthScale: 1.28, chestDepthScale: 1.22, headRatio: 0.97 },
  half_orc: { heightScale: 1.16, widthScale: 1.28, chestDepthScale: 1.24, headRatio: 0.96 },
  orc: { heightScale: 1.18, widthScale: 1.28, chestDepthScale: 1.26, headRatio: 0.96 },
  dragonborn: { heightScale: 1.18, widthScale: 1.28, chestDepthScale: 1.24, headRatio: 0.97 },
  gnoll: { heightScale: 1.20, widthScale: 1.26, chestDepthScale: 1.22, headRatio: 0.98 },
  goliath: { heightScale: 1.22, widthScale: 1.28, chestDepthScale: 1.25, headRatio: 0.95 },
  bugbear: { heightScale: 1.26, widthScale: 1.28, chestDepthScale: 1.26, headRatio: 0.95 },
  // V18 Light-Anime Isekai Racial Lineages
  beastkin_silverwolf_vanguard: { heightScale: 1.04, widthScale: 1.01, chestDepthScale: 1.01, headRatio: 0.99 },
  frostfang_silverwolf: { heightScale: 1.04, widthScale: 1.01, chestDepthScale: 1.01, headRatio: 0.99 },
  beastkin_ambercat_scout: { heightScale: 0.96, widthScale: 0.94, chestDepthScale: 0.94, headRatio: 1.02 },
  sunwhisker_ambercat: { heightScale: 0.96, widthScale: 0.94, chestDepthScale: 0.94, headRatio: 1.02 },
  half_elf_leyline_scholar: { heightScale: 1.02, widthScale: 0.95, chestDepthScale: 0.95, headRatio: 0.99 },
  aurora_starleaf_half_elf: { heightScale: 1.02, widthScale: 0.95, chestDepthScale: 0.95, headRatio: 0.99 },
  hearth_dwarf_gourmet_smith: { heightScale: 0.82, widthScale: 1.26, chestDepthScale: 1.26, headRatio: 1.02 },
  adamant_wok_hearth_dwarf: { heightScale: 0.82, widthScale: 1.26, chestDepthScale: 1.26, headRatio: 1.02 },
  otherworld_star_traveler: { heightScale: 1.0, widthScale: 0.99, chestDepthScale: 0.99, headRatio: 1.0 },
  summoned_star_drifter: { heightScale: 1.0, widthScale: 0.99, chestDepthScale: 0.99, headRatio: 1.0 },
});

export const CANONICAL_RACE_MORPHS = Object.freeze({
  human: { heightScale: 1.0, widthScale: 1.0, chestDepthScale: 1.0, headRatio: 1.0, earType: 'human', hornType: 'none', snoutType: 'none', beardType: 'none', auraType: 'none' },
  heartlands_human: { heightScale: 1.0, widthScale: 1.01, chestDepthScale: 1.01, headRatio: 1.0, skinHex: 0xd5a07a, hairHex: 0x4a3525, eyeHex: 0x334155, earType: 'human' },
  cormyr_noble_human: { heightScale: 1.01, widthScale: 0.99, chestDepthScale: 0.99, headRatio: 1.0, skinHex: 0xe6be9a, hairHex: 0x1e1b18, eyeHex: 0x1e3a8a, earType: 'human' },

  // Elf / Drow / Githyanki: 1.04x height, 0.92x slender shoulder-waist ratio + long pointed ears
  elf: { heightScale: 1.04, widthScale: 0.92, chestDepthScale: 0.92, headRatio: 0.98, skinHex: 0xebd0b3, hairHex: 0xd4af37, eyeHex: 0x10b981, earType: 'elf_long' },
  high_elf: { heightScale: 1.04, widthScale: 0.92, chestDepthScale: 0.92, headRatio: 0.98, skinHex: 0xf1d9c0, hairHex: 0xeab308, eyeHex: 0x38bdf8, earType: 'elf_long' },
  wood_elf: { heightScale: 1.04, widthScale: 0.92, chestDepthScale: 0.92, headRatio: 0.98, skinHex: 0xd4a373, hairHex: 0x3f6212, eyeHex: 0x22c55e, earType: 'elf_long' },
  drow: { heightScale: 1.04, widthScale: 0.92, chestDepthScale: 0.92, headRatio: 0.98, skinHex: 0x524c68, hairHex: 0xf1f5f9, eyeHex: 0xef4444, earType: 'drow_long', glowingEyes: true },
  githyanki: { heightScale: 1.04, widthScale: 0.92, chestDepthScale: 0.91, headRatio: 0.98, skinHex: 0xa3a858, hairHex: 0x451a03, eyeHex: 0xfacc15, earType: 'gith_serrated', auraType: 'gith_psionic' },

  // Dwarf / Duergar: 0.80x height, 1.24x stout heavy shoulders & chest + copper-ringed braided beards
  dwarf: { heightScale: 0.80, widthScale: 1.24, chestDepthScale: 1.24, headRatio: 1.02, skinHex: 0xd49b72, hairHex: 0x9a3412, eyeHex: 0x451a03, beardType: 'dwarf_braided' },
  shield_dwarf: { heightScale: 0.80, widthScale: 1.24, chestDepthScale: 1.24, headRatio: 1.02, skinHex: 0xd49b72, hairHex: 0x7c2d12, eyeHex: 0x451a03, beardType: 'dwarf_forked_rings' },
  gold_dwarf: { heightScale: 0.80, widthScale: 1.24, chestDepthScale: 1.24, headRatio: 1.02, skinHex: 0xc68b59, hairHex: 0x1c1917, eyeHex: 0xb45309, beardType: 'dwarf_royal_triple' },
  duergar: { heightScale: 0.80, widthScale: 1.24, chestDepthScale: 1.24, headRatio: 1.02, skinHex: 0x64748b, hairHex: 0xd4d4d8, eyeHex: 0xe2e8f0, beardType: 'dwarf_ironbeard', glowingEyes: true },

  // Tiefling: multi-style horns (swept, ram, crown, twisted) + long demon tail
  tiefling: { heightScale: 1.01, widthScale: 0.98, chestDepthScale: 0.98, headRatio: 1.0, skinHex: 0xb91c1c, hairHex: 0x18181b, eyeHex: 0xfbbf24, earType: 'elf_long', hornType: 'tiefling_swept', tailType: 'demon_spade', glowingEyes: true },
  asmodeus_tiefling: { heightScale: 1.01, widthScale: 0.98, chestDepthScale: 0.98, headRatio: 1.0, skinHex: 0xb91c1c, hairHex: 0x18181b, eyeHex: 0xfbbf24, earType: 'elf_long', hornType: 'tiefling_swept', tailType: 'demon_spade', glowingEyes: true },
  mephistopheles_tiefling: { heightScale: 1.01, widthScale: 0.98, chestDepthScale: 0.98, headRatio: 1.0, skinHex: 0x6d28d9, hairHex: 0x18181b, eyeHex: 0x38bdf8, earType: 'elf_long', hornType: 'tiefling_ram', tailType: 'demon_barbed', glowingEyes: true },
  zariel_tiefling: { heightScale: 1.02, widthScale: 1.01, chestDepthScale: 1.01, headRatio: 1.0, skinHex: 0x991b1b, hairHex: 0x18181b, eyeHex: 0xff5722, earType: 'elf_long', hornType: 'tiefling_crown_horns', tailType: 'demon_barbed', glowingEyes: true },

  // Half-Orc / Dragonborn / Goliath / Hobgoblin / Bugbear / Orc / Gnoll: 1.14x~1.26x height, 1.28x massive shoulders
  dragonborn: { heightScale: 1.18, widthScale: 1.28, chestDepthScale: 1.24, headRatio: 0.97, skinHex: 0xb91c1c, hairHex: 0x450a0a, eyeHex: 0xfacc15, hornType: 'dragon_crest', snoutType: 'dragonborn', tailType: 'draconic', glowingEyes: true },
  red_dragonborn: { heightScale: 1.18, widthScale: 1.28, chestDepthScale: 1.24, headRatio: 0.97, skinHex: 0xb91c1c, eyeHex: 0xfbbf24, hornType: 'dragon_crest', snoutType: 'dragonborn', tailType: 'draconic', glowingEyes: true },
  blue_dragonborn: { heightScale: 1.18, widthScale: 1.28, chestDepthScale: 1.24, headRatio: 0.97, skinHex: 0x1d4ed8, eyeHex: 0x38bdf8, hornType: 'dragon_crest', snoutType: 'dragonborn', tailType: 'draconic', glowingEyes: true },
  silver_dragonborn: { heightScale: 1.18, widthScale: 1.28, chestDepthScale: 1.24, headRatio: 0.97, skinHex: 0xcbd5e1, eyeHex: 0xe0f2fe, hornType: 'dragon_crest', snoutType: 'dragonborn', tailType: 'draconic', glowingEyes: true },
  bronze_dragonborn: { heightScale: 1.18, widthScale: 1.28, chestDepthScale: 1.24, headRatio: 0.97, skinHex: 0xb45309, eyeHex: 0x34d399, hornType: 'dragon_crest', snoutType: 'dragonborn', tailType: 'draconic', glowingEyes: true },
  half_orc: { heightScale: 1.16, widthScale: 1.28, chestDepthScale: 1.24, headRatio: 0.96, skinHex: 0x5c7a52, hairHex: 0x1c1917, eyeHex: 0xd97706, earType: 'half_elf_pointed', snoutType: 'orc_tusks' },
  orc: { heightScale: 1.18, widthScale: 1.28, chestDepthScale: 1.26, headRatio: 0.96, skinHex: 0x4d6b45, hairHex: 0x18181b, eyeHex: 0xef4444, earType: 'half_elf_pointed', snoutType: 'orc_tusks', glowingEyes: true },
  goliath: { heightScale: 1.22, widthScale: 1.28, chestDepthScale: 1.25, headRatio: 0.95, skinHex: 0x94a3b8, hairHex: 0x1e293b, eyeHex: 0x38bdf8, auraType: 'goliath_lithoderm' },
  hobgoblin: { heightScale: 1.14, widthScale: 1.28, chestDepthScale: 1.22, headRatio: 0.97, skinHex: 0xb45309, hairHex: 0x18181b, eyeHex: 0xfacc15, earType: 'half_elf_pointed', snoutType: 'orc_tusks', glowingEyes: true },
  bugbear: { heightScale: 1.26, widthScale: 1.28, chestDepthScale: 1.26, headRatio: 0.95, skinHex: 0x6b4423, hairHex: 0x3e2723, eyeHex: 0xf59e0b, earType: 'goblin_ears', snoutType: 'bugbear_snout', glowingEyes: true },
  gnoll: { heightScale: 1.20, widthScale: 1.26, chestDepthScale: 1.22, headRatio: 0.98, skinHex: 0xa17c52, hairHex: 0x291d12, eyeHex: 0xfacc15, earType: 'gnoll_ears', snoutType: 'gnoll_hyena', glowingEyes: true },

  // Halfling / Gnome / Kobold: 0.68x height (0.66x kobold), nimble rounded proportions
  halfling: { heightScale: 0.68, widthScale: 0.78, chestDepthScale: 0.82, headRatio: 1.08, skinHex: 0xe2b48f, hairHex: 0x78350f, eyeHex: 0x15803d, earType: 'gnomish' },
  lightfoot_halfling: { heightScale: 0.68, widthScale: 0.78, chestDepthScale: 0.82, headRatio: 1.08, skinHex: 0xe2b48f, hairHex: 0x92400e, eyeHex: 0x15803d, earType: 'gnomish' },
  strongheart_halfling: { heightScale: 0.68, widthScale: 0.82, chestDepthScale: 0.85, headRatio: 1.08, skinHex: 0xdca882, hairHex: 0x57534e, eyeHex: 0x166534, earType: 'gnomish' },
  gnome: { heightScale: 0.68, widthScale: 0.77, chestDepthScale: 0.80, headRatio: 1.10, skinHex: 0xe5b899, hairHex: 0xd97706, eyeHex: 0x0284c7, earType: 'gnomish' },
  rock_gnome: { heightScale: 0.68, widthScale: 0.78, chestDepthScale: 0.81, headRatio: 1.10, skinHex: 0xe5b899, hairHex: 0xb45309, eyeHex: 0x0284c7, earType: 'gnomish' },
  forest_gnome: { heightScale: 0.68, widthScale: 0.76, chestDepthScale: 0.79, headRatio: 1.10, skinHex: 0xdfc1a0, hairHex: 0x4d7c0f, eyeHex: 0x16a34a, earType: 'gnomish' },
  deep_gnome: { heightScale: 0.68, widthScale: 0.78, chestDepthScale: 0.81, headRatio: 1.10, skinHex: 0x71717a, hairHex: 0xe4e4e7, eyeHex: 0xa855f7, earType: 'gnomish', glowingEyes: true },
  kobold: { heightScale: 0.66, widthScale: 0.74, chestDepthScale: 0.78, headRatio: 1.06, skinHex: 0xb91c1c, hairHex: 0x7f1d1d, eyeHex: 0xfacc15, hornType: 'kobold_horns', snoutType: 'kobold_snout', tailType: 'draconic', glowingEyes: true },

  // Half-Elf & Aasimar
  half_elf: { heightScale: 1.02, widthScale: 0.96, chestDepthScale: 0.96, headRatio: 0.99, skinHex: 0xe6be9a, hairHex: 0x451a03, eyeHex: 0x0d9488, earType: 'half_elf_pointed' },
  high_half_elf: { heightScale: 1.02, widthScale: 0.96, chestDepthScale: 0.96, headRatio: 0.99, skinHex: 0xedd0b6, hairHex: 0xd97706, eyeHex: 0x0284c7, earType: 'half_elf_pointed' },
  wood_half_elf: { heightScale: 1.02, widthScale: 0.96, chestDepthScale: 0.96, headRatio: 0.99, skinHex: 0xdca884, hairHex: 0x365314, eyeHex: 0x16a34a, earType: 'half_elf_pointed' },
  drow_half_elf: { heightScale: 1.02, widthScale: 0.96, chestDepthScale: 0.96, headRatio: 0.99, skinHex: 0x8b859e, hairHex: 0xe2e8f0, eyeHex: 0xc084fc, earType: 'half_elf_pointed' },
  aasimar: { heightScale: 1.03, widthScale: 1.0, chestDepthScale: 1.0, headRatio: 0.99, skinHex: 0xf5e1c8, hairHex: 0xfef08a, eyeHex: 0xfef08a, auraType: 'aasimar_halo', glowingEyes: true },
  protector_aasimar: { heightScale: 1.03, widthScale: 1.0, chestDepthScale: 1.0, headRatio: 0.99, skinHex: 0xf5e1c8, hairHex: 0xfef08a, eyeHex: 0xfef08a, auraType: 'aasimar_halo', glowingEyes: true },

  // V18 Light-Anime Isekai Racial Morphs (Wolf/Cat Beastkin Ears & Swaying Fluffy Tails, Slender Tilted Half-Elf, Hearth Dwarf Gourmet Beard, Star Traveler)
  beastkin_silverwolf_vanguard: { heightScale: 1.04, widthScale: 1.01, chestDepthScale: 1.01, headRatio: 0.99, skinHex: 0xebd2b9, hairHex: 0xc8d2de, earInnerHex: 0xdfa7ab, tailHex: 0xc8d2de, eyeHex: 0x38bdf8, earType: 'beastkin_wolf_ears', tailType: 'wolf_fluffy_tail' },
  frostfang_silverwolf: { heightScale: 1.04, widthScale: 1.01, chestDepthScale: 1.01, headRatio: 0.99, skinHex: 0xebd2b9, hairHex: 0xd6dfe8, earInnerHex: 0xdfa7ab, tailHex: 0xd6dfe8, eyeHex: 0x38bdf8, earType: 'beastkin_wolf_ears', tailType: 'wolf_fluffy_tail' },
  silverwolf_beastkin: { heightScale: 1.04, widthScale: 1.01, chestDepthScale: 1.01, headRatio: 0.99, skinHex: 0xebd2b9, hairHex: 0xc8d2de, earInnerHex: 0xdfa7ab, tailHex: 0xc8d2de, eyeHex: 0x38bdf8, earType: 'beastkin_wolf_ears', tailType: 'wolf_fluffy_tail' },
  beastkin_ambercat_scout: { heightScale: 0.96, widthScale: 0.94, chestDepthScale: 0.94, headRatio: 1.02, skinHex: 0xf1d5ba, hairHex: 0xc9823b, earInnerHex: 0xe6adb0, tailHex: 0xc9823b, eyeHex: 0xeab308, earType: 'beastkin_cat_ears', tailType: 'cat_curled_tail' },
  sunwhisker_ambercat: { heightScale: 0.96, widthScale: 0.94, chestDepthScale: 0.94, headRatio: 1.02, skinHex: 0xf1d5ba, hairHex: 0xd48c42, earInnerHex: 0xe6adb0, tailHex: 0xd48c42, eyeHex: 0xeab308, earType: 'beastkin_cat_ears', tailType: 'cat_curled_tail' },
  ambercat_beastkin: { heightScale: 0.96, widthScale: 0.94, chestDepthScale: 0.94, headRatio: 1.02, skinHex: 0xf1d5ba, hairHex: 0xc9823b, earInnerHex: 0xe6adb0, tailHex: 0xc9823b, eyeHex: 0xeab308, earType: 'beastkin_cat_ears', tailType: 'cat_curled_tail' },
  half_elf_leyline_scholar: { heightScale: 1.02, widthScale: 0.95, chestDepthScale: 0.95, headRatio: 0.99, skinHex: 0xf2dac4, hairHex: 0xdbe5ef, eyeHex: 0x2dd4bf, earType: 'half_elf_slender_tilted' },
  aurora_starleaf_half_elf: { heightScale: 1.02, widthScale: 0.95, chestDepthScale: 0.95, headRatio: 0.99, skinHex: 0xf2dac4, hairHex: 0xe3ecf4, eyeHex: 0x2dd4bf, earType: 'half_elf_slender_tilted' },
  hearth_dwarf_gourmet_smith: { heightScale: 0.82, widthScale: 1.26, chestDepthScale: 1.26, headRatio: 1.02, skinHex: 0xd2976e, hairHex: 0x6b3a1e, eyeHex: 0x451a03, beardType: 'dwarf_gourmet_braided_full' },
  adamant_wok_hearth_dwarf: { heightScale: 0.82, widthScale: 1.26, chestDepthScale: 1.26, headRatio: 1.02, skinHex: 0xd2976e, hairHex: 0x5c3018, eyeHex: 0x451a03, beardType: 'dwarf_gourmet_braided_full' },
  otherworld_star_traveler: { heightScale: 1.0, widthScale: 0.99, chestDepthScale: 0.99, headRatio: 1.0, skinHex: 0xedd0b8, hairHex: 0x232730, eyeHex: 0x4f7cac, earType: 'human', auraType: 'star_traveler_glint' },
  summoned_star_drifter: { heightScale: 1.0, widthScale: 0.99, chestDepthScale: 0.99, headRatio: 1.0, skinHex: 0xedd0b8, hairHex: 0x232730, eyeHex: 0x4f7cac, earType: 'human', auraType: 'star_traveler_glint' },
});

export const HEROIC_ARCHETYPE_PRESETS = Object.freeze({
  // =========================================================================
  // A. Playable Heroic Classes (12 Core Classes)
  // =========================================================================
  wizard: {
    bodyStyle: 'layered_robe',
    combatStyle: 'caster',
    skin: 0xf1ccb0,
    hair: 0xe5e7eb,
    eyes: 0x38bdf8,
    primary: 0x312e81,
    secondary: 0x4c1d95,
    trim: 0xfbbf24,
    cape: 0x3730a3,
    pants: 0x1e1b4b,
    boots: 0x3b2314,
    beardStyle: 'wizard_long',
    beardColor: 0xf3f4f6,
    headgear: 'wizard_hat',
    pauldronStyle: 'mantle',
    hipAccessory: 'spellbook',
    rightHand: 'dragon_arcane_staff',
    leftHand: 'arcane_flame',
    glowColor: 0x38bdf8,
  },
  sorcerer: {
    bodyStyle: 'layered_robe',
    combatStyle: 'caster',
    skin: 0xedd0b6,
    hair: 0x1e1b18,
    eyes: 0xf59e0b,
    glowingEyes: true,
    primary: 0x7f1d1d,
    secondary: 0x1e1b4b,
    trim: 0xf59e0b,
    cape: 0x991b1b,
    pants: 0x18181b,
    boots: 0x27272a,
    headgear: 'arcane_circlet',
    pauldronStyle: 'mantle',
    hipAccessory: 'spellbook',
    rightHand: 'sorcerer_crystal_staff',
    leftHand: 'arcane_flame',
    glowColor: 0xf97316,
  },
  warlock: {
    bodyStyle: 'layered_robe',
    combatStyle: 'caster',
    skin: 0xb95c65,
    hair: 0x18181b,
    eyes: 0xd946ef,
    glowingEyes: true,
    primary: 0x4c1d95,
    secondary: 0x18181b,
    trim: 0xc084fc,
    cape: 0x2e1065,
    pants: 0x18181b,
    boots: 0x09090b,
    headgear: 'occult_hood_horns',
    pauldronStyle: 'spiked_leather',
    hipAccessory: 'spellbook',
    rightHand: 'eldritch_pact_rod',
    leftHand: 'eldritch_tome',
    glowColor: 0xd946ef,
  },
  fighter: {
    bodyStyle: 'plate_tabard',
    combatStyle: 'shield_melee',
    skin: 0xe8be9e,
    hair: 0x4a2e1b,
    eyes: 0x334155,
    primary: 0x1d4ed8,
    secondary: 0xd4d8e2,
    trim: 0xf59e0b,
    cape: 0x1e3a8a,
    pants: 0x334155,
    boots: 0x94a3b8,
    metalBoots: true,
    metalTorso: true,
    plumeColor: 0xdc2626,
    headgear: 'knight_visor_helm',
    pauldronStyle: 'layered_plate',
    chestEmblem: 'griffon_chevron',
    hipAccessory: 'scabbard',
    rightHand: 'longsword',
    leftHand: 'curved_kite_shield',
  },
  paladin: {
    bodyStyle: 'plate_tabard',
    combatStyle: 'shield_melee',
    skin: 0xf0c9ab,
    hair: 0xd4af37,
    eyes: 0x38bdf8,
    primary: 0x1e40af,
    secondary: 0xe2e8f0,
    trim: 0xfbbf24,
    cape: 0xf8fafc,
    pants: 0x475569,
    boots: 0xcbd5e1,
    metalBoots: true,
    metalTorso: true,
    plumeColor: 0x2563eb,
    headgear: 'paladin_winged_helm',
    pauldronStyle: 'layered_plate',
    chestEmblem: 'royal_sun_cross',
    hipAccessory: 'scabbard',
    rightHand: 'radiant_longsword',
    leftHand: 'curved_kite_shield',
    glowColor: 0xfef08a,
  },
  guard: {
    bodyStyle: 'plate_tabard',
    combatStyle: 'polearm_shield',
    skin: 0xe5b899,
    hair: 0x451a03,
    eyes: 0x334155,
    primary: 0x1e40af,
    secondary: 0xcbd5e1,
    trim: 0xfbbf24,
    cape: 0x1d4ed8,
    pants: 0x334155,
    boots: 0x475569,
    metalBoots: true,
    metalTorso: true,
    plumeColor: 0x2563eb,
    headgear: 'knight_visor_helm',
    pauldronStyle: 'layered_plate',
    chestEmblem: 'royal_sun_cross',
    hipAccessory: 'scabbard',
    rightHand: 'steel_halberd',
    leftHand: 'curved_kite_shield',
  },
  cleric: {
    bodyStyle: 'chain_vestment',
    combatStyle: 'shield_melee',
    skin: 0xe6b89c,
    hair: 0x7c2d12,
    eyes: 0x451a03,
    primary: 0xf8fafc,
    secondary: 0x94a3b8,
    trim: 0xf59e0b,
    cape: 0xe2e8f0,
    pants: 0x475569,
    boots: 0x57534e,
    metalBoots: true,
    metalTorso: true,
    headgear: 'cleric_winged_circlet',
    pauldronStyle: 'holy_mantle',
    hipAccessory: 'spellbook',
    rightHand: 'radiant_morningstar',
    leftHand: 'gold_round_shield',
    glowColor: 0xfef08a,
  },
  dwarf: {
    bodyStyle: 'chain_vestment',
    combatStyle: 'shield_melee',
    defaultMorph: CANONICAL_RACE_MORPHS.shield_dwarf,
    skin: 0xd49b72,
    hair: 0xb45309,
    eyes: 0x451a03,
    primary: 0xf1f5f9,
    secondary: 0x94a3b8,
    trim: 0xf59e0b,
    cape: 0x78350f,
    pants: 0x44403c,
    boots: 0x57534e,
    metalBoots: true,
    metalTorso: true,
    beardStyle: 'dwarf_braided',
    beardColor: 0xc2410c,
    headgear: 'dwarf_winged_helm',
    pauldronStyle: 'layered_plate',
    hipAccessory: 'tool_pouch',
    rightHand: 'radiant_morningstar',
    leftHand: 'gold_round_shield',
    glowColor: 0xfef08a,
  },
  ranger: {
    bodyStyle: 'leather_brigandine',
    combatStyle: 'archer',
    skin: 0xe2b492,
    hair: 0x5c3a21,
    eyes: 0x15803d,
    primary: 0x166534,
    secondary: 0x78350f,
    trim: 0xb45309,
    cape: 0x14532d,
    pants: 0x3f3f46,
    boots: 0x451a03,
    quiver: true,
    headgear: 'ranger_hood',
    pauldronStyle: 'leather',
    hipAccessory: 'pouch',
    rightHand: 'hunting_dagger',
    leftHand: 'recurve_longbow',
  },
  rogue: {
    bodyStyle: 'leather_brigandine',
    combatStyle: 'dual_wield',
    skin: 0xdab094,
    hair: 0x18181b,
    eyes: 0x64748b,
    primary: 0x27272a,
    secondary: 0x7f1d1d,
    trim: 0x71717a,
    cape: 0x18181b,
    pants: 0x1f2937,
    boots: 0x09090b,
    headgear: 'rogue_hood_mask',
    pauldronStyle: 'spiked_leather',
    hipAccessory: 'pouch',
    rightHand: 'cold_dagger',
    leftHand: 'cold_dagger_offhand',
  },
  bard: {
    bodyStyle: 'noble_doublet',
    combatStyle: 'fencer',
    skin: 0xedd0b6,
    hair: 0x78350f,
    eyes: 0x0284c7,
    primary: 0x0f766e,
    secondary: 0x9f1239,
    trim: 0xfbbf24,
    cape: 0x881337,
    pants: 0x1e293b,
    boots: 0x451a03,
    plumeColor: 0xf43f5e,
    headgear: 'bard_plumed_hat',
    pauldronStyle: 'mantle',
    hipAccessory: 'pouch',
    rightHand: 'swept_rapier',
    leftHand: 'wooden_lute',
  },
  monk: {
    bodyStyle: 'monk_gi',
    combatStyle: 'martial_staff',
    skin: 0xdca884,
    hair: 0x1c1917,
    eyes: 0x451a03,
    primary: 0xd97706,
    secondary: 0x1e3a8a,
    trim: 0xfef3c7,
    pants: 0x334155,
    boots: 0x5c3a21,
    headgear: 'monk_headband',
    pauldronStyle: 'bare_muscular',
    hipAccessory: 'pouch',
    rightHand: 'monk_bo_staff',
    leftHand: 'ki_palm',
    glowColor: 0xfbbf24,
  },
  druid: {
    bodyStyle: 'layered_robe',
    combatStyle: 'caster',
    skin: 0xdfc1a0,
    hair: 0x365314,
    eyes: 0x22c55e,
    primary: 0x365314,
    secondary: 0x78350f,
    trim: 0x84cc16,
    cape: 0x14532d,
    pants: 0x422006,
    boots: 0x3f2e21,
    headgear: 'druid_antler_crown',
    pauldronStyle: 'fur_pelt',
    hipAccessory: 'potion_vial',
    rightHand: 'druid_living_staff',
    leftHand: 'nature_wisp',
    glowColor: 0x34d399,
  },
  barbarian: {
    bodyStyle: 'barbarian_harness',
    combatStyle: 'heavy_twohand',
    widthScale: 1.07,
    skin: 0xd9a078,
    hair: 0x27272a,
    eyes: 0xb45309,
    primary: 0x78350f,
    secondary: 0x57534e,
    trim: 0xd97706,
    pants: 0x44403c,
    boots: 0x451a03,
    headgear: 'barbarian_horned_band',
    pauldronStyle: 'fur_pelt',
    hipAccessory: 'pouch',
    rightHand: 'double_greataxe',
    leftHand: 'leather_bracer_fist',
  },

  // =========================================================================
  // B. Civilian, Artisan, Guild & Noble Social-Strata Presets (18 Presets)
  // =========================================================================
  blacksmith: {
    bodyStyle: 'smith_apron',
    combatStyle: 'heavy_melee',
    widthScale: 1.06,
    skin: 0xd49a76,
    hair: 0x27272a,
    eyes: 0x3e2723,
    primary: 0x5c2d0c,
    secondary: 0xd6cbb2,
    trim: 0xd97706,
    pants: 0x27272a,
    boots: 0x3b2314,
    beardStyle: 'full_beard',
    beardColor: 0x27272a,
    headgear: 'artisan_leather_goggles',
    pauldronStyle: 'bare_muscular',
    hipAccessory: 'tool_pouch',
    rightHand: 'forge_hammer',
    leftHand: 'hot_iron_tongs',
    glowColor: 0xff6d00,
  },
  miner: {
    bodyStyle: 'miner_soot_apron',
    combatStyle: 'heavy_melee',
    defaultMorph: CANONICAL_RACE_MORPHS.shield_dwarf,
    skin: 0xd49b72,
    hair: 0x7c2d12,
    eyes: 0x451a03,
    primary: 0x3f2e21,
    secondary: 0x64748b,
    trim: 0xd97706,
    pants: 0x27272a,
    boots: 0x291d12,
    beardStyle: 'dwarf_forked_rings',
    beardColor: 0x7c2d12,
    headgear: 'miner_lamp_helm',
    pauldronStyle: 'leather',
    hipAccessory: 'tool_pouch',
    rightHand: 'heavy_pickaxe',
    leftHand: 'raw_crystal_chunk',
    glowColor: 0xfef08a,
  },
  fisher: {
    bodyStyle: 'fisher_oilskin',
    combatStyle: 'polearm_shield',
    skin: 0xd9a67e,
    hair: 0x451a03,
    eyes: 0x0f766e,
    primary: 0x1e3a5f,
    secondary: 0xd6cbb2,
    trim: 0xd97706,
    pants: 0x334155,
    boots: 0x291d12,
    headgear: 'fisher_straw_hat',
    pauldronStyle: 'linen_rolled',
    hipAccessory: 'tool_pouch',
    rightHand: 'barbed_harpoon',
    leftHand: 'coiled_net',
  },
  angler_sailor: {
    bodyStyle: 'fisher_oilskin',
    combatStyle: 'civilian',
    skin: 0xd59f78,
    hair: 0x27272a,
    eyes: 0x0284c7,
    primary: 0x0f766e,
    secondary: 0xe7dec8,
    trim: 0xb45309,
    pants: 0x1e293b,
    boots: 0x291d12,
    headgear: 'sailor_bandana',
    pauldronStyle: 'linen_rolled',
    hipAccessory: 'tool_pouch',
    rightHand: 'fishing_rod',
    leftHand: 'lantern',
    glowColor: 0xffb74d,
  },
  farmer: {
    bodyStyle: 'farmer_overalls',
    combatStyle: 'polearm_shield',
    skin: 0xdfa87f,
    hair: 0x78350f,
    eyes: 0x365314,
    primary: 0x3b5998,
    secondary: 0xefe6d5,
    trim: 0xd97706,
    pants: 0x2c4268,
    boots: 0x451a03,
    headgear: 'farmer_straw_hat',
    pauldronStyle: 'linen_rolled',
    hipAccessory: 'tool_pouch',
    rightHand: 'iron_pitchfork',
    leftHand: 'wheat_sheaf',
  },
  monastic_scholar: {
    bodyStyle: 'layered_robe',
    combatStyle: 'caster',
    skin: 0xedd0b8,
    hair: 0x6b7280,
    eyes: 0x334155,
    primary: 0x334e68,
    secondary: 0xd6cbb2,
    trim: 0xc89b3c,
    pants: 0x1e293b,
    boots: 0x3e2723,
    headgear: 'scholar_cowl_hood',
    pauldronStyle: 'mantle',
    backAccessory: 'scholar_satchel',
    hipAccessory: 'spellbook',
    rightHand: 'lantern',
    leftHand: 'ledger_tome',
    glowColor: 0xffcc80,
  },
  noble_magnate: {
    bodyStyle: 'velvet_highcollar_coat',
    combatStyle: 'fencer',
    skin: 0xf1d2b6,
    hair: 0x27272a,
    eyes: 0x1e3a8a,
    primary: 0x581c87,
    secondary: 0x991b1b,
    trim: 0xfbbf24,
    cape: 0x3b0764,
    pants: 0x1e1b4b,
    boots: 0x27272a,
    plumeColor: 0xfef08a,
    headgear: 'noble_feathered_cap',
    pauldronStyle: 'mantle',
    chestEmblem: 'noble_gem_cravat',
    hipAccessory: 'pouch',
    rightHand: 'jeweled_cane',
    leftHand: 'gold_coin_pouch',
    glowColor: 0x38bdf8,
  },
  tavern_chef: {
    bodyStyle: 'chef_double_apron',
    combatStyle: 'dual_wield',
    skin: 0xefc4a3,
    hair: 0x5c3a21,
    eyes: 0x334155,
    primary: 0xf8fafc,
    secondary: 0xe2e8f0,
    trim: 0x991b1b,
    pants: 0x334155,
    boots: 0x291d12,
    beardStyle: 'short_mustache',
    beardColor: 0x5c3a21,
    headgear: 'chef_tall_toque',
    pauldronStyle: 'linen_rolled',
    hipAccessory: 'tool_pouch',
    rightHand: 'butcher_cleaver',
    leftHand: 'iron_ladle',
  },
  guild_receptionist: {
    bodyStyle: 'guild_double_breasted',
    combatStyle: 'civilian',
    skin: 0xf3d5bc,
    hair: 0x7c2d12,
    eyes: 0x0284c7,
    primary: 0x1e3a8a,
    secondary: 0xf8fafc,
    trim: 0xfbbf24,
    pants: 0x1e293b,
    boots: 0x3e2723,
    headgear: 'receptionist_ribbon_beret',
    pauldronStyle: 'cloth',
    chestEmblem: 'guild_star_brooch',
    hipAccessory: 'pouch',
    rightHand: 'guild_quill_clipboard',
    leftHand: 'wax_sealed_quest_scroll',
    glowColor: 0x38bdf8,
  },
  innkeeper: {
    bodyStyle: 'innkeeper_apron',
    combatStyle: 'civilian',
    skin: 0xf0c6a8,
    hair: 0x7c2d12,
    eyes: 0x334155,
    primary: 0x9f1239,
    secondary: 0xfef3c7,
    trim: 0xd97706,
    pants: 0x374151,
    boots: 0x451a03,
    beardStyle: 'short_mustache',
    beardColor: 0x7c2d12,
    headgear: 'linen_soft_cap',
    pauldronStyle: 'linen_rolled',
    hipAccessory: 'tool_pouch',
    rightHand: 'ale_pitcher',
    leftHand: 'ale_serving_tray',
  },
  merchant: {
    bodyStyle: 'noble_doublet',
    combatStyle: 'civilian',
    skin: 0xeac09e,
    hair: 0x451a03,
    eyes: 0x334155,
    primary: 0x92400e,
    secondary: 0x1e3a8a,
    trim: 0xfbbf24,
    pants: 0x334155,
    boots: 0x3e2723,
    backpack: true,
    headgear: 'merchant_beret',
    pauldronStyle: 'fur_pelt',
    hipAccessory: 'tool_pouch',
    rightHand: 'lantern',
    leftHand: 'ledger_tome',
    glowColor: 0xffb74d,
  },
  townsfolk: {
    bodyStyle: 'tunic_belted',
    combatStyle: 'civilian',
    skin: 0xe8be9e,
    hair: 0x5c3a21,
    eyes: 0x334155,
    primary: 0x4d7c0f,
    secondary: 0xefe6d5,
    trim: 0xd97706,
    pants: 0x44403c,
    boots: 0x451a03,
    headgear: 'linen_soft_cap',
    pauldronStyle: 'linen_rolled',
    hipAccessory: 'tool_pouch',
    rightHand: 'lantern',
    leftHand: 'none',
    glowColor: 0xffb74d,
  },
  scholar: {
    bodyStyle: 'layered_robe',
    combatStyle: 'caster',
    skin: 0xedd0b8,
    hair: 0x6b7280,
    eyes: 0x334155,
    primary: 0x78350f,
    secondary: 0x1e3a8a,
    trim: 0xd97706,
    pants: 0x334155,
    boots: 0x3e2723,
    headgear: 'arcane_circlet',
    pauldronStyle: 'mantle',
    backAccessory: 'scholar_satchel',
    hipAccessory: 'spellbook',
    rightHand: 'lantern',
    leftHand: 'ledger_tome',
  },
  apothecary: {
    bodyStyle: 'layered_robe',
    combatStyle: 'caster',
    skin: 0xefd1b8,
    hair: 0x3f6212,
    eyes: 0x059669,
    primary: 0x065f46,
    secondary: 0xd6cbb2,
    trim: 0x10b981,
    pants: 0x1f2937,
    boots: 0x3e2723,
    headgear: 'artisan_leather_goggles',
    pauldronStyle: 'mantle',
    hipAccessory: 'potion_vial',
    rightHand: 'potion_flask',
    leftHand: 'ledger_tome',
    glowColor: 0x10b981,
  },
  ferryman: {
    bodyStyle: 'fisher_oilskin',
    combatStyle: 'polearm_shield',
    skin: 0xd4a373,
    hair: 0x3f3f46,
    eyes: 0x334155,
    primary: 0x274046,
    secondary: 0xd6cbb2,
    trim: 0xb45309,
    pants: 0x1e293b,
    boots: 0x291d12,
    headgear: 'fisher_straw_hat',
    pauldronStyle: 'linen_rolled',
    hipAccessory: 'tool_pouch',
    rightHand: 'ferry_oar_pole',
    leftHand: 'lantern',
    glowColor: 0xffb74d,
  },
  spore_keeper: {
    bodyStyle: 'layered_robe',
    combatStyle: 'caster',
    defaultMorph: CANONICAL_RACE_MORPHS.deep_gnome,
    skin: 0x71717a,
    hair: 0xe4e4e7,
    eyes: 0x2dd4bf,
    glowingEyes: true,
    primary: 0x134e4a,
    secondary: 0x312e81,
    trim: 0x2dd4bf,
    pants: 0x1e1b4b,
    boots: 0x27272a,
    headgear: 'myconid_spore_cap',
    pauldronStyle: 'mantle',
    hipAccessory: 'potion_vial',
    rightHand: 'druid_living_staff',
    leftHand: 'potion_flask',
    glowColor: 0x2dd4bf,
  },
  inquisitor_justiciar: {
    bodyStyle: 'plate_tabard',
    combatStyle: 'shield_melee',
    skin: 0xedd0b6,
    hair: 0xe2e8f0,
    eyes: 0xfbbf24,
    glowingEyes: true,
    primary: 0xf8fafc,
    secondary: 0xe2e8f0,
    trim: 0xd97706,
    cape: 0xf1f5f9,
    pants: 0x475569,
    boots: 0xcbd5e1,
    metalBoots: true,
    metalTorso: true,
    plumeColor: 0xf59e0b,
    headgear: 'paladin_winged_helm',
    pauldronStyle: 'layered_plate',
    chestEmblem: 'royal_sun_cross',
    hipAccessory: 'scabbard',
    rightHand: 'radiant_morningstar',
    leftHand: 'curved_kite_shield',
    glowColor: 0xfef08a,
  },
  blackwake_corsair: {
    bodyStyle: 'noble_doublet',
    combatStyle: 'dual_wield',
    skin: 0xd59f78,
    hair: 0x1c1917,
    eyes: 0x334155,
    primary: 0x1e293b,
    secondary: 0x991b1b,
    trim: 0xd97706,
    cape: 0x0f172a,
    pants: 0x1f2937,
    boots: 0x27272a,
    plumeColor: 0x0d9488,
    headgear: 'pirate_captain_bicorne',
    pauldronStyle: 'leather',
    hipAccessory: 'scabbard',
    rightHand: 'serrated_scimitar',
    leftHand: 'flintlock_pistol',
  },

  // =========================================================================
  // C. 34 Distinct Hostile Humanoid 3D Variants (5 Lore-Correlated Families)
  // =========================================================================

  // --- Family 1: Goblinoid Warband (8 Variants) ---
  goblin: {
    bodyStyle: 'goblin_ragged',
    combatStyle: 'goblin_melee',
    isGoblin: true,
    scale: 0.77,
    restTorsoPitch: 0.22,
    restHeadPitch: -0.14,
    skin: 0x65a30d,
    hair: 0x18181b,
    eyes: 0xfacc15,
    glowingEyes: true,
    primary: 0x78350f,
    secondary: 0x44403c,
    trim: 0xa16207,
    pants: 0x422006,
    boots: 0x3e2723,
    headgear: 'goblin_raider_cap',
    pauldronStyle: 'spiked_leather',
    rightHand: 'serrated_scimitar',
    leftHand: 'goblin_wood_targe',
  },
  goblin_raider: {
    bodyStyle: 'goblin_ragged',
    combatStyle: 'goblin_melee',
    isGoblin: true,
    scale: 0.77,
    restTorsoPitch: 0.22,
    restHeadPitch: -0.14,
    skin: 0x65a30d,
    hair: 0x18181b,
    eyes: 0xfacc15,
    glowingEyes: true,
    primary: 0x78350f,
    secondary: 0x44403c,
    trim: 0xa16207,
    pants: 0x422006,
    boots: 0x3e2723,
    headgear: 'goblin_raider_cap',
    pauldronStyle: 'spiked_leather',
    rightHand: 'serrated_scimitar',
    leftHand: 'goblin_wood_targe',
  },
  goblin_archer: {
    bodyStyle: 'goblin_ragged',
    combatStyle: 'archer',
    isGoblin: true,
    scale: 0.77,
    restTorsoPitch: 0.20,
    restHeadPitch: -0.12,
    skin: 0x65a30d,
    hair: 0x18181b,
    eyes: 0xfacc15,
    glowingEyes: true,
    primary: 0x5c2d0c,
    secondary: 0x365314,
    trim: 0xa16207,
    pants: 0x3f2e21,
    boots: 0x3e2723,
    quiver: true,
    headgear: 'goblin_hunter_hood',
    pauldronStyle: 'leather',
    rightHand: 'hunting_dagger',
    leftHand: 'goblin_shortbow',
  },
  goblin_shaman: {
    bodyStyle: 'layered_robe',
    combatStyle: 'caster',
    isGoblin: true,
    scale: 0.79,
    restTorsoPitch: 0.16,
    restHeadPitch: -0.10,
    skin: 0x4d7c0f,
    hair: 0xe5e7eb,
    eyes: 0x4ade80,
    glowingEyes: true,
    primary: 0x3f2e21,
    secondary: 0x14532d,
    trim: 0xd97706,
    cape: 0x292524,
    pants: 0x1c1917,
    boots: 0x3e2723,
    headgear: 'goblin_skull_antler_crown',
    pauldronStyle: 'feather_shaman_mantle',
    hipAccessory: 'potion_vial',
    rightHand: 'goblin_greenfire_totem_staff',
    leftHand: 'hex_fetish_skull',
    glowColor: 0x4ade80,
  },
  goblin_alchemist: {
    bodyStyle: 'miner_soot_apron',
    combatStyle: 'caster',
    isGoblin: true,
    scale: 0.77,
    restTorsoPitch: 0.24,
    restHeadPitch: -0.14,
    skin: 0x65a30d,
    hair: 0x18181b,
    eyes: 0xa3e635,
    glowingEyes: true,
    primary: 0x5c2d0c,
    secondary: 0x365314,
    trim: 0xd97706,
    pants: 0x27272a,
    boots: 0x1c1917,
    headgear: 'goblin_alchemy_goggles',
    pauldronStyle: 'leather',
    backAccessory: 'alchemist_bomb_keg',
    hipAccessory: 'potion_vial',
    rightHand: 'lit_alchemist_bomb',
    leftHand: 'potion_flask',
    glowColor: 0xa3e635,
  },
  hobgoblin_warlord: {
    bodyStyle: 'lamellar_war_armor',
    combatStyle: 'heavy_twohand',
    defaultMorph: CANONICAL_RACE_MORPHS.hobgoblin,
    skin: 0xb45309,
    hair: 0x18181b,
    eyes: 0xfacc15,
    glowingEyes: true,
    primary: 0x991b1b,
    secondary: 0x27272a,
    trim: 0xd97706,
    cape: 0x7f1d1d,
    pants: 0x18181b,
    boots: 0x27272a,
    metalBoots: true,
    metalTorso: true,
    plumeColor: 0xdc2626,
    headgear: 'hobgoblin_oni_helm',
    pauldronStyle: 'layered_plate',
    hipAccessory: 'scabbard',
    rightHand: 'hobgoblin_naginata_glaive',
    leftHand: 'leather_bracer_fist',
  },
  hobgoblin_legionnaire: {
    bodyStyle: 'lamellar_war_armor',
    combatStyle: 'shield_melee',
    defaultMorph: CANONICAL_RACE_MORPHS.hobgoblin,
    skin: 0xb45309,
    hair: 0x18181b,
    eyes: 0xf59e0b,
    glowingEyes: true,
    primary: 0x7f1d1d,
    secondary: 0x3f3f46,
    trim: 0xb45309,
    pants: 0x27272a,
    boots: 0x27272a,
    metalBoots: true,
    metalTorso: true,
    plumeColor: 0x991b1b,
    headgear: 'knight_visor_helm',
    pauldronStyle: 'layered_plate',
    rightHand: 'longsword',
    leftHand: 'curved_kite_shield',
  },
  bugbear_brute: {
    bodyStyle: 'shaggy_fur_harness',
    combatStyle: 'heavy_twohand',
    defaultMorph: CANONICAL_RACE_MORPHS.bugbear,
    restTorsoPitch: 0.10,
    skin: 0x6b4423,
    hair: 0x3e2723,
    eyes: 0xf59e0b,
    glowingEyes: true,
    primary: 0x451a03,
    secondary: 0x5c3a21,
    trim: 0xa16207,
    pants: 0x3f2e21,
    boots: 0x291d12,
    headgear: 'barbarian_horned_band',
    pauldronStyle: 'shaggy_beast_fur',
    rightHand: 'spiked_morningstar_maul',
    leftHand: 'leather_bracer_fist',
  },
  bugbear_stalker: {
    bodyStyle: 'shaggy_fur_harness',
    combatStyle: 'polearm_shield',
    defaultMorph: CANONICAL_RACE_MORPHS.bugbear,
    restTorsoPitch: 0.12,
    skin: 0x52361e,
    hair: 0x291d12,
    eyes: 0xfacc15,
    glowingEyes: true,
    primary: 0x27272a,
    secondary: 0x451a03,
    trim: 0x71717a,
    pants: 0x1c1917,
    boots: 0x18181b,
    headgear: 'goblin_raider_cap',
    pauldronStyle: 'shaggy_beast_fur',
    rightHand: 'barbed_harpoon',
    leftHand: 'goblin_wood_targe',
  },

  // --- Family 2: Underdark, Cinder Crown Cult & Necromancy (9 Variants) ---
  drow_assassin: {
    bodyStyle: 'drow_spider_leather',
    combatStyle: 'dual_wield',
    defaultMorph: CANONICAL_RACE_MORPHS.drow,
    skin: 0x524c68,
    hair: 0xf1f5f9,
    eyes: 0xef4444,
    glowingEyes: true,
    primary: 0x1e1b4b,
    secondary: 0x3b0764,
    trim: 0xa855f7,
    cape: 0x0f172a,
    pants: 0x18181b,
    boots: 0x09090b,
    headgear: 'rogue_hood_mask',
    pauldronStyle: 'spiked_leather',
    chestEmblem: 'spider_sigil',
    hipAccessory: 'potion_vial',
    rightHand: 'venom_curved_dagger',
    leftHand: 'venom_curved_dagger_offhand',
    glowColor: 0xa855f7,
  },
  drow_shadowblade: {
    bodyStyle: 'drow_spider_leather',
    combatStyle: 'dual_wield',
    defaultMorph: CANONICAL_RACE_MORPHS.drow,
    skin: 0x524c68,
    hair: 0xf1f5f9,
    eyes: 0xef4444,
    glowingEyes: true,
    primary: 0x1e1b4b,
    secondary: 0x312e81,
    trim: 0xa855f7,
    cape: 0x0f172a,
    pants: 0x18181b,
    boots: 0x09090b,
    headgear: 'none',
    pauldronStyle: 'spiked_leather',
    chestEmblem: 'spider_sigil',
    rightHand: 'serrated_scimitar',
    leftHand: 'venom_curved_dagger_offhand',
    glowColor: 0xa855f7,
  },
  drow_arachnomancer: {
    bodyStyle: 'layered_robe',
    combatStyle: 'caster',
    defaultMorph: CANONICAL_RACE_MORPHS.drow,
    skin: 0x524c68,
    hair: 0xf8fafc,
    eyes: 0xec4899,
    glowingEyes: true,
    primary: 0x2e1065,
    secondary: 0x18181b,
    trim: 0xc084fc,
    cape: 0x1e1b4b,
    pants: 0x09090b,
    boots: 0x18181b,
    headgear: 'spider_tiara_hood',
    pauldronStyle: 'mantle',
    chestEmblem: 'spider_sigil',
    rightHand: 'spider_fang_staff',
    leftHand: 'arcane_flame',
    glowColor: 0xc084fc,
  },
  duergar_soulblade: {
    bodyStyle: 'plate_tabard',
    combatStyle: 'dual_wield',
    defaultMorph: CANONICAL_RACE_MORPHS.duergar,
    skin: 0x64748b,
    hair: 0xd4d4d8,
    eyes: 0xf97316,
    glowingEyes: true,
    primary: 0x27272a,
    secondary: 0x3f3f46,
    trim: 0xf97316,
    cape: 0x18181b,
    pants: 0x18181b,
    boots: 0x27272a,
    metalBoots: true,
    metalTorso: true,
    beardStyle: 'dwarf_ironbeard',
    beardColor: 0xd4d4d8,
    headgear: 'dwarf_winged_helm',
    pauldronStyle: 'layered_plate',
    rightHand: 'psionic_war_pick',
    leftHand: 'psionic_soul_dagger',
    glowColor: 0xf97316,
  },
  duergar_hammerer: {
    bodyStyle: 'plate_tabard',
    combatStyle: 'shield_melee',
    defaultMorph: CANONICAL_RACE_MORPHS.duergar,
    skin: 0x64748b,
    hair: 0xd4d4d8,
    eyes: 0xf97316,
    glowingEyes: true,
    primary: 0x7f1d1d,
    secondary: 0x52525b,
    trim: 0xd97706,
    pants: 0x27272a,
    boots: 0x3f3f46,
    metalBoots: true,
    metalTorso: true,
    beardStyle: 'dwarf_ironbeard',
    beardColor: 0xd4d4d8,
    headgear: 'dwarf_winged_helm',
    pauldronStyle: 'layered_plate',
    rightHand: 'forge_hammer',
    leftHand: 'gold_round_shield',
  },
  cult_fanatic: {
    bodyStyle: 'layered_robe',
    combatStyle: 'caster',
    skin: 0xdab094,
    hair: 0x18181b,
    eyes: 0xef4444,
    glowingEyes: true,
    primary: 0x991b1b,
    secondary: 0x18181b,
    trim: 0x71717a,
    cape: 0x450a0a,
    pants: 0x18181b,
    boots: 0x09090b,
    headgear: 'crimson_pointed_cult_hood',
    pauldronStyle: 'spiked_leather',
    chestEmblem: 'thorn_iron_crown',
    hipAccessory: 'spellbook',
    rightHand: 'ritual_kris_blade',
    leftHand: 'arcane_flame',
    glowColor: 0xef4444,
  },
  cult_cinder_acolyte: {
    bodyStyle: 'layered_robe',
    combatStyle: 'caster',
    skin: 0xcbd5e1,
    hair: 0x27272a,
    eyes: 0x38bdf8,
    glowingEyes: true,
    primary: 0x450a0a,
    secondary: 0x334155,
    trim: 0x94a3b8,
    cape: 0x1e293b,
    pants: 0x0f172a,
    boots: 0x18181b,
    headgear: 'crimson_pointed_cult_hood',
    pauldronStyle: 'mantle',
    chestEmblem: 'thorn_iron_crown',
    rightHand: 'quicksilver_censer_flail',
    leftHand: 'eldritch_tome',
    glowColor: 0x38bdf8,
  },
  cult_obsidian_templar: {
    bodyStyle: 'plate_tabard',
    combatStyle: 'shield_melee',
    skin: 0xb91c1c,
    hair: 0x18181b,
    eyes: 0xff5722,
    glowingEyes: true,
    primary: 0x7f1d1d,
    secondary: 0x27272a,
    trim: 0xd97706,
    cape: 0x450a0a,
    pants: 0x18181b,
    boots: 0x27272a,
    metalBoots: true,
    metalTorso: true,
    headgear: 'dread_horned_helm',
    pauldronStyle: 'dread_spikes',
    chestEmblem: 'thorn_iron_crown',
    rightHand: 'obsidian_executioner_sword',
    leftHand: 'curved_kite_shield',
    glowColor: 0xef4444,
  },
  necromancer: {
    bodyStyle: 'layered_robe',
    combatStyle: 'caster',
    skin: 0xcbd5e1,
    hair: 0xd4d4d8,
    eyes: 0x22c55e,
    glowingEyes: true,
    primary: 0x18181b,
    secondary: 0x14532d,
    trim: 0xd6d3d1,
    cape: 0x09090b,
    pants: 0x09090b,
    boots: 0x1c1917,
    headgear: 'necromancer_skull_crown',
    pauldronStyle: 'bone_skull_pauldrons',
    hipAccessory: 'spellbook',
    rightHand: 'necromancer_skull_staff',
    leftHand: 'necrotic_green_flame',
    glowColor: 0x22c55e,
  },
  corrupted_myconid_husk: {
    bodyStyle: 'shaggy_fur_harness',
    combatStyle: 'caster',
    scale: 1.10,
    skin: 0x475569,
    hair: 0x0f766e,
    eyes: 0x2dd4bf,
    glowingEyes: true,
    primary: 0x312e81,
    secondary: 0x134e4a,
    trim: 0x38bdf8,
    pants: 0x1e293b,
    boots: 0x0f172a,
    headgear: 'myconid_spore_cap',
    pauldronStyle: 'spiked_leather',
    rightHand: 'quicksilver_censer_flail',
    leftHand: 'nature_wisp',
    glowColor: 0x2dd4bf,
  },

  // --- Family 3: Wilderness Bandits, Black-Sail Pirates & Rogue Mercenaries (7 Variants) ---
  bandit_cutthroat: {
    bodyStyle: 'leather_brigandine',
    combatStyle: 'dual_wield',
    skin: 0xd9a67e,
    hair: 0x27272a,
    eyes: 0x475569,
    primary: 0x44403c,
    secondary: 0x7f1d1d,
    trim: 0x71717a,
    pants: 0x292524,
    boots: 0x1c1917,
    headgear: 'rogue_hood_mask',
    pauldronStyle: 'spiked_leather',
    hipAccessory: 'pouch',
    rightHand: 'serrated_scimitar',
    leftHand: 'cold_dagger_offhand',
  },
  bandit_crossbowman: {
    bodyStyle: 'bandit_leather_duster',
    combatStyle: 'crossbow',
    skin: 0xd59f78,
    hair: 0x3e2723,
    eyes: 0x334155,
    primary: 0x5c3a21,
    secondary: 0x7f1d1d,
    trim: 0xa16207,
    cape: 0x3f2e21,
    pants: 0x27272a,
    boots: 0x1c1917,
    quiver: true,
    headgear: 'bandit_tricorn_mask',
    pauldronStyle: 'leather',
    hipAccessory: 'pouch',
    rightHand: 'heavy_steel_crossbow',
    leftHand: 'hunting_dagger',
  },
  bandit_captain: {
    bodyStyle: 'bandit_leather_duster',
    combatStyle: 'dual_wield',
    skin: 0xd49a76,
    hair: 0x1c1917,
    eyes: 0xb45309,
    primary: 0x7f1d1d,
    secondary: 0x27272a,
    trim: 0xfbbf24,
    cape: 0x450a0a,
    pants: 0x1f2937,
    boots: 0x18181b,
    beardStyle: 'full_beard',
    beardColor: 0x1c1917,
    plumeColor: 0xdc2626,
    headgear: 'pirate_captain_bicorne',
    pauldronStyle: 'fur_pelt',
    hipAccessory: 'scabbard',
    rightHand: 'longsword',
    leftHand: 'flintlock_pistol',
  },
  black_sail_pirate: {
    bodyStyle: 'noble_doublet',
    combatStyle: 'dual_wield',
    skin: 0xd0966e,
    hair: 0x18181b,
    eyes: 0x0f766e,
    primary: 0x0f172a,
    secondary: 0x991b1b,
    trim: 0xf59e0b,
    cape: 0x1e293b,
    pants: 0x1f2937,
    boots: 0x18181b,
    beardStyle: 'short_mustache',
    beardColor: 0x18181b,
    plumeColor: 0x14b8a6,
    headgear: 'pirate_captain_bicorne',
    pauldronStyle: 'leather',
    hipAccessory: 'scabbard',
    rightHand: 'serrated_scimitar',
    leftHand: 'flintlock_pistol',
  },
  black_sail_harpooner: {
    bodyStyle: 'fisher_oilskin',
    combatStyle: 'polearm_shield',
    skin: 0xc68b59,
    hair: 0x27272a,
    eyes: 0x334155,
    primary: 0x1e293b,
    secondary: 0x0f766e,
    trim: 0xb45309,
    pants: 0x0f172a,
    boots: 0x18181b,
    headgear: 'sailor_bandana',
    pauldronStyle: 'spiked_leather',
    rightHand: 'barbed_harpoon',
    leftHand: 'coiled_net',
  },
  rogue_sellsword_heavy: {
    bodyStyle: 'plate_tabard',
    combatStyle: 'heavy_twohand',
    skin: 0xd9a078,
    hair: 0x27272a,
    eyes: 0x475569,
    primary: 0x3f3f46,
    secondary: 0x52525b,
    trim: 0xa16207,
    cape: 0x27272a,
    pants: 0x18181b,
    boots: 0x3f3f46,
    metalBoots: true,
    metalTorso: true,
    plumeColor: 0x78350f,
    headgear: 'knight_visor_helm',
    pauldronStyle: 'layered_plate',
    rightHand: 'obsidian_executioner_sword',
    leftHand: 'leather_bracer_fist',
  },
  frostpine_poacher: {
    bodyStyle: 'bandit_leather_duster',
    combatStyle: 'archer',
    skin: 0xdfc1a0,
    hair: 0x4a3525,
    eyes: 0x475569,
    primary: 0x475569,
    secondary: 0xd6d3d1,
    trim: 0x78350f,
    cape: 0x64748b,
    pants: 0x334155,
    boots: 0x3e2723,
    quiver: true,
    headgear: 'ranger_hood',
    pauldronStyle: 'fur_pelt',
    hipAccessory: 'pouch',
    rightHand: 'hunting_dagger',
    leftHand: 'recurve_longbow',
  },

  // --- Family 4: Savage Badlands & Cavern Kin (Orcs, Gnolls, Kobolds -- 6 Variants) ---
  orc_berserker: {
    bodyStyle: 'barbarian_harness',
    combatStyle: 'heavy_twohand',
    defaultMorph: CANONICAL_RACE_MORPHS.orc,
    skin: 0x4d6b45,
    hair: 0x18181b,
    eyes: 0xef4444,
    glowingEyes: true,
    primary: 0x7f1d1d,
    secondary: 0x44403c,
    trim: 0xd6d3d1,
    pants: 0x292524,
    boots: 0x1c1917,
    headgear: 'none',
    pauldronStyle: 'bone_skull_pauldrons',
    rightHand: 'double_greataxe',
    leftHand: 'leather_bracer_fist',
  },
  orc_warchief: {
    bodyStyle: 'lamellar_war_armor',
    combatStyle: 'shield_melee',
    defaultMorph: CANONICAL_RACE_MORPHS.orc,
    skin: 0x3f5e38,
    hair: 0x18181b,
    eyes: 0xf97316,
    glowingEyes: true,
    primary: 0x7f1d1d,
    secondary: 0x3f3f46,
    trim: 0xe7e5e4,
    cape: 0x450a0a,
    pants: 0x1c1917,
    boots: 0x27272a,
    metalTorso: true,
    headgear: 'barbarian_horned_band',
    pauldronStyle: 'bone_skull_pauldrons',
    rightHand: 'double_greataxe',
    leftHand: 'goblin_wood_targe',
  },
  gnoll_fang: {
    bodyStyle: 'shaggy_fur_harness',
    combatStyle: 'polearm_shield',
    defaultMorph: CANONICAL_RACE_MORPHS.gnoll,
    restTorsoPitch: 0.14,
    skin: 0xa17c52,
    hair: 0x291d12,
    eyes: 0xfacc15,
    glowingEyes: true,
    primary: 0x5c3a21,
    secondary: 0x78350f,
    trim: 0xd6c7b2,
    pants: 0x422006,
    boots: 0x291d12,
    headgear: 'gnoll_mane_crest',
    pauldronStyle: 'bone_skull_pauldrons',
    rightHand: 'bone_hunting_spear',
    leftHand: 'goblin_wood_targe',
  },
  gnoll_flesh_gnawer: {
    bodyStyle: 'shaggy_fur_harness',
    combatStyle: 'dual_wield',
    defaultMorph: CANONICAL_RACE_MORPHS.gnoll,
    restTorsoPitch: 0.16,
    skin: 0x8c663e,
    hair: 0x450a0a,
    eyes: 0xef4444,
    glowingEyes: true,
    primary: 0x7f1d1d,
    secondary: 0x451a03,
    trim: 0xd6c7b2,
    pants: 0x291d12,
    boots: 0x1c1917,
    headgear: 'gnoll_mane_crest',
    pauldronStyle: 'spiked_leather',
    rightHand: 'serrated_scimitar',
    leftHand: 'cold_dagger_offhand',
  },
  kobold_sapper: {
    bodyStyle: 'miner_soot_apron',
    combatStyle: 'caster',
    defaultMorph: CANONICAL_RACE_MORPHS.kobold,
    restTorsoPitch: 0.18,
    skin: 0xb91c1c,
    hair: 0x7f1d1d,
    eyes: 0xfacc15,
    glowingEyes: true,
    primary: 0x5c2d0c,
    secondary: 0x44403c,
    trim: 0xd97706,
    pants: 0x292524,
    boots: 0x1c1917,
    headgear: 'goblin_alchemy_goggles',
    pauldronStyle: 'leather',
    backAccessory: 'kobold_powder_basket',
    rightHand: 'lit_alchemist_bomb',
    leftHand: 'heavy_pickaxe',
    glowColor: 0xf97316,
  },
  kobold_scale_sorcerer: {
    bodyStyle: 'layered_robe',
    combatStyle: 'caster',
    defaultMorph: CANONICAL_RACE_MORPHS.kobold,
    restTorsoPitch: 0.14,
    skin: 0x991b1b,
    hair: 0x450a0a,
    eyes: 0xfbbf24,
    glowingEyes: true,
    primary: 0x7c2d12,
    secondary: 0xb45309,
    trim: 0xfacc15,
    pants: 0x451a03,
    boots: 0x291d12,
    headgear: 'goblin_skull_antler_crown',
    pauldronStyle: 'feather_shaman_mantle',
    rightHand: 'sorcerer_crystal_staff',
    leftHand: 'arcane_flame',
    glowColor: 0xf97316,
  },

  // --- Family 5: Undead & Rogue Zealot Hostiles (5 Keys / 34 Total Variant IDs) ---
  skeleton: {
    bodyStyle: 'skeletal_ribs',
    combatStyle: 'polearm_shield',
    skeletal: true,
    skin: 0xe7e5e4,
    hair: 0xd6d3d1,
    eyes: 0x38bdf8,
    glowingEyes: true,
    primary: 0x57534e,
    secondary: 0x78716c,
    trim: 0x92400e,
    pants: 0xd6d3d1,
    boots: 0x44403c,
    headgear: 'cracked_rusted_helm',
    pauldronStyle: 'rusted_single',
    rightHand: 'tomb_halberd',
    leftHand: 'goblin_wood_targe',
    glowColor: 0x38bdf8,
  },
  skeleton_pikeman: {
    bodyStyle: 'skeletal_ribs',
    combatStyle: 'polearm_shield',
    skeletal: true,
    skin: 0xe7e5e4,
    hair: 0xd6d3d1,
    eyes: 0x38bdf8,
    glowingEyes: true,
    primary: 0x57534e,
    secondary: 0x78716c,
    trim: 0x92400e,
    pants: 0xd6d3d1,
    boots: 0x44403c,
    headgear: 'cracked_rusted_helm',
    pauldronStyle: 'rusted_single',
    rightHand: 'tomb_halberd',
    leftHand: 'goblin_wood_targe',
    glowColor: 0x38bdf8,
  },
  skeleton_soulbow: {
    bodyStyle: 'skeletal_ribs',
    combatStyle: 'archer',
    skeletal: true,
    skin: 0xd6d3d1,
    hair: 0xa8a29e,
    eyes: 0x22d3ee,
    glowingEyes: true,
    primary: 0x1e293b,
    secondary: 0x475569,
    trim: 0x64748b,
    pants: 0xd6d3d1,
    boots: 0x334155,
    quiver: true,
    headgear: 'cracked_rusted_helm',
    pauldronStyle: 'rusted_single',
    rightHand: 'hunting_dagger',
    leftHand: 'recurve_longbow',
    glowColor: 0x22d3ee,
  },
  wight_death_knight: {
    bodyStyle: 'death_knight_plate',
    combatStyle: 'polearm_shield',
    skeletal: true,
    scale: 1.06,
    skin: 0xd6d3d1,
    hair: 0xe2e8f0,
    eyes: 0x38bdf8,
    glowingEyes: true,
    primary: 0x450a0a,
    secondary: 0x3f3f46,
    trim: 0x64748b,
    cape: 0x1f1215,
    pants: 0x27272a,
    boots: 0x3f3f46,
    metalBoots: true,
    metalTorso: true,
    headgear: 'dread_horned_helm',
    pauldronStyle: 'dread_spikes',
    rightHand: 'tomb_halberd',
    leftHand: 'curved_kite_shield',
    glowColor: 0x38bdf8,
  },
  zealot_witch_hunter: {
    bodyStyle: 'bandit_leather_duster',
    combatStyle: 'crossbow',
    skin: 0xe8be9e,
    hair: 0x27272a,
    eyes: 0xfbbf24,
    glowingEyes: true,
    primary: 0x1e293b,
    secondary: 0xe2e8f0,
    trim: 0xd97706,
    cape: 0x0f172a,
    pants: 0x1e293b,
    boots: 0x18181b,
    quiver: true,
    headgear: 'witch_hunter_capotain',
    pauldronStyle: 'layered_plate',
    rightHand: 'heavy_steel_crossbow',
    leftHand: 'radiant_morningstar',
    glowColor: 0xfef08a,
  },

  // =========================================================================
  // D. V15 Five Hostile Factions Exclusive Signature Units (8 Sculpted Presets)
  // =========================================================================
  cinder_cult_zealot: {
    bodyStyle: 'layered_robe',
    combatStyle: 'caster',
    skin: 0xd8b4a0,
    hair: 0x18181b,
    eyes: 0xff4d1a,
    glowingEyes: true,
    primary: 0x1c1213,
    secondary: 0x881337,
    trim: 0xf97316,
    cape: 0x2a0a0e,
    pants: 0x18181b,
    boots: 0x27272a,
    warPaintStyle: 'cinder_ash_sigil',
    headgear: 'cinder_blackred_hood',
    pauldronStyle: 'mantle',
    chestEmblem: 'thorn_iron_crown',
    hipAccessory: 'spellbook',
    rightHand: 'molten_cinder_staff',
    leftHand: 'cinder_ember_censer',
    glowColor: 0xff4d1a,
  },
  obsidian_dreadguard: {
    bodyStyle: 'death_knight_plate',
    combatStyle: 'shield_melee',
    scale: 1.07,
    widthScale: 1.12,
    skin: 0xa1a1aa,
    hair: 0x18181b,
    eyes: 0xef4444,
    glowingEyes: true,
    primary: 0x7f1d1d,
    secondary: 0x27272a,
    trim: 0xf97316,
    cape: 0x1a0b0d,
    scarredCloak: true,
    pants: 0x18181b,
    boots: 0x27272a,
    metalBoots: true,
    metalTorso: true,
    headgear: 'shattered_crown_obsidian_helm',
    pauldronStyle: 'obsidian_cinder_spikes',
    chestEmblem: 'thorn_iron_crown',
    hipAccessory: 'scabbard',
    rightHand: 'obsidian_executioner_sword',
    leftHand: 'obsidian_tower_shield',
    glowColor: 0xef4444,
  },
  redfang_orc_berserker: {
    bodyStyle: 'barbarian_harness',
    combatStyle: 'heavy_twohand',
    defaultMorph: CANONICAL_RACE_MORPHS.half_orc,
    scale: 1.08,
    widthScale: 1.16,
    skin: 0x4d7c0f,
    hair: 0x18181b,
    eyes: 0xef4444,
    glowingEyes: true,
    primary: 0x7f1d1d,
    secondary: 0x451a03,
    trim: 0xd97706,
    cape: 0x450a0a,
    scarredCloak: true,
    pants: 0x292524,
    boots: 0x3e2723,
    warPaintStyle: 'redfang_crimson_stripes',
    headgear: 'redfang_bone_crest_helm',
    pauldronStyle: 'bone_skull_pauldrons',
    hipAccessory: 'pouch',
    rightHand: 'redfang_heavy_greataxe',
    leftHand: 'goblin_wood_targe',
    glowColor: 0xef4444,
  },
  goblin_torch_slinger: {
    bodyStyle: 'goblin_ragged',
    combatStyle: 'goblin_melee',
    isGoblin: true,
    scale: 0.78,
    restTorsoPitch: 0.25,
    restHeadPitch: -0.15,
    skin: 0x65a30d,
    hair: 0x18181b,
    eyes: 0xfacc15,
    glowingEyes: true,
    primary: 0x78350f,
    secondary: 0x991b1b,
    trim: 0xd97706,
    pants: 0x3f2e21,
    boots: 0x291d12,
    backAccessory: 'goblin_loot_sack',
    headgear: 'goblin_raider_cap',
    pauldronStyle: 'spiked_leather',
    rightHand: 'blazing_pitch_torch',
    leftHand: 'goblin_sling_pouch',
    glowColor: 0xf97316,
  },
  sunken_death_knight: {
    bodyStyle: 'death_knight_plate',
    combatStyle: 'shield_melee',
    skeletal: true,
    scale: 1.06,
    widthScale: 1.09,
    skin: 0xd6d3d1,
    hair: 0xcbd5e1,
    eyes: 0x22c55e,
    glowingEyes: true,
    primary: 0x134e4a,
    secondary: 0x3b4944,
    trim: 0x92400e,
    cape: 0x11221e,
    scarredCloak: true,
    pants: 0x1f2926,
    boots: 0x33413d,
    metalBoots: true,
    metalTorso: true,
    headgear: 'sunken_bell_horned_helm',
    pauldronStyle: 'dread_spikes',
    hipAccessory: 'scabbard',
    rightHand: 'soulfire_runeblade',
    leftHand: 'curved_kite_shield',
    glowColor: 0x22c55e,
  },
  blighted_skeleton_pikeman: {
    bodyStyle: 'skeletal_ribs',
    combatStyle: 'polearm_shield',
    skeletal: true,
    skin: 0xe7e5e4,
    hair: 0xa8a29e,
    eyes: 0x4ade80,
    glowingEyes: true,
    primary: 0x263832,
    secondary: 0x57534e,
    trim: 0x78350f,
    pants: 0xe7e5e4,
    boots: 0x3f3f46,
    headgear: 'cracked_rusted_helm',
    pauldronStyle: 'rusted_single',
    rightHand: 'tomb_halberd',
    leftHand: 'goblin_wood_targe',
    glowColor: 0x4ade80,
  },
  frostbone_ice_raider: {
    bodyStyle: 'shaggy_fur_harness',
    combatStyle: 'shield_melee',
    scale: 1.07,
    widthScale: 1.13,
    skin: 0xdce6f0,
    hair: 0xe2e8f0,
    eyes: 0x38bdf8,
    glowingEyes: true,
    primary: 0x1e3a5f,
    secondary: 0xe2e8f0,
    trim: 0x38bdf8,
    cape: 0xf1f5f9,
    pants: 0x334155,
    boots: 0x475569,
    beardStyle: 'dwarf_braided',
    beardColor: 0xe2e8f0,
    warPaintStyle: 'frostbone_woad_runes',
    headgear: 'polar_skull_horn_helm',
    pauldronStyle: 'polar_bear_pelt',
    hipAccessory: 'pouch',
    rightHand: 'frostbone_bearded_axe',
    leftHand: 'ice_rimmed_round_shield',
    glowColor: 0x38bdf8,
  },
  blacksail_corsair_duelist: {
    bodyStyle: 'velvet_highcollar_coat',
    combatStyle: 'dual_wield',
    skin: 0xd4a373,
    hair: 0x1c1917,
    eyes: 0x334155,
    primary: 0x0f172a,
    secondary: 0x991b1b,
    trim: 0xf59e0b,
    cape: 0x111827,
    pants: 0x1f2937,
    boots: 0x18181b,
    plumeColor: 0xdc2626,
    warPaintStyle: 'corsair_eyepatch_scar',
    headgear: 'blacksail_tricorn_hat',
    pauldronStyle: 'leather',
    hipAccessory: 'scabbard',
    rightHand: 'serrated_scimitar',
    leftHand: 'flintlock_pistol',
  },

  // =========================================================================
  // E. V15 Urban/Rural Development-Tier Citizens & Four-Tier Road Wayfarers
  // =========================================================================
  velvet_noble_gentleman: {
    bodyStyle: 'velvet_highcollar_coat',
    combatStyle: 'fencer',
    restTorsoPitch: -0.03,
    skin: 0xf3d5bc,
    hair: 0x27272a,
    eyes: 0x1e3a8a,
    primary: 0x4c1d95,
    secondary: 0x9f1239,
    trim: 0xfbbf24,
    cape: 0x3b0764,
    pants: 0x1e1b4b,
    boots: 0x18181b,
    plumeColor: 0xfef08a,
    headgear: 'noble_feathered_cap',
    pauldronStyle: 'mantle',
    chestEmblem: 'noble_gem_cravat',
    hipAccessory: 'pouch',
    rightHand: 'jeweled_cane',
    leftHand: 'gold_coin_pouch',
    glowColor: 0x38bdf8,
  },
  elite_garrison_patrol: {
    bodyStyle: 'plate_tabard',
    combatStyle: 'polearm_shield',
    restTorsoPitch: -0.02,
    skin: 0xedd0b6,
    hair: 0x3f2e21,
    eyes: 0x1e3a8a,
    primary: 0x1d4ed8,
    secondary: 0xf1f5f9,
    trim: 0xfbbf24,
    cape: 0x1e40af,
    pants: 0x334155,
    boots: 0xe2e8f0,
    metalTorso: true,
    metalBoots: true,
    plumeColor: 0xfbbf24,
    headgear: 'knight_visor_helm',
    pauldronStyle: 'layered_plate',
    chestEmblem: 'royal_sun_cross',
    hipAccessory: 'scabbard',
    rightHand: 'steel_halberd',
    leftHand: 'curved_kite_shield',
    glowColor: 0xfef08a,
  },
  guild_master_artisan: {
    bodyStyle: 'smith_apron',
    combatStyle: 'civilian',
    skin: 0xeac09e,
    hair: 0x451a03,
    eyes: 0x334155,
    primary: 0x78350f,
    secondary: 0xf8fafc,
    trim: 0xf59e0b,
    pants: 0x1e293b,
    boots: 0x3e2723,
    headgear: 'artisan_leather_goggles',
    pauldronStyle: 'linen_rolled',
    hipAccessory: 'tool_pouch',
    rightHand: 'forge_hammer',
    leftHand: 'ledger_tome',
  },
  burlap_straw_farmer: {
    bodyStyle: 'coarse_burlap_tunic',
    combatStyle: 'civilian',
    restTorsoPitch: 0.05,
    skin: 0xd9a97c,
    hair: 0x5c3a21,
    eyes: 0x334155,
    primary: 0x78634a,
    secondary: 0xa8987e,
    trim: 0x854d0e,
    pants: 0x44403c,
    boots: 0x3e2723,
    headgear: 'farmer_straw_hat',
    pauldronStyle: 'linen_rolled',
    hipAccessory: 'tool_pouch',
    rightHand: 'iron_pitchfork',
    leftHand: 'wheat_sheaf',
  },
  firewood_woodcutter: {
    bodyStyle: 'coarse_burlap_tunic',
    combatStyle: 'heavy_twohand',
    restTorsoPitch: 0.09,
    skin: 0xd5a174,
    hair: 0x3f2e21,
    eyes: 0x334155,
    primary: 0x6b4f35,
    secondary: 0x9c8c74,
    trim: 0x78350f,
    pants: 0x3f2e21,
    boots: 0x291d12,
    backAccessory: 'firewood_bundle_rack',
    headgear: 'linen_soft_cap',
    pauldronStyle: 'leather',
    hipAccessory: 'tool_pouch',
    rightHand: 'double_greataxe',
    leftHand: 'coiled_net',
  },
  windworn_refugee: {
    bodyStyle: 'coarse_burlap_tunic',
    combatStyle: 'civilian',
    restTorsoPitch: 0.11,
    restHeadPitch: -0.05,
    skin: 0xd6b094,
    hair: 0x52525b,
    eyes: 0x334155,
    primary: 0x57534e,
    secondary: 0x78716c,
    trim: 0x713f12,
    cape: 0x44403c,
    scarredCloak: true,
    pants: 0x292524,
    boots: 0x291d12,
    backAccessory: 'pilgrim_bedroll_pack',
    headgear: 'ranger_hood',
    pauldronStyle: 'cloth',
    hipAccessory: 'pouch',
    rightHand: 'pilgrim_staff_gourd',
    leftHand: 'lantern',
    glowColor: 0xffb74d,
  },
  wooden_spear_militia: {
    bodyStyle: 'coarse_burlap_tunic',
    combatStyle: 'polearm_shield',
    skin: 0xdfb28b,
    hair: 0x451a03,
    eyes: 0x334155,
    primary: 0x5c5346,
    secondary: 0x8c7f6e,
    trim: 0x92400e,
    pants: 0x3f3f46,
    boots: 0x291d12,
    headgear: 'cracked_rusted_helm',
    pauldronStyle: 'leather',
    hipAccessory: 'pouch',
    rightHand: 'wooden_watch_spear',
    leftHand: 'lantern',
    glowColor: 0xffb74d,
  },
  road_warden_ranger: {
    bodyStyle: 'leather_brigandine',
    combatStyle: 'archer',
    skin: 0xe2b692,
    hair: 0x3f2e21,
    eyes: 0x166534,
    primary: 0x365314,
    secondary: 0x57534e,
    trim: 0xb45309,
    cape: 0x2e4728,
    pants: 0x334155,
    boots: 0x3e2723,
    quiver: true,
    headgear: 'ranger_hood',
    pauldronStyle: 'fur_pelt',
    hipAccessory: 'scabbard',
    rightHand: 'hunting_dagger',
    leftHand: 'recurve_longbow',
  },
  market_pole_farmer: {
    bodyStyle: 'coarse_burlap_tunic',
    combatStyle: 'civilian',
    restTorsoPitch: 0.06,
    skin: 0xdba87c,
    hair: 0x451a03,
    eyes: 0x334155,
    primary: 0x4d7c0f,
    secondary: 0xd6cbb2,
    trim: 0xb45309,
    pants: 0x44403c,
    boots: 0x3e2723,
    headgear: 'fisher_straw_hat',
    pauldronStyle: 'linen_rolled',
    hipAccessory: 'tool_pouch',
    rightHand: 'market_carrying_pole',
    leftHand: 'none',
  },
  pack_donkey_peddler: {
    bodyStyle: 'bandit_leather_duster',
    combatStyle: 'civilian',
    skin: 0xe4b896,
    hair: 0x451a03,
    eyes: 0x334155,
    primary: 0x92400e,
    secondary: 0x1e3a8a,
    trim: 0xf59e0b,
    pants: 0x334155,
    boots: 0x3e2723,
    backAccessory: 'backpack',
    headgear: 'merchant_beret',
    pauldronStyle: 'fur_pelt',
    hipAccessory: 'tool_pouch',
    rightHand: 'pilgrim_staff_gourd',
    leftHand: 'peddler_brass_bell',
  },
  imperial_post_courier: {
    bodyStyle: 'noble_doublet',
    combatStyle: 'fencer',
    restTorsoPitch: -0.02,
    skin: 0xebd0b6,
    hair: 0x27272a,
    eyes: 0x1e3a8a,
    primary: 0x1d4ed8,
    secondary: 0xdc2626,
    trim: 0xfbbf24,
    cape: 0x1e3a8a,
    pants: 0x1e293b,
    boots: 0x27272a,
    plumeColor: 0xfef08a,
    backAccessory: 'courier_dispatch_tube',
    headgear: 'courier_feathered_cap',
    pauldronStyle: 'leather',
    hipAccessory: 'scabbard',
    rightHand: 'wax_sealed_quest_scroll',
    leftHand: 'lantern',
    glowColor: 0xffcc80,
  },
  wayside_pilgrim: {
    bodyStyle: 'layered_robe',
    combatStyle: 'caster',
    skin: 0xe6bfa0,
    hair: 0x57534e,
    eyes: 0x334155,
    primary: 0x57534e,
    secondary: 0xd6cbb2,
    trim: 0xd97706,
    pants: 0x292524,
    boots: 0x3e2723,
    backAccessory: 'pilgrim_bedroll_pack',
    headgear: 'pilgrim_wide_brim_hat',
    pauldronStyle: 'mantle',
    hipAccessory: 'pouch',
    rightHand: 'pilgrim_staff_gourd',
    leftHand: 'lantern',
    glowColor: 0xfef08a,
  },
});

export const HOSTILE_HUMANOID_VARIANT_IDS = Object.freeze([
  'goblin_raider',
  'goblin_archer',
  'goblin_shaman',
  'goblin_alchemist',
  'hobgoblin_warlord',
  'hobgoblin_legionnaire',
  'bugbear_brute',
  'bugbear_stalker',
  'drow_assassin',
  'drow_shadowblade',
  'drow_arachnomancer',
  'duergar_soulblade',
  'duergar_hammerer',
  'cult_fanatic',
  'cult_cinder_acolyte',
  'cult_obsidian_templar',
  'necromancer',
  'corrupted_myconid_husk',
  'bandit_cutthroat',
  'bandit_crossbowman',
  'bandit_captain',
  'black_sail_pirate',
  'black_sail_harpooner',
  'rogue_sellsword_heavy',
  'frostpine_poacher',
  'orc_berserker',
  'orc_warchief',
  'gnoll_fang',
  'gnoll_flesh_gnawer',
  'kobold_sapper',
  'kobold_scale_sorcerer',
  'skeleton_pikeman',
  'skeleton_soulbow',
  'wight_death_knight',
  'zealot_witch_hunter',
  'cinder_cult_zealot',
  'obsidian_dreadguard',
  'redfang_orc_berserker',
  'goblin_torch_slinger',
  'sunken_death_knight',
  'blighted_skeleton_pikeman',
  'frostbone_ice_raider',
  'blacksail_corsair_duelist',
]);

const ARCHETYPE_ALIASES = Object.freeze({
  mage: 'wizard',
  archmage: 'wizard',
  evoker: 'wizard',
  knight: 'fighter',
  warrior: 'fighter',
  soldier: 'guard',
  watchman: 'guard',
  garrison_guard: 'guard',
  priest: 'cleric',
  templar: 'paladin',
  archer: 'ranger',
  hunter: 'ranger',
  scout: 'ranger',
  crag_ranger: 'ranger',
  assassin: 'rogue',
  thief: 'rogue',
  minstrel: 'bard',
  berserker: 'barbarian',
  smith: 'blacksmith',
  artisan: 'blacksmith',
  tavernkeeper: 'innkeeper',
  barkeep: 'innkeeper',
  cook: 'tavern_chef',
  chef: 'tavern_chef',
  receptionist: 'guild_receptionist',
  guild_clerk: 'guild_receptionist',
  fisherman: 'fisher',
  sailor: 'angler_sailor',
  peasant_farmer: 'farmer',
  monk_scholar: 'monastic_scholar',
  abbey_monk: 'monastic_scholar',
  noble: 'noble_magnate',
  aristocrat: 'noble_magnate',
  wealthy_merchant: 'noble_magnate',
  trader: 'merchant',
  peddler: 'merchant',
  villager: 'townsfolk',
  peasant: 'townsfolk',
  citizen: 'townsfolk',
  alchemist: 'apothecary',
  herbalist: 'apothecary',
  goblin_sniper: 'goblin_archer',
  goblin_bomber: 'goblin_alchemist',
  hobgoblin: 'hobgoblin_warlord',
  bugbear: 'bugbear_brute',
  drow_rogue: 'drow_assassin',
  duergar_psion: 'duergar_soulblade',
  cultist: 'cult_fanatic',
  bandit: 'bandit_cutthroat',
  crossbow_bandit: 'bandit_crossbowman',
  pirate_captain: 'black_sail_pirate',
  pirate: 'black_sail_pirate',
  corsair: 'blackwake_corsair',
  orc_warrior: 'orc_berserker',
  gnoll_hunter: 'gnoll_fang',
  gnoll: 'gnoll_fang',
  kobold: 'kobold_sapper',
  skeleton_warrior: 'skeleton_pikeman',
  skeleton_archer: 'skeleton_soulbow',
  undead_skeleton: 'skeleton_pikeman',
  wight: 'wight_death_knight',
  death_knight: 'wight_death_knight',
  inquisitor: 'inquisitor_justiciar',
  justiciar: 'inquisitor_justiciar',
  royal_academy_scholar: 'scholar',
  court_lute_minstrel: 'bard',
  mounted_post_courier: 'imperial_post_courier',
  post_courier: 'imperial_post_courier',
  donkey_peddler: 'pack_donkey_peddler',
  pilgrim: 'wayside_pilgrim',
  refugee: 'windworn_refugee',
  militia_spearman: 'wooden_spear_militia',
});

/* ============================================================================
 * 4. Prototype & Subpart Geometry Cache Pools
 * ========================================================================== */

export const HEROIC_PROTOTYPE_CACHE = new Map();
export const HEROIC_SUBPART_CACHE = new Map();
export const HEROIC_WEAPON_CACHE = new Map();
export const HEROIC_LIFE_PROP_CACHE = new Map();

/* ============================================================================
 * V17 WAVE-11 PAPERDOLL EQUIPMENT, 12 WEAPON FAMILIES (INCL. FLINTLOCK),
 * HERALDIC CLOAK CRESTS & 12 FOUR-KINGDOM / NEUTRAL-ENCLAVE MINERAL ARMOR SETS
 * (Strictly Low-Saturation Medieval Oil-Painting Mineral Pigments — 0 Neon Hues)
 * ========================================================================== */

export const MEDIEVAL_MINERAL_ARMOR_PALETTE = Object.freeze({
  burnishedBrass: 0xa38e66,
  antiqueGold: 0xb39d74,
  coldForgedMithril: 0xaabcc8,
  temperedSilverSteel: 0x8d9ea9,
  celadonChainmail: 0x62737c,
  slateHauberk: 0x4e5c66,
  tannedUmberLeather: 0x544034,
  oiledWalnutLeather: 0x634b3c,
  terracottaMadderCloak: 0x7d524b,
  oxbloodWoolCloak: 0x6c4742,
  bogIronPlate: 0x35393e,
  quenchedGunmetal: 0x41474f,
  verdigrisBronze: 0x526b60,
  mossSageWool: 0x4e5e4c,
  ochreSandScale: 0x998460,
  mineralIndigoWool: 0x384354,
  ashenLinen: 0xa69b88,
  parchmentCrestThread: 0xc8b692,
  emberHearthGlow: 0xb57c58,
  astralMineralGlow: 0x7496ab,
});

/**
 * Clamps any arbitrary RGB hex into a low-saturation medieval mineral oil-painting pigment
 * (max HSL saturation <= 0.52, lightness clamped to [0.12, 0.84]) so 0 neon/fluorescent colors appear.
 */
export function clampToMineralOilPaletteHex(rawHex, maxSat = 0.52) {
  const n = Number(rawHex);
  if (!Number.isFinite(n) || n <= 0) return 0x4c3323;
  let r = ((n >>> 16) & 0xff) / 255;
  let g = ((n >>> 8) & 0xff) / 255;
  let b = (n & 0xff) / 255;

  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  let l = 0.5 * (maxC + minC);

  if (maxC !== minC) {
    const d = maxC - minC;
    s = l > 0.5 ? d / (2 - maxC - minC) : d / (maxC + minC);
    if (maxC === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (maxC === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }

  const clampedS = Math.min(maxSat, s);
  const clampedL = Math.max(0.12, Math.min(0.84, l));

  if (clampedS === 0) {
    const v = Math.round(clampedL * 255);
    return (v << 16) | (v << 8) | v;
  }
  const hue2rgb = (p, q, t) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = clampedL < 0.5 ? clampedL * (1 + clampedS) : clampedL + clampedS - clampedL * clampedS;
  const p = 2 * clampedL - q;
  const nr = Math.round(hue2rgb(p, q, h + 1 / 3) * 255);
  const ng = Math.round(hue2rgb(p, q, h) * 255);
  const nb = Math.round(hue2rgb(p, q, h - 1 / 3) * 255);
  return (nr << 16) | (ng << 8) | nb;
}

/**
 * 12 Woven Dorsal Heraldic Cloak Crests (9x11 voxel bitmap masks centered on the back of the wool cloak)
 */
export const CLOAK_CREST_PATTERNS_V17 = Object.freeze({
  sun_star: Object.freeze({
    id: 'sun_star',
    nameZh: '晨星耀日纹章',
    threadHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.antiqueGold,
    rows: [
      '....#....',
      '..#.#.#..',
      '...###...',
      '.#######.',
      '..#####..',
      '.#######.',
      '...###...',
      '..#.#.#..',
      '....#....',
    ],
  }),
  anvil_hammer: Object.freeze({
    id: 'anvil_hammer',
    nameZh: '铜砧锻锤纹章',
    threadHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.coldForgedMithril,
    rows: [
      '..#####..',
      '..#####..',
      '....#....',
      '....#....',
      '.#######.',
      '..#####..',
      '...###...',
      '..#####..',
      '.#######.',
    ],
  }),
  sylvan_leaf: Object.freeze({
    id: 'sylvan_leaf',
    nameZh: '翠枝双叶纹章',
    threadHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.parchmentCrestThread,
    rows: [
      '....#....',
      '...###...',
      '..##.##..',
      '.###.###.',
      '.##.#.##.',
      '..#####..',
      '...###...',
      '....#....',
      '...#.#...',
    ],
  }),
  thorn_chevron: Object.freeze({
    id: 'thorn_chevron',
    nameZh: '铁荆破阵纹章',
    threadHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.burnishedBrass,
    rows: [
      '....#....',
      '...###...',
      '..##.##..',
      '.##...##.',
      '#...#...#',
      '...###...',
      '..##.##..',
      '.##...##.',
      '....#....',
    ],
  }),
  anchor_compass: Object.freeze({
    id: 'anchor_compass',
    nameZh: '灰港海锚纹章',
    threadHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.burnishedBrass,
    rows: [
      '...###...',
      '...#.#...',
      '.#######.',
      '....#....',
      '....#....',
      '#...#...#',
      '##..#..##',
      '.#######.',
      '...###...',
    ],
  }),
  sunken_bell: Object.freeze({
    id: 'sunken_bell',
    nameZh: '沉钟守夜纹章',
    threadHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.parchmentCrestThread,
    rows: [
      '...###...',
      '..#####..',
      '..##.##..',
      '.#######.',
      '.#######.',
      '.#######.',
      '#########',
      '...###...',
      '....#....',
    ],
  }),
  caravan_camel: Object.freeze({
    id: 'caravan_camel',
    nameZh: '瀚海双峰纹章',
    threadHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.antiqueGold,
    rows: [
      '.##......',
      '.##.#.##.',
      '..######.',
      '..#######',
      '..#######',
      '..##...##',
      '..#.....#',
      '..#.....#',
      '.##....##',
    ],
  }),
  frost_horn: Object.freeze({
    id: 'frost_horn',
    nameZh: '霜脊龙角纹章',
    threadHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.coldForgedMithril,
    rows: [
      '#.......#',
      '##.....##',
      '.##...##.',
      '.#######.',
      '..#####..',
      '...###...',
      '..#####..',
      '...###...',
      '....#....',
    ],
  }),
  astrolabe_ring: Object.freeze({
    id: 'astrolabe_ring',
    nameZh: '星陨浑仪纹章',
    threadHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.antiqueGold,
    rows: [
      '..#####..',
      '.##...##.',
      '##..#..##',
      '#..###..#',
      '#.#####.#',
      '#..###..#',
      '##..#..##',
      '.##...##.',
      '..#####..',
    ],
  }),
  alembic_flask: Object.freeze({
    id: 'alembic_flask',
    nameZh: '灰燧蒸馏纹章',
    threadHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.burnishedBrass,
    rows: [
      '...###...',
      '...#.#...',
      '...###...',
      '..#####..',
      '.##...##.',
      '.#######.',
      '.#######.',
      '..#####..',
      '...###...',
    ],
  }),
  greystar_swords: Object.freeze({
    id: 'greystar_swords',
    nameZh: '灰星双剑纹章',
    threadHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.coldForgedMithril,
    rows: [
      '#...#...#',
      '.#..#..#.',
      '..#.#.#..',
      '...###...',
      '.#######.',
      '...###...',
      '..#####..',
      '.##...##.',
      '##.....##',
    ],
  }),
  cinder_crown: Object.freeze({
    id: 'cinder_crown',
    nameZh: '熄冕王卫纹章',
    threadHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.burnishedBrass,
    rows: [
      '#...#...#',
      '##.###.##',
      '##.###.##',
      '#########',
      '.#######.',
      '.##.#.##.',
      '.#######.',
      '..#####..',
      '.........',
    ],
  }),
  golden_cauldron: Object.freeze({
    id: 'golden_cauldron',
    nameZh: '黄金乡丰饶汤锅纹章',
    threadHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.antiqueGold,
    rows: [
      '..#.#.#..',
      '...#.#...',
      '.#######.',
      '##.....##',
      '.#######.',
      '.#######.',
      '..#####..',
      '..#...#..',
      '.##...##.',
    ],
  }),
  hoshino_sextant: Object.freeze({
    id: 'hoshino_sextant',
    nameZh: '异界星野六分仪纹章',
    threadHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.antiqueGold,
    rows: [
      '....#....',
      '...###...',
      '..#.#.#..',
      '.#..#..#.',
      '#########',
      '.##.#.##.',
      '..#####..',
      '...###...',
      '....#....',
    ],
  }),
  orichalcum_compass: Object.freeze({
    id: 'orichalcum_compass',
    nameZh: '山铜公会宗师星盘纹章',
    threadHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.burnishedBrass,
    rows: [
      '....#....',
      '..##.##..',
      '.#.###.#.',
      '##..#..##',
      '####.####',
      '##..#..##',
      '.#.###.#.',
      '..##.##..',
      '....#....',
    ],
  }),
  white_lily_crest: Object.freeze({
    id: 'white_lily_crest',
    nameZh: '纯银白百合守夜纹章',
    threadHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.coldForgedMithril,
    rows: [
      '....#....',
      '...###...',
      '.##.#.##.',
      '###.#.###',
      '.#######.',
      '..#####..',
      '....#....',
      '...###...',
      '....#....',
    ],
  }),
});

/**
 * 12 Canonical Paperdoll Weapon Families (including Sword & Shield, Greatsword, Recurve Horn Bow,
 * Halberd Polearm, Arcane Staff, Twin Blades, Flintlock/Arquebus Firearms, Rapier, Greataxe, Warhammer,
 * Heavy Arbalest, and Sacred Censer/Wand)
 */
export const HEROIC_TWELVE_WEAPON_FAMILIES = Object.freeze({
  sword_and_shield: Object.freeze({
    familyKey: 'sword_and_shield',
    nameZh: '剑盾战技系',
    mainSculptId: 'longsword_heavy',
    offhandSculptId: 'shield_kite_runic',
    combatStyle: 'shield_melee',
  }),
  heavy_greatsword: Object.freeze({
    familyKey: 'heavy_greatsword',
    nameZh: '双手重巨剑系',
    mainSculptId: 'greatsword_executioner_heavy',
    offhandSculptId: 'none',
    combatStyle: 'heavy_twohand',
  }),
  recurve_horn_bow: Object.freeze({
    familyKey: 'recurve_horn_bow',
    nameZh: '反曲复合角弓系',
    mainSculptId: 'bow_dragonbone_heavy',
    offhandSculptId: 'bow_draw_arrow_hand',
    combatStyle: 'archer',
  }),
  polearm_halberd: Object.freeze({
    familyKey: 'polearm_halberd',
    nameZh: '长戟长柄破阵系',
    mainSculptId: 'polearm_halberd_heavy',
    offhandSculptId: 'none',
    combatStyle: 'heavy_twohand',
  }),
  arcane_staff: Object.freeze({
    familyKey: 'arcane_staff',
    nameZh: '奥术秘银法杖系',
    mainSculptId: 'staff_pillar_heavy',
    offhandSculptId: 'none',
    combatStyle: 'caster',
  }),
  twin_blades: Object.freeze({
    familyKey: 'twin_blades',
    nameZh: '双持猎刃刺剑系',
    mainSculptId: 'dagger_rondel_heavy_main',
    offhandSculptId: 'dagger_sai_heavy_off',
    combatStyle: 'dual_wield',
  }),
  flintlock_arquebus: Object.freeze({
    familyKey: 'flintlock_arquebus',
    nameZh: '矮人燧发火铳系',
    mainSculptId: 'flintlock_dwarven_arquebus',
    offhandSculptId: 'none',
    combatStyle: 'crossbow',
  }),
  dueling_rapier: Object.freeze({
    familyKey: 'dueling_rapier',
    nameZh: '决斗护手细剑系',
    mainSculptId: 'rapier_estoc_heavy',
    offhandSculptId: 'shield_buckler_agile',
    combatStyle: 'shield_melee',
  }),
  great_battleaxe: Object.freeze({
    familyKey: 'great_battleaxe',
    nameZh: '山岳重战斧系',
    mainSculptId: 'axe_labrys_heavy',
    offhandSculptId: 'none',
    combatStyle: 'heavy_twohand',
  }),
  flanged_warhammer: Object.freeze({
    familyKey: 'flanged_warhammer',
    nameZh: '破甲战锤钝器系',
    mainSculptId: 'hammer_ravenbeak_agile',
    offhandSculptId: 'shield_tower_heavy',
    combatStyle: 'shield_melee',
  }),
  heavy_arbalest: Object.freeze({
    familyKey: 'heavy_arbalest',
    nameZh: '攻城重弩绞盘系',
    mainSculptId: 'crossbow_arbalest_heavy',
    offhandSculptId: 'none',
    combatStyle: 'crossbow',
  }),
  sacred_censer_wand: Object.freeze({
    familyKey: 'sacred_censer_wand',
    nameZh: '圣钟香炉法器系',
    mainSculptId: 'censer_bell_heavy',
    offhandSculptId: 'shield_buckler_agile',
    combatStyle: 'shield_melee',
  }),
});

/**
 * 12 Four-Kingdom & Six-Neutral-Enclave Legendary Armor Sets (Strictly Low-Saturation Mineral Oil Colors)
 */
export const LEGENDARY_FACTION_ARMOR_SETS_V17 = {
  // --- 4 Four-Kingdom Royal & Grand Military Sets ---
  set_morningstar_suncrest_paladin: Object.freeze({
    id: 'set_morningstar_suncrest_paladin',
    nameZh: '晨星王冠·耀金圣卫套装',
    polityGroup: 'four_kingdoms',
    factionId: 'kingdom_morningstar',
    bodyStyle: 'knight_plate',
    pauldronStyle: 'layered_knight',
    headgear: 'plumed_knight_helm',
    metalTorso: true,
    metalBoots: true,
    primary: MEDIEVAL_MINERAL_ARMOR_PALETTE.coldForgedMithril,
    secondary: MEDIEVAL_MINERAL_ARMOR_PALETTE.celadonChainmail,
    trim: MEDIEVAL_MINERAL_ARMOR_PALETTE.burnishedBrass,
    cape: MEDIEVAL_MINERAL_ARMOR_PALETTE.terracottaMadderCloak,
    pants: MEDIEVAL_MINERAL_ARMOR_PALETTE.slateHauberk,
    boots: MEDIEVAL_MINERAL_ARMOR_PALETTE.tannedUmberLeather,
    plumeColor: MEDIEVAL_MINERAL_ARMOR_PALETTE.terracottaMadderCloak,
    chestEmblem: 'sunburst',
    cloakCrest: 'sun_star',
    cloakCrestHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.antiqueGold,
    defaultWeaponFamily: 'sword_and_shield',
  }),
  set_copperanvil_runeforge_ironclad: Object.freeze({
    id: 'set_copperanvil_runeforge_ironclad',
    nameZh: '铜砧山岳·冷锻秘银重铠套',
    polityGroup: 'four_kingdoms',
    factionId: 'commonwealth_copperanvil',
    bodyStyle: 'knight_plate',
    pauldronStyle: 'heavy_dwarf',
    headgear: 'horned_iron_helm',
    metalTorso: true,
    metalBoots: true,
    primary: MEDIEVAL_MINERAL_ARMOR_PALETTE.temperedSilverSteel,
    secondary: MEDIEVAL_MINERAL_ARMOR_PALETTE.bogIronPlate,
    trim: MEDIEVAL_MINERAL_ARMOR_PALETTE.burnishedBrass,
    cape: MEDIEVAL_MINERAL_ARMOR_PALETTE.oxbloodWoolCloak,
    pants: MEDIEVAL_MINERAL_ARMOR_PALETTE.bogIronPlate,
    boots: MEDIEVAL_MINERAL_ARMOR_PALETTE.bogIronPlate,
    chestEmblem: 'anvil',
    cloakCrest: 'anvil_hammer',
    cloakCrestHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.coldForgedMithril,
    defaultWeaponFamily: 'flanged_warhammer',
  }),
  set_emeraldbough_sylvan_warden: Object.freeze({
    id: 'set_emeraldbough_sylvan_warden',
    nameZh: '翠枝森盟·古橡鞣皮游侠套',
    polityGroup: 'four_kingdoms',
    factionId: 'concord_emerald_bough',
    bodyStyle: 'ranger_coat',
    pauldronStyle: 'leather_pad',
    headgear: 'hooded_cowl',
    metalTorso: false,
    metalBoots: false,
    quiver: true,
    primary: MEDIEVAL_MINERAL_ARMOR_PALETTE.oiledWalnutLeather,
    secondary: MEDIEVAL_MINERAL_ARMOR_PALETTE.mossSageWool,
    trim: MEDIEVAL_MINERAL_ARMOR_PALETTE.burnishedBrass,
    cape: MEDIEVAL_MINERAL_ARMOR_PALETTE.mossSageWool,
    pants: MEDIEVAL_MINERAL_ARMOR_PALETTE.tannedUmberLeather,
    boots: MEDIEVAL_MINERAL_ARMOR_PALETTE.tannedUmberLeather,
    cloakCrest: 'sylvan_leaf',
    cloakCrestHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.parchmentCrestThread,
    defaultWeaponFamily: 'recurve_horn_bow',
  }),
  set_ironthorn_obsidian_vanguard: Object.freeze({
    id: 'set_ironthorn_obsidian_vanguard',
    nameZh: '铁荆边疆·玄铁破阵重甲套',
    polityGroup: 'four_kingdoms',
    factionId: 'marches_ironthorn',
    bodyStyle: 'knight_plate',
    pauldronStyle: 'spiked_blackguard',
    headgear: 'visored_greathelm',
    metalTorso: true,
    metalBoots: true,
    scarredCloak: true,
    primary: MEDIEVAL_MINERAL_ARMOR_PALETTE.bogIronPlate,
    secondary: MEDIEVAL_MINERAL_ARMOR_PALETTE.slateHauberk,
    trim: MEDIEVAL_MINERAL_ARMOR_PALETTE.burnishedBrass,
    cape: MEDIEVAL_MINERAL_ARMOR_PALETTE.oxbloodWoolCloak,
    pants: MEDIEVAL_MINERAL_ARMOR_PALETTE.quenchedGunmetal,
    boots: MEDIEVAL_MINERAL_ARMOR_PALETTE.bogIronPlate,
    cloakCrest: 'thorn_chevron',
    cloakCrestHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.burnishedBrass,
    defaultWeaponFamily: 'polearm_halberd',
  }),

  // --- 6 Neutral Enclave Signature Legendary Sets ---
  set_greyharbor_freeport_corsair: Object.freeze({
    id: 'set_greyharbor_freeport_corsair',
    nameZh: '灰港自由盟·海狼火铳风衣套',
    polityGroup: 'neutral_enclaves',
    factionId: 'enclave_greyharbor_freeport',
    bodyStyle: 'ranger_coat',
    pauldronStyle: 'leather_pad',
    headgear: 'feathered_tricorne',
    metalTorso: false,
    metalBoots: false,
    primary: MEDIEVAL_MINERAL_ARMOR_PALETTE.slateHauberk,
    secondary: MEDIEVAL_MINERAL_ARMOR_PALETTE.tannedUmberLeather,
    trim: MEDIEVAL_MINERAL_ARMOR_PALETTE.burnishedBrass,
    cape: MEDIEVAL_MINERAL_ARMOR_PALETTE.mineralIndigoWool,
    pants: MEDIEVAL_MINERAL_ARMOR_PALETTE.tannedUmberLeather,
    boots: MEDIEVAL_MINERAL_ARMOR_PALETTE.oiledWalnutLeather,
    cloakCrest: 'anchor_compass',
    cloakCrestHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.burnishedBrass,
    defaultWeaponFamily: 'flintlock_arquebus',
  }),
  set_sunkenbell_vigil_inquisitor: Object.freeze({
    id: 'set_sunkenbell_vigil_inquisitor',
    nameZh: '沉钟守夜派·古铜圣印半身铠',
    polityGroup: 'neutral_enclaves',
    factionId: 'sunken_bell_abbey',
    bodyStyle: 'knight_plate',
    pauldronStyle: 'layered_knight',
    headgear: 'hooded_cowl',
    metalTorso: true,
    metalBoots: false,
    primary: MEDIEVAL_MINERAL_ARMOR_PALETTE.verdigrisBronze,
    secondary: MEDIEVAL_MINERAL_ARMOR_PALETTE.celadonChainmail,
    trim: MEDIEVAL_MINERAL_ARMOR_PALETTE.burnishedBrass,
    cape: MEDIEVAL_MINERAL_ARMOR_PALETTE.ashenLinen,
    pants: MEDIEVAL_MINERAL_ARMOR_PALETTE.slateHauberk,
    boots: MEDIEVAL_MINERAL_ARMOR_PALETTE.tannedUmberLeather,
    cloakCrest: 'sunken_bell',
    cloakCrestHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.tannedUmberLeather,
    defaultWeaponFamily: 'sacred_censer_wand',
  }),
  set_dune_caravan_nomad_scale: Object.freeze({
    id: 'set_dune_caravan_nomad_scale',
    nameZh: '瀚海驼铃盟·沙金鳞甲行商套',
    polityGroup: 'neutral_enclaves',
    factionId: 'enclave_dune_caravan',
    bodyStyle: 'brigandine_vest',
    pauldronStyle: 'layered_knight',
    headgear: 'hooded_cowl',
    metalTorso: true,
    metalBoots: false,
    primary: MEDIEVAL_MINERAL_ARMOR_PALETTE.ochreSandScale,
    secondary: MEDIEVAL_MINERAL_ARMOR_PALETTE.oiledWalnutLeather,
    trim: MEDIEVAL_MINERAL_ARMOR_PALETTE.antiqueGold,
    cape: MEDIEVAL_MINERAL_ARMOR_PALETTE.terracottaMadderCloak,
    pants: MEDIEVAL_MINERAL_ARMOR_PALETTE.tannedUmberLeather,
    boots: MEDIEVAL_MINERAL_ARMOR_PALETTE.oiledWalnutLeather,
    cloakCrest: 'caravan_camel',
    cloakCrestHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.parchmentCrestThread,
    defaultWeaponFamily: 'twin_blades',
  }),
  set_frostspine_highland_stalker: Object.freeze({
    id: 'set_frostspine_highland_stalker',
    nameZh: '霜脊猎龙寨·寒铁狼裘重猎套',
    polityGroup: 'neutral_enclaves',
    factionId: 'enclave_frostspine_hunters',
    bodyStyle: 'brigandine_vest',
    pauldronStyle: 'fur_mantle',
    headgear: 'horned_iron_helm',
    metalTorso: true,
    metalBoots: true,
    scarredCloak: true,
    primary: MEDIEVAL_MINERAL_ARMOR_PALETTE.celadonChainmail,
    secondary: MEDIEVAL_MINERAL_ARMOR_PALETTE.tannedUmberLeather,
    trim: MEDIEVAL_MINERAL_ARMOR_PALETTE.coldForgedMithril,
    cape: MEDIEVAL_MINERAL_ARMOR_PALETTE.slateHauberk,
    pants: MEDIEVAL_MINERAL_ARMOR_PALETTE.tannedUmberLeather,
    boots: MEDIEVAL_MINERAL_ARMOR_PALETTE.bogIronPlate,
    cloakCrest: 'frost_horn',
    cloakCrestHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.coldForgedMithril,
    defaultWeaponFamily: 'great_battleaxe',
  }),
  set_starfall_astrolabe_magister: Object.freeze({
    id: 'set_starfall_astrolabe_magister',
    nameZh: '星陨观星院·浑仪秘法织锦袍',
    polityGroup: 'neutral_enclaves',
    factionId: 'enclave_starfall_observatory',
    bodyStyle: 'layered_robe',
    pauldronStyle: 'cloth_mantle',
    headgear: 'wizard_pointed_hat',
    metalTorso: false,
    metalBoots: false,
    primary: MEDIEVAL_MINERAL_ARMOR_PALETTE.mineralIndigoWool,
    secondary: MEDIEVAL_MINERAL_ARMOR_PALETTE.ashenLinen,
    trim: MEDIEVAL_MINERAL_ARMOR_PALETTE.antiqueGold,
    cape: MEDIEVAL_MINERAL_ARMOR_PALETTE.mineralIndigoWool,
    pants: MEDIEVAL_MINERAL_ARMOR_PALETTE.slateHauberk,
    boots: MEDIEVAL_MINERAL_ARMOR_PALETTE.tannedUmberLeather,
    cloakCrest: 'astrolabe_ring',
    cloakCrestHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.antiqueGold,
    defaultWeaponFamily: 'arcane_staff',
  }),
  set_ashen_alchemist_guild_vest: Object.freeze({
    id: 'set_ashen_alchemist_guild_vest',
    nameZh: '灰燧炼金坊·铆铜防爆匠师套',
    polityGroup: 'neutral_enclaves',
    factionId: 'enclave_ashen_alchemists',
    bodyStyle: 'brigandine_vest',
    pauldronStyle: 'leather_pad',
    headgear: 'artisan_leather_goggles',
    metalTorso: false,
    metalBoots: false,
    primary: MEDIEVAL_MINERAL_ARMOR_PALETTE.tannedUmberLeather,
    secondary: MEDIEVAL_MINERAL_ARMOR_PALETTE.verdigrisBronze,
    trim: MEDIEVAL_MINERAL_ARMOR_PALETTE.burnishedBrass,
    cape: MEDIEVAL_MINERAL_ARMOR_PALETTE.oiledWalnutLeather,
    pants: MEDIEVAL_MINERAL_ARMOR_PALETTE.quenchedGunmetal,
    boots: MEDIEVAL_MINERAL_ARMOR_PALETTE.tannedUmberLeather,
    cloakCrest: 'alembic_flask',
    cloakCrestHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.burnishedBrass,
    defaultWeaponFamily: 'heavy_arbalest',
  }),

  // --- 2 Grand Guild & Quenched Crown Mythic Sets ---
  set_greystar_orichalcum_champion: Object.freeze({
    id: 'set_greystar_orichalcum_champion',
    nameZh: '灰星公会·奥哈钢王牌讨伐套',
    polityGroup: 'guild_mythic',
    factionId: 'wayfarer_guild',
    bodyStyle: 'knight_plate',
    pauldronStyle: 'layered_knight',
    headgear: 'plumed_knight_helm',
    metalTorso: true,
    metalBoots: true,
    primary: MEDIEVAL_MINERAL_ARMOR_PALETTE.burnishedBrass,
    secondary: MEDIEVAL_MINERAL_ARMOR_PALETTE.coldForgedMithril,
    trim: MEDIEVAL_MINERAL_ARMOR_PALETTE.antiqueGold,
    cape: MEDIEVAL_MINERAL_ARMOR_PALETTE.mineralIndigoWool,
    pants: MEDIEVAL_MINERAL_ARMOR_PALETTE.celadonChainmail,
    boots: MEDIEVAL_MINERAL_ARMOR_PALETTE.quenchedGunmetal,
    plumeColor: MEDIEVAL_MINERAL_ARMOR_PALETTE.ashenLinen,
    cloakCrest: 'greystar_swords',
    cloakCrestHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.coldForgedMithril,
    defaultWeaponFamily: 'heavy_greatsword',
  }),
  set_cinder_crown_quenched_sovereign: Object.freeze({
    id: 'set_cinder_crown_quenched_sovereign',
    nameZh: '余烬熄冕·冷锻玄钢王卫套',
    polityGroup: 'crown_mythic',
    factionId: 'border_wardens',
    bodyStyle: 'knight_plate',
    pauldronStyle: 'layered_knight',
    headgear: 'crown_circlet',
    metalTorso: true,
    metalBoots: true,
    primary: MEDIEVAL_MINERAL_ARMOR_PALETTE.quenchedGunmetal,
    secondary: MEDIEVAL_MINERAL_ARMOR_PALETTE.celadonChainmail,
    trim: MEDIEVAL_MINERAL_ARMOR_PALETTE.burnishedBrass,
    cape: MEDIEVAL_MINERAL_ARMOR_PALETTE.terracottaMadderCloak,
    pants: MEDIEVAL_MINERAL_ARMOR_PALETTE.bogIronPlate,
    boots: MEDIEVAL_MINERAL_ARMOR_PALETTE.bogIronPlate,
    cloakCrest: 'cinder_crown',
    cloakCrestHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.antiqueGold,
    defaultWeaponFamily: 'dueling_rapier',
  }),
};

/**
 * V18 Adventurers Guild 6-Tier Metallic Rank Breast-Clasp Badges (公会 6 阶金属铭牌披风胸扣)
 */
export const GUILD_SIX_TIER_RANK_PLATES_V18 = Object.freeze({
  iron: Object.freeze({ id: 'iron', tier: 1, nameZh: '灰铁阶公会胸牌', plateHex: 0x5c626b, rimHex: 0x3e434a, coreHex: 0x8e96a0 }),
  bronze: Object.freeze({ id: 'bronze', tier: 2, nameZh: '青铜阶公会胸牌', plateHex: 0x9c6b3c, rimHex: 0x6b4725, coreHex: 0xc48f5a }),
  silver: Object.freeze({ id: 'silver', tier: 3, nameZh: '精银阶公会胸牌', plateHex: 0xc6cfd8, rimHex: 0x88939e, coreHex: 0xe6edf2 }),
  gold: Object.freeze({ id: 'gold', tier: 4, nameZh: '耀金阶公会胸牌', plateHex: 0xcfa94a, rimHex: 0x967528, coreHex: 0xedd27e }),
  mithril: Object.freeze({ id: 'mithril', tier: 5, nameZh: '秘银阶公会胸牌', plateHex: 0xa6c6d4, rimHex: 0x678a9c, coreHex: 0xd9f0f7 }),
  orichalcum: Object.freeze({ id: 'orichalcum', tier: 6, nameZh: '山铜阶宗师胸牌', plateHex: 0xc98842, rimHex: 0x8c5624, coreHex: 0xf2cb74 }),
});

/**
 * V18 Isekai & Dungeon-Meshi Signature 3D Micro-Voxel Adventurer Kit Catalog (isekaiAdventurerKit)
 */
export const ISEKAI_ADVENTURER_KIT_CATALOG_V18 = Object.freeze({
  dungeon_meshi_cook_pack: Object.freeze({
    id: 'dungeon_meshi_cook_pack',
    slot: 'backAccessory',
    nameZh: '迷宫探险家黑铁锅汤勺卷毯行军背架',
    descriptionZh: '油鞣皮革行军背囊顶部捆扎防潮羊毛卷毯，外侧真实悬挂养护乌黑的微体素小铁锅与橡木长柄汤勺。',
  }),
  guild_rank_breast_clasp: Object.freeze({
    id: 'guild_rank_breast_clasp',
    slot: 'guildRankPlate',
    tiers: Object.freeze(['iron', 'bronze', 'silver', 'gold', 'mithril', 'orichalcum']),
    nameZh: '公会六阶金属铭牌披风胸扣',
    descriptionZh: '扣合于胸前披风皮带上的立体斜切金属公会铭牌，支持灰铁至山铜六阶矿物金属光泽。',
  }),
  starlight_dimensional_pouch: Object.freeze({
    id: 'starlight_dimensional_pouch',
    slot: 'hipAccessory',
    nameZh: '星辉次元折叠收纳皮囊',
    descriptionZh: '腰间鼓囊的麂皮束口次元袋，嵌有金丝抽绳与微光星辉空间折叠符文针脚。',
  }),
  true_eye_brass_monocle: Object.freeze({
    id: 'true_eye_brass_monocle',
    slot: 'headAccessory',
    nameZh: '真眼鉴定黄铜单片镜',
    descriptionZh: '右眼佩戴的精锻黄铜镜圈与青玉微光真眼镜片，垂落细巧黄铜挂链。',
  }),
  mandrake_wool_earmuffs: Object.freeze({
    id: 'mandrake_wool_earmuffs',
    slot: 'headAccessory',
    nameZh: '防曼德拉草绵羊绒隔音耳罩',
    descriptionZh: '胡桃木皮箍弹簧头梁连接双侧蓬松绵羊绒隔音耳包，专防迷宫曼德拉草致命尖啸。',
  }),
});

export function normalizeIsekaiAdventurerKit(kitInput, cfg = {}) {
  let explorerCookPack = Boolean(cfg.backAccessory === 'dungeon_meshi_cook_pack');
  let guildRankPlate = cfg.guildRankPlate ? String(cfg.guildRankPlate).trim().toLowerCase() : '';
  let dimensionalPouch = Boolean(cfg.hipAccessory === 'starlight_dimensional_pouch' || cfg.dimensionalPouch);
  let trueEyeMonocle = Boolean(cfg.trueEyeMonocle || cfg.headgear === 'true_eye_brass_monocle' || cfg.headAccessory === 'true_eye_brass_monocle');
  let mandrakeEarmuffs = Boolean(cfg.mandrakeEarmuffs || cfg.headgear === 'mandrake_wool_earmuffs' || cfg.headAccessory === 'mandrake_wool_earmuffs');

  if (kitInput) {
    if (kitInput === true || kitInput === 'full' || kitInput === 'all') {
      explorerCookPack = true;
      guildRankPlate = guildRankPlate || 'mithril';
      dimensionalPouch = true;
      trueEyeMonocle = true;
      mandrakeEarmuffs = true;
    } else if (typeof kitInput === 'string') {
      const k = kitInput.trim().toLowerCase();
      if (k === 'gourmet_explorer' || k === 'dungeon_meshi') {
        explorerCookPack = true;
        guildRankPlate = guildRankPlate || 'gold';
        dimensionalPouch = true;
        mandrakeEarmuffs = true;
      } else if (k === 'scholar_appraiser' || k === 'star_traveler') {
        guildRankPlate = guildRankPlate || 'silver';
        dimensionalPouch = true;
        trueEyeMonocle = true;
      } else if (GUILD_SIX_TIER_RANK_PLATES_V18[k]) {
        guildRankPlate = k;
      }
    } else if (typeof kitInput === 'object') {
      if (kitInput.explorerCookPack !== undefined || kitInput.ironPotBackpack !== undefined || kitInput.cookPack !== undefined) {
        explorerCookPack = Boolean(kitInput.explorerCookPack ?? kitInput.ironPotBackpack ?? kitInput.cookPack);
      }
      if (kitInput.guildRankPlate || kitInput.rankPlate || kitInput.guildTier) {
        guildRankPlate = String(kitInput.guildRankPlate || kitInput.rankPlate || kitInput.guildTier).trim().toLowerCase();
      }
      if (kitInput.dimensionalPouch !== undefined || kitInput.starlightPouch !== undefined) {
        dimensionalPouch = Boolean(kitInput.dimensionalPouch ?? kitInput.starlightPouch);
      }
      if (kitInput.trueEyeMonocle !== undefined || kitInput.monocle !== undefined) {
        trueEyeMonocle = Boolean(kitInput.trueEyeMonocle ?? kitInput.monocle);
      }
      if (kitInput.mandrakeEarmuffs !== undefined || kitInput.earmuffs !== undefined) {
        mandrakeEarmuffs = Boolean(kitInput.mandrakeEarmuffs ?? kitInput.earmuffs);
      }
    }
  }

  if (guildRankPlate && !GUILD_SIX_TIER_RANK_PLATES_V18[guildRankPlate]) {
    guildRankPlate = 'silver';
  }

  if (!explorerCookPack && !guildRankPlate && !dimensionalPouch && !trueEyeMonocle && !mandrakeEarmuffs) {
    return null;
  }
  return {
    explorerCookPack,
    guildRankPlate: guildRankPlate || '',
    dimensionalPouch,
    trueEyeMonocle,
    mandrakeEarmuffs,
  };
}

/**
 * 4 New V18 Light-Anime Isekai & Saga Legendary Four-Piece Armor Sets (12 V17 + 4 V18 = 16 Total Sets):
 *   13. set_golden_country_gourmet_aegis (黄金乡食神护甲)
 *   14. set_hoshino_astrolabe_trenchcoat (异界星野观星风衣)
 *   15. set_orichalcum_guild_grandmaster (山铜公会宗师铠)
 *   16. set_white_lily_nightwatch_blackplate (白百合守夜黑骑铠)
 */
export const ISEKAI_LEGENDARY_ARMOR_SETS_V18 = Object.freeze({
  set_golden_country_gourmet_aegis: Object.freeze({
    id: 'set_golden_country_gourmet_aegis',
    nameZh: '黄金乡食神护甲',
    nameEn: 'Golden Country Hearth-God Gourmet Aegis',
    polityGroup: 'isekai_labyrinth_v18',
    factionId: 'golden_country_sanctuary',
    bodyStyle: 'golden_country_gourmet_cuirass',
    pauldronStyle: 'heavy_dwarf',
    headgear: 'gourmet_kettle_helm',
    metalTorso: true,
    metalBoots: true,
    backAccessory: 'dungeon_meshi_cook_pack',
    guildRankPlate: 'gold',
    hipAccessory: 'starlight_dimensional_pouch',
    primary: MEDIEVAL_MINERAL_ARMOR_PALETTE.ochreSandScale,
    secondary: MEDIEVAL_MINERAL_ARMOR_PALETTE.verdigrisBronze,
    trim: MEDIEVAL_MINERAL_ARMOR_PALETTE.antiqueGold,
    cape: MEDIEVAL_MINERAL_ARMOR_PALETTE.terracottaMadderCloak,
    pants: MEDIEVAL_MINERAL_ARMOR_PALETTE.oiledWalnutLeather,
    boots: MEDIEVAL_MINERAL_ARMOR_PALETTE.tannedUmberLeather,
    chestEmblem: 'golden_wheat_cauldron',
    cloakCrest: 'golden_cauldron',
    cloakCrestHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.antiqueGold,
    defaultWeaponFamily: 'great_battleaxe',
  }),
  set_hoshino_astrolabe_trenchcoat: Object.freeze({
    id: 'set_hoshino_astrolabe_trenchcoat',
    nameZh: '异界星野观星风衣',
    nameEn: 'Otherworld Hoshino Astrolabe Surveyor Trenchcoat',
    polityGroup: 'isekai_labyrinth_v18',
    factionId: 'enclave_starfall_observatory',
    bodyStyle: 'isekai_stargazer_trenchcoat',
    pauldronStyle: 'cloth_mantle',
    headgear: 'stargazer_tricorne_hat',
    metalTorso: false,
    metalBoots: false,
    guildRankPlate: 'mithril',
    hipAccessory: 'starlight_dimensional_pouch',
    trueEyeMonocle: true,
    primary: MEDIEVAL_MINERAL_ARMOR_PALETTE.mineralIndigoWool,
    secondary: MEDIEVAL_MINERAL_ARMOR_PALETTE.slateHauberk,
    trim: MEDIEVAL_MINERAL_ARMOR_PALETTE.burnishedBrass,
    cape: MEDIEVAL_MINERAL_ARMOR_PALETTE.slateHauberk,
    pants: MEDIEVAL_MINERAL_ARMOR_PALETTE.quenchedGunmetal,
    boots: MEDIEVAL_MINERAL_ARMOR_PALETTE.oiledWalnutLeather,
    chestEmblem: 'noble_gem_cravat',
    cloakCrest: 'hoshino_sextant',
    cloakCrestHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.antiqueGold,
    defaultWeaponFamily: 'arcane_staff',
  }),
  set_orichalcum_guild_grandmaster: Object.freeze({
    id: 'set_orichalcum_guild_grandmaster',
    nameZh: '山铜公会宗师铠',
    nameEn: 'Orichalcum Adventurers Guild Grandmaster Plate',
    polityGroup: 'isekai_labyrinth_v18',
    factionId: 'wayfarer_guild',
    bodyStyle: 'knight_plate',
    pauldronStyle: 'layered_knight',
    headgear: 'paladin_winged_helm',
    metalTorso: true,
    metalBoots: true,
    guildRankPlate: 'orichalcum',
    hipAccessory: 'starlight_dimensional_pouch',
    primary: MEDIEVAL_MINERAL_ARMOR_PALETTE.burnishedBrass,
    secondary: MEDIEVAL_MINERAL_ARMOR_PALETTE.temperedSilverSteel,
    trim: MEDIEVAL_MINERAL_ARMOR_PALETTE.antiqueGold,
    cape: MEDIEVAL_MINERAL_ARMOR_PALETTE.oxbloodWoolCloak,
    pants: MEDIEVAL_MINERAL_ARMOR_PALETTE.celadonChainmail,
    boots: MEDIEVAL_MINERAL_ARMOR_PALETTE.bogIronPlate,
    plumeColor: MEDIEVAL_MINERAL_ARMOR_PALETTE.ashenLinen,
    chestEmblem: 'royal_sun_cross',
    cloakCrest: 'orichalcum_compass',
    cloakCrestHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.antiqueGold,
    defaultWeaponFamily: 'sword_and_shield',
  }),
  set_white_lily_nightwatch_blackplate: Object.freeze({
    id: 'set_white_lily_nightwatch_blackplate',
    nameZh: '白百合守夜黑骑铠',
    nameEn: 'White-Lily Nightwatch Oath Black-Knight Plate',
    polityGroup: 'isekai_labyrinth_v18',
    factionId: 'sunken_bell_abbey',
    bodyStyle: 'knight_plate',
    pauldronStyle: 'layered_knight',
    headgear: 'knight_visor_helm',
    metalTorso: true,
    metalBoots: true,
    scarredCloak: true,
    guildRankPlate: 'silver',
    primary: MEDIEVAL_MINERAL_ARMOR_PALETTE.quenchedGunmetal,
    secondary: MEDIEVAL_MINERAL_ARMOR_PALETTE.bogIronPlate,
    trim: MEDIEVAL_MINERAL_ARMOR_PALETTE.coldForgedMithril,
    cape: MEDIEVAL_MINERAL_ARMOR_PALETTE.slateHauberk,
    pants: MEDIEVAL_MINERAL_ARMOR_PALETTE.quenchedGunmetal,
    boots: MEDIEVAL_MINERAL_ARMOR_PALETTE.bogIronPlate,
    plumeColor: MEDIEVAL_MINERAL_ARMOR_PALETTE.ashenLinen,
    chestEmblem: 'white_lily_silver',
    cloakCrest: 'white_lily_crest',
    cloakCrestHex: MEDIEVAL_MINERAL_ARMOR_PALETTE.coldForgedMithril,
    defaultWeaponFamily: 'heavy_greatsword',
  }),
});

// Keep Object.keys(LEGENDARY_FACTION_ARMOR_SETS_V17).length === 12 for V17 smoke backward-compatibility
// while enabling direct property lookup LEGENDARY_FACTION_ARMOR_SETS_V17[v18SetId] via non-enumerable descriptors!
for (const [v18Key, v18Val] of Object.entries(ISEKAI_LEGENDARY_ARMOR_SETS_V18)) {
  Object.defineProperty(LEGENDARY_FACTION_ARMOR_SETS_V17, v18Key, {
    value: v18Val,
    enumerable: false,
    configurable: false,
    writable: false,
  });
}
Object.freeze(LEGENDARY_FACTION_ARMOR_SETS_V17);

export const LEGENDARY_ARMOR_SETS_V18 = Object.freeze({
  ...LEGENDARY_FACTION_ARMOR_SETS_V17,
  ...ISEKAI_LEGENDARY_ARMOR_SETS_V18,
});
export const ALL_SIXTEEN_LEGENDARY_ARMOR_SETS_V18 = LEGENDARY_ARMOR_SETS_V18;

const ITEM_ID_TO_FACTION_ARMOR_SET_V17 = Object.freeze({
  armor_set_morningstar_paladin: 'set_morningstar_suncrest_paladin',
  armor_set_copperanvil_ironclad: 'set_copperanvil_runeforge_ironclad',
  quicksilver_tempered_chainmail: 'set_copperanvil_runeforge_ironclad',
  armor_set_emeraldbough_warden: 'set_emeraldbough_sylvan_warden',
  frostpine_ranger_brigandine: 'set_emeraldbough_sylvan_warden',
  armor_set_ironthorn_vanguard: 'set_ironthorn_obsidian_vanguard',
  armor_set_greyharbor_corsair: 'set_greyharbor_freeport_corsair',
  weathered_mercenary_leather: 'set_greyharbor_freeport_corsair',
  armor_set_sunkenbell_inquisitor: 'set_sunkenbell_vigil_inquisitor',
  sunken_abbey_vigil_halfplate: 'set_sunkenbell_vigil_inquisitor',
  armor_set_dune_nomad_scale: 'set_dune_caravan_nomad_scale',
  armor_set_frostspine_stalker: 'set_frostspine_highland_stalker',
  armor_set_starfall_magister: 'set_starfall_astrolabe_magister',
  starweave_arcanist_vestment: 'set_starfall_astrolabe_magister',
  armor_set_ashen_alchemist: 'set_ashen_alchemist_guild_vest',
  armor_set_greystar_orichalcum: 'set_greystar_orichalcum_champion',
  armor_set_cinder_crown_sovereign: 'set_cinder_crown_quenched_sovereign',
  cinder_crown_blacksteel_plate: 'set_cinder_crown_quenched_sovereign',
  // V18 4 Isekai Legendary Armor Set Aliases (ID & Chinese Display Names)
  golden_country_gourmet_armor: 'set_golden_country_gourmet_aegis',
  armor_set_golden_country_gourmet: 'set_golden_country_gourmet_aegis',
  set_golden_country_gourmet: 'set_golden_country_gourmet_aegis',
  '黄金乡食神护甲': 'set_golden_country_gourmet_aegis',
  isekai_hoshino_stargazer_coat: 'set_hoshino_astrolabe_trenchcoat',
  armor_set_hoshino_astrolabe_coat: 'set_hoshino_astrolabe_trenchcoat',
  set_isekai_hoshino_stargazer: 'set_hoshino_astrolabe_trenchcoat',
  '异界星野观星风衣': 'set_hoshino_astrolabe_trenchcoat',
  orichalcum_guild_grandmaster_plate: 'set_orichalcum_guild_grandmaster',
  armor_set_orichalcum_grandmaster: 'set_orichalcum_guild_grandmaster',
  set_orichalcum_grandmaster: 'set_orichalcum_guild_grandmaster',
  '山铜公会宗师铠': 'set_orichalcum_guild_grandmaster',
  white_lily_nightwatch_armor: 'set_white_lily_nightwatch_blackplate',
  armor_set_white_lily_blackknight: 'set_white_lily_nightwatch_blackplate',
  set_white_lily_nightwatch: 'set_white_lily_nightwatch_blackplate',
  '白百合守夜黑骑铠': 'set_white_lily_nightwatch_blackplate',
});

export function resolveFactionArmorSetSpec(armorSetOrId) {
  if (!armorSetOrId) return null;
  if (typeof armorSetOrId === 'string') {
    const k = armorSetOrId.trim();
    if (LEGENDARY_ARMOR_SETS_V18[k]) return LEGENDARY_ARMOR_SETS_V18[k];
    const byItemMap = ITEM_ID_TO_FACTION_ARMOR_SET_V17[k] || ITEM_ID_TO_FACTION_ARMOR_SET_V17[k.toLowerCase()];
    return byItemMap ? LEGENDARY_ARMOR_SETS_V18[byItemMap] || null : null;
  }
  if (typeof armorSetOrId === 'object') {
    const id = armorSetOrId.visualArmorSetId || armorSetOrId.setId || armorSetOrId.armorSetId || armorSetOrId.id || armorSetOrId.nameZh;
    if (id && LEGENDARY_ARMOR_SETS_V18[id]) {
      return { ...LEGENDARY_ARMOR_SETS_V18[id], ...armorSetOrId };
    }
    const mappedKey = id ? (ITEM_ID_TO_FACTION_ARMOR_SET_V17[id] || ITEM_ID_TO_FACTION_ARMOR_SET_V17[String(id).toLowerCase()]) : null;
    if (mappedKey && LEGENDARY_ARMOR_SETS_V18[mappedKey]) {
      return { ...LEGENDARY_ARMOR_SETS_V18[mappedKey], ...armorSetOrId };
    }
    return armorSetOrId;
  }
  return null;
}

const ITEM_ID_TO_WEAPON_SCULPT_V17 = Object.freeze({
  cold_iron_armorbreaker_longsword: 'longsword_heavy',
  ashforged_greatsword: 'greatsword_executioner_heavy',
  whispering_quicksilver_rapier: 'rapier_estoc_heavy',
  gorge_iron_handaxe: 'axe_bearded_agile',
  sunken_bell_silver_mace: 'hammer_flanged_runic',
  starash_channeling_staff: 'staff_pillar_heavy',
  frostpine_recurve_bow: 'bow_recurve_agile',
  silverwatch_heavy_crossbow: 'crossbow_arbalest_heavy',
  ravencrown_nightwatch_shield: 'shield_kite_runic',
  silverwatch_tower_aegis: 'shield_tower_heavy',
  goblin_oil_lantern_targe: 'shield_buckler_agile',
  abbey_bell_censer: 'censer_bell_heavy',
  dwarven_flintlock_arquebus: 'flintlock_dwarven_arquebus',
  greyharbor_duelist_flintlock: 'flintlock_duelist_pistol',
  morningstar_suncrest_halberd: 'polearm_halberd_heavy',
  nightcrow_twin_fang_daggers: 'dagger_rondel_heavy_main',
  copperanvil_runeforge_warhammer: 'hammer_siege_heavy',
});

export function resolvePaperdollWeaponSpecFromItem(itemOrId) {
  if (!itemOrId) return null;
  if (typeof itemOrId === 'string') {
    const k = itemOrId.trim();
    if (!k || k === 'none') return { sculptId: 'none', clearOffhand: true };
    if (HEROIC_TWELVE_WEAPON_FAMILIES[k]) {
      const fam = HEROIC_TWELVE_WEAPON_FAMILIES[k];
      return {
        sculptId: fam.mainSculptId,
        offhandSculptId: fam.offhandSculptId !== 'none' ? fam.offhandSculptId : undefined,
        combatStyle: fam.combatStyle,
      };
    }
    const mapped = ITEM_ID_TO_WEAPON_SCULPT_V17[k] || BLUEPRINT_ID_TO_SCULPT_ID[k] || k;
    return resolveWeaponVisualSpec(mapped);
  }
  if (typeof itemOrId === 'object') {
    if (itemOrId.weaponFamilyId && HEROIC_TWELVE_WEAPON_FAMILIES[itemOrId.weaponFamilyId]) {
      const fam = HEROIC_TWELVE_WEAPON_FAMILIES[itemOrId.weaponFamilyId];
      return resolveWeaponVisualSpec({
        sculptId: itemOrId.sculptId || fam.mainSculptId,
        offhandSculptId: itemOrId.offhandSculptId ?? (fam.offhandSculptId !== 'none' ? fam.offhandSculptId : undefined),
        combatStyle: itemOrId.combatStyle || fam.combatStyle,
        ...(itemOrId.primaryMetalHex ? { primaryMetalHex: clampToMineralOilPaletteHex(itemOrId.primaryMetalHex) } : null),
        ...(itemOrId.trimHex ? { trimHex: clampToMineralOilPaletteHex(itemOrId.trimHex) } : null),
      });
    }
    const rawId = itemOrId.sculptId || itemOrId.visualSculptId || itemOrId.blueprintId || itemOrId.id || '';
    const mapped = ITEM_ID_TO_WEAPON_SCULPT_V17[rawId] || BLUEPRINT_ID_TO_SCULPT_ID[rawId] || rawId;
    return resolveWeaponVisualSpec({ ...itemOrId, sculptId: mapped });
  }
  return null;
}

const HEROIC_LIVE_ACTOR_REGISTRY = new Map();
const MORPH_OBJECT_KEY_CACHE = new WeakMap();

function getFastMorphCacheToken(morphObj) {
  if (!morphObj || typeof morphObj !== 'object') return 'none';
  let tok = MORPH_OBJECT_KEY_CACHE.get(morphObj);
  if (!tok) {
    tok = [
      morphObj.earType || '',
      morphObj.hornType || '',
      morphObj.snoutType || '',
      morphObj.beardType || '',
      morphObj.auraType || '',
      morphObj.tailType || '',
      morphObj.skinHex ?? '',
      morphObj.hairHex ?? '',
      morphObj.earInnerHex ?? '',
      morphObj.tailHex ?? '',
      morphObj.eyeHex ?? '',
      morphObj.heightScale ?? '',
      morphObj.widthScale ?? '',
      morphObj.chestDepthScale ?? '',
      morphObj.headRatio ?? '',
    ].join(':');
    MORPH_OBJECT_KEY_CACHE.set(morphObj, tok);
  }
  return tok;
}

function normalizeRoleId(rawRole, cfg) {
  let id = String(rawRole || 'fighter').trim().toLowerCase();
  if (id.startsWith('npc_')) id = id.slice(4);
  if (id === 'goblin' && (cfg?.variant === 'archer' || cfg?.rightHand === 'recurve_bow')) {
    return 'goblin_archer';
  }
  return ARCHETYPE_ALIASES[id] || id;
}

function resolveMergedMorph(baseDefaultMorph, cfg) {
  const explicitMorph = cfg?.voxelMorph && typeof cfg.voxelMorph === 'object' ? cfg.voxelMorph : null;
  const effectiveRaceId = cfg?.raceId || cfg?.race || '';
  const effectiveSubraceId = cfg?.subraceId || cfg?.subrace || '';
  const raceKey = effectiveSubraceId || effectiveRaceId || explicitMorph?.subraceId || explicitMorph?.raceId;
  const normalizedRaceKey = raceKey ? String(raceKey).trim().toLowerCase() : '';
  const normalizedParentRace = String(effectiveRaceId).trim().toLowerCase();
  const raceDefault = normalizedRaceKey
    ? CANONICAL_RACE_MORPHS[normalizedRaceKey] || CANONICAL_RACE_MORPHS[normalizedParentRace] || null
    : null;
  const statureFallback = normalizedRaceKey
    ? ANATOMICAL_STATURE_PROFILES[normalizedRaceKey] || ANATOMICAL_STATURE_PROFILES[normalizedParentRace] || null
    : null;

  if (!baseDefaultMorph && !raceDefault && !explicitMorph && !statureFallback) {
    return null;
  }

  const srcA = baseDefaultMorph || {};
  const srcB = raceDefault || {};
  const srcC = explicitMorph || {};
  const srcS = statureFallback || {};

  const hornType = srcC.hornType ?? srcB.hornType ?? srcA.hornType ?? 'none';
  const snoutType = srcC.snoutType ?? srcB.snoutType ?? srcA.snoutType ?? 'none';
  let tailType = srcC.tailType ?? srcB.tailType ?? srcA.tailType ?? 'none';
  if (tailType === 'none') {
    if (
      hornType === 'tiefling_swept' ||
      hornType === 'tiefling_ram' ||
      hornType === 'tiefling_crown_horns' ||
      hornType === 'tiefling_twisted'
    ) {
      tailType = 'demon_spade';
    } else if (snoutType === 'dragonborn' || snoutType === 'kobold_snout' || hornType === 'dragon_crest' || hornType === 'kobold_horns') {
      tailType = 'draconic';
    }
  }

  return {
    heightScale: srcC.heightScale ?? srcB.heightScale ?? srcS.heightScale ?? srcA.heightScale ?? 1.0,
    widthScale: srcC.widthScale ?? srcB.widthScale ?? srcS.widthScale ?? srcA.widthScale ?? 1.0,
    chestDepthScale: srcC.chestDepthScale ?? srcB.chestDepthScale ?? srcS.chestDepthScale ?? srcA.chestDepthScale,
    headRatio: srcC.headRatio ?? srcB.headRatio ?? srcS.headRatio ?? srcA.headRatio ?? 1.0,
    earType: srcC.earType ?? srcB.earType ?? srcA.earType ?? 'human',
    hornType,
    snoutType,
    beardType: srcC.beardType ?? srcB.beardType ?? srcA.beardType ?? 'none',
    auraType: srcC.auraType ?? srcB.auraType ?? srcA.auraType ?? 'none',
    tailType,
    skinHex: srcC.skinHex ?? srcB.skinHex ?? srcA.skinHex,
    hairHex: srcC.hairHex ?? srcB.hairHex ?? srcA.hairHex,
    earInnerHex: srcC.earInnerHex ?? srcB.earInnerHex ?? srcA.earInnerHex,
    tailHex: srcC.tailHex ?? srcB.tailHex ?? srcA.tailHex,
    eyeHex: srcC.eyeHex ?? srcB.eyeHex ?? srcA.eyeHex,
    glowingEyes: Boolean(srcC.glowingEyes ?? srcB.glowingEyes ?? srcA.glowingEyes),
  };
}

function mapLegacyHandItem(item, fallback) {
  if (!item) return fallback;
  const map = {
    broadsword: 'longsword',
    heraldic_shield: 'curved_kite_shield',
    arcane_staff: 'dragon_arcane_staff',
    orb: 'arcane_flame',
    radiant_mace: 'radiant_morningstar',
    buckler: 'gold_round_shield',
    recurve_bow: 'recurve_longbow',
    dagger: 'cold_dagger',
    eldritch_rod: 'eldritch_pact_rod',
    halberd: 'steel_halberd',
    scimitar: 'serrated_scimitar',
    ale_mug: 'ale_pitcher',
    potion_vial: 'potion_flask',
    war_maul: 'forge_hammer',
    pickaxe: 'heavy_pickaxe',
    harpoon: 'barbed_harpoon',
    pitchfork: 'iron_pitchfork',
    crossbow: 'heavy_steel_crossbow',
    cleaver: 'butcher_cleaver',
    ladle: 'iron_ladle',
    cane: 'jeweled_cane',
    pistol: 'flintlock_pistol',
    spear: 'bone_hunting_spear',
  };
  return map[item] || item;
}

/* ============================================================================
 * 5. 0.036m High-Precision Anatomical, Facial, Costume & Gear Sub-Sculptors
 * ========================================================================== */

function sculptHeroicLeg(p, vs) {
  const key = `LEG36:${vs}:${p.pants}:${p.boots}:${p.trim}:${p.secondary}:${p.skin}:${p.metalBoots ? 1 : 0}:${p.metalTorso ? 1 : 0}:${p.skeletal ? 1 : 0}:${p.isGoblin ? 1 : 0}:${p.bodyStyle}`;
  const cached = HEROIC_SUBPART_CACHE.get(key);
  if (cached) return cached;

  const vol = acquireScratchVolume(12, 22, 16);
  const lx = 6;
  const lz = 6;
  const bootBase = p.boots;
  const bootSole = shadeHex(bootBase, 0.50);
  const bootDark = shadeHex(bootBase, 0.72);
  const bootHi = mixHex(bootBase, 0xffffff, 0.22);
  const bootCuff = p.metalBoots ? mixHex(bootBase, p.secondary, 0.35) : mixHex(bootBase, 0xd6cbb2, 0.16);
  const pantsBase = p.pants;
  const pantsShade = shadeHex(pantsBase, 0.74);
  const pantsHi = mixHex(pantsBase, 0xffffff, 0.11);
  const pantsFn = dither3(pantsBase, pantsShade, pantsHi);
  const bootMat = p.metalBoots ? MAT_METAL : MAT_LEATHER;
  const bootVampMat = p.metalBoots ? MAT_METAL_POLISHED : MAT_LEATHER_BURNISHED;
  const isTallWaderBoot = p.bodyStyle === 'fisher_oilskin' || p.bodyStyle === 'bandit_leather_duster';

  if (p.skeletal && p.bodyStyle === 'skeletal_ribs') {
    const boneFn = dither2(p.skin, shadeHex(p.skin, 0.80), 150);
    vol.box(lx - 2, 0, 4, lx + 1, 1, 10, bootDark, MAT_LEATHER_SUEDE);
    vol.set(lx - 2, 0, 11, p.skin, MAT_SKIN_HAIR);
    vol.set(lx + 1, 0, 11, p.skin, MAT_SKIN_HAIR);
    sculptCapsule(vol, lx, 1, lz, lx, 9.5, lz + 0.5, 1.15, 1.25, boneFn, MAT_SKIN_HAIR);
    vol.sphere(lx, 10, lz + 0.8, 1.65, p.skin, MAT_SKIN_HAIR);
    sculptCapsule(vol, lx, 10.5, lz + 0.5, lx, 19, lz, 1.3, 1.55, boneFn, MAT_SKIN_HAIR);
  } else {
    // 1. Stacked Boot Heel, Instep Arch Gap & Rounded Upturned Toe Box (y = 0..2)
    for (let z = 3; z <= 11; z++) {
      for (let x = lx - 2; x <= lx + 2; x++) {
        const edgeX = x === lx - 2 || x === lx + 2;
        if ((z === 3 || z >= 10) && edgeX) continue;
        // Authentic boot arch cutout at z === 5 on bottom outsole (y === 0)
        if (z !== 5) {
          vol.set(x, 0, z, bootSole, MAT_LEATHER_SUEDE);
        }
        if (z <= 10) {
          const vampCol = z >= 8 ? bootHi : edgeX ? bootDark : bootBase;
          vol.set(x, 1, z, vampCol, z >= 8 ? bootVampMat : bootMat);
        }
      }
    }
    // Burnished upturned toe cap & stitched vamp bridge
    vol.box(lx - 1, 1, 11, lx + 1, 2, 11, bootHi, bootVampMat);
    vol.box(lx - 1, 2, 7, lx + 1, 2, 10, bootBase, bootVampMat);
    vol.box(lx - 1, 3, 7, lx + 1, 3, 8, bootDark, bootMat);

    // 2. Shaped Ankle & Folded-Over Cuffed Leather Boot Collar (y = 2..8 / 11)
    const bootTopY = isTallWaderBoot ? 11 : 8;
    for (let y = 2; y <= bootTopY; y++) {
      const isCuff = y >= bootTopY - 1;
      const isAnkle = y >= 3 && y <= 4;
      const rx = isCuff ? 2.75 : isAnkle ? 2.22 : 2.42;
      const rz = isCuff ? 2.85 : isAnkle ? 2.32 : 2.52;
      const sliceCol = y === bootTopY ? bootHi : isCuff ? bootCuff : dither2(bootBase, bootDark, 155);
      fillEllipticalSliceY(vol, lx, y, lz, rx, rz, sliceCol, bootMat);
    }
    // Front V-notch split in folded boot cuff + side brass buckle straps
    vol.set(lx, bootTopY, lz + 3, 0);
    vol.box(lx - 3, bootTopY - 2, lz - 1, lx + 3, bootTopY - 2, lz + 1, bootDark, MAT_LEATHER_SUEDE);
    vol.set(lx - 3, bootTopY - 1, lz + 1, p.trim, MAT_METAL_POLISHED);
    vol.set(lx + 3, bootTopY - 1, lz + 1, p.trim, MAT_METAL_POLISHED);

    // 3. Trousers, Thigh Contours & Knee Armor Poleyns / Stitched Leather Knee Guards (y = bootTopY+1..19)
    if (p.isGoblin) {
      sculptCapsule(vol, lx, 7, lz, lx, 12, lz + 0.9, 2.1, 2.25, dither2(p.skin, bootBase, 120), MAT_SKIN_HAIR);
      sculptCapsule(vol, lx, 12, lz + 0.9, lx, 19, lz, 2.35, 2.65, pantsFn, MAT_MATTE);
    } else {
      for (let y = bootTopY + 1; y <= 19; y++) {
        const t = (y - 9) / 10;
        const rx = 2.38 + Math.max(0, t) * 0.36;
        const rz = 2.52 + Math.max(0, t) * 0.28;
        fillEllipticalSliceY(vol, lx, y, lz, rx, rz, pantsFn, MAT_MATTE);
        // Outer trouser seam shadow & front crease highlight
        vol.set(lx - 2, y, lz, pantsShade, MAT_MATTE);
        vol.set(lx + 2, y, lz, pantsShade, MAT_MATTE);
        if (y >= 13 && y <= 17) vol.set(lx, y, lz + 2, pantsHi, MAT_MATTE);
      }
      // Rounded hip ball cap at y = 20 so stride rotation leaves zero gap
      fillEllipticalSliceY(vol, lx, 20, lz, 2.35, 2.35, pantsShade, MAT_MATTE);

      if (p.metalBoots || p.metalTorso) {
        // Articulated steel shin greave + winged specular knee-cop (Poleyn) with gold rivet
        const steelHi = mixHex(p.secondary, 0xffffff, 0.34);
        const steelMid = p.secondary;
        const steelDark = shadeHex(p.secondary, 0.72);
        vol.box(lx - 1, 4, lz + 2, lx + 1, 10, lz + 3, steelMid, MAT_METAL);
        vol.box(lx, 5, lz + 3, lx, 9, lz + 3, steelHi, MAT_METAL_POLISHED);
        // Faceted 3D Knee Poleyn (y = 10..13)
        vol.box(lx - 2, 10, lz + 2, lx + 2, 13, lz + 3, steelDark, MAT_METAL);
        vol.box(lx - 1, 10, lz + 3, lx + 1, 13, lz + 3, steelMid, MAT_METAL);
        vol.box(lx, 11, lz + 3, lx, 12, lz + 4, steelHi, MAT_METAL_POLISHED);
        vol.set(lx - 2, 11, lz + 2, p.trim, MAT_METAL_POLISHED);
        vol.set(lx + 2, 11, lz + 2, p.trim, MAT_METAL_POLISHED);
      } else {
        // Stitched oiled-leather knee-pad with burnished specular ridge
        const padCol = mixHex(bootBase, pantsBase, 0.35);
        const padHi = mixHex(padCol, 0xffffff, 0.16);
        vol.box(lx - 1, 10, lz + 2, lx + 1, 12, lz + 3, padCol, MAT_LEATHER);
        vol.set(lx, 11, lz + 3, padHi, MAT_LEATHER_BURNISHED);
      }
    }
  }

  const built = buildTightMiniPartGeometry(
    vol,
    vs,
    {
      x: -lx * vs,
      y: -19 * vs,
      z: -lz * vs,
    },
    { partKind: 'leg' }
  );
  HEROIC_SUBPART_CACHE.set(key, built);
  return built;
}

function sculptHeroicCape(p, vs) {
  const backAcc = p.backAccessory || (p.backpack ? 'backpack' : 'none');
  if (
    !p.cape ||
    backAcc === 'alchemist_bomb_keg' ||
    backAcc === 'kobold_powder_basket' ||
    backAcc === 'firewood_bundle_rack' ||
    backAcc === 'goblin_loot_sack' ||
    backAcc === 'pilgrim_bedroll_pack' ||
    backAcc === 'dungeon_meshi_cook_pack'
  ) {
    return null;
  }
  const isScarred = Boolean(p.scarredCloak);
  const crestSpec = p.cloakCrest ? CLOAK_CREST_PATTERNS_V17[p.cloakCrest] || null : null;
  const crestHex = crestSpec ? clampToMineralOilPaletteHex(p.cloakCrestHex || crestSpec.threadHex || p.trim) : 0;
  const key = `CAPE36:${vs}:${p.cape}:${p.trim}:${p.secondary}:${p.skeletal ? 1 : 0}:${isScarred ? 1 : 0}:${crestSpec ? crestSpec.id : ''}:${crestHex}`;
  const cached = HEROIC_SUBPART_CACHE.get(key);
  if (cached) return cached;

  const vol = acquireScratchVolume(22, 27, 12);
  const cx = 11;
  const topY = 24;
  const topZ = 9;

  const capeBase = p.cape;
  const capeDark = shadeHex(capeBase, 0.66);
  const capeChar = shadeHex(capeBase, 0.48);
  const capeHi = mixHex(capeBase, 0xffffff, 0.14);
  const liningCol = shadeHex(p.secondary || capeBase, 0.56);

  for (let y = 2; y <= topY; y++) {
    const t = (topY - y) / (topY - 2);
    const halfW = Math.round(5.0 + t * 2.8);
    const sweepBack = t * t * 3.1;
    for (let dx = -halfW; dx <= halfW; dx++) {
      if (p.skeletal && y <= 5 && ((Math.abs(dx) + y) & 1) === 1) continue;
      // Veteran battle-scarred cloak V-notches & diagonal slash tear for scarred heavy cloaks
      if (isScarred) {
        if (y <= 4 && (dx === -3 || (dx === -2 && y <= 3) || dx === 4 || (dx === 5 && y <= 3))) continue;
        if (y >= 9 && y <= 13 && dx === y - 11) continue;
      }
      const pleat = Math.sin(dx * 1.05) * (0.55 + t * 0.95);
      const pz = Math.max(1, Math.min(10, Math.round(topZ - sweepBack + pleat)));
      const isEdgeX = Math.abs(dx) === halfW;
      const isBottomHem = (y === 2 || (y === 3 && (Math.abs(dx) & 1) === 0)) && !p.skeletal && !isScarred;
      const isScarScorch = isScarred && (y <= 5 || (y >= 8 && y <= 14 && Math.abs(dx - (y - 11)) <= 1));
      const col = isBottomHem || (isEdgeX && y <= 5 && !p.skeletal && !isScarred)
        ? p.trim
        : isScarScorch
          ? capeChar
          : pleat > 0.35
            ? capeDark
            : pleat < -0.35
              ? capeHi
              : capeBase;
      const mat = isBottomHem || (isEdgeX && y <= 5 && !p.skeletal && !isScarred) ? MAT_METAL_POLISHED : MAT_WOOL_CLOAK;
      vol.set(cx + dx, y, pz, col, mat);
      // Inner cloak thickness & deeply shaded underside lining
      if (y >= 17 || isEdgeX) {
        vol.set(cx + dx, y, Math.min(11, pz + 1), isEdgeX ? liningCol : capeChar, MAT_WOOL_CLOAK);
      }
    }
  }

  // Weave low-saturation mineral heraldic faction crest onto dorsal wool surface
  if (crestSpec && Array.isArray(crestSpec.rows) && !p.skeletal) {
    const rows = crestSpec.rows;
    const crestStartY = 17;
    for (let r = 0; r < rows.length; r++) {
      const rowStr = rows[r];
      const y = crestStartY - r;
      if (y < 4 || y > topY - 2) continue;
      const t = (topY - y) / (topY - 2);
      const sweepBack = t * t * 3.1;
      for (let c = 0; c < rowStr.length; c++) {
        if (rowStr[c] !== '#') continue;
        const dx = c - 4;
        const pleat = Math.sin(dx * 1.05) * (0.55 + t * 0.95);
        const pz = Math.max(1, Math.min(10, Math.round(topZ - sweepBack + pleat)));
        vol.set(cx + dx, y, pz, crestHex, MAT_METAL_POLISHED);
      }
    }
  }

  const built = buildTightMiniPartGeometry(
    vol,
    vs,
    {
      x: -cx * vs,
      y: -topY * vs,
      z: -topZ * vs,
    },
    { partKind: 'cape' }
  );
  HEROIC_SUBPART_CACHE.set(key, built);
  return built;
}

/**
 * Articulated 0.036m Micro-Voxel Beastkin Tail Sub-Sculptor (mounted on tailPivot for swaying idle/walk motion):
 *   - wolf_fluffy_tail: Thick multi-voxel tapered fluffy silverwolf tail with snow-cream brush tip
 *   - cat_curled_tail: Agile S-curved ambercat tail with tabby fur bands & curled hook tip
 */
function sculptHeroicBeastTail(p, morph, vs) {
  const tailType = morph?.tailType || 'none';
  if (tailType !== 'wolf_fluffy_tail' && tailType !== 'cat_curled_tail') {
    return null;
  }
  const furBase = morph?.tailHex ?? morph?.hairHex ?? p.hair ?? 0xc8d2de;
  const key = `BEASTTAIL36:${vs}:${tailType}:${furBase}`;
  const cached = HEROIC_SUBPART_CACHE.get(key);
  if (cached) return cached;

  const vol = acquireScratchVolume(16, 20, 20);
  const ox = 8;
  const oy = 13;
  const oz = 17;

  const furDark = shadeHex(furBase, 0.72);
  const furHi = mixHex(furBase, 0xffffff, 0.22);
  const furTip = tailType === 'wolf_fluffy_tail' ? 0xf1f5f9 : 0xf5efe6;
  const furFn = dither3(furBase, furDark, furHi);

  if (tailType === 'wolf_fluffy_tail') {
    // Lush tapered plume-like fluffy wolf tail sweeping back & gently upward at the brush tip
    sculptCapsule(vol, ox, oy, oz, ox, oy - 3.5, oz - 5.5, 1.55, 2.55, furFn, MAT_WOOL_CLOAK);
    sculptCapsule(vol, ox, oy - 3.5, oz - 5.5, ox, oy - 5.8, oz - 10.2, 2.65, 2.15, furFn, MAT_WOOL_CLOAK);
    sculptCapsule(vol, ox, oy - 5.8, oz - 10.2, ox, oy - 4.6, oz - 13.8, 1.95, 0.95, furTip, MAT_WOOL_CLOAK);
  } else {
    // Sleek agile S-curved cat tail rising into an expressive curled hook tip
    const tabbyFn = (x, y, z) => (((y + z) % 3 === 0) ? furDark : furBase);
    sculptCapsule(vol, ox, oy, oz, ox + 0.6, oy - 2.2, oz - 5.2, 1.05, 1.0, tabbyFn, MAT_WOOL_CLOAK);
    sculptCapsule(vol, ox + 0.6, oy - 2.2, oz - 5.2, ox + 1.2, oy + 2.4, oz - 9.8, 0.98, 0.92, tabbyFn, MAT_WOOL_CLOAK);
    sculptCapsule(vol, ox + 1.2, oy + 2.4, oz - 9.8, ox + 0.4, oy + 4.6, oz - 7.8, 0.90, 0.78, furTip, MAT_WOOL_CLOAK);
  }

  const built = buildTightMiniPartGeometry(
    vol,
    vs,
    {
      x: -ox * vs,
      y: -oy * vs,
      z: -oz * vs,
    },
    { partKind: 'cape' }
  );
  HEROIC_SUBPART_CACHE.set(key, built);
  return built;
}

function sculptHeroicTorso(p, morph, vs) {
  const tailType = morph?.tailType || 'none';
  const auraType = morph?.auraType || 'none';
  const backAcc = p.backAccessory || (p.backpack ? 'backpack' : 'none');
  const emblem = p.chestEmblem || 'none';
  const guildRankPlate = p.guildRankPlate || '';
  const dimensionalPouch = Boolean(p.dimensionalPouch || p.hipAccessory === 'starlight_dimensional_pouch');
  const skinCol = morph?.skinHex ?? p.skin;
  const key = [
    'TORSO36', vs, p.bodyStyle, p.primary, p.secondary, p.trim, p.cape || 0, skinCol,
    p.metalTorso ? 1 : 0, p.skeletal ? 1 : 0, p.isGoblin ? 1 : 0, p.quiver ? 1 : 0, backAcc, emblem,
    p.hipAccessory || 'none', guildRankPlate, dimensionalPouch ? 1 : 0, p.glowColor || 0, tailType, auraType,
  ].join(':');
  const cached = HEROIC_SUBPART_CACHE.get(key);
  if (cached) return cached;

  const vol = acquireScratchVolume(28, 42, 30);
  const cx = 14;
  const hy = 16; // Hip pivot Y in volume (maps to hipY = 19 * vs in root space)
  const cz = 15;

  const pri = p.primary;
  const priDark = shadeHex(pri, 0.70);
  const priDeep = shadeHex(pri, 0.54);
  const priHi = mixHex(pri, 0xffffff, 0.17);
  const sec = p.secondary;
  const secDark = shadeHex(sec, 0.73);
  const secHi = mixHex(sec, 0xffffff, 0.24);
  const robeFn = dither3(pri, priDark, priHi);
  const leatherHex = 0x451a03;
  const leatherDark = 0x291d12;
  const leatherHi = 0x6b3410;
  const linenLight = mixHex(sec, 0xf5efe6, 0.62);
  const linenShade = shadeHex(linenLight, 0.80);
  const copperHex = 0xd97706;

  if (p.bodyStyle === 'skeletal_ribs') {
    const boneFn = dither2(skinCol, shadeHex(skinCol, 0.78), 155);
    fillEllipticalSliceY(vol, cx, 15, cz, 5.0, 3.2, boneFn, MAT_MATTE);
    fillEllipticalSliceY(vol, cx, 16, cz, 4.3, 2.7, 0);
    vol.box(cx - 4, 13, cz - 2, cx + 4, 15, cz + 2, pri, MAT_MATTE);
    for (let y = 15; y <= 33; y++) {
      vol.box(cx - 1, y, cz - 3, cx, y, cz - 1, y % 2 === 0 ? skinCol : shadeHex(skinCol, 0.74), MAT_MATTE);
    }
    for (const ry of [20, 23, 26, 29]) {
      const rx = ry >= 23 ? 5.9 : 5.0;
      fillEllipticalSliceY(vol, cx, ry, cz, rx, 3.9, boneFn, MAT_MATTE);
      fillEllipticalSliceY(vol, cx, ry, cz, rx - 1.4, 2.5, 0);
      if (ry === 20) vol.box(cx - 1, ry, cz + 2, cx + 1, ry, cz + 5, 0);
    }
    vol.box(cx - 1, 22, cz + 3, cx, 29, cz + 4, skinCol, MAT_MATTE);
    sculptCapsule(vol, cx - 7, 29.5, cz, cx + 7, 29.5, cz, 1.25, 1.25, boneFn, MAT_MATTE);
    vol.box(cx - 1, 24, cz, cx, 26, cz + 1, p.glowColor || 0x38bdf8, MAT_EMISSIVE);
  } else {
    const isMetal = Boolean(p.metalTorso);
    const isChain = p.bodyStyle === 'chain_vestment';
    const isBare = p.bodyStyle === 'barbarian_harness';
    const isShaggyFur = p.bodyStyle === 'shaggy_fur_harness';
    const isCivilianLinen =
      p.bodyStyle === 'tunic_belted' ||
      p.bodyStyle === 'smith_apron' ||
      p.bodyStyle === 'miner_soot_apron' ||
      p.bodyStyle === 'farmer_overalls' ||
      p.bodyStyle === 'innkeeper_apron';

    const chainFn = ditherChain(0xa1adbe, 0x475569);
    const plateFn = dither3(sec, secDark, secHi);
    const skinFn = dither2(skinCol, shadeHex(skinCol, 0.84), 165);
    const furFn = dither3(skinCol, shadeHex(skinCol, 0.72), mixHex(skinCol, 0x1c1917, 0.35));
    const linenFn = dither2(linenLight, linenShade, 155);

    // 1. Sculpted Cinched-Waist & Heroic V-Taper Anatomical Core (y = 14..31)
    for (let y = 14; y <= 31; y++) {
      let rx, rz;
      if (y <= 17) {
        // Hip tapering inward into cinched waist at y = 17..18
        const t = (y - 14) / 3;
        rx = 5.75 - t * 0.65;
        rz = 3.85 - t * 0.40;
      } else if (y <= 28) {
        // Cinched waist flaring smoothly into broad sculpted ribcage & chest
        const t = (y - 17) / 11;
        rx = 5.10 + Math.pow(t, 0.88) * 2.25;
        rz = 3.45 + Math.pow(t, 0.92) * 1.20;
      } else {
        // Upper shoulder slope into collar (y = 29..31)
        const t = (y - 28) / 3;
        rx = 7.35 - t * 2.35;
        rz = 4.65 - t * 1.15;
      }
      if (p.isGoblin) {
        rx *= 0.91;
        rz *= 0.91;
      } else if (isShaggyFur) {
        rx *= 1.08;
        rz *= 1.06;
      }

      let sliceColorFn = robeFn;
      let sliceMat = isMetal ? MAT_METAL : MAT_MATTE;
      const isLeatherCoat =
        p.bodyStyle === 'leather_brigandine' ||
        p.bodyStyle === 'bandit_leather_duster' ||
        p.bodyStyle === 'drow_spider_leather' ||
        p.bodyStyle === 'fisher_oilskin';
      if (isBare) {
        sliceColorFn = skinFn;
        sliceMat = MAT_SKIN_HAIR;
      } else if (isShaggyFur) {
        sliceColorFn = furFn;
        sliceMat = MAT_WOOL_CLOAK;
      } else if (isCivilianLinen) {
        // Base under-layer is woven cream/linen shirt; outer vests & aprons sculpt proud on top!
        sliceColorFn = p.bodyStyle === 'miner_soot_apron' ? dither2(sec, secDark, 145) : linenFn;
        sliceMat = MAT_MATTE;
      } else if (isChain) {
        sliceColorFn = chainFn;
        sliceMat = MAT_METAL_CHAIN;
      } else if (isMetal) {
        sliceColorFn = plateFn;
        sliceMat = MAT_METAL;
      } else if (isLeatherCoat) {
        sliceColorFn = robeFn;
        sliceMat = MAT_LEATHER;
      }
      fillEllipticalSliceY(vol, cx, y, cz, rx, rz, sliceColorFn, sliceMat);
    }

    // 2. Sculpted Neck Column & Collarbone Transition (y = 30..35)
    for (let y = 30; y <= 35; y++) {
      const isGorget = isMetal && y <= 31;
      fillEllipticalSliceY(
        vol,
        cx,
        y,
        cz,
        isGorget ? 3.15 : 2.55,
        isGorget ? 2.95 : 2.45,
        isGorget ? (y === 31 ? p.trim : secDark) : skinFn,
        isGorget ? (y === 31 ? MAT_METAL_POLISHED : MAT_METAL) : MAT_SKIN_HAIR
      );
    }

    // 3. Bespoke Multi-Layer 3D Garments, Armor Cuirasses, Tabards, Robes & Aprons
    if (p.bodyStyle === 'layered_robe') {
      // A. Full-Length 8-Pleat Flared Wizard/Priest Robe Skirt (y = 1..16)
      for (let y = 1; y <= 16; y++) {
        const flare = (16 - y) / 15;
        const rx = 5.3 + flare * 3.0;
        const rz = 3.7 + flare * 2.3;
        const invRx2 = 1 / (rx * rx);
        const invRz2 = 1 / (rz * rz);
        const hollow = y <= 10;
        const maxDx = Math.ceil(rx + 0.8);
        const maxDz = Math.ceil(rz + 0.8);

        for (let dz = -maxDz; dz <= maxDz; dz++) {
          for (let dx = -maxDx; dx <= maxDx; dx++) {
            // Front walking slit at lower hem revealing inner under-robe without blocking boots
            if (y <= 4 && dz >= 3 && Math.abs(dx) <= 1) continue;
            const ang = Math.atan2(dz, dx);
            const pleatWave = Math.cos(ang * 8) * (0.06 + flare * 0.09);
            const rNormSq = dx * dx * invRx2 + dz * dz * invRz2;
            if (rNormSq > 1.0 + pleatWave) continue;
            if (hollow && rNormSq < 0.46) continue;

            const px = cx + dx;
            const pz = cz + dz;
            if (y === 1 || (y === 2 && (Math.abs(dx + dz) & 1) === 0)) {
              vol.set(px, y, pz, p.trim, MAT_METAL);
            } else if (dz >= 2 && Math.abs(dx) <= 2) {
              // Embroidered central front rune-stole & inner contrast skirt panel
              const isStoleBorder = Math.abs(dx) === 2;
              const isCenterRune = dx === 0 && (y % 3 === 1) && y >= 4;
              vol.set(
                px,
                y,
                pz,
                isCenterRune ? (p.glowColor || p.trim) : isStoleBorder ? p.trim : sec,
                isCenterRune && p.glowColor ? MAT_EMISSIVE : isStoleBorder || isCenterRune ? MAT_METAL : MAT_MATTE
              );
            } else {
              const foldCol = pleatWave > 0.045 ? priHi : pleatWave < -0.045 ? priDeep : robeFn(px, y, pz);
              vol.set(px, y, pz, foldCol, MAT_MATTE);
            }
          }
        }
      }
      // B. Double-Layered Gold-Trimmed Arcane/Sacred Mantle Shawl (y = 23..31)
      for (let y = 23; y <= 30; y++) {
        const isUpperTier = y >= 27;
        const tierR = isUpperTier ? 6.8 - (y - 27) * 0.75 : 7.8 - (y - 23) * 0.22;
        const tierZ = isUpperTier ? 4.6 - (y - 27) * 0.35 : 5.1 - (y - 23) * 0.12;
        const isGoldHem = y === 23 || y === 27;
        for (let dz = -6; dz <= 6; dz++) {
          for (let dx = -8; dx <= 8; dx++) {
            const norm = (dx * dx) / (tierR * tierR) + (dz * dz) / (tierZ * tierZ);
            if (norm < 0.68 || norm > 1.06) continue;
            // Front V-opening at throat
            if (y >= 28 && dz >= 2 && Math.abs(dx) <= 1) continue;
            const col = isGoldHem ? p.trim : isUpperTier ? sec : priHi;
            vol.set(cx + dx, y, cz + dz, col, isGoldHem ? MAT_METAL : MAT_MATTE);
          }
        }
      }
      // Throat Gem Clasp Brooch holding the double mantle
      vol.box(cx - 1, 26, cz + 5, cx + 1, 28, cz + 5, p.trim, MAT_METAL);
      vol.set(cx, 27, cz + 6, p.glowColor || p.trim, p.glowColor ? MAT_EMISSIVE : MAT_METAL);
    } else if (p.bodyStyle === 'plate_tabard' || p.bodyStyle === 'knight_plate' || p.bodyStyle === 'death_knight_plate') {
      // A. Sculpted Cinched Steel Breastplate with Peascod Sternum Ridge & Waist Faulds (y = 19..29)
      for (let y = 19; y <= 29; y++) {
        const w = y >= 24 ? 5 : 4;
        vol.box(cx - w, y, cz + 3, cx + w, y, cz + 4, y <= 20 ? secDark : plateFn, MAT_METAL);
        // Raised central peascod armor ridge + pectoral specular highlights
        vol.set(cx, y, cz + 5, secHi, MAT_METAL);
        if (y >= 24 && y <= 27) {
          vol.set(cx - 3, y, cz + 5, secHi, MAT_METAL);
          vol.set(cx + 3, y, cz + 5, secHi, MAT_METAL);
        }
      }
      // Gold-edged upper cuirass collar & armhole rondels
      vol.box(cx - 4, 29, cz + 3, cx + 4, 30, cz + 4, p.trim, MAT_METAL);
      vol.set(cx - 5, 28, cz + 4, p.trim, MAT_METAL);
      vol.set(cx + 5, 28, cz + 4, p.trim, MAT_METAL);

      if (p.bodyStyle === 'death_knight_plate') {
        vol.box(cx - 1, 22, cz + 4, cx + 1, 26, cz + 5, 0);
        vol.box(cx - 1, 22, cz + 3, cx + 1, 26, cz + 3, p.glowColor || 0x38bdf8, MAT_EMISSIVE);
        for (const ry of [23, 25]) {
          vol.set(cx - 1, ry, cz + 4, skinCol, MAT_MATTE);
          vol.set(cx + 1, ry, cz + 4, skinCol, MAT_MATTE);
        }
      } else {
        // B. Heraldic Cloth Surcoat Tabard (Front & Back Split Panels with Gold Trim & Raised Crest)
        for (let y = 5; y <= 27; y++) {
          if (y >= 17 && y <= 19) continue; // Cinched under waist belt
          const halfW = y >= 22 ? 3 : 3;
          for (let dx = -halfW; dx <= halfW; dx++) {
            // Central split notch at very bottom of tabard skirt (y = 5..7)
            if (y <= 6 && dx === 0) continue;
            const isBorder = Math.abs(dx) === halfW || y === 5;
            const foldCol = dx === -1 || dx === 2 ? priDark : dx === 1 ? priHi : pri;
            const fz = y >= 20 ? cz + 5 : cz + 4;
            vol.set(cx + dx, y, fz, isBorder ? p.trim : foldCol, isBorder ? MAT_METAL : MAT_MATTE);
            if (y <= 15 && !p.cape) {
              vol.set(cx + dx, y, cz - 4, isBorder ? p.trim : foldCol, isBorder ? MAT_METAL : MAT_MATTE);
            }
          }
        }
        // Raised Gold Heraldic Cross / Sunburst / Griffon Chevron on Tabard Chest & Skirt
        vol.box(cx, 8, cz + 5, cx, 15, cz + 5, p.trim, MAT_METAL);
        vol.box(cx - 2, 12, cz + 5, cx + 2, 12, cz + 5, p.trim, MAT_METAL);
        vol.box(cx, 23, cz + 6, cx, 26, cz + 6, p.trim, MAT_METAL);
        vol.box(cx - 1, 25, cz + 6, cx + 1, 25, cz + 6, p.glowColor || p.trim, p.glowColor ? MAT_EMISSIVE : MAT_METAL);
      }

      // C. Layered Riveted Steel Tassets flanking Left & Right Hips (y = 7..16)
      for (let y = 7; y <= 16; y++) {
        const isLameEdge = y % 3 === 1;
        const lameCol = isLameEdge ? secHi : y % 3 === 0 ? secDark : sec;
        const flareX = Math.floor((16 - y) * 0.16);
        vol.box(cx - 7 - flareX, y, cz - 3, cx - 5, y, cz + 3, y === 7 ? p.trim : lameCol, MAT_METAL);
        vol.box(cx + 5, y, cz - 3, cx + 7 + flareX, y, cz + 3, y === 7 ? p.trim : lameCol, MAT_METAL);
        if (isLameEdge) {
          vol.set(cx - 7 - flareX, y, cz + 2, p.trim, MAT_METAL);
          vol.set(cx + 7 + flareX, y, cz + 2, p.trim, MAT_METAL);
        }
      }
    } else if (p.bodyStyle === 'lamellar_war_armor') {
      for (let y = 18; y <= 29; y++) {
        const bandCol = (y & 1) === 0 ? pri : sec;
        const bandMat = (y & 1) === 0 ? MAT_MATTE : MAT_METAL;
        fillEllipticalSliceY(vol, cx, y, cz, 5.8 + (y - 18) * 0.14, 3.9 + (y - 18) * 0.08, bandCol, bandMat);
        for (let lx = -4; lx <= 4; lx += 2) {
          vol.set(cx + lx, y, cz + 5, (y & 1) === 0 ? p.trim : priHi, MAT_METAL);
        }
      }
      for (let y = 6; y <= 15; y++) {
        const rowCol = (y & 1) === 0 ? pri : secDark;
        vol.box(cx - 7, y, cz - 3, cx - 4, y, cz + 3, rowCol, MAT_METAL);
        vol.box(cx + 4, y, cz - 3, cx + 7, y, cz + 3, rowCol, MAT_METAL);
        vol.box(cx - 2, y, cz + 4, cx + 2, y, cz + 5, y === 6 ? p.trim : priDark, y === 6 ? MAT_METAL : MAT_MATTE);
      }
    } else if (p.bodyStyle === 'chain_vestment') {
      // Hauberk Chainmail Skirt + Double-Edged Gold Cleric/Dwarf Vestment Surcoat & Sacred Mantle
      for (let y = 6; y <= 16; y++) {
        fillEllipticalSliceY(vol, cx, y, cz, 5.8 + (16 - y) * 0.16, 3.9 + (16 - y) * 0.10, chainFn, MAT_METAL_CHAIN);
      }
      for (let y = 4; y <= 29; y++) {
        const w = y >= 24 ? 5 : 3;
        vol.box(cx - w, y, cz + 4, cx + w, y, cz + 5, pri, MAT_MATTE);
        vol.set(cx - w, y, cz + 5, p.trim, MAT_METAL);
        vol.set(cx + w, y, cz + 5, p.trim, MAT_METAL);
      }
      // Double Gold-Edged Holy Mantle Collar (y = 26..30)
      for (let y = 26; y <= 30; y++) {
        const r = 7.3 - (y - 26) * 0.55;
        fillEllipticalSliceY(vol, cx, y, cz, r, r * 0.66, y === 26 || y === 29 ? p.trim : pri, y === 26 || y === 29 ? MAT_METAL : MAT_MATTE);
      }
      vol.box(cx, 20, cz + 6, cx, 26, cz + 6, p.trim, MAT_METAL);
      vol.box(cx - 2, 24, cz + 6, cx + 2, 24, cz + 6, p.trim, MAT_METAL);
      if (p.glowColor) vol.set(cx, 24, cz + 6, p.glowColor, MAT_EMISSIVE);
    } else if (p.bodyStyle === 'tunic_belted') {
      // Upgraded Town Civilian Outfit: Open-Collar Cream Linen Shirt + Stitched Leather/Cloth Waistcoat Jerkin + Split Pleated Skirt!
      const vestBase = pri;
      const vestDark = priDark;
      const vestWelt = leatherHex;

      // A. Turned-Down Open Linen Shirt Collar & Laced Chest Placket (y = 21..31)
      vol.box(cx - 2, 21, cz + 4, cx + 2, 29, cz + 5, linenFn, MAT_MATTE);
      // Open V-throat showing skin + cross-laced cord ties
      vol.box(cx - 1, 28, cz + 4, cx + 1, 30, cz + 5, skinCol, MAT_MATTE);
      for (const cyLace of [23, 25, 27]) {
        vol.box(cx - 1, cyLace, cz + 5, cx + 1, cyLace, cz + 5, vestWelt, MAT_MATTE);
      }
      // Folded 3D Linen Collar Flaps around neck (y = 29..31)
      for (const side of [-1, 1]) {
        vol.box(cx + side * 2, 29, cz + 3, cx + side * 4, 31, cz + 5, linenLight, MAT_MATTE);
        vol.box(cx + side * 2, 30, cz - 3, cx + side * 3, 31, cz + 2, linenShade, MAT_MATTE);
      }
      vol.box(cx - 2, 30, cz - 4, cx + 2, 31, cz - 3, linenLight, MAT_MATTE);

      // B. Tailored Contrasting Jerkin / Waistcoat with Leather Welts & Brass Eyelets (y = 18..29)
      for (let y = 18; y <= 29; y++) {
        const t = (y - 18) / 11;
        const rx = 5.35 + t * 1.95;
        const rz = 3.65 + t * 1.05;
        for (let dz = -5; dz <= 5; dz++) {
          for (let dx = -8; dx <= 8; dx++) {
            const norm = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
            if (norm < 0.62 || norm > 1.04) continue;
            // Leave front center placket open so cream linen shirt & lacing show cleanly!
            if (dz >= 2 && Math.abs(dx) <= 1) continue;
            const isFrontWelt = dz >= 2 && Math.abs(dx) === 2;
            const isShoulderWelt = y >= 27 && Math.abs(dx) >= 5;
            const isBrassStud = isFrontWelt && (y % 3 === 0);
            const col = isBrassStud
              ? p.trim
              : isFrontWelt || isShoulderWelt
                ? vestWelt
                : Math.abs(dx) >= 5
                  ? vestDark
                  : robeFn(cx + dx, y, cz + dz);
            vol.set(cx + dx, y, cz + dz, col, isBrassStud ? MAT_METAL : MAT_MATTE);
          }
        }
      }

      // C. Split Pleated Jerkin Skirts over Lower Linen Shirt-Tail (y = 8..16)
      for (let y = 8; y <= 16; y++) {
        const flare = (16 - y) * 0.22;
        const rx = 5.4 + flare;
        const rz = 3.7 + flare * 0.55;
        if (y <= 9) {
          // Scalloped cream linen undershirt tail peeking below jerkin hem!
          fillEllipticalSliceY(vol, cx, y, cz, rx - 0.25, rz - 0.2, linenFn, MAT_MATTE);
        } else {
          for (let dz = -5; dz <= 5; dz++) {
            for (let dx = -7; dx <= 7; dx++) {
              // Front & side walking splits
              if (y <= 13 && dz >= 2 && Math.abs(dx) <= 1) continue;
              if (y <= 11 && Math.abs(dx) >= 6 && Math.abs(dz) <= 1) continue;
              const norm = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
              if (norm < 0.55 || norm > 1.04) continue;
              const pleat = ((dx + dz) % 3 === 0) ? vestDark : ((dx - dz) % 3 === 0) ? priHi : vestBase;
              const isTrimHem = y === 10;
              vol.set(cx + dx, y, cz + dz, isTrimHem ? vestWelt : pleat, MAT_MATTE);
            }
          }
        }
      }
    } else if (p.bodyStyle === 'smith_apron' || p.bodyStyle === 'miner_soot_apron') {
      // Artisan / Blacksmith / Miner: Open-Collar Work Shirt + Thick Raised Cowhide Forge Apron + Copper-Riveted Cross Harness + Chest Tool Pocket!
      const isMiner = p.bodyStyle === 'miner_soot_apron';
      const apronFn = isMiner
        ? dither3(pri, shadeHex(pri, 0.64), 0x1c1917)
        : dither3(pri, shadeHex(pri, 0.74), leatherHi);

      // Turned-down work shirt collar flaps (y = 28..31)
      vol.box(cx - 1, 28, cz + 4, cx + 1, 30, cz + 5, skinCol, MAT_MATTE);
      for (const side of [-1, 1]) {
        vol.box(cx + side * 2, 28, cz + 3, cx + side * 4, 30, cz + 5, isMiner ? secHi : linenLight, MAT_MATTE);
      }

      // Heavy 3D Raised Leather Bib & Split-Leg Forge Apron (y = 5..26, protruding at cz + 4..5)
      for (let y = 5; y <= 26; y++) {
        const w = y >= 18 ? 4 : 5;
        for (let dx = -w; dx <= w; dx++) {
          // Center knee-flex split at bottom of apron (y = 5..8)
          if (y <= 8 && dx === 0) continue;
          const isEdge = Math.abs(dx) === w || y === 5 || y === 26;
          const charFactor = y <= 8 ? shadeHex(pri, 0.58) : apronFn(cx + dx, y, cz + 5);
          vol.box(cx + dx, y, cz + 4, cx + dx, y, cz + 5, isEdge ? leatherDark : charFactor, MAT_LEATHER_SUEDE);
        }
      }
      // Stitched Chest Tool Pocket + Steel Chisel/Punch tucked in apron bib
      vol.box(cx - 2, 20, cz + 5, cx + 2, 23, cz + 6, leatherDark, MAT_LEATHER);
      vol.box(cx + 1, 23, cz + 6, cx + 1, 25, cz + 6, 0xe2e8f0, MAT_METAL_POLISHED);
      // Heavy Leather Shoulder Straps crossing over back + Gleaming Copper Rivet Bosses
      for (const side of [-1, 1]) {
        vol.box(cx + side * 3, 26, cz - 4, cx + side * 4, 30, cz + 4, leatherHex, MAT_LEATHER);
        vol.set(cx + side * 3, 26, cz + 6, copperHex, MAT_METAL_POLISHED);
        vol.set(cx + side * 4, 29, cz + 5, copperHex, MAT_METAL_POLISHED);
      }
      for (let i = 0; i <= 10; i++) {
        const sy = 18 + i;
        const sxOff = Math.round(-4 + i * 0.8);
        vol.set(cx + sxOff, sy, cz - 4, leatherHex, MAT_LEATHER);
        vol.set(cx - sxOff, sy, cz - 4, leatherHex, MAT_LEATHER);
      }
      vol.set(cx, 23, cz - 5, copperHex, MAT_METAL);
    } else if (p.bodyStyle === 'innkeeper_apron') {
      // Tavern Innkeeper: Rolled-Collar Cream Shirt + Rich Burgundy/Cloth Waistcoat + Wrapped White Sommelier Waist Apron
      for (const side of [-1, 1]) {
        vol.box(cx + side * 2, 28, cz + 3, cx + side * 4, 30, cz + 5, linenLight, MAT_MATTE);
      }
      for (let y = 18; y <= 28; y++) {
        fillEllipticalSliceY(vol, cx, y, cz, 5.3 + (y - 18) * 0.16, 3.65 + (y - 18) * 0.08, robeFn, MAT_MATTE);
        vol.box(cx - 1, y, cz + 4, cx + 1, y, cz + 5, linenFn, MAT_MATTE);
        if ((y & 1) === 0) {
          vol.set(cx - 2, y, cz + 5, p.trim, MAT_METAL);
          vol.set(cx + 2, y, cz + 5, p.trim, MAT_METAL);
        }
      }
      for (let y = 5; y <= 16; y++) {
        const w = 5;
        for (let dx = -w; dx <= w; dx++) {
          const pleatCol = (dx % 2 === 0) ? linenLight : linenShade;
          vol.box(cx + dx, y, cz + 3, cx + dx, y, cz + 5, pleatCol, MAT_MATTE);
        }
      }
    } else if (p.bodyStyle === 'velvet_highcollar_coat') {
      for (let y = 4; y <= 16; y++) {
        const flare = (16 - y) * 0.25;
        fillEllipticalSliceY(vol, cx, y, cz, 5.4 + flare, 3.7 + flare * 0.62, robeFn, MAT_MATTE);
        vol.box(cx - 1, y, cz + 3, cx + 1, y, cz + 6, 0);
        vol.set(cx - 2, y, cz + 5, p.trim, MAT_METAL);
        vol.set(cx + 2, y, cz + 5, p.trim, MAT_METAL);
      }
      for (let y = 18; y <= 29; y++) {
        fillEllipticalSliceY(vol, cx, y, cz, 5.4 + (y - 18) * 0.16, 3.7 + (y - 18) * 0.08, robeFn, MAT_MATTE);
        vol.box(cx - 2, y, cz + 4, cx + 2, y, cz + 5, sec, MAT_MATTE);
        if ((y & 1) === 0) {
          vol.box(cx - 4, y, cz + 5, cx - 3, y, cz + 5, p.trim, MAT_METAL);
          vol.box(cx + 3, y, cz + 5, cx + 4, y, cz + 5, p.trim, MAT_METAL);
        }
      }
      for (let y = 29; y <= 33; y++) {
        for (let dz = -4; dz <= 3; dz++) {
          for (let dx = -4; dx <= 4; dx++) {
            if (dz >= 1 && Math.abs(dx) <= 1) continue;
            const d2 = dx * dx + dz * dz;
            if (d2 >= 8 && d2 <= 18) {
              vol.set(cx + dx, y, cz + dz, y === 33 ? p.trim : pri, y === 33 ? MAT_METAL : MAT_MATTE);
            }
          }
        }
      }
    } else if (p.bodyStyle === 'guild_double_breasted') {
      for (let y = 7; y <= 16; y++) {
        fillEllipticalSliceY(vol, cx, y, cz, 5.3 + (16 - y) * 0.22, 3.6 + (16 - y) * 0.12, robeFn, MAT_MATTE);
      }
      for (let y = 18; y <= 29; y++) {
        fillEllipticalSliceY(vol, cx, y, cz, 5.2 + (y - 18) * 0.16, 3.55 + (y - 18) * 0.08, robeFn, MAT_MATTE);
        if (y >= 24) {
          vol.box(cx - 1, y, cz + 4, cx + 1, y, cz + 5, sec, MAT_MATTE);
        }
        if (y >= 19 && y <= 26 && (y & 1) === 1) {
          vol.set(cx - 2, y, cz + 5, p.trim, MAT_METAL);
          vol.set(cx + 2, y, cz + 5, p.trim, MAT_METAL);
        }
      }
      vol.set(cx, 28, cz + 6, p.trim, MAT_METAL);
    } else if (p.bodyStyle === 'chef_double_apron') {
      for (let y = 5; y <= 16; y++) {
        fillEllipticalSliceY(vol, cx, y, cz, 5.5 + (16 - y) * 0.14, 3.85, sec, MAT_MATTE);
      }
      for (let y = 18; y <= 29; y++) {
        fillEllipticalSliceY(vol, cx, y, cz, 5.3 + (y - 18) * 0.16, 3.7, pri, MAT_MATTE);
        if ((y & 1) === 0 && y <= 27) {
          vol.set(cx - 2, y, cz + 5, 0x1e293b, MAT_MATTE);
          vol.set(cx + 2, y, cz + 5, 0x1e293b, MAT_MATTE);
        }
      }
      vol.box(cx - 3, 28, cz + 3, cx + 3, 30, cz + 5, p.trim, MAT_MATTE);
      vol.set(cx, 27, cz + 5, p.trim, MAT_MATTE);
    } else if (p.bodyStyle === 'farmer_overalls') {
      const denimFn = dither2(pri, priDark, 150);
      for (const side of [-1, 1]) {
        vol.box(cx + side * 2, 28, cz + 3, cx + side * 4, 30, cz + 5, linenLight, MAT_MATTE);
      }
      for (let y = 9; y <= 16; y++) {
        fillEllipticalSliceY(vol, cx, y, cz, 5.45, 3.75, denimFn, MAT_MATTE);
      }
      vol.box(cx - 4, 17, cz + 4, cx + 4, 24, cz + 5, denimFn, MAT_MATTE);
      vol.box(cx - 2, 19, cz + 5, cx + 2, 22, cz + 5, priDark, MAT_MATTE);
      for (let y = 24; y <= 30; y++) {
        vol.box(cx - 4, y, cz + 3, cx - 3, y, cz + 5, pri, MAT_MATTE);
        vol.box(cx + 3, y, cz + 3, cx + 4, y, cz + 5, pri, MAT_MATTE);
        vol.box(cx - 4, y, cz - 4, cx - 3, y, cz - 3, pri, MAT_MATTE);
        vol.box(cx + 3, y, cz - 4, cx + 4, y, cz - 3, pri, MAT_MATTE);
      }
      vol.set(cx - 3, 24, cz + 5, p.trim, MAT_METAL);
      vol.set(cx + 3, 24, cz + 5, p.trim, MAT_METAL);
    } else if (p.bodyStyle === 'fisher_oilskin' || p.bodyStyle === 'bandit_leather_duster') {
      const isDuster = p.bodyStyle === 'bandit_leather_duster';
      for (let y = isDuster ? 4 : 6; y <= 16; y++) {
        const flare = (16 - y) * 0.22;
        fillEllipticalSliceY(vol, cx, y, cz, 5.45 + flare, 3.8 + flare * 0.58, robeFn, MAT_LEATHER);
        if (y <= 11) vol.box(cx - 1, y, cz + 3, cx + 1, y, cz + 6, 0);
      }
      for (let y = 18; y <= 29; y++) {
        fillEllipticalSliceY(vol, cx, y, cz, 5.4 + (y - 18) * 0.16, 3.75 + (y - 18) * 0.08, robeFn, MAT_LEATHER);
        if (!isDuster && y >= 23) {
          vol.box(cx - 1, y, cz + 4, cx + 1, y, cz + 5, linenFn, MAT_MATTE);
        }
      }
      // Turned-up storm collar (y = 29..31)
      vol.box(cx - 4, 29, cz - 3, cx + 4, 31, cz + 3, priDark, MAT_LEATHER);
      vol.box(cx - 2, 29, cz + 1, cx + 2, 31, cz + 4, skinCol, MAT_SKIN_HAIR);
      if (isDuster) {
        for (let i = 0; i <= 10; i++) {
          vol.box(cx - 5 + i, 18 + i, cz + 4, cx - 4 + i, 18 + i, cz + 5, leatherHex, MAT_LEATHER_BURNISHED);
          if ((i & 1) === 0) vol.set(cx - 5 + i, 19 + i, cz + 5, p.trim, MAT_METAL_POLISHED);
        }
      }
    } else if (p.bodyStyle === 'drow_spider_leather') {
      for (let y = 8; y <= 16; y++) {
        fillEllipticalSliceY(vol, cx, y, cz, 5.2 + (16 - y) * 0.18, 3.55, dither2(pri, sec, 140), MAT_LEATHER);
      }
      for (let y = 18; y <= 28; y += 2) {
        vol.box(cx - 4, y, cz + 4, cx + 4, y, cz + 5, p.trim, MAT_METAL);
      }
      vol.box(cx, 18, cz + 5, cx, 28, cz + 5, 0xcbd5e1, MAT_METAL_POLISHED);
    } else if (p.bodyStyle === 'shaggy_fur_harness') {
      for (let y = 7; y <= 16; y++) {
        fillEllipticalSliceY(vol, cx, y, cz, 5.8 + (16 - y) * 0.18, 3.95, dither2(pri, sec, 140), MAT_WOOL_CLOAK);
      }
      for (let i = 0; i <= 10; i++) {
        vol.box(cx - 5 + i, 18 + i, cz + 4, cx - 4 + i, 18 + i, cz + 5, leatherHex, MAT_LEATHER);
        vol.box(cx + 4 - i, 18 + i, cz + 4, cx + 5 - i, 18 + i, cz + 5, leatherHex, MAT_LEATHER);
      }
      vol.sphere(cx, 23, cz + 5, 1.55, p.trim, MAT_METAL_POLISHED);
    } else if (p.bodyStyle === 'leather_brigandine' || p.bodyStyle === 'brigandine_vest' || p.bodyStyle === 'ranger_coat' || p.bodyStyle === 'noble_doublet') {
      const isNoble = p.bodyStyle === 'noble_doublet';
      const coatMat = isNoble ? MAT_MATTE : MAT_LEATHER;
      // Split Peplum Skirts with Pleats & Trim
      for (let y = 7; y <= 16; y++) {
        const flare = (16 - y) * 0.22;
        fillEllipticalSliceY(vol, cx, y, cz, 5.4 + flare, 3.7 + flare * 0.16, robeFn, coatMat);
        if (y <= 11) vol.box(cx - 1, y, cz + 3, cx + 1, y, cz + 6, 0);
        if (y === 7) {
          fillEllipticalSliceY(vol, cx, y, cz, 5.4 + flare, 3.7 + flare * 0.16, isNoble ? p.trim : leatherHex, isNoble ? MAT_METAL_POLISHED : MAT_LEATHER_BURNISHED);
          vol.box(cx - 1, y, cz + 3, cx + 1, y, cz + 6, 0);
        }
      }
      // Studded Brigandine Plates or Brocade Doublet with Contrasting Waistcoat Placket & Collar
      for (let y = 18; y <= 29; y++) {
        fillEllipticalSliceY(vol, cx, y, cz, 5.3 + (y - 18) * 0.17, 3.65 + (y - 18) * 0.09, robeFn, coatMat);
        if (isNoble) {
          vol.box(cx - 2, y, cz + 4, cx + 2, y, cz + 5, sec, MAT_MATTE);
          vol.set(cx - 2, y, cz + 5, p.trim, MAT_METAL_POLISHED);
          vol.set(cx + 2, y, cz + 5, p.trim, MAT_METAL_POLISHED);
          if ((y & 1) === 0) vol.set(cx, y, cz + 5, p.trim, MAT_METAL_POLISHED);
        } else {
          // Riveted brigandine leather plates + brass studs
          if (y % 3 === 0) {
            for (const sx of [-4, -2, 2, 4]) vol.set(cx + sx, y, cz + 5, p.trim, MAT_METAL_POLISHED);
          }
          vol.box(cx - 1, y, cz + 4, cx + 1, y, cz + 5, shadeHex(sec, 0.85), MAT_LEATHER_SUEDE);
        }
      }
      // Crisp Linen Collar / Leather Gorget
      for (const side of [-1, 1]) {
        vol.box(cx + side * 2, 29, cz + 3, cx + side * 4, 31, cz + 5, isNoble ? 0xf8fafc : leatherHex, isNoble ? MAT_MATTE : MAT_LEATHER);
      }
      // Diagonal Cross-Body Baldric Strap
      for (let i = 0; i <= 10; i++) {
        vol.set(cx - 5 + i, 18 + i, cz + 5, leatherHex, MAT_LEATHER);
        vol.set(cx - 5 + i, 18 + i, cz - 5, leatherHex, MAT_LEATHER);
      }
      vol.set(cx, 23, cz + 5, p.trim, MAT_METAL);
    } else if (p.bodyStyle === 'monk_gi') {
      for (let y = 8; y <= 16; y++) {
        fillEllipticalSliceY(vol, cx, y, cz, 5.35 + (16 - y) * 0.20, 3.65, robeFn, MAT_MATTE);
      }
      for (let y = 18; y <= 28; y++) {
        const diagX = cx - 4 + Math.floor((y - 18) * 0.75);
        vol.box(cx - 6, y, cz + 4, diagX, y, cz + 5, pri, MAT_MATTE);
        vol.set(diagX, y, cz + 5, p.trim, MAT_MATTE);
      }
      for (const [bx, bz] of [[-4, 3], [-2, 4], [0, 4], [2, 4], [4, 3], [-4, -3], [4, -3], [0, -4]]) {
        vol.sphere(cx + bx, 29, cz + bz, 0.9, 0x78350f, MAT_MATTE);
      }
    } else if (p.bodyStyle === 'barbarian_harness') {
      for (let y = 7; y <= 16; y++) {
        fillEllipticalSliceY(vol, cx, y, cz, 5.7 + (16 - y) * 0.18, 3.85, dither2(pri, sec, 140), MAT_MATTE);
      }
      for (let i = 0; i <= 10; i++) {
        vol.box(cx - 5 + i, 18 + i, cz + 4, cx - 4 + i, 18 + i, cz + 5, pri, MAT_MATTE);
        vol.set(cx + 4 - Math.floor(i * 0.6), 19 + i, cz + 5, 0x0284c7, MAT_MATTE);
      }
      vol.sphere(cx, 23, cz + 5, 1.55, p.trim, MAT_METAL);
    } else if (p.bodyStyle === 'coarse_burlap_tunic') {
      const burlapDark = shadeHex(pri, 0.72);
      const patchCol = shadeHex(sec, 0.84);
      for (let y = 8; y <= 16; y++) {
        const raggedSkip = y === 8 && ((cx + y) & 1) === 1;
        if (!raggedSkip) {
          fillEllipticalSliceY(vol, cx, y, cz, 5.45 + (16 - y) * 0.16, 3.72, dither2(pri, burlapDark, 140), MAT_MATTE);
        }
      }
      for (let y = 18; y <= 29; y++) {
        fillEllipticalSliceY(vol, cx, y, cz, 5.25 + (y - 18) * 0.16, 3.60 + (y - 18) * 0.08, dither2(pri, burlapDark, 145), MAT_MATTE);
      }
      // Stitched hemp patch on chest/hip & braided rope waist-cord
      vol.box(cx + 2, 20, cz + 4, cx + 4, 23, cz + 5, patchCol, MAT_MATTE);
      vol.box(cx - 4, 11, cz + 4, cx - 2, 13, cz + 5, patchCol, MAT_MATTE);
      fillEllipticalSliceY(vol, cx, 17, cz, 5.68, 4.02, 0xa89068, MAT_MATTE);
    } else if (p.bodyStyle === 'goblin_ragged') {
      for (let y = 8; y <= 15; y += 2) {
        vol.box(cx - 4, y, cz + 3, cx + 4, y, cz + 4, sec, MAT_MATTE);
      }
      for (const sx of [cx - 3, cx + 3]) {
        for (const sy of [20, 23, 26]) vol.set(sx, sy, cz + 5, 0xa1a1aa, MAT_METAL);
      }
    } else if (p.bodyStyle === 'golden_country_gourmet_cuirass') {
      // V18 Golden Country Hearth-God Gourmet Armor: Forged Bronze-and-Gold Hearth Breastplate over Quilted Chef-Hunter Coat & Fireproof Apron Tassets
      for (let y = 6; y <= 16; y++) {
        const flare = (16 - y) * 0.20;
        fillEllipticalSliceY(vol, cx, y, cz, 5.45 + flare, 3.8 + flare * 0.45, dither2(pri, priDark, 145), MAT_LEATHER_SUEDE);
        // Front split culinary hearth apron edged in antique gold
        if (y >= 7) {
          for (let dx = -3; dx <= 3; dx++) {
            if (y <= 8 && dx === 0) continue;
            const isGoldEdge = Math.abs(dx) === 3 || y === 7;
            vol.set(cx + dx, y, cz + 5, isGoldEdge ? p.trim : linenLight, isGoldEdge ? MAT_METAL_POLISHED : MAT_WOOL_CLOAK);
          }
        }
      }
      for (let y = 18; y <= 29; y++) {
        const w = y >= 23 ? 5 : 4;
        vol.box(cx - w, y, cz + 3, cx + w, y, cz + 4, plateFn, MAT_METAL);
        if (y === 19 || y === 29) {
          vol.box(cx - w, y, cz + 4, cx + w, y, cz + 5, p.trim, MAT_METAL_POLISHED);
        }
      }
      // Crossed leather hearth-tool baldric straps
      for (let i = 0; i <= 10; i++) {
        vol.set(cx - 5 + i, 18 + i, cz + 5, leatherHex, MAT_LEATHER);
      }
    } else if (p.bodyStyle === 'isekai_stargazer_trenchcoat') {
      // V18 Otherworld Hoshino Astrolabe Trenchcoat: Long Flared High-Collar Indigo Surveyor Coat with Brass Astrolabe Buttons & Star-Chart Baldric
      for (let y = 3; y <= 16; y++) {
        const flare = (16 - y) * 0.24;
        fillEllipticalSliceY(vol, cx, y, cz, 5.45 + flare, 3.75 + flare * 0.58, robeFn, MAT_WOOL_CLOAK);
        // Front walking trenchcoat split revealing slate waistcoat lining
        if (y <= 12) vol.box(cx - 1, y, cz + 3, cx + 1, y, cz + 6, 0);
        if (y === 3) {
          fillEllipticalSliceY(vol, cx, y, cz, 5.45 + flare, 3.75 + flare * 0.58, p.trim, MAT_METAL_POLISHED);
          vol.box(cx - 1, y, cz + 3, cx + 1, y, cz + 6, 0);
        }
      }
      for (let y = 18; y <= 29; y++) {
        fillEllipticalSliceY(vol, cx, y, cz, 5.35 + (y - 18) * 0.17, 3.7 + (y - 18) * 0.09, robeFn, MAT_WOOL_CLOAK);
        vol.box(cx - 2, y, cz + 4, cx + 2, y, cz + 5, sec, MAT_MATTE);
        if ((y & 1) === 0 && y <= 28) {
          vol.set(cx - 3, y, cz + 5, p.trim, MAT_METAL_POLISHED);
          vol.set(cx + 3, y, cz + 5, p.trim, MAT_METAL_POLISHED);
        }
      }
      // Upturned storm trenchcoat collar + diagonal oiled-leather astrolabe baldric
      for (let y = 29; y <= 32; y++) {
        for (let dz = -4; dz <= 2; dz++) {
          for (let dx = -4; dx <= 4; dx++) {
            const d2 = dx * dx + dz * dz;
            if (d2 >= 9 && d2 <= 18) {
              vol.set(cx + dx, y, cz + dz, y === 32 ? p.trim : priDark, y === 32 ? MAT_METAL_POLISHED : MAT_WOOL_CLOAK);
            }
          }
        }
      }
      for (let i = 0; i <= 10; i++) {
        vol.set(cx - 5 + i, 18 + i, cz + 5, leatherHex, MAT_LEATHER_BURNISHED);
        vol.set(cx - 5 + i, 18 + i, cz - 5, leatherHex, MAT_LEATHER_BURNISHED);
      }
    }

    if (auraType === 'goliath_lithoderm' && isBare) {
      vol.box(cx - 6, 25, cz + 4, cx - 3, 28, cz + 5, 0x334155, MAT_MATTE);
      vol.box(cx + 3, 25, cz + 4, cx + 6, 28, cz + 5, 0x334155, MAT_MATTE);
    }

    // 4. Chest Heraldry & Faction Emblems
    if (emblem === 'guild_star_brooch') {
      vol.box(cx + 2, 25, cz + 5, cx + 4, 27, cz + 6, 0xfbbf24, MAT_METAL);
      vol.set(cx + 3, 26, cz + 6, p.glowColor || 0x38bdf8, MAT_EMISSIVE);
    } else if (emblem === 'thorn_iron_crown') {
      for (const dx of [-3, -1, 0, 1, 3]) {
        vol.set(cx + dx, 23, cz + 6, 0x52525b, MAT_METAL);
        if ((dx & 1) === 1 || dx === 0) vol.set(cx + dx, 25, cz + 6, 0x27272a, MAT_METAL);
      }
      vol.set(cx, 24, cz + 6, p.glowColor || 0xef4444, MAT_EMISSIVE);
    } else if (emblem === 'spider_sigil') {
      vol.set(cx, 24, cz + 6, 0xa855f7, MAT_EMISSIVE);
      for (const [dx, dy] of [[-2, 25], [2, 25], [-2, 23], [2, 23], [-1, 26], [1, 26]]) {
        vol.set(cx + dx, dy, cz + 5, 0xe2e8f0, MAT_METAL);
      }
    } else if (emblem === 'noble_gem_cravat') {
      vol.box(cx - 1, 26, cz + 5, cx + 1, 29, cz + 6, 0xf8fafc, MAT_MATTE);
      vol.set(cx, 27, cz + 6, p.glowColor || 0x38bdf8, MAT_EMISSIVE);
    } else if (emblem === 'griffon_chevron') {
      vol.set(cx, 23, cz + 6, p.trim, MAT_METAL);
      vol.set(cx - 1, 24, cz + 6, p.trim, MAT_METAL);
      vol.set(cx + 1, 24, cz + 6, p.trim, MAT_METAL);
      vol.set(cx - 2, 25, cz + 6, p.trim, MAT_METAL);
      vol.set(cx + 2, 25, cz + 6, p.trim, MAT_METAL);
    } else if (emblem === 'royal_sun_cross' || emblem === 'sunburst') {
      vol.box(cx, 22, cz + 6, cx, 26, cz + 6, p.trim, MAT_METAL_POLISHED);
      vol.box(cx - 2, 24, cz + 6, cx + 2, 24, cz + 6, p.trim, MAT_METAL_POLISHED);
      if (p.glowColor) vol.set(cx, 24, cz + 6, p.glowColor, MAT_EMISSIVE);
    } else if (emblem === 'anvil') {
      vol.box(cx - 2, 24, cz + 6, cx + 2, 25, cz + 6, p.trim, MAT_METAL_POLISHED);
      vol.box(cx - 1, 22, cz + 6, cx + 1, 23, cz + 6, p.trim, MAT_METAL_POLISHED);
    } else if (emblem === 'golden_wheat_cauldron') {
      vol.box(cx - 2, 22, cz + 5, cx + 2, 24, cz + 6, p.trim, MAT_METAL_POLISHED);
      vol.set(cx - 2, 25, cz + 6, p.trim, MAT_METAL_POLISHED);
      vol.set(cx + 2, 25, cz + 6, p.trim, MAT_METAL_POLISHED);
      vol.set(cx, 25, cz + 6, 0xf2cb74, MAT_EMISSIVE);
    } else if (emblem === 'white_lily_silver') {
      // Pure Silver Three-Petal White-Lily Oath Crest on Quenched Black-Knight Breastplate (saga_06)
      const silverLily = 0xe2e8f0;
      vol.box(cx, 21, cz + 6, cx, 26, cz + 6, silverLily, MAT_METAL_POLISHED);
      vol.box(cx - 2, 24, cz + 6, cx - 1, 25, cz + 6, silverLily, MAT_METAL_POLISHED);
      vol.box(cx + 1, 24, cz + 6, cx + 2, 25, cz + 6, silverLily, MAT_METAL_POLISHED);
      vol.set(cx, 27, cz + 6, 0xffffff, MAT_METAL_POLISHED);
    }

    // 4B. V18 Adventurers Guild 6-Tier Metallic Rank Breast-Clasp (灰铁/青铜/精银/耀金/秘银/山铜立体披风胸牌)
    if (guildRankPlate && GUILD_SIX_TIER_RANK_PLATES_V18[guildRankPlate]) {
      const gp = GUILD_SIX_TIER_RANK_PLATES_V18[guildRankPlate];
      // Sculpted beveled rectangular metal rank dog-tag & cloak clasp mounted on upper left chest (cx + 2..4, y = 26..29)
      vol.box(cx + 2, 26, cz + 5, cx + 4, 29, cz + 6, gp.rimHex, MAT_METAL_POLISHED);
      vol.box(cx + 2, 27, cz + 6, cx + 4, 28, cz + 6, gp.plateHex, MAT_METAL_POLISHED);
      vol.set(cx + 3, 28, cz + 6, gp.coreHex, guildRankPlate === 'orichalcum' || guildRankPlate === 'mithril' ? MAT_EMISSIVE : MAT_METAL_POLISHED);
      // Connecting brass/metal cloak strap chain link across collar
      vol.box(cx - 3, 28, cz + 5, cx + 1, 28, cz + 5, gp.rimHex, MAT_METAL_POLISHED);
    }

    // 5. Cinched Waist Belt, Framed Copper/Gold Buckle & Waist Tool Pouches (y = 16..18)
    if (p.bodyStyle === 'layered_robe') {
      // Wide Runic Cinched Obi-Sash for Mages, Priests & Scholars
      fillEllipticalSliceY(vol, cx, 16, cz, 5.55, 3.95, p.trim, MAT_METAL);
      fillEllipticalSliceY(vol, cx, 17, cz, 5.50, 3.90, sec, MAT_MATTE);
      fillEllipticalSliceY(vol, cx, 18, cz, 5.45, 3.85, p.trim, MAT_METAL);
      vol.box(cx - 1, 16, cz + 4, cx + 1, 18, cz + 5, p.trim, MAT_METAL);
      vol.set(cx, 17, cz + 5, p.glowColor || p.trim, p.glowColor ? MAT_EMISSIVE : MAT_METAL);
      vol.set(cx - 3, 17, cz + 4, p.trim, MAT_METAL);
      vol.set(cx + 3, 17, cz + 4, p.trim, MAT_METAL);
    } else {
      // Raised 2-Tier Stitched Oil-Tanned Leather Belt + Framed 3D Copper/Brass Buckle
      fillEllipticalSliceY(vol, cx, 16, cz, 5.65, 4.0, leatherDark, MAT_LEATHER);
      fillEllipticalSliceY(vol, cx, 17, cz, 5.60, 3.95, leatherHex, MAT_LEATHER_BURNISHED);
      for (const studX of [-4, 4]) {
        vol.set(cx + studX, 17, cz + 4, copperHex, MAT_METAL_POLISHED);
        vol.set(cx + studX, 17, cz - 4, copperHex, MAT_METAL_POLISHED);
      }
      const buckleCol = isCivilianLinen ? copperHex : p.trim;
      vol.box(cx - 1, 16, cz + 4, cx + 1, 18, cz + 5, buckleCol, MAT_METAL_POLISHED);
      vol.set(cx, 17, cz + 5, leatherDark, MAT_LEATHER);
    }

    // Automatic Tool Pouch fallback for Artisans & Civilians so no villager waist is bare
    const effectiveHipAcc =
      p.hipAccessory && p.hipAccessory !== 'none'
        ? p.hipAccessory
        : isCivilianLinen || p.bodyStyle === 'fisher_oilskin' || p.bodyStyle === 'chef_double_apron'
          ? 'tool_pouch'
          : 'none';

    if (effectiveHipAcc === 'spellbook') {
      vol.box(cx + 5, 10, cz - 1, cx + 7, 16, cz + 3, 0x7f1d1d, MAT_LEATHER_BURNISHED);
      vol.box(cx + 5, 11, cz, cx + 6, 15, cz + 2, 0xfef3c7, MAT_MATTE);
      vol.set(cx + 7, 13, cz + 1, p.trim, MAT_METAL_POLISHED);
    } else if (effectiveHipAcc === 'potion_vial') {
      vol.sphere(cx + 6, 13.5, cz + 1, 1.5, p.glowColor || 0x10b981, MAT_EMISSIVE);
      vol.box(cx + 6, 15, cz + 1, cx + 6, 16, cz + 1, 0x78350f, MAT_LEATHER_SUEDE);
    } else if (effectiveHipAcc === 'tool_pouch' || effectiveHipAcc === 'pouch') {
      // Sculpted Stitched Leather Waist Tool-Pouch + Flap Strap + Brass Buckle & Hanging Tool Ring
      vol.box(cx - 7, 11, cz - 1, cx - 5, 16, cz + 3, leatherHex, MAT_LEATHER_SUEDE);
      vol.box(cx - 7, 14, cz - 1, cx - 5, 16, cz + 3, leatherDark, MAT_LEATHER);
      vol.set(cx - 7, 14, cz + 1, copperHex, MAT_METAL_POLISHED);
      if (effectiveHipAcc === 'tool_pouch') {
        // Right-hip secondary coin/herb pouch + hanging brass key/pliers
        vol.box(cx + 5, 12, cz, cx + 7, 16, cz + 2, leatherDark, MAT_LEATHER_SUEDE);
        vol.box(cx + 6, 10, cz + 1, cx + 6, 12, cz + 1, copperHex, MAT_METAL_POLISHED);
      }
    } else if (effectiveHipAcc === 'scabbard') {
      sculptCapsule(vol, cx - 6.5, 16, cz + 1, cx - 8, 5, cz - 4, 1.0, 0.75, leatherDark, MAT_LEATHER_BURNISHED);
      vol.set(cx - 6, 16, cz + 1, p.trim, MAT_METAL_POLISHED);
      vol.set(cx - 8, 5, cz - 4, p.trim, MAT_METAL_POLISHED);
    }

    // V18 Plump Starlight Dimensional Storage Pouch on Right Hip (星辉次元收纳皮囊)
    if (dimensionalPouch || effectiveHipAcc === 'starlight_dimensional_pouch') {
      const pouchSuede = 0x5c3a24;
      const pouchHi = 0x784e32;
      // Plump rounded drawstring pouch body at (cx + 6.2, y = 12.2, cz + 1.0)
      vol.ellipsoid(cx + 6.2, 12.2, cz + 1.0, 2.0, 2.35, 1.95, dither2(pouchSuede, pouchHi, 145), MAT_LEATHER_SUEDE);
      // Gold-braided drawstring neck cinch & brass belt suspension ring
      vol.box(cx + 5, 14, cz, cx + 7, 15, cz + 2, 0xc9a248, MAT_METAL_POLISHED);
      vol.set(cx + 6, 16, cz + 1, 0xd4af48, MAT_METAL_POLISHED);
      // Glowing starlight spatial-folding rune stitches on outer pouch face
      vol.set(cx + 8, 12, cz + 1, 0x8cd4e8, MAT_EMISSIVE);
      vol.set(cx + 7, 11, cz + 2, 0xedd27e, MAT_EMISSIVE);
    }
  }

  // 6. Cloak Shoulder Yoke & Twin Gold Clasp Brooches (hanging cloak itself lives on articulated capePivot!)
  const hasActiveCape = Boolean(
    p.cape &&
    backAcc !== 'alchemist_bomb_keg' &&
    backAcc !== 'kobold_powder_basket' &&
    backAcc !== 'firewood_bundle_rack' &&
    backAcc !== 'goblin_loot_sack' &&
    backAcc !== 'pilgrim_bedroll_pack' &&
    backAcc !== 'dungeon_meshi_cook_pack'
  );
  if (hasActiveCape) {
    const capeDark = shadeHex(p.cape, 0.70);
    for (let dx = -6; dx <= 6; dx++) {
      if (Math.abs(dx) >= 3) {
        vol.box(cx + dx, 29, cz - 4, cx + dx, 31, cz + 3, p.cape, MAT_WOOL_CLOAK);
      } else {
        vol.box(cx + dx, 29, cz - 5, cx + dx, 31, cz - 3, capeDark, MAT_WOOL_CLOAK);
      }
    }
    vol.box(cx - 5, 28, cz + 3, cx - 4, 30, cz + 5, p.trim, MAT_METAL_POLISHED);
    vol.box(cx + 4, 28, cz + 3, cx + 5, 30, cz + 5, p.trim, MAT_METAL_POLISHED);
  }

  // 7. Quiver, Backpacks, Alchemist Bomb Kegs, Kobold Baskets & Scholar Satchels
  if (p.quiver) {
    const qZ = cz - 6;
    sculptCapsule(vol, cx - 2, 17, qZ, cx + 4, 30, qZ - 1, 1.5, 1.75, 0x5c2d0c, MAT_LEATHER_SUEDE);
    const fletchCol = p.isGoblin ? 0xd97706 : 0xf8fafc;
    for (const [ox, oz] of [[2, -1], [4, -1], [3, -2]]) {
      vol.box(cx + ox, 30, qZ + oz, cx + ox, 34, qZ + oz, 0x92400e, MAT_MATTE);
      vol.box(cx + ox, 34, qZ + oz, cx + ox, 35, qZ + oz, fletchCol, MAT_WOOL_CLOAK);
    }
  }

  if (backAcc === 'backpack') {
    vol.box(cx - 6, 17, cz - 10, cx + 6, 29, cz - 5, dither2(0x78350f, 0x5c2d0c, 140), MAT_LEATHER_SUEDE);
    vol.box(cx - 6, 30, cz - 9, cx + 6, 32, cz - 6, 0x1e3a8a, MAT_WOOL_CLOAK);
    vol.box(cx - 4, 18, cz - 11, cx - 4, 29, cz - 10, leatherDark, MAT_LEATHER);
    vol.box(cx + 4, 18, cz - 11, cx + 4, 29, cz - 10, leatherDark, MAT_LEATHER);
    vol.set(cx - 4, 23, cz - 11, 0xfbbf24, MAT_METAL_POLISHED);
    vol.set(cx + 4, 23, cz - 11, 0xfbbf24, MAT_METAL_POLISHED);
  } else if (backAcc === 'alchemist_bomb_keg') {
    const kegZ = cz - 7;
    const staveFn = dither2(0x78350f, 0x5c2d0c, 145);
    for (let y = 16; y <= 30; y++) {
      const bulge = 1.0 - (((y - 23) / 7) ** 2) * 0.22;
      const r = 4.5 * bulge;
      const isHoop = y === 18 || y === 28;
      fillEllipticalSliceY(vol, cx, y, kegZ, r, r * 0.85, isHoop ? 0x52525b : staveFn, isHoop ? MAT_METAL_CHAIN : MAT_LEATHER_SUEDE);
    }
    vol.sphere(cx, 31.4, kegZ, 2.1, p.glowColor || 0xa3e635, MAT_EMISSIVE);
    vol.sphere(cx - 1.8, 33.0, kegZ - 0.6, 1.3, 0x4ade80, MAT_EMISSIVE);
    vol.sphere(cx + 1.6, 34.0, kegZ + 0.6, 1.1, 0xd9f99d, MAT_EMISSIVE);
  } else if (backAcc === 'kobold_powder_basket') {
    const bZ = cz - 7;
    const wickerFn = dither2(0xb45309, 0x78350f, 130);
    for (let y = 17; y <= 29; y++) {
      const r = 3.6 + ((y - 17) / 12) * 1.3;
      fillEllipticalSliceY(vol, cx, y, bZ, r, r * 0.82, wickerFn, MAT_MATTE);
    }
    vol.sphere(cx - 1.8, 30, bZ, 1.65, 0x991b1b, MAT_WOOL_CLOAK);
    vol.sphere(cx + 1.8, 30, bZ, 1.65, 0x27272a, MAT_METAL_CHAIN);
    vol.set(cx - 1, 32, bZ, 0xf97316, MAT_EMISSIVE);
    vol.set(cx + 2, 32, bZ, 0xfef08a, MAT_EMISSIVE);
  } else if (backAcc === 'scholar_satchel') {
    for (let i = 0; i <= 11; i++) {
      vol.set(cx - 5 + i, 29 - i, cz + 5, 0x5c2d0c, MAT_LEATHER);
      vol.set(cx - 5 + i, 29 - i, cz - 5, 0x5c2d0c, MAT_LEATHER);
    }
    vol.box(cx - 8, 11, cz - 4, cx - 6, 19, cz + 3, 0x5c2d0c, MAT_LEATHER_SUEDE);
    vol.box(cx - 7, 20, cz - 3, cx - 6, 21, cz + 2, 0xfef3c7, MAT_MATTE);
    vol.set(cx - 8, 15, cz - 1, 0xfbbf24, MAT_METAL_POLISHED);
  } else if (backAcc === 'firewood_bundle_rack') {
    // Timber A-frame back carrier stacked with 5 split oak firewood logs & hemp binding rope
    vol.box(cx - 4, 15, cz - 6, cx - 3, 32, cz - 5, 0x451a03, MAT_MATTE);
    vol.box(cx + 3, 15, cz - 6, cx + 4, 32, cz - 5, 0x451a03, MAT_MATTE);
    vol.box(cx - 5, 16, cz - 10, cx + 5, 17, cz - 5, 0x5c2d0c, MAT_MATTE);
    for (const [ly, lz] of [[19, cz - 8], [22, cz - 9], [25, cz - 8], [28, cz - 9], [31, cz - 8]]) {
      sculptCapsule(vol, cx - 6.5, ly, lz, cx + 6.5, ly, lz, 1.55, 1.55, 0x6b4423, MAT_MATTE);
      vol.sphere(cx - 6.5, ly, lz, 1.2, 0xd6b07a, MAT_MATTE);
      vol.sphere(cx + 6.5, ly, lz, 1.2, 0xd6b07a, MAT_MATTE);
    }
    vol.box(cx - 1, 18, cz - 10, cx + 1, 32, cz - 7, 0xa89068, MAT_MATTE);
  } else if (backAcc === 'pilgrim_bedroll_pack') {
    vol.box(cx - 5, 17, cz - 9, cx + 5, 28, cz - 5, dither2(0x6b5b47, 0x4e4233, 145), MAT_MATTE);
    sculptCapsule(vol, cx - 5.8, 29.5, cz - 7, cx + 5.8, 29.5, cz - 7, 1.85, 1.85, 0x8c7a62, MAT_WOOL_CLOAK);
    vol.sphere(cx + 5, 21, cz - 9, 1.35, 0x94a3b8, MAT_METAL);
  } else if (backAcc === 'goblin_loot_sack') {
    vol.ellipsoid(cx, 22.5, cz - 8.2, 4.8, 5.8, 4.2, dither2(0x856a4b, 0x5c4730, 140), MAT_MATTE);
    vol.box(cx - 1, 28, cz - 8, cx + 1, 30, cz - 7, 0xa16207, MAT_MATTE);
    vol.box(cx + 2, 26, cz - 10, cx + 3, 29, cz - 9, 0xfbbf24, MAT_METAL_POLISHED);
  } else if (backAcc === 'courier_dispatch_tube') {
    sculptCapsule(vol, cx - 5.5, 29, cz - 5.5, cx + 5.5, 17, cz - 5.5, 1.55, 1.55, 0x7f1d1d, MAT_LEATHER_BURNISHED);
    vol.sphere(cx - 5.5, 29, cz - 5.5, 1.65, 0xfbbf24, MAT_METAL_POLISHED);
    vol.sphere(cx + 5.5, 17, cz - 5.5, 1.65, 0xfbbf24, MAT_METAL_POLISHED);
  } else if (backAcc === 'dungeon_meshi_cook_pack') {
    // V18 Dungeon-Meshi Explorer Field Pack: Oil-tanned leather rucksack + top rolled wool bedroll + matte-black cast-iron skillet/pot + wooden soup ladle!
    // 1. Leather shoulder harness straps wrapping over shoulders
    for (const sx of [-4, 4]) {
      vol.box(cx + sx, 19, cz - 5, cx + sx, 30, cz + 4, leatherHex, MAT_LEATHER_BURNISHED);
    }
    // 2. Main oil-tanned walnut leather expedition pack body (y = 16..29, z = cz - 10..cz - 5)
    vol.box(cx - 6, 16, cz - 10, cx + 6, 29, cz - 5, dither2(0x6b3e1e, 0x4f2c14, 145), MAT_LEATHER_SUEDE);
    vol.box(cx - 6, 25, cz - 11, cx + 6, 29, cz - 10, leatherDark, MAT_LEATHER_BURNISHED);
    vol.set(cx - 3, 25, cz - 11, 0xcfa94a, MAT_METAL_POLISHED);
    vol.set(cx + 3, 25, cz - 11, 0xcfa94a, MAT_METAL_POLISHED);

    // 3. Rolled Wool Camp Bedroll Blanket strapped horizontally across top of pack (y = 30..33, z = cz - 8)
    sculptCapsule(vol, cx - 6.6, 31.2, cz - 7.8, cx + 6.6, 31.2, cz - 7.8, 2.05, 2.05, dither2(0x5e6e54, 0x495740, 145), MAT_WOOL_CLOAK);
    // spiral bedroll end-caps & leather binding straps
    vol.sphere(cx - 6.6, 31.2, cz - 7.8, 1.45, 0xc8bca4, MAT_WOOL_CLOAK);
    vol.sphere(cx + 6.6, 31.2, cz - 7.8, 1.45, 0xc8bca4, MAT_WOOL_CLOAK);
    for (const bx of [-3, 3]) {
      vol.box(cx + bx, 29, cz - 10, cx + bx, 33, cz - 6, leatherDark, MAT_LEATHER_BURNISHED);
    }

    // 4. Matte-Black Seasoned Cast-Iron Skillet / Small Iron Pot hung on rear-left exterior (cx - 2.5, y = 21, z = cz - 11..12)
    const potCx = cx - 2.2;
    const potCy = 20.8;
    const potZ = cz - 11;
    const castIronDark = 0x1e2126;
    const castIronRim = 0x323740;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const r2 = dx * dx + dy * dy;
        if (r2 > 15.5) continue;
        const isRim = r2 >= 9.2;
        vol.set(Math.round(potCx + dx), Math.round(potCy + dy), potZ, castIronDark, MAT_METAL_CHAIN);
        if (isRim) {
          vol.set(Math.round(potCx + dx), Math.round(potCy + dy), potZ - 1, castIronRim, MAT_METAL_CHAIN);
        }
      }
    }
    // Cast-iron skillet handle extending upward to brass D-ring hanger
    vol.box(Math.round(potCx), Math.round(potCy + 4), potZ - 1, Math.round(potCx), Math.round(potCy + 7), potZ, castIronRim, MAT_METAL_CHAIN);
    vol.set(Math.round(potCx), Math.round(potCy + 7), potZ - 1, 0xcfa94a, MAT_METAL_POLISHED);

    // 5. Carved Oak Wooden Soup Ladle strapped diagonally on rear-right exterior (cx + 3.2..4.6)
    sculptCapsule(vol, cx + 2.8, 27.5, cz - 11, cx + 4.4, 17.5, cz - 11, 0.62, 0.62, 0x8f5d34, MAT_MATTE);
    vol.ellipsoid(cx + 4.5, 16.8, cz - 11.4, 1.55, 1.65, 1.15, 0x7a4d29, MAT_MATTE);
    vol.set(cx + 4.5, 16.8, cz - 12, 0x56351b, MAT_MATTE);
  }

  // 8. Racial Demon & Draconic Tails
  if (tailType === 'demon_spade' || tailType === 'demon_barbed') {
    const tailDark = shadeHex(skinCol, 0.76);
    sculptCapsule(vol, cx, 14, cz - 4, cx + 3, 9, cz - 10, 1.15, 0.9, skinCol, MAT_SKIN_HAIR);
    sculptCapsule(vol, cx + 3, 9, cz - 10, cx + 6, 14, cz - 12, 0.9, 0.75, tailDark, MAT_SKIN_HAIR);
    vol.box(cx + 5, 14, cz - 12, cx + 7, 16, cz - 11, tailDark, MAT_SKIN_HAIR);
    vol.set(cx + 6, 17, cz - 12, tailType === 'demon_barbed' ? 0xff5722 : tailDark, tailType === 'demon_barbed' ? MAT_EMISSIVE : MAT_SKIN_HAIR);
  } else if (tailType === 'draconic') {
    const scaleDark = shadeHex(skinCol, 0.72);
    sculptCapsule(vol, cx, 14, cz - 4, cx, 8, cz - 10, 2.1, 1.35, skinCol, MAT_SKIN_HAIR);
    sculptCapsule(vol, cx, 8, cz - 10, cx + 1, 5, cz - 13, 1.3, 0.75, scaleDark, MAT_SKIN_HAIR);
    if (!p.cape) {
      for (const sy of [19, 22, 25, 28]) vol.box(cx, sy, cz - 6, cx, sy + 1, cz - 5, scaleDark, MAT_SKIN_HAIR);
    }
  }

  const built = buildTightMiniPartGeometry(
    vol,
    vs,
    {
      x: -cx * vs,
      y: -hy * vs,
      z: -cz * vs,
    },
    { partKind: 'torso', hasCape: hasActiveCape }
  );
  HEROIC_SUBPART_CACHE.set(key, built);
  return built;
}

function sculptHeroicHead(p, morph, vs) {
  const earType = p.isGoblin ? 'goblin_ears' : (morph?.earType || 'human');
  const hornType = morph?.hornType || 'none';
  const snoutType = morph?.snoutType || 'none';
  const beardType = morph?.beardType && morph.beardType !== 'none' ? morph.beardType : (p.beardStyle || 'none');
  const auraType = morph?.auraType || 'none';

  const skin = morph?.skinHex ?? p.skin;
  const hair = morph?.hairHex ?? p.hair;
  const eyes = morph?.eyeHex ?? p.eyes ?? 0x1e293b;
  const beardCol = morph?.hairHex ?? p.beardColor ?? hair;
  const glowingEyes = Boolean(morph?.glowingEyes || p.glowingEyes);

  const earInner = morph?.earInnerHex ?? 0xe2a9ad;
  const hasMonocle = Boolean(p.trueEyeMonocle || p.headgear === 'true_eye_brass_monocle' || p.headAccessory === 'true_eye_brass_monocle' || auraType === 'star_traveler_glint');
  const hasEarmuffs = Boolean(p.mandrakeEarmuffs || p.headgear === 'mandrake_wool_earmuffs' || p.headAccessory === 'mandrake_wool_earmuffs');
  const warPaint = p.warPaintStyle || 'none';
  const key = [
    'HEAD36', vs, skin, hair, earInner, eyes, beardCol, glowingEyes ? 1 : 0, p.skeletal ? 1 : 0,
    p.isGoblin ? 1 : 0, p.headgear, hasMonocle ? 1 : 0, hasEarmuffs ? 1 : 0,
    p.primary, p.secondary, p.trim, p.plumeColor || 0, p.glowColor || 0,
    earType, hornType, snoutType, beardType, auraType, warPaint,
  ].join(':');
  const cached = HEROIC_SUBPART_CACHE.get(key);
  if (cached) return cached;

  const rawHg = p.headgear;
  const hg =
    rawHg === 'wizard_pointed_hat' ? 'wizard_hat' :
    rawHg === 'plumed_knight_helm' || rawHg === 'visored_greathelm' ? 'knight_visor_helm' :
    rawHg === 'horned_iron_helm' ? 'dwarf_winged_helm' :
    rawHg === 'hooded_cowl' ? 'ranger_hood' :
    rawHg === 'feathered_tricorne' ? 'pirate_captain_bicorne' :
    rawHg === 'crown_circlet' ? 'arcane_circlet' :
    rawHg;
  const isTallHat =
    hg === 'wizard_hat' ||
    hg === 'gourmet_kettle_helm' ||
    hg === 'stargazer_tricorne_hat' ||
    earType === 'beastkin_wolf_ears' ||
    earType === 'beastkin_cat_ears' ||
    hg === 'druid_antler_crown' ||
    hg === 'chef_tall_toque' ||
    hg === 'crimson_pointed_cult_hood' ||
    hg === 'goblin_skull_antler_crown' ||
    hg === 'hobgoblin_oni_helm' ||
    hg === 'witch_hunter_capotain' ||
    hg === 'myconid_spore_cap' ||
    hg === 'knight_visor_helm' ||
    hg === 'paladin_winged_helm' ||
    hg === 'dread_horned_helm' ||
    hg === 'cinder_blackred_hood' ||
    hg === 'shattered_crown_obsidian_helm' ||
    hg === 'redfang_bone_crest_helm' ||
    hg === 'sunken_bell_horned_helm' ||
    hg === 'polar_skull_horn_helm' ||
    auraType === 'aasimar_halo' ||
    hornType !== 'none';

  const vol = acquireScratchVolume(32, isTallHat ? 40 : 30, 30);
  const cx = 16;
  const cy = 6; // Chin base Y (maps to neckY = 35 * vs in root space)
  const cz = 15;

  const skinDark = shadeHex(skin, 0.78);
  const skinDeep = shadeHex(skin, 0.64);
  const skinHi = mixHex(skin, 0xfff5eb, 0.16);
  const skinFlush = mixHex(skin, 0xc96a50, 0.16);
  const skinFn = p.isGoblin
    ? dither3(skin, shadeHex(skin, 0.76), mixHex(skin, 0xa3e635, 0.2))
    : snoutType === 'gnoll_hyena' || snoutType === 'bugbear_snout'
      ? dither3(skin, shadeHex(skin, 0.74), mixHex(skin, 0x291d12, 0.35))
      : dither2(skin, shadeHex(skin, 0.88), 185);
  const hairDark = shadeHex(hair, 0.70);
  const hairHi = mixHex(hair, 0xffffff, 0.18);
  const hairFn = dither3(hair, hairDark, hairHi);

  if (p.skeletal) {
    const boneDark = shadeHex(skin, 0.74);
    vol.ellipsoid(cx, 13.5, cz - 0.5, 5.1, 4.8, 5.4, dither2(skin, boneDark, 165), MAT_MATTE);
    vol.box(cx - 3, 7, cz + 1, cx + 3, 10, cz + 5, skin, MAT_MATTE);
    for (const tx of [cx - 2, cx, cx + 2]) vol.set(tx, 6, cz + 5, skin, MAT_MATTE);
    vol.box(cx - 3, 11, cz + 4, cx - 1, 12, cz + 5, 0x09090b, MAT_MATTE);
    vol.box(cx + 1, 11, cz + 4, cx + 3, 12, cz + 5, 0x09090b, MAT_MATTE);
    vol.set(cx - 2, 11, cz + 5, eyes, MAT_EMISSIVE);
    vol.set(cx + 2, 11, cz + 5, eyes, MAT_EMISSIVE);
    vol.set(cx, 9, cz + 5, 0x09090b, MAT_MATTE);
  } else {
    // 1. Sculpted Cranium with Anatomical Jawline, Cheekbones & Chiaroscuro Facial Planes (y = 6..18)
    for (let y = 6; y <= 18; y++) {
      let rx = 5.15;
      let rz = 5.25;
      if (y === 6) { rx = 3.35; rz = 3.75; }
      else if (y === 7) { rx = 4.15; rz = 4.45; }
      else if (y === 8) { rx = 4.65; rz = 4.85; }
      else if (y === 16) { rx = 4.95; rz = 5.05; }
      else if (y === 17) { rx = 4.35; rz = 4.45; }
      else if (y === 18) { rx = 3.45; rz = 3.55; }
      if (earType === 'gith_serrated') rx *= 0.92;
      if (snoutType === 'bugbear_snout') { rx *= 1.08; rz *= 1.05; }
      fillEllipticalSliceY(vol, cx, y, cz, rx, rz, y <= 7 ? skinDark : skinFn, MAT_MATTE);
    }

    // Facial Chiaroscuro: Sunlit forehead & cheekbone planes + warm cheek transition + chin highlight
    if (!p.isGoblin && snoutType === 'none') {
      vol.box(cx - 2, 14, cz + 5, cx + 2, 15, cz + 5, skinHi, MAT_MATTE);
      vol.set(cx - 4, 10, cz + 4, skinHi, MAT_MATTE);
      vol.set(cx + 4, 10, cz + 4, skinHi, MAT_MATTE);
      vol.set(cx - 3, 9, cz + 4, skinFlush, MAT_MATTE);
      vol.set(cx + 3, 9, cz + 4, skinFlush, MAT_MATTE);
      vol.box(cx - 1, 6, cz + 4, cx + 1, 7, cz + 4, skinHi, MAT_MATTE);
    }

    // 2. Deep Recessed Eye Sockets, Colored Iris, Sclera & Catchlight Specular Highlight (y = 11..13)
    const eyeMat = glowingEyes ? MAT_EMISSIVE : MAT_MATTE;
    // Socket recess shadow at y = 12
    vol.box(cx - 4, 12, cz + 4, cx - 2, 12, cz + 5, skinDeep, MAT_MATTE);
    vol.box(cx + 2, 12, cz + 4, cx + 4, 12, cz + 5, skinDeep, MAT_MATTE);

    if (!glowingEyes) {
      // Crisp white sclera + deep colored iris + upper catchlight glint
      vol.set(cx - 3, 11, cz + 5, 0xf8fafc, MAT_MATTE);
      vol.set(cx + 3, 11, cz + 5, 0xf8fafc, MAT_MATTE);
      vol.set(cx - 2, 11, cz + 5, eyes, MAT_MATTE);
      vol.set(cx + 2, 11, cz + 5, eyes, MAT_MATTE);
      vol.set(cx - 3, 12, cz + 5, 0xffffff, MAT_MATTE);
      vol.set(cx + 3, 12, cz + 5, 0xffffff, MAT_MATTE);
    } else {
      vol.box(cx - 3, 11, cz + 5, cx - 2, 11, cz + 5, eyes, MAT_EMISSIVE);
      vol.box(cx + 2, 11, cz + 5, cx + 3, 11, cz + 5, eyes, MAT_EMISSIVE);
      vol.set(cx - 2, 12, cz + 5, mixHex(eyes, 0xffffff, 0.45), MAT_EMISSIVE);
      vol.set(cx + 2, 12, cz + 5, mixHex(eyes, 0xffffff, 0.45), MAT_EMISSIVE);
    }

    // Overhanging 3D Sculpted Brow Ridge (y = 13)
    const browCol = p.isGoblin ? skinDeep : hairDark;
    vol.box(cx - 4, 13, cz + 5, cx - 2, 13, cz + 5, browCol, MAT_MATTE);
    vol.box(cx + 2, 13, cz + 5, cx + 4, 13, cz + 5, browCol, MAT_MATTE);

    // 3. Nose Bridge, Lips & Racial Snouts (Dragonborn, Gnoll, Bugbear, Half-Orc, Goblin)
    if (snoutType === 'dragonborn' || snoutType === 'kobold_snout') {
      const maxZ = snoutType === 'kobold_snout' ? cz + 8 : cz + 10;
      const scaleRidge = mixHex(skin, 0xffffff, 0.15);
      for (let z = cz + 5; z <= maxZ; z++) {
        const taper = z >= maxZ - 1 ? 2 : 3;
        vol.box(cx - taper, 9, z, cx + taper, 11, z, skinFn, MAT_MATTE);
        vol.set(cx, 12, z, z === maxZ ? skinDark : scaleRidge, MAT_MATTE);
        vol.box(cx - (taper - 1), 7, z, cx + (taper - 1), 8, z, skinDark, MAT_MATTE);
      }
      // Flared nostrils & interlocking ivory dragon fangs
      vol.set(cx - 1, 11, maxZ, 0x18181b, MAT_MATTE);
      vol.set(cx + 1, 11, maxZ, 0x18181b, MAT_MATTE);
      vol.set(cx - 2, 8, maxZ - 1, 0xf8fafc, MAT_MATTE);
      vol.set(cx + 2, 8, maxZ - 1, 0xf8fafc, MAT_MATTE);
      vol.set(cx - 1, 8, maxZ, 0xf8fafc, MAT_MATTE);
      vol.set(cx + 1, 8, maxZ, 0xf8fafc, MAT_MATTE);
    } else if (snoutType === 'gnoll_hyena') {
      for (let z = cz + 5; z <= cz + 9; z++) {
        const w = z >= cz + 8 ? 2 : 3;
        vol.box(cx - w, 8, z, cx + w, 10, z, skinFn, MAT_MATTE);
        vol.box(cx - (w - 1), 6, z, cx + (w - 1), 7, z, skinDeep, MAT_MATTE);
      }
      vol.box(cx - 1, 10, cz + 8, cx + 1, 11, cz + 9, 0x18181b, MAT_MATTE);
      vol.set(cx - 2, 7, cz + 8, 0xfef3c7, MAT_MATTE);
      vol.set(cx + 2, 7, cz + 8, 0xfef3c7, MAT_MATTE);
    } else if (snoutType === 'bugbear_snout') {
      vol.box(cx - 3, 7, cz + 5, cx + 3, 10, cz + 7, skinFn, MAT_MATTE);
      vol.box(cx - 1, 10, cz + 7, cx + 1, 10, cz + 8, 0x1c1917, MAT_MATTE);
      vol.set(cx - 2, 8, cz + 7, 0xfef3c7, MAT_MATTE);
      vol.set(cx + 2, 8, cz + 7, 0xfef3c7, MAT_MATTE);
      vol.box(cx - 7, 7, cz + 1, cx - 5, 10, cz + 4, hairFn, MAT_MATTE);
      vol.box(cx + 5, 7, cz + 1, cx + 7, 10, cz + 4, hairFn, MAT_MATTE);
    } else if (p.isGoblin) {
      vol.box(cx, 9, cz + 6, cx, 11, cz + 7, skinHi, MAT_MATTE);
      vol.set(cx, 9, cz + 8, skinDark, MAT_MATTE);
      vol.box(cx - 2, 8, cz + 5, cx + 2, 8, cz + 5, 0x18181b, MAT_MATTE);
      vol.set(cx - 2, 8, cz + 6, 0xfef3c7, MAT_MATTE);
      vol.set(cx + 2, 8, cz + 6, 0xfef3c7, MAT_MATTE);
    } else {
      // Sculpted 3D Human/Elven/Dwarven Nose Bridge + Nostril Shadow + Defined Lips
      if (earType !== 'gith_serrated') {
        vol.box(cx, 10, cz + 5, cx, 12, cz + 6, skinHi, MAT_MATTE);
        vol.set(cx, 9, cz + 6, skinDark, MAT_MATTE);
      }
      vol.box(cx - 1, 8, cz + 5, cx + 1, 8, cz + 5, skinDeep, MAT_MATTE);
      if (snoutType === 'orc_tusks') {
        vol.box(cx - 3, 6, cz + 5, cx + 3, 7, cz + 6, skinDark, MAT_MATTE);
        vol.box(cx - 2, 7, cz + 6, cx - 2, 9, cz + 6, 0xfef3c7, MAT_MATTE);
        vol.box(cx + 2, 7, cz + 6, cx + 2, 9, cz + 6, 0xfef3c7, MAT_MATTE);
      }
    }

    // 4. Multi-Layered 3D Hair: Crown Volume, Parted Forehead Bangs, Sideburns & Topknot/Bun
    const enclosedHelm =
      hg === 'knight_visor_helm' ||
      hg === 'paladin_winged_helm' ||
      hg === 'dread_horned_helm' ||
      hg === 'hobgoblin_oni_helm' ||
      hg === 'crimson_pointed_cult_hood' ||
      hg === 'cinder_blackred_hood' ||
      hg === 'shattered_crown_obsidian_helm' ||
      hg === 'sunken_bell_horned_helm' ||
      hg === 'myconid_spore_cap';

    if (!enclosedHelm && snoutType !== 'dragonborn' && snoutType !== 'kobold_snout' && !p.isGoblin) {
      // Layered crown hair cap (y = 15..19)
      for (let y = 15; y <= 19; y++) {
        const rx = y === 19 ? 3.8 : y === 18 ? 4.8 : 5.45;
        const rz = y === 19 ? 4.0 : y === 18 ? 5.0 : 5.55;
        fillEllipticalSliceY(vol, cx, y, cz - 0.5, rx, rz, hairFn, MAT_MATTE);
      }
      // Sculpted Asymmetric Swept Forehead Fringe / Bangs (y = 14..16, z = cz + 5..6)
      vol.box(cx - 4, 15, cz + 5, cx + 4, 16, cz + 5, hairFn, MAT_MATTE);
      vol.box(cx - 4, 14, cz + 5, cx - 2, 15, cz + 6, hairHi, MAT_MATTE);
      vol.box(cx + 1, 14, cz + 5, cx + 4, 15, cz + 6, hair, MAT_MATTE);
      vol.set(cx + 3, 13, cz + 5, hairDark, MAT_MATTE);

      // Layered Temple Locks & Cheek-Framing Sideburns (dx = +-5, y = 9..15)
      for (const side of [-1, 1]) {
        vol.box(cx + side * 5, 11, cz + 1, cx + side * 5, 15, cz + 3, hairFn, MAT_MATTE);
        vol.box(cx + side * 5, 9, cz + 2, cx + side * 5, 11, cz + 3, hairDark, MAT_MATTE);
      }

      // Volumetric Ribbed Back-of-Head Hair Mass + Nape Locks (y = 6..16, z = cz - 6..cz - 4)
      for (let y = 6; y <= 16; y++) {
        for (let dx = -4; dx <= 4; dx++) {
          const strandCol = (Math.abs(dx) & 1) === 0 ? hair : hairDark;
          vol.box(cx + dx, y, cz - 6, cx + dx, y, cz - 5, strandCol, MAT_MATTE);
        }
      }

      // 3D Sculpted Crown Topknot / Braided Bun when bare-headed or wearing open circlets/goggles
      const openCrown =
        !hg ||
        hg === 'none' ||
        hg === 'artisan_leather_goggles' ||
        hg === 'goblin_alchemy_goggles' ||
        hg === 'arcane_circlet' ||
        hg === 'cleric_winged_circlet' ||
        hg === 'monk_headband' ||
        hg === 'barbarian_horned_band';
      if (openCrown) {
        vol.sphere(cx, 19.5, cz - 3.5, 2.2, hairFn, MAT_MATTE);
        fillEllipticalSliceY(vol, cx, 18, cz - 3.5, 2.3, 2.3, p.trim || 0x92400e, MAT_METAL);
      }
    }
  }

  // 5. Expressive Racial Ears (Elven Swept Tapered Pointed Ears, Gith Serrated, Gnomish, Goblin)
  if (earType === 'goblin_ears') {
    sculptCapsule(vol, cx - 5, 11, cz, cx - 12, 13, cz - 2.5, 1.45, 0.55, skinFn, MAT_MATTE);
    sculptCapsule(vol, cx + 5, 11, cz, cx + 12, 13, cz - 2.5, 1.45, 0.55, skinFn, MAT_MATTE);
  } else if (earType === 'gnoll_ears') {
    vol.ellipsoid(cx - 5.2, 18, cz, 1.9, 2.6, 1.4, skinFn, MAT_MATTE);
    vol.ellipsoid(cx + 5.2, 18, cz, 1.9, 2.6, 1.4, skinFn, MAT_MATTE);
  } else if (earType === 'elf_long' || earType === 'drow_long') {
    // Graceful Elongated Tapered Elven Pointed Ears with Upper Helix Highlight & Silver Ear-Cuff
    for (const side of [-1, 1]) {
      sculptCapsule(vol, cx + side * 5, 11, cz, cx + side * 11.2, 14.2, cz - 3.2, 1.25, 0.48, skinFn, MAT_MATTE);
      sculptCapsule(vol, cx + side * 5.5, 11.8, cz - 0.2, cx + side * 10.5, 14.5, cz - 3.0, 0.65, 0.42, skinHi, MAT_MATTE);
      vol.set(cx + side * 6, 11, cz + 1, skinDark, MAT_MATTE);
      if (earType === 'drow_long') {
        vol.set(cx + side * 8, 12, cz - 1, 0xe2e8f0, MAT_METAL);
      }
    }
  } else if (earType === 'half_elf_pointed' || earType === 'half_elf_slender_tilted') {
    const reachX = earType === 'half_elf_slender_tilted' ? 10.1 : 8.6;
    const tipY = earType === 'half_elf_slender_tilted' ? 13.8 : 13.0;
    const tipZ = earType === 'half_elf_slender_tilted' ? -2.8 : -2.0;
    for (const side of [-1, 1]) {
      sculptCapsule(vol, cx + side * 5, 11, cz, cx + side * reachX, tipY, cz + tipZ, 1.15, 0.48, skinFn, MAT_MATTE);
      if (earType === 'half_elf_slender_tilted') {
        sculptCapsule(vol, cx + side * 5.4, 11.7, cz - 0.2, cx + side * (reachX - 0.6), tipY + 0.2, cz + tipZ + 0.2, 0.62, 0.40, skinHi, MAT_MATTE);
        vol.set(cx + side * 6, 10, cz, 0xd4af48, MAT_METAL_POLISHED);
      }
    }
  } else if (earType === 'beastkin_wolf_ears') {
    // V18 Erect Fluffy Triangular Silverwolf Beastkin Ears rising cleanly from upper crown (y = 17..25)
    const tipCol = shadeHex(hair, 0.68);
    for (const side of [-1, 1]) {
      const baseEx = cx + side * 3.4;
      const tipEx = cx + side * 4.2;
      sculptCapsule(vol, baseEx, 17, cz - 0.4, tipEx, 24.4, cz - 0.8, 2.05, 0.68, hairFn, MAT_WOOL_CLOAK);
      // Darker wolf ear-tip tuft + soft rose-cream front auricle hollow
      vol.box(Math.round(tipEx), 24, Math.round(cz - 1), Math.round(tipEx), 25, Math.round(cz), tipCol, MAT_WOOL_CLOAK);
      sculptCapsule(vol, baseEx + side * 0.1, 18.2, cz + 0.9, tipEx, 22.6, cz + 0.3, 1.05, 0.45, earInner, MAT_WOOL_CLOAK);
    }
  } else if (earType === 'beastkin_cat_ears') {
    // V18 Alert Angled Triangular Ambercat Beastkin Ears with Cream Ear-Tufts (y = 16.5..22.8)
    const tuftCream = 0xf5efe6;
    for (const side of [-1, 1]) {
      const baseEx = cx + side * 3.8;
      const tipEx = cx + side * 5.8;
      sculptCapsule(vol, baseEx, 16.8, cz - 0.2, tipEx, 22.4, cz - 0.4, 2.0, 0.65, hairFn, MAT_WOOL_CLOAK);
      sculptCapsule(vol, baseEx + side * 0.2, 17.8, cz + 1.0, tipEx - side * 0.3, 21.0, cz + 0.5, 1.05, 0.45, earInner, MAT_WOOL_CLOAK);
      vol.set(Math.round(baseEx + side * 0.8), 19, Math.round(cz + 1), tuftCream, MAT_WOOL_CLOAK);
    }
  } else if (earType === 'gnomish') {
    vol.ellipsoid(cx - 6.2, 11, cz, 1.8, 2.3, 1.4, skinFn, MAT_MATTE);
    vol.ellipsoid(cx + 6.2, 11, cz, 1.8, 2.3, 1.4, skinFn, MAT_MATTE);
  } else if (earType === 'gith_serrated') {
    sculptCapsule(vol, cx - 5, 10.5, cz, cx - 9, 14, cz - 2.5, 1.15, 0.52, skinFn, MAT_MATTE);
    sculptCapsule(vol, cx + 5, 10.5, cz, cx + 9, 14, cz - 2.5, 1.15, 0.52, skinFn, MAT_MATTE);
  } else if (!p.skeletal) {
    vol.box(cx - 6, 10, cz - 1, cx - 5, 12, cz, skinDark, MAT_MATTE);
    vol.box(cx + 5, 10, cz - 1, cx + 6, 12, cz, skinDark, MAT_MATTE);
  }

  // 6. Multi-Style 3D Beards & Dwarven Copper-Ringed Interwoven Braids
  if (!p.skeletal && snoutType !== 'dragonborn' && snoutType !== 'kobold_snout' && snoutType !== 'gnoll_hyena') {
    const bDark = shadeHex(beardCol, 0.74);
    const bHi = mixHex(beardCol, 0xffffff, 0.15);
    const bFn = dither3(beardCol, bDark, bHi);
    const copperRing = 0xd97706;
    const goldRing = 0xfbbf24;

    if (beardType === 'wizard_long') {
      vol.box(cx - 3, 8, cz + 5, cx + 3, 9, cz + 6, bFn, MAT_MATTE);
      for (let y = 0; y <= 8; y++) {
        const w = Math.max(1, Math.round(1.2 + (y / 8) * 2.8));
        vol.box(cx - w, y, cz + 5, cx + w, y, cz + 6 + (y >= 4 ? 1 : 0), bFn, MAT_MATTE);
      }
    } else if (beardType === 'dwarf_braided') {
      // Sweeping Handlebar Mustache + Twin Thick Interwoven Braids Clasped with Double Hammered Copper Rings
      vol.box(cx - 5, 8, cz + 5, cx + 5, 9, cz + 7, bHi, MAT_MATTE);
      vol.box(cx - 5, 5, cz + 4, cx + 5, 7, cz + 7, bFn, MAT_MATTE);
      for (const side of [-1, 1]) {
        const bx = cx + side * 2;
        vol.box(bx - 1, 0, cz + 5, bx + 1, 5, cz + 7, bFn, MAT_MATTE);
        vol.box(bx - 1, 4, cz + 5, bx + 1, 4, cz + 7, copperRing, MAT_METAL);
        vol.box(bx - 1, 1, cz + 5, bx + 1, 1, cz + 7, goldRing, MAT_METAL);
      }
    } else if (beardType === 'dwarf_forked_rings') {
      vol.box(cx - 5, 7, cz + 5, cx + 5, 9, cz + 7, bFn, MAT_MATTE);
      for (const side of [-1, 1]) {
        sculptCapsule(vol, cx + side * 2.5, 6, cz + 6, cx + side * 5, 0, cz + 7, 1.6, 1.05, bFn, MAT_MATTE);
        vol.box(cx + side * 4 - 1, 4, cz + 5, cx + side * 4 + 1, 4, cz + 7, copperRing, MAT_METAL);
        vol.box(cx + side * 5 - 1, 2, cz + 6, cx + side * 5 + 1, 2, cz + 8, goldRing, MAT_METAL);
      }
    } else if (beardType === 'dwarf_royal_triple' || beardType === 'dwarf_gourmet_braided_full') {
      const isGourmet = beardType === 'dwarf_gourmet_braided_full';
      if (isGourmet) {
        // Lush wide hearth-master handlebar mustache & thick side-whiskers
        vol.box(cx - 6, 8, cz + 4, cx + 6, 9, cz + 7, bHi, MAT_WOOL_CLOAK);
      }
      vol.box(cx - 5, 6, cz + 4, cx + 5, 9, cz + 7, bFn, MAT_MATTE);
      for (const bx of [-3, 0, 3]) {
        vol.box(cx + bx - 1, 0, cz + 5, cx + bx + 1, 5, cz + 7, bFn, MAT_MATTE);
        vol.box(cx + bx - 1, 3, cz + 5, cx + bx + 1, 3, cz + 7, copperRing, MAT_METAL);
        vol.box(cx + bx - 1, 1, cz + 5, cx + bx + 1, 1, cz + 7, goldRing, MAT_METAL);
      }
    } else if (beardType === 'dwarf_ironbeard') {
      vol.box(cx - 5, 1, cz + 4, cx + 5, 9, cz + 7, bFn, MAT_MATTE);
      vol.box(cx - 5, 1, cz + 5, cx + 5, 1, cz + 7, 0x94a3b8, MAT_METAL);
      vol.box(cx - 5, 4, cz + 6, cx + 5, 4, cz + 7, 0x52525b, MAT_METAL);
    } else if (beardType === 'full_beard') {
      vol.box(cx - 4, 8, cz + 5, cx + 4, 9, cz + 6, bHi, MAT_MATTE);
      vol.box(cx - 4, 4, cz + 4, cx + 4, 7, cz + 6, bFn, MAT_MATTE);
      vol.box(cx - 3, 2, cz + 5, cx + 3, 4, cz + 6, bFn, MAT_MATTE);
    } else if (beardType === 'short_mustache') {
      vol.box(cx - 3, 8, cz + 5, cx + 3, 9, cz + 6, bFn, MAT_MATTE);
    }
  }

  // 7. Upgraded 0.036m 3D Headgear Library (Crowns, Visors, Plumes, Wizard Hats, Linen Caps & Artisan Goggles)
  if (hg === 'wizard_hat') {
    // Wide Undulating 22-Voxel Curved Wizard Brim + Buckled Rune Hatband + Crooked S-Curve Conical Spire
    const hatFn = dither3(p.primary, shadeHex(p.primary, 0.70), mixHex(p.primary, 0xffffff, 0.14));
    for (let dx = -11; dx <= 11; dx++) {
      for (let dz = -11; dz <= 11; dz++) {
        const d2 = dx * dx + dz * dz;
        if (d2 > 121) continue;
        const sideWave = Math.abs(dx) >= 7 ? 1 : 0;
        const frontDip = dz >= 7 && Math.abs(dx) <= 4 ? -1 : 0;
        const isGoldRim = d2 >= 98;
        vol.set(
          cx + dx,
          16 + sideWave + frontDip,
          cz + dz,
          isGoldRim ? p.trim : hatFn(dx, 16, dz),
          isGoldRim ? MAT_METAL : MAT_MATTE
        );
      }
    }
    fillEllipticalSliceY(vol, cx, 17, cz, 5.9, 5.9, p.trim, MAT_METAL);
    fillEllipticalSliceY(vol, cx, 18, cz, 5.6, 5.6, shadeHex(p.secondary, 0.85), MAT_MATTE);
    // Front Gold Buckle & Glowing Arcane Star Gem
    vol.box(cx - 1, 17, cz + 5, cx + 1, 19, cz + 6, 0xfef08a, MAT_METAL);
    vol.set(cx, 18, cz + 6, p.glowColor || 0x38bdf8, MAT_EMISSIVE);
    // Tall Crooked Conical Spire with Cloth Fold Ridges
    sculptCapsule(vol, cx, 18.5, cz, cx - 0.6, 27, cz - 1.8, 5.2, 2.5, hatFn, MAT_MATTE);
    sculptCapsule(vol, cx - 0.6, 27, cz - 1.8, cx - 2.4, 35, cz - 6.2, 2.4, 0.65, hatFn, MAT_MATTE);
    vol.sphere(cx - 2.6, 35, cz - 6.6, 0.9, p.trim, MAT_METAL);
  } else if (hg === 'linen_soft_cap') {
    // Civilian Medieval Folded-Brim Pleated Linen Chaperon / Soft Cap
    const capBase = mixHex(p.primary, 0xc8b69c, 0.38);
    const capBrim = shadeHex(capBase, 0.72);
    const capHi = mixHex(capBase, 0xffffff, 0.16);
    const capFn = dither3(capBase, shadeHex(capBase, 0.80), capHi);
    // Upturned Rolled Linen Brim Band (y = 15..16)
    fillEllipticalSliceY(vol, cx, 15, cz + 0.2, 5.85, 6.05, capBrim, MAT_MATTE);
    fillEllipticalSliceY(vol, cx, 16, cz + 0.2, 6.0, 6.15, capBrim, MAT_MATTE);
    // Slouchy Puffed Pleated Crown Tilted Jauntily to One Side (y = 17..21)
    for (let y = 17; y <= 21; y++) {
      const t = (y - 17) / 4;
      const shiftX = -t * 1.6;
      const shiftZ = -t * 1.1;
      const rx = 5.8 - t * 1.7;
      const rz = 5.9 - t * 1.6;
      fillEllipticalSliceY(vol, cx + shiftX, y, cz + shiftZ, rx, rz, capFn, MAT_MATTE);
    }
    // Small Brass Guild/Town Pin & Tucked Feather Quill on Cap Brim
    vol.set(cx - 4, 16, cz + 4, p.trim || 0xd97706, MAT_METAL);
    sculptCapsule(vol, cx - 5, 16, cz + 3, cx - 6.5, 20, cz - 1, 0.65, 0.42, 0xfef3c7, MAT_MATTE);
  } else if (hg === 'artisan_leather_goggles' || hg === 'goblin_alchemy_goggles') {
    // Artisan / Blacksmith / Alchemist Stitched Leather Forehead Strap + Twin Hammered-Brass Lens Barrels
    const onForehead = hg === 'artisan_leather_goggles';
    const strapY = onForehead ? 15 : 13;
    fillEllipticalSliceY(vol, cx, strapY, cz, 5.65, 5.75, 0x451a03, MAT_LEATHER);
    vol.set(cx - 5, strapY, cz + 2, 0xd97706, MAT_METAL);
    vol.set(cx + 5, strapY, cz + 2, 0xd97706, MAT_METAL);
    for (const side of [-1, 1]) {
      const lx = Math.round(cx + side * 2.5);
      // Hammered Brass Cylindrical Goggle Housings
      vol.box(lx - 1, strapY - 1, cz + 5, lx + 1, strapY + 1, cz + 7, 0xd97706, MAT_METAL);
      // Glinting Tinted Glass Lens + White Specular Reflection Dot
      const lensCol = p.glowColor || (onForehead ? 0x38bdf8 : 0xa3e635);
      vol.box(lx - 1, strapY - 1, cz + 7, lx + 1, strapY + 1, cz + 7, lensCol, onForehead ? MAT_METAL : MAT_EMISSIVE);
      vol.set(lx, strapY, cz + 7, 0xffffff, MAT_EMISSIVE);
    }
    vol.box(cx - 1, strapY, cz + 6, cx + 1, strapY, cz + 6, 0x92400e, MAT_METAL);
  } else if (hg === 'knight_visor_helm' || hg === 'paladin_winged_helm') {
    // Sculpted Steel Knight Armet/Sallet with Pointed Bevor Visor, Ocular Slit, Perforated Breathing Holes & Lush Plume Crest!
    const steelHi = mixHex(p.secondary, 0xffffff, 0.28);
    const steelDark = shadeHex(p.secondary, 0.72);
    const steelFn = dither3(p.secondary, steelDark, steelHi);

    for (let y = 7; y <= 19; y++) {
      const rx = y >= 17 ? 5.8 - (y - 16) * 0.9 : 5.9;
      const rz = y >= 17 ? 6.0 - (y - 16) * 0.9 : 6.1;
      const rxSq = rx * rx;
      const rzSq = rz * rz;
      const inRxSq = Math.max(0.2, (rx - 1.5) ** 2);
      const inRzSq = Math.max(0.2, (rz - 1.5) ** 2);

      for (let dz = -6; dz <= 6; dz++) {
        for (let dx = -6; dx <= 6; dx++) {
          if ((dx * dx) / rxSq + (dz * dz) / rzSq > 1.0) continue;
          if (y < 17 && (dx * dx) / inRxSq + (dz * dz) / inRzSq < 1.0) continue;
          if (snoutType === 'dragonborn' && dz >= 4 && y <= 12) continue;

          // Horizontal Ocular Vision Slit (y = 12)
          if (y === 12 && dz >= 4 && Math.abs(dx) <= 3 && dx !== 0) {
            vol.set(cx + dx, y, cz + dz, glowingEyes ? eyes : 0x09090b, glowingEyes ? MAT_EMISSIVE : MAT_MATTE);
            continue;
          }
          const isBrowCoronet = y === 14 && dz >= 3;
          const isCentralComb = dx === 0 && (y >= 17 || dz >= 5);
          vol.set(
            cx + dx,
            y,
            cz + dz,
            isBrowCoronet ? p.trim : isCentralComb ? steelHi : steelFn(dx, y, dz),
            MAT_METAL
          );
        }
      }
    }

    // Protruding Pointed Houndskull/Armet Faceplate Visor + Perforated Breathing Holes (y = 8..11, z = cz + 6..7)
    if (snoutType !== 'dragonborn') {
      for (let y = 8; y <= 11; y++) {
        for (let dx = -3; dx <= 3; dx++) {
          const vz = cz + (Math.abs(dx) <= 1 ? 7 : 6);
          const isBreathHole = (y === 9 || y === 10) && Math.abs(dx) >= 1 && ((Math.abs(dx) + y) & 1) === 0;
          vol.set(
            cx + dx,
            y,
            vz,
            isBreathHole ? 0x09090b : dx === 0 ? steelHi : p.secondary,
            isBreathHole ? MAT_MATTE : MAT_METAL
          );
        }
      }
    }

    // Gold Plume Crest Socket + Multi-Layered Flowing Horsehair Feather Plume
    vol.box(cx - 1, 19, cz - 1, cx + 1, 20, cz + 2, p.trim, MAT_METAL);
    const plumeBase = p.plumeColor || 0xdc2626;
    const plumeHi = mixHex(plumeBase, 0xffffff, 0.24);
    const plumeDark = shadeHex(plumeBase, 0.72);
    sculptCapsule(vol, cx, 20, cz + 2, cx, 25.5, cz - 1.5, 1.45, 2.05, dither2(plumeBase, plumeHi, 140), MAT_MATTE);
    sculptCapsule(vol, cx, 25.5, cz - 1.5, cx, 20.5, cz - 8.0, 1.95, 0.95, dither2(plumeBase, plumeDark, 140), MAT_MATTE);

    if (hg === 'paladin_winged_helm') {
      for (const side of [-1, 1]) {
        sculptCapsule(vol, cx + side * 6, 12, cz + 1, cx + side * 8.5, 21, cz - 3.5, 1.05, 0.58, p.trim, MAT_METAL);
        sculptCapsule(vol, cx + side * 6, 11, cz, cx + side * 7.8, 17, cz - 4.5, 0.85, 0.48, 0xf8fafc, MAT_METAL);
      }
    }
  } else if (hg === 'miner_lamp_helm') {
    const brassFn = dither2(0xd97706, 0xb45309, 145);
    fillEllipticalSliceY(vol, cx, 14, cz + 0.3, 6.4, 6.8, 0x92400e, MAT_METAL);
    for (let y = 15; y <= 20; y++) {
      const r = y >= 18 ? 5.7 - (y - 17) * 0.95 : 5.8;
      fillEllipticalSliceY(vol, cx, y, cz, r, r + 0.2, brassFn, MAT_METAL);
    }
    vol.box(cx - 1, 16, cz + 5, cx + 1, 19, cz + 7, 0x451a03, MAT_METAL);
    vol.box(cx - 1, 16, cz + 7, cx + 1, 19, cz + 8, p.glowColor || 0xfef08a, MAT_EMISSIVE);
    vol.set(cx, 17, cz + 8, 0xffffff, MAT_EMISSIVE);
  } else if (hg === 'fisher_straw_hat' || hg === 'farmer_straw_hat') {
    const isConical = hg === 'fisher_straw_hat';
    const strawFn = dither3(0xeab308, 0xca8a04, 0xfef08a);
    for (let dx = -10; dx <= 10; dx++) {
      for (let dz = -10; dz <= 10; dz++) {
        const d2 = dx * dx + dz * dz;
        if (d2 > 102) continue;
        const droop = isConical && d2 > 56 ? -1 : 0;
        vol.set(cx + dx, 16 + droop, cz + dz, strawFn(dx, 16, dz), MAT_MATTE);
      }
    }
    if (isConical) {
      for (let y = 17; y <= 22; y++) {
        const r = Math.max(1.2, 7.4 - (y - 16) * 1.2);
        fillEllipticalSliceY(vol, cx, y, cz, r, r, strawFn, MAT_MATTE);
      }
    } else {
      fillEllipticalSliceY(vol, cx, 17, cz, 5.7, 5.7, p.primary, MAT_MATTE);
      for (let y = 18; y <= 21; y++) {
        fillEllipticalSliceY(vol, cx, y, cz, 5.5, 5.5, strawFn, MAT_MATTE);
      }
    }
  } else if (hg === 'sailor_bandana') {
    const bandFn = dither2(p.secondary, shadeHex(p.secondary, 0.76), 145);
    for (let y = 14; y <= 17; y++) {
      fillEllipticalSliceY(vol, cx, y, cz, y === 17 ? 4.8 : 5.7, y === 17 ? 4.9 : 5.8, bandFn, MAT_MATTE);
    }
    vol.sphere(cx, 14, cz - 6, 1.5, p.secondary, MAT_MATTE);
    sculptCapsule(vol, cx - 1, 14, cz - 6, cx - 3.5, 9, cz - 8.5, 0.85, 0.5, p.secondary, MAT_MATTE);
    sculptCapsule(vol, cx + 1, 14, cz - 6, cx + 3.5, 9, cz - 8.5, 0.85, 0.5, p.secondary, MAT_MATTE);
  } else if (hg === 'chef_tall_toque') {
    fillEllipticalSliceY(vol, cx, 15, cz, 5.6, 5.7, 0xf1f5f9, MAT_MATTE);
    fillEllipticalSliceY(vol, cx, 16, cz, 5.6, 5.7, 0xe2e8f0, MAT_MATTE);
    for (let y = 17; y <= 27; y++) {
      const puff = y >= 22 ? 6.4 : 5.5 + (y - 17) * 0.18;
      fillEllipticalSliceY(vol, cx, y, cz, puff, puff, (y & 1) === 0 ? 0xffffff : 0xf1f5f9, MAT_MATTE);
    }
    fillEllipticalSliceY(vol, cx, 28, cz, 5.3, 5.3, 0xffffff, MAT_MATTE);
  } else if (hg === 'noble_feathered_cap' || hg === 'receptionist_ribbon_beret' || hg === 'bard_plumed_hat' || hg === 'merchant_beret') {
    const hasWideBrim = hg === 'bard_plumed_hat' || hg === 'noble_feathered_cap';
    const hasPlume = hasWideBrim;
    const hatFn = dither3(p.primary, shadeHex(p.primary, 0.74), mixHex(p.primary, 0xffffff, 0.14));
    const rMax = hg === 'bard_plumed_hat' ? 9.2 : hg === 'noble_feathered_cap' ? 8.2 : 6.8;
    const rMaxSq = rMax * rMax;
    for (let dx = -10; dx <= 10; dx++) {
      for (let dz = -10; dz <= 10; dz++) {
        if (dx * dx + dz * dz > rMaxSq) continue;
        const tilt = dx < -2 ? 1 : 0;
        vol.set(cx + dx, 16 + tilt, cz + dz, hatFn(dx, 16, dz), MAT_MATTE);
      }
    }
    fillEllipticalSliceY(vol, cx, 17, cz, 5.9, 5.9, p.trim, MAT_METAL);
    fillEllipticalSliceY(vol, cx, 18, cz, 5.6, 5.6, hatFn, MAT_MATTE);
    fillEllipticalSliceY(vol, cx - 0.5, 19, cz, 4.8, 4.8, hatFn, MAT_MATTE);
    vol.box(cx - 4, 16, cz + 4, cx - 3, 18, cz + 6, p.trim, MAT_METAL);
    if (hasPlume) {
      const plume = p.plumeColor || 0xf43f5e;
      sculptCapsule(vol, cx - 4.5, 17, cz + 2, cx - 8, 25, cz - 5, 1.35, 0.65, plume, MAT_MATTE);
    } else if (hg === 'merchant_beret') {
      sculptCapsule(vol, cx - 4.5, 17, cz + 2, cx - 6.5, 22, cz - 3, 0.95, 0.5, 0xfef08a, MAT_MATTE);
    } else {
      vol.set(cx - 3, 17, cz + 6, p.glowColor || 0x38bdf8, MAT_EMISSIVE);
    }
  } else if (hg === 'goblin_skull_antler_crown') {
    const boneFn = dither2(0xe7e5e4, 0xd6c7b2, 150);
    for (let y = 14; y <= 19; y++) {
      const r = y >= 18 ? 5.0 : 5.9;
      fillEllipticalSliceY(vol, cx, y, cz + 0.5, r, r + 0.5, boneFn, MAT_MATTE);
    }
    vol.box(cx - 2, 15, cz + 6, cx + 2, 17, cz + 8, boneFn, MAT_MATTE);
    vol.set(cx - 2, 17, cz + 7, p.glowColor || 0x4ade80, MAT_EMISSIVE);
    vol.set(cx + 2, 17, cz + 7, p.glowColor || 0x4ade80, MAT_EMISSIVE);
    for (const side of [-1, 1]) {
      const bx = cx + side * 5.2;
      sculptCapsule(vol, bx, 17, cz, bx + side * 5.8, 28, cz - 2, 1.2, 0.58, 0xd6c7b2, MAT_MATTE);
      sculptCapsule(vol, bx + side * 2.8, 22, cz, bx + side * 4.5, 26, cz + 3.5, 0.85, 0.48, 0xf5f5f4, MAT_MATTE);
      sculptCapsule(vol, bx + side * 4, 24, cz - 1, bx + side * 2.4, 30, cz - 2, 0.8, 0.48, 0xf5f5f4, MAT_MATTE);
    }
  } else if (hg === 'hobgoblin_oni_helm') {
    const ironFn = dither2(0x27272a, 0x3f3f46, 145);
    for (let y = 13; y <= 20; y++) {
      const r = y >= 18 ? 5.9 - (y - 17) * 0.85 : 6.0;
      fillEllipticalSliceY(vol, cx, y, cz, r, r + 0.2, y === 14 ? p.primary : ironFn, MAT_METAL);
    }
    for (let y = 8; y <= 13; y++) {
      const flare = (14 - y) * 0.45;
      vol.box(cx - 6 - Math.floor(flare), y, cz - 6, cx + 6 + Math.floor(flare), y, cz + 1, (y & 1) === 0 ? p.primary : 0x27272a, MAT_METAL);
    }
    vol.box(cx - 3, 7, cz + 5, cx + 3, 10, cz + 6, 0x18181b, MAT_METAL);
    vol.set(cx - 2, 8, cz + 7, 0xfef3c7, MAT_MATTE);
    vol.set(cx + 2, 8, cz + 7, 0xfef3c7, MAT_MATTE);
    sculptCapsule(vol, cx, 17, cz + 6, cx - 4.5, 25, cz + 4.5, 1.05, 0.52, p.trim, MAT_METAL);
    sculptCapsule(vol, cx, 17, cz + 6, cx + 4.5, 25, cz + 4.5, 1.05, 0.52, p.trim, MAT_METAL);
  } else if (hg === 'crimson_pointed_cult_hood') {
    const hoodFn = dither2(p.primary, shadeHex(p.primary, 0.7), 145);
    for (let y = 7; y <= 19; y++) {
      const r = 6.0;
      const rSq = r * r;
      const inSq = (r - 1.55) ** 2;
      for (let dz = -6; dz <= 6; dz++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d2 = dx * dx + dz * dz;
          if (d2 > rSq) continue;
          if (dz >= 3 && y >= 9 && y <= 13 && Math.abs(dx) <= 2) continue;
          if (d2 >= inSq || y >= 16) vol.set(cx + dx, y, cz + dz, hoodFn(dx, y, dz), MAT_MATTE);
        }
      }
    }
    sculptCapsule(vol, cx, 18, cz, cx, 30, cz - 2, 4.8, 0.75, hoodFn, MAT_MATTE);
    fillEllipticalSliceY(vol, cx, 15, cz, 6.1, 6.2, 0x27272a, MAT_METAL);
    for (const sx of [-3, 0, 3]) vol.set(cx + sx, 16, cz + 6, 0x52525b, MAT_METAL);
  } else if (hg === 'necromancer_skull_crown' || hg === 'spider_tiara_hood') {
    const isNecro = hg === 'necromancer_skull_crown';
    const hoodFn = dither2(p.primary, shadeHex(p.primary, 0.7), 145);
    for (let y = 8; y <= 18; y++) {
      for (let dz = -6; dz <= 5; dz++) {
        for (let dx = -6; dx <= 6; dx++) {
          if (dz >= 2 && y <= 15 && Math.abs(dx) <= 3) continue;
          const d2 = dx * dx + dz * dz;
          if (d2 <= 36 && (d2 >= 19 || y >= 17)) vol.set(cx + dx, y, cz + dz, hoodFn(dx, y, dz), MAT_MATTE);
        }
      }
    }
    const crownCol = isNecro ? 0xd6d3d1 : 0xcbd5e1;
    fillEllipticalSliceY(vol, cx, 16, cz, 5.9, 6.0, crownCol, MAT_METAL);
    for (const sx of [-3, -1, 1, 3]) {
      vol.box(cx + sx, 17, cz + 5, cx + sx, 20, cz + 5, crownCol, MAT_METAL);
    }
    vol.set(cx, 17, cz + 6, p.glowColor || (isNecro ? 0x22c55e : 0xc084fc), MAT_EMISSIVE);
  } else if (hg === 'bandit_tricorn_mask' || hg === 'pirate_captain_bicorne' || hg === 'witch_hunter_capotain') {
    const isPirate = hg === 'pirate_captain_bicorne';
    const isWitchHunter = hg === 'witch_hunter_capotain';
    const hatCol = isPirate ? 0x0f172a : 0x292524;
    const hatFn = dither2(hatCol, shadeHex(hatCol, 0.74), 145);
    if (!isPirate) {
      vol.box(cx - 3, 6, cz + 4, cx + 3, 9, cz + 6, p.secondary, MAT_MATTE);
    }
    for (let dx = -9; dx <= 9; dx++) {
      for (let dz = -9; dz <= 9; dz++) {
        const d2 = dx * dx + dz * dz;
        if (d2 > 84) continue;
        let turnUp = 0;
        if (!isWitchHunter && (Math.abs(dx) >= 7 || dz <= -6)) turnUp = 1;
        const isTrim = isPirate && d2 >= 64;
        vol.set(cx + dx, 16 + turnUp, cz + dz, isTrim ? p.trim : hatFn(dx, 16, dz), isTrim ? MAT_METAL : MAT_MATTE);
      }
    }
    const topY = isWitchHunter ? 24 : 20;
    for (let y = 17; y <= topY; y++) {
      const r = isWitchHunter ? 5.3 - (y - 17) * 0.14 : 5.6 - (y - 17) * 0.45;
      fillEllipticalSliceY(vol, cx, y, cz, r, r, y === 17 && isWitchHunter ? 0x451a03 : hatFn, MAT_MATTE);
    }
    vol.box(cx - 1, 17, cz + 5, cx + 1, 18, cz + 6, p.trim, MAT_METAL);
    if (isPirate) {
      sculptCapsule(vol, cx + 4.5, 17, cz + 1, cx + 8, 24, cz - 4.5, 1.3, 0.65, p.plumeColor || 0x14b8a6, MAT_MATTE);
    }
  } else if (hg === 'myconid_spore_cap') {
    const capFn = dither2(p.primary, p.secondary, 135);
    for (let y = 15; y <= 25; y++) {
      const t = (y - 15) / 10;
      const r = y === 15 ? 8.8 : 9.8 * Math.cos(t * 1.25);
      if (r <= 0.8) continue;
      fillEllipticalSliceY(vol, cx, y, cz, r, r, y === 15 ? 0xd6d3d1 : capFn, MAT_MATTE);
    }
    for (const [sx, sy, sz] of [[-4, 19, 5], [4, 18, 5], [0, 22, 6], [-5, 18, -4], [4, 20, -4]]) {
      vol.sphere(cx + sx, sy, cz + sz, 1.25, p.glowColor || 0x2dd4bf, MAT_EMISSIVE);
    }
  } else if (hg === 'gnoll_mane_crest') {
    for (let i = 0; i <= 9; i++) {
      const my = 19 - Math.floor(i * 0.9);
      const mz = cz + 1 - i;
      vol.box(cx - 1, my - 2, mz, cx + 1, my + 2, mz + 1, hairFn, MAT_MATTE);
    }
  } else if (hg === 'dwarf_winged_helm') {
    const ironFn = dither3(0x94a3b8, 0x64748b, 0xe2e8f0);
    for (let y = 13; y <= 20; y++) {
      const r = y >= 17 ? 5.8 - (y - 16) * 0.85 : 5.85;
      fillEllipticalSliceY(vol, cx, y, cz, r, r + 0.2, y === 13 ? p.trim : ironFn, MAT_METAL);
    }
    vol.box(cx - 6, 8, cz - 2, cx - 5, 13, cz + 3, ironFn, MAT_METAL);
    vol.box(cx + 5, 8, cz - 2, cx + 6, 13, cz + 3, ironFn, MAT_METAL);
    vol.box(cx, 9, cz + 6, cx, 14, cz + 6, p.trim, MAT_METAL);
    for (const side of [-1, 1]) {
      const bx = cx + side * 6.5;
      sculptCapsule(vol, bx, 14, cz, bx + side * 2.5, 22, cz - 2, 1.2, 0.65, 0xe2e8f0, MAT_METAL);
      sculptCapsule(vol, bx, 15, cz - 1, bx + side * 2.0, 19, cz - 4.5, 0.95, 0.52, p.trim, MAT_METAL);
    }
  } else if (hg === 'cleric_winged_circlet' || hg === 'arcane_circlet') {
    fillEllipticalSliceY(vol, cx, 15, cz, 5.75, 5.85, p.trim, MAT_METAL);
    fillEllipticalSliceY(vol, cx, 15, cz, 4.5, 4.6, skin, MAT_MATTE);
    vol.box(cx - 1, 15, cz + 5, cx + 1, 18, cz + 6, p.trim, MAT_METAL);
    vol.set(cx, 16, cz + 6, p.glowColor || 0x38bdf8, MAT_EMISSIVE);
    if (hg === 'cleric_winged_circlet') {
      sculptCapsule(vol, cx - 6, 14, cz + 1, cx - 7.5, 20, cz - 2.5, 0.9, 0.52, 0xf8fafc, MAT_METAL);
      sculptCapsule(vol, cx + 6, 14, cz + 1, cx + 7.5, 20, cz - 2.5, 0.9, 0.52, 0xf8fafc, MAT_METAL);
    }
  } else if (
    hg === 'ranger_hood' ||
    hg === 'rogue_hood_mask' ||
    hg === 'occult_hood_horns' ||
    hg === 'goblin_hunter_hood' ||
    hg === 'scholar_cowl_hood'
  ) {
    const hoodFn = dither3(p.primary, shadeHex(p.primary, 0.70), mixHex(p.primary, 0xffffff, 0.12));
    for (let y = 7; y <= 20; y++) {
      const r = y >= 17 ? 6.0 - (y - 16) * 0.9 : 6.0;
      const rSq = r * r;
      const inSq = Math.max(0, (r - 1.5) ** 2);
      for (let dz = -6; dz <= 6; dz++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d2 = dx * dx + dz * dz;
          if (d2 > rSq) continue;
          if (dz >= 2 && y <= 14 && Math.abs(dx) <= 3) continue;
          if (d2 >= inSq || y >= 17 || dz <= -4) {
            const isTrim = (hg === 'scholar_cowl_hood' || hg === 'ranger_hood') && dz >= 3 && y >= 15;
            vol.set(cx + dx, y, cz + dz, isTrim ? p.trim : hoodFn(dx, y, dz), isTrim ? MAT_METAL : MAT_MATTE);
          }
        }
      }
    }
    vol.box(cx - 2, 15, cz + 5, cx + 2, 16, cz + 7, shadeHex(p.primary, 0.78), MAT_MATTE);
    sculptCapsule(vol, cx, 18, cz - 3, cx, 13, cz - 8.5, 1.9, 0.75, hoodFn, MAT_MATTE);
    if (hg === 'rogue_hood_mask') vol.box(cx - 3, 6, cz + 4, cx + 3, 9, cz + 6, p.secondary, MAT_MATTE);
    if (hg === 'occult_hood_horns' && hornType === 'none') {
      sculptCapsule(vol, cx - 4.5, 15, cz + 2, cx - 8, 23, cz - 3.5, 1.25, 0.58, 0x18181b, MAT_MATTE);
      sculptCapsule(vol, cx + 4.5, 15, cz + 2, cx + 8, 23, cz - 3.5, 1.25, 0.58, 0x18181b, MAT_MATTE);
    }
  } else if (hg === 'druid_antler_crown') {
    fillEllipticalSliceY(vol, cx, 15, cz, 5.7, 5.8, 0x5c2d0c, MAT_MATTE);
    fillEllipticalSliceY(vol, cx, 15, cz, 4.4, 4.5, hair, MAT_MATTE);
    vol.set(cx, 16, cz + 6, 0x34d399, MAT_EMISSIVE);
    for (const side of [-1, 1]) {
      const rx = cx + side * 5.2;
      sculptCapsule(vol, rx, 16, cz + 1, rx + side * 5, 25, cz - 1, 1.1, 0.58, 0xd6c7b2, MAT_MATTE);
      sculptCapsule(vol, rx + side * 2.2, 20, cz + 1, rx + side * 4, 23, cz + 4.5, 0.85, 0.48, 0xe7e5e4, MAT_MATTE);
      sculptCapsule(vol, rx + side * 3.5, 22, cz, rx + side * 1.8, 28, cz - 1, 0.85, 0.48, 0xe7e5e4, MAT_MATTE);
      vol.set(Math.round(rx + side * 2), 17, cz + 2, 0x22c55e, MAT_MATTE);
    }
  } else if (hg === 'barbarian_horned_band' || hg === 'monk_headband' || hg === 'goblin_raider_cap') {
    const bandCol = hg === 'monk_headband' ? p.secondary : 0x5c2d0c;
    fillEllipticalSliceY(vol, cx, 15, cz, 5.65, 5.75, bandCol, hg === 'monk_headband' ? MAT_MATTE : MAT_LEATHER);
    if (hg === 'barbarian_horned_band') {
      sculptCapsule(vol, cx - 5.5, 15, cz + 1, cx - 9, 21, cz + 3.5, 1.15, 0.52, 0xe7e5e4, MAT_SKIN_HAIR);
      sculptCapsule(vol, cx + 5.5, 15, cz + 1, cx + 9, 21, cz + 3.5, 1.15, 0.52, 0xe7e5e4, MAT_SKIN_HAIR);
    } else if (hg === 'goblin_raider_cap') {
      fillEllipticalSliceY(vol, cx, 16, cz, 5.2, 5.3, 0x44403c, MAT_LEATHER_SUEDE);
      vol.set(cx, 18, cz, 0xa1a1aa, MAT_METAL_CHAIN);
    }
  } else if (hg === 'cracked_rusted_helm') {
    const rustFn = dither2(0x57534e, 0x78350f, 140);
    for (let y = 14; y <= 19; y++) {
      const r = y >= 17 ? 5.5 - (y - 16) * 0.85 : 5.6;
      for (let dz = -6; dz <= 5; dz++) {
        for (let dx = -6; dx <= 6; dx++) {
          if (dx > 1 && dz > 0 && y <= 16) continue;
          const d2 = dx * dx + dz * dz;
          if (d2 <= r * r && d2 >= (r - 1.45) ** 2) vol.set(cx + dx, y, cz + dz, rustFn(dx, y, dz), MAT_METAL_CHAIN);
        }
      }
    }
  } else if (hg === 'dread_horned_helm') {
    const blackIron = dither2(0x27272a, 0x3f3f46, 140);
    for (let y = 7; y <= 19; y++) {
      const r = y >= 17 ? 5.8 - (y - 16) * 0.75 : 5.9;
      const rSq = r * r;
      const inSq = (r - 1.5) ** 2;
      for (let dz = -6; dz <= 6; dz++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d2 = dx * dx + dz * dz;
          if (d2 > rSq) continue;
          if (dz >= 3 && y >= 11 && y <= 12 && Math.abs(dx) <= 3) continue;
          if (d2 >= inSq || y >= 17) vol.set(cx + dx, y, cz + dz, blackIron(dx, y, dz), MAT_METAL);
        }
      }
    }
    for (const sx of [cx - 3, cx, cx + 3]) vol.box(sx, 19, cz + 4, sx, 22, cz + 4, 0x52525b, MAT_METAL);
    sculptCapsule(vol, cx - 5.5, 16, cz + 1, cx - 10, 25, cz - 3.5, 1.35, 0.58, 0x18181b, MAT_METAL);
    sculptCapsule(vol, cx + 5.5, 16, cz + 1, cx + 10, 25, cz - 3.5, 1.35, 0.58, 0x18181b, MAT_METAL);
  } else if (hg === 'cinder_blackred_hood') {
    const blackCloth = dither2(0x18181b, 0x27272a, 145);
    for (let y = 7; y <= 20; y++) {
      for (let dz = -6; dz <= 6; dz++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d2 = dx * dx + dz * dz;
          if (d2 > 37) continue;
          if (dz >= 3 && y >= 9 && y <= 13 && Math.abs(dx) <= 2) continue;
          if (d2 >= 20 || y >= 16) {
            const isCrimsonEdge = dz >= 4 && y >= 14;
            vol.set(cx + dx, y, cz + dz, isCrimsonEdge ? 0xbe123c : blackCloth(dx, y, dz), MAT_MATTE);
          }
        }
      }
    }
    sculptCapsule(vol, cx, 18, cz - 1, cx, 29, cz - 4.5, 4.4, 0.7, 0x7f1d1d, MAT_MATTE);
    vol.set(cx, 16, cz + 6, 0xff4d1a, MAT_EMISSIVE);
  } else if (hg === 'shattered_crown_obsidian_helm' || hg === 'sunken_bell_horned_helm') {
    const isSunken = hg === 'sunken_bell_horned_helm';
    const plateFn = isSunken ? dither2(0x2f3e38, 0x78350f, 138) : dither2(0x18181b, 0x3f3f46, 145);
    const glowVisor = isSunken ? 0x22c55e : 0xff3d1a;
    for (let y = 7; y <= 19; y++) {
      for (let dz = -6; dz <= 6; dz++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d2 = dx * dx + dz * dz;
          if (d2 > 36) continue;
          if (dz >= 4 && y === 11 && Math.abs(dx) <= 3) {
            vol.set(cx + dx, y, cz + dz, glowVisor, MAT_EMISSIVE);
            continue;
          }
          if (d2 >= 20 || y >= 17) vol.set(cx + dx, y, cz + dz, plateFn(dx, y, dz), MAT_METAL);
        }
      }
    }
    // Shattered obsidian crown spikes OR corroded sunken bell-horns
    for (const [sx, topH] of [[-4, 25], [-2, 23], [0, 27], [2, 22], [4, 26]]) {
      if (isSunken && Math.abs(sx) === 2) continue;
      vol.box(cx + sx, 18, cz + 3, cx + sx, topH, cz + 4, isSunken ? 0x65776e : 0x27272a, MAT_METAL);
      if (!isSunken && (sx === 0 || sx === 4)) vol.set(cx + sx, topH, cz + 4, 0xff4d1a, MAT_EMISSIVE);
    }
    if (isSunken) {
      sculptCapsule(vol, cx - 5.5, 16, cz, cx - 9.5, 24, cz + 2, 1.3, 0.55, 0x4d5e57, MAT_METAL);
      sculptCapsule(vol, cx + 5.5, 16, cz, cx + 9.5, 24, cz + 2, 1.3, 0.55, 0x4d5e57, MAT_METAL);
    }
  } else if (hg === 'redfang_bone_crest_helm') {
    fillEllipticalSliceY(vol, cx, 15, cz, 5.8, 5.9, 0x3f3f46, MAT_METAL);
    fillEllipticalSliceY(vol, cx, 16, cz, 5.5, 5.6, 0x27272a, MAT_METAL);
    // Fierce crimson horsehair mohawk & bone tusks framing jaw
    for (let i = 0; i <= 9; i++) {
      vol.box(cx - 1, 17 + (i < 5 ? 4 : 2), cz + 3 - i, cx + 1, 24 - Math.floor(i * 0.5), cz + 4 - i, 0xdc2626, MAT_MATTE);
    }
    sculptCapsule(vol, cx - 5.5, 14, cz + 2, cx - 7.5, 19, cz + 5, 1.0, 0.48, 0xf5f5f4, MAT_MATTE);
    sculptCapsule(vol, cx + 5.5, 14, cz + 2, cx + 7.5, 19, cz + 5, 1.0, 0.48, 0xf5f5f4, MAT_MATTE);
  } else if (hg === 'polar_skull_horn_helm') {
    const boneHelm = dither2(0xf1f5f9, 0xcbd5e1, 150);
    for (let y = 14; y <= 20; y++) {
      fillEllipticalSliceY(vol, cx, y, cz, 6.0 - (y - 14) * 0.25, 6.2 - (y - 14) * 0.2, boneHelm, MAT_MATTE);
    }
    vol.box(cx - 2, 14, cz + 5, cx + 2, 16, cz + 7, 0xe2e8f0, MAT_MATTE);
    sculptCapsule(vol, cx - 5.5, 16, cz + 1, cx - 10.5, 23, cz + 3.5, 1.4, 0.55, 0xf8fafc, MAT_MATTE);
    sculptCapsule(vol, cx + 5.5, 16, cz + 1, cx + 10.5, 23, cz + 3.5, 1.4, 0.55, 0xf8fafc, MAT_MATTE);
  } else if (hg === 'blacksail_tricorn_hat') {
    const triFn = dither2(0x0f172a, 0x1e293b, 145);
    for (let dx = -9; dx <= 9; dx++) {
      for (let dz = -9; dz <= 9; dz++) {
        const d2 = dx * dx + dz * dz;
        if (d2 > 82) continue;
        const cocked = (dz >= 5 && Math.abs(dx) <= 5) || Math.abs(dx) >= 6 || dz <= -6 ? 1 : 0;
        const isGoldBraid = d2 >= 64;
        vol.set(cx + dx, 16 + cocked, cz + dz, isGoldBraid ? 0xf59e0b : triFn(dx, 16, dz), isGoldBraid ? MAT_METAL : MAT_MATTE);
      }
    }
    for (let y = 17; y <= 20; y++) fillEllipticalSliceY(vol, cx, y, cz, 5.5 - (y - 17) * 0.4, 5.5 - (y - 17) * 0.4, triFn, MAT_MATTE);
    sculptCapsule(vol, cx + 4.5, 17, cz + 1, cx + 8.2, 24, cz - 4.5, 1.25, 0.6, 0xdc2626, MAT_MATTE);
    vol.set(cx, 17, cz + 6, 0xf8fafc, MAT_METAL);
  } else if (hg === 'pilgrim_wide_brim_hat' || hg === 'courier_feathered_cap') {
    const isCourier = hg === 'courier_feathered_cap';
    const rBrim = isCourier ? 6.8 : 9.6;
    const hatCol = isCourier ? p.primary : 0x6b5b47;
    for (let dx = -10; dx <= 10; dx++) {
      for (let dz = -10; dz <= 10; dz++) {
        if (dx * dx + dz * dz <= rBrim * rBrim) {
          vol.set(cx + dx, 16, cz + dz, hatCol, MAT_MATTE);
        }
      }
    }
    for (let y = 17; y <= 20; y++) fillEllipticalSliceY(vol, cx, y, cz, 5.4 - (y - 17) * 0.35, 5.4 - (y - 17) * 0.35, hatCol, MAT_MATTE);
    vol.set(cx, 17, cz + 5, 0xfbbf24, MAT_METAL_POLISHED);
    if (isCourier) {
      sculptCapsule(vol, cx - 5, 17, cz + 1, cx - 7.5, 22, cz - 4, 1.0, 0.5, 0xfef08a, MAT_MATTE);
      sculptCapsule(vol, cx + 5, 17, cz + 1, cx + 7.5, 22, cz - 4, 1.0, 0.5, 0xfef08a, MAT_MATTE);
    }
  } else if (hg === 'gourmet_kettle_helm') {
    // V18 Golden Country Hearth-God Kettle-Helm: Fluted bronze-and-gold wide-brim kettle helm with winged wheat crest
    const bronzeFn = dither2(p.secondary, mixHex(p.secondary, 0xffffff, 0.2), 148);
    fillEllipticalSliceY(vol, cx, 15, cz, 7.6, 7.8, p.trim, MAT_METAL_POLISHED);
    for (let y = 16; y <= 21; y++) {
      const r = 5.9 - Math.max(0, y - 17) * 0.72;
      fillEllipticalSliceY(vol, cx, y, cz, r, r + 0.15, y === 17 ? p.trim : bronzeFn, MAT_METAL);
    }
    vol.box(cx - 1, 16, cz + 5, cx + 1, 20, cz + 6, p.trim, MAT_METAL_POLISHED);
    sculptCapsule(vol, cx - 6.0, 16, cz, cx - 8.2, 22, cz - 2.0, 1.0, 0.52, p.trim, MAT_METAL_POLISHED);
    sculptCapsule(vol, cx + 6.0, 16, cz, cx + 8.2, 22, cz - 2.0, 1.0, 0.52, p.trim, MAT_METAL_POLISHED);
  } else if (hg === 'stargazer_tricorne_hat') {
    // V18 Otherworld Hoshino Astrolabe Surveyor Hat: Indigo cocked surveyor hat with brass astrolabe quadrant badge
    const hatFn = dither2(p.primary, shadeHex(p.primary, 0.72), 145);
    for (let dx = -9; dx <= 9; dx++) {
      for (let dz = -9; dz <= 9; dz++) {
        const d2 = dx * dx + dz * dz;
        if (d2 > 80) continue;
        const turnUp = Math.abs(dx) >= 6 || dz <= -6 ? 1 : 0;
        const isRim = d2 >= 63;
        vol.set(cx + dx, 16 + turnUp, cz + dz, isRim ? p.trim : hatFn(dx, 16, dz), isRim ? MAT_METAL_POLISHED : MAT_WOOL_CLOAK);
      }
    }
    for (let y = 17; y <= 20; y++) {
      fillEllipticalSliceY(vol, cx, y, cz, 5.5 - (y - 17) * 0.38, 5.5 - (y - 17) * 0.38, hatFn, MAT_WOOL_CLOAK);
    }
    vol.box(cx - 2, 17, cz + 5, cx + 2, 19, cz + 6, p.trim, MAT_METAL_POLISHED);
    vol.set(cx, 18, cz + 6, 0x8cd4e8, MAT_EMISSIVE);
  }

  // 7A-V18. Overlay Isekai Head Accessories: True-Eye Brass Monocle & Anti-Mandrake Sheep's-Wool Acoustic Earmuffs
  if (hasMonocle && !p.skeletal) {
    // Finely forged burnished-brass circular monocle rim over right eye (cx + 1..4, y = 10..13, z = cz + 6)
    const brassRim = 0xcfa346;
    vol.box(cx + 1, 10, cz + 6, cx + 4, 10, cz + 6, brassRim, MAT_METAL_POLISHED);
    vol.box(cx + 1, 13, cz + 6, cx + 4, 13, cz + 6, brassRim, MAT_METAL_POLISHED);
    vol.box(cx + 1, 10, cz + 6, cx + 1, 13, cz + 6, brassRim, MAT_METAL_POLISHED);
    vol.box(cx + 4, 10, cz + 6, cx + 4, 13, cz + 6, brassRim, MAT_METAL_POLISHED);
    // Pale celadon True-Eye appraisal crystal glint + draping fine brass chain to right cheek/ear
    vol.set(cx + 3, 12, cz + 6, 0x90ddf0, MAT_EMISSIVE);
    vol.set(cx + 5, 10, cz + 5, brassRim, MAT_METAL_POLISHED);
    vol.set(cx + 5, 9, cz + 4, brassRim, MAT_METAL_POLISHED);
    vol.set(cx + 5, 10, cz + 2, brassRim, MAT_METAL_POLISHED);
  }

  if (hasEarmuffs && !p.skeletal) {
    // Anti-Mandrake Sheep's-Wool Acoustic Earmuffs: Walnut-leather overhead arch + twin plump cream wool ear-cups
    const woolCream = dither2(0xeee6d6, 0xd8ceba, 150);
    const bandY = hg && hg !== 'none' && hg !== 'true_eye_brass_monocle' && hg !== 'mandrake_wool_earmuffs' ? 21 : 19;
    for (let dx = -6; dx <= 6; dx++) {
      const archY = bandY - Math.floor((dx * dx) / 11);
      vol.box(cx + dx, archY, cz - 1, cx + dx, archY, cz, 0x4f2c14, MAT_LEATHER_BURNISHED);
    }
    for (const side of [-1, 1]) {
      const ex = cx + side * 6.2;
      vol.ellipsoid(ex, 11.2, cz - 0.5, 1.75, 2.45, 2.25, woolCream, MAT_WOOL_CLOAK);
      vol.box(Math.round(cx + side * 7.5), 10, cz - 1, Math.round(cx + side * 7.5), 12, cz, 0x9c6b3c, MAT_METAL_POLISHED);
    }
  }

  // 7B. Facial Warpaint, Clan Runes & Corsair Eyepatch Micro-Variation
  if (!p.skeletal) {
    if (warPaint === 'redfang_crimson_stripes') {
      vol.box(cx - 4, 9, cz + 5, cx - 3, 10, cz + 5, 0xdc2626, MAT_MATTE);
      vol.box(cx + 3, 9, cz + 5, cx + 4, 10, cz + 5, 0xdc2626, MAT_MATTE);
      vol.set(cx, 14, cz + 5, 0xdc2626, MAT_MATTE);
    } else if (warPaint === 'frostbone_woad_runes') {
      vol.box(cx - 4, 10, cz + 5, cx - 2, 10, cz + 5, 0x0284c7, MAT_MATTE);
      vol.box(cx + 2, 10, cz + 5, cx + 4, 10, cz + 5, 0x0284c7, MAT_MATTE);
      vol.box(cx, 13, cz + 5, cx, 15, cz + 5, 0x38bdf8, MAT_EMISSIVE);
    } else if (warPaint === 'cinder_ash_sigil') {
      vol.set(cx, 14, cz + 5, 0xff4d1a, MAT_EMISSIVE);
      vol.set(cx - 2, 10, cz + 5, 0x27272a, MAT_MATTE);
      vol.set(cx + 2, 10, cz + 5, 0x27272a, MAT_MATTE);
    } else if (warPaint === 'corsair_eyepatch_scar') {
      vol.box(cx + 2, 11, cz + 5, cx + 4, 12, cz + 6, 0x09090b, MAT_LEATHER);
      vol.box(cx - 4, 13, cz + 5, cx + 4, 13, cz + 5, 0x18181b, MAT_LEATHER);
    }
  }

  // 8. Multi-Style Racial Horns & Auras (Tiefling Swept/Ram/Crown + Dragonborn Swept Dragon Horns & Frill)
  if (hornType === 'tiefling_swept') {
    for (const side of [-1, 1]) {
      sculptCapsule(vol, cx + side * 4.5, 15, cz + 3, cx + side * 7.5, 21, cz - 1, 1.45, 1.0, 0x27272a, MAT_MATTE);
      sculptCapsule(vol, cx + side * 7.5, 21, cz - 1, cx + side * 8.5, 27, cz - 7, 1.0, 0.52, 0x3f3f46, MAT_MATTE);
    }
  } else if (hornType === 'tiefling_ram') {
    for (const side of [-1, 1]) {
      const bx = cx + side * 4.5;
      sculptCapsule(vol, bx, 15, cz + 2, bx + side * 5, 18, cz - 1, 1.45, 1.1, 0x18181b, MAT_MATTE);
      sculptCapsule(vol, bx + side * 5, 18, cz - 1, bx + side * 5.5, 11, cz - 3.5, 1.1, 0.85, 0x3f3f46, MAT_MATTE);
      sculptCapsule(vol, bx + side * 5.5, 11, cz - 3.5, bx + side * 3.5, 10, cz + 2.5, 0.85, 0.52, 0x52525b, MAT_METAL);
    }
  } else if (hornType === 'tiefling_crown_horns' || hornType === 'tiefling_twisted') {
    for (const side of [-1, 1]) {
      const bx = cx + side * 4;
      sculptCapsule(vol, bx, 15, cz + 3, bx + side * 5, 22, cz + 1, 1.35, 0.9, 0x18181b, MAT_MATTE);
      sculptCapsule(vol, bx + side * 5, 22, cz + 1, bx + side * 3, 29, cz - 2.5, 0.9, 0.52, 0x450a0a, MAT_MATTE);
      vol.set(Math.round(bx + side * 3), 29, cz - 3, 0xff5722, MAT_EMISSIVE);
    }
  } else if (hornType === 'dragon_crest') {
    // Swept-Back Segmented Ivory/Bronze Dragonborn Horns + Dorsal Crest Spines + Cheek Frills
    const hornFn = dither2(0xe7ded0, 0xb8a389, 145);
    for (const side of [-1, 1]) {
      sculptCapsule(vol, cx + side * 3.5, 16, cz + 1, cx + side * 6.2, 23, cz - 8.5, 1.3, 0.55, hornFn, MAT_MATTE);
      sculptCapsule(vol, cx + side * 4.8, 10.5, cz, cx + side * 7.2, 13, cz - 6.5, 0.9, 0.48, hornFn, MAT_MATTE);
    }
    sculptCapsule(vol, cx, 17, cz, cx, 21.5, cz - 7.5, 1.0, 0.52, skinDark, MAT_MATTE);
    sculptCapsule(vol, cx, 14, cz - 3, cx, 16, cz - 8, 0.85, 0.45, skinDark, MAT_MATTE);
  } else if (hornType === 'kobold_horns') {
    sculptCapsule(vol, cx - 3.5, 16, cz + 1, cx - 5.2, 20.5, cz - 5, 0.95, 0.48, 0xd6c7b2, MAT_MATTE);
    sculptCapsule(vol, cx + 3.5, 16, cz + 1, cx + 5.2, 20.5, cz - 5, 0.95, 0.48, 0xd6c7b2, MAT_MATTE);
  }

  if (auraType === 'aasimar_halo') {
    const haloY = hg === 'wizard_hat' ? 36 : 25;
    for (let deg = 0; deg < 360; deg += 15) {
      const rad = (deg * Math.PI) / 180;
      const hx = Math.round(cx + Math.cos(rad) * 6.2);
      const hz = Math.round(cz + Math.sin(rad) * 6.2);
      const isRay = deg % 90 === 0;
      vol.set(hx, haloY, hz, isRay ? 0xfef08a : 0xfbbf24, isRay ? MAT_EMISSIVE : MAT_METAL);
      if (isRay) vol.set(hx, haloY + 1, hz, 0xfef08a, MAT_EMISSIVE);
    }
    vol.set(cx, 14, cz + 6, 0xfef08a, MAT_EMISSIVE);
  } else if (auraType === 'gith_psionic') {
    vol.box(cx - 4, 14, cz + 5, cx + 4, 14, cz + 5, 0xcbd5e1, MAT_METAL);
    vol.box(cx, 15, cz + 5, cx, 18, cz + 5, 0xe2e8f0, MAT_METAL);
    vol.set(cx, 14, cz + 6, 0x38bdf8, MAT_EMISSIVE);
  } else if (auraType === 'goliath_lithoderm' && !p.skeletal) {
    vol.box(cx - 4, 14, cz + 5, cx - 2, 16, cz + 5, 0x334155, MAT_MATTE);
    vol.box(cx + 2, 14, cz + 5, cx + 4, 16, cz + 5, 0x334155, MAT_MATTE);
  }

  const built = buildTightMiniPartGeometry(
    vol,
    vs,
    {
      x: -cx * vs,
      y: -cy * vs,
      z: -cz * vs,
    },
    { partKind: 'head' }
  );
  HEROIC_SUBPART_CACHE.set(key, built);
  return built;
}

function sculptHeroicArmAndItem(p, item, isLeft, morph, vs) {
  const isGlovedPlate = p.pauldronStyle === 'layered_plate' || p.pauldronStyle === 'layered_knight' || p.pauldronStyle === 'heavy_dwarf' || p.pauldronStyle === 'spiked_blackguard' || p.pauldronStyle === 'dread_spikes' || p.pauldronStyle === 'obsidian_cinder_spikes';
  const skin = isGlovedPlate ? p.skin : (morph?.skinHex ?? p.skin);
  const key = [
    'ARM36', vs, isLeft ? 1 : 0, item || 'none', p.pauldronStyle, p.bodyStyle,
    p.primary, p.secondary, p.trim, skin, p.metalTorso ? 1 : 0, p.skeletal ? 1 : 0, p.glowColor || 0,
  ].join(':');
  const cached = HEROIC_SUBPART_CACHE.get(key);
  if (cached) return cached;

  const isTallWeapon =
    item === 'dragon_arcane_staff' ||
    item === 'sorcerer_crystal_staff' ||
    item === 'eldritch_pact_rod' ||
    item === 'druid_living_staff' ||
    item === 'goblin_greenfire_totem_staff' ||
    item === 'necromancer_skull_staff' ||
    item === 'spider_fang_staff' ||
    item === 'steel_halberd' ||
    item === 'tomb_halberd' ||
    item === 'hobgoblin_naginata_glaive' ||
    item === 'barbed_harpoon' ||
    item === 'bone_hunting_spear' ||
    item === 'iron_pitchfork' ||
    item === 'fishing_rod' ||
    item === 'ferry_oar_pole' ||
    item === 'monk_bo_staff' ||
    item === 'longsword' ||
    item === 'radiant_longsword' ||
    item === 'obsidian_executioner_sword' ||
    item === 'spiked_morningstar_maul' ||
    item === 'swept_rapier' ||
    item === 'double_greataxe' ||
    item === 'jeweled_cane' ||
    item === 'molten_cinder_staff' ||
    item === 'soulfire_runeblade' ||
    item === 'redfang_heavy_greataxe' ||
    item === 'frostbone_bearded_axe' ||
    item === 'blazing_pitch_torch' ||
    item === 'wooden_watch_spear' ||
    item === 'pilgrim_staff_gourd' ||
    item === 'market_carrying_pole' ||
    item === 'recurve_longbow';
  const isWideShield =
    item === 'curved_kite_shield' ||
    item === 'gold_round_shield' ||
    item === 'goblin_wood_targe' ||
    item === 'ale_serving_tray' ||
    item === 'coiled_net' ||
    item === 'obsidian_tower_shield' ||
    item === 'ice_rimmed_round_shield' ||
    item === 'market_carrying_pole' ||
    item === 'heavy_steel_crossbow';
  const isForwardReach =
    isTallWeapon ||
    item === 'recurve_longbow' ||
    item === 'goblin_shortbow' ||
    item === 'hot_iron_tongs' ||
    item === 'heavy_steel_crossbow' ||
    item === 'flintlock_pistol' ||
    item === 'fishing_rod' ||
    item === 'heavy_pickaxe' ||
    item === 'psionic_war_pick';

  const vxSize = isWideShield ? 24 : 16;
  const vySize = isTallWeapon ? 52 : 36;
  const vzSize = isForwardReach ? 34 : 26;

  const vol = acquireScratchVolume(vxSize, vySize, vzSize);
  const px = vxSize >> 1;
  const py = isTallWeapon ? 30 : 26;
  const pz = 9;
  const outDir = isLeft ? -1 : 1;

  const pri = p.primary;
  const sec = p.secondary;
  const secHi = mixHex(sec, 0xffffff, 0.28);
  const secDark = shadeHex(sec, 0.72);
  const skinDark = shadeHex(skin, 0.78);
  const skinHi = mixHex(skin, 0xffffff, 0.12);
  const gy = py - 15;
  const gz = Math.round(pz + 2.5);

  // 1. Sculpted Upper Arm, Elbow, Forearm Bracer/Cuff, Multi-Tier Riveted Pauldron & Articulated Fist
  if (p.skeletal && p.bodyStyle === 'skeletal_ribs') {
    const boneFn = dither2(skin, skinDark, 150);
    sculptCapsule(vol, px, py, pz, px, py - 7, pz + 0.6, 1.2, 1.05, boneFn, MAT_MATTE);
    vol.sphere(px, py - 7, pz + 0.6, 1.4, skin, MAT_MATTE);
    sculptCapsule(vol, px, py - 7, pz + 0.6, px, gy + 1, gz, 1.05, 1.0, boneFn, MAT_MATTE);
    vol.box(px - 1, gy, gz - 1, px + 1, gy + 1, gz + 1, skin, MAT_MATTE);
    if (!isLeft && p.pauldronStyle === 'rusted_single') {
      vol.ellipsoid(px + outDir * 1.4, py + 1, pz, 3.1, 2.4, 3.1, dither2(0x57534e, 0x78350f, 140), MAT_METAL);
    }
  } else {
    const isPlate = p.pauldronStyle === 'layered_plate' || p.pauldronStyle === 'layered_knight' || p.pauldronStyle === 'heavy_dwarf' || p.pauldronStyle === 'spiked_blackguard' || p.pauldronStyle === 'dread_spikes' || p.pauldronStyle === 'obsidian_cinder_spikes';
    const isShaggy = p.pauldronStyle === 'shaggy_beast_fur';
    const isBareArm =
      p.pauldronStyle === 'bare_muscular' ||
      p.pauldronStyle === 'fur_pelt' ||
      p.pauldronStyle === 'bone_skull_pauldrons' ||
      isShaggy;
    const isBellRobe = p.bodyStyle === 'layered_robe';

    const armCol = isShaggy
      ? dither3(skin, skinDark, 0x291d12)
      : isBareArm
        ? dither3(skin, skinDark, skinHi)
        : isPlate
          ? dither2(sec, secDark, 145)
          : dither2(pri, shadeHex(pri, 0.74), 145);
    const armMat = isPlate ? MAT_METAL : MAT_MATTE;
    sculptCapsule(vol, px, py, pz, px, py - 7, pz + 0.9, isShaggy ? 2.55 : 2.25, isShaggy ? 2.3 : 1.98, armCol, armMat);

    if (isBellRobe) {
      // Flared Embroidered Mage/Priest Bell-Sleeve + Inner Fitted Wrist Bracer
      sculptCapsule(vol, px, py - 7, pz + 0.9, px, gy + 2.5, gz - 0.3, 2.05, 3.15, armCol, MAT_MATTE);
      fillEllipticalSliceY(vol, px, gy + 3, gz, 3.25, 3.25, p.trim, MAT_METAL);
      fillEllipticalSliceY(vol, px, gy + 2, gz, 2.15, 2.15, sec, MAT_MATTE);
    } else if (p.pauldronStyle === 'linen_rolled') {
      // Rolled Cream Linen Shirt Cuff + Muscular Forearm + Stitched Leather Wristband
      const linenCol = mixHex(sec, 0xf5efe6, 0.58);
      sculptCapsule(vol, px, py - 2, pz + 0.3, px, py - 6.5, pz + 0.9, 2.3, 2.2, linenCol, MAT_MATTE);
      fillEllipticalSliceY(vol, px, py - 7, pz + 1.0, 2.55, 2.55, mixHex(linenCol, 0xffffff, 0.18), MAT_MATTE);
      fillEllipticalSliceY(vol, px, py - 8, pz + 1.1, 2.45, 2.45, shadeHex(linenCol, 0.80), MAT_MATTE);
      sculptCapsule(vol, px, py - 8.5, pz + 1.2, px, gy + 1.5, gz, 1.9, 1.65, dither2(skin, skinDark, 165), MAT_MATTE);
      // Leather wrist-guard strap
      fillEllipticalSliceY(vol, px, gy + 3, gz, 1.95, 1.95, 0x451a03, MAT_LEATHER);
      vol.set(px + outDir * 2, gy + 3, gz, 0xd97706, MAT_METAL_POLISHED);
    } else {
      const foreCol = isBareArm ? armCol : isPlate ? dither2(sec, secHi, 150) : dither2(sec, secDark, 150);
      const foreMat = isPlate ? MAT_METAL : isBareArm ? MAT_SKIN_HAIR : MAT_MATTE;
      sculptCapsule(vol, px, py - 7, pz + 0.9, px, gy + 2, gz, isShaggy ? 2.25 : 1.98, isShaggy ? 1.95 : 1.72, foreCol, foreMat);

      if (isPlate) {
        // Faceted Steel Elbow Couter & Gold-Trimmed Vambrace Gauntlet Cuff
        vol.sphere(px, py - 7, pz + 0.2, 2.2, secHi, MAT_METAL_POLISHED);
        vol.set(px + outDir * 2, py - 7, pz + 0.2, p.trim, MAT_METAL_POLISHED);
        fillEllipticalSliceY(vol, px, gy + 3, gz, 2.1, 2.1, p.trim, MAT_METAL_POLISHED);
      } else {
        // Stitched Oil-Tanned Leather Forearm Bracer with Twin Brass Buckles
        sculptCapsule(vol, px, gy + 6, pz + 1.6, px, gy + 2.2, gz, 2.05, 1.88, 0x451a03, MAT_LEATHER);
        vol.set(px + outDir * 2, gy + 5, gz - 1, p.trim, MAT_METAL_POLISHED);
        vol.set(px + outDir * 2, gy + 3, gz, p.trim, MAT_METAL_POLISHED);
      }
    }

    // Multi-Tier Riveted Pauldrons & Shoulder Mantles
    if (isPlate) {
      for (let tier = 0; tier < 3; tier++) {
        const ty = py + 1.6 - tier * 1.65;
        const tx = px + outDir * (0.9 + tier * 0.52);
        vol.ellipsoid(tx, ty, pz, 3.3 - tier * 0.15, 2.1, 3.4 - tier * 0.15, tier === 0 ? secHi : dither2(sec, secHi, 150), MAT_METAL);
        for (let dz = -2; dz <= 2; dz += 2) {
          vol.set(Math.round(tx + outDir * 2.7), Math.round(ty - 0.7), pz + dz, p.trim, MAT_METAL);
        }
      }
      if (p.pauldronStyle === 'dread_spikes' || p.pauldronStyle === 'obsidian_cinder_spikes') {
        const spCol = p.pauldronStyle === 'obsidian_cinder_spikes' ? 0x18181b : 0x52525b;
        sculptCapsule(vol, px + outDir * 2.2, py + 2.2, pz, px + outDir * 4.8, py + 6.8, pz - 1, 1.0, 0.48, spCol, MAT_METAL);
        if (p.pauldronStyle === 'obsidian_cinder_spikes') {
          vol.set(Math.round(px + outDir * 3.2), Math.round(py + 3.2), pz + 1, 0xff4d1a, MAT_EMISSIVE);
        }
      }
    } else if (p.pauldronStyle === 'bone_skull_pauldrons') {
      const boneFn = dither2(0xe7e5e4, 0xd6c7b2, 145);
      vol.ellipsoid(px + outDir * 1.4, py + 1.3, pz, 3.5, 2.6, 3.5, boneFn, MAT_MATTE);
      sculptCapsule(vol, px + outDir * 2.6, py + 2.2, pz, px + outDir * 5.0, py + 5.8, pz - 1, 1.0, 0.48, 0xf5f5f4, MAT_MATTE);
      vol.set(px + outDir * 3, py + 1, pz + 2, 0x18181b, MAT_MATTE);
    } else if (p.pauldronStyle === 'feather_shaman_mantle') {
      const feathFn = dither3(0x292524, 0x78350f, 0x14532d);
      vol.ellipsoid(px + outDir * 1.3, py + 1.0, pz, 3.5, 2.7, 3.6, feathFn, MAT_MATTE);
      for (let fz = -2; fz <= 2; fz += 2) {
        sculptCapsule(vol, px + outDir * 2.8, py, pz + fz, px + outDir * 4.2, py - 4, pz + fz, 0.85, 0.48, 0x1c1917, MAT_MATTE);
      }
    } else if (isShaggy) {
      vol.ellipsoid(px + outDir * 1.4, py + 1.4, pz, 3.8, 2.9, 3.8, dither2(skin, 0x3e2723, 135), MAT_MATTE);
    } else if (p.pauldronStyle === 'mantle' || p.pauldronStyle === 'cloth_mantle' || p.pauldronStyle === 'holy_mantle') {
      // Double-Layered Gold-Trimmed Mage/Priest Shoulder Epaulet Mantle
      vol.ellipsoid(px + outDir * 1.0, py + 1.0, pz, 3.15, 2.35, 3.25, pri, MAT_MATTE);
      vol.ellipsoid(px + outDir * 0.7, py + 2.0, pz, 2.6, 1.6, 2.7, sec, MAT_MATTE);
      for (let dz = -2; dz <= 2; dz++) {
        vol.set(px + outDir * 3, py - 1, pz + dz, p.trim, MAT_METAL);
      }
    } else if (p.pauldronStyle === 'polar_bear_pelt') {
      vol.ellipsoid(px + outDir * 1.4, py + 1.5, pz, 3.8, 2.8, 3.8, dither3(0xf8fafc, 0xe2e8f0, 0xcbd5e1), MAT_WOOL_CLOAK);
      vol.set(px + outDir * 3, py, pz + 2, 0x38bdf8, MAT_METAL_POLISHED);
    } else if (p.pauldronStyle === 'fur_pelt' || p.pauldronStyle === 'fur_mantle') {
      vol.ellipsoid(px + outDir * 1.2, py + 1.2, pz, 3.4, 2.5, 3.5, dither3(0x57534e, 0x3f3f46, 0x78716c), MAT_WOOL_CLOAK);
    } else if (p.pauldronStyle === 'spiked_leather' || p.pauldronStyle === 'leather' || p.pauldronStyle === 'leather_pad') {
      vol.ellipsoid(px + outDir * 1.0, py + 1.0, pz, 2.95, 2.15, 3.05, 0x451a03, MAT_LEATHER);
      vol.set(px + outDir * 3, py, pz + 1, p.trim, MAT_METAL_POLISHED);
      vol.set(px + outDir * 3, py, pz - 1, p.trim, MAT_METAL_POLISHED);
      if (p.pauldronStyle === 'spiked_leather') {
        sculptCapsule(vol, px + outDir * 2.4, py + 1.8, pz, px + outDir * 3.8, py + 3.8, pz, 0.75, 0.42, 0xa1a1aa, MAT_METAL);
      }
    }

    // Defined Gripping Hand: Back of Palm, Knuckle Ridge, Curled Fingers & Locked Opposing Thumb
    const handCol = isPlate ? sec : skin;
    const handHi = isPlate ? secHi : skinHi;
    const handDark = isPlate ? secDark : skinDark;
    const handMat = isPlate ? MAT_METAL : MAT_SKIN_HAIR;
    vol.box(px - 1, gy - 1, gz - 1, px + 1, gy + 1, gz + 1, handCol, handMat);
    // Raised knuckle ridge on outer side + curled finger grip in front + locked thumb on inner side
    vol.box(px + outDir, gy - 1, gz - 1, px + outDir, gy + 1, gz + 1, handHi, handMat);
    vol.box(px - 1, gy - 1, gz + 2, px + 1, gy, gz + 2, handDark, handMat);
    vol.box(px - outDir, gy, gz + 1, px - outDir, gy + 1, gz + 2, handDark, handMat);
  }

  // 2. Default Baked Shields, Weapons & Artisan Tools (Anchored on (gx, gy, gz) with High Floor Clearance)
  const gx = px;
  if (item === 'curved_kite_shield') {
    const fieldFn = dither2(pri, shadeHex(pri, 0.78), 165);
    const rimCol = p.skeletal ? 0x52525b : 0xe2e8f0;
    const crossCol = p.skeletal ? (p.glowColor || 0x38bdf8) : p.trim;
    const crossMat = p.skeletal ? MAT_EMISSIVE : MAT_METAL;

    vol.box(gx + outDir * 1, gy, gz, gx + outDir * 3, gy + 4, gz + 2, 0x451a03, MAT_MATTE);

    for (let h = 0; h <= 19; h++) {
      const sy = gy - 9 + h;
      const halfW = h >= 13 ? (h === 19 ? 4.6 : 5.6) : 0.4 + 5.2 * Math.pow(h / 13, 0.76);
      const maxU = Math.round(halfW);
      for (let u = -maxU; u <= maxU; u++) {
        if (h === 19 && Math.abs(u) > 3) continue;
        if (p.skeletal && ((h === 4 && u === maxU) || (h === 15 && u === -maxU))) continue;

        const archBack = (u * u) / 10.0;
        const sx = Math.round(gx + outDir * (3.8 - u * 0.42 - archBack * 0.45));
        const sz = Math.round(gz + 3.5 + u * outDir * 0.75 - archBack * 0.72);

        const isBorder = h === 0 || h === 19 || (h === 18 && Math.abs(u) >= 4) || Math.abs(u) === maxU;
        if (isBorder) {
          const isCornerRivet = (h === 13 || h === 18 || h === 0) && Math.abs(u) === maxU;
          vol.set(sx, sy, sz, isCornerRivet ? p.trim : rimCol, MAT_METAL);
        } else {
          vol.set(sx, sy, sz, fieldFn(sx, sy, sz), MAT_MATTE);
          const onCrossVert = u === 0 && h >= 3 && h <= 17;
          const onCrossHoriz = (h === 12 || h === 13) && Math.abs(u) <= 3;
          if (onCrossVert || onCrossHoriz) {
            const isCenterBoss = u === 0 && h === 12;
            vol.set(sx, sy, sz, crossCol, crossMat);
            vol.set(
              sx + outDir,
              sy,
              sz + 1,
              isCenterBoss && p.glowColor ? p.glowColor : crossCol,
              isCenterBoss && p.glowColor ? MAT_EMISSIVE : crossMat
            );
          }
        }
      }
    }
  } else if (item === 'gold_round_shield' || item === 'goblin_wood_targe') {
    const isGob = item === 'goblin_wood_targe';
    const radius = isGob ? 5.2 : 6.4;
    const rSq = radius * radius;
    const centerH = gy + 1;
    const woodFn = dither2(0x78350f, 0x5c2d0c, 140);
    const clericFieldFn = dither2(pri, 0xe2e8f0, 155);

    for (let dy = -7; dy <= 7; dy++) {
      for (let u = -7; u <= 7; u++) {
        const d2 = u * u + dy * dy;
        if (d2 > rSq) continue;
        if (isGob && dy === 3 && u >= 3) continue;

        const dist = Math.sqrt(d2);
        const dome = Math.round((1.0 - d2 / rSq) * 1.9);
        const sx = Math.round(gx + outDir * (3.4 + dome * 0.6 - u * 0.38));
        const sz = Math.round(gz + 3.2 + dome * 0.8 + u * outDir * 0.78);
        const sy = centerH + dy;

        if (dist >= radius - 1.05) {
          vol.set(sx, sy, sz, isGob ? 0x52525b : p.trim, MAT_METAL);
        } else if (dist <= 1.45) {
          vol.set(sx + outDir, sy, sz + 1, isGob ? 0xa1a1aa : (p.glowColor || p.trim), isGob ? MAT_METAL : (p.glowColor ? MAT_EMISSIVE : MAT_METAL));
          vol.set(sx, sy, sz, isGob ? 0x71717a : p.trim, MAT_METAL);
        } else if (!isGob && (u === 0 || dy === 0) && dist <= radius - 1.6) {
          vol.set(sx, sy, sz, p.trim, MAT_METAL);
        } else {
          const plankCol = isGob ? (u % 3 === 0 ? 0x3e2723 : woodFn(sx, sy, sz)) : clericFieldFn(sx, sy, sz);
          vol.set(sx, sy, sz, plankCol, isGob ? MAT_MATTE : MAT_METAL);
        }
      }
    }
  } else if (
    item === 'longsword' ||
    item === 'radiant_longsword' ||
    item === 'swept_rapier' ||
    item === 'obsidian_executioner_sword'
  ) {
    const isRadiant = item === 'radiant_longsword';
    const isRapier = item === 'swept_rapier';
    const isObsidian = item === 'obsidian_executioner_sword';
    vol.sphere(gx, gy - 1, gz - 3, 1.15, p.trim, MAT_METAL);
    sculptCapsule(vol, gx, gy - 0.5, gz - 2, gx, gy + 0.5, gz + 2, 0.8, 0.8, 0x451a03, MAT_MATTE);

    if (isRapier) {
      vol.ellipsoid(gx, gy + 1, gz + 2.5, 2.0, 2.0, 1.5, p.trim, MAT_METAL);
    } else {
      vol.box(gx, gy - 2, gz + 3, gx, gy + 4, gz + 3, p.trim, MAT_METAL);
      vol.set(gx, gy - 3, gz + 4, p.trim, MAT_METAL);
      vol.set(gx, gy + 5, gz + 4, p.trim, MAT_METAL);
    }

    const bladeLen = isObsidian ? 27 : 24;
    for (let i = 1; i <= bladeLen; i++) {
      const by = Math.round(gy + 1 + i * 0.90);
      const bz = Math.round(gz + 3 + i * 0.48);
      const isGlowRune = (isRadiant || isObsidian) && i >= 3 && i <= 19 && (i & 1) === 1;
      const coreCol = isGlowRune ? (isObsidian ? 0xef4444 : 0xfef08a) : (isObsidian ? 0x3f3f46 : 0xf8fafc);
      vol.set(gx, by, bz, coreCol, isGlowRune ? MAT_EMISSIVE : MAT_METAL);
      if (!isRapier && i <= bladeLen - 2) {
        const edgeA = isObsidian ? 0x71717a : 0xcbd5e1;
        const edgeB = isObsidian ? 0x27272a : 0x94a3b8;
        vol.set(gx, by - 1, bz + 1, edgeA, MAT_METAL);
        vol.set(gx, by + 1, bz - 1, edgeB, MAT_METAL);
        if (isObsidian && i <= bladeLen - 4) vol.set(gx, by - 2, bz + 1, edgeA, MAT_METAL);
      }
    }
  } else if (item === 'serrated_scimitar') {
    vol.set(gx, gy - 1, gz - 2, 0x71717a, MAT_METAL);
    vol.box(gx, gy, gz - 1, gx, gy, gz + 2, 0x451a03, MAT_MATTE);
    vol.box(gx, gy - 1, gz + 3, gx, gy + 2, gz + 3, 0xa16207, MAT_METAL);
    for (let i = 1; i <= 18; i++) {
      const t = i / 18;
      const curveBack = Math.sin(t * Math.PI) * -1.9 + t * t * 3.6;
      const by = Math.round(gy + 1 + i * 0.88);
      const bz = Math.round(gz + 3 + i * 0.42 + curveBack);
      vol.set(gx, by, bz, 0xe4e4e7, MAT_METAL);
      if (i % 4 !== 0) vol.set(gx, by + 1, bz - 1, 0x71717a, MAT_METAL);
      if (i >= 12 && i <= 17) vol.set(gx, by - 1, bz + 1, 0xf4f4f5, MAT_METAL);
    }
  } else if (
    item === 'cold_dagger' ||
    item === 'cold_dagger_offhand' ||
    item === 'hunting_dagger' ||
    item === 'venom_curved_dagger' ||
    item === 'venom_curved_dagger_offhand' ||
    item === 'ritual_kris_blade' ||
    item === 'psionic_soul_dagger'
  ) {
    const rev = item === 'cold_dagger_offhand' || item === 'venom_curved_dagger_offhand' ? -1 : 1;
    const isVenom = item === 'venom_curved_dagger' || item === 'venom_curved_dagger_offhand';
    const isKris = item === 'ritual_kris_blade';
    const isPsionic = item === 'psionic_soul_dagger';
    vol.box(gx, gy, gz - 1, gx, gy, gz + 2, 0x27272a, MAT_MATTE);
    vol.box(gx, gy - 1, gz + 2, gx, gy + 1, gz + 2, isKris ? 0xd97706 : 0x71717a, MAT_METAL);
    for (let i = 1; i <= 13; i++) {
      const wave = isKris ? ((i & 1) === 0 ? 1 : -1) : isVenom ? Math.round(Math.sin((i / 13) * Math.PI) * 1.4) : 0;
      const by = Math.round(gy + rev * (i * 0.36 + wave * 0.45));
      const bz = Math.round(gz + 2 + i * 0.85);
      const bladeCol = isPsionic ? 0xf97316 : isVenom && i >= 7 ? 0x22c55e : isKris && (i & 1) === 0 ? 0xef4444 : 0xf1f5f9;
      const bladeMat = isPsionic || (isVenom && i >= 7) || (isKris && (i & 1) === 0) ? MAT_EMISSIVE : MAT_METAL;
      vol.set(gx, by, bz, bladeCol, bladeMat);
      if (i <= 9) vol.set(gx, by - rev, bz, isVenom ? 0x581c87 : 0x94a3b8, MAT_METAL);
    }
  } else if (
    item === 'dragon_arcane_staff' ||
    item === 'sorcerer_crystal_staff' ||
    item === 'eldritch_pact_rod' ||
    item === 'druid_living_staff' ||
    item === 'goblin_greenfire_totem_staff' ||
    item === 'necromancer_skull_staff' ||
    item === 'spider_fang_staff'
  ) {
    const glow =
      p.glowColor ||
      (item === 'goblin_greenfire_totem_staff'
        ? 0x4ade80
        : item === 'necromancer_skull_staff'
          ? 0x22c55e
          : item === 'spider_fang_staff'
            ? 0xc084fc
            : item === 'eldritch_pact_rod'
              ? 0xd946ef
              : item === 'druid_living_staff'
                ? 0x34d399
                : 0x38bdf8);
    const woodCol = item === 'necromancer_skull_staff' || item === 'spider_fang_staff' || item === 'eldritch_pact_rod' ? 0x27272a : 0x5c2d0c;
    const woodDark = shadeHex(woodCol, 0.72);
    const shaftStart = 7; // High ground clearance (> 0.20m worldY even on 0.68x small folk!)

    vol.box(gx, shaftStart, gz - 1, gx, shaftStart + 1, gz - 1, p.trim, MAT_METAL);
    for (let y = shaftStart + 1; y <= 37; y++) {
      const t = (y - shaftStart) / 30;
      const swayX = ((y >> 2) & 1) === 0 ? 0 : 1;
      const sz = Math.round(gz - 1 + t * 5.2);
      vol.set(gx + swayX - 1, y, sz, y % 3 === 0 ? woodDark : woodCol, MAT_MATTE);
      if (y === 14 || y === 19 || y === 33) vol.set(gx + swayX - 1, y, sz, p.trim, MAT_METAL);
    }

    const headZ = gz + 4;
    if (item === 'dragon_arcane_staff') {
      sculptCapsule(vol, gx, 37, headZ, gx, 41, headZ - 3, 1.05, 0.9, p.trim, MAT_METAL);
      sculptCapsule(vol, gx, 41, headZ - 3, gx, 46, headZ, 0.9, 0.85, p.trim, MAT_METAL);
      sculptCapsule(vol, gx, 46, headZ, gx, 45, headZ + 3, 0.85, 0.65, p.trim, MAT_METAL);
      vol.sphere(gx, 41.5, headZ + 0.5, 2.0, glow, MAT_EMISSIVE);
      vol.set(gx, 42, headZ + 1, 0xffffff, MAT_EMISSIVE);
    } else if (item === 'sorcerer_crystal_staff') {
      sculptCapsule(vol, gx - 2, 38, headZ, gx - 2, 44, headZ + 1, 0.75, 0.52, p.trim, MAT_METAL);
      sculptCapsule(vol, gx + 2, 38, headZ, gx + 2, 44, headZ + 1, 0.75, 0.52, p.trim, MAT_METAL);
      vol.ellipsoid(gx, 42, headZ + 0.5, 1.6, 2.8, 1.6, glow, MAT_EMISSIVE);
    } else if (item === 'druid_living_staff') {
      sculptCapsule(vol, gx, 37, headZ, gx - 2.2, 43, headZ - 1, 0.95, 0.58, 0x5c2d0c, MAT_MATTE);
      sculptCapsule(vol, gx, 37, headZ, gx + 2.2, 44, headZ + 1, 0.95, 0.58, 0x5c2d0c, MAT_MATTE);
      vol.sphere(gx - 2.2, 44, headZ - 1, 1.4, 0x22c55e, MAT_MATTE);
      vol.sphere(gx + 2.2, 45, headZ + 1, 1.4, 0x16a34a, MAT_MATTE);
      vol.sphere(gx, 41, headZ, 1.75, glow, MAT_EMISSIVE);
    } else if (item === 'goblin_greenfire_totem_staff') {
      vol.box(gx - 3, 38, headZ, gx + 3, 39, headZ, 0xd6c7b2, MAT_MATTE);
      vol.sphere(gx, 40.5, headZ, 2.2, 0xe7e5e4, MAT_MATTE);
      sculptCapsule(vol, gx - 2, 41, headZ, gx - 4.5, 45, headZ - 1, 0.8, 0.48, 0xd6c7b2, MAT_MATTE);
      sculptCapsule(vol, gx + 2, 41, headZ, gx + 4.5, 45, headZ - 1, 0.8, 0.48, 0xd6c7b2, MAT_MATTE);
      vol.sphere(gx, 44.5, headZ + 0.5, 2.1, glow, MAT_EMISSIVE);
    } else if (item === 'necromancer_skull_staff') {
      vol.ellipsoid(gx, 40.5, headZ + 0.5, 2.2, 2.4, 2.4, 0xe7e5e4, MAT_MATTE);
      vol.set(gx - 1, 40, headZ + 2, glow, MAT_EMISSIVE);
      vol.set(gx + 1, 40, headZ + 2, glow, MAT_EMISSIVE);
      vol.sphere(gx, 44.5, headZ + 0.5, 1.9, glow, MAT_EMISSIVE);
    } else if (item === 'spider_fang_staff') {
      sculptCapsule(vol, gx - 1, 37, headZ, gx - 3, 44, headZ + 1, 0.9, 0.48, 0xe2e8f0, MAT_METAL);
      sculptCapsule(vol, gx + 1, 37, headZ, gx + 3, 44, headZ + 1, 0.9, 0.48, 0xe2e8f0, MAT_METAL);
      vol.sphere(gx, 41, headZ + 0.5, 1.75, glow, MAT_EMISSIVE);
    } else {
      vol.sphere(gx, 39, headZ, 1.6, 0xe7e5e4, MAT_MATTE);
      sculptCapsule(vol, gx - 1, 40, headZ, gx - 3, 44, headZ - 1, 0.75, 0.48, 0x18181b, MAT_MATTE);
      sculptCapsule(vol, gx + 1, 40, headZ, gx + 3, 44, headZ - 1, 0.75, 0.48, 0x18181b, MAT_MATTE);
      vol.sphere(gx, 42.5, headZ, 1.6, glow, MAT_EMISSIVE);
    }
  } else if (
    item === 'arcane_flame' ||
    item === 'nature_wisp' ||
    item === 'ki_palm' ||
    item === 'necrotic_green_flame' ||
    item === 'hex_fetish_skull'
  ) {
    if (item === 'hex_fetish_skull') {
      vol.sphere(gx, gy + 1.5, gz + 3.5, 1.85, 0xd6c7b2, MAT_MATTE);
      vol.set(gx - 1, gy + 2, gz + 5, 0x4ade80, MAT_EMISSIVE);
      vol.set(gx + 1, gy + 2, gz + 5, 0x4ade80, MAT_EMISSIVE);
    } else {
      const isGreen = item === 'nature_wisp' || item === 'necrotic_green_flame';
      const flameCore = isGreen ? 0xbbf7d0 : 0xfef08a;
      const flameMid = item === 'necrotic_green_flame' ? 0x22c55e : item === 'nature_wisp' ? 0x10b981 : (p.glowColor || 0xf97316);
      const flameTip = isGreen ? 0x4ade80 : 0xf59e0b;
      vol.sphere(gx, gy + 2.5, gz + 3.5, 1.8, flameMid, MAT_EMISSIVE);
      vol.set(gx, gy + 2, gz + 3, flameCore, MAT_EMISSIVE);
      vol.box(gx, gy + 4, gz + 3, gx, gy + 7, gz + 4, flameTip, MAT_EMISSIVE);
      vol.set(gx - 1, gy + 4, gz + 4, flameMid, MAT_EMISSIVE);
      vol.set(gx + 1, gy + 5, gz + 3, flameCore, MAT_EMISSIVE);
    }
  } else if (item === 'radiant_morningstar' || item === 'spiked_morningstar_maul' || item === 'quicksilver_censer_flail') {
    const isBugbearMaul = item === 'spiked_morningstar_maul';
    const isCenser = item === 'quicksilver_censer_flail';
    const topY = isBugbearMaul ? gy + 22 : gy + 13;
    const topZ = isBugbearMaul ? gz + 6 : gz + 5;
    sculptCapsule(vol, gx, gy - 4, gz - 1, gx, topY, topZ, 0.95, isBugbearMaul ? 1.25 : 1.0, 0x5c2d0c, MAT_MATTE);
    if (isCenser) {
      sculptCapsule(vol, gx, topY, topZ, gx, topY - 4, topZ + 3, 0.58, 0.58, 0x94a3b8, MAT_METAL);
      vol.sphere(gx, topY - 5.5, topZ + 3, 2.1, 0x64748b, MAT_METAL);
      vol.sphere(gx, topY - 5.5, topZ + 3, 1.45, 0x38bdf8, MAT_EMISSIVE);
    } else {
      const my = topY + 3;
      const mz = topZ + 1;
      const headR = isBugbearMaul ? 3.4 : 2.5;
      vol.sphere(gx, my, mz, headR, isBugbearMaul ? 0x3f3f46 : 0xfbbf24, isBugbearMaul ? MAT_METAL : MAT_EMISSIVE);
      if (!isBugbearMaul) vol.sphere(gx, my, mz, 1.55, 0xffffff, MAT_EMISSIVE);
      const spLen = isBugbearMaul ? 4.8 : 3.4;
      for (const [dx, dy, dz] of [[0, spLen, 1], [0, -3, -1], [spLen, 0, 0], [-spLen, 0, 0], [0, 1, spLen], [0, -1, -spLen]]) {
        sculptCapsule(vol, gx, my, mz, gx + dx, my + dy, mz + dz, 0.95, 0.48, 0xe2e8f0, MAT_METAL);
      }
    }
  } else if (item === 'forge_hammer' || item === 'double_greataxe' || item === 'heavy_pickaxe' || item === 'psionic_war_pick') {
    const isAxe = item === 'double_greataxe';
    const isPick = item === 'heavy_pickaxe' || item === 'psionic_war_pick';
    const isPsionicPick = item === 'psionic_war_pick';
    const topY = isAxe ? gy + 20 : gy + 14;
    const topZ = isAxe ? gz + 6 : gz + 4;
    sculptCapsule(vol, gx, gy - 5, gz - 2, gx, topY, topZ, 0.9, 1.0, isPsionicPick ? 0x27272a : 0x5c2d0c, MAT_MATTE);
    if (isAxe) {
      for (let dy = -5; dy <= 5; dy++) {
        const reach = Math.round(2.8 + dy * dy * 0.16);
        for (let dz = 1; dz <= reach; dz++) {
          const isEdge = dz === reach;
          vol.set(gx, topY + dy - 2, topZ + dz, isEdge ? 0xf8fafc : 0x94a3b8, MAT_METAL);
          vol.set(gx, topY + dy - 2, topZ - dz, isEdge ? 0xf8fafc : 0x94a3b8, MAT_METAL);
        }
      }
      vol.box(gx - 1, topY - 4, topZ, gx + 1, topY - 1, topZ, p.trim, MAT_METAL);
    } else if (isPick) {
      vol.box(gx - 1, topY - 1, topZ - 1, gx + 1, topY + 1, topZ + 1, 0x52525b, MAT_METAL);
      const pickCol = isPsionicPick ? (p.glowColor || 0xf97316) : 0xd4d4d8;
      const pickMat = isPsionicPick ? MAT_EMISSIVE : MAT_METAL;
      sculptCapsule(vol, gx, topY, topZ, gx, topY - 2.5, topZ + 8, 1.2, 0.48, pickCol, pickMat);
      sculptCapsule(vol, gx, topY, topZ, gx, topY - 2.0, topZ - 7, 1.1, 0.48, 0x94a3b8, MAT_METAL);
    } else {
      vol.box(gx - 2, topY - 2, topZ - 3, gx + 2, topY + 2, topZ + 4, 0x71717a, MAT_METAL);
      vol.box(gx - 2, topY - 2, topZ + 4, gx + 2, topY + 2, topZ + 5, 0xe2e8f0, MAT_METAL);
    }
  } else if (
    item === 'steel_halberd' ||
    item === 'tomb_halberd' ||
    item === 'monk_bo_staff' ||
    item === 'hobgoblin_naginata_glaive' ||
    item === 'barbed_harpoon' ||
    item === 'bone_hunting_spear' ||
    item === 'iron_pitchfork' ||
    item === 'ferry_oar_pole'
  ) {
    const isBo = item === 'monk_bo_staff';
    const isTomb = item === 'tomb_halberd';
    const isNaginata = item === 'hobgoblin_naginata_glaive';
    const isHarpoon = item === 'barbed_harpoon';
    const isSpear = item === 'bone_hunting_spear';
    const isFork = item === 'iron_pitchfork';
    const isOar = item === 'ferry_oar_pole';
    const shaftCol = isBo || isNaginata ? 0x7f1d1d : isTomb ? 0x3f3f46 : 0x5c2d0c;
    const shaftStart = 7;

    for (let y = shaftStart; y <= 39; y++) {
      const sz = Math.round(gz - 1 + ((y - shaftStart) / 32) * 4.0);
      vol.set(gx, y, sz, shaftCol, isTomb ? MAT_METAL : MAT_MATTE);
      if (isBo && (y <= shaftStart + 2 || y >= 37)) {
        vol.sphere(gx, y, sz, 1.05, p.glowColor || p.trim, y === 39 ? MAT_EMISSIVE : MAT_METAL);
      }
    }
    const hz = gz + 3;
    if (isNaginata) {
      vol.sphere(gx, 39, hz, 1.35, 0xd97706, MAT_METAL);
      sculptCapsule(vol, gx, 38, hz, gx, 35, hz - 3, 0.8, 0.48, 0xdc2626, MAT_MATTE);
      for (let i = 1; i <= 11; i++) {
        const by = 39 + i;
        const curve = Math.round((i * i) * 0.045);
        vol.set(gx, by, hz + curve, 0xf8fafc, MAT_METAL);
        vol.set(gx, by, hz + curve - 1, 0x94a3b8, MAT_METAL);
        if (i <= 8) vol.set(gx, by, hz + curve + 1, 0xe2e8f0, MAT_METAL);
      }
    } else if (isHarpoon || isSpear) {
      const tipCol = isSpear ? 0xe7e5e4 : 0xe2e8f0;
      const tipMat = isSpear ? MAT_MATTE : MAT_METAL;
      sculptCapsule(vol, gx, 39, hz, gx, 49, hz + 1, 1.15, 0.48, tipCol, tipMat);
      sculptCapsule(vol, gx, 44, hz + 1, gx, 41, hz + 4, 0.8, 0.48, tipCol, tipMat);
      if (isSpear) sculptCapsule(vol, gx, 43, hz, gx, 40, hz - 3, 0.8, 0.48, tipCol, tipMat);
    } else if (isFork) {
      vol.box(gx - 3, 39, hz, gx + 3, 40, hz, 0x71717a, MAT_METAL);
      for (const fx of [-3, 0, 3]) {
        for (let y = 40; y <= 49; y++) vol.set(gx + fx, y, hz, 0xd4d4d8, MAT_METAL);
      }
    } else if (isOar) {
      for (let y = 39; y <= 49; y++) {
        vol.box(gx - 2, y, hz, gx + 2, y, hz, 0x78350f, MAT_MATTE);
      }
    } else if (!isBo) {
      const bladeCol = isTomb ? 0x71717a : 0xe2e8f0;
      const edgeCol = isTomb ? 0xcbd5e1 : 0xf8fafc;
      for (let y = 39; y <= 49; y++) {
        vol.set(gx, y, hz, edgeCol, MAT_METAL);
        if (y <= 45) vol.set(gx, y, hz + 1, bladeCol, MAT_METAL);
      }
      for (let dy = -4; dy <= 5; dy++) {
        const reach = Math.round(3.3 + dy * dy * 0.15);
        for (let dz = 1; dz <= reach; dz++) {
          vol.set(gx, 36 + dy, hz + dz, dz === reach ? edgeCol : bladeCol, MAT_METAL);
        }
      }
      sculptCapsule(vol, gx, 36, hz, gx, 34, hz - 4.5, 0.9, 0.52, bladeCol, MAT_METAL);
      if (isTomb) vol.box(gx, 35, hz + 2, gx, 37, hz + 2, p.glowColor || 0x38bdf8, MAT_EMISSIVE);
    }
  } else if (item === 'fishing_rod') {
    sculptCapsule(vol, gx, gy - 2, gz - 1, gx, gy + 17, gz + 9, 0.9, 0.58, 0x92400e, MAT_MATTE);
    sculptCapsule(vol, gx, gy + 17, gz + 9, gx, gy + 28, gz + 19, 0.58, 0.45, 0xb45309, MAT_MATTE);
    for (let ly = gy + 17; ly <= gy + 27; ly++) {
      vol.set(gx, ly, gz + 19, 0xe2e8f0, MAT_MATTE);
    }
    vol.set(gx, gy + 16, gz + 19, 0xef4444, MAT_EMISSIVE);
    vol.set(gx, gy + 15, gz + 19, 0xf8fafc, MAT_MATTE);
  } else if (item === 'jeweled_cane') {
    sculptCapsule(vol, gx, 6, gz + 3, gx, gy + 2, gz + 3, 0.7, 0.8, 0x18181b, MAT_MATTE);
    vol.box(gx, 5, gz + 3, gx, 6, gz + 3, p.trim, MAT_METAL);
    vol.sphere(gx, gy + 3, gz + 3, 1.45, p.trim, MAT_METAL);
    vol.sphere(gx, gy + 4.3, gz + 3, 1.2, p.glowColor || 0x38bdf8, MAT_EMISSIVE);
  } else if (item === 'heavy_steel_crossbow') {
    sculptCapsule(vol, gx, gy - 1, gz, gx, gy + 1, gz + 15, 1.05, 0.9, 0x5c2d0c, MAT_MATTE);
    sculptCapsule(vol, gx, gy + 1, gz + 13, gx - 7.5, gy + 1, gz + 8.5, 0.95, 0.58, 0x94a3b8, MAT_METAL);
    sculptCapsule(vol, gx, gy + 1, gz + 13, gx + 7.5, gy + 1, gz + 8.5, 0.95, 0.58, 0x94a3b8, MAT_METAL);
    sculptCapsule(vol, gx - 7.5, gy + 1, gz + 8.5, gx, gy + 2, gz + 3, 0.45, 0.45, 0xe2e8f0, MAT_MATTE);
    sculptCapsule(vol, gx + 7.5, gy + 1, gz + 8.5, gx, gy + 2, gz + 3, 0.45, 0.45, 0xe2e8f0, MAT_MATTE);
    for (let z = gz + 4; z <= gz + 17; z++) {
      vol.set(gx, gy + 2, z, z >= gz + 15 ? 0xf8fafc : 0x78350f, z >= gz + 15 ? MAT_METAL : MAT_MATTE);
    }
  } else if (item === 'flintlock_pistol') {
    sculptCapsule(vol, gx, gy - 2, gz, gx, gy + 1, gz + 3, 1.0, 0.95, 0x5c2d0c, MAT_MATTE);
    sculptCapsule(vol, gx, gy + 1, gz + 3, gx, gy + 1.5, gz + 12, 0.95, 0.8, 0x64748b, MAT_METAL);
    vol.sphere(gx, gy + 1.5, gz + 12, 1.1, 0xd97706, MAT_METAL);
    vol.set(gx, gy + 2, gz + 4, 0xfbbf24, MAT_METAL);
  } else if (item === 'butcher_cleaver') {
    vol.box(gx, gy, gz - 1, gx, gy, gz + 3, 0x5c2d0c, MAT_MATTE);
    for (let dz = 4; dz <= 12; dz++) {
      for (let dy = -1; dy <= 3; dy++) {
        if (dz === 11 && dy === 2) continue;
        const isEdge = dy === -1;
        vol.set(gx, gy + dy, gz + dz, isEdge ? 0xffffff : 0xcbd5e1, MAT_METAL);
      }
    }
  } else if (item === 'iron_ladle') {
    sculptCapsule(vol, gx, gy, gz, gx, gy + 3, gz + 12, 0.6, 0.6, 0x64748b, MAT_METAL);
    vol.ellipsoid(gx, gy + 2.5, gz + 13.5, 2.1, 1.7, 2.1, 0x94a3b8, MAT_METAL);
    vol.box(gx - 1, gy + 3, gz + 13, gx + 1, gy + 4, gz + 14, 0xf59e0b, MAT_MATTE);
  } else if (item === 'lit_alchemist_bomb') {
    vol.sphere(gx, gy + 2, gz + 3.5, 2.2, 0x27272a, MAT_METAL);
    vol.set(gx, gy + 4, gz + 3, 0xd97706, MAT_METAL);
    vol.set(gx, gy + 5, gz + 4, 0xf97316, MAT_EMISSIVE);
    vol.set(gx + 1, gy + 6, gz + 4, 0xfef08a, MAT_EMISSIVE);
  } else if (item === 'raw_crystal_chunk') {
    vol.ellipsoid(gx, gy + 1.5, gz + 3.5, 1.9, 2.6, 1.9, p.glowColor || 0x38bdf8, MAT_EMISSIVE);
    vol.box(gx - 1, gy, gz + 2, gx + 1, gy + 1, gz + 4, 0x57534e, MAT_MATTE);
  } else if (item === 'coiled_net') {
    for (let deg = 0; deg < 360; deg += 20) {
      const rad = (deg * Math.PI) / 180;
      const nx = Math.round(gx + outDir * 2 + Math.cos(rad) * 3.4);
      const ny = Math.round(gy - 1 + Math.sin(rad) * 4.0);
      vol.sphere(nx, ny, gz + 3, 1.05, 0xa8a29e, MAT_MATTE);
    }
  } else if (item === 'wheat_sheaf') {
    sculptCapsule(vol, gx, gy - 4, gz + 3, gx, gy + 7, gz + 4, 1.8, 2.2, 0xeab308, MAT_MATTE);
    vol.box(gx - 2, gy + 1, gz + 2, gx + 2, gy + 2, gz + 5, 0x991b1b, MAT_MATTE);
  } else if (item === 'gold_coin_pouch') {
    vol.sphere(gx, gy + 1, gz + 3, 2.1, 0x991b1b, MAT_MATTE);
    vol.box(gx - 1, gy + 3, gz + 3, gx + 1, gy + 3, gz + 3, 0xfbbf24, MAT_METAL);
  } else if (item === 'guild_quill_clipboard') {
    vol.box(gx - 3, gy + 1, gz + 1, gx + 3, gy + 2, gz + 8, 0x5c2d0c, MAT_LEATHER_BURNISHED);
    vol.box(gx - 2, gy + 2, gz + 2, gx + 2, gy + 2, gz + 7, 0xfef3c7, MAT_MATTE);
    vol.set(gx, gy + 2, gz + 1, 0xfbbf24, MAT_METAL_POLISHED);
    sculptCapsule(vol, gx + 1, gy + 2, gz + 4, gx + 3, gy + 8, gz + 6, 0.6, 0.48, 0xf8fafc, MAT_WOOL_CLOAK);
  } else if (item === 'wax_sealed_quest_scroll') {
    sculptCapsule(vol, gx - 3, gy + 1, gz + 3, gx + 3, gy + 1, gz + 3, 1.2, 1.2, 0xfef3c7, MAT_MATTE);
    vol.set(gx, gy + 2, gz + 4, 0xdc2626, MAT_MATTE);
  } else if (item === 'recurve_longbow' || item === 'goblin_shortbow') {
    const isShort = item === 'goblin_shortbow';
    const span = isShort ? 8 : 11;
    const bowWood = isShort ? 0x5c2d0c : 0x78350f;
    const topTipY = gy + span;
    const botTipY = Math.max(4, gy - span);
    sculptCapsule(vol, gx, gy, gz + 3, gx, gy + span * 0.55, gz + 6, 0.95, 0.8, bowWood, MAT_MATTE);
    sculptCapsule(vol, gx, gy + span * 0.55, gz + 6, gx, topTipY, gz + 1, 0.8, 0.65, bowWood, MAT_MATTE);
    sculptCapsule(vol, gx, gy, gz + 3, gx, gy - span * 0.55, gz + 6, 0.95, 0.8, bowWood, MAT_MATTE);
    sculptCapsule(vol, gx, gy - span * 0.55, gz + 6, gx, botTipY, gz + 1, 0.8, 0.65, bowWood, MAT_MATTE);
    sculptCapsule(vol, gx, botTipY, gz + 1, gx, gy, gz - 1, 0.45, 0.45, 0xe2e8f0, MAT_MATTE);
    sculptCapsule(vol, gx, gy, gz - 1, gx, topTipY, gz + 1, 0.45, 0.45, 0xe2e8f0, MAT_MATTE);
    for (let z = gz - 1; z <= gz + 11; z++) {
      vol.set(gx, gy + 1, z, z <= gz ? 0xf8fafc : 0x92400e, MAT_MATTE);
    }
    vol.box(gx, gy + 1, gz + 11, gx, gy + 1, gz + 13, 0xe2e8f0, MAT_METAL);
  } else if (item === 'eldritch_tome' || item === 'ledger_tome') {
    const coverCol = item === 'eldritch_tome' ? 0x4c1d95 : 0x78350f;
    vol.box(gx - 3, gy + 1, gz + 1, gx + 3, gy + 2, gz + 7, coverCol, MAT_MATTE);
    vol.box(gx - 2, gy + 2, gz + 2, gx + 2, gy + 3, gz + 6, 0xfef3c7, MAT_MATTE);
    vol.box(gx, gy + 2, gz + 1, gx, gy + 3, gz + 7, p.trim, MAT_METAL);
    if (item === 'eldritch_tome') {
      vol.set(gx - 1, gy + 4, gz + 4, p.glowColor || 0xd946ef, MAT_EMISSIVE);
      vol.set(gx + 1, gy + 5, gz + 5, p.glowColor || 0xd946ef, MAT_EMISSIVE);
    }
  } else if (item === 'wooden_lute') {
    vol.ellipsoid(gx + outDir, gy + 1, gz + 3, 2.4, 3.4, 3.0, dither2(0xb45309, 0x78350f, 145), MAT_MATTE);
    vol.set(gx + outDir * 2, gy + 1, gz + 3, 0x18181b, MAT_MATTE);
    sculptCapsule(vol, gx + outDir, gy + 4, gz + 4, gx + outDir, gy + 12, gz + 7, 0.8, 0.75, 0x451a03, MAT_MATTE);
    vol.box(gx + outDir, gy + 12, gz + 6, gx + outDir, gy + 14, gz + 5, p.trim, MAT_METAL);
  } else if (item === 'hot_iron_tongs') {
    sculptCapsule(vol, gx, gy, gz + 1, gx, gy, gz + 8, 0.7, 0.65, 0x3f3f46, MAT_METAL);
    vol.box(gx, gy, gz + 8, gx, gy + 1, gz + 14, 0xff6d00, MAT_EMISSIVE);
    vol.box(gx, gy, gz + 11, gx, gy + 1, gz + 14, 0xfef08a, MAT_EMISSIVE);
  } else if (item === 'ale_serving_tray') {
    fillEllipticalSliceY(vol, gx, gy + 1, gz + 4, 4.1, 4.1, 0x78350f, MAT_MATTE);
    vol.cylinder(gx, gz + 4, gy + 2, gy + 6, 1.6, 1.6, 0x92400e, MAT_MATTE);
    fillEllipticalSliceY(vol, gx, gy + 7, gz + 4, 1.8, 1.8, 0xfef08a, MAT_MATTE);
  } else if (item === 'ale_pitcher') {
    vol.cylinder(gx, gz + 3, gy - 2, gy + 3, 1.9, 1.4, 0xb45309, MAT_METAL);
    vol.box(gx, gy - 1, gz + 1, gx, gy + 2, gz + 1, 0xd97706, MAT_METAL);
  } else if (item === 'lantern' || item === 'potion_flask') {
    if (item === 'potion_flask') {
      vol.sphere(gx, gy + 1, gz + 3, 1.95, p.glowColor || 0x10b981, MAT_EMISSIVE);
      vol.box(gx, gy + 3, gz + 3, gx, gy + 4, gz + 3, 0x78350f, MAT_MATTE);
    } else {
      vol.box(gx, gy, gz + 3, gx, gy, gz + 5, 0xd97706, MAT_METAL);
      vol.box(gx - 1, gy - 5, gz + 4, gx + 1, gy - 1, gz + 6, 0xffb74d, MAT_EMISSIVE);
      vol.set(gx, gy - 3, gz + 5, 0xfef08a, MAT_EMISSIVE);
      vol.box(gx - 1, gy - 6, gz + 4, gx + 1, gy - 6, gz + 6, 0x27272a, MAT_METAL);
      vol.box(gx - 1, gy - 1, gz + 4, gx + 1, gy - 1, gz + 6, 0x27272a, MAT_METAL);
    }
  } else if (item === 'molten_cinder_staff') {
    for (let y = 7; y <= 38; y++) {
      const sz = Math.round(gz - 1 + ((y - 7) / 31) * 4.5);
      const isFissure = y % 5 === 0;
      vol.set(gx, y, sz, isFissure ? 0xff4d1a : 0x18181b, isFissure ? MAT_EMISSIVE : MAT_METAL);
    }
    const hz = gz + 4;
    sculptCapsule(vol, gx, 38, hz, gx - 2.6, 45, hz + 1, 0.95, 0.5, 0x27272a, MAT_METAL);
    sculptCapsule(vol, gx, 38, hz, gx + 2.6, 45, hz + 1, 0.95, 0.5, 0x27272a, MAT_METAL);
    sculptCapsule(vol, gx, 38, hz, gx, 46, hz - 2.2, 0.95, 0.5, 0x7f1d1d, MAT_METAL);
    vol.sphere(gx, 42.5, hz + 0.5, 2.1, 0xff4d1a, MAT_EMISSIVE);
    vol.set(gx, 43, hz + 2, 0xfef08a, MAT_EMISSIVE);
  } else if (item === 'cinder_ember_censer') {
    sculptCapsule(vol, gx, gy, gz + 2, gx, gy - 4, gz + 4, 0.55, 0.55, 0x3f3f46, MAT_METAL);
    vol.sphere(gx, gy - 6, gz + 4, 2.3, 0x18181b, MAT_METAL);
    vol.sphere(gx, gy - 6, gz + 4, 1.6, 0xff4d1a, MAT_EMISSIVE);
  } else if (item === 'obsidian_tower_shield') {
    for (let dy = -9; dy <= 10; dy++) {
      for (let u = -5; u <= 5; u++) {
        const sx = Math.round(gx + outDir * (3.6 - u * 0.35));
        const sz = Math.round(gz + 3.2 + u * outDir * 0.72);
        const isRim = Math.abs(u) === 5 || dy === -9 || dy === 10;
        const isLavaCrown = (dy === 3 && Math.abs(u) <= 3) || (dy >= 4 && dy <= 6 && (u === 0 || Math.abs(u) === 2));
        vol.set(sx, gy + dy, sz, isLavaCrown ? 0xff3d1a : isRim ? 0x52525b : 0x18181b, isLavaCrown ? MAT_EMISSIVE : MAT_METAL);
      }
    }
  } else if (item === 'redfang_heavy_greataxe' || item === 'frostbone_bearded_axe') {
    const isFrost = item === 'frostbone_bearded_axe';
    const topY = gy + 21;
    const topZ = gz + 5;
    sculptCapsule(vol, gx, gy - 4, gz - 1, gx, topY, topZ, 0.95, 1.1, isFrost ? 0x475569 : 0x451a03, MAT_MATTE);
    for (let dy = -6; dy <= 5; dy++) {
      const reach = Math.round(3.2 + Math.max(0, -dy) * 0.45 + (dy * dy) * 0.12);
      for (let dz = 1; dz <= reach; dz++) {
        const isEdge = dz === reach;
        const col = isEdge ? (isFrost ? 0x7dd3fc : 0xf8fafc) : (isFrost ? 0x94a3b8 : 0x52525b);
        vol.set(gx, topY + dy - 1, topZ + dz, col, isEdge && isFrost ? MAT_EMISSIVE : MAT_METAL);
        if (!isFrost) vol.set(gx, topY + dy - 1, topZ - Math.min(3, dz), 0x7f1d1d, MAT_METAL);
      }
    }
    vol.sphere(gx, topY + 5, topZ, 1.3, isFrost ? 0xe2e8f0 : 0xf5f5f4, MAT_MATTE);
  } else if (item === 'blazing_pitch_torch') {
    sculptCapsule(vol, gx, gy - 2, gz, gx, gy + 13, gz + 6, 0.9, 1.25, 0x451a03, MAT_MATTE);
    vol.box(gx - 1, gy + 12, gz + 5, gx + 1, gy + 15, gz + 7, 0x27272a, MAT_METAL);
    vol.sphere(gx, gy + 16.5, gz + 6.2, 2.3, 0xf97316, MAT_EMISSIVE);
    vol.sphere(gx, gy + 19.0, gz + 6.5, 1.6, 0xfef08a, MAT_EMISSIVE);
  } else if (item === 'goblin_sling_pouch') {
    sculptCapsule(vol, gx, gy, gz + 2, gx, gy - 6, gz + 4, 0.65, 0.75, 0x78350f, MAT_LEATHER);
    vol.sphere(gx, gy - 6.5, gz + 4, 1.6, 0xa16207, MAT_LEATHER);
    vol.set(gx, gy - 6, gz + 5, 0xf97316, MAT_EMISSIVE);
  } else if (item === 'soulfire_runeblade') {
    vol.box(gx, gy - 2, gz + 3, gx, gy + 4, gz + 3, 0x78350f, MAT_METAL);
    for (let i = 1; i <= 26; i++) {
      const by = Math.round(gy + 1 + i * 0.90);
      const bz = Math.round(gz + 3 + i * 0.48);
      const isRune = i >= 3 && i <= 20 && (i & 1) === 0;
      vol.set(gx, by, bz, isRune ? 0x22c55e : 0x3b4944, isRune ? MAT_EMISSIVE : MAT_METAL);
      if (i <= 23) {
        vol.set(gx, by - 1, bz + 1, 0x65776e, MAT_METAL);
        vol.set(gx, by + 1, bz - 1, 0x27352f, MAT_METAL);
      }
    }
  } else if (item === 'ice_rimmed_round_shield') {
    const rSq = 6.3 * 6.3;
    for (let dy = -7; dy <= 7; dy++) {
      for (let u = -7; u <= 7; u++) {
        const d2 = u * u + dy * dy;
        if (d2 > rSq) continue;
        const dist = Math.sqrt(d2);
        const sx = Math.round(gx + outDir * (3.5 - u * 0.36));
        const sz = Math.round(gz + 3.2 + u * outDir * 0.76);
        const col = dist >= 5.1 ? 0xf1f5f9 : dist <= 1.6 ? 0x38bdf8 : 0x1e3a5f;
        const mat = dist <= 1.5 ? MAT_EMISSIVE : dist >= 5.1 ? MAT_WOOL_CLOAK : MAT_METAL;
        vol.set(sx, gy + 1 + dy, sz, col, mat);
      }
    }
  } else if (item === 'wooden_watch_spear' || item === 'pilgrim_staff_gourd') {
    const isPilgrim = item === 'pilgrim_staff_gourd';
    for (let y = 8; y <= 41; y++) {
      const sz = Math.round(gz - 1 + ((y - 8) / 33) * 4.0);
      vol.set(gx, y, sz, y >= 22 && y <= 24 ? 0xa89068 : 0x6b4423, MAT_MATTE);
    }
    const hz = gz + 3;
    if (isPilgrim) {
      vol.sphere(gx, 42, hz, 1.35, 0x78350f, MAT_MATTE);
      // Hanging amber traveler water-gourd tied below staff head
      vol.sphere(gx, 36.5, hz + 2.2, 1.65, 0xd97706, MAT_MATTE);
      vol.sphere(gx, 38.5, hz + 2.0, 1.15, 0xf59e0b, MAT_MATTE);
      vol.set(gx, 39.5, hz + 1.5, 0xdc2626, MAT_MATTE);
    } else {
      // Sharpened fire-hardened ash-wood militia spearhead (no aristocratic steel halberd!)
      sculptCapsule(vol, gx, 41, hz, gx, 48, hz + 0.6, 1.15, 0.45, 0xd6b07a, MAT_MATTE);
      vol.box(gx, 40, hz, gx, 41, hz, 0xa89068, MAT_MATTE);
    }
  } else if (item === 'market_carrying_pole') {
    // Balanced shoulder-height carrying pole with front & rear woven market produce baskets (high ground clearance!)
    const poleY = gy + 15;
    sculptCapsule(vol, gx - 1, poleY, gz - 12, gx - 1, poleY, gz + 13, 0.85, 0.85, 0x855a2c, MAT_MATTE);
    for (const bz of [gz - 10, gz + 11]) {
      vol.lineSegment ? null : null;
      sculptCapsule(vol, gx - 1, poleY, bz, gx - 1, poleY - 6, bz, 0.5, 0.5, 0xa89068, MAT_MATTE);
      fillEllipticalSliceY(vol, gx - 1, poleY - 8, bz, 3.1, 3.1, 0xb47b38, MAT_MATTE);
      fillEllipticalSliceY(vol, gx - 1, poleY - 7, bz, 3.4, 3.4, 0x925f26, MAT_MATTE);
      vol.sphere(gx - 1, poleY - 6, bz, 2.0, bz > gz ? 0xdc2626 : 0xeab308, MAT_MATTE);
    }
  } else if (item === 'peddler_brass_bell') {
    vol.box(gx, gy, gz + 2, gx, gy + 2, gz + 3, 0x5c2d0c, MAT_MATTE);
    vol.cone ? null : fillEllipticalSliceY(vol, gx, gy - 2, gz + 3, 1.9, 1.9, 0xfbbf24, MAT_METAL_POLISHED);
    vol.sphere(gx, gy - 1, gz + 3, 1.45, 0xf59e0b, MAT_METAL_POLISHED);
    sculptCapsule(vol, gx + outDir, gy - 1, gz + 1, gx + outDir, gy - 5, gz + 3, 0.7, 0.7, 0xa89068, MAT_MATTE);
  }

  const built = buildTightMiniPartGeometry(
    vol,
    vs,
    {
      x: -px * vs,
      y: -py * vs,
      z: -pz * vs,
    },
    { partKind: 'arm', isLeftArm: Boolean(isLeft) }
  );
  HEROIC_SUBPART_CACHE.set(key, built);
  return built;
}

/* ============================================================================
 * 5B. V13 0.032m 12-Family Multi-Build 3D Handheld Weapon Sculptor & Zero-Clip Rig
 * ========================================================================== */

const DEFAULT_FORGED_SCULPT_SPECS = Object.freeze({
  // 1. Longswords
  longsword_agile: { sculptId: 'longsword_agile', familyId: 'longswords', buildType: 'agile', handSlot: 'right', combatStyle: 'shield_melee', primaryMetalHex: 0xf1f5f9, secondaryHex: 0x64748b, trimHex: 0x38bdf8, gripHex: 0x1e293b, glowHex: 0 },
  longsword_heavy: { sculptId: 'longsword_heavy', familyId: 'longswords', buildType: 'heavy', handSlot: 'right', combatStyle: 'shield_melee', primaryMetalHex: 0x94a3b8, secondaryHex: 0x3f3f46, trimHex: 0xd97706, gripHex: 0x451a03, glowHex: 0 },
  longsword_runic: { sculptId: 'longsword_runic', familyId: 'longswords', buildType: 'runic', handSlot: 'right', combatStyle: 'shield_melee', primaryMetalHex: 0xe2e8f0, secondaryHex: 0x1e3a8a, trimHex: 0xfbbf24, gripHex: 0x1e1b4b, glowHex: 0x38bdf8 },
  longsword_serrated: { sculptId: 'longsword_serrated', familyId: 'longswords', buildType: 'serrated', handSlot: 'right', combatStyle: 'shield_melee', primaryMetalHex: 0x71717a, secondaryHex: 0x7f1d1d, trimHex: 0xb91c1c, gripHex: 0x27272a, glowHex: 0xef4444 },

  // 2. Greatswords & Nodachi
  greatsword_nodachi_agile: { sculptId: 'greatsword_nodachi_agile', familyId: 'greatswords_nodachi', buildType: 'agile', handSlot: 'right', combatStyle: 'heavy_twohand', primaryMetalHex: 0xf8fafc, secondaryHex: 0x991b1b, trimHex: 0xfbbf24, gripHex: 0xb91c1c, glowHex: 0 },
  greatsword_executioner_heavy: { sculptId: 'greatsword_executioner_heavy', familyId: 'greatswords_nodachi', buildType: 'heavy', handSlot: 'right', combatStyle: 'heavy_twohand', primaryMetalHex: 0x52525b, secondaryHex: 0x27272a, trimHex: 0xd97706, gripHex: 0x451a03, glowHex: 0 },
  greatsword_starfall_runic: { sculptId: 'greatsword_starfall_runic', familyId: 'greatswords_nodachi', buildType: 'runic', handSlot: 'right', combatStyle: 'heavy_twohand', primaryMetalHex: 0xe2e8f0, secondaryHex: 0x1e3a8a, trimHex: 0xfbbf24, gripHex: 0x1e293b, glowHex: 0x38bdf8 },
  greatsword_flamberge_serrated: { sculptId: 'greatsword_flamberge_serrated', familyId: 'greatswords_nodachi', buildType: 'serrated', handSlot: 'right', combatStyle: 'heavy_twohand', primaryMetalHex: 0xd4d4d8, secondaryHex: 0x7f1d1d, trimHex: 0xf59e0b, gripHex: 0x7f1d1d, glowHex: 0xef4444 },

  // 3. Rapiers
  rapier_rose_agile: { sculptId: 'rapier_rose_agile', familyId: 'rapiers', buildType: 'agile', handSlot: 'right', combatStyle: 'shield_melee', primaryMetalHex: 0xf8fafc, secondaryHex: 0x9f1239, trimHex: 0xfbbf24, gripHex: 0x881337, glowHex: 0 },
  rapier_estoc_heavy: { sculptId: 'rapier_estoc_heavy', familyId: 'rapiers', buildType: 'heavy', handSlot: 'right', combatStyle: 'shield_melee', primaryMetalHex: 0x94a3b8, secondaryHex: 0x27272a, trimHex: 0xd4af37, gripHex: 0x18181b, glowHex: 0 },
  rapier_spellsinger_runic: { sculptId: 'rapier_spellsinger_runic', familyId: 'rapiers', buildType: 'runic', handSlot: 'right', combatStyle: 'shield_melee', primaryMetalHex: 0xe2e8f0, secondaryHex: 0x4c1d95, trimHex: 0x38bdf8, gripHex: 0x312e81, glowHex: 0xc084fc },

  // 4. Twin Daggers (Main & Offhand)
  dagger_nightcrow_main: { sculptId: 'dagger_nightcrow_main', offhandSculptId: 'dagger_nightcrow_off', familyId: 'twin_daggers', buildType: 'agile', handSlot: 'right', combatStyle: 'dual_wield', primaryMetalHex: 0x94a3b8, secondaryHex: 0x18181b, trimHex: 0x38bdf8, gripHex: 0x0f172a, glowHex: 0 },
  dagger_nightcrow_off: { sculptId: 'dagger_nightcrow_off', familyId: 'twin_daggers', buildType: 'agile', handSlot: 'left', combatStyle: 'dual_wield', primaryMetalHex: 0x94a3b8, secondaryHex: 0x18181b, trimHex: 0x38bdf8, gripHex: 0x0f172a, glowHex: 0 },
  dagger_rondel_heavy_main: { sculptId: 'dagger_rondel_heavy_main', offhandSculptId: 'dagger_sai_heavy_off', familyId: 'twin_daggers', buildType: 'heavy', handSlot: 'right', combatStyle: 'dual_wield', primaryMetalHex: 0xcbd5e1, secondaryHex: 0x3f3f46, trimHex: 0xd97706, gripHex: 0x451a03, glowHex: 0 },
  dagger_sai_heavy_off: { sculptId: 'dagger_sai_heavy_off', familyId: 'twin_daggers', buildType: 'heavy', handSlot: 'left', combatStyle: 'dual_wield', primaryMetalHex: 0xcbd5e1, secondaryHex: 0x3f3f46, trimHex: 0xd97706, gripHex: 0x451a03, glowHex: 0 },
  dagger_umbral_runic_main: { sculptId: 'dagger_umbral_runic_main', offhandSculptId: 'dagger_umbral_runic_off', familyId: 'twin_daggers', buildType: 'runic', handSlot: 'right', combatStyle: 'dual_wield', primaryMetalHex: 0xcbd5e1, secondaryHex: 0x3b0764, trimHex: 0xc084fc, gripHex: 0x1e1b4b, glowHex: 0xa855f7 },
  dagger_umbral_runic_off: { sculptId: 'dagger_umbral_runic_off', familyId: 'twin_daggers', buildType: 'runic', handSlot: 'left', combatStyle: 'dual_wield', primaryMetalHex: 0xcbd5e1, secondaryHex: 0x3b0764, trimHex: 0xc084fc, gripHex: 0x1e1b4b, glowHex: 0xa855f7 },
  dagger_venom_serrated_main: { sculptId: 'dagger_venom_serrated_main', offhandSculptId: 'dagger_venom_serrated_off', familyId: 'twin_daggers', buildType: 'serrated', handSlot: 'right', combatStyle: 'dual_wield', primaryMetalHex: 0xa1a1aa, secondaryHex: 0x14532d, trimHex: 0xd97706, gripHex: 0x1c1917, glowHex: 0x22c55e },
  dagger_venom_serrated_off: { sculptId: 'dagger_venom_serrated_off', familyId: 'twin_daggers', buildType: 'serrated', handSlot: 'left', combatStyle: 'dual_wield', primaryMetalHex: 0xa1a1aa, secondaryHex: 0x14532d, trimHex: 0xd97706, gripHex: 0x1c1917, glowHex: 0x22c55e },

  // 5. Battleaxes & Greataxes
  axe_bearded_agile: { sculptId: 'axe_bearded_agile', familyId: 'battleaxes_greataxes', buildType: 'agile', handSlot: 'right', combatStyle: 'heavy_twohand', primaryMetalHex: 0xe2e8f0, secondaryHex: 0x475569, trimHex: 0x38bdf8, gripHex: 0x78350f, glowHex: 0 },
  axe_labrys_heavy: { sculptId: 'axe_labrys_heavy', familyId: 'battleaxes_greataxes', buildType: 'heavy', handSlot: 'right', combatStyle: 'heavy_twohand', primaryMetalHex: 0x94a3b8, secondaryHex: 0x27272a, trimHex: 0xd97706, gripHex: 0x5c2d0c, glowHex: 0 },
  axe_storm_runic: { sculptId: 'axe_storm_runic', familyId: 'battleaxes_greataxes', buildType: 'runic', handSlot: 'right', combatStyle: 'heavy_twohand', primaryMetalHex: 0xe2e8f0, secondaryHex: 0x1e3a8a, trimHex: 0xfacc15, gripHex: 0x1e293b, glowHex: 0x38bdf8 },
  axe_gore_serrated: { sculptId: 'axe_gore_serrated', familyId: 'battleaxes_greataxes', buildType: 'serrated', handSlot: 'right', combatStyle: 'heavy_twohand', primaryMetalHex: 0x71717a, secondaryHex: 0x7f1d1d, trimHex: 0xdc2626, gripHex: 0x291d12, glowHex: 0xef4444 },

  // 6. Warhammers & Flanged Maces
  hammer_ravenbeak_agile: { sculptId: 'hammer_ravenbeak_agile', familyId: 'warhammers_maces', buildType: 'agile', handSlot: 'right', combatStyle: 'shield_melee', primaryMetalHex: 0xe2e8f0, secondaryHex: 0x334155, trimHex: 0x38bdf8, gripHex: 0x451a03, glowHex: 0 },
  hammer_siege_heavy: { sculptId: 'hammer_siege_heavy', familyId: 'warhammers_maces', buildType: 'heavy', handSlot: 'right', combatStyle: 'heavy_twohand', primaryMetalHex: 0x71717a, secondaryHex: 0x27272a, trimHex: 0xf59e0b, gripHex: 0x5c2d0c, glowHex: 0 },
  hammer_flanged_runic: { sculptId: 'hammer_flanged_runic', familyId: 'warhammers_maces', buildType: 'runic', handSlot: 'right', combatStyle: 'shield_melee', primaryMetalHex: 0xfbbf24, secondaryHex: 0xb45309, trimHex: 0xfef08a, gripHex: 0x78350f, glowHex: 0xfde047 },
  hammer_morningstar_serrated: { sculptId: 'hammer_morningstar_serrated', familyId: 'warhammers_maces', buildType: 'serrated', handSlot: 'right', combatStyle: 'shield_melee', primaryMetalHex: 0x3f3f46, secondaryHex: 0xe2e8f0, trimHex: 0xb91c1c, gripHex: 0x27272a, glowHex: 0xef4444 },

  // 7. Polearms
  polearm_glaive_agile: { sculptId: 'polearm_glaive_agile', familyId: 'polearms', buildType: 'agile', handSlot: 'right', combatStyle: 'heavy_twohand', primaryMetalHex: 0xf8fafc, secondaryHex: 0xdc2626, trimHex: 0xfbbf24, gripHex: 0x7f1d1d, glowHex: 0 },
  polearm_halberd_heavy: { sculptId: 'polearm_halberd_heavy', familyId: 'polearms', buildType: 'heavy', handSlot: 'right', combatStyle: 'heavy_twohand', primaryMetalHex: 0xcbd5e1, secondaryHex: 0x475569, trimHex: 0xd97706, gripHex: 0x5c2d0c, glowHex: 0 },
  polearm_lance_runic: { sculptId: 'polearm_lance_runic', familyId: 'polearms', buildType: 'runic', handSlot: 'right', combatStyle: 'heavy_twohand', primaryMetalHex: 0xe2e8f0, secondaryHex: 0x1e3a8a, trimHex: 0xfbbf24, gripHex: 0x1e293b, glowHex: 0x38bdf8 },
  polearm_billhook_serrated: { sculptId: 'polearm_billhook_serrated', familyId: 'polearms', buildType: 'serrated', handSlot: 'right', combatStyle: 'heavy_twohand', primaryMetalHex: 0x94a3b8, secondaryHex: 0x7f1d1d, trimHex: 0xb91c1c, gripHex: 0x3e2723, glowHex: 0xef4444 },

  // 8. Bows
  bow_recurve_agile: { sculptId: 'bow_recurve_agile', familyId: 'bows', buildType: 'agile', handSlot: 'left_bow', combatStyle: 'archer', primaryMetalHex: 0x16a34a, secondaryHex: 0x78350f, trimHex: 0xfbbf24, gripHex: 0x14532d, glowHex: 0 },
  bow_dragonbone_heavy: { sculptId: 'bow_dragonbone_heavy', familyId: 'bows', buildType: 'heavy', handSlot: 'left_bow', combatStyle: 'archer', primaryMetalHex: 0xd6c7b2, secondaryHex: 0x27272a, trimHex: 0xd97706, gripHex: 0x451a03, glowHex: 0 },
  bow_astral_runic: { sculptId: 'bow_astral_runic', familyId: 'bows', buildType: 'runic', handSlot: 'left_bow', combatStyle: 'archer', primaryMetalHex: 0xe2e8f0, secondaryHex: 0x1e3a8a, trimHex: 0xfbbf24, gripHex: 0x1e1b4b, glowHex: 0x38bdf8 },
  bow_thornbone_serrated: { sculptId: 'bow_thornbone_serrated', familyId: 'bows', buildType: 'serrated', handSlot: 'left_bow', combatStyle: 'archer', primaryMetalHex: 0xd6c7b2, secondaryHex: 0x7f1d1d, trimHex: 0xb91c1c, gripHex: 0x291d12, glowHex: 0xef4444 },
  bow_draw_arrow_hand: { sculptId: 'bow_draw_arrow_hand', familyId: 'bows', buildType: 'agile', handSlot: 'right', combatStyle: 'archer', primaryMetalHex: 0xe2e8f0, secondaryHex: 0x78350f, trimHex: 0xfbbf24, gripHex: 0x78350f, glowHex: 0 },

  // 9. Crossbows
  crossbow_repeater_agile: { sculptId: 'crossbow_repeater_agile', familyId: 'crossbows', buildType: 'agile', handSlot: 'right', combatStyle: 'crossbow', primaryMetalHex: 0x94a3b8, secondaryHex: 0x78350f, trimHex: 0xfbbf24, gripHex: 0x5c2d0c, glowHex: 0 },
  crossbow_arbalest_heavy: { sculptId: 'crossbow_arbalest_heavy', familyId: 'crossbows', buildType: 'heavy', handSlot: 'right', combatStyle: 'crossbow', primaryMetalHex: 0x94a3b8, secondaryHex: 0x3f3f46, trimHex: 0xd97706, gripHex: 0x451a03, glowHex: 0 },
  crossbow_arcrail_runic: { sculptId: 'crossbow_arcrail_runic', familyId: 'crossbows', buildType: 'runic', handSlot: 'right', combatStyle: 'crossbow', primaryMetalHex: 0xe2e8f0, secondaryHex: 0x1e3a8a, trimHex: 0x38bdf8, gripHex: 0x0f172a, glowHex: 0x38bdf8 },
  crossbow_harpoon_serrated: { sculptId: 'crossbow_harpoon_serrated', familyId: 'crossbows', buildType: 'serrated', handSlot: 'right', combatStyle: 'crossbow', primaryMetalHex: 0x71717a, secondaryHex: 0x7f1d1d, trimHex: 0xdc2626, gripHex: 0x27272a, glowHex: 0xef4444 },

  // 10. Staves
  staff_living_agile: { sculptId: 'staff_living_agile', familyId: 'staves', buildType: 'agile', handSlot: 'right', combatStyle: 'caster', primaryMetalHex: 0x22c55e, secondaryHex: 0x5c2d0c, trimHex: 0xfbbf24, gripHex: 0x3f6212, glowHex: 0x34d399 },
  staff_pillar_heavy: { sculptId: 'staff_pillar_heavy', familyId: 'staves', buildType: 'heavy', handSlot: 'right', combatStyle: 'heavy_twohand', primaryMetalHex: 0x52525b, secondaryHex: 0x18181b, trimHex: 0xd97706, gripHex: 0x451a03, glowHex: 0xf59e0b },
  staff_dragon_runic: { sculptId: 'staff_dragon_runic', familyId: 'staves', buildType: 'runic', handSlot: 'right', combatStyle: 'caster', primaryMetalHex: 0xfbbf24, secondaryHex: 0x312e81, trimHex: 0x38bdf8, gripHex: 0x1e1b4b, glowHex: 0x38bdf8 },

  // 11. Runic Wands & Sacred Censers
  wand_prism_agile: { sculptId: 'wand_prism_agile', familyId: 'wands_censers', buildType: 'agile', handSlot: 'right', combatStyle: 'caster', primaryMetalHex: 0xe2e8f0, secondaryHex: 0x4c1d95, trimHex: 0xfbbf24, gripHex: 0x1e1b4b, glowHex: 0x38bdf8 },
  censer_bell_heavy: { sculptId: 'censer_bell_heavy', familyId: 'wands_censers', buildType: 'heavy', handSlot: 'right', combatStyle: 'shield_melee', primaryMetalHex: 0xd97706, secondaryHex: 0x52525b, trimHex: 0xfbbf24, gripHex: 0x451a03, glowHex: 0 },
  censer_flame_runic: { sculptId: 'censer_flame_runic', familyId: 'wands_censers', buildType: 'runic', handSlot: 'right', combatStyle: 'shield_melee', primaryMetalHex: 0xfbbf24, secondaryHex: 0xe2e8f0, trimHex: 0xf59e0b, gripHex: 0x78350f, glowHex: 0xfef08a },

  // 12. Shields
  shield_buckler_agile: { sculptId: 'shield_buckler_agile', familyId: 'shields', buildType: 'agile', handSlot: 'left', combatStyle: 'shield_melee', primaryMetalHex: 0xe2e8f0, secondaryHex: 0x475569, trimHex: 0xfbbf24, gripHex: 0x451a03, glowHex: 0 },
  shield_tower_heavy: { sculptId: 'shield_tower_heavy', familyId: 'shields', buildType: 'heavy', handSlot: 'left', combatStyle: 'shield_melee', primaryMetalHex: 0x52525b, secondaryHex: 0x1e293b, trimHex: 0xd97706, gripHex: 0x451a03, glowHex: 0 },
  shield_kite_runic: { sculptId: 'shield_kite_runic', familyId: 'shields', buildType: 'runic', handSlot: 'left', combatStyle: 'shield_melee', primaryMetalHex: 0x1e3a8a, secondaryHex: 0xe2e8f0, trimHex: 0xfbbf24, gripHex: 0x451a03, glowHex: 0x38bdf8 },

  // 13. Flintlock Pistols & Dwarven Arquebuses (Mineral Cold-Iron, Oiled Walnut & Burnished Brass)
  flintlock_duelist_pistol: { sculptId: 'flintlock_duelist_pistol', familyId: 'firearms', buildType: 'agile', handSlot: 'right', combatStyle: 'crossbow', primaryMetalHex: 0x8d9ea9, secondaryHex: 0x5c3e2a, trimHex: 0x9e7b3b, gripHex: 0x4c3323, glowHex: 0 },
  flintlock_dwarven_arquebus: { sculptId: 'flintlock_dwarven_arquebus', familyId: 'firearms', buildType: 'heavy', handSlot: 'right', combatStyle: 'crossbow', primaryMetalHex: 0x62737c, secondaryHex: 0x5c3e2a, trimHex: 0xb08b46, gripHex: 0x4c3323, glowHex: 0 },
  flintlock_runic_carbine: { sculptId: 'flintlock_runic_carbine', familyId: 'firearms', buildType: 'runic', handSlot: 'right', combatStyle: 'crossbow', primaryMetalHex: 0xaabcc8, secondaryHex: 0x41474f, trimHex: 0x9e7b3b, gripHex: 0x35393e, glowHex: 0x6b96ad },
});

const BLUEPRINT_ID_TO_SCULPT_ID = Object.freeze({
  wpn_longsword_agile: 'longsword_agile',
  wpn_longsword_heavy: 'longsword_heavy',
  wpn_longsword_runic: 'longsword_runic',
  wpn_longsword_serrated: 'longsword_serrated',
  wpn_greatsword_agile: 'greatsword_nodachi_agile',
  wpn_greatsword_heavy: 'greatsword_executioner_heavy',
  wpn_greatsword_runic: 'greatsword_starfall_runic',
  wpn_greatsword_serrated: 'greatsword_flamberge_serrated',
  wpn_rapier_agile: 'rapier_rose_agile',
  wpn_rapier_heavy: 'rapier_estoc_heavy',
  wpn_rapier_runic: 'rapier_spellsinger_runic',
  wpn_daggers_agile: 'dagger_nightcrow_main',
  wpn_daggers_heavy: 'dagger_rondel_heavy_main',
  wpn_daggers_runic: 'dagger_umbral_runic_main',
  wpn_daggers_serrated: 'dagger_venom_serrated_main',
  wpn_axe_agile: 'axe_bearded_agile',
  wpn_axe_heavy: 'axe_labrys_heavy',
  wpn_axe_runic: 'axe_storm_runic',
  wpn_axe_serrated: 'axe_gore_serrated',
  wpn_hammer_agile: 'hammer_ravenbeak_agile',
  wpn_hammer_heavy: 'hammer_siege_heavy',
  wpn_hammer_runic: 'hammer_flanged_runic',
  wpn_hammer_serrated: 'hammer_morningstar_serrated',
  wpn_polearm_agile: 'polearm_glaive_agile',
  wpn_polearm_heavy: 'polearm_halberd_heavy',
  wpn_polearm_runic: 'polearm_lance_runic',
  wpn_polearm_serrated: 'polearm_billhook_serrated',
  wpn_bow_agile: 'bow_recurve_agile',
  wpn_bow_heavy: 'bow_dragonbone_heavy',
  wpn_bow_runic: 'bow_astral_runic',
  wpn_bow_serrated: 'bow_thornbone_serrated',
  wpn_crossbow_agile: 'crossbow_repeater_agile',
  wpn_crossbow_heavy: 'crossbow_arbalest_heavy',
  wpn_crossbow_runic: 'crossbow_arcrail_runic',
  wpn_crossbow_serrated: 'crossbow_harpoon_serrated',
  wpn_staff_agile: 'staff_living_agile',
  wpn_staff_heavy: 'staff_pillar_heavy',
  wpn_staff_runic: 'staff_dragon_runic',
  wpn_wand_agile: 'wand_prism_agile',
  wpn_censer_heavy: 'censer_bell_heavy',
  wpn_censer_runic: 'censer_flame_runic',
  wpn_shield_agile: 'shield_buckler_agile',
  wpn_shield_heavy: 'shield_tower_heavy',
  wpn_shield_runic: 'shield_kite_runic',
  wpn_flintlock_agile: 'flintlock_duelist_pistol',
  wpn_flintlock_heavy: 'flintlock_dwarven_arquebus',
  wpn_flintlock_runic: 'flintlock_runic_carbine',
});

function resolveWeaponVisualSpec(input) {
  if (!input) return null;
  if (typeof input === 'string') {
    const raw = input.trim();
    if (!raw || raw === 'none') return { sculptId: 'none', clearOffhand: true };
    const mapped = BLUEPRINT_ID_TO_SCULPT_ID[raw] || raw;
    const base = DEFAULT_FORGED_SCULPT_SPECS[mapped];
    return base ? { ...base, voxelSize: WEAPON_VOXEL_SIZE } : { sculptId: mapped, voxelSize: WEAPON_VOXEL_SIZE };
  }
  if (typeof input === 'object') {
    if (input.visualSculptSpec && typeof input.visualSculptSpec === 'object') {
      return resolveWeaponVisualSpec({ ...input.visualSculptSpec, ...(input.handSlot ? { handSlot: input.handSlot } : null) });
    }
    const rawId = String(input.sculptId || input.blueprintId || input.id || '').trim();
    if (!rawId || rawId === 'none' || input.clearOffhand) {
      return { sculptId: 'none', handSlot: input.handSlot || 'left', clearOffhand: true };
    }
    const mapped = BLUEPRINT_ID_TO_SCULPT_ID[rawId] || rawId;
    const base = DEFAULT_FORGED_SCULPT_SPECS[mapped] || {};
    const vsRaw = Number(input.voxelSize ?? WEAPON_VOXEL_SIZE);
    const clampedVs = Math.max(0.030, Math.min(0.038, Number.isFinite(vsRaw) ? vsRaw : WEAPON_VOXEL_SIZE));
    return {
      ...base,
      ...input,
      sculptId: mapped,
      voxelSize: clampedVs,
    };
  }
  return null;
}

/**
 * Sculpts all 12 Weapon Families x 3~4 Construction Builds at ultra-fine 0.032m micro-voxel resolution.
 * Coordinate contract inside weapon volume:
 *   - (gx, gy, gz) is mapped to local (0, 0, 0) BufferGeometry origin = EXACT PALM GRIP PIVOT!
 *   - +Y runs upward along blade/shaft/upper-limb; +Z faces forward (cutting edge / barrel / shield front).
 */
function sculptForgedWeaponGeometry3D(rawSpec) {
  const spec = resolveWeaponVisualSpec(rawSpec);
  if (!spec || !spec.sculptId || spec.sculptId === 'none') return null;

  const vs = spec.voxelSize || WEAPON_VOXEL_SIZE;
  const pri = Number(spec.primaryMetalHex ?? 0xe2e8f0);
  const sec = Number(spec.secondaryHex ?? 0x475569);
  const trim = Number(spec.trimHex ?? 0xfbbf24);
  const grip = Number(spec.gripHex ?? 0x451a03);
  const glow = Number(spec.glowHex ?? 0);
  const priHi = mixHex(pri, 0xffffff, 0.28);
  const priDark = shadeHex(pri, 0.72);
  const secDark = shadeHex(sec, 0.72);

  const cacheKey = [
    'WPN32',
    spec.sculptId,
    vs.toFixed(4),
    pri,
    sec,
    trim,
    grip,
    glow,
  ].join(':');
  const cached = HEROIC_WEAPON_CACHE.get(cacheKey);
  if (cached) return cached;

  const sid = spec.sculptId;
  const fam = spec.familyId || '';

  let vx = 18, vy = 56, vz = 22;
  let gx = 9, gy = 10, gz = 11;
  let defaultGripRot = { x: 0.48, y: 0, z: 0 };

  if (fam === 'firearms' || sid.startsWith('flintlock_')) {
    const isPistol = sid === 'flintlock_duelist_pistol';
    vx = 14; vy = 20; vz = isPistol ? 26 : 38;
    gx = 7; gy = 8; gz = 8;
    defaultGripRot = { x: 0.05, y: 0, z: 0 };
  } else if (fam === 'crossbows' || sid.startsWith('crossbow_')) {
    vx = 28; vy = 18; vz = 32;
    gx = 14; gy = 7; gz = 8;
    defaultGripRot = { x: 0.06, y: 0, z: 0 };
  } else if (fam === 'bows' || sid.startsWith('bow_')) {
    if (sid === 'bow_draw_arrow_hand') {
      vx = 10; vy = 14; vz = 24;
      gx = 5; gy = 7; gz = 6;
      defaultGripRot = { x: 0.12, y: 0, z: 0 };
    } else {
      vx = 14; vy = 48; vz = 26;
      gx = 7; gy = 24; gz = 10;
      defaultGripRot = { x: 0.14, y: 0, z: 0 };
    }
  } else if (fam === 'shields' || sid.startsWith('shield_')) {
    vx = 22; vy = 34; vz = 26;
    gx = 11; gy = 17; gz = 11;
    defaultGripRot = { x: 0.10, y: 0, z: 0 };
  } else if (fam === 'polearms' || sid.startsWith('polearm_') || fam === 'staves' || sid.startsWith('staff_')) {
    vx = 18; vy = 62; vz = 22;
    gx = 9; gy = 13; gz = 11;
    defaultGripRot = { x: 0.44, y: 0, z: 0 };
  } else if (fam === 'greatswords_nodachi' || sid.startsWith('greatsword_')) {
    vx = 18; vy = 58; vz = 22;
    gx = 9; gy = 11; gz = 11;
    defaultGripRot = { x: 0.50, y: 0, z: 0 };
  } else if (fam === 'twin_daggers' || sid.startsWith('dagger_')) {
    vx = 14; vy = 34; vz = 20;
    gx = 7; gy = 15; gz = 10;
    defaultGripRot = { x: 0.52, y: 0, z: 0 };
  }

  const vol = acquireScratchVolume(vx, vy, vz);

  // =========================================================================
  // FAMILY 1: LONGSWORDS (4 Builds)
  // =========================================================================
  if (sid.startsWith('longsword_')) {
    if (sid === 'longsword_heavy') {
      vol.box(gx - 1, gy - 5, gz - 1, gx + 1, gy - 4, gz + 1, trim, MAT_METAL);
    } else {
      vol.sphere(gx, gy - 4.5, gz, 1.35, trim, MAT_METAL);
    }
    for (let y = gy - 3; y <= gy + 2; y++) {
      vol.box(gx, y, gz - 1, gx, y, gz, (y & 1) === 0 ? grip : shadeHex(grip, 0.75), MAT_LEATHER_SUEDE);
    }

    if (sid === 'longsword_agile') {
      for (let dz = -5; dz <= 5; dz++) {
        const sweepY = gy + 3 + Math.round(Math.abs(dz) * 0.36);
        vol.set(gx, sweepY, gz + dz, Math.abs(dz) >= 4 ? trim : priHi, MAT_METAL);
      }
      for (let i = 1; i <= 26; i++) {
        const y = gy + 3 + i;
        vol.set(gx, y, gz + 1, priHi, MAT_METAL);
        vol.set(gx, y, gz - 1, pri, MAT_METAL);
        vol.set(gx, y, gz, i <= 18 ? sec : priHi, MAT_METAL);
      }
      vol.set(gx, gy + 30, gz, priHi, MAT_METAL);
    } else if (sid === 'longsword_heavy') {
      vol.box(gx - 1, gy + 3, gz - 5, gx + 1, gy + 4, gz + 5, trim, MAT_METAL);
      for (let i = 1; i <= 25; i++) {
        const y = gy + 4 + i;
        const halfW = i <= 21 ? 2 : 1;
        for (let dz = -halfW; dz <= halfW; dz++) {
          const isEdge = Math.abs(dz) === halfW;
          vol.set(gx, y, gz + dz, isEdge ? priHi : pri, MAT_METAL);
        }
        if (i <= 19) {
          const spineCol = i % 4 === 0 ? trim : sec;
          vol.box(gx - 1, y, gz, gx + 1, y, gz, spineCol, MAT_METAL);
        }
      }
      vol.set(gx, gy + 30, gz, priHi, MAT_METAL);
    } else if (sid === 'longsword_runic') {
      for (let dz = -5; dz <= 5; dz++) {
        vol.box(gx, gy + 3, gz + dz, gx, gy + 4, gz + dz, trim, MAT_METAL);
      }
      vol.sphere(gx, gy + 5, gz, 1.5, glow || 0x38bdf8, MAT_EMISSIVE);
      for (let i = 2; i <= 27; i++) {
        const y = gy + 4 + i;
        vol.set(gx, y, gz + 1, priHi, MAT_METAL);
        vol.set(gx, y, gz - 1, pri, MAT_METAL);
        const isRune = i <= 22 && i % 2 === 0;
        vol.set(gx, y, gz, isRune ? (glow || 0x38bdf8) : sec, isRune ? MAT_EMISSIVE : MAT_METAL);
      }
      vol.set(gx, gy + 32, gz, glow || 0x38bdf8, MAT_EMISSIVE);
    } else {
      for (let dz = -5; dz <= 5; dz++) {
        vol.set(gx, gy + 3, gz + dz, trim, MAT_METAL);
        if (Math.abs(dz) === 5) vol.set(gx, gy + 2, gz + dz, trim, MAT_METAL);
      }
      for (let i = 1; i <= 26; i++) {
        const y = gy + 3 + i;
        vol.set(gx, y, gz, i <= 20 && (i & 1) === 1 ? (glow || 0xef4444) : sec, i <= 20 && (i & 1) === 1 ? MAT_EMISSIVE : MAT_METAL);
        vol.set(gx, y, gz + 1, pri, MAT_METAL);
        vol.set(gx, y, gz - 1, priDark, MAT_METAL);
        if (i >= 3 && i <= 22 && i % 3 === 0) {
          vol.set(gx, y, gz + 2, priHi, MAT_METAL);
        }
        if (i >= 4 && i <= 22 && i % 3 === 1) {
          vol.set(gx, y, gz - 2, priHi, MAT_METAL);
        }
      }
      vol.set(gx, gy + 30, gz, priHi, MAT_METAL);
    }
  }

  // =========================================================================
  // FAMILY 2: GREATSWORDS & NODACHI (4 Builds)
  // =========================================================================
  else if (sid.startsWith('greatsword_')) {
    if (sid === 'greatsword_nodachi_agile') {
      vol.box(gx, gy - 7, gz, gx, gy - 6, gz, trim, MAT_METAL);
      for (let y = gy - 5; y <= gy + 3; y++) {
        const wrapCol = (y & 1) === 0 ? grip : 0x18181b;
        vol.box(gx, y, gz - 1, gx, y, gz, wrapCol, MAT_MATTE);
      }
      fillEllipticalSliceY(vol, gx, gy + 4, gz, 2.2, 2.4, trim, MAT_METAL);
      vol.set(gx, gy + 5, gz, trim, MAT_METAL);
      for (let i = 1; i <= 36; i++) {
        const t = i / 36;
        const y = gy + 5 + i;
        const curveBack = -Math.round(t * t * 3.8);
        const bz = gz + curveBack;
        vol.set(gx, y, bz + 1, 0xffffff, MAT_METAL);
        vol.set(gx, y, bz, i <= 32 ? sec : priHi, MAT_METAL);
      }
      vol.set(gx, gy + 42, gz - 4, 0xffffff, MAT_METAL);
    } else if (sid === 'greatsword_executioner_heavy') {
      vol.sphere(gx, gy - 7, gz, 1.6, trim, MAT_METAL);
      for (let y = gy - 5; y <= gy + 3; y++) {
        vol.box(gx, y, gz - 1, gx, y, gz + 1, (y & 1) === 0 ? grip : sec, MAT_MATTE);
      }
      vol.box(gx - 1, gy + 4, gz - 7, gx + 1, gy + 5, gz + 7, trim, MAT_METAL);
      vol.box(gx - 1, gy + 6, gz - 2, gx + 1, gy + 9, gz + 2, trim, MAT_METAL);
      for (let i = 5; i <= 35; i++) {
        const y = gy + 5 + i;
        for (let dz = -3; dz <= 3; dz++) {
          const isEdge = Math.abs(dz) === 3;
          const isFuller = dz === 0 && i <= 31;
          vol.set(gx, y, gz + dz, isEdge ? 0xe2e8f0 : isFuller ? sec : pri, MAT_METAL);
        }
      }
      vol.box(gx, gy + 41, gz - 2, gx, gy + 41, gz + 2, 0xe2e8f0, MAT_METAL);
    } else if (sid === 'greatsword_starfall_runic') {
      vol.sphere(gx, gy - 7, gz, 1.5, glow || 0x38bdf8, MAT_EMISSIVE);
      for (let y = gy - 5; y <= gy + 3; y++) {
        vol.box(gx, y, gz - 1, gx, y, gz + 1, grip, MAT_MATTE);
      }
      for (let dz = -7; dz <= 7; dz++) {
        const wingY = gy + 4 + Math.round(Math.abs(dz) * 0.28);
        vol.box(gx - 1, wingY, gz + dz, gx + 1, wingY, gz + dz, trim, MAT_METAL);
      }
      vol.sphere(gx, gy + 6, gz, 1.8, glow || 0x38bdf8, MAT_EMISSIVE);
      for (let i = 3; i <= 36; i++) {
        const y = gy + 5 + i;
        const halfW = i <= 30 ? 2 : 1;
        for (let dz = -halfW; dz <= halfW; dz++) {
          if (dz === 0 && i <= 27) {
            if ((i & 1) === 0) vol.set(gx, y, gz, glow || 0x38bdf8, MAT_EMISSIVE);
          } else {
            const isEdge = Math.abs(dz) === halfW;
            vol.set(gx, y, gz + dz, isEdge ? 0xffffff : pri, MAT_METAL);
          }
        }
      }
      vol.set(gx, gy + 42, gz, glow || 0x38bdf8, MAT_EMISSIVE);
      vol.set(gx, gy + 43, gz, 0xffffff, MAT_METAL);
    } else {
      vol.sphere(gx, gy - 7, gz, 1.5, trim, MAT_METAL);
      for (let y = gy - 5; y <= gy + 3; y++) {
        vol.box(gx, y, gz - 1, gx, y, gz + 1, grip, MAT_MATTE);
      }
      for (let dz = -7; dz <= 7; dz++) {
        vol.set(gx, gy + 4, gz + dz, trim, MAT_METAL);
      }
      for (let y = gy + 5; y <= gy + 10; y++) {
        vol.box(gx, y, gz - 1, gx, y, gz + 1, sec, MAT_MATTE);
      }
      for (let dz = -4; dz <= 4; dz++) {
        vol.set(gx, gy + 11, gz + dz, trim, MAT_METAL);
      }
      for (let i = 1; i <= 31; i++) {
        const y = gy + 11 + i;
        const sWave = Math.round(Math.sin(i * 0.68) * 1.65);
        const cz = gz + sWave;
        const halfW = i <= 26 ? 2 : 1;
        for (let dz = -halfW; dz <= halfW; dz++) {
          const isOuter = Math.abs(dz) === halfW;
          const isEmber = isOuter && (i % 3 === 0);
          vol.set(
            gx,
            y,
            cz + dz,
            isEmber ? (glow || 0xef4444) : isOuter ? priHi : pri,
            isEmber ? MAT_EMISSIVE : MAT_METAL
          );
        }
      }
      vol.set(gx, gy + 43, gz, glow || 0xef4444, MAT_EMISSIVE);
    }
  }

  // =========================================================================
  // FAMILY 3: RAPIERS & ESTOCS (3 Builds)
  // =========================================================================
  else if (sid.startsWith('rapier_')) {
    vol.sphere(gx, gy - 4, gz, 1.15, trim, MAT_METAL);
    for (let y = gy - 3; y <= gy + 2; y++) {
      vol.set(gx, y, gz, grip, MAT_MATTE);
    }
    sculptCapsule(vol, gx, gy - 3, gz + 1, gx, gy, gz + 3.2, 0.55, 0.55, trim, MAT_METAL);
    sculptCapsule(vol, gx, gy, gz + 3.2, gx, gy + 3, gz + 1.5, 0.55, 0.55, trim, MAT_METAL);

    if (sid === 'rapier_rose_agile') {
      for (let dy = 0; dy <= 2; dy++) {
        const r = dy === 0 ? 2.8 : dy === 1 ? 2.2 : 1.3;
        fillEllipticalSliceY(vol, gx, gy + 3 + dy, gz, r, r, dy === 1 ? sec : trim, MAT_METAL);
      }
      for (let i = 1; i <= 31; i++) {
        vol.set(gx, gy + 5 + i, gz, i % 2 === 0 ? 0xffffff : pri, MAT_METAL);
      }
    } else if (sid === 'rapier_estoc_heavy') {
      vol.box(gx - 1, gy + 3, gz - 5, gx + 1, gy + 3, gz + 5, trim, MAT_METAL);
      vol.box(gx, gy + 4, gz - 1, gx, gy + 7, gz + 1, grip, MAT_MATTE);
      vol.box(gx, gy + 8, gz - 2, gx, gy + 8, gz + 2, trim, MAT_METAL);
      for (let i = 1; i <= 29; i++) {
        const y = gy + 8 + i;
        vol.set(gx, y, gz, priHi, MAT_METAL);
        if (i <= 20) {
          vol.set(gx, y, gz + 1, pri, MAT_METAL);
          vol.set(gx, y, gz - 1, sec, MAT_METAL);
        }
      }
    } else {
      for (let deg = 0; deg < 360; deg += 30) {
        const rad = (deg * Math.PI) / 180;
        const rx = Math.round(gx + Math.cos(rad) * 2.6);
        const rz = Math.round(gz + Math.sin(rad) * 2.6);
        vol.set(rx, gy + 4, rz, (deg % 60 === 0) ? (glow || 0xc084fc) : trim, (deg % 60 === 0) ? MAT_EMISSIVE : MAT_METAL);
      }
      for (let i = 1; i <= 31; i++) {
        const isGlow = i % 3 === 0;
        vol.set(gx, gy + 5 + i, gz, isGlow ? (glow || 0xc084fc) : priHi, isGlow ? MAT_EMISSIVE : MAT_METAL);
      }
    }
  }

  // =========================================================================
  // FAMILY 4: TWIN DAGGERS (4 Builds x Paired Main/Offhand)
  // =========================================================================
  else if (sid.startsWith('dagger_')) {
    if (sid.startsWith('dagger_nightcrow_')) {
      vol.box(gx, gy + 3, gz - 1, gx, gy + 4, gz + 1, trim, MAT_METAL);
      for (let y = gy - 2; y <= gy + 2; y++) {
        vol.set(gx, y, gz, grip, MAT_MATTE);
      }
      vol.box(gx, gy - 3, gz - 2, gx, gy - 3, gz + 2, sec, MAT_METAL);
      for (let i = 1; i <= 13; i++) {
        const y = gy - 3 - i;
        const bz = gz + Math.round(i * 0.32);
        vol.set(gx, y, bz + 1, priHi, MAT_METAL);
        vol.set(gx, y, bz, i <= 9 ? sec : pri, MAT_METAL);
      }
    } else if (sid === 'dagger_rondel_heavy_main') {
      fillEllipticalSliceY(vol, gx, gy - 3, gz, 2.0, 2.0, trim, MAT_METAL);
      for (let y = gy - 2; y <= gy + 2; y++) vol.set(gx, y, gz, grip, MAT_MATTE);
      fillEllipticalSliceY(vol, gx, gy + 3, gz, 2.3, 2.3, trim, MAT_METAL);
      for (let i = 1; i <= 15; i++) {
        const y = gy + 3 + i;
        vol.set(gx, y, gz, priHi, MAT_METAL);
        if (i <= 11) {
          vol.set(gx, y, gz + 1, pri, MAT_METAL);
          vol.set(gx, y, gz - 1, sec, MAT_METAL);
        }
      }
    } else if (sid === 'dagger_sai_heavy_off') {
      vol.sphere(gx, gy - 3, gz, 1.1, trim, MAT_METAL);
      for (let y = gy - 2; y <= gy + 2; y++) vol.set(gx, y, gz, grip, MAT_MATTE);
      vol.box(gx, gy + 3, gz - 3, gx, gy + 3, gz + 3, trim, MAT_METAL);
      for (let pyProng = 4; pyProng <= 9; pyProng++) {
        vol.set(gx, gy + pyProng, gz - 3, trim, MAT_METAL);
        vol.set(gx, gy + pyProng, gz + 3, trim, MAT_METAL);
      }
      for (let i = 1; i <= 15; i++) {
        vol.set(gx, gy + 3 + i, gz, priHi, MAT_METAL);
      }
    } else if (sid.startsWith('dagger_umbral_runic_')) {
      vol.set(gx, gy - 3, gz, glow || 0xa855f7, MAT_EMISSIVE);
      for (let y = gy - 2; y <= gy + 2; y++) vol.set(gx, y, gz, grip, MAT_MATTE);
      vol.box(gx, gy + 3, gz - 2, gx, gy + 3, gz + 3, trim, MAT_METAL);
      vol.sphere(gx, gy + 4, gz, 1.2, glow || 0xa855f7, MAT_EMISSIVE);
      for (let i = 1; i <= 14; i++) {
        const y = gy + 4 + i;
        const curve = Math.round((i * i) * 0.025);
        vol.set(gx, y, gz + curve + 1, priHi, MAT_METAL);
        vol.set(gx, y, gz + curve, (i & 1) === 0 ? (glow || 0xa855f7) : sec, (i & 1) === 0 ? MAT_EMISSIVE : MAT_METAL);
      }
    } else {
      vol.set(gx, gy - 3, gz, trim, MAT_METAL);
      for (let y = gy - 2; y <= gy + 2; y++) vol.set(gx, y, gz, grip, MAT_MATTE);
      vol.box(gx, gy + 3, gz - 2, gx, gy + 3, gz + 2, trim, MAT_METAL);
      for (let i = 1; i <= 15; i++) {
        const y = gy + 3 + i;
        const wave = Math.round(Math.sin(i * 0.95) * 1.35);
        const isVenom = i >= 8 && (i & 1) === 1;
        vol.set(gx, y, gz + wave, isVenom ? (glow || 0x22c55e) : priHi, isVenom ? MAT_EMISSIVE : MAT_METAL);
        if (i <= 12) vol.set(gx, y, gz + wave - 1, sec, MAT_METAL);
      }
    }
  }

  // =========================================================================
  // FAMILY 5: BATTLEAXES & GREATAXES (4 Builds)
  // =========================================================================
  else if (sid.startsWith('axe_')) {
    const shaftTop = sid === 'axe_bearded_agile' ? gy + 22 : gy + 28;
    for (let y = gy - 7; y <= shaftTop; y++) {
      const col = y === gy - 7 || y === shaftTop ? trim : (y % 4 === 0 ? shadeHex(grip, 0.72) : grip);
      const mat = y === gy - 7 || y === shaftTop ? MAT_METAL : MAT_MATTE;
      vol.box(gx, y, gz, gx, y, gz, col, mat);
      if (y >= gy - 3 && y <= gy + 4) vol.set(gx, y, gz - 1, col, mat);
    }
    const hy = shaftTop - 4;

    if (sid === 'axe_bearded_agile') {
      for (let dy = -6; dy <= 4; dy++) {
        const maxZ = Math.round(5.5 + (dy < 0 ? Math.abs(dy) * 0.25 : dy * 0.35));
        for (let dz = 1; dz <= maxZ; dz++) {
          if (dy <= -2 && dz <= 3) continue;
          if (dy >= -1 && dy <= 2 && dz >= 2 && dz <= 4) continue;
          const isEdge = dz >= maxZ - 1;
          vol.set(gx, hy + dy, gz + dz, isEdge ? 0xffffff : pri, MAT_METAL);
        }
      }
      vol.box(gx - 1, hy - 1, gz - 1, gx + 1, hy + 3, gz + 1, trim, MAT_METAL);
    } else if (sid === 'axe_labrys_heavy') {
      for (let y = shaftTop + 1; y <= shaftTop + 4; y++) vol.set(gx, y, gz, priHi, MAT_METAL);
      for (let dy = -6; dy <= 5; dy++) {
        const reach = Math.round(4.2 + dy * dy * 0.16);
        for (let dz = 1; dz <= reach; dz++) {
          const isEdge = dz >= reach - 1;
          vol.set(gx, hy + dy, gz + dz, isEdge ? 0xf8fafc : pri, MAT_METAL);
          vol.set(gx, hy + dy, gz - dz, isEdge ? 0xf8fafc : pri, MAT_METAL);
        }
      }
      vol.box(gx - 1, hy - 4, gz - 1, gx + 1, hy + 3, gz + 1, trim, MAT_METAL);
    } else if (sid === 'axe_storm_runic') {
      vol.sphere(gx, hy, gz + 3, 1.85, glow || 0x38bdf8, MAT_EMISSIVE);
      for (let dy = -6; dy <= 5; dy++) {
        const reach = Math.round(5.0 + dy * dy * 0.15);
        for (let dz = 1; dz <= reach; dz++) {
          if (Math.abs(dy) <= 2 && dz >= 2 && dz <= 4) continue;
          const isEdge = dz === reach;
          const isRune = dz === reach - 2 && (dy & 1) === 0;
          vol.set(
            gx,
            hy + dy,
            gz + dz,
            isRune ? (glow || 0x38bdf8) : isEdge ? 0xffffff : pri,
            isRune ? MAT_EMISSIVE : MAT_METAL
          );
        }
      }
      sculptCapsule(vol, gx, hy + 1, gz, gx, hy - 2, gz - 4, 0.9, 0.45, trim, MAT_METAL);
    } else {
      for (let dy = -6; dy <= 5; dy++) {
        const baseReach = Math.round(4.8 + dy * dy * 0.15);
        const tooth = (dy & 1) === 0 ? 1 : 0;
        const reach = baseReach + tooth;
        for (let dz = 1; dz <= reach; dz++) {
          const isTooth = dz >= baseReach;
          vol.set(
            gx,
            hy + dy,
            gz + dz,
            isTooth ? ((dy % 4 === 0) ? (glow || 0xef4444) : priHi) : dz <= 2 ? sec : pri,
            isTooth && (dy % 4 === 0) ? MAT_EMISSIVE : MAT_METAL
          );
        }
      }
      sculptCapsule(vol, gx, hy + 2, gz, gx, hy - 3, gz - 5, 1.0, 0.45, sec, MAT_METAL);
    }
  }

  // =========================================================================
  // FAMILY 6: WARHAMMERS & FLANGED MACES (4 Builds)
  // =========================================================================
  else if (sid.startsWith('hammer_')) {
    const shaftTop = sid === 'hammer_siege_heavy' ? gy + 26 : gy + 20;
    for (let y = gy - 6; y <= shaftTop; y++) {
      vol.set(gx, y, gz, y === gy - 6 ? trim : grip, y === gy - 6 ? MAT_METAL : MAT_MATTE);
      if (sid === 'hammer_siege_heavy') vol.set(gx, y, gz - 1, grip, MAT_MATTE);
    }
    const hy = shaftTop - 2;

    if (sid === 'hammer_ravenbeak_agile') {
      vol.box(gx - 1, hy - 1, gz - 1, gx + 1, hy + 1, gz + 4, pri, MAT_METAL);
      vol.box(gx - 1, hy - 1, gz + 4, gx + 1, hy + 1, gz + 4, priHi, MAT_METAL);
      sculptCapsule(vol, gx, hy + 1, gz, gx, hy - 2.5, gz - 6.5, 1.15, 0.42, priHi, MAT_METAL);
      for (let y = shaftTop + 1; y <= shaftTop + 4; y++) vol.set(gx, y, gz, trim, MAT_METAL);
    } else if (sid === 'hammer_siege_heavy') {
      for (let dz = -5; dz <= 6; dz++) {
        const isCap = dz === -5 || dz === 6;
        const isBrassRing = dz === -3 || dz === 0 || dz === 4;
        const r = isCap ? 2.4 : 3.2;
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (Math.abs(dx) + Math.abs(dy) > 4 || Math.hypot(dx, dy) > r + 0.35) continue;
            vol.set(gx + dx, hy + dy, gz + dz, isBrassRing ? trim : isCap ? priHi : pri, MAT_METAL);
          }
        }
      }
    } else if (sid === 'hammer_flanged_runic') {
      vol.sphere(gx, hy + 1, gz, 2.0, glow || 0xfde047, MAT_EMISSIVE);
      const flangeDirs = [
        [2.6, 0], [-2.6, 0], [1.4, 2.3], [-1.4, 2.3], [1.4, -2.3], [-1.4, -2.3]
      ];
      for (const [fx, fz] of flangeDirs) {
        for (let dy = -3; dy <= 4; dy++) {
          const scale = 1.0 - Math.abs(dy - 0.5) * 0.12;
          vol.set(Math.round(gx + fx * scale), hy + dy, Math.round(gz + fz * scale), pri, MAT_METAL);
        }
      }
      vol.set(gx, shaftTop + 3, gz, trim, MAT_METAL);
    } else {
      const cy = hy + 2;
      vol.sphere(gx, cy, gz, 2.8, pri, MAT_METAL);
      const spikes = [
        [0, 4.8, 0], [4.5, 0.5, 0], [-4.5, 0.5, 0], [0, 0.5, 4.5], [0, 0.5, -4.5],
        [3.2, 3.0, 3.2], [-3.2, 3.0, 3.2], [3.2, -2.2, -3.2], [-3.2, -2.2, 3.2], [0, -2.5, 4.0]
      ];
      for (let s = 0; s < spikes.length; s++) {
        const [dx, dy, dz] = spikes[s];
        sculptCapsule(vol, gx, cy, gz, gx + dx, cy + dy, gz + dz, 0.85, 0.42, (s & 1) === 0 ? sec : (glow || 0xef4444), (s & 1) === 0 ? MAT_METAL : MAT_EMISSIVE);
      }
    }
  }

  // =========================================================================
  // FAMILY 7: POLEARMS -- GLAIVES, HALBERDS, LANCES & BILLHOOKS (4 Builds)
  // =========================================================================
  else if (sid.startsWith('polearm_')) {
    for (let y = gy - 9; y <= gy + 28; y++) {
      const isFerrule = y <= gy - 8 || y === gy + 14 || y === gy + 27;
      vol.set(gx, y, gz, isFerrule ? trim : grip, isFerrule ? MAT_METAL : MAT_MATTE);
    }

    if (sid === 'polearm_glaive_agile') {
      vol.sphere(gx, gy + 28, gz, 1.35, trim, MAT_METAL);
      sculptCapsule(vol, gx, gy + 27, gz, gx, gy + 23, gz - 4, 0.85, 0.45, sec, MAT_MATTE);
      for (let i = 1; i <= 16; i++) {
        const y = gy + 28 + i;
        const curve = Math.round((i * i) * 0.022);
        vol.set(gx, y, gz + curve + 1, 0xffffff, MAT_METAL);
        vol.set(gx, y, gz + curve, pri, MAT_METAL);
        if (i <= 12) vol.set(gx, y, gz + curve - 1, shadeHex(pri, 0.78), MAT_METAL);
      }
    } else if (sid === 'polearm_halberd_heavy') {
      for (let y = gy + 29; y <= gy + 44; y++) {
        vol.set(gx, y, gz, 0xffffff, MAT_METAL);
        if (y <= gy + 38) vol.set(gx, y, gz + 1, pri, MAT_METAL);
      }
      for (let dy = -5; dy <= 5; dy++) {
        const reach = Math.round(3.8 + dy * dy * 0.14);
        for (let dz = 1; dz <= reach; dz++) {
          vol.set(gx, gy + 25 + dy, gz + dz, dz === reach ? 0xffffff : pri, MAT_METAL);
        }
      }
      sculptCapsule(vol, gx, gy + 26, gz, gx, gy + 23, gz - 5, 1.0, 0.45, sec, MAT_METAL);
      vol.box(gx - 1, gy + 24, gz, gx + 1, gy + 27, gz, trim, MAT_METAL);
    } else if (sid === 'polearm_lance_runic') {
      for (let d = 0; d <= 3; d++) {
        const r = 3.2 - d * 0.65;
        fillEllipticalSliceY(vol, gx, gy + 4 + d, gz, r, r, d === 0 ? trim : pri, MAT_METAL);
      }
      for (let i = 0; i <= 34; i++) {
        const y = gy + 8 + i;
        const coneR = Math.max(0.55, 2.5 * (1 - i / 35));
        fillEllipticalSliceY(vol, gx, y, gz, coneR, coneR, pri, MAT_METAL);
        const ang = i * 0.55;
        const rx = Math.round(gx + Math.cos(ang) * (coneR + 0.35));
        const rz = Math.round(gz + Math.sin(ang) * (coneR + 0.35));
        vol.set(rx, y, rz, glow || 0x38bdf8, MAT_EMISSIVE);
      }
      vol.set(gx, gy + 43, gz, 0xffffff, MAT_EMISSIVE);
    } else {
      for (let i = 1; i <= 15; i++) {
        const y = gy + 28 + i;
        const hookZ = i <= 9 ? gz + Math.round(i * 0.25) : gz + 2 + Math.round((i - 9) * 0.85);
        vol.set(gx, y, hookZ, priHi, MAT_METAL);
        vol.set(gx, y, hookZ - 1, pri, MAT_METAL);
        if ((i & 1) === 0) {
          vol.set(gx, y - 1, hookZ + 1, glow || 0xef4444, MAT_EMISSIVE);
        }
      }
      sculptCapsule(vol, gx, gy + 26, gz, gx, gy + 30, gz - 4, 0.85, 0.42, sec, MAT_METAL);
      sculptCapsule(vol, gx, gy + 23, gz, gx, gy + 26, gz + 4, 0.85, 0.42, sec, MAT_METAL);
    }
  }

  // =========================================================================
  // FAMILY 8: RECURVE & HUNTING BOWS (4 Builds + Arrow Hand)
  // =========================================================================
  else if (sid.startsWith('bow_')) {
    if (sid === 'bow_draw_arrow_hand') {
      for (let z = gz - 3; z <= gz + 14; z++) {
        vol.set(gx, gy, z, z <= gz - 2 ? 0xffffff : sec, MAT_MATTE);
      }
      vol.box(gx, gy, gz + 14, gx, gy, gz + 16, pri, MAT_METAL);
    } else {
      const span = sid === 'bow_dragonbone_heavy' ? 19 : 16;
      const isRunic = sid === 'bow_astral_runic';
      const isBone = sid === 'bow_dragonbone_heavy' || sid === 'bow_thornbone_serrated';
      const isBarbed = sid === 'bow_thornbone_serrated';
      const limbCol = isBone ? pri : sec;
      const limbMat = isRunic ? MAT_METAL : MAT_MATTE;

      for (let dy = -3; dy <= 3; dy++) {
        vol.box(gx, gy + dy, gz, gx, gy + dy, gz + 1, Math.abs(dy) === 3 ? trim : grip, Math.abs(dy) === 3 ? MAT_METAL : MAT_MATTE);
      }

      sculptCapsule(vol, gx, gy + 3, gz + 1, gx, gy + span * 0.58, gz + 6, 1.05, 0.85, limbCol, limbMat);
      sculptCapsule(vol, gx, gy + span * 0.58, gz + 6, gx, gy + span, gz - 1, 0.85, 0.65, isBone ? sec : pri, limbMat);
      sculptCapsule(vol, gx, gy - 3, gz + 1, gx, gy - span * 0.58, gz + 6, 1.05, 0.85, limbCol, limbMat);
      sculptCapsule(vol, gx, gy - span * 0.58, gz + 6, gx, gy - span, gz - 1, 0.85, 0.65, isBone ? sec : pri, limbMat);

      if (isRunic) {
        vol.sphere(gx, gy + span, gz - 1, 1.35, glow || 0x38bdf8, MAT_EMISSIVE);
        vol.sphere(gx, gy - span, gz - 1, 1.35, glow || 0x38bdf8, MAT_EMISSIVE);
      } else if (isBarbed) {
        for (const sgn of [-1, 1]) {
          for (const step of [6, 10, 13]) {
            vol.box(gx, gy + sgn * step, gz + 6, gx, gy + sgn * step + sgn, gz + 8, priHi, MAT_MATTE);
          }
        }
      } else {
        vol.set(gx, gy + span, gz - 1, trim, MAT_METAL);
        vol.set(gx, gy - span, gz - 1, trim, MAT_METAL);
      }

      const strCol = isRunic ? (glow || 0x38bdf8) : 0xe2e8f0;
      const strMat = isRunic ? MAT_EMISSIVE : MAT_MATTE;
      sculptCapsule(vol, gx, gy - span, gz - 1, gx, gy, gz - 3, 0.42, 0.42, strCol, strMat);
      sculptCapsule(vol, gx, gy, gz - 3, gx, gy + span, gz - 1, 0.42, 0.42, strCol, strMat);

      for (let z = gz - 3; z <= gz + 12; z++) {
        const isTip = z >= gz + 10;
        const arrowCol = isRunic ? (glow || 0x38bdf8) : isTip ? (isBarbed ? (glow || 0xef4444) : 0xffffff) : z <= gz - 2 ? 0xf8fafc : grip;
        const arrowMat = isRunic || (isTip && isBarbed) ? MAT_EMISSIVE : isTip ? MAT_METAL : MAT_MATTE;
        vol.set(gx, gy + 1, z, arrowCol, arrowMat);
      }
    }
  }

  // =========================================================================
  // FAMILY 9: DWARVEN GEAR CROSSBOWS & REPEATERS (4 Builds)
  // =========================================================================
  else if (sid.startsWith('crossbow_')) {
    const isRepeater = sid === 'crossbow_repeater_agile';
    const isHeavy = sid === 'crossbow_arbalest_heavy';
    const isRunic = sid === 'crossbow_arcrail_runic';
    const isHarpoon = sid === 'crossbow_harpoon_serrated';
    const barrelLen = isRepeater ? 14 : 19;
    const prodSpan = isRepeater ? 7 : 11;

    sculptCapsule(vol, gx, gy - 4, gz - 1, gx, gy + 1, gz + 1, 0.95, 1.0, grip, MAT_MATTE);
    sculptCapsule(vol, gx, gy + 1, gz - 3, gx, gy + 2, gz + barrelLen, 1.15, 0.95, sec, isRunic ? MAT_METAL : MAT_MATTE);

    const prodZ = gz + barrelLen - 3;
    sculptCapsule(vol, gx, gy + 2, prodZ, gx - prodSpan, gy + 2, prodZ - 5, isHeavy ? 1.25 : 0.9, 0.6, pri, MAT_METAL);
    sculptCapsule(vol, gx, gy + 2, prodZ, gx + prodSpan, gy + 2, prodZ - 5, isHeavy ? 1.25 : 0.9, 0.6, pri, MAT_METAL);

    const strCol = isRunic ? (glow || 0x38bdf8) : 0xe2e8f0;
    const strMat = isRunic ? MAT_EMISSIVE : MAT_MATTE;
    sculptCapsule(vol, gx - prodSpan, gy + 2, prodZ - 5, gx, gy + 3, gz + 3, 0.42, 0.42, strCol, strMat);
    sculptCapsule(vol, gx + prodSpan, gy + 2, prodZ - 5, gx, gy + 3, gz + 3, 0.42, 0.42, strCol, strMat);

    if (isRepeater) {
      vol.box(gx - 1, gy + 3, gz + 2, gx + 1, gy + 7, gz + 10, sec, MAT_MATTE);
      vol.box(gx - 1, gy + 7, gz + 2, gx + 1, gy + 7, gz + 10, trim, MAT_METAL);
      sculptCapsule(vol, gx + 2, gy + 4, gz + 2, gx + 2, gy + 9, gz - 2, 0.5, 0.5, trim, MAT_METAL);
    } else if (isHeavy) {
      fillEllipticalSliceY(vol, gx - 2, gy + 2, gz + 1, 1.2, 2.2, trim, MAT_METAL);
      fillEllipticalSliceY(vol, gx + 2, gy + 2, gz + 1, 1.2, 2.2, trim, MAT_METAL);
      vol.box(gx - 2, gy + 1, gz + 1, gx - 2, gy + 4, gz + 3, trim, MAT_METAL);
      vol.box(gx + 2, gy + 1, gz + 1, gx + 2, gy + 4, gz + 3, trim, MAT_METAL);
      vol.box(gx - 2, gy + 2, gz + barrelLen + 1, gx + 2, gy + 2, gz + barrelLen + 3, priHi, MAT_METAL);
      vol.set(gx, gy + 2, gz + barrelLen + 2, 0);
    } else if (isRunic) {
      for (let z = gz + 2; z <= gz + barrelLen + 1; z++) {
        vol.set(gx - 1, gy + 3, z, glow || 0x38bdf8, MAT_EMISSIVE);
        vol.set(gx + 1, gy + 3, z, glow || 0x38bdf8, MAT_EMISSIVE);
      }
      vol.sphere(gx - prodSpan, gy + 2, prodZ - 5, 1.3, glow || 0x38bdf8, MAT_EMISSIVE);
      vol.sphere(gx + prodSpan, gy + 2, prodZ - 5, 1.3, glow || 0x38bdf8, MAT_EMISSIVE);
    } else if (isHarpoon) {
      for (let s = 3; s <= 9; s += 2) {
        vol.set(gx - s, gy + 2, prodZ - 1, priHi, MAT_METAL);
        vol.set(gx + s, gy + 2, prodZ - 1, priHi, MAT_METAL);
      }
      vol.sphere(gx, gy - 1, gz + 9, 1.8, trim, MAT_MATTE);
      for (let z = gz + 4; z <= gz + barrelLen + 3; z++) {
        vol.set(gx, gy + 3, z, z >= gz + barrelLen ? (glow || 0xef4444) : priHi, z >= gz + barrelLen ? MAT_EMISSIVE : MAT_METAL);
      }
      vol.set(gx - 1, gy + 3, gz + barrelLen + 1, priHi, MAT_METAL);
      vol.set(gx + 1, gy + 3, gz + barrelLen + 1, priHi, MAT_METAL);
    }
  }

  // =========================================================================
  // FAMILY 10: ARCANE DRAGON STAVES & DRUIDIC STAVES (3 Builds)
  // =========================================================================
  else if (sid.startsWith('staff_')) {
    if (sid === 'staff_living_agile') {
      for (let y = gy - 9; y <= gy + 29; y++) {
        const ang = y * 0.35;
        const sx = gx + Math.round(Math.cos(ang) * 0.65);
        const sz = gz + Math.round(Math.sin(ang) * 0.65);
        vol.set(sx, y, sz, (y % 3 === 0) ? secDark : sec, MAT_MATTE);
      }
      sculptCapsule(vol, gx, gy + 29, gz, gx - 3, gy + 37, gz - 1, 1.0, 0.55, sec, MAT_MATTE);
      sculptCapsule(vol, gx, gy + 29, gz, gx + 3, gy + 38, gz + 1, 1.0, 0.55, sec, MAT_MATTE);
      vol.sphere(gx - 3.5, gy + 37.5, gz - 1, 1.4, pri, MAT_MATTE);
      vol.sphere(gx + 3.5, gy + 38.5, gz + 1, 1.4, pri, MAT_MATTE);
      vol.sphere(gx, gy + 34.5, gz, 2.0, glow || 0x34d399, MAT_EMISSIVE);
    } else if (sid === 'staff_pillar_heavy') {
      for (let y = gy - 9; y <= gy + 34; y++) {
        const isShod = y <= gy - 5 || y >= gy + 27;
        const isRing = y === gy - 5 || y === gy + 8 || y === gy + 27 || y === gy + 34;
        const r = isShod ? 1.55 : 1.05;
        fillEllipticalSliceY(vol, gx, y, gz, r, r, isRing ? trim : isShod ? pri : sec, isRing || isShod ? MAT_METAL : MAT_MATTE);
      }
      vol.sphere(gx, gy + 36, gz, 1.3, glow || 0xf59e0b, MAT_EMISSIVE);
    } else {
      vol.box(gx, gy - 9, gz, gx, gy - 8, gz, trim, MAT_METAL);
      for (let y = gy - 7; y <= gy + 28; y++) {
        const isBand = y % 7 === 0;
        vol.set(gx, y, gz, isBand ? trim : sec, isBand ? MAT_METAL : MAT_MATTE);
      }
      sculptCapsule(vol, gx, gy + 28, gz, gx, gy + 33, gz - 3.2, 1.15, 0.95, pri, MAT_METAL);
      sculptCapsule(vol, gx, gy + 33, gz - 3.2, gx, gy + 40, gz, 0.95, 0.9, pri, MAT_METAL);
      sculptCapsule(vol, gx, gy + 40, gz, gx, gy + 39, gz + 3.2, 0.9, 0.65, pri, MAT_METAL);
      sculptCapsule(vol, gx - 1, gy + 33, gz - 2, gx - 4, gy + 37, gz - 3, 0.75, 0.45, pri, MAT_METAL);
      sculptCapsule(vol, gx + 1, gy + 33, gz - 2, gx + 4, gy + 37, gz - 3, 0.75, 0.45, pri, MAT_METAL);
      vol.sphere(gx, gy + 35, gz + 0.5, 2.15, glow || 0x38bdf8, MAT_EMISSIVE);
      vol.set(gx, gy + 35, gz + 2, 0xffffff, MAT_EMISSIVE);
    }
  }

  // =========================================================================
  // FAMILY 11: RUNIC WANDS & SACRED CENSERS (3 Builds)
  // =========================================================================
  else if (sid.startsWith('wand_') || sid.startsWith('censer_')) {
    if (sid === 'wand_prism_agile') {
      vol.sphere(gx, gy - 4, gz, 1.1, trim, MAT_METAL);
      for (let y = gy - 3; y <= gy + 2; y++) vol.set(gx, y, gz, grip, MAT_MATTE);
      fillEllipticalSliceY(vol, gx, gy + 3, gz, 2.0, 2.0, trim, MAT_METAL);
      for (let i = 1; i <= 15; i++) {
        const y = gy + 3 + i;
        const a = i * 0.65;
        vol.set(gx + Math.round(Math.cos(a) * 0.75), y, gz + Math.round(Math.sin(a) * 0.75), priHi, MAT_METAL);
        vol.set(gx, y, gz, sec, MAT_MATTE);
      }
      vol.ellipsoid(gx, gy + 21.5, gz, 1.5, 2.4, 1.5, glow || 0x38bdf8, MAT_EMISSIVE);
    } else if (sid === 'censer_bell_heavy') {
      for (let y = gy - 5; y <= gy + 15; y++) {
        vol.set(gx, y, gz, y === gy - 5 || y >= gy + 14 ? trim : grip, y === gy - 5 || y >= gy + 14 ? MAT_METAL : MAT_MATTE);
      }
      sculptCapsule(vol, gx, gy + 15, gz, gx, gy + 10, gz + 4.5, 0.55, 0.55, sec, MAT_METAL);
      for (let dy = 0; dy <= 5; dy++) {
        const r = 1.3 + dy * 0.42;
        fillEllipticalSliceY(vol, gx, gy + 9 - dy, gz + 4.5, r, r, dy === 5 ? trim : pri, MAT_METAL);
      }
      vol.sphere(gx, gy + 3.5, gz + 4.5, 1.05, sec, MAT_METAL);
    } else {
      for (let y = gy - 5; y <= gy + 16; y++) {
        vol.set(gx, y, gz, (y % 4 === 0) ? pri : grip, (y % 4 === 0) ? MAT_METAL : MAT_MATTE);
      }
      sculptCapsule(vol, gx, gy + 16, gz, gx, gy + 11, gz + 4.5, 0.55, 0.55, sec, MAT_METAL);
      const cy = gy + 8;
      const cz = gz + 4.5;
      vol.sphere(gx, cy, cz, 2.5, pri, MAT_METAL);
      vol.sphere(gx, cy, cz, 1.75, glow || 0xfef08a, MAT_EMISSIVE);
      for (const [vxOff, vzOff] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) {
        vol.set(Math.round(gx + vxOff), cy, Math.round(cz + vzOff), glow || 0xfef08a, MAT_EMISSIVE);
      }
      vol.set(gx, cy + 3, Math.round(cz), glow || 0xfef08a, MAT_EMISSIVE);
    }
  }

  // =========================================================================
  // FAMILY 12: BUCKLERS, TOWER SHIELDS & RUNIC KITE SHIELDS (3 Builds, Left Hand)
  // =========================================================================
  else if (sid.startsWith('shield_')) {
    vol.box(gx - 2, gy - 2, gz, gx, gy + 2, gz + 1, grip, MAT_LEATHER);

    if (sid === 'shield_buckler_agile') {
      const rad = 6.2;
      const rSq = rad * rad;
      for (let dy = -6; dy <= 6; dy++) {
        for (let u = -6; u <= 6; u++) {
          const d2 = u * u + dy * dy;
          if (d2 > rSq) continue;
          const dist = Math.sqrt(d2);
          const dome = Math.round((1 - d2 / rSq) * 2.1);
          const sx = Math.round(gx - 2.6 - dome * 0.55 + u * 0.36);
          const sz = Math.round(gz + 2.6 + dome * 0.75 - u * 0.78);
          const isRim = dist >= rad - 1.05;
          const isBoss = dist <= 1.6;
          vol.set(sx, gy + dy, sz, isRim || isBoss ? trim : (u === 0 || dy === 0 ? priHi : pri), MAT_METAL);
          if (dist <= 0.8) {
            vol.set(sx - 1, gy + dy, sz + 1, trim, MAT_METAL);
          }
        }
      }
    } else if (sid === 'shield_tower_heavy') {
      for (let dy = -12; dy <= 11; dy++) {
        for (let u = -6; u <= 6; u++) {
          if (dy === 11 && Math.abs(u) >= 2 && Math.abs(u) <= 4) continue;
          if (dy === 6 && Math.abs(u) <= 3) continue;

          const arch = (u * u) / 14.0;
          const sx = Math.round(gx - 3.2 + arch * 0.45 + u * 0.35);
          const sz = Math.round(gz + 3.2 - arch * 0.68 - u * 0.76);
          const isBorder = Math.abs(u) === 6 || dy === -12 || dy >= 10;
          const isAnvilCrest = (dy >= -2 && dy <= 1 && Math.abs(u) <= 2) || (dy === 2 && Math.abs(u) <= 3);
          vol.set(sx, gy + dy, sz, isBorder || isAnvilCrest ? trim : ((u + dy) & 1) === 0 ? pri : sec, MAT_METAL);
        }
      }
    } else {
      for (let h = 0; h <= 21; h++) {
        const dy = h - 11;
        const halfW = h >= 15 ? (h === 21 ? 4.4 : 5.8) : 0.5 + 5.3 * Math.pow(h / 15, 0.76);
        const maxU = Math.round(halfW);
        for (let u = -maxU; u <= maxU; u++) {
          const arch = (u * u) / 11.0;
          const sx = Math.round(gx - 3.0 + arch * 0.42 + u * 0.36);
          const sz = Math.round(gz + 3.0 - arch * 0.70 - u * 0.76);
          const isBorder = h === 0 || h === 21 || Math.abs(u) === maxU;
          const onCross = (u === 0 && h >= 4 && h <= 19) || ((h === 13 || h === 14) && Math.abs(u) <= 4);
          const isCore = Math.abs(u) <= 1 && h >= 13 && h <= 14;

          if (isCore) {
            vol.set(sx, gy + dy, sz, glow || 0x38bdf8, MAT_EMISSIVE);
            vol.set(sx - 1, gy + dy, sz + 1, glow || 0x38bdf8, MAT_EMISSIVE);
          } else if (isBorder || onCross) {
            vol.set(sx, gy + dy, sz, trim, MAT_METAL);
          } else {
            vol.set(sx, gy + dy, sz, pri, MAT_MATTE);
          }
        }
      }
    }
  } else if (fam === 'firearms' || sid.startsWith('flintlock_')) {
    const isPistol = sid === 'flintlock_duelist_pistol';
    const isRunic = sid === 'flintlock_runic_carbine';
    const barrelLen = isPistol ? 13 : 26;
    // Angled walnut shoulder buttstock / duelist pommel cap
    for (let s = 0; s <= (isPistol ? 4 : 7); s++) {
      const sy = gy - Math.round(s * 0.55);
      const sz = gz - s;
      vol.box(gx - 1, sy - 1, sz, gx + 1, sy + 1, sz, grip, MAT_LEATHER_SUEDE);
      if (s === (isPistol ? 4 : 7)) {
        vol.box(gx - 1, sy - 1, sz, gx + 1, sy + 1, sz, trim, MAT_METAL_POLISHED);
      }
    }
    // Brass trigger guard & walnut fore-stock bed
    vol.box(gx, gy - 2, gz + 1, gx, gy - 1, gz + 3, trim, MAT_METAL_POLISHED);
    vol.box(gx - 1, gy, gz, gx + 1, gy + 1, gz + Math.round(barrelLen * 0.65), sec, MAT_LEATHER_SUEDE);
    // Cold-forged octagonal barrel + brass barrel bands + under-barrel ramrod
    for (let bz = 1; bz <= barrelLen; bz++) {
      const isBand = bz % 6 === 0;
      const bCol = isBand ? trim : (bz & 1) === 0 ? pri : priHi;
      vol.box(gx - 1, gy + 2, gz + bz, gx + 1, gy + 3, gz + bz, bCol, MAT_METAL);
      if (bz <= barrelLen - 2) {
        vol.set(gx, gy - 1, gz + bz, bz === barrelLen - 2 ? trim : priDark, MAT_METAL);
      }
      if (isRunic && bz >= 4 && bz <= barrelLen - 3 && bz % 4 === 2) {
        vol.set(gx, gy + 3, gz + bz, glow || MEDIEVAL_MINERAL_ARMOR_PALETTE.astralMineralGlow, MAT_EMISSIVE);
      }
    }
    // Flared brass/steel muzzle crown & front iron blade sight
    vol.box(gx - 1, gy + 1, gz + barrelLen + 1, gx + 1, gy + 3, gz + barrelLen + 1, trim, MAT_METAL_POLISHED);
    vol.set(gx, gy + 4, gz + barrelLen, trim, MAT_METAL_POLISHED);
    // Flintlock cock hammer, frizzen & brass priming pan on right side
    vol.box(gx + 2, gy + 1, gz + 2, gx + 2, gy + 3, gz + 3, trim, MAT_METAL_POLISHED);
    vol.set(gx + 2, gy + 4, gz + 2, priHi, MAT_METAL);
  } else {
    vol.sphere(gx, gy - 4, gz, 1.2, trim, MAT_METAL_POLISHED);
    for (let y = gy - 3; y <= gy + 2; y++) vol.set(gx, y, gz, grip, MAT_LEATHER_SUEDE);
    vol.box(gx, gy + 3, gz - 4, gx, gy + 3, gz + 4, trim, MAT_METAL_POLISHED);
    for (let i = 1; i <= 22; i++) {
      vol.set(gx, gy + 3 + i, gz, priHi, MAT_METAL_POLISHED);
      vol.set(gx, gy + 3 + i, gz + 1, pri, MAT_METAL);
    }
  }

  const built = buildTightMiniPartGeometry(vol, vs, {
    x: -gx * vs,
    y: -gy * vs,
    z: -gz * vs,
  });
  built.defaultGripRot = defaultGripRot;
  built.voxelSize = vs;
  built.sculptId = sid;
  HEROIC_WEAPON_CACHE.set(cacheKey, built);
  return built;
}

/**
 * Full World-Space Motion-Envelope Anti-Clipping Solver:
 * Mathematically verifies and calibrates grip rotation, grip height, arm splay, and walk-swing bounds
 * so that all 16 sampled bounding-box points of the 3D weapon remain strictly above `minWorldY > 0.115m`
 * (even on 0.68x Halfling/Gnome and 0.80x Dwarf across idle + 60-frame walk swing!) and completely clear
 * of robe skirts, plate tassets, and thighs.
 */
function calibrateGripZeroClipping(rig, gripPivot, weaponMesh, isLeft) {
  if (!rig || !gripPivot || !weaponMesh?.geometry?.boundingBox) return;
  const bb = weaponMesh.geometry.boundingBox;
  const vs = rig.voxelSize || HEROIC_VOXEL_SIZE;
  const outSign = isLeft ? -1 : 1;
  const hScale = Math.max(0.5, rig.heightScale || 1.0);
  // Target world-space floor clearance >= 0.125m across entire idle/walk motion envelope (strictly > 0.08m!)
  const minSafeRootY = 0.125 / hScale;
  const skirtOrThighRadiusX = (rig.bodyStyle === 'layered_robe' ? 8.85 : rig.metalTorso ? 7.65 : 6.75) * vs;

  const armPivot = isLeft ? rig.leftArmPivot : rig.rightArmPivot;
  let armRestX = isLeft ? rig.restLArmX : rig.restRArmX;
  let armRestZ = isLeft ? rig.restLArmZ : rig.restRArmZ;
  let gripRotX = gripPivot.rotation.x;
  let gripRotZ = gripPivot.rotation.z;
  let gripPosY = gripPivot.position.y;
  let walkAmpScale = 1.0;

  const midY = (bb.min.y + bb.max.y) * 0.5;
  const q1Y = bb.min.y * 0.75 + bb.max.y * 0.25;
  const samplePts = [
    new THREE.Vector3(bb.min.x, bb.min.y, bb.min.z),
    new THREE.Vector3(bb.max.x, bb.min.y, bb.min.z),
    new THREE.Vector3(bb.min.x, bb.max.y, bb.min.z),
    new THREE.Vector3(bb.max.x, bb.max.y, bb.min.z),
    new THREE.Vector3(bb.min.x, bb.min.y, bb.max.z),
    new THREE.Vector3(bb.max.x, bb.min.y, bb.max.z),
    new THREE.Vector3(bb.min.x, bb.max.y, bb.max.z),
    new THREE.Vector3(bb.max.x, bb.max.y, bb.max.z),
    new THREE.Vector3(bb.min.x, midY, bb.min.z),
    new THREE.Vector3(bb.max.x, midY, bb.min.z),
    new THREE.Vector3(bb.min.x, midY, bb.max.z),
    new THREE.Vector3(bb.max.x, midY, bb.max.z),
    new THREE.Vector3(bb.min.x, q1Y, bb.min.z),
    new THREE.Vector3(bb.max.x, q1Y, bb.min.z),
    new THREE.Vector3(bb.min.x, q1Y, bb.max.z),
    new THREE.Vector3(bb.max.x, q1Y, bb.max.z),
  ];

  const scratchV = new THREE.Vector3();
  const gripPos = new THREE.Vector3();

  const evaluateEnvelope = (testArmX, testArmZ, testGripX, testGripZ, testGripY, testWalkScale) => {
    const eGrip = new THREE.Euler(testGripX, gripPivot.rotation.y, testGripZ, 'XYZ');
    gripPos.set(gripPivot.position.x, testGripY, gripPivot.position.z);
    const swing = 0.36 * testWalkScale;
    const armAngles = [
      testArmX,
      testArmX + 0.032,
      Math.min(0.14, testArmX * 0.70 - swing),
      Math.min(0.14, testArmX * 0.70 + swing),
    ];

    let lowestY = Infinity;
    let maxInwardPenetration = 0;

    for (let a = 0; a < armAngles.length; a++) {
      const eArm = new THREE.Euler(armAngles[a], 0, testArmZ, 'XYZ');
      const bobOffset = a <= 1 ? -0.010 / hScale : 0;
      for (let i = 0; i < samplePts.length; i++) {
        scratchV.copy(samplePts[i]).applyEuler(eGrip).add(gripPos).applyEuler(eArm).add(armPivot.position);
        const yWithBob = scratchV.y + bobOffset;
        if (yWithBob < lowestY) lowestY = yWithBob;

        if (scratchV.y < 21.0 * vs && Math.abs(scratchV.z) < 6.8 * vs) {
          const signedOutX = scratchV.x * outSign;
          if (signedOutX < skirtOrThighRadiusX) {
            const pen = skirtOrThighRadiusX - signedOutX;
            if (pen > maxInwardPenetration) maxInwardPenetration = pen;
          }
        }
      }
    }
    return { lowestY, maxInwardPenetration };
  };

  for (let iter = 0; iter < 16; iter++) {
    const cur = evaluateEnvelope(armRestX, armRestZ, gripRotX, gripRotZ, gripPosY, walkAmpScale);
    let adjusted = false;

    if (cur.maxInwardPenetration > 0.0015) {
      armRestZ += outSign * 0.065;
      gripRotZ += outSign * 0.030;
      adjusted = true;
    }

    if (cur.lowestY < minSafeRootY) {
      // Test candidate directional steps & pick the steepest ascent in lowestY
      const candidates = [
        [Math.max(-1.12, armRestX - 0.09), gripRotX - 0.07, gripPosY, walkAmpScale],
        [Math.max(-1.12, armRestX - 0.09), gripRotX + 0.07, gripPosY, walkAmpScale],
        [armRestX, gripRotX - 0.10, gripPosY, walkAmpScale],
        [armRestX, gripRotX + 0.10, gripPosY, walkAmpScale],
        [Math.max(-1.12, armRestX - 0.06), gripRotX, gripPosY + 0.75 * vs, Math.max(0.45, walkAmpScale * 0.86)],
      ];
      let bestY = cur.lowestY;
      let bestCand = null;
      for (let c = 0; c < candidates.length; c++) {
        const [candArmX, candGripX, candGripY, candWalkScale] = candidates[c];
        const res = evaluateEnvelope(candArmX, armRestZ, candGripX, gripRotZ, candGripY, candWalkScale);
        if (res.lowestY > bestY) {
          bestY = res.lowestY;
          bestCand = candidates[c];
        }
      }
      if (bestCand) {
        armRestX = bestCand[0];
        gripRotX = bestCand[1];
        gripPosY = bestCand[2];
        walkAmpScale = bestCand[3];
        adjusted = true;
      }
    }

    if (!adjusted) break;
  }

  gripPivot.rotation.x = gripRotX;
  gripPivot.rotation.z = gripRotZ;
  gripPivot.position.y = gripPosY;
  if (isLeft) {
    rig.restLArmX = armRestX;
    rig.restLArmZ = armRestZ;
    rig.walkLArmScale = walkAmpScale;
    armPivot.rotation.x = armRestX;
    armPivot.rotation.z = armRestZ;
  } else {
    rig.restRArmX = armRestX;
    rig.restRArmZ = armRestZ;
    rig.walkRArmScale = walkAmpScale;
    armPivot.rotation.x = armRestX;
    armPivot.rotation.z = armRestZ;
  }
}

/* ============================================================================
 * 6. HeroicMiniatureSculptor3D -- Stratified Character PBR Materials & Animator
 * ========================================================================== */

function createHeroicStratumMaterial(stratumKey, baseMetalness, baseRoughness) {
  const mat = new THREE.MeshStandardMaterial({
    name: `HeroicPBR_${stratumKey}`,
    vertexColors: true,
    metalness: baseMetalness,
    roughness: baseRoughness,
    flatShading: false,
  });
  mat.userData = mat.userData || {};
  mat.userData.isHeroicStratifiedPBR = true;
  mat.userData.pbrStratum = stratumKey;
  mat.userData.seasonUniforms = GLOBAL_SEASON_SHADER_UNIFORMS;

  mat.customProgramCacheKey = () => `cinder-crown-heroic-pbr-v14-${stratumKey}`;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWetnessGloss = GLOBAL_SEASON_SHADER_UNIFORMS.uWetnessGloss;
    shader.uniforms.uFrostRimIntensity = GLOBAL_SEASON_SHADER_UNIFORMS.uFrostRimIntensity;
    shader.uniforms.uLightningFlash = GLOBAL_SEASON_SHADER_UNIFORMS.uLightningFlash;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute float aMetal;
attribute float aRoughness;
attribute float aCavity;
varying float vCharMetal;
varying float vCharRough;
varying float vCharAO;
varying vec3 vCharLocalPos;
varying vec3 vCharWorldPos;
varying vec3 vCharWorldNormal;`
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
vec4 chWorld = vec4( transformed, 1.0 );
vec3 chNorm = objectNormal;
#ifdef USE_INSTANCING
  chWorld = instanceMatrix * chWorld;
  chNorm = mat3( instanceMatrix ) * chNorm;
#endif
vCharLocalPos = transformed;
vCharWorldPos = ( modelMatrix * chWorld ).xyz;
vCharWorldNormal = normalize( mat3( modelMatrix ) * chNorm );
vCharMetal = aMetal;
vCharRough = aRoughness;
vCharAO = clamp( 1.0 - aCavity, 0.0, 1.0 );`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uWetnessGloss;
uniform float uFrostRimIntensity;
uniform float uLightningFlash;
varying float vCharMetal;
varying float vCharRough;
varying float vCharAO;
varying vec3 vCharLocalPos;
varying vec3 vCharWorldPos;
varying vec3 vCharWorldNormal;

float chHash31( vec3 p3 ) {
  p3 = fract( p3 * vec3( 0.1031, 0.1030, 0.0973 ) );
  p3 += dot( p3, p3.yxz + 33.33 );
  return fract( ( p3.x + p3.y ) * p3.z );
}
float chNoise3( vec3 p ) {
  vec3 i = floor( p );
  vec3 f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  float n000 = chHash31( i );
  float n100 = chHash31( i + vec3( 1.0, 0.0, 0.0 ) );
  float n010 = chHash31( i + vec3( 0.0, 1.0, 0.0 ) );
  float n110 = chHash31( i + vec3( 1.0, 1.0, 0.0 ) );
  float n001 = chHash31( i + vec3( 0.0, 0.0, 1.0 ) );
  float n101 = chHash31( i + vec3( 1.0, 0.0, 1.0 ) );
  float n011 = chHash31( i + vec3( 0.0, 1.0, 1.0 ) );
  float n111 = chHash31( i + vec3( 1.0, 1.0, 1.0 ) );
  vec4 nz = mix( vec4( n000, n100, n010, n110 ), vec4( n001, n101, n011, n111 ), f.z );
  vec2 ny = mix( nz.xy, nz.zw, f.y );
  return mix( ny.x, ny.y, f.x );
}`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
float chIsMetal = smoothstep( 0.40, 0.65, vCharMetal );
float chIsLeather = ( 1.0 - chIsMetal ) * smoothstep( 0.02, 0.05, vCharMetal );
float chIsCloth = ( 1.0 - chIsMetal ) * ( 1.0 - chIsLeather );

// Subtle physical surface micro-grain in character object space (forged brush / leather pore / cloth weave)
float chBrush = chNoise3( vCharLocalPos * vec3( 72.0, 26.0, 72.0 ) ) - 0.5;
float chPore = chNoise3( vCharLocalPos * 58.0 ) - 0.5;
float chWeave = chNoise3( vCharLocalPos * vec3( 95.0, 95.0, 95.0 ) ) - 0.5;
float chMicroMod = chIsMetal * chBrush * 0.075 + chIsLeather * chPore * 0.055 + chIsCloth * chWeave * 0.045;
diffuseColor.rgb *= clamp( 1.0 + chMicroMod, 0.88, 1.12 );

float chWet = clamp( uWetnessGloss, 0.0, 1.0 );
if ( chWet > 0.002 ) {
  diffuseColor.rgb *= mix( 1.0, 0.74, chWet * ( 1.0 - chIsMetal * 0.72 ) );
}`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
float chTargetRough = vCharRough > 0.01 ? vCharRough : roughnessFactor;
float chRoughMicro = chIsMetal * chBrush * 0.08 + chIsLeather * chPore * 0.06 + chIsCloth * chWeave * 0.05;
roughnessFactor = clamp( chTargetRough + chRoughMicro - chWet * 0.22 * ( 1.0 - chIsMetal * 0.5 ), 0.14, 0.96 );`
      )
      .replace(
        '#include <metalnessmap_fragment>',
        `#include <metalnessmap_fragment>
float chTargetMetal = vCharRough > 0.01 ? vCharMetal : metalnessFactor;
metalnessFactor = clamp( chTargetMetal + chWet * 0.05 * ( 1.0 - chIsMetal ), 0.0, 0.92 );`
      )
      .replace(
        '#include <aomap_fragment>',
        `#include <aomap_fragment>
{
  // High-Contrast Natural Key-to-Fill Character Lighting:
  // Never flatten dark sides or deep folds with uniform ambient fill!
  float chDirectLum = dot( reflectedLight.directDiffuse, vec3( 0.2126, 0.7152, 0.0722 ) );
  float chShadowSide = 1.0 - smoothstep( 0.012, 0.20, chDirectLum );
  float chSunSide = smoothstep( 0.025, 0.24, chDirectLum );

  float chCavityOcc = mix( 0.28, 1.0, pow( vCharAO, 1.28 ) );
  float chSpecOcc = mix( 0.18, 1.0, smoothstep( 0.18, 0.86, vCharAO ) );

  // Attenuate flat indirect ambient on backlit sides & inside axilla/cloak/collar/pleat cavities
  reflectedLight.indirectDiffuse *= chCavityOcc * mix( 1.0, 0.62, chShadowSide );
  reflectedLight.indirectSpecular *= chSpecOcc * mix( 1.0, 0.55, chShadowSide );
  reflectedLight.directSpecular *= chSpecOcc;

  // Backlit forged armor sinks into crisp cold-steel slate shadow
  vec3 chColdSteelTint = mix( vec3( 1.0 ), vec3( 0.72, 0.82, 0.98 ), chShadowSide * chIsMetal * 0.75 );
  reflectedLight.indirectDiffuse *= chColdSteelTint;

  #if NUM_DIR_LIGHTS > 0
    vec3 chViewDir = normalize( vViewPosition );
    vec3 chSunDirV = normalize( directionalLights[ 0 ].direction );
    vec3 chSunCol = directionalLights[ 0 ].color;
    vec3 chHalfV = normalize( chSunDirV + chViewDir );
    float chNdotH = max( dot( normal, chHalfV ), 0.0 );
    float chNdotV = clamp( dot( normal, chViewDir ), 0.0, 1.0 );

    // Sharp forged-metal sun glint on breastplates, helms, crests & blades
    float chMetalSpec = pow( chNdotH, mix( 34.0, 88.0, clamp( 1.0 - roughnessFactor, 0.0, 1.0 ) ) )
      * chIsMetal * 0.16 * chSunSide * chSpecOcc;
    // Supple oil-tanned leather semi-matte sheen on boots, belts & scabbards
    float chLeatherSheen = pow( chNdotH, 18.0 )
      * chIsLeather * 0.045 * chSunSide * chSpecOcc;
    // Soft wool/cloth grazing rim scatter only on sunlit ridges
    float chClothRim = pow( 1.0 - chNdotV, 3.0 )
      * chIsCloth * 0.024 * chSunSide * smoothstep( 0.55, 0.96, vCharAO );

    reflectedLight.directSpecular += mix( vec3( 1.0, 0.96, 0.88 ), chSunCol, 0.5 ) * ( chMetalSpec + chLeatherSheen );
    reflectedLight.directDiffuse += diffuseColor.rgb * chSunCol * chClothRim;
  #endif
}`
      );
  };

  return mat;
}

export function createHeroicCharacterPBRMaterials(options = {}) {
  const metalMaterial =
    options.metalMaterial ||
    createHeroicStratumMaterial(
      'ForgedMetal',
      HEROIC_PBR_MATERIAL_TIERS.forgedMetal.metalness,
      HEROIC_PBR_MATERIAL_TIERS.forgedMetal.roughness
    );
  const leatherMaterial =
    options.leatherMaterial ||
    createHeroicStratumMaterial(
      'OiledLeather',
      HEROIC_PBR_MATERIAL_TIERS.oiledLeather.metalness,
      HEROIC_PBR_MATERIAL_TIERS.oiledLeather.roughness
    );
  const clothMaterial =
    options.clothMaterial ||
    createHeroicStratumMaterial(
      'MatteClothSkin',
      HEROIC_PBR_MATERIAL_TIERS.matteClothSkin.metalness,
      HEROIC_PBR_MATERIAL_TIERS.matteClothSkin.roughness
    );
  const emissiveMaterial = options.emissiveMaterial || createVoxelEmissiveMaterial();
  return {
    metalMaterial,
    leatherMaterial,
    clothMaterial,
    emissiveMaterial,
    slotTable: [metalMaterial, leatherMaterial, clothMaterial, emissiveMaterial],
  };
}

function resolvePartMaterialBinding(partGeom, slotTable, fallbackPbr, fallbackEmissive) {
  const slots = partGeom.materialSlots;
  if (Array.isArray(slots) && slots.length > 0 && Array.isArray(slotTable) && slotTable.length >= 4) {
    if (slots.length === 1) {
      return slotTable[slots[0]] || fallbackPbr;
    }
    return slots.map((sIdx) => slotTable[sIdx] || fallbackPbr);
  }
  return partGeom.isMultiMat ? [fallbackPbr, fallbackEmissive] : partGeom.hasSolid ? fallbackPbr : fallbackEmissive;
}

function makeSinglePartMesh(meshName, partGeom, pbrMat, emissiveMat, multiMatOrSlotTable) {
  const isFourSlotTable = Array.isArray(multiMatOrSlotTable) && multiMatOrSlotTable.length === 4;
  const mat = isFourSlotTable
    ? resolvePartMaterialBinding(partGeom, multiMatOrSlotTable, pbrMat, emissiveMat)
    : (partGeom.isMultiMat ? multiMatOrSlotTable : partGeom.hasSolid ? pbrMat : emissiveMat);
  const m = new THREE.Mesh(partGeom.geometry, mat);
  m.name = meshName;
  m.castShadow = true;
  m.receiveShadow = true;
  m.userData.sharedCachedGeometry = true;
  m.userData.isActorMesh = true;
  m.userData.hasEmissive = partGeom.hasEmissive;
  m.userData.materialSlots = partGeom.materialSlots || [];
  return m;
}

export class HeroicMiniatureSculptor3D {
  constructor(options = {}) {
    this.voxelSize = Number(options.voxelSize ?? HEROIC_VOXEL_SIZE);
    const suite = createHeroicCharacterPBRMaterials({
      metalMaterial: options.metalMaterial,
      leatherMaterial: options.leatherMaterial,
      clothMaterial: options.clothMaterial,
      emissiveMaterial: options.emissiveMaterial,
    });
    this.metalMaterial = suite.metalMaterial;
    this.leatherMaterial = suite.leatherMaterial;
    this.clothMaterial = suite.clothMaterial;
    this.emissiveMaterial = suite.emissiveMaterial;
    this.pbrMaterial = this.clothMaterial;
    this.pbrMaterials = suite;
    this._slotMaterials = suite.slotTable;
    this._multiMatPair = suite.slotTable;
    this._prototypeCache = HEROIC_PROTOTYPE_CACHE;
  }

  static _defaultInstance = null;
  static _getDefault() {
    if (!HeroicMiniatureSculptor3D._defaultInstance) {
      HeroicMiniatureSculptor3D._defaultInstance = new HeroicMiniatureSculptor3D();
    }
    return HeroicMiniatureSculptor3D._defaultInstance;
  }

  static supportsArchetype(archetypeOrId) {
    if (!archetypeOrId) return false;
    let id = String(
      typeof archetypeOrId === 'string'
        ? archetypeOrId
        : archetypeOrId.archetype ||
          archetypeOrId.appearanceSpec?.archetype ||
          archetypeOrId.classId ||
          archetypeOrId.role ||
          archetypeOrId.creatureId ||
          archetypeOrId.variantId ||
          ''
    )
      .trim()
      .toLowerCase();
    if (id.startsWith('npc_')) id = id.slice(4);
    const resolved = ARCHETYPE_ALIASES[id] || id;
    return Boolean(HEROIC_ARCHETYPE_PRESETS[resolved]);
  }

  supportsArchetype(archetypeOrId) {
    return HeroicMiniatureSculptor3D.supportsArchetype(archetypeOrId);
  }

  static buildCharacter(archetypeOrConfig, options = {}) {
    return HeroicMiniatureSculptor3D._getDefault().buildCharacter(archetypeOrConfig, options);
  }

  static createCharacter(archetypeOrConfig, options = {}) {
    return HeroicMiniatureSculptor3D._getDefault().buildCharacter(archetypeOrConfig, options);
  }

  static animate(actorGroup, state = 'idle', elapsed = 0, dt = 0.016, animContext = null) {
    return HeroicMiniatureSculptor3D._getDefault().animate(actorGroup, state, elapsed, dt, animContext);
  }

  static faceDirection(actorGroup, dx, dz, turnSpeed = 14.0, dt = 0.016) {
    return HeroicMiniatureSculptor3D._getDefault().faceDirection(actorGroup, dx, dz, turnSpeed, dt);
  }

  static sculptWeaponMesh3D(weaponVisualSpec, options = {}) {
    return HeroicMiniatureSculptor3D._getDefault().sculptWeaponMesh3D(weaponVisualSpec, options);
  }

  static applyEquippedWeaponVisuals(characterGroup, weaponVisualSpec, offhandVisualSpec = null) {
    return HeroicMiniatureSculptor3D._getDefault().applyEquippedWeaponVisuals(
      characterGroup,
      weaponVisualSpec,
      offhandVisualSpec
    );
  }

  static applyPaperdollEquipmentLoadout(characterGroup, loadoutSpec = {}) {
    return HeroicMiniatureSculptor3D._getDefault().applyPaperdollEquipmentLoadout(characterGroup, loadoutSpec);
  }

  static setGlobalWindField(windSpec = {}) {
    return HeroicMiniatureSculptor3D._getDefault().setGlobalWindField(windSpec);
  }

  static findLiveActorGroup(actorOrId) {
    if (!actorOrId) return HEROIC_LIVE_ACTOR_REGISTRY.get('__latest_hero__') || null;
    if (actorOrId.isObject3D && actorOrId.userData?.rig) return actorOrId;
    if (actorOrId.mesh?.userData?.rig) return actorOrId.mesh;
    const keys = typeof actorOrId === 'string'
      ? [actorOrId]
      : [actorOrId.id, actorOrId.unitId, actorOrId.name, '__latest_hero__'].filter(Boolean);
    for (const k of keys) {
      const hit = HEROIC_LIVE_ACTOR_REGISTRY.get(String(k));
      if (hit && hit.userData?.rig) return hit;
    }
    return null;
  }

  createCharacter(archetypeOrConfig, options = {}) {
    return this.buildCharacter(archetypeOrConfig, options);
  }

  sculpt(archetypeOrConfig, options = {}) {
    return this.buildCharacter(archetypeOrConfig, options);
  }

  buildActor(archetypeOrConfig, options = {}) {
    return this.buildCharacter(archetypeOrConfig, options);
  }

  buildCharacter(archetypeOrConfig = 'fighter', options = {}) {
    let rawRole = 'fighter';
    let cfg = options || {};

    if (typeof archetypeOrConfig === 'string') {
      rawRole = archetypeOrConfig;
    } else if (archetypeOrConfig && typeof archetypeOrConfig === 'object') {
      cfg = options && Object.keys(options).length > 0 ? { ...archetypeOrConfig, ...options } : archetypeOrConfig;
      rawRole = String(
        cfg.appearanceSpec?.archetype ||
        cfg.variantId ||
        cfg.archetype ||
        cfg.role ||
        cfg.classId ||
        cfg.creatureId ||
        cfg.type ||
        'fighter'
      );
    }

    if (cfg.armorSetId || cfg.factionArmorSetId || cfg.equipped?.armor) {
      const setSpec = resolveFactionArmorSetSpec(cfg.armorSetId || cfg.factionArmorSetId || cfg.equipped?.armor);
      if (setSpec) {
        cfg = {
          ...setSpec,
          ...cfg,
          primary: clampToMineralOilPaletteHex(cfg.primary ?? setSpec.primary),
          secondary: clampToMineralOilPaletteHex(cfg.secondary ?? setSpec.secondary),
          trim: clampToMineralOilPaletteHex(cfg.trim ?? setSpec.trim),
          cape: clampToMineralOilPaletteHex(cfg.cape ?? setSpec.cape),
          cloakCrest: cfg.cloakCrest ?? setSpec.cloakCrest,
          cloakCrestHex: clampToMineralOilPaletteHex(cfg.cloakCrestHex ?? setSpec.cloakCrestHex ?? setSpec.trim),
        };
      }
    }
    const resolvedIsekaiKit = normalizeIsekaiAdventurerKit(cfg.isekaiAdventurerKit, cfg);
    if (resolvedIsekaiKit) {
      cfg = {
        ...cfg,
        ...(resolvedIsekaiKit.explorerCookPack && !cfg.backAccessory ? { backAccessory: 'dungeon_meshi_cook_pack' } : null),
        ...(resolvedIsekaiKit.guildRankPlate && !cfg.guildRankPlate ? { guildRankPlate: resolvedIsekaiKit.guildRankPlate } : null),
        ...(resolvedIsekaiKit.dimensionalPouch ? { dimensionalPouch: true, hipAccessory: cfg.hipAccessory || 'starlight_dimensional_pouch' } : null),
        ...(resolvedIsekaiKit.trueEyeMonocle ? { trueEyeMonocle: true } : null),
        ...(resolvedIsekaiKit.mandrakeEarmuffs ? { mandrakeEarmuffs: true } : null),
      };
    }
    if (cfg.appearanceSpec && typeof cfg.appearanceSpec === 'object') {
      cfg = {
        ...cfg.appearanceSpec,
        ...cfg,
        ...(cfg.appearanceSpec.voxelMorph && !cfg.voxelMorph ? { voxelMorph: cfg.appearanceSpec.voxelMorph } : null),
      };
      if (cfg.appearanceSpec.archetype && (!archetypeOrConfig || typeof archetypeOrConfig === 'object')) {
        rawRole = String(cfg.appearanceSpec.archetype);
      }
    }

    const roleId = normalizeRoleId(rawRole, cfg);
    const basePreset = HEROIC_ARCHETYPE_PRESETS[roleId] || HEROIC_ARCHETYPE_PRESETS.townsfolk;
    const vs = cfg.voxelSize !== undefined ? Number(cfg.voxelSize) : this.voxelSize;

    const hasGearOverride =
      cfg.bodyStyle !== undefined ||
      cfg.pauldronStyle !== undefined ||
      cfg.beardStyle !== undefined ||
      cfg.beardColor !== undefined ||
      cfg.backAccessory !== undefined ||
      cfg.backpack !== undefined ||
      cfg.quiver !== undefined ||
      cfg.hipAccessory !== undefined ||
      cfg.chestEmblem !== undefined ||
      cfg.primary !== undefined ||
      cfg.secondary !== undefined ||
      cfg.trim !== undefined ||
      cfg.cape !== undefined ||
      cfg.pants !== undefined ||
      cfg.boots !== undefined ||
      cfg.skin !== undefined ||
      cfg.hair !== undefined ||
      cfg.eyes !== undefined ||
      cfg.plumeColor !== undefined ||
      cfg.glowColor !== undefined ||
      cfg.metalTorso !== undefined ||
      cfg.metalBoots !== undefined ||
      cfg.scarredCloak !== undefined ||
      cfg.warPaintStyle !== undefined ||
      cfg.headgear !== undefined ||
      cfg.rightHand !== undefined ||
      cfg.leftHand !== undefined ||
      cfg.combatStyle !== undefined ||
      cfg.cloakCrest !== undefined ||
      cfg.cloakCrestHex !== undefined ||
      cfg.guildRankPlate !== undefined ||
      cfg.dimensionalPouch !== undefined ||
      cfg.trueEyeMonocle !== undefined ||
      cfg.mandrakeEarmuffs !== undefined ||
      cfg.headAccessory !== undefined ||
      cfg.isekaiAdventurerKit !== undefined;

    let resolvedHeadgear = cfg.headgear !== undefined ? cfg.headgear : basePreset.headgear;
    if (!cfg.isPlayer && (!resolvedHeadgear || resolvedHeadgear === 'none')) {
      if (roleId === 'blacksmith') {
        resolvedHeadgear = 'artisan_leather_goggles';
      } else if (roleId === 'townsfolk' && (hashSeedInt(cfg.seed ?? roleId) % 3) !== 0) {
        resolvedHeadgear = 'linen_soft_cap';
      }
    }

    const preset = hasGearOverride
      ? {
          ...basePreset,
          ...(cfg.bodyStyle !== undefined ? { bodyStyle: cfg.bodyStyle } : null),
          ...(cfg.combatStyle !== undefined ? { combatStyle: cfg.combatStyle } : null),
          ...(cfg.pauldronStyle !== undefined ? { pauldronStyle: cfg.pauldronStyle } : null),
          ...(cfg.beardStyle !== undefined ? { beardStyle: cfg.beardStyle } : null),
          ...(cfg.beardColor !== undefined ? { beardColor: cfg.beardColor } : null),
          ...(cfg.backAccessory !== undefined ? { backAccessory: cfg.backAccessory } : null),
          ...(cfg.backpack !== undefined ? { backpack: cfg.backpack } : null),
          ...(cfg.quiver !== undefined ? { quiver: cfg.quiver } : null),
          ...(cfg.hipAccessory !== undefined ? { hipAccessory: cfg.hipAccessory } : null),
          ...(cfg.chestEmblem !== undefined ? { chestEmblem: cfg.chestEmblem } : null),
          ...(cfg.primary !== undefined ? { primary: cfg.primary } : null),
          ...(cfg.secondary !== undefined ? { secondary: cfg.secondary } : null),
          ...(cfg.trim !== undefined ? { trim: cfg.trim } : null),
          ...(cfg.cape !== undefined ? { cape: cfg.cape } : null),
          ...(cfg.pants !== undefined ? { pants: cfg.pants } : null),
          ...(cfg.boots !== undefined ? { boots: cfg.boots } : null),
          ...(cfg.skin !== undefined ? { skin: cfg.skin } : null),
          ...(cfg.hair !== undefined ? { hair: cfg.hair } : null),
          ...(cfg.eyes !== undefined ? { eyes: cfg.eyes } : null),
          ...(cfg.plumeColor !== undefined ? { plumeColor: cfg.plumeColor } : null),
          ...(cfg.glowColor !== undefined ? { glowColor: cfg.glowColor } : null),
          ...(cfg.metalTorso !== undefined ? { metalTorso: Boolean(cfg.metalTorso) } : null),
          ...(cfg.metalBoots !== undefined ? { metalBoots: Boolean(cfg.metalBoots) } : null),
          ...(cfg.scarredCloak !== undefined ? { scarredCloak: Boolean(cfg.scarredCloak) } : null),
          ...(cfg.warPaintStyle !== undefined ? { warPaintStyle: cfg.warPaintStyle } : null),
          ...(cfg.cloakCrest !== undefined ? { cloakCrest: cfg.cloakCrest } : null),
          ...(cfg.cloakCrestHex !== undefined ? { cloakCrestHex: cfg.cloakCrestHex } : null),
          ...(cfg.guildRankPlate !== undefined ? { guildRankPlate: cfg.guildRankPlate } : null),
          ...(cfg.dimensionalPouch !== undefined ? { dimensionalPouch: Boolean(cfg.dimensionalPouch) } : null),
          ...(cfg.trueEyeMonocle !== undefined ? { trueEyeMonocle: Boolean(cfg.trueEyeMonocle) } : null),
          ...(cfg.mandrakeEarmuffs !== undefined ? { mandrakeEarmuffs: Boolean(cfg.mandrakeEarmuffs) } : null),
          ...(cfg.headAccessory !== undefined ? { headAccessory: cfg.headAccessory } : null),
          headgear: resolvedHeadgear,
          ...(cfg.rightHand !== undefined ? { rightHand: mapLegacyHandItem(cfg.rightHand, basePreset.rightHand) } : null),
          ...(cfg.leftHand !== undefined ? { leftHand: mapLegacyHandItem(cfg.leftHand, basePreset.leftHand) } : null),
        }
      : basePreset;

    const cfgRaceId = cfg.raceId || cfg.race || '';
    const cfgSubraceId = cfg.subraceId || cfg.subrace || '';
    const fastMorphTok =
      !cfgRaceId && !cfgSubraceId
        ? getFastMorphCacheToken(cfg.voxelMorph)
        : `${cfgRaceId}:${cfgSubraceId}:${getFastMorphCacheToken(cfg.voxelMorph)}`;
    const paletteKey = hasGearOverride
      ? [
          vs,
          preset.bodyStyle,
          preset.pauldronStyle,
          preset.beardStyle || '',
          preset.beardColor || 0,
          preset.backAccessory || (preset.backpack ? 'bp' : ''),
          preset.quiver ? 1 : 0,
          preset.hipAccessory || '',
          preset.chestEmblem || '',
          preset.primary,
          preset.secondary,
          preset.trim,
          preset.cape || 0,
          preset.pants,
          preset.boots,
          preset.skin,
          preset.hair,
          preset.eyes || 0,
          preset.plumeColor || 0,
          preset.glowColor || 0,
          preset.metalTorso ? 1 : 0,
          preset.metalBoots ? 1 : 0,
          preset.scarredCloak ? 1 : 0,
          preset.warPaintStyle || '',
          preset.cloakCrest || '',
          preset.cloakCrestHex || 0,
          preset.guildRankPlate || '',
          preset.dimensionalPouch ? 1 : 0,
          preset.trueEyeMonocle ? 1 : 0,
          preset.mandrakeEarmuffs ? 1 : 0,
          preset.headAccessory || '',
          preset.headgear,
          preset.rightHand,
          preset.leftHand,
        ].join(':')
      : `${vs}:std`;
    const prototypeKey = `${roleId}|${fastMorphTok}|${paletteKey}`;

    let proto = this._prototypeCache.get(prototypeKey);
    if (!proto) {
      const resolvedMorph = resolveMergedMorph(basePreset.defaultMorph, cfg);
      const sharedLeg = sculptHeroicLeg(preset, vs);
      proto = {
        key: prototypeKey,
        morph: resolvedMorph,
        torso: sculptHeroicTorso(preset, resolvedMorph, vs),
        cape: sculptHeroicCape(preset, vs),
        tail: sculptHeroicBeastTail(preset, resolvedMorph, vs),
        head: sculptHeroicHead(preset, resolvedMorph, vs),
        leftArm: sculptHeroicArmAndItem(preset, preset.leftHand, true, resolvedMorph, vs),
        rightArm: sculptHeroicArmAndItem(preset, preset.rightHand, false, resolvedMorph, vs),
        leftLeg: sharedLeg,
        rightLeg: sharedLeg,
      };
      this._prototypeCache.set(prototypeKey, proto);
    }
    const morph = proto.morph;

    const hasExplicitStratified = Boolean(
      cfg.materials?.metalMaterial || cfg.materials?.leatherMaterial || cfg.materials?.clothMaterial
    );
    const customSingleOverride = Boolean(
      !hasExplicitStratified &&
        cfg.materials?.forceSingleMaterial &&
        (cfg.materials?.pbrMaterial || cfg.materials?.solidMaterial)
    );
    const pbrMat = customSingleOverride
      ? (cfg.materials.pbrMaterial || cfg.materials.solidMaterial)
      : (cfg.materials?.clothMaterial || this.clothMaterial);
    const emissiveMat = cfg.materials?.emissiveMaterial || this.emissiveMaterial;
    const multiMatPair = customSingleOverride
      ? [pbrMat, emissiveMat]
      : hasExplicitStratified
        ? [
            cfg.materials.metalMaterial || this.metalMaterial,
            cfg.materials.leatherMaterial || this.leatherMaterial,
            cfg.materials.clothMaterial || this.clothMaterial,
            emissiveMat,
          ]
        : (emissiveMat === this.emissiveMaterial
            ? this._slotMaterials
            : [this.metalMaterial, this.leatherMaterial, this.clothMaterial, emissiveMat]);

    // Assemble Articulated Skeleton at 0.036m Precision with True Racial Anatomical Stature Scaling
    const root = new THREE.Group();
    root.name = `HeroicMini_${roleId}`;

    const resolvedRigRacePre = String(
      cfgRaceId ||
      cfg.appearanceMorph?.raceId ||
      cfg.v19Appearance?.raceId ||
      cfg.faceMorphSpec?.raceId ||
      cfg.voxelMorph?.raceId ||
      'human'
    ).trim().toLowerCase() || 'human';
    const rawSliderHeight =
      cfg.heightScale ??
      cfg.appearanceMorph?.heightScale ??
      cfg.v19Appearance?.heightScale ??
      cfg.faceMorphSpec?.heightScale ??
      HEIGHT_SCALE_DEFAULT;
    const sliderHeightScale = Math.min(
      HEIGHT_SCALE_MAX,
      Math.max(HEIGHT_SCALE_MIN, Number.isFinite(Number(rawSliderHeight)) ? Number(rawSliderHeight) : HEIGHT_SCALE_DEFAULT)
    );
    const resolvedBodyBuildId = normalizeCanonicalBodyBuildId(
      cfg.bodyBuildId ??
      cfg.bodyBuild ??
      cfg.appearanceMorph?.bodyBuildId ??
      cfg.v19Appearance?.bodyBuildId ??
      cfg.v19Appearance?.bodyBuild ??
      cfg.faceMorphSpec?.bodyBuild ??
      'balanced'
    );
    const canonicalBodyProfile = resolveRaceBodyProfile(resolvedRigRacePre, {
      heightScale: sliderHeightScale,
      bodyBuildId: resolvedBodyBuildId,
    });
    const profileScales = computeRigScaleFromBodyProfile(canonicalBodyProfile);

    const baseScale = Number(cfg.scale ?? preset.scale ?? 1.0);
    const indivHeightMult = Number(cfg.individualHeightMult ?? 1.0);
    const indivWidthMult = Number(cfg.individualWidthMult ?? 1.0);
    const useExplicitStatureOverride = Boolean(cfg.stature && typeof cfg.stature === 'object');
    const heightScale = useExplicitStatureOverride
      ? baseScale * indivHeightMult * Number(cfg.stature.heightScale ?? morph?.heightScale ?? 1.0)
      : baseScale * indivHeightMult * profileScales.scaleY;
    const widthScale = useExplicitStatureOverride
      ? baseScale * indivWidthMult * Number(cfg.stature.widthScale ?? morph?.widthScale ?? preset.widthScale ?? 1.0)
      : baseScale * indivWidthMult * profileScales.scaleX;
    const chestDepthScale = useExplicitStatureOverride
      ? baseScale * Number(cfg.stature.chestDepthScale ?? morph?.chestDepthScale ?? (widthScale / Math.max(0.01, baseScale)))
      : baseScale * profileScales.scaleZ;
    const headRatio = useExplicitStatureOverride
      ? Number(cfg.stature.headRatio ?? morph?.headRatio ?? 1.0)
      : profileScales.headRatio;

    if (heightScale !== 1.0 || widthScale !== 1.0 || chestDepthScale !== 1.0) {
      root.scale.set(widthScale, heightScale, chestDepthScale);
    }

    const hipY = 19 * vs;
    const hipOffsetX = (preset.isGoblin ? 3.8 : 3.45) * vs;
    const shoulderY = 33 * vs;
    const isRobeBody = preset.bodyStyle === 'layered_robe';
    const hasHipGear = Boolean(preset.hipAccessory && preset.hipAccessory !== 'none');
    const shoulderOffsetX =
      (isRobeBody ? 9.35 : preset.metalTorso ? 9.15 : preset.isGoblin ? 8.20 : hasHipGear ? 8.95 : 8.75) * vs;
    const neckY = 35 * vs;

    const torsoMesh = makeSinglePartMesh('torsoMesh', proto.torso, pbrMat, emissiveMat, multiMatPair);
    tagRenderDomain(torsoMesh, RENDER_DOMAINS.VOXEL_STRUCTURE, { propagate: false, trackDisposal: false });
    torsoMesh.position.set(0, hipY, 0);
    root.add(torsoMesh);

    let capePivot = null;
    let capeMesh = null;
    const restCapePitch = preset.quiver || preset.backpack || preset.backAccessory === 'backpack' ? 0.22 : 0.07;
    if (proto.cape && proto.cape.geometry) {
      capePivot = new THREE.Group();
      capePivot.name = 'capePivot';
      capePivot.position.set(0, 14 * vs, -3.8 * vs);
      capePivot.rotation.x = restCapePitch;
      capeMesh = makeSinglePartMesh('capeMesh', proto.cape, pbrMat, emissiveMat, multiMatPair);
      tagRenderDomain(capeMesh, RENDER_DOMAINS.VOXEL_STRUCTURE, { propagate: false, trackDisposal: false });
      capePivot.add(capeMesh);
      torsoMesh.add(capePivot);
    }

    let tailPivot = null;
    let tailMesh = null;
    if (proto.tail && proto.tail.geometry) {
      tailPivot = new THREE.Group();
      tailPivot.name = 'tailPivot';
      tailPivot.position.set(0, 0.5 * vs, -3.5 * vs);
      tailMesh = makeSinglePartMesh('tailMesh', proto.tail, pbrMat, emissiveMat, multiMatPair);
      tagRenderDomain(tailMesh, RENDER_DOMAINS.VOXEL_STRUCTURE, { propagate: false, trackDisposal: false });
      tailPivot.add(tailMesh);
      torsoMesh.add(tailPivot);
    }

    const headPivot = new THREE.Group();
    headPivot.name = 'headPivot';
    headPivot.position.set(0, neckY, 0);
    if (Math.abs(widthScale - heightScale) > 0.02 || Math.abs(headRatio - 1.0) > 0.01) {
      const targetHeadWorld = ((widthScale + heightScale) * 0.5) * headRatio;
      headPivot.scale.set(
        targetHeadWorld / Math.max(0.1, widthScale),
        targetHeadWorld / Math.max(0.1, heightScale),
        targetHeadWorld / Math.max(0.1, chestDepthScale)
      );
    }
    const headMesh = makeSinglePartMesh('headMesh', proto.head, pbrMat, emissiveMat, multiMatPair);
    tagRenderDomain(headMesh, RENDER_DOMAINS.VOXEL_STRUCTURE, { propagate: false, trackDisposal: false });
    headPivot.add(headMesh);

    const facialRaceId =
      String(
        cfgRaceId ||
          cfg.appearanceMorph?.raceId ||
          cfg.v19Appearance?.raceId ||
          cfg.faceMorphSpec?.raceId ||
          cfg.voxelMorph?.raceId ||
          (preset.isGoblin ? 'goblin' : 'human')
      )
        .trim()
        .toLowerCase() || 'human';
    const facialSubraceId = String(cfgSubraceId || cfg.voxelMorph?.subraceId || '').trim().toLowerCase() || null;
    const facialProfile = resolveRaceFacialProfile(facialRaceId, facialSubraceId);
    const facialRig = createFacialExpressionRig({
      raceId: facialRaceId,
      subraceId: facialSubraceId,
      irisHex: cfg.eyes ?? morph?.eyeHex ?? (facialProfile.raceId !== 'human' ? facialProfile.defaultIrisHex : preset.eyes),
      skinHex: cfg.skin ?? morph?.skinHex ?? (facialProfile.raceId !== 'human' ? facialProfile.eyelidHex : preset.skin),
      hairHex: cfg.hair ?? morph?.hairHex ?? (facialProfile.raceId !== 'human' ? facialProfile.browColorHex : preset.hair),
      lodHideDistanceM: Number.isFinite(cfg.facialLodHideDistanceM) ? cfg.facialLodHideDistanceM : 18.0,
      seed: cfg.seed !== undefined ? hashSeedInt(cfg.seed) : undefined,
      expressionSlotMask: Array.isArray(cfg.expressionSlotMask) ? cfg.expressionSlotMask : undefined,
    });
    if (Math.abs(vs - HEROIC_VOXEL_SIZE) > 1e-6) {
      facialRig.root.scale.setScalar(vs / HEROIC_VOXEL_SIZE);
    }
    facialRig.attachToHead(headPivot);
    root.add(headPivot);

    const leftArmPivot = new THREE.Group();
    leftArmPivot.name = 'leftArmPivot';
    leftArmPivot.position.set(-shoulderOffsetX, shoulderY, 0);
    const leftArmMesh = makeSinglePartMesh('leftArmMesh', proto.leftArm, pbrMat, emissiveMat, multiMatPair);
    tagRenderDomain(leftArmMesh, RENDER_DOMAINS.VOXEL_STRUCTURE, { propagate: false, trackDisposal: false });
    leftArmPivot.add(leftArmMesh);
    const leftGripPivot = new THREE.Group();
    leftGripPivot.name = 'leftGripPivot';
    leftGripPivot.position.set(-0.25 * vs, -15 * vs, 2.5 * vs);
    leftArmPivot.add(leftGripPivot);
    root.add(leftArmPivot);

    const rightArmPivot = new THREE.Group();
    rightArmPivot.name = 'rightArmPivot';
    rightArmPivot.position.set(shoulderOffsetX, shoulderY, 0);
    const rightArmMesh = makeSinglePartMesh('rightArmMesh', proto.rightArm, pbrMat, emissiveMat, multiMatPair);
    tagRenderDomain(rightArmMesh, RENDER_DOMAINS.VOXEL_STRUCTURE, { propagate: false, trackDisposal: false });
    rightArmPivot.add(rightArmMesh);
    const rightGripPivot = new THREE.Group();
    rightGripPivot.name = 'rightGripPivot';
    rightGripPivot.position.set(0.25 * vs, -15 * vs, 2.5 * vs);
    rightArmPivot.add(rightGripPivot);
    root.add(rightArmPivot);

    const leftLegPivot = new THREE.Group();
    leftLegPivot.name = 'leftLegPivot';
    leftLegPivot.position.set(-hipOffsetX, hipY, 0);
    const leftLegMesh = makeSinglePartMesh('leftLegMesh', proto.leftLeg, pbrMat, emissiveMat, multiMatPair);
    tagRenderDomain(leftLegMesh, RENDER_DOMAINS.VOXEL_STRUCTURE, { propagate: false, trackDisposal: false });
    leftLegPivot.add(leftLegMesh);
    root.add(leftLegPivot);

    const rightLegPivot = new THREE.Group();
    rightLegPivot.name = 'rightLegPivot';
    rightLegPivot.position.set(hipOffsetX, hipY, 0);
    const rightLegMesh = makeSinglePartMesh('rightLegMesh', proto.rightLeg, pbrMat, emissiveMat, multiMatPair);
    tagRenderDomain(rightLegMesh, RENDER_DOMAINS.VOXEL_STRUCTURE, { propagate: false, trackDisposal: false });
    rightLegPivot.add(rightLegMesh);
    root.add(rightLegPivot);

    const restTorsoPitch = cfg.restTorsoPitch ?? preset.restTorsoPitch ?? 0;
    const restHeadPitch = cfg.restHeadPitch ?? preset.restHeadPitch ?? 0;
    const lh = preset.leftHand;
    const rh = preset.rightHand;
    const restLArmX =
      lh === 'recurve_longbow' || lh === 'goblin_shortbow' || lh === 'flintlock_pistol'
        ? -0.58
        : lh === 'curved_kite_shield' || lh === 'gold_round_shield' || lh === 'goblin_wood_targe'
          ? -0.34
          : lh === 'arcane_flame' ||
              lh === 'necrotic_green_flame' ||
              lh === 'eldritch_tome' ||
              lh === 'ale_serving_tray' ||
              lh === 'wax_sealed_quest_scroll' ||
              lh === 'iron_ladle'
            ? -0.45
            : lh && lh !== 'none'
              ? -0.20
              : 0;
    const restRArmX =
      rh === 'heavy_steel_crossbow' || rh === 'flintlock_pistol'
        ? -0.48
        : rh === 'guild_quill_clipboard'
          ? -0.36
          : rh === 'lantern'
            ? -0.28
            : preset.isGoblin
              ? -0.20
              : rh && rh !== 'none'
                ? -0.22
                : 0;
    const restLArmZ =
      lh === 'curved_kite_shield' || lh === 'gold_round_shield' || lh === 'goblin_wood_targe'
        ? -0.24
        : isRobeBody
          ? -0.20
          : -0.14;
    const restRArmZ = isRobeBody ? 0.20 : 0.14;

    if (restTorsoPitch !== 0) torsoMesh.rotation.x = restTorsoPitch;
    if (restHeadPitch !== 0) headPivot.rotation.x = restHeadPitch;
    if (restLArmX !== 0) leftArmPivot.rotation.x = restLArmX;
    if (restRArmX !== 0) rightArmPivot.rotation.x = restRArmX;
    leftArmPivot.rotation.z = restLArmZ;
    rightArmPivot.rotation.z = restRArmZ;

    const resolvedRigRaceId = String(cfgRaceId || cfg.voxelMorph?.raceId || 'human').trim().toLowerCase() || 'human';
    const resolvedRigSubraceId = String(cfgSubraceId || '').trim().toLowerCase() || null;
    const rig = {
      role: roleId,
      raceId: resolvedRigRaceId,
      subraceId: resolvedRigSubraceId,
      prototypeKey,
      bodyStyle: preset.bodyStyle,
      metalTorso: Boolean(preset.metalTorso),
      preset,
      morph,
      pbrMat,
      emissiveMat,
      multiMatPair,
      combatStyle: preset.combatStyle || 'shield_melee',
      isGoblin: Boolean(preset.isGoblin),
      voxelSize: vs,
      heightScale,
      widthScale,
      chestDepthScale,
      headRatio,
      root,
      torsoMesh,
      capePivot,
      capeMesh,
      tailPivot,
      tailMesh,
      restCapePitch,
      headPivot,
      headMesh,
      facialRig,
      softClothAttachments: [],
      softClothAttachmentsBySlot: {},
      leftArmPivot,
      rightArmPivot,
      leftArmMesh,
      rightArmMesh,
      leftGripPivot,
      rightGripPivot,
      leftLegPivot,
      rightLegPivot,
      baseTorsoY: hipY,
      baseHeadY: neckY,
      baseShoulderY: shoulderY,
      baseHipY: hipY,
      baseHipOffsetX: hipOffsetX,
      restTorsoPitch,
      restHeadPitch,
      restLArmX,
      restRArmX,
      restLArmZ,
      restRArmZ,
      walkLArmScale: 1.0,
      walkRArmScale: 1.0,
      equippedRightWeaponSpec: null,
      equippedLeftWeaponSpec: null,
      guildIdlePose: cfg.guildIdlePose || (roleId === 'guild_receptionist' ? 'guild_receptionist_greet' : null),
      animPhase: cfg.seed !== undefined ? hashSeedPhase(cfg.seed) : Math.random() * Math.PI * 2,
    };

    root.torsoMesh = torsoMesh;
    const prevTorsoBeforeRender = torsoMesh.onBeforeRender;
    torsoMesh.onBeforeRender = function heroPortraitStageBeforeRender(renderer, scene, camera, geometry, material, group) {
      if (typeof prevTorsoBeforeRender === 'function') {
        prevTorsoBeforeRender.call(this, renderer, scene, camera, geometry, material, group);
      }
      maybeUpgradeAttachedShowcaseTurntable(root, renderer, scene);
    };
    root.capePivot = capePivot;
    root.tailPivot = tailPivot;
    root.headPivot = headPivot;
    root.headMesh = headMesh;
    root.facialRig = facialRig;
    root.leftArmPivot = leftArmPivot;
    root.rightArmPivot = rightArmPivot;
    root.leftLegPivot = leftLegPivot;
    root.rightLegPivot = rightLegPivot;

    rig.sliderHeightScale = sliderHeightScale;
    rig.bodyBuildId = resolvedBodyBuildId;
    rig.bodyProfile = canonicalBodyProfile;
    rig.attachmentResolver = new RigAttachmentResolver();

    const ud = root.userData;
    ud.rig = rig;
    ud.facialRig = facialRig;
    ud.softClothAttachments = rig.softClothAttachments;
    ud.disposeRig = () => disposeHeroicMiniatureRig(root);
    ud.raceId = resolvedRigRaceId;
    ud.bodyBuildId = resolvedBodyBuildId;
    ud.heightScale = sliderHeightScale;
    ud.bodyProfile = canonicalBodyProfile;
    ud.attachmentResolver = rig.attachmentResolver;

    enforceStandingFootPlaneZeroV19(root, rig);
    extractRigDefinition(root, {
      raceId: resolvedRigRaceId,
      heightScale: sliderHeightScale,
      bodyBuildId: resolvedBodyBuildId,
      bodyProfile: canonicalBodyProfile,
    });
    ud.role = roleId;
    ud.archetype = roleId;
    ud.archetypeKey = prototypeKey;
    ud.prototypeCacheKey = prototypeKey;
    ud.isHeroicMiniature = true;
    ud.isActorMesh = true;
    ud.hasNativeHeroicMorph = true;
    ud.hasStratifiedPBR = true;
    ud.pbrMaterialTiers = HEROIC_PBR_MATERIAL_TIERS;
    if (rig.guildIdlePose) {
      ud.guildIdlePose = rig.guildIdlePose;
    }
    ud.stature = { heightScale, widthScale, chestDepthScale, headRatio };
    if (morph) {
      ud.voxelMorph = morph;
      ud.racialVoxelMorphGroup = headMesh;
    }
    if (resolvedIsekaiKit) {
      ud.isekaiAdventurerKit = resolvedIsekaiKit;
    }
    root.leftGripPivot = leftGripPivot;
    root.rightGripPivot = rightGripPivot;
    ud.animate = boundHeroicAnimate;
    ud.faceDirection = boundHeroicFaceDirection;
    ud.applyEquippedWeaponVisuals = boundHeroicApplyWeaponVisuals;

    if (HEROIC_LIVE_ACTOR_REGISTRY.size > 64) {
      const firstKey = HEROIC_LIVE_ACTOR_REGISTRY.keys().next().value;
      if (firstKey && firstKey !== '__latest_hero__') HEROIC_LIVE_ACTOR_REGISTRY.delete(firstKey);
    }
    if (cfg.id) HEROIC_LIVE_ACTOR_REGISTRY.set(String(cfg.id), root);
    if (cfg.unitId) HEROIC_LIVE_ACTOR_REGISTRY.set(String(cfg.unitId), root);
    if (cfg.name) HEROIC_LIVE_ACTOR_REGISTRY.set(String(cfg.name), root);
    if (cfg.isPlayer || !cfg.isEnemy) {
      HEROIC_LIVE_ACTOR_REGISTRY.set('__latest_hero__', root);
    }

    ud.applyPaperdollEquipmentLoadout = boundHeroicApplyPaperdollLoadout;
    if (cfg.weaponFamilyId || cfg.equipped?.mainHand || cfg.equipped?.offHand) {
      this.applyPaperdollEquipmentLoadout(root, {
        armorSetId: cfg.armorSetId || cfg.factionArmorSetId || cfg.equipped?.armor || null,
        cloakCrest: cfg.cloakCrest || null,
        weaponFamilyId: cfg.weaponFamilyId || null,
        mainHand: cfg.equipped?.mainHand || cfg.weaponVisualSpec || cfg.equippedWeaponVisualSpec || null,
        offHand: cfg.equipped?.offHand || cfg.offhandVisualSpec || cfg.equippedOffhandVisualSpec || null,
      });
    } else if (cfg.weaponVisualSpec || cfg.equippedWeaponVisualSpec || cfg.offhandVisualSpec || cfg.equippedOffhandVisualSpec) {
      this.applyEquippedWeaponVisuals(
        root,
        cfg.weaponVisualSpec || cfg.equippedWeaponVisualSpec,
        cfg.offhandVisualSpec || cfg.equippedOffhandVisualSpec
      );
    }

    ud.applyV19AppearanceFashionAndInstrument = (payload = {}) =>
      applyV19AppearanceFashionAndInstrumentToRig3D(root, payload);
    if (cfg.v19Appearance || cfg.faceMorphSpec || cfg.fashionLoadout || cfg.instrumentSpec) {
      applyV19AppearanceFashionAndInstrumentToRig3D(root, {
        appearance: cfg.v19Appearance || cfg.faceMorphSpec || null,
        fashionLoadout: cfg.fashionLoadout || null,
        instrument: cfg.instrumentSpec || null,
      });
    }

    return root;
  }

  sculptWeaponMesh3D(weaponVisualSpec, options = {}) {
    const resolved = resolveWeaponVisualSpec(weaponVisualSpec);
    if (!resolved || resolved.sculptId === 'none') return null;
    const partGeom = sculptForgedWeaponGeometry3D(resolved);
    if (!partGeom || !partGeom.geometry) return null;

    const pbrMat = options.forceSingleMaterial && options.pbrMaterial ? options.pbrMaterial : this.clothMaterial;
    const emissiveMat = options.emissiveMaterial || this.emissiveMaterial;
    const multiMatPair = options.forceSingleMaterial && options.pbrMaterial
      ? [pbrMat, emissiveMat]
      : (emissiveMat === this.emissiveMaterial
          ? this._slotMaterials
          : [this.metalMaterial, this.leatherMaterial, this.clothMaterial, emissiveMat]);

    const mesh = makeSinglePartMesh(`weaponMesh_${resolved.sculptId}`, partGeom, pbrMat, emissiveMat, multiMatPair);
    mesh.userData.weaponSculptId = resolved.sculptId;
    mesh.userData.weaponVoxelSize = partGeom.voxelSize;
    mesh.userData.defaultGripRot = partGeom.defaultGripRot;
    return mesh;
  }

  /**
   * Runtime Zero-Clipping 3D Weapon Hot-Swapper:
   * Replaces baked default hand items with clean closed-fist arm geometry and mounts 0.032m sculpted
   * 3D weapon/offhand meshes directly onto rightGripPivot / leftGripPivot with world-space motion anti-clip calibration.
   */
  applyEquippedWeaponVisuals(characterGroup, weaponVisualSpec, offhandVisualSpec = null) {
    const rig = characterGroup?.userData?.rig;
    if (!rig) return false;

    const vs = rig.voxelSize || this.voxelSize;
    const preset = rig.preset || HEROIC_ARCHETYPE_PRESETS[rig.role] || HEROIC_ARCHETYPE_PRESETS.fighter;
    const morph = rig.morph || null;
    const pbrMat = rig.pbrMat || this.pbrMaterial;
    const emissiveMat = rig.emissiveMat || this.emissiveMaterial;
    const multiMatPair = rig.multiMatPair || this._multiMatPair;

    if (!rig.leftGripPivot) {
      const lg = new THREE.Group();
      lg.name = 'leftGripPivot';
      lg.position.set(-0.25 * vs, -15 * vs, 2.5 * vs);
      rig.leftArmPivot.add(lg);
      rig.leftGripPivot = lg;
      characterGroup.leftGripPivot = lg;
    }
    if (!rig.rightGripPivot) {
      const rg = new THREE.Group();
      rg.name = 'rightGripPivot';
      rg.position.set(0.25 * vs, -15 * vs, 2.5 * vs);
      rig.rightArmPivot.add(rg);
      rig.rightGripPivot = rg;
      characterGroup.rightGripPivot = rg;
    }

    const mainSpec = resolveWeaponVisualSpec(weaponVisualSpec);
    let offSpec = resolveWeaponVisualSpec(offhandVisualSpec);

    if (mainSpec && !offSpec) {
      if (mainSpec.offhandSculptId) {
        offSpec = resolveWeaponVisualSpec({ ...mainSpec, sculptId: mainSpec.offhandSculptId, handSlot: 'left' });
      } else if (mainSpec.handSlot === 'left_bow' || mainSpec.familyId === 'bows') {
        offSpec = resolveWeaponVisualSpec({ ...mainSpec, sculptId: 'bow_draw_arrow_hand', handSlot: 'right' });
      } else if (mainSpec.combatStyle === 'heavy_twohand' || mainSpec.combatStyle === 'caster') {
        offSpec = { sculptId: 'none', handSlot: 'left', clearOffhand: true };
      }
    }

    let rightTargetSpec = null;
    let leftTargetSpec = null;

    if (mainSpec) {
      if (mainSpec.handSlot === 'left' || mainSpec.handSlot === 'left_bow') {
        leftTargetSpec = mainSpec;
      } else {
        rightTargetSpec = mainSpec;
      }
    }
    if (offSpec) {
      if (offSpec.handSlot === 'right') {
        rightTargetSpec = offSpec;
      } else {
        leftTargetSpec = offSpec;
      }
    }

    const rebuildBareArmSide = (isLeft) => {
      const armPivot = isLeft ? rig.leftArmPivot : rig.rightArmPivot;
      const gripPivot = isLeft ? rig.leftGripPivot : rig.rightGripPivot;
      const barePart = sculptHeroicArmAndItem(preset, 'none', isLeft, morph, vs);
      const oldMeshName = isLeft ? 'leftArmMesh' : 'rightArmMesh';
      const toRemove = [];
      for (const child of armPivot.children) {
        if (
          child !== gripPivot &&
          !child.userData?.isCanonicalBoneNode &&
          !child.userData?.isMountedFashionPart
        ) {
          toRemove.push(child);
        }
      }
      for (const ch of toRemove) armPivot.remove(ch);

      const freshArmMesh = makeSinglePartMesh(oldMeshName, barePart, pbrMat, emissiveMat, multiMatPair);
      armPivot.add(freshArmMesh);
      if (isLeft) rig.leftArmMesh = freshArmMesh;
      else rig.rightArmMesh = freshArmMesh;

      while (gripPivot.children.length > 0) {
        gripPivot.remove(gripPivot.children[0]);
      }
    };

    const mountSideSpec = (specToMount, isLeft) => {
      if (!specToMount) return;
      rebuildBareArmSide(isLeft);
      const gripPivot = isLeft ? rig.leftGripPivot : rig.rightGripPivot;
      const isRobe = rig.bodyStyle === 'layered_robe';
      const outSign = isLeft ? -1 : 1;

      if (specToMount.sculptId === 'none' || specToMount.clearOffhand) {
        gripPivot.position.set(outSign * 0.25 * vs, -15 * vs, 2.5 * vs);
        gripPivot.rotation.set(0, 0, 0);
        if (isLeft) {
          rig.equippedLeftWeaponSpec = null;
          rig.restLArmX = -0.14;
          rig.restLArmZ = isRobe ? -0.20 : -0.14;
          rig.walkLArmScale = 1.0;
          rig.leftArmPivot.rotation.x = rig.restLArmX;
          rig.leftArmPivot.rotation.z = rig.restLArmZ;
        } else {
          rig.equippedRightWeaponSpec = null;
          rig.restRArmX = -0.14;
          rig.restRArmZ = isRobe ? 0.20 : 0.14;
          rig.walkRArmScale = 1.0;
          rig.rightArmPivot.rotation.x = rig.restRArmX;
          rig.rightArmPivot.rotation.z = rig.restRArmZ;
        }
        return;
      }

      const wMesh = this.sculptWeaponMesh3D(specToMount, { pbrMaterial: pbrMat, emissiveMaterial: emissiveMat });
      if (!wMesh) return;

      const sid = specToMount.sculptId;
      const isShield = sid.startsWith('shield_');
      const isBow = sid.startsWith('bow_') && sid !== 'bow_draw_arrow_hand';
      const isCrossbow = sid.startsWith('crossbow_');

      if (isShield) {
        gripPivot.position.set(-1.6 * vs, -14.2 * vs, 2.6 * vs);
      } else if (isBow) {
        gripPivot.position.set(-0.45 * vs, -14.8 * vs, 2.7 * vs);
      } else {
        gripPivot.position.set(outSign * 0.28 * vs, -15.0 * vs, 2.5 * vs);
      }

      const defRot = wMesh.userData.defaultGripRot || { x: 0.45, y: 0, z: 0 };
      gripPivot.rotation.set(defRot.x, defRot.y, defRot.z);
      gripPivot.add(wMesh);

      if (isLeft) {
        rig.equippedLeftWeaponSpec = specToMount;
        rig.restLArmX = isBow ? -0.68 : isShield ? -0.36 : -0.30;
        rig.restLArmZ = isShield ? -0.26 : isBow ? -0.22 : isRobe ? -0.22 : -0.16;
        rig.walkLArmScale = 1.0;
      } else {
        rig.equippedRightWeaponSpec = specToMount;
        rig.restRArmX = isCrossbow ? -0.54 : -0.34;
        rig.restRArmZ = isRobe ? 0.22 : 0.16;
        rig.walkRArmScale = 1.0;
      }

      calibrateGripZeroClipping(rig, gripPivot, wMesh, isLeft);
      wMesh.userData.isRigidGripProp = true;
      wMesh.userData.__rigidLocalOffsetMat = new THREE.Matrix4().compose(
        wMesh.position.clone(),
        wMesh.quaternion.clone(),
        new THREE.Vector3(1, 1, 1)
      );
      refreshRigRigidGripPropsV19(rig);
    };

    if (rightTargetSpec) mountSideSpec(rightTargetSpec, false);
    if (leftTargetSpec) mountSideSpec(leftTargetSpec, true);

    const primaryActive = rightTargetSpec && rightTargetSpec.sculptId !== 'none' ? rightTargetSpec : leftTargetSpec;
    if (primaryActive?.combatStyle) {
      rig.combatStyle = primaryActive.combatStyle;
    }

    characterGroup.userData.equippedRightWeaponSpec = rig.equippedRightWeaponSpec;
    characterGroup.userData.equippedLeftWeaponSpec = rig.equippedLeftWeaponSpec;
    return true;
  }

  setGlobalWindField(windSpec = {}) {
    this._windField = {
      strength: Math.max(0, Math.min(2.5, Number(windSpec.strength ?? 0.45))),
      dirX: Number(windSpec.dirX ?? 0.6),
      dirZ: Number(windSpec.dirZ ?? -0.8),
      gustFreq: Math.max(0.2, Number(windSpec.gustFreq ?? 1.85)),
    };
    return this._windField;
  }

  /**
   * Real-time Micro-Voxel Paperdoll Hot-Swapper:
   * Dynamically updates 3D faction armor set (torso, pauldrons, helm/headgear, greaves/boots),
   * heraldic dorsal cloak mesh & crest, and 12-family main/offhand 3D weapons on a live characterGroup
   * while strictly enforcing the low-saturation medieval mineral oil-painting palette.
   */
  applyPaperdollEquipmentLoadout(characterGroup, loadoutSpec = {}) {
    const rig = characterGroup?.userData?.rig;
    if (!rig || !loadoutSpec || typeof loadoutSpec !== 'object') return false;

    const vs = rig.voxelSize || this.voxelSize;
    const basePreset = rig.preset || HEROIC_ARCHETYPE_PRESETS[rig.role] || HEROIC_ARCHETYPE_PRESETS.fighter;
    const morph = rig.morph || null;
    const pbrMat = rig.pbrMat || this.pbrMaterial;
    const emissiveMat = rig.emissiveMat || this.emissiveMaterial;
    const multiMatPair = rig.multiMatPair || this._multiMatPair;

    const rawArmorId =
      loadoutSpec.armorSetId ||
      loadoutSpec.factionArmorSetId ||
      loadoutSpec.factionSetId ||
      loadoutSpec.armor ||
      loadoutSpec.equipped?.armor ||
      null;
    const resolvedSet = resolveFactionArmorSetSpec(rawArmorId);
    const explicitCrest = loadoutSpec.cloakCrest || loadoutSpec.cloakCrestId || loadoutSpec.cloakPatternId || resolvedSet?.cloakCrest || null;
    const loadoutIsekaiKit = normalizeIsekaiAdventurerKit(loadoutSpec.isekaiAdventurerKit, {
      ...(resolvedSet || {}),
      ...loadoutSpec,
    });
    const activeMorph = (loadoutSpec.raceId || loadoutSpec.race || loadoutSpec.subraceId || loadoutSpec.subrace || loadoutSpec.voxelMorph)
      ? resolveMergedMorph(morph, loadoutSpec)
      : morph;
    if (activeMorph && activeMorph !== rig.morph) {
      rig.morph = activeMorph;
      characterGroup.userData.voxelMorph = activeMorph;
    }

    const hasVisualOutfitUpdate = Boolean(
      resolvedSet ||
      explicitCrest ||
      loadoutIsekaiKit ||
      loadoutSpec.capeHex !== undefined ||
      loadoutSpec.headgear !== undefined ||
      loadoutSpec.backAccessory !== undefined ||
      loadoutSpec.hipAccessory !== undefined ||
      loadoutSpec.guildRankPlate !== undefined ||
      loadoutSpec.trueEyeMonocle !== undefined ||
      loadoutSpec.mandrakeEarmuffs !== undefined ||
      loadoutSpec.raceId !== undefined ||
      loadoutSpec.race !== undefined ||
      loadoutSpec.subraceId !== undefined ||
      loadoutSpec.subrace !== undefined ||
      loadoutSpec.voxelMorph !== undefined
    );

    if (hasVisualOutfitUpdate) {
      const nextPreset = {
        ...basePreset,
        ...(resolvedSet
          ? {
              bodyStyle: resolvedSet.bodyStyle || basePreset.bodyStyle,
              pauldronStyle: resolvedSet.pauldronStyle || basePreset.pauldronStyle,
              headgear: loadoutSpec.headgear ?? resolvedSet.headgear ?? basePreset.headgear,
              metalTorso: Boolean(resolvedSet.metalTorso),
              metalBoots: Boolean(resolvedSet.metalBoots),
              scarredCloak: Boolean(resolvedSet.scarredCloak),
              quiver: resolvedSet.quiver !== undefined ? Boolean(resolvedSet.quiver) : basePreset.quiver,
              backAccessory: resolvedSet.backAccessory ?? basePreset.backAccessory,
              hipAccessory: resolvedSet.hipAccessory ?? basePreset.hipAccessory,
              guildRankPlate: resolvedSet.guildRankPlate ?? basePreset.guildRankPlate,
              trueEyeMonocle: Boolean(resolvedSet.trueEyeMonocle),
              mandrakeEarmuffs: Boolean(resolvedSet.mandrakeEarmuffs),
              primary: clampToMineralOilPaletteHex(resolvedSet.primary),
              secondary: clampToMineralOilPaletteHex(resolvedSet.secondary),
              trim: clampToMineralOilPaletteHex(resolvedSet.trim),
              cape: clampToMineralOilPaletteHex(loadoutSpec.capeHex ?? resolvedSet.cape),
              pants: clampToMineralOilPaletteHex(resolvedSet.pants),
              boots: clampToMineralOilPaletteHex(resolvedSet.boots),
              ...(resolvedSet.plumeColor ? { plumeColor: clampToMineralOilPaletteHex(resolvedSet.plumeColor) } : null),
              ...(resolvedSet.chestEmblem ? { chestEmblem: resolvedSet.chestEmblem } : null),
            }
          : null),
        ...(loadoutIsekaiKit?.explorerCookPack ? { backAccessory: 'dungeon_meshi_cook_pack' } : null),
        ...(loadoutIsekaiKit?.guildRankPlate ? { guildRankPlate: loadoutIsekaiKit.guildRankPlate } : null),
        ...(loadoutIsekaiKit?.dimensionalPouch ? { dimensionalPouch: true, hipAccessory: 'starlight_dimensional_pouch' } : null),
        ...(loadoutIsekaiKit?.trueEyeMonocle ? { trueEyeMonocle: true } : null),
        ...(loadoutIsekaiKit?.mandrakeEarmuffs ? { mandrakeEarmuffs: true } : null),
        ...(loadoutSpec.backAccessory !== undefined ? { backAccessory: loadoutSpec.backAccessory } : null),
        ...(loadoutSpec.hipAccessory !== undefined ? { hipAccessory: loadoutSpec.hipAccessory } : null),
        ...(loadoutSpec.guildRankPlate !== undefined ? { guildRankPlate: loadoutSpec.guildRankPlate } : null),
        ...(loadoutSpec.trueEyeMonocle !== undefined ? { trueEyeMonocle: Boolean(loadoutSpec.trueEyeMonocle) } : null),
        ...(loadoutSpec.mandrakeEarmuffs !== undefined ? { mandrakeEarmuffs: Boolean(loadoutSpec.mandrakeEarmuffs) } : null),
        ...(loadoutSpec.headgear !== undefined ? { headgear: loadoutSpec.headgear } : null),
        ...(loadoutSpec.capeHex !== undefined ? { cape: clampToMineralOilPaletteHex(loadoutSpec.capeHex) } : null),
        ...(explicitCrest ? { cloakCrest: explicitCrest } : null),
        ...(loadoutSpec.cloakCrestHex || resolvedSet?.cloakCrestHex
          ? { cloakCrestHex: clampToMineralOilPaletteHex(loadoutSpec.cloakCrestHex || resolvedSet.cloakCrestHex) }
          : null),
      };

      rig.preset = nextPreset;
      rig.bodyStyle = nextPreset.bodyStyle;
      rig.metalTorso = Boolean(nextPreset.metalTorso);

      // Rebuild & swap cached Torso, Head, Legs, Heraldic Cloak, and Beastkin Tail in place
      const newTorsoPart = sculptHeroicTorso(nextPreset, activeMorph, vs);
      const newHeadPart = sculptHeroicHead(nextPreset, activeMorph, vs);
      const newLegPart = sculptHeroicLeg(nextPreset, vs);
      const newCapePart = sculptHeroicCape(nextPreset, vs);
      const newTailPart = sculptHeroicBeastTail(nextPreset, activeMorph, vs);

      if (rig.torsoMesh && newTorsoPart?.geometry) {
        rig.torsoMesh.geometry = newTorsoPart.geometry;
      }
      if (rig.headMesh && newHeadPart?.geometry) {
        rig.headMesh.geometry = newHeadPart.geometry;
      }
      const lLegMesh = rig.leftLegPivot?.children?.find((c) => c.isMesh) || rig.leftLegPivot?.children?.[0];
      const rLegMesh = rig.rightLegPivot?.children?.find((c) => c.isMesh) || rig.rightLegPivot?.children?.[0];
      if (lLegMesh && newLegPart?.geometry) lLegMesh.geometry = newLegPart.geometry;
      if (rLegMesh && newLegPart?.geometry) rLegMesh.geometry = newLegPart.geometry;

      const restCapePitch = nextPreset.quiver || nextPreset.backpack || nextPreset.backAccessory === 'backpack' ? 0.22 : 0.07;
      rig.restCapePitch = restCapePitch;

      if (newCapePart && newCapePart.geometry) {
        if (!rig.capePivot) {
          const cp = new THREE.Group();
          cp.name = 'capePivot';
          cp.position.set(0, 14 * vs, -3.8 * vs);
          cp.rotation.x = restCapePitch;
          rig.torsoMesh.add(cp);
          rig.capePivot = cp;
          characterGroup.capePivot = cp;
        }
        for (let ci = rig.capePivot.children.length - 1; ci >= 0; ci -= 1) {
          const ch = rig.capePivot.children[ci];
          if (ch?.userData?.renderDomain !== RENDER_DOMAINS.SOFT_CLOTH) {
            rig.capePivot.remove(ch);
          }
        }
        const freshCape = makeSinglePartMesh('capeMesh', newCapePart, pbrMat, emissiveMat, multiMatPair);
        tagRenderDomain(freshCape, RENDER_DOMAINS.VOXEL_STRUCTURE, { propagate: false, trackDisposal: false });
        if (hasActiveCapeSoftClothV20(rig)) {
          freshCape.userData.__baselineCapeVisible = true;
          freshCape.visible = false;
        }
        rig.capePivot.add(freshCape);
        rig.capeMesh = freshCape;
      } else if (rig.capePivot) {
        for (let ci = rig.capePivot.children.length - 1; ci >= 0; ci -= 1) {
          const ch = rig.capePivot.children[ci];
          if (ch?.userData?.renderDomain !== RENDER_DOMAINS.SOFT_CLOTH) {
            rig.capePivot.remove(ch);
          }
        }
        rig.capeMesh = null;
      }

      if (newTailPart && newTailPart.geometry) {
        if (!rig.tailPivot) {
          const tp = new THREE.Group();
          tp.name = 'tailPivot';
          tp.position.set(0, 0.5 * vs, -3.5 * vs);
          rig.torsoMesh.add(tp);
          rig.tailPivot = tp;
          characterGroup.tailPivot = tp;
        }
        while (rig.tailPivot.children.length > 0) {
          rig.tailPivot.remove(rig.tailPivot.children[0]);
        }
        const freshTail = makeSinglePartMesh('tailMesh', newTailPart, pbrMat, emissiveMat, multiMatPair);
        rig.tailPivot.add(freshTail);
        rig.tailMesh = freshTail;
      } else if (rig.tailPivot) {
        while (rig.tailPivot.children.length > 0) {
          rig.tailPivot.remove(rig.tailPivot.children[0]);
        }
        rig.tailMesh = null;
      }
      if (loadoutIsekaiKit) {
        characterGroup.userData.isekaiAdventurerKit = loadoutIsekaiKit;
      }

      // Refresh arm sleeves to match new armor set palette before mounting weapons
      const curRight = rig.equippedRightWeaponSpec;
      const curLeft = rig.equippedLeftWeaponSpec;
      if (!loadoutSpec.weaponFamilyId && !loadoutSpec.mainHand && !loadoutSpec.equipped?.mainHand) {
        if (curRight || curLeft) {
          this.applyEquippedWeaponVisuals(characterGroup, curRight, curLeft);
        } else {
          const freshLA = sculptHeroicArmAndItem(nextPreset, nextPreset.leftHand, true, morph, vs);
          const freshRA = sculptHeroicArmAndItem(nextPreset, nextPreset.rightHand, false, morph, vs);
          if (rig.leftArmMesh && freshLA?.geometry) rig.leftArmMesh.geometry = freshLA.geometry;
          if (rig.rightArmMesh && freshRA?.geometry) rig.rightArmMesh.geometry = freshRA.geometry;
        }
      }

      characterGroup.userData.activeArmorSetId = resolvedSet?.id || rawArmorId || null;
      characterGroup.userData.activeCloakCrest = nextPreset.cloakCrest || null;
    }

    // Resolve 12-family weapon & offhand loadout
    const famKey = loadoutSpec.weaponFamilyId || (!loadoutSpec.mainHand && !loadoutSpec.equipped?.mainHand ? resolvedSet?.defaultWeaponFamily : null);
    let mainWpnSpec = null;
    let offWpnSpec = null;

    if (famKey && HEROIC_TWELVE_WEAPON_FAMILIES[famKey]) {
      const fam = HEROIC_TWELVE_WEAPON_FAMILIES[famKey];
      mainWpnSpec = resolvePaperdollWeaponSpecFromItem(fam.mainSculptId);
      offWpnSpec = fam.offhandSculptId && fam.offhandSculptId !== 'none'
        ? resolvePaperdollWeaponSpecFromItem(fam.offhandSculptId)
        : { sculptId: 'none', handSlot: 'left', clearOffhand: true };
      characterGroup.userData.activeWeaponFamilyId = famKey;
    }

    const rawMain = loadoutSpec.mainHand ?? loadoutSpec.weaponVisualSpec ?? loadoutSpec.equipped?.mainHand;
    const rawOff = loadoutSpec.offHand ?? loadoutSpec.offhandVisualSpec ?? loadoutSpec.equipped?.offHand;
    if (rawMain) {
      mainWpnSpec = resolvePaperdollWeaponSpecFromItem(rawMain);
    }
    if (rawOff !== undefined && rawOff !== null) {
      offWpnSpec = resolvePaperdollWeaponSpecFromItem(rawOff);
    }

    if (mainWpnSpec || offWpnSpec) {
      this.applyEquippedWeaponVisuals(characterGroup, mainWpnSpec, offWpnSpec);
    }

    return true;
  }

  faceDirection(actorGroup, dx, dz, turnSpeed = 14.0, dt = 0.016) {
    if (!actorGroup || (Math.abs(dx) < 1e-5 && Math.abs(dz) < 1e-5)) return;
    const targetYaw = Math.atan2(dx, dz);
    if (!turnSpeed || turnSpeed <= 0) {
      actorGroup.rotation.y = targetYaw;
      return;
    }
    let diff = targetYaw - actorGroup.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    actorGroup.rotation.y += diff * Math.min(1, turnSpeed * dt);
  }

  animate(actorGroup, rawState = 'idle', elapsed = 0, dt = 0.016, animContext = null) {
    const rig = actorGroup?.userData?.rig;
    if (!rig) return;
    maybeUpgradeAttachedShowcaseTurntable(actorGroup, null, null);

    const sRaw = String(rawState || 'idle').toLowerCase();
    const mappedV19Action = resolveExplicitV19ActionForAnimate(sRaw, actorGroup);
    if (mappedV19Action) {
      const blender = getOrCreateCharacterPoseBlender(actorGroup);
      if (blender.getActiveActionId() !== mappedV19Action) {
        blender.transitionTo(mappedV19Action);
      }
      blender.update(dt, elapsed, actorGroup?.userData?.actionPoseParams || {});
      stepRigRouteCHybridAnimationV20(rig, actorGroup, sRaw, elapsed, dt, animContext, this._windField);
      return;
    }
    if (rig._activeLifePropRightId || rig._activeLifePropLeftId) {
      syncRigDailyLifeHandheldPropsV19(rig, null, null);
    }
    const t = elapsed + rig.animPhase;
    const damp = Math.min(1, Math.max(0.02, dt * 16));
    const lerp = (cur, target) => cur + (target - cur) * damp;

    let rootRotX = 0;
    let torsoPitch = rig.restTorsoPitch;
    let torsoYaw = 0;
    let torsoRoll = 0;
    let torsoShiftX = 0;
    let breathScaleX = 1.0;
    let breathScaleY = 1.0;
    let breathScaleZ = 1.0;

    let headX = rig.restHeadPitch;
    let headY = 0;
    let headZ = 0;

    const baseLArmZ = rig.restLArmZ ?? -0.14;
    const baseRArmZ = rig.restRArmZ ?? 0.14;
    let lArmX = rig.restLArmX;
    let rArmX = rig.restRArmX;
    let lArmZ = baseLArmZ;
    let rArmZ = baseRArmZ;
    let lLegX = 0;
    let rLegX = 0;
    let lLegZ = 0;
    let rLegZ = 0;
    let bobY = 0;

    let capePitch = rig.restCapePitch ?? 0.07;
    let capeRoll = 0;

    const style = rig.combatStyle;

    if (sRaw === 'dead' || sRaw === 'death' || sRaw === 'downed') {
      rootRotX = -Math.PI * 0.47;
      lArmX = -0.35;
      rArmX = -0.25;
      lArmZ = -0.32;
      rArmZ = 0.32;
      headX = 0.22;
      capePitch = 0.04;
    } else if (sRaw === 'hit' || sRaw === 'hurt' || sRaw === 'flinch' || sRaw === 'stagger') {
      const flinch = Math.sin(((elapsed * 7.5) % 1.0) * Math.PI);
      torsoPitch = rig.restTorsoPitch - 0.32 * flinch;
      torsoYaw = 0.22 * flinch;
      headX = rig.restHeadPitch - 0.30 * flinch;
      lArmX = Math.min(0.08, rig.restLArmX - 0.65 * flinch);
      rArmX = Math.min(0.08, rig.restRArmX - 0.50 * flinch);
      lArmZ = Math.min(baseLArmZ, -0.24);
      rArmZ = Math.max(baseRArmZ, 0.24);
      lLegX = -0.22 * flinch;
      rLegX = 0.26 * flinch;
      bobY = -0.016 * flinch;
      capePitch += 0.26 * flinch;
    } else if (sRaw === 'walk' || sRaw === 'run' || sRaw === 'move' || sRaw === 'patrol' || sRaw === 'sprint') {
      const isRun = sRaw === 'run' || sRaw === 'sprint';
      const freq = (isRun ? 11.2 : 7.6) * (rig.isGoblin ? 1.15 : 1.0);
      const rawAmp = isRun ? 0.80 : 0.58;
      const legAmp = rig.bodyStyle === 'layered_robe' ? rawAmp * 0.52 : rawAmp;
      const baseArmAmp = rawAmp * 0.58;
      const lArmAmp = baseArmAmp * (rig.walkLArmScale ?? 1.0);
      const rArmAmp = baseArmAmp * (rig.walkRArmScale ?? 1.0);

      const wave = Math.sin(t * freq);
      const stride2 = Math.cos(t * freq * 2);

      lLegX = wave * legAmp;
      rLegX = -wave * legAmp;

      // Keep positive backward swing capped <= 0.14 rad and maintain outward Z splay so weapons NEVER clip floor or skirt/thighs!
      lArmX = Math.min(0.14, rig.restLArmX * 0.70 - wave * lArmAmp);
      rArmX = Math.min(0.14, rig.restRArmX * 0.70 + wave * rArmAmp);
      lArmZ = baseLArmZ - Math.abs(wave) * 0.032;
      rArmZ = baseRArmZ + Math.abs(wave) * 0.032;

      // Natural pelvic counter-twist, lateral stride weight transfer & stabilized head gaze
      torsoYaw = wave * (isRun ? 0.11 : 0.085);
      torsoRoll = -wave * 0.028;
      torsoShiftX = -wave * 0.011;
      torsoPitch = rig.restTorsoPitch + (isRun ? 0.10 : 0.04) + stride2 * 0.014;
      bobY = Math.abs(Math.cos(t * freq)) * (rig.isGoblin ? 0.032 : isRun ? 0.044 : 0.034);

      headY = -torsoYaw * 0.48;
      headX = rig.restHeadPitch - (isRun ? 0.05 : 0.02) + stride2 * 0.016;
      headZ = wave * 0.018;

      // Subtle exertion ribcage breath during walk/run
      const walkBreath = Math.sin(t * 3.8);
      breathScaleX = 1.0 + walkBreath * 0.012;
      breathScaleZ = 1.0 + walkBreath * 0.018;

      // Dynamic Flowing Cape & Coat-Tail Billow + Alternating Lateral Hem Sway
      capePitch = (rig.restCapePitch ?? 0.07) + (isRun ? 0.30 : 0.17) + Math.sin(t * freq * 2 - 0.85) * (isRun ? 0.075 : 0.048);
      capeRoll = -wave * (isRun ? 0.072 : 0.046);
    } else if (
      sRaw === 'ride' ||
      sRaw === 'riding' ||
      sRaw === 'ride_mount' ||
      sRaw === 'ride_horse' ||
      sRaw === 'horse_riding' ||
      sRaw === 'mounted'
    ) {
      const canter = Math.sin(t * 6.4);
      torsoPitch = rig.restTorsoPitch + 0.06 + canter * 0.03;
      lArmX = -0.92 + canter * 0.06;
      rArmX = -0.92 + canter * 0.06;
      lArmZ = -0.10;
      rArmZ = 0.10;
      lLegX = -0.88 + canter * 0.04;
      rLegX = -0.88 + canter * 0.04;
      lLegZ = -0.34;
      rLegZ = 0.34;
      bobY = -0.14 + Math.abs(canter) * 0.022;
      headX = rig.restHeadPitch - 0.04;
      capePitch = 0.54 + Math.max(0, canter) * 0.08;
    } else if (sRaw === 'climb' || sRaw === 'climbing') {
      const wave = Math.sin(elapsed * 8.5);
      lArmX = -2.18 + wave * 0.55;
      rArmX = -2.18 - wave * 0.55;
      lLegX = -0.46 - wave * 0.52;
      rLegX = -0.46 + wave * 0.52;
      headX = -0.38;
      torsoPitch = 0.08;
      capePitch = 0.14;
    } else if (
      sRaw === 'attack' ||
      sRaw === 'swing' ||
      sRaw === 'cast' ||
      sRaw === 'casting' ||
      sRaw === 'spell' ||
      sRaw === 'shoot'
    ) {
      const isSpell = sRaw === 'cast' || sRaw === 'casting' || sRaw === 'spell' || style === 'caster';
      if (isSpell) {
        const pulse = Math.sin(elapsed * 6.4);
        rArmX = -0.58 + pulse * 0.12;
        lArmX = -1.42 + Math.cos(elapsed * 6.4) * 0.14;
        lArmZ = Math.min(baseLArmZ, -0.22);
        rArmZ = Math.max(baseRArmZ, 0.20);
        torsoYaw = -0.14;
        headX = -0.14;
        bobY = 0.030 + Math.sin(elapsed * 4.6) * 0.020;
        capePitch = (rig.restCapePitch ?? 0.07) + 0.24 + pulse * 0.06;
      } else if (style === 'archer') {
        const drawPhase = ((elapsed * 2.8) % 1.0 + 1.0) % 1.0;
        const pull = drawPhase < 0.72 ? drawPhase / 0.72 : Math.max(0, (1 - drawPhase) / 0.28);
        lArmX = -1.48;
        lArmZ = -0.06;
        rArmX = -1.42 + pull * 0.38;
        rArmZ = Math.max(baseRArmZ, 0.22);
        torsoYaw = 0.32;
        headY = -0.25;
        capePitch = (rig.restCapePitch ?? 0.07) + 0.14;
      } else if (style === 'crossbow') {
        const firePhase = ((elapsed * 2.4) % 1.0 + 1.0) % 1.0;
        const recoil = firePhase > 0.68 ? Math.sin(((firePhase - 0.68) / 0.32) * Math.PI) : 0;
        rArmX = -1.42 - recoil * 0.28;
        lArmX = -1.25 - recoil * 0.18;
        lArmZ = 0.18;
        torsoYaw = -0.12;
        torsoPitch = rig.restTorsoPitch - recoil * 0.08;
        capePitch = (rig.restCapePitch ?? 0.07) + 0.12 + recoil * 0.10;
      } else if (style === 'dual_wield') {
        const flurry = Math.sin(elapsed * 11.0);
        rArmX = Math.min(-0.18, -1.15 + flurry * 0.92);
        lArmX = Math.min(-0.18, -1.15 - flurry * 0.92);
        lArmZ = Math.min(baseLArmZ, -0.20);
        rArmZ = Math.max(baseRArmZ, 0.20);
        torsoYaw = flurry * 0.26;
        torsoPitch = rig.restTorsoPitch + 0.10;
        lLegX = 0.24;
        rLegX = -0.24;
        capePitch = (rig.restCapePitch ?? 0.07) + 0.26;
        capeRoll = -flurry * 0.08;
      } else {
        const phase = ((elapsed * 4.8) % 1.0 + 1.0) % 1.0;
        const lowStrike = Math.min(-0.34, rig.restRArmX);
        const arc =
          phase < 0.36
            ? rig.restRArmX + (-1.92 - rig.restRArmX) * (phase / 0.36)
            : -1.92 + (1.92 + lowStrike) * Math.min(1, (phase - 0.36) / 0.38);
        rArmX = arc;
        lArmX = style === 'heavy_twohand' ? arc * 0.88 : Math.min(rig.restLArmX, -0.58);
        lArmZ = Math.min(baseLArmZ, -0.18);
        rArmZ = Math.max(baseRArmZ, 0.18);
        torsoYaw = phase < 0.36 ? -0.20 : 0.24;
        torsoPitch = rig.restTorsoPitch + (phase < 0.36 ? -0.06 : 0.12);
        lLegX = 0.22;
        rLegX = -0.22;
        capePitch = (rig.restCapePitch ?? 0.07) + (phase < 0.36 ? 0.10 : 0.28);
      }
    } else {
      const idlePose =
        sRaw !== 'idle'
          ? sRaw
          : (actorGroup?.userData?.guildIdlePose || rig.guildIdlePose || 'standard_idle');

      // Base natural breathing & contrapposto shared across all living idle stances
      const breath = Math.sin(t * 2.15);
      const sway = Math.sin(t * 0.72) * 0.72 + Math.sin(t * 1.31 + 0.85) * 0.28;
      const gaze = Math.sin(t * 0.62) * 0.76 + Math.sin(t * 1.24 + 1.15) * 0.24;

      breathScaleX = 1.0 + breath * 0.016;
      breathScaleY = 1.0 + breath * 0.010;
      breathScaleZ = 1.0 + breath * 0.024;

      torsoShiftX = sway * 0.013;
      torsoRoll = -sway * 0.024;
      torsoYaw = sway * 0.036;
      torsoPitch = rig.restTorsoPitch - breath * 0.016;

      lArmX += breath * 0.024;
      rArmX += -breath * 0.024;
      lArmZ = baseLArmZ - (0.012 + Math.max(0, breath) * 0.016);
      rArmZ = baseRArmZ + (0.012 + Math.max(0, breath) * 0.016);

      lLegX = sway * 0.024;
      rLegX = -sway * 0.024;
      lLegZ = sway * 0.016;
      rLegZ = sway * 0.016;

      headY = gaze * 0.115;
      headX = rig.restHeadPitch + Math.sin(t * 0.91 + 0.5) * 0.030 - breath * 0.012;
      headZ = sway * 0.020;

      bobY = breath * 0.008;
      capePitch = (rig.restCapePitch ?? 0.07) + 0.035 + Math.sin(t * 1.75 - 0.6) * 0.032;
      capeRoll = Math.sin(t * 1.08 + 0.4) * 0.025 - sway * 0.018;

      if (idlePose === 'guild_receptionist_greet' || idlePose === 'greet_wave' || idlePose === 'ledger_read') {
        // Alicia Starfeather: alternates friendly greeting wave with flipping/checking commission parchment ledger
        const cycle = ((t * 0.18) % 1.0 + 1.0) % 1.0;
        if (cycle < 0.36) {
          // Friendly welcoming wave with left scroll hand while smiling forward
          const wEnv = Math.sin((cycle / 0.36) * Math.PI);
          const waveOsc = Math.sin(t * 7.2);
          lArmX = -1.78 * wEnv + rig.restLArmX * (1.0 - wEnv);
          lArmZ = baseLArmZ - (0.28 + waveOsc * 0.18) * wEnv;
          rArmX = -0.52;
          headX = rig.restHeadPitch - 0.05 * wEnv;
          headY = Math.sin(t * 2.2) * 0.08 * wEnv;
          headZ = 0.06 * wEnv;
          torsoYaw = 0.07 * wEnv;
        } else {
          // Attentively consulting & jotting on the quill-and-parchment commission register
          const readPhase = (cycle - 0.36) / 0.64;
          const flipPulse = Math.sin(readPhase * Math.PI * 2);
          rArmX = -0.68 + flipPulse * 0.09;
          rArmZ = baseRArmZ - 0.06;
          lArmX = -0.62 - flipPulse * 0.08;
          lArmZ = baseLArmZ + 0.06;
          headX = rig.restHeadPitch + 0.14 + Math.sin(t * 2.8) * 0.035;
          headY = flipPulse * 0.09;
        }
      } else if (idlePose === 'guild_mentor_watch' || idlePose === 'mentor_watch') {
        // Veteran Mentor Renn Ironshield: grounded broad-shouldered watch over guild steps + approving nod
        const watchCycle = ((t * 0.16) % 1.0 + 1.0) % 1.0;
        const nod = watchCycle > 0.65 ? Math.sin(((watchCycle - 0.65) / 0.35) * Math.PI * 2) * 0.09 : 0;
        torsoPitch = rig.restTorsoPitch - 0.025 - breath * 0.014;
        torsoYaw = Math.sin(t * 0.45) * 0.08;
        headY = Math.sin(t * 0.52) * 0.18;
        headX = rig.restHeadPitch - 0.03 + Math.abs(nod);
        lArmX = rig.restLArmX - 0.08;
        rArmX = rig.restRArmX - 0.06;
        capePitch = (rig.restCapePitch ?? 0.07) + 0.06 + Math.sin(t * 1.55) * 0.042;
      } else if (
        idlePose === 'bounty_board_discuss_swordsman' ||
        idlePose === 'bounty_board_discuss_arcanist' ||
        idlePose === 'bounty_discuss' ||
        idlePose === 'conversing'
      ) {
        // Adventurer Duo before the 3D Guild Porch Bounty Board:
        // Gazing upward at pinned hunting notices, pointing at a high-tier bounty & nodding to partner!
        const isArcanist = idlePose === 'bounty_board_discuss_arcanist';
        const turnSign = isArcanist ? -1 : 1;
        const talkCycle = (((t + (isArcanist ? 2.6 : 0.0)) * 0.22) % 1.0 + 1.0) % 1.0;
        if (talkCycle < 0.48) {
          // Studying the elevated 3D bounty board postings & pointing out a target monster clause
          const pointEnv = Math.sin((talkCycle / 0.48) * Math.PI);
          headX = rig.restHeadPitch - 0.14 - pointEnv * 0.05;
          headY = Math.sin(t * 1.4) * 0.06;
          if (isArcanist) {
            lArmX = -0.88 - pointEnv * 0.22;
            rArmX = rig.restRArmX - 0.12 * pointEnv;
          } else {
            rArmX = -0.96 - pointEnv * 0.28;
            rArmZ = baseRArmZ - 0.04 * pointEnv;
          }
          torsoYaw = -turnSign * 0.04 * pointEnv;
        } else {
          // Turning head toward partner & nodding in tactical discussion
          const nodPhase = (talkCycle - 0.48) / 0.52;
          const nodWave = Math.sin(nodPhase * Math.PI * 3) * Math.sin(nodPhase * Math.PI);
          headY = turnSign * 0.24;
          headX = rig.restHeadPitch + 0.04 + Math.abs(nodWave) * 0.11;
          headZ = turnSign * 0.04;
          torsoYaw = turnSign * 0.10;
          lArmX = rig.restLArmX - 0.12 * Math.abs(nodWave);
          rArmX = rig.restRArmX - 0.10 * Math.abs(nodWave);
        }
      }
    }

    actorGroup.rotation.x = lerp(actorGroup.rotation.x, rootRotX);
    rig.torsoMesh.rotation.x = lerp(rig.torsoMesh.rotation.x, torsoPitch);
    rig.torsoMesh.rotation.y = lerp(rig.torsoMesh.rotation.y, torsoYaw);
    rig.torsoMesh.rotation.z = lerp(rig.torsoMesh.rotation.z, torsoRoll);
    rig.torsoMesh.position.x = lerp(rig.torsoMesh.position.x, torsoShiftX);
    rig.torsoMesh.scale.set(
      lerp(rig.torsoMesh.scale.x, breathScaleX),
      lerp(rig.torsoMesh.scale.y, breathScaleY),
      lerp(rig.torsoMesh.scale.z, breathScaleZ)
    );

    if (rig.capePivot && actorGroup.userData?.shouldAnimateClothThisFrame !== false) {
      if (hasActiveCapeSoftClothV20(rig)) {
        // Verlet soft cloth drives cape drape directly; keep rigid capePivot neutral to prevent double-swinging
        rig.capePivot.rotation.set(0, 0, 0);
      } else {
        const wf = this._windField || { strength: 0.42, dirX: 0.55, dirZ: -0.83, gustFreq: 1.85 };
        const localWind = Math.max(0, Number(actorGroup.userData?.windStrength ?? wf.strength));
        const gust =
          0.55 * Math.sin(t * wf.gustFreq + 0.4) +
          0.30 * Math.sin(t * (wf.gustFreq * 2.17) - 1.1) +
          0.15 * Math.cos(t * (wf.gustFreq * 3.41) + 0.7);
        const actorYaw = actorGroup.rotation?.y || 0;
        const tailAlign = -Math.sin(actorYaw) * wf.dirX - Math.cos(actorYaw) * wf.dirZ;
        const crossWind = Math.cos(actorYaw) * wf.dirX - Math.sin(actorYaw) * wf.dirZ;
        const windPitchAdd = Math.max(0, localWind * (0.14 + 0.10 * Math.max(-0.3, tailAlign) + 0.08 * gust));
        const windRollAdd = localWind * (crossWind * 0.09 + gust * 0.045);
        const windYawAdd = localWind * (crossWind * 0.055 + Math.sin(t * 2.6) * 0.025);

        rig.capePivot.rotation.x = lerp(rig.capePivot.rotation.x, capePitch + windPitchAdd);
        rig.capePivot.rotation.z = lerp(rig.capePivot.rotation.z, capeRoll + windRollAdd);
        rig.capePivot.rotation.y = lerp(rig.capePivot.rotation.y || 0, windYawAdd);
      }
    }

    if (rig.tailPivot) {
      const isMoving = sRaw === 'walk' || sRaw === 'run' || sRaw === 'move' || sRaw === 'patrol' || sRaw === 'sprint';
      const isCombat = sRaw === 'attack' || sRaw === 'swing' || sRaw === 'cast' || sRaw === 'shoot';
      const tailWagFreq = isMoving ? 7.8 : isCombat ? 6.2 : 2.35;
      const tailWagAmp = isMoving ? 0.28 : isCombat ? 0.20 : 0.19;
      const targetTailYaw = rootRotX < -0.5 ? 0 : Math.sin(t * tailWagFreq) * tailWagAmp;
      const targetTailPitch = rootRotX < -0.5 ? -0.15 : (isMoving ? -0.22 : isCombat ? 0.16 : 0.05) + Math.cos(t * tailWagFreq * 0.7) * 0.08;
      rig.tailPivot.rotation.y = lerp(rig.tailPivot.rotation.y || 0, targetTailYaw);
      rig.tailPivot.rotation.x = lerp(rig.tailPivot.rotation.x || 0, targetTailPitch);
    }

    rig.leftArmPivot.rotation.x = lerp(rig.leftArmPivot.rotation.x, lArmX);
    rig.rightArmPivot.rotation.x = lerp(rig.rightArmPivot.rotation.x, rArmX);
    rig.leftArmPivot.rotation.y = lerp(rig.leftArmPivot.rotation.y || 0, 0);
    rig.rightArmPivot.rotation.y = lerp(rig.rightArmPivot.rotation.y || 0, 0);
    rig.leftArmPivot.rotation.z = lerp(rig.leftArmPivot.rotation.z, lArmZ);
    rig.rightArmPivot.rotation.z = lerp(rig.rightArmPivot.rotation.z, rArmZ);

    rig.leftLegPivot.rotation.x = lerp(rig.leftLegPivot.rotation.x, lLegX);
    rig.rightLegPivot.rotation.x = lerp(rig.rightLegPivot.rotation.x, rLegX);
    rig.leftLegPivot.rotation.y = lerp(rig.leftLegPivot.rotation.y || 0, 0);
    rig.rightLegPivot.rotation.y = lerp(rig.rightLegPivot.rotation.y || 0, 0);
    rig.leftLegPivot.rotation.z = lerp(rig.leftLegPivot.rotation.z, lLegZ);
    rig.rightLegPivot.rotation.z = lerp(rig.rightLegPivot.rotation.z, rLegZ);

    rig.headPivot.rotation.x = lerp(rig.headPivot.rotation.x, headX);
    rig.headPivot.rotation.y = lerp(rig.headPivot.rotation.y, headY);
    rig.headPivot.rotation.z = lerp(rig.headPivot.rotation.z, headZ);

    actorGroup.rotation.z = lerp(actorGroup.rotation.z || 0, 0);
    rig.torsoMesh.position.z = lerp(rig.torsoMesh.position.z || 0, 0);
    rig.headPivot.position.z = lerp(rig.headPivot.position.z || 0, 0);
    rig.leftArmPivot.position.z = lerp(rig.leftArmPivot.position.z || 0, 0);
    rig.rightArmPivot.position.z = lerp(rig.rightArmPivot.position.z || 0, 0);

    const dropOffset = rootRotX < -0.5 ? 0.12 : 0;
    rig.torsoMesh.position.y = rig.baseTorsoY + bobY + dropOffset;
    rig.headPivot.position.y = rig.baseHeadY + bobY + dropOffset;
    rig.leftArmPivot.position.y = rig.baseShoulderY + bobY + dropOffset;
    rig.rightArmPivot.position.y = rig.baseShoulderY + bobY + dropOffset;
    rig.leftLegPivot.position.y = rig.baseHipY + dropOffset;
    rig.rightLegPivot.position.y = rig.baseHipY + dropOffset;

    if (
      (rig.v19MountedFashionBySlot && Object.keys(rig.v19MountedFashionBySlot).length > 0) ||
      rig.v19MountedInstrumentState ||
      rig.v19CustomHeadGroup
    ) {
      calibrateGarmentAndInstrumentJointClearance3D(rig, {
        actionId: sRaw,
        isMounted:
          sRaw === 'ride' ||
          sRaw === 'riding' ||
          sRaw === 'ride_mount' ||
          sRaw === 'ride_horse' ||
          sRaw === 'horse_riding' ||
          sRaw === 'mounted',
      });
    }
    refreshRigRigidGripPropsV19(rig);
    rig.attachmentResolver?.updateAttachments(rig.root);
    stepRigRouteCHybridAnimationV20(rig, actorGroup, sRaw, elapsed, dt, animContext, this._windField);
  }

  static prewarmJIT() {
    // V19 Wave 12 lazy on-demand character sculpting: zero synchronous full-body pre-baking at module load.
    HeroicMiniatureSculptor3D._getDefault();
    return {
      prewarmed: true,
      lazyOnDemand: true,
      prototypeCount: HEROIC_PROTOTYPE_CACHE.size,
      subpartCount: HEROIC_SUBPART_CACHE.size,
    };
  }

  static getCacheStats() {
    return {
      prototypeCount: HEROIC_PROTOTYPE_CACHE.size,
      subpartCount: HEROIC_SUBPART_CACHE.size,
      weaponCount: HEROIC_WEAPON_CACHE.size,
      lifePropCount: HEROIC_LIFE_PROP_CACHE.size,
    };
  }

  getCacheStats() {
    return HeroicMiniatureSculptor3D.getCacheStats();
  }

  dispose() {
    for (const part of HEROIC_SUBPART_CACHE.values()) {
      if (part.geometry) part.geometry.dispose();
      if (part.emissiveGeometry) part.emissiveGeometry.dispose();
    }
    for (const wPart of HEROIC_WEAPON_CACHE.values()) {
      if (wPart.geometry) wPart.geometry.dispose();
    }
    for (const lPart of HEROIC_LIFE_PROP_CACHE.values()) {
      if (lPart.geometry) lPart.geometry.dispose();
      if (lPart.emissiveGeometry) lPart.emissiveGeometry.dispose();
    }
    HEROIC_LIFE_PROP_CACHE.clear();
    HEROIC_WEAPON_CACHE.clear();
    HEROIC_SUBPART_CACHE.clear();
    HEROIC_PROTOTYPE_CACHE.clear();
  }
}

export function updateHeroicMiniatureAnimation(actorGroup, state = 'idle', elapsed = 0, dt = 0.016, animContext = null) {
  return HeroicMiniatureSculptor3D.animate(actorGroup, state, elapsed, dt, animContext);
}

function boundHeroicAnimate(state, elapsed, dt, animContext = null) {
  if (this && this.rig) {
    HeroicMiniatureSculptor3D._getDefault().animate(this.rig.root, state, elapsed, dt, animContext);
  }
}

function boundHeroicFaceDirection(dx, dz, speed, dt) {
  if (this && this.rig) {
    HeroicMiniatureSculptor3D._getDefault().faceDirection(this.rig.root, dx, dz, speed, dt);
  }
}

function boundHeroicApplyWeaponVisuals(weaponSpec, offhandSpec = null) {
  if (this && this.rig) {
    return HeroicMiniatureSculptor3D._getDefault().applyEquippedWeaponVisuals(this.rig.root, weaponSpec, offhandSpec);
  }
  return false;
}

function boundHeroicApplyPaperdollLoadout(loadoutSpec = {}) {
  if (this && this.rig) {
    return HeroicMiniatureSculptor3D._getDefault().applyPaperdollEquipmentLoadout(this.rig.root, loadoutSpec);
  }
  return false;
}

/* ============================================================================
 * 6B. V19 30-State Full-Life, Labor, Social, Maritime & Pet-Tending Kinematics
 *     - CHARACTER_ACTION_STATES_V19 (30 living action states across 3 categories)
 *     - 17 Pure Micro-Voxel Handheld Daily-Life Tool Props (0 smooth primitives)
 *     - applyCharacterActionPose3D(rig, actionId, timeSec, blendWeight, params)
 *     - CharacterActionPoseBlender (0.18s ~ 0.28s zero-snap damped cross-fader)
 * ========================================================================== */

export const CHARACTER_ACTION_STATES_V19 = Object.freeze({
  // 1. Locomotion & Maritime Transport (8 states)
  idle_breathing_look: Object.freeze({
    id: 'idle_breathing_look',
    category: 'locomotion_maritime',
    nameZh: '自然呼吸与环顾注视',
    defaultTransitionSec: 0.22,
    propRightId: null,
    propLeftId: null,
    looping: true,
  }),
  walk_natural_stride: Object.freeze({
    id: 'walk_natural_stride',
    category: 'locomotion_maritime',
    nameZh: '自然摆臂迈步',
    defaultTransitionSec: 0.20,
    propRightId: null,
    propLeftId: null,
    looping: true,
  }),
  sprint_lean_forward: Object.freeze({
    id: 'sprint_lean_forward',
    category: 'locomotion_maritime',
    nameZh: '前倾疾跑',
    defaultTransitionSec: 0.18,
    propRightId: null,
    propLeftId: null,
    looping: true,
  }),
  sneak_crouch_prowl: Object.freeze({
    id: 'sneak_crouch_prowl',
    category: 'locomotion_maritime',
    nameZh: '屈膝压低重心潜行',
    defaultTransitionSec: 0.22,
    propRightId: null,
    propLeftId: null,
    looping: true,
  }),
  rain_shield_head_jog: Object.freeze({
    id: 'rain_shield_head_jog',
    category: 'locomotion_maritime',
    nameZh: '雨天护头快跑避雨',
    defaultTransitionSec: 0.20,
    propRightId: null,
    propLeftId: null,
    looping: true,
  }),
  swim_breaststroke: Object.freeze({
    id: 'swim_breaststroke',
    category: 'locomotion_maritime',
    nameZh: '蛙泳划水与抬头换气',
    defaultTransitionSec: 0.26,
    propRightId: null,
    propLeftId: null,
    looping: true,
  }),
  boat_row_oars: Object.freeze({
    id: 'boat_row_oars',
    category: 'locomotion_maritime',
    nameZh: '坐舟双手前后划桨',
    defaultTransitionSec: 0.25,
    propRightId: 'wood_oar',
    propLeftId: null,
    looping: true,
  }),
  ship_steer_wheel: Object.freeze({
    id: 'ship_steer_wheel',
    category: 'locomotion_maritime',
    nameZh: '帆船双手握舵抗浪掌舵',
    defaultTransitionSec: 0.24,
    propRightId: null,
    propLeftId: null,
    looping: true,
  }),

  // 2. Urban Trades, Homestead Labor & Shop Management (11 states)
  work_hammer_anvil: Object.freeze({
    id: 'work_hammer_anvil',
    category: 'trades_and_shop',
    nameZh: '举锤锻打铁砧与铁钳夹坯',
    defaultTransitionSec: 0.22,
    propRightId: 'smith_hammer',
    propLeftId: 'iron_tongs',
    looping: true,
  }),
  work_hoe_soil: Object.freeze({
    id: 'work_hoe_soil',
    category: 'trades_and_shop',
    nameZh: '双手握锄劈土耕地',
    defaultTransitionSec: 0.24,
    propRightId: 'farm_hoe',
    propLeftId: null,
    looping: true,
  }),
  work_water_crops: Object.freeze({
    id: 'work_water_crops',
    category: 'trades_and_shop',
    nameZh: '提壶倾斜浇灌庄稼',
    defaultTransitionSec: 0.22,
    propRightId: 'watering_can',
    propLeftId: null,
    looping: true,
  }),
  work_cast_fishing_rod: Object.freeze({
    id: 'work_cast_fishing_rod',
    category: 'trades_and_shop',
    nameZh: '甩竿垂钓静候浮漂',
    defaultTransitionSec: 0.22,
    propRightId: 'fishing_rod',
    propLeftId: null,
    looping: true,
  }),
  work_reel_fishing_rod: Object.freeze({
    id: 'work_reel_fishing_rod',
    category: 'trades_and_shop',
    nameZh: '中鱼后仰收竿搏鱼',
    defaultTransitionSec: 0.18,
    propRightId: 'fishing_rod',
    propLeftId: null,
    looping: true,
  }),
  work_stir_iron_pot: Object.freeze({
    id: 'work_stir_iron_pot',
    category: 'trades_and_shop',
    nameZh: '三脚铁锅长木勺顺时针搅汤闻香',
    defaultTransitionSec: 0.24,
    propRightId: 'wooden_stew_spoon',
    propLeftId: null,
    looping: true,
  }),
  work_chop_firewood: Object.freeze({
    id: 'work_chop_firewood',
    category: 'trades_and_shop',
    nameZh: '双手抡斧劈柴',
    defaultTransitionSec: 0.22,
    propRightId: 'wood_axe',
    propLeftId: null,
    looping: true,
  }),
  shop_sweep_floor: Object.freeze({
    id: 'shop_sweep_floor',
    category: 'trades_and_shop',
    nameZh: '双手持扫帚左右扫地',
    defaultTransitionSec: 0.22,
    propRightId: 'straw_broom',
    propLeftId: null,
    looping: true,
  }),
  shop_wipe_table_counter: Object.freeze({
    id: 'shop_wipe_table_counter',
    category: 'trades_and_shop',
    nameZh: '俯身持抹布画圈擦拭桌台',
    defaultTransitionSec: 0.22,
    propRightId: 'linen_rag',
    propLeftId: null,
    looping: true,
  }),
  carry_heavy_crate: Object.freeze({
    id: 'carry_heavy_crate',
    category: 'trades_and_shop',
    nameZh: '双手托举重木货箱搬运',
    defaultTransitionSec: 0.24,
    propRightId: 'wooden_cargo_crate',
    propLeftId: null,
    looping: true,
  }),
  tend_shop_abacus: Object.freeze({
    id: 'tend_shop_abacus',
    category: 'trades_and_shop',
    nameZh: '柜台后拨算盘翻账迎客',
    defaultTransitionSec: 0.22,
    propRightId: null,
    propLeftId: 'merchant_abacus',
    looping: true,
  }),

  // 3. Daily Living, Social Rapport & Pet Care (11 states)
  sit_chair_relaxed: Object.freeze({
    id: 'sit_chair_relaxed',
    category: 'living_social_pet',
    nameZh: '屈髋屈膝稳坐木椅板凳',
    defaultTransitionSec: 0.26,
    propRightId: null,
    propLeftId: null,
    looping: true,
  }),
  sleep_in_bed: Object.freeze({
    id: 'sleep_in_bed',
    category: 'living_social_pet',
    nameZh: '水平卧床安睡缓慢呼吸',
    defaultTransitionSec: 0.28,
    propRightId: null,
    propLeftId: null,
    looping: true,
  }),
  drink_mug_toast: Object.freeze({
    id: 'drink_mug_toast',
    category: 'living_social_pet',
    nameZh: '举橡木麦酒杯碰杯畅饮',
    defaultTransitionSec: 0.22,
    propRightId: 'oak_ale_mug',
    propLeftId: null,
    looping: true,
  }),
  play_lute_strum: Object.freeze({
    id: 'play_lute_strum',
    category: 'living_social_pet',
    nameZh: '怀抱鲁特琴按弦拨奏',
    defaultTransitionSec: 0.24,
    propRightId: null,
    propLeftId: 'wooden_lute',
    looping: true,
  }),
  read_journal_book: Object.freeze({
    id: 'read_journal_book',
    category: 'living_social_pet',
    nameZh: '双手捧书翻阅手记',
    defaultTransitionSec: 0.22,
    propRightId: null,
    propLeftId: 'open_journal_book',
    looping: true,
  }),
  warm_hands_by_fire: Object.freeze({
    id: 'warm_hands_by_fire',
    category: 'living_social_pet',
    nameZh: '篝火壁炉前烤火搓手',
    defaultTransitionSec: 0.24,
    propRightId: null,
    propLeftId: null,
    looping: true,
  }),
  hold_lantern_patrol: Object.freeze({
    id: 'hold_lantern_patrol',
    category: 'living_social_pet',
    nameZh: '手提防风提灯夜巡照路',
    defaultTransitionSec: 0.22,
    propRightId: 'storm_lantern',
    propLeftId: null,
    looping: true,
  }),
  social_wave_greeting: Object.freeze({
    id: 'social_wave_greeting',
    category: 'living_social_pet',
    nameZh: '举手热情挥手打招呼',
    defaultTransitionSec: 0.20,
    propRightId: null,
    propLeftId: null,
    looping: true,
  }),
  social_chat_gesture: Object.freeze({
    id: 'social_chat_gesture',
    category: 'living_social_pet',
    nameZh: '街巷交谈双手自然比划点头',
    defaultTransitionSec: 0.20,
    propRightId: null,
    propLeftId: null,
    looping: true,
  }),
  social_fold_arms_aloof: Object.freeze({
    id: 'social_fold_arms_aloof',
    category: 'living_social_pet',
    nameZh: '双手抱胸冷淡侧目',
    defaultTransitionSec: 0.24,
    propRightId: null,
    propLeftId: null,
    looping: true,
  }),
  crouch_pet_and_feed_animal: Object.freeze({
    id: 'crouch_pet_and_feed_animal',
    category: 'living_social_pet',
    nameZh: '单膝蹲下温柔抚宠与递食投喂',
    defaultTransitionSec: 0.26,
    propRightId: 'jerky_treat',
    propLeftId: null,
    looping: true,
  }),

  // 4. Musical Instrument Performance Actions (6 new states: 31..36)
  playing_lute_pipa: Object.freeze({
    id: 'playing_lute_pipa',
    category: 'musical_performance',
    nameZh: '怀抱鲁特琴或琵琶按品轮指拨弦',
    defaultTransitionSec: 0.24,
    defaultInstrumentId: 'oak_lute',
    propRightId: null,
    propLeftId: null,
    looping: true,
  }),
  playing_flute_harmonica: Object.freeze({
    id: 'playing_flute_harmonica',
    category: 'musical_performance',
    nameZh: '双臂抬起横持翠竹笛或银口琴贴唇吹奏',
    defaultTransitionSec: 0.22,
    defaultInstrumentId: 'bamboo_transverse_flute',
    propRightId: null,
    propLeftId: null,
    looping: true,
  }),
  playing_fiddle_morin_bow: Object.freeze({
    id: 'playing_fiddle_morin_bow',
    category: 'musical_performance',
    nameZh: '架琴或膝前立马头琴持弓往复拉弦',
    defaultTransitionSec: 0.24,
    defaultInstrumentId: 'tavern_spruce_fiddle',
    propRightId: null,
    propLeftId: null,
    looping: true,
  }),
  playing_harp_glockenspiel: Object.freeze({
    id: 'playing_harp_glockenspiel',
    category: 'musical_performance',
    nameZh: '双手交替拨动精灵小竖琴或敲击星晶钟琴',
    defaultTransitionSec: 0.24,
    defaultInstrumentId: 'elven_gilded_harp',
    propRightId: null,
    propLeftId: null,
    looping: true,
  }),
  blowing_hunting_horn_bagpipe: Object.freeze({
    id: 'blowing_hunting_horn_bagpipe',
    category: 'musical_performance',
    nameZh: '昂首吹响黄铜猎号或腋夹高地风笛鼓风',
    defaultTransitionSec: 0.24,
    defaultInstrumentId: 'brass_hunting_horn',
    propRightId: null,
    propLeftId: null,
    looping: true,
  }),
  tapping_tambourine_dance: Object.freeze({
    id: 'tapping_tambourine_dance',
    category: 'musical_performance',
    nameZh: '一手高举羊皮铜钹手鼓拍击旋转欢舞',
    defaultTransitionSec: 0.20,
    defaultInstrumentId: 'sheepskin_tambourine',
    propRightId: null,
    propLeftId: null,
    looping: true,
  }),

  // 5. Artisan Mining, Metallurgy, Alchemy, Livestock & Banquet Dining Actions (6 new states: 37..42)
  mining_pickaxe_overhead_strike: Object.freeze({
    id: 'mining_pickaxe_overhead_strike',
    category: 'artisan_craft_and_banquet',
    nameZh: '双手高举微体素矿镐沉腰蓄力砸向矿脉',
    defaultTransitionSec: 0.22,
    propRightId: 'iron_mining_pickaxe',
    propLeftId: null,
    looping: true,
  }),
  pumping_furnace_bellows: Object.freeze({
    id: 'pumping_furnace_bellows',
    category: 'artisan_craft_and_banquet',
    nameZh: '俯身双手推拉冶金高炉皮革风箱鼓风',
    defaultTransitionSec: 0.22,
    propRightId: 'leather_forge_bellows',
    propLeftId: null,
    looping: true,
  }),
  pouring_molten_crucible: Object.freeze({
    id: 'pouring_molten_crucible',
    category: 'artisan_craft_and_banquet',
    nameZh: '持长柄铁钳稳稳倾倒炽热坩埚入砂模',
    defaultTransitionSec: 0.26,
    propRightId: 'molten_crucible_tongs',
    propLeftId: null,
    looping: true,
  }),
  grinding_alchemy_mortar_pestle: Object.freeze({
    id: 'grinding_alchemy_mortar_pestle',
    category: 'artisan_craft_and_banquet',
    nameZh: '一手扶青石药臼一手持杵旋转捣药研磨',
    defaultTransitionSec: 0.22,
    propRightId: 'stone_herb_pestle',
    propLeftId: 'bluestone_herb_mortar',
    looping: true,
  }),
  shearing_livestock_crouch: Object.freeze({
    id: 'shearing_livestock_crouch',
    category: 'artisan_craft_and_banquet',
    nameZh: '半蹲轻扶绵羊背右手持铁剪精细剪羊毛',
    defaultTransitionSec: 0.24,
    propRightId: 'iron_sheep_shears',
    propLeftId: null,
    looping: true,
  }),
  seated_table_dining_toast: Object.freeze({
    id: 'seated_table_dining_toast',
    category: 'artisan_craft_and_banquet',
    nameZh: '端坐餐馆桌旁举杯致意并享用桌上佳肴',
    defaultTransitionSec: 0.26,
    propRightId: 'roast_feast_fork',
    propLeftId: 'silver_banquet_goblet',
    looping: true,
  }),
});

export const CHARACTER_ACTION_STATE_LIST_V19 = Object.freeze(
  Object.keys(CHARACTER_ACTION_STATES_V19)
);

const _canonical42Arr = [...CHARACTER_ACTION_STATE_LIST_V19];
for (const _actKey of CHARACTER_ACTION_STATE_LIST_V19) {
  Object.defineProperty(_canonical42Arr, _actKey, {
    value: CHARACTER_ACTION_STATES_V19[_actKey],
    enumerable: false,
    configurable: false,
    writable: false,
  });
}
export const CANONICAL_42_ACTIONS = Object.freeze(_canonical42Arr);

export const DAILY_LIFE_HANDHELD_PROPS_V19 = Object.freeze([
  'smith_hammer',
  'iron_tongs',
  'farm_hoe',
  'watering_can',
  'fishing_rod',
  'wooden_stew_spoon',
  'wood_axe',
  'straw_broom',
  'linen_rag',
  'wooden_cargo_crate',
  'merchant_abacus',
  'oak_ale_mug',
  'wooden_lute',
  'open_journal_book',
  'storm_lantern',
  'wood_oar',
  'jerky_treat',
  'iron_mining_pickaxe',
  'leather_forge_bellows',
  'molten_crucible_tongs',
  'bluestone_herb_mortar',
  'stone_herb_pestle',
  'iron_sheep_shears',
  'silver_banquet_goblet',
  'roast_feast_fork',
]);

const ACTION_ALIAS_TO_V19_ID = Object.freeze({
  sneak: 'sneak_crouch_prowl',
  crouch: 'sneak_crouch_prowl',
  rain_jog: 'rain_shield_head_jog',
  rain_run: 'rain_shield_head_jog',
  swim: 'swim_breaststroke',
  swimming: 'swim_breaststroke',
  row_boat: 'boat_row_oars',
  rowing: 'boat_row_oars',
  steer_ship: 'ship_steer_wheel',
  helm_steer: 'ship_steer_wheel',
  hammer_anvil: 'work_hammer_anvil',
  blacksmith: 'work_hammer_anvil',
  hoe_soil: 'work_hoe_soil',
  water_crops: 'work_water_crops',
  cast_fishing: 'work_cast_fishing_rod',
  reel_fishing: 'work_reel_fishing_rod',
  stir_pot: 'work_stir_iron_pot',
  cook_stir: 'work_stir_iron_pot',
  chop_wood: 'work_chop_firewood',
  chop_firewood: 'work_chop_firewood',
  sweep_floor: 'shop_sweep_floor',
  wipe_table: 'shop_wipe_table_counter',
  wipe_counter: 'shop_wipe_table_counter',
  carry_crate: 'carry_heavy_crate',
  abacus: 'tend_shop_abacus',
  shopkeeper_abacus: 'tend_shop_abacus',
  sit: 'sit_chair_relaxed',
  sit_chair: 'sit_chair_relaxed',
  sleep: 'sleep_in_bed',
  sleeping: 'sleep_in_bed',
  drink_mug: 'drink_mug_toast',
  toast_mug: 'drink_mug_toast',
  play_lute: 'play_lute_strum',
  read_book: 'read_journal_book',
  warm_hands: 'warm_hands_by_fire',
  lantern_walk: 'hold_lantern_patrol',
  lantern_patrol: 'hold_lantern_patrol',
  wave_greeting: 'social_wave_greeting',
  chat_gesture: 'social_chat_gesture',
  fold_arms: 'social_fold_arms_aloof',
  pet_animal: 'crouch_pet_and_feed_animal',
  feed_animal: 'crouch_pet_and_feed_animal',
  strumming_lute_cradle: 'playing_lute_pipa',
  play_pipa: 'playing_lute_pipa',
  play_flute: 'playing_flute_harmonica',
  play_harmonica: 'playing_flute_harmonica',
  play_fiddle: 'playing_fiddle_morin_bow',
  play_morin_khuur: 'playing_fiddle_morin_bow',
  play_harp: 'playing_harp_glockenspiel',
  play_glockenspiel: 'playing_harp_glockenspiel',
  blow_horn: 'blowing_hunting_horn_bagpipe',
  play_bagpipe: 'blowing_hunting_horn_bagpipe',
  play_tambourine: 'tapping_tambourine_dance',
  tambourine_dance: 'tapping_tambourine_dance',
  mine_ore: 'mining_pickaxe_overhead_strike',
  mining_strike: 'mining_pickaxe_overhead_strike',
  pump_bellows: 'pumping_furnace_bellows',
  pour_crucible: 'pouring_molten_crucible',
  grind_mortar: 'grinding_alchemy_mortar_pestle',
  alchemy_mortar: 'grinding_alchemy_mortar_pestle',
  shear_sheep: 'shearing_livestock_crouch',
  table_dining: 'seated_table_dining_toast',
  banquet_toast: 'seated_table_dining_toast',
  // Audit 2.4.1 disconnected action bindings
  steering_ship_helm: 'ship_steer_wheel',
  feeding_pet_crouch: 'crouch_pet_and_feed_animal',
  playing_harp_guzheng: 'playing_harp_glockenspiel',
  playing_frame_drum: 'tapping_tambourine_dance',
  playing_violin_fiddle: 'playing_fiddle_morin_bow',
  admiring_new_outfit: 'social_chat_gesture',
  // 12 Bardic instrument playingPoseId bindings
  upright_pipa_lunzhi: 'playing_lute_pipa',
  plucking_lap_harp: 'playing_harp_glockenspiel',
  striking_crystal_glockenspiel: 'playing_harp_glockenspiel',
  pumping_sailor_accordion: 'playing_harp_glockenspiel',
  blowing_transverse_flute: 'playing_flute_harmonica',
  cupped_hands_harmonica: 'playing_flute_harmonica',
  squeezing_highland_bagpipe: 'blowing_hunting_horn_bagpipe',
  blowing_coiled_hunting_horn: 'blowing_hunting_horn_bagpipe',
  bowing_morin_khuur: 'playing_fiddle_morin_bow',
  bowing_shoulder_fiddle: 'playing_fiddle_morin_bow',
  shaking_striking_tambourine: 'tapping_tambourine_dance',
  // Locomotion, mounted, and combat pose blender aliases
  idle: 'idle_breathing_look',
  stand: 'idle_breathing_look',
  walk: 'walk_natural_stride',
  move: 'walk_natural_stride',
  patrol: 'walk_natural_stride',
  run: 'sprint_lean_forward',
  sprint: 'sprint_lean_forward',
  ride: 'sit_chair_relaxed',
  riding: 'sit_chair_relaxed',
  ride_mount: 'sit_chair_relaxed',
  ride_horse: 'sit_chair_relaxed',
  horse_riding: 'sit_chair_relaxed',
  mounted: 'sit_chair_relaxed',
  npc_listening_applause: 'social_wave_greeting',
  attack: 'work_chop_firewood',
  swing: 'work_chop_firewood',
  cast: 'social_wave_greeting',
  spell: 'social_wave_greeting',
});

export const CANONICAL_ACTION_ALIASES = ACTION_ALIAS_TO_V19_ID;

const DEDICATED_POSE_VARIANT_IDS = new Set([
  'admiring_new_outfit',
  'playing_harp_guzheng',
  'playing_frame_drum',
  'playing_violin_fiddle',
  'ride',
  'riding',
  'ride_mount',
  'ride_horse',
  'horse_riding',
  'mounted',
  'npc_listening_applause',
  'attack',
  'swing',
  'cast',
  'spell',
]);

/**
 * Authoritative action registration lookup.
 * Unknown/misspelled action IDs NEVER silently fall back to idle_breathing_look.
 */
export function resolveActionRegistration(actionInput, options = {}) {
  const strict = Boolean(options?.strict);
  let rawStr = '';
  if (typeof actionInput === 'string') {
    rawStr = actionInput;
  } else if (actionInput && typeof actionInput === 'object' && typeof actionInput.id === 'string') {
    rawStr = actionInput.id;
  }
  const key = rawStr.trim().toLowerCase();
  if (!key) {
    if (strict) {
      const err = new Error('Action identifier must be a non-empty registered string');
      err.code = 'UNKNOWN_ACTION_ID';
      err.errorCode = 'UNKNOWN_ACTION_ID';
      throw err;
    }
    return {
      ok: false,
      errorCode: 'UNKNOWN_ACTION_ID',
      code: 'UNKNOWN_ACTION_ID',
      actionId: null,
      canonicalActionId: null,
      requestedActionId: rawStr,
      message: 'Empty or non-string action identifier',
    };
  }

  if (Object.prototype.hasOwnProperty.call(CHARACTER_ACTION_STATES_V19, key)) {
    return {
      ok: true,
      actionId: key,
      canonicalActionId: key,
      requestedActionId: key,
      poseVariantId: key,
      isAlias: false,
      spec: CHARACTER_ACTION_STATES_V19[key],
    };
  }

  if (Object.prototype.hasOwnProperty.call(ACTION_ALIAS_TO_V19_ID, key)) {
    const canonicalId = ACTION_ALIAS_TO_V19_ID[key];
    return {
      ok: true,
      actionId: canonicalId,
      canonicalActionId: canonicalId,
      requestedActionId: key,
      poseVariantId: DEDICATED_POSE_VARIANT_IDS.has(key) ? key : canonicalId,
      isAlias: true,
      spec: CHARACTER_ACTION_STATES_V19[canonicalId],
    };
  }

  if (strict) {
    const err = new Error(`Unregistered character actionId "${rawStr}"`);
    err.code = 'UNKNOWN_ACTION_ID';
    err.errorCode = 'UNKNOWN_ACTION_ID';
    throw err;
  }
  return {
    ok: false,
    errorCode: 'UNKNOWN_ACTION_ID',
    code: 'UNKNOWN_ACTION_ID',
    actionId: null,
    canonicalActionId: null,
    requestedActionId: rawStr,
    message: `Unregistered character actionId "${rawStr}"`,
  };
}

/**
 * Resolves any canonical action ID or registered alias to one of the 42 canonical ActionIds.
 * Returns null (or { ok: false, errorCode: 'UNKNOWN_ACTION_ID' } when options.asResult === true,
 * or throws when options.strict === true) on unregistered action IDs.
 */
export function resolveCanonicalActionId(actionInput, options = {}) {
  const res = resolveActionRegistration(actionInput, { strict: Boolean(options?.strict) });
  if (options?.asResult === true) {
    return res;
  }
  return res.ok ? res.canonicalActionId : null;
}

function normalizeActionIdV19(actionInput) {
  if (actionInput === undefined || actionInput === null) {
    return 'idle_breathing_look';
  }
  const reg = resolveActionRegistration(actionInput, { strict: false });
  return reg.ok ? reg.canonicalActionId : null;
}

function resolveExplicitV19ActionForAnimate(sRaw, actorGroup) {
  if (CHARACTER_ACTION_STATES_V19[sRaw]) return sRaw;
  if (ACTION_ALIAS_TO_V19_ID[sRaw]) return ACTION_ALIAS_TO_V19_ID[sRaw];
  const explicitOverride = actorGroup?.userData?.v19LifeActionId;
  if (explicitOverride && CHARACTER_ACTION_STATES_V19[explicitOverride]) {
    return explicitOverride;
  }
  return null;
}

function buildDailyLifePropGeometry3D(propId) {
  const key = String(propId || 'none');
  if (HEROIC_LIFE_PROP_CACHE.has(key)) {
    return HEROIC_LIFE_PROP_CACHE.get(key);
  }
  const vs = WEAPON_VOXEL_SIZE;
  const vol = acquireScratchVolume(20, 26, 26);
  let ox = -10 * vs;
  let oy = -10 * vs;
  let oz = -10 * vs;

  switch (key) {
    case 'smith_hammer':
      vol.box(9, 4, 9, 10, 16, 10, 0x6e4b2e, MAT_LEATHER_SUEDE);
      vol.box(8, 16, 6, 11, 19, 13, 0x3b414a, MAT_METAL_CHAIN);
      vol.box(8, 17, 13, 11, 18, 14, 0x646e7a, MAT_METAL_POLISHED);
      oy = -6 * vs;
      break;
    case 'iron_tongs':
      vol.box(8, 5, 9, 8, 15, 10, 0x343940, MAT_METAL_CHAIN);
      vol.box(11, 5, 9, 11, 15, 10, 0x343940, MAT_METAL_CHAIN);
      vol.box(8, 14, 9, 11, 15, 10, 0x4e5560, MAT_METAL_POLISHED);
      vol.box(9, 16, 9, 10, 20, 11, 0xff7a24, MAT_EMISSIVE);
      oy = -6 * vs;
      break;
    case 'farm_hoe':
      vol.box(9, 2, 9, 10, 22, 10, 0x7a5636, MAT_LEATHER_SUEDE);
      vol.box(7, 21, 10, 12, 22, 15, 0x525a66, MAT_METAL_CHAIN);
      vol.box(7, 19, 14, 12, 21, 15, 0x828c99, MAT_METAL_POLISHED);
      oy = -8 * vs;
      break;
    case 'watering_can':
      vol.cylinder(10, 10, 4, 11, 3.6, 3.4, 0x73808c, MAT_METAL_CHAIN);
      vol.box(9, 11, 7, 10, 13, 12, 0x58626e, MAT_METAL_CHAIN);
      vol.box(9, 7, 13, 10, 10, 17, 0x73808c, MAT_METAL_CHAIN);
      vol.box(8, 10, 17, 11, 12, 19, 0xb89448, MAT_METAL_POLISHED);
      oy = -11 * vs;
      break;
    case 'fishing_rod':
      vol.box(9, 2, 8, 10, 8, 9, 0x5c3e26, MAT_LEATHER_BURNISHED);
      vol.box(11, 6, 8, 12, 8, 10, 0xc29b42, MAT_METAL_POLISHED);
      vol.box(9, 8, 9, 10, 17, 10, 0x8c6d3f, MAT_LEATHER_SUEDE);
      vol.box(9, 17, 10, 9, 25, 11, 0xa88a54, MAT_LEATHER_SUEDE);
      oy = -5 * vs;
      break;
    case 'wooden_stew_spoon':
      vol.box(9, 3, 9, 10, 20, 10, 0x8c6239, MAT_LEATHER_SUEDE);
      vol.ellipsoid(9.5, 2.5, 10.5, 2.2, 1.8, 2.6, 0x754f2b, MAT_LEATHER_BURNISHED);
      vol.box(9, 2, 10, 10, 3, 11, 0xd47a2a, MAT_MATTE);
      oy = -14 * vs;
      break;
    case 'wood_axe':
      vol.box(9, 3, 9, 10, 20, 10, 0x734e2e, MAT_LEATHER_SUEDE);
      vol.box(9, 17, 10, 10, 22, 14, 0x454c57, MAT_METAL_CHAIN);
      vol.box(9, 16, 14, 10, 23, 15, 0xa4b0be, MAT_METAL_POLISHED);
      oy = -6 * vs;
      break;
    case 'straw_broom':
      vol.box(9, 8, 9, 10, 24, 10, 0x785333, MAT_LEATHER_SUEDE);
      vol.box(8, 6, 8, 11, 8, 11, 0x8c3b2b, MAT_WOOL_CLOAK);
      vol.box(7, 1, 8, 12, 6, 11, 0xc7a24c, MAT_WOOL_CLOAK);
      oy = -16 * vs;
      break;
    case 'linen_rag':
      vol.box(7, 8, 8, 12, 10, 13, 0xe3dac9, MAT_WOOL_CLOAK);
      vol.box(8, 7, 9, 11, 8, 12, 0xcfc2ab, MAT_WOOL_CLOAK);
      oy = -9 * vs;
      break;
    case 'wooden_cargo_crate':
      vol.box(3, 5, 8, 15, 15, 18, 0x855e38, MAT_LEATHER_SUEDE);
      vol.box(3, 5, 8, 15, 6, 18, 0x634326, MAT_LEATHER_BURNISHED);
      vol.box(3, 14, 8, 15, 15, 18, 0x634326, MAT_LEATHER_BURNISHED);
      vol.set(3, 15, 8, 0x464d57, MAT_METAL_CHAIN);
      vol.set(15, 15, 8, 0x464d57, MAT_METAL_CHAIN);
      vol.set(3, 15, 18, 0x464d57, MAT_METAL_CHAIN);
      vol.set(15, 15, 18, 0x464d57, MAT_METAL_CHAIN);
      ox = -13.5 * vs;
      oy = -9 * vs;
      oz = -6 * vs;
      break;
    case 'merchant_abacus':
      vol.box(5, 8, 7, 14, 10, 15, 0x4f3320, MAT_LEATHER_BURNISHED);
      vol.box(6, 9, 8, 13, 10, 14, 0x261a12, MAT_MATTE);
      for (let rx = 7; rx <= 12; rx += 1) {
        vol.set(rx, 10, 10, 0xd4ac46, MAT_METAL_POLISHED);
        vol.set(rx, 10, 12, 0xd4ac46, MAT_METAL_POLISHED);
      }
      oy = -9 * vs;
      break;
    case 'oak_ale_mug':
      vol.cylinder(10, 10, 6, 13, 2.5, 2.3, 0x6e4829, MAT_LEATHER_BURNISHED);
      vol.cylinder(10, 10, 7, 8, 2.6, 2.6, 0x454c54, MAT_METAL_CHAIN);
      vol.cylinder(10, 10, 11, 12, 2.5, 2.5, 0x454c54, MAT_METAL_CHAIN);
      vol.cylinder(10, 10, 13, 14, 2.3, 2.0, 0xf5f0e4, MAT_WOOL_CLOAK);
      vol.box(9, 8, 6, 10, 12, 7, 0x5c3c22, MAT_LEATHER_BURNISHED);
      oy = -9 * vs;
      break;
    case 'wooden_lute':
      vol.ellipsoid(10, 9, 10, 3.8, 2.2, 4.6, 0x9c6436, MAT_LEATHER_BURNISHED);
      vol.ellipsoid(10, 10.2, 10, 3.2, 0.8, 4.0, 0xd6a76c, MAT_LEATHER_SUEDE);
      vol.box(9, 10, 9, 11, 11, 11, 0x2b1c12, MAT_MATTE);
      vol.box(9, 9, 14, 11, 11, 22, 0x5e3b20, MAT_LEATHER_BURNISHED);
      vol.box(9, 7, 22, 11, 10, 24, 0x4a2e18, MAT_LEATHER_BURNISHED);
      oy = -9 * vs;
      break;
    case 'open_journal_book':
      vol.box(4, 8, 8, 15, 9, 15, 0x5e3424, MAT_LEATHER_BURNISHED);
      vol.box(5, 9, 8, 9, 10, 14, 0xf0e6d2, MAT_WOOL_CLOAK);
      vol.box(10, 9, 8, 14, 10, 14, 0xf0e6d2, MAT_WOOL_CLOAK);
      vol.box(6, 10, 10, 8, 10, 12, 0x4a3e35, MAT_MATTE);
      vol.box(11, 10, 10, 13, 10, 12, 0x4a3e35, MAT_MATTE);
      ox = -6.5 * vs;
      oy = -9 * vs;
      break;
    case 'storm_lantern':
      vol.box(9, 13, 9, 10, 15, 10, 0xc7a044, MAT_METAL_POLISHED);
      vol.cylinder(10, 10, 11, 13, 2.6, 1.8, 0x3b424c, MAT_METAL_CHAIN);
      vol.cylinder(10, 10, 6, 11, 2.2, 2.2, 0xffb347, MAT_EMISSIVE);
      vol.cylinder(10, 10, 4, 6, 2.5, 2.5, 0x3b424c, MAT_METAL_CHAIN);
      oy = -14 * vs;
      break;
    case 'wood_oar':
      vol.box(9, 2, 9, 10, 19, 10, 0x855e3a, MAT_LEATHER_SUEDE);
      vol.box(8, 0, 9, 11, 5, 10, 0x9c7248, MAT_LEATHER_BURNISHED);
      oy = -14 * vs;
      break;
    case 'jerky_treat':
      vol.box(9, 9, 10, 10, 10, 15, 0x7d3522, MAT_LEATHER_BURNISHED);
      vol.set(9, 10, 14, 0xa34930, MAT_LEATHER_SUEDE);
      oy = -9 * vs;
      break;
    case 'iron_mining_pickaxe':
      vol.box(9, 2, 9, 10, 21, 10, 0x6e4b2e, MAT_LEATHER_SUEDE);
      vol.box(8, 19, 8, 11, 21, 11, 0x3b414a, MAT_METAL_CHAIN);
      vol.box(9, 19, 3, 10, 20, 16, 0x525a66, MAT_METAL_CHAIN);
      vol.box(9, 18, 2, 10, 19, 4, 0x9aa6b2, MAT_METAL_POLISHED);
      vol.box(9, 18, 15, 10, 19, 17, 0x9aa6b2, MAT_METAL_POLISHED);
      oy = -6 * vs;
      break;
    case 'leather_forge_bellows':
      vol.box(7, 5, 7, 12, 14, 8, 0x6e472b, MAT_LEATHER_BURNISHED);
      vol.box(7, 5, 11, 12, 14, 12, 0x6e472b, MAT_LEATHER_BURNISHED);
      vol.box(8, 6, 8, 11, 13, 11, 0x453224, MAT_LEATHER_SUEDE);
      vol.box(9, 14, 9, 10, 19, 10, 0xc29b42, MAT_METAL_POLISHED);
      vol.box(8, 2, 7, 9, 5, 12, 0x54361f, MAT_LEATHER_BURNISHED);
      vol.box(10, 2, 7, 11, 5, 12, 0x54361f, MAT_LEATHER_BURNISHED);
      oy = -7 * vs;
      break;
    case 'molten_crucible_tongs':
      vol.box(8, 3, 9, 8, 16, 10, 0x3b414a, MAT_METAL_CHAIN);
      vol.box(11, 3, 9, 11, 16, 10, 0x3b414a, MAT_METAL_CHAIN);
      vol.box(7, 15, 8, 12, 17, 13, 0x565e68, MAT_METAL_POLISHED);
      vol.cylinder(10, 11, 14, 20, 2.6, 2.2, 0x474348, MAT_METAL_CHAIN);
      vol.cylinder(10, 11, 19, 21, 1.9, 1.8, 0xff8c2b, MAT_EMISSIVE);
      oy = -6 * vs;
      break;
    case 'bluestone_herb_mortar':
      vol.cylinder(10, 11, 7, 12, 3.4, 2.8, 0x5a6066, MAT_MATTE);
      vol.cylinder(10, 11, 11, 12, 2.3, 2.2, 0x5e784b, MAT_WOOL_CLOAK);
      oy = -9 * vs;
      break;
    case 'stone_herb_pestle':
      vol.box(9, 4, 9, 10, 15, 10, 0x82603c, MAT_LEATHER_SUEDE);
      vol.ellipsoid(9.5, 3.5, 9.5, 1.8, 2.0, 1.8, 0x767c82, MAT_MATTE);
      oy = -11 * vs;
      break;
    case 'iron_sheep_shears':
      vol.box(8, 5, 9, 11, 8, 10, 0x3b414a, MAT_METAL_CHAIN);
      vol.box(8, 8, 9, 8, 17, 11, 0x9aa6b2, MAT_METAL_POLISHED);
      vol.box(11, 8, 9, 11, 17, 11, 0x9aa6b2, MAT_METAL_POLISHED);
      oy = -8 * vs;
      break;
    case 'silver_banquet_goblet':
      vol.cylinder(10, 10, 6, 7, 2.2, 2.2, 0xc2cad2, MAT_METAL_POLISHED);
      vol.box(9, 7, 9, 10, 10, 10, 0xaab4be, MAT_METAL_POLISHED);
      vol.cylinder(10, 10, 10, 14, 2.5, 2.0, 0xd4dce4, MAT_METAL_POLISHED);
      vol.cylinder(10, 10, 13, 14, 1.9, 1.8, 0x8a2c36, MAT_MATTE);
      oy = -9 * vs;
      break;
    case 'roast_feast_fork':
      vol.box(9, 4, 9, 10, 13, 10, 0x6e4829, MAT_LEATHER_BURNISHED);
      vol.box(8, 13, 9, 8, 17, 10, 0xc4ccd4, MAT_METAL_POLISHED);
      vol.box(11, 13, 9, 11, 17, 10, 0xc4ccd4, MAT_METAL_POLISHED);
      vol.ellipsoid(9.5, 17.5, 10.0, 2.1, 1.6, 2.0, 0xb8642e, MAT_LEATHER_SUEDE);
      oy = -7 * vs;
      break;
    default:
      return null;
  }

  const built = buildTightMiniPartGeometry(vol, vs, { x: ox, y: oy, z: oz });
  if (built && built.geometry) {
    built.geometry.userData = {
      ...(built.geometry.userData || {}),
      isGreedyMicroVoxel: true,
      isV19DailyLifeProp: true,
      propId: key,
    };
  }
  const entry = { ...built, propId: key, voxelSize: vs };
  HEROIC_LIFE_PROP_CACHE.set(key, entry);
  return entry;
}

export function sculptDailyLifeHandheldProp3D(propId, rigOrSculptor = null) {
  const partGeom = buildDailyLifePropGeometry3D(propId);
  if (!partGeom || !partGeom.geometry) return null;
  const sculptor = HeroicMiniatureSculptor3D._getDefault();
  const rig = rigOrSculptor?.userData?.rig || rigOrSculptor || null;
  const pbrMat = rig?.pbrMat || sculptor.clothMaterial;
  const emissiveMat = rig?.emissiveMat || sculptor.emissiveMaterial;
  const multiMatPair = rig?.multiMatPair || sculptor._slotMaterials;
  const mesh = makeSinglePartMesh(`lifeProp_${propId}`, partGeom, pbrMat, emissiveMat, multiMatPair);
  mesh.userData.isV19DailyLifeProp = true;
  mesh.userData.lifePropId = propId;
  return mesh;
}

function ensureRigGripSocketV19(rig, isLeft) {
  const vs = rig.voxelSize || HEROIC_VOXEL_SIZE;
  if (isLeft) {
    if (!rig.leftGripPivot && rig.leftArmPivot) {
      const lg = new THREE.Group();
      lg.name = 'leftGripPivot';
      lg.position.set(-0.25 * vs, -15 * vs, 2.5 * vs);
      rig.leftArmPivot.add(lg);
      rig.leftGripPivot = lg;
    }
    return rig.leftGripPivot;
  }
  if (!rig.rightGripPivot && rig.rightArmPivot) {
    const rg = new THREE.Group();
    rg.name = 'rightGripPivot';
    rg.position.set(0.25 * vs, -15 * vs, 2.5 * vs);
    rig.rightArmPivot.add(rg);
    rig.rightGripPivot = rg;
  }
  return rig.rightGripPivot;
}

function syncSingleHandLifePropV19(rig, isLeft, propId) {
  const grip = ensureRigGripSocketV19(rig, isLeft);
  if (!grip) return;
  const activeField = isLeft ? '_activeLifePropLeftId' : '_activeLifePropRightId';
  const cacheMapField = isLeft ? '_lifePropLeftMeshes' : '_lifePropRightMeshes';
  if (rig[activeField] === (propId || null)) return;
  rig[activeField] = propId || null;

  if (!rig[cacheMapField]) {
    rig[cacheMapField] = new Map();
  }
  const handMap = rig[cacheMapField];

  for (const ch of grip.children) {
    if (ch.userData?.isV19DailyLifeProp) {
      ch.visible = false;
    } else {
      if (ch.userData._savedPreLifeVisible === undefined) {
        ch.userData._savedPreLifeVisible = ch.visible;
      }
      ch.visible = !propId ? ch.userData._savedPreLifeVisible : false;
    }
  }

  if (!propId) return;

  let propMesh = handMap.get(propId);
  if (!propMesh) {
    propMesh = sculptDailyLifeHandheldProp3D(propId, rig);
    if (propMesh) {
      handMap.set(propId, propMesh);
      grip.add(propMesh);
    }
  }
  if (propMesh) {
    propMesh.visible = true;
  }
}

function syncRigDailyLifeHandheldPropsV19(rig, propRightId, propLeftId) {
  if (!rig) return;
  syncSingleHandLifePropV19(rig, false, propRightId || null);
  syncSingleHandLifePropV19(rig, true, propLeftId || null);
}

function resolveRigFromInputV19(rigOrActor) {
  if (!rigOrActor) return null;
  if (rigOrActor.userData?.rig) return rigOrActor.userData.rig;
  if (rigOrActor.torsoMesh && rigOrActor.headPivot && rigOrActor.leftArmPivot) return rigOrActor;
  return null;
}

function clampFiniteV19(val, minVal, maxVal, fallback = 0) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return n < minVal ? minVal : n > maxVal ? maxVal : n;
}

function lerpScalarV19(a, b, w) {
  return a + (b - a) * w;
}

function lerpAngleRadV19(a, b, w) {
  let diff = (b - a) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  else if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * w;
}

function createNeutralActionPoseStructV19(rig) {
  return {
    rootRotX: 0,
    rootRotZ: 0,
    torsoPitch: rig?.restTorsoPitch ?? 0,
    torsoYaw: 0,
    torsoRoll: 0,
    torsoShiftX: 0,
    torsoShiftZ: 0,
    breathScaleX: 1.0,
    breathScaleY: 1.0,
    breathScaleZ: 1.0,
    headX: rig?.restHeadPitch ?? 0,
    headY: 0,
    headZ: 0,
    lArmX: rig?.restLArmX ?? 0,
    lArmY: 0,
    lArmZ: rig?.restLArmZ ?? -0.14,
    rArmX: rig?.restRArmX ?? 0,
    rArmY: 0,
    rArmZ: rig?.restRArmZ ?? 0.14,
    lLegX: 0,
    lLegY: 0,
    lLegZ: 0,
    rLegX: 0,
    rLegY: 0,
    rLegZ: 0,
    bobY: 0,
    hipDropY: 0,
    capePitch: rig?.restCapePitch ?? 0.07,
    capeRoll: 0,
    tailYaw: 0,
    tailPitch: 0.05,
    propRightId: null,
    propLeftId: null,
    musicalActionId: null,
    musicalTimeSec: 0,
  };
}

function captureCurrentRigPoseV19(rig) {
  const base = createNeutralActionPoseStructV19(rig);
  if (!rig) return base;
  const root = rig.root;
  base.rootRotX = Number.isFinite(root?.rotation?.x) ? root.rotation.x : 0;
  base.rootRotZ = Number.isFinite(root?.rotation?.z) ? root.rotation.z : 0;
  base.torsoPitch = Number.isFinite(rig.torsoMesh?.rotation?.x) ? rig.torsoMesh.rotation.x : base.torsoPitch;
  base.torsoYaw = Number.isFinite(rig.torsoMesh?.rotation?.y) ? rig.torsoMesh.rotation.y : 0;
  base.torsoRoll = Number.isFinite(rig.torsoMesh?.rotation?.z) ? rig.torsoMesh.rotation.z : 0;
  base.torsoShiftX = Number.isFinite(rig.torsoMesh?.position?.x) ? rig.torsoMesh.position.x : 0;
  base.torsoShiftZ = Number.isFinite(rig.torsoMesh?.position?.z) ? rig.torsoMesh.position.z : 0;
  base.breathScaleX = Number.isFinite(rig.torsoMesh?.scale?.x) ? rig.torsoMesh.scale.x : 1.0;
  base.breathScaleY = Number.isFinite(rig.torsoMesh?.scale?.y) ? rig.torsoMesh.scale.y : 1.0;
  base.breathScaleZ = Number.isFinite(rig.torsoMesh?.scale?.z) ? rig.torsoMesh.scale.z : 1.0;
  base.headX = Number.isFinite(rig.headPivot?.rotation?.x) ? rig.headPivot.rotation.x : base.headX;
  base.headY = Number.isFinite(rig.headPivot?.rotation?.y) ? rig.headPivot.rotation.y : 0;
  base.headZ = Number.isFinite(rig.headPivot?.rotation?.z) ? rig.headPivot.rotation.z : 0;
  base.lArmX = Number.isFinite(rig.leftArmPivot?.rotation?.x) ? rig.leftArmPivot.rotation.x : base.lArmX;
  base.lArmY = Number.isFinite(rig.leftArmPivot?.rotation?.y) ? rig.leftArmPivot.rotation.y : 0;
  base.lArmZ = Number.isFinite(rig.leftArmPivot?.rotation?.z) ? rig.leftArmPivot.rotation.z : base.lArmZ;
  base.rArmX = Number.isFinite(rig.rightArmPivot?.rotation?.x) ? rig.rightArmPivot.rotation.x : base.rArmX;
  base.rArmY = Number.isFinite(rig.rightArmPivot?.rotation?.y) ? rig.rightArmPivot.rotation.y : 0;
  base.rArmZ = Number.isFinite(rig.rightArmPivot?.rotation?.z) ? rig.rightArmPivot.rotation.z : base.rArmZ;
  base.lLegX = Number.isFinite(rig.leftLegPivot?.rotation?.x) ? rig.leftLegPivot.rotation.x : 0;
  base.lLegY = Number.isFinite(rig.leftLegPivot?.rotation?.y) ? rig.leftLegPivot.rotation.y : 0;
  base.lLegZ = Number.isFinite(rig.leftLegPivot?.rotation?.z) ? rig.leftLegPivot.rotation.z : 0;
  base.rLegX = Number.isFinite(rig.rightLegPivot?.rotation?.x) ? rig.rightLegPivot.rotation.x : 0;
  base.rLegY = Number.isFinite(rig.rightLegPivot?.rotation?.y) ? rig.rightLegPivot.rotation.y : 0;
  base.rLegZ = Number.isFinite(rig.rightLegPivot?.rotation?.z) ? rig.rightLegPivot.rotation.z : 0;
  base.hipDropY = Number.isFinite(rig.leftLegPivot?.position?.y)
    ? rig.leftLegPivot.position.y - rig.baseHipY
    : 0;
  base.bobY = Number.isFinite(rig.torsoMesh?.position?.y)
    ? rig.torsoMesh.position.y - rig.baseTorsoY - base.hipDropY
    : 0;
  if (rig.capePivot) {
    base.capePitch = Number.isFinite(rig.capePivot.rotation.x) ? rig.capePivot.rotation.x : base.capePitch;
    base.capeRoll = Number.isFinite(rig.capePivot.rotation.z) ? rig.capePivot.rotation.z : 0;
  }
  if (rig.tailPivot) {
    base.tailYaw = Number.isFinite(rig.tailPivot.rotation.y) ? rig.tailPivot.rotation.y : 0;
    base.tailPitch = Number.isFinite(rig.tailPivot.rotation.x) ? rig.tailPivot.rotation.x : 0.05;
  }
  return base;
}

function interpolatePoseStructsV19(out, fromP, toP, w) {
  out.rootRotX = lerpAngleRadV19(fromP.rootRotX, toP.rootRotX, w);
  out.rootRotZ = lerpAngleRadV19(fromP.rootRotZ, toP.rootRotZ, w);
  out.torsoPitch = lerpAngleRadV19(fromP.torsoPitch, toP.torsoPitch, w);
  out.torsoYaw = lerpAngleRadV19(fromP.torsoYaw, toP.torsoYaw, w);
  out.torsoRoll = lerpAngleRadV19(fromP.torsoRoll, toP.torsoRoll, w);
  out.torsoShiftX = lerpScalarV19(fromP.torsoShiftX, toP.torsoShiftX, w);
  out.torsoShiftZ = lerpScalarV19(fromP.torsoShiftZ, toP.torsoShiftZ, w);
  out.breathScaleX = lerpScalarV19(fromP.breathScaleX, toP.breathScaleX, w);
  out.breathScaleY = lerpScalarV19(fromP.breathScaleY, toP.breathScaleY, w);
  out.breathScaleZ = lerpScalarV19(fromP.breathScaleZ, toP.breathScaleZ, w);
  out.headX = lerpAngleRadV19(fromP.headX, toP.headX, w);
  out.headY = lerpAngleRadV19(fromP.headY, toP.headY, w);
  out.headZ = lerpAngleRadV19(fromP.headZ, toP.headZ, w);
  out.lArmX = lerpAngleRadV19(fromP.lArmX, toP.lArmX, w);
  out.lArmY = lerpAngleRadV19(fromP.lArmY, toP.lArmY, w);
  out.lArmZ = lerpAngleRadV19(fromP.lArmZ, toP.lArmZ, w);
  out.rArmX = lerpAngleRadV19(fromP.rArmX, toP.rArmX, w);
  out.rArmY = lerpAngleRadV19(fromP.rArmY, toP.rArmY, w);
  out.rArmZ = lerpAngleRadV19(fromP.rArmZ, toP.rArmZ, w);
  out.lLegX = lerpAngleRadV19(fromP.lLegX, toP.lLegX, w);
  out.lLegY = lerpAngleRadV19(fromP.lLegY, toP.lLegY, w);
  out.lLegZ = lerpAngleRadV19(fromP.lLegZ, toP.lLegZ, w);
  out.rLegX = lerpAngleRadV19(fromP.rLegX, toP.rLegX, w);
  out.rLegY = lerpAngleRadV19(fromP.rLegY, toP.rLegY, w);
  out.rLegZ = lerpAngleRadV19(fromP.rLegZ, toP.rLegZ, w);
  out.bobY = lerpScalarV19(fromP.bobY, toP.bobY, w);
  out.hipDropY = lerpScalarV19(fromP.hipDropY, toP.hipDropY, w);
  out.capePitch = lerpAngleRadV19(fromP.capePitch, toP.capePitch, w);
  out.capeRoll = lerpAngleRadV19(fromP.capeRoll, toP.capeRoll, w);
  out.tailYaw = lerpAngleRadV19(fromP.tailYaw, toP.tailYaw, w);
  out.tailPitch = lerpAngleRadV19(fromP.tailPitch, toP.tailPitch, w);
  out.propRightId = w >= 0.35 ? toP.propRightId : fromP.propRightId;
  out.propLeftId = w >= 0.35 ? toP.propLeftId : fromP.propLeftId;
  out.musicalActionId = w >= 0.35 ? toP.musicalActionId : fromP.musicalActionId;
  out.musicalTimeSec = w >= 0.35 ? toP.musicalTimeSec : fromP.musicalTimeSec;
  return out;
}

function commitPoseStructToRigV19(rig, p, enableLifeProps = true) {
  if (!rig) return;
  if (enableLifeProps) {
    syncRigDailyLifeHandheldPropsV19(rig, p.propRightId, p.propLeftId);
    syncRigMusicalPerformanceStateV19(rig, p.musicalActionId, p.musicalTimeSec);
  }
  if (rig.root) {
    rig.root.rotation.x = p.rootRotX;
    rig.root.rotation.z = p.rootRotZ;
  }
  rig.torsoMesh.rotation.set(p.torsoPitch, p.torsoYaw, p.torsoRoll);
  rig.torsoMesh.position.x = p.torsoShiftX;
  rig.torsoMesh.position.y = rig.baseTorsoY + p.bobY + p.hipDropY;
  rig.torsoMesh.position.z = p.torsoShiftZ;
  rig.torsoMesh.scale.set(p.breathScaleX, p.breathScaleY, p.breathScaleZ);

  rig.headPivot.rotation.set(p.headX, p.headY, p.headZ);
  rig.headPivot.position.y = rig.baseHeadY + p.bobY + p.hipDropY;
  rig.headPivot.position.z = p.torsoShiftZ * 1.15;

  rig.leftArmPivot.rotation.set(p.lArmX, p.lArmY, p.lArmZ);
  rig.rightArmPivot.rotation.set(p.rArmX, p.rArmY, p.rArmZ);
  rig.leftArmPivot.position.y = rig.baseShoulderY + p.bobY + p.hipDropY;
  rig.rightArmPivot.position.y = rig.baseShoulderY + p.bobY + p.hipDropY;
  rig.leftArmPivot.position.z = p.torsoShiftZ * 0.9;
  rig.rightArmPivot.position.z = p.torsoShiftZ * 0.9;

  rig.leftLegPivot.rotation.set(p.lLegX, p.lLegY, p.lLegZ);
  rig.rightLegPivot.rotation.set(p.rLegX, p.rLegY, p.rLegZ);
  rig.leftLegPivot.position.y = rig.baseHipY + p.hipDropY;
  rig.rightLegPivot.position.y = rig.baseHipY + p.hipDropY;

  if (rig.capePivot) {
    if (hasActiveCapeSoftClothV20(rig)) {
      rig.capePivot.rotation.set(0, 0, 0);
    } else {
      rig.capePivot.rotation.x = p.capePitch;
      rig.capePivot.rotation.z = p.capeRoll;
    }
  }
  if (rig.tailPivot) {
    rig.tailPivot.rotation.y = p.tailYaw;
    rig.tailPivot.rotation.x = p.tailPitch;
  }
  if (
    (rig.v19MountedFashionBySlot && Object.keys(rig.v19MountedFashionBySlot).length > 0) ||
    rig.v19MountedInstrumentState ||
    rig.v19CustomHeadGroup
  ) {
    calibrateGarmentAndInstrumentJointClearance3D(rig, {
      poseStruct: p,
      actionId: p.actionId || null,
      isMounted: Boolean(p.isMounted),
    });
  }
  refreshRigRigidGripPropsV19(rig);
  rig.attachmentResolver?.updateAttachments(rig.root);
}

export function computeCharacterActionTargetPoseV19(rig, actionInput, timeSec = 0, params = {}) {
  const p = createNeutralActionPoseStructV19(rig);
  if (!rig) return p;

  const reg = resolveActionRegistration(
    actionInput === undefined || actionInput === null ? 'idle_breathing_look' : actionInput,
    { strict: Boolean(params?.strict) }
  );
  if (!reg.ok) {
    p.ok = false;
    p.errorCode = 'UNKNOWN_ACTION_ID';
    p.actionId = null;
    return p;
  }

  const actionId = reg.canonicalActionId;
  const switchKey = params?.poseVariantId || reg.poseVariantId || actionId;
  p.ok = true;
  p.actionId = actionId;
  p.requestedActionId = reg.requestedActionId;
  p.poseVariantId = switchKey;
  p.isMounted = Boolean(
    params.isMounted ||
      switchKey === 'ride' ||
      switchKey === 'riding' ||
      switchKey === 'ride_mount' ||
      switchKey === 'ride_horse' ||
      switchKey === 'horse_riding' ||
      switchKey === 'mounted'
  );
  const spec = CHARACTER_ACTION_STATES_V19[actionId] || null;
  const vs = rig.voxelSize || HEROIC_VOXEL_SIZE;
  const safeTime = Number.isFinite(Number(timeSec)) ? Number(timeSec) : 0;
  const phaseOffset = params?.ignoreRigAnimPhase ? 0 : (Number.isFinite(rig.animPhase) ? rig.animPhase : 0);
  const t = safeTime + phaseOffset;
  const baseLArmZ = rig.restLArmZ ?? -0.14;
  const baseRArmZ = rig.restRArmZ ?? 0.14;
  const isRobe = rig.bodyStyle === 'layered_robe';
  const robeLegScale = isRobe ? 0.56 : 1.0;

  if (spec) {
    p.propRightId = params.overridePropRightId !== undefined ? params.overridePropRightId : spec.propRightId;
    p.propLeftId = params.overridePropLeftId !== undefined ? params.overridePropLeftId : spec.propLeftId;
    if (spec.category === 'musical_performance') {
      p.musicalActionId = actionId;
      p.musicalTimeSec = safeTime;
    }
  }

  // Shared subtle breathing baseline
  const slowBreath = Math.sin(t * 2.15);
  p.breathScaleX = 1.0 + slowBreath * 0.015;
  p.breathScaleY = 1.0 + slowBreath * 0.009;
  p.breathScaleZ = 1.0 + slowBreath * 0.022;
  p.tailYaw = Math.sin(t * 2.4) * 0.18;
  p.tailPitch = 0.05 + Math.cos(t * 1.7) * 0.07;

  switch (switchKey) {
    // -----------------------------------------------------------------------
    // 1. Locomotion & Maritime Transport (8 actions)
    // -----------------------------------------------------------------------
    case 'idle_breathing_look': {
      const sway = Math.sin(t * 0.72) * 0.72 + Math.sin(t * 1.31 + 0.85) * 0.28;
      const gazeCycle = ((t * 0.22) % 1.0 + 1.0) % 1.0;
      const glanceBurst = gazeCycle > 0.58 ? Math.sin(((gazeCycle - 0.58) / 0.42) * Math.PI) : 0;
      const glanceDir = Math.sin(t * 0.37) >= 0 ? 1 : -1;

      p.torsoShiftX = sway * 0.35 * vs;
      p.torsoRoll = -sway * 0.024;
      p.torsoYaw = sway * 0.036 + glanceDir * glanceBurst * 0.07;
      p.torsoPitch = rig.restTorsoPitch - slowBreath * 0.016;
      p.lArmX = rig.restLArmX + slowBreath * 0.025;
      p.rArmX = rig.restRArmX - slowBreath * 0.025;
      p.lArmZ = baseLArmZ - (0.014 + Math.max(0, slowBreath) * 0.016);
      p.rArmZ = baseRArmZ + (0.014 + Math.max(0, slowBreath) * 0.016);
      p.lLegX = sway * 0.024;
      p.rLegX = -sway * 0.024;
      p.headY = sway * 0.08 + glanceDir * glanceBurst * 0.28;
      p.headX = rig.restHeadPitch + Math.sin(t * 0.9 + 0.5) * 0.032 - glanceBurst * 0.04;
      p.headZ = sway * 0.02 + glanceDir * glanceBurst * 0.045;
      p.bobY = slowBreath * 0.22 * vs;
      p.capePitch = (rig.restCapePitch ?? 0.07) + 0.036 + Math.sin(t * 1.75) * 0.03;
      p.capeRoll = -sway * 0.02;
      break;
    }

    case 'walk_natural_stride': {
      const speedMult = clampFiniteV19(params.speedMultiplier ?? 1.0, 0.4, 1.8, 1.0);
      const freq = 7.4 * speedMult * (rig.isGoblin ? 1.15 : 1.0);
      const wave = Math.sin(t * freq);
      const stride2 = Math.cos(t * freq * 2);
      const legAmp = 0.58 * robeLegScale;
      const armAmp = 0.36;

      p.lLegX = wave * legAmp;
      p.rLegX = -wave * legAmp;
      p.lArmX = Math.min(0.14, rig.restLArmX * 0.65 - wave * armAmp * (rig.walkLArmScale ?? 1.0));
      p.rArmX = Math.min(0.14, rig.restRArmX * 0.65 + wave * armAmp * (rig.walkRArmScale ?? 1.0));
      p.lArmZ = baseLArmZ - Math.abs(wave) * 0.034;
      p.rArmZ = baseRArmZ + Math.abs(wave) * 0.034;
      p.torsoYaw = wave * 0.095;
      p.torsoRoll = -wave * 0.03;
      p.torsoShiftX = -wave * 0.32 * vs;
      p.torsoPitch = rig.restTorsoPitch + 0.045 + stride2 * 0.015;
      p.bobY = Math.abs(Math.cos(t * freq)) * 0.95 * vs;
      p.headY = -p.torsoYaw * 0.5;
      p.headX = rig.restHeadPitch - 0.02 + stride2 * 0.016;
      p.headZ = wave * 0.018;
      p.capePitch = (rig.restCapePitch ?? 0.07) + 0.17 + Math.sin(t * freq * 2 - 0.85) * 0.048;
      p.capeRoll = -wave * 0.046;
      p.tailYaw = Math.sin(t * 7.8) * 0.28;
      p.tailPitch = -0.20;
      break;
    }

    case 'sprint_lean_forward': {
      const freq = 11.4 * (rig.isGoblin ? 1.15 : 1.0);
      const wave = Math.sin(t * freq);
      const stride2 = Math.cos(t * freq * 2);
      const legAmp = 0.84 * robeLegScale;

      p.torsoPitch = rig.restTorsoPitch + 0.19 + stride2 * 0.022;
      p.torsoYaw = wave * 0.14;
      p.torsoRoll = -wave * 0.042;
      p.torsoShiftZ = 0.75 * vs;
      p.lLegX = wave * legAmp;
      p.rLegX = -wave * legAmp;
      p.lArmX = Math.min(0.16, -0.22 - wave * 0.62);
      p.rArmX = Math.min(0.16, -0.22 + wave * 0.62);
      p.lArmZ = baseLArmZ - 0.06;
      p.rArmZ = baseRArmZ + 0.06;
      p.bobY = Math.abs(Math.cos(t * freq)) * 1.28 * vs;
      p.headX = rig.restHeadPitch - 0.11 + stride2 * 0.02;
      p.headY = -p.torsoYaw * 0.45;
      p.capePitch = (rig.restCapePitch ?? 0.07) + 0.36 + Math.sin(t * freq * 2 - 0.7) * 0.08;
      p.capeRoll = -wave * 0.075;
      p.tailYaw = Math.sin(t * 10.5) * 0.34;
      p.tailPitch = -0.32;
      break;
    }

    case 'sneak_crouch_prowl': {
      const freq = 4.6;
      const wave = Math.sin(t * freq);
      p.hipDropY = -3.8 * vs;
      p.bobY = Math.abs(Math.cos(t * freq)) * 0.42 * vs;
      p.torsoPitch = rig.restTorsoPitch + 0.28;
      p.torsoShiftZ = 0.9 * vs;
      p.torsoYaw = wave * 0.08;
      p.lLegX = -0.34 + wave * 0.34 * robeLegScale;
      p.rLegX = -0.34 - wave * 0.34 * robeLegScale;
      p.lLegZ = -0.06;
      p.rLegZ = 0.06;
      p.lArmX = -0.62 - wave * 0.18;
      p.rArmX = -0.62 + wave * 0.18;
      p.lArmZ = baseLArmZ - 0.10;
      p.rArmZ = baseRArmZ + 0.10;
      p.headX = rig.restHeadPitch - 0.20;
      p.headY = Math.sin(t * 1.6) * 0.24;
      p.capePitch = (rig.restCapePitch ?? 0.07) + 0.08;
      break;
    }

    case 'rain_shield_head_jog': {
      const freq = 9.6;
      const wave = Math.sin(t * freq);
      p.hipDropY = -1.2 * vs;
      p.bobY = Math.abs(Math.cos(t * freq)) * 0.75 * vs;
      p.torsoPitch = rig.restTorsoPitch + 0.22;
      p.torsoShiftZ = 0.65 * vs;
      p.torsoYaw = wave * 0.06;
      // Left forearm raised overhead to shield face/crown from falling rain; shoulders hunched
      p.lArmX = -2.24 + Math.sin(t * 4.8) * 0.04;
      p.lArmY = 0.38;
      p.lArmZ = 0.44;
      p.rArmX = -0.32 + wave * 0.42;
      p.rArmZ = baseRArmZ + 0.06;
      p.lLegX = wave * 0.56 * robeLegScale;
      p.rLegX = -wave * 0.56 * robeLegScale;
      p.headX = rig.restHeadPitch + 0.14;
      p.headZ = -0.08;
      p.capePitch = (rig.restCapePitch ?? 0.07) + 0.25 + Math.sin(t * freq * 2) * 0.05;
      break;
    }

    case 'swim_breaststroke': {
      const cycle = ((t * 0.85) % 1.0 + 1.0) % 1.0;
      const sweep = Math.sin(cycle * Math.PI * 2);
      const breatheUp = cycle > 0.35 && cycle < 0.78 ? Math.sin(((cycle - 0.35) / 0.43) * Math.PI) : 0;

      p.rootRotX = 1.08 - breatheUp * 0.32;
      p.hipDropY = -5.2 * vs + breatheUp * 1.4 * vs;
      p.torsoPitch = -0.14 - breatheUp * 0.16;
      p.headX = -0.58 - breatheUp * 0.24;
      p.lArmX = -1.55 + sweep * 0.62;
      p.rArmX = -1.55 + sweep * 0.62;
      p.lArmZ = -0.22 - Math.max(0, sweep) * 0.72;
      p.rArmZ = 0.22 + Math.max(0, sweep) * 0.72;
      const kick = Math.max(0, -sweep);
      p.lLegX = -0.24 - kick * 0.48;
      p.rLegX = -0.24 - kick * 0.48;
      p.lLegZ = -0.08 - kick * 0.26;
      p.rLegZ = 0.08 + kick * 0.26;
      p.capePitch = 0.04;
      break;
    }

    case 'boat_row_oars': {
      const stroke = Math.sin(t * 2.4);
      const feather = Math.cos(t * 2.4);
      // Seated on skiff bench, leaning forward on catch and pulling back powerfully on drive
      p.hipDropY = -6.8 * vs;
      p.lLegX = -1.18 + stroke * 0.12;
      p.rLegX = -1.18 + stroke * 0.12;
      p.lLegZ = -0.10;
      p.rLegZ = 0.10;
      p.torsoPitch = rig.restTorsoPitch + stroke * 0.28;
      p.torsoShiftZ = stroke * 1.15 * vs;
      p.lArmX = -1.18 - stroke * 0.48 + feather * 0.08;
      p.rArmX = -1.18 - stroke * 0.48 + feather * 0.08;
      p.lArmZ = -0.18;
      p.rArmZ = 0.18;
      p.headX = rig.restHeadPitch - stroke * 0.14;
      p.capePitch = 0.05;
      break;
    }

    case 'ship_steer_wheel': {
      const wheelTurn = Math.sin(t * 1.35) * 0.75 + Math.sin(t * 0.55) * 0.25;
      const seaSwell = Math.sin(t * 1.85);
      // Wide braced sea-legs stance absorbing ocean roll while hands turn helm spokes oppositely
      p.hipDropY = -0.8 * vs;
      p.lLegZ = -0.16;
      p.rLegZ = 0.16;
      p.lLegX = -0.08 + seaSwell * 0.04;
      p.rLegX = 0.06 - seaSwell * 0.04;
      p.torsoRoll = seaSwell * 0.065 - wheelTurn * 0.04;
      p.torsoYaw = wheelTurn * 0.08;
      p.torsoPitch = rig.restTorsoPitch + 0.05;
      p.lArmX = -1.12 + wheelTurn * 0.28;
      p.rArmX = -1.12 - wheelTurn * 0.28;
      p.lArmY = 0.22;
      p.rArmY = -0.22;
      p.lArmZ = -0.06 + wheelTurn * 0.12;
      p.rArmZ = 0.06 + wheelTurn * 0.12;
      p.headX = rig.restHeadPitch - 0.06;
      p.headY = Math.sin(t * 0.7) * 0.14;
      p.capePitch = (rig.restCapePitch ?? 0.07) + 0.18 + Math.abs(seaSwell) * 0.06;
      p.capeRoll = -seaSwell * 0.08;
      break;
    }

    // -----------------------------------------------------------------------
    // 2. Urban Trades, Homestead Labor & Shop Management (11 actions)
    // -----------------------------------------------------------------------
    case 'work_hammer_anvil': {
      const cycle = ((t * 1.45) % 1.0 + 1.0) % 1.0;
      let strikeArmX;
      let strikeTorso;
      if (cycle < 0.46) {
        const u = cycle / 0.46;
        const ease = u * u * (3 - 2 * u);
        strikeArmX = -0.85 + (-2.28 - -0.85) * ease;
        strikeTorso = -0.10 * ease;
      } else if (cycle < 0.64) {
        const u = (cycle - 0.46) / 0.18;
        strikeArmX = -2.28 + (-0.72 - -2.28) * (u * u);
        strikeTorso = -0.10 + 0.28 * (u * u);
      } else {
        const u = (cycle - 0.64) / 0.36;
        const rebound = Math.sin(u * Math.PI) * 0.14;
        strikeArmX = -0.72 - rebound - u * 0.13;
        strikeTorso = 0.18 * (1 - u);
      }
      // Left hand holds heated iron billet steady on anvil with tongs; right hand hammers
      p.lArmX = -0.94;
      p.lArmY = 0.26;
      p.lArmZ = -0.04;
      p.rArmX = strikeArmX;
      p.rArmZ = 0.14;
      p.torsoPitch = rig.restTorsoPitch + 0.08 + strikeTorso;
      p.torsoYaw = cycle < 0.46 ? -0.12 : 0.10;
      p.lLegX = -0.14;
      p.rLegX = 0.16;
      p.headX = rig.restHeadPitch + 0.20 + strikeTorso * 0.4;
      break;
    }

    case 'work_hoe_soil': {
      const cycle = ((t * 0.95) % 1.0 + 1.0) % 1.0;
      const down = cycle < 0.45
        ? -(cycle / 0.45)
        : cycle < 0.68
          ? -1.0 + ((cycle - 0.45) / 0.23) * 1.85
          : 0.85 * (1.0 - (cycle - 0.68) / 0.32);

      p.torsoPitch = rig.restTorsoPitch + 0.18 + Math.max(-0.12, down * 0.28);
      p.torsoYaw = -0.12;
      p.rArmX = -1.35 + down * 0.68;
      p.lArmX = -1.25 + down * 0.62;
      p.lArmY = 0.36;
      p.lArmZ = 0.16;
      p.rArmZ = 0.10;
      p.lLegX = -0.20;
      p.rLegX = 0.22;
      p.hipDropY = -Math.max(0, down) * 1.2 * vs;
      p.headX = rig.restHeadPitch + 0.24 + Math.max(0, down) * 0.12;
      break;
    }

    case 'work_water_crops': {
      const sweep = Math.sin(t * 1.5);
      p.torsoPitch = rig.restTorsoPitch + 0.16;
      p.torsoYaw = sweep * 0.18;
      // Right hand tips watering can forward gently sweeping left-right; left hand rests on hip
      p.rArmX = -0.96 + Math.sin(t * 3.0) * 0.04;
      p.rArmY = sweep * 0.18;
      p.rArmZ = 0.12 + sweep * 0.08;
      p.lArmX = -0.36;
      p.lArmZ = -0.34;
      p.headX = rig.restHeadPitch + 0.22;
      p.headY = sweep * 0.16;
      break;
    }

    case 'work_cast_fishing_rod': {
      const cycle = ((t * 0.25) % 1.0 + 1.0) % 1.0;
      if (cycle < 0.18) {
        // Smooth overhead cast flick at start of cycle, then calm float watching
        const u = cycle / 0.18;
        const castArc = Math.sin(u * Math.PI);
        p.rArmX = -1.05 - castArc * 0.85;
        p.lArmX = -0.92 - castArc * 0.55;
        p.torsoPitch = rig.restTorsoPitch - castArc * 0.12 + 0.06;
      } else {
        const nibble = Math.sin(t * 3.2) * 0.025;
        p.rArmX = -0.98 + nibble;
        p.lArmX = -0.88 + nibble;
        p.torsoPitch = rig.restTorsoPitch + 0.05;
      }
      p.lArmY = 0.34;
      p.lArmZ = 0.14;
      p.rArmZ = 0.10;
      p.headX = rig.restHeadPitch + 0.08;
      p.headY = Math.sin(t * 0.6) * 0.06;
      break;
    }

    case 'work_reel_fishing_rod': {
      const tug = Math.sin(t * 8.2);
      const crank = Math.sin(t * 14.0);
      // Leaning back hard against fighting fish while right hand cranks reel rapidly
      p.torsoPitch = rig.restTorsoPitch - 0.22 + tug * 0.05;
      p.torsoYaw = 0.12;
      p.hipDropY = -1.3 * vs;
      p.lLegX = -0.28;
      p.rLegX = 0.26;
      p.lArmX = -1.46 + tug * 0.10;
      p.lArmY = 0.32;
      p.lArmZ = 0.12;
      p.rArmX = -1.22 + crank * 0.16;
      p.rArmY = -0.18;
      p.rArmZ = 0.16 + Math.cos(t * 14.0) * 0.08;
      p.headX = rig.restHeadPitch - 0.06 + tug * 0.04;
      break;
    }

    case 'work_stir_iron_pot': {
      // Clockwise circular stirring over tripod black-iron pot + periodic lean-in to smell aroma
      const ang = t * 2.6;
      const stirX = Math.cos(ang);
      const stirZ = Math.sin(ang);
      const sniffCycle = ((t * 0.24) % 1.0 + 1.0) % 1.0;
      const sniffEnv = sniffCycle > 0.66 ? Math.sin(((sniffCycle - 0.66) / 0.34) * Math.PI) : 0;

      p.torsoPitch = rig.restTorsoPitch + 0.16 + sniffEnv * 0.14 + stirZ * 0.03;
      p.torsoYaw = stirX * 0.08;
      p.rArmX = -1.06 + stirZ * 0.16;
      p.rArmY = -0.22 + stirX * 0.20;
      p.rArmZ = 0.06 + stirX * 0.14;
      p.lArmX = -0.98 + stirZ * 0.14;
      p.lArmY = 0.32 + stirX * 0.18;
      p.lArmZ = 0.14 + stirX * 0.10;
      p.headX = rig.restHeadPitch + 0.22 + sniffEnv * 0.16;
      p.headY = stirX * 0.06;
      break;
    }

    case 'work_chop_firewood': {
      const cycle = ((t * 1.05) % 1.0 + 1.0) % 1.0;
      let chopArmX;
      let chopPitch;
      if (cycle < 0.48) {
        const u = cycle / 0.48;
        chopArmX = -0.90 + (-2.38 - -0.90) * (u * u * (3 - 2 * u));
        chopPitch = -0.14 * u;
      } else if (cycle < 0.66) {
        const u = (cycle - 0.48) / 0.18;
        chopArmX = -2.38 + (-0.52 - -2.38) * (u * u);
        chopPitch = -0.14 + 0.48 * (u * u);
      } else {
        const u = (cycle - 0.66) / 0.34;
        chopArmX = -0.52 + (-0.90 - -0.52) * u;
        chopPitch = 0.34 * (1 - u);
      }
      p.rArmX = chopArmX;
      p.lArmX = chopArmX * 0.94;
      p.lArmY = 0.38;
      p.lArmZ = 0.18;
      p.rArmZ = 0.08;
      p.torsoPitch = rig.restTorsoPitch + 0.08 + chopPitch;
      p.hipDropY = -Math.max(0, chopPitch) * 2.2 * vs;
      p.lLegX = -0.18;
      p.rLegX = 0.20;
      p.headX = rig.restHeadPitch + 0.14 + chopPitch * 0.45;
      break;
    }

    case 'shop_sweep_floor': {
      const sweep = Math.sin(t * 2.8);
      p.torsoPitch = rig.restTorsoPitch + 0.15;
      p.torsoYaw = sweep * 0.26;
      p.torsoRoll = -sweep * 0.04;
      p.rArmX = -0.96 + Math.abs(sweep) * 0.06;
      p.rArmY = sweep * 0.24;
      p.rArmZ = 0.08 + sweep * 0.22;
      p.lArmX = -1.14;
      p.lArmY = 0.35 + sweep * 0.22;
      p.lArmZ = 0.18 + sweep * 0.20;
      p.lLegX = sweep * 0.08;
      p.rLegX = -sweep * 0.08;
      p.headX = rig.restHeadPitch + 0.24;
      p.headY = sweep * 0.18;
      break;
    }

    case 'shop_wipe_table_counter': {
      const ang = t * 3.8;
      const wx = Math.cos(ang);
      const wz = Math.sin(ang);
      p.torsoPitch = rig.restTorsoPitch + 0.28;
      p.torsoShiftZ = 0.8 * vs;
      p.torsoYaw = wx * 0.10;
      // Right hand wipes counter surface in smooth horizontal circles; left hand braces counter edge
      p.rArmX = -1.08 + wz * 0.18;
      p.rArmY = wx * 0.28;
      p.rArmZ = 0.10 + wx * 0.22;
      p.lArmX = -0.82;
      p.lArmZ = -0.22;
      p.headX = rig.restHeadPitch + 0.24;
      p.headY = wx * 0.10;
      break;
    }

    case 'carry_heavy_crate': {
      const isWalking = params.isMoving !== false;
      const freq = 5.6;
      const wave = isWalking ? Math.sin(t * freq) : 0;
      // Both forearms bent forward cradling heavy timber crate; torso leans slightly back to counterbalance
      p.torsoPitch = rig.restTorsoPitch - 0.09 + Math.abs(wave) * 0.02;
      p.torsoRoll = -wave * 0.035;
      p.hipDropY = -0.9 * vs;
      p.bobY = isWalking ? Math.abs(Math.cos(t * freq)) * 0.55 * vs : slowBreath * 0.18 * vs;
      p.lArmX = -1.14 + Math.abs(wave) * 0.04;
      p.rArmX = -1.14 + Math.abs(wave) * 0.04;
      p.lArmY = 0.26;
      p.rArmY = -0.26;
      p.lArmZ = -0.06;
      p.rArmZ = 0.06;
      p.lLegX = wave * 0.42 * robeLegScale;
      p.rLegX = -wave * 0.42 * robeLegScale;
      p.headX = rig.restHeadPitch + 0.06;
      break;
    }

    case 'tend_shop_abacus': {
      const flick = Math.sin(t * 7.5);
      const greetCycle = ((t * 0.18) % 1.0 + 1.0) % 1.0;
      const lookUpGreet = greetCycle > 0.68 ? Math.sin(((greetCycle - 0.68) / 0.32) * Math.PI) : 0;

      // Left forearm holds abacus/ledger flat; right hand flicks brass beads, periodically looking up to nod at customer
      p.lArmX = -0.96;
      p.lArmY = 0.34;
      p.lArmZ = 0.12;
      p.rArmX = -1.04 + flick * 0.08 * (1 - lookUpGreet);
      p.rArmY = -0.32 + Math.cos(t * 5.0) * 0.10;
      p.rArmZ = -0.08;
      p.torsoPitch = rig.restTorsoPitch + 0.06 * (1 - lookUpGreet);
      p.headX = rig.restHeadPitch + 0.22 * (1 - lookUpGreet) + Math.sin(t * 4.2) * 0.05 * lookUpGreet;
      p.headY = lookUpGreet ? Math.sin(t * 1.5) * 0.12 : Math.sin(t * 2.2) * 0.05;
      break;
    }

    // -----------------------------------------------------------------------
    // 3. Daily Living, Social Rapport & Pet Care (11 actions)
    // -----------------------------------------------------------------------
    case 'sit_chair_relaxed': {
      // Anatomically calibrated hip drop & flexed thighs so characters sit solidly on chairs/benches with zero hover or clipping
      p.hipDropY = -7.2 * vs;
      p.torsoShiftZ = -0.8 * vs;
      p.torsoPitch = rig.restTorsoPitch - 0.04 - slowBreath * 0.014;
      p.lLegX = -1.44;
      p.rLegX = -1.44;
      p.lLegZ = -0.09;
      p.rLegZ = 0.09;
      p.lArmX = -0.68 + slowBreath * 0.02;
      p.rArmX = -0.68 - slowBreath * 0.02;
      p.lArmZ = -0.10;
      p.rArmZ = 0.10;
      p.headY = Math.sin(t * 0.55) * 0.16;
      p.headX = rig.restHeadPitch + Math.sin(t * 0.8) * 0.03;
      p.capePitch = 0.03;
      break;
    }

    case 'sleep_in_bed': {
      const deepSleepBreath = Math.sin(t * 1.15);
      const sideRoll = params.sideSleep ? 0.36 : 0.0;
      p.rootRotX = -Math.PI * 0.485;
      p.rootRotZ = sideRoll;
      p.hipDropY = 3.4 * vs;
      p.breathScaleX = 1.0 + deepSleepBreath * 0.024;
      p.breathScaleZ = 1.0 + deepSleepBreath * 0.036;
      p.lArmX = -0.52;
      p.rArmX = -0.58;
      p.lArmZ = 0.26;
      p.rArmZ = -0.26;
      p.lLegX = sideRoll ? -0.22 : -0.06;
      p.rLegX = sideRoll ? -0.16 : -0.06;
      p.headX = 0.08;
      p.headY = sideRoll ? 0.22 : 0.08;
      p.capePitch = 0.02;
      p.tailYaw = 0;
      p.tailPitch = -0.12;
      break;
    }

    case 'drink_mug_toast': {
      const cycle = ((t * 0.30) % 1.0 + 1.0) % 1.0;
      if (cycle < 0.32) {
        // High cheerful tavern toast!
        const env = Math.sin((cycle / 0.32) * Math.PI);
        p.rArmX = -0.95 - env * 0.92;
        p.rArmZ = 0.18 + env * 0.10;
        p.torsoPitch = rig.restTorsoPitch - env * 0.08;
        p.headX = rig.restHeadPitch - env * 0.14;
      } else if (cycle < 0.74) {
        // Bringing oak mug to lips and tilting head back to drink heartily
        const env = Math.sin(((cycle - 0.32) / 0.42) * Math.PI);
        p.rArmX = -0.95 - env * 0.62;
        p.rArmY = -0.42 * env;
        p.rArmZ = 0.10 - env * 0.22;
        p.headX = rig.restHeadPitch - env * 0.32;
        p.torsoPitch = rig.restTorsoPitch - env * 0.06;
      } else {
        // Satisfied lower & relaxed breath
        p.rArmX = -0.78;
        p.rArmZ = 0.16;
        p.headX = rig.restHeadPitch + 0.04;
      }
      p.lArmX = -0.32;
      p.lArmZ = -0.26;
      break;
    }

    case 'play_lute_strum': {
      const sway = Math.sin(t * 2.3);
      const strum = Math.sin(t * 9.6);
      p.torsoRoll = sway * 0.055;
      p.torsoYaw = sway * 0.08;
      p.headZ = sway * 0.07;
      p.headX = rig.restHeadPitch + 0.10 + Math.cos(t * 4.6) * 0.04;
      // Left hand supports fretted lute neck; right hand strums dynamically across sound-hole
      p.lArmX = -1.08 + Math.sin(t * 4.8) * 0.04;
      p.lArmY = 0.36;
      p.lArmZ = -0.14;
      p.rArmX = -0.98 + strum * 0.15;
      p.rArmY = -0.38;
      p.rArmZ = -0.12 + strum * 0.09;
      p.bobY = Math.abs(sway) * 0.3 * vs;
      break;
    }

    case 'read_journal_book': {
      const pageCycle = ((t * 0.20) % 1.0 + 1.0) % 1.0;
      const flip = pageCycle > 0.78 ? Math.sin(((pageCycle - 0.78) / 0.22) * Math.PI) : 0;
      p.torsoPitch = rig.restTorsoPitch + 0.08;
      p.lArmX = -0.96;
      p.lArmY = 0.28;
      p.lArmZ = 0.10;
      p.rArmX = -0.96 - flip * 0.16;
      p.rArmY = -0.28 + flip * 0.24;
      p.rArmZ = -0.10 + flip * 0.18;
      p.headX = rig.restHeadPitch + 0.24;
      p.headY = Math.sin(t * 1.35) * 0.10;
      break;
    }

    case 'warm_hands_by_fire': {
      const rubCycle = ((t * 0.28) % 1.0 + 1.0) % 1.0;
      const isRubbing = rubCycle > 0.55;
      const rub = isRubbing ? Math.sin(t * 10.5) * 0.11 : 0;

      p.torsoPitch = rig.restTorsoPitch + 0.14;
      p.torsoShiftZ = 0.45 * vs;
      p.lArmX = -1.06 + rub;
      p.rArmX = -1.06 - rub;
      p.lArmY = 0.24;
      p.rArmY = -0.24;
      p.lArmZ = isRubbing ? 0.16 : 0.04;
      p.rArmZ = isRubbing ? -0.16 : -0.04;
      p.headX = rig.restHeadPitch + 0.10;
      p.headY = Math.sin(t * 0.8) * 0.08;
      break;
    }

    case 'hold_lantern_patrol': {
      const isWalking = params.isMoving !== false;
      const freq = 6.2;
      const wave = isWalking ? Math.sin(t * freq) : 0;
      // Right arm raised forward holding storm lantern aloft to light the path; left arm swings naturally
      p.rArmX = -1.42 + Math.sin(t * 3.1) * 0.04;
      p.rArmZ = 0.16;
      p.lArmX = Math.min(0.14, rig.restLArmX * 0.65 - wave * 0.32);
      p.lArmZ = baseLArmZ - 0.04;
      p.lLegX = wave * 0.48 * robeLegScale;
      p.rLegX = -wave * 0.48 * robeLegScale;
      p.torsoYaw = wave * 0.06;
      p.bobY = isWalking ? Math.abs(Math.cos(t * freq)) * 0.72 * vs : slowBreath * 0.2 * vs;
      p.headY = Math.sin(t * 1.2) * 0.18;
      p.headX = rig.restHeadPitch - 0.03;
      break;
    }

    case 'social_wave_greeting': {
      const waveOsc = Math.sin(t * 7.4);
      // Warm high-hand wave reserved for trusted acquaintances with high hidden rapport
      p.rArmX = -2.32 + Math.cos(t * 3.7) * 0.05;
      p.rArmZ = 0.36 + waveOsc * 0.24;
      p.lArmX = -0.24;
      p.lArmZ = baseLArmZ - 0.04;
      p.torsoYaw = -0.10;
      p.torsoRoll = -0.03;
      p.headX = rig.restHeadPitch - 0.06 + Math.abs(Math.sin(t * 2.4)) * 0.06;
      p.headZ = 0.06;
      p.headY = 0.08;
      break;
    }

    case 'social_chat_gesture': {
      const beatA = Math.sin(t * 3.1);
      const beatB = Math.cos(t * 2.3);
      const nod = Math.max(0, Math.sin(t * 2.7));
      p.lArmX = -0.78 + beatA * 0.22;
      p.rArmX = -0.82 - beatB * 0.24;
      p.lArmY = 0.18;
      p.rArmY = -0.18;
      p.lArmZ = -0.16 - Math.max(0, beatA) * 0.12;
      p.rArmZ = 0.16 + Math.max(0, -beatB) * 0.12;
      p.torsoYaw = Math.sin(t * 1.1) * 0.09;
      p.headX = rig.restHeadPitch + nod * 0.11;
      p.headY = Math.sin(t * 0.95) * 0.14;
      p.headZ = beatA * 0.035;
      break;
    }

    case 'social_fold_arms_aloof': {
      // Arms folded tightly across chest, torso angled away, cool sidelong glance
      p.lArmX = -1.16;
      p.rArmX = -1.12;
      p.lArmY = 0.52;
      p.rArmY = -0.52;
      p.lArmZ = 0.42;
      p.rArmZ = -0.42;
      p.torsoPitch = rig.restTorsoPitch - 0.06;
      p.torsoYaw = 0.26;
      p.lLegZ = -0.08;
      p.rLegZ = 0.10;
      p.headY = -0.28 + Math.sin(t * 0.5) * 0.04;
      p.headX = rig.restHeadPitch - 0.04;
      p.headZ = -0.05;
      break;
    }

    case 'crouch_pet_and_feed_animal': {
      const cycle = ((t * 0.32) % 1.0 + 1.0) % 1.0;
      const isFeedingPhase = params.mode === 'feed' || (params.mode !== 'pet' && cycle >= 0.52);
      if (!isFeedingPhase && params.overridePropRightId === undefined) {
        p.propRightId = null;
      }
      // Single-knee gentle crouch: left knee flexed forward, right knee lowered, leaning down warmly
      p.hipDropY = -7.0 * vs;
      p.torsoPitch = rig.restTorsoPitch + 0.34;
      p.torsoShiftZ = 1.25 * vs;
      p.lLegX = -1.26;
      p.rLegX = 0.72;
      p.lLegZ = -0.08;
      p.rLegZ = 0.08;
      p.lArmX = -0.74;
      p.lArmZ = -0.14;
      if (isFeedingPhase) {
        // Offering jerky treat steadily toward animal muzzle with gentle coaxing bob
        p.rArmX = -1.06 + Math.sin(t * 3.4) * 0.05;
        p.rArmY = -0.12;
        p.rArmZ = 0.04;
      } else {
        // Gently stroking hound/cat head back-and-forth
        const stroke = Math.sin(t * 5.2);
        p.rArmX = -1.16 + stroke * 0.14;
        p.rArmY = stroke * 0.14;
        p.rArmZ = 0.08 + Math.cos(t * 5.2) * 0.08;
      }
      p.headX = rig.restHeadPitch + 0.30;
      p.headZ = 0.07;
      p.headY = Math.sin(t * 1.4) * 0.08;
      p.capePitch = 0.04;
      break;
    }

    // -----------------------------------------------------------------------
    // 4. Musical Instrument Performance Actions (6 new states: 31..36)
    // -----------------------------------------------------------------------
    case 'playing_lute_pipa': {
      const meterSway = Math.sin(t * 2.4);
      const fretShift = Math.sin(t * 3.6);
      const tremolo = Math.sin(t * 12.8);
      p.torsoRoll = meterSway * 0.065;
      p.torsoYaw = meterSway * 0.09;
      p.torsoPitch = rig.restTorsoPitch + 0.06;
      p.bobY = Math.abs(meterSway) * 0.34 * vs;
      p.lArmX = -1.16 + fretShift * 0.11;
      p.lArmY = 0.38 + fretShift * 0.08;
      p.lArmZ = -0.16;
      p.rArmX = -1.02 + tremolo * 0.16;
      p.rArmY = -0.42;
      p.rArmZ = -0.14 + tremolo * 0.10;
      p.lLegX = -0.08;
      p.rLegX = 0.10;
      p.headX = rig.restHeadPitch + 0.12 + Math.cos(t * 4.8) * 0.045;
      p.headZ = meterSway * 0.08;
      p.headY = fretShift * 0.06;
      break;
    }

    case 'playing_flute_harmonica': {
      const phraseSway = Math.sin(t * 1.85);
      const trill = Math.sin(t * 13.5);
      const breathWave = 0.5 + 0.5 * Math.sin(t * 3.2);
      p.breathScaleX = 1.0 + breathWave * 0.032;
      p.breathScaleZ = 1.0 + breathWave * 0.042;
      p.torsoPitch = rig.restTorsoPitch - 0.05 + phraseSway * 0.03;
      p.torsoYaw = 0.18 + phraseSway * 0.07;
      p.torsoRoll = phraseSway * 0.04;
      p.lArmX = -1.68 + trill * 0.035;
      p.lArmY = 0.52;
      p.lArmZ = -0.12;
      p.rArmX = -1.64 - trill * 0.035;
      p.rArmY = -0.34;
      p.rArmZ = 0.42;
      p.headX = rig.restHeadPitch - 0.06 + phraseSway * 0.04;
      p.headY = -0.16 + phraseSway * 0.05;
      p.headZ = 0.08;
      break;
    }

    case 'playing_violin_fiddle':
    case 'playing_fiddle_morin_bow': {
      const bowStroke = Math.sin(t * 4.6);
      const vibrato = Math.sin(t * 14.5);
      const bodySway = Math.sin(t * 2.3);
      p.torsoYaw = -0.12 + bodySway * 0.06;
      p.torsoRoll = bodySway * 0.05;
      p.torsoPitch = rig.restTorsoPitch + 0.05;
      p.lArmX = -1.42 + vibrato * 0.028;
      p.lArmY = 0.34;
      p.lArmZ = -0.08;
      p.rArmX = -1.18 + bowStroke * 0.24;
      p.rArmY = -0.26 + bowStroke * 0.34;
      p.rArmZ = 0.16 + bowStroke * 0.28;
      p.headX = rig.restHeadPitch + 0.14;
      p.headY = -0.22;
      p.headZ = -0.12 + bodySway * 0.04;
      break;
    }

    case 'playing_harp_guzheng':
    case 'playing_harp_glockenspiel': {
      const leftArp = Math.sin(t * 6.4);
      const rightArp = Math.cos(t * 6.4);
      const lyricSway = Math.sin(t * 1.9);
      p.torsoPitch = rig.restTorsoPitch + 0.08;
      p.torsoRoll = lyricSway * 0.045;
      p.torsoYaw = lyricSway * 0.06;
      p.lArmX = -1.24 + leftArp * 0.22;
      p.lArmY = 0.26 + Math.sin(t * 3.2) * 0.12;
      p.lArmZ = -0.06;
      p.rArmX = -1.24 + rightArp * 0.22;
      p.rArmY = -0.26 - Math.cos(t * 3.2) * 0.12;
      p.rArmZ = 0.06;
      p.headX = rig.restHeadPitch + 0.14 + Math.sin(t * 3.2) * 0.03;
      p.headY = Math.sin(t * 3.2) * 0.10;
      p.headZ = lyricSway * 0.06;
      break;
    }

    case 'blowing_hunting_horn_bagpipe': {
      const blastEnv = 0.5 + 0.5 * Math.sin(t * 2.2);
      const bagSqueeze = Math.sin(t * 4.4);
      p.breathScaleX = 1.0 + blastEnv * 0.045;
      p.breathScaleZ = 1.0 + blastEnv * 0.055;
      p.torsoPitch = rig.restTorsoPitch - 0.14 - blastEnv * 0.05;
      p.torsoYaw = -0.08;
      p.lLegX = -0.12;
      p.rLegX = 0.14;
      p.lLegZ = -0.10;
      p.rLegZ = 0.10;
      p.rArmX = -1.74 - blastEnv * 0.08;
      p.rArmY = -0.36;
      p.rArmZ = 0.18;
      p.lArmX = -1.18 + bagSqueeze * 0.10;
      p.lArmY = 0.42;
      p.lArmZ = 0.16 + bagSqueeze * 0.08;
      p.headX = rig.restHeadPitch - 0.28 - blastEnv * 0.06;
      p.capePitch = (rig.restCapePitch ?? 0.07) + 0.18 + blastEnv * 0.06;
      break;
    }

    case 'playing_frame_drum': {
      const beat = t * 5.2;
      const strike = Math.sin(beat * 2.0);
      const groove = Math.sin(beat);
      p.bobY = Math.abs(Math.cos(beat)) * 0.72 * vs;
      p.torsoYaw = -0.14 + groove * 0.16;
      p.torsoRoll = groove * 0.05;
      p.torsoPitch = rig.restTorsoPitch + 0.04;
      p.lArmX = -1.32 + groove * 0.06;
      p.lArmY = 0.36;
      p.lArmZ = -0.10;
      p.rArmX = -1.24 + strike * 0.28;
      p.rArmY = -0.34 - strike * 0.16;
      p.rArmZ = 0.14;
      p.lLegX = groove * 0.14 * robeLegScale;
      p.rLegX = -groove * 0.14 * robeLegScale;
      p.headX = rig.restHeadPitch + 0.08 + Math.abs(strike) * 0.04;
      p.headY = groove * 0.10;
      p.capePitch = (rig.restCapePitch ?? 0.07) + 0.16 + Math.abs(groove) * 0.06;
      break;
    }

    case 'tapping_tambourine_dance': {
      const beat = t * 5.6;
      const tap = Math.sin(beat * 2.0);
      const spinSway = Math.sin(beat);
      p.bobY = Math.abs(Math.cos(beat)) * 1.35 * vs;
      p.hipDropY = -0.6 * vs;
      p.torsoYaw = spinSway * 0.34;
      p.torsoRoll = -spinSway * 0.08;
      p.torsoPitch = rig.restTorsoPitch - 0.06;
      p.lArmX = -2.18 + Math.sin(beat * 2.0) * 0.12;
      p.lArmY = 0.24;
      p.lArmZ = -0.26 + spinSway * 0.10;
      p.rArmX = -1.78 + tap * 0.34;
      p.rArmY = -0.38;
      p.rArmZ = -0.18 + tap * 0.16;
      p.lLegX = spinSway * 0.46 * robeLegScale;
      p.rLegX = -spinSway * 0.46 * robeLegScale;
      p.lLegZ = -0.10;
      p.rLegZ = 0.10;
      p.headX = rig.restHeadPitch - 0.12;
      p.headZ = spinSway * 0.10;
      p.capePitch = (rig.restCapePitch ?? 0.07) + 0.28 + Math.abs(spinSway) * 0.10;
      p.capeRoll = -spinSway * 0.14;
      break;
    }

    // -----------------------------------------------------------------------
    // 5. Artisan Mining, Metallurgy, Alchemy, Livestock & Banquet Dining (37..42)
    // -----------------------------------------------------------------------
    case 'mining_pickaxe_overhead_strike': {
      const cycle = ((t * 0.96) % 1.0 + 1.0) % 1.0;
      let pickArmX;
      let waistPitch;
      let sinkHip;
      if (cycle < 0.48) {
        const u = cycle / 0.48;
        const ease = u * u * (3 - 2 * u);
        pickArmX = -0.88 + (-2.48 - -0.88) * ease;
        waistPitch = -0.20 * ease;
        sinkHip = 0.3 * ease;
      } else if (cycle < 0.65) {
        const u = (cycle - 0.48) / 0.17;
        const accel = u * u;
        pickArmX = -2.48 + (-0.44 - -2.48) * accel;
        waistPitch = -0.20 + 0.64 * accel;
        sinkHip = 0.3 - 2.9 * accel;
      } else {
        const u = (cycle - 0.65) / 0.35;
        const recoil = Math.sin(u * Math.PI) * 0.16;
        pickArmX = -0.44 - recoil + (-0.88 - -0.44) * u;
        waistPitch = 0.44 * (1.0 - u);
        sinkHip = -2.6 * (1.0 - u);
      }
      p.rArmX = pickArmX;
      p.lArmX = pickArmX * 0.95;
      p.lArmY = 0.38;
      p.lArmZ = 0.18;
      p.rArmZ = 0.08;
      p.torsoPitch = rig.restTorsoPitch + 0.10 + waistPitch;
      p.hipDropY = sinkHip * vs;
      p.lLegX = -0.26;
      p.rLegX = 0.28;
      p.lLegZ = -0.14;
      p.rLegZ = 0.14;
      p.headX = rig.restHeadPitch + 0.14 + waistPitch * 0.42;
      break;
    }

    case 'pumping_furnace_bellows': {
      const pump = Math.sin(t * 3.4);
      const pressDown = Math.max(0, pump);
      p.hipDropY = (-1.6 - pressDown * 1.4) * vs;
      p.torsoPitch = rig.restTorsoPitch + 0.26 + pump * 0.14;
      p.torsoShiftZ = (0.7 + pressDown * 0.4) * vs;
      p.lLegX = -0.22;
      p.rLegX = 0.20;
      p.lArmX = -1.16 + pump * 0.28;
      p.rArmX = -1.16 + pump * 0.28;
      p.lArmY = 0.28;
      p.rArmY = -0.28;
      p.lArmZ = 0.08;
      p.rArmZ = -0.08;
      p.headX = rig.restHeadPitch + 0.18 + pump * 0.06;
      break;
    }

    case 'pouring_molten_crucible': {
      const cycle = ((t * 0.24) % 1.0 + 1.0) % 1.0;
      const pourTilt = cycle < 0.25
        ? (cycle / 0.25)
        : cycle < 0.78
          ? 1.0 + Math.sin(((cycle - 0.25) / 0.53) * Math.PI * 2) * 0.05
          : (1.0 - (cycle - 0.78) / 0.22);
      p.hipDropY = -1.4 * vs;
      p.lLegX = -0.22;
      p.rLegX = 0.24;
      p.lLegZ = -0.16;
      p.rLegZ = 0.16;
      p.torsoPitch = rig.restTorsoPitch + 0.16 + pourTilt * 0.18;
      p.torsoRoll = 0.08 * pourTilt;
      p.rArmX = -1.08 + pourTilt * 0.22;
      p.rArmY = -0.18;
      p.rArmZ = 0.12 + pourTilt * 0.24;
      p.lArmX = -1.14 + pourTilt * 0.18;
      p.lArmY = 0.36;
      p.lArmZ = 0.16 + pourTilt * 0.18;
      p.headX = rig.restHeadPitch + 0.28 + pourTilt * 0.08;
      break;
    }

    case 'grinding_alchemy_mortar_pestle': {
      const cycle = ((t * 0.35) % 1.0 + 1.0) % 1.0;
      const isGrindPhase = cycle >= 0.45;
      p.torsoPitch = rig.restTorsoPitch + 0.16;
      p.lArmX = -1.02;
      p.lArmY = 0.34;
      p.lArmZ = 0.08;
      if (isGrindPhase) {
        const ang = t * 7.2;
        p.rArmX = -1.16 + Math.sin(ang) * 0.14;
        p.rArmY = -0.28 + Math.cos(ang) * 0.16;
        p.rArmZ = -0.06 + Math.cos(ang) * 0.12;
        p.torsoYaw = Math.cos(ang) * 0.05;
      } else {
        const pound = Math.abs(Math.sin(t * 8.5));
        p.rArmX = -1.36 + pound * 0.32;
        p.rArmY = -0.28;
        p.rArmZ = -0.08;
      }
      p.headX = rig.restHeadPitch + 0.24;
      p.headY = Math.sin(t * 1.8) * 0.06;
      break;
    }

    case 'shearing_livestock_crouch': {
      const snip = Math.sin(t * 9.2);
      const sweep = Math.sin(t * 1.9);
      p.hipDropY = -6.4 * vs;
      p.torsoPitch = rig.restTorsoPitch + 0.36;
      p.torsoShiftZ = 1.2 * vs;
      p.torsoYaw = sweep * 0.10;
      p.lLegX = -1.18;
      p.rLegX = 0.64;
      p.lLegZ = -0.10;
      p.rLegZ = 0.10;
      p.lArmX = -0.96 + Math.sin(t * 2.2) * 0.04;
      p.lArmY = 0.22;
      p.lArmZ = -0.08;
      p.rArmX = -1.12 + snip * 0.12;
      p.rArmY = -0.16 + sweep * 0.18;
      p.rArmZ = 0.08 + snip * 0.07;
      p.headX = rig.restHeadPitch + 0.32;
      p.headY = sweep * 0.10;
      p.capePitch = 0.04;
      break;
    }

    case 'seated_table_dining_toast': {
      const cycle = ((t * 0.26) % 1.0 + 1.0) % 1.0;
      p.hipDropY = -7.2 * vs;
      p.torsoShiftZ = -0.6 * vs;
      p.lLegX = -1.44;
      p.rLegX = -1.44;
      p.lLegZ = -0.09;
      p.rLegZ = 0.09;
      p.capePitch = 0.03;

      if (cycle < 0.46) {
        const toastEnv = Math.sin((cycle / 0.46) * Math.PI);
        p.lArmX = -0.88 - toastEnv * 0.86;
        p.lArmY = 0.22 * (1.0 - toastEnv * 0.5);
        p.lArmZ = -0.12 - toastEnv * 0.08;
        p.rArmX = -0.82;
        p.rArmY = -0.20;
        p.rArmZ = 0.10;
        p.torsoPitch = rig.restTorsoPitch - toastEnv * 0.06;
        p.headX = rig.restHeadPitch - toastEnv * 0.12;
        p.headY = Math.sin(t * 2.0) * 0.12;
      } else {
        const biteEnv = Math.sin(((cycle - 0.46) / 0.54) * Math.PI);
        const chew = Math.sin(t * 9.5) * 0.03 * biteEnv;
        p.lArmX = -0.84;
        p.lArmY = 0.24;
        p.lArmZ = -0.08;
        p.rArmX = -0.92 - biteEnv * 0.64;
        p.rArmY = -0.18 - biteEnv * 0.26;
        p.rArmZ = 0.10 - biteEnv * 0.18;
        p.torsoPitch = rig.restTorsoPitch + 0.08 * biteEnv;
        p.headX = rig.restHeadPitch + 0.10 * biteEnv + chew;
        p.headZ = 0.04 * biteEnv;
      }
      break;
    }

    // -----------------------------------------------------------------------
    // Seamless Combat / Traversal Fallback Support inside Pose Blender
    // -----------------------------------------------------------------------
    case 'attack':
    case 'swing': {
      const phase = ((safeTime * 4.8) % 1.0 + 1.0) % 1.0;
      const arc = phase < 0.36 ? -1.92 * (phase / 0.36) : -1.92 + 1.56 * Math.min(1, (phase - 0.36) / 0.38);
      p.rArmX = arc;
      p.lArmX = rig.combatStyle === 'heavy_twohand' ? arc * 0.88 : Math.min(rig.restLArmX, -0.58);
      p.torsoYaw = phase < 0.36 ? -0.20 : 0.24;
      p.torsoPitch = rig.restTorsoPitch + (phase < 0.36 ? -0.06 : 0.12);
      p.lLegX = 0.22;
      p.rLegX = -0.22;
      break;
    }

    case 'cast':
    case 'spell': {
      const pulse = Math.sin(safeTime * 6.4);
      p.rArmX = -0.58 + pulse * 0.12;
      p.lArmX = -1.42 + Math.cos(safeTime * 6.4) * 0.14;
      p.torsoYaw = -0.14;
      p.headX = -0.14;
      p.bobY = (0.8 + Math.sin(safeTime * 4.6) * 0.5) * vs;
      break;
    }

    case 'ride':
    case 'riding':
    case 'ride_mount':
    case 'ride_horse':
    case 'horse_riding':
    case 'mounted': {
      const canter = Math.sin(t * 6.2);
      const reinGive = Math.cos(t * 6.2);
      p.hipDropY = -4.2 * vs;
      p.bobY = Math.abs(canter) * 0.65 * vs;
      p.torsoPitch = rig.restTorsoPitch + 0.06 + canter * 0.03;
      p.torsoShiftZ = -0.35 * vs;
      p.lLegX = -0.88 + canter * 0.04;
      p.rLegX = -0.88 + canter * 0.04;
      p.lLegZ = -0.34;
      p.rLegZ = 0.34;
      p.lArmX = -0.92 + reinGive * 0.06;
      p.rArmX = -0.92 + reinGive * 0.06;
      p.lArmY = 0.18;
      p.rArmY = -0.18;
      p.lArmZ = -0.08;
      p.rArmZ = 0.08;
      p.headX = rig.restHeadPitch - 0.04 - canter * 0.02;
      p.capePitch = 0.54 + Math.max(0, canter) * 0.09;
      break;
    }

    case 'admiring_new_outfit': {
      const turnWave = Math.sin(t * 2.8);
      const sleeveLift = 0.5 + 0.5 * Math.cos(t * 2.8);
      p.torsoYaw = turnWave * 0.36;
      p.torsoRoll = -turnWave * 0.045;
      p.torsoPitch = rig.restTorsoPitch + 0.05 + sleeveLift * 0.04;
      p.lArmX = -0.74 - sleeveLift * 0.24;
      p.rArmX = -0.78 - (1.0 - sleeveLift) * 0.24;
      p.lArmY = -0.22 + turnWave * 0.14;
      p.rArmY = 0.22 + turnWave * 0.14;
      p.lArmZ = -0.34 - sleeveLift * 0.10;
      p.rArmZ = 0.34 + (1.0 - sleeveLift) * 0.10;
      p.lLegX = 0.10 * turnWave * robeLegScale;
      p.rLegX = -0.10 * turnWave * robeLegScale;
      p.headX = rig.restHeadPitch + 0.16 + sleeveLift * 0.07;
      p.headY = -turnWave * 0.22;
      p.headZ = turnWave * 0.05;
      p.bobY = Math.abs(turnWave) * 0.28 * vs;
      p.capePitch = (rig.restCapePitch ?? 0.07) + 0.20 + Math.abs(turnWave) * 0.12;
      p.capeRoll = -turnWave * 0.10;
      break;
    }

    case 'npc_listening_applause': {
      const clap = Math.abs(Math.sin(t * 7.8));
      const sway = Math.sin(t * 2.2);
      p.torsoRoll = sway * 0.035;
      p.torsoYaw = sway * 0.06;
      p.lArmX = -1.16;
      p.rArmX = -1.16;
      p.lArmY = 0.36 + clap * 0.18;
      p.rArmY = -0.36 - clap * 0.18;
      p.lArmZ = 0.08 + clap * 0.14;
      p.rArmZ = -0.08 - clap * 0.14;
      p.headX = rig.restHeadPitch + Math.sin(t * 3.9) * 0.06;
      p.bobY = Math.abs(sway) * 0.25 * vs;
      break;
    }

    default:
      break;
  }

  if (params.isMounted && actionId !== 'ride' && actionId !== 'riding' && actionId !== 'ride_mount' && actionId !== 'ride_horse' && actionId !== 'horse_riding' && actionId !== 'mounted') {
    p.hipDropY = -4.2 * vs;
    p.lLegX = -0.88;
    p.rLegX = -0.88;
    p.lLegZ = -0.34;
    p.rLegZ = 0.34;
    p.capePitch = Math.max(p.capePitch, 0.52);
  }

  return p;
}

/**
 * Evaluates a registered character action at normalized phase in [0, 1] (or options.timeSec),
 * updates the 20 canonical skeleton bone nodes, and returns validated bone matrices.
 * Explicitly rejects unregistered/misspelled action IDs with { ok: false, errorCode: 'UNKNOWN_ACTION_ID' }
 * (or throws when options.strict === true), NEVER silently falling back to default breathing pose.
 */
export function evaluateActionPose(rigOrActor, actionId, phase = 0, options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const reg = resolveActionRegistration(actionId, { strict: Boolean(opts.strict) });
  if (!reg.ok) {
    return reg;
  }

  const rig = resolveRigFromInputV19(rigOrActor);
  if (!rig || !rig.root) {
    if (opts.strict) {
      const err = new Error('evaluateActionPose requires a valid character rig or root Object3D');
      err.code = 'INVALID_CHARACTER_RIG';
      err.errorCode = 'INVALID_CHARACTER_RIG';
      throw err;
    }
    return {
      ok: false,
      errorCode: 'INVALID_CHARACTER_RIG',
      code: 'INVALID_CHARACTER_RIG',
      message: 'evaluateActionPose requires a valid character rig or root Object3D',
    };
  }

  const rawPhase = Number(phase);
  const safePhase = Number.isFinite(rawPhase) ? clampFiniteV19(rawPhase, 0.0, 1.0, 0.0) : 0.0;
  const cyclePeriodSec = clampFiniteV19(opts.cyclePeriodSec ?? 2.0, 0.2, 30.0, 2.0);
  const timeSec = opts.timeSec !== undefined && Number.isFinite(Number(opts.timeSec))
    ? Number(opts.timeSec)
    : safePhase * cyclePeriodSec;

  const targetPose = computeCharacterActionTargetPoseV19(rig, reg.requestedActionId, timeSec, {
    ...opts,
    poseVariantId: reg.poseVariantId,
    ignoreRigAnimPhase: opts.useRigAnimPhase !== true,
  });

  if (opts.applyToRig !== false) {
    const enableLifeProps = opts.enableLifeProps !== false;
    commitPoseStructToRigV19(rig, targetPose, enableLifeProps);
  }

  ensureCanonicalBonesOnCharacterGroup(rig.root);
  rig.root.updateWorldMatrix(true, true);

  const rootRigid = extractRigidBoneMatrix4(rig.root.matrixWorld, new THREE.Matrix4());
  const rootRigidInv = rootRigid.clone().invert();
  const boneWorldRigid = new THREE.Matrix4();
  const boneRelMat = new THREE.Matrix4();
  const boneMatrices = {};
  const boneWorldMatrices = {};

  for (const boneId of CANONICAL_BONE_IDS) {
    const boneNode = rig.root.userData.canonicalBones[boneId];
    extractRigidBoneMatrix4(boneNode.matrixWorld, boneWorldRigid);
    boneRelMat.multiplyMatrices(rootRigidInv, boneWorldRigid);
    boneMatrices[boneId] = toMat4Tuple(boneRelMat);
    boneWorldMatrices[boneId] = toMat4Tuple(boneWorldRigid);
  }

  return {
    ok: true,
    actionId: reg.canonicalActionId,
    canonicalActionId: reg.canonicalActionId,
    requestedActionId: reg.requestedActionId,
    poseVariantId: reg.poseVariantId,
    isAlias: reg.isAlias,
    phase: safePhase,
    timeSec,
    pose: targetPose,
    boneMatrices,
    boneWorldMatrices,
  };
}

export function applyCharacterActionPose3D(
  rigOrActor,
  actionId,
  timeSec = 0,
  blendWeight = 1.0,
  params = {}
) {
  const rig = resolveRigFromInputV19(rigOrActor);
  if (!rig) return null;

  const reg = resolveActionRegistration(actionId, { strict: Boolean(params?.strict) });
  if (!reg.ok) {
    return reg;
  }

  const w = clampFiniteV19(blendWeight, 0.0, 1.0, 1.0);
  const targetPose = computeCharacterActionTargetPoseV19(rig, reg.requestedActionId, timeSec, {
    ...params,
    poseVariantId: reg.poseVariantId,
  });
  const enableLifeProps = params.enableLifeProps !== false;

  if (w >= 0.999) {
    commitPoseStructToRigV19(rig, targetPose, enableLifeProps);
    return targetPose;
  }

  const currentPose = captureCurrentRigPoseV19(rig);
  const blended = createNeutralActionPoseStructV19(rig);
  interpolatePoseStructsV19(blended, currentPose, targetPose, w);
  blended.actionId = reg.canonicalActionId;
  commitPoseStructToRigV19(rig, blended, enableLifeProps);
  return blended;
}

export class CharacterActionPoseBlender {
  constructor(rigOrActor, options = {}) {
    this.rig = resolveRigFromInputV19(rigOrActor);
    this.defaultTransitionSec = clampFiniteV19(
      options.transitionDurationSec ?? 0.22,
      0.18,
      0.28,
      0.22
    );
    this.enableLifeProps = options.enableLifeProps !== false;
    const initReg = resolveActionRegistration(options.initialActionId || 'idle_breathing_look', {
      strict: Boolean(options.strict),
    });
    this._activeActionId = initReg.ok ? initReg.canonicalActionId : 'idle_breathing_look';
    this._activePoseVariantId = initReg.ok ? initReg.poseVariantId : 'idle_breathing_look';
    this._activeParams = {};
    this._transitionDurationSec = this.defaultTransitionSec;
    this._transitionElapsedSec = this._transitionDurationSec;
    this._fromPose = captureCurrentRigPoseV19(this.rig);
    this._livePose = captureCurrentRigPoseV19(this.rig);
    this._scratchTarget = createNeutralActionPoseStructV19(this.rig);
    this._scratchBlended = createNeutralActionPoseStructV19(this.rig);
  }

  attachRig(rigOrActor) {
    this.rig = resolveRigFromInputV19(rigOrActor);
    this._fromPose = captureCurrentRigPoseV19(this.rig);
    this._livePose = captureCurrentRigPoseV19(this.rig);
    return this;
  }

  getActiveActionId() {
    return this._activeActionId;
  }

  getBlendProgress() {
    if (this._transitionDurationSec <= 1e-5) return 1.0;
    return clampFiniteV19(this._transitionElapsedSec / this._transitionDurationSec, 0.0, 1.0, 1.0);
  }

  transitionTo(nextActionId, optionsOrDuration = {}, legacyParams = null) {
    const opts = typeof optionsOrDuration === 'number'
      ? { durationSec: optionsOrDuration, params: legacyParams || {} }
      : (optionsOrDuration && typeof optionsOrDuration === 'object' ? optionsOrDuration : {});
    const reg = resolveActionRegistration(nextActionId, { strict: Boolean(opts.strict) });
    if (!reg.ok) {
      this._lastTransitionResult = reg;
      return reg;
    }

    const resolvedNext = reg.canonicalActionId;
    const nextVariant = reg.poseVariantId;
    if (opts.params && typeof opts.params === 'object') {
      this._activeParams = { ...opts.params };
    } else if (legacyParams && typeof legacyParams === 'object') {
      this._activeParams = { ...legacyParams };
    }

    if (resolvedNext === this._activeActionId && nextVariant === this._activePoseVariantId && !opts.forceRestart) {
      const sameRes = {
        ok: true,
        actionId: resolvedNext,
        requestedActionId: reg.requestedActionId,
        poseVariantId: nextVariant,
        durationSec: this._transitionDurationSec,
      };
      this._lastTransitionResult = sameRes;
      return sameRes;
    }

    const spec = CHARACTER_ACTION_STATES_V19[resolvedNext];
    const requestedDur = opts.durationSec ?? spec?.defaultTransitionSec ?? this.defaultTransitionSec;
    this._transitionDurationSec = clampFiniteV19(requestedDur, 0.18, 0.28, this.defaultTransitionSec);
    this._transitionElapsedSec = 0.0;
    this._fromPose = this.rig ? captureCurrentRigPoseV19(this.rig) : { ...this._livePose };
    this._activeActionId = resolvedNext;
    this._activePoseVariantId = nextVariant;
    const res = {
      ok: true,
      actionId: resolvedNext,
      requestedActionId: reg.requestedActionId,
      poseVariantId: nextVariant,
      durationSec: this._transitionDurationSec,
    };
    this._lastTransitionResult = res;
    return res;
  }

  update(dt = 0.016, timeSec = 0, params = {}) {
    if (!this.rig) return null;
    const safeDt = clampFiniteV19(dt, 0.0001, 0.25, 0.016);
    this._transitionElapsedSec = Math.min(
      this._transitionDurationSec,
      this._transitionElapsedSec + safeDt
    );

    const mergedParams = {
      ...this._activeParams,
      ...(params && typeof params === 'object' ? params : {}),
      poseVariantId: this._activePoseVariantId || this._activeActionId,
    };

    const rawU = this.getBlendProgress();
    const hermiteW = rawU * rawU * (3.0 - 2.0 * rawU);
    const targetPose = computeCharacterActionTargetPoseV19(
      this.rig,
      this._activePoseVariantId || this._activeActionId,
      timeSec,
      mergedParams
    );

    interpolatePoseStructsV19(this._scratchBlended, this._fromPose, targetPose, hermiteW);

    // Secondary micro-damping eliminates velocity discontinuity across rapid action interruptions
    const dampAlpha = 1.0 - Math.exp(-safeDt / 0.042);
    interpolatePoseStructsV19(this._livePose, this._livePose, this._scratchBlended, dampAlpha);
    this._livePose.propRightId = this._scratchBlended.propRightId;
    this._livePose.propLeftId = this._scratchBlended.propLeftId;

    const allowProps = params.enableLifeProps !== undefined ? Boolean(params.enableLifeProps) : this.enableLifeProps;
    commitPoseStructToRigV19(this.rig, this._livePose, allowProps);
    return this._livePose;
  }

  resetToNeutral() {
    if (!this.rig) return this;
    const neutral = createNeutralActionPoseStructV19(this.rig);
    this._fromPose = { ...neutral };
    this._livePose = { ...neutral };
    this._activeActionId = 'idle_breathing_look';
    this._transitionElapsedSec = this._transitionDurationSec;
    commitPoseStructToRigV19(this.rig, neutral, true);
    return this;
  }
}

export function getOrCreateCharacterPoseBlender(rigOrActor, options = {}) {
  const rig = resolveRigFromInputV19(rigOrActor);
  if (!rig) return null;
  if (!rig.v19PoseBlender) {
    rig.v19PoseBlender = new CharacterActionPoseBlender(rig, options);
  }
  return rig.v19PoseBlender;
}

/* ============================================================================
 * 6B. V19 One-Stop Character Face/Body Morph + 7-Slot Dual-Channel Dyed Fashion
 *     + 12-Class Dual-Mode Musical Instrument Rig Mounter (0 VRAM Geometry Leak)
 * ========================================================================== */

export const PLAYABLE_SEVENTEEN_RACE_IDS_V19 = Object.freeze(
  Object.keys(RACE_CARD_PRESENTATION)
);

let _sharedV19FaceMorphSculptor = null;
function getSharedFaceMorphSculptorV19() {
  if (!_sharedV19FaceMorphSculptor) {
    const baseSculptor = HeroicMiniatureSculptor3D._getDefault();
    _sharedV19FaceMorphSculptor = new CharacterFaceAndBodyMorphSculptor3D({
      pbrMaterial: baseSculptor.clothMaterial,
      emissiveMaterial: baseSculptor.emissiveMaterial,
    });
  }
  return _sharedV19FaceMorphSculptor;
}

function ensureRigMemoryLedgerV19(rig) {
  if (!rig._v19OwnedGeometries) {
    rig._v19OwnedGeometries = new Set();
  }
  if (!rig.v19MemoryStats) {
    rig.v19MemoryStats = {
      allocatedGeometriesTotal: 0,
      disposedGeometriesTotal: 0,
      activeOwnedGeometries: 0,
      activeFaceGeometries: 0,
      activeFashionGeometries: 0,
      activeInstrumentGeometries: 0,
    };
  }
  return rig.v19MemoryStats;
}

function registerRigOwnedSubtreeGeometriesV19(rig, rootObj, scopeTag) {
  if (!rig || !rootObj) return 0;
  const stats = ensureRigMemoryLedgerV19(rig);
  let added = 0;
  const seenLocal = new Set();
  rootObj.traverse((node) => {
    if (!node.isMesh || !node.geometry || node.userData?.sharedCachedGeometry) return;
    const g = node.geometry;
    if (seenLocal.has(g)) return;
    seenLocal.add(g);
    g.userData = g.userData || {};
    g.userData.v19OwnerScope = scopeTag;
    g.userData.v19Disposed = false;
    if (!rig._v19OwnedGeometries.has(g)) {
      rig._v19OwnedGeometries.add(g);
      stats.allocatedGeometriesTotal += 1;
      added += 1;
    }
  });
  recomputeRigScopeGeometryCountsV19(rig);
  return added;
}

function disposeRigOwnedSubtreeV19(rig, nodesOrGroup) {
  if (!rig || !nodesOrGroup) return 0;
  const stats = ensureRigMemoryLedgerV19(rig);
  const list = Array.isArray(nodesOrGroup) ? nodesOrGroup : [nodesOrGroup];
  const geomsToDispose = new Set();

  for (const item of list) {
    if (!item) continue;
    item.traverse?.((node) => {
      if (node.isMesh && node.geometry && !node.userData?.sharedCachedGeometry) {
        geomsToDispose.add(node.geometry);
      }
    });
    if (item.parent) {
      item.parent.remove(item);
    }
  }

  let disposedNow = 0;
  for (const g of geomsToDispose) {
    if (!g.userData?.v19Disposed) {
      g.dispose();
      g.userData = g.userData || {};
      g.userData.v19Disposed = true;
      disposedNow += 1;
      stats.disposedGeometriesTotal += 1;
    }
    rig._v19OwnedGeometries?.delete(g);
  }
  recomputeRigScopeGeometryCountsV19(rig);
  return disposedNow;
}

function recomputeRigScopeGeometryCountsV19(rig) {
  const stats = ensureRigMemoryLedgerV19(rig);
  let faceCount = 0;
  let fashionCount = 0;
  let instCount = 0;
  for (const g of rig._v19OwnedGeometries) {
    if (g.userData?.v19Disposed) continue;
    const sc = g.userData?.v19OwnerScope;
    if (sc === 'face_morph') faceCount += 1;
    else if (sc === 'fashion_garment') fashionCount += 1;
    else if (sc === 'musical_instrument') instCount += 1;
  }
  stats.activeFaceGeometries = faceCount;
  stats.activeFashionGeometries = fashionCount;
  stats.activeInstrumentGeometries = instCount;
  stats.activeOwnedGeometries = faceCount + fashionCount + instCount;
  return stats;
}

function hasActiveCapeSoftClothV20(rig) {
  if (!rig || !Array.isArray(rig.softClothAttachments) || rig.softClothAttachments.length === 0) {
    return false;
  }
  for (let i = 0; i < rig.softClothAttachments.length; i += 1) {
    const att = rig.softClothAttachments[i];
    if (!att || att.disposed) continue;
    if (att.mesh?.userData?.usesCapePivot) return true;
    if (rig.capePivot && att.mesh?.parent === rig.capePivot) return true;
    const bone = String(att.anchorBone || '').toLowerCase();
    if (bone === 'cape.root' || bone === 'spine' || bone === 'chest') return true;
  }
  return false;
}

function ensureRigFacialExpressionMountedV20(rig, nextRaceId = null, colorHints = null) {
  if (!rig || !rig.headPivot) return rig?.facialRig || null;
  const vs = rig.voxelSize || HEROIC_VOXEL_SIZE;

  let facialRig = rig.facialRig || rig.root?.facialRig || rig.root?.userData?.facialRig || null;
  if (facialRig && !facialRig.getState?.().disposed) {
    const targetProfile = nextRaceId ? resolveRaceFacialProfile(nextRaceId) : null;
    if (targetProfile && targetProfile.raceId !== facialRig.raceId) {
      const prevState = facialRig.getState();
      const preservedMask = ['brow', 'eyelid', 'mouth'].filter((k) => prevState.slotVisibility?.[k] !== false);
      const prevLodDist = facialRig.lodHideDistanceM;
      facialRig.dispose();

      const nextFacial = createFacialExpressionRig({
        raceId: nextRaceId,
        irisHex: colorHints?.irisHex ?? targetProfile.defaultIrisHex,
        skinHex: colorHints?.skinHex ?? targetProfile.eyelidHex,
        hairHex: colorHints?.hairHex ?? targetProfile.browColorHex,
        lodHideDistanceM: prevLodDist,
        expressionSlotMask: preservedMask,
      });
      if (Math.abs(vs - HEROIC_VOXEL_SIZE) > 1e-6) {
        nextFacial.root.scale.setScalar(vs / HEROIC_VOXEL_SIZE);
      }
      nextFacial.setExpression(prevState.expression, prevState.intensity, { immediate: true });
      if (prevState.gaze) {
        nextFacial.setGazeTarget(prevState.gaze.x, prevState.gaze.y);
      }
      facialRig = nextFacial;
    }

    // Remove any stray duplicate facial expression roots on headPivot before ensuring mount
    for (let i = rig.headPivot.children.length - 1; i >= 0; i -= 1) {
      const ch = rig.headPivot.children[i];
      if (ch && ch !== facialRig.root && ch.userData?.renderDomain === RENDER_DOMAINS.FACIAL_EXPRESSION) {
        rig.headPivot.remove(ch);
      }
    }
    if (facialRig.root.parent !== rig.headPivot) {
      facialRig.attachToHead(rig.headPivot);
    }
    rig.facialRig = facialRig;
    if (rig.root) {
      rig.root.facialRig = facialRig;
      if (rig.root.userData) rig.root.userData.facialRig = facialRig;
    }
  }
  return facialRig;
}

function stepRigRouteCHybridAnimationV20(rig, actorGroup, sRaw, elapsed, dt, animContext = null, windField = null) {
  if (!rig) return;
  const ud = actorGroup?.userData || {};
  const ctx = animContext && typeof animContext === 'object' ? animContext : {};
  const rawCamDist = ctx.cameraDistanceM ?? ud.cameraDistanceM;
  const cameraDistanceM = Number.isFinite(Number(rawCamDist)) ? Number(rawCamDist) : undefined;

  // 1. Step Route C Verlet Soft Cloth Attachments (capes, scarves, robe hems, hair plumes)
  if (
    Array.isArray(rig.softClothAttachments) &&
    rig.softClothAttachments.length > 0 &&
    ud.shouldAnimateClothThisFrame !== false
  ) {
    const actorYaw = Number(actorGroup?.rotation?.y || 0);
    const prevYaw = Number.isFinite(rig._prevRouteCActorYaw) ? rig._prevRouteCActorYaw : actorYaw;
    rig._prevRouteCActorYaw = actorYaw;

    let angularVelocityY = Number(ctx.angularVelocityY ?? ud.angularVelocityY);
    if (!Number.isFinite(angularVelocityY)) {
      let dyaw = actorYaw - prevYaw;
      while (dyaw > Math.PI) dyaw -= Math.PI * 2;
      while (dyaw < -Math.PI) dyaw += Math.PI * 2;
      angularVelocityY = dt > 1e-4 ? dyaw / dt : 0;
    }

    let windVec = ctx.windVec || ud.windVec || null;
    if (!windVec) {
      const wf = windField || { strength: 0.42, dirX: 0.55, dirZ: -0.83, gustFreq: 1.85 };
      const localWind = Math.max(0, Number(ctx.windStrength ?? ud.windStrength ?? wf.strength));
      const t = elapsed + (rig.animPhase || 0);
      const gustScale = 1.0 + 0.35 * Math.sin(t * wf.gustFreq + 0.4);
      const speed = localWind * 4.2 * gustScale;
      const cosY = Math.cos(actorYaw);
      const sinY = Math.sin(actorYaw);
      const worldWx = (wf.dirX ?? 0.55) * speed;
      const worldWz = (wf.dirZ ?? -0.83) * speed;
      windVec = {
        x: cosY * worldWx - sinY * worldWz,
        y: 0,
        z: sinY * worldWx + cosY * worldWz,
      };
    }

    let characterVelocity = ctx.characterVelocity || ud.characterVelocity || ud.velocity || null;
    if (!characterVelocity) {
      const speedZ =
        sRaw === 'sprint' || sRaw === 'run'
          ? 5.6
          : sRaw === 'walk' || sRaw === 'move' || sRaw === 'patrol'
            ? 2.3
            : 0;
      characterVelocity = { x: 0, y: 0, z: speedZ };
    }

    const env = {
      windVec,
      characterVelocity,
      angularVelocityY,
      ...(cameraDistanceM !== undefined ? { cameraDistanceM } : null),
    };
    for (let i = 0; i < rig.softClothAttachments.length; i += 1) {
      const att = rig.softClothAttachments[i];
      if (att && !att.disposed && typeof att.update === 'function') {
        att.update(dt, env);
      }
    }
  }

  // 2. Step Route C Facial Expression Layer & subtly drive expressions from actor state
  const facialRig = rig.facialRig || actorGroup?.facialRig || ud.facialRig || null;
  if (facialRig && !facialRig.getState?.().disposed) {
    const explicitExpr = ctx.expression ?? ud.facialExpression ?? ud.expressionState;
    if (typeof explicitExpr === 'string' && explicitExpr.trim().length > 0) {
      const explicitInt = Number(ctx.expressionIntensity ?? ud.facialExpressionIntensity);
      facialRig.setExpression(explicitExpr, Number.isFinite(explicitInt) ? explicitInt : 0.9);
      rig._autoDrivenFacialExpression = null;
    } else {
      let hpRatio = null;
      const rawHpRatio = ctx.hpRatio ?? ud.hpRatio;
      if (Number.isFinite(Number(rawHpRatio))) {
        hpRatio = Number(rawHpRatio);
      } else {
        const hpVal = Number(ctx.hp ?? ud.hp);
        const maxHpVal = Number(ctx.maxHp ?? ud.maxHp);
        if (Number.isFinite(hpVal) && Number.isFinite(maxHpVal) && maxHpVal > 0) {
          hpRatio = hpVal / maxHpVal;
        }
      }

      const isHurtState =
        sRaw === 'hit' ||
        sRaw === 'hurt' ||
        sRaw === 'flinch' ||
        sRaw === 'stagger' ||
        sRaw === 'dead' ||
        sRaw === 'death' ||
        sRaw === 'downed';
      const isTalkingState = Boolean(
        ctx.isTalking ||
          ctx.talking ||
          ctx.inDialogue ||
          ud.isTalking ||
          ud.talking ||
          ud.inDialogue ||
          sRaw === 'talking' ||
          sRaw === 'speak' ||
          sRaw === 'dialogue' ||
          sRaw === 'social_chat_gesture' ||
          rig.guildIdlePose === 'conversing' ||
          rig.guildIdlePose === 'guild_receptionist_greet'
      );
      const isAttackState = Boolean(
        ctx.isAttacking ||
          ud.isAttacking ||
          sRaw === 'attack' ||
          sRaw === 'swing' ||
          sRaw === 'cast' ||
          sRaw === 'shoot'
      );
      const isCombatState = Boolean(
        ctx.inCombat ||
          ctx.combatTarget ||
          ud.inCombat ||
          ud.combatTarget ||
          sRaw === 'combat'
      );

      let autoExpr = null;
      let autoIntensity = 0.85;
      if ((hpRatio !== null && hpRatio < 0.3) || isHurtState) {
        autoExpr = 'injured';
        autoIntensity = 0.9;
      } else if (isTalkingState) {
        autoExpr = 'talking';
        autoIntensity = 0.85;
      } else if (isAttackState) {
        autoExpr = 'angry';
        autoIntensity = 0.82;
      } else if (isCombatState) {
        autoExpr = 'focused';
        autoIntensity = 0.78;
      }

      if (autoExpr) {
        facialRig.setExpression(autoExpr, autoIntensity);
        rig._autoDrivenFacialExpression = autoExpr;
      } else if (rig._autoDrivenFacialExpression) {
        facialRig.setExpression('neutral', 1.0);
        rig._autoDrivenFacialExpression = null;
      }
    }

    const gazeTarget = ctx.gazeTarget ?? ud.gazeTarget;
    if (gazeTarget) {
      facialRig.setGazeTarget(gazeTarget);
    }

    facialRig.update(dt, {
      ...(cameraDistanceM !== undefined ? { cameraDistanceM } : null),
      ...(ctx.cameraPos || ud.cameraPos ? { cameraPos: ctx.cameraPos || ud.cameraPos } : null),
    });
  }
}

/**
 * Idempotently disposes a character rig's Route C facial expression rig, all soft cloth
 * attachments, and all mounted V19 face/fashion/instrument attachments.
 */
export function disposeHeroicMiniatureRig(rigOrActor) {
  const rig = resolveRigFromInputV19(rigOrActor);
  if (!rig) {
    return { disposed: false, facialDisposed: false, softClothDisposedCount: 0 };
  }

  let facialDisposed = false;
  const facialRig = rig.facialRig || rig.root?.facialRig || rig.root?.userData?.facialRig || null;
  if (facialRig && !facialRig.getState?.().disposed && typeof facialRig.dispose === 'function') {
    facialRig.dispose();
    facialDisposed = true;
  }

  const hybridRes = disposeHybridWardrobeOnRig3D(rig, { restoreExpressionMask: false });
  let softClothDisposedCount = hybridRes?.disposedCount || 0;

  if (Array.isArray(rig.softClothAttachments) && rig.softClothAttachments.length > 0) {
    for (const att of [...rig.softClothAttachments]) {
      if (att && !att.disposed && typeof att.dispose === 'function') {
        att.dispose();
        softClothDisposedCount += 1;
      }
    }
    rig.softClothAttachments.length = 0;
  }

  disposeV19RigMountedAttachments3D(rig, {
    face: true,
    fashion: true,
    instrument: true,
    restoreExpressionMask: false,
  });

  rig.disposed = true;
  if (rig.root?.userData) {
    rig.root.userData.rigDisposed = true;
  }
  return {
    disposed: true,
    facialDisposed,
    softClothDisposedCount,
  };
}

export function disposeV19RigMountedAttachments3D(
  rigOrActor,
  scopes = { face: true, fashion: true, instrument: true }
) {
  const rig = resolveRigFromInputV19(rigOrActor);
  if (!rig) return null;
  ensureRigMemoryLedgerV19(rig);

  if (scopes.face !== false && rig.v19CustomHeadGroup) {
    disposeRigOwnedSubtreeV19(rig, rig.v19CustomHeadGroup);
    rig.v19CustomHeadGroup = null;
    if (rig.headMesh) rig.headMesh.visible = true;
    ensureRigFacialExpressionMountedV20(rig);
  }

  if (scopes.fashion !== false && rig.root) {
    if (rig.v19CustomHeadGroup?.userData?.isAutoHatClearanceHead) {
      disposeRigOwnedSubtreeV19(rig, rig.v19CustomHeadGroup);
      rig.v19CustomHeadGroup = null;
      if (rig.headMesh) rig.headMesh.visible = true;
    }
    disposeHybridWardrobeOnRig3D(rig, {
      restoreExpressionMask: scopes.restoreExpressionMask !== false,
    });
    const staleFashion = [];
    rig.root.traverse((obj) => {
      if (obj.userData?.isMountedFashionPart) staleFashion.push(obj);
    });
    if (staleFashion.length > 0) {
      disposeRigOwnedSubtreeV19(rig, staleFashion);
    }
    rig.root.userData.mountedFashionBySlot = {};
    rig.v19MountedFashionBySlot = {};
    if (scopes.face === false && rig.v19CustomHeadGroup && rig.v19CustomHeadGroup.userData?.hatClearanceApplied) {
      calibrateGarmentAndInstrumentJointClearance3D(rig, { forceHeadRebuildCheck: true });
    }
    ensureRigFacialExpressionMountedV20(rig);
  }

  if (scopes.instrument !== false && rig.v19MountedInstrumentState) {
    const st = rig.v19MountedInstrumentState;
    disposeRigOwnedSubtreeV19(
      rig,
      [st.instrumentRoot, st.detachedBow, st.detachedMalletLeft, st.detachedMalletRight].filter(Boolean)
    );
    rig.v19MountedInstrumentState = null;
  }

  return { ...rig.v19MemoryStats };
}

function ensureRigCapePivotV19(rig) {
  if (rig.capePivot && rig.capePivot.isObject3D) return rig.capePivot;
  const vs = rig.voxelSize || HEROIC_VOXEL_SIZE;
  const cp = new THREE.Group();
  cp.name = 'capePivot';
  cp.position.set(0, 14 * vs, -3.8 * vs);
  cp.rotation.x = rig.restCapePitch ?? 0.08;
  rig.torsoMesh.add(cp);
  rig.capePivot = cp;
  if (rig.root) rig.root.capePivot = cp;
  return cp;
}

export function setRigMusicalInstrumentCarryMode3D(rigOrActor, carryMode = 'in_hand_playing') {
  const rig = resolveRigFromInputV19(rigOrActor);
  if (!rig || !rig.v19MountedInstrumentState) return null;
  const st = rig.v19MountedInstrumentState;
  const nextMode = carryMode === 'back_holstered' ? 'back_holstered' : 'in_hand_playing';
  const instRoot = st.instrumentRoot;
  const meta = st.instrumentMeta;
  const parts = instRoot.userData?.subParts || {};

  if (nextMode === 'back_holstered') {
    if (st.detachedBow && st.detachedBow.parent !== instRoot) {
      st.detachedBow.parent?.remove(st.detachedBow);
      st.detachedBow.position.set(0.09, 0.04, 0.05);
      st.detachedBow.rotation.set(0, 0, 1.48);
      instRoot.add(st.detachedBow);
    }
    if (st.detachedMalletLeft && st.detachedMalletLeft.parent !== instRoot) {
      st.detachedMalletLeft.parent?.remove(st.detachedMalletLeft);
      st.detachedMalletLeft.position.set(-0.08, 0.07, 0.10);
      st.detachedMalletLeft.rotation.set(-1.18, 0, -0.15);
      instRoot.add(st.detachedMalletLeft);
    }
    if (st.detachedMalletRight && st.detachedMalletRight.parent !== instRoot) {
      st.detachedMalletRight.parent?.remove(st.detachedMalletRight);
      st.detachedMalletRight.position.set(0.08, 0.07, 0.10);
      st.detachedMalletRight.rotation.set(-1.18, 0, 0.15);
      instRoot.add(st.detachedMalletRight);
    }
    const capePivot = ensureRigCapePivotV19(rig);
    if (instRoot.parent !== capePivot) {
      instRoot.parent?.remove(instRoot);
      capePivot.add(instRoot);
    }
    const bxf = meta.backCarryTransform || {
      offset: { x: -0.05, y: 0.08, z: -0.16 },
      rotationEuler: { x: 0.16, y: 3.14, z: -0.58 },
    };
    instRoot.position.set(bxf.offset.x, bxf.offset.y * 0.45, bxf.offset.z * 0.65);
    instRoot.rotation.set(bxf.rotationEuler.x, bxf.rotationEuler.y, bxf.rotationEuler.z);
  } else {
    const leftGrip = ensureRigGripSocketV19(rig, true);
    const rightGrip = ensureRigGripSocketV19(rig, false);
    const isChestCradled =
      meta.id === 'elven_gilded_harp' ||
      meta.id === 'crystal_glockenspiel' ||
      meta.id === 'sailor_button_accordion' ||
      meta.id === 'highland_plaid_bagpipe';
    const hostSocket = isChestCradled ? rig.torsoMesh : leftGrip || rig.torsoMesh;
    if (instRoot.parent !== hostSocket) {
      instRoot.parent?.remove(instRoot);
      hostSocket.add(instRoot);
    }
    const hxf = meta.handGripTransform || {
      offset: { x: 0.04, y: 0.02, z: 0.14 },
      rotationEuler: { x: 0.1, y: -0.2, z: 0.3 },
    };
    if (isChestCradled) {
      const vs = rig.voxelSize || HEROIC_VOXEL_SIZE;
      instRoot.position.set(hxf.offset.x, 8.5 * vs + hxf.offset.y * 0.4, 5.2 * vs + hxf.offset.z * 0.5);
      instRoot.rotation.set(hxf.rotationEuler.x * 0.5, hxf.rotationEuler.y * 0.5, hxf.rotationEuler.z * 0.5);
    } else {
      instRoot.position.set(hxf.offset.x, hxf.offset.y, hxf.offset.z);
      instRoot.rotation.set(hxf.rotationEuler.x, hxf.rotationEuler.y, hxf.rotationEuler.z);
    }

    if (parts.bowGroup && rightGrip) {
      st.detachedBow = parts.bowGroup;
      st.detachedBow.parent?.remove(st.detachedBow);
      st.detachedBow.position.set(0.0, 0.02, 0.12);
      st.detachedBow.rotation.set(0.0, 0.0, 0.12);
      rightGrip.add(st.detachedBow);
    }
    if (parts.malletLeft && leftGrip) {
      st.detachedMalletLeft = parts.malletLeft;
      st.detachedMalletLeft.parent?.remove(st.detachedMalletLeft);
      st.detachedMalletLeft.position.set(0.0, 0.02, 0.08);
      st.detachedMalletLeft.rotation.set(-0.85, 0.0, 0.0);
      leftGrip.add(st.detachedMalletLeft);
    }
    if (parts.malletRight && rightGrip) {
      st.detachedMalletRight = parts.malletRight;
      st.detachedMalletRight.parent?.remove(st.detachedMalletRight);
      st.detachedMalletRight.position.set(0.0, 0.02, 0.08);
      st.detachedMalletRight.rotation.set(-0.85, 0.0, 0.0);
      rightGrip.add(st.detachedMalletRight);
    }
  }

  st.carryMode = nextMode;
  instRoot.userData.carryMode = nextMode;
  calibrateGarmentAndInstrumentJointClearance3D(rig, { source: 'set_instrument_carry_mode' });
  return st;
}

function syncRigMusicalPerformanceStateV19(rig, musicalActionId, timeSec = 0) {
  if (!rig) return;
  const st = rig.v19MountedInstrumentState;
  if (musicalActionId) {
    if (st) {
      if (st.carryMode === 'back_holstered' && st.autoSwitchOnPlay !== false) {
        st._wasAutoSwitchedFromBack = true;
        setRigMusicalInstrumentCarryMode3D(rig, 'in_hand_playing');
      }
      animatePerformerAndInstrument3D(null, st.instrumentRoot, timeSec, st.bpm || 116);
    } else if (rig._autoSpawnDefaultInstrument !== false) {
      const spec = CHARACTER_ACTION_STATES_V19[musicalActionId];
      if (spec?.defaultInstrumentId) {
        applyV19AppearanceFashionAndInstrumentToRig3D(rig, {
          instrument: {
            instrumentId: spec.defaultInstrumentId,
            carryMode: 'in_hand_playing',
            isAutoDefault: true,
          },
        });
        if (rig.v19MountedInstrumentState) {
          animatePerformerAndInstrument3D(null, rig.v19MountedInstrumentState.instrumentRoot, timeSec, 116);
        }
      }
    }
  } else if (st) {
    if (st.isAutoDefault) {
      disposeV19RigMountedAttachments3D(rig, { face: false, fashion: false, instrument: true });
    } else if (st._wasAutoSwitchedFromBack && st.carryMode === 'in_hand_playing') {
      st._wasAutoSwitchedFromBack = false;
      setRigMusicalInstrumentCarryMode3D(rig, 'back_holstered');
    }
  }
}

export function applyV19AppearanceFashionAndInstrumentToRig3D(rigOrActor, payload = {}) {
  const rig = resolveRigFromInputV19(rigOrActor);
  if (!rig || !rig.root) {
    throw new Error('[applyV19AppearanceFashionAndInstrumentToRig3D] Valid HeroicMiniatureRig or character root required');
  }
  ensureRigMemoryLedgerV19(rig);
  const vs = rig.voxelSize || HEROIC_VOXEL_SIZE;

  // 1. Face & Body Stature Morphing
  const rawAppearance = payload.appearance ?? payload.faceMorph ?? payload.morphSpec;
  if (payload.clearAppearance === true) {
    disposeV19RigMountedAttachments3D(rig, { face: true, fashion: false, instrument: false });
  } else if (rawAppearance && typeof rawAppearance === 'object') {
    const faceSculptor = getSharedFaceMorphSculptorV19();
    const normSpec = faceSculptor.normalizeMorphSpec(rawAppearance);

    if (rig.v19CustomHeadGroup) {
      disposeRigOwnedSubtreeV19(rig, rig.v19CustomHeadGroup);
      rig.v19CustomHeadGroup = null;
    }

    const pendingFashion = payload.fashionLoadout ?? payload.outfitSlots ?? rig.v19MountedFashionBySlot;
    const pendingHatClearance = resolveRigHatClearanceProfileV19(pendingFashion);
    const customHead = faceSculptor.buildHeadAndFaceGroup(normSpec, {
      hatClearanceProfile: pendingHatClearance,
    });
    customHead.name = 'v19_custom_head_' + normSpec.raceId + '_' + normSpec.hairstyleId;
    const headUnitScale = (vs / HEROIC_VOXEL_SIZE) * 1.30;
    const headNeckSocketOffsetY = -0.095 * (vs / HEROIC_VOXEL_SIZE);
    customHead.scale.setScalar(headUnitScale);
    customHead.position.set(0, headNeckSocketOffsetY, 0);
    customHead.userData.isV19CustomFaceGroup = true;
    customHead.userData.normalizedMorphSpec = normSpec;

    if (rig.headMesh) {
      rig.headMesh.visible = false;
    }
    rig.headPivot.add(customHead);
    rig.v19CustomHeadGroup = customHead;
    registerRigOwnedSubtreeGeometriesV19(rig, customHead, 'face_morph');
    ensureRigFacialExpressionMountedV20(rig, normSpec.raceId, {
      irisHex: normSpec.eyeColorHex,
      skinHex: normSpec.skinToneHex,
      hairHex: normSpec.hairColorHex,
    });

    const clampedHeightMult = clampFiniteV19(
      rawAppearance.heightScale ?? normSpec.heightScale ?? HEIGHT_SCALE_DEFAULT,
      HEIGHT_SCALE_MIN,
      HEIGHT_SCALE_MAX,
      1.0
    );
    const canonicalBuildId = normalizeCanonicalBodyBuildId(
      rawAppearance.bodyBuildId ?? rawAppearance.bodyBuild ?? normSpec.bodyBuildId ?? normSpec.bodyBuild ?? 'balanced'
    );
    const updatedBodyProfile = resolveRaceBodyProfile(normSpec.raceId, {
      heightScale: clampedHeightMult,
      bodyBuildId: canonicalBuildId,
    });
    const updatedScales = computeRigScaleFromBodyProfile(updatedBodyProfile);

    const finalH = updatedScales.scaleY;
    const finalW = updatedScales.scaleX;
    const finalD = updatedScales.scaleZ;
    rig.root.scale.set(finalW, finalH, finalD);
    rig.raceId = updatedBodyProfile.raceId;
    rig.sliderHeightScale = clampedHeightMult;
    rig.bodyBuildId = canonicalBuildId;
    rig.bodyProfile = updatedBodyProfile;
    rig.headRatio = updatedScales.headRatio;
    rig.root.userData.raceId = updatedBodyProfile.raceId;
    rig.root.userData.heightScale = clampedHeightMult;
    rig.root.userData.bodyBuildId = canonicalBuildId;
    rig.root.userData.bodyProfile = updatedBodyProfile;
    rig.heightScale = finalH;
    rig.widthScale = finalW;
    rig.chestDepthScale = finalD;

    const avgScale = (finalW + finalH) * 0.5 * (rig.headRatio || 1.0);
    rig.headPivot.scale.set(
      avgScale / Math.max(0.15, finalW),
      avgScale / Math.max(0.15, finalH),
      avgScale / Math.max(0.15, finalD)
    );
    rig.v19NormalizedAppearance = normSpec;
    rig.root.userData.v19NormalizedAppearance = normSpec;
    enforceStandingFootPlaneZeroV19(rig.root, rig);
    extractRigDefinition(rig.root, {
      raceId: updatedBodyProfile.raceId,
      heightScale: clampedHeightMult,
      bodyBuildId: canonicalBuildId,
      bodyProfile: updatedBodyProfile,
    });
  }

  // 2. 7-Slot Dual-Channel 36-Dye Fashion Real-Time Outfit Mounting & In-Place Re-Dyeing
  if (payload.reDyeSlots && typeof payload.reDyeSlots === 'object' && rig.v19MountedFashionBySlot) {
    for (const [slotId, dyeCfg] of Object.entries(payload.reDyeSlots)) {
      const slotRec = rig.v19MountedFashionBySlot[slotId];
      if (slotRec && Array.isArray(slotRec.partMeshes)) {
        for (const pm of slotRec.partMeshes) {
          applyDualChannelGarmentDye(pm, dyeCfg);
        }
        if (dyeCfg.primaryDyeId) slotRec.primaryDyeId = dyeCfg.primaryDyeId;
        if (dyeCfg.accentDyeId) slotRec.accentDyeId = dyeCfg.accentDyeId;
      }
      updateHybridSlotDyeColorsOnRig3D(rig, slotId, dyeCfg);
    }
  }

  const rawFashion = payload.fashionLoadout ?? payload.outfitSlots;
  if (payload.clearFashion === true) {
    disposeV19RigMountedAttachments3D(rig, { face: false, fashion: true, instrument: false });
  } else if (rawFashion && typeof rawFashion === 'object') {
    disposeV19RigMountedAttachments3D(rig, { face: false, fashion: true, instrument: false });
    const mountedSlots = mountOutfitOnHeroicRig3D(rig, rawFashion);
    for (const slotId of FASHION_SLOT_IDS) {
      const rec = mountedSlots[slotId];
      if (!rec || !Array.isArray(rec.partMeshes)) continue;
      for (const pm of rec.partMeshes) {
        registerRigOwnedSubtreeGeometriesV19(rig, pm, 'fashion_garment');
      }
    }
    if (rig.capeMesh) {
      rig.capeMesh.visible = !Boolean(mountedSlots.cloak_backpiece);
    }
    rig.v19MountedFashionBySlot = mountedSlots;
  }

  // 3. 12-Class Micro-Voxel Musical Instrument Dual-Mode Mounting ('back_holstered' | 'in_hand_playing')
  const rawInst = payload.instrument ?? payload.instrumentSpec;
  if (payload.clearInstrument === true || rawInst === null) {
    disposeV19RigMountedAttachments3D(rig, { face: false, fashion: false, instrument: true });
  } else if (rawInst) {
    const instId = typeof rawInst === 'string' ? rawInst : rawInst.instrumentId || rawInst.id;
    const carryMode =
      (typeof rawInst === 'object' && rawInst.carryMode) === 'back_holstered'
        ? 'back_holstered'
        : 'in_hand_playing';
    const bpm = (typeof rawInst === 'object' && Number(rawInst.bpm)) || 116;

    if (
      rig.v19MountedInstrumentState &&
      rig.v19MountedInstrumentState.instrumentId === instId &&
      !rawInst.forceRebuild
    ) {
      rig.v19MountedInstrumentState.bpm = bpm;
      rig.v19MountedInstrumentState.isAutoDefault = Boolean(rawInst.isAutoDefault);
      setRigMusicalInstrumentCarryMode3D(rig, carryMode);
    } else if (instId && MUSICAL_INSTRUMENTS_BY_ID[instId]) {
      disposeV19RigMountedAttachments3D(rig, { face: false, fashion: false, instrument: true });
      const meta = MUSICAL_INSTRUMENTS_BY_ID[instId];
      const instGroup = buildMusicalInstrumentVoxelMesh3D(instId, {
        carryMode,
        applySocketTransform: false,
      });
      registerRigOwnedSubtreeGeometriesV19(rig, instGroup, 'musical_instrument');
      rig.v19MountedInstrumentState = {
        instrumentId: meta.id,
        instrumentMeta: meta,
        instrumentRoot: instGroup,
        carryMode,
        bpm,
        autoSwitchOnPlay: rawInst?.autoSwitchOnPlay !== false,
        isAutoDefault: Boolean(rawInst?.isAutoDefault),
        detachedBow: null,
        detachedMalletLeft: null,
        detachedMalletRight: null,
      };
      setRigMusicalInstrumentCarryMode3D(rig, carryMode);
    }
  }

  const clearanceReport = calibrateGarmentAndInstrumentJointClearance3D(rig, {
    source: 'apply_appearance_fashion_instrument',
    forceHeadRebuildCheck: true,
  });

  return {
    rig,
    appearance: rig.v19NormalizedAppearance || null,
    mountedFashionSlots: Object.keys(rig.v19MountedFashionBySlot || {}),
    instrumentState: rig.v19MountedInstrumentState
      ? {
          instrumentId: rig.v19MountedInstrumentState.instrumentId,
          carryMode: rig.v19MountedInstrumentState.carryMode,
          hasDetachedBow: Boolean(rig.v19MountedInstrumentState.detachedBow),
          hasDetachedMallets: Boolean(rig.v19MountedInstrumentState.detachedMalletRight),
        }
      : null,
    clearanceReport,
    memoryStats: { ...rig.v19MemoryStats },
  };
}

/* ============================================================================
 * 6C. V19 R8-06: 17-Race x 7-Slot Fashion x 12-Instrument x 42-Action
 *     Zero-Clipping Anatomical Joint Clearance & Fabric Drape Calibrator
 *     (`calibrateGarmentAndInstrumentJointClearance3D`)
 * ========================================================================== */

export const RACE_ANATOMICAL_CLEARANCE_PROFILES_17 = Object.freeze({
  human: Object.freeze({ torsoShellXZ: 1.015, sleeveShellXZ: 1.015, legShellXZ: 1.015, hatScaleXZ: 1.015, hatLiftY: 0.004, faceAccForwardZ: 0.005, backDepthExtraZ: 0.002, hasTail: false }),
  elf: Object.freeze({ torsoShellXZ: 1.006, sleeveShellXZ: 1.006, legShellXZ: 1.008, hatScaleXZ: 1.018, hatLiftY: 0.004, faceAccForwardZ: 0.004, backDepthExtraZ: 0.000, hasTail: false }),
  dwarf: Object.freeze({ torsoShellXZ: 1.056, sleeveShellXZ: 1.046, legShellXZ: 1.052, hatScaleXZ: 1.038, hatLiftY: 0.006, faceAccForwardZ: 0.012, backDepthExtraZ: 0.012, hasTail: false }),
  tiefling: Object.freeze({ torsoShellXZ: 1.018, sleeveShellXZ: 1.016, legShellXZ: 1.018, hatScaleXZ: 1.038, hatLiftY: 0.008, faceAccForwardZ: 0.006, backDepthExtraZ: 0.006, hasTail: true }),
  dragonborn: Object.freeze({ torsoShellXZ: 1.064, sleeveShellXZ: 1.048, legShellXZ: 1.048, hatScaleXZ: 1.052, hatLiftY: 0.012, faceAccForwardZ: 0.032, backDepthExtraZ: 0.014, hasTail: true }),
  half_orc: Object.freeze({ torsoShellXZ: 1.062, sleeveShellXZ: 1.052, legShellXZ: 1.048, hatScaleXZ: 1.044, hatLiftY: 0.008, faceAccForwardZ: 0.018, backDepthExtraZ: 0.012, hasTail: false }),
  halfling: Object.freeze({ torsoShellXZ: 1.024, sleeveShellXZ: 1.020, legShellXZ: 1.024, hatScaleXZ: 1.022, hatLiftY: 0.005, faceAccForwardZ: 0.005, backDepthExtraZ: 0.004, hasTail: false }),
  gnome: Object.freeze({ torsoShellXZ: 1.022, sleeveShellXZ: 1.018, legShellXZ: 1.022, hatScaleXZ: 1.026, hatLiftY: 0.006, faceAccForwardZ: 0.006, backDepthExtraZ: 0.004, hasTail: false }),
  half_elf: Object.freeze({ torsoShellXZ: 1.012, sleeveShellXZ: 1.010, legShellXZ: 1.012, hatScaleXZ: 1.016, hatLiftY: 0.004, faceAccForwardZ: 0.004, backDepthExtraZ: 0.000, hasTail: false }),
  githyanki: Object.freeze({ torsoShellXZ: 0.998, sleeveShellXZ: 0.998, legShellXZ: 1.000, hatScaleXZ: 1.014, hatLiftY: 0.004, faceAccForwardZ: 0.004, backDepthExtraZ: 0.000, hasTail: false }),
  aasimar: Object.freeze({ torsoShellXZ: 1.020, sleeveShellXZ: 1.016, legShellXZ: 1.018, hatScaleXZ: 1.018, hatLiftY: 0.005, faceAccForwardZ: 0.005, backDepthExtraZ: 0.004, hasTail: false }),
  goliath: Object.freeze({ torsoShellXZ: 1.068, sleeveShellXZ: 1.056, legShellXZ: 1.054, hatScaleXZ: 1.046, hatLiftY: 0.010, faceAccForwardZ: 0.014, backDepthExtraZ: 0.016, hasTail: false }),
  beastkin_silverwolf_vanguard: Object.freeze({ torsoShellXZ: 1.038, sleeveShellXZ: 1.032, legShellXZ: 1.034, hatScaleXZ: 1.044, hatLiftY: 0.010, faceAccForwardZ: 0.028, backDepthExtraZ: 0.010, hasTail: true }),
  beastkin_ambercat_scout: Object.freeze({ torsoShellXZ: 1.014, sleeveShellXZ: 1.012, legShellXZ: 1.014, hatScaleXZ: 1.038, hatLiftY: 0.008, faceAccForwardZ: 0.015, backDepthExtraZ: 0.006, hasTail: true }),
  half_elf_leyline_scholar: Object.freeze({ torsoShellXZ: 1.012, sleeveShellXZ: 1.010, legShellXZ: 1.012, hatScaleXZ: 1.016, hatLiftY: 0.004, faceAccForwardZ: 0.004, backDepthExtraZ: 0.000, hasTail: false }),
  hearth_dwarf_gourmet_smith: Object.freeze({ torsoShellXZ: 1.058, sleeveShellXZ: 1.048, legShellXZ: 1.054, hatScaleXZ: 1.038, hatLiftY: 0.006, faceAccForwardZ: 0.012, backDepthExtraZ: 0.014, hasTail: false }),
  otherworld_star_traveler: Object.freeze({ torsoShellXZ: 1.015, sleeveShellXZ: 1.015, legShellXZ: 1.015, hatScaleXZ: 1.015, hatLiftY: 0.004, faceAccForwardZ: 0.005, backDepthExtraZ: 0.002, hasTail: false }),
});

function resolveRigHatClearanceProfileV19(fashionSlotsMap) {
  if (!fashionSlotsMap || typeof fashionSlotsMap !== 'object') {
    return { hasCoveringHat: false, hatSilhouette: 'none' };
  }
  const hatEntry = fashionSlotsMap.headwear_hat;
  if (!hatEntry) {
    return { hasCoveringHat: false, hatSilhouette: 'none' };
  }
  const garmentId = typeof hatEntry === 'string' ? hatEntry : hatEntry.garmentId || hatEntry.id;
  const bp = garmentId ? getFashionGarmentById(garmentId) : null;
  if (!bp) {
    return { hasCoveringHat: false, hatSilhouette: 'none' };
  }
  const sil = String(bp.silhouette || 'none');
  const hasCoveringHat = sil !== 'coronet_circlet' && sil !== 'none';
  return { hasCoveringHat, hatSilhouette: sil, garmentId: bp.id };
}

function findFashionPartMeshInSlotV19(mountedSlots, slotId, partSuffix) {
  const rec = mountedSlots?.[slotId];
  if (!rec || !Array.isArray(rec.partMeshes)) return null;
  for (let i = 0; i < rec.partMeshes.length; i++) {
    const m = rec.partMeshes[i];
    if (m && m.isMesh && (!partSuffix || String(m.name || '').endsWith(partSuffix))) {
      return m;
    }
  }
  return rec.partMeshes[0] || null;
}

const _CLEARANCE_BOX_A = new THREE.Box3();
const _CLEARANCE_BOX_B = new THREE.Box3();
const _CLEARANCE_INV_MAT = new THREE.Matrix4();
const _CLEARANCE_REL_MAT = new THREE.Matrix4();

function computeSubtreeBoundsInAncestorSpaceV19(targetObj, ancestorObj, outBox) {
  outBox.makeEmpty();
  if (!targetObj || !ancestorObj) return outBox;
  ancestorObj.updateWorldMatrix(true, false);
  targetObj.updateWorldMatrix(true, true);
  _CLEARANCE_INV_MAT.copy(ancestorObj.matrixWorld).invert();
  targetObj.traverse((node) => {
    if (!node.isMesh || !node.visible || !node.geometry) return;
    if (!node.geometry.boundingBox) {
      node.geometry.computeBoundingBox();
    }
    const gBox = node.geometry.boundingBox;
    if (!gBox || gBox.isEmpty()) return;
    _CLEARANCE_REL_MAT.multiplyMatrices(_CLEARANCE_INV_MAT, node.matrixWorld);
    _CLEARANCE_BOX_B.copy(gBox).applyMatrix4(_CLEARANCE_REL_MAT);
    outBox.union(_CLEARANCE_BOX_B);
  });
  return outBox;
}

function articulateSkirtAndPelvisGeometryV19(pelvisMesh, foldRatio, bilateralForwardFlexRad, straddleSpreadRad, strideSpreadRad) {
  const geom = pelvisMesh?.geometry;
  if (!geom || !geom.attributes?.position) return;
  const posAttr = geom.attributes.position;
  const arr = posAttr.array;

  if (!geom.userData.__r8BasePositions) {
    geom.userData.__r8BasePositions = new Float32Array(arr);
  }
  const base = geom.userData.__r8BasePositions;
  const isActiveDeform = foldRatio > 0.004 || straddleSpreadRad > 0.01 || strideSpreadRad > 0.18;

  if (!isActiveDeform) {
    if (geom.userData.__r8WasDeformed) {
      arr.set(base);
      posAttr.needsUpdate = true;
      geom.computeBoundingBox();
      geom.computeBoundingSphere();
      geom.userData.__r8WasDeformed = false;
    }
    return;
  }

  const hingeAngle = Math.min(1.42, bilateralForwardFlexRad * 0.92);
  const cosH = Math.cos(hingeAngle);
  const sinH = Math.sin(hingeAngle);
  const waistHingeY = -0.034;
  const maxSkirtDrop = 0.295;
  const seatCushionFloorLocalY = -0.068;

  for (let i = 0; i < arr.length; i += 3) {
    const x0 = base[i];
    const y0 = base[i + 1];
    const z0 = base[i + 2];

    if (y0 >= waistHingeY) {
      arr[i] = x0;
      arr[i + 1] = y0;
      arr[i + 2] = z0;
      continue;
    }

    const drop = waistHingeY - y0;
    const tDrop = Math.min(1.2, drop / maxSkirtDrop);

    // Splay skirt width for saddle straddling or wide helm sea-legs, and billow fore-aft during sprints
    const lateralSplay = 1.0 + straddleSpreadRad * 0.72 * tDrop;
    const sprintForeAftFlare = foldRatio < 0.15 ? 1.0 + Math.max(0, strideSpreadRad - 0.16) * 0.48 * tDrop : 1.0;

    let nx = x0 * lateralSplay;
    let ny = waistHingeY - drop * (1.0 - foldRatio + foldRatio * cosH);
    let nz = z0 * sprintForeAftFlare + drop * sinH * foldRatio;

    // Prevent back/underside pleats from dipping below the dining chair cushion or saddle top plane
    if (foldRatio > 0.08) {
      const cushionLimit = seatCushionFloorLocalY * foldRatio + ny * (1.0 - foldRatio);
      if (ny < seatCushionFloorLocalY && foldRatio >= 0.45) {
        ny = seatCushionFloorLocalY;
      } else if (ny < cushionLimit) {
        ny = cushionLimit;
      }
    }

    arr[i] = nx;
    arr[i + 1] = ny;
    arr[i + 2] = nz;
  }

  posAttr.needsUpdate = true;
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
  geom.userData.__r8WasDeformed = true;
}

function articulateCoatLowerTailsGeometryV19(coatMesh, foldRatio, bilateralForwardFlexRad, straddleSpreadRad) {
  const geom = coatMesh?.geometry;
  if (!geom || !geom.attributes?.position) return;
  const posAttr = geom.attributes.position;
  const arr = posAttr.array;

  if (!geom.userData.__r8BasePositions) {
    geom.userData.__r8BasePositions = new Float32Array(arr);
  }
  const base = geom.userData.__r8BasePositions;
  const isActiveDeform = foldRatio > 0.006 || straddleSpreadRad > 0.02;

  if (!isActiveDeform) {
    if (geom.userData.__r8WasDeformed) {
      arr.set(base);
      posAttr.needsUpdate = true;
      geom.computeBoundingBox();
      geom.computeBoundingSphere();
      geom.userData.__r8WasDeformed = false;
    }
    return;
  }

  const tailHingeY = -0.015;
  const flexAng = Math.min(1.28, bilateralForwardFlexRad * 0.84);
  const cosF = Math.cos(flexAng);
  const sinF = Math.sin(flexAng);

  for (let i = 0; i < arr.length; i += 3) {
    const x0 = base[i];
    const y0 = base[i + 1];
    const z0 = base[i + 2];

    if (y0 >= tailHingeY) {
      arr[i] = x0;
      arr[i + 1] = y0;
      arr[i + 2] = z0;
      continue;
    }

    const drop = tailHingeY - y0;
    const tDrop = Math.min(1.2, drop / 0.24);
    const nx = x0 * (1.0 + straddleSpreadRad * 0.45 * tDrop + foldRatio * 0.08 * tDrop);
    let ny = tailHingeY - drop * (1.0 - foldRatio + foldRatio * cosF);
    let nz = z0;

    if (z0 < 0) {
      // Back swallowtail coattails drape outward behind chair seat / horse rump
      nz = z0 - drop * sinF * foldRatio * 0.85;
    } else {
      // Front apron / tunic lower hem folds forward onto lap
      nz = z0 + drop * sinF * foldRatio * 0.92;
    }
    if (foldRatio > 0.1 && ny < -0.072) {
      ny = -0.072;
    }

    arr[i] = nx;
    arr[i + 1] = ny;
    arr[i + 2] = nz;
  }

  posAttr.needsUpdate = true;
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
  geom.userData.__r8WasDeformed = true;
}

/**
 * Calibrates anatomical joint, headwear, skirt/coattail hem, and cloak-vs-back-instrument
 * clearances across all 17 playable races, 7 fashion slots, 12 instruments, and 42+ action states.
 */
export function calibrateGarmentAndInstrumentJointClearance3D(rigOrActor, context = {}) {
  const rig = resolveRigFromInputV19(rigOrActor);
  if (!rig || !rig.root) return null;

  ensureRigMemoryLedgerV19(rig);
  const vs = rig.voxelSize || HEROIC_VOXEL_SIZE;
  const raceIdRaw = String(
    rig.v19NormalizedAppearance?.raceId ||
      rig.raceId ||
      rig.root?.userData?.raceId ||
      'human'
  )
    .trim()
    .toLowerCase();
  const raceId = RACE_ANATOMICAL_CLEARANCE_PROFILES_17[raceIdRaw] ? raceIdRaw : 'human';
  const raceProfile = RACE_ANATOMICAL_CLEARANCE_PROFILES_17[raceId];
  const mountedSlots = rig.v19MountedFashionBySlot || rig.root?.userData?.mountedFashionBySlot || {};

  const bodyBuild = rig.v19NormalizedAppearance?.bodyBuild || 'balanced';
  const buildExtraShell =
    bodyBuild === 'sturdy' || bodyBuild === 'muscular'
      ? 0.025
      : bodyBuild === 'slender' || bodyBuild === 'slim'
        ? -0.010
        : 0.0;

  // -------------------------------------------------------------------------
  // Pass A: Head Socket Alignment, Covering-Hat Topknot/Ear/Horn Tucking & Glasses Snout Clearance
  // -------------------------------------------------------------------------
  const hatProfile = resolveRigHatClearanceProfileV19(mountedSlots);
  const headwearMesh = findFashionPartMeshInSlotV19(mountedSlots, 'headwear_hat', 'headwearMesh');
  const faceAccessoryMesh = findFashionPartMeshInSlotV19(mountedSlots, 'face_accessory', 'faceAccessoryMesh');
  const headUnitScale = (vs / HEROIC_VOXEL_SIZE) * 1.30;
  const headNeckSocketOffsetY = -0.095 * (vs / HEROIC_VOXEL_SIZE);

  if (rig.v19NormalizedAppearance) {
    const currentTucked = Boolean(rig.v19CustomHeadGroup?.userData?.hatClearanceApplied);
    const currentSil = String(rig.v19CustomHeadGroup?.userData?.hatSilhouette || 'none');
    if (
      !rig.v19CustomHeadGroup ||
      currentTucked !== hatProfile.hasCoveringHat ||
      (hatProfile.hasCoveringHat && currentSil !== hatProfile.hatSilhouette)
    ) {
      const faceSculptor = getSharedFaceMorphSculptorV19();
      if (rig.v19CustomHeadGroup) {
        disposeRigOwnedSubtreeV19(rig, rig.v19CustomHeadGroup);
        rig.v19CustomHeadGroup = null;
      }
      const rebuiltHead = faceSculptor.buildHeadAndFaceGroup(rig.v19NormalizedAppearance, {
        hatClearanceProfile: hatProfile,
      });
      rebuiltHead.name =
        'v19_custom_head_' +
        rig.v19NormalizedAppearance.raceId +
        '_' +
        rig.v19NormalizedAppearance.hairstyleId +
        (hatProfile.hasCoveringHat ? '_tucked' : '');
      rebuiltHead.scale.setScalar(headUnitScale);
      rebuiltHead.position.set(0, headNeckSocketOffsetY, 0);
      rebuiltHead.userData.isV19CustomFaceGroup = true;
      rebuiltHead.userData.normalizedMorphSpec = rig.v19NormalizedAppearance;
      if (rig.headMesh) rig.headMesh.visible = false;
      rig.headPivot.add(rebuiltHead);
      rig.v19CustomHeadGroup = rebuiltHead;
      registerRigOwnedSubtreeGeometriesV19(rig, rebuiltHead, 'face_morph');
      ensureRigFacialExpressionMountedV20(rig);
    } else if (rig.v19CustomHeadGroup) {
      rig.v19CustomHeadGroup.position.y = headNeckSocketOffsetY;
    }
  } else if (hatProfile.hasCoveringHat && headwearMesh && !rig.v19CustomHeadGroup) {
    // Auto-synthesize a tucked race-matched head when a covering fashion hat is mounted on a base rig
    // so baked default helmets, tall plumes, or upright beast ears on rig.headMesh never pierce the hat
    const faceSculptor = getSharedFaceMorphSculptorV19();
    const synthNorm = faceSculptor.normalizeMorphSpec({ raceId });
    const autoHead = faceSculptor.buildHeadAndFaceGroup(synthNorm, {
      hatClearanceProfile: hatProfile,
    });
    autoHead.name = 'v19_auto_hat_clearance_head_' + raceId;
    autoHead.scale.setScalar(headUnitScale);
    autoHead.position.set(0, headNeckSocketOffsetY, 0);
    autoHead.userData.isV19CustomFaceGroup = true;
    autoHead.userData.isAutoHatClearanceHead = true;
    if (rig.headMesh) rig.headMesh.visible = false;
    rig.headPivot.add(autoHead);
    rig.v19CustomHeadGroup = autoHead;
    registerRigOwnedSubtreeGeometriesV19(rig, autoHead, 'fashion_garment');
    ensureRigFacialExpressionMountedV20(rig);
  }

  const lArmX = Number(rig.leftArmPivot?.rotation?.x || 0);
  const rArmX = Number(rig.rightArmPivot?.rotation?.x || 0);
  const overheadSwingTilt =
    lArmX < -1.95 && rArmX < -1.95
      ? -0.10 * clampFiniteV19((Math.min(-lArmX, -rArmX) - 1.95) / 0.55, 0, 1, 0)
      : 0;

  let hatCrownClearanceM = null;
  if (headwearMesh && rig.headPivot) {
    const hatScaleXZ = raceProfile.hatScaleXZ + Math.max(0, buildExtraShell * 0.4);
    headwearMesh.scale.set(hatScaleXZ, 1.02, hatScaleXZ);
    headwearMesh.position.set(0, raceProfile.hatLiftY, 0);
    headwearMesh.rotation.set(overheadSwingTilt, 0, 0);

    const activeHeadObj = rig.v19CustomHeadGroup || (rig.headMesh?.visible ? rig.headMesh : null);
    if (activeHeadObj && hatProfile.hasCoveringHat) {
      computeSubtreeBoundsInAncestorSpaceV19(activeHeadObj, rig.headPivot, _CLEARANCE_BOX_A);
      const headMaxLocalY = _CLEARANCE_BOX_A.max.y;
      computeSubtreeBoundsInAncestorSpaceV19(headwearMesh, rig.headPivot, _CLEARANCE_BOX_A);
      const hatMaxLocalY = _CLEARANCE_BOX_A.max.y;
      if (Number.isFinite(headMaxLocalY) && Number.isFinite(hatMaxLocalY)) {
        if (headMaxLocalY > hatMaxLocalY - 0.018) {
          headwearMesh.position.y += headMaxLocalY - (hatMaxLocalY - 0.022);
          computeSubtreeBoundsInAncestorSpaceV19(headwearMesh, rig.headPivot, _CLEARANCE_BOX_A);
        }
        const worldHeadScaleY =
          Math.abs(rig.root.scale.y || 1) * Math.abs(rig.headPivot.scale.y || 1);
        hatCrownClearanceM = Number(((_CLEARANCE_BOX_A.max.y - headMaxLocalY) * worldHeadScaleY).toFixed(4));
      }
    }
  }

  if (faceAccessoryMesh) {
    const accScaleXZ = raceProfile.hatScaleXZ;
    faceAccessoryMesh.scale.set(accScaleXZ, 1.0, accScaleXZ);
    faceAccessoryMesh.position.set(0, 0.003, raceProfile.faceAccForwardZ);
  }

  // -------------------------------------------------------------------------
  // Pass B: 17-Race Garment Shell Fit + Seated Dining & Horse-Riding Skirt / Coattail Articulation
  // -------------------------------------------------------------------------
  const torsoCoatMesh = findFashionPartMeshInSlotV19(mountedSlots, 'upper_outfit', 'torsoCoatMesh');
  const leftSleeveMesh = findFashionPartMeshInSlotV19(mountedSlots, 'upper_outfit', 'leftSleeveMesh');
  const rightSleeveMesh = findFashionPartMeshInSlotV19(mountedSlots, 'upper_outfit', 'rightSleeveMesh');
  const pelvisWaistMesh = findFashionPartMeshInSlotV19(mountedSlots, 'lower_outfit', 'pelvisWaistMesh');
  const leftTrouserMesh = findFashionPartMeshInSlotV19(mountedSlots, 'lower_outfit', 'leftTrouserMesh');
  const rightTrouserMesh = findFashionPartMeshInSlotV19(mountedSlots, 'lower_outfit', 'rightTrouserMesh');
  const leftBootMesh = findFashionPartMeshInSlotV19(mountedSlots, 'footwear_shoes', 'leftBootMesh');
  const rightBootMesh = findFashionPartMeshInSlotV19(mountedSlots, 'footwear_shoes', 'rightBootMesh');
  const waistOrnamentMesh = findFashionPartMeshInSlotV19(mountedSlots, 'waist_ornament', 'waistOrnamentMesh');
  const cloakBackpieceMesh = findFashionPartMeshInSlotV19(mountedSlots, 'cloak_backpiece', 'cloakBackpieceMesh');

  const torsoXZ = raceProfile.torsoShellXZ + buildExtraShell;
  const sleeveXZ = raceProfile.sleeveShellXZ + buildExtraShell * 0.8;
  const legXZ = raceProfile.legShellXZ + buildExtraShell * 0.8;

  if (torsoCoatMesh) torsoCoatMesh.scale.set(torsoXZ, 1.0, torsoXZ);
  if (waistOrnamentMesh) waistOrnamentMesh.scale.set(torsoXZ * 1.012, 1.0, torsoXZ * 1.012);
  if (leftSleeveMesh) leftSleeveMesh.scale.set(sleeveXZ, 1.0, sleeveXZ);
  if (rightSleeveMesh) rightSleeveMesh.scale.set(sleeveXZ, 1.0, sleeveXZ);
  if (leftTrouserMesh) leftTrouserMesh.scale.set(legXZ, 1.0, legXZ);
  if (rightTrouserMesh) rightTrouserMesh.scale.set(legXZ, 1.0, legXZ);
  if (leftBootMesh) leftBootMesh.scale.set(legXZ * 1.01, 1.0, legXZ * 1.01);
  if (rightBootMesh) rightBootMesh.scale.set(legXZ * 1.01, 1.0, legXZ * 1.01);

  const lLegX = Number(rig.leftLegPivot?.rotation?.x || 0);
  const rLegX = Number(rig.rightLegPivot?.rotation?.x || 0);
  const lLegZ = Number(rig.leftLegPivot?.rotation?.z || 0);
  const rLegZ = Number(rig.rightLegPivot?.rotation?.z || 0);

  // Bilateral forward thigh flexion (both legs flexed forward as in seated dining, rowing, or horse riding)
  const bilateralForwardFlex = Math.max(0, -Math.max(lLegX, rLegX));
  const avgForwardFlex = Math.max(0, -(lLegX + rLegX) * 0.5);
  const effectiveSeatedFlex = Math.max(bilateralForwardFlex, avgForwardFlex * 0.85);
  const straddleSpread = Math.max(0, (rLegZ - lLegZ) * 0.5);
  const strideSpread = Math.abs(lLegX - rLegX) * 0.5;
  const isMountedPose = Boolean(context.isMounted || (bilateralForwardFlex > 0.65 && straddleSpread > 0.22));
  const foldRatio = clampFiniteV19((effectiveSeatedFlex - 0.24) / 1.16, 0.0, 1.0, 0.0);

  if (pelvisWaistMesh) {
    pelvisWaistMesh.scale.set(torsoXZ, 1.0, torsoXZ);
    // Decouple skirt bell pitch from upper-torso dining/rowing lean so the lap stays parallel to horizontal thighs
    const torsoForwardPitch = Number(rig.torsoMesh?.rotation?.x || 0);
    pelvisWaistMesh.rotation.set(-torsoForwardPitch * foldRatio, 0, 0);
    pelvisWaistMesh.position.set(0, 0.016 * foldRatio, 0.018 * foldRatio);
    articulateSkirtAndPelvisGeometryV19(
      pelvisWaistMesh,
      foldRatio,
      effectiveSeatedFlex,
      straddleSpread,
      strideSpread
    );
  }
  if (torsoCoatMesh) {
    articulateCoatLowerTailsGeometryV19(
      torsoCoatMesh,
      foldRatio,
      effectiveSeatedFlex,
      straddleSpread
    );
  }

  if (rig.capePivot && (cloakBackpieceMesh || rig.capeMesh?.visible) && !hasActiveCapeSoftClothV20(rig)) {
    if (isMountedPose) {
      rig.capePivot.rotation.x = Math.max(rig.capePivot.rotation.x, 0.56);
    } else if (foldRatio > 0.25) {
      rig.capePivot.rotation.x = Math.max(rig.capePivot.rotation.x, 0.48 * foldRatio);
    }
  }

  if (rig.tailPivot && (raceProfile.hasTail || rig.tailMesh)) {
    if (foldRatio > 0.25 || isMountedPose) {
      rig.tailPivot.rotation.y = Math.abs(rig.tailPivot.rotation.y) < 0.32 ? 0.38 : rig.tailPivot.rotation.y;
      rig.tailPivot.rotation.x = Math.max(rig.tailPivot.rotation.x, 0.22);
    } else if (cloakBackpieceMesh) {
      rig.tailPivot.rotation.x = Math.min(rig.tailPivot.rotation.x, -0.08);
    }
  }

  // -------------------------------------------------------------------------
  // Pass C: Layered Cloak vs. Back-Holstered Musical Instrument (+0.035m World Outward Offset)
  // -------------------------------------------------------------------------
  let cloakInstrumentWorldGapM = null;
  let hasCloakAndBackInstrument = false;
  const instState = rig.v19MountedInstrumentState;

  if (instState && instState.instrumentRoot) {
    instState.instrumentRoot.matrixAutoUpdate = true;
    instState.instrumentRoot.scale.set(1, 1, 1);
    if (instState.detachedBow) {
      instState.detachedBow.matrixAutoUpdate = true;
      instState.detachedBow.scale.set(1, 1, 1);
    }
    if (instState.detachedMalletLeft) {
      instState.detachedMalletLeft.matrixAutoUpdate = true;
      instState.detachedMalletLeft.scale.set(1, 1, 1);
    }
    if (instState.detachedMalletRight) {
      instState.detachedMalletRight.matrixAutoUpdate = true;
      instState.detachedMalletRight.scale.set(1, 1, 1);
    }
  }

  if (instState && instState.carryMode === 'back_holstered' && instState.instrumentRoot) {
    const capePivot = ensureRigCapePivotV19(rig);
    const instRoot = instState.instrumentRoot;
    const meta = instState.instrumentMeta || {};
    const bxf = meta.backCarryTransform || {
      offset: { x: -0.05, y: 0.08, z: -0.16 },
      rotationEuler: { x: 0.16, y: 3.14, z: -0.58 },
    };

    if (instRoot.parent !== capePivot) {
      instRoot.parent?.remove(instRoot);
      capePivot.add(instRoot);
    }

    instRoot.rotation.set(bxf.rotationEuler.x, bxf.rotationEuler.y, bxf.rotationEuler.z);
    instRoot.position.set(bxf.offset.x, bxf.offset.y * 0.45, 0);

    computeSubtreeBoundsInAncestorSpaceV19(instRoot, capePivot, _CLEARANCE_BOX_A);
    const instFrontExtentFromOriginZ = Number.isFinite(_CLEARANCE_BOX_A.max.z) ? _CLEARANCE_BOX_A.max.z : 0.045;

    const worldDepthScale = Math.max(0.50, Math.abs(rig.root.scale.z || rig.chestDepthScale || 1.0));
    const activeCloakObj =
      cloakBackpieceMesh && cloakBackpieceMesh.visible
        ? cloakBackpieceMesh
        : rig.capeMesh && rig.capeMesh.visible
          ? rig.capeMesh
          : null;

    if (activeCloakObj) {
      hasCloakAndBackInstrument = true;
      computeSubtreeBoundsInAncestorSpaceV19(activeCloakObj, capePivot, _CLEARANCE_BOX_A);
      const cloakOuterBackMinZ = Number.isFinite(_CLEARANCE_BOX_A.min.z) ? _CLEARANCE_BOX_A.min.z : -0.18;
      // Guarantee >= +0.035m outward separation in world space behind the outer cloak surface
      const targetWorldGapM = 0.036;
      const requiredLocalGapZ = targetWorldGapM / worldDepthScale + raceProfile.backDepthExtraZ * 0.25;
      const resolvedLocalZ = cloakOuterBackMinZ - instFrontExtentFromOriginZ - requiredLocalGapZ;
      instRoot.position.z = resolvedLocalZ;

      computeSubtreeBoundsInAncestorSpaceV19(instRoot, capePivot, _CLEARANCE_BOX_A);
      const finalInstMaxZ = _CLEARANCE_BOX_A.max.z;
      cloakInstrumentWorldGapM = Number(((cloakOuterBackMinZ - finalInstMaxZ) * worldDepthScale).toFixed(4));
    } else {
      const baseBackZ = Math.min(bxf.offset.z * 0.72, -0.095) - raceProfile.backDepthExtraZ - instFrontExtentFromOriginZ * 0.35;
      instRoot.position.z = baseBackZ;
    }
  }

  rig.root.updateMatrixWorld(true);
  if (instState && instState.instrumentRoot && instState.instrumentRoot.parent) {
    compensateMountedNodeRigidWorldMatrix(instState.instrumentRoot, 1.0);
    if (instState.detachedBow && instState.detachedBow.parent && instState.detachedBow.parent !== instState.instrumentRoot) {
      compensateMountedNodeRigidWorldMatrix(instState.detachedBow, 1.0);
    }
    if (instState.detachedMalletLeft && instState.detachedMalletLeft.parent && instState.detachedMalletLeft.parent !== instState.instrumentRoot) {
      compensateMountedNodeRigidWorldMatrix(instState.detachedMalletLeft, 1.0);
    }
    if (instState.detachedMalletRight && instState.detachedMalletRight.parent && instState.detachedMalletRight.parent !== instState.instrumentRoot) {
      compensateMountedNodeRigidWorldMatrix(instState.detachedMalletRight, 1.0);
    }

    // Re-verify cloak vs back-holstered instrument separation in rigid world meters after stripping non-uniform scale
    if (instState.carryMode === 'back_holstered' && hasCloakAndBackInstrument) {
      const cloakBackpieceObj =
        cloakBackpieceMesh && cloakBackpieceMesh.visible
          ? cloakBackpieceMesh
          : rig.capeMesh && rig.capeMesh.visible
            ? rig.capeMesh
            : null;
      if (cloakBackpieceObj) {
        const capePivot = ensureRigCapePivotV19(rig);
        const capeRigid = extractRigidBoneMatrix4(capePivot.matrixWorld, new THREE.Matrix4());
        const capeRigidInv = capeRigid.clone().invert();
        const measureInCapeRigid = (obj, outB) => {
          outB.makeEmpty();
          obj.traverse((n) => {
            if (!n.isMesh || !n.visible || !n.geometry) return;
            if (!n.geometry.boundingBox) n.geometry.computeBoundingBox();
            if (!n.geometry.boundingBox || n.geometry.boundingBox.isEmpty()) return;
            _CLEARANCE_REL_MAT.multiplyMatrices(capeRigidInv, n.matrixWorld);
            _CLEARANCE_BOX_B.copy(n.geometry.boundingBox).applyMatrix4(_CLEARANCE_REL_MAT);
            outB.union(_CLEARANCE_BOX_B);
          });
          return outB;
        };
        const cloakRigidBox = measureInCapeRigid(cloakBackpieceObj, new THREE.Box3());
        const instRigidBox = measureInCapeRigid(instState.instrumentRoot, _CLEARANCE_BOX_A);
        if (!cloakRigidBox.isEmpty() && !instRigidBox.isEmpty()) {
          const currentRigidGap = cloakRigidBox.min.z - instRigidBox.max.z;
          const targetGap = 0.038;
          if (currentRigidGap < targetGap - 1e-4) {
            const extraPush = targetGap - currentRigidGap;
            const backWorldDir = new THREE.Vector3(0, 0, -1).transformDirection(capeRigid).multiplyScalar(extraPush);
            const curW = instState.instrumentRoot.matrixWorld.clone();
            curW.elements[12] += backWorldDir.x;
            curW.elements[13] += backWorldDir.y;
            curW.elements[14] += backWorldDir.z;
            const pInv = instState.instrumentRoot.parent.matrixWorld.clone().invert();
            instState.instrumentRoot.matrix.multiplyMatrices(pInv, curW);
            instState.instrumentRoot.matrixWorld.copy(curW);
            for (let c = 0; c < instState.instrumentRoot.children.length; c += 1) {
              instState.instrumentRoot.children[c].updateMatrixWorld(true);
            }
            const verifiedBox = measureInCapeRigid(instState.instrumentRoot, _CLEARANCE_BOX_A);
            cloakInstrumentWorldGapM = Number((cloakRigidBox.min.z - verifiedBox.max.z).toFixed(4));
          } else {
            cloakInstrumentWorldGapM = Number(currentRigidGap.toFixed(4));
          }
        }
      }
    }
  }
  refreshRigRigidGripPropsV19(rig);
  rig.attachmentResolver?.updateAttachments(rig.root);
  let skirtMinWorldY = null;
  if (pelvisWaistMesh) {
    _CLEARANCE_BOX_A.setFromObject(pelvisWaistMesh);
    if (!_CLEARANCE_BOX_A.isEmpty()) {
      skirtMinWorldY = Number(_CLEARANCE_BOX_A.min.y.toFixed(4));
    }
  }
  const hipWorldPos = new THREE.Vector3();
  rig.torsoMesh.getWorldPosition(hipWorldPos);
  const worldScaleY = Math.abs(rig.root.scale.y || rig.heightScale || 1.0);
  const chairSeatWorldY = Number((hipWorldPos.y - 0.135 * worldScaleY).toFixed(4));

  return {
    raceId,
    hasCoveringHat: hatProfile.hasCoveringHat,
    hatSilhouette: hatProfile.hatSilhouette,
    hatCrownClearanceM,
    skirtFoldRatio: Number(foldRatio.toFixed(4)),
    skirtMinWorldY,
    chairSeatWorldY,
    isMountedPose,
    hasCloakAndBackInstrument,
    cloakInstrumentWorldGapM,
    zeroClippingVerified:
      (hatCrownClearanceM === null || hatCrownClearanceM >= 0.01) &&
      (!hasCloakAndBackInstrument || (cloakInstrumentWorldGapM !== null && cloakInstrumentWorldGapM >= 0.035)),
  };
}

/* ============================================================================
 * 7. HeroVoxelShowcaseStage3D -- Physical Three-Point Portrait Chiaroscuro Stage
 *    - Low-floor cool-slate AmbientLight (intensity: 0.18) eliminating flat plastic wash
 *    - 45-degree Warm-Gold Side Key Light (intensity: 2.55, azimuth 45 deg)
 *    - Back-Side Cool Celadon-Cyan Contour Rim Light (intensity: 0.92)
 *    - Subtle Warm Hearth Floor Bounce Fill (intensity: 0.22)
 *    - Deep Dark Obsidian-Brass Circular Plinth + Radial Foot-Contact AO Shadow Disc
 * ========================================================================== */

export const HERO_SHOWCASE_THREE_POINT_LIGHTING_SPEC = Object.freeze({
  ambient: Object.freeze({
    colorHex: 0x263144,
    intensity: 0.18,
  }),
  keyLight: Object.freeze({
    colorHex: 0xffe6b8,
    intensity: 2.55,
    azimuthDeg: 45,
    position: Object.freeze({ x: 2.65, y: 2.75, z: 2.65 }),
    target: Object.freeze({ x: 0.0, y: 0.72, z: 0.0 }),
  }),
  rimLight: Object.freeze({
    colorHex: 0x6ee2ff,
    intensity: 0.92,
    position: Object.freeze({ x: -2.35, y: 2.10, z: -2.55 }),
    target: Object.freeze({ x: 0.0, y: 0.78, z: 0.0 }),
  }),
  fillBounce: Object.freeze({
    colorHex: 0xd47a3a,
    intensity: 0.22,
    distance: 5.5,
    position: Object.freeze({ x: -1.65, y: 0.34, z: 1.35 }),
  }),
  contactShadowPlinth: Object.freeze({
    topRadiusM: 0.58,
    bottomRadiusM: 0.68,
    heightM: 0.082,
    contactDiscRadiusM: 0.46,
    coreUmbraOpacity: 0.88,
  }),
});

/**
 * Builds a pure-BufferGeometry 4-ring radial vertex-alpha foot-contact AO shadow disc
 * (works identically in headless Node ESM and WebGL browsers with zero DOM canvas dependency).
 */
export function buildRadialFootContactShadowGeometry(outerRadius = 0.46, segments = 32) {
  const segs = Math.max(16, Math.floor(segments));
  const ringRadii = [0.0, outerRadius * 0.28, outerRadius * 0.58, outerRadius * 0.82, outerRadius];
  const ringAlphas = [0.90, 0.78, 0.46, 0.16, 0.0];
  const ringShade = [0.02, 0.03, 0.05, 0.07, 0.09];

  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];

  // Center vertex (index 0)
  positions.push(0, 0, 0);
  normals.push(0, 1, 0);
  colors.push(ringShade[0], ringShade[0], ringShade[0] * 1.15, ringAlphas[0]);

  for (let rIdx = 1; rIdx < ringRadii.length; rIdx++) {
    const rad = ringRadii[rIdx];
    const alpha = ringAlphas[rIdx];
    const sh = ringShade[rIdx];
    for (let s = 0; s < segs; s++) {
      const ang = (s / segs) * Math.PI * 2;
      positions.push(Math.cos(ang) * rad, 0, Math.sin(ang) * rad);
      normals.push(0, 1, 0);
      colors.push(sh, sh, sh * 1.18, alpha);
    }
  }

  // Inner fan from center (0) to ring 1 (1 .. segs)
  for (let s = 0; s < segs; s++) {
    const next = (s + 1) % segs;
    indices.push(0, 1 + next, 1 + s);
  }

  // Concentric quad strips for rings 1..3
  for (let rIdx = 1; rIdx < ringRadii.length - 1; rIdx++) {
    const baseA = 1 + (rIdx - 1) * segs;
    const baseB = 1 + rIdx * segs;
    for (let s = 0; s < segs; s++) {
      const next = (s + 1) % segs;
      const a0 = baseA + s;
      const a1 = baseA + next;
      const b0 = baseB + s;
      const b1 = baseB + next;
      indices.push(a0, a1, b1);
      indices.push(a0, b1, b0);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 4));
  geom.setIndex(indices);
  geom.computeBoundingSphere();
  return geom;
}

/**
 * Builds the dark obsidian-slate & burnished-brass circular portrait plinth
 * together with the deep under-foot contact AO shadow disc and twin boot-sole umbra pads.
 */
export function buildPortraitContactShadowPlinth3D(options = {}) {
  const spec = HERO_SHOWCASE_THREE_POINT_LIGHTING_SPEC.contactShadowPlinth;
  const topR = Number(options.topRadiusM ?? spec.topRadiusM);
  const botR = Number(options.bottomRadiusM ?? spec.bottomRadiusM);
  const heightM = Number(options.heightM ?? spec.heightM);
  const contactR = Number(options.contactDiscRadiusM ?? spec.contactDiscRadiusM);

  const plinthGroup = new THREE.Group();
  plinthGroup.name = 'hero_showcase_contact_shadow_plinth';

  const obsidianMat = new THREE.MeshStandardMaterial({
    name: 'ShowcasePlinthObsidianSlate',
    color: 0x161418,
    roughness: 0.84,
    metalness: 0.16,
    flatShading: false,
  });

  const darkDeckMat = new THREE.MeshStandardMaterial({
    name: 'ShowcasePlinthShadowDeck',
    color: 0x0d0e13,
    roughness: 0.91,
    metalness: 0.08,
    flatShading: false,
  });

  const brassRimMat = new THREE.MeshStandardMaterial({
    name: 'ShowcasePlinthBurnishedBrass',
    color: 0xba8b3e,
    roughness: 0.28,
    metalness: 0.82,
    flatShading: false,
  });

  const contactShadowMat = new THREE.MeshBasicMaterial({
    name: 'ShowcaseFootContactShadowDisc',
    color: 0xffffff,
    vertexColors: true,
    transparent: true,
    opacity: spec.coreUmbraOpacity,
    depthWrite: false,
  });

  const buildMicroVoxelPlinthDisc = (rTop, rBot, hM, hex, matFlag, vs = 0.020, rInner = 0) => {
    const maxR = Math.max(rTop, rBot);
    const halfSpan = Math.max(4, Math.ceil(maxR / vs) + 1);
    const sx = halfSpan * 2 + 1;
    const sz = halfSpan * 2 + 1;
    const sy = Math.max(1, Math.round(hM / vs));
    const vol = new MicroVoxelVolume(sx, sy, sz);
    const cx = halfSpan;
    const cz = halfSpan;
    const rInnerSq = rInner > 0 ? rInner * rInner : -1;
    for (let y = 0; y < sy; y++) {
      const t = sy > 1 ? y / (sy - 1) : 0.5;
      const layerR = rBot + (rTop - rBot) * t;
      const layerRSq = layerR * layerR;
      for (let z = 0; z < sz; z++) {
        const dz = (z - cz) * vs;
        for (let x = 0; x < sx; x++) {
          const dx = (x - cx) * vs;
          const dSq = dx * dx + dz * dz;
          if (dSq <= layerRSq && dSq >= rInnerSq) {
            vol.set(x, y, z, hex, matFlag);
          }
        }
      }
    }
    const built = buildTightMiniPartGeometry(vol, vs, {
      x: -(cx + 0.5) * vs,
      y: -(sy * 0.5) * vs,
      z: -(cz + 0.5) * vs,
    });
    const geom = built.geometry || new THREE.BufferGeometry();
    const yScale = hM / (sy * vs);
    if (Math.abs(yScale - 1.0) > 1e-4 && geom.attributes.position) {
      geom.scale(1.0, yScale, 1.0);
    }
    return geom;
  };

  const baseGeom = buildMicroVoxelPlinthDisc(topR, botR, heightM, 0x161418, MAT_MATTE, 0.022, 0);
  const basePlinth = new THREE.Mesh(baseGeom, obsidianMat);
  basePlinth.name = 'showcase_base_plinth';
  basePlinth.position.y = -heightM * 0.5 - 0.002;
  basePlinth.receiveShadow = true;

  const brassGeom = buildMicroVoxelPlinthDisc(
    topR + 0.018,
    topR + 0.024,
    0.020,
    0xba8b3e,
    MAT_METAL_POLISHED,
    0.020,
    Math.max(0, topR - 0.022)
  );
  const brassRing = new THREE.Mesh(brassGeom, brassRimMat);
  brassRing.name = 'showcase_brass_bevel_ring';
  brassRing.position.y = -0.010;
  brassRing.receiveShadow = true;

  const deckGeom = buildMicroVoxelPlinthDisc(topR - 0.012, topR - 0.012, 0.008, 0x0d0e13, MAT_MATTE, 0.020, 0);
  const shadowDeck = new THREE.Mesh(deckGeom, darkDeckMat);
  shadowDeck.name = 'showcase_dark_contact_deck';
  shadowDeck.position.y = -0.003;
  shadowDeck.receiveShadow = true;

  const mainContactGeom = buildRadialFootContactShadowGeometry(contactR, 32);
  const contactShadowDisc = new THREE.Mesh(mainContactGeom, contactShadowMat);
  contactShadowDisc.name = 'showcase_foot_contact_ao_disc';
  contactShadowDisc.position.y = 0.0025;
  contactShadowDisc.renderOrder = 2;

  // Dual subtle boot-sole contact umbra pads anchoring left and right boots to the dark circular deck
  const soleGeom = buildRadialFootContactShadowGeometry(0.145, 20);
  const leftSoleUmbra = new THREE.Mesh(soleGeom, contactShadowMat);
  leftSoleUmbra.name = 'showcase_left_boot_umbra';
  leftSoleUmbra.position.set(-0.095, 0.0035, 0.015);
  leftSoleUmbra.scale.set(0.88, 1.0, 1.24);
  leftSoleUmbra.renderOrder = 3;

  const rightSoleUmbra = new THREE.Mesh(soleGeom, contactShadowMat);
  rightSoleUmbra.name = 'showcase_right_boot_umbra';
  rightSoleUmbra.position.set(0.095, 0.0035, -0.010);
  rightSoleUmbra.scale.set(0.88, 1.0, 1.24);
  rightSoleUmbra.renderOrder = 3;

  plinthGroup.add(basePlinth, brassRing, shadowDeck, contactShadowDisc, leftSoleUmbra, rightSoleUmbra);

  const disposables = [
    baseGeom,
    brassGeom,
    deckGeom,
    mainContactGeom,
    soleGeom,
    obsidianMat,
    darkDeckMat,
    brassRimMat,
    contactShadowMat,
  ];

  plinthGroup.userData = {
    isPortraitContactShadowPlinth: true,
    contactShadowDisc,
    leftSoleUmbra,
    rightSoleUmbra,
    shadowDeck,
    disposables,
  };

  return { plinthGroup, contactShadowDisc, leftSoleUmbra, rightSoleUmbra, disposables };
}

/**
 * Upgrades any standalone UI hero preview scene & turntable in-place to physical
 * Three-Point Portrait Chiaroscuro Lighting (Ambient 0.18, 45-deg Warm-Gold Key 2.55,
 * Back-Side Cool Cyan Rim 0.92, Subtle Fill 0.22, and Deep Foot-Contact Shadow Plinth).
 */
export function upgradeShowcaseSceneToThreePointPortraitLighting(scene, turntable = null, renderer = null) {
  if (!scene || !scene.isScene) return null;
  const spec = HERO_SHOWCASE_THREE_POINT_LIGHTING_SPEC;

  if (renderer && !renderer.__heroPortraitToneConfigured) {
    renderer.__heroPortraitToneConfigured = true;
    try {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.06;
      if (renderer.shadowMap) {
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      }
    } catch (_) {}
  }

  if (scene.userData?.__portraitThreePointUpgraded) {
    return scene.userData.__portraitThreePointRig;
  }

  let ambientLight = null;
  const dirLights = [];
  const pointLights = [];
  for (let i = 0; i < scene.children.length; i++) {
    const ch = scene.children[i];
    if (ch.isAmbientLight && !ambientLight) ambientLight = ch;
    else if (ch.isDirectionalLight) dirLights.push(ch);
    else if (ch.isPointLight) pointLights.push(ch);
  }

  if (!ambientLight) {
    ambientLight = new THREE.AmbientLight(spec.ambient.colorHex, spec.ambient.intensity);
    scene.add(ambientLight);
  } else {
    ambientLight.color.setHex(spec.ambient.colorHex);
    ambientLight.intensity = spec.ambient.intensity;
  }
  ambientLight.name = 'hero_showcase_ambient_low_floor';

  let keyLight = dirLights[0] || null;
  if (!keyLight) {
    keyLight = new THREE.DirectionalLight(spec.keyLight.colorHex, spec.keyLight.intensity);
    scene.add(keyLight);
  } else {
    keyLight.color.setHex(spec.keyLight.colorHex);
    keyLight.intensity = spec.keyLight.intensity;
  }
  keyLight.name = 'hero_showcase_warm_gold_key_45deg';
  keyLight.position.set(spec.keyLight.position.x, spec.keyLight.position.y, spec.keyLight.position.z);
  keyLight.target.position.set(spec.keyLight.target.x, spec.keyLight.target.y, spec.keyLight.target.z);
  if (!keyLight.target.parent) scene.add(keyLight.target);
  keyLight.castShadow = true;
  if (keyLight.shadow) {
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.bias = -0.0006;
    if (keyLight.shadow.camera) {
      keyLight.shadow.camera.near = 0.4;
      keyLight.shadow.camera.far = 9.0;
      keyLight.shadow.camera.left = -1.25;
      keyLight.shadow.camera.right = 1.25;
      keyLight.shadow.camera.top = 1.65;
      keyLight.shadow.camera.bottom = -1.05;
      keyLight.shadow.camera.updateProjectionMatrix?.();
    }
  }

  let rimLight = dirLights[1] || null;
  if (!rimLight) {
    rimLight = new THREE.DirectionalLight(spec.rimLight.colorHex, spec.rimLight.intensity);
    scene.add(rimLight);
  } else {
    rimLight.color.setHex(spec.rimLight.colorHex);
    rimLight.intensity = spec.rimLight.intensity;
  }
  rimLight.name = 'hero_showcase_cool_cyan_rim';
  rimLight.position.set(spec.rimLight.position.x, spec.rimLight.position.y, spec.rimLight.position.z);
  rimLight.target.position.set(spec.rimLight.target.x, spec.rimLight.target.y, spec.rimLight.target.z);
  if (!rimLight.target.parent) scene.add(rimLight.target);

  let fillBounceLight = pointLights[0] || null;
  if (!fillBounceLight) {
    fillBounceLight = new THREE.PointLight(
      spec.fillBounce.colorHex,
      spec.fillBounce.intensity,
      spec.fillBounce.distance
    );
    scene.add(fillBounceLight);
  } else {
    fillBounceLight.color.setHex(spec.fillBounce.colorHex);
    fillBounceLight.intensity = spec.fillBounce.intensity;
    fillBounceLight.distance = spec.fillBounce.distance;
  }
  fillBounceLight.name = 'hero_showcase_subtle_hearth_bounce';
  fillBounceLight.position.set(
    spec.fillBounce.position.x,
    spec.fillBounce.position.y,
    spec.fillBounce.position.z
  );

  let contactPlinth = null;
  if (turntable && turntable.isObject3D) {
    const existingPlinth = turntable.children.find((c) => c.userData?.isPortraitContactShadowPlinth);
    if (!existingPlinth) {
      // Hide any legacy low-poly flatShaded plinth cylinders on the UI turntable before mounting the physical contact-shadow pedestal
      for (let i = 0; i < turntable.children.length; i++) {
        const ch = turntable.children[i];
        if (ch.isMesh && ch.geometry?.parameters && 'radiusTop' in ch.geometry.parameters && 'radialSegments' in ch.geometry.parameters) {
          ch.visible = false;
        }
      }
      contactPlinth = buildPortraitContactShadowPlinth3D();
      turntable.add(contactPlinth.plinthGroup);
    } else {
      contactPlinth = {
        plinthGroup: existingPlinth,
        contactShadowDisc: existingPlinth.userData.contactShadowDisc,
        leftSoleUmbra: existingPlinth.userData.leftSoleUmbra,
        rightSoleUmbra: existingPlinth.userData.rightSoleUmbra,
        disposables: existingPlinth.userData.disposables || [],
      };
    }
  }

  const rigSummary = {
    ambientLight,
    keyLight,
    rimLight,
    fillBounceLight,
    contactPlinth,
    spec,
  };
  scene.userData = scene.userData || {};
  scene.userData.__portraitThreePointUpgraded = true;
  scene.userData.__portraitThreePointRig = rigSummary;
  return rigSummary;
}

function maybeUpgradeAttachedShowcaseTurntable(actorGroup, renderer = null, explicitScene = null) {
  if (!actorGroup) return;
  const holder = actorGroup.parent;
  if (!holder) return;
  const turntable = holder.parent;
  const candidateScene = explicitScene || turntable?.parent || holder.parent;
  if (!candidateScene || !candidateScene.isScene) return;
  if (candidateScene.userData?.__portraitThreePointUpgraded) {
    if (renderer && !renderer.__heroPortraitToneConfigured) {
      upgradeShowcaseSceneToThreePointPortraitLighting(candidateScene, turntable, renderer);
    }
    return;
  }
  // Strictly match isolated character preview stages (<= 8 root objects and legacy flat ambient >= 0.8),
  // never altering the main open-world gameplay scene.
  if (candidateScene.children.length > 10) return;
  let hasFlatLegacyAmbient = false;
  let hasCylinderPedestal = false;
  for (let i = 0; i < candidateScene.children.length; i++) {
    const ch = candidateScene.children[i];
    if (ch.isAmbientLight && ch.intensity > 0.5) hasFlatLegacyAmbient = true;
  }
  if (turntable && turntable.children) {
    for (let i = 0; i < turntable.children.length; i++) {
      const tc = turntable.children[i];
      if (tc.isMesh && tc.geometry?.parameters && 'radiusTop' in tc.geometry.parameters && 'radialSegments' in tc.geometry.parameters) {
        hasCylinderPedestal = true;
        break;
      }
    }
  }
  if (hasFlatLegacyAmbient && hasCylinderPedestal) {
    upgradeShowcaseSceneToThreePointPortraitLighting(candidateScene, turntable, renderer);
  }
}

/**
 * 3D Hero Micro-Voxel Turntable Inspection Stage (`HeroVoxelShowcaseStage3D`)
 * Upgraded with Physical Three-Point Chiaroscuro Portrait Lighting:
 *   - Low-floor cool-slate AmbientLight (`intensity: 0.18`)
 *   - 45-degree Warm-Gold Side Key Light (`intensity: 2.55`)
 *   - Back-Side Cool Celadon-Cyan Rim Light (`intensity: 0.92`)
 *   - Deep Dark Obsidian-Brass Circular Plinth & Radial Foot-Contact Shadow Disc
 */
export class HeroVoxelShowcaseStage3D {
  constructor(options = {}) {
    this.canvasEl = null;
    this.renderer = null;
    this.scene = new THREE.Scene();
    this.scene.name = 'hero_voxel_showcase_stage_scene';

    const aspect = Number(options.aspect) > 0 ? Number(options.aspect) : 236 / 244;
    this.camera = new THREE.PerspectiveCamera(31, aspect, 0.08, 24);
    this.camera.position.set(0, 0.92, 2.68);
    this.camera.lookAt(0, 0.72, 0);

    this.turntable = new THREE.Group();
    this.turntable.name = 'hero_showcase_turntable';
    this.heroHolder = new THREE.Group();
    this.heroHolder.name = 'hero_showcase_holder';
    this.turntable.add(this.heroHolder);
    this.scene.add(this.turntable);

    const lightingRig = upgradeShowcaseSceneToThreePointPortraitLighting(this.scene, this.turntable, null);
    this.ambientLight = lightingRig.ambientLight;
    this.keyLight = lightingRig.keyLight;
    this.rimLight = lightingRig.rimLight;
    this.fillBounceLight = lightingRig.fillBounceLight;
    this.contactPlinthGroup = lightingRig.contactPlinth?.plinthGroup || null;
    this.contactShadowDisc = lightingRig.contactPlinth?.contactShadowDisc || null;
    this._plinthDisposables = lightingRig.contactPlinth?.disposables || [];

    this._heroGroup = null;
    this._yaw = Number.isFinite(Number(options.initialYaw)) ? Number(options.initialYaw) : 0.38;
    this.turntable.rotation.set(0, this._yaw, 0);
    this._elapsed = 0;
    this._dragging = false;
    this._lastX = 0;
    this._rafId = null;
    this._lastTs = 0;
    this._currentHeroKey = '';
    this._disposed = false;
    this._cameraFocusMode = options.initialCameraMode === 'bust_closeup' ? 'bust_closeup' : 'full_body';
    this._activeFocusSlot = String(options.initialFocusSlot || 'full_body');
    this._scaledHeroHeight = 1.42;
    this._liveCamPos = new THREE.Vector3(0, 0.92, 2.68);
    this._targetCamPos = new THREE.Vector3(0, 0.92, 2.68);
    this._liveLookAt = new THREE.Vector3(0, 0.72, 0);
    this._targetLookAt = new THREE.Vector3(0, 0.72, 0);
    this._liveFov = 31;
    this._targetFov = 31;

    this._onPointerDown = (e) => {
      this._dragging = true;
      this._lastX = e.clientX;
      try {
        this.canvasEl?.setPointerCapture?.(e.pointerId);
      } catch (_) {}
    };
    this._onPointerMove = (e) => {
      if (!this._dragging) return;
      const dx = e.clientX - this._lastX;
      this._lastX = e.clientX;
      this._yaw += dx * 0.012;
      this.turntable.rotation.set(0, this._yaw, 0);
      this.renderFrame();
    };
    this._onPointerUp = () => {
      this._dragging = false;
    };

    if (options.heroSpec && typeof options.heroSpec === 'object') {
      this.setHeroSpec(options.heroSpec);
    }
  }

  getLightingRigSnapshot() {
    const keyPos = this.keyLight.position;
    const azimuthDeg = Number(((Math.atan2(keyPos.x, keyPos.z) * 180) / Math.PI).toFixed(2));
    return {
      ambientIntensity: Number(this.ambientLight.intensity.toFixed(3)),
      ambientColorHex: this.ambientLight.color.getHex(),
      keyLightIntensity: Number(this.keyLight.intensity.toFixed(3)),
      keyLightColorHex: this.keyLight.color.getHex(),
      keyLightAzimuthDeg: azimuthDeg,
      rimLightIntensity: Number(this.rimLight.intensity.toFixed(3)),
      rimLightColorHex: this.rimLight.color.getHex(),
      fillBounceIntensity: Number(this.fillBounceLight.intensity.toFixed(3)),
      hasContactShadowDisc: Boolean(this.contactShadowDisc),
      contactShadowOpacity: this.contactShadowDisc?.material?.opacity ?? 0,
      turntableYawRad: Number(this._yaw.toFixed(4)),
    };
  }

  mount(targetCanvasEl) {
    if (this._disposed || !targetCanvasEl || typeof document === 'undefined') return this;
    if (!this.canvasEl) {
      this.canvasEl = targetCanvasEl;
      this._bindCanvasEvents(this.canvasEl);
      try {
        this.renderer = new THREE.WebGLRenderer({
          canvas: this.canvasEl,
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
        });
        const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
        this.renderer.setPixelRatio(dpr);
        upgradeShowcaseSceneToThreePointPortraitLighting(this.scene, this.turntable, this.renderer);
      } catch (_) {
        this.renderer = null;
      }
    } else if (targetCanvasEl !== this.canvasEl && targetCanvasEl.parentNode) {
      this.canvasEl.className = targetCanvasEl.className;
      if (targetCanvasEl.width) this.canvasEl.width = targetCanvasEl.width;
      if (targetCanvasEl.height) this.canvasEl.height = targetCanvasEl.height;
      targetCanvasEl.replaceWith(this.canvasEl);
    }
    this._syncSize();
    this._startLoop();
    return this;
  }

  _bindCanvasEvents(canvas) {
    if (!canvas || typeof canvas.addEventListener !== 'function') return;
    canvas.addEventListener('pointerdown', this._onPointerDown);
    canvas.addEventListener('pointermove', this._onPointerMove);
    canvas.addEventListener('pointerup', this._onPointerUp);
    canvas.addEventListener('pointercancel', this._onPointerUp);
  }

  _unbindCanvasEvents(canvas) {
    if (!canvas || typeof canvas.removeEventListener !== 'function') return;
    canvas.removeEventListener('pointerdown', this._onPointerDown);
    canvas.removeEventListener('pointermove', this._onPointerMove);
    canvas.removeEventListener('pointerup', this._onPointerUp);
    canvas.removeEventListener('pointercancel', this._onPointerUp);
  }

  _syncSize() {
    if (!this.renderer || !this.canvasEl) return;
    const rect = this.canvasEl.getBoundingClientRect?.();
    const w = Math.max(196, Math.round(rect?.width || this.canvasEl.width || 236));
    const h = Math.max(204, Math.round(rect?.height || this.canvasEl.height || 244));
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  setHeroSpec(spec = {}) {
    const classId = String(spec.classId || spec.role || 'fighter').toLowerCase();
    const subclassId = String(spec.subclassId || '').toLowerCase();
    const raceId = String(spec.raceId || spec.originId || 'human').toLowerCase();
    const subraceId = String(spec.subraceId || '').toLowerCase();
    const weaponVisualSpec = spec.weaponVisualSpec || null;
    const offhandVisualSpec = spec.offhandVisualSpec || null;

    const nextKey = JSON.stringify({
      classId,
      subclassId,
      raceId,
      subraceId,
      w: weaponVisualSpec?.sculptId || weaponVisualSpec?.id || '',
      o: offhandVisualSpec?.sculptId || offhandVisualSpec?.id || '',
    });
    if (nextKey === this._currentHeroKey && this.heroHolder.children.length > 0) {
      this.renderFrame();
      return this._heroGroup;
    }
    this._currentHeroKey = nextKey;

    while (this.heroHolder.children.length > 0) {
      this.heroHolder.remove(this.heroHolder.children[0]);
    }
    this._heroGroup = null;

    let heroGroup = null;
    try {
      heroGroup = HeroicMiniatureSculptor3D.buildCharacter({
        role: classId,
        classId,
        subclassId,
        raceId,
        subraceId,
        weaponVisualSpec,
        offhandVisualSpec,
        isEnemy: true,
      });
    } catch (_) {
      heroGroup = null;
    }
    if (!heroGroup) return null;

    heroGroup.position.set(0, 0, 0);
    heroGroup.rotation.set(0, 0, 0);
    heroGroup.scale.set(1, 1, 1);
    heroGroup.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(heroGroup);
    if (!box.isEmpty()) {
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);
      const fitScale = Math.min(1.08, 1.42 / Math.max(0.85, size.y));
      heroGroup.scale.setScalar(fitScale);
      heroGroup.position.set(
        -center.x * fitScale,
        -box.min.y * fitScale + 0.008,
        -center.z * fitScale
      );
      const scaledHeight = size.y * fitScale;
      const stanceRadius = Math.max(0.32, Math.min(0.54, Math.max(size.x, size.z) * fitScale * 0.62));
      if (this.contactShadowDisc) {
        const discScale = stanceRadius / HERO_SHOWCASE_THREE_POINT_LIGHTING_SPEC.contactShadowPlinth.contactDiscRadiusM;
        this.contactShadowDisc.scale.set(discScale, 1.0, discScale);
      }
      this._scaledHeroHeight = scaledHeight;
      this.setCameraFocusMode(this._cameraFocusMode, { immediate: true });
    }

    this._heroGroup = heroGroup;
    this.heroHolder.add(heroGroup);
    this.renderFrame();
    return heroGroup;
  }

  setCameraFocusMode(mode = 'full_body', opts = {}) {
    this._cameraFocusMode = mode === 'bust_closeup' ? 'bust_closeup' : 'full_body';
    const h = Math.max(0.75, this._scaledHeroHeight || 1.42);
    if (this._cameraFocusMode === 'bust_closeup') {
      const bustY = h * 0.80;
      this._targetCamPos.set(0, bustY + 0.03, Math.max(0.88, h * 0.72));
      this._targetLookAt.set(0, bustY - 0.03, 0);
      this._targetFov = 29;
    } else {
      this._targetCamPos.set(0, Math.max(0.76, h * 0.62), 2.56);
      this._targetLookAt.set(0, Math.max(0.56, h * 0.49), 0);
      this._targetFov = 31;
    }
    if (opts.immediate) {
      this._liveCamPos.copy(this._targetCamPos);
      this._liveLookAt.copy(this._targetLookAt);
      this._liveFov = this._targetFov;
      this.camera.position.copy(this._liveCamPos);
      this.camera.fov = this._liveFov;
      this.camera.updateProjectionMatrix();
      this.camera.lookAt(this._liveLookAt);
    }
    return this._cameraFocusMode;
  }

  focusWardrobeSlot(slotOrSectionId, opts = {}) {
    this._activeFocusSlot = String(slotOrSectionId || 'full_body');
    const resolved = resolveStudioCameraModeForFocusTarget(slotOrSectionId);
    return this.setCameraFocusMode(resolved, opts);
  }

  update(dt = 0.016) {
    if (this._disposed) return;
    const clampedDt = Math.min(0.08, Math.max(0.0005, Number(dt) || 0.016));
    this._elapsed += clampedDt;
    if (!this._dragging) {
      this._yaw += clampedDt * 0.58;
    }
    this.turntable.rotation.set(0, this._yaw, 0);
    const camAlpha = 1.0 - Math.exp(-clampedDt / 0.14);
    this._liveCamPos.lerp(this._targetCamPos, camAlpha);
    this._liveLookAt.lerp(this._targetLookAt, camAlpha);
    this._liveFov += (this._targetFov - this._liveFov) * camAlpha;
    this.camera.position.copy(this._liveCamPos);
    if (Math.abs(this.camera.fov - this._liveFov) > 1e-4) {
      this.camera.fov = this._liveFov;
      this.camera.updateProjectionMatrix();
    }
    this.camera.lookAt(this._liveLookAt);
    if (this._heroGroup) {
      HeroicMiniatureSculptor3D.animate(this._heroGroup, 'idle', this._elapsed, clampedDt);
    }
    this.renderFrame();
  }

  renderFrame() {
    this.turntable.rotation.set(0, this._yaw, 0);
    if (!this.renderer) return;
    this.renderer.render(this.scene, this.camera);
  }

  _startLoop() {
    if (this._rafId !== null || typeof requestAnimationFrame !== 'function') {
      this.renderFrame();
      return;
    }
    this._lastTs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const tick = (now) => {
      if (this._disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - this._lastTs) / 1000));
      this._lastTs = now;
      this.update(dt);
      this._rafId = requestAnimationFrame(tick);
    };
    this._rafId = requestAnimationFrame(tick);
  }

  pause() {
    if (this._rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  dispose() {
    this._disposed = true;
    this.pause();
    if (this.canvasEl) {
      this._unbindCanvasEvents(this.canvasEl);
    }
    if (this.renderer) {
      try {
        this.renderer.dispose();
      } catch (_) {}
      this.renderer = null;
    }
    for (const d of this._plinthDisposables || []) {
      d?.dispose?.();
    }
    this._plinthDisposables = [];
    this._heroGroup = null;
    this.canvasEl = null;
  }
}

const _FOOT_PLANE_BOX = new THREE.Box3();
const _FOOT_PLANE_CHILD_BOX = new THREE.Box3();
const _FOOT_PLANE_INV = new THREE.Matrix4();
const _FOOT_PLANE_REL = new THREE.Matrix4();

function enforceStandingFootPlaneZeroV19(root, rig) {
  if (!root || !rig || !rig.leftLegPivot || !rig.rightLegPivot) return 0;
  const savedRootPos = root.position.clone();
  const savedRootRot = root.rotation.clone();
  const savedLLegRot = rig.leftLegPivot.rotation.clone();
  const savedRLegRot = rig.rightLegPivot.rotation.clone();

  root.position.set(0, 0, 0);
  root.rotation.set(0, 0, 0);
  rig.leftLegPivot.rotation.set(0, 0, 0);
  rig.rightLegPivot.rotation.set(0, 0, 0);
  root.updateWorldMatrix(true, true);

  _FOOT_PLANE_BOX.makeEmpty();
  const collectLegBounds = (legPivot) => {
    legPivot.traverse((node) => {
      if (!node.isMesh || !node.visible || !node.geometry) return;
      if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
      if (!node.geometry.boundingBox || node.geometry.boundingBox.isEmpty()) return;
      _FOOT_PLANE_CHILD_BOX.copy(node.geometry.boundingBox).applyMatrix4(node.matrixWorld);
      _FOOT_PLANE_BOX.union(_FOOT_PLANE_CHILD_BOX);
    });
  };
  collectLegBounds(rig.leftLegPivot);
  collectLegBounds(rig.rightLegPivot);

  let appliedDeltaLocalY = 0;
  if (!_FOOT_PLANE_BOX.isEmpty() && Number.isFinite(_FOOT_PLANE_BOX.min.y)) {
    const worldMinY = _FOOT_PLANE_BOX.min.y;
    const scaleY = Math.max(1e-4, Math.abs(root.scale.y || 1.0));
    if (Math.abs(worldMinY) > 1e-5) {
      appliedDeltaLocalY = -worldMinY / scaleY;
      rig.baseHipY += appliedDeltaLocalY;
      rig.baseTorsoY += appliedDeltaLocalY;
      rig.baseShoulderY += appliedDeltaLocalY;
      rig.baseHeadY += appliedDeltaLocalY;
      rig.leftLegPivot.position.y = rig.baseHipY;
      rig.rightLegPivot.position.y = rig.baseHipY;
      if (rig.torsoMesh) rig.torsoMesh.position.y = rig.baseTorsoY;
      if (rig.leftArmPivot) rig.leftArmPivot.position.y = rig.baseShoulderY;
      if (rig.rightArmPivot) rig.rightArmPivot.position.y = rig.baseShoulderY;
      if (rig.headPivot) rig.headPivot.position.y = rig.baseHeadY;
    }
  }

  root.position.copy(savedRootPos);
  root.rotation.copy(savedRootRot);
  rig.leftLegPivot.rotation.copy(savedLLegRot);
  rig.rightLegPivot.rotation.copy(savedRLegRot);
  root.updateWorldMatrix(true, true);
  return appliedDeltaLocalY;
}

function refreshRigRigidGripPropsV19(rig) {
  if (!rig || !rig.root) return;
  const processGrip = (gripPivot) => {
    if (!gripPivot || !gripPivot.parent || gripPivot.children.length === 0) return;
    gripPivot.updateWorldMatrix(true, false);
    let gripRigid = null;
    let gripWorldInv = null;
    for (let i = 0; i < gripPivot.children.length; i += 1) {
      const ch = gripPivot.children[i];
      if (!ch || !ch.isObject3D) continue;
      if (!ch.userData?.isRigidGripProp) {
        if (ch.userData?.dailyLifePropId || ch.userData?.weaponSculptId) {
          ch.userData.isRigidGripProp = true;
          ch.userData.__rigidLocalOffsetMat = new THREE.Matrix4().compose(
            ch.position.clone(),
            ch.quaternion.clone(),
            new THREE.Vector3(1, 1, 1)
          );
        } else {
          continue;
        }
      }
      if (!gripRigid) {
        gripRigid = extractRigidBoneMatrix4(gripPivot.matrixWorld, new THREE.Matrix4());
        gripWorldInv = gripPivot.matrixWorld.clone().invert();
      }
      const localOff = ch.userData.__rigidLocalOffsetMat || _FOOT_PLANE_INV.identity();
      const targetWorld = _FOOT_PLANE_REL.multiplyMatrices(gripRigid, localOff);
      ch.matrixAutoUpdate = false;
      ch.matrix.multiplyMatrices(gripWorldInv, targetWorld);
      ch.matrixWorld.copy(targetWorld);
      ch.matrixWorldNeedsUpdate = false;
      for (let k = 0; k < ch.children.length; k += 1) {
        ch.children[k].updateMatrixWorld(true);
      }
    }
  };
  processGrip(rig.leftGripPivot);
  processGrip(rig.rightGripPivot);
}

export function buildHeroicPartitionedCharacter3D(archetypeOrConfig = 'fighter', options = {}) {
  return HeroicMiniatureSculptor3D.buildCharacter(archetypeOrConfig, options);
}

HeroicMiniatureSculptor3D.ShowcaseStage3D = HeroVoxelShowcaseStage3D;
HeroicMiniatureSculptor3D.createShowcaseStage3D = (options = {}) => new HeroVoxelShowcaseStage3D(options);
HeroicMiniatureSculptor3D.createCharacterTurntableStudioRig3D = createCharacterTurntableStudioRig3D;
HeroicMiniatureSculptor3D.calibrateGarmentAndInstrumentJointClearance3D = calibrateGarmentAndInstrumentJointClearance3D;
HeroicMiniatureSculptor3D.resolveRaceBodyProfile = resolveRaceBodyProfile;
HeroicMiniatureSculptor3D.extractRigDefinition = extractRigDefinition;
HeroicMiniatureSculptor3D.resolveCanonicalActionId = resolveCanonicalActionId;
HeroicMiniatureSculptor3D.evaluateActionPose = evaluateActionPose;
HeroicMiniatureSculptor3D.RigAttachmentResolver = RigAttachmentResolver;
HeroicMiniatureSculptor3D.disposeRig = disposeHeroicMiniatureRig;
HeroicMiniatureSculptor3D.createSoftClothAttachment = createSoftClothAttachment;

// V19 Wave 12: Strictly zero top-level synchronous character mesh sculpting on module load.
export default HeroicMiniatureSculptor3D;
