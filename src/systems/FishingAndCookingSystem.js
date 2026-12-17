/**
 * FishingAndCookingSystem.js (V11 Four-Season & Farm-to-Table Grand Banquet Edition)
 *
 * JRPG-Grade 3D Interactive Fishing Minigame, 16 Continental Fishing Docks,
 * 44 Four-Season x Weather x Day/Night x Dungeon-Labyrinth Aquatic Encyclopedia
 * (with Crown Size Records, Golden Fish Shoal Frenzy, Ice-Fishing, Perfect Combo x2,
 *  Double-Catch & Sunken Labyrinth/Seed/Rune Treasures),
 * 48 Farm/Husbandry-Integrated Culinary Ingredients (with Alias Auto-Normalization),
 * 56 Three-Technique Fantasy & Anime-Inspired Recipes (Hearth Stew / Charcoal Grill / Stone-Oven Bake),
 * Chef Mastery Lv.1~Lv.10 Progression, 3-Course Grand Banquet (Round-Table Culinary Symphony),
 * 8-Companion Campfire Table Affinity & Link-Crit Synergy, Guild Commissions,
 * High-Density 0.045m Micro-Voxel 3D Prop Builders, and Full V10/V11 Save Compatibility.
 *
 * Strict Constraints:
 * - Zero Unicode Emoji characters anywhere in code, strings, or comments.
 * - Depends ONLY on 'three' and '../engine/VoxelMesherAndShaders.js'.
 */

import * as THREE from 'three';
import { parseIdentityId } from '../core/IdentityIds.js';
import { activeMealTemperature, startMealTemperature } from '../domain/dining/ThermalStatus.js';
import { isMealId } from '../domain/dining/MealBinding.js';
import { servingFact, validServingReceipt } from '../domain/dining/MealEffects.js';
import { projectMealEffects } from '../domain/dining/MealProjection.js';
import { commitServing, recordServing, servingKey, validServingCommand } from '../domain/dining/ServingTransfer.js';
import { professionCatalog } from '../domain/professions/ProfessionCatalog.js';
import {
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
  MicroVoxelVolume,
  buildVoxelMeshGroup,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
  createWaterfallAndRiverMaterial,
  registerAnimatedShaderMaterial,
} from '../engine/VoxelMesherAndShaders.js';
import { MacroWorldGraph } from '../world/MacroWorldGraph.js';
import { resolveTerm, t } from '../i18n/index.js';
import { pack as C7_SEASONAL_CROPS_ORCHARDS_FISH_PACK } from '../content/packs/flora/seasonal_crops_orchards_fish/index.js';
import { pack as C7_TAVERN_FEASTS_BREWING_CRAFTS_PACK } from '../content/packs/culinary_tableware/tavern_feasts_brewing_crafts/index.js';

const TERM_VEINSILVER = resolveTerm('material.veinsilver') || '青纹银';
const TERM_BETTA_ELM = resolveTerm('npc.betta_elm') || '贝妲';
const TERM_SOUTH_QUAY = resolveTerm('guild.south_quay') || '南码头商会';
const TERM_UNDERLAND_COOKING = resolveTerm('system.underland_cooking') || '地下料理';
const TERM_COINCLAM = resolveTerm('fauna.coinclam') || '铜钱蚌';
const TERM_REEDHORN = resolveTerm('mount.reedhorn') || '苇角鹿';
const TERM_DEEPWELL = resolveTerm('landmark.deepwell') || '深井';
const TERM_FOUR_REALMS = resolveTerm('region.four_realms') || '四国';
const TERM_DAWNCREST = resolveTerm('city.dawncrest') || '晨辉城';

export const FISHING_COOKING_VOXEL_SIZE = 0.045;
export const COOKING_UTENSIL_VOXEL_SIZE = 0.026;
export const COOKED_DISH_VOXEL_SIZE = 0.020;

export const FISHING_STATES = Object.freeze({
  IDLE: 'IDLE',
  CASTING: 'CASTING',
  WAITING_BITE: 'WAITING_BITE',
  HOOKED_MINIGAME: 'HOOKED_MINIGAME',
  CAUGHT: 'CAUGHT',
  ESCAPED: 'ESCAPED',
});

/* ============================================================================
 * Deterministic & Utility Helpers
 * ========================================================================== */

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function round1(v) {
  return Math.round(v * 10) / 10;
}

function makeRng(seedInput) {
  if (typeof seedInput === 'function') return seedInput;
  if (seedInput === undefined || seedInput === null) return () => Math.random();
  let s = 2166136261 >>> 0;
  const str = String(seedInput);
  for (let i = 0; i < str.length; i++) {
    s ^= str.charCodeAt(i);
    s = Math.imul(s, 16777619) >>> 0;
  }
  if (s === 0) s = 0x9e3779b9;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ============================================================================
 * 1. 0.045m Micro-Voxel 3D Regional Fishing Pier & Angler Hut Archetypes
 *    + Outdoor Stone-Kiln Cookhouse Pavilion Builders:
 *    - FishingPierArchetypeBase
 *      1) RiverGorgeTimberAnglerPier
 *      2) CoastalStoneJettyBeacon
 *      3) SylvanLotusWaterPavilion
 *      4) HighlandFrostAnglerCabin
 *    - buildFishingDock3DMesh(sharedMats, spotOrArchetype)
 *    - buildOutdoorCookhousePavilion3D(sharedMats, options)
 *    - buildCookingCauldron3DMesh(sharedMats, utensilId, options)
 * ========================================================================== */

const _DOCK_VOLUME_CACHE = {
  protosByArchetype: new Map(),
  skiffProto: null,
  lotusPadProtos: null,
  rippleWaterMat: null,
};
const _CAULDRON_VOLUME_CACHE = { proto: null, pavilionProto: null };

export const FISHING_PIER_ARCHETYPE_IDS = Object.freeze({
  RIVER_GORGE: 'RiverGorgeTimberAnglerPier',
  COASTAL_STONE: 'CoastalStoneJettyBeacon',
  SYLVAN_LOTUS: 'SylvanLotusWaterPavilion',
  HIGHLAND_FROST: 'HighlandFrostAnglerCabin',
  OCEAN_DEEPWATER: 'OceanDeepwaterSchoonerPier',
  VOLCANIC_HOTSPRING: 'VolcanicHotSpringSulfurPoolDock',
  PLATEAU_CANTILEVER: 'PlateauCanyonCantileverDeck',
});

function resolveVoxelMaterials(sharedMats = {}) {
  return {
    pbrMaterial: sharedMats.pbrMaterial || sharedMats.voxelPbr || createVoxelPBRMaterial(),
    emissiveMaterial:
      sharedMats.emissiveMaterial || sharedMats.voxelEmissive || createVoxelEmissiveMaterial(),
  };
}


function _pushSteppedQuad(positions, normals, uvs, indices, v0, v1, v2, v3, nx, ny, nz) {
  const base = positions.length / 3;
  positions.push(
    v0[0], v0[1], v0[2],
    v1[0], v1[1], v1[2],
    v2[0], v2[1], v2[2],
    v3[0], v3[1], v3[2]
  );
  for (let k = 0; k < 4; k++) normals.push(nx, ny, nz);
  uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
  indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
}

function _appendAxisAlignedBoxToArrays(positions, normals, uvs, indices, x0, y0, z0, x1, y1, z1) {
  _pushSteppedQuad(positions, normals, uvs, indices, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 0, 1, 0);
  _pushSteppedQuad(positions, normals, uvs, indices, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], 0, -1, 0);
  _pushSteppedQuad(positions, normals, uvs, indices, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], 0, 0, 1);
  _pushSteppedQuad(positions, normals, uvs, indices, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], 0, 0, -1);
  _pushSteppedQuad(positions, normals, uvs, indices, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], 1, 0, 0);
  _pushSteppedQuad(positions, normals, uvs, indices, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], -1, 0, 0);
}

function _finalizeSteppedBufferGeometry(positions, normals, uvs, indices) {
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeBoundingSphere();
  return geom;
}

function _createSteppedVoxelBoxBufferGeometry(wx = 0.05, wy = 0.05, wz = 0.05) {
  const hx = Math.max(0.002, Number(wx) * 0.5);
  const hy = Math.max(0.002, Number(wy) * 0.5);
  const hz = Math.max(0.002, Number(wz) * 0.5);
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];
  _appendAxisAlignedBoxToArrays(positions, normals, uvs, indices, -hx, -hy, -hz, hx, hy, hz);
  return _finalizeSteppedBufferGeometry(positions, normals, uvs, indices);
}

function _createSteppedVoxelHorizontalRingOrDiscGeometry(innerR = 0, outerR = 0.5, thicknessY = 0.008, gridCells = 18) {
  const rOut = Math.max(0.02, Number(outerR));
  const rIn = Math.max(0, Math.min(rOut - 0.01, Number(innerR)));
  const cells = Math.max(8, Math.min(28, Math.floor(gridCells)));
  const step = (rOut * 2) / cells;
  const hy = Math.max(0.002, Number(thicknessY) * 0.5);
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];
  for (let ix = 0; ix < cells; ix++) {
    const cx = -rOut + (ix + 0.5) * step;
    for (let iz = 0; iz < cells; iz++) {
      const cz = -rOut + (iz + 0.5) * step;
      const d = Math.hypot(cx, cz);
      if (d <= rOut && d >= rIn) {
        _appendAxisAlignedBoxToArrays(
          positions, normals, uvs, indices,
          cx - step * 0.5, -hy, cz - step * 0.5,
          cx + step * 0.5, hy, cz + step * 0.5
        );
      }
    }
  }
  if (positions.length === 0) {
    _appendAxisAlignedBoxToArrays(positions, normals, uvs, indices, -rOut, -hy, -rOut, rOut, hy, rOut);
  }
  return _finalizeSteppedBufferGeometry(positions, normals, uvs, indices);
}

function _createSteppedVoxelRopeCurveGeometry(curvePoints = [], halfThick = 0.018, steps = 14) {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];
  const curve = new THREE.CatmullRomCurve3(curvePoints);
  const pts = curve.getPoints(steps);
  for (let i = 0; i < pts.length; i++) {
    const pt = pts[i];
    _appendAxisAlignedBoxToArrays(
      positions, normals, uvs, indices,
      pt.x - halfThick, pt.y - halfThick, pt.z - halfThick,
      pt.x + halfThick, pt.y + halfThick, pt.z + halfThick
    );
  }
  return _finalizeSteppedBufferGeometry(positions, normals, uvs, indices);
}

function cloneCachedVoxelGroup(protoGroup) {
  const group = new THREE.Group();
  group.name = protoGroup.name || '';
  group.position.copy(protoGroup.position);
  group.rotation.copy(protoGroup.rotation);
  group.scale.copy(protoGroup.scale);
  for (const child of protoGroup.children) {
    if (child.isMesh) {
      const m = new THREE.Mesh(child.geometry, child.material);
      m.name = child.name;
      m.castShadow = child.castShadow;
      m.receiveShadow = child.receiveShadow;
      m.position.copy(child.position);
      m.rotation.copy(child.rotation);
      m.scale.copy(child.scale);
      m.userData.sharedCachedGeometry = true;
      group.add(m);
    } else if (child.isGroup) {
      group.add(cloneCachedVoxelGroup(child));
    }
  }
  if (protoGroup.userData?.voxelStats) {
    group.userData.voxelStats = { ...protoGroup.userData.voxelStats };
  }
  return group;
}

function _ensureSharedRippleWaterMaterial() {
  if (!_DOCK_VOLUME_CACHE.rippleWaterMat) {
    _DOCK_VOLUME_CACHE.rippleWaterMat = registerAnimatedShaderMaterial(
      createWaterfallAndRiverMaterial({
        deepColor: '#14444d',
        midColor: '#2d7a82',
        shallowColor: '#66c7c9',
        foamColor: '#effbff',
        flowSpeed: 0.75,
        opacity: 0.72,
      })
    );
  }
  return _DOCK_VOLUME_CACHE.rippleWaterMat;
}

function _countGroupGeometryStats(rootObj) {
  let vertices = 0;
  let triangles = 0;
  rootObj.traverse((obj) => {
    if (obj.isMesh && obj.geometry) {
      const pos = obj.geometry.getAttribute('position');
      if (pos) vertices += pos.count;
      const idx = obj.geometry.getIndex();
      if (idx) triangles += Math.floor(idx.count / 3);
      else if (pos) triangles += Math.floor(pos.count / 3);
    }
  });
  return { vertices, triangles };
}

/**
 * Base class for all 4 regional 3D micro-voxel fishing piers & angler shelters.
 * Enforces deep underwater piling / subsea masonry foundations (1.62m~1.71m below deck local y=0)
 * so piers remain 100% grounded with zero floating on any riverbank, coast, spring, or glacial lake.
 */
export class FishingPierArchetypeBase {
  constructor(config = {}) {
    this.archetypeId = config.archetypeId || 'RiverGorgeTimberAnglerPier';
    this.className = config.className || this.constructor.name || 'FishingPierArchetypeBase';
    this.labelZh = config.labelZh || '峡谷原木垂钓栈桥';
    this.voxelSize = config.voxelSize || FISHING_COOKING_VOXEL_SIZE;
    const rawGrid = config.gridSize || { sx: 82, sy: 84, sz: 62 };
    const rawOrigin = config.originVoxel || { ox: 18, oy: 36, oz: 31 };
    const minEmbedVox = Math.ceil(2.25 / this.voxelSize); // >= 50 voxels = -2.25m deep skirt!
    const extraDepthVox = Math.max(0, minEmbedVox - (rawOrigin.oy || 36));
    this.gridSize = {
      sx: rawGrid.sx,
      sy: rawGrid.sy + extraDepthVox,
      sz: rawGrid.sz,
    };
    // oy is the deck walking surface voxel level; 0..oy plunges -2.25m+ into riverbed/seabed/shorebank
    this.originVoxel = {
      ox: rawOrigin.ox,
      oy: (rawOrigin.oy || 36) + extraDepthVox,
      oz: rawOrigin.oz,
    };
    this.waterRippleOffset = config.waterRippleOffset || { x: 3.15, y: -0.36, z: 0.0 };
  }

  get underwaterDepthMeters() {
    return Number((this.originVoxel.oy * this.voxelSize).toFixed(3));
  }

  sculptDeepTimberPilings(vol, coords, deckY, radius = 2.35, opts = {}) {
    const frostMode = Boolean(opts.frostMode);
    const woodDark = opts.woodDark || 0x463222;
    const woodMid = opts.woodMid || 0x5d4129;
    const woodLight = opts.woodLight || 0x6e4e32;
    for (const [px, pz, customTopY] of coords) {
      const topY = typeof customTopY === 'number' ? customTopY : deckY + 2;
      // Submerged riverbed cobble / granite footing collar at base (y = 0..5)
      vol.cylinder(
        px,
        pz,
        0,
        5,
        radius + 1.35,
        radius + 0.55,
        (x, y, z) => {
          const h = ((x * 13 + y * 7 + z * 17) & 3);
          if (frostMode) return h === 0 ? 0x495666 : h === 1 ? 0x5c6b7d : 0x3b4552;
          return h === 0 ? 0x3a4738 : h === 1 ? 0x55524a : 0x45433d;
        },
        MAT_MATTE
      );
      // Full deep underwater shaft up through deck
      vol.cylinder(
        px,
        pz,
        3,
        topY,
        radius,
        radius - 0.18,
        (x, y, z) => {
          if (frostMode && y >= deckY - 10 && y <= deckY - 5) {
            return (x + y + z) % 2 === 0 ? 0xbacbd4 : 0x93a8b5; // Glacial ice waterline collar
          }
          if (!frostMode && y >= deckY - 13 && y <= deckY - 6) {
            return (x + z) % 2 === 0 ? 0x334b31 : 0x425c39; // Submerged moss & algae band
          }
          if (y < deckY - 4) return woodDark;
          return (x + y) % 4 === 0 ? woodMid : woodLight;
        },
        MAT_MATTE
      );
      // Forged iron reinforcement hoop near deck level
      vol.cylinder(px, pz, deckY + 1, deckY + 2, radius + 0.2, radius + 0.2, 0x484f5c, MAT_METAL);
    }
  }

  sculptStandardRodRack(vol, x0, deckTopY, z0, opts = {}) {
    const rackWood = opts.rackWood || 0x593c24;
    const rodTipX = opts.rodTipX || this.gridSize.sx - 3;
    vol.line(x0, deckTopY, z0, x0 + 2, deckTopY + 11, z0 + 2, 0.85, rackWood, MAT_MATTE);
    vol.line(x0 + 4, deckTopY, z0 + 4, x0 + 2, deckTopY + 11, z0 + 2, 0.85, rackWood, MAT_MATTE);
    vol.line(x0 + 9, deckTopY, z0, x0 + 11, deckTopY + 11, z0 + 2, 0.85, rackWood, MAT_MATTE);
    vol.line(x0 + 13, deckTopY, z0 + 4, x0 + 11, deckTopY + 11, z0 + 2, 0.85, rackWood, MAT_MATTE);
    vol.box(x0, deckTopY + 9, z0 + 1, x0 + 13, deckTopY + 10, z0 + 3, rackWood, MAT_MATTE);
    vol.box(x0 - 1, deckTopY + 1, z0, x0 + 14, deckTopY + 2, z0 + 4, 0x462f1d, MAT_MATTE);

    // Two angled rods extending toward +X water
    const rod1Col = opts.rod1Color || 0xc4a25a;
    const rod2Col = opts.rod2Color || 0x4c3626;
    vol.line(
      x0 + 2,
      deckTopY + 2,
      z0 + 1,
      rodTipX,
      deckTopY + 19,
      z0 + 1,
      0.65,
      (x) => (x % 5 === 0 ? 0x8b6b35 : rod1Col),
      MAT_MATTE
    );
    vol.sphere(x0 + 6, deckTopY + 4, z0 + 2, 1.25, 0xc89d3c, MAT_METAL);
    vol.line(rodTipX, deckTopY + 19, z0 + 1, rodTipX, deckTopY + 11, z0 + 1, 0.45, 0xd9e2ec, MAT_MATTE);
    vol.set(rodTipX, deckTopY + 11, z0 + 1, 0xe03131, MAT_EMISSIVE);
    vol.set(rodTipX, deckTopY + 10, z0 + 1, 0xf8f9fa, MAT_MATTE);

    vol.line(
      x0 + 10,
      deckTopY + 2,
      z0 + 3,
      Math.min(this.gridSize.sx - 2, rodTipX + 1),
      deckTopY + 17,
      z0 + 4,
      0.65,
      (x) => (x % 6 === 0 ? 0x9aa8b8 : rod2Col),
      MAT_MATTE
    );
    vol.sphere(x0 + 13, deckTopY + 4, z0 + 3, 1.25, 0xa5b4c7, MAT_METAL);
    vol.set(Math.min(this.gridSize.sx - 2, rodTipX + 1), deckTopY + 13, z0 + 4, 0x66d9e8, MAT_EMISSIVE);
  }

  sculptVolume(_vol) {
    // Implemented by regional subclasses
  }

  attachDynamicProps(_root, _mats) {
    // Optional animated sub-rigs attached per instance
  }

  buildWaterEffectsRig() {
    const vs = this.voxelSize;
    const rippleGroup = new THREE.Group();
    rippleGroup.name = 'fishing_water_ripples';
    rippleGroup.position.set(
      this.waterRippleOffset.x,
      this.waterRippleOffset.y,
      this.waterRippleOffset.z
    );

    const ringRadii = [
      [0.22, 0.28, 0x8be9f5, 0.62],
      [0.44, 0.50, 0x62c8d8, 0.42],
      [0.68, 0.74, 0x668c96, 0.25],
    ];
    const rippleRings = [];
    for (let i = 0; i < ringRadii.length; i++) {
      const [innerR, outerR, hexCol, alpha] = ringRadii[i];
      const geom = _createSteppedVoxelHorizontalRingOrDiscGeometry(innerR, outerR, 0.006, 20);
      const mat = new THREE.MeshBasicMaterial({
        color: hexCol,
        transparent: true,
        opacity: alpha,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const ringMesh = new THREE.Mesh(geom, mat);
      ringMesh.position.y = 0.015 + i * 0.003;
      ringMesh.name = `ripple_ring_${i}`;
      rippleGroup.add(ringMesh);
      rippleRings.push(ringMesh);
    }

    const patchGeom = _createSteppedVoxelHorizontalRingOrDiscGeometry(0, 0.84, 0.006, 20);
    const patchMesh = new THREE.Mesh(patchGeom, _ensureSharedRippleWaterMaterial());
    patchMesh.name = 'ripple_water_disc';
    rippleGroup.add(patchMesh);

    const bobberGroup = new THREE.Group();
    bobberGroup.name = 'fishing_bobber_float';
    const lowerFloat = new THREE.Mesh(
      _createSteppedVoxelBoxBufferGeometry(vs * 1.8, vs * 1.6, vs * 1.8),
      new THREE.MeshBasicMaterial({ color: 0xf4f6f8 })
    );
    const upperFloat = new THREE.Mesh(
      _createSteppedVoxelBoxBufferGeometry(vs * 1.8, vs * 1.8, vs * 1.8),
      new THREE.MeshBasicMaterial({ color: 0xa85543 })
    );
    upperFloat.position.y = vs * 1.6;
    const tipAntenna = new THREE.Mesh(
      _createSteppedVoxelBoxBufferGeometry(vs * 0.6, vs * 2.2, vs * 0.6),
      new THREE.MeshBasicMaterial({ color: 0xffe066 })
    );
    tipAntenna.position.y = vs * 3.2;
    bobberGroup.add(lowerFloat, upperFloat, tipAntenna);
    rippleGroup.add(bobberGroup);

    const goldenShoalGroup = new THREE.Group();
    goldenShoalGroup.name = 'golden_fish_shoal_ring';
    goldenShoalGroup.visible = false;

    const shoalOuterGeom = _createSteppedVoxelHorizontalRingOrDiscGeometry(0.76, 0.86, 0.006, 20);
    const shoalOuterMat = new THREE.MeshBasicMaterial({
      color: 0xffd43b,
      transparent: true,
      opacity: 0.68,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const shoalOuterRing = new THREE.Mesh(shoalOuterGeom, shoalOuterMat);
    shoalOuterRing.position.y = 0.024;
    goldenShoalGroup.add(shoalOuterRing);

    const shoalInnerGeom = _createSteppedVoxelHorizontalRingOrDiscGeometry(0.50, 0.57, 0.006, 20);
    const shoalInnerMat = new THREE.MeshBasicMaterial({
      color: 0xff922b,
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const shoalInnerRing = new THREE.Mesh(shoalInnerGeom, shoalInnerMat);
    shoalInnerRing.position.y = 0.026;
    goldenShoalGroup.add(shoalInnerRing);

    const goldenShoalLeapers = [];
    for (let i = 0; i < 3; i++) {
      const fishPivot = new THREE.Group();
      fishPivot.name = `golden_shoal_leaper_${i}`;
      const bodyMesh = new THREE.Mesh(
        _createSteppedVoxelBoxBufferGeometry(vs * 2.6, vs * 1.1, vs * 0.9),
        new THREE.MeshBasicMaterial({ color: 0xffd43b })
      );
      const tailMesh = new THREE.Mesh(
        _createSteppedVoxelBoxBufferGeometry(vs * 1.1, vs * 1.4, vs * 0.5),
        new THREE.MeshBasicMaterial({ color: 0xff922b })
      );
      tailMesh.position.x = -vs * 1.7;
      fishPivot.add(bodyMesh, tailMesh);
      fishPivot.userData.orbitAngle = (i * Math.PI * 2) / 3;
      goldenShoalGroup.add(fishPivot);
      goldenShoalLeapers.push(fishPivot);
    }
    rippleGroup.add(goldenShoalGroup);

    return {
      rippleGroup,
      rippleRings,
      bobberGroup,
      goldenShoalGroup,
      goldenShoalRings: [shoalOuterRing, shoalInnerRing],
      goldenShoalLeapers,
    };
  }

  buildMesh(sharedMats = {}) {
    const vs = this.voxelSize;
    const mats = resolveVoxelMaterials(sharedMats);
    let cachedProto = _DOCK_VOLUME_CACHE.protosByArchetype.get(this.archetypeId);
    if (!cachedProto) {
      const { sx, sy, sz } = this.gridSize;
      const { ox, oy, oz } = this.originVoxel;
      const vol = new MicroVoxelVolume(sx, sy, sz);
      this.sculptVolume(vol);
      cachedProto = buildVoxelMeshGroup(
        vol,
        vs,
        { x: -ox * vs, y: -oy * vs, z: -oz * vs },
        mats
      );
      // Attach -2.25m deep landward (-X) multi-tone gravel / mossy-stone / tidal-shingle shore transition apron!
      const apronVs = 0.18;
      const aSx = 24; // 4.32m along X (from x = -3.88m shoreward to +0.44m under cabin/steps)
      const aSy = 14; // 2.52m tall (from y = -2.30m up to +0.22m shore threshold)
      const aSz = 28; // 5.04m wide along shoreline Z (-2.52m .. +2.52m)
      const apronVol = new MicroVoxelVolume(aSx, aSy, aSz);
      const idLow = String(this.archetypeId || '').toLowerCase();
      const apronPal = idLow.includes('volcanic')
        ? [0x4c494f, 0x3e3b41, 0x5d595f, 0x333036]
        : idLow.includes('coastal') || idLow.includes('ocean')
          ? [0x948a7a, 0x807769, 0xa39887, 0x6b6d65]
          : idLow.includes('frost')
            ? [0x758087, 0x646e75, 0x8a969e, 0x535c63]
            : idLow.includes('plateau')
              ? [0x8c7864, 0x7a6856, 0x9c8873, 0x665748]
              : [0x666f5b, 0x787469, 0x5a6350, 0x878275];
      for (let az = 1; az < aSz - 1; az++) {
        const nz = (az - (aSz - 1) * 0.5) / (aSz * 0.48);
        for (let ax = 1; ax < aSx - 1; ax++) {
          const nx = (ax - (aSx - 3)) / (aSx - 3); // -1 at shore outer edge -> 0 at pier threshold
          const r = Math.hypot(Math.min(0, nx), nz);
          const theta = Math.atan2(nz, nx);
          const lobe = 0.88 + 0.08 * Math.sin(theta * 3.0 + 0.7) + 0.05 * Math.cos(theta * 5.0);
          if (r > lobe) continue;
          const h = ((ax * 73 + az * 37) >>> 0) & 3;
          const topAy = r < 0.55 ? 12 + (h & 1) : r < 0.82 ? 12 : 11;
          for (let ay = 0; ay <= topAy; ay++) {
            apronVol.set(ax, ay, az, ay >= topAy - 1 ? apronPal[h] : apronPal[3], MAT_MATTE);
          }
        }
      }
      const apronGroup = buildVoxelMeshGroup(
        apronVol,
        apronVs,
        { x: -3.88, y: -2.26, z: -0.5 * aSz * apronVs },
        mats
      );
      apronGroup.name = 'pier_shore_transition_apron';
      cachedProto.add(apronGroup);
      _DOCK_VOLUME_CACHE.protosByArchetype.set(this.archetypeId, cachedProto);
    }

    const root = cloneCachedVoxelGroup(cachedProto);
    root.name = `fishing_dock_3d_${this.archetypeId}`;
    this.attachDynamicProps(root, mats);

    const waterFx = this.buildWaterEffectsRig();
    root.add(waterFx.rippleGroup);

    const meshStats = _countGroupGeometryStats(root);
    root.userData = {
      ...root.userData,
      propType: 'fishing_dock',
      pierArchetypeId: this.archetypeId,
      pierClassName: this.className,
      pierLabelZh: this.labelZh,
      underwaterFoundationDepthM: this.underwaterDepthMeters,
      voxelSize: vs,
      meshStats,
      ...waterFx,
    };
    return root;
  }

  build(sharedMats = {}) {
    return this.buildMesh(sharedMats);
  }

  createMesh(sharedMats = {}) {
    return this.buildMesh(sharedMats);
  }
}

/**
 * 1) RiverGorgeTimberAnglerPier
 *    峡谷原木栈桥 + 斜顶晒网小渔棚 + 鱼篓马灯 + 系泊原木小渔船 (深延水下原木桩基 1.62m)
 */
export class RiverGorgeTimberAnglerPier extends FishingPierArchetypeBase {
  constructor() {
    super({
      archetypeId: FISHING_PIER_ARCHETYPE_IDS.RIVER_GORGE,
      className: 'RiverGorgeTimberAnglerPier',
      labelZh: '峡谷原木晒网渔棚栈桥',
      gridSize: { sx: 84, sy: 84, sz: 64 },
      originVoxel: { ox: 18, oy: 36, oz: 32 },
      waterRippleOffset: { x: 3.18, y: -0.36, z: 0.0 },
    });
  }

  sculptVolume(vol) {
    const deckY = this.originVoxel.oy; // 36 -> 1.62m underwater pilings down to y=0
    // 1. Eight deep oak support pilings with riverbed cobble collars & iron binding hoops
    this.sculptDeepTimberPilings(
      vol,
      [
        [10, 16, deckY + 26], // Rear-left angler shed post
        [10, 47, deckY + 11],
        [32, 16, deckY + 32], // Front-left angler shed post
        [32, 47, deckY + 11],
        [52, 18, deckY + 11],
        [52, 45, deckY + 16], // Mooring bollard for wooden rowboat on +Z flank
        [72, 18, deckY + 16], // Front-left storm horse-lantern post
        [72, 45, deckY + 12],
      ],
      deckY,
      2.35
    );

    // 2. Heavy timber stringer beams, cross joists & landward approach steps
    vol.box(6, deckY - 3, 15, 75, deckY - 1, 19, 0x4d3522, MAT_MATTE);
    vol.box(6, deckY - 3, 44, 75, deckY - 1, 48, 0x4d3522, MAT_MATTE);
    for (const jx of [10, 21, 32, 43, 54, 65, 74]) {
      vol.box(jx - 1, deckY - 2, 14, jx + 1, deckY - 1, 49, 0x583d27, MAT_MATTE);
    }
    // Landward timber steps (x = 1..7)
    vol.box(1, deckY - 5, 21, 4, deckY - 2, 42, 0x65472d, MAT_MATTE);
    vol.box(4, deckY - 3, 20, 7, deckY, 43, 0x725033, MAT_MATTE);

    // Weathered gorge oak deck planks (y = deckY .. deckY+1) with drainage gaps & iron nails
    for (let px = 7; px <= 75; px += 4) {
      const xEnd = Math.min(75, px + 2);
      const zMin = px <= 36 ? 12 : 15;
      const zMax = px <= 36 ? 49 : 47;
      const plankTone = ((px >> 2) & 1) === 0 ? 0x7d5838 : 0x8c6340;
      vol.box(
        px,
        deckY,
        zMin,
        xEnd,
        deckY + 1,
        zMax,
        (x, _y, z) => (((x * 7 + z * 13) & 7) === 0 ? 0x6b4b2f : plankTone),
        MAT_MATTE
      );
      vol.set(px + 1, deckY + 1, 17, 0x515763, MAT_METAL);
      vol.set(px + 1, deckY + 1, 45, 0x515763, MAT_METAL);
    }

    // 3. Slanted-Roof Net-Drying Angler Hut (斜顶晒网小渔棚: x = 9..35, z = 11..30)
    const shedPosts = [
      [10, 13, 25],
      [33, 13, 25],
      [10, 28, 31],
      [33, 28, 31],
    ];
    for (const [sx, sz, sh] of shedPosts) {
      vol.box(sx - 1, deckY + 2, sz - 1, sx + 1, deckY + sh, sz + 1, 0x563a24, MAT_MATTE);
      // Diagonal knee braces
      vol.line(sx, deckY + sh - 5, sz, sx + (sx < 20 ? 4 : -4), deckY + sh, sz, 0.75, 0x68472c, MAT_MATTE);
    }
    // Tie beams & slatted timber windbreak back-wall along z = 13
    vol.box(8, deckY + 25, 12, 35, deckY + 26, 14, 0x5c3e26, MAT_MATTE);
    vol.box(8, deckY + 31, 27, 35, deckY + 32, 29, 0x5c3e26, MAT_MATTE);
    for (let wy = deckY + 4; wy <= deckY + 22; wy += 3) {
      vol.box(11, wy, 13, 32, wy + 1, 13, (wy & 1) ? 0x734f32 : 0x66452b, MAT_MATTE);
    }
    // Sloped cedar shingle lean-to roof pitching from z=30 (high) down to z=10 (low rain eave)
    for (let rz = 10; rz <= 31; rz++) {
      const t = (rz - 10) / 21;
      const ry = Math.round(deckY + 24 + t * 9.5);
      vol.box(
        7,
        ry,
        rz,
        36,
        ry + 1,
        rz,
        (x, _y, z) => {
          if (x === 7 || x === 36) return 0x4a311e;
          return ((x >> 1) + z) % 3 === 0 ? 0x6b472b : 0x825838;
        },
        MAT_MATTE
      );
    }
    // Wooden angler bench & tackle shelf under the shed roof
    vol.box(13, deckY + 2, 15, 29, deckY + 6, 19, 0x6d4b2f, MAT_MATTE);
    vol.box(13, deckY + 15, 14, 30, deckY + 16, 17, 0x614128, MAT_MATTE);
    vol.cylinder(17, 15.5, deckY + 16, deckY + 20, 1.3, 1.2, 0xc97a3e, MAT_MATTE); // Terracotta bait jar
    vol.box(22, deckY + 16, 14, 27, deckY + 19, 16, 0x45505e, MAT_METAL); // Tin tackle box

    // Draped 3D Hemp Fishing Net (晒网) hung across drying pole on shed front/flank (x = 11..32, z = 29..30)
    vol.line(9, deckY + 28, 30, 34, deckY + 28, 30, 0.75, 0x7a5736, MAT_MATTE);
    for (let nx = 12; nx <= 31; nx++) {
      const sag = Math.round(Math.sin(((nx - 12) / 19) * Math.PI) * 5.0);
      const bottomY = deckY + 11 + sag;
      for (let ny = bottomY; ny <= deckY + 27; ny++) {
        if ((nx + ny) % 2 === 0) {
          vol.set(nx, ny, 30, 0xc7ad78, MAT_MATTE);
        }
      }
      if (nx % 4 === 0) {
        vol.set(nx, deckY + 27, 30, 0xd99b4e, MAT_MATTE); // Cork net float
        vol.set(nx, bottomY, 30, 0x565e6b, MAT_METAL); // Lead net sinker
      }
    }

    // 4. Woven Bamboo Fish Creel (鱼篓) + Tackle Crate + A-Frame Rod Rack
    for (let by = deckY + 2; by <= deckY + 10; by++) {
      const t = (by - (deckY + 2)) / 8;
      const rad = 3.15 + Math.sin(t * Math.PI) * 1.35 - t * 0.6;
      vol.cylinder(
        62,
        39,
        by,
        by + 1,
        rad,
        rad,
        (x, y, z) => (((x + y + z) & 1) ? 0xba9755 : 0x99783c),
        MAT_MATTE
      );
    }
    vol.cylinder(62, 39, deckY + 10, deckY + 12, 2.2, 2.4, 0x7c5f2d, MAT_MATTE);
    vol.cylinder(62, 39, deckY + 9, deckY + 12, 1.35, 1.35, 0x1d2228, MAT_MATTE);
    vol.line(61, deckY + 10, 39, 63, deckY + 14, 40, 0.7, 0xa5bdd0, MAT_METAL); // Silver trout tail
    vol.box(53, deckY + 2, 38, 58, deckY + 6, 44, 0x624228, MAT_MATTE);
    vol.box(55, deckY + 4, 37, 56, deckY + 5, 38, 0xd4a84f, MAT_METAL);

    this.sculptStandardRodRack(vol, 42, deckY + 2, 16, { rodTipX: 80 });

    // 5. Cantilevered Wrought-Iron Storm Horse-Lantern (马灯) on front-left post (72, 18)
    vol.cylinder(72, 18, deckY + 2, deckY + 16, 2.2, 1.9, 0x66462c, MAT_MATTE);
    vol.box(72, deckY + 15, 17, 77, deckY + 16, 19, 0x363b45, MAT_METAL);
    vol.cylinder(76.5, 18, deckY + 8, deckY + 9, 1.85, 1.85, 0x2f343d, MAT_METAL);
    vol.cylinder(76.5, 18, deckY + 9, deckY + 13, 1.4, 1.4, 0xffbe55, MAT_EMISSIVE);
    vol.cylinder(76.5, 18, deckY + 13, deckY + 15, 2.2, 0.8, 0x2f343d, MAT_METAL);

    // Coiled hemp mooring rope on +Z bollard (52, 45) for the moored wooden rowboat
    vol.cylinder(52, 45, deckY + 2, deckY + 7, 2.85, 2.6, (_x, y) => (y % 2 === 0 ? 0xc4a46d : 0xa98a55), MAT_MATTE);
  }

  attachDynamicProps(root, mats) {
    const vs = this.voxelSize;
    if (!_DOCK_VOLUME_CACHE.skiffProto) {
      // Moored Wooden Rowboat (系泊原木小渔船: 38 x 16 x 18 voxels -> ~1.71m x 0.72m x 0.81m)
      const bVol = new MicroVoxelVolume(38, 16, 18);
      for (let bx = 2; bx <= 35; bx++) {
        const u = (bx - 18.5) / 16.5; // -1..+1 bow/stern taper
        const halfW = Math.max(1.2, (1.0 - Math.pow(Math.abs(u), 1.85)) * 7.2);
        const sheerLift = Math.round(Math.pow(Math.abs(u), 2.0) * 3.0);
        const hullTop = 8 + sheerLift;
        for (let by = 1; by <= hullTop; by++) {
          const flare = 0.68 + ((by - 1) / Math.max(1, hullTop)) * 0.34;
          const zSpan = halfW * flare;
          const z0 = Math.round(9 - zSpan);
          const z1 = Math.round(9 + zSpan);
          for (let bz = z0; bz <= z1; bz++) {
            const isFloor = by <= 2;
            const isSideWall = bz <= z0 + 1 || bz >= z1 - 1 || Math.abs(u) > 0.82;
            if (isFloor || isSideWall) {
              const col =
                by === hullTop
                  ? 0x8e633d
                  : by <= 3
                    ? 0x3e2a1b
                    : ((bx + by) % 3 === 0 ? 0x67462b : 0x785233);
              bVol.set(bx, by, bz, col, MAT_MATTE);
            }
          }
        }
      }
      // Internal thwarts (wooden seats), ribs, coiled bow rope, twin oars & tiny brass stern lamp
      bVol.box(11, 5, 4, 14, 6, 14, 0x8a5f3a, MAT_MATTE);
      bVol.box(22, 5, 4, 25, 6, 14, 0x8a5f3a, MAT_MATTE);
      bVol.cylinder(31, 9, 4, 7, 1.9, 1.5, 0xc7a86f, MAT_MATTE); // Bow coiled rope
      bVol.line(8, 8, 2, 27, 9, 1, 0.65, 0xb08450, MAT_MATTE); // Port oar
      bVol.line(8, 8, 16, 27, 9, 17, 0.65, 0xb08450, MAT_MATTE); // Starboard oar
      bVol.set(17, 9, 2, 0xc89d3c, MAT_METAL);
      bVol.set(17, 9, 16, 0xc89d3c, MAT_METAL);
      bVol.cylinder(5, 9, 9, 12, 1.1, 1.1, 0x363b45, MAT_METAL);
      bVol.set(5, 11, 9, 0xffbe55, MAT_EMISSIVE); // Stern oil lamp

      _DOCK_VOLUME_CACHE.skiffProto = buildVoxelMeshGroup(
        bVol,
        vs,
        { x: -19 * vs, y: -3 * vs, z: -9 * vs },
        mats
      );
    }

    const skiffGroup = cloneCachedVoxelGroup(_DOCK_VOLUME_CACHE.skiffProto);
    skiffGroup.name = 'moored_angler_skiff_3d';
    const skiffBasePos = { x: 1.42, y: -0.36, z: 1.18 };
    skiffGroup.position.set(skiffBasePos.x, skiffBasePos.y, skiffBasePos.z);
    skiffGroup.rotation.y = 0.08;
    skiffGroup.userData.basePos = skiffBasePos;
    root.add(skiffGroup);

    // Taut hemp mooring line from bollard (x=(52-18)*vs=1.53, y=0.22, z=(45-32)*vs=0.585) to boat bow
    const ropeCurvePts = [
      new THREE.Vector3(1.53, 0.20, 0.59),
      new THREE.Vector3(1.78, -0.08, 0.88),
      new THREE.Vector3(1.96, -0.24, 1.14),
    ];
    const ropeGeom = _createSteppedVoxelRopeCurveGeometry(ropeCurvePts, 0.018, 14);
    const ropeMat = new THREE.MeshBasicMaterial({ color: 0xb99962 });
    const ropeMesh = new THREE.Mesh(ropeGeom, ropeMat);
    ropeMesh.name = 'skiff_mooring_rope';
    root.add(ropeMesh);

    root.userData.mooredSkiffGroup = skiffGroup;
  }
}

/**
 * 2) CoastalStoneJettyBeacon
 *    灰港条石防波栈道 + 锻铁航标火盆塔 + 蟹笼木桶 (深延海底花岗岩防波墩基 1.71m)
 */
export class CoastalStoneJettyBeacon extends FishingPierArchetypeBase {
  constructor() {
    super({
      archetypeId: FISHING_PIER_ARCHETYPE_IDS.COASTAL_STONE,
      className: 'CoastalStoneJettyBeacon',
      labelZh: '灰港条石防波航标栈道',
      gridSize: { sx: 86, sy: 94, sz: 58 },
      originVoxel: { ox: 18, oy: 38, oz: 29 },
      waterRippleOffset: { x: 3.30, y: -0.36, z: 0.0 },
    });
  }

  sculptVolume(vol) {
    const deckY = this.originVoxel.oy; // 38 -> 1.71m deep subsea granite piers
    // 1. Battered Subsea Ashlar Granite Breakwater Piers & Arched Sea-Culverts (y = 0..deckY-1)
    vol.box(
      4,
      0,
      12,
      77,
      deckY - 1,
      45,
      (x, y, z) => {
        if (y <= 4) return ((x + z) & 1) ? 0x343c47 : 0x2b313b; // Seabed wave-cut plinth
        if (y >= deckY - 13 && y <= deckY - 7) {
          // Tidal barnacle & sea-kelp band
          return ((x * 5 + y * 3 + z * 7) % 4 === 0) ? 0x354d3c : 0x48525e;
        }
        if (y % 4 === 0) return 0x343b46; // Horizontal stone course mortar
        const shift = (Math.floor(y / 4) % 2) * 4;
        if ((x + z + shift) % 8 === 0) return 0x38404c;
        const h = ((x * 11 + y * 17 + z * 23) & 3);
        return h === 0 ? 0x5c6778 : h === 1 ? 0x6b778a : h === 2 ? 0x4f5968 : 0x768396;
      },
      MAT_MATTE
    );
    // Carve two arched sea-flow culverts through the breakwater below waterline (x = 24..36 & 48..60)
    for (const archCx of [30, 54]) {
      for (let ax = archCx - 6; ax <= archCx + 6; ax++) {
        const dx = (ax - archCx) / 6.2;
        const archTop = Math.round(deckY - 15 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 9);
        vol.carve(ax, 6, 11, ax, archTop, 46);
      }
    }

    // 2. Heavy Dressed Greyhaven Granite Jetty Pavement (y = deckY..deckY+2) + Wave-Deflector Curbs
    vol.box(
      2,
      deckY - 3,
      18,
      6,
      deckY,
      39,
      0x5e697a,
      MAT_MATTE
    );
    vol.box(
      5,
      deckY,
      11,
      78,
      deckY + 2,
      46,
      (x, y, z) => {
        if (y === deckY + 2 && (x % 7 === 0 || z % 7 === 0)) return 0x3d4552;
        return ((Math.floor(x / 7) + Math.floor(z / 7)) & 1) ? 0x778496 : 0x677385;
      },
      MAT_MATTE
    );
    // Crenelated coastal stone curb blocks along north/south edges
    for (let cx = 8; cx <= 72; cx += 8) {
      vol.box(cx, deckY + 3, 11, cx + 4, deckY + 5, 13, 0x596475, MAT_MATTE);
      vol.box(cx, deckY + 3, 44, cx + 4, deckY + 5, 46, 0x596475, MAT_MATTE);
    }
    // Forged cast-iron harbor mooring bollards + coiled tarred hawser rope
    for (const [bx, bz] of [[20, 14], [73, 42]]) {
      vol.cylinder(bx, bz, deckY + 3, deckY + 9, 2.0, 1.7, 0x2c313b, MAT_METAL);
      vol.cylinder(bx, bz, deckY + 9, deckY + 11, 2.5, 2.2, 0x3a414f, MAT_METAL);
      vol.cylinder(bx, bz, deckY + 3, deckY + 6, 2.9, 2.6, 0xb5955d, MAT_MATTE);
    }

    // 3. Wrought-Iron Navigation Beacon Brazier Tower (锻铁航标火盆塔: x = 60..72, z = 13..25, up to y = 92)
    const bcx = 66;
    const bcz = 19;
    // Octagonal granite beacon pedestal
    vol.cylinder(bcx, bcz, deckY + 3, deckY + 11, 5.4, 4.4, 0x5e697a, MAT_MATTE);
    vol.cylinder(bcx, bcz, deckY + 11, deckY + 13, 4.8, 4.8, 0x7c889b, MAT_MATTE);
    // Four converging riveted wrought-iron lattice legs rising to fire-basket ring (y = deckY+13 .. deckY+36)
    const legOffsets = [
      [-3.5, -3.5],
      [3.5, -3.5],
      [-3.5, 3.5],
      [3.5, 3.5],
    ];
    for (const [lx, lz] of legOffsets) {
      vol.line(
        bcx + lx,
        deckY + 13,
        bcz + lz,
        bcx + lx * 0.58,
        deckY + 36,
        bcz + lz * 0.58,
        1.05,
        0x2d323d,
        MAT_METAL
      );
    }
    // Iron cross-brace rings along tower shaft
    for (const ringY of [deckY + 20, deckY + 28, deckY + 35]) {
      const rScale = 1.0 - ((ringY - (deckY + 13)) / 26) * 0.35;
      vol.cylinder(bcx, bcz, ringY, ringY + 1, 4.2 * rScale, 4.2 * rScale, 0x454d5e, MAT_METAL);
      vol.cylinder(bcx, bcz, ringY, ringY + 1, 2.7 * rScale, 2.7 * rScale, 0);
    }
    // Flared wrought-iron brazier cage ribs (y = deckY+36 .. deckY+45) + blazing beacon fire core
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      vol.line(
        bcx + Math.cos(a) * 2.3,
        deckY + 36,
        bcz + Math.sin(a) * 2.3,
        bcx + Math.cos(a) * 4.4,
        deckY + 44,
        bcz + Math.sin(a) * 4.4,
        0.85,
        0x343a47,
        MAT_METAL
      );
    }
    vol.cylinder(bcx, bcz, deckY + 35, deckY + 38, 2.9, 2.4, 0x262b34, MAT_METAL);
    vol.ellipsoid(
      bcx,
      deckY + 40.5,
      bcz,
      3.1,
      3.6,
      3.1,
      (x, y, z) => (((x + y + z) % 3 === 0) ? 0xffe066 : ((x + y) & 1) ? 0xff922b : 0xff5916),
      MAT_EMISSIVE
    );
    // Iron hood canopy & spiked finial crown above brazier
    for (const [lx, lz] of legOffsets) {
      vol.line(
        bcx + lx * 0.95,
        deckY + 44,
        bcz + lz * 0.95,
        bcx + lx * 0.45,
        deckY + 49,
        bcz + lz * 0.45,
        0.75,
        0x2d323d,
        MAT_METAL
      );
    }
    vol.cylinder(bcx, bcz, deckY + 49, deckY + 51, 3.6, 1.2, 0x39404f, MAT_METAL);
    vol.cylinder(bcx, bcz, deckY + 51, deckY + 55, 0.75, 0.35, 0xd4a84f, MAT_METAL);

    // 4. Stacked Slatted Crab Traps (蟹笼) + Coopered Oak Salt-Herring Barrels (木桶)
    const sculptCrabPot = (x0, y0, z0) => {
      for (let cx = x0; cx <= x0 + 9; cx++) {
        for (let cy = y0; cy <= y0 + 5; cy++) {
          for (let cz = z0; cz <= z0 + 7; cz++) {
            const onEdgeX = cx === x0 || cx === x0 + 9;
            const onEdgeY = cy === y0 || cy === y0 + 5;
            const onEdgeZ = cz === z0 || cz === z0 + 7;
            const edges = (onEdgeX ? 1 : 0) + (onEdgeY ? 1 : 0) + (onEdgeZ ? 1 : 0);
            if (edges >= 2) {
              vol.set(cx, cy, cz, 0x7d5936, MAT_MATTE);
            } else if (edges === 1 && ((cx + cy + cz) % 2 === 0)) {
              vol.set(cx, cy, cz, 0xb89c67, MAT_MATTE); // Slatted lath & twine mesh
            }
          }
        }
      }
      // Red & white painted cork buoy float tied atop crab trap
      vol.sphere(x0 + 5, y0 + 6.5, z0 + 4, 1.35, (x) => (x <= x0 + 5 ? 0x994e3d : 0xe3dcd0), MAT_MATTE);
    };
    sculptCrabPot(35, deckY + 3, 33);
    sculptCrabPot(46, deckY + 3, 34);
    sculptCrabPot(40, deckY + 9, 34);

    // Two iron-hooped coopered oak fish barrels (木桶)
    for (const [brx, brz, brh] of [[15, 36, 11], [24, 38, 10]]) {
      for (let by = deckY + 3; by <= deckY + 3 + brh; by++) {
        const t = (by - (deckY + 3)) / brh;
        const rad = 3.2 + Math.sin(t * Math.PI) * 0.75;
        const isHoop = by === deckY + 5 || by === deckY + 3 + brh - 2;
        vol.cylinder(
          brx,
          brz,
          by,
          by + 1,
          rad,
          rad,
          isHoop ? 0x434a57 : (x, _y, z) => (((x + z) & 1) ? 0x785232 : 0x69462a),
          isHoop ? MAT_METAL : MAT_MATTE
        );
      }
    }

    // Heavy iron sea-rod rack on port side
    this.sculptStandardRodRack(vol, 36, deckY + 3, 15, {
      rackWood: 0x3b424f,
      rod1Color: 0x9aa8b8,
      rod2Color: 0xd4a253,
      rodTipX: 82,
    });
  }

  attachDynamicProps(root) {
    const vs = this.voxelSize;
    const deckY = this.originVoxel.oy;
    const bcx = (66 - this.originVoxel.ox) * vs;
    const bcz = (19 - this.originVoxel.oz) * vs;
    const baseY = (deckY + 42.5 - this.originVoxel.oy) * vs;

    const beaconFlameGroup = new THREE.Group();
    beaconFlameGroup.name = 'coastal_beacon_flame_3d';
    beaconFlameGroup.position.set(bcx, baseY, bcz);

    const flameMatOuter = new THREE.MeshBasicMaterial({ color: 0xff7b1c });
    const flameMatInner = new THREE.MeshBasicMaterial({ color: 0xffe066 });
    const outerTongue = new THREE.Mesh(_createSteppedVoxelBoxBufferGeometry(vs * 3.2, vs * 5.2, vs * 3.2), flameMatOuter);
    const innerCore = new THREE.Mesh(_createSteppedVoxelBoxBufferGeometry(vs * 1.9, vs * 6.4, vs * 1.9), flameMatInner);
    innerCore.position.y = vs * 0.8;
    beaconFlameGroup.add(outerTongue, innerCore);
    root.add(beaconFlameGroup);
    root.userData.beaconFlameGroup = beaconFlameGroup;
  }
}

/**
 * 3) SylvanLotusWaterPavilion
 *    精灵白木弧顶临水飞檐亭 + 荷叶浮萍灯 (深延水下白石银木柱基 1.62m)
 */
export class SylvanLotusWaterPavilion extends FishingPierArchetypeBase {
  constructor() {
    super({
      archetypeId: FISHING_PIER_ARCHETYPE_IDS.SYLVAN_LOTUS,
      className: 'SylvanLotusWaterPavilion',
      labelZh: '精灵白木临水飞檐荷灯亭',
      gridSize: { sx: 84, sy: 92, sz: 64 },
      originVoxel: { ox: 20, oy: 36, oz: 32 },
      waterRippleOffset: { x: 3.10, y: -0.36, z: 0.0 },
    });
  }

  sculptVolume(vol) {
    const deckY = this.originVoxel.oy; // 36 -> 1.62m deep underwater foundation pillars
    // 1. Six Fluted Pale-Marble & Silverwood Submerged Columns (y = 0..deckY)
    const colCoords = [
      [10, 22],
      [10, 42],
      [26, 15],
      [26, 49],
      [60, 15],
      [60, 49],
      [71, 24],
      [71, 40],
    ];
    for (const [cx, cz] of colCoords) {
      vol.cylinder(cx, cz, 0, 5, 3.3, 2.6, 0x5c6e64, MAT_MATTE); // Submerged mossy jade footing
      vol.cylinder(
        cx,
        cz,
        5,
        deckY,
        2.2,
        2.05,
        (x, y, z) => {
          if (y >= deckY - 11 && y <= deckY - 6) return ((x + z) & 1) ? 0x3b6e5c : 0x4d826e;
          return ((x + y) % 3 === 0) ? 0xcfd6cc : 0xe3e8df;
        },
        MAT_MATTE
      );
      // Carved celadon lotus collar just below pavilion terrace
      vol.cylinder(cx, cz, deckY - 2, deckY, 2.7, 2.4, 0x7eb59e, MAT_MATTE);
    }

    // 2. Arched Landward White-Wood Bridge (x = 2..19) + Octagonal Waterside Pavilion Terrace (x = 18..74)
    for (let bx = 2; bx <= 19; bx++) {
      const archLift = Math.round(Math.sin(((bx - 2) / 17) * Math.PI * 0.5) * 2.2);
      vol.box(bx, deckY - 2 + archLift, 22, bx, deckY + archLift, 42, 0xdcd6c8, MAT_MATTE);
    }
    for (let px = 18; px <= 74; px++) {
      for (let pz = 11; pz <= 53; pz++) {
        // Chamfered octagonal corners
        const cornerCut =
          Math.max(0, 25 - px) + Math.max(0, px - 67) + Math.max(0, 18 - pz) + Math.max(0, pz - 46);
        if (cornerCut > 8) continue;
        const onBorder =
          cornerCut >= 7 || px === 18 || px === 74 || pz === 11 || pz === 53;
        vol.box(
          px,
          deckY,
          pz,
          px,
          deckY + 2,
          pz,
          onBorder
            ? 0x6ba38d // Celadon jade inlay trim
            : ((px + pz) % 5 === 0 ? 0xd5cebe : 0xe8e2d3), // Pale sylvan silver-birch planks
          MAT_MATTE
        );
      }
    }

    // Carved White-Wood Lattice Balustrades along north/south terrace flanks (leaving +X front open for casting)
    for (const bz of [13, 51]) {
      vol.box(22, deckY + 9, bz, 64, deckY + 10, bz, 0xede7da, MAT_MATTE);
      vol.box(22, deckY + 4, bz, 64, deckY + 4, bz, 0xd5cebe, MAT_MATTE);
      for (let bx = 24; bx <= 62; bx += 4) {
        vol.box(bx, deckY + 3, bz, bx, deckY + 9, bz, 0xdfd9ca, MAT_MATTE);
      }
      for (const nx of [22, 43, 64]) {
        vol.box(nx, deckY + 3, bz - 1, nx + 1, deckY + 11, bz + 1, 0xeae4d7, MAT_MATTE);
        vol.sphere(nx + 0.5, deckY + 12, bz, 1.15, 0x74c69d, MAT_EMISSIVE);
      }
    }

    // 3. Four Slender White-Wood Pavilion Columns + Filigree Arch Spandrels (y = deckY+3 .. deckY+31)
    const pavCols = [
      [25, 16],
      [25, 48],
      [61, 16],
      [61, 48],
    ];
    for (const [cx, cz] of pavCols) {
      vol.cylinder(cx, cz, deckY + 3, deckY + 31, 1.65, 1.45, 0xefeae0, MAT_MATTE);
      vol.cylinder(cx, cz, deckY + 3, deckY + 5, 2.2, 1.9, 0x79b49d, MAT_MATTE);
      vol.cylinder(cx, cz, deckY + 29, deckY + 31, 2.3, 1.7, 0xd9c27e, MAT_METAL);
    }
    // Perimeter eave ring beams & graceful arched wooden braces
    vol.box(23, deckY + 30, 15, 63, deckY + 32, 17, 0xe6e0d2, MAT_MATTE);
    vol.box(23, deckY + 30, 47, 63, deckY + 32, 49, 0xe6e0d2, MAT_MATTE);
    vol.box(24, deckY + 30, 15, 26, deckY + 32, 49, 0xe6e0d2, MAT_MATTE);
    vol.box(60, deckY + 30, 15, 62, deckY + 32, 49, 0xe6e0d2, MAT_MATTE);
    for (const cz of [16, 48]) {
      vol.line(26, deckY + 24, cz, 33, deckY + 30, cz, 0.85, 0xd8c38a, MAT_MATTE);
      vol.line(60, deckY + 24, cz, 53, deckY + 30, cz, 0.85, 0xd8c38a, MAT_MATTE);
    }

    // 4. Arched Celadon-Jade & White-Wood Flying-Eave Roof (弧顶临水飞檐亭: y = deckY+31 .. deckY+53)
    const rcx = 43;
    const rcz = 32;
    for (let rx = 17; rx <= 69; rx++) {
      for (let rz = 9; rz <= 55; rz++) {
        const nx = Math.abs(rx - rcx) / 26.0;
        const nz = Math.abs(rz - rcz) / 23.0;
        const radial = Math.max(nx, nz);
        if (radial > 1.04) continue;
        // Arched dome-hip profile + dramatic upturned corner flying eaves (飞檐翘角)
        const domeCurve = Math.cos(Math.min(1, radial) * Math.PI * 0.5) * 15.5;
        const cornerDiag = Math.max(0, nx * nz - 0.36) * 14.5;
        const eaveFlick = radial > 0.82 ? Math.pow((radial - 0.82) / 0.22, 1.6) * 3.8 : 0;
        const ry = Math.round(deckY + 31 + domeCurve + cornerDiag + eaveFlick);

        const isRidge = Math.abs(nx - nz) < 0.07 || nx < 0.06 || nz < 0.06;
        const isEaveRim = radial > 0.92;
        const tileColor = isEaveRim
          ? 0xf2ede2
          : isRidge
            ? 0xd9c27e
            : ((rx + rz) % 3 === 0 ? 0x5d9c88 : 0x74b59f);
        vol.box(rx, ry, rz, rx, ry + 1, rz, tileColor, isRidge ? MAT_METAL : MAT_MATTE);
      }
    }
    // Gilded lotus finial spire & starlight pearl atop the arched roof
    vol.cylinder(rcx, rcz, deckY + 47, deckY + 51, 2.4, 0.9, 0xd9b95b, MAT_METAL);
    vol.sphere(rcx, deckY + 52.5, rcz, 1.5, 0x9ef5d8, MAT_EMISSIVE);

    // Suspended Moon-Crystal Chime Lantern beneath center pavilion ceiling
    vol.line(rcx, deckY + 44, rcz, rcx, deckY + 35, rcz, 0.55, 0xd9b95b, MAT_METAL);
    vol.ellipsoid(rcx, deckY + 33, rcz, 1.8, 2.4, 1.8, 0x8cf2e0, MAT_EMISSIVE);

    // Carved sylvan tea table & spirit-bamboo rod stand on terrace
    vol.cylinder(37, 23, deckY + 3, deckY + 8, 3.6, 2.8, 0xdfd8c8, MAT_MATTE);
    vol.cylinder(37, 23, deckY + 8, deckY + 10, 1.0, 0.9, 0x74c69d, MAT_EMISSIVE);
    this.sculptStandardRodRack(vol, 50, deckY + 3, 20, {
      rackWood: 0xd8d0bf,
      rod1Color: 0x8cc9a3,
      rod2Color: 0xe6decb,
      rodTipX: 81,
    });
  }

  attachDynamicProps(root, mats) {
    const vs = this.voxelSize;
    if (!_DOCK_VOLUME_CACHE.lotusPadProtos) {
      // Micro-voxel Lotus Pad + Glowing Blossom Floating Water-Lantern (荷叶浮萍灯)
      const lanternPadVol = new MicroVoxelVolume(16, 10, 16);
      lanternPadVol.cylinder(
        8,
        8,
        1,
        2,
        6.8,
        6.5,
        (x, _y, z) => {
          if (x > 8 && Math.abs(z - 8) <= 1) return 0; // Classic lotus leaf V-notch
          const d = Math.hypot(x - 8, z - 8);
          return d > 5.5 ? 0x4d945a : ((x + z) & 1) ? 0x3b7d48 : 0x58a866;
        },
        MAT_MATTE
      );
      // Pink/ivory lotus petals cradling a warm golden-jade floating candle core
      lanternPadVol.cylinder(8, 8, 2, 4, 3.4, 2.4, 0xd4a5ad, MAT_MATTE);
      lanternPadVol.cylinder(8, 8, 4, 6, 2.5, 3.1, 0xe8ced3, MAT_MATTE);
      lanternPadVol.sphere(8, 5.5, 8, 1.55, 0xffe066, MAT_EMISSIVE);

      const plainPadVol = new MicroVoxelVolume(14, 4, 14);
      plainPadVol.cylinder(
        7,
        7,
        1,
        2,
        5.8,
        5.6,
        (x, _y, z) => (x < 7 && Math.abs(z - 7) <= 1 ? 0 : ((x + z) & 1) ? 0x3d824b : 0x57a665),
        MAT_MATTE
      );

      _DOCK_VOLUME_CACHE.lotusPadProtos = {
        lanternPad: buildVoxelMeshGroup(lanternPadVol, vs, { x: -8 * vs, y: -1 * vs, z: -8 * vs }, mats),
        plainPad: buildVoxelMeshGroup(plainPadVol, vs, { x: -7 * vs, y: -1 * vs, z: -7 * vs }, mats),
      };
    }

    const lotusLanternGroup = new THREE.Group();
    lotusLanternGroup.name = 'sylvan_lotus_floating_lanterns_3d';
    lotusLanternGroup.position.set(0, -0.36, 0);

    const placements = [
      { x: 2.55, z: 1.08, hasLantern: true, phase: 0.0, scale: 1.0 },
      { x: 2.88, z: -0.96, hasLantern: true, phase: 1.7, scale: 0.95 },
      { x: 1.65, z: 1.38, hasLantern: true, phase: 3.1, scale: 0.9 },
      { x: 2.12, z: 1.46, hasLantern: false, phase: 0.8, scale: 0.88 },
      { x: 2.35, z: -1.32, hasLantern: false, phase: 2.4, scale: 1.02 },
    ];
    const floatingItems = [];
    for (const spec of placements) {
      const proto = spec.hasLantern
        ? _DOCK_VOLUME_CACHE.lotusPadProtos.lanternPad
        : _DOCK_VOLUME_CACHE.lotusPadProtos.plainPad;
      const item = cloneCachedVoxelGroup(proto);
      item.position.set(spec.x, 0.01, spec.z);
      item.scale.setScalar(spec.scale);
      item.rotation.y = spec.phase;
      item.userData.basePos = { x: spec.x, y: 0.01, z: spec.z };
      item.userData.phase = spec.phase;
      lotusLanternGroup.add(item);
      floatingItems.push(item);
    }

    root.add(lotusLanternGroup);
    root.userData.lotusLanternGroup = lotusLanternGroup;
    root.userData.lotusFloatingItems = floatingItems;
  }
}

/**
 * 4) HighlandFrostAnglerCabin
 *    高地防风厚木挡雪垂钓棚 + 取暖炭火盆 (深延冰湖原木石笼桩基 1.665m)
 */
export class HighlandFrostAnglerCabin extends FishingPierArchetypeBase {
  constructor() {
    super({
      archetypeId: FISHING_PIER_ARCHETYPE_IDS.HIGHLAND_FROST,
      className: 'HighlandFrostAnglerCabin',
      labelZh: '高地防风挡雪炭火垂钓棚',
      gridSize: { sx: 84, sy: 88, sz: 62 },
      originVoxel: { ox: 18, oy: 37, oz: 31 },
      waterRippleOffset: { x: 3.16, y: -0.36, z: 0.0 },
    });
  }

  sculptVolume(vol) {
    const deckY = this.originVoxel.oy; // 37 -> 1.665m deep glacial pilings
    // 1. Eight Heavy Iron-Shod Alpine Larch Pilings with Glacial Ice Collars
    this.sculptDeepTimberPilings(
      vol,
      [
        [10, 14, deckY + 28],
        [10, 48, deckY + 28],
        [28, 14, deckY + 32],
        [28, 48, deckY + 32],
        [48, 14, deckY + 35],
        [48, 48, deckY + 35],
        [72, 16, deckY + 14],
        [72, 46, deckY + 14],
      ],
      deckY,
      2.5,
      {
        frostMode: true,
        woodDark: 0x35251a,
        woodMid: 0x4a3323,
        woodLight: 0x5c402c,
      }
    );

    // Sub-deck heavy spruce cross-cribbing & frost-rimed thick log deck (y = deckY..deckY+2)
    vol.box(6, deckY - 3, 13, 75, deckY - 1, 17, 0x3f2b1d, MAT_MATTE);
    vol.box(6, deckY - 3, 45, 75, deckY - 1, 49, 0x3f2b1d, MAT_MATTE);
    vol.box(2, deckY - 4, 20, 7, deckY, 42, 0x523927, MAT_MATTE);
    for (let px = 7; px <= 75; px += 4) {
      const xEnd = Math.min(75, px + 2);
      vol.box(
        px,
        deckY,
        12,
        xEnd,
        deckY + 2,
        50,
        (x, y, z) => {
          // Light snow/frost accumulation dusting along outer deck edges
          if (y === deckY + 2 && (z <= 13 || z >= 49) && ((x + z) % 3 === 0)) return 0xdcebf5;
          return ((px >> 2) & 1) ? 0x694932 : 0x5b3e2a;
        },
        MAT_MATTE
      );
    }

    // 2. Three-Sided Saddle-Notched Thick-Log Windbreak Cabin (防风厚木挡雪垂钓棚: x = 10..48, z = 13..49)
    // Interlocking horizontal round timber logs on North (z=14), South (z=48), and West/Rear (x=11, with doorway z=26..36)
    for (let ly = deckY + 3; ly <= deckY + 27; ly += 3) {
      const logTone = ((ly / 3) & 1) ? 0x5e402b : 0x4d3422;
      // North & South thick windbreak log walls with protruding notched ends (x = 9..50)
      vol.box(9, ly, 13, 50, ly + 2, 15, logTone, MAT_MATTE);
      vol.box(9, ly, 47, 50, ly + 2, 49, logTone, MAT_MATTE);
      // Rear West log wall with central framed doorway opening (z = 26..36 up to deckY+21)
      if (ly > deckY + 21) {
        vol.box(10, ly, 12, 12, ly + 2, 50, logTone, MAT_MATTE);
      } else {
        vol.box(10, ly, 12, 12, ly + 2, 25, logTone, MAT_MATTE);
        vol.box(10, ly, 37, 12, ly + 2, 50, logTone, MAT_MATTE);
      }
    }
    // Thick pitched Snow-Shield Roof (挡雪斜顶: pitching down from front x=52 high to rear x=7 snow-shedding eave)
    for (let rx = 7; rx <= 53; rx++) {
      const t = (rx - 7) / 46;
      const timberY = Math.round(deckY + 26 + t * 11.5);
      // Heavy dark-spruce roof planks
      vol.box(rx, timberY, 10, rx, timberY + 2, 52, 0x473020, MAT_MATTE);
      // Thick accumulated alpine snow drift blanket atop the roof!
      const snowThick = rx > 10 && rx < 51 ? 3 : 2;
      vol.box(
        rx,
        timberY + 2,
        10,
        rx,
        timberY + 1 + snowThick,
        52,
        (x, y, z) => (y === timberY + 1 + snowThick ? 0xf0f4f7 : ((x + z) & 1) ? 0xd4dde3 : 0xe4ebf0),
        MAT_MATTE
      );
    }
    // Hanging glistening pale-cyan icicles along front & rear roof eaves
    for (let iz = 12; iz <= 50; iz += 4) {
      const len = 2 + (iz % 3);
      vol.box(53, deckY + 36 - len, iz, 53, deckY + 37, iz, 0x99e9f2, MAT_EMISSIVE);
      vol.box(7, deckY + 25 - len, iz, 7, deckY + 26, iz, 0x99e9f2, MAT_EMISSIVE);
    }

    // Warm fur-draped angler bench, stacked split birch firewood & hung iron ice-auger inside shelter
    vol.box(16, deckY + 3, 17, 42, deckY + 7, 22, 0x5c3e28, MAT_MATTE);
    vol.box(17, deckY + 7, 17, 41, deckY + 8, 22, (x, _y, z) => (((x + z) & 1) ? 0xd8cfc2 : 0xb8ab99), MAT_MATTE); // Wolf/sheep pelt
    // Stacked white-bark birch firewood logs under south wall bench
    for (let fy = deckY + 3; fy <= deckY + 9; fy += 2) {
      for (let fz = 39; fz <= 45; fz += 2) {
        vol.box(16, fy, fz, 28, fy + 1, fz + 1, ((fy + fz) & 1) ? 0xdcd6cc : 0x8f6339, MAT_MATTE);
      }
    }
    // Forged iron spiral ice-auger hung on interior north log wall
    vol.line(22, deckY + 18, 16, 38, deckY + 18, 16, 0.75, 0x5c6778, MAT_METAL);
    vol.box(38, deckY + 16, 16, 40, deckY + 20, 16, 0x8c5832, MAT_MATTE);

    // 3. Forged Dwarven-Iron Warming Charcoal Brazier (取暖炭火盆: cx = 56, cz = 41)
    const bcx = 56;
    const bcz = 41;
    // Fireproof dark slate hearth slab on timber deck
    vol.cylinder(bcx, bcz, deckY + 3, deckY + 4, 5.2, 5.4, 0x2f3540, MAT_MATTE);
    // Three wrought-iron tripod feet & wide riveted iron fire-bowl
    for (const [fx, fz] of [[-3.5, -2.5], [3.5, -2.5], [0, 3.8]]) {
      vol.box(Math.round(bcx + fx), deckY + 4, Math.round(bcz + fz), Math.round(bcx + fx) + 1, deckY + 7, Math.round(bcz + fz) + 1, 0x262b34, MAT_METAL);
    }
    vol.cylinder(bcx, bcz, deckY + 6, deckY + 11, 3.6, 4.7, 0x323844, MAT_METAL);
    vol.cylinder(bcx, bcz, deckY + 10, deckY + 12, 4.9, 5.0, (x, _y, z) => (((x + z) % 3 === 0) ? 0xc89d3c : 0x414857), MAT_METAL);
    // Glowing crimson-orange & bright-gold lump charcoal mound
    vol.ellipsoid(
      bcx,
      deckY + 11.5,
      bcz,
      3.9,
      2.3,
      3.9,
      (x, y, z) => {
        const h = ((x * 7 + y * 11 + z * 13) % 4);
        return h === 0 ? 0xffe066 : h === 1 ? 0xff922b : h === 2 ? 0xff5916 : 0xc92a2a;
      },
      MAT_EMISSIVE
    );
    // Small iron kettle hook arm warming mulled tea over the brazier
    vol.line(bcx - 4, deckY + 11, bcz, bcx - 3, deckY + 19, bcz, 0.7, 0x383f4d, MAT_METAL);
    vol.line(bcx - 3, deckY + 19, bcz, bcx, deckY + 19, bcz, 0.7, 0x383f4d, MAT_METAL);
    vol.cylinder(bcx, bcz, deckY + 15, deckY + 18, 1.8, 1.5, 0xa87654, MAT_METAL); // Copper tea kettle

    // Heavy highland frost-rod rack on north front deck
    this.sculptStandardRodRack(vol, 54, deckY + 3, 17, {
      rackWood: 0x4a3323,
      rod1Color: 0xb88b4a,
      rod2Color: 0x74889e,
      rodTipX: 81,
    });
  }

  attachDynamicProps(root) {
    const vs = this.voxelSize;
    const deckY = this.originVoxel.oy;
    const bcx = (56 - this.originVoxel.ox) * vs;
    const bcz = (41 - this.originVoxel.oz) * vs;
    const baseY = (deckY + 12.6 - this.originVoxel.oy) * vs;

    const brazierEmberGroup = new THREE.Group();
    brazierEmberGroup.name = 'highland_warming_brazier_embers_3d';
    brazierEmberGroup.position.set(bcx, baseY, bcz);

    const sparks = [];
    for (let i = 0; i < 5; i++) {
      const spMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xffd43b : 0xff6b1a,
        transparent: true,
        opacity: 0.85,
      });
      const sp = new THREE.Mesh(_createSteppedVoxelBoxBufferGeometry(vs * 0.8, vs * 0.8, vs * 0.8), spMat);
      sp.userData.phase = i * 0.37;
      sp.userData.rad = 0.03 + (i % 3) * 0.025;
      brazierEmberGroup.add(sp);
      sparks.push(sp);
    }
    root.add(brazierEmberGroup);
    root.userData.brazierEmberGroup = brazierEmberGroup;
    root.userData.brazierSparks = sparks;
  }
}

/**
 * 5) OceanDeepwaterSchoonerPier
 *    南部海洋海湾深水长栈桥 + 晾鱼干木架 + 海盐桶 + 近海双桅渔船小品 (深延海底藤壶木桩基 1.71m)
 */
export class OceanDeepwaterSchoonerPier extends FishingPierArchetypeBase {
  constructor() {
    super({
      archetypeId: FISHING_PIER_ARCHETYPE_IDS.OCEAN_DEEPWATER,
      className: 'OceanDeepwaterSchoonerPier',
      labelZh: '南湾深水双桅海钓栈桥',
      gridSize: { sx: 96, sy: 92, sz: 68 },
      originVoxel: { ox: 18, oy: 38, oz: 34 },
      waterRippleOffset: { x: 3.62, y: -0.36, z: 0.0 },
    });
  }

  sculptVolume(vol) {
    const deckY = this.originVoxel.oy; // 38 -> 1.71m deep marine seabed pilings
    // 1. Ten Heavy Barnacle-Crusted Teak Deepwater Pilings
    this.sculptDeepTimberPilings(
      vol,
      [
        [8, 17, deckY + 13],
        [8, 51, deckY + 13],
        [26, 17, deckY + 13],
        [26, 51, deckY + 13],
        [44, 17, deckY + 14],
        [44, 51, deckY + 14],
        [64, 18, deckY + 14],
        [64, 50, deckY + 18], // Mooring bollard piling for two-masted schooner
        [86, 18, deckY + 16],
        [86, 50, deckY + 16],
      ],
      deckY,
      2.45,
      {
        woodDark: 0x34261b,
        woodMid: 0x4f3928,
        woodLight: 0x674b35,
      }
    );

    // Sub-deck marine stringers, cross-beams & stone seawall approach steps
    vol.box(5, deckY - 3, 16, 89, deckY - 1, 20, 0x3e2d1f, MAT_MATTE);
    vol.box(5, deckY - 3, 48, 89, deckY - 1, 52, 0x3e2d1f, MAT_MATTE);
    for (const jx of [8, 20, 32, 44, 56, 68, 78, 88]) {
      vol.box(jx - 1, deckY - 2, 15, jx + 1, deckY - 1, 53, 0x4c3726, MAT_MATTE);
    }
    vol.box(1, deckY - 4, 23, 6, deckY, 45, 0x6c727a, MAT_MATTE);

    // Sun-bleached deepwater teak pier planks (x = 6..89) with rope-swagged bollard posts
    for (let px = 6; px <= 89; px += 4) {
      const xEnd = Math.min(89, px + 2);
      const tone = ((px >> 2) & 1) === 0 ? 0x8a6544 : 0x7a583a;
      vol.box(
        px,
        deckY,
        15,
        xEnd,
        deckY + 2,
        53,
        (x, _y, z) => (((x * 11 + z * 7) & 7) === 0 ? 0x64472e : tone),
        MAT_MATTE
      );
    }
    // Hemp hawser ropes connecting pier bollards along North edge
    vol.line(8, deckY + 10, 17, 44, deckY + 9, 17, 0.75, 0xc9ab78, MAT_MATTE);
    vol.line(44, deckY + 9, 17, 86, deckY + 11, 18, 0.75, 0xc9ab78, MAT_MATTE);

    // 2. A-Frame Salted Fish-Drying Wooden Rack (晾鱼干木架: x = 14..42, z = 18..29)
    vol.line(15, deckY + 2, 19, 15, deckY + 22, 23, 1.0, 0x5c3f28, MAT_MATTE);
    vol.line(15, deckY + 2, 27, 15, deckY + 22, 23, 1.0, 0x5c3f28, MAT_MATTE);
    vol.line(41, deckY + 2, 19, 41, deckY + 22, 23, 1.0, 0x5c3f28, MAT_MATTE);
    vol.line(41, deckY + 2, 27, 41, deckY + 22, 23, 1.0, 0x5c3f28, MAT_MATTE);
    // Two horizontal drying cross-poles hung with silver pomfret & crimson-fleshed tuna fillets
    vol.box(13, deckY + 21, 22, 43, deckY + 22, 24, 0x6e4c30, MAT_MATTE);
    vol.box(14, deckY + 14, 21, 42, deckY + 15, 25, 0x6e4c30, MAT_MATTE);
    for (let fx = 18; fx <= 38; fx += 5) {
      // Upper row dried silver ocean fish
      vol.box(fx, deckY + 16, 23, fx + 2, deckY + 20, 23, (x, y) => (y === deckY + 20 ? 0xadb5bd : (x + y) % 2 === 0 ? 0xdbe4ee : 0x99a7b5), MAT_MATTE);
      // Lower row cured ruby bluefin fillets
      vol.box(fx + 1, deckY + 8, 22, fx + 3, deckY + 13, 22, (_x, y) => (y >= deckY + 12 ? 0x5c656e : 0x8f5240), MAT_MATTE);
    }

    // 3. Brine-Crusted Sea-Salt Oak Barrels & Wicker Lobster Trap (海盐桶: x = 47..62, z = 19..30)
    for (const [bx, bz, bh, openSalt] of [
      [50, 23, 10, true],
      [57, 22, 9, true],
      [54, 28, 10, false],
    ]) {
      vol.cylinder(bx, bz, deckY + 2, deckY + 2 + bh, 3.1, 2.8, (x, y) => {
        if (y === deckY + 4 || y === deckY + bh) return 0x495057; // Iron barrel hoops
        return (x + y) % 3 === 0 ? 0x6b472b : 0x7f5534;
      }, MAT_MATTE);
      if (openSalt) {
        // Sparkling white crystalline sea-salt mound crowning the open barrel
        vol.ellipsoid(bx, deckY + 2 + bh, bz, 2.5, 1.6, 2.5, (x, y, z) => (((x + y + z) & 1) ? 0xffffff : 0xe4e8ec), MAT_MATTE);
      } else {
        vol.cylinder(bx, bz, deckY + 2 + bh, deckY + 3 + bh, 2.7, 2.7, 0x5e3e24, MAT_MATTE);
      }
    }
    // Tarred slatted lobster pot trap beside salt barrels
    vol.box(63, deckY + 2, 20, 72, deckY + 8, 27, (x, y, z) => (((x + y + z) % 2 === 0) ? 0x4a3423 : 0x634730), MAT_MATTE);

    // 4. Deep-sea heavy Tuna Rod Rack & Brass Harbor Lantern at pier head (x = 74..88)
    vol.cylinder(86, 18, deckY + 16, deckY + 25, 0.9, 0.8, 0x3b424d, MAT_METAL);
    vol.box(84, deckY + 23, 17, 88, deckY + 27, 19, 0xffb703, MAT_EMISSIVE);
    this.sculptStandardRodRack(vol, 74, deckY + 2, 23, {
      rackWood: 0x4f3825,
      rod1Color: 0xd4a84f,
      rod2Color: 0x556470,
      rodTipX: 93,
    });
  }

  attachDynamicProps(root, mats) {
    // Nearshore Two-Masted Coastal Schooner Fishing Boat Vignette (近海双桅渔船小品) moored on +Z deepwater flank
    const vs = this.voxelSize;
    let schoonerProto = _DOCK_VOLUME_CACHE.protosByArchetype.get('__schooner_subprop__');
    if (!schoonerProto) {
      const sv = new MicroVoxelVolume(56, 52, 24);
      // Clinker wooden hull & dark-blue painted waterline strake
      sv.ellipsoid(28, 7, 12, 23.0, 6.2, 8.8, (x, y) => {
        if (y <= 3) return 0x313a42;
        if (y === 4) return 0x8a4f3e;
        return (x + y) % 3 === 0 ? 0x5c3e26 : 0x734e30;
      }, MAT_MATTE);
      // Recessed timber deck & cabin coaming
      sv.box(10, 9, 6, 45, 11, 18, 0x8c6340, MAT_MATTE);
      sv.box(16, 11, 8, 26, 15, 16, 0x4f3622, MAT_MATTE);
      // Bowsprit jutting forward (+X)
      sv.line(45, 11, 12, 54, 15, 12, 0.95, 0x5c3e26, MAT_MATTE);
      // Foremast (x=35) & Mainmast (x=21) — Twin-Masted Schooner!
      sv.cylinder(35, 12, 10, 41, 1.05, 0.75, 0x4d3420, MAT_MATTE);
      sv.cylinder(21, 12, 10, 47, 1.15, 0.80, 0x4d3420, MAT_MATTE);
      // Gaff booms & furled/half-set cream canvas schooner sails
      sv.line(21, 17, 12, 9, 19, 12, 0.75, 0x63452c, MAT_MATTE);
      sv.line(21, 34, 12, 11, 41, 12, 0.7, 0x63452c, MAT_MATTE);
      sv.box(12, 19, 12, 20, 34, 13, (x, y) => (((x + y) % 5 === 0) ? 0xd8ccb8 : 0xf2eadc), MAT_MATTE);
      sv.line(35, 18, 12, 25, 20, 12, 0.7, 0x63452c, MAT_MATTE);
      sv.box(26, 20, 12, 34, 33, 13, (x, y) => (((x + y) % 5 === 0) ? 0xcfc2ac : 0xede4d3), MAT_MATTE);
      // Warm masthead anchor lantern
      sv.box(20, 47, 11, 22, 49, 13, 0xffc048, MAT_EMISSIVE);
      schoonerProto = buildVoxelMeshGroup(sv, vs, { x: -28 * vs, y: -4 * vs, z: -12 * vs }, mats);
      _DOCK_VOLUME_CACHE.protosByArchetype.set('__schooner_subprop__', schoonerProto);
    }

    const schoonerGroup = cloneCachedVoxelGroup(schoonerProto);
    schoonerGroup.name = 'nearshore_two_masted_schooner_3d';
    const basePos = { x: 1.95, y: -0.34, z: 1.48 };
    schoonerGroup.position.set(basePos.x, basePos.y, basePos.z);
    schoonerGroup.userData.basePos = basePos;
    root.add(schoonerGroup);
    root.userData.mooredSkiffGroup = schoonerGroup;
    root.userData.schoonerBoatGroup = schoonerGroup;
  }
}

/**
 * 6) VolcanicHotSpringSulfurPoolDock
 *    活火山边缘地热温泉黑曜石钓台 + 蒸汽冒泡石灶 (深延水下玄武黑曜石柱与硫磺晶圈 1.665m)
 */
export class VolcanicHotSpringSulfurPoolDock extends FishingPierArchetypeBase {
  constructor() {
    super({
      archetypeId: FISHING_PIER_ARCHETYPE_IDS.VOLCANIC_HOTSPRING,
      className: 'VolcanicHotSpringSulfurPoolDock',
      labelZh: '火山温泉黑曜石灶钓台',
      gridSize: { sx: 88, sy: 88, sz: 64 },
      originVoxel: { ox: 18, oy: 37, oz: 32 },
      waterRippleOffset: { x: 3.24, y: -0.34, z: 0.0 },
    });
  }

  sculptVolume(vol) {
    const deckY = this.originVoxel.oy; // 37 -> 1.665m deep submerged obsidian-basalt pillars
    // 1. Submerged Hexagonal/Columnar Basalt Pillars with Golden-Yellow Sulfur Mineral Waterline Crust
    const pillarCenters = [
      [10, 16], [10, 48],
      [28, 15], [28, 49],
      [48, 16], [48, 48],
      [68, 18], [68, 46],
      [78, 32],
    ];
    for (const [px, pz] of pillarCenters) {
      vol.cylinder(
        px,
        pz,
        0,
        deckY + 1,
        3.6,
        2.9,
        (x, y, z) => {
          // Bright golden-ochre sulfur sinter crust near geothermal waterline (deckY - 11 .. deckY - 5)
          if (y >= deckY - 11 && y <= deckY - 5) {
            return ((x + y + z) & 1) ? 0xa8925c : 0x8c794b;
          }
          if (y <= 5 && ((x * 7 + z * 13) % 5 === 0)) return 0x7d4534; // Deep magma vein glow at seabed
          return ((x * 11 + y * 5 + z * 9) & 3) === 0 ? 0x16161c : 0x23222a;
        },
        MAT_MATTE
      );
    }

    // 2. Fitted Obsidian & Volcanic Basalt Terrace Deck (x = 4..80, z = 13..51) with glowing geothermal cracks
    vol.box(1, deckY - 4, 21, 7, deckY, 43, 0x26242c, MAT_MATTE);
    vol.box(
      6,
      deckY - 2,
      14,
      79,
      deckY + 2,
      50,
      (x, y, z) => {
        if (y === deckY + 2 && (x === 6 || x === 79 || z === 14 || z === 50)) {
          return (x + z) % 4 === 0 ? 0x9e8958 : 0x222026; // Sulfur-dusted obsidian curb
        }
        const crack = ((x * 3 + z * 5) % 29 === 0) && x > 14 && x < 72 && z > 18 && z < 46;
        if (crack && y === deckY + 2) return 0x8a4c38;
        return ((x >> 2) + (z >> 2)) % 2 === 0 ? 0x1f1e26 : 0x2a2833;
      },
      MAT_MATTE
    );
    // Subtle glowing geothermal fissure inlays
    vol.line(20, deckY + 2, 26, 44, deckY + 2, 30, 0.55, 0xff5916, MAT_EMISSIVE);

    // 3. Bubbling Geothermal Steam Stone Stove (蒸汽冒泡石灶: cx = 30, cz = 41)
    const scx = 30;
    const scz = 41;
    // Stratified basalt & sulfur-rimmed fumarole stove body
    vol.cylinder(
      scx,
      scz,
      deckY + 2,
      deckY + 13,
      6.4,
      5.2,
      (x, y, z) => {
        if (y >= deckY + 11) return ((x + z) & 1) ? 0xa38e5b : 0x3b3734;
        return ((x + y + z) % 4 === 0) ? 0x1b1a22 : 0x2e2b33;
      },
      MAT_MATTE
    );
    // Glowing geothermal fumarole fire-mouth facing -Z toward deck center
    vol.box(scx - 2, deckY + 4, scz - 5, scx + 2, deckY + 8, scz - 3, 0xff5412, MAT_EMISSIVE);
    // Boiling mineral hot-spring water basin & bamboo crab/egg steamer basket atop the stone stove!
    vol.cylinder(scx, scz, deckY + 13, deckY + 14, 4.1, 4.1, 0x5bc0be, MAT_EMISSIVE);
    vol.cylinder(
      scx,
      scz,
      deckY + 14,
      deckY + 19,
      3.5,
      3.5,
      (x, y) => (y === deckY + 16 ? 0x7f5539 : (x + y) % 2 === 0 ? 0xc9a26b : 0xb08954),
      MAT_MATTE
    );
    // Side basalt dipping pot bubbling with turquoise geothermal spring water
    vol.cylinder(scx + 8, scz - 1, deckY + 2, deckY + 8, 3.2, 2.8, 0x23222b, MAT_MATTE);
    vol.cylinder(scx + 8, scz - 1, deckY + 8, deckY + 9, 2.3, 2.3, 0x72efdd, MAT_EMISSIVE);

    // 4. Obsidian Wind-Screen Monoliths & Heat-Tempered Iron Rod Rack at Pier Head
    vol.box(12, deckY + 2, 15, 22, deckY + 18, 18, 0x18171f, MAT_MATTE);
    vol.cone(17, 16.5, deckY + 18, deckY + 25, 4.2, 0.8, 0x22202b, MAT_MATTE);
    this.sculptStandardRodRack(vol, 58, deckY + 2, 18, {
      rackWood: 0x2e2a32,
      rod1Color: 0x945742,
      rod2Color: 0xa38b56,
      rodTipX: 85,
    });
  }

  attachDynamicProps(root) {
    const vs = this.voxelSize;
    const deckY = this.originVoxel.oy;
    const stoveX = (30 - this.originVoxel.ox) * vs;
    const stoveZ = (41 - this.originVoxel.oz) * vs;
    const stoveTopY = (deckY + 19.5 - this.originVoxel.oy) * vs;

    const steamGroup = new THREE.Group();
    steamGroup.name = 'volcanic_stove_steam_bubbles_3d';
    steamGroup.position.set(stoveX, stoveTopY, stoveZ);

    const puffs = [];
    for (let i = 0; i < 6; i++) {
      const isBubble = i >= 4;
      const pMat = new THREE.MeshBasicMaterial({
        color: isBubble ? 0x80ffdb : 0xf1f5f9,
        transparent: true,
        opacity: 0.65,
      });
      const r = isBubble ? vs * 0.85 : vs * (1.3 + (i % 3) * 0.45);
      const puff = new THREE.Mesh(_createSteppedVoxelBoxBufferGeometry(r, r, r), pMat);
      puff.userData.phase = i * 0.28;
      puff.userData.offsetX = isBubble ? 0.36 : 0.0;
      puff.userData.isBubble = isBubble;
      steamGroup.add(puff);
      puffs.push(puff);
    }
    root.add(steamGroup);
    root.userData.geothermalSteamGroup = steamGroup;
    root.userData.geothermalSteamPuffs = puffs;
  }
}

/**
 * 7) PlateauCanyonCantileverDeck
 *    断层高原峡谷悬挑原木观瀑钓台 (深嵌岩壁配重石台与 1.80m 斜撑巨木桁架，0 悬空)
 */
export class PlateauCanyonCantileverDeck extends FishingPierArchetypeBase {
  constructor() {
    super({
      archetypeId: FISHING_PIER_ARCHETYPE_IDS.PLATEAU_CANTILEVER,
      className: 'PlateauCanyonCantileverDeck',
      labelZh: '高原裂谷悬挑观瀑钓台',
      gridSize: { sx: 92, sy: 90, sz: 64 },
      originVoxel: { ox: 18, oy: 40, oz: 32 },
      waterRippleOffset: { x: 3.45, y: -0.42, z: 0.0 },
    });
  }

  sculptVolume(vol) {
    const deckY = this.originVoxel.oy; // 40 -> 1.80m deep canyon cliff buttress & diagonal struts
    // 1. Massive Fault-Plateau Limestone Cliff Anchor Buttress on Landward End (x = 1..28, y = 0..deckY+8)
    vol.box(
      1,
      0,
      12,
      27,
      deckY + 3,
      52,
      (x, y, z) => {
        const strata = Math.floor(y / 6) % 3;
        if (strata === 0) return ((x + z) & 1) ? 0x5c554c : 0x6b6358;
        if (strata === 1) return 0x7a7064;
        return 0x4f4941;
      },
      MAT_MATTE
    );
    // Heavy iron-strapped boulder counterweight crib anchoring the cantilever beams (x = 6..20, z = 15..27)
    vol.box(6, deckY + 3, 15, 20, deckY + 12, 27, (x, y, z) => {
      if (x === 6 || x === 20 || z === 15 || z === 27 || y === deckY + 12) return 0x4a321f;
      return ((x + y + z) & 1) ? 0x7d776d : 0x635e56;
    }, MAT_MATTE);

    // 2. Deep Diagonal Canyon Knee-Brace Struts & Twin Cantilevered Spruce Master Trusses (x = 12..85)
    for (const tz of [18, 46]) {
      // Twin massive horizontal cantilevered master logs
      vol.box(8, deckY - 4, tz - 2, 84, deckY - 1, tz + 2, 0x4a3220, MAT_MATTE);
      // Deep diagonal timber raking struts anchored at cliff base (x=14, y=3) supporting outer overhang (x=66, y=deckY-3)
      vol.line(14, 3, tz, 66, deckY - 3, tz, 2.1, 0x3d2818, MAT_MATTE);
      vol.line(22, 12, tz, 80, deckY - 2, tz, 1.7, 0x4f3522, MAT_MATTE);
    }
    // Cross-bracing under-deck X-trusses
    vol.line(36, deckY - 3, 18, 62, deckY - 3, 46, 1.1, 0x452e1d, MAT_MATTE);
    vol.line(36, deckY - 3, 46, 62, deckY - 3, 18, 1.1, 0x452e1d, MAT_MATTE);

    // 3. Cantilevered Highland Spruce Observation & Angling Deck (x = 12..85, z = 14..50)
    for (let px = 12; px <= 84; px += 4) {
      const xEnd = Math.min(84, px + 2);
      vol.box(
        px,
        deckY,
        14,
        xEnd,
        deckY + 2,
        50,
        (x, _y, z) => (((x + z) % 5 === 0) ? 0x6e4b30 : ((px >> 2) & 1) ? 0x875e3c : 0x7a5435),
        MAT_MATTE
      );
    }

    // Carved Highland Waterfall-Overlook Timber Balustrade & Brass Spyglass Stand
    for (const pz of [15, 49]) {
      for (let px = 26; px <= 82; px += 14) {
        vol.box(px, deckY + 2, pz, px + 2, deckY + 12, pz + 1, 0x4f3522, MAT_MATTE);
      }
      vol.box(26, deckY + 10, pz, 83, deckY + 11, pz + 1, 0x69472e, MAT_MATTE);
      vol.box(26, deckY + 6, pz, 83, deckY + 7, pz + 1, 0x593c26, MAT_MATTE);
    }
    // Brass waterfall observation spyglass on tripod at NE corner (x = 78, z = 44)
    vol.cylinder(78, 44, deckY + 2, deckY + 12, 1.0, 1.4, 0x4a3321, MAT_MATTE);
    vol.line(75, deckY + 12, 44, 83, deckY + 14, 44, 0.95, 0xd4a843, MAT_METAL);

    // Tall Highland Wind-Prayer Totem Mast & Mountain Salmon Creel Basket
    vol.cylinder(28, 47, deckY + 2, deckY + 38, 1.25, 0.85, 0x4a3220, MAT_MATTE);
    vol.cylinder(44, 43, deckY + 2, deckY + 9, 2.8, 2.4, 0x8c643e, MAT_MATTE);

    this.sculptStandardRodRack(vol, 64, deckY + 2, 20, {
      rackWood: 0x4f3622,
      rod1Color: 0xc99a45,
      rod2Color: 0x626f78,
      rodTipX: 89,
    });
  }

  attachDynamicProps(root) {
    const vs = this.voxelSize;
    const deckY = this.originVoxel.oy;
    const mastX = (28 - this.originVoxel.ox) * vs;
    const mastZ = (47 - this.originVoxel.oz) * vs;
    const mastTopY = (deckY + 35 - this.originVoxel.oy) * vs;

    const pennantGroup = new THREE.Group();
    pennantGroup.name = 'plateau_wind_prayer_pennant_3d';
    pennantGroup.position.set(mastX, mastTopY, mastZ);

    const flagMesh = new THREE.Mesh(
      _createSteppedVoxelBoxBufferGeometry(vs * 11.0, vs * 3.2, vs * 0.4),
      new THREE.MeshBasicMaterial({ color: 0x8f503e })
    );
    flagMesh.position.set(vs * 5.8, 0, 0);
    pennantGroup.add(flagMesh);
    root.add(pennantGroup);
    root.userData.plateauWindPennant = pennantGroup;
  }
}

export const FISHING_PIER_ARCHETYPE_CLASSES = Object.freeze([
  RiverGorgeTimberAnglerPier,
  CoastalStoneJettyBeacon,
  SylvanLotusWaterPavilion,
  HighlandFrostAnglerCabin,
  OceanDeepwaterSchoonerPier,
  VolcanicHotSpringSulfurPoolDock,
  PlateauCanyonCantileverDeck,
]);

const _PIER_ARCHETYPE_SINGLETONS = Object.freeze({
  [FISHING_PIER_ARCHETYPE_IDS.RIVER_GORGE]: new RiverGorgeTimberAnglerPier(),
  [FISHING_PIER_ARCHETYPE_IDS.COASTAL_STONE]: new CoastalStoneJettyBeacon(),
  [FISHING_PIER_ARCHETYPE_IDS.SYLVAN_LOTUS]: new SylvanLotusWaterPavilion(),
  [FISHING_PIER_ARCHETYPE_IDS.HIGHLAND_FROST]: new HighlandFrostAnglerCabin(),
  [FISHING_PIER_ARCHETYPE_IDS.OCEAN_DEEPWATER]: new OceanDeepwaterSchoonerPier(),
  [FISHING_PIER_ARCHETYPE_IDS.VOLCANIC_HOTSPRING]: new VolcanicHotSpringSulfurPoolDock(),
  [FISHING_PIER_ARCHETYPE_IDS.PLATEAU_CANTILEVER]: new PlateauCanyonCantileverDeck(),
});

export const FISHING_PIER_ARCHETYPE_REGISTRY = _PIER_ARCHETYPE_SINGLETONS;

/**
 * Resolves one of the 7 regional FishingPierArchetypeBase subclasses from a fishing spot object,
 * spotId, biome string, or explicit archetype class name.
 */
export function resolveFishingPierArchetype(spotOrBiome = null) {
  if (spotOrBiome instanceof FishingPierArchetypeBase) return spotOrBiome;

  let spotObj = null;
  let key = '';
  if (typeof spotOrBiome === 'string') {
    const trimmed = spotOrBiome.trim();
    if (_PIER_ARCHETYPE_SINGLETONS[trimmed]) return _PIER_ARCHETYPE_SINGLETONS[trimmed];
    if (typeof FISHING_SPOTS_BY_ID !== 'undefined' && FISHING_SPOTS_BY_ID[trimmed]) {
      spotObj = FISHING_SPOTS_BY_ID[trimmed];
    } else {
      key = trimmed.toLowerCase();
    }
  } else if (spotOrBiome && typeof spotOrBiome === 'object') {
    spotObj = spotOrBiome;
    if (spotObj.pierArchetype && _PIER_ARCHETYPE_SINGLETONS[spotObj.pierArchetype]) {
      return _PIER_ARCHETYPE_SINGLETONS[spotObj.pierArchetype];
    }
  }

  const hay = `${key} ${spotObj?.id || ''} ${spotObj?.biome || ''} ${spotObj?.waterType || ''} ${spotObj?.regionId || ''}`.toLowerCase();

  if (
    hay.includes('volcanic') ||
    hay.includes('sulfur') ||
    hay.includes('fumarole') ||
    hay.includes('hotspring') ||
    hay.includes('geothermal_rift') ||
    hay.includes('caldera') ||
    hay.includes('obsidian_rift')
  ) {
    return _PIER_ARCHETYPE_SINGLETONS[FISHING_PIER_ARCHETYPE_IDS.VOLCANIC_HOTSPRING];
  }

  if (
    hay.includes('ocean') ||
    hay.includes('deepwater') ||
    hay.includes('pelagic') ||
    hay.includes('schooner') ||
    hay.includes('southsea') ||
    hay.includes('bluefin') ||
    hay.includes('outer_sea')
  ) {
    return _PIER_ARCHETYPE_SINGLETONS[FISHING_PIER_ARCHETYPE_IDS.OCEAN_DEEPWATER];
  }

  if (
    hay.includes('plateau') ||
    hay.includes('cantilever') ||
    hay.includes('fault_canyon') ||
    hay.includes('waterfall_cantilever') ||
    hay.includes('overlook') ||
    hay.includes('mesa_canyon')
  ) {
    return _PIER_ARCHETYPE_SINGLETONS[FISHING_PIER_ARCHETYPE_IDS.PLATEAU_CANTILEVER];
  }

  if (
    hay.includes('alpine') ||
    hay.includes('frost') ||
    hay.includes('ice') ||
    hay.includes('snow') ||
    hay.includes('highland') ||
    hay.includes('starfall') ||
    hay.includes('copperanvil')
  ) {
    return _PIER_ARCHETYPE_SINGLETONS[FISHING_PIER_ARCHETYPE_IDS.HIGHLAND_FROST];
  }

  if (
    hay.includes('shipwreck') ||
    hay.includes('coastal') ||
    hay.includes('estuary') ||
    hay.includes('greyhaven') ||
    hay.includes('blackwake') ||
    hay.includes('galleon') ||
    hay.includes('sea') ||
    hay.includes('obsidian') ||
    hay.includes('cinder') ||
    hay.includes('jetty')
  ) {
    return _PIER_ARCHETYPE_SINGLETONS[FISHING_PIER_ARCHETYPE_IDS.COASTAL_STONE];
  }

  if (
    hay.includes('emerald') ||
    hay.includes('druid') ||
    hay.includes('sylvan') ||
    hay.includes('lotus') ||
    hay.includes('lily') ||
    hay.includes('abbey') ||
    hay.includes('travertine') ||
    hay.includes('jade') ||
    hay.includes('karst') ||
    hay.includes('myconid') ||
    hay.includes('pavilion')
  ) {
    return _PIER_ARCHETYPE_SINGLETONS[FISHING_PIER_ARCHETYPE_IDS.SYLVAN_LOTUS];
  }

  return _PIER_ARCHETYPE_SINGLETONS[FISHING_PIER_ARCHETYPE_IDS.RIVER_GORGE];
}

/**
 * Builds a polymorphic regional 0.045m 3D micro-voxel fishing pier & angler shelter
 * (+X forward toward water, deep underwater foundation pilings/masonry, 0 floating).
 */
export function buildFishingDock3DMesh(sharedMats = {}, spotOrArchetype = null) {
  const hint = spotOrArchetype || sharedMats?.spot || sharedMats?.pierArchetype || null;
  const archetype = resolveFishingPierArchetype(hint);
  return archetype.buildMesh(sharedMats);
}

/* ============================================================================
 * 1B. 0.026m High-Precision True 3D Micro-Voxel Four-Utensil Sculpting Suite:
 *     - cast_iron_pot   (铸铁慢炖汤锅)
 *     - charcoal_grill  (果木炭火炙盘)
 *     - stone_oven      (石窑麦香烤炉)
 *     - copper_skillet  (青纹银红铜煎锅)
 *     + Dynamic 3D Micro-Voxel Ingredient Chunks & Live World Station Swapper
 * ========================================================================== */

const _UTENSIL_3D_PROTO_CACHE = new Map();
const _INGREDIENT_3D_PROTO_CACHE = new Map();
const _PLATED_DISH_3D_PROTO_CACHE = new Map();
const _WORLD_COOKING_STATIONS_REGISTRY = new Map();

function _hash3(x, y, z) {
  return (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) & 0xff;
}

function _buildSidePrepButcherBlock(vol) {
  // Cozy oak prep butcher table at x = 42..55, z = 18..38, y = 0..16 (at vs = 0.026m)
  const legCoords = [
    [43, 19],
    [53, 19],
    [43, 35],
    [53, 35],
  ];
  for (const [lx, lz] of legCoords) {
    vol.box(
      lx,
      0,
      lz,
      lx + 1,
      12,
      lz + 1,
      (x, y, z) => ((_hash3(x, y, z) & 3) === 0 ? 0x472f1c : 0x593b24),
      MAT_MATTE
    );
  }
  // Lower oak stretcher shelf (y = 4..5)
  vol.box(
    43,
    4,
    19,
    54,
    5,
    36,
    (x, y, z) => ((x + z + y) % 2 === 0 ? 0x4c321e : 0x5c3e26),
    MAT_MATTE
  );
  // Thick end-grain oak butcher tabletop (y = 12..14)
  vol.box(
    42,
    12,
    18,
    55,
    14,
    37,
    (x, y, z) => {
      if (y === 13 && (x === 42 || x === 55 || z === 18 || z === 37) && ((x + z) % 4 === 0)) {
        return 0x4b5260; // Iron band studs
      }
      const checker = ((x >> 1) + (z >> 1)) % 3;
      if (checker === 0) return 0x7a5333;
      if (checker === 1) return 0x8e623e;
      return 0x6b472a;
    },
    MAT_MATTE
  );
  // Raised light-beechwood chopping board (x = 44..53, z = 23..35, y = 15)
  vol.box(
    44,
    15,
    23,
    53,
    15,
    35,
    (x, _y, z) => {
      const isGroove = x === 44 || x === 53 || z === 23 || z === 35;
      if (isGroove) return 0xb89058;
      return (x + z) % 2 === 0 ? 0xd8b47c : 0xc9a36b;
    },
    MAT_MATTE
  );
  // Wrought-steel chef cleaver resting along back edge of board
  vol.box(52, 16, 19, 53, 18, 22, (x, y) => (y === 18 ? 0xd0dae5 : 0x9aa5b4), MAT_METAL);
  vol.box(52, 16, 17, 52, 17, 19, 0x4a2e1a, MAT_MATTE);
  // Glazed sea-salt & cinder-chili spice crocks at back-left of table (z = 19..22)
  vol.cylinder(45.5, 20.2, 15, 19, 1.5, 1.35, (x, y) => (y === 17 ? 0xd0d7de : 0xf1f3f5), MAT_MATTE);
  vol.cylinder(45.5, 20.2, 19, 20, 1.0, 0.9, 0x9c6f44, MAT_MATTE);
  vol.cylinder(49.2, 20.2, 15, 18, 1.35, 1.25, (x, y) => (y === 16 ? 0x784336 : 0x945343), MAT_MATTE);
  vol.cylinder(49.2, 20.2, 18, 19, 0.95, 0.85, 0x9c6f44, MAT_MATTE);
}

function _buildCobbleCampfireBase(vol, cx, cz, ringRadius = 14.0) {
  // Warm dark charcoal ash bed
  vol.cylinder(
    cx,
    cz,
    0,
    2,
    ringRadius - 1.2,
    ringRadius - 1.6,
    (x, _y, z) => {
      const h = _hash3(x, 1, z) & 3;
      if (h === 0) return 0x24201e;
      if (h === 1) return 0x332c28;
      return 0x1b1817;
    },
    MAT_MATTE
  );

  // 18 sculpted 3D river cobblestones forming rugged circular hearth
  for (let i = 0; i < 18; i++) {
    const ang = (i / 18) * Math.PI * 2;
    const rJit = ringRadius + ((i % 3) - 1) * 0.45;
    const sx = cx + Math.cos(ang) * rJit;
    const sz = cz + Math.sin(ang) * rJit;
    const rx = 2.4 + (i % 2) * 0.55;
    const ry = 2.0 + ((i + 1) % 3) * 0.45;
    const rz = 2.3 + ((i + 2) % 2) * 0.5;
    vol.ellipsoid(
      sx,
      1.9,
      sz,
      rx,
      ry,
      rz,
      (x, y, z) => {
        const h = _hash3(x, y, z) & 7;
        if (y >= 3 && h === 0) return 0x4f5d43; // Mossy highlight
        if (h < 2) return 0x57534c;
        if (h < 5) return 0x6e6960;
        return 0x827c72;
      },
      MAT_MATTE
    );
  }

  // Crisscrossed split oak firewood logs with dark bark & warm split heartwood
  const logSpecs = [
    [cx - 9, 2, cz - 5, cx + 9, 4, cz + 5],
    [cx - 8, 2, cz + 6, cx + 8, 4, cz - 6],
    [cx - 3, 3, cz - 9, cx + 4, 5, cz + 9],
    [cx - 9, 3, cz + 1, cx + 7, 5, cz - 2],
  ];
  for (const [x0, y0, z0, x1, y1, z1] of logSpecs) {
    vol.line(
      x0,
      y0,
      z0,
      x1,
      y1,
      z1,
      1.85,
      (x, y, z) => {
        const dCenter = Math.hypot(x - cx, z - cz);
        if (dCenter < 4.2) return (_hash3(x, y, z) & 1) ? 0x261d18 : 0x3b2316; // Charred center
        if (y >= 4) return (_hash3(x, y, z) & 1) ? 0x8f6239 : 0x78502d; // Split heartwood
        return (_hash3(x, y, z) & 1) ? 0x4a2f1b : 0x5c3b22; // Oak bark
      },
      MAT_MATTE
    );
  }

  // Glowing crimson & golden charcoal bed at center
  vol.ellipsoid(
    cx,
    4.2,
    cz,
    7.6,
    2.5,
    7.6,
    (x, y, z) => {
      const h = _hash3(x, y, z) % 5;
      if (h === 0) return 0xffe066;
      if (h === 1) return 0xff922b;
      if (h === 2) return 0xff5916;
      if (h === 3) return 0xd92b18;
      return 0x302622;
    },
    MAT_EMISSIVE
  );
}

function _createUtensilProtoEntry(utensilId, sharedMats = {}) {
  const canonical =
    typeof normalizeCookingUtensilId === 'function'
      ? normalizeCookingUtensilId(utensilId)
      : utensilId || 'cast_iron_pot';
  const vs = COOKING_UTENSIL_VOXEL_SIZE; // 0.026m high-precision micro-voxels
  const mats = resolveVoxelMaterials(sharedMats);

  // Main static station volume: 60 x 48 x 56 micro-voxels (~1.56m x 1.25m x 1.46m)
  const vol = new MicroVoxelVolume(60, 48, 56);
  const cx = 23;
  const cz = 28;

  _buildSidePrepButcherBlock(vol);

  let dynamicSimmerProto = null;
  let dynamicAccessoryProto = null;
  let meta = {};

  if (canonical === 'cast_iron_pot') {
    _buildCobbleCampfireBase(vol, cx, cz, 14.2);

    // Three wrought-iron tripod legs converging at crown ring (cx, 43, cz)
    const tripodFeet = [
      [cx - 16, cz - 12],
      [cx + 15, cz - 12],
      [cx, cz + 16],
    ];
    for (const [fx, fz] of tripodFeet) {
      vol.line(
        fx,
        0,
        fz,
        cx,
        43,
        cz,
        1.32,
        (x, y, z) => ((_hash3(x, y, z) & 3) === 0 ? 0x3e4452 : 0x282c36),
        MAT_METAL
      );
    }
    vol.cylinder(cx, cz, 42, 45, 2.5, 1.9, 0x484f5e, MAT_METAL);
    // 3D alternating forged iron chain links from crown down to pot bail hook (y = 32..42)
    for (let cy = 32; cy <= 41; cy++) {
      if (cy % 2 === 0) {
        vol.box(cx - 1, cy, cz, cx + 1, cy + 1, cz, 0x626a7a, MAT_METAL);
      } else {
        vol.box(cx, cy, cz - 1, cx, cy + 1, cz + 1, 0x4b5260, MAT_METAL);
      }
    }

    // Thick-walled black cast-iron round-bellied cauldron (y = 10..27)
    for (let py = 10; py <= 27; py++) {
      const t = (py - 10) / 17;
      let outerR = 6.2 + Math.sin(t * Math.PI * 0.86) * 5.6;
      if (py === 25) outerR = 10.1;
      if (py === 26) outerR = 11.0;
      if (py === 27) outerR = 11.5;
      vol.cylinder(
        cx,
        cz,
        py,
        py + 1,
        outerR,
        outerR,
        (x, y, z) => {
          if (y === 19 && ((x + z) % 3 === 0)) return 0xc99b42; // Brass rivet belt
          if (y >= 26) return ((x + z) & 1) ? 0x393f4c : 0x2b303b;
          const h = _hash3(x, y, z) % 4;
          if (h === 0) return 0x1c2028;
          if (h === 1) return 0x262b35;
          if (h === 2) return 0x303642;
          return 0x222630;
        },
        MAT_METAL
      );
      // Hollow out cauldron interior above thick cast-iron base (y >= 13)
      if (py >= 13) {
        const innerR = Math.max(3.5, outerR - 1.9);
        vol.cylinder(cx, cz, py, py + 1, innerR, innerR, 0);
      }
    }

    // Double forged side lug handles (双耳!) on -X and +X flanks (y = 20..24)
    for (const dir of [-1, 1]) {
      const hx0 = dir < 0 ? cx - 14 : cx + 11;
      const hx1 = dir < 0 ? cx - 11 : cx + 14;
      vol.box(hx0, 20, cz - 2, hx1, 24, cz + 2, 0x383e4b, MAT_METAL);
      const holeX0 = dir < 0 ? cx - 13 : cx + 12;
      const holeX1 = dir < 0 ? cx - 12 : cx + 13;
      vol.carve(holeX0, 21, cz - 1, holeX1, 23, cz + 1);
    }

    // Arched wrought-iron bail handle spanning z = cz - 11 .. cz + 11 up to y = 32
    for (let dz = -11; dz <= 11; dz++) {
      const archY = 27 + Math.round(Math.cos((dz / 11) * (Math.PI * 0.5)) * 5.2);
      vol.box(
        cx,
        archY,
        cz + dz,
        cx,
        archY + 1,
        cz + dz,
        (dz & 1) ? 0x505766 : 0x3d4350,
        MAT_METAL
      );
    }

    // Separate animated 3D micro-voxel simmering golden broth + floating chunks + diagonal wooden ladle!
    const soupVol = new MicroVoxelVolume(24, 16, 24);
    const scx = 12;
    const scz = 12;
    soupVol.cylinder(
      scx,
      scz,
      1,
      4,
      9.4,
      9.5,
      (x, y, z) => {
        const d = Math.hypot(x - scx, z - scz);
        const ring = Math.round(d * 1.4 + ((x ^ z) & 1));
        if (y === 3 && d > 8.4) return 0xffe8a3; // Rim simmer foam
        if (ring % 3 === 0) return 0xffc43d;
        if (ring % 3 === 1) return 0xf09319;
        return 0xd97706;
      },
      MAT_EMISSIVE
    );
    // Sculpted 3D carrot cubes, braised meat chunks, emerald herbs & cream bubbles floating atop broth
    soupVol.box(scx - 5, 3, scz - 3, scx - 3, 5, scz - 1, 0xb87e54, MAT_MATTE); // Carrot chunk 1
    soupVol.box(scx + 3, 3, scz + 2, scx + 5, 5, scz + 4, 0xa6714b, MAT_MATTE); // Carrot chunk 2
    soupVol.box(scx - 2, 3, scz + 4, scx + 1, 5, scz + 6, 0x7c3419, MAT_MATTE); // Braised meat
    soupVol.box(scx + 2, 3, scz - 5, scx + 4, 5, scz - 3, 0x8f3f20, MAT_MATTE); // Braised meat 2
    soupVol.box(scx - 1, 4, scz - 2, scx + 1, 5, scz, 0x5c940d, MAT_MATTE); // Herb leaf
    soupVol.box(scx - 6, 4, scz + 1, scx - 4, 5, scz + 2, 0x74b816, MAT_MATTE); // Rosemary sprig
    soupVol.sphere(scx + 1, 4, scz + 1, 1.3, 0xfff3bf, MAT_EMISSIVE); // Broth bubble
    soupVol.sphere(scx - 3, 4, scz - 5, 1.1, 0xffe8a3, MAT_EMISSIVE); // Broth bubble
    // Diagonal carved long oak ladle resting out of the simmering soup
    soupVol.cylinder(scx + 1, scz + 1, 2, 4, 2.4, 2.7, 0x7c4e29, MAT_MATTE);
    soupVol.cylinder(scx + 1, scz + 1, 3, 4, 1.6, 1.6, 0xffd43b, MAT_EMISSIVE);
    soupVol.line(
      scx + 2,
      3,
      scz,
      scx + 10,
      14,
      scz - 8,
      0.95,
      (x, y) => ((x + y) % 2 === 0 ? 0x9c6638 : 0x7d4f28),
      MAT_MATTE
    );

    dynamicSimmerProto = buildVoxelMeshGroup(
      soupVol,
      vs,
      { x: -scx * vs, y: 0, z: -scz * vs },
      mats
    );

    meta = {
      utensilId: canonical,
      simmerBaseY: 22.2 * vs,
      flamePositions: [
        { x: -0.10, y: 0.14, z: -0.06, s: 1.15, phase: 0.0 },
        { x: 0.10, y: 0.14, z: 0.07, s: 1.05, phase: 1.1 },
        { x: 0.05, y: 0.15, z: -0.10, s: 1.25, phase: 2.3 },
        { x: -0.08, y: 0.14, z: 0.09, s: 1.0, phase: 3.6 },
        { x: 0.0, y: 0.16, z: 0.0, s: 1.35, phase: 4.8 },
      ],
      steamOrigin: { x: 0, y: 0.72, z: 0 },
      sparkCount: 6,
      sparkOrigin: { x: 0, y: 0.16, z: 0 },
      cookSlots: [
        { x: -0.11, y: 0.66, z: 0.07 },
        { x: 0.10, y: 0.66, z: 0.08 },
        { x: -0.09, y: 0.67, z: -0.09 },
        { x: 0.11, y: 0.67, z: -0.07 },
        { x: 0.0, y: 0.68, z: 0.01 },
      ],
    };
  } else if (canonical === 'charcoal_grill') {
    // Coursed bluestone rectangular charcoal hearth trough (x = 7..39, z = 15..41, y = 0..14)
    vol.box(
      6,
      0,
      14,
      40,
      2,
      42,
      (x, y, z) => ((_hash3(x, y, z) & 1) ? 0x3b424f : 0x495263),
      MAT_MATTE
    );
    vol.box(
      7,
      2,
      15,
      39,
      14,
      41,
      (x, y, z) => {
        // Forged iron corner bindings with brass rivets
        const nearCornerX = x <= 8 || x >= 38;
        const nearCornerZ = z <= 16 || z >= 40;
        if (nearCornerX && nearCornerZ) {
          return y % 4 === 0 ? 0xd4a44a : 0x282d38;
        }
        // Coursed stone ashlar mortar seams
        if (y % 3 === 0) return 0x2b313b;
        const rowShift = (Math.floor(y / 3) % 2) * 3;
        if ((x + z + rowShift) % 6 === 0) return 0x303742;
        const blockHash = _hash3(Math.floor((x + rowShift) / 6), Math.floor(y / 3), Math.floor(z / 6)) % 4;
        if (blockHash === 0) return 0x4d596b;
        if (blockHash === 1) return 0x5c697d;
        if (blockHash === 2) return 0x414b59;
        return 0x69778c;
      },
      MAT_MATTE
    );
    // Carve inner charcoal trough pit (x = 10..36, y = 7..14, z = 18..38)
    vol.carve(10, 7, 18, 36, 14, 38);
    // Carve front arched air-draft vent (x = 20..26, y = 2..7, z = 38..41) & fill glowing draft coals
    vol.carve(20, 2, 38, 26, 7, 41);
    vol.box(20, 2, 37, 26, 4, 39, (x, _y, z) => ((x + z) & 1 ? 0xff6b1a : 0xd92b18), MAT_EMISSIVE);

    // Sculpted fruitwood glowing red-hot charcoal chunks inside trough (y = 7..12)
    for (let gx = 10; gx <= 36; gx++) {
      for (let gz = 18; gz <= 38; gz++) {
        const lumpH = 9 + (_hash3(gx >> 1, 5, gz >> 1) % 4);
        for (let gy = 7; gy <= lumpH; gy++) {
          const h = _hash3(gx, gy, gz) % 7;
          if (gy === lumpH && h === 0) {
            vol.set(gx, gy, gz, 0xd0cbc4, MAT_MATTE); // White fruitwood ash edge
          } else if (h <= 1) {
            vol.set(gx, gy, gz, 0x292220, MAT_MATTE); // Dark charred applewood lump
          } else if (h === 2) {
            vol.set(gx, gy, gz, 0xd92618, MAT_EMISSIVE);
          } else if (h <= 4) {
            vol.set(gx, gy, gz, 0xff5c14, MAT_EMISSIVE);
          } else {
            vol.set(gx, gy, gz, 0xffc93c, MAT_EMISSIVE);
          }
        }
      }
    }

    // Heavy wrought-iron grill frame & forged side handles (y = 14..15)
    vol.box(8, 14, 16, 38, 15, 17, 0x242832, MAT_METAL);
    vol.box(8, 14, 39, 38, 15, 40, 0x242832, MAT_METAL);
    vol.box(8, 14, 16, 9, 15, 40, 0x242832, MAT_METAL);
    vol.box(37, 14, 16, 38, 15, 40, 0x242832, MAT_METAL);
    // Left & right forged iron grip handles
    vol.box(5, 15, 24, 8, 16, 25, 0x383e4c, MAT_METAL);
    vol.box(5, 15, 31, 8, 16, 32, 0x383e4c, MAT_METAL);
    vol.box(5, 15, 24, 6, 16, 32, 0x4c5466, MAT_METAL);
    vol.box(38, 15, 24, 41, 16, 25, 0x383e4c, MAT_METAL);
    vol.box(38, 15, 31, 41, 16, 32, 0x383e4c, MAT_METAL);
    vol.box(40, 15, 24, 41, 16, 32, 0x4c5466, MAT_METAL);

    // 9 parallel wrought-iron grill grate bars with open gaps over glowing embers!
    for (let bx = 11; bx <= 35; bx += 3) {
      vol.box(
        bx,
        14,
        18,
        bx + 1,
        15,
        38,
        (_x, _y, z) => (z % 4 === 0 ? 0x1c1f26 : 0x363c48),
        MAT_METAL
      );
    }

    // 3D Sculpted Char-Grilled Whole Rainbow Trout on front half of grate (x = 11..28, z = 29..36, y = 16..19)
    vol.ellipsoid(
      19.5,
      17.2,
      32.5,
      7.2,
      1.9,
      3.0,
      (x, y, z) => {
        // Crispy diagonal dark grill sear marks!
        if ((x + z) % 4 === 0 && y >= 17) return 0x381d0e;
        if (z === 35 || z === 30) return 0xc47e6a; // Rosy rainbow trout lateral stripe
        return ((x ^ y) & 1) ? 0xd68536 : 0xba6b24;
      },
      MAT_MATTE
    );
    // Splayed crispy fish tail fin at x = 27..30
    vol.box(27, 16, 31, 29, 18, 34, 0xb86420, MAT_MATTE);
    vol.set(30, 17, 30, 0x8f4914, MAT_MATTE);
    vol.set(30, 17, 35, 0x8f4914, MAT_MATTE);
    vol.set(13, 18, 33, 0x1d1f24, MAT_METAL); // Roasted trout eye

    // 3D Sculpted Thick-Cut Bone-In Tomahawk Rib Steak on back half of grate (x = 18..34, z = 19..27, y = 16..19)
    vol.ellipsoid(
      25.5,
      17.4,
      23.0,
      6.6,
      2.1,
      3.8,
      (x, y, z) => {
        // Cross-hatch diamond sear marks on top
        if (y >= 18 && ((x + z) % 4 === 0 || (x - z + 40) % 5 === 0)) return 0x2e1309;
        const dEdge = Math.hypot((x - 25.5) / 6.6, (z - 23.0) / 3.8);
        if (dEdge > 0.84) return 0xebb448; // Golden crispy fat cap
        if (y === 16) return 0x9e5244; // Juicy medium-rare side peek
        return ((x + z) & 1) ? 0x8c371c : 0x732a14;
      },
      MAT_MATTE
    );
    // Clean ivory rib bone jutting out of the tomahawk steak
    vol.line(31, 17, 22, 37, 18, 19, 1.15, (x) => (x % 2 === 0 ? 0xf5efe0 : 0xe3d7be), MAT_MATTE);
    // Fresh green rosemary herb sprig atop steak
    vol.line(23, 19, 22, 28, 19, 24, 0.7, 0x66a80f, MAT_MATTE);

    // Separate pulsing 3D glowing coal wave mesh inside trough
    const coalPulseVol = new MicroVoxelVolume(26, 5, 20);
    for (let i = 0; i < 16; i++) {
      const px = 3 + ((i * 7) % 20);
      const pz = 2 + ((i * 11) % 16);
      coalPulseVol.sphere(
        px,
        2,
        pz,
        1.5,
        (x, y, z) => ((x + y + z) % 2 === 0 ? 0xffe066 : 0xff6b1a),
        MAT_EMISSIVE
      );
    }
    dynamicSimmerProto = buildVoxelMeshGroup(
      coalPulseVol,
      vs,
      { x: -13 * vs, y: 0, z: -10 * vs },
      mats
    );

    meta = {
      utensilId: canonical,
      simmerBaseY: 10.6 * vs,
      isEmberPulse: true,
      flamePositions: [
        { x: -0.18, y: 0.34, z: 0.04, s: 0.75, phase: 0.3 },
        { x: 0.02, y: 0.34, z: -0.08, s: 0.82, phase: 1.7 },
        { x: 0.16, y: 0.34, z: 0.09, s: 0.72, phase: 3.1 },
        { x: -0.06, y: 0.34, z: 0.12, s: 0.68, phase: 4.4 },
      ],
      steamOrigin: { x: 0.0, y: 0.52, z: 0.0 },
      sparkCount: 12,
      sparkOrigin: { x: 0.0, y: 0.42, z: 0.0 },
      cookSlots: [
        { x: -0.22, y: 0.46, z: -0.14 },
        { x: -0.04, y: 0.50, z: 0.14 },
        { x: 0.18, y: 0.47, z: 0.15 },
        { x: -0.20, y: 0.47, z: 0.12 },
        { x: 0.04, y: 0.52, z: -0.03 },
      ],
    };
  } else if (canonical === 'stone_oven') {
    // Lower coursed grey granite pedestal (x = 7..39, z = 11..40, y = 0..12)
    vol.box(
      7,
      0,
      11,
      39,
      12,
      40,
      (x, y, z) => {
        if (y % 3 === 0) return 0x3b3834;
        const shift = (Math.floor(y / 3) % 2) * 3;
        if ((x + z + shift) % 6 === 0) return 0x45413c;
        const h = _hash3(Math.floor((x + shift) / 6), Math.floor(y / 3), Math.floor(z / 6)) % 4;
        if (h === 0) return 0x6e6961;
        if (h === 1) return 0x7d786f;
        if (h === 2) return 0x5c5851;
        return 0x8a847a;
      },
      MAT_MATTE
    );
    // Carve front vaulted firewood storage niche (x = 16..30, y = 1..9, z = 30..40) & stack oak logs inside
    for (let x = 16; x <= 30; x++) {
      for (let y = 1; y <= 9; y++) {
        const dx = (x - 23) / 7.2;
        const dy = (y - 5) / 4.4;
        if (y <= 5 || dx * dx + dy * dy <= 1.0) {
          vol.carve(x, y, 31, x, y, 40);
        }
      }
    }
    for (const [lx, ly] of [
      [18.5, 2.5],
      [23.0, 2.5],
      [27.5, 2.5],
      [20.5, 5.5],
      [25.5, 5.5],
    ]) {
      vol.line(
        lx,
        ly,
        32,
        lx,
        ly,
        39,
        1.75,
        (_x, _y, z) => (z >= 39 ? 0xb08252 : 0x593920),
        MAT_MATTE
      );
    }

    // Projecting limestone baking hearth slab (x = 6..40, z = 10..43, y = 12..14)
    vol.box(
      6,
      12,
      10,
      40,
      14,
      43,
      (x, y, z) => {
        if (y === 14 && (x + z) % 5 === 0) return 0x756d61;
        return ((x ^ z) & 1) ? 0x999082 : 0x877f72;
      },
      MAT_MATTE
    );

    // 3D Semicircular Staggered Red-Brick Dome (cx = 23, cz = 25, y = 15..33, outerR = 15.5)
    const domeCx = 23;
    const domeCz = 25;
    for (let y = 15; y <= 33; y++) {
      const dy = (y - 15) / 18.0;
      for (let z = 9; z <= 41; z++) {
        const dz = (z - domeCz) / 15.5;
        for (let x = 7; x <= 39; x++) {
          const dx = (x - domeCx) / 15.6;
          const rNorm = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (rNorm <= 1.0 && rNorm >= 0.71) {
            // Running-bond terracotta red brick courses + light lime-mortar joints!
            const isMortarY = (y - 15) % 3 === 0;
            const courseIdx = Math.floor((y - 15) / 3);
            const ang = Math.atan2(z - domeCz, x - domeCx);
            const brickSeg = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 18 + (courseIdx % 2) * 0.5);
            const segFrac = (((ang + Math.PI) / (Math.PI * 2)) * 18 + (courseIdx % 2) * 0.5) - brickSeg;
            if (isMortarY || segFrac < 0.13) {
              vol.set(x, y, z, 0xbdb2a0, MAT_MATTE);
            } else {
              const bh = _hash3(brickSeg, courseIdx, y) % 4;
              const brickCol =
                bh === 0 ? 0x8f4733 : bh === 1 ? 0xa3543e : bh === 2 ? 0x7a3b2a : 0xb3634b;
              vol.set(x, y, z, brickCol, MAT_MATTE);
            }
          }
        }
      }
    }

    // Carve arched front oven mouth (+Z portal at z = 34..42, x = 17..29, y = 15..24) + granite voussoir arch stones
    for (let z = 34; z <= 41; z++) {
      for (let y = 15; y <= 26; y++) {
        for (let x = 15; x <= 31; x++) {
          const dx = (x - domeCx) / 6.0;
          const dy = Math.max(0, y - 19) / 5.4;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (y <= 19 ? Math.abs(x - domeCx) <= 5.5 : dist <= 0.96) {
            vol.set(x, y, z, 0); // Open oven mouth into glowing chamber!
          } else if (z >= 38 && (y <= 19 ? Math.abs(x - domeCx) <= 7.2 : dist <= 1.24)) {
            vol.set(x, y, z, ((x + y) & 1) ? 0x8f887d : 0x736d64, MAT_MATTE); // Arch voussoir stones
          }
        }
      }
    }

    // Glowing hearth embers & burning logs inside the vaulted baking chamber (z = 17..29, y = 15..19)
    vol.ellipsoid(
      domeCx,
      16.2,
      22.5,
      7.4,
      1.9,
      5.2,
      (x, y, z) => {
        const h = _hash3(x, y, z) % 4;
        if (h === 0) return 0xffe066;
        if (h === 1) return 0xff881a;
        if (h === 2) return 0xff4512;
        return 0xd92314;
      },
      MAT_EMISSIVE
    );
    for (const [fx, fz, fh] of [
      [domeCx - 3.5, 21.5, 22.5],
      [domeCx + 3.5, 21.5, 22.0],
      [domeCx, 20.0, 23.2],
    ]) {
      vol.cone(fx, fz, 16, fh, 2.2, 0.4, (_x, y) => (y >= 20 ? 0xffe066 : 0xff6b1a), MAT_EMISSIVE);
    }

    // Smoking red-brick chimney rising from rear-left of dome (x = 13..18, z = 15..20, y = 27..43)
    vol.box(
      13,
      27,
      15,
      18,
      41,
      20,
      (x, y, z) => {
        if (y % 3 === 0) return 0xbab09e;
        return ((x + z + y) & 1) ? 0xb5422a : 0x96321e;
      },
      MAT_MATTE
    );
    vol.box(12, 41, 14, 19, 43, 21, (x, y) => (y === 43 ? 0x5c5852 : 0x7d776e), MAT_MATTE);
    vol.carve(15, 29, 17, 16, 43, 18); // Hollow chimney flue

    // Separate animated 3D Wooden Baker's Peel + Golden Lattice Pie + Round Artisan Boule Bread!
    const peelVol = new MicroVoxelVolume(16, 10, 30);
    // Beechwood peel blade (x = 3..13, y = 1, z = 1..17) + long wooden handle (x = 7..8, y = 1..2, z = 17..29)
    peelVol.box(
      3,
      1,
      2,
      13,
      1,
      17,
      (x, _y, z) => ((x + z) % 2 === 0 ? 0xd4ad73 : 0xc2985e),
      MAT_MATTE
    );
    peelVol.box(4, 1, 1, 12, 1, 2, 0xb88d52, MAT_MATTE);
    peelVol.box(7, 1, 17, 9, 2, 29, (_x, _y, z) => (z % 3 === 0 ? 0x8c5e34 : 0xa67344), MAT_MATTE);

    // 1) Golden Lattice Pastry Pie on front of peel (cx = 7.5, cz = 12.5, y = 2..5)
    peelVol.cylinder(7.5, 12.5, 2, 4, 3.6, 4.0, 0xd99429, MAT_MATTE);
    peelVol.cylinder(
      7.5,
      12.5,
      4,
      5,
      3.9,
      3.9,
      (x, _y, z) => {
        const d = Math.hypot(x - 7.5, z - 12.5);
        if (d >= 3.1) return 0xf0b44c; // Fluted golden pie crust rim
        // Golden lattice pastry strips over ruby berry-meat filling!
        if ((x + z) % 2 === 0) return 0xffcf66;
        return 0xa82020;
      },
      MAT_MATTE
    );

    // 2) Plump Round Wheat Boule Bread Loaf on inner half of peel (cx = 8.5, cz = 5.2, y = 2..6)
    peelVol.ellipsoid(
      8.5,
      3.4,
      5.2,
      3.4,
      2.4,
      3.2,
      (x, y, z) => {
        if (y >= 5 && (Math.abs(x - 8.5) < 0.8 || Math.abs(z - 5.2) < 0.8)) {
          return 0xffe082; // Golden oven-spring cross score!
        }
        if (y >= 4 && ((x * 3 + z * 5) % 4 === 0)) return 0xf2eadc; // Artisan flour dusting
        return ((x + y) & 1) ? 0xc97828 : 0xb3641c;
      },
      MAT_MATTE
    );

    dynamicAccessoryProto = buildVoxelMeshGroup(
      peelVol,
      vs,
      { x: -8 * vs, y: 0, z: -2 * vs },
      mats
    );

    meta = {
      utensilId: canonical,
      accessoryBasePos: { x: 0, y: 14.1 * vs, z: -2 * vs },
      isOvenPeel: true,
      flamePositions: [
        { x: -0.08, y: 0.44, z: -0.14, s: 1.05, phase: 0.4 },
        { x: 0.08, y: 0.44, z: -0.14, s: 0.98, phase: 1.9 },
        { x: 0.0, y: 0.45, z: -0.18, s: 1.2, phase: 3.4 },
      ],
      steamOrigin: { x: -0.19, y: 1.13, z: -0.27 }, // Right out of the smoking red-brick chimney!
      sparkCount: 7,
      sparkOrigin: { x: 0.0, y: 0.44, z: 0.22 },
      cookSlots: [
        { x: -0.09, y: 0.44, z: 0.36 },
        { x: 0.11, y: 0.44, z: 0.34 },
        { x: -0.12, y: 0.44, z: 0.18 },
        { x: 0.12, y: 0.44, z: 0.18 },
        { x: 0.0, y: 0.48, z: 0.26 },
      ],
    };
  } else if (canonical === 'campfire_iron_skewer') {
    vol.cylinder(cx, cz, 0, 3, 14.5, 15.2, 0x3b3530, MAT_MATTE);
    for (let a = 0; a < 12; a++) {
      const ang = (a * Math.PI * 2) / 12;
      vol.box(Math.round(cx + Math.cos(ang) * 11) - 1, 2, Math.round(cz + Math.sin(ang) * 11) - 1, Math.round(cx + Math.cos(ang) * 11) + 1, 5, Math.round(cz + Math.sin(ang) * 11) + 1, 0x5c5852, MAT_MATTE);
    }
    vol.cylinder(cx, cz, 2, 4, 8.5, 8.5, 0xff5400, MAT_EMISSIVE);
    vol.box(cx - 12, 3, cz - 1, cx - 10, 19, cz + 1, 0x3b4048, MAT_METAL);
    vol.box(cx + 10, 3, cz - 1, cx + 12, 19, cz + 1, 0x3b4048, MAT_METAL);
    vol.box(cx - 14, 17, cz, cx + 15, 18, cz + 1, 0x767f8c, MAT_METAL);
    vol.box(cx - 7, 15, cz - 2, cx + 7, 20, cz + 3, (x) => ((x & 1) ? 0xc96a24 : 0xa85016), MAT_MATTE);
    meta = {
      utensilId: canonical,
      flamePositions: [
        { x: -0.07, y: 0.11, z: 0.0, s: 1.05, phase: 0.1 },
        { x: 0.07, y: 0.11, z: 0.0, s: 1.0, phase: 1.7 },
      ],
      steamOrigin: { x: 0, y: 0.52, z: 0 },
      sparkCount: 10,
      sparkOrigin: { x: 0, y: 0.22, z: 0 },
      cookSlots: [{ x: 0, y: 0.46, z: 0 }],
    };
  } else if (canonical === 'bamboo_steamer') {
    vol.cylinder(cx, cz, 0, 4, 13.0, 13.5, 0x2f343d, MAT_METAL);
    vol.cylinder(cx, cz, 4, 10, 12.2, 11.2, 0x343a42, MAT_METAL);
    vol.cylinder(cx, cz, 10, 16, 11.4, 11.4, (_x, y) => (y === 13 ? 0x5c8a3c : 0xc8a45d), MAT_MATTE);
    vol.cylinder(cx, cz, 16, 22, 11.4, 11.4, (_x, y) => (y === 19 ? 0x5c8a3c : 0xd4b26a), MAT_MATTE);
    vol.cylinder(cx, cz, 22, 25, 10.8, 7.5, 0xb8924a, MAT_MATTE);
    vol.box(cx - 2, 25, cz - 1, cx + 2, 27, cz + 1, 0x7c5c28, MAT_MATTE);
    meta = {
      utensilId: canonical,
      flamePositions: [{ x: 0.0, y: 0.08, z: 0.0, s: 0.85, phase: 0.4 }],
      steamOrigin: { x: 0, y: 0.68, z: 0 },
      sparkCount: 4,
      sparkOrigin: { x: 0, y: 0.16, z: 0 },
      cookSlots: [{ x: 0, y: 0.58, z: 0 }],
    };
  } else if (canonical === 'oak_aging_cask') {
    vol.box(cx - 10, 0, cz - 9, cx - 7, 7, cz + 9, 0x4a311e, MAT_MATTE);
    vol.box(cx + 7, 0, cz - 9, cx + 10, 7, cz + 9, 0x4a311e, MAT_MATTE);
    for (let bx = cx - 12; bx <= cx + 12; bx++) {
      const u = (bx - cx) / 12.5;
      const rad = Math.round(8.2 + (1 - u * u) * 2.4);
      const isHoop = Math.abs(bx - (cx - 8)) <= 1 || Math.abs(bx - (cx + 8)) <= 1 || bx === cx;
      const col = isHoop ? 0x3f4652 : ((bx & 1) ? 0x7c512d : 0x6b4423);
      vol.box(bx, 6, cz - rad, bx, 6 + rad * 2, cz + rad, col, isHoop ? MAT_METAL : MAT_MATTE);
    }
    vol.box(cx - 1, 10, cz + 10, cx + 1, 13, cz + 13, 0xd4a84f, MAT_METAL);
    vol.box(cx - 1, 26, cz - 1, cx + 1, 30, cz + 1, 0xa5f3fc, MAT_EMISSIVE);
    meta = {
      utensilId: canonical,
      flamePositions: [],
      steamOrigin: { x: 0, y: 0.78, z: 0 },
      sparkCount: 0,
      sparkOrigin: { x: 0, y: 0.5, z: 0 },
      cookSlots: [{ x: 0, y: 0.62, z: 0 }],
    };
  } else {
    // 4) copper_skillet (青纹银红铜煎锅): Wrought-iron trivet stand + hammered copper & veinsilver rim skillet + melting butter & seared fillets
    _buildCobbleCampfireBase(vol, cx, cz, 12.8);

    // Wrought-iron three-legged trivet brazier stand (y = 0..14)
    const trivetAngles = [0.35, 2.45, 4.55];
    for (const ang of trivetAngles) {
      const lx = cx + Math.cos(ang) * 11.8;
      const lz = cz + Math.sin(ang) * 11.8;
      vol.line(lx, 0, lz, cx + Math.cos(ang) * 10.6, 14, cz + Math.sin(ang) * 10.6, 1.35, 0x262a34, MAT_METAL);
      // Scrolled outward iron foot pad
      vol.sphere(cx + Math.cos(ang) * 13.0, 1.2, cz + Math.sin(ang) * 13.0, 1.4, 0x383e4c, MAT_METAL);
      // Inward pot-support iron prong
      vol.line(
        cx + Math.cos(ang) * 10.6,
        13,
        cz + Math.sin(ang) * 10.6,
        cx + Math.cos(ang) * 6.0,
        13,
        cz + Math.sin(ang) * 6.0,
        1.0,
        0x343a47,
        MAT_METAL
      );
    }
    // Forged circular trivet ring at y = 12..13
    for (let deg = 0; deg < 360; deg += 5) {
      const rad = (deg * Math.PI) / 180;
      const rx = cx + Math.cos(rad) * 10.8;
      const rz = cz + Math.sin(rad) * 10.8;
      vol.box(rx - 0.7, 12, rz - 0.7, rx + 0.7, 13, rz + 0.7, 0x2d323e, MAT_METAL);
    }

    // Hammered Red-Copper Skillet with Dwarven Veinsilver Rim & Inner Lining (y = 14..20)
    for (let py = 14; py <= 20; py++) {
      const t = (py - 14) / 6;
      const outerR = 9.8 + t * 2.8;
      vol.cylinder(
        cx,
        cz,
        py,
        py + 1,
        outerR,
        outerR,
        (x, y, z) => {
          // Gleaming Dwarven Veinsilver rim inlay along top lip (y >= 19)!
          if (y >= 19) {
            return ((x + z) & 1) ? 0xd5dfe6 : 0xa8b8c4;
          }
          // Multi-facet hammered red-copper & rose-gold dimples!
          const h = _hash3(x, y, z) % 4;
          if (h === 0) return 0xb54e24;
          if (h === 1) return 0xad6c49;
          if (h === 2) return 0xc2805a;
          return 0x9c3f1a;
        },
        MAT_METAL
      );
      if (py >= 16) {
        const innerR = outerR - 1.7;
        vol.cylinder(cx, cz, py, py + 1, innerR, innerR, 0);
      }
    }
    // Veinsilver-lined inner skillet floor (y = 15) + sizzling golden melted butter pool (y = 16)
    vol.cylinder(cx, cz, 15, 16, 9.0, 9.0, (x, _y, z) => (((x + z) & 1) ? 0xb8d0eb : 0x96b2d1), MAT_METAL);
    vol.cylinder(
      cx,
      cz,
      16,
      17,
      8.6,
      8.6,
      (x, _y, z) => {
        const d = Math.hypot(x - cx, z - cz);
        if (d > 7.3 && ((x * 5 + z * 7) % 3 === 0)) return 0xfff9db; // Foamy butter sizzle edge
        return ((x + z) % 3 === 0) ? 0xffe066 : 0xf5b82e;
      },
      MAT_EMISSIVE
    );

    // Brass-riveted handle flange & long angled hammered-copper + ironwood handle (-X/+Z direction: x = 12 -> 1, z = 28 -> 35)
    vol.box(cx - 13, 17, cz - 2, cx - 11, 19, cz + 2, 0xd9a84a, MAT_METAL);
    vol.line(
      cx - 12,
      18,
      cz,
      1,
      24,
      cz + 6,
      1.45,
      (x) => {
        if (x >= cx - 15) return 0xad6c49; // Copper neck
        if (x <= 3) return 0xd2dce3; // Veinsilver pommel ferrule
        return (x & 1) ? 0x4f321d : 0x633f25; // Seasoned ironwood grip
      },
      MAT_METAL
    );
    // Veinsilver hanging loop at end of skillet handle
    vol.cylinder(1, cz + 6, 24, 25, 1.8, 1.8, 0xd2dce3, MAT_METAL);
    vol.set(1, 24, cz + 6, 0);

    // Two 3D Sculpted Crispy Pan-Seared Fish Fillets inside the skillet (y = 17..19)
    // Fillet 1 (back-right)
    vol.ellipsoid(
      cx + 2.5,
      17.6,
      cz - 3.0,
      4.6,
      1.5,
      2.3,
      (x, y, z) => {
        if (y >= 18) return ((x + z) % 3 === 0) ? 0xb85d19 : 0xe69532; // Crispy golden-brown Maillard crust
        return ((x ^ z) & 1) ? 0xf5ebe0 : 0xd9a189; // Flaky pearlescent white/salmon flesh
      },
      MAT_MATTE
    );
    // Fillet 2 (front-right)
    vol.ellipsoid(
      cx + 1.5,
      17.6,
      cz + 3.2,
      4.4,
      1.5,
      2.2,
      (x, y, z) => {
        if (y >= 18) return ((x - z + 20) % 3 === 0) ? 0xad5314 : 0xde8b28;
        return ((x + z) & 1) ? 0xf5ece4 : 0xd4947d;
      },
      MAT_MATTE
    );
    // Fresh green herb sprigs & lemon wedge garnish in skillet
    vol.line(cx + 1, 19, cz - 3, cx + 4, 19, cz - 2, 0.65, 0x66a80f, MAT_MATTE);
    vol.box(cx + 5, 17, cz, cx + 7, 18, cz + 1, 0xffe066, MAT_MATTE);

    // Separate animated 3D Melting Golden Butter Cube + Foamy Sizzle Ring!
    const butterVol = new MicroVoxelVolume(10, 7, 10);
    butterVol.cylinder(
      5,
      5,
      1,
      2,
      3.6,
      3.6,
      (x, _y, z) => (((x + z) & 1) ? 0xfff9db : 0xffe066),
      MAT_EMISSIVE
    );
    butterVol.box(
      3,
      2,
      3,
      6,
      5,
      6,
      (x, y, z) => (y === 5 ? 0xfff3bf : ((x + z) & 1) ? 0xffd43b : 0xfcc419),
      MAT_MATTE
    );
    dynamicSimmerProto = buildVoxelMeshGroup(
      butterVol,
      vs,
      { x: -5 * vs, y: 0, z: -5 * vs },
      mats
    );

    meta = {
      utensilId: canonical,
      simmerBaseY: 16.1 * vs,
      simmerBaseX: -3.2 * vs,
      simmerBaseZ: -0.4 * vs,
      isMeltingButter: true,
      flamePositions: [
        { x: -0.09, y: 0.14, z: -0.06, s: 1.0, phase: 0.2 },
        { x: 0.09, y: 0.14, z: 0.06, s: 0.95, phase: 1.6 },
        { x: 0.04, y: 0.14, z: -0.09, s: 1.05, phase: 2.9 },
        { x: -0.06, y: 0.14, z: 0.08, s: 0.92, phase: 4.1 },
      ],
      steamOrigin: { x: 0.0, y: 0.54, z: 0.0 },
      sparkCount: 9,
      sparkOrigin: { x: 0.0, y: 0.45, z: 0.0 },
      cookSlots: [
        { x: -0.11, y: 0.47, z: -0.08 },
        { x: -0.10, y: 0.47, z: 0.09 },
        { x: 0.10, y: 0.50, z: -0.07 },
        { x: 0.08, y: 0.50, z: 0.09 },
        { x: -0.01, y: 0.51, z: 0.0 },
      ],
    };
  }

  const baseProto = buildVoxelMeshGroup(
    vol,
    vs,
    { x: -cx * vs, y: 0, z: -cz * vs },
    mats
  );

  // 5 neat prep slots atop the oak & beechwood chopping board (x = 45..52 -> dx = +22..+29 voxels from cx=23)
  meta.prepSlots = [
    { x: 23.5 * vs, y: 16.2 * vs, z: -3.2 * vs },
    { x: 28.0 * vs, y: 16.2 * vs, z: -3.2 * vs },
    { x: 23.5 * vs, y: 16.2 * vs, z: 1.5 * vs },
    { x: 28.0 * vs, y: 16.2 * vs, z: 1.5 * vs },
    { x: 25.8 * vs, y: 16.2 * vs, z: 5.6 * vs },
  ];

  return {
    utensilId: canonical,
    vs,
    baseProto,
    dynamicSimmerProto,
    dynamicAccessoryProto,
    meta,
  };
}

function _buildMultiVoxelClusterGroup(voxelBoxes, vs, mat) {
  const grp = new THREE.Group();
  for (const b of voxelBoxes) {
    const geom = _createSteppedVoxelBoxBufferGeometry(vs * b.wx, vs * b.wy, vs * b.wz);
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(b.x * vs, b.y * vs, b.z * vs);
    grp.add(mesh);
  }
  return grp;
}

/**
 * Sculpts a genuine 3D micro-voxel model (0.022m voxel resolution) for any culinary ingredient
 * (fish fillet, coral prawn, bone-in rib meat, carrot, crimson tomato, glowing morel mushroom,
 *  cheese wedge, golden egg, wild berry, flour sack, honey jar, chili, herb sprig, or dubious part).
 */
export function buildIngredientMicroVoxelMesh3D(ingredientId, sharedMats = {}) {
  const rawKey = String(ingredientId || 'ing_rainbow_trout_fillet').trim();
  const canonicalId =
    typeof normalizeCookingIngredientId === 'function'
      ? normalizeCookingIngredientId(rawKey) || rawKey
      : rawKey;

  const useCustomMats = Boolean(sharedMats && (sharedMats.pbrMaterial || sharedMats.voxelPbr));
  if (!useCustomMats && _INGREDIENT_3D_PROTO_CACHE.has(canonicalId)) {
    return cloneCachedVoxelGroup(_INGREDIENT_3D_PROTO_CACHE.get(canonicalId));
  }

  const ivs = 0.020; // Ultra-crisp 2cm micro-voxels for tabletop/in-pot ingredients
  const vol = new MicroVoxelVolume(10, 9, 10);
  const ingDef =
    typeof COOKING_INGREDIENTS !== 'undefined' && COOKING_INGREDIENTS
      ? COOKING_INGREDIENTS[canonicalId]
      : null;
  const tags = ingDef?.tags || [];
  const cat = ingDef?.category || '';
  const idLow = canonicalId.toLowerCase();

  const hasTag = (t) => tags.includes(t) || idLow.includes(t);

  if (!ingDef && typeof isRawMonsterOrInedibleMaterial === 'function' && isRawMonsterOrInedibleMaterial(rawKey)) {
    // Spiky dark-purple & toxic-green monster part voxel cluster
    vol.sphere(5, 3, 5, 2.5, (x, y, z) => (((x + y + z) & 1) ? 0x4c2863 : 0x2d183b), MAT_MATTE);
    vol.line(3, 3, 5, 1, 7, 5, 0.8, 0x74b816, MAT_EMISSIVE);
    vol.line(7, 3, 5, 9, 7, 4, 0.8, 0x94d82d, MAT_EMISSIVE);
  } else if (idLow.includes('walking_mushroom')) {
    const isFoot = idLow.includes('foot');
    vol.cylinder(4, 5, 1, isFoot ? 5 : 3, 1.1, 1.0, 0xf3e8d2, MAT_MATTE);
    vol.cylinder(6, 5, 1, isFoot ? 5 : 3, 1.1, 1.0, 0xeadbc0, MAT_MATTE);
    if (!isFoot) {
      vol.ellipsoid(5, 5.2, 5, 3.2, 2.1, 3.2, (x, y, z) => (((x + y + z) % 3 === 0) ? 0xc97a4b : 0xa85d34), MAT_MATTE);
    } else {
      vol.box(3, 4, 4, 7, 6, 6, 0xd8c3a5, MAT_MATTE);
    }
  } else if (idLow.includes('slime_gel') || idLow.includes('slime_digestive')) {
    const slimeCol = idLow.includes('vinegar') ? 0x94d82d : 0x38d9a9;
    vol.box(2, 1, 2, 8, 4, 8, (x, _y, z) => (((x + z) % 2 === 0) ? slimeCol : 0x63e6be), MAT_EMISSIVE);
  } else if (idLow.includes('mandrake')) {
    vol.cylinder(5, 5, 2, 5, 1.6, 1.4, 0xd4a359, MAT_MATTE);
    vol.line(3, 4, 5, 2, 2, 5, 0.8, 0xc28f42, MAT_MATTE);
    vol.line(7, 4, 5, 8, 2, 5, 0.8, 0xc28f42, MAT_MATTE);
    vol.sphere(5, 5.6, 5, 1.5, 0xd9ad66, MAT_MATTE);
    vol.sphere(5, 7.2, 5, 1.5, 0x5c940d, MAT_MATTE);
  } else if (idLow.includes('living_armor')) {
    vol.box(2, 1, 2, 8, 2, 8, 0x6c757d, MAT_METAL);
    vol.ellipsoid(5, 3.5, 5, 2.7, 1.5, 2.3, (x, _y, z) => (((x + z) & 1) ? 0xfff3bf : 0xf1ebd9), MAT_MATTE);
  } else if (idLow.includes('red_dragon_tail')) {
    vol.ellipsoid(5, 3.0, 5, 3.6, 2.0, 2.8, (x, y, z) => {
      if (z >= 7) return 0x7a1212;
      return (x + y) % 3 === 0 ? 0xfff0e6 : 0xc92a2a;
    }, MAT_MATTE);
    vol.sphere(5, 3.2, 5, 1.1, 0xf8f4e8, MAT_MATTE);
  } else if (idLow.includes('barometz')) {
    vol.ellipsoid(5, 3.0, 5, 3.1, 1.8, 2.4, (x, _y, z) => (((x + z) % 3 === 0) ? 0xffdeeb : 0xe64980), MAT_MATTE);
    vol.box(2, 1, 2, 8, 2, 3, 0xf8f9fa, MAT_MATTE);
  } else if (idLow.includes('golden_village_sun_apple')) {
    vol.sphere(5, 3.4, 5, 2.8, (x, y, z) => (((x + y + z) % 3 === 0) ? 0xfff3bf : 0xfcc419), MAT_EMISSIVE);
    vol.box(5, 6, 5, 6, 7, 5, 0x5c940d, MAT_MATTE);
  } else if (idLow.includes('ice_golem_shaved_rime')) {
    vol.sphere(5, 3.5, 5, 2.9, (x, y, z) => (((x + y + z) & 1) ? 0xe7f5ff : 0x74c0fc), MAT_EMISSIVE);
  } else if (idLow.includes('golden_roe') || hasTag('golden_roe')) {
    vol.cylinder(5, 5, 1, 3, 2.8, 2.4, 0x6e4e35, MAT_MATTE);
    vol.ellipsoid(5, 3.8, 5, 2.5, 1.5, 2.5, (x, y, z) => (((x + y + z) & 1) ? 0xd49b38 : 0xb8822c), MAT_MATTE);
  } else if (idLow.includes('newt_gelatin') || hasTag('gelatin')) {
    vol.box(2, 1, 2, 7, 4, 7, (x, y, z) => (((x + y + z) % 3 === 0) ? 0x9ec4b8 : 0x7ea69a), MAT_MATTE);
  } else if (idLow.includes('mist_tea') || hasTag('tea_bud')) {
    vol.line(2, 2, 4, 8, 4, 6, 0.9, 0x5c7348, MAT_MATTE);
    vol.sphere(4, 3.2, 4.5, 1.6, 0x748f5d, MAT_MATTE);
    vol.sphere(6.5, 4.0, 5.8, 1.5, 0x86a36c, MAT_MATTE);
  } else if (hasTag('prawn') || hasTag('crab') || hasTag('squid') || hasTag('shellfish')) {
    const colMain = hasTag('squid') ? 0xf1f3f5 : hasTag('crab') ? 0xe03131 : 0xf76707;
    const colStripe = hasTag('squid') ? 0x74c0fc : 0xfff5f5;
    vol.ellipsoid(5, 3, 4, 3.2, 1.7, 2.0, (x) => (x % 2 === 0 ? colMain : colStripe), MAT_MATTE);
    vol.box(2, 2, 5, 4, 3, 8, colMain, MAT_MATTE);
  } else if (cat === 'aquatic' || hasTag('fish')) {
    // 3D Fish Fillet / Fresh Catch Cut with skin back & marbled flesh
    const fleshCol = hasTag('frost')
      ? 0xa5d8ff
      : hasTag('spicy_fire') || hasTag('snapper')
        ? 0xff6b6b
        : hasTag('eel') || hasTag('bioluminescent')
          ? 0x63e6be
          : hasTag('legendary_fish')
            ? 0xffd43b
            : 0xff8769;
    const skinCol = hasTag('frost') ? 0x339af0 : hasTag('snapper') ? 0xc92a2a : 0x495057;
    vol.ellipsoid(
      5,
      2.6,
      5,
      3.8,
      1.7,
      2.3,
      (x, y) => {
        if (y >= 4) return skinCol;
        return x % 3 === 0 ? 0xfff5eb : fleshCol;
      },
      hasTag('bioluminescent') ? MAT_EMISSIVE : MAT_MATTE
    );
  } else if (cat === 'meat' || hasTag('meat')) {
    // 3D Prime Meat Cut with ivory bone & fat marbling
    const meatCol = hasTag('poultry') || hasTag('rabbit') ? 0xe8a587 : 0xb02a24;
    vol.ellipsoid(
      4.5,
      2.8,
      5,
      3.2,
      1.9,
      2.5,
      (x, y, z) => (((x + z) % 4 === 0 && y >= 3) ? 0xf5e6d3 : meatCol),
      MAT_MATTE
    );
    vol.box(7, 2, 4, 9, 3, 6, 0xf8f4e8, MAT_MATTE); // Ivory bone handle
  } else if (hasTag('carrot')) {
    vol.line(2, 2, 5, 7, 3, 5, 1.6, (x) => (x % 2 === 0 ? 0xf76707 : 0xe8590c), MAT_MATTE);
    vol.box(7, 3, 4, 9, 5, 6, 0x5c940d, MAT_MATTE);
  } else if (hasTag('tomato') || hasTag('strawberry') || hasTag('berry') || hasTag('grape')) {
    const fruitCol = hasTag('grape') ? 0x7950f2 : hasTag('berry') ? 0x4c6ef5 : 0xe03131;
    vol.sphere(5, 3.2, 5, 2.7, (x, y, z) => (((x + y + z) % 4 === 0) ? 0xff8787 : fruitCol), MAT_MATTE);
    vol.box(4, 6, 4, 6, 6, 6, 0x519e3e, MAT_MATTE);
  } else if (hasTag('pumpkin')) {
    vol.ellipsoid(5, 3.2, 5, 3.3, 2.4, 3.3, (x, _y, z) => (((x + z) & 1) ? 0xf59f00 : 0xe67700), MAT_MATTE);
    vol.box(5, 5, 5, 5, 7, 5, 0x5c940d, MAT_MATTE);
  } else if (hasTag('corn')) {
    vol.line(2, 2, 5, 8, 3, 5, 1.7, (x, _y, z) => (((x + z) & 1) ? 0xffd43b : 0xfab005), MAT_MATTE);
    vol.box(2, 1, 4, 5, 2, 6, 0x5c940d, MAT_MATTE);
  } else if (hasTag('fungus') || hasTag('mushroom') || hasTag('truffle')) {
    const isGlow = hasTag('bioluminescent');
    vol.cylinder(5, 5, 1, 4, 1.3, 1.1, 0xe9ecef, MAT_MATTE);
    vol.sphere(
      5,
      5.0,
      5,
      2.6,
      (x, y, z) => (isGlow ? (((x + y + z) & 1) ? 0x38d9a9 : 0x20c997) : 0x3b2f2a),
      isGlow ? MAT_EMISSIVE : MAT_MATTE
    );
  } else if (hasTag('herb') || hasTag('mint') || hasTag('hops')) {
    const leafCol = hasTag('frost') || hasTag('mint') ? 0x63e6be : 0x66a80f;
    vol.line(2, 2, 3, 8, 4, 7, 1.0, 0x5c940d, MAT_MATTE);
    vol.sphere(4, 3, 4, 1.6, leafCol, MAT_MATTE);
    vol.sphere(6, 4, 6, 1.6, leafCol, MAT_MATTE);
  } else if (hasTag('egg')) {
    vol.ellipsoid(5, 3.4, 5, 2.2, 2.9, 2.2, (_x, y) => (y % 2 === 0 ? 0xffe8a3 : 0xf5c869), MAT_MATTE);
  } else if (hasTag('cheese') || hasTag('butter') || hasTag('tofu')) {
    const blockCol = hasTag('tofu') ? 0xf8f9fa : 0xffd43b;
    vol.box(2, 1, 3, 7, 4, 7, (x, y, z) => (((x + y + z) % 5 === 0) ? 0xe69900 : blockCol), MAT_MATTE);
  } else if (hasTag('chili') || hasTag('spicy_fire')) {
    vol.line(2, 2, 4, 7, 4, 6, 1.3, 0xd92618, MAT_MATTE);
    vol.set(8, 5, 6, 0x5c940d, MAT_MATTE);
  } else {
    // Grain / Flour / Milk / Honey / Ale / Potato / Salt crock or bundle
    const baseCol = hasTag('honey') || hasTag('oil')
      ? 0xf59f00
      : hasTag('brew')
        ? 0x7c4a21
        : hasTag('milk') || hasTag('salt') || hasTag('flour') || hasTag('rice')
          ? 0xf1ebd9
          : 0xd4a359;
    vol.cylinder(5, 5, 1, 5, 2.6, 2.3, (x, y) => ((x + y) % 3 === 0 ? 0xb58d52 : baseCol), MAT_MATTE);
    vol.cylinder(5, 5, 5, 6, 1.8, 1.8, 0x8c5a2b, MAT_MATTE);
  }

  const mats = resolveVoxelMaterials(sharedMats);
  const proto = buildVoxelMeshGroup(vol, ivs, { x: -5 * ivs, y: 0, z: -5 * ivs }, mats);
  if (!useCustomMats) {
    _INGREDIENT_3D_PROTO_CACHE.set(canonicalId, proto);
    return cloneCachedVoxelGroup(proto);
  }
  return proto;
}

function _resolvePlatedDishContext(dishInput = {}, fallbackUtensilId = 'cast_iron_pot', fallbackIngredients = []) {
  let dishObj = null;
  if (dishInput && typeof dishInput === 'object') {
    dishObj = dishInput.dish && typeof dishInput.dish === 'object' ? dishInput.dish : dishInput;
  } else if (typeof dishInput === 'string' && dishInput.trim()) {
    dishObj = { name: dishInput.trim(), recipeId: dishInput.trim() };
  }

  const rawUtensil =
    dishObj?.utensilId ||
    dishObj?.cookingTechnique ||
    fallbackUtensilId ||
    'cast_iron_pot';
  const utensilId =
    typeof normalizeCookingUtensilId === 'function'
      ? normalizeCookingUtensilId(rawUtensil)
      : rawUtensil || 'cast_iron_pot';

  const rawIngList = Array.isArray(dishObj?.usedIngredients)
    ? dishObj.usedIngredients
    : Array.isArray(dishObj?.ingredients)
      ? dishObj.ingredients
      : Array.isArray(dishObj?.ingredientIds)
        ? dishObj.ingredientIds
        : Array.isArray(fallbackIngredients)
          ? fallbackIngredients
          : [];

  const cleanedIngredients = rawIngList
    .map((item) => (typeof item === 'string' ? item.trim() : item?.ingredientId || item?.id || ''))
    .filter(Boolean);

  let hasMonsterOrInedible = false;
  const normalizedIngredients = [];
  for (const rawId of cleanedIngredients) {
    if (typeof isRawMonsterOrInedibleMaterial === 'function' && isRawMonsterOrInedibleMaterial(rawId)) {
      hasMonsterOrInedible = true;
      continue;
    }
    const norm =
      typeof normalizeCookingIngredientId === 'function'
        ? normalizeCookingIngredientId(rawId) || rawId
        : rawId;
    normalizedIngredients.push(norm);
  }

  const onlyDryCondiment =
    !hasMonsterOrInedible &&
    normalizedIngredients.length > 0 &&
    normalizedIngredients.every(
      (id) => id === 'ing_greyhaven_sea_salt' || id === 'ing_sunflower_golden_oil'
    );

  const nameHint = String(
    dishObj?.name || dishObj?.displayName || dishObj?.recipeId || ''
  ).toLowerCase();
  const isDubious = Boolean(
    dishObj?.isDubious ||
      hasMonsterOrInedible ||
      onlyDryCondiment ||
      nameHint.includes('dubious') ||
      nameHint.includes('焦糊') ||
      nameHint.includes('微妙')
  );
  const isGreatSuccess = Boolean(
    !isDubious &&
      (dishObj?.isGreatSuccess ||
        dishObj?.isRoyalThreeStar ||
        (typeof dishObj?.starRating === 'number' && dishObj.starRating >= 3))
  );

  // Inspect primary & supporting ingredient families
  const tagSet = new Set();
  const catList = [];
  let primaryIngredientId = normalizedIngredients[0] || cleanedIngredients[0] || '';

  for (let i = 0; i < normalizedIngredients.length; i++) {
    const id = normalizedIngredients[i];
    const def =
      typeof COOKING_INGREDIENTS !== 'undefined' && COOKING_INGREDIENTS
        ? COOKING_INGREDIENTS[id]
        : null;
    if (def) {
      if (def.category) catList.push(def.category);
      if (Array.isArray(def.tags)) {
        for (const t of def.tags) tagSet.add(String(t).toLowerCase());
      }
      // Promote first substantial protein/produce over pure salt/oil condiment as primary visual anchor
      if (
        (primaryIngredientId === 'ing_greyhaven_sea_salt' ||
          primaryIngredientId === 'ing_sunflower_golden_oil') &&
        id !== 'ing_greyhaven_sea_salt' &&
        id !== 'ing_sunflower_golden_oil'
      ) {
        primaryIngredientId = id;
      }
    }
    for (const token of id.toLowerCase().split('_')) {
      if (token && token !== 'ing') tagSet.add(token);
    }
  }

  const primaryDef =
    primaryIngredientId &&
    typeof COOKING_INGREDIENTS !== 'undefined' &&
    COOKING_INGREDIENTS
      ? COOKING_INGREDIENTS[primaryIngredientId]
      : null;
  const primaryCat = primaryDef?.category || '';
  const primaryTags = new Set((primaryDef?.tags || []).map((t) => String(t).toLowerCase()));
  const hasAny = (...keys) =>
    keys.some(
      (k) =>
        primaryTags.has(k) ||
        tagSet.has(k) ||
        nameHint.includes(k)
    );
  const primaryIs = (...keys) =>
    keys.some(
      (k) =>
        primaryCat === k ||
        primaryTags.has(k) ||
        primaryIngredientId.toLowerCase().includes(k)
    );

  const isAquaticPrimary =
    primaryCat === 'aquatic' ||
    primaryIs('fish', 'trout', 'salmon', 'snapper', 'carp', 'eel', 'prawn', 'crab', 'squid', 'shellfish') ||
    (!primaryDef && (nameHint.includes('鱼') || nameHint.includes('虾') || nameHint.includes('蟹') || nameHint.includes('海鲜')));
  const isMeatPrimary =
    primaryCat === 'meat' ||
    primaryIs('meat', 'beef', 'pork', 'boar', 'venison', 'mutton', 'poultry', 'chicken', 'duck', 'rabbit', 'rib') ||
    (!primaryDef && (nameHint.includes('肉') || nameHint.includes('牛') || nameHint.includes('排') || nameHint.includes('猪') || nameHint.includes('鸡')));
  const isMushroomOrDairyPrimary =
    !isAquaticPrimary &&
    !isMeatPrimary &&
    (primaryIs('mushroom', 'fungus', 'truffle', 'cheese', 'milk', 'cream') ||
      hasAny('truffle', 'cheese', '松露', '奶酪', '起司', '野菌'));

  let archetype = 'pot_braised_meat_stew';
  if (isDubious) {
    archetype = 'dubious_hash';
  } else if (utensilId === 'cast_iron_pot') {
    if (isAquaticPrimary) {
      archetype = 'pot_seafood_bisque';
    } else if (isMushroomOrDairyPrimary) {
      archetype = 'pot_cream_mushroom_chowder';
    } else {
      archetype = 'pot_braised_meat_stew';
    }
  } else if (utensilId === 'charcoal_grill') {
    if (isMeatPrimary && !isAquaticPrimary) {
      archetype = 'grill_tomahawk_roast';
    } else {
      archetype = 'grill_lemon_whole_fish';
    }
  } else if (utensilId === 'stone_oven') {
    if (
      isMushroomOrDairyPrimary &&
      !hasAny('berry', 'strawberry', 'grape', 'apple', 'honey', '果', '莓', '派')
    ) {
      archetype = 'oven_molten_cheese_bread_gratin';
    } else {
      archetype = 'oven_lattice_fruit_meat_pie';
    }
  } else {
    // copper_skillet
    if (isAquaticPrimary && !isMeatPrimary) {
      archetype = 'skillet_pan_seared_salmon_asparagus';
    } else {
      archetype = 'skillet_butter_steak_asparagus';
    }
  }

  return {
    utensilId,
    archetype,
    primaryIngredientId: primaryIngredientId || 'signature_default',
    usedIngredients: normalizedIngredients,
    isDubious,
    isGreatSuccess,
  };
}

function _buildCarvedOakTastingPedestal(vol, isRoyal = false) {
  const studCol = isRoyal ? 0xffd43b : 0xd9a84a;
  // Four carved walnut corner feet (y = 0..1)
  const feet = [
    [6, 6],
    [18, 6],
    [6, 18],
    [18, 18],
  ];
  for (const [fx, fz] of feet) {
    vol.box(fx, 0, fz, fx + 1, 1, fz + 1, 0x3b2415, MAT_MATTE);
  }
  // Chamfered carved oak presentation board (x = 5..20, z = 5..20, y = 2..3)
  for (let y = 2; y <= 3; y++) {
    for (let z = 5; z <= 20; z++) {
      for (let x = 5; x <= 20; x++) {
        const isCorner = (x === 5 || x === 20) && (z === 5 || z === 20);
        if (isCorner && y === 2) continue;
        if (isCorner && y === 3) {
          vol.set(x, y, z, studCol, MAT_METAL);
          continue;
        }
        const isEdge = x === 5 || x === 20 || z === 5 || z === 20;
        if (isEdge) {
          vol.set(x, y, z, ((x + z) % 3 === 0 && isRoyal) ? 0xeab308 : 0x59371f, isRoyal && (x + z) % 3 === 0 ? MAT_METAL : MAT_MATTE);
        } else {
          const grain = ((x >> 1) + z + y) % 3;
          vol.set(x, y, z, grain === 0 ? 0x7d5130 : grain === 1 ? 0x8f5e39 : 0x6b4428, MAT_MATTE);
        }
      }
    }
  }
  // Folded crimson-and-cream linen napkin on right edge (x = 19..21, z = 8..17, y = 4) + gleaming cutlery
  for (let z = 8; z <= 17; z++) {
    for (let x = 19; x <= 21; x++) {
      const col = x === 20 && z >= 9 && z <= 16 ? 0xf5efe2 : 0x9e1c20;
      vol.set(x, 4, z, col, MAT_MATTE);
    }
  }
  vol.line(20, 5, 9, 20, 5, 15, 0.55, isRoyal ? 0xffd43b : 0xdce6f2, MAT_METAL);
  vol.set(20, 5, 16, isRoyal ? 0xffe066 : 0xf1f6ff, MAT_METAL);
}

/**
 * Sculpts a 0.020m ultra-fine true 3D micro-voxel freshly plated gourmet dish on a carved
 * oak/silver/cast-iron presentation tray matched to the active cooking utensil & primary ingredient,
 * complete with rising 3D white micro-voxel steam puffs!
 */
export function buildPlatedGourmetDish3DMesh(dishInput = {}, sharedMats = {}) {
  const ctx = _resolvePlatedDishContext(
    dishInput,
    dishInput?.utensilId || 'cast_iron_pot',
    dishInput?.usedIngredients || dishInput?.ingredients || []
  );
  const vs = COOKED_DISH_VOXEL_SIZE; // 0.020m ultra-fine micro-voxels
  const cacheKey = `${ctx.archetype}::${ctx.isGreatSuccess ? 'royal' : 'std'}`;
  const useCustomMats = Boolean(sharedMats && (sharedMats.pbrMaterial || sharedMats.voxelPbr));

  let dishMeshProto = !useCustomMats ? _PLATED_DISH_3D_PROTO_CACHE.get(cacheKey) : null;
  let steamOriginY = 0.27;

  if (!dishMeshProto) {
    const vol = new MicroVoxelVolume(26, 20, 26);
    const cx = 12.5;
    const cz = 13.0;
    _buildCarvedOakTastingPedestal(vol, ctx.isGreatSuccess);

    if (ctx.archetype === 'dubious_hash') {
      // Dark cracked slate plate + bubbling smoky-purple dubious hash + crooked bone & eerie mushroom
      vol.cylinder(cx, cz, 4, 6, 7.2, 7.8, (x, _y, z) => (((x + z) & 1) ? 0x2b2e36 : 0x383c47), MAT_MATTE);
      vol.cylinder(cx, cz, 5, 6, 6.2, 6.2, 0x1f2128, MAT_MATTE);
      vol.ellipsoid(
        cx,
        7.4,
        cz,
        5.2,
        2.6,
        5.0,
        (x, y, z) => {
          const h = _hash3(x, y, z) % 4;
          if (h === 0) return 0x4c2863;
          if (h === 1) return 0x341d45;
          if (h === 2) return 0x292328;
          return 0x5c3775;
        },
        MAT_MATTE
      );
      vol.line(9, 8, 13, 17, 12, 11, 0.75, 0xe9ecef, MAT_MATTE);
      vol.sphere(17, 12, 11, 1.1, 0xf8f9fa, MAT_MATTE);
      vol.sphere(11, 10, 15, 1.4, 0x82c91e, MAT_EMISSIVE);
    } else if (ctx.utensilId === 'cast_iron_pot') {
      // Hand-thrown Blue-and-White Glazed Porcelain Double-Ear Soup Tureen (y = 4..11)
      vol.cylinder(cx, cz, 4, 5, 4.5, 4.8, 0xdbe2ec, MAT_MATTE);
      for (let py = 5; py <= 11; py++) {
        const t = (py - 5) / 6;
        const outerR = 5.0 + Math.sin(t * Math.PI * 0.62) * 2.45;
        vol.cylinder(
          cx,
          cz,
          py,
          py + 1,
          outerR,
          outerR,
          (x, y, z) => {
            if (y === 11) {
              if (ctx.isGreatSuccess && ((x + z) % 3 === 0)) return 0xffd43b;
              return ((x + z) & 1) ? 0x364fc7 : 0xf8fafc; // Cobalt-blue & ivory filigree rim
            }
            if (y === 8 && ((x + z) % 2 === 0)) return 0x5c7cfa;
            return ((x ^ y ^ z) & 3) === 0 ? 0xe9eef5 : 0xffffff;
          },
          MAT_MATTE
        );
        if (py >= 7) {
          vol.cylinder(cx, cz, py, py + 1, Math.max(3.2, outerR - 1.3), Math.max(3.2, outerR - 1.3), 0);
        }
      }
      // Twin glazed porcelain lug ears on -X and +X
      vol.box(3, 9, 12, 5, 10, 14, ctx.isGreatSuccess ? 0xffd43b : 0xf1f5f9, ctx.isGreatSuccess ? MAT_METAL : MAT_MATTE);
      vol.box(20, 9, 12, 22, 10, 14, ctx.isGreatSuccess ? 0xffd43b : 0xf1f5f9, ctx.isGreatSuccess ? MAT_METAL : MAT_MATTE);
      // Resting white porcelain ladle spoon extending out at back-right
      vol.line(15, 10, 10, 19, 14, 6, 0.75, 0xf8fafc, MAT_MATTE);

      if (ctx.archetype === 'pot_seafood_bisque') {
        // Creamy golden-saffron seafood bisque + curved coral king prawns + poached fish + emerald scallions
        vol.cylinder(
          cx,
          cz,
          9,
          11,
          5.9,
          5.9,
          (x, _y, z) => {
            const d = Math.hypot(x - cx, z - cz);
            if (d > 5.0) return 0xfff3bf;
            return ((x + z) % 3 === 0) ? 0xff922b : 0xffcf56;
          },
          MAT_EMISSIVE
        );
        // Two 3D curved coral-orange prawns
        vol.ellipsoid(10.5, 11.4, 12.0, 2.5, 1.3, 1.5, (x) => (x % 2 === 0 ? 0xf76707 : 0xfff5f5), MAT_MATTE);
        vol.box(8, 11, 13, 9, 12, 15, 0xd9480f, MAT_MATTE);
        vol.ellipsoid(14.5, 11.4, 14.2, 2.4, 1.3, 1.5, (z) => (z % 2 === 0 ? 0xf76707 : 0xfff5f5), MAT_MATTE);
        // Flaky snow-white fish medallions & ruby salmon roe
        vol.box(12, 11, 10, 14, 12, 12, 0xf8fafc, MAT_MATTE);
        vol.set(12, 12, 13, 0xff4d4d, MAT_EMISSIVE);
        vol.set(13, 12, 12, 0xff4d4d, MAT_EMISSIVE);
      } else if (ctx.archetype === 'pot_cream_mushroom_chowder') {
        // Velvety ivory truffle-cream soup + cross-scored shiitake caps + golden croutons + herbs
        vol.cylinder(
          cx,
          cz,
          9,
          11,
          5.9,
          5.9,
          (x, _y, z) => (((x + z) % 3 === 0) ? 0xe6d4b3 : 0xf7efe0),
          MAT_EMISSIVE
        );
        vol.sphere(10.5, 11.5, 12.5, 1.9, (x, y, z) => (y >= 12 && (x === 10 || z === 12) ? 0xf3ece2 : 0x5c3d2e), MAT_MATTE);
        vol.sphere(14.5, 11.4, 13.8, 1.7, (x, y, z) => (y >= 12 && x === 14 ? 0xf3ece2 : 0x4a3022), MAT_MATTE);
        vol.box(12, 11, 10, 13, 12, 11, 0xe69f28, MAT_MATTE);
        vol.box(10, 11, 15, 11, 12, 16, 0xd98a1e, MAT_MATTE);
      } else {
        // Signature Default: Rich amber-gold bone broth + glossy braised pork/beef chunks + carrot/potato + golden egg + emerald scallions!
        vol.cylinder(
          cx,
          cz,
          9,
          11,
          5.9,
          5.9,
          (x, _y, z) => {
            const d = Math.hypot(x - cx, z - cz);
            if (d > 5.0) return 0xffe8a3;
            return ((x * 3 + z * 5) % 3 === 0) ? 0xffb833 : 0xe87e04;
          },
          MAT_EMISSIVE
        );
        // Three glossy 3D braised meat chunks with tender marbling
        vol.box(9, 10, 11, 11, 12, 13, (_x, y) => (y === 11 ? 0xfce5d2 : 0x7c2d12), MAT_MATTE);
        vol.box(13, 10, 13, 15, 12, 15, (_x, y) => (y === 12 ? 0x9a3412 : 0x6e260e), MAT_MATTE);
        vol.box(11, 10, 14, 12, 12, 16, 0x8a3014, MAT_MATTE);
        // Sweet carrot & golden potato cubes + soft-boiled golden egg half
        vol.box(14, 11, 10, 15, 12, 11, 0xf76707, MAT_MATTE);
        vol.box(9, 11, 14, 10, 12, 15, 0xffd43b, MAT_MATTE);
        vol.cylinder(12.2, 11.2, 11, 12, 1.5, 1.5, 0xffffff, MAT_MATTE);
        vol.set(12, 12, 11, 0xff922b, MAT_EMISSIVE);
      }
      // Vibrant crown of emerald-green chopped spring-onion / scallion rings & shoots atop all tureen dishes!
      const scallionCoords = [
        [11, 13, 13],
        [12, 13, 13],
        [13, 13, 12],
        [12, 13, 14],
        [10, 12, 12],
        [14, 12, 12],
        [11, 12, 15],
      ];
      for (let i = 0; i < scallionCoords.length; i++) {
        const [sx, sy, sz] = scallionCoords[i];
        vol.set(sx, sy, sz, i % 2 === 0 ? 0x37b24d : 0x69db7c, MAT_MATTE);
      }
    } else if (ctx.utensilId === 'charcoal_grill') {
      // Polished Oval Sterling-Silver Banquet Platter with Beaded Rim (y = 4..6, MAT_METAL)
      for (let y = 4; y <= 6; y++) {
        const rx = y === 4 ? 7.0 : 9.1;
        const rz = y === 4 ? 5.0 : 6.5;
        for (let z = 6; z <= 20; z++) {
          for (let x = 3; x <= 22; x++) {
            const dn = Math.hypot((x - cx) / rx, (z - cz) / rz);
            if (dn <= 1.0) {
              if (y === 6 && dn < 0.84) continue; // Recessed silver platter well
              const isBead = y === 6 && ((x + z) % 2 === 0);
              const col =
                y === 6 && ctx.isGreatSuccess && isBead
                  ? 0xffd43b
                  : isBead
                    ? 0xf4f8ff
                    : ((x ^ z) & 1)
                      ? 0xd6e1ee
                      : 0xb9c7d9;
              vol.set(x, y, z, col, MAT_METAL);
            }
          }
        }
      }
      // Crisp emerald garnish leaf bed inside silver platter well (y = 6)
      for (let z = 9; z <= 17; z++) {
        for (let x = 6; x <= 19; x++) {
          if (Math.hypot((x - cx) / 6.8, (z - cz) / 4.4) <= 0.94 && ((x + z) % 2 === 0)) {
            vol.set(x, 6, z, ((x * 3 + z) & 1) ? 0x5c940d : 0x74b816, MAT_MATTE);
          }
        }
      }

      if (ctx.archetype === 'grill_tomahawk_roast') {
        // Char-Grilled Bone-In Tomahawk Rib Roast + carved medium-rare medallions + ivory rib bone + lemon & roasted veggies
        vol.ellipsoid(
          11.8,
          8.6,
          13.0,
          4.8,
          2.3,
          3.1,
          (x, y, z) => {
            if (y >= 9 && ((x + z) % 3 === 0 || (x - z + 24) % 4 === 0)) return 0x2b1108; // Diamond char marks
            if (z >= 15 && y <= 9) return 0xd9383a; // Carved rosy medium-rare front slice
            return ((x + z) & 1) ? 0x8c3418 : 0x702710;
          },
          MAT_MATTE
        );
        // Long clean ivory tomahawk rib bone jutting diagonally
        vol.line(15, 8, 12, 21, 11, 9, 1.0, (x) => (x % 2 === 0 ? 0xf8f4e8 : 0xe6dac3), MAT_MATTE);
        // Charred sweet corn wheel, ruby cherry tomatoes, bright lemon wedge & rosemary sprig
        vol.cylinder(17.0, 15.0, 6, 8, 1.5, 1.5, 0xffd43b, MAT_MATTE);
        vol.sphere(7.5, 7.2, 15.2, 1.2, 0xe03131, MAT_MATTE);
        vol.box(14, 7, 16, 16, 8, 17, 0xffe066, MAT_MATTE);
        vol.line(10, 11, 12, 14, 11, 13, 0.6, 0x40c057, MAT_MATTE);
      } else {
        // Signature Default: Silver Platter Crispy Char-Grilled Whole Golden Fish with Lemon Wheels & Herbs!
        for (let x = 5; x <= 18; x++) {
          const t = (x - 5) / 13;
          const zCurve = cz + Math.sin((t - 0.5) * Math.PI * 1.1) * 1.15;
          const halfW = Math.max(0.9, Math.sin(Math.pow(t, 0.82) * Math.PI) * 2.65);
          const halfH = Math.max(0.8, Math.sin(Math.pow(t, 0.82) * Math.PI) * 2.15);
          for (let y = 6; y <= 11; y++) {
            for (let z = 8; z <= 18; z++) {
              const dy = (y - 8.3) / halfH;
              const dz = (z - zCurve) / halfW;
              if (dy * dy + dz * dz <= 1.0) {
                let col = ((x ^ y) & 1) ? 0xd9822b : 0xbd6818;
                if (y >= 9 && (x + z) % 3 === 0) col = 0x361a0b; // Crispy charcoal grill bars
                else if (Math.abs(z - zCurve) >= halfW * 0.72 && y === 8) col = 0xe86b52; // Rosy lateral sheen
                vol.set(x, y, z, col, MAT_MATTE);
              }
            }
          }
        }
        // Fanned crispy golden fish tail fin (x = 18..21) & dark roasted eye at head (x = 6)
        vol.box(18, 7, 12, 20, 10, 15, 0xc97120, MAT_MATTE);
        vol.set(21, 10, 11, 0x9c4e12, MAT_MATTE);
        vol.set(21, 7, 16, 0x9c4e12, MAT_MATTE);
        vol.set(6, 9, 13, 0x1c2026, MAT_METAL);

        // Two sculpted bright-yellow lemon slices atop & beside the char-grilled whole fish
        vol.cylinder(11.0, 12.8, 10, 11, 1.5, 1.5, (x, _y, z) => (Math.hypot(x - 11, z - 12.8) < 0.9 ? 0xfff9db : 0xffe066), MAT_MATTE);
        vol.cylinder(14.2, 13.5, 10, 11, 1.4, 1.4, (x, _y, z) => (Math.hypot(x - 14.2, z - 13.5) < 0.85 ? 0xfff9db : 0xffd43b), MAT_MATTE);
        vol.box(9, 6, 16, 11, 8, 17, 0xffe066, MAT_MATTE); // Front lemon wedge
        // Blistered ruby cherry tomatoes & fresh emerald rosemary/parsley garnish
        vol.sphere(15.8, 7.2, 16.0, 1.2, 0xe03131, MAT_MATTE);
        vol.sphere(7.6, 7.0, 10.2, 1.1, 0xe03131, MAT_MATTE);
        vol.line(9, 11, 12, 15, 11, 14, 0.55, 0x40c057, MAT_MATTE);
      }
    } else if (ctx.utensilId === 'stone_oven') {
      // Hand-Carved Warm-Oak Round Paddle Platter with Juice Groove & Flour Dusting (y = 4..5)
      vol.cylinder(
        cx,
        cz,
        4,
        6,
        8.2,
        8.4,
        (x, y, z) => {
          const d = Math.hypot(x - cx, z - cz);
          if (y === 5 && d >= 7.0 && d <= 7.6) return 0x5c3a1e; // Carved juice groove
          if (y === 5 && ((x * 5 + z * 7) % 11 === 0)) return 0xf2eadc; // Artisan flour dusting
          return ((x + z) % 3 === 0) ? 0x9e6b43 : 0x875834;
        },
        MAT_MATTE
      );
      // Oak paddle handle tab on -X side with brass eyelet
      vol.box(2, 4, 12, 5, 5, 14, 0x7d5130, MAT_MATTE);
      vol.set(3, 5, 13, ctx.isGreatSuccess ? 0xffd43b : 0xd9a84a, MAT_METAL);

      if (ctx.archetype === 'oven_molten_cheese_bread_gratin') {
        // Hollowed Crusty Golden Sourdough Bread-Bowl overflowing with bubbling Molten Gruyere-Cheddar Gratin!
        vol.ellipsoid(
          cx,
          8.2,
          cz,
          6.0,
          2.8,
          6.0,
          (x, y, z) => {
            if (y >= 9 && ((x * 3 + z * 5) % 5 === 0)) return 0xf3ece0;
            return ((x + y + z) & 1) ? 0xc97828 : 0xb06119;
          },
          MAT_MATTE
        );
        vol.cylinder(
          cx,
          cz,
          9,
          11,
          4.6,
          4.4,
          (x, _y, z) => {
            const h = _hash3(x, 10, z) % 5;
            if (h === 0) return 0xc95b12; // Toasted brown cheese blister
            if (h <= 2) return 0xffd43b;
            return 0xffa929;
          },
          MAT_EMISSIVE
        );
        // Roasted truffle mushroom slices & emerald thyme crown
        vol.box(11, 11, 12, 13, 12, 13, 0x4a3528, MAT_MATTE);
        vol.box(13, 11, 14, 14, 12, 15, 0x3b281d, MAT_MATTE);
        vol.set(12, 12, 13, 0x40c057, MAT_MATTE);
        vol.set(13, 12, 12, 0x69db7c, MAT_MATTE);
      } else {
        // Signature Default: Golden Crisscross Lattice Puff-Pastry Fresh Fruit & Savory Meat Pie!
        vol.cylinder(cx, cz, 6, 9, 5.4, 6.4, 0xd98a26, MAT_MATTE);
        // Scalloped crimped golden shortcrust rim (y = 9..10) + bubbling ruby-berry & savory meat filling
        for (let y = 9; y <= 10; y++) {
          for (let z = 6; z <= 20; z++) {
            for (let x = 6; x <= 19; x++) {
              const d = Math.hypot(x - cx, z - cz);
              if (d <= 6.7) {
                if (d >= 5.5) {
                  const crimp = Math.round(Math.atan2(z - cz, x - cx) * 9) & 1;
                  vol.set(x, y, z, crimp ? 0xf5be58 : 0xd99126, MAT_MATTE);
                } else if (y === 9) {
                  const fh = _hash3(x, y, z) % 4;
                  const fillCol = fh === 0 ? 0xd93829 : fh === 1 ? 0xa61e22 : fh === 2 ? 0x5f3dc4 : 0x8a241b;
                  vol.set(x, y, z, fillCol, fh === 0 ? MAT_EMISSIVE : MAT_MATTE);
                }
              }
            }
          }
        }
        // True 3D Raised Woven Golden-Brown Crisscross Lattice Puff-Pastry Straps (y = 10..11)
        for (let z = 7; z <= 19; z++) {
          for (let x = 7; x <= 18; x++) {
            const d = Math.hypot(x - cx, z - cz);
            if (d < 5.55) {
              const strapA = (x + z) % 3 === 0;
              const strapB = (x - z + 30) % 3 === 0;
              if (strapA || strapB) {
                const domeY = d < 3.4 ? 11 : 10;
                const isCrossPeak = strapA && strapB;
                vol.set(
                  x,
                  domeY,
                  z,
                  isCrossPeak ? 0xffe07d : ((x ^ z) & 1) ? 0xf2ad3d : 0xd98218,
                  MAT_MATTE
                );
                if (domeY === 11) {
                  vol.set(x, 10, z, 0xd98a26, MAT_MATTE);
                }
              } else {
                // Glowing ruby-berry filling peeking through every diamond lattice window!
                vol.set(x, 10, z, ((x + z) & 1) ? 0xc92a2a : 0x7048e8, MAT_EMISSIVE);
              }
            }
          }
        }
        // Fresh ruby berries & emerald mint crown at center peak
        vol.set(12, 12, 13, 0xe03131, MAT_MATTE);
        vol.set(13, 12, 13, 0x4c6ef5, MAT_MATTE);
        vol.set(12, 12, 12, 0x40c057, MAT_MATTE);
        vol.set(13, 12, 14, 0x69db7c, MAT_MATTE);
      }
    } else {
      // copper_skillet -> Engraved Cherrywood Under-Liner + Matte-Metallic Mini Cast-Iron Sizzle Plate (y = 4..7)
      for (let z = 6; z <= 20; z++) {
        for (let x = 4; x <= 21; x++) {
          const dWood = Math.hypot((x - cx) / 8.7, (z - cz) / 6.4);
          if (dWood <= 1.0) {
            vol.set(x, 4, z, ((x + z) & 1) ? 0x8c4a27 : 0x733b1e, MAT_MATTE);
          }
          const dIron = Math.hypot((x - cx) / 7.8, (z - cz) / 5.6);
          if (dIron <= 1.0) {
            vol.set(x, 5, z, 0x242a36, MAT_METAL);
            if (dIron >= 0.85) {
              vol.set(
                x,
                6,
                z,
                ctx.isGreatSuccess && ((x + z) % 4 === 0) ? 0xffd43b : 0x3b4354,
                MAT_METAL
              );
            } else {
              // Sizzling golden garlic-butter film across cast-iron skillet plate floor
              vol.set(
                x,
                6,
                z,
                ((x * 3 + z * 7) % 5 === 0) ? 0xffe066 : 0x2c3240,
                ((x * 3 + z * 7) % 5 === 0) ? MAT_EMISSIVE : MAT_METAL
              );
            }
          }
        }
      }
      // Mini cast-iron skillet ear handles on -X & +X
      vol.box(3, 6, 12, 4, 6, 14, 0x3e4759, MAT_METAL);
      vol.box(21, 6, 12, 22, 6, 14, 0x3e4759, MAT_METAL);

      // Four crisp 3D Emerald-Green Grilled Asparagus Spears arranged neatly along back half (z = 9..11, x = 7..18)
      for (let sIdx = 0; sIdx < 4; sIdx++) {
        const az = 9 + (sIdx % 2);
        const ay = 7 + Math.floor(sIdx / 2);
        for (let ax = 7 + (sIdx % 2); ax <= 17 + (sIdx % 2); ax++) {
          const isTip = ax >= 16 + (sIdx % 2);
          const isChar = !isTip && ax % 4 === 0;
          vol.set(
            ax,
            ay,
            az,
            isTip ? 0x2b8a3e : isChar ? 0x2b5933 : ((ax + sIdx) & 1) ? 0x40c057 : 0x69db7c,
            MAT_MATTE
          );
        }
      }

      if (ctx.archetype === 'skillet_pan_seared_salmon_asparagus') {
        // Crispy Golden-Skin Pan-Seared Salmon / Trout Steak + Curled Coral Prawn + Melting Lemon Butter!
        vol.ellipsoid(
          11.2,
          8.6,
          14.0,
          4.4,
          2.0,
          2.4,
          (x, y, z) => {
            if (y >= 10) return ((x + z) % 3 === 0) ? 0xb85c14 : 0xe3882d; // Shattering golden Maillard skin
            return ((x ^ z) & 1) ? 0xff8769 : 0xffb59e; // Flaky coral-pink flesh
          },
          MAT_MATTE
        );
        // Curled seared coral prawn & lemon wedge
        vol.ellipsoid(15.5, 8.5, 13.8, 1.9, 1.3, 1.6, (x) => (x % 2 === 0 ? 0xf76707 : 0xfff5f5), MAT_MATTE);
        vol.box(16, 7, 15, 18, 8, 16, 0xffe066, MAT_MATTE);
      } else {
        // Signature Default: Carved Prime Butter-Basted Ribeye Steak with Medium-Rare Center & Asparagus!
        vol.ellipsoid(
          11.2,
          8.6,
          14.0,
          4.6,
          2.1,
          2.6,
          (x, y, z) => {
            if (y >= 10 && ((x + z) % 3 === 0)) return 0x2b0f06; // Cross-sear crust lines
            if (z >= 15 && y <= 9) return ((x + y) & 1) ? 0xd9383a : 0xf27474; // Juicy medium-rare sliced front!
            const dEdge = Math.hypot((x - 11.2) / 4.6, (z - 14.0) / 2.6);
            if (dEdge > 0.86) return 0xebb448; // Golden rendered ribeye fat cap
            return ((x + z) & 1) ? 0x6e2c15 : 0x4f1d0d;
          },
          MAT_MATTE
        );
        // Roasted golden garlic cloves & blistered confit cherry tomato
        vol.set(16, 7, 13, 0xf3d999, MAT_MATTE);
        vol.set(17, 7, 13, 0xe8c574, MAT_MATTE);
        vol.sphere(16.8, 7.6, 15.0, 1.2, 0xe03131, MAT_MATTE);
      }
      // Melting Golden Garlic-Herb Butter Pat + Foamy Sizzle Crown atop the hot steak/fillet!
      vol.box(10, 10, 13, 12, 11, 14, (x, y) => (y === 11 ? 0xfff3bf : (x & 1) ? 0xffe066 : 0xfcc419), MAT_EMISSIVE);
      vol.set(11, 12, 13, 0x40c057, MAT_MATTE);
      steamOriginY = 0.25;
    }

    const mats = resolveVoxelMaterials(sharedMats);
    dishMeshProto = buildVoxelMeshGroup(
      vol,
      vs,
      { x: -12.5 * vs, y: 0, z: -13.0 * vs },
      mats
    );
    if (!useCustomMats) {
      _PLATED_DISH_3D_PROTO_CACHE.set(cacheKey, dishMeshProto);
    }
  }

  const rig = new THREE.Group();
  rig.name = `plated_gourmet_dish_3d_${ctx.archetype}`;

  const solidDishGroup = useCustomMats
    ? dishMeshProto
    : cloneCachedVoxelGroup(dishMeshProto);
  solidDishGroup.name = `dish_sculpt_${ctx.archetype}`;
  rig.add(solidDishGroup);

  // Warm golden presentation halo disc beneath the carved oak stand
  const haloGeom = _createSteppedVoxelHorizontalRingOrDiscGeometry(0.11, 0.22, 0.006, 20);
  const haloMat = new THREE.MeshBasicMaterial({
    color: ctx.isDubious ? 0x845ef7 : ctx.isGreatSuccess ? 0xffd43b : 0xffa94d,
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const haloMesh = new THREE.Mesh(haloGeom, haloMat);
  haloMesh.name = 'dish_platter_halo';
  haloMesh.position.y = 0.004;
  rig.add(haloMesh);

  // Rising 3D White Micro-Voxel Steam Clusters curling out of the freshly cooked dish (0.020m voxel scale)
  const dishSteamGroup = new THREE.Group();
  dishSteamGroup.name = 'dish_steam_particles';
  const dishSteamPuffs = [];
  const steamTintA = ctx.isDubious ? 0xd3f9d8 : 0xffffff;
  const steamTintB = ctx.isDubious ? 0xb2f2bb : 0xfff9eb;
  const dishPuffSpecs = [
    { dx: -0.028, dy: 0.01, dz: 0.018, s: 1.05, col: steamTintA, phase: 0.0 },
    { dx: 0.032, dy: 0.06, dz: -0.022, s: 0.92, col: steamTintB, phase: 1.25 },
    { dx: -0.018, dy: 0.12, dz: -0.026, s: 1.15, col: steamTintA, phase: 2.5 },
    { dx: 0.024, dy: 0.18, dz: 0.024, s: 0.86, col: steamTintB, phase: 3.75 },
    { dx: -0.01, dy: 0.24, dz: 0.005, s: 0.74, col: steamTintA, phase: 5.0 },
  ];
  for (let i = 0; i < dishPuffSpecs.length; i++) {
    const p = dishPuffSpecs[i];
    const puffMat = new THREE.MeshBasicMaterial({
      color: p.col,
      transparent: true,
      opacity: 0.64 - i * 0.08,
      depthWrite: false,
    });
    const puffCluster = _buildMultiVoxelClusterGroup(
      [
        { x: 0, y: 0, z: 0, wx: 1.95 * p.s, wy: 1.35 * p.s, wz: 1.95 * p.s },
        { x: 0.85 * p.s, y: 0.45 * p.s, z: 0.35 * p.s, wx: 1.25 * p.s, wy: 1.05 * p.s, wz: 1.25 * p.s },
        { x: -0.75 * p.s, y: -0.25 * p.s, z: -0.4 * p.s, wx: 1.15 * p.s, wy: 0.95 * p.s, wz: 1.15 * p.s },
      ],
      vs,
      puffMat
    );
    puffCluster.position.set(p.dx, steamOriginY + p.dy, p.dz);
    puffCluster.userData = {
      basePos: { x: p.dx, y: steamOriginY, z: p.dz },
      phase: p.phase,
      sharedMat: puffMat,
    };
    dishSteamGroup.add(puffCluster);
    dishSteamPuffs.push(puffCluster);
  }
  rig.add(dishSteamGroup);

  let totalVertices = 0;
  let totalTriangles = 0;
  rig.traverse((obj) => {
    if (obj.isMesh && obj.geometry) {
      const posAttr = obj.geometry.getAttribute('position');
      if (posAttr) totalVertices += posAttr.count;
      const idxAttr = obj.geometry.getIndex();
      if (idxAttr) {
        totalTriangles += Math.floor(idxAttr.count / 3);
      } else if (posAttr) {
        totalTriangles += Math.floor(posAttr.count / 3);
      }
    }
  });

  rig.userData = {
    ...rig.userData,
    propType: 'plated_gourmet_dish_3d',
    utensilId: ctx.utensilId,
    archetype: ctx.archetype,
    primaryIngredientId: ctx.primaryIngredientId,
    isDubious: ctx.isDubious,
    isGreatSuccess: ctx.isGreatSuccess,
    voxelSize: vs,
    dishSteamGroup,
    dishSteamPuffs,
    haloMesh,
    ownsGeometry: useCustomMats,
    meshStats: {
      utensilId: ctx.utensilId,
      archetype: ctx.archetype,
      primaryIngredientId: ctx.primaryIngredientId,
      isDubious: ctx.isDubious,
      isGreatSuccess: ctx.isGreatSuccess,
      voxelSize: vs,
      vertices: totalVertices,
      triangles: totalTriangles,
    },
  };

  return rig;
}

/**
 * Animates the freshly plated 0.020m 3D gourmet dish's rising white micro-voxel steam clusters
 * and warm golden presentation halo.
 */
export function updatePlatedGourmetDishVisuals(dishRig, timeSec = 0, revealProgress = 1.0) {
  if (!dishRig?.userData) return;
  const visWeight = clamp(revealProgress, 0, 1);
  const puffs = dishRig.userData.dishSteamPuffs;
  if (Array.isArray(puffs)) {
    for (let i = 0; i < puffs.length; i++) {
      const puff = puffs[i];
      const base = puff.userData.basePos || { x: 0, y: 0.27, z: 0 };
      const ph = puff.userData.phase || 0;
      const cyc = (timeSec * 0.56 + ph * 0.19) % 1.0;
      puff.position.y = base.y + cyc * 0.28;
      puff.position.x = base.x + Math.sin(timeSec * 2.3 + ph) * 0.022;
      puff.position.z = base.z + Math.cos(timeSec * 1.9 + ph) * 0.022;
      puff.rotation.y = timeSec * 0.95 + ph;
      const sc = (0.72 + Math.sin(cyc * Math.PI) * 0.42) * Math.max(0.25, visWeight);
      puff.scale.setScalar(sc);
      const mat = puff.userData.sharedMat;
      if (mat) {
        mat.opacity = Math.sin(cyc * Math.PI) * 0.66 * visWeight;
      }
    }
  }
  const halo = dishRig.userData.haloMesh;
  if (halo?.material) {
    const pulse = 0.95 + Math.sin(timeSec * 3.4) * 0.07;
    halo.scale.set(pulse, 1, pulse);
    halo.material.opacity = (0.22 + Math.sin(timeSec * 3.4) * 0.06) * visWeight;
  }
}

/**
 * Builds any of the 4 high-precision 0.026m true 3D micro-voxel campfire cooking stations:
 *  - 'cast_iron_pot'  : Cobblestone fire ring + oak logs & glowing embers + iron tripod & chain +
 *                       riveted double-ear cast-iron cauldron + undulating golden soup, floating veggies & ladle + 3D voxel steam
 *  - 'charcoal_grill' : Bluestone firebox trough + breathing red-hot fruitwood coals + parallel iron grill bars +
 *                       3D char-grilled whole rainbow trout & bone-in tomahawk rib steak + leaping ember voxels
 *  - 'stone_oven'     : Ashlar stone base & staggered terracotta red-brick dome + glowing arched firebox flames +
 *                       long wooden baker's peel holding golden lattice pie & round wheat loaf + smoking brick chimney
 *  - 'copper_skillet' : Wrought-iron tripod brazier + hammered red-copper & veinsilver-rimmed long-handle skillet +
 *                       melting golden butter cube & crispy pan-seared fish fillets
 */
export function buildCookingUtensil3DMesh(utensilId = 'cast_iron_pot', sharedMats = {}) {
  const canonical =
    typeof normalizeCookingUtensilId === 'function'
      ? normalizeCookingUtensilId(utensilId)
      : utensilId || 'cast_iron_pot';
  const useCustomMats = Boolean(sharedMats && (sharedMats.pbrMaterial || sharedMats.voxelPbr));

  let protoEntry = !useCustomMats ? _UTENSIL_3D_PROTO_CACHE.get(canonical) : null;
  if (!protoEntry) {
    protoEntry = _createUtensilProtoEntry(canonical, sharedMats);
    if (!useCustomMats) {
      _UTENSIL_3D_PROTO_CACHE.set(canonical, protoEntry);
    }
  }

  const vs = protoEntry.vs;
  const meta = protoEntry.meta;
  const rig = new THREE.Group();
  rig.name = `voxel_utensil_rig_${canonical}`;

  const staticGroup = useCustomMats
    ? protoEntry.baseProto
    : cloneCachedVoxelGroup(protoEntry.baseProto);
  staticGroup.name = `utensil_static_${canonical}`;
  rig.add(staticGroup);

  // Dynamic 3D micro-voxel soup / pulsing embers / melting butter cube
  let simmerGroup = null;
  if (protoEntry.dynamicSimmerProto) {
    simmerGroup = useCustomMats
      ? protoEntry.dynamicSimmerProto
      : cloneCachedVoxelGroup(protoEntry.dynamicSimmerProto);
    simmerGroup.name = `utensil_simmer_${canonical}`;
    simmerGroup.position.set(
      meta.simmerBaseX || 0,
      meta.simmerBaseY || 0,
      meta.simmerBaseZ || 0
    );
    rig.add(simmerGroup);
  }

  // Dynamic 3D micro-voxel baker's peel with lattice pie & round wheat loaf
  let accessoryGroup = null;
  if (protoEntry.dynamicAccessoryProto) {
    accessoryGroup = useCustomMats
      ? protoEntry.dynamicAccessoryProto
      : cloneCachedVoxelGroup(protoEntry.dynamicAccessoryProto);
    accessoryGroup.name = `utensil_accessory_${canonical}`;
    const ap = meta.accessoryBasePos || { x: 0, y: 0, z: 0 };
    accessoryGroup.position.set(ap.x, ap.y, ap.z);
    rig.add(accessoryGroup);
  }

  // Multi-voxel 3D Flame Spires (authentic 3D stepped voxel flames, zero 2D sprites!)
  const flameGroup = new THREE.Group();
  flameGroup.name = 'utensil_voxel_flames';
  const flameClusters = [];
  for (let i = 0; i < (meta.flamePositions || []).length; i++) {
    const fp = meta.flamePositions[i];
    const matOuter = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xff6b1a : 0xff8c24 });
    const matCore = new THREE.MeshBasicMaterial({ color: 0xffe066 });
    const cluster = new THREE.Group();
    const lowerBox = new THREE.Mesh(
      _createSteppedVoxelBoxBufferGeometry(vs * 1.9 * fp.s, vs * 2.2 * fp.s, vs * 1.9 * fp.s),
      matOuter
    );
    lowerBox.position.y = vs * 1.1 * fp.s;
    const midBox = new THREE.Mesh(
      _createSteppedVoxelBoxBufferGeometry(vs * 1.3 * fp.s, vs * 2.1 * fp.s, vs * 1.3 * fp.s),
      matCore
    );
    midBox.position.y = vs * 2.8 * fp.s;
    const tipBox = new THREE.Mesh(
      _createSteppedVoxelBoxBufferGeometry(vs * 0.75 * fp.s, vs * 1.4 * fp.s, vs * 0.75 * fp.s),
      matOuter
    );
    tipBox.position.y = vs * 4.2 * fp.s;
    cluster.add(lowerBox, midBox, tipBox);
    cluster.position.set(fp.x, fp.y, fp.z);
    cluster.userData = { basePos: { ...fp }, phase: fp.phase, disposableMats: [matOuter, matCore] };
    flameGroup.add(cluster);
    flameClusters.push(cluster);
  }
  rig.add(flameGroup);

  // Rising 3D Multi-Voxel White Steam / Chimney Smoke Clusters
  const steamGroup = new THREE.Group();
  steamGroup.name = 'cauldron_steam_particles';
  const steamPuffs = [];
  const so = meta.steamOrigin || { x: 0, y: 0.72, z: 0 };
  const puffSpecs = [
    { dx: -0.05, dy: 0.02, dz: 0.03, s: 1.15, col: 0xffffff, phase: 0.0 },
    { dx: 0.06, dy: 0.11, dz: -0.04, s: 1.0, col: 0xfff8e6, phase: 1.1 },
    { dx: -0.03, dy: 0.21, dz: -0.05, s: 1.28, col: 0xffffff, phase: 2.2 },
    { dx: 0.05, dy: 0.31, dz: 0.05, s: 0.95, col: 0xfff3d6, phase: 3.3 },
    { dx: -0.02, dy: 0.42, dz: 0.01, s: 1.1, col: 0xffffff, phase: 4.4 },
    { dx: 0.03, dy: 0.52, dz: -0.02, s: 0.82, col: 0xfff8eb, phase: 5.5 },
  ];
  for (let i = 0; i < puffSpecs.length; i++) {
    const p = puffSpecs[i];
    const puffMat = new THREE.MeshBasicMaterial({
      color: p.col,
      transparent: true,
      opacity: 0.58 - i * 0.06,
      depthWrite: false,
    });
    const puffCluster = _buildMultiVoxelClusterGroup(
      [
        { x: 0, y: 0, z: 0, wx: 2.1 * p.s, wy: 1.5 * p.s, wz: 2.1 * p.s },
        { x: 0.9 * p.s, y: 0.5 * p.s, z: 0.4 * p.s, wx: 1.4 * p.s, wy: 1.2 * p.s, wz: 1.4 * p.s },
        { x: -0.8 * p.s, y: -0.3 * p.s, z: -0.5 * p.s, wx: 1.3 * p.s, wy: 1.1 * p.s, wz: 1.3 * p.s },
      ],
      vs,
      puffMat
    );
    const bx = so.x + p.dx;
    const by = so.y + p.dy;
    const bz = so.z + p.dz;
    puffCluster.position.set(bx, by, bz);
    puffCluster.userData.basePos = { x: bx, y: so.y, z: bz };
    puffCluster.userData.phase = p.phase;
    puffCluster.userData.sharedMat = puffMat;
    steamGroup.add(puffCluster);
    steamPuffs.push(puffCluster);
  }
  rig.add(steamGroup);

  // Leaping 3D Glowing Ember Sparks
  const sparkGroup = new THREE.Group();
  sparkGroup.name = 'utensil_ember_sparks';
  const sparkVoxels = [];
  const spOrigin = meta.sparkOrigin || { x: 0, y: 0.3, z: 0 };
  const sparkCount = meta.sparkCount || 8;
  for (let i = 0; i < sparkCount; i++) {
    const smat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0xffe066 : 0xff7b1c,
      transparent: true,
      opacity: 0.88,
    });
    const smesh = new THREE.Mesh(_createSteppedVoxelBoxBufferGeometry(vs * 0.72, vs * 0.72, vs * 0.72), smat);
    const ang = (i / sparkCount) * Math.PI * 2;
    const rad = 0.06 + (i % 4) * 0.045;
    const sx = spOrigin.x + Math.cos(ang) * rad;
    const sz = spOrigin.z + Math.sin(ang) * rad;
    smesh.position.set(sx, spOrigin.y, sz);
    smesh.userData = {
      basePos: { x: sx, y: spOrigin.y, z: sz },
      phase: i * 0.77,
    };
    sparkGroup.add(smesh);
    sparkVoxels.push(smesh);
  }
  rig.add(sparkGroup);

  // Container for dynamic 1~5 3D micro-voxel ingredients on prep board & inside utensil
  const ingredientsGroup = new THREE.Group();
  ingredientsGroup.name = 'utensil_dynamic_ingredients_3d';
  rig.add(ingredientsGroup);

  // Compute total vertex & triangle statistics across all voxel meshes in this 3D utensil
  let totalVertices = 0;
  let totalTriangles = 0;
  rig.traverse((obj) => {
    if (obj.isMesh && obj.geometry) {
      const posAttr = obj.geometry.getAttribute('position');
      if (posAttr) totalVertices += posAttr.count;
      const idxAttr = obj.geometry.getIndex();
      if (idxAttr) {
        totalTriangles += Math.floor(idxAttr.count / 3);
      } else if (posAttr) {
        totalTriangles += Math.floor(posAttr.count / 3);
      }
    }
  });

  rig.userData = {
    ...rig.userData,
    propType: 'cooking_cauldron',
    utensilId: canonical,
    voxelSize: vs,
    meta,
    simmerGroup,
    accessoryGroup,
    flameGroup,
    flameClusters,
    steamGroup,
    steamPuffs,
    sparkGroup,
    sparkVoxels,
    ingredientsGroup,
    meshStats: {
      utensilId: canonical,
      voxelSize: vs,
      vertices: totalVertices,
      triangles: totalTriangles,
    },
  };

  return rig;
}

/**
 * Sculpts the physical 3D micro-voxel Outdoor Stone-Kiln Cookhouse Pavilion (露天石窑野炊膳坊亭):
 * - Deep fieldstone & bluestone ground foundation (-0.81m deep below local y=0, 0 floating on slopes)
 * - Coursed stone masonry hearth back-wall, arched fire-hood & tall tapered stone smoke chimney (石砌排烟囱)
 * - Four chamfered oak corner posts with knee braces & pitched cedar wood-shingle canopy roof (四柱木瓦雨棚)
 * - Overhead wrought-iron pot rack hung with 3D hammered red-copper skillets, saucepans & ladles (悬挂红铜锅具架)
 * - Multi-tier oak & stone spice shelving stocked with corked glazed ceramic spice jars (香料陶罐格)
 * - Iron-hooped heavy end-grain oak tree-trunk butcher chopping block & firewood bin (切菜原木砧台)
 * - Unobstructed central flagstone hearth bay so all 4 swappable 3D micro-voxel utensils fit cleanly inside!
 */
export function buildOutdoorCookhousePavilion3D(sharedMats = {}, options = {}) {
  const vs = FISHING_COOKING_VOXEL_SIZE; // 0.045m architectural micro-voxels
  const mats = resolveVoxelMaterials(sharedMats);
  const floorVoxelY = 50; // 50 * 0.045m = 2.25m deep stone plinth below local y=0!

  if (!_CAULDRON_VOLUME_CACHE.pavilionProto) {
    // Grid: sx = 86 (3.87m wide), sy = 130 (5.85m total incl. -2.25m foundation & chimney), sz = 72 (3.24m deep)
    const vol = new MicroVoxelVolume(86, 130, 72);
    const ox = 41;
    const oz = 36;

    // 1. Deep Fieldstone & Bluestone Plinth Foundation (y = 0..floorVoxelY) -> 0 floating on slopes!
    vol.box(
      4,
      0,
      4,
      81,
      floorVoxelY,
      67,
      (x, y, z) => {
        if (y === floorVoxelY) {
          // Warm hearth flagstone & terracotta tile floor paving
          const inCenterHearth = x >= 24 && x <= 58 && z >= 20 && z <= 52;
          if ((x % 6 === 0) || (z % 6 === 0)) return 0x39342f;
          if (inCenterHearth) {
            return ((Math.floor(x / 6) + Math.floor(z / 6)) & 1) ? 0x6b5647 : 0x5c493c;
          }
          return ((Math.floor(x / 6) + Math.floor(z / 6)) & 1) ? 0x686e78 : 0x585e68;
        }
        if (y % 4 === 0) return 0x353942;
        const h = _hash3(Math.floor(x / 5), Math.floor(y / 4), Math.floor(z / 5)) & 3;
        return h === 0 ? 0x545b66 : h === 1 ? 0x646c78 : h === 2 ? 0x484e59 : 0x717a87;
      },
      MAT_MATTE
    );
    // Front & side stepped stone approach thresholds (+Z front & +/-X flanks)
    vol.box(24, floorVoxelY - 3, 68, 60, floorVoxelY - 1, 70, 0x5f6673, MAT_MATTE);

    // 2. Rear Stone Masonry Hearth Back-Wall, Arched Kiln Alcove & Tall Tapered Stone Chimney (石砌排烟囱)
    // Low stone wainscot along rear z = 6..11 (x = 8..76)
    vol.box(
      8,
      floorVoxelY + 1,
      6,
      76,
      floorVoxelY + 12,
      10,
      (x, y, z) => (y % 3 === 0 ? 0x353942 : ((_hash3(x, y, z) & 1) ? 0x5f6673 : 0x6e7685)),
      MAT_MATTE
    );
    // Main stone kiln masonry breast & arched fire-hood (x = 27..51, z = 5..13, y = floorVoxelY+1 .. floorVoxelY+48)
    for (let cy = floorVoxelY + 1; cy <= floorVoxelY + 76; cy++) {
      const aboveHood = Math.max(0, cy - (floorVoxelY + 34));
      const taperX = Math.min(7, Math.floor(aboveHood / 5.5));
      const taperZ = Math.min(2, Math.floor(aboveHood / 16));
      const x0 = 28 + taperX;
      const x1 = 50 - taperX;
      const z0 = 5 + Math.floor(taperZ * 0.5);
      const z1 = 13 - taperZ;
      vol.box(
        x0,
        cy,
        z0,
        x1,
        cy,
        z1,
        (x, y, z) => {
          if (y % 4 === 0) return 0x333740;
          const shift = (Math.floor(y / 4) & 1) * 3;
          if ((x + z + shift) % 6 === 0) return 0x3a3f4a;
          const h = _hash3(x >> 1, y >> 1, z >> 1) & 3;
          return h === 0 ? 0x5c6370 : h === 1 ? 0x6f7787 : h === 2 ? 0x7b6b5e : 0x505663;
        },
        MAT_MATTE
      );
    }
    // Carve arched brick kiln firebox recess on front face of stone chimney breast (x = 34..44, z = 9..13)
    for (let ax = 34; ax <= 44; ax++) {
      const dx = (ax - 39) / 5.2;
      const archTop = floorVoxelY + 11 + Math.round(Math.sqrt(Math.max(0, 1 - dx * dx)) * 5.0);
      vol.carve(ax, floorVoxelY + 3, 9, ax, archTop, 13);
      // Warm firebrick arch voussoir trim around kiln mouth
      vol.set(ax, archTop + 1, 13, ((ax & 1) ? 0x8c513e : 0xa15f4a), MAT_MATTE);
    }
    // Glowing kiln embers inside the rear stone oven firebox + dark flue throat
    vol.box(35, floorVoxelY + 3, 9, 43, floorVoxelY + 4, 11, (x, _y, z) => (((x + z) & 1) ? 0xff7b1c : 0xd9381e), MAT_EMISSIVE);
    // Corbeled stone chimney crown & smoke flue opening at top (y = floorVoxelY+75..78)
    vol.box(33, floorVoxelY + 75, 5, 45, floorVoxelY + 77, 12, 0x788191, MAT_MATTE);
    vol.carve(37, floorVoxelY + 72, 7, 41, floorVoxelY + 78, 10);

    // 3. Four Stout Chamfered Oak Posts & Pitched Cedar Wood-Shingle Canopy Roof (四柱木瓦雨棚)
    const postCoords = [
      [8, 8],
      [77, 8],
      [8, 63],
      [77, 63],
    ];
    const eaveY = floorVoxelY + 47; // +2.11m clear height at eaves!
    for (const [px, pz] of postCoords) {
      // Carved stone plinth shoe under each oak post
      vol.box(px - 2, floorVoxelY + 1, pz - 2, px + 2, floorVoxelY + 4, pz + 2, 0x737c8c, MAT_MATTE);
      // Stout oak timber column
      vol.box(
        px - 1,
        floorVoxelY + 5,
        pz - 1,
        px + 1,
        eaveY,
        pz + 1,
        (_x, y) => (y === floorVoxelY + 5 || y === eaveY - 1 ? 0x434a57 : 0x5c3d25),
        MAT_MATTE
      );
      // Mortise-and-tenon diagonal knee braces along X and Z
      const dirX = px < 40 ? 1 : -1;
      const dirZ = pz < 36 ? 1 : -1;
      vol.line(px, eaveY - 8, pz, px + dirX * 8, eaveY, pz, 0.95, 0x6e4a2e, MAT_MATTE);
      vol.line(px, eaveY - 8, pz, px, eaveY, pz + dirZ * 8, 0.95, 0x6e4a2e, MAT_MATTE);
    }
    // Perimeter tie-beams & transverse rafters
    vol.box(6, eaveY, 7, 79, eaveY + 2, 9, 0x563922, MAT_MATTE);
    vol.box(6, eaveY, 62, 79, eaveY + 2, 64, 0x563922, MAT_MATTE);
    vol.box(7, eaveY, 7, 9, eaveY + 2, 64, 0x563922, MAT_MATTE);
    vol.box(76, eaveY, 7, 78, eaveY + 2, 64, 0x563922, MAT_MATTE);

    // Pitched Gable Cedar Wood-Shingle Canopy Roof (slopes along Z from ridge z=35.5 out to z=3 & z=68)
    for (let rz = 3; rz <= 68; rz++) {
      const distFromRidge = Math.abs(rz - 35.5) / 32.5; // 0 at ridge -> 1 at eaves
      const ry = Math.round(eaveY + 1 + (1.0 - distFromRidge) * 17.0);
      for (let rx = 3; rx <= 82; rx++) {
        // Leave clean masonry collar around the stone chimney shaft (x = 34..44, z = 5..12)
        if (rx >= 34 && rx <= 44 && rz >= 5 && rz <= 12) continue;
        const isGableTrim = rx <= 4 || rx >= 81;
        const isRidgeBeam = Math.abs(rz - 35.5) < 1.2;
        const shingleCol = isRidgeBeam
          ? 0x4b311d
          : isGableTrim
            ? 0x593b24
            : (((rx >> 1) + Math.floor(rz / 2)) % 3 === 0 ? 0x6e492c : ((rx + rz) & 1) ? 0x825736 : 0x785031);
        vol.box(rx, ry, rz, rx, ry + 1, rz, shingleCol, MAT_MATTE);
      }
    }

    // 4. Overhead Hanging Red-Copper Cookware Rack (悬挂红铜锅具架: suspended high at y = floorVoxelY+39..46)
    const rackY = eaveY - 4; // y = floorVoxelY + 43 (~1.94m above floor, well clear of central cauldron!)
    // Iron suspension chains from roof rafters at rear-right & left bays
    for (const [cx, cz] of [[18, 22], [18, 46], [66, 22], [66, 46]]) {
      vol.line(cx, rackY, cz, cx, eaveY + 4, cz, 0.55, 0x3b424f, MAT_METAL);
    }
    // Wrought-iron hanging pot-rack bars along left & right upper bays (keeping center smoke column open!)
    vol.box(17, rackY, 20, 19, rackY + 1, 48, 0x323844, MAT_METAL);
    vol.box(65, rackY, 20, 67, rackY + 1, 48, 0x323844, MAT_METAL);
    vol.box(18, rackY, 20, 66, rackY + 1, 21, 0x323844, MAT_METAL);

    // Hanging 3D hammered red-copper frying skillets, copper saucepans & brass soup ladles!
    const sculptHangingCopperPan = (hx, hz, panR) => {
      vol.line(hx, rackY, hz, hx, rackY - 4, hz, 0.5, 0xd4a84f, MAT_METAL); // Brass S-hook & handle stem
      vol.box(hx, rackY - 9, hz - Math.round(panR), hx + 1, rackY - 4, hz + Math.round(panR), 0xad7352, MAT_METAL);
      vol.cylinder(hx, hz, rackY - 9, rackY - 7, panR, panR, 0xbd815c, MAT_METAL);
    };
    sculptHangingCopperPan(18, 28, 2.8); // Red-copper skillet 1
    sculptHangingCopperPan(18, 39, 2.3); // Red-copper skillet 2
    sculptHangingCopperPan(66, 29, 2.7); // Red-copper skillet 3
    // Hanging round-bellied red-copper saucepan & brass ladle on rear iron cross-bar
    vol.line(27, rackY, 20, 27, rackY - 3, 20, 0.5, 0xd4a84f, MAT_METAL);
    vol.cylinder(27, 20, rackY - 8, rackY - 3, 2.5, 2.2, 0xad7352, MAT_METAL);
    vol.line(56, rackY, 20, 56, rackY - 8, 20, 0.55, 0xd4a84f, MAT_METAL); // Brass ladle handle
    vol.sphere(56, rackY - 8.5, 20, 1.35, 0xe0b252, MAT_METAL);
    // Cured smoked ham & rosemary bundle hung on right rack bar
    vol.ellipsoid(66, rackY - 6, 41, 1.8, 3.2, 1.8, 0x8f3a24, MAT_MATTE);
    vol.ellipsoid(66, rackY - 5, 45, 1.4, 2.6, 1.4, 0x4d7c32, MAT_MATTE);

    // 5. Multi-Tier Spice & Glazed Ceramic Jar Shelving Rack (香料陶罐格: left bay x = 9..17, z = 18..50)
    // Stone & oak lower cabinet counter + 2 upper spice shelves
    vol.box(9, floorVoxelY + 1, 18, 17, floorVoxelY + 13, 50, (x, y) => (y >= floorVoxelY + 12 ? 0x754e2f : 0x5c3d24), MAT_MATTE);
    // Upright shelf standards
    vol.box(9, floorVoxelY + 13, 19, 11, floorVoxelY + 34, 21, 0x523620, MAT_MATTE);
    vol.box(9, floorVoxelY + 13, 47, 11, floorVoxelY + 34, 49, 0x523620, MAT_MATTE);
    vol.box(9, floorVoxelY + 23, 18, 15, floorVoxelY + 24, 50, 0x6b472b, MAT_MATTE); // Mid spice shelf
    vol.box(9, floorVoxelY + 33, 18, 15, floorVoxelY + 34, 50, 0x6b472b, MAT_MATTE); // Top spice shelf

    // Colorful glazed ceramic spice crocks & cork-stoppered apothecary jars across the 3 tiers!
    const spiceJars = [
      [13, floorVoxelY + 14, 24, 2.1, 5, 0xf1f3f5], // Sea-salt white porcelain crock
      [13, floorVoxelY + 14, 31, 2.0, 5, 0x8f4c3d], // Cinder-chili crimson jar
      [13, floorVoxelY + 14, 38, 2.2, 6, 0xc28a4f], // Wild-honey amber amphora
      [13, floorVoxelY + 14, 45, 1.9, 5, 0x5b707a], // Cobalt olive-oil jug
      [12, floorVoxelY + 25, 24, 1.7, 5, 0x5c946e], // Celadon rosemary jar
      [12, floorVoxelY + 25, 31, 1.7, 4, 0xe8d5b5], // Stoneware garlic crock
      [12, floorVoxelY + 25, 38, 1.8, 5, 0xa36846], // Terracotta saffron jar
      [12, floorVoxelY + 25, 44, 1.6, 5, 0x6c5e73], // Violet truffle-salt bottle
    ];
    for (const [jx, jy, jz, jrad, jh, jcol] of spiceJars) {
      vol.cylinder(jx, jz, jy, jy + jh, jrad, jrad * 0.86, jcol, MAT_MATTE);
      vol.cylinder(jx, jz, jy + jh, jy + jh + 1, jrad * 0.62, jrad * 0.55, 0xa67c52, MAT_MATTE); // Cork stopper
    }

    // 6. Heavy End-Grain Log Butcher Chopping Block & Firewood Bin (切菜原木砧台: right bay x = 66..77, z = 20..50)
    // Massive iron-hooped ancient oak tree-trunk chopping stump (cx = 71, cz = 27, y = floorVoxelY+1..16)
    vol.cylinder(
      71,
      27,
      floorVoxelY + 1,
      floorVoxelY + 16,
      5.4,
      5.1,
      (x, y, z) => {
        if (y === floorVoxelY + 5 || y === floorVoxelY + 13) return 0x414857; // Forged iron barrel hoops
        if (y >= floorVoxelY + 15) {
          const ring = Math.round(Math.hypot(x - 71, z - 27));
          return ring % 2 === 0 ? 0xc9a36b : 0xb08952; // Concentric end-grain tree growth rings!
        }
        return ((x + z) & 1) ? 0x593c24 : 0x4a311d; // Rough oak bark exterior
      },
      MAT_MATTE
    );
    // Forged steel chef cleaver embedded upright into the log chopping block!
    vol.box(70, floorVoxelY + 16, 25, 73, floorVoxelY + 20, 26, 0xc7d2de, MAT_METAL);
    vol.box(73, floorVoxelY + 18, 25, 76, floorVoxelY + 19, 26, 0x4a2e1a, MAT_MATTE);

    // Adjacent timber prep counter & split-log firewood storage rack (x = 67..76, z = 35..50)
    vol.box(67, floorVoxelY + 1, 35, 69, floorVoxelY + 14, 37, 0x563922, MAT_MATTE);
    vol.box(74, floorVoxelY + 1, 35, 76, floorVoxelY + 14, 37, 0x563922, MAT_MATTE);
    vol.box(67, floorVoxelY + 1, 48, 69, floorVoxelY + 14, 50, 0x563922, MAT_MATTE);
    vol.box(74, floorVoxelY + 1, 48, 76, floorVoxelY + 14, 50, 0x563922, MAT_MATTE);
    vol.box(66, floorVoxelY + 14, 34, 77, floorVoxelY + 16, 51, 0x7d5534, MAT_MATTE);
    // Stacked firewood logs beneath prep table
    for (let ly = floorVoxelY + 2; ly <= floorVoxelY + 9; ly += 3) {
      for (let lz = 38; lz <= 46; lz += 3) {
        vol.box(68, ly, lz, 75, ly + 2, lz + 2, ((ly + lz) & 1) ? 0x6e492c : 0x8c6239, MAT_MATTE);
      }
    }

    // Warm hanging brass pavilion lantern on front-right corner post (77, 63)
    vol.box(77, floorVoxelY + 34, 63, 77, floorVoxelY + 35, 68, 0x383e4a, MAT_METAL);
    vol.cylinder(77, 68, floorVoxelY + 29, floorVoxelY + 33, 1.45, 1.45, 0xffc055, MAT_EMISSIVE);
    vol.cylinder(77, 68, floorVoxelY + 33, floorVoxelY + 35, 2.1, 0.8, 0x383e4a, MAT_METAL);

    _CAULDRON_VOLUME_CACHE.pavilionProto = buildVoxelMeshGroup(
      vol,
      vs,
      { x: -ox * vs, y: -floorVoxelY * vs, z: -oz * vs },
      mats
    );
  }

  const pavilionRoot = cloneCachedVoxelGroup(_CAULDRON_VOLUME_CACHE.pavilionProto);
  pavilionRoot.name = 'outdoor_cookhouse_pavilion_3d';

  // Animated rising stone-chimney 3D voxel smoke puffs above chimney cap
  const chimneySmokeGroup = new THREE.Group();
  chimneySmokeGroup.name = 'cookhouse_chimney_smoke_3d';
  const chimneyWorldX = (39 - 41) * vs;
  const chimneyWorldY = 78 * vs;
  const chimneyWorldZ = (8.5 - 36) * vs;
  const chimneyPuffs = [];
  for (let i = 0; i < 6; i++) {
    const smokeMat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0xd9e0e8 : 0xc2cbd6,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const sz = vs * (2.2 + (i % 3) * 0.65);
    const puff = new THREE.Mesh(_createSteppedVoxelBoxBufferGeometry(sz, sz * 0.85, sz), smokeMat);
    puff.position.set(chimneyWorldX, chimneyWorldY + i * 0.16, chimneyWorldZ);
    puff.userData.basePos = { x: chimneyWorldX, y: chimneyWorldY, z: chimneyWorldZ };
    puff.userData.phase = i * 0.95;
    chimneySmokeGroup.add(puff);
    chimneyPuffs.push(puff);
  }
  pavilionRoot.add(chimneySmokeGroup);

  const hearthFloorY = vs * 1.0; // Top surface of flagstone hearth slab (+0.045m)
  if (options && (options.includeUtensil || typeof options.utensilId === 'string')) {
    const utRig = buildCookingUtensil3DMesh(options.utensilId || 'cast_iron_pot', sharedMats);
    utRig.position.set(-0.08, hearthFloorY, 0.08);
    pavilionRoot.add(utRig);
    pavilionRoot.userData.embeddedUtensilRig = utRig;
  }

  const pavilionStats = _countGroupGeometryStats(pavilionRoot);
  pavilionRoot.userData = {
    ...pavilionRoot.userData,
    propType: 'outdoor_cookhouse_pavilion',
    voxelSize: vs,
    foundationDepthMeters: Number((floorVoxelY * vs).toFixed(3)),
    hearthFloorY,
    chimneySmokeGroup,
    chimneyPuffs,
    meshStats: pavilionStats,
  };
  return pavilionRoot;
}

/**
 * Builds a world-ready 3D micro-voxel cooking station complete with the grounded 3D
 * Stone-Kiln Outdoor Cookhouse Pavilion (露天石窑野炊膳坊亭) and central swappable 0.026m
 * 3D micro-voxel utensil (defaults to 'cast_iron_pot', swappable via `setStationUtensil3D`).
 */
export function buildCookingCauldron3DMesh(sharedMats = {}, utensilId = null, options = {}) {
  const chosenUtensil =
    utensilId || (sharedMats && sharedMats.utensilId) || 'cast_iron_pot';
  const includePavilion =
    options?.includePavilion !== false && sharedMats?.includePavilion !== false;

  const stationRoot = new THREE.Group();
  stationRoot.name = 'cooking_cauldron_3d';

  let hearthFloorY = 0;
  let hearthOffsetZ = 0;
  let hearthOffsetX = 0;
  let pavilionGroup = null;

  if (includePavilion) {
    pavilionGroup = buildOutdoorCookhousePavilion3D(sharedMats, { includeUtensil: false });
    hearthFloorY = pavilionGroup.userData.hearthFloorY || FISHING_COOKING_VOXEL_SIZE;
    hearthOffsetX = -0.08;
    hearthOffsetZ = 0.08;
    stationRoot.add(pavilionGroup);
  }

  const utensilRig = buildCookingUtensil3DMesh(chosenUtensil, sharedMats);
  utensilRig.position.set(hearthOffsetX, hearthFloorY, hearthOffsetZ);
  stationRoot.add(utensilRig);

  stationRoot.userData.propType = 'cooking_cauldron';
  stationRoot.userData.hasCookhousePavilion = Boolean(pavilionGroup);
  stationRoot.userData.pavilionGroup = pavilionGroup;
  stationRoot.userData.pavilionHearthOffset = { x: hearthOffsetX, y: hearthFloorY, z: hearthOffsetZ };
  stationRoot.userData.voxelSize = COOKING_UTENSIL_VOXEL_SIZE;
  stationRoot.userData.utensilId = utensilRig.userData.utensilId;
  stationRoot.userData.activeUtensilRig = utensilRig;
  stationRoot.userData.sharedMatsRef = sharedMats;
  stationRoot.userData.steamGroup = utensilRig.userData.steamGroup;
  stationRoot.userData.steamPuffs = utensilRig.userData.steamPuffs;
  stationRoot.userData.voxelStats = utensilRig.userData.meshStats;
  return stationRoot;
}

function _disposeTransientUtensilRig(rig) {
  if (!rig) return;
  rig.traverse((obj) => {
    if (obj.isMesh) {
      if (obj.geometry && !obj.userData?.sharedCachedGeometry) {
        obj.geometry.dispose();
      }
      if (
        obj.material &&
        obj.material.isMeshBasicMaterial &&
        typeof obj.material.dispose === 'function'
      ) {
        obj.material.dispose();
      }
    }
  });
}

/**
 * Spawns a single 3D micro-voxel Outdoor Cookhouse Pavilion + live cooking utensil into `parentGroup`
 * and registers it by `station.id` so `setStationUtensil3D(stationId, utensilId)` can hot-swap its 3D utensil.
 */
export function spawnCookingCauldron3D(
  parentGroup,
  stationOrOpts = {},
  sharedMats = {},
  heightSampler = null
) {
  const station =
    typeof stationOrOpts === 'string'
      ? (typeof COOKING_STATIONS !== 'undefined' &&
          COOKING_STATIONS.find((s) => s.id === stationOrOpts)) || {
          id: stationOrOpts,
          name: stationOrOpts,
          x: 0,
          y: 0,
          z: 0,
        }
      : stationOrOpts || { id: 'cauldron_default', name: '营火膳坊亭', x: 0, y: 0, z: 0 };

  const initUtensil = station.utensilId || sharedMats?.utensilId || 'cast_iron_pot';
  const stationMesh = buildCookingCauldron3DMesh(sharedMats, initUtensil, {
    includePavilion: station.includePavilion !== false,
  });
  const sx = Number(station.x) || 0;
  const sy = Number(station.y) || 0;
  const sz = Number(station.z) || 0;
  const wy = typeof heightSampler === 'function' ? heightSampler(sx, sz, sy) : sy;

  stationMesh.position.set(sx, wy, sz);
  stationMesh.rotation.y = station.yaw || 0;
  stationMesh.userData.stationId = station.id || 'cauldron_default';
  stationMesh.userData.interactKind = 'cooking_cauldron';
  stationMesh.userData.displayName = station.name || '石窑野炊膳坊亭';

  if (parentGroup && typeof parentGroup.add === 'function') {
    parentGroup.add(stationMesh);
  }
  if (stationMesh.userData.stationId) {
    _WORLD_COOKING_STATIONS_REGISTRY.set(stationMesh.userData.stationId, stationMesh);
  }
  return stationMesh;
}

/**
 * Switches a 3D world cooking station's physical micro-voxel utensil in real time
 * (`cast_iron_pot` | `charcoal_grill` | `stone_oven` | `copper_skillet`).
 * Preserves the surrounding 3D Outdoor Cookhouse Pavilion seamlessly.
 */
export function setStationUtensil3D(stationOrTarget, utensilId, sharedMats = null) {
  const canonical =
    typeof normalizeCookingUtensilId === 'function'
      ? normalizeCookingUtensilId(utensilId)
      : utensilId || 'cast_iron_pot';

  if (stationOrTarget === 'all' || !stationOrTarget) {
    let count = 0;
    for (const grp of _WORLD_COOKING_STATIONS_REGISTRY.values()) {
      if (setStationUtensil3D(grp, canonical, sharedMats)) count++;
    }
    return count > 0;
  }

  let targetGroup = null;
  if (typeof stationOrTarget === 'string') {
    targetGroup = _WORLD_COOKING_STATIONS_REGISTRY.get(stationOrTarget) || null;
  } else if (stationOrTarget?.isObject3D) {
    targetGroup = stationOrTarget;
  } else if (stationOrTarget?.mesh?.isObject3D) {
    targetGroup = stationOrTarget.mesh;
  }
  if (!targetGroup) return null;

  if (targetGroup.userData?.utensilId === canonical && targetGroup.userData?.activeUtensilRig) {
    return targetGroup;
  }

  const matsToUse = sharedMats || targetGroup.userData?.sharedMatsRef || {};
  const prevRig = targetGroup.userData?.activeUtensilRig;
  if (prevRig) {
    targetGroup.remove(prevRig);
    _disposeTransientUtensilRig(prevRig);
  }

  const nextRig = buildCookingUtensil3DMesh(canonical, matsToUse);
  const hOff = targetGroup.userData?.pavilionHearthOffset || { x: 0, y: 0, z: 0 };
  nextRig.position.set(hOff.x, hOff.y, hOff.z);
  targetGroup.add(nextRig);
  targetGroup.userData.utensilId = canonical;
  targetGroup.userData.activeUtensilRig = nextRig;
  targetGroup.userData.steamGroup = nextRig.userData.steamGroup;
  targetGroup.userData.steamPuffs = nextRig.userData.steamPuffs;
  targetGroup.userData.voxelStats = nextRig.userData.meshStats;
  return targetGroup;
}

/**
 * Animates a 3D regional fishing pier's water ripple rings, bobber float, golden fish shoals,
 * plus archetype-specific dynamic elements (moored wooden skiff, coastal beacon fire,
 * floating lotus lanterns, and highland warming charcoal brazier).
 */
export function updateFishingDockVisuals(dockGroup, timeSec = 0, fishingSnapshot = null) {
  if (!dockGroup?.userData) return;
  const rings = dockGroup.userData.rippleRings || [];
  const bobber = dockGroup.userData.bobberGroup;
  const isActiveHere = Boolean(fishingSnapshot && fishingSnapshot.isActiveSpot);
  const state = isActiveHere ? fishingSnapshot.state : FISHING_STATES.IDLE;

  for (let i = 0; i < rings.length; i++) {
    const ring = rings[i];
    const speed =
      state === FISHING_STATES.HOOKED_MINIGAME
        ? 3.2
        : state === FISHING_STATES.WAITING_BITE && fishingSnapshot?.biteSplashActive
          ? 2.6
          : 1.1;
    const cycle = (timeSec * speed + i * 0.33) % 1.0;
    const scale = 0.65 + cycle * (state === FISHING_STATES.HOOKED_MINIGAME ? 1.45 : 0.95);
    ring.scale.set(scale, 1, scale);
    if (ring.material) {
      ring.material.opacity = (1.0 - cycle) * (isActiveHere ? 0.72 : 0.45);
    }
  }

  if (bobber) {
    if (state === FISHING_STATES.WAITING_BITE && fishingSnapshot?.biteSplashActive) {
      bobber.position.y = -0.09 + Math.sin(timeSec * 24) * 0.055;
    } else if (state === FISHING_STATES.WAITING_BITE && fishingSnapshot?.fakeNibbleActive) {
      bobber.position.y = -0.035 + Math.sin(timeSec * 15) * 0.025;
    } else if (state === FISHING_STATES.HOOKED_MINIGAME) {
      const norm = ((fishingSnapshot.fishPos ?? 50) - 50) / 50;
      bobber.position.x = norm * 0.42;
      bobber.position.z = Math.cos(timeSec * 7.5) * 0.18;
      bobber.position.y = -0.04 + Math.sin(timeSec * 18) * 0.04;
    } else {
      bobber.position.x = 0;
      bobber.position.z = 0;
      bobber.position.y = Math.sin(timeSec * 2.4) * 0.018;
    }
  }

  // Regional dynamic sub-props
  const skiff = dockGroup.userData.mooredSkiffGroup;
  if (skiff) {
    const bp = skiff.userData.basePos || { x: 1.42, y: -0.36, z: 1.18 };
    skiff.position.y = bp.y + Math.sin(timeSec * 1.85) * 0.024;
    skiff.rotation.z = Math.sin(timeSec * 1.45) * 0.038;
    skiff.rotation.x = Math.cos(timeSec * 1.15) * 0.028;
  }

  const beaconFlame = dockGroup.userData.beaconFlameGroup;
  if (beaconFlame) {
    const sy = 0.88 + Math.sin(timeSec * 10.5) * 0.22 + Math.cos(timeSec * 16.3) * 0.12;
    const sxz = 0.94 + Math.cos(timeSec * 8.4) * 0.10;
    beaconFlame.scale.set(sxz, Math.max(0.55, sy), sxz);
    beaconFlame.rotation.y = timeSec * 1.8;
  }

  const lotusItems = dockGroup.userData.lotusFloatingItems;
  if (Array.isArray(lotusItems)) {
    for (let i = 0; i < lotusItems.length; i++) {
      const item = lotusItems[i];
      const bp = item.userData.basePos || { x: 2.4, y: 0.01, z: 0 };
      const ph = item.userData.phase || 0;
      item.position.y = bp.y + Math.sin(timeSec * 2.1 + ph) * 0.016;
      item.rotation.y = ph + Math.sin(timeSec * 0.7 + ph) * 0.12;
    }
  }

  const brazierSparks = dockGroup.userData.brazierSparks;
  if (Array.isArray(brazierSparks)) {
    for (let i = 0; i < brazierSparks.length; i++) {
      const sp = brazierSparks[i];
      const ph = sp.userData.phase || 0;
      const cyc = (timeSec * 0.8 + ph) % 1.0;
      const r = sp.userData.rad || 0.04;
      sp.position.set(
        Math.cos(timeSec * 3.2 + i) * r,
        cyc * 0.34,
        Math.sin(timeSec * 2.9 + i) * r
      );
      if (sp.material) sp.material.opacity = Math.sin(cyc * Math.PI) * 0.88;
    }
  }

  const steamPuffs = dockGroup.userData.geothermalSteamPuffs;
  if (Array.isArray(steamPuffs)) {
    for (let i = 0; i < steamPuffs.length; i++) {
      const pf = steamPuffs[i];
      const cyc = (timeSec * (pf.userData.isBubble ? 1.45 : 0.65) + (pf.userData.phase || 0)) % 1.0;
      const ox = pf.userData.offsetX || 0;
      pf.position.set(
        ox + Math.sin(timeSec * 2.4 + i) * 0.045,
        cyc * (pf.userData.isBubble ? 0.16 : 0.52),
        Math.cos(timeSec * 2.1 + i) * 0.045
      );
      const sc = 0.75 + cyc * 0.65;
      pf.scale.setScalar(sc);
      if (pf.material) pf.material.opacity = Math.sin(cyc * Math.PI) * 0.68;
    }
  }

  const windPennant = dockGroup.userData.plateauWindPennant;
  if (windPennant) {
    windPennant.rotation.y = Math.sin(timeSec * 2.8) * 0.24 + Math.cos(timeSec * 5.3) * 0.08;
    windPennant.rotation.z = Math.sin(timeSec * 4.1) * 0.06;
  }

  const goldenShoalGroup = dockGroup.userData.goldenShoalGroup;
  if (goldenShoalGroup) {
    const spotId = dockGroup.userData.spotId;
    const shoalActive = Boolean(
      fishingSnapshot?.goldenShoalActive ||
        (spotId && fishingSnapshot?.activeFishShoalState?.shoalsBySpotId?.[spotId]?.active)
    );
    goldenShoalGroup.visible = shoalActive;
    if (shoalActive) {
      goldenShoalGroup.rotation.y = timeSec * 1.15;
      const shoalRings = dockGroup.userData.goldenShoalRings || [];
      for (let i = 0; i < shoalRings.length; i++) {
        const sr = shoalRings[i];
        const pulse = 0.94 + Math.sin(timeSec * 4.2 + i * 1.4) * 0.09;
        sr.scale.set(pulse, 1, pulse);
        if (sr.material) {
          sr.material.opacity = 0.42 + Math.sin(timeSec * 5.0 + i) * 0.22;
        }
      }
      const leapers = dockGroup.userData.goldenShoalLeapers || [];
      for (let i = 0; i < leapers.length; i++) {
        const fp = leapers[i];
        const baseAng = (fp.userData.orbitAngle || 0) + timeSec * 1.6;
        const leapCycle = (timeSec * 1.25 + i * 0.33) % 1.0;
        const arcY = Math.sin(leapCycle * Math.PI);
        const radius = 0.56;
        fp.position.set(
          Math.cos(baseAng) * radius,
          -0.04 + arcY * 0.32,
          Math.sin(baseAng) * radius
        );
        fp.rotation.y = -baseAng + Math.PI * 0.5;
        fp.rotation.z = (0.5 - leapCycle) * 1.15;
        fp.visible = leapCycle > 0.08 && leapCycle < 0.92;
      }
    }
  }
}

export function updateCookingCauldronVisuals(cauldronGroup, timeSec = 0, burstStrength = 0) {
  if (!cauldronGroup?.userData) return;

  // 0. Animate 3D Outdoor Stone-Kiln Cookhouse Pavilion rising chimney smoke puffs if present
  const pavPuffs =
    cauldronGroup.userData.pavilionGroup?.userData?.chimneyPuffs ||
    cauldronGroup.userData.chimneyPuffs;
  if (Array.isArray(pavPuffs)) {
    for (let i = 0; i < pavPuffs.length; i++) {
      const pf = pavPuffs[i];
      const bp = pf.userData.basePos || { x: 0, y: 3.5, z: -1.2 };
      const ph = pf.userData.phase || 0;
      const cyc = (timeSec * (0.36 + burstStrength * 0.4) + ph * 0.19) % 1.0;
      pf.position.y = bp.y + cyc * 0.78;
      pf.position.x = bp.x + Math.sin(timeSec * 1.4 + ph) * (0.04 + cyc * 0.08);
      pf.position.z = bp.z + Math.cos(timeSec * 1.1 + ph) * (0.04 + cyc * 0.08);
      pf.rotation.y = timeSec * 0.6 + ph;
      pf.scale.setScalar(0.75 + cyc * 0.65);
      if (pf.material) pf.material.opacity = Math.sin(cyc * Math.PI) * 0.44;
    }
  }

  const rig = cauldronGroup.userData.activeUtensilRig || cauldronGroup;
  const ud = rig.userData || cauldronGroup.userData;
  const meta = ud.meta || {};

  // 1. Rising 3D voxel steam / chimney smoke clusters
  const puffs = ud.steamPuffs;
  if (Array.isArray(puffs)) {
    for (let i = 0; i < puffs.length; i++) {
      const m = puffs[i];
      const base = m.userData.basePos || { x: 0, y: 0.72, z: 0 };
      const phase = m.userData.phase || 0;
      const speed = 0.52 + burstStrength * 0.65;
      const cycle = (timeSec * speed + phase * 0.18) % 1.0;
      m.position.y = base.y + cycle * (0.52 + burstStrength * 0.22);
      m.position.x = base.x + Math.sin(timeSec * 2.0 + phase) * 0.038;
      m.position.z = base.z + Math.cos(timeSec * 1.7 + phase) * 0.038;
      m.rotation.y = timeSec * 0.85 + phase;
      const s = 0.75 + Math.sin(cycle * Math.PI) * (0.45 + burstStrength * 0.25);
      m.scale.setScalar(s);
      const mat = m.userData.sharedMat || m.material;
      if (mat) {
        mat.opacity = Math.sin(cycle * Math.PI) * (0.56 + burstStrength * 0.22);
      }
    }
  }

  // 2. Undulating soup / pulsing grill coals / melting golden butter cube
  const simmerGroup = ud.simmerGroup;
  if (simmerGroup) {
    const baseY = meta.simmerBaseY || 0;
    if (meta.isEmberPulse) {
      const pulse = 1.0 + Math.sin(timeSec * 4.4) * 0.06 + burstStrength * 0.18;
      simmerGroup.scale.set(1.0, pulse, 1.0);
      simmerGroup.position.y = baseY + Math.sin(timeSec * 3.8) * 0.004;
    } else if (meta.isMeltingButter) {
      const bx = meta.simmerBaseX || 0;
      const bz = meta.simmerBaseZ || 0;
      simmerGroup.position.x = bx + Math.cos(timeSec * 2.2) * 0.026;
      simmerGroup.position.z = bz + Math.sin(timeSec * 2.2) * 0.022;
      simmerGroup.position.y = baseY + Math.abs(Math.sin(timeSec * 7.5)) * (0.005 + burstStrength * 0.02);
      simmerGroup.rotation.y = timeSec * 1.1;
    } else {
      // Simmering golden broth wave heave & subtle swirl
      simmerGroup.position.y =
        baseY + Math.sin(timeSec * 3.6) * (0.008 + burstStrength * 0.018);
      simmerGroup.rotation.z = Math.sin(timeSec * 2.5) * 0.025;
      simmerGroup.rotation.x = Math.cos(timeSec * 2.1) * 0.022;
    }
  }

  // 3. Stone oven baker's peel gentle breathing slide
  const accessoryGroup = ud.accessoryGroup;
  if (accessoryGroup && meta.isOvenPeel) {
    const ap = meta.accessoryBasePos || { x: 0, y: 0, z: 0 };
    accessoryGroup.position.z = ap.z + Math.sin(timeSec * 1.6) * 0.014;
    accessoryGroup.position.y = ap.y + (burstStrength > 0 ? Math.abs(Math.sin(timeSec * 14)) * 0.022 * burstStrength : 0);
  }

  // 4. Flickering 3D voxel flame clusters
  const flames = ud.flameClusters;
  if (Array.isArray(flames)) {
    for (let i = 0; i < flames.length; i++) {
      const fc = flames[i];
      const ph = fc.userData.phase || 0;
      const sy = 0.82 + Math.sin(timeSec * 11.5 + ph) * 0.24 + Math.cos(timeSec * 17.3 + i) * 0.12 + burstStrength * 0.45;
      const sxz = 0.92 + Math.cos(timeSec * 9.0 + ph) * 0.1 + burstStrength * 0.18;
      fc.scale.set(sxz, Math.max(0.45, sy), sxz);
      fc.rotation.y = Math.sin(timeSec * 3.2 + ph) * 0.35;
    }
  }

  // 5. Leaping 3D glowing ember sparks
  const sparks = ud.sparkVoxels;
  if (Array.isArray(sparks)) {
    for (let i = 0; i < sparks.length; i++) {
      const sp = sparks[i];
      const bp = sp.userData.basePos;
      const ph = sp.userData.phase || 0;
      const cyc = (timeSec * (0.85 + (i % 3) * 0.22 + burstStrength * 0.9) + ph) % 1.0;
      sp.position.y = bp.y + cyc * (0.38 + burstStrength * 0.28);
      sp.position.x = bp.x + Math.sin(timeSec * 4.5 + ph) * 0.032;
      sp.position.z = bp.z + Math.cos(timeSec * 4.1 + ph) * 0.032;
      sp.rotation.x = timeSec * 4.0 + ph;
      sp.rotation.y = timeSec * 3.2 + ph;
      if (sp.material) {
        sp.material.opacity = Math.sin(cyc * Math.PI) * 0.92;
      }
    }
  }

  // 6. Active 3D micro-voxel ingredients (prep board + bubbling/bouncing inside utensil)
  const ingGroup = ud.ingredientsGroup;
  if (ingGroup && ingGroup.children.length > 0) {
    for (let i = 0; i < ingGroup.children.length; i++) {
      const item = ingGroup.children[i];
      const iud = item.userData || {};
      const base = iud.basePos || { x: 0, y: 0, z: 0 };
      const ph = iud.phase || 0;
      const dropAge = Math.max(0, timeSec - (iud.spawnTimeSec || 0));
      const dropBounce = dropAge < 0.45 ? Math.sin((dropAge / 0.45) * Math.PI) * (1 - dropAge / 0.45) * 0.11 : 0;

      if (iud.zone === 'cook') {
        const cookHop =
          burstStrength > 0.01
            ? Math.abs(Math.sin(timeSec * 16.0 + ph)) * 0.16 * burstStrength
            : Math.sin(timeSec * 3.8 + ph) * 0.012;
        item.position.set(
          base.x + Math.sin(timeSec * 2.2 + ph) * 0.008,
          base.y + dropBounce + cookHop,
          base.z + Math.cos(timeSec * 2.0 + ph) * 0.008
        );
        item.rotation.y = (iud.baseYaw || 0) + timeSec * (burstStrength > 0.01 ? 5.5 : 0.45);
        item.rotation.z = burstStrength > 0.01 ? Math.sin(timeSec * 14 + ph) * 0.35 * burstStrength : Math.sin(timeSec * 2.5 + ph) * 0.06;
      } else {
        const prepHop = burstStrength > 0.01 ? Math.abs(Math.sin(timeSec * 13.0 + ph)) * 0.05 * burstStrength : 0;
        item.position.set(base.x, base.y + dropBounce + prepHop, base.z);
        item.rotation.y = (iud.baseYaw || 0) + (burstStrength > 0.01 ? Math.sin(timeSec * 10 + ph) * 0.25 : 0);
      }
    }
  }
}

/* ============================================================================
 * 2. Six Fishing Baits & Tackle Upgrades (FISHING_BAITS_AND_TACKLE)
 * ========================================================================== */

export const FISHING_BAITS_AND_TACKLE = Object.freeze({
  bait_earthworm: {
    id: 'bait_earthworm',
    name: '蚯蚓普通饵',
    nameEn: 'Common River Earthworm',
    slotType: 'bait',
    tier: 1,
    consumable: true,
    priceGp: 2,
    biteSpeedMultiplier: 1.1,
    barWidthBonus: 0,
    tensionDecayBonus: 0,
    lengthBonusPct: 0,
    crownChanceMultiplier: 1.0,
    quickCheckBonus: 0,
    rarityMultipliers: { common: 1.15, rare: 1.0, epic: 0.9, legendary: 0.65, treasure: 1.0 },
    preferredTags: ['freshwater', 'stream', 'pond'],
    description: '翻开峡谷湿润河泥就能找到的红蚯蚓，淡水溪鱼百吃不厌的入门鱼饵。',
  },
  bait_river_shrimp_lure: {
    id: 'bait_river_shrimp_lure',
    name: '河虾拟饵',
    nameEn: ' lively River-Shrimp Lure',
    slotType: 'bait',
    tier: 2,
    consumable: true,
    priceGp: 12,
    biteSpeedMultiplier: 1.22,
    barWidthBonus: 2.5,
    tensionDecayBonus: 0.08,
    lengthBonusPct: 0.05,
    crownChanceMultiplier: 1.25,
    quickCheckBonus: 1,
    rarityMultipliers: { common: 0.85, rare: 1.65, epic: 1.35, legendary: 1.1, treasure: 1.05 },
    preferredTags: ['predator', 'trout', 'salmon', 'estuary', 'marine'],
    description: '用灰港青虾壳与羽毛扎制的拟真活虾饵，对掠食性大鳟、银鲑与梭鱼极具诱惑力。',
  },
  bait_glow_spore: {
    id: 'bait_glow_spore',
    name: '发光荧光蕈饵',
    nameEn: 'Bioluminescent Myconid Spore-Bait',
    slotType: 'bait',
    tier: 2,
    consumable: true,
    priceGp: 18,
    biteSpeedMultiplier: 1.25,
    barWidthBonus: 3.0,
    tensionDecayBonus: 0.1,
    lengthBonusPct: 0.06,
    crownChanceMultiplier: 1.35,
    quickCheckBonus: 1,
    rarityMultipliers: { common: 0.75, rare: 1.75, epic: 1.85, legendary: 1.45, treasure: 1.15 },
    preferredTags: ['nocturnal', 'subterranean', 'bioluminescent', 'abbey', 'abyssal'],
    description: '混合幽暗天坑青磷菌粉揉制的夜光饵团，在暗河、古修道院深池与夜间水域散发幽蓝磷光。',
  },
  bait_dwarven_malt_dough: {
    id: 'bait_dwarven_malt_dough',
    name: '矮人麦香面团',
    nameEn: 'Dwarven Dark-Malt Dough',
    slotType: 'bait',
    tier: 3,
    consumable: true,
    priceGp: 24,
    biteSpeedMultiplier: 1.18,
    barWidthBonus: 3.5,
    tensionDecayBonus: 0.12,
    lengthBonusPct: 0.12,
    crownChanceMultiplier: 1.85,
    quickCheckBonus: 2,
    rarityMultipliers: { common: 0.8, rare: 1.5, epic: 1.65, legendary: 1.6, treasure: 1.1 },
    preferredTags: ['carp', 'crustacean', 'thermal', 'bottom_dweller', 'king_carp'],
    description: '以铜砧黑麦酒糟、石磨麦粉与野生蜂蜜发酵的秘制面团，专诱体型硕大的皇冠级锦鲤、剑鲟与甲壳河鲜。',
  },
  tackle_mithril_spinner: {
    id: 'tackle_mithril_spinner',
    name: `${TERM_VEINSILVER}旋转亮片`,
    nameEn: 'Veinsilver Vortex Spinner Tackle',
    slotType: 'tackle',
    tier: 4,
    consumable: false,
    priceGp: 180,
    biteSpeedMultiplier: 1.3,
    barWidthBonus: 5.5,
    tensionDecayBonus: 0.25,
    barAccelMultiplier: 1.22,
    lengthBonusPct: 0.08,
    crownChanceMultiplier: 1.6,
    quickCheckBonus: 3,
    rarityMultipliers: { common: 0.65, rare: 1.55, epic: 2.15, legendary: 1.95, treasure: 1.45 },
    preferredTags: ['predator', 'alpine', 'epic', 'fast_current', 'astral'],
    description: `矮人细工匠师锻造的轻量化${TERM_VEINSILVER}旋转亮片与顺滑导环，入水折射星芒，大幅提升史诗大鱼咬钩率与控线灵敏度。`,
  },
  tackle_dragonscale_gold_hook: {
    id: 'tackle_dragonscale_gold_hook',
    name: '传奇龙鳞金钩',
    nameEn: 'Legendary Wyrmscale Golden Hook',
    slotType: 'tackle',
    tier: 5,
    consumable: false,
    priceGp: 520,
    biteSpeedMultiplier: 1.38,
    barWidthBonus: 8.5,
    tensionDecayBonus: 0.35,
    barAccelMultiplier: 1.32,
    lengthBonusPct: 0.15,
    crownChanceMultiplier: 2.4,
    quickCheckBonus: 4,
    rarityMultipliers: { common: 0.45, rare: 1.35, epic: 2.35, legendary: 3.2, treasure: 1.85 },
    preferredTags: ['legendary_king', 'abyssal', 'magma', 'aurora', 'treasure'],
    description: '以太古陨龙细鳞与精金熔铸的传世金钩，唯有它能承受四大传说鱼王狂暴的深渊冲刺而不断线。',
  },
});

export const FISHING_BAIT_LIST = Object.freeze(Object.values(FISHING_BAITS_AND_TACKLE));


/* ============================================================================
 * 3. 44 Four-Season x Weather x Day/Night x Dungeon-Labyrinth Fish & Treasures
 *    (FISH_ENCYCLOPEDIA: 28 Classic V10 + 16 V11 Seasonal/Labyrinth Species)
 * ========================================================================== */

export const FISH_ENCYCLOPEDIA = Object.freeze([
  // --- Common Tier (1..8) ---
  {
    id: 'fish_emerald_rainbow_trout',
    preferredSeasons: ['spring', 'summer', 'autumn'],
    bestSeasonLabelZh: '春 / 夏 / 秋',
    bestWeatherLabelZh: '晴朗 / 微雨',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 1,
    name: '翠峡虹鳟',
    nameEn: 'Emerald Gorge Rainbow Trout',
    rarity: 'common',
    rarityLabelZh: '普通',
    biomes: ['river_gorge', 'karst_cascade_pillars'],
    spotIds: ['spot_mill_arch_pool', 'spot_mill_plunge_foam', 'spot_jade_veil_karst_pool'],
    preferredTime: ['dawn', 'day', 'dusk'],
    preferredWeather: ['clear', 'rain'],
    minLengthCm: 24,
    maxLengthCm: 56,
    crownThresholdCm: 52.0,
    baseDifficulty: 0.22,
    strugglePattern: 'steady',
    fakeNibbleRange: [0, 1],
    quickCheckDC: 9,
    marketPriceGp: 14,
    cookingIngredientId: 'ing_rainbow_trout_fillet',
    cookingTags: ['fish', 'freshwater', 'trout', 'delicate_fish'],
    baitAffinityTags: ['freshwater', 'stream', 'trout', 'predator'],
    flavorDesc: '体侧贯穿着翡翠与绯红虹彩的冷水溪鳟，常在碎石水车峡谷石拱桥下的富氧碧潭逆流跃水，肉质清甜无腥。',
  },
  {
    id: 'fish_golden_stream_chub',
    preferredSeasons: ['spring', 'summer'],
    bestSeasonLabelZh: '春季 / 盛夏',
    bestWeatherLabelZh: '晴朗',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 2,
    name: '黄金溪哥',
    nameEn: 'Golden Stream Chub',
    rarity: 'common',
    rarityLabelZh: '普通',
    biomes: ['river_gorge', 'highland_meadow', 'windmill_terraced_fields'],
    spotIds: ['spot_mill_arch_pool', 'spot_goldensheaf_reed_bend', 'spot_jade_veil_karst_pool'],
    preferredTime: ['dawn', 'day'],
    preferredWeather: ['clear'],
    minLengthCm: 11,
    maxLengthCm: 26,
    crownThresholdCm: 24.0,
    baseDifficulty: 0.16,
    strugglePattern: 'steady',
    fakeNibbleRange: [0, 0],
    quickCheckDC: 8,
    marketPriceGp: 9,
    cookingIngredientId: 'ing_stream_sweetfish',
    cookingTags: ['fish', 'freshwater', 'small_fish'],
    baitAffinityTags: ['freshwater', 'stream'],
    flavorDesc: '阳光下鳞片闪烁碎金光泽的敏捷小溪鱼，喜欢成群追逐落水花瓣，整条裹盐炭烤便香气四溢。',
  },
  {
    id: 'fish_mill_whitefoam_loach',
    preferredSeasons: ['spring', 'summer', 'autumn'],
    bestSeasonLabelZh: '春 / 夏 / 秋',
    bestWeatherLabelZh: '雨天 / 晴朗',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 3,
    name: '跌水白沫鳅',
    nameEn: 'Plunge-Foam Stone Loach',
    rarity: 'common',
    rarityLabelZh: '普通',
    biomes: ['river_gorge', 'walled_town'],
    spotIds: ['spot_mill_plunge_foam', 'spot_mill_arch_pool'],
    preferredTime: ['day', 'dusk', 'night'],
    preferredWeather: ['rain', 'clear'],
    minLengthCm: 14,
    maxLengthCm: 32,
    crownThresholdCm: 29.5,
    baseDifficulty: 0.2,
    strugglePattern: 'darting',
    fakeNibbleRange: [0, 1],
    quickCheckDC: 9,
    marketPriceGp: 11,
    cookingIngredientId: 'ing_stream_sweetfish',
    cookingTags: ['fish', 'freshwater', 'bottom_dweller'],
    baitAffinityTags: ['freshwater', 'bottom_dweller'],
    flavorDesc: '吸附在水车飞瀑底部鹅卵石缝间的肥美石鳅，雨天水车激流翻涌时最为活跃，是旅店下酒炸鱼的常客。',
  },
  {
    id: 'fish_goldensheaf_mirror_carp',
    preferredSeasons: ['summer', 'autumn'],
    bestSeasonLabelZh: '盛夏 / 金秋',
    bestWeatherLabelZh: '晴朗 / 薄雾',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 4,
    name: '金穗镜鲤',
    nameEn: 'Goldensheaf Mirror Carp',
    rarity: 'common',
    rarityLabelZh: '普通',
    biomes: ['windmill_terraced_fields', 'highland_meadow'],
    spotIds: ['spot_goldensheaf_reed_bend', 'spot_mill_arch_pool', 'spot_mist_willow_boardwalk'],
    preferredTime: ['dawn', 'dusk'],
    preferredWeather: ['clear', 'fog'],
    minLengthCm: 32,
    maxLengthCm: 78,
    crownThresholdCm: 72.0,
    baseDifficulty: 0.26,
    strugglePattern: 'heavy_sinker',
    fakeNibbleRange: [0, 1],
    quickCheckDC: 10,
    marketPriceGp: 16,
    cookingIngredientId: 'ing_rainbow_trout_fillet',
    cookingTags: ['fish', 'freshwater', 'carp', 'fatty_fish'],
    baitAffinityTags: ['freshwater', 'carp', 'bottom_dweller'],
    flavorDesc: '风车农庄麦田水渠孕育的宽背肥鲤，背脊仅生数枚如圆镜般的大金鳞，最嗜矮人麦香面团。',
  },
  {
    id: 'fish_greyhaven_silver_salmon',
    preferredSeasons: ['autumn', 'spring'],
    bestSeasonLabelZh: '金秋洄游 / 春季',
    bestWeatherLabelZh: '秋雨 / 晴朗',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 5,
    name: '灰港银鲑',
    nameEn: 'Greyhaven Silver Salmon',
    rarity: 'common',
    rarityLabelZh: '普通',
    biomes: ['shipwreck_river_cove', 'river_gorge'],
    spotIds: ['spot_greyhaven_estuary_pier', 'spot_broken_galleon_shoal', 'spot_mill_plunge_foam'],
    preferredTime: ['dawn', 'day'],
    preferredWeather: ['rain', 'clear'],
    minLengthCm: 45,
    maxLengthCm: 98,
    crownThresholdCm: 90.0,
    baseDifficulty: 0.3,
    strugglePattern: 'steady',
    fakeNibbleRange: [0, 1],
    quickCheckDC: 10,
    marketPriceGp: 22,
    cookingIngredientId: 'ing_greyhaven_salmon',
    cookingTags: ['fish', 'salmon', 'fatty_fish', 'marine'],
    baitAffinityTags: ['estuary', 'salmon', 'predator'],
    flavorDesc: '每年秋雨季自灰港入海口逆流而上的银鳞大鲑，橙红鱼肉布满大理石般细腻的油脂纹路。',
  },
  {
    id: 'fish_giant_estuary_blue_prawn',
    preferredSeasons: ['summer', 'autumn'],
    bestSeasonLabelZh: '盛夏 / 金秋',
    bestWeatherLabelZh: '晴朗 / 夜雨 / 薄雾',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 6,
    name: '巨型河湾青钳虾',
    nameEn: 'Giant Estuary Blue-Claw Prawn',
    rarity: 'common',
    rarityLabelZh: '普通',
    biomes: ['shipwreck_river_cove', 'willow_reed_marsh'],
    spotIds: ['spot_greyhaven_estuary_pier', 'spot_mist_willow_boardwalk', 'spot_broken_galleon_shoal'],
    preferredTime: ['dusk', 'night'],
    preferredWeather: ['clear', 'rain', 'fog'],
    minLengthCm: 18,
    maxLengthCm: 42,
    crownThresholdCm: 38.5,
    baseDifficulty: 0.24,
    strugglePattern: 'darting',
    fakeNibbleRange: [1, 1],
    quickCheckDC: 9,
    marketPriceGp: 19,
    cookingIngredientId: 'ing_blue_claw_prawn',
    cookingTags: ['shellfish', 'crustacean', 'seafood'],
    baitAffinityTags: ['estuary', 'crustacean', 'bottom_dweller'],
    flavorDesc: '挥舞着半尺长幽蓝长螯的咸淡水巨虾，虾脑膏黄丰腴，虾身弹牙紧实。',
  },
  {
    id: 'fish_mist_willow_catfish',
    preferredSeasons: ['summer', 'autumn'],
    bestSeasonLabelZh: '盛夏 / 金秋',
    bestWeatherLabelZh: '浓雾 / 夜雨',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 7,
    name: '烟柳长须鲶',
    nameEn: 'Mist-Willow Whiskered Catfish',
    rarity: 'common',
    rarityLabelZh: '普通',
    biomes: ['willow_reed_marsh', 'sunken_marsh_ruins'],
    spotIds: ['spot_mist_willow_boardwalk', 'spot_sunken_abbey_lily_pond', 'spot_goldensheaf_reed_bend'],
    preferredTime: ['dusk', 'night'],
    preferredWeather: ['fog', 'rain'],
    minLengthCm: 38,
    maxLengthCm: 94,
    crownThresholdCm: 86.0,
    baseDifficulty: 0.28,
    strugglePattern: 'heavy_sinker',
    fakeNibbleRange: [0, 1],
    quickCheckDC: 10,
    marketPriceGp: 18,
    cookingIngredientId: 'ing_sturgeon_iron_cut',
    cookingTags: ['fish', 'freshwater', 'fatty_fish', 'bottom_dweller'],
    baitAffinityTags: ['bottom_dweller', 'nocturnal'],
    flavorDesc: '潜伏在烟柳沉木栈泥底的老练夜行鱼，雾夜中常吞食水面萤火虫，胶质丰厚极适合铁锅慢炖。',
  },
  {
    id: 'fish_travertine_jade_tilapia',
    preferredSeasons: ['any'],
    bestSeasonLabelZh: '四季皆宜（地热恒温）',
    bestWeatherLabelZh: '晴朗 / 飞雪 / 薄雾',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 8,
    name: '瑶月玉鳞罗非',
    nameEn: 'Travertine Jade-Scale Tilapia',
    rarity: 'common',
    rarityLabelZh: '普通',
    biomes: ['travertine_hot_springs'],
    spotIds: ['spot_jade_moon_travertine', 'spot_copperanvil_thermal_canal'],
    preferredTime: ['dawn', 'day', 'dusk'],
    preferredWeather: ['clear', 'snow', 'fog'],
    minLengthCm: 20,
    maxLengthCm: 46,
    crownThresholdCm: 42.0,
    baseDifficulty: 0.23,
    strugglePattern: 'steady',
    fakeNibbleRange: [0, 1],
    quickCheckDC: 9,
    marketPriceGp: 17,
    cookingIngredientId: 'ing_stream_sweetfish',
    cookingTags: ['fish', 'freshwater', 'delicate_fish', 'thermal'],
    baitAffinityTags: ['thermal', 'carp'],
    flavorDesc: '栖息在钙华温泉暖池中的奇特温水鱼，鳞片温润如碧玉，自带淡淡矿泉甘甜。',
  },

  // --- Rare Tier (9..16) ---
  {
    id: 'fish_ironscale_sword_sturgeon',
    preferredSeasons: ['summer', 'autumn'],
    bestSeasonLabelZh: '盛夏 / 金秋',
    bestWeatherLabelZh: '大雨 / 雷暴',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 9,
    name: '铁鳞剑鲟',
    nameEn: 'Ironscale Sword-Snout Sturgeon',
    rarity: 'rare',
    rarityLabelZh: '珍稀',
    biomes: ['river_gorge', 'karst_cascade_pillars'],
    spotIds: ['spot_mill_plunge_foam', 'spot_mill_arch_pool', 'spot_jade_veil_karst_pool'],
    preferredTime: ['dusk', 'night'],
    preferredWeather: ['rain', 'storm'],
    minLengthCm: 82,
    maxLengthCm: 186,
    crownThresholdCm: 172.0,
    baseDifficulty: 0.48,
    strugglePattern: 'heavy_sinker',
    fakeNibbleRange: [1, 2],
    quickCheckDC: 13,
    marketPriceGp: 52,
    cookingIngredientId: 'ing_sturgeon_iron_cut',
    cookingTags: ['fish', 'freshwater', 'sturgeon', 'fatty_fish', 'prime_cut'],
    baitAffinityTags: ['predator', 'bottom_dweller', 'fast_current'],
    flavorDesc: '吻部如铁匠阔剑般锐利的古老硬鳞巨鲟，背甲骨板坚若锻铁，唯有大雨涨水之夜才会游入峡谷深潭。',
  },
  {
    id: 'fish_sunken_abbey_blind_hagfish',
    preferredSeasons: ['autumn', 'winter', 'spring'],
    bestSeasonLabelZh: '秋 / 冬 / 春',
    bestWeatherLabelZh: '浓雾 / 夜雨',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 10,
    name: '沉钟幽光盲鳗',
    nameEn: 'Sunken-Bell Ghostlight Eel',
    rarity: 'rare',
    rarityLabelZh: '珍稀',
    biomes: ['sunken_marsh_ruins', 'willow_reed_marsh'],
    spotIds: ['spot_sunken_abbey_lily_pond', 'spot_blackwake_smuggler_cove'],
    preferredTime: ['night', 'dusk'],
    preferredWeather: ['fog', 'rain'],
    minLengthCm: 48,
    maxLengthCm: 112,
    crownThresholdCm: 103.0,
    baseDifficulty: 0.45,
    strugglePattern: 'darting',
    fakeNibbleRange: [1, 2],
    quickCheckDC: 13,
    marketPriceGp: 48,
    cookingIngredientId: 'ing_abbey_glow_eel',
    cookingTags: ['fish', 'eel', 'bioluminescent', 'fatty_fish'],
    baitAffinityTags: ['nocturnal', 'bioluminescent', 'abbey'],
    flavorDesc: '在沉钟修道院水淹地宫与睡莲残垣间游弋的退化视觉鳗鱼，皮下流淌着冷冽青蓝圣遗磷光，蒲烧炙烤后入口即化。',
  },
  {
    id: 'fish_greyhaven_snow_crab',
    preferredSeasons: ['winter', 'autumn'],
    bestSeasonLabelZh: '凛冬 / 晚秋',
    bestWeatherLabelZh: '大雪 / 寒雾',
    iceFishingBonus: true,
    isDungeonLabyrinthFish: false,
    index: 11,
    name: '灰港霜甲雪蟹',
    nameEn: 'Greyhaven Rime-Shell Snow Crab',
    rarity: 'rare',
    rarityLabelZh: '珍稀',
    biomes: ['shipwreck_river_cove', 'alpine_snow_ridge'],
    spotIds: ['spot_greyhaven_estuary_pier', 'spot_frostridge_ice_hole', 'spot_broken_galleon_shoal'],
    preferredTime: ['dawn', 'night'],
    preferredWeather: ['snow', 'fog', 'rain'],
    minLengthCm: 28,
    maxLengthCm: 64,
    crownThresholdCm: 59.0,
    baseDifficulty: 0.44,
    strugglePattern: 'heavy_sinker',
    fakeNibbleRange: [1, 2],
    quickCheckDC: 13,
    marketPriceGp: 58,
    cookingIngredientId: 'ing_snow_crab_leg',
    cookingTags: ['shellfish', 'crustacean', 'crab', 'frost', 'seafood'],
    baitAffinityTags: ['estuary', 'crustacean', 'bottom_dweller'],
    flavorDesc: '寒潮南下时聚集在灰港深水栈桥与冰海暗礁的修长巨蟹，雪白蟹腿丝丝甘甜，熬制奶油浓汤堪称绝品。',
  },
  {
    id: 'fish_emerald_moonlight_koi',
    preferredSeasons: ['spring', 'summer', 'autumn'],
    bestSeasonLabelZh: '春 / 夏 / 秋',
    bestWeatherLabelZh: '晴朗星夜',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 12,
    name: '翠环月光锦鲤',
    nameEn: 'Emerald Grove Moonlight Koi',
    rarity: 'rare',
    rarityLabelZh: '珍稀',
    biomes: ['emerald_druid_grove'],
    spotIds: ['spot_emerald_moonshadow_spring', 'spot_sunken_abbey_lily_pond'],
    preferredTime: ['night', 'dusk'],
    preferredWeather: ['clear'],
    minLengthCm: 36,
    maxLengthCm: 84,
    crownThresholdCm: 78.0,
    baseDifficulty: 0.46,
    strugglePattern: 'erratic_leap',
    fakeNibbleRange: [1, 2],
    quickCheckDC: 13,
    marketPriceGp: 62,
    cookingIngredientId: 'ing_moonlight_astral_fillet',
    cookingTags: ['fish', 'carp', 'arcane', 'delicate_fish'],
    baitAffinityTags: ['carp', 'nocturnal', 'astral'],
    flavorDesc: '受翠环德鲁伊月影泉灵气滋养的银白长鳍锦鲤，晴朗月夜下尾鳍如轻纱流光。',
  },
  {
    id: 'fish_myconid_lantern_jelly_squid',
    preferredSeasons: ['any'],
    bestSeasonLabelZh: '四季皆宜（地下暗湖）',
    bestWeatherLabelZh: '全天候 / 薄雾',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 13,
    name: '天坑夜光水母乌贼',
    nameEn: 'Cenote Lantern-Jelly Squid',
    rarity: 'rare',
    rarityLabelZh: '珍稀',
    biomes: ['myconid_sinkhole'],
    spotIds: ['spot_myconid_biolum_lake', 'spot_blackwake_smuggler_cove'],
    preferredTime: ['night', 'dawn', 'dusk'],
    preferredWeather: ['any', 'fog'],
    minLengthCm: 26,
    maxLengthCm: 68,
    crownThresholdCm: 62.0,
    baseDifficulty: 0.47,
    strugglePattern: 'darting',
    fakeNibbleRange: [1, 2],
    quickCheckDC: 13,
    marketPriceGp: 55,
    cookingIngredientId: 'ing_lantern_squid_mantle',
    cookingTags: ['shellfish', 'seafood', 'bioluminescent'],
    baitAffinityTags: ['subterranean', 'bioluminescent', 'nocturnal'],
    flavorDesc: '半透明外套膜如水母般脉动紫青微光的地下湖头足类生物，受惊时喷出星尘般的荧光墨汁。',
  },
  {
    id: 'fish_copperanvil_magma_snapper',
    preferredSeasons: ['any'],
    bestSeasonLabelZh: '四季皆宜（地脉温泉）',
    bestWeatherLabelZh: '晴朗 / 雷暴',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 14,
    name: '铜砧熔岩红鲷',
    nameEn: 'Copperanvil Magma-Vein Snapper',
    rarity: 'rare',
    rarityLabelZh: '珍稀',
    biomes: ['travertine_hot_springs', 'obsidian_fumarole_rift'],
    spotIds: ['spot_copperanvil_thermal_canal', 'spot_cinder_obsidian_rift', 'spot_jade_moon_travertine'],
    preferredTime: ['day', 'dusk', 'night'],
    preferredWeather: ['clear', 'storm'],
    minLengthCm: 34,
    maxLengthCm: 76,
    crownThresholdCm: 70.0,
    baseDifficulty: 0.5,
    strugglePattern: 'erratic_leap',
    fakeNibbleRange: [1, 2],
    quickCheckDC: 14,
    marketPriceGp: 60,
    cookingIngredientId: 'ing_magma_red_snapper',
    cookingTags: ['fish', 'thermal', 'spicy_fire', 'prime_cut'],
    baitAffinityTags: ['thermal', 'predator', 'magma'],
    flavorDesc: '在铜砧山城沸腾地热暗渠中自在穿梭的赤红鳞鲷鱼，鱼身常年保持温热，鱼肉紧实富有弹性。',
  },
  {
    id: 'fish_blackwake_razor_barracuda',
    preferredSeasons: ['summer', 'autumn'],
    bestSeasonLabelZh: '盛夏 / 金秋',
    bestWeatherLabelZh: '雷暴 / 暴雨',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 15,
    name: '黑帆剃刀梭鱼',
    nameEn: 'Blackwake Razor-Fang Barracuda',
    rarity: 'rare',
    rarityLabelZh: '珍稀',
    biomes: ['shipwreck_river_cove'],
    spotIds: ['spot_blackwake_smuggler_cove', 'spot_broken_galleon_shoal', 'spot_greyhaven_estuary_pier'],
    preferredTime: ['day', 'dusk'],
    preferredWeather: ['storm', 'rain'],
    minLengthCm: 65,
    maxLengthCm: 148,
    crownThresholdCm: 137.0,
    baseDifficulty: 0.52,
    strugglePattern: 'darting',
    fakeNibbleRange: [1, 2],
    quickCheckDC: 14,
    marketPriceGp: 56,
    cookingIngredientId: 'ing_greyhaven_salmon',
    cookingTags: ['fish', 'marine', 'predator', 'prime_cut'],
    baitAffinityTags: ['predator', 'marine', 'estuary'],
    flavorDesc: '游速如弩箭的海湾凶猛掠食鱼，咬钩瞬间会疯狂横向冲刺切割水线，最考验钓手控线张力。',
  },
  {
    id: 'fish_reed_phantom_eel',
    preferredSeasons: ['summer', 'autumn'],
    bestSeasonLabelZh: '盛夏 / 金秋',
    bestWeatherLabelZh: '雷暴 / 暴雨',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 16,
    name: '鬼火芦荡电鳗',
    nameEn: 'Bog-Lantern Thunder Eel',
    rarity: 'rare',
    rarityLabelZh: '珍稀',
    biomes: ['willow_reed_marsh', 'sunken_marsh_ruins'],
    spotIds: ['spot_mist_willow_boardwalk', 'spot_sunken_abbey_lily_pond'],
    preferredTime: ['night'],
    preferredWeather: ['storm', 'rain'],
    minLengthCm: 58,
    maxLengthCm: 134,
    crownThresholdCm: 124.0,
    baseDifficulty: 0.53,
    strugglePattern: 'erratic_leap',
    fakeNibbleRange: [1, 2],
    quickCheckDC: 14,
    marketPriceGp: 64,
    cookingIngredientId: 'ing_abbey_glow_eel',
    cookingTags: ['fish', 'eel', 'bioluminescent', 'lightning'],
    baitAffinityTags: ['nocturnal', 'bioluminescent'],
    flavorDesc: '雷雨夜浮出芦苇泥沼换气的苍青长鳗，体表跳跃细碎电弧，去骨炭烤后却有令人惊艳的酥香。',
  },

  // --- Epic Tier (17..22) ---
  {
    id: 'fish_galleon_amber_flounder',
    preferredSeasons: ['autumn', 'spring'],
    bestSeasonLabelZh: '金秋 / 春季',
    bestWeatherLabelZh: '晴朗 / 海雾',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 17,
    name: '龙骨琥珀比目鱼',
    nameEn: 'Galleon-Rib Amber Halibut',
    rarity: 'epic',
    rarityLabelZh: '史诗',
    biomes: ['shipwreck_river_cove'],
    spotIds: ['spot_broken_galleon_shoal', 'spot_greyhaven_estuary_pier'],
    preferredTime: ['dusk', 'dawn'],
    preferredWeather: ['clear', 'fog'],
    minLengthCm: 70,
    maxLengthCm: 162,
    crownThresholdCm: 150.0,
    baseDifficulty: 0.64,
    strugglePattern: 'heavy_sinker',
    fakeNibbleRange: [1, 3],
    quickCheckDC: 16,
    marketPriceGp: 95,
    cookingIngredientId: 'ing_sturgeon_iron_cut',
    cookingTags: ['fish', 'marine', 'delicate_fish', 'prime_cut'],
    baitAffinityTags: ['estuary', 'bottom_dweller', 'epic'],
    flavorDesc: '完美拟态贴伏在碎帆旗舰金沙浅滩上的巨型鲽鱼，鳍边泛着陈年琥珀金光，裙边胶质丰美无比。',
  },
  {
    id: 'fish_karst_jadefin_gar',
    preferredSeasons: ['summer', 'spring'],
    bestSeasonLabelZh: '盛夏 / 暮春',
    bestWeatherLabelZh: '雨天 / 晴朗',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 18,
    name: '翠帘碧鳍雀鳝',
    nameEn: 'Jade-Veil Sovereign Gar',
    rarity: 'epic',
    rarityLabelZh: '史诗',
    biomes: ['karst_cascade_pillars', 'emerald_druid_grove'],
    spotIds: ['spot_jade_veil_karst_pool', 'spot_emerald_moonshadow_spring'],
    preferredTime: ['day', 'dusk'],
    preferredWeather: ['rain', 'clear'],
    minLengthCm: 88,
    maxLengthCm: 195,
    crownThresholdCm: 182.0,
    baseDifficulty: 0.66,
    strugglePattern: 'darting',
    fakeNibbleRange: [2, 3],
    quickCheckDC: 16,
    marketPriceGp: 105,
    cookingIngredientId: 'ing_sturgeon_iron_cut',
    cookingTags: ['fish', 'freshwater', 'predator', 'prime_cut'],
    baitAffinityTags: ['predator', 'fast_current', 'epic'],
    flavorDesc: `喀斯特双叠飞瀑深潭中的活化石猎手，翠绿珐琅质鳞甲刀剑难伤，唯有${TERM_VEINSILVER}亮片能诱其出击。`,
  },
  {
    id: 'fish_frostridge_crystal_taimen',
    preferredSeasons: ['winter'],
    bestSeasonLabelZh: '凛冬冰钓佳期',
    bestWeatherLabelZh: '大雪 / 暴风雪',
    iceFishingBonus: true,
    isDungeonLabyrinthFish: false,
    index: 19,
    name: '霜脊冰晶哲罗鲑',
    nameEn: 'Frostridge Rime-Crystal Taimen',
    rarity: 'epic',
    rarityLabelZh: '史诗',
    biomes: ['alpine_snow_ridge'],
    spotIds: ['spot_frostridge_ice_hole', 'spot_starfall_astral_mirror'],
    preferredTime: ['dawn', 'night', 'dusk'],
    preferredWeather: ['snow', 'storm'],
    minLengthCm: 95,
    maxLengthCm: 215,
    crownThresholdCm: 198.0,
    baseDifficulty: 0.72,
    strugglePattern: 'erratic_leap',
    fakeNibbleRange: [2, 3],
    quickCheckDC: 17,
    marketPriceGp: 135,
    cookingIngredientId: 'ing_frostridge_crystal_taimen',
    cookingTags: ['fish', 'salmon', 'frost', 'prime_cut', 'epic'],
    baitAffinityTags: ['alpine', 'predator', 'epic'],
    flavorDesc: '万年冰洞下巡游的极寒霸主，半透明冰蓝背鳍凝结着不化霜晶，生食薄切可令周身寒暑不侵。',
  },
  {
    id: 'fish_starfall_nebula_char',
    preferredSeasons: ['autumn', 'winter'],
    bestSeasonLabelZh: '金秋 / 凛冬',
    bestWeatherLabelZh: '晴朗极夜',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 20,
    name: '星陨星斑红点鲑',
    nameEn: 'Starfall Nebula-Spotted Char',
    rarity: 'epic',
    rarityLabelZh: '史诗',
    biomes: ['alpine_snow_ridge', 'emerald_druid_grove'],
    spotIds: ['spot_starfall_astral_mirror', 'spot_emerald_moonshadow_spring'],
    preferredTime: ['night'],
    preferredWeather: ['clear'],
    minLengthCm: 48,
    maxLengthCm: 108,
    crownThresholdCm: 100.0,
    baseDifficulty: 0.68,
    strugglePattern: 'darting',
    fakeNibbleRange: [2, 3],
    quickCheckDC: 16,
    marketPriceGp: 128,
    cookingIngredientId: 'ing_moonlight_astral_fillet',
    cookingTags: ['fish', 'arcane', 'delicate_fish', 'epic'],
    baitAffinityTags: ['astral', 'alpine', 'nocturnal', 'epic'],
    flavorDesc: '仅在晴朗群星之夜浮上星陨高塔高山镜湖的神秘鲑鱼，深靛鱼背点缀着星座般闪烁的银白光斑。',
  },
  {
    id: 'fish_abyssal_spore_nautilus',
    preferredSeasons: ['any'],
    bestSeasonLabelZh: '四季皆宜（幽暗天坑）',
    bestWeatherLabelZh: '全天候 / 浓雾',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 21,
    name: '幽暗紫晶鹦鹉螺',
    nameEn: 'Underdark Amethyst Nautilus',
    rarity: 'epic',
    rarityLabelZh: '史诗',
    biomes: ['myconid_sinkhole'],
    spotIds: ['spot_myconid_biolum_lake'],
    preferredTime: ['night', 'dusk', 'dawn'],
    preferredWeather: ['any', 'fog'],
    minLengthCm: 30,
    maxLengthCm: 72,
    crownThresholdCm: 66.5,
    baseDifficulty: 0.7,
    strugglePattern: 'heavy_sinker',
    fakeNibbleRange: [2, 3],
    quickCheckDC: 17,
    marketPriceGp: 140,
    cookingIngredientId: 'ing_lantern_squid_mantle',
    cookingTags: ['shellfish', 'bioluminescent', 'arcane', 'epic'],
    baitAffinityTags: ['subterranean', 'bioluminescent', 'abyssal'],
    flavorDesc: '螺旋外壳如紫水晶般晶莹剔透的远古地下湖软体珍兽，在蕈人聚落被视为深渊宁静之兆。',
  },
  {
    id: 'fish_abbey_bell_ghost_koi',
    preferredSeasons: ['autumn', 'spring'],
    bestSeasonLabelZh: '金秋 / 春季',
    bestWeatherLabelZh: '浓雾 / 细雨',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 22,
    name: '沉钟镇魂白玉鲤',
    nameEn: 'Sunken-Bell Requiem Jade Koi',
    rarity: 'epic',
    rarityLabelZh: '史诗',
    biomes: ['sunken_marsh_ruins'],
    spotIds: ['spot_sunken_abbey_lily_pond'],
    preferredTime: ['night', 'dawn'],
    preferredWeather: ['fog', 'rain'],
    minLengthCm: 54,
    maxLengthCm: 118,
    crownThresholdCm: 109.0,
    baseDifficulty: 0.69,
    strugglePattern: 'erratic_leap',
    fakeNibbleRange: [2, 3],
    quickCheckDC: 17,
    marketPriceGp: 132,
    cookingIngredientId: 'ing_moonlight_astral_fillet',
    cookingTags: ['fish', 'carp', 'arcane', 'bioluminescent', 'epic'],
    baitAffinityTags: ['abbey', 'bioluminescent', 'carp', 'nocturnal'],
    flavorDesc: '相传自修道院沉没前便栖于古钟塔睡莲池的长寿白玉锦鲤，雾夜水波微动时宛若水中月魂。',
  },

  // --- Four Legendary Fish Kings (23..26) ---
  {
    id: 'fish_king_cinder_crown_emperor_carp',
    preferredSeasons: ['spring', 'autumn'],
    bestSeasonLabelZh: '暮春 / 金秋',
    bestWeatherLabelZh: '雨后初霁 / 细雨',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 23,
    name: '黄金烬冠帝王鲤',
    nameEn: 'Golden Cinder-Crown Emperor Carp',
    rarity: 'legendary',
    rarityLabelZh: '传说鱼王',
    biomes: ['river_gorge'],
    spotIds: ['spot_mill_arch_pool', 'spot_mill_plunge_foam'],
    preferredTime: ['dusk', 'dawn'],
    preferredWeather: ['rain', 'clear'],
    minLengthCm: 145,
    maxLengthCm: 268,
    crownThresholdCm: 248.0,
    baseDifficulty: 0.86,
    strugglePattern: 'abyssal_king',
    fakeNibbleRange: [2, 3],
    quickCheckDC: 20,
    marketPriceGp: 420,
    cookingIngredientId: 'ing_emperor_golden_roe_belly',
    cookingTags: ['legendary_fish', 'fish', 'carp', 'royal_feast'],
    baitAffinityTags: ['legendary_king', 'king_carp', 'carp'],
    flavorDesc: '统治碎石水车峡谷百年之久的四大鱼王之首！额生赤金王冠状肉瘤，浑身鳞甲如熔金锻造，雨后暮霞映照石拱桥时方显真容。',
  },
  {
    id: 'fish_king_abyssal_mercury_arowana',
    preferredSeasons: ['any'],
    bestSeasonLabelZh: '四季皆宜（深渊暗河）',
    bestWeatherLabelZh: '浓雾 / 幽夜',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 24,
    name: '深渊水银龙鱼',
    nameEn: 'Abyssal Quicksilver Dragon-Arowana',
    rarity: 'legendary',
    rarityLabelZh: '传说鱼王',
    biomes: ['myconid_sinkhole', 'sunken_marsh_ruins'],
    spotIds: ['spot_myconid_biolum_lake', 'spot_sunken_abbey_lily_pond'],
    preferredTime: ['night'],
    preferredWeather: ['fog', 'any'],
    minLengthCm: 160,
    maxLengthCm: 295,
    crownThresholdCm: 274.0,
    baseDifficulty: 0.9,
    strugglePattern: 'abyssal_king',
    fakeNibbleRange: [2, 3],
    quickCheckDC: 21,
    marketPriceGp: 480,
    cookingIngredientId: 'ing_emperor_golden_roe_belly',
    cookingTags: ['legendary_fish', 'fish', 'arcane', 'bioluminescent', 'royal_feast'],
    baitAffinityTags: ['legendary_king', 'abyssal', 'bioluminescent'],
    flavorDesc: `游弋于幽暗地下湖与沉钟深渊之间的${TERM_VEINSILVER}色古龙鱼，长须如星辰流苏，游动时水面宛若水银镜面般无声分开。`,
  },
  {
    id: 'fish_king_frostridge_aurora_taimen',
    preferredSeasons: ['winter'],
    bestSeasonLabelZh: '凛冬极夜限定',
    bestWeatherLabelZh: '暴风雪 / 大雪',
    iceFishingBonus: true,
    isDungeonLabyrinthFish: false,
    index: 25,
    name: '霜脊极光冰皇鲑',
    nameEn: 'Frostridge Aurora Sovereign Taimen',
    rarity: 'legendary',
    rarityLabelZh: '传说鱼王',
    biomes: ['alpine_snow_ridge'],
    spotIds: ['spot_frostridge_ice_hole', 'spot_starfall_astral_mirror'],
    preferredTime: ['night', 'dawn'],
    preferredWeather: ['snow', 'storm'],
    minLengthCm: 175,
    maxLengthCm: 320,
    crownThresholdCm: 296.0,
    baseDifficulty: 0.92,
    strugglePattern: 'abyssal_king',
    fakeNibbleRange: [2, 3],
    quickCheckDC: 21,
    marketPriceGp: 510,
    cookingIngredientId: 'ing_emperor_golden_roe_belly',
    cookingTags: ['legendary_fish', 'fish', 'frost', 'salmon', 'royal_feast'],
    baitAffinityTags: ['legendary_king', 'aurora', 'alpine'],
    flavorDesc: '暴风雪极夜降临时在霜脊冰窟深渊苏醒的冰河巨兽，背鳍展开时折射七彩极光，一口便能咬碎寻常精钢鱼钩。',
  },
  {
    id: 'fish_king_obsidian_magma_oarfish',
    preferredSeasons: ['summer', 'any'],
    bestSeasonLabelZh: '盛夏地火活跃期',
    bestWeatherLabelZh: '雷暴 / 晴夜',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 26,
    name: '黑曜熔火沧龙鳗',
    nameEn: 'Obsidian Rift Magma-Crown Oarfish',
    rarity: 'legendary',
    rarityLabelZh: '传说鱼王',
    biomes: ['obsidian_fumarole_rift', 'shipwreck_river_cove'],
    spotIds: ['spot_cinder_obsidian_rift', 'spot_blackwake_smuggler_cove'],
    preferredTime: ['night', 'dusk'],
    preferredWeather: ['storm', 'clear'],
    minLengthCm: 210,
    maxLengthCm: 385,
    crownThresholdCm: 358.0,
    baseDifficulty: 0.94,
    strugglePattern: 'abyssal_king',
    fakeNibbleRange: [3, 3],
    quickCheckDC: 22,
    marketPriceGp: 550,
    cookingIngredientId: 'ing_emperor_golden_roe_belly',
    cookingTags: ['legendary_fish', 'fish', 'spicy_fire', 'royal_feast'],
    baitAffinityTags: ['legendary_king', 'magma', 'predator'],
    flavorDesc: '盘踞在烬喉地脉热泉与黑帆海沟交界处的赤鬃皇带巨鱼，头顶赤红鳍冠如燃烧的火焰长戟。',
  },

  // --- Sunken Aquatic Treasures (27..28) ---
  {
    id: 'fish_treasure_sunken_smuggler_ironbox',
    preferredSeasons: ['any'],
    bestSeasonLabelZh: '四季皆宜',
    bestWeatherLabelZh: '暴雨 / 雷暴冲刷',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 27,
    name: '沉没的走私铁匣',
    nameEn: 'Sunken Smuggler Iron Strongbox',
    rarity: 'treasure',
    rarityLabelZh: '水底珍宝',
    biomes: ['shipwreck_river_cove', 'river_gorge', 'sunken_marsh_ruins'],
    spotIds: [
      'spot_mill_arch_pool',
      'spot_greyhaven_estuary_pier',
      'spot_blackwake_smuggler_cove',
      'spot_broken_galleon_shoal',
      'spot_sunken_abbey_lily_pond',
    ],
    preferredTime: ['dawn', 'day', 'dusk', 'night'],
    preferredWeather: ['any', 'rain', 'storm'],
    minLengthCm: 30,
    maxLengthCm: 48,
    crownThresholdCm: 45.0,
    baseDifficulty: 0.38,
    strugglePattern: 'heavy_sinker',
    fakeNibbleRange: [0, 0],
    quickCheckDC: 11,
    marketPriceGp: 110,
    cookingIngredientId: 'ing_starfall_black_truffle',
    treasureBonusLoot: {
      goldGp: 75,
      bonusIngredients: ['ing_starfall_black_truffle', 'ing_cinder_chili_pepper', 'ing_greyhaven_sea_salt'],
      bonusBaitId: 'bait_dwarven_malt_dough',
      bonusBaitCount: 3,
    },
    cookingTags: ['treasure_cache'],
    baitAffinityTags: ['treasure', 'bottom_dweller'],
    flavorDesc: '裹满藤壶与河泥的黄铜箍走私铁匣！沉甸甸地挂上鱼钩，撬开锁扣常能发现免税银币、封蜡香料罐与走私高阶鱼饵。',
  },
  {
    id: 'fish_treasure_wax_sealed_drift_bottle',
    preferredSeasons: ['any'],
    bestSeasonLabelZh: '四季皆宜',
    bestWeatherLabelZh: '晴朗 / 晨雾',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 28,
    name: '封蜡漂流瓶密信',
    nameEn: 'Wax-Sealed Drift Bottle Missive',
    rarity: 'treasure',
    rarityLabelZh: '水底珍宝',
    biomes: ['river_gorge', 'shipwreck_river_cove', 'willow_reed_marsh', 'emerald_druid_grove'],
    spotIds: [
      'spot_mill_arch_pool',
      'spot_mill_plunge_foam',
      'spot_greyhaven_estuary_pier',
      'spot_mist_willow_boardwalk',
      'spot_broken_galleon_shoal',
      'spot_goldensheaf_reed_bend',
    ],
    preferredTime: ['dawn', 'day', 'dusk', 'night'],
    preferredWeather: ['any', 'clear', 'fog'],
    minLengthCm: 22,
    maxLengthCm: 34,
    crownThresholdCm: 32.0,
    baseDifficulty: 0.25,
    strugglePattern: 'steady',
    fakeNibbleRange: [0, 0],
    quickCheckDC: 10,
    marketPriceGp: 65,
    cookingIngredientId: 'ing_golden_wild_honey',
    treasureBonusLoot: {
      goldGp: 35,
      unlockRandomHiddenRecipe: true,
      loreNoteZh: '羊皮卷上记载着一位远航船厨的秘传火候笔记与失落海湾暗语。',
      bonusIngredients: ['ing_golden_wild_honey', 'ing_lemongrass_rosemary'],
    },
    cookingTags: ['treasure_missive'],
    baitAffinityTags: ['treasure', 'stream', 'estuary'],
    flavorDesc: '被火漆严密封口的厚绿玻璃漂流瓶，瓶中羊皮纸卷不仅夹着古旧银币，往往还抄录着失传的冒险者公会秘传食谱！',
  },

  // --- V11 Four-Season, Weather, Ice-Fishing & Dungeon-Labyrinth Expansion (29..44) ---
  // [Spring Blossom Stream Exclusives: 29..31]
  {
    id: 'fish_sakura_rouge_trout',
    preferredSeasons: ['spring'],
    seasonalExclusive: true,
    bestSeasonLabelZh: '春季花溪限定',
    bestWeatherLabelZh: '春晴 / 花雨',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 29,
    name: '樱瓣胭脂鳟',
    nameEn: 'Sakura-Petal Rouge Trout',
    rarity: 'rare',
    rarityLabelZh: '珍稀',
    biomes: ['river_gorge', 'emerald_druid_grove', 'windmill_terraced_fields'],
    spotIds: ['spot_mill_arch_pool', 'spot_emerald_moonshadow_spring', 'spot_goldensheaf_reed_bend'],
    preferredTime: ['dawn', 'day', 'dusk'],
    preferredWeather: ['clear', 'rain'],
    minLengthCm: 30,
    maxLengthCm: 68,
    crownThresholdCm: 62.5,
    baseDifficulty: 0.42,
    strugglePattern: 'darting',
    fakeNibbleRange: [1, 2],
    quickCheckDC: 13,
    marketPriceGp: 54,
    cookingIngredientId: 'ing_rainbow_trout_fillet',
    cookingTags: ['fish', 'freshwater', 'trout', 'delicate_fish', 'spring_specialty'],
    baitAffinityTags: ['freshwater', 'stream', 'trout', 'predator'],
    flavorDesc: '唯有春分落樱缤纷时顺着翠峡花溪逆流而上的绯粉溪鳟，鱼身自带淡淡樱花清甜，薄煎或清炖皆如春风拂面。',
  },
  {
    id: 'fish_emerald_bamboo_carp',
    preferredSeasons: ['spring'],
    seasonalExclusive: true,
    bestSeasonLabelZh: '春季花溪限定',
    bestWeatherLabelZh: '春雨 / 晨雾',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 30,
    name: '翡翠春笋鲤',
    nameEn: 'Emerald Spring-Shoot Carp',
    rarity: 'rare',
    rarityLabelZh: '珍稀',
    biomes: ['windmill_terraced_fields', 'karst_cascade_pillars', 'river_gorge'],
    spotIds: ['spot_goldensheaf_reed_bend', 'spot_jade_veil_karst_pool', 'spot_mill_arch_pool'],
    preferredTime: ['dawn', 'dusk'],
    preferredWeather: ['rain', 'fog', 'clear'],
    minLengthCm: 36,
    maxLengthCm: 82,
    crownThresholdCm: 75.5,
    baseDifficulty: 0.44,
    strugglePattern: 'heavy_sinker',
    fakeNibbleRange: [1, 2],
    quickCheckDC: 13,
    marketPriceGp: 56,
    cookingIngredientId: 'ing_rainbow_trout_fillet',
    cookingTags: ['fish', 'freshwater', 'carp', 'fatty_fish', 'spring_specialty'],
    baitAffinityTags: ['freshwater', 'carp', 'bottom_dweller'],
    flavorDesc: '春雷惊蛰后在竹林溪湾啃食嫩笋芽长大的碧鳞肥鲤，鱼鳞如新叶般青翠欲滴，鱼肚油脂清香不腻。',
  },
  {
    id: 'fish_spring_petal_sweetfish',
    preferredSeasons: ['spring'],
    seasonalExclusive: true,
    bestSeasonLabelZh: '春季花溪限定',
    bestWeatherLabelZh: '晴朗 / 春雨',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 31,
    name: '花溪春露香鱼',
    nameEn: 'Blossom-Dew Sweetfish',
    rarity: 'common',
    rarityLabelZh: '普通',
    biomes: ['river_gorge', 'emerald_druid_grove'],
    spotIds: ['spot_mill_arch_pool', 'spot_mill_plunge_foam', 'spot_emerald_moonshadow_spring'],
    preferredTime: ['dawn', 'day'],
    preferredWeather: ['clear', 'rain'],
    minLengthCm: 15,
    maxLengthCm: 31,
    crownThresholdCm: 28.5,
    baseDifficulty: 0.24,
    strugglePattern: 'steady',
    fakeNibbleRange: [0, 1],
    quickCheckDC: 9,
    marketPriceGp: 20,
    cookingIngredientId: 'ing_stream_sweetfish',
    cookingTags: ['fish', 'freshwater', 'small_fish', 'spring_specialty'],
    baitAffinityTags: ['freshwater', 'stream'],
    flavorDesc: '饮春融雪水与花露长大的银白细鳞香鱼，刚出水时散发宛如鲜切青瓜与蜜瓜般的清爽果香。',
  },

  // [Midsummer Thunderstorm & Nocturnal Exclusives: 32..34]
  {
    id: 'fish_king_thunder_violet_eel',
    preferredSeasons: ['summer'],
    seasonalExclusive: true,
    weatherStrictStormRain: true,
    bestSeasonLabelZh: '盛夏雷暴限定',
    bestWeatherLabelZh: '雷暴 / 暴雨（高概率出没）',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 32,
    name: '雷鸣紫电鳗王',
    nameEn: 'Thunderclap Violet-Volt Eel Sovereign',
    rarity: 'legendary',
    rarityLabelZh: '传说鱼王',
    biomes: ['willow_reed_marsh', 'river_gorge', 'shipwreck_river_cove'],
    spotIds: ['spot_mist_willow_boardwalk', 'spot_mill_plunge_foam', 'spot_blackwake_smuggler_cove'],
    preferredTime: ['night', 'dusk'],
    preferredWeather: ['storm', 'rain'],
    minLengthCm: 165,
    maxLengthCm: 310,
    crownThresholdCm: 288.0,
    baseDifficulty: 0.91,
    strugglePattern: 'abyssal_king',
    fakeNibbleRange: [2, 3],
    quickCheckDC: 21,
    marketPriceGp: 530,
    cookingIngredientId: 'ing_emperor_golden_roe_belly',
    cookingTags: ['legendary_fish', 'fish', 'eel', 'lightning', 'royal_feast'],
    baitAffinityTags: ['legendary_king', 'nocturnal', 'bioluminescent', 'predator'],
    flavorDesc: '唯有盛夏狂雷劈落水面的暴雨之夜才跃出激流沐浴雷光的紫金巨鳗王！周身缠绕噼啪作响的紫电电弧，晴天几乎绝迹。',
  },
  {
    id: 'fish_starfire_moon_jellyfish',
    preferredSeasons: ['summer'],
    seasonalExclusive: true,
    bestSeasonLabelZh: '盛夏夜钓限定',
    bestWeatherLabelZh: '晴朗夏夜 / 薄雾',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 33,
    name: '星萤月光水母鱼',
    nameEn: 'Starfire Moon-Jellyfish',
    rarity: 'epic',
    rarityLabelZh: '史诗',
    biomes: ['emerald_druid_grove', 'shipwreck_river_cove', 'sunken_marsh_ruins'],
    spotIds: ['spot_emerald_moonshadow_spring', 'spot_greyhaven_estuary_pier', 'spot_sunken_abbey_lily_pond'],
    preferredTime: ['night'],
    preferredWeather: ['clear', 'fog'],
    minLengthCm: 28,
    maxLengthCm: 74,
    crownThresholdCm: 68.0,
    baseDifficulty: 0.65,
    strugglePattern: 'erratic_leap',
    fakeNibbleRange: [1, 3],
    quickCheckDC: 16,
    marketPriceGp: 130,
    cookingIngredientId: 'ing_lantern_squid_mantle',
    cookingTags: ['shellfish', 'seafood', 'bioluminescent', 'arcane', 'epic'],
    baitAffinityTags: ['nocturnal', 'bioluminescent', 'astral', 'epic'],
    flavorDesc: '仲夏萤火虫漫天飞舞之夜浮上水面的琉璃伞盖水母鱼，触须如流萤星带般轻盈律动，冰镇凉拌脆嫩无双。',
  },
  {
    id: 'fish_crimson_gold_sunbass',
    preferredSeasons: ['summer'],
    seasonalExclusive: true,
    bestSeasonLabelZh: '盛夏烈日限定',
    bestWeatherLabelZh: '盛夏晴昼',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 34,
    name: '赤金太阳鲈',
    nameEn: 'Crimson-Gold Sunfire Bass',
    rarity: 'rare',
    rarityLabelZh: '珍稀',
    biomes: ['windmill_terraced_fields', 'karst_cascade_pillars', 'shipwreck_river_cove'],
    spotIds: ['spot_goldensheaf_reed_bend', 'spot_jade_veil_karst_pool', 'spot_broken_galleon_shoal'],
    preferredTime: ['day', 'dusk'],
    preferredWeather: ['clear'],
    minLengthCm: 40,
    maxLengthCm: 92,
    crownThresholdCm: 85.0,
    baseDifficulty: 0.51,
    strugglePattern: 'darting',
    fakeNibbleRange: [1, 2],
    quickCheckDC: 14,
    marketPriceGp: 66,
    cookingIngredientId: 'ing_magma_red_snapper',
    cookingTags: ['fish', 'prime_cut', 'spicy_fire', 'summer_specialty'],
    baitAffinityTags: ['predator', 'fast_current', 'freshwater'],
    flavorDesc: '盛夏正午烈日直射水面时最为凶猛的赤金大口鲈，背鳍如骄阳烈焰，果木猛火辣烤最能激发其蒜瓣肉香。',
  },

  // [Golden Autumn Harvest Exclusives: 35..37]
  {
    id: 'fish_maple_redscale_salmon',
    preferredSeasons: ['autumn'],
    seasonalExclusive: true,
    bestSeasonLabelZh: '金秋丰收限定',
    bestWeatherLabelZh: '秋高气爽 / 秋雨',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 35,
    name: '枫叶红鳞鲑',
    nameEn: 'Maple-Crest Redscale Salmon',
    rarity: 'epic',
    rarityLabelZh: '史诗',
    biomes: ['river_gorge', 'shipwreck_river_cove', 'karst_cascade_pillars'],
    spotIds: ['spot_mill_plunge_foam', 'spot_greyhaven_estuary_pier', 'spot_jade_veil_karst_pool'],
    preferredTime: ['dawn', 'day', 'dusk'],
    preferredWeather: ['clear', 'rain'],
    minLengthCm: 68,
    maxLengthCm: 146,
    crownThresholdCm: 135.0,
    baseDifficulty: 0.67,
    strugglePattern: 'erratic_leap',
    fakeNibbleRange: [2, 3],
    quickCheckDC: 16,
    marketPriceGp: 126,
    cookingIngredientId: 'ing_greyhaven_salmon',
    cookingTags: ['fish', 'salmon', 'fatty_fish', 'prime_cut', 'autumn_specialty'],
    baitAffinityTags: ['salmon', 'predator', 'estuary', 'fast_current', 'epic'],
    flavorDesc: '金秋枫林染红峡谷时披上火红婚姻色的极品大马哈鲑，腹中蓄满越冬油脂与晶莹橙红鱼籽。',
  },
  {
    id: 'fish_heavy_armor_golden_mitten_crab',
    preferredSeasons: ['autumn'],
    seasonalExclusive: true,
    bestSeasonLabelZh: '金秋丰收限定',
    bestWeatherLabelZh: '秋夜寒雾 / 晴朗',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 36,
    name: '重甲黄金大闸蟹',
    nameEn: 'Heavy-Armor Golden Mitten Crab',
    rarity: 'epic',
    rarityLabelZh: '史诗',
    biomes: ['windmill_terraced_fields', 'willow_reed_marsh', 'shipwreck_river_cove'],
    spotIds: ['spot_goldensheaf_reed_bend', 'spot_mist_willow_boardwalk', 'spot_greyhaven_estuary_pier'],
    preferredTime: ['dusk', 'night'],
    preferredWeather: ['fog', 'clear', 'rain'],
    minLengthCm: 24,
    maxLengthCm: 54,
    crownThresholdCm: 50.0,
    baseDifficulty: 0.63,
    strugglePattern: 'heavy_sinker',
    fakeNibbleRange: [1, 3],
    quickCheckDC: 16,
    marketPriceGp: 138,
    cookingIngredientId: 'ing_snow_crab_leg',
    cookingTags: ['shellfish', 'crustacean', 'crab', 'autumn_specialty', 'epic'],
    baitAffinityTags: ['crustacean', 'bottom_dweller', 'carp', 'epic'],
    flavorDesc: '秋风起时横行于金穗芦苇湾的重甲河蟹霸主，青背白肚金毛爪，揭开蟹盖满溢流油黄金蟹膏！',
  },
  {
    id: 'fish_autumn_amber_catfish',
    preferredSeasons: ['autumn'],
    seasonalExclusive: true,
    bestSeasonLabelZh: '金秋丰收限定',
    bestWeatherLabelZh: '秋雾 / 夜雨',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 37,
    name: '秋芦琥珀肥鲶',
    nameEn: 'Autumn-Reed Amber Catfish',
    rarity: 'rare',
    rarityLabelZh: '珍稀',
    biomes: ['willow_reed_marsh', 'sunken_marsh_ruins', 'windmill_terraced_fields'],
    spotIds: ['spot_mist_willow_boardwalk', 'spot_sunken_abbey_lily_pond', 'spot_goldensheaf_reed_bend'],
    preferredTime: ['dusk', 'night'],
    preferredWeather: ['fog', 'rain'],
    minLengthCm: 52,
    maxLengthCm: 124,
    crownThresholdCm: 114.0,
    baseDifficulty: 0.48,
    strugglePattern: 'heavy_sinker',
    fakeNibbleRange: [1, 2],
    quickCheckDC: 13,
    marketPriceGp: 62,
    cookingIngredientId: 'ing_sturgeon_iron_cut',
    cookingTags: ['fish', 'freshwater', 'fatty_fish', 'autumn_specialty'],
    baitAffinityTags: ['bottom_dweller', 'nocturnal', 'carp'],
    flavorDesc: '秋收时节吞食落水谷穗育肥的琥珀色大鲶，鱼腩肥厚弹润，慢火铁锅炖煮可化出一锅浓白胶原高汤。',
  },

  // [Midwinter Snow & Ice-Fishing Exclusives: 38..40]
  {
    id: 'fish_king_frostcrown_crystal_taimen',
    preferredSeasons: ['winter'],
    seasonalExclusive: true,
    weatherStrictSnowWinter: true,
    bestSeasonLabelZh: '凛冬冰钓限定',
    bestWeatherLabelZh: '漫天飞雪 / 暴风雪（传说鱼王）',
    iceFishingBonus: true,
    isDungeonLabyrinthFish: false,
    index: 38,
    name: '霜冠冰晶哲罗鱼王',
    nameEn: 'Frostcrown Rime-Crystal Taimen Sovereign',
    rarity: 'legendary',
    rarityLabelZh: '传说鱼王',
    biomes: ['alpine_snow_ridge', 'river_gorge'],
    spotIds: ['spot_frostridge_ice_hole', 'spot_starfall_astral_mirror', 'spot_mill_arch_pool'],
    preferredTime: ['night', 'dawn', 'dusk'],
    preferredWeather: ['snow', 'storm'],
    minLengthCm: 185,
    maxLengthCm: 345,
    crownThresholdCm: 318.0,
    baseDifficulty: 0.93,
    strugglePattern: 'abyssal_king',
    fakeNibbleRange: [2, 3],
    quickCheckDC: 22,
    marketPriceGp: 560,
    cookingIngredientId: 'ing_frostridge_crystal_taimen',
    cookingTags: ['legendary_fish', 'fish', 'salmon', 'frost', 'royal_feast'],
    baitAffinityTags: ['legendary_king', 'aurora', 'alpine', 'predator'],
    flavorDesc: '唯有凛冬大雪封河、凿冰垂钓时才从万年冰脉深处现身的冰冠鱼王！头顶六棱冰晶王冠，果木炙烤后外焦内如凝脂雪花。',
  },
  {
    id: 'fish_snowabyss_glass_smelt',
    preferredSeasons: ['winter'],
    seasonalExclusive: true,
    bestSeasonLabelZh: '凛冬冰钓限定',
    bestWeatherLabelZh: '飞雪 / 冰封晴日',
    iceFishingBonus: true,
    isDungeonLabyrinthFish: false,
    index: 39,
    name: '雪渊透明冰公鱼',
    nameEn: 'Snow-Abyss Translucent Ice Smelt',
    rarity: 'common',
    rarityLabelZh: '普通',
    biomes: ['alpine_snow_ridge', 'shipwreck_river_cove', 'river_gorge'],
    spotIds: ['spot_frostridge_ice_hole', 'spot_starfall_astral_mirror', 'spot_greyhaven_estuary_pier', 'spot_mill_arch_pool'],
    preferredTime: ['dawn', 'day', 'dusk'],
    preferredWeather: ['snow', 'clear'],
    minLengthCm: 10,
    maxLengthCm: 22,
    crownThresholdCm: 20.0,
    baseDifficulty: 0.22,
    strugglePattern: 'steady',
    fakeNibbleRange: [0, 1],
    quickCheckDC: 9,
    marketPriceGp: 24,
    cookingIngredientId: 'ing_stream_sweetfish',
    cookingTags: ['fish', 'frost', 'small_fish', 'winter_specialty'],
    baitAffinityTags: ['alpine', 'freshwater', 'stream'],
    flavorDesc: '冰封湖面下成群结队的晶莹小鱼，通体透明可见银色脊骨，冰洞旁现钓现炸配热麦酒乃冬日绝配！',
  },
  {
    id: 'fish_aurora_silver_cod',
    preferredSeasons: ['winter'],
    seasonalExclusive: true,
    bestSeasonLabelZh: '凛冬冰钓限定',
    bestWeatherLabelZh: '大雪 / 极夜寒雾',
    iceFishingBonus: true,
    isDungeonLabyrinthFish: false,
    index: 40,
    name: '极光银鳕',
    nameEn: 'Aurora Boreal Silver Cod',
    rarity: 'rare',
    rarityLabelZh: '珍稀',
    biomes: ['alpine_snow_ridge', 'shipwreck_river_cove'],
    spotIds: ['spot_frostridge_ice_hole', 'spot_greyhaven_estuary_pier', 'spot_broken_galleon_shoal'],
    preferredTime: ['night', 'dawn'],
    preferredWeather: ['snow', 'fog'],
    minLengthCm: 56,
    maxLengthCm: 128,
    crownThresholdCm: 118.0,
    baseDifficulty: 0.5,
    strugglePattern: 'heavy_sinker',
    fakeNibbleRange: [1, 2],
    quickCheckDC: 14,
    marketPriceGp: 74,
    cookingIngredientId: 'ing_sturgeon_iron_cut',
    cookingTags: ['fish', 'marine', 'frost', 'delicate_fish', 'winter_specialty'],
    baitAffinityTags: ['alpine', 'aurora', 'estuary', 'bottom_dweller'],
    flavorDesc: '凛冬寒流涌入海湾与冰窟时巡游的银白深水大鳕，蒜瓣雪肉洁白如云，入口如奶油般细腻融化。',
  },

  // [Procedural Dungeon Labyrinth Underground River Exclusives: 41..44]
  {
    id: 'fish_aincrad_ghostlight_blind_dragonfish',
    preferredSeasons: ['any'],
    bestSeasonLabelZh: '迷宫暗河限定',
    bestWeatherLabelZh: '地牢幽暗全天候',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: true,
    index: 41,
    name: `${TERM_DEEPWELL}幽光盲龙鱼`,
    nameEn: 'Deepwell Ghostlight Blind Dragonfish',
    rarity: 'epic',
    rarityLabelZh: '史诗',
    biomes: ['myconid_sinkhole', 'sunken_marsh_ruins', 'dungeon_labyrinth'],
    spotIds: ['spot_myconid_biolum_lake', 'spot_sunken_abbey_lily_pond'],
    preferredTime: ['dawn', 'day', 'dusk', 'night'],
    preferredWeather: ['any', 'fog'],
    minLengthCm: 74,
    maxLengthCm: 168,
    crownThresholdCm: 155.0,
    baseDifficulty: 0.71,
    strugglePattern: 'darting',
    fakeNibbleRange: [2, 3],
    quickCheckDC: 17,
    marketPriceGp: 165,
    cookingIngredientId: 'ing_moonlight_astral_fillet',
    cookingTags: ['fish', 'arcane', 'bioluminescent', 'dungeon_specialty', 'epic'],
    baitAffinityTags: ['subterranean', 'bioluminescent', 'abyssal', 'nocturnal'],
    flavorDesc: '栖息于随机迷宫千层暗河中的无目白玉龙鱼，依靠苍青魔力胡须感知水波，鱼肉蕴含纯净迷宫魔力结晶。',
  },
  {
    id: 'fish_abyssal_gold_gulper_angler',
    preferredSeasons: ['any'],
    bestSeasonLabelZh: '迷宫暗河限定',
    bestWeatherLabelZh: '地牢深渊全天候',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: true,
    index: 42,
    name: '深渊吞金宝箱鮟鱇',
    nameEn: 'Abyssal Gold-Chest Gulper Anglerfish',
    rarity: 'epic',
    rarityLabelZh: '史诗',
    biomes: ['myconid_sinkhole', 'shipwreck_river_cove', 'dungeon_labyrinth'],
    spotIds: ['spot_blackwake_smuggler_cove', 'spot_myconid_biolum_lake'],
    preferredTime: ['night', 'dusk', 'dawn'],
    preferredWeather: ['any', 'fog', 'storm'],
    minLengthCm: 58,
    maxLengthCm: 136,
    crownThresholdCm: 126.0,
    baseDifficulty: 0.73,
    strugglePattern: 'heavy_sinker',
    fakeNibbleRange: [2, 3],
    quickCheckDC: 17,
    marketPriceGp: 190,
    cookingIngredientId: 'ing_sturgeon_iron_cut',
    treasureBonusLoot: {
      goldGp: 95,
      bonusIngredients: ['ing_starfall_black_truffle', 'ing_royal_grape'],
      bonusBaitId: 'bait_glow_spore',
      bonusBaitCount: 2,
    },
    cookingTags: ['fish', 'prime_cut', 'bioluminescent', 'dungeon_specialty', 'epic'],
    baitAffinityTags: ['abyssal', 'subterranean', 'treasure', 'bioluminescent'],
    flavorDesc: '头顶拟态成金币微光诱饵灯笼的迷宫深潭鮟鱇，巨胃里时常吞着冒险者遗落的金币袋与松露香料盒，鮟鱇鱼肝更是无上美味！',
  },
  {
    id: 'fish_mithril_scale_swordfish',
    preferredSeasons: ['any'],
    bestSeasonLabelZh: '迷宫暗河限定',
    bestWeatherLabelZh: '地牢激流 / 雷暴',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: true,
    index: 43,
    name: `${TERM_VEINSILVER}鳞剑鱼`,
    nameEn: 'Veinsilver-Scale Deepwell Swordfish',
    rarity: 'epic',
    rarityLabelZh: '史诗',
    biomes: ['myconid_sinkhole', 'karst_cascade_pillars', 'dungeon_labyrinth'],
    spotIds: ['spot_myconid_biolum_lake', 'spot_blackwake_smuggler_cove', 'spot_jade_veil_karst_pool'],
    preferredTime: ['day', 'dusk', 'night'],
    preferredWeather: ['any', 'storm', 'rain'],
    minLengthCm: 92,
    maxLengthCm: 208,
    crownThresholdCm: 192.0,
    baseDifficulty: 0.75,
    strugglePattern: 'erratic_leap',
    fakeNibbleRange: [2, 3],
    quickCheckDC: 18,
    marketPriceGp: 180,
    cookingIngredientId: 'ing_sturgeon_iron_cut',
    cookingTags: ['fish', 'predator', 'prime_cut', 'dungeon_specialty', 'epic'],
    baitAffinityTags: ['predator', 'fast_current', 'subterranean', 'epic'],
    flavorDesc: `饮地下${TERM_VEINSILVER}矿脉泉水异变的银甲长吻剑鱼，常与暗河浅滩的${TERM_COINCLAM}伴生，吻剑锋利可劈开岩石，紧实背肉如霜纹牛肉般富有嚼劲。`,
  },
  {
    id: 'fish_lava_firescale_dragon_carp',
    preferredSeasons: ['summer', 'any'],
    bestSeasonLabelZh: '迷宫暗河 / 熔渊限定',
    bestWeatherLabelZh: '地火雷暴 / 迷宫深层',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: true,
    index: 44,
    name: '熔岩火鳞龙鲤',
    nameEn: 'Magma Firescale Dragon Carp',
    rarity: 'legendary',
    rarityLabelZh: '传说鱼王',
    biomes: ['obsidian_fumarole_rift', 'travertine_hot_springs', 'dungeon_labyrinth'],
    spotIds: ['spot_cinder_obsidian_rift', 'spot_copperanvil_thermal_canal'],
    preferredTime: ['night', 'dusk'],
    preferredWeather: ['storm', 'clear', 'any'],
    minLengthCm: 155,
    maxLengthCm: 288,
    crownThresholdCm: 266.0,
    baseDifficulty: 0.89,
    strugglePattern: 'abyssal_king',
    fakeNibbleRange: [2, 3],
    quickCheckDC: 21,
    marketPriceGp: 520,
    cookingIngredientId: 'ing_magma_red_snapper',
    cookingTags: ['legendary_fish', 'fish', 'carp', 'spicy_fire', 'dungeon_specialty', 'royal_feast'],
    baitAffinityTags: ['legendary_king', 'magma', 'thermal', 'king_carp'],
    flavorDesc: '在迷宫最底层熔岩暗河中逆火跃龙门的赤金龙须巨鲤，每一片龙鳞都蕴藏着地心余烬的炽热生命力！',
  },
  {
    id: 'fish_southern_bluefin_tuna',
    preferredSeasons: ['summer', 'autumn', 'any'],
    bestSeasonLabelZh: '盛夏至金秋南洋暖流季',
    bestWeatherLabelZh: '晴朗海风 / 阵雨潮涌',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 45,
    name: '南洋蓝鳍金枪鱼',
    nameEn: 'Southern Pelagic Bluefin Tuna',
    rarity: 'epic',
    rarityLabelZh: '史诗',
    biomes: ['southern_pelagic_ocean', 'shipwreck_river_cove'],
    spotIds: ['spot_southsea_pelagic_schooner_pier', 'spot_broken_galleon_shoal'],
    preferredTime: ['morning', 'day', 'dusk'],
    preferredWeather: ['clear', 'rain', 'any'],
    minLengthCm: 118,
    maxLengthCm: 245,
    crownThresholdCm: 226.0,
    baseDifficulty: 0.78,
    strugglePattern: 'heavy_surge',
    fakeNibbleRange: [1, 3],
    quickCheckDC: 18,
    marketPriceGp: 210,
    cookingIngredientId: 'ing_bluefin_tuna_toro',
    cookingTags: ['fish', 'pelagic_ocean', 'prime_cut', 'fatty_toro', 'epic'],
    baitAffinityTags: ['pelagic', 'predator', 'ocean', 'epic'],
    flavorDesc: '巡游于南部外海深水海沟的流线型巨型蓝鳍金枪鱼，霜降大腹脂香浓郁，是远航行军最具爆发能量的顶级海产。',
  },
  {
    id: 'fish_abyssal_crimson_giant_lobster',
    preferredSeasons: ['autumn', 'winter', 'any'],
    bestSeasonLabelZh: '金秋至寒冬深海暗礁',
    bestWeatherLabelZh: '夜潮 / 海雾',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 46,
    name: '深海赤甲大龙虾',
    nameEn: 'Deep-Sea Crimson Giant Lobster',
    rarity: 'epic',
    rarityLabelZh: '史诗',
    biomes: ['southern_pelagic_ocean', 'shipwreck_river_cove'],
    spotIds: ['spot_southsea_pelagic_schooner_pier', 'spot_blackwake_smuggler_cove'],
    preferredTime: ['dusk', 'night'],
    preferredWeather: ['fog', 'rain', 'any'],
    minLengthCm: 48,
    maxLengthCm: 96,
    crownThresholdCm: 88.0,
    baseDifficulty: 0.72,
    strugglePattern: 'bottom_anchor',
    fakeNibbleRange: [2, 3],
    quickCheckDC: 17,
    marketPriceGp: 175,
    cookingIngredientId: 'ing_deepsea_giant_lobster',
    cookingTags: ['shellfish', 'prawn', 'pelagic_ocean', 'luxury', 'epic'],
    baitAffinityTags: ['crustacean', 'ocean', 'bottom'],
    flavorDesc: '栖息于南部深海冷泉礁盘的重甲巨型龙虾，虾尾雪白弹牙，炙烤后鲜甜海味十里可闻。',
  },
  {
    id: 'fish_southbay_mirror_silver_pomfret',
    preferredSeasons: ['spring', 'summer', 'autumn'],
    bestSeasonLabelZh: '春夏秋三季近海渔汛',
    bestWeatherLabelZh: '晴日微风',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 47,
    name: '南湾镜鳞银鲳',
    nameEn: 'Southbay Mirror Silver Pomfret',
    rarity: 'rare',
    rarityLabelZh: '稀有',
    biomes: ['southern_pelagic_ocean', 'shipwreck_river_cove'],
    spotIds: ['spot_southsea_pelagic_schooner_pier', 'spot_greyhaven_estuary_pier'],
    preferredTime: ['morning', 'day', 'dusk'],
    preferredWeather: ['clear', 'any'],
    minLengthCm: 28,
    maxLengthCm: 56,
    crownThresholdCm: 51.0,
    baseDifficulty: 0.48,
    strugglePattern: 'darting_sprint',
    fakeNibbleRange: [1, 2],
    quickCheckDC: 13,
    marketPriceGp: 68,
    cookingIngredientId: 'ing_silver_pomfret_whole',
    cookingTags: ['fish', 'delicate_fish', 'pelagic_ocean', 'pan_sear'],
    baitAffinityTags: ['ocean', 'shoal'],
    flavorDesc: '体侧银白如镜的南部海湾名贵海鱼，刺少肉厚，无论挂上深水长栈桥风干还是配庄园红苹果香煎皆堪称绝味。',
  },
  {
    id: 'fish_plateau_coldwater_finescale_salmon',
    preferredSeasons: ['spring', 'autumn', 'winter'],
    bestSeasonLabelZh: '秋冬季高原冷水洄游',
    bestWeatherLabelZh: '清冽山风 / 初雪',
    iceFishingBonus: true,
    isDungeonLabyrinthFish: false,
    index: 48,
    name: '断层高原冷水细鳞鲑',
    nameEn: 'Plateau Coldwater Fine-Scale Salmon',
    rarity: 'rare',
    rarityLabelZh: '稀有',
    biomes: ['plateau_fault_canyon', 'alpine_snow_ridge'],
    spotIds: ['spot_plateau_fault_waterfall_cantilever', 'spot_northpole_glacial_ice_lake', 'spot_frostridge_ice_hole'],
    preferredTime: ['morning', 'day', 'dusk'],
    preferredWeather: ['clear', 'snow', 'any'],
    minLengthCm: 46,
    maxLengthCm: 94,
    crownThresholdCm: 86.0,
    baseDifficulty: 0.58,
    strugglePattern: 'erratic_leap',
    fakeNibbleRange: [1, 3],
    quickCheckDC: 15,
    marketPriceGp: 95,
    cookingIngredientId: 'ing_plateau_finescale_salmon',
    cookingTags: ['fish', 'salmon', 'frost', 'plateau_coldwater', 'anti_cold'],
    baitAffinityTags: ['fast_current', 'coldwater', 'alpine'],
    flavorDesc: '逆断层高原百丈飞瀑而上的冷水细鳞鲑，富含御寒鱼油，与高原牦牛酥油同煨可抵御极北死雾与暴雪侵蚀。',
  },
  {
    id: 'fish_volcanic_hotspring_sulfur_crab',
    preferredSeasons: ['winter', 'autumn', 'any'],
    bestSeasonLabelZh: '四季地热硫泉常驻',
    bestWeatherLabelZh: '火山灰霾 / 寒夜温汤',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 49,
    name: '火山温泉金甲硫磺蟹',
    nameEn: 'Volcanic Hot-Spring Sulfur Crab',
    rarity: 'rare',
    rarityLabelZh: '稀有',
    biomes: ['obsidian_fumarole_rift', 'travertine_hot_springs'],
    spotIds: ['spot_volcanic_sulfur_hotspring_dock', 'spot_cinder_obsidian_rift', 'spot_copperanvil_thermal_canal'],
    preferredTime: ['dusk', 'night', 'any'],
    preferredWeather: ['ash_embers', 'fog', 'any'],
    minLengthCm: 24,
    maxLengthCm: 48,
    crownThresholdCm: 44.0,
    baseDifficulty: 0.62,
    strugglePattern: 'bottom_anchor',
    fakeNibbleRange: [2, 3],
    quickCheckDC: 15,
    marketPriceGp: 112,
    cookingIngredientId: 'ing_volcanic_sulfur_crab',
    cookingTags: ['shellfish', 'crab', 'spicy_fire', 'geothermal', 'anti_corruption'],
    baitAffinityTags: ['thermal', 'magma', 'crustacean'],
    flavorDesc: '在活火山边缘硫磺沸泉中蜕壳生长的金甲重钳蟹，蟹黄滚烫鲜香，直接置于岸边蒸汽冒泡石灶蒸熟即可淬炼火抗。',
  },
  {
    id: 'fish_glacial_abyss_arctic_char',
    preferredSeasons: ['winter'],
    bestSeasonLabelZh: '凛冬冰湖封冻季限定',
    bestWeatherLabelZh: '暴风雪 / 极夜晴空',
    iceFishingBonus: true,
    isDungeonLabyrinthFish: false,
    index: 50,
    name: '极北冰湖霜髓红点鲑',
    nameEn: 'Polar Ice-Lake Frostmarrow Arctic Char',
    rarity: 'epic',
    rarityLabelZh: '史诗',
    biomes: ['alpine_snow_ridge'],
    spotIds: ['spot_northpole_glacial_ice_lake', 'spot_frostridge_ice_hole', 'spot_starfall_astral_mirror'],
    preferredTime: ['night', 'morning'],
    preferredWeather: ['snow', 'blizzard', 'clear'],
    minLengthCm: 64,
    maxLengthCm: 128,
    crownThresholdCm: 118.0,
    baseDifficulty: 0.76,
    strugglePattern: 'heavy_surge',
    fakeNibbleRange: [2, 3],
    quickCheckDC: 18,
    marketPriceGp: 195,
    cookingIngredientId: 'ing_plateau_finescale_salmon',
    cookingTags: ['fish', 'salmon', 'frost', 'anti_cold', 'epic'],
    baitAffinityTags: ['coldwater', 'ice_hole', 'epic'],
    flavorDesc: '潜游于极北永冻冰湖数丈蓝冰之下的霜髓红点鲑，腹鳍泛着极光冰蓝，唯有在防风炭火垂钓棚破冰深钓方能捕获。',
  },
  {
    id: 'fish_greyhaven_sea_bass',
    waterStratumId: 'coastal_reef_surfcasting',
    preferredSeasons: ['spring', 'summer', 'autumn', 'winter'],
    bestSeasonLabelZh: '四季皆宜（春秋最肥）',
    bestWeatherLabelZh: '海风晴日 / 微雨涨潮',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 51,
    name: '灰港银鳞海鲈鱼',
    nameEn: 'Greyhaven Silver-Scale Sea Bass',
    rarity: 'uncommon',
    rarityLabelZh: '精良',
    biomes: ['coastal_harbor', 'coral_bay'],
    spotIds: ['spot_greyhaven_lighthouse_jetty', 'spot_coral_bay_schooner_deck'],
    preferredTime: ['dawn', 'day', 'dusk'],
    preferredWeather: ['clear', 'rain', 'fog'],
    minLengthCm: 36,
    maxLengthCm: 88,
    crownThresholdCm: 80.0,
    baseDifficulty: 0.34,
    strugglePattern: 'darting',
    fakeNibbleRange: [1, 2],
    quickCheckDC: 11,
    marketPriceGp: 24,
    cookingIngredientId: 'ing_greyhaven_sea_bass_fillet',
    cookingTags: ['fish', 'saltwater', 'sea_bass', 'delicate_fish', 'pan_sear_prime'],
    baitAffinityTags: ['saltwater', 'coastal_reef', 'prawn', 'predator'],
    flavorDesc: '巡游于灰港海岸礁石激流间的银鳞海鲈鱼，鱼肉洁白呈蒜瓣状且几乎无小刺，案板去鳞划花后以红铜平底锅猛火黄油香煎最为绝妙。',
  },
  {
    id: 'fish_coastal_rock_oyster',
    waterStratumId: 'coastal_reef_surfcasting',
    preferredSeasons: ['autumn', 'winter', 'spring'],
    bestSeasonLabelZh: '秋冬肥美季',
    bestWeatherLabelZh: '潮汐微雨 / 晴朗',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 52,
    name: '灰港礁石岩牡蛎',
    nameEn: 'Greyhaven Reef Rock Oyster',
    rarity: 'common',
    rarityLabelZh: '普通',
    biomes: ['coastal_harbor', 'coral_bay'],
    spotIds: ['spot_greyhaven_lighthouse_jetty', 'spot_coral_bay_schooner_deck'],
    preferredTime: ['dawn', 'day', 'dusk'],
    preferredWeather: ['clear', 'rain'],
    minLengthCm: 10,
    maxLengthCm: 22,
    crownThresholdCm: 19.5,
    baseDifficulty: 0.18,
    strugglePattern: 'bottom_anchor',
    fakeNibbleRange: [0, 1],
    quickCheckDC: 8,
    marketPriceGp: 14,
    cookingIngredientId: 'ing_coastal_rock_oyster',
    cookingTags: ['shellfish', 'oyster', 'saltwater', 'steamed_prime'],
    baitAffinityTags: ['saltwater', 'coastal_reef', 'shellfish'],
    flavorDesc: '簇生于潮间带花岗岩礁盘上的褶壳生蚝，蚝肉如凝脂牛奶般甘甜并带清冽海水矿香，蒜蓉炭烤或青竹笼清蒸皆宜。',
  },
  {
    id: 'fish_golden_bay_scallop',
    waterStratumId: 'coastal_reef_surfcasting',
    preferredSeasons: ['spring', 'summer', 'autumn'],
    bestSeasonLabelZh: '春 / 夏 / 秋',
    bestWeatherLabelZh: '晴朗海风',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 53,
    name: '南湾金扇瑶柱贝',
    nameEn: 'South-Bay Golden Fan Scallop',
    rarity: 'uncommon',
    rarityLabelZh: '精良',
    biomes: ['coral_bay', 'coastal_harbor'],
    spotIds: ['spot_coral_bay_schooner_deck', 'spot_greyhaven_lighthouse_jetty'],
    preferredTime: ['day', 'dusk'],
    preferredWeather: ['clear'],
    minLengthCm: 12,
    maxLengthCm: 24,
    crownThresholdCm: 21.5,
    baseDifficulty: 0.24,
    strugglePattern: 'steady',
    fakeNibbleRange: [0, 1],
    quickCheckDC: 10,
    marketPriceGp: 20,
    cookingIngredientId: 'ing_golden_bay_scallop',
    cookingTags: ['shellfish', 'scallop', 'saltwater', 'pan_sear_prime'],
    baitAffinityTags: ['saltwater', 'coastal_reef', 'shellfish'],
    flavorDesc: '扇壳如橘金晚霞的浅海大扇贝，雪白肥厚的闭壳肌瑶柱经黄油两面猛火快煎至焦糖色即外焦里嫩。',
  },
  {
    id: 'fish_pelagic_bluefin_tuna',
    waterStratumId: 'offshore_deep_trolling',
    preferredSeasons: ['summer', 'autumn'],
    bestSeasonLabelZh: '盛夏 / 金秋远洋季',
    bestWeatherLabelZh: '晴朗大风 / 暴雨前夕',
    iceFishingBonus: false,
    isDungeonLabyrinthFish: false,
    index: 54,
    name: '远洋黑金蓝鳍金枪鱼',
    nameEn: 'Pelagic Black-Gold Bluefin Tuna',
    rarity: 'rare',
    rarityLabelZh: '稀有',
    biomes: ['pelagic_ocean', 'coral_bay'],
    spotIds: ['spot_coral_bay_schooner_deck', 'spot_greyhaven_lighthouse_jetty'],
    preferredTime: ['dawn', 'day'],
    preferredWeather: ['clear', 'rain', 'storm'],
    minLengthCm: 95,
    maxLengthCm: 210,
    crownThresholdCm: 192.0,
    baseDifficulty: 0.64,
    strugglePattern: 'heavy_surge',
    fakeNibbleRange: [1, 3],
    quickCheckDC: 16,
    marketPriceGp: 68,
    cookingIngredientId: 'ing_pelagic_bluefin_toro',
    cookingTags: ['fish', 'saltwater', 'pelagic_ocean', 'fatty_fish'],
    baitAffinityTags: ['saltwater', 'offshore_trolling', 'predator'],
    flavorDesc: '唯有乘远洋双桅海船放长线拖钓方能搏获的深海流线巨鱼，霜降大腹油脂丰润如雪花和牛。',
  },
]);

export const FISH_BY_ID = Object.freeze(
  Object.fromEntries(FISH_ENCYCLOPEDIA.map((f) => [f.id, f]))
);

/* ============================================================================
 * 4. 16 Scenic 3D Continental Fishing Spots (FISHING_SPOTS)
 * ========================================================================== */

const RAW_FISHING_SPOTS = Object.freeze([
  {
    id: 'spot_mill_arch_pool',
    pierArchetype: 'RiverGorgeTimberAnglerPier',
    name: '碎石水车峡谷·石拱桥下游碧潭',
    nameEn: 'Mill Gorge - Stone Arch Downstream Emerald Pool',
    regionId: 'anchor_mill_gorge',
    biome: 'river_gorge',
    waterType: 'freshwater_pool',
    x: -4.2,
    y: 2.5,
    z: 10.6,
    yaw: 1.57,
    waterTargetOffset: { dx: 2.4, dy: -0.5, dz: 0.0 },
    difficultyTier: 1,
    recommendedTackleTier: 1,
    starterFriendly: true,
    ambientDesc: '就在出生点营地与中层石拱桥下游几步之遥的翡翠河湾，水清见底，虹鳟成群，暮雨初霁时甚至传说有黄金帝王鲤巡游。',
    fishWeights: [
      { fishId: 'fish_emerald_rainbow_trout', weight: 42 },
      { fishId: 'fish_golden_stream_chub', weight: 32 },
      { fishId: 'fish_mill_whitefoam_loach', weight: 18 },
      { fishId: 'fish_goldensheaf_mirror_carp', weight: 14 },
      { fishId: 'fish_ironscale_sword_sturgeon', weight: 8 },
      { fishId: 'fish_king_cinder_crown_emperor_carp', weight: 2.2 },
      { fishId: 'fish_treasure_wax_sealed_drift_bottle', weight: 3.5 },
      { fishId: 'fish_treasure_sunken_smuggler_ironbox', weight: 2.0 },
      { fishId: 'fish_sakura_rouge_trout', weight: 16 },
      { fishId: 'fish_emerald_bamboo_carp', weight: 14 },
      { fishId: 'fish_spring_petal_sweetfish', weight: 24 },
      { fishId: 'fish_snowabyss_glass_smelt', weight: 14 },
      { fishId: 'fish_king_frostcrown_crystal_taimen', weight: 2.2 },
    ],
  },
  {
    id: 'spot_mill_plunge_foam',
    pierArchetype: 'RiverGorgeTimberAnglerPier',
    name: '碎石水车峡谷·水车跌水白沫潭',
    nameEn: 'Mill Gorge - Waterwheel Plunge Foam Basin',
    regionId: 'anchor_mill_gorge',
    biome: 'river_gorge',
    waterType: 'fast_plunge_pool',
    x: -4.4,
    y: 2.45,
    z: -6.8,
    yaw: 1.57,
    waterTargetOffset: { dx: 2.3, dy: -0.45, dz: 0.0 },
    difficultyTier: 2,
    recommendedTackleTier: 1,
    starterFriendly: true,
    ambientDesc: '铁匠铺巨型木水车翻涌而下的飞瀑白沫深潭，氧气充沛，急流石缝下藏着肥美石鳅与逆流铁鳞剑鲟。',
    fishWeights: [
      { fishId: 'fish_mill_whitefoam_loach', weight: 36 },
      { fishId: 'fish_emerald_rainbow_trout', weight: 30 },
      { fishId: 'fish_greyhaven_silver_salmon', weight: 16 },
      { fishId: 'fish_ironscale_sword_sturgeon', weight: 13 },
      { fishId: 'fish_king_cinder_crown_emperor_carp', weight: 2.6 },
      { fishId: 'fish_treasure_wax_sealed_drift_bottle', weight: 3.0 },
      { fishId: 'fish_spring_petal_sweetfish', weight: 20 },
      { fishId: 'fish_maple_redscale_salmon', weight: 16 },
      { fishId: 'fish_king_thunder_violet_eel', weight: 3.2 },
    ],
  },
  {
    id: 'spot_greyhaven_estuary_pier',
    pierArchetype: 'CoastalStoneJettyBeacon',
    name: '灰港河湾·入海口木栈长桥',
    nameEn: 'Greyhaven Port - Estuary Seaward Pier',
    regionId: 'settlement_greyhaven_port',
    biome: 'shipwreck_river_cove',
    waterType: 'brackish_estuary',
    x: -252.0,
    y: 2.35,
    z: 52.0,
    yaw: 2.35,
    waterTargetOffset: { dx: -1.8, dy: -0.35, dz: 1.8 },
    difficultyTier: 2,
    recommendedTackleTier: 2,
    starterFriendly: false,
    ambientDesc: '咸淡水交汇的灰港长栈桥，海鸥盘旋于桅杆之上，青钳大虾、洄游银鲑与寒潮霜甲雪蟹在此汇聚。',
    fishWeights: [
      { fishId: 'fish_greyhaven_silver_salmon', weight: 34 },
      { fishId: 'fish_giant_estuary_blue_prawn', weight: 30 },
      { fishId: 'fish_greyhaven_snow_crab', weight: 15 },
      { fishId: 'fish_blackwake_razor_barracuda', weight: 11 },
      { fishId: 'fish_galleon_amber_flounder', weight: 6 },
      { fishId: 'fish_treasure_sunken_smuggler_ironbox', weight: 4.2 },
      { fishId: 'fish_treasure_wax_sealed_drift_bottle', weight: 3.8 },
      { fishId: 'fish_starfire_moon_jellyfish', weight: 12 },
      { fishId: 'fish_maple_redscale_salmon', weight: 16 },
      { fishId: 'fish_heavy_armor_golden_mitten_crab', weight: 14 },
      { fishId: 'fish_snowabyss_glass_smelt', weight: 18 },
      { fishId: 'fish_aurora_silver_cod', weight: 15 },
    ],
  },
  {
    id: 'spot_sunken_abbey_lily_pond',
    pierArchetype: 'SylvanLotusWaterPavilion',
    name: '沉钟修道院·睡莲古池残廊',
    nameEn: 'Sunken Bell Abbey - Cloister Waterlily Pond',
    regionId: 'anchor_sunken_abbey',
    biome: 'sunken_marsh_ruins',
    waterType: 'ancient_ruin_pond',
    x: -166.5,
    y: 2.35,
    z: 118.5,
    yaw: 0.78,
    waterTargetOffset: { dx: 1.8, dy: -0.35, dz: 1.8 },
    difficultyTier: 3,
    recommendedTackleTier: 2,
    starterFriendly: false,
    ambientDesc: '半淹在碧水睡莲中的哥特尖拱回廊，倾颓铜钟在水底泛着幽光，雾夜常有幽光盲鳗与镇魂白玉鲤浮现。',
    fishWeights: [
      { fishId: 'fish_mist_willow_catfish', weight: 26 },
      { fishId: 'fish_sunken_abbey_blind_hagfish', weight: 28 },
      { fishId: 'fish_reed_phantom_eel', weight: 14 },
      { fishId: 'fish_emerald_moonlight_koi', weight: 12 },
      { fishId: 'fish_abbey_bell_ghost_koi', weight: 11 },
      { fishId: 'fish_king_abyssal_mercury_arowana', weight: 2.8 },
      { fishId: 'fish_treasure_sunken_smuggler_ironbox', weight: 3.5 },
      { fishId: 'fish_starfire_moon_jellyfish', weight: 13 },
      { fishId: 'fish_autumn_amber_catfish', weight: 16 },
      { fishId: 'fish_aincrad_ghostlight_blind_dragonfish', weight: 9 },
    ],
  },
  {
    id: 'spot_emerald_moonshadow_spring',
    pierArchetype: 'SylvanLotusWaterPavilion',
    name: '翠环圣林·月影灵泉',
    nameEn: 'Emerald Druid Grove - Moonshadow Sacred Spring',
    regionId: 'settlement_emerald_grove',
    biome: 'emerald_druid_grove',
    waterType: 'sacred_spring',
    x: 241.0,
    y: 6.2,
    z: 41.5,
    yaw: -0.95,
    waterTargetOffset: { dx: 1.5, dy: -0.35, dz: -2.0 },
    difficultyTier: 3,
    recommendedTackleTier: 3,
    starterFriendly: false,
    ambientDesc: '古橡树冠环抱的澄澈灵泉，夜空星月倒映如镜，唯有秉持自然敬畏之心的钓手方能钓起月光锦鲤。',
    fishWeights: [
      { fishId: 'fish_emerald_rainbow_trout', weight: 24 },
      { fishId: 'fish_emerald_moonlight_koi', weight: 34 },
      { fishId: 'fish_karst_jadefin_gar', weight: 12 },
      { fishId: 'fish_starfall_nebula_char', weight: 10 },
      { fishId: 'fish_treasure_wax_sealed_drift_bottle', weight: 3.0 },
      { fishId: 'fish_sakura_rouge_trout', weight: 20 },
      { fishId: 'fish_spring_petal_sweetfish', weight: 22 },
      { fishId: 'fish_starfire_moon_jellyfish', weight: 16 },
    ],
  },
  {
    id: 'spot_frostridge_ice_hole',
    pierArchetype: 'HighlandFrostAnglerCabin',
    name: '霜脊冰窟·万年冰钓洞',
    nameEn: 'Frostridge Crag - Permafrost Ice-Fishing Borehole',
    regionId: 'dungeon_frostridge_crag',
    biome: 'alpine_snow_ridge',
    waterType: 'glacial_ice_hole',
    x: 191.5,
    y: 10.2,
    z: -278.5,
    yaw: 2.65,
    waterTargetOffset: { dx: -2.1, dy: -0.4, dz: 1.1 },
    difficultyTier: 4,
    recommendedTackleTier: 4,
    starterFriendly: false,
    ambientDesc: '凿穿三尺蓝冰开辟的极寒冰钓洞口，冰层下暗流涌动，栖息着霜甲雪蟹、冰晶哲罗鲑与极光冰皇鲑。',
    fishWeights: [
      { fishId: 'fish_greyhaven_snow_crab', weight: 28 },
      { fishId: 'fish_frostridge_crystal_taimen', weight: 26 },
      { fishId: 'fish_starfall_nebula_char', weight: 12 },
      { fishId: 'fish_king_frostridge_aurora_taimen', weight: 3.4 },
      { fishId: 'fish_snowabyss_glass_smelt', weight: 32 },
      { fishId: 'fish_aurora_silver_cod', weight: 24 },
      { fishId: 'fish_king_frostcrown_crystal_taimen', weight: 4.5 },
    ],
  },
  {
    id: 'spot_myconid_biolum_lake',
    pierArchetype: 'SylvanLotusWaterPavilion',
    name: '幽暗天坑·荧光孢子地下湖',
    nameEn: 'Myconid Grotto - Bioluminescent Underground Lake',
    regionId: 'settlement_myconid_grotto',
    biome: 'myconid_sinkhole',
    waterType: 'subterranean_lake',
    x: -81.0,
    y: 2.6,
    z: 241.5,
    yaw: -2.1,
    waterTargetOffset: { dx: -1.3, dy: -0.35, dz: -2.1 },
    difficultyTier: 4,
    recommendedTackleTier: 3,
    starterFriendly: false,
    ambientDesc: '十米紫晶巨蕈伞盖下的静谧地下暗湖，飘落的发光孢子如星雨坠入水面，夜光乌贼与深渊水银龙鱼潜藏于此。',
    fishWeights: [
      { fishId: 'fish_myconid_lantern_jelly_squid', weight: 38 },
      { fishId: 'fish_sunken_abbey_blind_hagfish', weight: 22 },
      { fishId: 'fish_abyssal_spore_nautilus', weight: 18 },
      { fishId: 'fish_king_abyssal_mercury_arowana', weight: 3.5 },
      { fishId: 'fish_aincrad_ghostlight_blind_dragonfish', weight: 18 },
      { fishId: 'fish_abyssal_gold_gulper_angler', weight: 14 },
      { fishId: 'fish_mithril_scale_swordfish', weight: 12 },
    ],
  },
  {
    id: 'spot_copperanvil_thermal_canal',
    pierArchetype: 'HighlandFrostAnglerCabin',
    name: '铜砧山城·地热温泉暗渠',
    nameEn: 'Copperanvil Hold - Geothermal Forge Canal',
    regionId: 'settlement_copperanvil_hold',
    biome: 'travertine_hot_springs',
    waterType: 'geothermal_canal',
    x: -226.5,
    y: 8.8,
    z: -189.0,
    yaw: 0.55,
    waterTargetOffset: { dx: 2.0, dy: -0.4, dz: 1.2 },
    difficultyTier: 3,
    recommendedTackleTier: 3,
    starterFriendly: false,
    ambientDesc: '引自地底火山余脉的矮人石砌温泉渠，白雾蒸腾，唯有耐热玉鳞罗非与铜砧熔岩红鲷能在此繁衍生息。',
    fishWeights: [
      { fishId: 'fish_travertine_jade_tilapia', weight: 38 },
      { fishId: 'fish_copperanvil_magma_snapper', weight: 34 },
      { fishId: 'fish_goldensheaf_mirror_carp', weight: 14 },
      { fishId: 'fish_king_obsidian_magma_oarfish', weight: 1.8 },
      { fishId: 'fish_lava_firescale_dragon_carp', weight: 3.0 },
    ],
  },
  {
    id: 'spot_goldensheaf_reed_bend',
    pierArchetype: 'RiverGorgeTimberAnglerPier',
    name: '风车麦浪农庄·金穗芦苇河湾',
    nameEn: 'Goldensheaf Hamlet - Windmill Reed Riverbend',
    regionId: 'settlement_goldensheaf_hamlet',
    biome: 'windmill_terraced_fields',
    waterType: 'pastoral_riverbend',
    x: 78.0,
    y: 2.25,
    z: 201.0,
    yaw: -1.35,
    waterTargetOffset: { dx: 0.6, dy: -0.25, dz: -2.3 },
    difficultyTier: 1,
    recommendedTackleTier: 1,
    starterFriendly: true,
    ambientDesc: '风车帆影倒映的缓流浅滩，飘落的麦糠养肥了成群金穗镜鲤与黄金溪哥，午后垂钓最为惬意。',
    fishWeights: [
      { fishId: 'fish_goldensheaf_mirror_carp', weight: 40 },
      { fishId: 'fish_golden_stream_chub', weight: 32 },
      { fishId: 'fish_mist_willow_catfish', weight: 18 },
      { fishId: 'fish_treasure_wax_sealed_drift_bottle', weight: 4.0 },
      { fishId: 'fish_sakura_rouge_trout', weight: 14 },
      { fishId: 'fish_emerald_bamboo_carp', weight: 18 },
      { fishId: 'fish_crimson_gold_sunbass', weight: 16 },
      { fishId: 'fish_heavy_armor_golden_mitten_crab', weight: 16 },
      { fishId: 'fish_autumn_amber_catfish', weight: 15 },
    ],
  },
  {
    id: 'spot_jade_moon_travertine',
    pierArchetype: 'SylvanLotusWaterPavilion',
    name: '瑶月钙华温泉阶·碧玉暖池',
    nameEn: 'Jade-Moon Travertine - Terraced Warm Pool',
    regionId: 'wonder_jade_moon_travertine',
    biome: 'travertine_hot_springs',
    waterType: 'travertine_hot_pool',
    x: -245.5,
    y: 6.25,
    z: 238.5,
    yaw: 0.45,
    waterTargetOffset: { dx: 2.1, dy: -0.3, dz: 1.0 },
    difficultyTier: 2,
    recommendedTackleTier: 2,
    starterFriendly: false,
    ambientDesc: '五叠半月形象牙白钙华池下层的碧玉温汤，池水四季恒温，玉鳞罗非与红鲷在乳白泉华间穿梭。',
    fishWeights: [
      { fishId: 'fish_travertine_jade_tilapia', weight: 46 },
      { fishId: 'fish_copperanvil_magma_snapper', weight: 24 },
      { fishId: 'fish_emerald_moonlight_koi', weight: 10 },
    ],
  },
  {
    id: 'spot_mist_willow_boardwalk',
    pierArchetype: 'RiverGorgeTimberAnglerPier',
    name: '烟柳芦荡沉木栈·夜雾深渠',
    nameEn: 'Mist-Willow Causeway - Bog Lantern Channel',
    regionId: 'wonder_mist_willow_boardwalk',
    biome: 'willow_reed_marsh',
    waterType: 'marsh_channel',
    x: -81.5,
    y: 3.15,
    z: 277.5,
    yaw: 1.57,
    waterTargetOffset: { dx: 2.3, dy: -0.55, dz: 0.0 },
    difficultyTier: 2,
    recommendedTackleTier: 2,
    starterFriendly: false,
    ambientDesc: '四角铁艺沼灯摇曳的垂柳芦苇水榭，雷雨与夜雾笼罩时鬼火电鳗与巨型青钳虾频频咬钩。',
    fishWeights: [
      { fishId: 'fish_mist_willow_catfish', weight: 32 },
      { fishId: 'fish_giant_estuary_blue_prawn', weight: 28 },
      { fishId: 'fish_reed_phantom_eel', weight: 22 },
      { fishId: 'fish_goldensheaf_mirror_carp', weight: 12 },
      { fishId: 'fish_treasure_wax_sealed_drift_bottle', weight: 3.5 },
      { fishId: 'fish_king_thunder_violet_eel', weight: 3.8 },
      { fishId: 'fish_heavy_armor_golden_mitten_crab', weight: 16 },
      { fishId: 'fish_autumn_amber_catfish', weight: 20 },
    ],
  },
  {
    id: 'spot_blackwake_smuggler_cove',
    pierArchetype: 'CoastalStoneJettyBeacon',
    name: '黑帆走私者水洞·暗潮海湾',
    nameEn: 'Blackwake Smuggler Cove - Darktide Grotto',
    regionId: 'dungeon_blackwake_cove',
    biome: 'shipwreck_river_cove',
    waterType: 'sea_cavern',
    x: -301.0,
    y: 2.35,
    z: 171.0,
    yaw: -2.4,
    waterTargetOffset: { dx: -1.6, dy: -0.35, dz: -1.6 },
    difficultyTier: 4,
    recommendedTackleTier: 3,
    starterFriendly: false,
    ambientDesc: '海盗走私船秘密停泊的礁石暗洞，海浪拍击栈木，水下既有凶悍剃刀梭鱼，也沉睡着大量走私铁匣。',
    fishWeights: [
      { fishId: 'fish_blackwake_razor_barracuda', weight: 34 },
      { fishId: 'fish_sunken_abbey_blind_hagfish', weight: 18 },
      { fishId: 'fish_myconid_lantern_jelly_squid', weight: 16 },
      { fishId: 'fish_treasure_sunken_smuggler_ironbox', weight: 9.5 },
      { fishId: 'fish_king_obsidian_magma_oarfish', weight: 2.5 },
      { fishId: 'fish_king_thunder_violet_eel', weight: 3.0 },
      { fishId: 'fish_abyssal_gold_gulper_angler', weight: 12 },
      { fishId: 'fish_mithril_scale_swordfish', weight: 11 },
    ],
  },
  {
    id: 'spot_broken_galleon_shoal',
    pierArchetype: 'CoastalStoneJettyBeacon',
    name: '碎帆旗舰龙骨浅滩·沉船暗礁',
    nameEn: 'Broken Galleon Shoal - Shipwreck Reef',
    regionId: 'wonder_broken_galleon_shoal',
    biome: 'shipwreck_river_cove',
    waterType: 'shipwreck_shoal',
    x: -392.0,
    y: 2.65,
    z: 386.5,
    yaw: 1.85,
    waterTargetOffset: { dx: -0.7, dy: -0.4, dz: 2.2 },
    difficultyTier: 3,
    recommendedTackleTier: 3,
    starterFriendly: false,
    ambientDesc: '三桅大帆船裸露橡木船肋投下的阴影浅滩，琥珀比目鱼潜伏在金沙与碎炮架之间。',
    fishWeights: [
      { fishId: 'fish_greyhaven_silver_salmon', weight: 24 },
      { fishId: 'fish_giant_estuary_blue_prawn', weight: 22 },
      { fishId: 'fish_blackwake_razor_barracuda', weight: 18 },
      { fishId: 'fish_galleon_amber_flounder', weight: 18 },
      { fishId: 'fish_greyhaven_snow_crab', weight: 10 },
      { fishId: 'fish_treasure_sunken_smuggler_ironbox', weight: 6.5 },
      { fishId: 'fish_treasure_wax_sealed_drift_bottle', weight: 5.0 },
      { fishId: 'fish_crimson_gold_sunbass', weight: 14 },
      { fishId: 'fish_aurora_silver_cod', weight: 15 },
    ],
  },
  {
    id: 'spot_jade_veil_karst_pool',
    pierArchetype: 'SylvanLotusWaterPavilion',
    name: '翠帘叠瀑天生石门·喀斯特深潭',
    nameEn: 'Jade-Veil Pillar Arch - Karst Cascade Pool',
    regionId: 'wonder_jade_veil_pillar_arch',
    biome: 'karst_cascade_pillars',
    waterType: 'karst_plunge_pool',
    x: 75.5,
    y: 3.65,
    z: 371.5,
    yaw: 3.14,
    waterTargetOffset: { dx: 0.0, dy: -0.45, dz: -2.4 },
    difficultyTier: 3,
    recommendedTackleTier: 3,
    starterFriendly: false,
    ambientDesc: '双级飞瀑自垂藤天生石桥倾泻而下的碧玉深潭，水雾清凉，史诗级翠帘碧鳍雀鳝与铁鳞剑鲟在此争锋。',
    fishWeights: [
      { fishId: 'fish_emerald_rainbow_trout', weight: 28 },
      { fishId: 'fish_golden_stream_chub', weight: 18 },
      { fishId: 'fish_ironscale_sword_sturgeon', weight: 22 },
      { fishId: 'fish_karst_jadefin_gar', weight: 20 },
      { fishId: 'fish_emerald_bamboo_carp', weight: 15 },
      { fishId: 'fish_crimson_gold_sunbass', weight: 16 },
      { fishId: 'fish_maple_redscale_salmon', weight: 15 },
      { fishId: 'fish_mithril_scale_swordfish', weight: 8 },
    ],
  },
  {
    id: 'spot_starfall_astral_mirror',
    pierArchetype: 'HighlandFrostAnglerCabin',
    name: '星陨观星高塔·星镜高山湖',
    nameEn: 'Starfall Observatory - Astral Mirror Tarn',
    regionId: 'settlement_starfall_observatory',
    biome: 'alpine_snow_ridge',
    waterType: 'alpine_astral_tarn',
    x: 271.5,
    y: 11.2,
    z: -216.0,
    yaw: 0.92,
    waterTargetOffset: { dx: 1.5, dy: -0.35, dz: 1.9 },
    difficultyTier: 4,
    recommendedTackleTier: 4,
    starterFriendly: false,
    ambientDesc: '云端观星塔脚下由融雪与陨石坑积水汇成的高山冰湖，晴夜星河倒悬，星斑红点鲑随星轨游弋。',
    fishWeights: [
      { fishId: 'fish_starfall_nebula_char', weight: 36 },
      { fishId: 'fish_frostridge_crystal_taimen', weight: 24 },
      { fishId: 'fish_king_frostridge_aurora_taimen', weight: 3.0 },
      { fishId: 'fish_snowabyss_glass_smelt', weight: 24 },
      { fishId: 'fish_king_frostcrown_crystal_taimen', weight: 3.6 },
    ],
  },
  {
    id: 'spot_cinder_obsidian_rift',
    pierArchetype: 'VolcanicHotSpringSulfurPoolDock',
    name: '烬喉黑曜裂谷·硫火熔岩渊',
    nameEn: 'Cinder-Throat Rift - Sulfur Geothermal Chasm',
    regionId: 'wonder_cinder_throat_obsidian_bridge',
    biome: 'obsidian_fumarole_rift',
    waterType: 'geothermal_rift_pool',
    x: -211.5,
    y: 10.4,
    z: -468.5,
    yaw: -1.57,
    waterTargetOffset: { dx: 0.0, dy: -0.5, dz: -2.4 },
    difficultyTier: 5,
    recommendedTackleTier: 5,
    starterFriendly: false,
    ambientDesc: '黑曜石天生桥侧滚烫的硫磺沸泉深渊，岸设地热冒泡石灶，唯高阶钓具可挑战硫磺金蟹与黑曜熔火沧龙鳗！',
    fishWeights: [
      { fishId: 'fish_copperanvil_magma_snapper', weight: 42 },
      { fishId: 'fish_volcanic_hotspring_sulfur_crab', weight: 28 },
      { fishId: 'fish_travertine_jade_tilapia', weight: 18 },
      { fishId: 'fish_king_obsidian_magma_oarfish', weight: 5.2 },
      { fishId: 'fish_lava_firescale_dragon_carp', weight: 5.5 },
    ],
  },
  {
    id: 'spot_southsea_pelagic_schooner_pier',
    pierArchetype: 'OceanDeepwaterSchoonerPier',
    name: '南洋碧波海湾·深水双桅海钓长栈桥',
    nameEn: 'Southsea Pelagic Bay - Deepwater Schooner Pier',
    regionId: 'region_southsea_pelagic_bay',
    biome: 'southern_pelagic_ocean',
    waterType: 'pelagic_deepwater_ocean',
    x: 196.0,
    y: 2.35,
    z: 612.0,
    yaw: 1.57,
    waterTargetOffset: { dx: 0.0, dy: -0.4, dz: 3.4 },
    difficultyTier: 4,
    recommendedTackleTier: 3,
    starterFriendly: false,
    ambientDesc: '伸向南部外海深蓝暖流的柚木长栈桥，桥上整齐陈列晾鱼干木架与海盐木桶，双桅近海渔船随浪轻摇，蓝鳍金枪鱼与深海大龙虾在此巡游。',
    fishWeights: [
      { fishId: 'fish_southern_bluefin_tuna', weight: 28 },
      { fishId: 'fish_abyssal_crimson_giant_lobster', weight: 24 },
      { fishId: 'fish_southbay_mirror_silver_pomfret', weight: 36 },
      { fishId: 'fish_blackwake_razor_barracuda', weight: 16 },
      { fishId: 'fish_galleon_amber_flounder', weight: 12 },
    ],
  },
  {
    id: 'spot_volcanic_sulfur_hotspring_dock',
    pierArchetype: 'VolcanicHotSpringSulfurPoolDock',
    name: '烬脉火山外缘·硫磺沸泉黑曜石灶钓台',
    nameEn: 'Cinder-Vein Caldera Rim - Sulfur Hot-Spring Stove Dock',
    regionId: 'region_cinder_caldera_rim',
    biome: 'obsidian_fumarole_rift',
    waterType: 'volcanic_sulfur_hotspring',
    x: 268.0,
    y: 9.2,
    z: -568.0,
    yaw: 0.35,
    waterTargetOffset: { dx: 2.8, dy: -0.35, dz: 1.1 },
    difficultyTier: 4,
    recommendedTackleTier: 4,
    starterFriendly: false,
    ambientDesc: '活火山外缘凝结金黄硫磺晶圈的黑曜石地热钓台，一侧天然蒸汽冒泡石灶正温着竹笼，刚钓起的金甲硫磺蟹可就地清蒸御寒抗腐。',
    fishWeights: [
      { fishId: 'fish_volcanic_hotspring_sulfur_crab', weight: 42 },
      { fishId: 'fish_copperanvil_magma_snapper', weight: 32 },
      { fishId: 'fish_travertine_jade_tilapia', weight: 18 },
      { fishId: 'fish_lava_firescale_dragon_carp', weight: 3.8 },
    ],
  },
  {
    id: 'spot_plateau_fault_waterfall_cantilever',
    pierArchetype: 'PlateauCanyonCantileverDeck',
    name: '断层高原裂谷·悬挑原木观瀑钓台',
    nameEn: 'Fault-Plateau Gorge - Cantilevered Waterfall Overlook Deck',
    regionId: 'region_western_fault_plateau',
    biome: 'plateau_fault_canyon',
    waterType: 'plateau_waterfall_plunge',
    x: -486.0,
    y: 11.4,
    z: -196.0,
    yaw: 0.78,
    waterTargetOffset: { dx: 2.4, dy: -0.45, dz: 2.4 },
    difficultyTier: 3,
    recommendedTackleTier: 3,
    starterFriendly: false,
    ambientDesc: '以巨石配重与斜撑原木悬挑于断层高原飞瀑之上的观景钓台，祈风幡旗猎猎作响，潭底冷水细鳞鲑与铁鳞剑鲟逆流腾跃。',
    fishWeights: [
      { fishId: 'fish_plateau_coldwater_finescale_salmon', weight: 44 },
      { fishId: 'fish_ironscale_sword_sturgeon', weight: 22 },
      { fishId: 'fish_emerald_rainbow_trout', weight: 20 },
      { fishId: 'fish_maple_redscale_salmon', weight: 16 },
    ],
  },
  {
    id: 'spot_northpole_glacial_ice_lake',
    pierArchetype: 'HighlandFrostAnglerCabin',
    name: '极北永冻高原·寒镜冰湖挡雪炭火钓棚',
    nameEn: 'Far-North Permafrost Plateau - Glacial Ice-Lake Cabin',
    regionId: 'region_frostspine_far_north',
    biome: 'alpine_snow_ridge',
    waterType: 'glacial_ice_lake',
    x: -286.0,
    y: 10.6,
    z: -574.0,
    yaw: 1.15,
    waterTargetOffset: { dx: 1.4, dy: -0.36, dz: 2.8 },
    difficultyTier: 4,
    recommendedTackleTier: 4,
    starterFriendly: false,
    ambientDesc: '毗邻霜骸冰原边缘的极北冰封大湖，厚木挡雪棚内炭火通红，凿冰下钩可钓获极北霜髓红点鲑与高原冷水细鳞鲑。',
    fishWeights: [
      { fishId: 'fish_glacial_abyss_arctic_char', weight: 32 },
      { fishId: 'fish_plateau_coldwater_finescale_salmon', weight: 28 },
      { fishId: 'fish_frostridge_crystal_taimen', weight: 22 },
      { fishId: 'fish_greyhaven_snow_crab', weight: 18 },
      { fishId: 'fish_king_frostcrown_crystal_taimen', weight: 4.2 },
    ],
  },
]);


/* ============================================================================
 * 5. World Cooking Cauldron Stations (COOKING_STATIONS)
 * ========================================================================== */

const RAW_COOKING_STATIONS = Object.freeze([
  {
    id: 'cauldron_mill_inn_courtyard',
    name: '碎石水车峡谷·橡木桶旅店庭院炖锅',
    regionId: 'anchor_mill_gorge',
    x: 14.2,
    y: 6.5,
    z: 1.6,
    yaw: -1.57,
    stationBonus: 2,
    ambientDesc: '玛格丽特老板娘在橡木桶旅店外廊架设的百年铸铁大锅，香料齐全，火候极其稳定。',
  },
  {
    id: 'cauldron_mill_bridge_campfire',
    name: '碎石水车峡谷·河畔行商营火铁锅',
    regionId: 'anchor_mill_gorge',
    x: -12.6,
    y: 6.0,
    z: 10.8,
    yaw: 0.85,
    stationBonus: 1,
    ambientDesc: '紧邻出生点与石拱桥钓点的旅人营火铁锅，刚钓上来的翠峡虹鳟三步就能直接下锅香煎！',
  },
  {
    id: 'cauldron_crowncrag_guild_canteen',
    name: '鸦冠设防边城·冒险者公会大食堂铁锅',
    regionId: 'anchor_high_town',
    x: 148.5,
    y: 7.25,
    z: -86.5,
    yaw: 0.4,
    stationBonus: 3,
    ambientDesc: '冒险者公会主厨坐镇的巨型三脚炖锅，高汤昼夜翻滚，完美火候大成功率显著提高。',
  },
  {
    id: 'cauldron_greyhaven_pier_tavern',
    name: '灰港河湾·海风栈桥渔夫汤锅',
    regionId: 'settlement_greyhaven_port',
    x: -239.0,
    y: 3.5,
    z: 48.0,
    yaw: -2.1,
    stationBonus: 2,
    ambientDesc: '灰港老水手们炖煮雪蟹奶油浓汤与海鲜烩饭的码头铁锅。',
  },
  {
    id: 'cauldron_copperanvil_forge_hearth',
    name: '铜砧山城·矮人炉火黑啤炖锅',
    regionId: 'settlement_copperanvil_hold',
    x: -214.5,
    y: 9.0,
    z: -191.5,
    yaw: 1.1,
    stationBonus: 3,
    ambientDesc: '借用矮人锻炉余温慢煨的厚壁黑铁锅，慢炖野猪肋排风味无双。',
  },
  {
    id: 'cauldron_goldensheaf_farm_hearth',
    name: '风车麦浪农庄·晒谷坪农家铁锅',
    regionId: 'settlement_goldensheaf_hamlet',
    x: 98.5,
    y: 6.0,
    z: 181.5,
    yaw: -0.7,
    stationBonus: 2,
    ambientDesc: '堆满新鲜黄油、石磨麦粉与高山土豆的田园炊事台。',
  },
  {
    id: 'cauldron_emerald_grove_camp',
    name: '翠环圣林·林间草本野炊锅',
    regionId: 'settlement_emerald_grove',
    x: 231.5,
    y: 6.5,
    z: 38.5,
    yaw: 0.5,
    stationBonus: 2,
    ambientDesc: '使用枯落橡果枝与芳香迷迭香生火的洁净林间汤锅。',
  },
  {
    id: 'cauldron_myconid_spore_camp',
    name: '幽暗天坑·探险者荧光菌汤锅',
    regionId: 'settlement_myconid_grotto',
    x: -71.5,
    y: 3.0,
    z: 231.5,
    yaw: 2.2,
    stationBonus: 1,
    ambientDesc: '地下暗湖畔的探险队营地铁锅，最适合烹制荧光海鲜与菌菇汤品。',
  },
  {
    id: 'cauldron_sunken_abbey_scholar_camp',
    name: '沉钟修道院·学者考察营地行军锅',
    regionId: 'anchor_sunken_abbey',
    x: -140.5,
    y: 5.5,
    z: 131.5,
    yaw: -1.9,
    stationBonus: 1,
    ambientDesc: '古语学者塞巴斯蒂安营帐旁的热汤锅，驱散沼泽寒湿雾气。',
  },
  {
    id: 'cauldron_silverwatch_mess_hall',
    name: '白银守望军塞·骑士团军粮大锅',
    regionId: 'anchor_faction_keep',
    x: 146.5,
    y: 8.5,
    z: 133.0,
    yaw: 0.0,
    stationBonus: 2,
    ambientDesc: '供应整支守望巡逻队的重装军用炖锅，肉食料理分量十足。',
  },
  {
    id: 'cauldron_starfall_observatory_brazier',
    name: '星陨观星高塔·观星台暖炉铜锅',
    regionId: 'settlement_starfall_observatory',
    x: 261.5,
    y: 11.5,
    z: -206.5,
    yaw: -1.2,
    stationBonus: 2,
    ambientDesc: '高塔寒夜观星学者们炙烤松露鹿排与热香料酒的炉台。',
  },
  {
    id: 'cauldron_frostridge_expedition_camp',
    name: '霜脊冰窟·极北猎人避风营锅',
    regionId: 'dungeon_frostridge_crag',
    x: 179.0,
    y: 10.5,
    z: -279.0,
    yaw: 1.6,
    stationBonus: 2,
    ambientDesc: '背靠冰岩架起的烈火铁锅，一口滚烫浓汤便是在风雪中活命的底气。',
  },
]);

/* ============================================================================
 * 5B. 1:1 MacroWorldGraph Shoreline Gradient & Open-Water Yaw Solver
 *     for all 7 Polymorphic 3D Fishing Pier Classes & 20 Continental Docks
 * ========================================================================== */

const _FISHING_CALIBRATION_CACHE = new WeakMap();
let _calibratedForSeed = null;

function _normalizeFishingMacroSeed(rawSeed = 'cinder-crown-sword-coast') {
  const base = String(rawSeed || 'cinder-crown-sword-coast').split('::')[0].trim();
  return base || 'cinder-crown-sword-coast';
}

function _resolveSharedFishingMacroWorld(rawSeed = 'cinder-crown-sword-coast') {
  const seed = _normalizeFishingMacroSeed(rawSeed);
  return typeof MacroWorldGraph.getShared === 'function'
    ? MacroWorldGraph.getShared(seed)
    : new MacroWorldGraph(seed);
}

const _STARTER_GORGE_STRUCTURE_EXCLUSIONS = Object.freeze([
  { id: 'gorge_stone_arch_bridge', x: 0.0, z: 4.5, r: 7.2 },
  { id: 'gorge_upper_plank_bridge', x: 0.0, z: -11.5, r: 6.8 },
  { id: 'gorge_bronze_waterwheel', x: -5.2, z: -5.5, r: 4.6 },
  { id: 'gorge_mill_and_forge', x: -15.5, z: -5.5, r: 8.5 },
  { id: 'gorge_oak_barrel_inn', x: 18.5, z: -2.0, r: 8.8 },
]);

/**
 * Evaluates the 360-degree water/land shoreline gradient at `(wx, wz)` on `macroWorld`
 * and computes the exact Three.js `rotation.y = yaw` (`atan2(-uz, ux)`) so the pier's
 * landward approach (`local -X`) rests firmly on dry walkable shore while its deck,
 * rod tips, moored skiff/schooner, and bobber ripple ring (`local +X`) extend into open deeper water.
 */
export function computeShorelinePierOrientation(macroWorld, wx, wz, options = {}) {
  if (!macroWorld || typeof macroWorld.sampleMacro !== 'function') return null;
  const seaLevel = Number(macroWorld.seaLevel ?? 3.8);
  const isOceanPier = Boolean(options.isOceanPier);
  const isCantilever = Boolean(options.isCantilever);
  const rippleX = Number(options.rippleX ?? 3.25);

  const s0 = macroWorld.sampleMacro(wx, wz);
  if (!s0 || s0.isLava) return null;
  if (isOceanPier && Math.abs(s0.height - seaLevel) > 1.45) return null;
  if (typeof macroWorld.queryRoadAt === 'function' && macroWorld.queryRoadAt(wx, wz)?.isBridge) {
    return null;
  }

  for (let i = 0; i < _STARTER_GORGE_STRUCTURE_EXCLUSIONS.length; i++) {
    const ex = _STARTER_GORGE_STRUCTURE_EXCLUSIONS[i];
    if (Math.hypot(wx - ex.x, wz - ex.z) < ex.r) return null;
  }

  let best = null;
  let bestScore = -Infinity;
  const maxBankRise = isCantilever ? 11.5 : 3.6;
  const maxOriginDelta = isCantilever ? 4.6 : 1.45;

  const tipCache = new Array(32);
  let hasAnyWaterRay = false;
  for (let k = 0; k < 32; k += 4) {
    const theta = (k / 32) * Math.PI * 2;
    const st = macroWorld.sampleMacro(wx + Math.cos(theta) * rippleX, wz + Math.sin(theta) * rippleX);
    tipCache[k] = st;
    if (st && (isOceanPier ? st.isOcean : st.isWater)) {
      hasAnyWaterRay = true;
    }
  }
  if (!hasAnyWaterRay) return null;

  for (let k = 0; k < 32; k++) {
    const theta = (k / 32) * Math.PI * 2;
    const ux = Math.cos(theta);
    const uz = Math.sin(theta);

    // Short-circuit on waterward pier tip probe first before sampling remaining 4 probes
    const sTip = tipCache[k] !== undefined ? tipCache[k] : macroWorld.sampleMacro(wx + ux * rippleX, wz + uz * rippleX);
    if (!sTip) continue;
    if (isOceanPier) {
      if (!sTip.isOcean) continue;
    } else {
      if (!sTip.isWater) continue;
    }

    const waterY = isOceanPier ? seaLevel : Number(sTip.waterY ?? seaLevel);
    if (Math.abs(s0.height - waterY) > maxOriginDelta) continue;
    const tipDepth = waterY - sTip.height;
    if (tipDepth < 0.12) continue;

    // Landward shore probes (-1.5m and -2.8m behind pier pivot) must be dry walkable shore
    const sBack1 = macroWorld.sampleMacro(wx - ux * 1.5, wz - uz * 1.5);
    if (!sBack1 || sBack1.isWater || sBack1.isOcean || sBack1.isLava) continue;
    if (sBack1.height < waterY - 0.04) continue;

    const sBack2 = macroWorld.sampleMacro(wx - ux * 2.8, wz - uz * 2.8);
    if (!sBack2 || sBack2.isWater || sBack2.isOcean || sBack2.isLava) continue;
    if (sBack2.height > waterY + maxBankRise) continue;

    const sMid = macroWorld.sampleMacro(wx + ux * 1.9, wz + uz * 1.9);
    if (!sMid) continue;
    if (!isOceanPier && !sMid.isWater) continue;

    const sCast = macroWorld.sampleMacro(wx + ux * (rippleX + 1.4), wz + uz * (rippleX + 1.4));
    if (!sCast) continue;
    if (isOceanPier && !sCast.isOcean) continue;

    const castDepth = sCast.isWater || sCast.isOcean ? waterY - sCast.height : 0.0;

    // 3. Lateral moored boat clearance (+Z local maps to (-uz, +ux) in Three.js world space)
    const sBoat = macroWorld.sampleMacro(wx + ux * 2.0 - uz * 1.45, wz + uz * 2.0 + ux * 1.45);
    const boatInWater = Boolean(sBoat && (sBoat.isWater || sBoat.isOcean));

    const score =
      tipDepth * 16.0 +
      castDepth * 12.0 +
      (boatInWater ? 18.0 : -8.0) -
      Math.abs(s0.height - waterY) * 10.0 +
      (isCantilever ? Math.max(0.0, sBack2.height - waterY) * 2.4 : 0.0);

    if (score > bestScore) {
      bestScore = score;
      const yaw = Number(Math.atan2(-uz, ux).toFixed(4));
      best = {
        yaw,
        forwardX: ux,
        forwardZ: uz,
        waterSurfaceY: Number(waterY.toFixed(3)),
        deckOriginY: Number((waterY + 0.36).toFixed(3)),
        tipWaterDepthM: Number(tipDepth.toFixed(3)),
        landShoreHeightY: Number(sBack1.height.toFixed(3)),
        boatInWater,
        waterTargetOffset: {
          dx: Number((ux * rippleX).toFixed(2)),
          dy: -0.36,
          dz: Number((uz * rippleX).toFixed(2)),
        },
        score,
      };
    }
  }

  return best;
}

/**
 * Calibrates all 20 continental 3D fishing spots (and 12 outdoor cooking stations) 1:1
 * against `macroWorld`'s real Southern/SW ocean beaches (`SEA_LEVEL_Y = 3.8m`), 4 inland mirror lakes
 * (`39.5m / 22.8m / 12.6m / 5.4m`), Northeast volcanic geothermal streams, Northwest plateau waterfall canyon,
 * and Starter Mill Gorge riverbanks — ensuring every pier's landward end meets dry shore and its waterward
 * deck & rod tips point directly into open water.
 */
export function calibrateFishingSpotsWithMacroWorld(macroWorld = null, rawSpots = null) {
  const mg = macroWorld || _resolveSharedFishingMacroWorld('cinder-crown-sword-coast');
  if (!rawSpots && _FISHING_CALIBRATION_CACHE.has(mg)) {
    return _FISHING_CALIBRATION_CACHE.get(mg).spots;
  }

  const sourceSpots = rawSpots || RAW_FISHING_SPOTS;
  const seaLevel = Number(mg.seaLevel ?? 3.8);
  const lakes = mg.lakes || [];
  const findLake = (sub) => lakes.find((l) => String(l.id || '').includes(sub)) || lakes[0] || null;

  const pools = {
    mill_arch: [],
    mill_plunge: [],
    ocean: [],
    estuary: [],
    lake_glacial: [],
    lake_skyglass: [],
    lake_sylvan: [],
    lake_dawn: [],
    volcano_thermal: [],
    plateau_waterfall: [],
    rivers: [],
  };

  // 1. Starter Mill Gorge fine riverbank scan
  for (let z = 8.0; z <= 16.5; z += 0.75) {
    for (let x = -6.0; x <= 6.5; x += 0.6) pools.mill_arch.push({ x, z });
  }
  for (let z = -9.6; z <= -1.2; z += 0.75) {
    for (let x = -6.0; x <= 6.0; x += 0.6) pools.mill_plunge.push({ x, z });
  }

  // 2. All 4 Inland Mirror Lakes fine shoreline rings (covering natural coves 0.84x..1.16x)
  const lakePairs = [
    ['lake_glacial', findLake('frostspine')],
    ['lake_skyglass', findLake('skyglass')],
    ['lake_sylvan', findLake('sylvan')],
    ['lake_dawn', findLake('dawn')],
  ];
  for (const [key, lk] of lakePairs) {
    if (!lk) continue;
    const rx = Number(lk.rx || lk.radius || 84);
    const rz = Number(lk.rz || lk.radius || 64);
    const cosA = Number(lk.cosA ?? 1);
    const sinA = Number(lk.sinA ?? 0);
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      for (const m of [0.84, 0.89, 0.94, 0.98, 1.02, 1.06, 1.11, 1.16]) {
        const lx = Math.cos(a) * rx * m;
        const lz = Math.sin(a) * rz * m;
        pools[key].push({
          x: lk.x + lx * cosA - lz * sinA,
          z: lk.z + lx * sinA + lz * cosA,
        });
      }
    }
  }

  // 3. All 6 Continental River Reaches, Plateau Escarpment Cascade & NE Volcanic Geothermal Streams
  for (const seg of mg.riverSegments || []) {
    const mx = (seg.ax + seg.bx) * 0.5;
    const mz = (seg.az + seg.bz) * 0.5;
    const len = Math.max(0.1, Math.hypot(seg.vx || 1, seg.vz || 0));
    const nx = -(seg.vz || 0) / len;
    const nz = (seg.vx || 1) / len;
    for (const side of [-1, 1]) {
      for (const off of [-0.4, 0.2, 0.85, 1.5]) {
        const d = (seg.halfWidth || 4.5) + off;
        const pt = { x: mx + nx * d * side, z: mz + nz * d * side };
        pools.rivers.push(pt);
        if (seg.riverId === 'river_plateau_escarpment_cascade' && mx < -300 && mz < -80) {
          pools.plateau_waterfall.push(pt);
        }
        if (mx > 175 && mz < -360) {
          pools.volcano_thermal.push(pt);
        }
        if (mz > 660) {
          pools.estuary.push(pt);
        }
      }
    }
  }

  // 4. Southern & Southwestern Vast Ocean Shoreline (SEA_LEVEL_Y = 3.8m, 2-stage 36m->12m band scan)
  const visitedOceanCells = new Set();
  for (let cz = 250; cz <= 982; cz += 36) {
    for (let cx = -1130; cx <= 1138; cx += 36) {
      const sc = mg.sampleMacro(cx, cz);
      if (!sc || Math.abs(sc.height - seaLevel) > 12.5) continue;
      for (let dz = -12; dz <= 12; dz += 12) {
        const z = cz + dz;
        if (z < 250 || z > 980) continue;
        for (let dx = -12; dx <= 12; dx += 12) {
          const x = cx + dx;
          if (x < -1130 || x > 1130) continue;
          const cellKey = (z - 250) * 4096 + (x + 1130);
          if (visitedOceanCells.has(cellKey)) continue;
          visitedOceanCells.add(cellKey);
          const s = dx === 0 && dz === 0 ? sc : mg.sampleMacro(x, z);
          if (s && Math.abs(s.height - seaLevel) <= 1.25) {
            pools.ocean.push({ x, z });
            if ((s.riverFactor || 0) > 0.08 || Math.abs(x - -485) < 130 || Math.abs(x - 222) < 130) {
              pools.estuary.push({ x, z });
            }
          }
        }
      }
    }
  }

  const lkGlacial = findLake('frostspine') || { x: 158, z: -951 };
  const lkSky = findLake('skyglass') || { x: -631, z: -334 };
  const lkSylvan = findLake('sylvan') || { x: 810, z: 175 };
  const lkDawn = findLake('dawn') || { x: 83, z: 333 };

  const spotTargets = {
    spot_mill_arch_pool: ['mill_arch', -3.6, 12.0],
    spot_mill_plunge_foam: ['mill_plunge', 3.6, -7.2],
    spot_greyhaven_estuary_pier: ['estuary', -485.0, 835.0],
    spot_sunken_abbey_lily_pond: ['rivers', -156.0, 124.0],
    spot_emerald_moonshadow_spring: ['lake_sylvan', lkSylvan.x - 45, lkSylvan.z - 80],
    spot_frostridge_ice_hole: ['lake_glacial', lkGlacial.x + 55, lkGlacial.z - 20],
    spot_myconid_biolum_lake: ['rivers', -145.0, -75.0],
    spot_copperanvil_thermal_canal: ['rivers', -780.0, 195.0],
    spot_goldensheaf_reed_bend: ['lake_dawn', lkDawn.x + 65, lkDawn.z + 20],
    spot_jade_moon_travertine: ['rivers', 420.0, 325.0],
    spot_mist_willow_boardwalk: ['lake_dawn', lkDawn.x - 55, lkDawn.z + 45],
    spot_blackwake_smuggler_cove: ['ocean', -880.0, 620.0],
    spot_broken_galleon_shoal: ['ocean', -260.0, 825.0],
    spot_jade_veil_karst_pool: ['lake_sylvan', lkSylvan.x + 75, lkSylvan.z + 35],
    spot_starfall_astral_mirror: ['lake_skyglass', lkSky.x + 65, lkSky.z - 15],
    spot_cinder_obsidian_rift: ['volcano_thermal', 330.0, -520.0],
    spot_southsea_pelagic_schooner_pier: ['ocean', 196.0, 690.0],
    spot_volcanic_sulfur_hotspring_dock: ['volcano_thermal', 235.0, -760.0],
    spot_plateau_fault_waterfall_cantilever: ['plateau_waterfall', -366.0, -152.0],
    spot_northpole_glacial_ice_lake: ['lake_glacial', lkGlacial.x - 65, lkGlacial.z - 25],
  };

  const placedPiers = [];
  const calibratedSpots = [];
  const orientMemo = new Map();

  for (const raw of sourceSpots) {
    const [primaryPoolKey, tx, tz] = spotTargets[raw.id] || ['rivers', raw.x, raw.z];
    const candidateLists = [pools[primaryPoolKey] || [], pools.rivers];
    const arch = _PIER_ARCHETYPE_SINGLETONS[raw.pierArchetype] || _PIER_ARCHETYPE_SINGLETONS.RiverGorgeTimberAnglerPier;
    const isOceanPier =
      raw.pierArchetype === 'OceanDeepwaterSchoonerPier' || raw.pierArchetype === 'CoastalStoneJettyBeacon';
    const isCantilever = raw.pierArchetype === 'PlateauCanyonCantileverDeck';
    const rippleX = Number(arch?.waterRippleOffset?.x ?? 3.25);
    const modeTag = `${isOceanPier ? 1 : 0}:${isCantilever ? 1 : 0}:${rippleX}`;

    let bestPlacement = null;
    let bestTotalScore = -Infinity;

    for (let listIdx = 0; listIdx < candidateLists.length && !bestPlacement; listIdx++) {
      const pool = candidateLists[listIdx];
      for (let i = 0; i < pool.length; i++) {
        const c = pool[i];
        const minPeerSpacing = raw.id.startsWith('spot_mill_') ? 13.0 : 44.0;
        let tooClose = false;
        for (let p = 0; p < placedPiers.length; p++) {
          if (Math.hypot(c.x - placedPiers[p].x, c.z - placedPiers[p].z) < minPeerSpacing) {
            tooClose = true;
            break;
          }
        }
        if (tooClose) continue;

        const memoKey = `${c.x.toFixed(2)},${c.z.toFixed(2)},${modeTag}`;
        let orient = orientMemo.get(memoKey);
        if (orient === undefined) {
          orient = computeShorelinePierOrientation(mg, c.x, c.z, {
            isOceanPier,
            isCantilever,
            rippleX,
          });
          orientMemo.set(memoKey, orient);
        }
        if (!orient) continue;

        const total = orient.score - Math.hypot(c.x - tx, c.z - tz) * 0.085;
        if (total > bestTotalScore) {
          bestTotalScore = total;
          bestPlacement = { x: c.x, z: c.z, orient };
        }
      }
    }

    if (bestPlacement) {
      const { x, z, orient } = bestPlacement;
      placedPiers.push({ id: raw.id, x, z });
      calibratedSpots.push({
        ...raw,
        x: Number(x.toFixed(2)),
        y: orient.deckOriginY,
        z: Number(z.toFixed(2)),
        yaw: orient.yaw,
        waterSurfaceY: orient.waterSurfaceY,
        landShoreHeightY: orient.landShoreHeightY,
        tipWaterDepthM: orient.tipWaterDepthM,
        waterTargetOffset: orient.waterTargetOffset,
      });
    } else {
      calibratedSpots.push({ ...raw });
    }
  }

  // Calibrate COOKING_STATIONS so every outdoor cauldron sits on dry walkable ground (0 underwater submergence)
  const calibratedStations = RAW_COOKING_STATIONS.map((st) => {
    let sx = st.x;
    let sz = st.z;
    const sm0 = mg.sampleMacro(sx, sz);
    if (sm0 && (sm0.isWater || sm0.isOcean || sm0.isLava)) {
      for (let r = 8; r <= 120; r += 8) {
        let found = false;
        for (let k = 0; k < 16; k++) {
          const a = (k / 16) * Math.PI * 2;
          const cx = sx + Math.cos(a) * r;
          const cz = sz + Math.sin(a) * r;
          const sc = mg.sampleMacro(cx, cz);
          if (sc && !sc.isWater && !sc.isOcean && !sc.isLava && sc.height >= seaLevel + 0.25) {
            sx = Number(cx.toFixed(2));
            sz = Number(cz.toFixed(2));
            found = true;
            break;
          }
        }
        if (found) break;
      }
    }
    const wy =
      typeof mg.getWalkableHeightAt === 'function'
        ? Number(mg.getWalkableHeightAt(sx, sz).toFixed(2))
        : st.y;
    return { ...st, x: sx, y: wy, z: sz };
  });

  if (!rawSpots) {
    _FISHING_CALIBRATION_CACHE.set(mg, {
      spots: calibratedSpots,
      stations: calibratedStations,
    });
  }
  return calibratedSpots;
}

export const FISHING_SPOTS = RAW_FISHING_SPOTS.map((s) => ({ ...s }));
export const FISHING_SPOTS_BY_ID = Object.fromEntries(FISHING_SPOTS.map((s) => [s.id, s]));
export const COOKING_STATIONS = RAW_COOKING_STATIONS.map((st) => ({ ...st }));

/**
 * Re-binds and calibrates `FISHING_SPOTS`, `FISHING_SPOTS_BY_ID` & `COOKING_STATIONS` in-place
 * to any live `MacroWorldGraph` instance so all 7 regional pier classes snap to that seed's
 * exact shoreline & open-water gradient `yaw`.
 */
export function bindFishingMacroWorld(macroWorld) {
  if (!macroWorld || typeof macroWorld.sampleMacro !== 'function') {
    return FISHING_SPOTS;
  }
  calibrateFishingSpotsWithMacroWorld(macroWorld);
  const bundle = _FISHING_CALIBRATION_CACHE.get(macroWorld);
  if (bundle) {
    for (let i = 0; i < bundle.spots.length; i++) {
      const next = bundle.spots[i];
      if (FISHING_SPOTS[i]) {
        Object.assign(FISHING_SPOTS[i], next);
      } else {
        FISHING_SPOTS[i] = next;
      }
      FISHING_SPOTS_BY_ID[next.id] = FISHING_SPOTS[i];
    }
    for (let i = 0; i < bundle.stations.length; i++) {
      const nextSt = bundle.stations[i];
      if (COOKING_STATIONS[i]) {
        Object.assign(COOKING_STATIONS[i], nextSt);
      } else {
        COOKING_STATIONS[i] = nextSt;
      }
    }
  }
  _calibratedForSeed = _normalizeFishingMacroSeed(macroWorld.seed || 'cinder-crown-sword-coast');
  return FISHING_SPOTS;
}

/**
 * Lazily ensures `FISHING_SPOTS`, `FISHING_SPOTS_BY_ID` & `COOKING_STATIONS` are calibrated once
 * against the shared `MacroWorldGraph` instance for `seed` (or an explicitly passed `macroWorld`).
 */
export function ensureFishingSpotsCalibrated(macroWorld = null, seed = 'cinder-crown-sword-coast') {
  if (macroWorld && typeof macroWorld.sampleMacro === 'function') {
    const targetSeed = _normalizeFishingMacroSeed(macroWorld.seed || seed);
    if (_calibratedForSeed === targetSeed && _FISHING_CALIBRATION_CACHE.has(macroWorld)) {
      return FISHING_SPOTS;
    }
    return bindFishingMacroWorld(macroWorld);
  }
  const targetSeed = _normalizeFishingMacroSeed(seed);
  if (_calibratedForSeed === targetSeed) {
    return FISHING_SPOTS;
  }
  const sharedMg = _resolveSharedFishingMacroWorld(targetSeed);
  return bindFishingMacroWorld(sharedMg);
}

export function getFishingCalibratedSeed() {
  return _calibratedForSeed;
}


/* ============================================================================
 * 6. 48 Gatherable / Huntable / Fishable / Farm & Husbandry Ingredients
 *    (COOKING_INGREDIENTS: 32 Classic V10 + 16 Farm/Husbandry Fresh Produce)
 * ========================================================================== */

/* ============================================================================
 * 6B. Underland Pantry 36 Monster Ecological Ingredients
 *     (MONSTER_CULINARY_INGREDIENTS & Ecological Prep Check Rules)
 * ========================================================================== */

export const MONSTER_CULINARY_INGREDIENTS = Object.freeze({
  walking_mushroom_cap: {
    id: 'walking_mushroom_cap',
    name: '走路菇肥厚菌伞',
    nameEn: 'Walking Mushroom Plump Cap',
    category: 'forage',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'fungoid',
    dungeonFloorTier: 1,
    rarity: 'common',
    priceGp: 12,
    sourceDesc: '迷宫浅层潮湿回廊狩猎走路菇采集，严禁水洗以防鲜味流失',
    tags: ['monster_ecology', 'fungus', 'mushroom', 'vegetable', 'umami_base', 'stew_base'],
    ecologyNotesZh: '浅层迷宫最温和的拟态菌类魔物，伞盖褶皱间锁满谷氨酸鲜香，一旦水洗便会流失大半风味。',
    prepMethodId: 'dry_brush_fiber_tear',
    prepMethodLabelZh: '干刷拍孢顺丝手撕',
    prepStepsZh: '严禁用水冲洗，以干布轻拍抖落褶间催眠孢子粉，顺纵向菌丝手撕成厚瓣锁住浓郁菌香。',
    prepSkill: 'survival',
    prepDC: 9,
    bypassGearTag: 'forager_brush_knife',
    rawHazardType: 'spore_bitterness',
    rawHazardDescZh: '未拍净的催眠孢子遇热发苦，食后眼皮沉重微带困倦苦涩',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -10 },
    processedBonusDescZh: '菌香完全释放，汤底鲜度与回血效力翻倍',
    processedBuffMultiplier: 2.0,
  },
  walking_mushroom_foot: {
    id: 'walking_mushroom_foot',
    name: '走路菇脆嫩根足',
    nameEn: 'Walking Mushroom Crisp Root-Foot',
    category: 'vegetable',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'fungoid',
    dungeonFloorTier: 1,
    rarity: 'common',
    priceGp: 11,
    sourceDesc: '走路菇发达的双足菌柄部位，纤维紧实富有杏鲍菇般的爽脆弹劲',
    tags: ['monster_ecology', 'fungus', 'mushroom', 'root_veg', 'vegetable', 'crisp_texture'],
    ecologyNotesZh: '为支撑菌躯行走而高度致密化的菌柄组织，脚底覆有一层踏踩迷宫石砖形成的角质硬皮。',
    prepMethodId: 'pare_sole_callus_julienne',
    prepMethodLabelZh: '削去脚底硬皮纵切',
    prepStepsZh: '以薄刃削净足底深褐色角质硬茧与泥沙，顺运动肌理纵剖成条，猛火快炒脆嫩弹牙。',
    prepSkill: 'survival',
    prepDC: 9,
    bypassGearTag: 'forager_brush_knife',
    rawHazardType: 'earthy_grit',
    rawHazardDescZh: '足底角质硬皮塞牙难嚼，带有迷宫石缝的土腥涩味',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -8 },
    processedBonusDescZh: '脆嫩度与魔素吸收率倍增，赋予充沛步履活力',
    processedBuffMultiplier: 2.0,
  },
  dried_slime_gel_strips: {
    id: 'dried_slime_gel_strips',
    name: '风干史莱姆凝胶面条',
    nameEn: 'Sun-Dried Slime Gelatin Noodle Strips',
    category: 'pantry',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'ooze',
    dungeonFloorTier: 1,
    rarity: 'common',
    priceGp: 14,
    sourceDesc: '摘除魔核后的史莱姆外层高纯胶原凝膜，风干切丝后久煮不烂爽滑似宽粉',
    tags: ['monster_ecology', 'slime', 'gelatin', 'grain', 'flour', 'stew_base', 'noodle'],
    ecologyNotesZh: '史莱姆包覆消化腔的外套胶质层富含弹性多糖，唯有彻底取走中央球形魔核方能终止其酸液分泌。',
    prepMethodId: 'extract_core_air_dry_slice',
    prepMethodLabelZh: '摘除魔核摊平风干切丝',
    prepStepsZh: '先用木夹精准挑出中央魔核，以碱灰水冲去内壁消化液，摊于石板上风干成半透明薄片后切作细面。',
    prepSkill: 'survival',
    prepDC: 10,
    bypassGearTag: 'ash_alkali_strainer',
    rawHazardType: 'acid_tingle',
    rawHazardDescZh: '残余消化弱酸灼刺舌尖，令口腔微麻泛酸',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -12 },
    processedBonusDescZh: '胶质吸饱高汤精华，饱腹回血与抗潮保温能力翻倍',
    processedBuffMultiplier: 2.0,
  },
  slime_digestive_vinegar: {
    id: 'slime_digestive_vinegar',
    name: '史莱姆澄澈酸味浆液',
    nameEn: 'Clarified Slime Citrus-Acid Broth Vinegar',
    category: 'seasoning',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'ooze',
    dungeonFloorTier: 1,
    rarity: 'common',
    priceGp: 10,
    sourceDesc: '史莱姆体内消化液经煮沸灭活滤清后得到的天然果酸风味调味醋露',
    tags: ['monster_ecology', 'slime', 'seasoning', 'acid_sweet', 'aromatic', 'dessert_herb'],
    ecologyNotesZh: '未经灭活的原液能缓慢溶解皮革，但文火煮沸破坏蛋白酶后，会呈现类似青柠与米醋的清爽酸香。',
    prepMethodId: 'filter_bone_simmer_deactivate',
    prepMethodLabelZh: '细纱滤渣文火灭活酶素',
    prepStepsZh: '双层细麻布滤净未消化的骨屑砂砾，微沸三分钟彻底灭活腐蚀酶，冷却后澄澈酸爽提鲜。',
    prepSkill: 'survival',
    prepDC: 10,
    bypassGearTag: 'ash_alkali_strainer',
    rawHazardType: 'acid_tingle',
    rawHazardDescZh: '活性消化酶未灭活，饮后咽喉灼痒泛酸',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -11 },
    processedBonusDescZh: '果酸清香软化肉质纤维，料理提神与抗酸蚀效果翻倍',
    processedBuffMultiplier: 2.0,
  },
  giant_scorpion_white_meat: {
    id: 'giant_scorpion_white_meat',
    name: '迷宫大蝎子雪白钳肉',
    nameEn: 'Dungeon Giant Scorpion Snow-White Pincer Meat',
    category: 'aquatic',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'arachnid_crustacean',
    dungeonFloorTier: 1,
    rarity: 'rare',
    priceGp: 24,
    sourceDesc: '迷宫大蝎子巨鳌与胸腹甲壳下的洁白肌束，慢煮后质感甘甜胜似深海龙虾',
    tags: ['monster_ecology', 'shellfish', 'prawn', 'crab', 'protein', 'white_meat'],
    ecologyNotesZh: '大蝎子虽外形凶悍且尾针剧毒，但其毒腺完全独立于尾节末端，巨钳与步足肌肉富含鲜甜游离氨基酸。',
    prepMethodId: 'sever_tail_venom_crack_carapace',
    prepMethodLabelZh: '斩断尾节毒囊敲壳取肉',
    prepStepsZh: '压住蝎背自尾节第三关节前利落斩断毒囊与输毒管，刀背拍裂巨钳甲壳，剥出完整雪白钳肉并抽去苦肠线。',
    prepSkill: 'sleight_of_hand',
    prepDC: 11,
    bypassGearTag: 'mithril_fillet_knife',
    rawHazardType: 'mild_paralysis',
    rawHazardDescZh: '尾节神经微毒倒流渗入肉丝，食后唇舌与指尖轻微发麻迟钝',
    rawResidualPenalty: { initiativePenalty: -2, bitternessMoralePenalty: -12 },
    processedBonusDescZh: '彻底去毒后迸发纯粹龙虾级甘甜，回血与体魄增益翻倍',
    processedBuffMultiplier: 2.0,
  },
  mimic_crab_claw_meat: {
    id: 'mimic_crab_claw_meat',
    name: '宝箱怪寄居蟹膏腿肉',
    nameEn: 'Mimic Hermit-Crab Plump Leg & Golden Roe',
    category: 'aquatic',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'crustacean_mimic',
    dungeonFloorTier: 2,
    rarity: 'rare',
    priceGp: 30,
    sourceDesc: '寄居于橡木宝箱壳内的拟态甲壳魔物长足与橙黄蟹膏，水煮鲜甜堪比帝王蟹',
    tags: ['monster_ecology', 'shellfish', 'crab', 'golden_roe', 'luxury', 'protein', 'exploration_sense'],
    ecologyNotesZh: '宝箱怪实为以废弃宝箱代壳的巨型陆生寄居蟹，因长期静伏守株待兔，步足积蓄了极高浓度的肌糖原与浓醇蟹黄。',
    prepMethodId: 'wedge_chest_remove_gills_boil',
    prepMethodLabelZh: '铁钎破箱剔腮取膏',
    prepStepsZh: '趁其缩回箱内时楔入铁钎撬裂伪装木板，摘除灰褐色海绵状苦腮与木刺，完整抽出饱满蟹腿肉与金黄内膏。',
    prepSkill: 'sleight_of_hand',
    prepDC: 12,
    bypassGearTag: 'mithril_fillet_knife',
    rawHazardType: 'splinter_bitterness',
    rawHazardDescZh: '腐木箱屑与寒性蟹腮未剔净，腥苦刮嗓且肠胃微寒',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -13 },
    processedBonusDescZh: '帝王蟹级鲜甜与金黄膏香交融，识破伪装与陷阱直觉翻倍',
    processedBuffMultiplier: 2.0,
  },
  living_armor_colony_mollusk: {
    id: 'living_armor_colony_mollusk',
    name: '活动铠甲关节软体贝肉',
    nameEn: 'Living Armor Joint Colony Abalone-Mollusk',
    category: 'aquatic',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'colonial_mollusk',
    dungeonFloorTier: 2,
    rarity: 'rare',
    priceGp: 32,
    sourceDesc: '附着在古代板甲内壁充当肌肉驱动铠甲的群体软体生物，口感介于鲜鲍鱼与肥牡蛎之间',
    tags: ['monster_ecology', 'shellfish', 'protein', 'armor_synergy', 'delicate_fish'],
    ecologyNotesZh: '活动铠甲并非亡灵，而是成百上千只形似鲍鱼的群体软体魔物彼此咬合牵引甲片；久煮会迅速缩水硬如橡胶。',
    prepMethodId: 'pry_plate_scrape_slime_flash_score',
    prepMethodLabelZh: '卸甲贴壳撬肉十字花刀',
    prepStepsZh: '解开护甲皮扣将贴附内壁的软体肌足整块铲出，粗盐搓净黑褐色吸盘粘液，表面轻划十字花刀以便猛火十秒快炒。',
    prepSkill: 'sleight_of_hand',
    prepDC: 12,
    bypassGearTag: 'mithril_fillet_knife',
    rawHazardType: 'rubbery_astringency',
    rawHazardDescZh: '铁锈粘液腺未搓净且受热蜷缩发硬，腥涩铁腥味浓重',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -12 },
    processedBonusDescZh: '脆嫩多汁宛若顶级鲜鲍，护甲防护与格挡减伤增益翻倍',
    processedBuffMultiplier: 2.0,
  },
  mandrake_tuber_root: {
    id: 'mandrake_tuber_root',
    name: '曼德拉草人形块根',
    nameEn: 'Mandrake Anthropomorphic Mana Tuber',
    category: 'vegetable',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'arcane_botanical',
    dungeonFloorTier: 2,
    rarity: 'rare',
    priceGp: 28,
    sourceDesc: '蕴含充沛魔素的人形块根植物，拔取与切配时必须佩戴棉耳塞阻隔致晕尖啸',
    tags: ['monster_ecology', 'vegetable', 'root_veg', 'mana_rich', 'potato', 'stew_base'],
    ecologyNotesZh: '曼德拉草根茎储满淀粉与高纯度活性魔素，出土瞬间的超声波尖啸会震伤听觉神经，去皮慢炖后却粉糯甘甜如蜜薯。',
    prepMethodId: 'cotton_earmuffs_dehead_peel_alkaloid',
    prepMethodLabelZh: '塞耳屏息斩冠削皮去碱',
    prepStepsZh: '全员紧塞棉质耳塞或捂耳屏息，一刀切断发声叶冠，厚削表层灰紫色苦味生物碱外皮，切滚刀块浸入清泉。',
    prepSkill: 'wisdom',
    prepDC: 13,
    bypassGearTag: 'cotton_earmuffs',
    rawHazardType: 'sonic_tinnitus',
    rawHazardDescZh: '余音震荡引发耳鸣头晕，未削净的表皮生物碱令舌根剧苦发麻',
    rawResidualPenalty: { initiativePenalty: -2, bitternessMoralePenalty: -16 },
    processedBonusDescZh: '高纯植物魔素温和化开，法术位恢复与抗石化药效翻倍',
    processedBuffMultiplier: 2.0,
  },
  cockatrice_thigh_cut: {
    id: 'cockatrice_thigh_cut',
    name: '鸡蛇兽紧实腿肉',
    nameEn: 'Cockatrice Firm Drumstick & Thigh Cut',
    category: 'meat',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'draconic_avian',
    dungeonFloorTier: 3,
    rarity: 'rare',
    priceGp: 34,
    sourceDesc: '兼具走地老母鸡浓香与猎禽弹劲的鸡蛇兽大腿肉，慢炖前须完整剥除股侧石化毒囊',
    tags: ['monster_ecology', 'meat', 'poultry', 'white_meat', 'prime_meat', 'protein'],
    ecologyNotesZh: '鸡蛇兽啄击带有的石化毒素储存在喙下与股骨内侧的灰白淋巴囊中，只要不划破囊膜，腿肉本身便是滋补抗石化的上品。',
    prepMethodId: 'excise_petrify_gland_brine_soak',
    prepMethodLabelZh: '剥离石化毒腺淡盐排血',
    prepStepsZh: '沿股骨筋膜小心剥出灰白色石化腺体并深埋，以迷迭香淡盐水浸泡排净残血，切大块入砂锅慢煨酥烂。',
    prepSkill: 'sleight_of_hand',
    prepDC: 13,
    bypassGearTag: 'mithril_fillet_knife',
    rawHazardType: 'petrification_stiffness',
    rawHazardDescZh: '微量石化腺液渗入肉理，食后下颚与指节略感僵硬沉重',
    rawResidualPenalty: { initiativePenalty: -2, bitternessMoralePenalty: -14 },
    processedBonusDescZh: '以毒攻毒转化为天然抗石化抗体，豁免与滋补增益翻倍',
    processedBuffMultiplier: 2.0,
  },
  cockatrice_stone_egg: {
    id: 'cockatrice_stone_egg',
    name: '鸡蛇兽斑纹大卵',
    nameEn: 'Cockatrice Speckled Calcified Giant Egg',
    category: 'dairy',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'draconic_avian',
    dungeonFloorTier: 3,
    rarity: 'rare',
    priceGp: 26,
    sourceDesc: '外壳坚若鹅卵石的鸡蛇兽巨卵，蛋黄比例高达五成且脂香浓郁醇厚',
    tags: ['monster_ecology', 'egg', 'protein', 'baking_base', 'dairy'],
    ecologyNotesZh: '为抵御迷宫捕食者而演化出矿化硬壳，胚盘旁附有一小撮灰斑凝块，挑净后蛋液浓稠度远超寻常家禽蛋。',
    prepMethodId: 'crack_stone_shell_pick_chalaza',
    prepMethodLabelZh: '锤裂石壳挑净灰斑系带',
    prepStepsZh: '以铁锤轻敲赤道线震裂矿化硬壳，用竹箸挑除胚盘灰斑筋膜，加入少许高汤搅打至金黄起泡。',
    prepSkill: 'survival',
    prepDC: 11,
    bypassGearTag: 'ash_alkali_strainer',
    rawHazardType: 'petrification_stiffness',
    rawHazardDescZh: '灰斑系带带有矿化涩感与硫磺气，口感略显粗糙僵涩',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -10 },
    processedBonusDescZh: '金黄蛋液绵密如绸，精神鼓舞与护体增益翻倍',
    processedBuffMultiplier: 2.0,
  },
  barometz_fruit_flesh: {
    id: 'barometz_fruit_flesh',
    name: '植物羊巴罗梅茨果肉',
    nameEn: 'Barometz Vegetable-Lamb Fragrant Chop',
    category: 'meat',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'botanical_mimic',
    dungeonFloorTier: 3,
    rarity: 'epic',
    priceGp: 42,
    sourceDesc: '藤蔓荚果内孕育的奇异拟态植物羔羊果肉，同时拥有蜜苹果清香与法式小羊排的丰沛肉汁',
    tags: ['monster_ecology', 'meat', 'lamb', 'mutton', 'fruit', 'apple', 'prime_meat', 'luxury', 'epic'],
    ecologyNotesZh: '巴罗梅茨以脐带主茎连接母株汲取养分，虽呈小羊形态却属果实组织；若不先截断脐茎放尽青苦树液，果肉便会被涩味浸染。',
    prepMethodId: 'sever_umbilical_vine_peel_fleece',
    prepMethodLabelZh: '截断脐藤放液剥绒取排',
    prepStepsZh: '先钳住根部脐带藤剪断并倒悬沥净青涩草汁，剥开洁白绵绒果壳，带肋状果核整排切下，果香与脂香浑然天成。',
    prepSkill: 'survival',
    prepDC: 13,
    bypassGearTag: 'forager_brush_knife',
    rawHazardType: 'alkaloid_bitterness',
    rawHazardDescZh: '母株脐藤青涩树液倒灌，遮盖了果香并留下草木苦涩',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -14 },
    processedBonusDescZh: '苹果清甜与羔羊脂香完美交响，临时生命与豁免鼓舞翻倍',
    processedBuffMultiplier: 2.0,
  },
  red_dragon_tail_marbled_steak: {
    id: 'red_dragon_tail_marbled_steak',
    name: '深渊炎龙霜降尾排',
    nameEn: 'Abyssal Red Dragon Marbled Tail Steak',
    category: 'meat',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'true_dragon',
    dungeonFloorTier: 5,
    rarity: 'legendary',
    priceGp: 78,
    sourceDesc: '深层霸主炎龙尾根部位布满雪花状魔素脂纹的厚切肉排，蕴含沛然如烘炉的生命热能',
    tags: ['monster_ecology', 'meat', 'red_meat', 'prime_meat', 'spicy_fire', 'anti_cold', 'legendary', 'luxury'],
    ecologyNotesZh: '炎龙尾肌兼具爆发挥击力量与高密度火元素脂肪，逆鳞下的耐火银筋韧如钢索，须重锤断筋并以极高温铁锅瞬间封锁肉汁。',
    prepMethodId: 'trim_fire_tendon_heavy_tenderize',
    prepMethodLabelZh: '剔除耐火龙筋重锤松肉',
    prepStepsZh: '撬去赤红尾鳞并贴骨剔净耐火银色筋膜，以矮人铁肉锤纵横敲松致密龙肌，粗海盐与黑麦酒抓腌醒肉。',
    prepSkill: 'survival',
    prepDC: 15,
    bypassGearTag: 'insulated_dragon_tongs',
    rawHazardType: 'draconic_scald_toughness',
    rawHazardDescZh: '耐火龙筋坚韧难嚼且躁动火魔素灼烫口腔，极易呛咳上火',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -15 },
    processedBonusDescZh: '霜降龙脂入口即化、炉火热流贯通周身，冰火抗性与力量增益翻倍',
    processedBuffMultiplier: 2.0,
  },
  kelpie_brisket: {
    id: 'kelpie_brisket',
    name: '水栖凯尔派肥嫩胸肉',
    nameEn: 'Aquatic Kelpie Rich Marbled Brisket',
    category: 'meat',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'aquatic_beast',
    dungeonFloorTier: 3,
    rarity: 'rare',
    priceGp: 32,
    sourceDesc: '地下湖泊水马魔物凯尔派为抵御冷水而蓄满甘美油脂的厚实胸腩肉',
    tags: ['monster_ecology', 'meat', 'red_meat', 'anti_cold', 'protein', 'stew_base'],
    ecologyNotesZh: '凯尔派体表分泌一层拟态水草的滑腻保护黏液，腥味全集中于表皮黏液腺，内层胸腩实则如冷水和牛般细腻肥美。',
    prepMethodId: 'salt_scrub_mucus_blanch_brisket',
    prepMethodLabelZh: '粗盐刮净水黏液飞水去腥',
    prepStepsZh: '趁鲜抓把灰港粗海盐反复揉刮表皮直至彻底洗去滑腻泥腥层，冷水入锅微沸撇净浮沫，切厚块慢炖出脂。',
    prepSkill: 'survival',
    prepDC: 12,
    bypassGearTag: 'mithril_fillet_knife',
    rawHazardType: 'swamp_fishy_musk',
    rawHazardDescZh: '水栖表皮黏液未刮净，汤汁带有浓重湖泥水腥气',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -12 },
    processedBonusDescZh: '冷水兽脂醇厚不腻，御寒回血与涉水耐力增益翻倍',
    processedBuffMultiplier: 2.0,
  },
  kelpie_kelp_mane: {
    id: 'kelpie_kelp_mane',
    name: '水栖凯尔派海藻鬃丝',
    nameEn: 'Kelpie Symbiotic Kombu-Kelp Mane',
    category: 'forage',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'aquatic_beast',
    dungeonFloorTier: 3,
    rarity: 'common',
    priceGp: 16,
    sourceDesc: '凯尔派颈背共生的深绿宽叶藻鬃，烘干后表面析出天然甘露醇白霜，是绝佳高汤昆布',
    tags: ['monster_ecology', 'vegetable', 'herb', 'umami_base', 'stew_base'],
    ecologyNotesZh: '凯尔派鬃毛实为与魔素共生的巨藻叶片，根部常夹杂湖底细砂与小型水蛭卵囊，洗净轻拭后熬汤鲜度惊人。',
    prepMethodId: 'trim_leech_sacs_rinse_umami_kelp',
    prepMethodLabelZh: '剪除根囊清泉涤砂留霜',
    prepStepsZh: '剪去鬃根附着物并在清水中快速抖洗掉泥砂，晾至微干析出鲜味白霜，冷水下锅慢引海藻高汤。',
    prepSkill: 'survival',
    prepDC: 10,
    bypassGearTag: 'forager_brush_knife',
    rawHazardType: 'earthy_grit',
    rawHazardDescZh: '藻叶褶皱残留细砂硌牙，并带有生水藻涩味',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -9 },
    processedBonusDescZh: '昆布谷氨酸与肉汤产生鲜味协同，高汤滋养效果翻倍',
    processedBuffMultiplier: 2.0,
  },
  almiraj_tenderloin: {
    id: 'almiraj_tenderloin',
    name: '一角兔雪花里脊',
    nameEn: 'Almiraj Horned-Rabbit Tenderloin',
    category: 'meat',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'magical_beast',
    dungeonFloorTier: 2,
    rarity: 'rare',
    priceGp: 26,
    sourceDesc: '迷宫疾行魔物一角兔背脊最柔嫩的两条雪花瘦里脊，高蛋白低脂肪且毫无野兔臊气',
    tags: ['monster_ecology', 'meat', 'rabbit', 'white_meat', 'prime_meat', 'protein'],
    ecologyNotesZh: '一角兔额前螺旋独角连着全身魔力神经，若受惊充血或碰碎角基魔脉，里脊肉便会瞬间紧绷发酸。',
    prepMethodId: 'bypass_horn_nerve_peel_silverskin',
    prepMethodLabelZh: '避开角脉放血剔净银膜',
    prepStepsZh: '避开额骨螺旋角基魔脉利落放血，顺背脊剥下里脊并平刀片去表面白色筋膜，肉质柔嫩如云。',
    prepSkill: 'sleight_of_hand',
    prepDC: 11,
    bypassGearTag: 'mithril_fillet_knife',
    rawHazardType: 'tense_lactic_sourness',
    rawHazardDescZh: '魔脉受激充血导致肉质紧柴发酸，咀嚼费力',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -10 },
    processedBonusDescZh: '嫩滑无筋且饱含迅捷风魔素，移速与先攻增益翻倍',
    processedBuffMultiplier: 2.0,
  },
  dungeon_beetle_honey_sac: {
    id: 'dungeon_beetle_honey_sac',
    name: '迷宫清道夫琥珀蜜囊',
    nameEn: 'Dungeon Scavenger-Beetle Amber Honey Sac',
    category: 'seasoning',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'insectoid',
    dungeonFloorTier: 2,
    rarity: 'rare',
    priceGp: 22,
    sourceDesc: '迷宫储蜜甲虫腹腔内凝结地下花蜜与树液的晶莹琥珀蜜球，甜润芳香胜过地表野蜜',
    tags: ['monster_ecology', 'honey', 'sweet', 'seasoning', 'dessert_fruit', 'baking_base'],
    ecologyNotesZh: '迷宫储蜜甲虫为度过枯竭期会在后腹凝结高纯度花蜜球，但蜜囊紧邻尾端防御臭腺，解剖时稍有不慎便会前功尽弃。',
    prepMethodId: 'pinch_stink_gland_pluck_amber_sac',
    prepMethodLabelZh: '钳闭臭腺完整摘取蜜囊',
    prepStepsZh: '先用细线扎紧甲虫尾节防御腺管，掀开背甲轻托出金珀色储蜜囊，刺破囊衣滤出醇厚琥珀蜜露。',
    prepSkill: 'sleight_of_hand',
    prepDC: 12,
    bypassGearTag: 'mithril_fillet_knife',
    rawHazardType: 'beetle_musk_odor',
    rawHazardDescZh: '微量甲壳防御臭素混入蜜汁，甜味后泛起古怪辛臭',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -14 },
    processedBonusDescZh: '琥珀花蜜纯粹馥郁，烘焙甜点士气与回魔效力翻倍',
    processedBuffMultiplier: 2.0,
  },
  orc_fermented_cheese: {
    id: 'orc_fermented_cheese',
    name: '半兽人地窖发酵奶酪',
    nameEn: 'Orcish Subterranean Cave-Aged Cheese',
    category: 'dairy',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'demihuman_artisan',
    dungeonFloorTier: 2,
    rarity: 'rare',
    priceGp: 24,
    sourceDesc: '迷宫半兽人部落在恒温地下岩窟熟化半年的浓香硬质奶酪，烘烤后拉丝绵长咸鲜醇厚',
    tags: ['monster_ecology', 'dairy', 'cheese', 'cream_cheese', 'baking_base', 'carry_boost'],
    ecologyNotesZh: '半兽人利用迷宫岩洞天然菌群熟化兽乳奶酪，外皮结有厚实的青灰岩霉保护壳，内芯却是琥珀金黄的顶级酪心。',
    prepMethodId: 'scrape_cave_mold_rind_grate_core',
    prepMethodLabelZh: '削净岩霉硬壳刨取金黄酪心',
    prepStepsZh: '以厚背刀削去外层两指宽的青灰杂菌霉壳，取中心温润油亮的熟化酪心切片或刨丝，奶香浓烈诱人。',
    prepSkill: 'survival',
    prepDC: 10,
    bypassGearTag: 'forager_brush_knife',
    rawHazardType: 'mold_rind_bitterness',
    rawHazardDescZh: '外层岩洞杂菌霉壳未削净，入口辛辣苦霉呛鼻',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -11 },
    processedBonusDescZh: '洞藏熟化酪香拉丝浓郁，饱腹负重与连携暴击增益翻倍',
    processedBuffMultiplier: 2.0,
  },
  golden_village_sun_apple: {
    id: 'golden_village_sun_apple',
    name: '地脉永昼日耀金果',
    nameEn: 'Sunlit Cavern Orchard Golden Apple',
    category: 'forage',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'labyrinth_sanctuary',
    dungeonFloorTier: 4,
    rarity: 'epic',
    priceGp: 38,
    sourceDesc: '深井下层永昼果园在天顶魔纹照耀下结出的澄黄金苹果，汁水甘美如琼浆',
    tags: ['monster_ecology', 'fruit', 'apple', 'sweet', 'dessert_fruit', 'mana_rich', 'luxury', 'epic'],
    ecologyNotesZh: '地脉永昼果树根系深扎魔网，果肉蕴含安定心神的温暖光耀魔素，唯独木质果核富集过量苦杏仁魔碱不可同煮。',
    prepMethodId: 'core_leyline_seed_macerate_flesh',
    prepMethodLabelZh: '旋挖地脉木核糖渍金果肉',
    prepStepsZh: '用环形取芯器完整旋出中央木质苦核与种衣，将金黄果肉切丁淋少许柠檬酸露锁色保鲜。',
    prepSkill: 'survival',
    prepDC: 11,
    bypassGearTag: 'forager_brush_knife',
    rawHazardType: 'alkaloid_bitterness',
    rawHazardDescZh: '果核苦杏仁魔碱煮裂渗出，清甜果酱中夹杂苦涩麻舌感',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -10 },
    processedBonusDescZh: '永昼金果的温暖魔素充盈全身，士气与光耀庇护增益翻倍',
    processedBuffMultiplier: 2.0,
  },
  basilisk_breast_cut: {
    id: 'basilisk_breast_cut',
    name: '蛇鸡兽丰腴胸脯肉',
    nameEn: 'Basilisk Plump Tender Breast Fillet',
    category: 'meat',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'draconic_avian',
    dungeonFloorTier: 3,
    rarity: 'rare',
    priceGp: 33,
    sourceDesc: '蛇尾鸡身魔物蛇鸡兽前胸洁白厚实的胸大肌，油脂分布比鸡蛇兽更丰润柔滑',
    tags: ['monster_ecology', 'meat', 'poultry', 'white_meat', 'poison_ward', 'protein'],
    ecologyNotesZh: '蛇鸡兽蛇腹处的墨绿胆囊奇苦无比，剖取鸡胸部位时必须避开胆管防止苦胆破裂污染雪白胸柳。',
    prepMethodId: 'reverse_scale_remove_gall_fillet',
    prepMethodLabelZh: '逆鳞避胆完整片取胸柳',
    prepStepsZh: '自龙骨突外侧下刀避开墨绿色蛇胆囊与毒腺管，完整片下雪白带皮胸脯肉，姜葱酒汁轻揉去腥。',
    prepSkill: 'sleight_of_hand',
    prepDC: 12,
    bypassGearTag: 'mithril_fillet_knife',
    rawHazardType: 'gall_bile_bitterness',
    rawHazardDescZh: '蛇胆苦液微渗染黄肉边，入口苦彻心扉久久不散',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -15 },
    processedBonusDescZh: '鸡胸鲜嫩与蛇肉弹滑兼具，毒素抗性与豁免增益翻倍',
    processedBuffMultiplier: 2.0,
  },
  basilisk_rich_yolk_egg: {
    id: 'basilisk_rich_yolk_egg',
    name: '蛇鸡兽双黄软壳卵',
    nameEn: 'Basilisk Double-Yolk Leathery Egg',
    category: 'dairy',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'draconic_avian',
    dungeonFloorTier: 3,
    rarity: 'rare',
    priceGp: 27,
    sourceDesc: '蛇鸡兽产下的革质软壳双黄卵，橙红双蛋黄油脂丰盈，最宜厚烧玉子或浓汤勾芡',
    tags: ['monster_ecology', 'egg', 'dairy', 'baking_base', 'protein'],
    ecologyNotesZh: '蛇鸡兽卵外覆爬行类特有的柔韧革质软膜，表层粘有巢穴防虫分泌物，须温盐水洗净后再剪开取液。',
    prepMethodId: 'warm_brine_wash_strain_double_yolk',
    prepMethodLabelZh: '温盐洗膜细筛滤出双黄液',
    prepStepsZh: '以温淡盐水搓净革质软壳粘液，剪开小口倒出橙红双黄蛋液，过细筛滤去韧性蛋白膜使口感柔滑如布丁。',
    prepSkill: 'survival',
    prepDC: 11,
    bypassGearTag: 'ash_alkali_strainer',
    rawHazardType: 'leathery_musk',
    rawHazardDescZh: '革壳防虫粘液混入蛋液，带有爬行巢穴腥臊气',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -10 },
    processedBonusDescZh: '双黄脂香层层绽放，专注维持与抗麻痹增益翻倍',
    processedBuffMultiplier: 2.0,
  },
  treasure_bug_coin_pearl_roe: {
    id: 'treasure_bug_coin_pearl_roe',
    name: '宝虫金珠鱼子卵粒',
    nameEn: 'Treasure-Bug Golden Coin-Pearl Roe',
    category: 'aquatic',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'insectoid_mimic',
    dungeonFloorTier: 2,
    rarity: 'epic',
    priceGp: 40,
    sourceDesc: '专门捕食宝箱怪的拟态宝虫腹下怀抱的璀璨金珠颗粒，入口爆浆咸鲜宛如顶级鲟鱼子酱',
    tags: ['monster_ecology', 'shellfish', 'golden_roe', 'luxury', 'exploration_sense', 'epic'],
    ecologyNotesZh: '拟态成金币与宝石串的宝虫实为宝箱怪的天敌，其金币状背甲下簇拥着晶莹金黄卵珠，需剔净铜绿拟态蜡质壳屑。',
    prepMethodId: 'brush_mimic_wax_chill_brine_pearls',
    prepMethodLabelZh: '软刷去蜡冰盐水醒珠',
    prepStepsZh: '用鹅毛软刷从金币背甲下轻扫落金珠粒，投入冰镇淡海盐水中漂去拟态金属蜡屑，颗颗饱满晶亮。',
    prepSkill: 'sleight_of_hand',
    prepDC: 13,
    bypassGearTag: 'ash_alkali_strainer',
    rawHazardType: 'metallic_wax_astringency',
    rawHazardDescZh: '拟态铜锈蜡质薄片残留，咀嚼时带有金属涩味',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -11 },
    processedBonusDescZh: '金珠入口轻爆鲜甜四溢，寻宝感知与幸运增益翻倍',
    processedBuffMultiplier: 2.0,
  },
  bicorn_offal_and_casing: {
    id: 'bicorn_offal_and_casing',
    name: '双角兽鲜嫩内脏与天然肠衣',
    nameEn: 'Bicorn Savory Offal & Natural Sausage Casing',
    category: 'meat',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'magical_beast',
    dungeonFloorTier: 3,
    rarity: 'rare',
    priceGp: 28,
    sourceDesc: '迷宫凶猛双角兽的新鲜心肝肚与柔韧小肠衣，经麦酒香草洗净灌制后烤香扑鼻毫不浪费',
    tags: ['monster_ecology', 'meat', 'red_meat', 'sausage_offal', 'protein', 'carry_boost'],
    ecologyNotesZh: '双角兽内脏富含铁质与高能魔素，唯有趁体温未散时以粗盐面粉翻洗肠衣并剔除苦胆筋络，方能化腥臊为浓香肉肠。',
    prepMethodId: 'flour_ale_invert_wash_mince_stuff',
    prepMethodLabelZh: '麦酒盐粉翻洗灌制鲜肠',
    prepStepsZh: '将肠衣翻转以石磨面粉、粗盐与黑麦酒揉洗三遍至雪白透明，鲜肝与心头肉剔筋剁碎拌入香草紧实灌肠。',
    prepSkill: 'survival',
    prepDC: 12,
    bypassGearTag: 'mithril_fillet_knife',
    rawHazardType: 'offal_gamey_bitterness',
    rawHazardDescZh: '内脏血水与胆筋未净，煎烤后腥臊苦重令人蹙眉',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -14 },
    processedBonusDescZh: '肠衣脆裂肉汁四溅，负重耐力与体质豁免增益翻倍',
    processedBuffMultiplier: 2.0,
  },
  dryad_sweet_bud_flower: {
    id: 'dryad_sweet_bud_flower',
    name: '树精春绽甘蜜花蕾',
    nameEn: 'Dryad Spring-Bloom Nectar Flower Bud',
    category: 'vegetable',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'arcane_botanical',
    dungeonFloorTier: 3,
    rarity: 'rare',
    priceGp: 26,
    sourceDesc: '迷宫树精枝头尚未完全散粉的硕大翠白花蕾，花托肥厚清甜似朝鲜蓟与夜来香的结合',
    tags: ['monster_ecology', 'vegetable', 'herb', 'sweet', 'aromatic', 'mana_rich'],
    ecologyNotesZh: '树精靠散发高浓度魅惑催眠花粉麻痹猎物，但未开裂花蕾内部的嫩花托毫无毒性，摘去雄蕊后焗烤清香绝伦。',
    prepMethodId: 'pinch_hypno_stamens_keep_receptacle',
    prepMethodLabelZh: '湿手摘除催眠雄蕊留嫩萼',
    prepStepsZh: '先蘸清水打湿指尖防花粉飞扬，剥开花瓣精准掐去紫金色致幻雄蕊束，保留肥嫩花托与甘蜜花瓣。',
    prepSkill: 'survival',
    prepDC: 12,
    bypassGearTag: 'forager_brush_knife',
    rawHazardType: 'pollen_drowsiness',
    rawHazardDescZh: '残余致敏魔素花粉呛入鼻腔，连打喷嚏且神思恍惚',
    rawResidualPenalty: { initiativePenalty: -2, bitternessMoralePenalty: -12 },
    processedBonusDescZh: '花蜜清芳涤荡精神疲惫，奥术命中与睡眠免疫增益翻倍',
    processedBuffMultiplier: 2.0,
  },
  dryad_pollen_nectar_gourd: {
    id: 'dryad_pollen_nectar_gourd',
    name: '树精熟化南瓜蜜实',
    nameEn: 'Dryad Ripened Honey-Gourd Fruit',
    category: 'vegetable',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'arcane_botanical',
    dungeonFloorTier: 3,
    rarity: 'rare',
    priceGp: 25,
    sourceDesc: '树精授粉结果后自然落蒂的橙金色饱满蜜瓜实，瓜肉粉糯香甜且满溢纯净生命魔素',
    tags: ['monster_ecology', 'vegetable', 'pumpkin', 'sweet', 'mana_rich', 'stew_base', 'purifying'],
    ecologyNotesZh: '树精果实成熟后外形酷似人形纹南瓜，外皮与中央瓜瓤纤维含有驱虫苦苷，挖净瓤丝后炖汤能安抚躁动灵体。',
    prepMethodId: 'scoop_bitter_pith_steam_cubed_gourd',
    prepMethodLabelZh: '挖净苦味瓜瓤削皮切块',
    prepStepsZh: '剖开坚硬人形纹瓜壳，用铁勺彻底刮净中央苦味海绵瓤丝与硬籽，削去绿斑青皮取澄黄绵密厚瓜肉。',
    prepSkill: 'survival',
    prepDC: 11,
    bypassGearTag: 'forager_brush_knife',
    rawHazardType: 'alkaloid_bitterness',
    rawHazardDescZh: '中央瓜瓤苦苷融入浓汤，回味发苦锁喉',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -10 },
    processedBonusDescZh: '粉糯瓜肉释放纯净生命灵气，驱灵净化与回血效力翻倍',
    processedBuffMultiplier: 2.0,
  },
  golem_field_mana_cabbage: {
    id: 'golem_field_mana_cabbage',
    name: '魔像菜园魔素卷心菜',
    nameEn: 'Earth-Golem Back-Garden Mana Cabbage',
    category: 'vegetable',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'construct_symbiont',
    dungeonFloorTier: 3,
    rarity: 'common',
    priceGp: 18,
    sourceDesc: '扎根于古老泥土魔像宽阔背脊沃土层的新鲜翠绿卷心菜，长期受魔像核心滋养清脆回甘',
    tags: ['monster_ecology', 'vegetable', 'herb', 'crisp_texture', 'stew_base', 'purifying'],
    ecologyNotesZh: '泥土魔像巡逻迷宫时背脊腐殖土不断翻松透气，产出的蔬菜品质极佳，仅外层包叶嵌有魔像运转震落的符文黏土砂。',
    prepMethodId: 'peel_rune_clay_leaves_ice_crisp',
    prepMethodLabelZh: '剥去符文泥叶清泉浸脆',
    prepStepsZh: '剥除最外三层裹满符文黏土的老叶，对剖切去硬芯后逐片冲净叶脉细砂，手撕大片保留爽脆汁水。',
    prepSkill: 'survival',
    prepDC: 9,
    bypassGearTag: 'forager_brush_knife',
    rawHazardType: 'earthy_grit',
    rawHazardDescZh: '叶缝残留魔像符文黏土砂砾，咀嚼牙碜微涩',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -8 },
    processedBonusDescZh: '大地魔素清甜爽口，战后生命恢复与解毒增益翻倍',
    processedBuffMultiplier: 2.0,
  },
  giant_bat_wing_fillet: {
    id: 'giant_bat_wing_fillet',
    name: '迷宫大蝙蝠滑嫩胸翼肉',
    nameEn: 'Dungeon Giant Bat Tender Pectoral Fillet',
    category: 'meat',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'cavern_beast',
    dungeonFloorTier: 1,
    rarity: 'common',
    priceGp: 16,
    sourceDesc: '迷宫大蝙蝠发达胸大肌片下的暗红嫩肉柳，挂糊酥炸后外脆里嫩毫无腥气',
    tags: ['monster_ecology', 'meat', 'poultry', 'protein', 'darkvision_boost'],
    ecologyNotesZh: '大蝙蝠终生悬飞练就了极细腻的胸肌纤维，异味仅来自翼膜皮革与腋下定位麝香腺，精准剥皮去腺后鲜美胜过乳鸽。',
    prepMethodId: 'skin_wing_membrane_excise_musk',
    prepMethodLabelZh: '剥除翼膜摘净腋下麝香腺',
    prepStepsZh: '趁鲜剥离黑褐色革质翼膜，摘除翼根两粒黄豆大小的麝香臭腺，以蒜汁与麦酒轻腌去尽洞穴潮气。',
    prepSkill: 'sleight_of_hand',
    prepDC: 11,
    bypassGearTag: 'mithril_fillet_knife',
    rawHazardType: 'cavern_musk',
    rawHazardDescZh: '腋下麝香腺未摘净，热油烹炸后泛起洞穴蝠群臊气',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -12 },
    processedBonusDescZh: '肉质细嫩如炸乳鸽，夜视感知与闪避先攻增益翻倍',
    processedBuffMultiplier: 2.0,
  },
  harpy_golden_egg: {
    id: 'harpy_golden_egg',
    name: '鹰身女妖高崖金斑巨卵',
    nameEn: 'Harpy Cliff-Nest Golden-Flecked Giant Egg',
    category: 'dairy',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'winged_monstrosity',
    dungeonFloorTier: 4,
    rarity: 'rare',
    priceGp: 32,
    sourceDesc: '迷宫断崖巢穴采集的硕大金斑鸟卵，蛋白打发后蓬松如云朵，是石窑舒芙蕾的梦幻主材',
    tags: ['monster_ecology', 'egg', 'dairy', 'baking_base', 'luxury'],
    ecologyNotesZh: '鹰身女妖巨卵蛋白富含高弹性白蛋白，能锁住数倍空气；但蛋壳气孔常吸附崖巢腐羽粉尘，需仔细擦净并分蛋控温。',
    prepMethodId: 'wipe_feather_dust_separate_whip',
    prepMethodLabelZh: '盐布拭壳分蛋冷打蛋白霜',
    prepStepsZh: '用淡盐湿布擦净金斑蛋壳表面羽粉再破壳，将蛋黄与清亮蛋白彻底分离，铜盆打发至立起细腻雪白弯钩。',
    prepSkill: 'sleight_of_hand',
    prepDC: 12,
    bypassGearTag: 'ash_alkali_strainer',
    rawHazardType: 'feather_sulfur_odor',
    rawHazardDescZh: '崖巢羽粉混入蛋清且受热过猛，产生刺鼻硫化氢蛋腥味',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -11 },
    processedBonusDescZh: '云朵般轻盈绵密入口即化，轻身缓落与敏捷豁免增益翻倍',
    processedBuffMultiplier: 2.0,
  },
  minotaur_aged_ribeye: {
    id: 'minotaur_aged_ribeye',
    name: '牛头人地脉熟成眼肉',
    nameEn: 'Labyrinth Minotaur-Bull Dry-Aged Ribeye',
    category: 'meat',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'labyrinth_beast',
    dungeonFloorTier: 4,
    rarity: 'epic',
    priceGp: 48,
    sourceDesc: '迷宫深层巨型魔牛背最长肌切出的厚实霜降肋眼排，肌红蛋白与大理石脂花交织如艺术品',
    tags: ['monster_ecology', 'meat', 'red_meat', 'prime_meat', 'carry_boost', 'epic'],
    ecologyNotesZh: '深层迷宫魔牛长期在高压魔素环境中冲撞奔行，肋眼肌束蕴藏惊人爆发力，须吊挂排酸并削去外层风干硬壳方显极致柔嫩。',
    prepMethodId: 'hang_drain_trim_pellicle_rest',
    prepMethodLabelZh: '排酸修去风干硬边醒肉',
    prepStepsZh: '将厚切肋眼静置排尽淤血，平刀修除表面暗褐色风干硬膜保留洁白牛脂边，下锅前室温回温二十分钟。',
    prepSkill: 'survival',
    prepDC: 13,
    bypassGearTag: 'mithril_fillet_knife',
    rawHazardType: 'iron_blood_gamey',
    rawHazardDescZh: '未排酸淤血遇高温凝结发黑，带有铁锈血腥与粗糙咬感',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -13 },
    processedBonusDescZh: '熟成牛脂焦香爆汁，近战重击与破甲削韧增益翻倍',
    processedBuffMultiplier: 2.0,
  },
  minotaur_cream_milk: {
    id: 'minotaur_cream_milk',
    name: '牛头人牧群浓醇鲜乳',
    nameEn: 'Labyrinth Aurochs Rich Cream-Milk',
    category: 'dairy',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'labyrinth_beast',
    dungeonFloorTier: 4,
    rarity: 'rare',
    priceGp: 24,
    sourceDesc: '地下草甸驯养魔牛产出的高乳脂浓白鲜奶，静置片刻即可凝出半指厚的黄金奶皮',
    tags: ['monster_ecology', 'dairy', 'milk', 'butter', 'baking_base', 'sweet'],
    ecologyNotesZh: '地下魔牛鲜乳乳脂率高达普通牛奶两倍以上，但生乳中含有活跃的迷宫蕨类发酵菌，直接生饮易致肠鸣腹胀。',
    prepMethodId: 'double_cloth_strain_gentle_pasteurize',
    prepMethodLabelZh: '细纱双滤文火微沸凝脂',
    prepStepsZh: '双层细纱滤去地下蕨草碎屑，铜锅文火边搅边温至锅边冒起细密奶泡，既灭除杂菌又锁住浓郁乳脂甜香。',
    prepSkill: 'survival',
    prepDC: 10,
    bypassGearTag: 'ash_alkali_strainer',
    rawHazardType: 'raw_lactose_bloat',
    rawHazardDescZh: '生乳杂菌与蕨草腥气未除，饮后腹胀咕噜作响',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -9 },
    processedBonusDescZh: '乳香醇厚丝滑暖胃，全能力检定与士气恢复增益翻倍',
    processedBuffMultiplier: 2.0,
  },
  giant_parasite_kabayaki_fillet: {
    id: 'giant_parasite_kabayaki_fillet',
    name: '克拉肯巨型寄生虫肥美腹柳',
    nameEn: 'Kraken Giant-Parasite Eel-Like Belly Fillet',
    category: 'aquatic',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'abyssal_aquatic',
    dungeonFloorTier: 4,
    rarity: 'rare',
    priceGp: 35,
    sourceDesc: '寄生于深海海妖体内的腕粗长条水生生物，去净内腔后皮脂肥糯酷似极品大河鳗',
    tags: ['monster_ecology', 'fish', 'eel', 'protein', 'pelagic_ocean'],
    ecologyNotesZh: '虽名为寄生虫令法师闻之色变，实则终身吸食克拉肯高纯体液长大，毫无泥沙杂味；必须高温彻底炙熟并刷浓酱蒲烧。',
    prepMethodId: 'butterfly_gut_skewer_high_sear',
    prepMethodLabelZh: '背剖清腔竹签穿定高温炙透',
    prepStepsZh: '沿背脊一刀平剖到底，彻底刮净内腔消化管与白膜，以竹签横穿定型防卷曲，炭火逼出多余皮下肥油至金黄焦脆。',
    prepSkill: 'sleight_of_hand',
    prepDC: 13,
    bypassGearTag: 'mithril_fillet_knife',
    rawHazardType: 'undercooked_mucus_nausea',
    rawHazardDescZh: '皮下粘膜未炙透且外观扭曲，心理抵触与油腻感大增',
    rawResidualPenalty: { initiativePenalty: -2, bitternessMoralePenalty: -16 },
    processedBonusDescZh: '色泽红亮宛若百年老店蒲烧鳗重，破韧与涉水增益翻倍',
    processedBuffMultiplier: 2.0,
  },
  kraken_tentacle_sucker_slice: {
    id: 'kraken_tentacle_sucker_slice',
    name: '深海克拉肯脆弹吸盘片',
    nameEn: 'Abyssal Kraken Crisp Tentacle Sucker Slices',
    category: 'aquatic',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'abyssal_aquatic',
    dungeonFloorTier: 4,
    rarity: 'epic',
    priceGp: 44,
    sourceDesc: '深渊巨型海妖触腕末端的雪白玉质吸盘肉片，捶松薄切后清炖爽脆弹牙鲜美绝伦',
    tags: ['monster_ecology', 'shellfish', 'squid', 'pelagic_ocean', 'protein', 'epic'],
    ecologyNotesZh: '克拉肯腕足胶原纤维粗壮惊人，且每个吸盘外缘嵌有一圈锋利角质锯齿环，必须逐一抠除齿环并木槌捶松方能入口。',
    prepMethodId: 'pop_chitin_teeth_mallet_thin_slice',
    prepMethodLabelZh: '抠除吸盘齿环木槌松肌薄切',
    prepStepsZh: '用刀尖逐个挑出吸盘边缘锯齿状角质硬环，木槌反复拍打切断粗韧胶原束，斜刀片成透光薄雪花片。',
    prepSkill: 'sleight_of_hand',
    prepDC: 14,
    bypassGearTag: 'mithril_fillet_knife',
    rawHazardType: 'chitin_ring_scratch',
    rawHazardDescZh: '残留吸盘角质齿环刮伤口腔，且腕肉韧如车轮牛皮',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -13 },
    processedBonusDescZh: '薄片遇热微卷脆嫩鲜甜，高阶法术位与元素抗性增益翻倍',
    processedBuffMultiplier: 2.0,
  },
  undine_pure_mana_spring_water: {
    id: 'undine_pure_mana_spring_water',
    name: '温蒂妮高纯魔素灵泉',
    nameEn: 'Undine Stabilized High-Mana Spring Water',
    category: 'brew',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'elemental',
    dungeonFloorTier: 4,
    rarity: 'epic',
    priceGp: 36,
    sourceDesc: '水元素精灵温蒂妮消散或赠予的高浓度液态魔素泉水，熬汤炖菜可令食材魔力完全觉醒',
    tags: ['monster_ecology', 'brew', 'mana_rich', 'stew_base', 'frost', 'purifying', 'epic'],
    ecologyNotesZh: `刚采集的温蒂妮泉水中仍有躁动的水元素漩涡，直接饮用会冻伤经脉；以${TERM_VEINSILVER}勺文火搅煮安抚后则化作甘冽灵泉。`,
    prepMethodId: 'silver_ladle_calm_mana_simmer',
    prepMethodLabelZh: '银勺导魔文火平息元素漩涡',
    prepStepsZh: '置入洁净铜锅中以银勺顺时针轻搅导流，文火慢温至表层蓝光泡沫尽数敛入水中，泉质甘冽温润。',
    prepSkill: 'wisdom',
    prepDC: 13,
    bypassGearTag: 'silver_ladle',
    rawHazardType: 'elemental_chill_shock',
    rawHazardDescZh: '躁动水魔素未平息，入腹寒气乱窜令牙关打颤',
    rawResidualPenalty: { initiativePenalty: -2, bitternessMoralePenalty: -12 },
    processedBonusDescZh: '液态魔素温顺融入汤底，法术豁免难度与回魔效力翻倍',
    processedBuffMultiplier: 2.0,
  },
  hippogriff_keel_breast: {
    id: 'hippogriff_keel_breast',
    name: '鹰马龙骨厚切胸肉',
    nameEn: 'Hippogriff Keel-Bone Dual-Texture Breast',
    category: 'meat',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'winged_beast',
    dungeonFloorTier: 4,
    rarity: 'rare',
    priceGp: 36,
    sourceDesc: '前鹰后马魔物鹰马胸骨两侧兼具飞禽清鲜与骏马醇厚的双色胸肉，剁馅包饺汤汁丰盈',
    tags: ['monster_ecology', 'meat', 'poultry', 'red_meat', 'prime_meat', 'protein'],
    ecologyNotesZh: '鹰马前胸汇聚猛禽白肌与走兽红肌两种纤维，收缩温度截然不同，整块混煮易外柴内生，分肌细斩调馅最为精妙。',
    prepMethodId: 'separate_dual_muscle_herb_mince',
    prepMethodLabelZh: '分离红白双肌香草盐水打馅',
    prepStepsZh: '顺胸骨交界膜拆开禽白肉与兽红肉，剔净粗筋后分别细斩，分三次打入葱姜香草水搅上劲，鲜嫩爆汁。',
    prepSkill: 'sleight_of_hand',
    prepDC: 12,
    bypassGearTag: 'mithril_fillet_knife',
    rawHazardType: 'uneven_dry_fibers',
    rawHazardDescZh: '红白双态肌理受热不均，白肉干柴塞牙且交界筋膜难嚼',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -10 },
    processedBonusDescZh: '禽鲜与兽香完美融合爆汁，跳跃机动与攻击命中增益翻倍',
    processedBuffMultiplier: 2.0,
  },
  griffon_marbled_sirloin: {
    id: 'griffon_marbled_sirloin',
    name: '狮鹫高天霜降西冷',
    nameEn: 'Sky-Peak Griffon Marbled Sirloin Cut',
    category: 'meat',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'winged_beast',
    dungeonFloorTier: 5,
    rarity: 'epic',
    priceGp: 54,
    sourceDesc: '天空霸主狮鹫后腰部位极其珍罕的霜降西冷肉排，浓缩了百兽之王的雄浑气血与高空清冽脂香',
    tags: ['monster_ecology', 'meat', 'red_meat', 'prime_meat', 'luxury', 'epic'],
    ecologyNotesZh: '狮鹫羽毛与狮毛过渡带藏有防水尾脂腺，气味浓烈；必须精准剜除腺体并以野莓果酸轻度软化高密度肌纤维。',
    prepMethodId: 'excise_preen_gland_berry_age',
    prepMethodLabelZh: '剜除防水脂腺野莓果酸醒肉',
    prepStepsZh: '贴皮剜净腰侧两枚防水尾脂腺，在脂边切浅花刀防卷，抹少许野莓汁与粗海盐低温静置软化肌理。',
    prepSkill: 'sleight_of_hand',
    prepDC: 14,
    bypassGearTag: 'mithril_fillet_knife',
    rawHazardType: 'avian_preen_musk',
    rawHazardDescZh: '猛禽防水尾脂腺臊味渗入肉排，掩盖了高贵脂香',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -14 },
    processedBonusDescZh: '王者气血充盈四肢百骸，暴击重创与无畏士气增益翻倍',
    processedBuffMultiplier: 2.0,
  },
  flame_salamander_belly_fat: {
    id: 'flame_salamander_belly_fat',
    name: '炎蜥蜴熔岩凝脂腹肉',
    nameEn: 'Flame-Salamander Magma Belly Lard & Crisp Cut',
    category: 'seasoning',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'fire_reptile',
    dungeonFloorTier: 4,
    rarity: 'rare',
    priceGp: 29,
    sourceDesc: '栖息于熔岩裂隙的炎蜥蜴腹部金红脂肉，冷锅慢煸出的琥珀火脂香彻百步且久置不凝',
    tags: ['monster_ecology', 'meat', 'oil', 'cooking_fat', 'spicy_fire', 'anti_cold', 'seasoning'],
    ecologyNotesZh: '炎蜥蜴腹鳞缝隙常嵌有火山硫磺结晶，直接入热锅会炸起呛人毒烟；刮鳞净洗后冷锅慢熬可得顶级耐高温金红香脂。',
    prepMethodId: 'scrape_sulfur_scales_cold_render',
    prepMethodLabelZh: '刮净硫磺腹鳞冷锅慢逼火脂',
    prepStepsZh: '用钝刀逆刮尽腹皮细鳞间的黄色硫磺晶粒，切小丁冷水下锅慢火逼出澄澈金红脂油与酥脆油渣。',
    prepSkill: 'survival',
    prepDC: 12,
    bypassGearTag: 'insulated_dragon_tongs',
    rawHazardType: 'sulfur_throat_burn',
    rawHazardDescZh: '鳞缝硫磺火毒未净，油烟辛辣呛嗓令咽喉灼痛',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -12 },
    processedBonusDescZh: '金红火脂焦香扑鼻，火焰附伤与严寒减伤增益翻倍',
    processedBuffMultiplier: 2.0,
  },
  ice_golem_shaved_rime_crystal: {
    id: 'ice_golem_shaved_rime_crystal',
    name: '冰魔像核心雾凇碎冰',
    nameEn: 'Ice-Golem Core Millennial Rime Shaved Ice',
    category: 'forage',
    isMonsterEcologyIngredient: true,
    monsterFamily: 'construct_elemental',
    dungeonFloorTier: 4,
    rarity: 'rare',
    priceGp: 28,
    sourceDesc: '冰魔像魔核外围凝结千年的无瑕魔素雾凇晶层，刨削后如鹅毛初雪般绵密清甜久不融化',
    tags: ['monster_ecology', 'frost', 'sweet', 'dessert_fruit', 'mana_rich'],
    ecologyNotesZh: '冰魔像躯干外层冰甲混有冻土碎石与锋利符文冰刺，唯独贴近魔核半尺内的雾凇层纯净无瑕、入口即化。',
    prepMethodId: 'chisel_core_rime_finely_shave',
    prepMethodLabelZh: '避开符文碎石精刨雾凇雪花',
    prepStepsZh: `敲开外层混砂冰甲，仅取魔核外围乳白雾凇晶块，用${TERM_VEINSILVER}刨刀逆纹推刨成云絮般绵密的雪花冰山。`,
    prepSkill: 'sleight_of_hand',
    prepDC: 12,
    bypassGearTag: 'silver_ladle',
    rawHazardType: 'rune_gravel_frostbite',
    rawHazardDescZh: '夹杂锋利符文碎冰碴，冻痛牙龈且咯牙冰冷',
    rawResidualPenalty: { initiativePenalty: -1, bitternessMoralePenalty: -11 },
    processedBonusDescZh: '千年魔素雪花冰沁人心脾，酷暑免疫与回魔提速增益翻倍',
    processedBuffMultiplier: 2.0,
  },
});

export const MONSTER_CULINARY_INGREDIENT_LIST = Object.freeze(
  Object.values(MONSTER_CULINARY_INGREDIENTS)
);

export const COOKING_INGREDIENTS = Object.freeze({
  // --- 12 Aquatic Ingredients (linked from FISH_ENCYCLOPEDIA) ---
  ing_rainbow_trout_fillet: {
    id: 'ing_rainbow_trout_fillet',
    name: '翠峡鲜鳟鱼柳',
    category: 'aquatic',
    rarity: 'common',
    priceGp: 8,
    sourceDesc: '垂钓【翠峡虹鳟】【金穗镜鲤】或渔市购买',
    tags: ['fish', 'freshwater', 'delicate_fish', 'protein'],
  },
  ing_stream_sweetfish: {
    id: 'ing_stream_sweetfish',
    name: '溪流香鱼鲜肉',
    category: 'aquatic',
    rarity: 'common',
    priceGp: 6,
    sourceDesc: '垂钓【黄金溪哥】【跌水白沫鳅】【瑶月玉鳞罗非】',
    tags: ['fish', 'freshwater', 'small_fish', 'protein'],
  },
  ing_sturgeon_iron_cut: {
    id: 'ing_sturgeon_iron_cut',
    name: '剑鲟与大鱼厚切腩',
    category: 'aquatic',
    rarity: 'rare',
    priceGp: 24,
    sourceDesc: '垂钓【铁鳞剑鲟】【龙骨琥珀比目鱼】【翠帘碧鳍雀鳝】【烟柳长须鲶】',
    tags: ['fish', 'prime_fish', 'fatty_fish', 'protein'],
  },
  ing_greyhaven_salmon: {
    id: 'ing_greyhaven_salmon',
    name: '灰港红肉银鲑',
    category: 'aquatic',
    rarity: 'common',
    priceGp: 14,
    sourceDesc: '垂钓【灰港银鲑】【黑帆剃刀梭鱼】或灰港码头购买',
    tags: ['fish', 'salmon', 'fatty_fish', 'marine', 'protein'],
  },
  ing_blue_claw_prawn: {
    id: 'ing_blue_claw_prawn',
    name: '河湾巨型青钳虾仁',
    category: 'aquatic',
    rarity: 'common',
    priceGp: 12,
    sourceDesc: '垂钓【巨型河湾青钳虾】或灰港渔市购买',
    tags: ['shellfish', 'prawn', 'seafood', 'protein'],
  },
  ing_snow_crab_leg: {
    id: 'ing_snow_crab_leg',
    name: '霜甲雪蟹饱满蟹腿',
    category: 'aquatic',
    rarity: 'rare',
    priceGp: 32,
    sourceDesc: '垂钓【灰港霜甲雪蟹】',
    tags: ['shellfish', 'crab', 'seafood', 'frost', 'protein'],
  },
  ing_abbey_glow_eel: {
    id: 'ing_abbey_glow_eel',
    name: '沉钟幽光鳗柳',
    category: 'aquatic',
    rarity: 'rare',
    priceGp: 28,
    sourceDesc: '垂钓【沉钟幽光盲鳗】【鬼火芦荡电鳗】',
    tags: ['fish', 'eel', 'bioluminescent', 'seafood', 'protein'],
  },
  ing_lantern_squid_mantle: {
    id: 'ing_lantern_squid_mantle',
    name: '夜光乌贼花刀肉',
    category: 'aquatic',
    rarity: 'rare',
    priceGp: 30,
    sourceDesc: '垂钓【天坑夜光水母乌贼】【幽暗紫晶鹦鹉螺】',
    tags: ['shellfish', 'squid', 'seafood', 'bioluminescent', 'protein'],
  },
  ing_magma_red_snapper: {
    id: 'ing_magma_red_snapper',
    name: '铜砧熔岩红鲷',
    category: 'aquatic',
    rarity: 'rare',
    priceGp: 34,
    sourceDesc: '垂钓【铜砧熔岩红鲷】',
    tags: ['fish', 'prime_fish', 'spicy_fire', 'thermal', 'protein'],
  },
  ing_frostridge_crystal_taimen: {
    id: 'ing_frostridge_crystal_taimen',
    name: '霜脊冰晶哲罗鲑腹肉',
    category: 'aquatic',
    rarity: 'epic',
    priceGp: 68,
    sourceDesc: '垂钓史诗【霜脊冰晶哲罗鲑】',
    tags: ['fish', 'salmon', 'prime_fish', 'frost', 'epic_ingredient', 'protein'],
  },
  ing_moonlight_astral_fillet: {
    id: 'ing_moonlight_astral_fillet',
    name: '星月灵泉锦鲤雪花片',
    category: 'aquatic',
    rarity: 'epic',
    priceGp: 64,
    sourceDesc: '垂钓【翠环月光锦鲤】【星陨星斑红点鲑】【沉钟镇魂白玉鲤】',
    tags: ['fish', 'delicate_fish', 'arcane', 'epic_ingredient', 'protein'],
  },
  ing_emperor_golden_roe_belly: {
    id: 'ing_emperor_golden_roe_belly',
    name: '传说鱼王黄金腹肉与鱼籽',
    category: 'aquatic',
    rarity: 'legendary',
    priceGp: 220,
    sourceDesc: '钓获四大【传说鱼王】专属产出',
    tags: ['fish', 'legendary_fish', 'prime_fish', 'seafood', 'royal_feast', 'protein'],
  },

  // --- 6 Hunted Meat & Poultry Ingredients ---
  ing_wild_boar_ribs: {
    id: 'ing_wild_boar_ribs',
    name: '碎石林野猪厚肋排',
    category: 'meat',
    rarity: 'common',
    priceGp: 14,
    sourceDesc: '野外狩猎野猪或旅店肉铺购买',
    tags: ['meat', 'boar', 'red_meat', 'protein'],
  },
  ing_highland_venison_loin: {
    id: 'ing_highland_venison_loin',
    name: '高地牡鹿鲜嫩里脊',
    category: 'meat',
    rarity: 'rare',
    priceGp: 26,
    sourceDesc: '高地林间狩猎或鸦冠城猎户购买',
    tags: ['meat', 'venison', 'red_meat', 'prime_meat', 'protein'],
  },
  ing_plump_fowl_thigh: {
    id: 'ing_plump_fowl_thigh',
    name: '金穗散养肥鸡腿',
    category: 'meat',
    rarity: 'common',
    priceGp: 10,
    sourceDesc: '风车麦浪农庄与橡木桶旅店购买',
    tags: ['meat', 'poultry', 'protein'],
  },
  ing_frost_bison_brisket: {
    id: 'ing_frost_bison_brisket',
    name: '霜脊雪原牦牛胸肉',
    category: 'meat',
    rarity: 'rare',
    priceGp: 28,
    sourceDesc: '霜脊高地狩猎或白银军塞补给官购买',
    tags: ['meat', 'beef', 'red_meat', 'prime_meat', 'protein'],
  },
  ing_basilisk_tenderloin: {
    id: 'ing_basilisk_tenderloin',
    name: '深渊魔兽霜纹里脊',
    category: 'meat',
    rarity: 'epic',
    priceGp: 58,
    sourceDesc: '讨伐精英魔兽与迷宫巨兽战利品解剖',
    tags: ['meat', 'monster_meat', 'red_meat', 'prime_meat', 'epic_ingredient', 'protein'],
  },
  ing_smoked_dwarf_bacon: {
    id: 'ing_smoked_dwarf_bacon',
    name: '铜砧烟熏矮人厚培根',
    category: 'meat',
    rarity: 'common',
    priceGp: 12,
    sourceDesc: '铜砧山城与公会食堂购买',
    tags: ['meat', 'bacon', 'smoked', 'protein'],
  },

  // --- 8 Grains, Vegetables, Herbs, Fungi & Fruit ---
  ing_goldensheaf_flour: {
    id: 'ing_goldensheaf_flour',
    name: '风车农庄石磨麦粉',
    category: 'pantry',
    rarity: 'common',
    priceGp: 5,
    sourceDesc: '风车麦浪农庄研磨或杂货商购买',
    tags: ['grain', 'flour', 'dough_base'],
  },
  ing_sunken_marsh_wild_rice: {
    id: 'ing_sunken_marsh_wild_rice',
    name: '芦荡饱满野香米',
    category: 'pantry',
    rarity: 'common',
    priceGp: 6,
    sourceDesc: '河湾水田采集或灰港粮商购买',
    tags: ['grain', 'rice'],
  },
  ing_highland_potato: {
    id: 'ing_highland_potato',
    name: '鸦冠高山黄心土豆',
    category: 'vegetable',
    rarity: 'common',
    priceGp: 5,
    sourceDesc: '农田采集或各城镇市集购买',
    tags: ['vegetable', 'root_veg'],
  },
  ing_sweet_onion_garlic: {
    id: 'ing_sweet_onion_garlic',
    name: '蜜糖洋葱与紫皮蒜瓣',
    category: 'vegetable',
    rarity: 'common',
    priceGp: 5,
    sourceDesc: '野外菜园采集或旅店购买',
    tags: ['vegetable', 'aromatic', 'seasoning_veg'],
  },
  ing_lemongrass_rosemary: {
    id: 'ing_lemongrass_rosemary',
    name: '翠峡柠檬草与迷迭香',
    category: 'forage',
    rarity: 'common',
    priceGp: 6,
    sourceDesc: '碎石峡谷河岸与翠环林地采集',
    tags: ['herb', 'aromatic', 'seasoning'],
  },
  ing_starfall_black_truffle: {
    id: 'ing_starfall_black_truffle',
    name: '星陨黑松露',
    category: 'forage',
    rarity: 'epic',
    priceGp: 52,
    sourceDesc: '古橡树根秘境采集、走私铁匣或高级行商购买',
    tags: ['fungus', 'truffle', 'luxury', 'aromatic'],
  },
  ing_myconid_glow_morel: {
    id: 'ing_myconid_glow_morel',
    name: '天坑荧光羊肚菌',
    category: 'forage',
    rarity: 'rare',
    priceGp: 22,
    sourceDesc: '幽暗天坑与沉钟湿地采集',
    tags: ['fungus', 'mushroom', 'bioluminescent'],
  },
  ing_emerald_wild_berry: {
    id: 'ing_emerald_wild_berry',
    name: '翠环晨露野浆果',
    category: 'forage',
    rarity: 'common',
    priceGp: 6,
    sourceDesc: '翠环圣林与秋橡灌木丛采集',
    tags: ['fruit', 'berry', 'sweet'],
  },

  // --- 6 Dairy, Brew & Seasonings ---
  ing_fresh_cream_butter: {
    id: 'ing_fresh_cream_butter',
    name: '农庄鲜奶油与发酵黄油',
    category: 'dairy',
    rarity: 'common',
    priceGp: 8,
    sourceDesc: '农庄与旅店厨房购买',
    tags: ['dairy', 'cream', 'butter'],
  },
  ing_aged_goat_cheese: {
    id: 'ing_aged_goat_cheese',
    name: '鸦冠陈年山羊奶酪',
    category: 'dairy',
    rarity: 'common',
    priceGp: 10,
    sourceDesc: '鸦冠城集市与高地牧场购买',
    tags: ['dairy', 'cheese'],
  },
  ing_copperanvil_dark_ale: {
    id: 'ing_copperanvil_dark_ale',
    name: '铜砧黑麦烈性矮人啤',
    category: 'brew',
    rarity: 'common',
    priceGp: 9,
    sourceDesc: '橡木桶旅店与铜砧酒馆购买',
    tags: ['brew', 'ale', 'stew_liquid'],
  },
  ing_greyhaven_sea_salt: {
    id: 'ing_greyhaven_sea_salt',
    name: '灰港日晒粗海盐',
    category: 'seasoning',
    rarity: 'common',
    priceGp: 4,
    sourceDesc: '灰港盐田与全大陆杂货铺购买',
    tags: ['seasoning', 'salt'],
  },
  ing_cinder_chili_pepper: {
    id: 'ing_cinder_chili_pepper',
    name: '烬喉火椒与岩盐香料',
    category: 'seasoning',
    rarity: 'rare',
    priceGp: 14,
    sourceDesc: '烬喉裂谷边缘采集或异域香料商购买',
    tags: ['seasoning', 'spicy_fire', 'chili'],
  },
  ing_golden_wild_honey: {
    id: 'ing_golden_wild_honey',
    name: '古橡林野生金蜂蜜',
    category: 'seasoning',
    rarity: 'common',
    priceGp: 9,
    sourceDesc: '千年空心古橡林采集或漂流瓶礼盒获取',
    tags: ['sweetener', 'honey', 'sweet'],
  },

  // --- 16 V11 Farm Crops & Husbandry Livestock Fresh Ingredients (33..48) ---
  ing_fresh_farm_milk: {
    id: 'ing_fresh_farm_milk',
    name: '农庄鲜牛奶',
    category: 'dairy',
    rarity: 'common',
    priceGp: 7,
    sourceDesc: '畜牧围栏挤奶（奶牛养殖）或风车麦浪农庄购买',
    tags: ['dairy', 'milk', 'cream', 'stew_liquid', 'baking_base', 'farm_produce', 'husbandry'],
  },
  ing_golden_hen_egg: {
    id: 'ing_golden_hen_egg',
    name: '清晨金壳鲜鸡蛋',
    category: 'dairy',
    rarity: 'common',
    priceGp: 6,
    sourceDesc: '家禽鸡舍拾取（母鸡养殖）或农庄集市购买',
    tags: ['egg', 'poultry_egg', 'dairy', 'baking_base', 'protein', 'farm_produce', 'husbandry'],
  },
  ing_crimson_tomato: {
    id: 'ing_crimson_tomato',
    name: '翠峡绯红番茄',
    category: 'vegetable',
    rarity: 'common',
    priceGp: 6,
    sourceDesc: '田园开垦种植收获（春/夏作物）或旅店菜市购买',
    tags: ['vegetable', 'tomato', 'acidic_sweet', 'stew_veg', 'farm_crop'],
  },
  ing_honey_pumpkin: {
    id: 'ing_honey_pumpkin',
    name: '秋收蜜糖金南瓜',
    category: 'vegetable',
    rarity: 'common',
    priceGp: 8,
    sourceDesc: '田园开垦种植收获（金秋丰收作物）或金穗农庄购买',
    tags: ['vegetable', 'pumpkin', 'root_veg', 'sweet', 'baking_veg', 'farm_crop'],
  },
  ing_emerald_strawberry: {
    id: 'ing_emerald_strawberry',
    name: '晨露翡翠草莓',
    category: 'forage',
    rarity: 'rare',
    priceGp: 14,
    sourceDesc: '田园温室/春季花畦种植收获或翠环果农购买',
    tags: ['fruit', 'strawberry', 'berry', 'sweet', 'dessert_fruit', 'farm_crop'],
  },
  ing_copperanvil_hops: {
    id: 'ing_copperanvil_hops',
    name: '铜砧啤酒花',
    category: 'brew',
    rarity: 'common',
    priceGp: 9,
    sourceDesc: '田园藤架种植收获（夏/秋作物）或铜砧酒坊购买',
    tags: ['brew', 'hops', 'herb', 'aromatic', 'seasoning', 'farm_crop'],
  },
  ing_cinder_hot_chili: {
    id: 'ing_cinder_hot_chili',
    name: '烬冠火辣椒',
    category: 'seasoning',
    rarity: 'rare',
    priceGp: 13,
    sourceDesc: '田园盛夏畦地种植收获或烬喉行商购买',
    tags: ['seasoning', 'spicy_fire', 'chili', 'hot_chili', 'farm_crop'],
  },
  ing_frost_mint: {
    id: 'ing_frost_mint',
    name: '雪绒冰晶薄荷',
    category: 'forage',
    rarity: 'rare',
    priceGp: 12,
    sourceDesc: '田园凛冬耐寒草本种植或霜脊药师购买',
    tags: ['herb', 'mint', 'frost', 'aromatic', 'seasoning', 'dessert_herb', 'farm_crop'],
  },
  ing_royal_grape: {
    id: 'ing_royal_grape',
    name: '皇家紫葡萄',
    category: 'forage',
    rarity: 'rare',
    priceGp: 16,
    sourceDesc: '田园金秋葡萄架收获或鸦冠城酒庄购买',
    tags: ['fruit', 'grape', 'wine_base', 'sweet', 'luxury', 'dessert_fruit', 'farm_crop'],
  },
  ing_meadow_rabbit_meat: {
    id: 'ing_meadow_rabbit_meat',
    name: '牧场鲜嫩兔肉',
    category: 'meat',
    rarity: 'rare',
    priceGp: 22,
    sourceDesc: '畜牧兔舍繁育或高地草甸狩猎获取',
    tags: ['meat', 'rabbit', 'white_meat', 'prime_meat', 'protein', 'husbandry'],
  },
  ing_highland_mutton_chop: {
    id: 'ing_highland_mutton_chop',
    name: '高地绵羊法式小排',
    category: 'meat',
    rarity: 'rare',
    priceGp: 25,
    sourceDesc: '畜牧绵羊牧场产出或高地牧民购买',
    tags: ['meat', 'mutton', 'lamb', 'red_meat', 'prime_meat', 'protein', 'husbandry'],
  },
  ing_spring_crispy_carrot: {
    id: 'ing_spring_crispy_carrot',
    name: '春溪蜜脆胡萝卜',
    category: 'vegetable',
    rarity: 'common',
    priceGp: 5,
    sourceDesc: '田园春季菜畦种植收获或农庄市集购买',
    tags: ['vegetable', 'carrot', 'root_veg', 'sweet', 'farm_crop'],
  },
  ing_golden_sweet_corn: {
    id: 'ing_golden_sweet_corn',
    name: '金穗甜玉米棒',
    category: 'vegetable',
    rarity: 'common',
    priceGp: 7,
    sourceDesc: '田园盛夏高秆种植收获或风车农庄购买',
    tags: ['vegetable', 'corn', 'grain', 'sweet', 'farm_crop'],
  },
  ing_jade_slime_tofu: {
    id: 'ing_jade_slime_tofu',
    name: '山泉凝脂史莱姆冻豆腐',
    category: 'pantry',
    rarity: 'common',
    priceGp: 9,
    sourceDesc: '农庄黄豆磨浆点卤凝冻或公会食堂购买',
    tags: ['tofu', 'soy', 'protein', 'stew_base', 'vegetable', 'farm_produce'],
  },
  ing_highland_wool_cheese_curd: {
    id: 'ing_highland_wool_cheese_curd',
    name: '牧场绵羊鲜奶酪凝乳',
    category: 'dairy',
    rarity: 'rare',
    priceGp: 15,
    sourceDesc: '畜牧绵羊奶发酵凝乳制作或鸦冠乳品铺购买',
    tags: ['dairy', 'cheese', 'cream_cheese', 'baking_base', 'husbandry'],
  },
  ing_sunflower_golden_oil: {
    id: 'ing_sunflower_golden_oil',
    name: '向日葵冷榨金香油',
    category: 'seasoning',
    rarity: 'common',
    priceGp: 8,
    sourceDesc: '田园向日葵花田收获榨油或杂货商购买',
    tags: ['seasoning', 'oil', 'cooking_fat', 'aromatic', 'farm_crop'],
  },
  ing_bluefin_tuna_toro: {
    id: 'ing_bluefin_tuna_toro',
    name: '南洋金枪鱼霜降大腹',
    category: 'aquatic',
    rarity: 'epic',
    priceGp: 48,
    sourceDesc: '南洋深水双桅海钓长栈桥垂钓蓝鳍金枪鱼获取',
    tags: ['fish', 'pelagic_ocean', 'prime_cut', 'protein', 'epic'],
  },
  ing_deepsea_giant_lobster: {
    id: 'ing_deepsea_giant_lobster',
    name: '深海大龙虾雪白虾尾',
    category: 'aquatic',
    rarity: 'epic',
    priceGp: 44,
    sourceDesc: '南洋深水长栈桥与暗礁海湾垂钓深海赤甲大龙虾获取',
    tags: ['shellfish', 'prawn', 'pelagic_ocean', 'luxury', 'protein', 'epic'],
  },
  ing_silver_pomfret_whole: {
    id: 'ing_silver_pomfret_whole',
    name: '南湾鲜嫩银鲳',
    category: 'aquatic',
    rarity: 'rare',
    priceGp: 22,
    sourceDesc: '南洋深水栈桥或灰港入海口垂钓镜鳞银鲳获取',
    tags: ['fish', 'delicate_fish', 'pelagic_ocean', 'protein'],
  },
  ing_plateau_finescale_salmon: {
    id: 'ing_plateau_finescale_salmon',
    name: '高原冷水细鳞鲑柳',
    category: 'aquatic',
    rarity: 'rare',
    priceGp: 28,
    sourceDesc: '断层高原悬挑观瀑钓台或极北冰湖垂钓获取',
    tags: ['fish', 'salmon', 'frost', 'plateau_coldwater', 'protein'],
  },
  ing_volcanic_sulfur_crab: {
    id: 'ing_volcanic_sulfur_crab',
    name: '火山温泉金甲硫磺蟹',
    category: 'aquatic',
    rarity: 'rare',
    priceGp: 32,
    sourceDesc: '火山边缘地热温泉黑曜石钓台垂钓获取',
    tags: ['shellfish', 'crab', 'spicy_fire', 'geothermal', 'protein'],
  },
  ing_goldenspike_oats: {
    id: 'ing_goldenspike_oats',
    name: '金穗饱满燕麦仁',
    category: 'pantry',
    rarity: 'common',
    priceGp: 7,
    sourceDesc: '向阳河湾农庄种植金穗燕麦收获或马厩草料坊储备',
    tags: ['grain', 'oats', 'flour', 'mount_fodder', 'baking_base', 'farm_crop'],
  },
  ing_homestead_red_apple: {
    id: 'ing_homestead_red_apple',
    name: '庄园蜜脆红苹果',
    category: 'forage',
    rarity: 'common',
    priceGp: 8,
    sourceDesc: '向阳河湾农庄苹果苗圃收获或果园压榨坊产出',
    tags: ['fruit', 'apple', 'sweet', 'mount_fodder', 'dessert_fruit', 'farm_crop'],
  },
  ing_highland_yak_ghee: {
    id: 'ing_highland_yak_ghee',
    name: '高原牦牛醇香酥油',
    category: 'dairy',
    rarity: 'rare',
    priceGp: 18,
    sourceDesc: '断层高原行商驿站、庄园乳酪窖熟化或北境牧民购买',
    tags: ['dairy', 'butter', 'cooking_fat', 'anti_cold', 'stew_base', 'husbandry'],
  },
  // W9-14 Neutral Enclaves & New Wildlife Habitat Specialty Ingredients (6)
  ing_chile_fermented_mare_cheese: {
    id: 'ing_chile_fermented_mare_cheese',
    name: '敕勒发酵马奶酪',
    category: 'dairy',
    rarity: 'rare',
    priceGp: 22,
    sourceDesc: '敕勒游牧汗帐皮囊马奶发酵凝乳熟化或高原游牧营地交易获取',
    tags: ['dairy', 'cheese', 'cream_cheese', 'anti_cold', 'carry_boost', 'baking_base', 'neutral_nomad'],
  },
  ing_forest_rooted_black_truffle: {
    id: 'ing_forest_rooted_black_truffle',
    name: '林间拱土黑松露',
    category: 'forage',
    rarity: 'epic',
    priceGp: 38,
    sourceDesc: '松露野猪栖息地橡树腐殖土拱掘产出或深林德鲁伊聚落采集',
    tags: ['fungus', 'mushroom', 'truffle', 'boar_habitat', 'aromatic', 'exploration_sense', 'carry_boost', 'epic'],
  },
  ing_cloudpeak_alpine_mist_tea: {
    id: 'ing_cloudpeak_alpine_mist_tea',
    name: '云顶高山云雾茶芽',
    category: 'forage',
    rarity: 'rare',
    priceGp: 24,
    sourceDesc: '云顶隐修院高崖茶圃晨雾采摘或山径禅灯石阶旁采集',
    tags: ['herb', 'tea_bud', 'brew', 'aromatic', 'exploration_stamina', 'neutral_monastic'],
  },
  ing_marsh_spirit_newt_gelatin: {
    id: 'ing_marsh_spirit_newt_gelatin',
    name: '草泽灵螈胶质冻',
    category: 'aquatic',
    rarity: 'rare',
    priceGp: 26,
    sourceDesc: '草泽药师栖息地湿地浅滩采集或古铜曲颈蒸馏台提纯凝冻',
    tags: ['tofu', 'gelatin', 'protein', 'stew_base', 'poison_ward', 'exploration_stamina', 'neutral_apothecary'],
  },
  ing_bay_giant_claw_lobster_tail: {
    id: 'ing_bay_giant_claw_lobster_tail',
    name: '海湾巨螯龙虾尾',
    category: 'aquatic',
    rarity: 'epic',
    priceGp: 42,
    sourceDesc: '南湾自由商盟浅海捕虾竹笼起获或海湾木栈码头垂钓获取',
    tags: ['shellfish', 'prawn', 'pelagic_ocean', 'luxury', 'protein', 'carry_boost', 'epic'],
  },
  ing_beaver_creek_golden_roe: {
    id: 'ing_beaver_creek_golden_roe',
    name: '河狸溪湾黄金鱼子',
    category: 'aquatic',
    rarity: 'epic',
    priceGp: 36,
    sourceDesc: '河狸筑坝溪湾清澈缓流浅滩采集或内陆溪湾垂钓获取',
    tags: ['shellfish', 'fish', 'golden_roe', 'delicate_fish', 'luxury', 'protein', 'exploration_sense', 'carry_boost', 'epic'],
  },
  ing_greyhaven_sea_bass_fillet: {
    id: 'ing_greyhaven_sea_bass_fillet',
    name: '灰港鲜海鲈鱼柳',
    category: 'aquatic',
    rarity: 'uncommon',
    priceGp: 18,
    sourceDesc: '灰港海岸礁石海钓捕获银鳞海鲈鱼经案板去鳞剔骨取得',
    tags: ['fish', 'saltwater', 'sea_bass', 'delicate_fish', 'protein', 'pan_sear_prime'],
  },
  ing_coastal_rock_oyster: {
    id: 'ing_coastal_rock_oyster',
    name: '礁石鲜生蚝肉',
    category: 'aquatic',
    rarity: 'common',
    priceGp: 12,
    sourceDesc: '海岸礁石钓点撬取岩牡蛎去壳洗净',
    tags: ['shellfish', 'saltwater', 'protein', 'steamed_prime'],
  },
  ing_golden_bay_scallop: {
    id: 'ing_golden_bay_scallop',
    name: '南湾鲜甜瑶柱',
    category: 'aquatic',
    rarity: 'uncommon',
    priceGp: 16,
    sourceDesc: '南湾海岸礁石钓起金扇贝剖取闭壳瑶柱',
    tags: ['shellfish', 'saltwater', 'protein', 'pan_sear_prime'],
  },
  ing_pelagic_bluefin_toro: {
    id: 'ing_pelagic_bluefin_toro',
    name: '远洋蓝鳍金枪鱼大腹',
    category: 'aquatic',
    rarity: 'rare',
    priceGp: 38,
    sourceDesc: '远洋拖钓捕获蓝鳍金枪鱼案板精切霜降腹肉',
    tags: ['fish', 'saltwater', 'pelagic_ocean', 'fatty_fish', 'protein'],
  },
  ing_cabernet_wine_grape: {
    id: 'ing_cabernet_wine_grape',
    name: '庄园赤霞珠酿酒葡萄',
    category: 'farm_crop',
    rarity: 'uncommon',
    priceGp: 15,
    sourceDesc: '庄园农田种植赤霞珠酿酒红葡萄藤成熟采收',
    tags: ['fruit', 'wine_grape', 'red_wine_must', 'brew', 'sweet'],
  },
  ing_riesling_white_grape: {
    id: 'ing_riesling_white_grape',
    name: '霜谷雷司令白葡萄',
    category: 'farm_crop',
    rarity: 'uncommon',
    priceGp: 15,
    sourceDesc: '庄园农田种植霜谷雷司令白葡萄藤成熟采收',
    tags: ['fruit', 'wine_grape', 'white_wine_must', 'brew', 'sweet'],
  },
  ing_brewers_malted_barley: {
    id: 'ing_brewers_malted_barley',
    name: '金穗二棱酿酒麦芽',
    category: 'farm_crop',
    rarity: 'common',
    priceGp: 9,
    sourceDesc: '庄园农田种植金穗酿酒二棱大麦发芽焙干',
    tags: ['grain', 'flour', 'malted_barley', 'brew'],
  },
  ing_copperanvil_hops_cone: {
    id: 'ing_copperanvil_hops_cone',
    name: '铜砧松脂酒花球',
    category: 'farm_crop',
    rarity: 'uncommon',
    priceGp: 12,
    sourceDesc: '庄园农田种植铜砧烈性啤酒花采摘球果',
    tags: ['herb', 'hops', 'brew', 'aromatic'],
  },
  ing_fresh_goat_milk: {
    id: 'ing_fresh_goat_milk',
    name: '高山醇香鲜羊奶',
    category: 'husbandry',
    rarity: 'common',
    priceGp: 14,
    sourceDesc: '庄园奶山羊栏提杉木桶挤取高山鲜羊奶',
    tags: ['dairy', 'milk', 'protein', 'cheese_base'],
  },
  ing_emerald_sweet_pea: {
    id: 'ing_emerald_sweet_pea',
    name: '春晨翠荚甜豌豆',
    category: 'farm_crop',
    rarity: 'common',
    priceGp: 8,
    sourceDesc: '庄园农田豆科轮作种植翠荚蜜甜豌豆采收',
    tags: ['vegetable', 'legume', 'sweet_veg'],
  },
  ing_emerald_crisp_cabbage: {
    id: 'ing_emerald_crisp_cabbage',
    name: '翡翠抱心鲜甘蓝',
    category: 'farm_crop',
    rarity: 'common',
    priceGp: 8,
    sourceDesc: '庄园农田种植翡翠抱心甘蓝采收',
    tags: ['vegetable', 'cabbage', 'stew_base'],
  },
  // Underland Pantry 36 Monster Ecological Ingredients seamlessly merged into COOKING_INGREDIENTS
  ...MONSTER_CULINARY_INGREDIENTS,
});

export const COOKING_INGREDIENT_LIST = Object.freeze(Object.values(COOKING_INGREDIENTS));

/* ============================================================================
 * 7. 56 Three-Technique Fantasy & Anime Culinary Recipes (CULINARY_RECIPES)
 *    + Dubious Fallback Dish (dish_charred_indescribable_stew)
 * ========================================================================== */

export const DUBIOUS_FALLBACK_DISH = Object.freeze({
  id: 'dish_charred_indescribable_stew',
  name: '微妙的焦糊杂烩',
  nameEn: 'Dubious Charred Medley',
  category: 'dubious',
  tier: 0,
  greatSuccessDC: 99,
  durationMode: 'battles',
  durationBattles: 1,
  untilLongRest: false,
  buffSummaryZh: '微弱恢复 4 点生命值，无持续战斗增益',
  buffEffects: {
    instantHealHp: 4,
    tempHp: 0,
  },
  flavorDesc:
    '器皿底部腾起一缕微妙的紫黑焦烟，完全不搭的生怪素材或干烧调料让成菜难以言喻，捏着鼻子咽下去仅能微弱恢复少许气力。',
});


/* ============================================================================
 * 7B. Underland Cooking 28 Classic Monster Cuisine Feast Recipes
 *     (DUNGEON_MESHI_RECIPES — Sensory Prose 80~140 Chars, 4D Nutrition,
 *      Tactical Exploration/Combat Buffs & 4-Companion Bespoke Tasting Reactions)
 * ========================================================================== */

export const DUNGEON_MESHI_RECIPES = Object.freeze([
  {
    id: 'dm_recipe_01_scorpion_walking_mushroom_slime_hotpot',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'hearth_stew',
    preferredUtensilId: 'cast_iron_pot',
    cookingTechniqueLabelZh: '铸铁慢炖汤锅',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 66,
    name: '大蝎走路菇凝胶汤锅',
    nameEn: 'Giant Scorpion, Walking Mushroom & Dried Slime Noodle Hotpot',
    category: 'hearth_stew',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['giant_scorpion_white_meat', 'walking_mushroom_cap', 'dried_slime_gel_strips', 'kelpie_kelp_mane'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['giant_scorpion_white_meat'], ['walking_mushroom_cap', 'dried_slime_gel_strips']],
      priority: 125,
    },
    greatSuccessDC: 12,
    untilLongRest: true,
    durationBattles: 6,
    nutritionProfile: { caloriesKcal: 740, manaContentMp: 46, satietyScore: 92, moraleBoost: 28 },
    buffSummaryZh: '立即恢复 32 点生命值，临时生命 +18，获得迷宫潮湿与阴寒瘴气抗性（50%），战后回血 +6',
    buffEffects: {
      instantHealHp: 32,
      tempHp: 18,
      postCombatRegenHp: 6,
      dungeonDampnessResistance: true,
      dungeonDampnessResistPct: 50,
      resistances: ['cold'],
    },
    flavorDesc: '敲开的赤红蝎壳在铸铁锅中熬出澄金高汤，去毒大蝎钳肉洁白弹嫩宛如深海龙虾；顺丝手撕的走路菇肥厚菌伞吸饱鲜汁，配上半透明柔韧滑溜的风干史莱姆凝胶宽面咕嘟翻滚，浓郁菌香与甲壳甘甜交织升腾，一口热汤入腹便驱散了迷宫深处的湿冷与饥肠。',
    companionTasteReactions: [
      {
        companionId: 'serina_starash',
        companionName: '瑟琳娜·星灰',
        roleTitle: '星灰奥术师',
        attitudeTag: 'reluctant_then_two_bowls',
        dialogueLineZh: '“等一下，你把大蝎子和史莱姆凝胶煮进一锅？！我堂堂星陨高塔奥术师绝不……唔？！这浓郁的龙虾鲜甜和弹滑面条是怎么回事……再盛一碗，不准笑！”',
      },
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_hearth_heat',
        dialogueLineZh: '“哈哈哈！老子在地下坑道巡逻半辈子，没想到去毒蝎钳炖走路菇能鲜成这样！火候稳准、汤滚味足，干了这锅热汤浑身骨头都暖透了！”',
      },
      {
        companionId: 'kallen_oathbreaker',
        companionName: '凯伦·断誓',
        roleTitle: '断誓重装剑士',
        attitudeTag: 'steady_approval',
        dialogueLineZh: '“在补给断绝的迷宫深处能端出如此扎实滚烫的汤锅，全队的体力与士气都稳住了。这蝎肉的紧实度确实不输灰港龙虾。”',
      },
      {
        companionId: 'lyra_cindercandle',
        companionName: '莱拉·烬烛',
        roleTitle: '烬烛牧师',
        attitudeTag: 'warm_gratitude',
        dialogueLineZh: '“原本看着紫红蝎壳还有点害怕，可喝下第一口菌汤就觉得指尖暖洋洋的，连长袍上的迷宫潮气都被驱散了呢！”',
      },
    ],
  },
  {
    id: 'dm_recipe_02_boiled_mimic_crab_legs_garlic_butter',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'hearth_stew',
    preferredUtensilId: 'cast_iron_pot',
    cookingTechniqueLabelZh: '铸铁慢炖汤锅',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 67,
    name: '水煮宝箱怪蟹腿配黄油蒜汁',
    nameEn: 'Salt-Boiled Mimic Crab Legs with Clarified Garlic Butter',
    category: 'guild_soup',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['mimic_crab_claw_meat', 'ing_fresh_cream_butter', 'ing_sweet_onion_garlic', 'ing_greyhaven_sea_salt'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['mimic_crab_claw_meat'], ['ing_fresh_cream_butter', 'ing_sweet_onion_garlic']],
      priority: 126,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 6,
    nutritionProfile: { caloriesKcal: 620, manaContentMp: 38, satietyScore: 78, moraleBoost: 30 },
    buffSummaryZh: '陷阱与宝箱怪伪装识破检定 +4，察觉与调查技能 +4，临时生命 +16，探索寻宝率 +20%',
    buffEffects: {
      tempHp: 16,
      trapAndMimicPerceptionBonus: 4,
      explorationFindBonusPct: 20,
      skillBonuses: { perception: 4, investigation: 4 },
    },
    flavorDesc: '沸腾海盐水将剥离木箱壳的宝箱怪修长蟹足煮成诱人绯红，轻敲裂甲便能整条抽出丝丝分明的雪白腿肉与金黄凝脂内膏；蘸满铜盅里滋滋作响的焦香蒜蓉澄清黄油送入口中，媲美深海帝王蟹的极致甘甜在舌尖绽放，令冒险者对宝箱伪装的直觉敏锐至极。',
    companionTasteReactions: [
      {
        companionId: 'velna_duskwhisper',
        companionName: '维尔娜·暮语',
        roleTitle: '暗影诡术师',
        attitudeTag: 'rogue_revenge_delight',
        dialogueLineZh: '“哼，平时开锁总被这群伪装木箱的家伙咬手，今天总算轮到我蘸着蒜香黄油吃光它的蟹腿了！吃透它的构造后，隔着十步我都能看穿假箱子！”',
      },
      {
        companionId: 'serina_starash',
        companionName: '瑟琳娜·星灰',
        roleTitle: '星灰奥术师',
        attitudeTag: 'reluctant_then_two_bowls',
        dialogueLineZh: '“这可是刚才差点咬住我法袍下摆的宝箱怪……算了，就尝一小丝蟹柳……呜，蘸上蒜香黄油居然比鸦冠城宴席的雪蟹还甜！那只大钳子留给我！”',
      },
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_hearth_heat',
        dialogueLineZh: '“沸水断生的时间掐得一秒不差！再多煮半刻蟹肉就老了，现在这股爆汁劲儿配上热黄油，连壳缝里的金膏都香得掉眉毛！”',
      },
      {
        companionId: 'zeth_astralwind',
        companionName: '泽斯·星风',
        roleTitle: '星风武僧',
        attitudeTag: 'calm_appreciation',
        dialogueLineZh: '“海盐清煮引出本味，蒜油点睛而不夺鲜。咽下这口蟹膏，眼耳清明，暗处机关的呼吸声都清晰可辨。”',
      },
    ],
  },
  {
    id: 'dm_recipe_03_garlic_flash_fried_living_armor_mollusk',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'charcoal_grill',
    preferredUtensilId: 'copper_skillet',
    cookingTechniqueLabelZh: '青纹银铜锅香煎',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 68,
    name: '蒜香快炒活动铠甲软体贝肉',
    nameEn: 'Garlic & Dark-Ale Flash-Stir-Fried Living Armor Abalone Mollusk',
    category: 'pan_seared',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['living_armor_colony_mollusk', 'ing_sweet_onion_garlic', 'ing_copperanvil_dark_ale', 'ing_sunflower_golden_oil'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['living_armor_colony_mollusk'], ['ing_sweet_onion_garlic', 'ing_copperanvil_dark_ale']],
      priority: 127,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 6,
    nutritionProfile: { caloriesKcal: 590, manaContentMp: 44, satietyScore: 80, moraleBoost: 26 },
    buffSummaryZh: '护甲 AC +1，格挡物理减伤 +15%，破甲削韧效率 +15%，临时生命 +18',
    buffEffects: {
      acBonus: 1,
      tempHp: 18,
      physicalBlockReductionPct: 15,
      poiseBreakPct: 15,
    },
    flavorDesc: `从活动铠甲关节内壁铲出的珍珠色软体贝肉划开细密十字花刀，趁${TERM_VEINSILVER}铜煎锅金油爆香蒜片瞬间猛火颠炒十秒，沿锅边烹入半盏黑麦酒激起琥珀锅气；花刀微卷的贝肉锁满丰盈海鲜汁水，外缘焦香而内芯脆嫩似鲜鲍肥蚝，丝毫没有久煮的橡胶硬感。`,
    companionTasteReactions: [
      {
        companionId: 'kallen_oathbreaker',
        companionName: '凯伦·断誓',
        roleTitle: '断誓重装剑士',
        attitudeTag: 'knight_astonishment',
        dialogueLineZh: '“和活动铠甲交手这么多次，我一直以为里面附着的是怨灵，没想到竟是类似鲍鱼的群体软体生物……这脆弹口感，连持盾的手腕都更有力了。”',
      },
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_hearth_heat',
        dialogueLineZh: '“好一手猛火快炒！软体贝肉最忌闷煮发硬，这铜锅十秒起锅加上黑麦酒炝锅香，火候拿捏得简直是宗师水准！”',
      },
      {
        companionId: 'serina_starash',
        companionName: '瑟琳娜·星灰',
        roleTitle: '星灰奥术师',
        attitudeTag: 'reluctant_then_two_bowls',
        dialogueLineZh: '“从铁护手里面撬出来的东西怎么可能吃得下……咦？这股浓烈的蒜香黑啤鲜味，真的跟灰港酒楼的铁板鲜鲍一模一样！再夹两块给我！”',
      },
      {
        companionId: 'balthazar_cinderscale',
        companionName: '巴萨扎尔·烬鳞',
        roleTitle: '龙裔圣武士',
        attitudeTag: 'warrior_respect',
        dialogueLineZh: '“洞察对手的真实生态并将其化作守护同伴的甲胄之力，这份猎厨智慧令人钦佩！美味至极！”',
      },
    ],
  },
  {
    id: 'dm_recipe_04_mandrake_cockatrice_thick_stew',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'hearth_stew',
    preferredUtensilId: 'cast_iron_pot',
    cookingTechniqueLabelZh: '铸铁慢炖汤锅',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 69,
    name: '曼德拉草与鸡蛇兽浓汁炖菜',
    nameEn: 'Creamy Mandrake Root & De-Glanded Cockatrice Thigh Pot Stew',
    category: 'hearth_stew',
    tier: 4,
    unlockedByDefault: true,
    ingredients: ['mandrake_tuber_root', 'cockatrice_thigh_cut', 'ing_fresh_cream_butter', 'ing_spring_crispy_carrot'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['mandrake_tuber_root'], ['cockatrice_thigh_cut']],
      priority: 130,
    },
    greatSuccessDC: 14,
    untilLongRest: true,
    durationBattles: 7,
    nutritionProfile: { caloriesKcal: 810, manaContentMp: 68, satietyScore: 90, moraleBoost: 32 },
    buffSummaryZh: '解除与抵抗石化豁免优势，立即恢复 1 个二环法术位，法术豁免 DC +1，临时生命 +20',
    buffEffects: {
      tempHp: 20,
      petrificationSaveAdvantage: true,
      restoreSpellSlotLevel: 2,
      restoreSpellSlotCount: 1,
      spellSaveDcBonus: 1,
      saveBonuses: { con: 2 },
    },
    flavorDesc: '剔净石化毒囊的鸡蛇兽大腿肉在奶油高汤中慢煨至骨肉酥离，搭配塞耳去皮的曼德拉草人形块根与蜜胡萝卜同炖；曼德拉草化作粉糯绵密的金色浓汁包裹住紧实鲜香的禽腿肉，入口甘润醇厚毫无苦碱味，精纯草本魔素顺喉流淌，令枯竭的法术回路瞬间苏醒。',
    companionTasteReactions: [
      {
        companionId: 'serina_starash',
        companionName: '瑟琳娜·星灰',
        roleTitle: '星灰奥术师',
        attitudeTag: 'arcane_delight_two_bowls',
        dialogueLineZh: '“学院炼金课上曼德拉草只会拿来熬苦魔药，炖进奶油鸡蛇兽汤里居然比栗子蜜薯还香甜！魔网回路全满，快帮我把碗底浓汁也盛满！”',
      },
      {
        companionId: 'aurora_oakheart',
        companionName: '奥萝拉·橡心',
        roleTitle: '翠环德鲁伊',
        attitudeTag: 'nature_harmony',
        dialogueLineZh: '“用棉耳塞温柔避开尖啸、又仔细削去了苦碱皮，曼德拉草的生命灵气一点也没有浪费，和鸡蛇兽炖在一起暖到心底了。”',
      },
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_hearth_heat',
        dialogueLineZh: '“小火慢咕嘟得恰到好处！鸡蛇兽腿肉弹而不柴，汤汁稠得能挂在胡子上，喝完这碗再也不怕那畜生的石化白光了！”',
      },
      {
        companionId: 'lyra_cindercandle',
        companionName: '莱拉·烬烛',
        roleTitle: '烬烛牧师',
        attitudeTag: 'cleric_blessing',
        dialogueLineZh: '“连神术都要费力驱散的石化寒毒，竟然能靠一锅热气腾腾的奶油浓炖化作守护抗体，这就是迷宫美食的奇迹吧！”',
      },
    ],
  },
  {
    id: 'dm_recipe_05_barometz_roast_chop_golden_apple_jam',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'charcoal_grill',
    preferredUtensilId: 'charcoal_grill',
    cookingTechniqueLabelZh: '果木炭火炙烤',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 70,
    name: '果酱炭烤植物羊排',
    nameEn: 'Charcoal-Roasted Barometz Chop with Sunlit Apple Reduction',
    category: 'charcoal_grill',
    tier: 4,
    unlockedByDefault: true,
    ingredients: ['barometz_fruit_flesh', 'golden_village_sun_apple', 'ing_lemongrass_rosemary', 'ing_fresh_cream_butter'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['barometz_fruit_flesh'], ['golden_village_sun_apple', 'ing_homestead_red_apple']],
      priority: 131,
    },
    greatSuccessDC: 14,
    untilLongRest: true,
    durationBattles: 7,
    nutritionProfile: { caloriesKcal: 760, manaContentMp: 58, satietyScore: 88, moraleBoost: 36 },
    buffSummaryZh: '临时生命 +24，全豁免检定 +1，恐惧与魅惑豁免优势，战后恢复生命 +6',
    buffEffects: {
      tempHp: 24,
      allSaveBonus: 1,
      frightenedSaveAdvantage: true,
      postCombatRegenHp: 6,
      saveBonuses: { wis: 2, cha: 1 },
    },
    flavorDesc: '植物羊巴罗梅茨带骨果排在果木赤炭上炙出琥珀菱格焦痕，迷迭香热黄油渗入粉嫩多汁的纤维，既具烤小羊排的丰腴脂香，又透出蜜苹果般的清爽果韵；淋上一勺熬至晶莹浓稠的地脉日耀金果酱，酸甜与肉香在口中回旋，恍若置身阳光果园。',
    companionTasteReactions: [
      {
        companionId: 'aurora_oakheart',
        companionName: '奥萝拉·橡心',
        roleTitle: '翠环德鲁伊',
        attitudeTag: 'botanical_wonder',
        dialogueLineZh: '“明明是藤蔓结出的植物果实，咬下去却涌出小羊排般温润的肉汁与清甜苹果香，日耀金果酱的光泽更是美得像正午阳光！”',
      },
      {
        companionId: 'serina_starash',
        companionName: '瑟琳娜·星灰',
        roleTitle: '星灰奥术师',
        attitudeTag: 'gourmet_surrender',
        dialogueLineZh: '“博物志上说巴罗梅茨介于动植物之间，我还担心味道古怪……这焦脆表皮与五分熟粉嫩果肉太犯规了！配金果酱简直是王室主菜！”',
      },
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_hearth_heat',
        dialogueLineZh: '“炭火离烤网三寸，外皮焦脆锁汁、内里粉红不焦！就算拿三桶矮人陈酿来换这块烤排老子都不换！”',
      },
      {
        companionId: 'kallen_oathbreaker',
        companionName: '凯伦·断誓',
        roleTitle: '断誓重装剑士',
        attitudeTag: 'morale_restored',
        dialogueLineZh: '“清爽的果酸恰好化去了炙烤油脂的厚重，吃完之后连连番恶战积累的紧绷感都一扫而空。”',
      },
    ],
  },
  {
    id: 'dm_recipe_06_abyssal_red_dragon_roast_feast_dwarven_ale',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'charcoal_grill',
    preferredUtensilId: 'charcoal_grill',
    cookingTechniqueLabelZh: '果木炭火炙烤',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 71,
    name: '深渊炎龙炙烤大餐配矮人麦酒',
    nameEn: 'Abyssal Red Dragon Marbled Tail Roast Feast with Dwarven Dark Ale',
    category: 'legendary_banquet',
    tier: 4,
    unlockedByDefault: true,
    ingredients: ['red_dragon_tail_marbled_steak', 'ing_copperanvil_dark_ale', 'flame_salamander_belly_fat', 'ing_sweet_onion_garlic'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['red_dragon_tail_marbled_steak'], ['ing_copperanvil_dark_ale', 'flame_salamander_belly_fat']],
      priority: 140,
    },
    greatSuccessDC: 15,
    untilLongRest: true,
    durationBattles: 8,
    nutritionProfile: { caloriesKcal: 1180, manaContentMp: 95, satietyScore: 100, moraleBoost: 45 },
    buffSummaryZh: '全队获得火焰与严寒双重抗性（减伤 45%），力量检定优势（力量检定 +3），暴风雪完全免减速，全攻击 +2，临时生命 +30',
    buffEffects: {
      tempHp: 30,
      allAttackBonus: 2,
      weaponDamageFlat: 4,
      resistances: ['fire', 'cold'],
      fireAshResistancePct: 45,
      coldDamageReductionPct: 45,
      strengthCheckAdvantage: true,
      abilityCheckBonuses: { str: 3 },
      mountBlizzardSlowImmunity: true,
      blizzardSlowImmunity: true,
      partyLinkCritPct: 5,
    },
    flavorDesc: '重锤松筋的深渊炎龙霜降厚尾排在炽烈炭火与炎蜥蜴金红热脂上猛烈封煎，大理石般的雪花龙脂化作滚烫琥珀肉汁滋滋爆响；浇上泡沫绵密的铜砧黑麦酒激起豪迈酒香，切开焦脆红亮的外壳，红宝石色龙肉入口即化、霸道暖流贯通周身，暴风雪亦难侵分毫。',
    companionTasteReactions: [
      {
        companionId: 'balthazar_cinderscale',
        companionName: '巴萨扎尔·烬鳞',
        roleTitle: '龙裔圣武士',
        attitudeTag: 'draconic_reverence',
        dialogueLineZh: '“以至高武勇击败深渊炎龙，再以毫无浪费的敬意将其烹为滋养全队的生命盛宴！胸中龙血正在轰鸣，此刻我能单手举起城门！”',
      },
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_hearth_heat',
        dialogueLineZh: '“痛快！太痛快了！只有够猛的炭火才镇得住炎龙尾排的霜降油脂，再灌一大口冰爽铜砧黑啤，这辈子当冒险者值了！”',
      },
      {
        companionId: 'serina_starash',
        companionName: '瑟琳娜·星灰',
        roleTitle: '星灰奥术师',
        attitudeTag: 'reluctant_then_two_bowls',
        dialogueLineZh: '“吃真龙的尾巴肉是不是太夸张了……呜哇，这雪花脂肪融化在舌尖的肉香是什么神仙滋味？！再切一块带焦边的给我，配半杯麦酒！”',
      },
      {
        companionId: 'kallen_oathbreaker',
        companionName: '凯伦·断誓',
        roleTitle: '断誓重装剑士',
        attitudeTag: 'unstoppable_might',
        dialogueLineZh: '“每一口龙肉都像在胸膛里点起一座熔炉，严寒与烈焰都伤不到我们分毫。准备出发吧，没有什么能挡住现在的我们。”',
      },
    ],
  },
  {
    id: 'dm_recipe_07_chilled_slime_jelly_honey_nectar',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'hearth_stew',
    preferredUtensilId: 'cast_iron_pot',
    cookingTechniqueLabelZh: '山泉熬煮冷镇',
    banquetCourse: 'dessert_bake',
    banquetCourseLabelZh: '烘焙甜点',
    index: 72,
    name: '史莱姆果冻冰镇蜜露',
    nameEn: 'Chilled Clarified Slime Jelly Cubes in Amber Beetle-Honey Nectar',
    category: 'stone_oven_bake',
    tier: 2,
    unlockedByDefault: true,
    ingredients: ['dried_slime_gel_strips', 'slime_digestive_vinegar', 'dungeon_beetle_honey_sac', 'ing_frost_mint'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['dried_slime_gel_strips', 'slime_digestive_vinegar'], ['dungeon_beetle_honey_sac', 'ing_golden_wild_honey']],
      priority: 123,
    },
    greatSuccessDC: 12,
    untilLongRest: true,
    durationBattles: 5,
    nutritionProfile: { caloriesKcal: 410, manaContentMp: 52, satietyScore: 62, moraleBoost: 34 },
    buffSummaryZh: '获得强酸与火焰抗性，施法专注豁免优势，移动速度 +1.5m，立即恢复 18 点生命，临时生命 +14',
    buffEffects: {
      instantHealHp: 18,
      tempHp: 14,
      moveSpeedMeters: 1.5,
      concentrationAdvantage: true,
      resistances: ['acid', 'fire'],
    },
    flavorDesc: '反复漂净提纯的史莱姆胶质文火化浆后浸入冰泉凝成剔透翡翠方冻，浇上琥珀色清道夫甲虫花蜜与几滴灭活澄澈果酸浆液，点缀雪绒冰薄荷嫩叶；轻舀一勺入口，弹润果冻在齿间轻颤化开，酸甜清冽的蜜露抚平焦渴燥热，令长途跋涉的神思澄明如镜。',
    companionTasteReactions: [
      {
        companionId: 'serina_starash',
        companionName: '瑟琳娜·星灰',
        roleTitle: '星灰奥术师',
        attitudeTag: 'reluctant_then_two_bowls',
        dialogueLineZh: '“绝不！我才不要把史莱姆和甲虫蜜囊塞进嘴里……什么，这是冰镇青柠薄荷蜜冻？唔……冰凉酸甜、弹滑清爽！再来一盅当饭后甜点！”',
      },
      {
        companionId: 'lyra_cindercandle',
        companionName: '莱拉·烬烛',
        roleTitle: '烬烛牧师',
        attitudeTag: 'sweet_joy',
        dialogueLineZh: '“像翡翠宝石一样晶莹透亮！薄荷与花蜜的清香完全盖过了迷宫的闷热，嗓子一下子就舒服了！”',
      },
      {
        companionId: 'zeth_astralwind',
        companionName: '泽斯·星风',
        roleTitle: '星风武僧',
        attitudeTag: 'refreshing_focus',
        dialogueLineZh: '“清凉甘冽，酸甜适度，躁动的气息瞬间沉入丹田。在炎热地层行军时这是千金不换的妙品。”',
      },
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_craft',
        dialogueLineZh: '“嘿，熬胶凝冻的火候撤得真准！半点胶腥味都没有，吃完大肉排再来一碗冰蜜冻，舒坦！”',
      },
    ],
  },
  {
    id: 'dm_recipe_08_monster_offal_sausage_platter_dungeon_pancake',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'charcoal_grill',
    preferredUtensilId: 'copper_skillet',
    cookingTechniqueLabelZh: '青纹银铜锅香煎',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 73,
    name: '魔物内脏香肠拼盘与迷宫煎饼',
    nameEn: 'Spiced Bicorn Offal Sausage Platter & Savory Dungeon Buckwheat Pancakes',
    category: 'camp_skillet',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['bicorn_offal_and_casing', 'ing_goldensheaf_flour', 'cockatrice_stone_egg', 'ing_lemongrass_rosemary'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['bicorn_offal_and_casing'], ['ing_goldensheaf_flour', 'cockatrice_stone_egg']],
      priority: 124,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 6,
    nutritionProfile: { caloriesKcal: 890, manaContentMp: 42, satietyScore: 95, moraleBoost: 29 },
    buffSummaryZh: '行囊负重上限 +28kg，体质豁免 +2、力量豁免 +1，近战武器伤害 +3，临时生命 +22',
    buffEffects: {
      tempHp: 22,
      carryWeightBonusKg: 28,
      packDonkeyCarryBonusKg: 28,
      weaponDamageFlat: 3,
      saveBonuses: { con: 2, str: 1 },
    },
    flavorDesc: '麦酒与迷迭香灌制的双角兽鲜嫩内脏粗肠在铜煎锅上煎至肠衣紧绷油亮，刀尖轻划便啪地迸出滚烫浓郁的香草肉汁；身旁金黄蓬松的鸡蛇兽蛋奶迷宫厚煎饼吸满盘底焦香肉脂，咸香醇厚的肝肠风味与麦香软饼同嚼，将魔物营养尽数化作踏平迷宫的气力。',
    companionTasteReactions: [
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_hearth_heat',
        dialogueLineZh: '“内脏肠最考验煎锅控温——火大了爆皮，火小了腥绵！你这肠衣煎得脆响爆汁，配着热煎饼简直是矮人矿工最爱的硬核大餐！”',
      },
      {
        companionId: 'balthazar_cinderscale',
        companionName: '巴萨扎尔·烬鳞',
        roleTitle: '龙裔圣武士',
        attitudeTag: 'zero_waste_honor',
        dialogueLineZh: '“连最易被弃置的内脏与肠衣都能洗净烹成如此喷香的佳肴，真正践行了猎手不负生命的信条！”',
      },
      {
        companionId: 'serina_starash',
        companionName: '瑟琳娜·星灰',
        roleTitle: '星灰奥术师',
        attitudeTag: 'reluctant_then_two_bowls',
        dialogueLineZh: '“魔物内脏灌的香肠？听起来太粗野了……唔，这迷迭香煎肠配软煎饼的焦香居然比王都早市的手工肉肠还浓郁！再切半根给我！”',
      },
      {
        companionId: 'velna_duskwhisper',
        companionName: '维尔娜·暮语',
        roleTitle: '暗影诡术师',
        attitudeTag: 'streetwise_praise',
        dialogueLineZh: '“灰港老酒馆的黑麦血肠都没你灌得干净利落，半点腥气不留，吃完背着整袋战利品跑路都轻快多了。”',
      },
    ],
  },
  {
    id: 'dm_recipe_09_exorcism_holy_spice_wraith_ward_veggie_soup',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'hearth_stew',
    preferredUtensilId: 'cast_iron_pot',
    cookingTechniqueLabelZh: '铸铁慢炖汤锅',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 74,
    name: '除魔圣水风味驱灵蔬菜汤',
    nameEn: 'Holy-Spring Style Ghost-Purifying Labyrinth Vegetable Consomme',
    category: 'guild_soup',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['undine_pure_mana_spring_water', 'dryad_pollen_nectar_gourd', 'golem_field_mana_cabbage', 'ing_sweet_onion_garlic'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['undine_pure_mana_spring_water'], ['dryad_pollen_nectar_gourd', 'golem_field_mana_cabbage']],
      priority: 128,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 7,
    nutritionProfile: { caloriesKcal: 520, manaContentMp: 82, satietyScore: 76, moraleBoost: 35 },
    buffSummaryZh: '全队武器与法术对亡灵幽魂附加 +6 光耀净化伤害，获得死灵瘴气抗性（45%）与怨灵附身免疫，临时生命 +18',
    buffEffects: {
      tempHp: 18,
      undeadPurificationRadiantDamage: 6,
      necroticMiasmaResistancePct: 45,
      ghostPossessionImmunity: true,
      resistances: ['necrotic', 'radiant'],
    },
    flavorDesc: '以安抚后的温蒂妮高纯魔素灵泉为清汤底，投入树精熟化金南瓜、魔像菜园脆甜卷心菜与整瓣炙烤焦糖大蒜慢火熬煮；澄澈汤色泛着圣水般温暖柔和的淡金微光，清甜蔬菜甘芳与大蒜辛香融为一体，热汤蒸腾的生命气息不仅暖胃，更能直接净化靠近的怨灵。',
    companionTasteReactions: [
      {
        companionId: 'lyra_cindercandle',
        companionName: '莱拉·烬烛',
        roleTitle: '烬烛牧师',
        attitudeTag: 'sacred_amaze',
        dialogueLineZh: '“天哪，温蒂妮灵泉加上充满大地生机的树精南瓜与魔像卷心菜，升腾的蒸汽里居然真的带着类似祝圣圣水的温和净化波动！”',
      },
      {
        companionId: 'kallen_oathbreaker',
        companionName: '凯伦·断誓',
        roleTitle: '断誓重装剑士',
        attitudeTag: 'undead_slayer',
        dialogueLineZh: '“喝下这碗热汤后，剑刃周围的阴冷鬼气像冰雪遇阳一样退散了。对付深层幽魂墓穴再合适不过。”',
      },
      {
        companionId: 'serina_starash',
        companionName: '瑟琳娜·星灰',
        roleTitle: '星灰奥术师',
        attitudeTag: 'scholarly_praise',
        dialogueLineZh: '“用高纯水魔素承载植物生命力来中和负能量灵体，从奥术热力学角度居然完全自洽……而且蔬菜的清甜真好喝，再来半碗！”',
      },
      {
        companionId: 'aurora_oakheart',
        companionName: '奥萝拉·橡心',
        roleTitle: '翠环德鲁伊',
        attitudeTag: 'gentle_peace',
        dialogueLineZh: '“没有刺鼻的熏香，只有阳光般的南瓜甜与大蒜暖香，连迷失在迷宫里的灵魂闻到这缕饭香也会安心睡去吧。”',
      },
    ],
  },
  {
    id: 'dm_recipe_10_mandrake_giant_bat_crispy_tempura',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'charcoal_grill',
    preferredUtensilId: 'copper_skillet',
    cookingTechniqueLabelZh: '青纹银铜锅酥炸',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 75,
    name: '曼德拉草与大蝙蝠酥炸天妇罗',
    nameEn: 'Golden Tempura of Mandrake Slices, Giant Bat Fillet & Walking Mushroom',
    category: 'pan_seared',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['mandrake_tuber_root', 'giant_bat_wing_fillet', 'walking_mushroom_cap', 'ing_goldensheaf_flour'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['giant_bat_wing_fillet'], ['mandrake_tuber_root', 'ing_goldensheaf_flour']],
      priority: 120,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 6,
    nutritionProfile: { caloriesKcal: 690, manaContentMp: 45, satietyScore: 82, moraleBoost: 31 },
    buffSummaryZh: '黑暗视觉距离 +18m，先攻检定 +3，敏捷豁免 +2，暴击率 +5%，临时生命 +16',
    buffEffects: {
      tempHp: 16,
      darkvisionMeters: 18,
      initiativeBonus: 3,
      critChancePct: 5,
      saveBonuses: { dex: 2 },
    },
    flavorDesc: `冰泉调制的薄脆麦粉面衣裹住去腺大蝙蝠滑嫩胸柳、薄切曼德拉草片与手撕走路菇瓣，滑入${TERM_VEINSILVER}铜锅滚烫金葵花油中炸起细碎金花；沥油装盘后薄如蝉翼的酥壳咔嚓轻响，内里蝙蝠肉柔嫩胜似乳鸽，曼德拉草粉甜如蜜薯，蘸少许粗海盐便鲜香诱人。`,
    companionTasteReactions: [
      {
        companionId: 'serina_starash',
        companionName: '瑟琳娜·星灰',
        roleTitle: '星灰奥术师',
        attitudeTag: 'reluctant_then_two_bowls',
        dialogueLineZh: '“炸蝙蝠配尖叫草根？！我绝对不碰……咔嚓……等等，这薄如金纱的脆壳和里面像嫩乳鸽一样的肉柳是怎么回事？那块炸曼德拉草片也是我的！”',
      },
      {
        companionId: 'velna_duskwhisper',
        companionName: '维尔娜·暮语',
        roleTitle: '暗影诡术师',
        attitudeTag: 'night_eye_boost',
        dialogueLineZh: '“面衣轻薄不吸油，连最挑剔的耳朵都能听出这声酥脆有多地道！吃完看漆黑甬道跟白昼一样清楚。”',
      },
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_hearth_heat',
        dialogueLineZh: '“油温正好七成热！下锅立马浮起锁汁，不糊不腻，配上一口麦酒简直绝配！”',
      },
      {
        companionId: 'zeth_astralwind',
        companionName: '泽斯·星风',
        roleTitle: '星风武僧',
        attitudeTag: 'light_agility',
        dialogueLineZh: '“酥而不油，嫩而不腥，脚步与身法都随之轻捷了三分。”',
      },
    ],
  },
  {
    id: 'dm_recipe_11_golem_garden_cabbage_stir_fried_mushroom_feet',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'charcoal_grill',
    preferredUtensilId: 'copper_skillet',
    cookingTechniqueLabelZh: '青纹银铜锅快炒',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 76,
    name: '魔像菜园鲜蔬快炒走路菇脆足',
    nameEn: 'Wok-Seared Earth-Golem Mana Cabbage & Crisp Walking-Mushroom Feet',
    category: 'camp_skillet',
    tier: 2,
    unlockedByDefault: true,
    ingredients: ['golem_field_mana_cabbage', 'walking_mushroom_foot', 'ing_smoked_dwarf_bacon', 'ing_sweet_onion_garlic'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['golem_field_mana_cabbage'], ['walking_mushroom_foot']],
      priority: 118,
    },
    greatSuccessDC: 12,
    untilLongRest: true,
    durationBattles: 5,
    nutritionProfile: { caloriesKcal: 540, manaContentMp: 40, satietyScore: 76, moraleBoost: 25 },
    buffSummaryZh: '战后自动恢复生命 +7，毒素豁免 +2，草药与食材采集额外产出 +20%，临时生命 +15',
    buffEffects: {
      tempHp: 15,
      postCombatRegenHp: 7,
      explorationFindBonusPct: 20,
      saveBonuses: { con: 2 },
      resistances: ['poison'],
    },
    flavorDesc: '矮人烟熏厚培根在铜锅中煸出晶亮油脂，投入手撕魔像背脊魔素卷心菜与纵切走路菇脆足大火猛炒；卷心菜边缘微焦而叶心清脆飙汁，走路菇根足弹韧爽口酷似顶级杏鲍菇，咸香培根脂气将大地魔素孕育的清甜鲜味彻底激发，是迷宫里最抚慰肠胃的热菜。',
    companionTasteReactions: [
      {
        companionId: 'aurora_oakheart',
        companionName: '奥萝拉·橡心',
        roleTitle: '翠环德鲁伊',
        attitudeTag: 'earth_joy',
        dialogueLineZh: '“泥土魔像背上长出的卷心菜吸满了温和的大地魔力，记得下次摘菜后帮魔像补播几颗菜籽，它才会一直像移动菜园一样富饶呢！”',
      },
      {
        companionId: 'kallen_oathbreaker',
        companionName: '凯伦·断誓',
        roleTitle: '断誓重装剑士',
        attitudeTag: 'fresh_relief',
        dialogueLineZh: '“连续几日干粮肉脯之后，能吃到这样清脆爽口的现炒青菜与菌柄，整个人都清爽过来了。”',
      },
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_hearth_heat',
        dialogueLineZh: '“猛火快颠不出水，烟熏培根油裹着脆菜叶，连不爱啃草的矮人都忍不住扒完一整盘！”',
      },
      {
        companionId: 'lyra_cindercandle',
        companionName: '莱拉·烬烛',
        roleTitle: '烬烛牧师',
        attitudeTag: 'happy_smile',
        dialogueLineZh: '“走路菇的脚切成条炒出来竟然这么脆甜弹牙，一点土腥味都没有！”',
      },
    ],
  },
  {
    id: 'dm_recipe_12_treasure_bug_coin_roe_blini_platter',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'stone_oven_bake',
    preferredUtensilId: 'stone_oven',
    cookingTechniqueLabelZh: '石窑麦香烘焙',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 77,
    name: '宝虫金珠鱼子酱配石窑烤薄饼',
    nameEn: 'Stone-Oven Warm Blinis Topped with Sour Cream & Treasure-Bug Golden Roe',
    category: 'high_gastronomy',
    tier: 4,
    unlockedByDefault: true,
    ingredients: ['treasure_bug_coin_pearl_roe', 'ing_goldensheaf_flour', 'ing_fresh_cream_butter', 'slime_digestive_vinegar'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['treasure_bug_coin_pearl_roe'], ['ing_goldensheaf_flour', 'ing_fresh_cream_butter']],
      priority: 129,
    },
    greatSuccessDC: 14,
    untilLongRest: true,
    durationBattles: 6,
    nutritionProfile: { caloriesKcal: 580, manaContentMp: 50, satietyScore: 74, moraleBoost: 38 },
    buffSummaryZh: '秘宝、暗门与拟态魔物感知 +3，战利品与金币发现率 +25%，魅力与游说检定 +2，临时生命 +16',
    buffEffects: {
      tempHp: 16,
      trapAndMimicPerceptionBonus: 3,
      explorationFindBonusPct: 25,
      skillBonuses: { perception: 3, persuasion: 2 },
      abilityCheckBonuses: { cha: 2 },
    },
    flavorDesc: '石窑余温烘出巴掌大小、边缘金黄微脆的麦香发酵小薄饼，趁热抹上一层微酸绵密的鲜奶油，再豪奢地堆满璀璨夺目的宝虫金珠卵粒；一口咬下，温热松软的饼底托着数百颗在齿间噼啪爆浆的冰镇咸鲜金珠，浓郁鱼子酱般的奢华鲜韵瞬间席卷整个口腔。',
    companionTasteReactions: [
      {
        companionId: 'serina_starash',
        companionName: '瑟琳娜·星灰',
        roleTitle: '星灰奥术师',
        attitudeTag: 'reluctant_then_two_bowls',
        dialogueLineZh: '“刚才还在钱袋里乱爬的假金币虫子，怎么可能端上餐桌……唔？！这爆浆的咸鲜金珠和热奶油薄饼，跟冬宫的黄金鲟鱼子酱一模一样！再给我两片！”',
      },
      {
        companionId: 'velna_duskwhisper',
        companionName: '维尔娜·暮语',
        roleTitle: '暗影诡术师',
        attitudeTag: 'treasure_hunter',
        dialogueLineZh: '“虽然假金币不能拿去商会换钱，但能变成比金币还值钱的顶级鱼子酱进肚子，这波买卖血赚不亏！”',
      },
      {
        companionId: 'zeth_astralwind',
        companionName: '泽斯·星风',
        roleTitle: '星风武僧',
        attitudeTag: 'refined_balance',
        dialogueLineZh: '“热饼与冷珠一温一凉，奶油醇厚与果酸清爽彼此映衬，层次分明。”',
      },
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_hearth_heat',
        dialogueLineZh: '“石窑炉膛温度控得稳，薄饼气孔均匀暄软，托住这勺金珠半点不塌底！”',
      },
    ],
  },
  {
    id: 'dm_recipe_13_dryad_flower_bud_orc_cheese_gratin',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'stone_oven_bake',
    preferredUtensilId: 'stone_oven',
    cookingTechniqueLabelZh: '石窑麦香烘焙',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 78,
    name: '甘蜜花蕾奶酪焗盅',
    nameEn: 'Stone-Oven Gratin of Dryad Nectar Flower Buds & Cave-Aged Orc Cheese',
    category: 'stone_oven_bake',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['dryad_sweet_bud_flower', 'orc_fermented_cheese', 'minotaur_cream_milk', 'ing_fresh_cream_butter'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['dryad_sweet_bud_flower'], ['orc_fermented_cheese']],
      priority: 122,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 6,
    nutritionProfile: { caloriesKcal: 730, manaContentMp: 64, satietyScore: 84, moraleBoost: 33 },
    buffSummaryZh: '法术攻击检定 +2，恢复 1 个二环法术位，获得催眠花粉、睡眠与致盲豁免优势，临时生命 +18',
    buffEffects: {
      tempHp: 18,
      spellAttackBonus: 2,
      restoreSpellSlotLevel: 2,
      restoreSpellSlotCount: 1,
      concentrationAdvantage: true,
      saveBonuses: { wis: 2 },
    },
    flavorDesc: '摘净致幻雄蕊的树精硕大花蕾浸满魔牛浓醇白酱，铺上厚厚一层刨丝半兽人岩窟熟化金黄奶酪送入石窑猛火焗烤；出炉时陶盅表面鼓起焦褐诱人的芝士脆泡，叉尖挑起拉出尺许金丝，内里肥厚花托清甜柔嫩似奶油洋蓟，咸香乳酪与幽雅花蜜交融得妙不可言。',
    companionTasteReactions: [
      {
        companionId: 'aurora_oakheart',
        companionName: '奥萝拉·橡心',
        roleTitle: '翠环德鲁伊',
        attitudeTag: 'floral_bliss',
        dialogueLineZh: '“树精花托的清甜花蜜刚好中和了半兽人岩窟奶酪的浓烈咸香，拉丝烫嘴的时候幸福感都要溢出来了！”',
      },
      {
        companionId: 'serina_starash',
        companionName: '瑟琳娜·星灰',
        roleTitle: '星灰奥术师',
        attitudeTag: 'reluctant_then_two_bowls',
        dialogueLineZh: '“半兽人地窖发酵的奶酪配树精花苞？听着像黑暗炼金配方……唔，这焦脆芝士皮下面的花托怎么比鹅肝白酱还细腻清甜！把边上那块焦皮留给我！”',
      },
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_hearth_heat',
        dialogueLineZh: '“石窑顶火烤出的这层豹纹焦斑太漂亮了！半兽人那帮家伙别的本事一般，窖藏奶酪的手艺还真不赖！”',
      },
      {
        companionId: 'lyra_cindercandle',
        companionName: '莱拉·烬烛',
        roleTitle: '烬烛牧师',
        attitudeTag: 'warm_comfort',
        dialogueLineZh: '“好浓郁的奶香与花香，吃下去之后脑海格外清明，再也不怕树精的催眠花粉了。”',
      },
    ],
  },
  {
    id: 'dm_recipe_14_kabayaki_giant_parasite_wild_rice_don',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'charcoal_grill',
    preferredUtensilId: 'charcoal_grill',
    cookingTechniqueLabelZh: '果木炭火炙烤',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 79,
    name: '蒲烧海兽柳野米饭',
    nameEn: 'Charcoal-Glazed Kabayaki Kraken Giant-Parasite over Wild Marsh Rice',
    category: 'charcoal_grill',
    tier: 4,
    unlockedByDefault: true,
    ingredients: ['giant_parasite_kabayaki_fillet', 'ing_sunken_marsh_wild_rice', 'dungeon_beetle_honey_sac', 'ing_copperanvil_dark_ale'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['giant_parasite_kabayaki_fillet'], ['ing_sunken_marsh_wild_rice']],
      priority: 129,
    },
    greatSuccessDC: 14,
    untilLongRest: true,
    durationBattles: 6,
    nutritionProfile: { caloriesKcal: 860, manaContentMp: 54, satietyScore: 94, moraleBoost: 30 },
    buffSummaryZh: '涉水与沼泽地形完全免减速，破甲削韧效率 +22%，近战攻击检定 +2，临时生命 +22',
    buffEffects: {
      tempHp: 22,
      allAttackBonus: 2,
      poiseBreakPct: 22,
      moveSpeedMeters: 1.5,
      saveBonuses: { con: 2 },
    },
    flavorDesc: '平剖定型的克拉肯巨型寄生虫肥厚腹柳在果木炭火上反复刷涂黑麦酒与琥珀蜜熬成的浓稠蒲烧酱汁，皮下丰腴白脂烤至滋滋冒泡、表皮红亮微焦宛若顶级蒲烧大河鳗；整片铺在热气蒸腾的芦荡野香米饭上，甜咸焦香的浓郁酱脂渗入米芯，肥糯绵密入口即化。',
    companionTasteReactions: [
      {
        companionId: 'serina_starash',
        companionName: '瑟琳娜·星灰',
        roleTitle: '星灰奥术师',
        attitudeTag: 'reluctant_then_two_bowls',
        dialogueLineZh: '“绝对不行！那可是从克拉肯肚子里拽出来的巨型寄生虫！就算烤得再像鳗鱼饭我也……呜？！这肥糯胶质和焦糖酱香……不准告诉别人我吃了两碗！”',
      },
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_hearth_heat',
        dialogueLineZh: '“高明！先白烤逼出腥油、再三刷浓酱猛火收焦，彻底熟透半点隐患不留，比灰港百年鳗鱼屋烤得还地道！”',
      },
      {
        companionId: 'kallen_oathbreaker',
        companionName: '凯伦·断誓',
        roleTitle: '断誓重装剑士',
        attitudeTag: 'pragmatic_praise',
        dialogueLineZh: '“只要彻底烤熟去除了寄生风险，这高密度油脂配野米饭确实是补充体力的顶级军粮。”',
      },
      {
        companionId: 'velna_duskwhisper',
        companionName: '维尔娜·暮语',
        roleTitle: '暗影诡术师',
        attitudeTag: 'teasing_grin',
        dialogueLineZh: '“哈哈，看星灰大小姐嘴上嫌弃、勺子却把拌满蒲烧酱的锅巴全刮干净了，就知道这手艺有多绝！”',
      },
    ],
  },
  {
    id: 'dm_recipe_15_kelpie_kelp_mane_simmered_brisket_pot',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'hearth_stew',
    preferredUtensilId: 'cast_iron_pot',
    cookingTechniqueLabelZh: '铸铁慢炖汤锅',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 80,
    name: '凯尔派海藻鬃丝浓汤慢炖胸肉',
    nameEn: 'Slow-Simmered Kelpie Marbled Brisket in Symbiotic Kombu-Mane Broth',
    category: 'hearth_stew',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['kelpie_brisket', 'kelpie_kelp_mane', 'ing_highland_potato', 'ing_greyhaven_sea_salt'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['kelpie_brisket'], ['kelpie_kelp_mane']],
      priority: 123,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 6,
    nutritionProfile: { caloriesKcal: 820, manaContentMp: 48, satietyScore: 91, moraleBoost: 27 },
    buffSummaryZh: '获得寒冷抗性（减伤 35%），涉水与游泳运动检定 +3，立即恢复 24 点生命，临时生命 +18',
    buffEffects: {
      instantHealHp: 24,
      tempHp: 18,
      coldDamageReductionPct: 35,
      resistances: ['cold'],
      skillBonuses: { athletics: 3 },
    },
    flavorDesc: '刮净表皮黏液的凯尔派肥嫩胸腩与自身共生的深绿海藻鬃丝同入铸铁深锅，仅佐灰港粗海盐与高山黄心薯文火慢煨两刻；海藻鬃丝析出的浓郁昆布鲜味与冷水兽肉的醇厚脂香天然契合，炖至半透明的筋花软糯滑润、瘦肉酥烂入味，汤色清亮却鲜美透骨。',
    companionTasteReactions: [
      {
        companionId: 'kallen_oathbreaker',
        companionName: '凯伦·断誓',
        roleTitle: '断誓重装剑士',
        attitudeTag: 'hearty_nod',
        dialogueLineZh: '“水马自己的海藻鬃毛恰好就是最配它胸腩肉的炖汤香料，大自然的共生法则真是奇妙，肉烂汤鲜。”',
      },
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_hearth_heat',
        dialogueLineZh: '“先大火飞水撇净沫子、再微火慢煨保住汤色清亮，这胸腩筋头巴脑炖得一抿就化，绝了！”',
      },
      {
        companionId: 'aurora_oakheart',
        companionName: '奥萝拉·橡心',
        roleTitle: '翠环德鲁伊',
        attitudeTag: 'ecological_insight',
        dialogueLineZh: '“凯尔派虽然凶猛，但这样把鬃藻与胸肉毫不浪费地合炖，一点水腥味都没有，反而像海风一样清鲜。”',
      },
      {
        companionId: 'serina_starash',
        companionName: '瑟琳娜·星灰',
        roleTitle: '星灰奥术师',
        attitudeTag: 'pleasant_surprise',
        dialogueLineZh: '“原本以为地下湖水怪的肉会又柴又腥，没想到油脂比雪原和牛还细腻，那块吸饱汤汁的黄心薯也分我一半！”',
      },
    ],
  },
  {
    id: 'dm_recipe_16_almiraj_herb_cutlet_golden_curry',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'charcoal_grill',
    preferredUtensilId: 'copper_skillet',
    cookingTechniqueLabelZh: '青纹银铜锅酥煎',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 81,
    name: '香草酥炸兔排咖喱',
    nameEn: 'Herb-Crusted Almiraj Tenderloin Cutlet with Spiced Labyrinth Golden Curry',
    category: 'pan_seared',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['almiraj_tenderloin', 'ing_cinder_hot_chili', 'ing_sweet_onion_garlic', 'ing_sunken_marsh_wild_rice'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['almiraj_tenderloin'], ['ing_cinder_hot_chili', 'ing_cinder_chili_pepper']],
      priority: 121,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 6,
    nutritionProfile: { caloriesKcal: 840, manaContentMp: 44, satietyScore: 90, moraleBoost: 33 },
    buffSummaryZh: '移动速度 +2.0m，先攻检定 +3，暴击率 +5%，敏捷豁免 +1，临时生命 +18',
    buffEffects: {
      tempHp: 18,
      moveSpeedMeters: 2.0,
      initiativeBonus: 3,
      critChancePct: 5,
      saveBonuses: { dex: 1 },
    },
    flavorDesc: '剔净银膜的一角兔雪花厚里脊裹上香草麦屑，在铜煎锅中半煎半炸出金黄酥脆外壳，刀刃切开时粉嫩无筋的兔肉涌出清澈肉汁；浇上焦糖洋葱与烬冠火椒慢炒熬成的浓郁辛香金咖喱酱，酥脆肉排、微辣浓汁与饱满野香米同嚼，瞬间点燃全身奔袭战意。',
    companionTasteReactions: [
      {
        companionId: 'zeth_astralwind',
        companionName: '泽斯·星风',
        roleTitle: '星风武僧',
        attitudeTag: 'swift_energy',
        dialogueLineZh: '“一角兔不愧是迷宫疾风，里脊柔嫩毫无赘脂，辛香咖喱一下肚，脚下生风！”',
      },
      {
        companionId: 'velna_duskwhisper',
        companionName: '维尔娜·暮语',
        roleTitle: '暗影诡术师',
        attitudeTag: 'crispy_fan',
        dialogueLineZh: '“刚才被那只独角兔子顶破斗篷的气总算消了！炸排外壳脆得掉渣，一半蘸咖喱一半留着干吃最过瘾！”',
      },
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_hearth_heat',
        dialogueLineZh: '“洋葱炒到深琥珀色再下火椒熬酱，兔排起锅时机分毫不差，外酥里嫩够劲道！”',
      },
      {
        companionId: 'lyra_cindercandle',
        companionName: '莱拉·烬烛',
        roleTitle: '烬烛牧师',
        attitudeTag: 'cute_guilt_yummy',
        dialogueLineZh: '“虽然一角兔长着毛茸茸的长耳朵有点可爱……呜，可是炸肉排配热咖喱实在太香了，对不起啦我开动了！”',
      },
    ],
  },
  {
    id: 'dm_recipe_17_hippogriff_keel_dumpling_clear_broth',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'hearth_stew',
    preferredUtensilId: 'cast_iron_pot',
    cookingTechniqueLabelZh: '铸铁慢炖汤锅',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 82,
    name: '鹰马龙骨胸肉水饺清汤锅',
    nameEn: 'Hand-Pleated Hippogriff Dual-Meat Dumplings in Clear Keel-Bone Broth',
    category: 'guild_soup',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['hippogriff_keel_breast', 'ing_goldensheaf_flour', 'golem_field_mana_cabbage', 'ing_sweet_onion_garlic'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['hippogriff_keel_breast'], ['ing_goldensheaf_flour']],
      priority: 122,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 6,
    nutritionProfile: { caloriesKcal: 750, manaContentMp: 46, satietyScore: 89, moraleBoost: 32 },
    buffSummaryZh: '立即恢复 26 点生命，近战与远程攻击检定 +1，跳跃与攀爬运动检定 +3，临时生命 +16',
    buffEffects: {
      instantHealHp: 26,
      tempHp: 16,
      allAttackBonus: 1,
      skillBonuses: { athletics: 3, acrobatics: 2 },
    },
    flavorDesc: '将鹰马前胸猛禽白肉与骏马红肉分肌细斩，拌入脆甜魔像卷心菜碎包进筋道手擀麦皮，投入鹰马龙骨熬制的乳白清汤中三滚浮起；薄透面皮裹着圆鼓鼓的粉嫩肉馅，咬开小口先吸尽滚烫鲜甜的禽兽双鲜汤汁，再连皮带馅大口咀嚼，温暖踏实感直抵心扉。',
    companionTasteReactions: [
      {
        companionId: 'kallen_oathbreaker',
        companionName: '凯伦·断誓',
        roleTitle: '断誓重装剑士',
        attitudeTag: 'camp_brotherhood',
        dialogueLineZh: '“大家围在篝火旁一起擀皮包水饺，倒让这幽暗迷宫有了几分故乡冬夜的烟火气。皮筋道、馅爆汁，好手艺。”',
      },
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_hearth_heat',
        dialogueLineZh: '“把受热不同的鹰白肉和马红肉剁馅合包，彻底解决了整块煮老柴的毛病！三点冷水煮出的饺子皮滑而不破！”',
      },
      {
        companionId: 'serina_starash',
        companionName: '瑟琳娜·星灰',
        roleTitle: '星灰奥术师',
        attitudeTag: 'secretly_stuffed',
        dialogueLineZh: '“我包的那几个月牙褶虽然没你的整齐，但煮出来一样鼓鼓囊囊满口鲜汤……呼，小心烫，再给我盛四个带汤的！”',
      },
      {
        companionId: 'lyra_cindercandle',
        companionName: '莱拉·烬烛',
        roleTitle: '烬烛牧师',
        attitudeTag: 'warm_family',
        dialogueLineZh: '“热腾腾的龙骨清汤配手包水饺，喝下去连肩膀的酸痛都消失了，大家一起动手做饭真好！”',
      },
    ],
  },
  {
    id: 'dm_recipe_18_griffon_marbled_sirloin_berry_reduction',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'charcoal_grill',
    preferredUtensilId: 'copper_skillet',
    cookingTechniqueLabelZh: '青纹银铜锅香煎',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 83,
    name: '狮鹫高天霜降西冷配野莓浓汁',
    nameEn: 'Pan-Seared Sky-Griffon Marbled Sirloin with Wild Berry & Dark-Ale Glaze',
    category: 'high_gastronomy',
    tier: 4,
    unlockedByDefault: true,
    ingredients: ['griffon_marbled_sirloin', 'ing_emerald_wild_berry', 'ing_fresh_cream_butter', 'ing_lemongrass_rosemary'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['griffon_marbled_sirloin'], ['ing_emerald_wild_berry', 'ing_royal_grape']],
      priority: 135,
    },
    greatSuccessDC: 15,
    untilLongRest: true,
    durationBattles: 7,
    nutritionProfile: { caloriesKcal: 920, manaContentMp: 72, satietyScore: 90, moraleBoost: 40 },
    buffSummaryZh: '全攻击检定 +2，暴击额外伤害 +6，获得恐慌与威压豁免优势，移动速度 +1.5m，临时生命 +24',
    buffEffects: {
      tempHp: 24,
      allAttackBonus: 2,
      critBonusFlatDamage: 6,
      frightenedSaveAdvantage: true,
      moveSpeedMeters: 1.5,
    },
    flavorDesc: `剜净尾脂腺的狮鹫厚切霜降西冷在${TERM_VEINSILVER}铜锅中以迷迭香焦化黄油反复淋浇封煎，外壳结出深棕酥脆焦壳，切开内芯呈诱人玫瑰绯红；淋上锅底肉汁与晨露野莓熬收的紫红宝石浓酱，飞禽之王的清冽鲜味与雄狮红肉的澎湃脂香交织，微酸果韵更衬得肉香悠长。`,
    companionTasteReactions: [
      {
        companionId: 'balthazar_cinderscale',
        companionName: '巴萨扎尔·烬鳞',
        roleTitle: '龙裔圣武士',
        attitudeTag: 'noble_feast',
        dialogueLineZh: '“天空霸主狮鹫的西冷肉排竟有如此磅礴而高雅的风味！血脉随之激昂，任何强敌的威压都休想令我动摇分毫！”',
      },
      {
        companionId: 'serina_starash',
        companionName: '瑟琳娜·星灰',
        roleTitle: '星灰奥术师',
        attitudeTag: 'royal_praise',
        dialogueLineZh: '“五分熟玫瑰色切面配野莓收汁，摆盘与口感完全达到了鸦冠王宫国宴水准……好吧，在迷宫料理这件事上我彻底服你了！”',
      },
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_hearth_heat',
        dialogueLineZh: '“热勺不断把焦化黄油浇在厚肉排背上，熟度均匀到毫米！连挑剔的精灵贵族来了都得舔盘子！”',
      },
      {
        companionId: 'zeth_astralwind',
        companionName: '泽斯·星风',
        roleTitle: '星风武僧',
        attitudeTag: 'sky_spirit',
        dialogueLineZh: '“既有走兽之沉稳气血，又有苍鹰之凌厉轻灵，一刀一叉皆是锋芒。”',
      },
    ],
  },
  {
    id: 'dm_recipe_19_minotaur_milk_golden_apple_bread_pudding',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'stone_oven_bake',
    preferredUtensilId: 'stone_oven',
    cookingTechniqueLabelZh: '石窑麦香烘焙',
    banquetCourse: 'dessert_bake',
    banquetCourseLabelZh: '烘焙甜点',
    index: 84,
    name: '石窑金果鲜乳布丁',
    nameEn: 'Stone-Oven Sunlit Apple & Cream-Milk Bread Pudding',
    category: 'stone_oven_bake',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['minotaur_cream_milk', 'golden_village_sun_apple', 'harpy_golden_egg', 'ing_goldensheaf_flour'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['minotaur_cream_milk'], ['golden_village_sun_apple', 'harpy_golden_egg']],
      priority: 124,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 6,
    nutritionProfile: { caloriesKcal: 680, manaContentMp: 60, satietyScore: 84, moraleBoost: 42 },
    buffSummaryZh: '全能力属性检定 +1，同伴连携暴击率 +4%，全豁免 +1，临时生命 +20',
    buffEffects: {
      tempHp: 20,
      allAbilityCheckBonus: 1,
      allSaveBonus: 1,
      partyLinkCritPct: 4,
    },
    flavorDesc: '吸饱高乳脂魔牛浓醇鲜奶与鹰身女妖金蛋液的麦香面包块，与糖渍地脉日耀金果丁层层叠入陶烤盘，经石窑温暖炉火慢烤至高高蓬起；表层金果微焦流淌太妃蜜泽，底层蛋奶布丁滑嫩颤动如凝脂，浓郁乳香与果甜在舌尖化开，瞬间治愈旅途疲惫。',
    companionTasteReactions: [
      {
        companionId: 'lyra_cindercandle',
        companionName: '莱拉·烬烛',
        roleTitle: '烬烛牧师',
        attitudeTag: 'heavenly_dessert',
        dialogueLineZh: '“太幸福了，温热绵密的蛋奶布丁裹着焦糖化的日耀金果，在幽深地脉里吃到这一口简直像沐浴在晨曦神殿的阳光下！”',
      },
      {
        companionId: 'serina_starash',
        companionName: '瑟琳娜·星灰',
        roleTitle: '星灰奥术师',
        attitudeTag: 'reluctant_then_two_bowls',
        dialogueLineZh: '“魔牛奶和哈比鸟蛋烤的布丁？我本来只想浅尝一勺……呜，这奶皮焦香和金果甜润也太治愈了吧，烤盘角落那块脆边归我了！”',
      },
      {
        companionId: 'aurora_oakheart',
        companionName: '奥萝拉·橡心',
        roleTitle: '翠环德鲁伊',
        attitudeTag: 'warm_praise',
        dialogueLineZh: '“浓醇乳香里透着地脉果园的清甜生命力，吃下去整颗心都安定温暖起来。”',
      },
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_hearth_heat',
        dialogueLineZh: '“石窑底火稳当，中心凝得像嫩豆腐一样滑，表面又烤出了焦糖脆壳，连老子这大胡子都吃美了！”',
      },
    ],
  },
  {
    id: 'dm_recipe_20_basilisk_double_yolk_thick_tamagoyaki',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'charcoal_grill',
    preferredUtensilId: 'copper_skillet',
    cookingTechniqueLabelZh: '青纹银铜锅厚烧',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 85,
    name: '鸡松双黄厚烧蛋卷',
    nameEn: 'Layered Basilisk Double-Yolk Tamagoyaki Roll Stuffed with Savory Breast Floss',
    category: 'pan_seared',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['basilisk_rich_yolk_egg', 'basilisk_breast_cut', 'kelpie_kelp_mane', 'ing_greyhaven_sea_salt'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['basilisk_rich_yolk_egg'], ['basilisk_breast_cut']],
      priority: 123,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 6,
    nutritionProfile: { caloriesKcal: 610, manaContentMp: 45, satietyScore: 80, moraleBoost: 29 },
    buffSummaryZh: '获得毒素抗性，中毒与麻痹豁免优势，施法专注豁免优势，临时生命 +18',
    buffEffects: {
      tempHp: 18,
      concentrationAdvantage: true,
      resistances: ['poison'],
      saveBonuses: { con: 2, wis: 1 },
    },
    flavorDesc: `过筛滤净的蛇鸡兽橙红双黄蛋液调入凯尔派昆布清高汤，在${TERM_VEINSILVER}方铜锅中分四次薄摊层层卷裹酥香蛇鸡胸肉松；切开的金黄厚蛋卷断面湿润如凝脂蜜糕，滚烫高汤随齿尖轻咬汩汩涌出，浓郁蛋黄脂香与鲜嫩禽肉丝彼此交融，构筑起稳固的抗毒屏障。`,
    companionTasteReactions: [
      {
        companionId: 'zeth_astralwind',
        companionName: '泽斯·星风',
        roleTitle: '星风武僧',
        attitudeTag: 'zen_craft',
        dialogueLineZh: '“四次淋蛋、四次翻卷，层层不断且锁满昆布高汤，手腕控锅的巧劲令人赞叹。”',
      },
      {
        companionId: 'serina_starash',
        companionName: '瑟琳娜·星灰',
        roleTitle: '星灰奥术师',
        attitudeTag: 'reluctant_then_two_bowls',
        dialogueLineZh: '“蛇尾怪鸡生的软壳蛋，听着就让人起鸡皮疙瘩……唔？！怎么会这么嫩滑多汁，咬下去满嘴都是高汤蛋香！再夹两块中间最厚的给我！”',
      },
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_hearth_heat',
        dialogueLineZh: '“半点焦斑都没有的金黄嫩蛋卷，配着里面炒香的蛇鸡胸肉丝，亲子同锅鲜上加鲜！”',
      },
      {
        companionId: 'kallen_oathbreaker',
        companionName: '凯伦·断誓',
        roleTitle: '断誓重装剑士',
        attitudeTag: 'clean_protein',
        dialogueLineZh: '“避开了苦胆之后，蛇鸡兽的胸肉与双黄卵纯粹得挑不出半点毛病，行军路上吃着也清爽方便。”',
      },
    ],
  },
  {
    id: 'dm_recipe_21_salamander_fat_garlic_focaccia_toast',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'stone_oven_bake',
    preferredUtensilId: 'stone_oven',
    cookingTechniqueLabelZh: '石窑麦香烘焙',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 86,
    name: '火蜥脂香煎蒜烤饼',
    nameEn: 'Stone-Oven Garlic & Rosemary Focaccia Basted in Rendered Flame-Salamander Lard',
    category: 'hearth_bake',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['flame_salamander_belly_fat', 'ing_goldensheaf_flour', 'ing_sweet_onion_garlic', 'ing_lemongrass_rosemary'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['flame_salamander_belly_fat'], ['ing_goldensheaf_flour']],
      priority: 121,
    },
    greatSuccessDC: 12,
    untilLongRest: true,
    durationBattles: 6,
    nutritionProfile: { caloriesKcal: 710, manaContentMp: 48, satietyScore: 86, moraleBoost: 28 },
    buffSummaryZh: '获得火焰抗性与严寒减伤（35%），近战武器附加 +3 火焰伤害，临时生命 +17',
    buffEffects: {
      tempHp: 17,
      weaponDamageFlat: 3,
      coldDamageReductionPct: 35,
      fireAshResistancePct: 35,
      resistances: ['fire'],
    },
    flavorDesc: '冷锅慢逼出的澄澈金红炎蜥蜴腹脂与拍碎大蒜、迷迭香针叶一同浇在按满指窝的发酵麦团上，连同酥脆金黄油渣送入石窑猛火烘烤；出炉时红亮火脂在面饼凹窝中欢快跃动，外底酥脆如锅巴而内芯气孔蓬松暄软，蒜香油渣咬下咔嚓留香，暖意绵延不绝。',
    companionTasteReactions: [
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_hearth_heat',
        dialogueLineZh: '“刮净硫磺鳞再冷锅熬出的炎蜥蜴油就是香！这烤饼底壳被热油煎得金黄酥脆，上面嵌的油渣和烤蒜粒下酒一绝！”',
      },
      {
        companionId: 'balthazar_cinderscale',
        companionName: '巴萨扎尔·烬鳞',
        roleTitle: '龙裔圣武士',
        attitudeTag: 'flame_affinity',
        dialogueLineZh: '“温和驯服的火元素脂香融入麦饼之中，吃下去连吐息都带着暖融融的炉火威势！”',
      },
      {
        companionId: 'velna_duskwhisper',
        companionName: '维尔娜·暮语',
        roleTitle: '暗影诡术师',
        attitudeTag: 'crispy_edges',
        dialogueLineZh: '“油渣脆而不腻，蒜香烤进面芯里了，揣两块在怀里当暖手干粮也不错。”',
      },
      {
        companionId: 'lyra_cindercandle',
        companionName: '莱拉·烬烛',
        roleTitle: '烬烛牧师',
        attitudeTag: 'cozy_warmth',
        dialogueLineZh: '“原本担心炎蜥蜴的油脂会辣嗓子，没想到这么醇香温和，冷天吃一块浑身都不怕冻了！”',
      },
    ],
  },
  {
    id: 'dm_recipe_22_ice_golem_shaved_ice_beetle_honey_parfait',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'stone_oven_bake',
    preferredUtensilId: 'cast_iron_pot',
    cookingTechniqueLabelZh: '青纹银冰刨冷制',
    banquetCourse: 'dessert_bake',
    banquetCourseLabelZh: '烘焙甜点',
    index: 87,
    name: '琥珀蜜露雾凇刨冰',
    nameEn: 'Millennial Ice-Golem Rime Shaved-Ice Parfait with Amber Beetle-Honey & Sun-Apple',
    category: 'stone_oven_bake',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['ice_golem_shaved_rime_crystal', 'dungeon_beetle_honey_sac', 'golden_village_sun_apple', 'ing_frost_mint'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['ice_golem_shaved_rime_crystal'], ['dungeon_beetle_honey_sac', 'golden_village_sun_apple']],
      priority: 126,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 6,
    nutritionProfile: { caloriesKcal: 430, manaContentMp: 74, satietyScore: 65, moraleBoost: 41 },
    buffSummaryZh: '熔岩酷暑与灼热地形完全免疫，恢复 1 个一环法术位，移动速度 +1.5m，火焰抗性，临时生命 +16',
    buffEffects: {
      tempHp: 16,
      moveSpeedMeters: 1.5,
      restoreSpellSlotLevel: 1,
      restoreSpellSlotCount: 1,
      mountLavaHeatImmunity: true,
      fireAshResistancePct: 40,
      resistances: ['fire'],
    },
    flavorDesc: '取冰魔像魔核外围千年纯净雾凇逆纹精刨出高耸蓬松的雪花冰山，淋满澄金透亮的清道夫琥珀花蜜，四周环绕蜜渍日耀金果丁与冰晶薄荷；雪花冰触舌即化作丝滑甘泉，绝无寻常碎冰的粗糙碴感，沁骨清凉携着馥郁果蜜直透天灵，令熔岩层暑气顷刻消散。',
    companionTasteReactions: [
      {
        companionId: 'serina_starash',
        companionName: '瑟琳娜·星灰',
        roleTitle: '星灰奥术师',
        attitudeTag: 'reluctant_then_two_bowls',
        dialogueLineZh: '“拿刚才砸断石柱的冰魔像碎片做刨冰，还淋甲虫蜜？！我才不……哇，这千年魔素雾凇怎么像云朵奶油一样入口即化！再帮我刨满满一高杯！”',
      },
      {
        companionId: 'lyra_cindercandle',
        companionName: '莱拉·烬烛',
        roleTitle: '烬烛牧师',
        attitudeTag: 'pure_bliss',
        dialogueLineZh: '“在闷热的地下火山回廊里能吃到淋满金果蜜露的雪花刨冰，简直像做梦一样清凉甜美！”',
      },
      {
        companionId: 'zeth_astralwind',
        companionName: '泽斯·星风',
        roleTitle: '星风武僧',
        attitudeTag: 'cool_mind',
        dialogueLineZh: '“冰晶蕴含纯粹静谧魔素，一口入喉，燥火全消，心神澄澈无尘。”',
      },
      {
        companionId: 'balthazar_cinderscale',
        companionName: '巴萨扎尔·烬鳞',
        roleTitle: '龙裔圣武士',
        attitudeTag: 'refreshing_cheer',
        dialogueLineZh: '“哈哈，连我这习惯烈火的龙裔都觉得这杯琥珀蜜露雾凇冰爽快至极！”',
      },
    ],
  },
  {
    id: 'dm_recipe_23_orc_aged_cheese_monster_meat_hearth_pizza',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'stone_oven_bake',
    preferredUtensilId: 'stone_oven',
    cookingTechniqueLabelZh: '石窑麦香烘焙',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 88,
    name: '石窑窖藏双拼披萨',
    nameEn: 'Stone-Oven Orc Cave-Cheese Pizza with Bicorn Sausage & Walking-Mushroom Slices',
    category: 'stone_oven_bake',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['orc_fermented_cheese', 'bicorn_offal_and_casing', 'walking_mushroom_cap', 'ing_goldensheaf_flour'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [['orc_fermented_cheese'], ['bicorn_offal_and_casing', 'walking_mushroom_cap'], ['ing_goldensheaf_flour']],
      priority: 127,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 6,
    nutritionProfile: { caloriesKcal: 940, manaContentMp: 48, satietyScore: 96, moraleBoost: 37 },
    buffSummaryZh: '全队连携暴击率 +5%，行囊负重上限 +24kg，破甲削韧效率 +20%，临时生命 +22',
    buffEffects: {
      tempHp: 22,
      partyLinkCritPct: 5,
      carryWeightBonusKg: 24,
      poiseBreakPct: 20,
    },
    flavorDesc: '手抛石磨麦团抹上浓香番茄蒜酱，铺满厚切双角兽香草肉肠片、手撕走路菇肥厚菌瓣与整层半兽人岩窟熟化奶酪，推入炽热石窑九十秒急火烘出焦香虎斑饼边；趁热切角提起，滚烫金黄芝士瀑布般拉丝不断，酥韧麦边、爆汁肉肠与鲜嫩菌伞汇聚成圆桌狂欢。',
    companionTasteReactions: [
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_hearth_heat',
        dialogueLineZh: '“石窑高温猛烤九十秒，饼边鼓起焦香大泡、底壳脆挺不塌腰！这半兽人熟奶酪拉出的丝比我的胡子还长！”',
      },
      {
        companionId: 'velna_duskwhisper',
        companionName: '维尔娜·暮语',
        roleTitle: '暗影诡术师',
        attitudeTag: 'slice_grabber',
        dialogueLineZh: '“手慢无啊！肉肠焦脆加上走路菇锁汁，芝士浓得满口留香，我先抢两块料最足的！”',
      },
      {
        companionId: 'serina_starash',
        companionName: '瑟琳娜·星灰',
        roleTitle: '星灰奥术师',
        attitudeTag: 'reluctant_then_two_bowls',
        dialogueLineZh: '“用手抓着吃半兽人奶酪烤饼也太不淑女了……唔，这融化拉丝的岩窟芝士配烤走路菇怎么这么香！谁也不许动最后那块三角！”',
      },
      {
        companionId: 'kallen_oathbreaker',
        companionName: '凯伦·断誓',
        roleTitle: '断誓重装剑士',
        attitudeTag: 'team_spirit',
        dialogueLineZh: '“一张热饼分作八角，全队围坐分食，连彼此配合的默契都紧密了许多。”',
      },
    ],
  },
  {
    id: 'dm_recipe_24_undine_mana_spring_kraken_sucker_stew',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'hearth_stew',
    preferredUtensilId: 'cast_iron_pot',
    cookingTechniqueLabelZh: '铸铁慢炖汤锅',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 89,
    name: '灵泉清炖深海章足',
    nameEn: 'Crystal Undine Mana-Spring Hotpot with Tenderized Kraken Tentacle Suckers',
    category: 'guild_soup',
    tier: 4,
    unlockedByDefault: true,
    ingredients: ['kraken_tentacle_sucker_slice', 'undine_pure_mana_spring_water', 'kelpie_kelp_mane', 'ing_frost_mint'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['kraken_tentacle_sucker_slice'], ['undine_pure_mana_spring_water']],
      priority: 133,
    },
    greatSuccessDC: 14,
    untilLongRest: true,
    durationBattles: 7,
    nutritionProfile: { caloriesKcal: 670, manaContentMp: 92, satietyScore: 83, moraleBoost: 35 },
    buffSummaryZh: '法术豁免 DC +1，法术攻击 +2，立即恢复 1 个三环法术位，获得闪电与寒冷双抗，临时生命 +22',
    buffEffects: {
      tempHp: 22,
      spellSaveDcBonus: 1,
      spellAttackBonus: 2,
      restoreSpellSlotLevel: 3,
      restoreSpellSlotCount: 1,
      resistances: ['cold', 'lightning'],
    },
    flavorDesc: '抠净角质齿环并木槌捶松的深海克拉肯透光吸盘薄片，浸入银勺平息后的温蒂妮高纯魔素灵泉与昆布清汤中微沸轻涮；雪白腕片遇热卷成玲珑玉盏，盛满泛着蔚蓝微光的甘冽高汤，入口脆嫩弹牙、鲜甜如凝露海玉，温顺水元素魔素瞬间盈满全身奥术星环。',
    companionTasteReactions: [
      {
        companionId: 'serina_starash',
        companionName: '瑟琳娜·星灰',
        roleTitle: '星灰奥术师',
        attitudeTag: 'arcane_ecstasy',
        dialogueLineZh: '“天哪，这简直是能喝的液态高阶魔力水晶！而且捶松薄切的克拉肯吸盘比鲜贝柱还脆甜，枯竭的三环法术位瞬间充盈了，再盛一碗汤！”',
      },
      {
        companionId: 'zeth_astralwind',
        companionName: '泽斯·星风',
        roleTitle: '星风武僧',
        attitudeTag: 'ocean_calm',
        dialogueLineZh: '“刀工薄如蝉翼，涮烫不过三息，深海巨兽的狂暴竟化作了如此澄澈甘美的清泉至味。”',
      },
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_hearth_heat',
        dialogueLineZh: '“先把吸盘锯齿抠干净再用木槌敲断粗筋，微沸即起绝不久煮——这口脆嫩劲儿真是神乎其技！”',
      },
      {
        companionId: 'aurora_oakheart',
        companionName: '奥萝拉·橡心',
        roleTitle: '翠环德鲁伊',
        attitudeTag: 'water_harmony',
        dialogueLineZh: '“温蒂妮的泉水被银勺安抚得像摇篮曲一样温柔，喝下去浑身都泛着清润的水灵气呢。”',
      },
    ],
  },
  {
    id: 'dm_recipe_25_harpy_giant_egg_stone_oven_souffle',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'stone_oven_bake',
    preferredUtensilId: 'stone_oven',
    cookingTechniqueLabelZh: '石窑麦香烘焙',
    banquetCourse: 'dessert_bake',
    banquetCourseLabelZh: '烘焙甜点',
    index: 90,
    name: '石窑金卵云朵舒芙蕾',
    nameEn: 'Cloud-Light Stone-Oven Souffle Whipped from Harpy Cliff-Giant Egg & Wild Honey',
    category: 'stone_oven_bake',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['harpy_golden_egg', 'minotaur_cream_milk', 'dungeon_beetle_honey_sac', 'ing_fresh_cream_butter'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['harpy_golden_egg'], ['dungeon_beetle_honey_sac', 'ing_golden_wild_honey']],
      priority: 125,
    },
    greatSuccessDC: 14,
    untilLongRest: true,
    durationBattles: 6,
    nutritionProfile: { caloriesKcal: 530, manaContentMp: 56, satietyScore: 72, moraleBoost: 40 },
    buffSummaryZh: '敏捷豁免 +2，高处坠落伤害减半，施法专注维持优势，移动速度 +1.0m，临时生命 +16',
    buffEffects: {
      tempHp: 16,
      moveSpeedMeters: 1.0,
      concentrationAdvantage: true,
      featherFallReductionPct: 50,
      saveBonuses: { dex: 2 },
    },
    flavorDesc: '铜盆冷打至洁白坚挺的鹰身女妖高弹性蛋白霜，轻柔翻拌入融有琥珀甲虫花蜜与魔牛鲜乳的金黄蛋黄糊，在涂抹黄油的深陶盅内经石窑恒温烘烤高高升起三寸金顶；趁未回缩一勺挖开，滚烫蓬松的云朵蛋芯带着馥郁蜜香在舌尖消融，宛如吃进了整片高天轻风。',
    companionTasteReactions: [
      {
        companionId: 'lyra_cindercandle',
        companionName: '莱拉·烬烛',
        roleTitle: '烬烛牧师',
        attitudeTag: 'cloud_delight',
        dialogueLineZh: '“哇，从烤盅里鼓起来好高好蓬松！挖一勺放进嘴里像温热的甜云朵一样化开了，连脚步都变得轻飘飘的！”',
      },
      {
        companionId: 'serina_starash',
        companionName: '瑟琳娜·星灰',
        roleTitle: '星灰奥术师',
        attitudeTag: 'reluctant_then_two_bowls',
        dialogueLineZh: '“在迷宫篝火旁烤舒芙蕾？蛋白打发稍微消泡就会塌成蛋饼的……等等，这蓬松高度和细腻蜜香是怎么做到的？！快趁没塌分我最大那盅！”',
      },
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_hearth_heat',
        dialogueLineZh: '“石窑门半丝冷风没漏，炉温稳得像矮人锻炉！能把巨鸟蛋烤成一团金云彩，老子佩服！”',
      },
      {
        companionId: 'velna_duskwhisper',
        companionName: '维尔娜·暮语',
        roleTitle: '暗影诡术师',
        attitudeTag: 'rooftop_agility',
        dialogueLineZh: '“轻盈不腻还带着花蜜甜香，吃完翻越断崖裂隙都觉得身子轻了半斤。”',
      },
    ],
  },
  {
    id: 'dm_recipe_26_minotaur_aged_ribeye_truffle_skillet',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'charcoal_grill',
    preferredUtensilId: 'copper_skillet',
    cookingTechniqueLabelZh: '青纹银铜锅香煎',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 91,
    name: '黑松露香煎熟成眼肉',
    nameEn: 'Copper-Skillet Dry-Aged Labyrinth Ribeye with Rooted Black Truffle & Yak Ghee',
    category: 'high_gastronomy',
    tier: 4,
    unlockedByDefault: true,
    ingredients: ['minotaur_aged_ribeye', 'ing_forest_rooted_black_truffle', 'ing_highland_yak_ghee', 'ing_greyhaven_sea_salt'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['minotaur_aged_ribeye'], ['ing_forest_rooted_black_truffle', 'ing_starfall_black_truffle']],
      priority: 136,
    },
    greatSuccessDC: 15,
    untilLongRest: true,
    durationBattles: 7,
    nutritionProfile: { caloriesKcal: 1040, manaContentMp: 62, satietyScore: 97, moraleBoost: 39 },
    buffSummaryZh: '近战攻击额外附加 +1d6 伤害骰，力量与体质豁免 +2，破甲削韧效率 +25%，临时生命 +26',
    buffEffects: {
      tempHp: 26,
      meleeDamageDice: '1d6',
      meleeDamageFlatAvg: 3.5,
      poiseBreakPct: 25,
      saveBonuses: { str: 2, con: 2 },
    },
    flavorDesc: `排酸修边后的两指厚深层魔牛熟成肋眼排在冒烟的${TERM_VEINSILVER}铜锅与高原牦牛酥油中猛火封出琥珀脆壳，静置锁汁后切开宝石红嫩芯，刨满薄如花瓣的林间拱土黑松露与粗海盐晶；熟成牛肉浓缩如坚果奶酪般的雄浑旨味与松露幽香碰撞，每一口都涌动着拔寨巨力。`,
    companionTasteReactions: [
      {
        companionId: 'kallen_oathbreaker',
        companionName: '凯伦·断誓',
        roleTitle: '断誓重装剑士',
        attitudeTag: 'heavy_blade_power',
        dialogueLineZh: '“这熟成肋眼排的肉香浓厚得惊人，配着酥油与黑松露咽下去，握重剑的臂膀浑身是劲！”',
      },
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_hearth_heat',
        dialogueLineZh: '“两面各煎九十秒再醒肉五分钟，半滴红汁都没流到案板上全锁在肉芯里！这火候绝了！”',
      },
      {
        companionId: 'balthazar_cinderscale',
        companionName: '巴萨扎尔·烬鳞',
        roleTitle: '龙裔圣武士',
        attitudeTag: 'mighty_approval',
        dialogueLineZh: '“迷宫巨牛的力量精华尽数凝聚在这一盘三分熟厚排之中，下一战哪怕面对钢铁魔像也能正面劈开！”',
      },
      {
        companionId: 'serina_starash',
        companionName: '瑟琳娜·星灰',
        roleTitle: '星灰奥术师',
        attitudeTag: 'gourmet_awe',
        dialogueLineZh: '“熟成排酸去掉了魔兽肉原本的粗野血腥，只剩下媲美顶级和牛与黑松露的奢华幽香……那块带油花的眼肉心留给我！”',
      },
    ],
  },
  {
    id: 'dm_recipe_27_walking_mushroom_stuffed_mimic_crab_roe_bake',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'stone_oven_bake',
    preferredUtensilId: 'stone_oven',
    cookingTechniqueLabelZh: '石窑麦香烘焙',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 92,
    name: '菌伞酿金黄蟹膏盏',
    nameEn: 'Stone-Oven Walking-Mushroom Caps Stuffed with Golden Mimic-Crab Roe & Cheese',
    category: 'stone_oven_bake',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['walking_mushroom_cap', 'mimic_crab_claw_meat', 'orc_fermented_cheese', 'ing_sweet_onion_garlic'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [['walking_mushroom_cap'], ['mimic_crab_claw_meat'], ['orc_fermented_cheese']],
      priority: 128,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 6,
    nutritionProfile: { caloriesKcal: 640, manaContentMp: 50, satietyScore: 81, moraleBoost: 34 },
    buffSummaryZh: '暗门、陷阱与宝箱怪识破检定 +3，黑暗视觉 +15m，立即恢复 20 点生命，临时生命 +16',
    buffEffects: {
      instantHealHp: 20,
      tempHp: 16,
      trapAndMimicPerceptionBonus: 3,
      darkvisionMeters: 15,
      skillBonuses: { perception: 3, investigation: 3 },
    },
    flavorDesc: '严禁水洗的完整走路菇肥厚圆菌伞仰置成天然小碗，酿入满满一盏拌合蒜蓉的宝箱怪雪白蟹腿碎与橙黄金膏，顶层覆上半兽人熟化奶酪丝送入石窑烘烤；菌伞内壁渗出的清甜山珍菌汁与咕嘟冒泡的海味蟹黄芝士融为一汪金汤，一盏入口山海双鲜在舌尖齐鸣。',
    companionTasteReactions: [
      {
        companionId: 'velna_duskwhisper',
        companionName: '维尔娜·暮语',
        roleTitle: '暗影诡术师',
        attitudeTag: 'bite_sized_heaven',
        dialogueLineZh: '“用走路菇伞盖当烤碗锁住宝箱怪的蟹黄汤汁，半滴鲜味都没漏！一口一个烫嘴爆浆，太会享受了！”',
      },
      {
        companionId: 'serina_starash',
        companionName: '瑟琳娜·星灰',
        roleTitle: '星灰奥术师',
        attitudeTag: 'reluctant_then_two_bowls',
        dialogueLineZh: '“浅层走路菇和二层宝箱怪居然能组合成这么精致的焗烤前菜……唔，小心里面的蟹黄菌汤烫舌头！我还要两盏！”',
      },
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_hearth_heat',
        dialogueLineZh: '“菌伞边缘烤到微缩兜住整汪金汤，芝士焦香、蟹膏浓鲜，配黑啤能一口气炫十盏！”',
      },
      {
        companionId: 'aurora_oakheart',
        companionName: '奥萝拉·橡心',
        roleTitle: '翠环德鲁伊',
        attitudeTag: 'umami_harmony',
        dialogueLineZh: '“没有水洗的走路菇保住了最纯粹的森林菌香，托着金灿灿的蟹膏就像盛着露珠的花盏一样！”',
      },
    ],
  },
  {
    id: 'dm_recipe_28_abyssal_labyrinth_full_monster_roundtable_hotpot',
    isDungeonMeshiRecipe: true,
    cookingTechnique: 'hearth_stew',
    preferredUtensilId: 'cast_iron_pot',
    cookingTechniqueLabelZh: '铸铁慢炖汤锅',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 93,
    name: '深井行军灶百味火锅',
    nameEn: 'Grand Abyssal Labyrinth Ecological Monster-Feast Round-Table Hotpot',
    category: 'legendary_banquet',
    tier: 4,
    unlockedByDefault: true,
    ingredients: [
      'red_dragon_tail_marbled_steak',
      'mimic_crab_claw_meat',
      'walking_mushroom_cap',
      'undine_pure_mana_spring_water',
    ],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['red_dragon_tail_marbled_steak'],
        ['mimic_crab_claw_meat', 'giant_scorpion_white_meat'],
        ['undine_pure_mana_spring_water', 'walking_mushroom_cap'],
      ],
      priority: 145,
    },
    greatSuccessDC: 16,
    untilLongRest: true,
    durationBattles: 8,
    nutritionProfile: { caloriesKcal: 1320, manaContentMp: 110, satietyScore: 100, moraleBoost: 50 },
    buffSummaryZh: '全攻击检定 +2，全豁免检定 +2，立即恢复 36 点生命，临时生命 +32，获得火焰、寒冷与毒素三抗，同伴连携暴击率 +6%',
    buffEffects: {
      instantHealHp: 36,
      tempHp: 32,
      allAttackBonus: 2,
      allSaveBonus: 2,
      partyLinkCritPct: 6,
      postCombatRegenHp: 8,
      trapAndMimicPerceptionBonus: 4,
      resistances: ['fire', 'cold', 'poison'],
    },
    flavorDesc: '汇聚迷宫一层至深渊层的生态美食巅峰大锅：温蒂妮灵泉与走路菇熬出澄金菌皇底汤，宝箱怪饱满蟹腿释放深海甘甜，最后涮入薄切深渊炎龙霜降尾肉；红白雪花龙肉在滚沸鲜汤中轻摆三下即熟，集山珍、海味、魔泉与真龙脂香于一炉，令全队生命与意志臻至巅峰。',
    companionTasteReactions: [
      {
        companionId: 'serina_starash',
        companionName: '瑟琳娜·星灰',
        roleTitle: '星灰奥术师',
        attitudeTag: 'true_believer_two_bowls',
        dialogueLineZh: '“从一开始嫌弃史莱姆和大蝎子，到现在居然期待起你的深渊全魔物火锅……这涮了三秒的炎龙霜降肉片蘸蟹黄菌汤简直是神迹！把我的第二碗装满！”',
      },
      {
        companionId: 'thorin_copperbeard',
        companionName: '索林·铜须',
        roleTitle: '矮人巡林客',
        attitudeTag: 'praise_hearth_heat',
        dialogueLineZh: '“哈哈哈！吃饱喝足才是踏平迷宫的第一铁律！这口大铁锅文武火转换得炉火纯青，哪怕深渊魔王闻着味儿都得流口水！”',
      },
      {
        companionId: 'balthazar_cinderscale',
        companionName: '巴萨扎尔·烬鳞',
        roleTitle: '龙裔圣武士',
        attitudeTag: 'feast_of_champions',
        dialogueLineZh: '“进食乃是生者的特权！将整座迷宫的生态馈赠汇于一炉，有此热汤与挚友在侧，天下无不可破之绝境！”',
      },
      {
        companionId: 'lyra_cindercandle',
        companionName: '莱拉·烬烛',
        roleTitle: '烬烛牧师',
        attitudeTag: 'radiant_unity',
        dialogueLineZh: '“大家围着咕嘟冒泡的大火锅说说笑笑，连最深的地下迷宫都变得温暖明亮起来了！愿这顿救命美味保佑我们凯旋！”',
      },
    ],
  },
]);

export const DUNGEON_MESHI_RECIPES_BY_ID = Object.freeze(
  Object.fromEntries(DUNGEON_MESHI_RECIPES.map((r) => [r.id, r]))
);

export const CULINARY_RECIPES = Object.freeze([
  // --- Signature Core 6 Dishes (explicitly specified) ---
  {
    id: 'recipe_01_pan_seared_trout_lemongrass',
    cookingTechnique: 'charcoal_grill',
    cookingTechniqueLabelZh: '果木炭火炙烤',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 1,
    name: '香煎翠峡虹鳟配柠檬草',
    nameEn: 'Pan-Seared Emerald Trout with Lemongrass',
    category: 'pan_seared',
    tier: 1,
    unlockedByDefault: true,
    ingredients: ['ing_rainbow_trout_fillet', 'ing_lemongrass_rosemary', 'ing_greyhaven_sea_salt'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [
        ['ing_rainbow_trout_fillet', 'tag:delicate_fish', 'tag:fish'],
        ['ing_lemongrass_rosemary', 'ing_greyhaven_sea_salt', 'tag:herb', 'tag:salt'],
      ],
      priority: 85,
    },
    greatSuccessDC: 11,
    untilLongRest: true,
    durationBattles: 4,
    buffSummaryZh: '全队最大临时生命 +8，敏捷豁免 +1（持续至下次长休）',
    buffEffects: {
      tempHp: 8,
      saveBonuses: { dex: 1 },
    },
    flavorDesc: '鱼皮在黄油与海盐中煎至金黄酥脆，翠峡柠檬草的清香渗入雪白嫩肉，是水车峡谷冒险者最经典的晨间料理。',
  },
  {
    id: 'recipe_02_copperanvil_ale_braised_boar_ribs',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铁锅慢炖',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 2,
    name: '铜砧黑啤慢炖野猪肋排',
    nameEn: 'Copperanvil Dark-Ale Braised Boar Ribs',
    category: 'hearth_stew',
    tier: 2,
    unlockedByDefault: true,
    ingredients: ['ing_wild_boar_ribs', 'ing_copperanvil_dark_ale', 'ing_sweet_onion_garlic'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [
        ['ing_wild_boar_ribs'],
        ['ing_copperanvil_dark_ale'],
      ],
      priority: 95,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '近战伤害 +1d4（均值 +2.5），韧性削减效率 +25%（持续至下次长休）',
    buffEffects: {
      meleeDamageDice: '1d4',
      meleeDamageFlatAvg: 2.5,
      poiseBreakPct: 25,
    },
    flavorDesc: '整排带骨野猪厚肋在烈性矮人黑麦啤与焦糖洋葱中慢煨三个时辰，轻轻一抿便脱骨化汁，令战士挥剑虎虎生风！',
  },
  {
    id: 'recipe_03_greyhaven_cream_snow_crab_bisque',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铁锅慢炖',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 3,
    name: '灰港奶油雪蟹浓汤',
    nameEn: 'Greyhaven Velvety Snow-Crab Bisque',
    category: 'guild_soup',
    tier: 3,
    unlockedByDefault: false,
    ingredients: ['ing_snow_crab_leg', 'ing_fresh_cream_butter', 'ing_sweet_onion_garlic'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [
        ['ing_snow_crab_leg'],
        ['ing_fresh_cream_butter', 'tag:cream'],
      ],
      priority: 96,
    },
    greatSuccessDC: 14,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '护甲等级 AC +1，赋予寒冷伤害抗性（持续至下次长休）',
    buffEffects: {
      acBonus: 1,
      resistances: ['cold'],
    },
    flavorDesc: '敲碎霜甲雪蟹壳炒出橘红蟹油，兑入农庄鲜奶油熬至丝绒般顺滑，一碗下肚仿佛披上温暖的御寒壁垒。',
  },
  {
    id: 'recipe_04_starfall_truffle_seared_venison',
    cookingTechnique: 'charcoal_grill',
    cookingTechniqueLabelZh: '果木炭火炙烤',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 4,
    name: '星陨松露炙烤鹿排',
    nameEn: 'Starfall Black-Truffle Seared Venison',
    category: 'high_gastronomy',
    tier: 4,
    unlockedByDefault: false,
    ingredients: ['ing_highland_venison_loin', 'ing_starfall_black_truffle', 'ing_fresh_cream_butter'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_highland_venison_loin'],
        ['ing_starfall_black_truffle'],
        ['ing_fresh_cream_butter'],
      ],
      priority: 100,
    },
    greatSuccessDC: 16,
    untilLongRest: true,
    durationBattles: 6,
    buffSummaryZh: '法术豁免 DC +1，维持法术专注检定具有优势（持续至下次长休）',
    buffEffects: {
      spellSaveDcBonus: 1,
      concentrationAdvantage: true,
    },
    flavorDesc: '五分熟的绯红牡鹿里脊淋上融化的黑松露黄油汁，馥郁幽香令施法者神思澄明、魔网共鸣坚不可摧。',
  },
  {
    id: 'recipe_05_sunken_bell_glow_seafood_paella',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铁锅慢炖',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 5,
    name: '沉钟荧光海鲜烩饭',
    nameEn: 'Sunken-Bell Bioluminescent Seafood Paella',
    category: 'camp_skillet',
    tier: 3,
    unlockedByDefault: false,
    ingredients: ['ing_lantern_squid_mantle', 'ing_abbey_glow_eel', 'ing_sunken_marsh_wild_rice'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [
        ['ing_lantern_squid_mantle', 'ing_abbey_glow_eel', 'tag:bioluminescent'],
        ['ing_sunken_marsh_wild_rice'],
      ],
      priority: 94,
    },
    greatSuccessDC: 14,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '赋予黑暗视觉 24m，察觉检定 +3（持续至下次长休）',
    buffEffects: {
      darkvisionMeters: 24,
      skillBonuses: { perception: 3 },
    },
    flavorDesc: '吸饱夜光乌贼与幽光鳗高汤的芦荡野香米，锅巴金黄脆响，米粒在暗处泛着柔和星辉，令幽暗地宫纤毫毕现。',
  },
  {
    id: 'recipe_06_cinder_crown_emperor_sashimi_boat',
    cookingTechnique: 'charcoal_grill',
    cookingTechniqueLabelZh: '果木炭火炙烤',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 6,
    name: '烬冠帝王黄金刺身船',
    nameEn: 'Cinder-Crown Emperor Golden Sashimi Boat',
    category: 'legendary_banquet',
    tier: 5,
    unlockedByDefault: false,
    ingredients: ['ing_emperor_golden_roe_belly', 'ing_frostridge_crystal_taimen', 'ing_greyhaven_sea_salt'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [
        ['ing_emperor_golden_roe_belly'],
        ['ing_frostridge_crystal_taimen', 'ing_moonlight_astral_fillet', 'ing_greyhaven_sea_salt'],
      ],
      priority: 105,
    },
    greatSuccessDC: 18,
    untilLongRest: true,
    durationBattles: 8,
    buffSummaryZh: '全属性检定 +2，额外恢复 1 个二环法术位，临时生命 +14',
    buffEffects: {
      allAbilityCheckBonus: 2,
      restoreSpellSlotLevel: 2,
      restoreSpellSlotCount: 1,
      tempHp: 14,
    },
    flavorDesc: '唯有钓获传说鱼王方能雕琢的至高盛宴！晶莹鱼腹薄如蝉翼，点缀璀璨如琥珀的黄金鱼籽，入口宛如吞下整条星河。',
  },

  // --- Recipes 07..36: Full Fantasy & JRPG Culinary Repertoire ---
  {
    id: 'recipe_07_salted_charcoal_sweetfish_skewer',
    cookingTechnique: 'charcoal_grill',
    cookingTechniqueLabelZh: '果木炭火炙烤',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 7,
    name: '河畔粗盐炭烤溪哥串',
    nameEn: 'Streamside Sea-Salt Charcoal Sweetfish Skewers',
    category: 'campfire_grill',
    tier: 1,
    unlockedByDefault: true,
    ingredients: ['ing_stream_sweetfish', 'ing_greyhaven_sea_salt'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['ing_stream_sweetfish'], ['ing_greyhaven_sea_salt']],
      priority: 92,
    },
    greatSuccessDC: 10,
    untilLongRest: false,
    durationBattles: 3,
    buffSummaryZh: '移动速度 +1.0m，先攻检定 +1（持续 3 场战斗）',
    buffEffects: {
      moveSpeedMeters: 1.0,
      initiativeBonus: 1,
    },
    flavorDesc: '削一根青柳枝串起刚出水的黄金溪哥，撒上灰港粗盐架在篝火边烤出波浪泳姿，连鱼骨都酥香可口。',
  },
  {
    id: 'recipe_08_mill_fisherman_potato_chowder',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铁锅慢炖',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 8,
    name: '水车磨坊渔夫土豆浓汤',
    nameEn: 'Mill-Gorge Fisherman Potato Chowder',
    category: 'guild_soup',
    tier: 1,
    unlockedByDefault: true,
    ingredients: ['ing_rainbow_trout_fillet', 'ing_highland_potato', 'ing_fresh_cream_butter'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_rainbow_trout_fillet', 'ing_greyhaven_salmon'],
        ['ing_highland_potato'],
        ['ing_fresh_cream_butter'],
      ],
      priority: 90,
    },
    greatSuccessDC: 11,
    untilLongRest: true,
    durationBattles: 4,
    buffSummaryZh: '全队最大临时生命 +10，体质豁免 +1',
    buffEffects: {
      tempHp: 10,
      saveBonuses: { con: 1 },
    },
    flavorDesc: '绵密融化的高山黄心土豆块裹着鲜嫩鳟鱼丁与烟熏奶香，是雨夜守桥卫兵最渴望的热汤。',
  },
  {
    id: 'recipe_09_greyhaven_crispy_prawn_tempura',
    cookingTechnique: 'charcoal_grill',
    cookingTechniqueLabelZh: '果木炭火炙烤',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 9,
    name: '灰港金衣酥炸青钳虾天妇罗',
    nameEn: 'Greyhaven Golden-Batter Blue Prawn Tempura',
    category: 'pan_seared',
    tier: 2,
    unlockedByDefault: true,
    ingredients: ['ing_blue_claw_prawn', 'ing_goldensheaf_flour', 'ing_greyhaven_sea_salt'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['ing_blue_claw_prawn'], ['ing_goldensheaf_flour']],
      priority: 93,
    },
    greatSuccessDC: 12,
    untilLongRest: true,
    durationBattles: 4,
    buffSummaryZh: '远程攻击检定 +1，灵巧与隐匿检定 +2',
    buffEffects: {
      rangedAttackBonus: 1,
      skillBonuses: { stealth: 2, sleightOfHand: 2 },
    },
    flavorDesc: '冰水调和石磨麦粉挂出轻薄如羽的金黄脆衣，锁住巨型青钳虾仁的滚烫鲜汁，咬下咔嚓作响。',
  },
  {
    id: 'recipe_10_garlic_butter_blue_prawns',
    cookingTechnique: 'charcoal_grill',
    cookingTechniqueLabelZh: '果木炭火炙烤',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 10,
    name: '蒜香黄油铁板大青虾',
    nameEn: 'Sizzling Garlic-Butter Estuary Prawns',
    category: 'camp_skillet',
    tier: 2,
    unlockedByDefault: false,
    ingredients: ['ing_blue_claw_prawn', 'ing_sweet_onion_garlic', 'ing_fresh_cream_butter'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_blue_claw_prawn'],
        ['ing_sweet_onion_garlic'],
        ['ing_fresh_cream_butter'],
      ],
      priority: 95,
    },
    greatSuccessDC: 12,
    untilLongRest: true,
    durationBattles: 4,
    buffSummaryZh: '武器暴击率 +5%，敏捷检定 +2',
    buffEffects: {
      critChancePct: 5,
      abilityCheckBonuses: { dex: 2 },
    },
    flavorDesc: '紫皮蒜蓉在滚烫发酵黄油中爆出金黄浓香，猛火快炒开背青虾，连汤汁都值得用麦饼蘸得干干净净。',
  },
  {
    id: 'recipe_11_honey_glazed_roast_salmon',
    cookingTechnique: 'charcoal_grill',
    cookingTechniqueLabelZh: '果木炭火炙烤',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 11,
    name: '古橡蜜汁炙烤灰港银鲑',
    nameEn: 'Elder-Honey Glazed Roast Silver Salmon',
    category: 'campfire_grill',
    tier: 2,
    unlockedByDefault: false,
    ingredients: ['ing_greyhaven_salmon', 'ing_golden_wild_honey', 'ing_lemongrass_rosemary'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['ing_greyhaven_salmon'], ['ing_golden_wild_honey']],
      priority: 92,
    },
    greatSuccessDC: 12,
    untilLongRest: true,
    durationBattles: 4,
    buffSummaryZh: '临时生命 +9，魅力与游说检定 +2',
    buffEffects: {
      tempHp: 9,
      skillBonuses: { persuasion: 2 },
    },
    flavorDesc: '野生金蜂蜜与迷迭香刷在肥厚银鲑排表面烤出琥珀亮泽，咸甜交织的油脂香气令人心情大好。',
  },
  {
    id: 'recipe_12_ironscale_sturgeon_steak_pie',
    cookingTechnique: 'stone_oven_bake',
    cookingTechniqueLabelZh: '石窑麦香烘焙',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 12,
    name: '铁鳞剑鲟酥皮渔夫派',
    nameEn: 'Ironscale Sturgeon Golden Puff-Pastry Pie',
    category: 'hearth_bake',
    tier: 3,
    unlockedByDefault: false,
    ingredients: ['ing_sturgeon_iron_cut', 'ing_goldensheaf_flour', 'ing_fresh_cream_butter'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_sturgeon_iron_cut'],
        ['ing_goldensheaf_flour'],
        ['ing_fresh_cream_butter'],
      ],
      priority: 95,
    },
    greatSuccessDC: 14,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '物理钝击/挥砍伤害减免 2 点，临时生命 +10',
    buffEffects: {
      flatPhysicalDamageReduction: 2,
      tempHp: 10,
    },
    flavorDesc: '千层黄油酥皮下包裹着紧实弹牙的剑鲟腹肉与白酱，饱腹感极强，足以支撑一整天的重装行军。',
  },
  {
    id: 'recipe_13_copperanvil_magma_snapper_hotpot',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铁锅慢炖',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 13,
    name: '铜砧火椒沸腾熔岩红鲷锅',
    nameEn: 'Copperanvil Blazing Chili Magma-Snapper Hotpot',
    category: 'hearth_stew',
    tier: 3,
    unlockedByDefault: false,
    ingredients: ['ing_magma_red_snapper', 'ing_cinder_chili_pepper', 'ing_myconid_glow_morel'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['ing_magma_red_snapper'], ['ing_cinder_chili_pepper']],
      priority: 96,
    },
    greatSuccessDC: 14,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '赋予火焰伤害抗性，近战攻击附加 +2 火焰伤害',
    buffEffects: {
      resistances: ['fire'],
      bonusElementalDamage: { type: 'fire', flat: 2 },
    },
    flavorDesc: '红亮滚油泼在烬喉火椒与整尾熔岩红鲷之上，辛辣鲜香直冲天灵盖，在霜脊雪原也能吃得大汗淋漓！',
  },
  {
    id: 'recipe_14_frostridge_crystal_taimen_carpaccio',
    cookingTechnique: 'charcoal_grill',
    cookingTechniqueLabelZh: '果木炭火炙烤',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 14,
    name: '霜脊冰晶哲罗鲑薄切冷盘',
    nameEn: 'Frostridge Crystal-Taimen Herb Carpaccio',
    category: 'high_gastronomy',
    tier: 4,
    unlockedByDefault: false,
    ingredients: ['ing_frostridge_crystal_taimen', 'ing_lemongrass_rosemary', 'ing_greyhaven_sea_salt'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['ing_frostridge_crystal_taimen'], ['ing_lemongrass_rosemary']],
      priority: 97,
    },
    greatSuccessDC: 16,
    untilLongRest: true,
    durationBattles: 6,
    buffSummaryZh: '赋予寒冷与闪电双抗性，反射与敏捷豁免 +2',
    buffEffects: {
      resistances: ['cold', 'lightning'],
      saveBonuses: { dex: 2 },
    },
    flavorDesc: '以冰片垫底呈上的史诗级冰晶哲罗鲑生鱼薄片，佐以柠檬草碎与海盐晶粒，入口清冽如高山雪风。',
  },
  {
    id: 'recipe_15_abbey_kabayaki_glow_eel_rice',
    cookingTechnique: 'charcoal_grill',
    cookingTechniqueLabelZh: '果木炭火炙烤',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 15,
    name: '沉钟秘传蜜汁蒲烧幽光鳗重',
    nameEn: 'Sunken-Bell Honey Kabayaki Glow-Eel Rice Box',
    category: 'camp_skillet',
    tier: 3,
    unlockedByDefault: false,
    ingredients: ['ing_abbey_glow_eel', 'ing_golden_wild_honey', 'ing_sunken_marsh_wild_rice'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_abbey_glow_eel'],
        ['ing_golden_wild_honey'],
        ['ing_sunken_marsh_wild_rice'],
      ],
      priority: 96,
    },
    greatSuccessDC: 14,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '耐力恢复效率提升，体质与感知豁免 +1，临时生命 +11',
    buffEffects: {
      tempHp: 11,
      saveBonuses: { con: 1, wis: 1 },
    },
    flavorDesc: '反复刷上金蜂蜜浓酱炭火炙烤三次的幽光鳗鱼柳，油脂滴入热腾腾的野香米饭中，连疲惫灵魂都能瞬间治愈。',
  },
  {
    id: 'recipe_16_emerald_moonlight_koi_clear_soup',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铁锅慢炖',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 16,
    name: '翠环月影星斑清炖鱼盅',
    nameEn: 'Emerald Moonshadow Astral-Koi Clear Broth',
    category: 'guild_soup',
    tier: 4,
    unlockedByDefault: false,
    ingredients: ['ing_moonlight_astral_fillet', 'ing_myconid_glow_morel', 'ing_lemongrass_rosemary'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['ing_moonlight_astral_fillet'], ['ing_myconid_glow_morel', 'ing_lemongrass_rosemary']],
      priority: 96,
    },
    greatSuccessDC: 16,
    untilLongRest: true,
    durationBattles: 6,
    buffSummaryZh: '额外恢复 1 个一环法术位，奥术与自然检定 +3',
    buffEffects: {
      restoreSpellSlotLevel: 1,
      restoreSpellSlotCount: 1,
      skillBonuses: { arcana: 3, nature: 3 },
    },
    flavorDesc: '清澈见底的泉水高汤中漂浮着宛如新月的雪花鱼片与荧光羊肚菌，饮下后体内魔力如月华流淌。',
  },
  {
    id: 'recipe_17_dwarven_bacon_cheese_potato_gratin',
    cookingTechnique: 'stone_oven_bake',
    cookingTechniqueLabelZh: '石窑麦香烘焙',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 17,
    name: '铜砧烟熏培根焗山羊奶酪土豆',
    nameEn: 'Dwarven Bacon & Aged Goat-Cheese Potato Gratin',
    category: 'hearth_bake',
    tier: 2,
    unlockedByDefault: true,
    ingredients: ['ing_smoked_dwarf_bacon', 'ing_aged_goat_cheese', 'ing_highland_potato'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_smoked_dwarf_bacon'],
        ['ing_aged_goat_cheese'],
        ['ing_highland_potato'],
      ],
      priority: 95,
    },
    greatSuccessDC: 12,
    untilLongRest: true,
    durationBattles: 4,
    buffSummaryZh: '最大临时生命 +10，力量与运动检定 +2',
    buffEffects: {
      tempHp: 10,
      skillBonuses: { athletics: 2 },
      abilityCheckBonuses: { str: 2 },
    },
    flavorDesc: '厚切矮人培根的烟熏油脂融进拉丝的焦香山羊奶酪与软糯土豆层里，是矿道劳作后最踏实的热量炸弹。',
  },
  {
    id: 'recipe_18_oak_barrel_roast_chicken_herbs',
    cookingTechnique: 'charcoal_grill',
    cookingTechniqueLabelZh: '果木炭火炙烤',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 18,
    name: '橡木桶招牌迷迭香脆皮烤鸡腿',
    nameEn: 'Oak-Barrel Inn Rosemary Crispy Roast Fowl',
    category: 'campfire_grill',
    tier: 1,
    unlockedByDefault: true,
    ingredients: ['ing_plump_fowl_thigh', 'ing_lemongrass_rosemary', 'ing_fresh_cream_butter'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['ing_plump_fowl_thigh'], ['ing_lemongrass_rosemary', 'ing_greyhaven_sea_salt']],
      priority: 88,
    },
    greatSuccessDC: 11,
    untilLongRest: true,
    durationBattles: 4,
    buffSummaryZh: '全队临时生命 +8，短休生命骰恢复额外 +2',
    buffEffects: {
      tempHp: 8,
      shortRestHealBonus: 2,
    },
    flavorDesc: '玛格丽特老板娘每晚出炉三十只的招牌烤鸡腿，金黄鸡皮下塞满迷迭香黄油，撕开时肉汁四溢。',
  },
  {
    id: 'recipe_19_frostridge_bison_chili_goulash',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铁锅慢炖',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 19,
    name: '霜脊雪原牦牛火椒浓汤炖肉',
    nameEn: 'Frostridge Highland Bison Chili Goulash',
    category: 'hearth_stew',
    tier: 3,
    unlockedByDefault: false,
    ingredients: ['ing_frost_bison_brisket', 'ing_cinder_chili_pepper', 'ing_highland_potato'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['ing_frost_bison_brisket'], ['ing_cinder_chili_pepper', 'ing_highland_potato']],
      priority: 93,
    },
    greatSuccessDC: 14,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '临时生命 +12，寒冷抗性，力量豁免 +1',
    buffEffects: {
      tempHp: 12,
      resistances: ['cold'],
      saveBonuses: { str: 1 },
    },
    flavorDesc: '大块带筋雪原牦牛胸肉在红椒浓汤里炖得酥烂入味，白银守望军塞巡逻队靠它抵御极北暴风雪。',
  },
  {
    id: 'recipe_20_dungeon_basilisk_steak_wellington',
    cookingTechnique: 'stone_oven_bake',
    cookingTechniqueLabelZh: '石窑麦香烘焙',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 20,
    name: '酥皮松露威灵顿兽排',
    nameEn: 'Dungeon-Gourmet Truffle Monster-Loin Wellington',
    category: 'high_gastronomy',
    tier: 4,
    unlockedByDefault: false,
    ingredients: ['ing_basilisk_tenderloin', 'ing_starfall_black_truffle', 'ing_goldensheaf_flour'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_basilisk_tenderloin'],
        ['ing_starfall_black_truffle', 'ing_myconid_glow_morel'],
        ['ing_goldensheaf_flour'],
      ],
      priority: 99,
    },
    greatSuccessDC: 16,
    untilLongRest: true,
    durationBattles: 6,
    buffSummaryZh: '近战与远程武器伤害 +3，免疫石化与毒素不利状态检定 +2，临时生命 +12',
    buffEffects: {
      weaponDamageFlat: 3,
      saveBonuses: { con: 2 },
      tempHp: 12,
    },
    flavorDesc: `${TERM_UNDERLAND_COOKING}名菜：仔细剔除毒腺并用黑松露菌泥与烟熏火腿锁住肉汁，在深井行军灶旁包裹金黄酥皮烘烤的魔兽里脊比宫廷御膳牛排更加鲜嫩多汁！`,
  },
  {
    id: 'recipe_21_goldensheaf_berry_honey_pancakes',
    cookingTechnique: 'stone_oven_bake',
    cookingTechniqueLabelZh: '石窑麦香烘焙',
    banquetCourse: 'dessert_bake',
    banquetCourseLabelZh: '烘焙甜点',
    index: 21,
    name: '金穗晨露野浆果蜂蜜厚松饼',
    nameEn: 'Goldensheaf Wild-Berry & Honey Fluffy Hotcakes',
    category: 'hearth_bake',
    tier: 1,
    unlockedByDefault: true,
    ingredients: ['ing_goldensheaf_flour', 'ing_emerald_wild_berry', 'ing_golden_wild_honey'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_goldensheaf_flour'],
        ['ing_emerald_wild_berry'],
        ['ing_golden_wild_honey', 'ing_fresh_cream_butter'],
      ],
      priority: 94,
    },
    greatSuccessDC: 11,
    untilLongRest: true,
    durationBattles: 4,
    buffSummaryZh: '全队士气高涨：魅力豁免 +1，技能检定重掷幸运 +1 次，临时生命 +6',
    buffEffects: {
      tempHp: 6,
      saveBonuses: { cha: 1 },
      luckySkillRerolls: 1,
    },
    flavorDesc: '三层蓬松暄软的热黄油松饼淋满金黄野蜂蜜，酸甜爆汁的翠环晨露浆果让最严肃的同伴也忍不住嘴角上扬。',
  },
  {
    id: 'recipe_22_hunter_venison_berry_reduction',
    cookingTechnique: 'charcoal_grill',
    cookingTechniqueLabelZh: '果木炭火炙烤',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 22,
    name: '巡林客野莓红汁煎鹿柳',
    nameEn: 'Ranger Skillet Venison with Wild-Berry Reduction',
    category: 'pan_seared',
    tier: 3,
    unlockedByDefault: false,
    ingredients: ['ing_highland_venison_loin', 'ing_emerald_wild_berry', 'ing_lemongrass_rosemary'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['ing_highland_venison_loin'], ['ing_emerald_wild_berry']],
      priority: 94,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '远程武器攻击与伤害 +2，生存追踪检定 +3',
    buffEffects: {
      rangedAttackBonus: 2,
      rangedDamageFlat: 2,
      skillBonuses: { survival: 3 },
    },
    flavorDesc: '森林野浆果熬成的宝石红酸甜浓汁完美中和了高地牡鹿肉的野性，是林间游侠世代相传的庆功佳肴。',
  },
  {
    id: 'recipe_23_myconid_cream_glow_morel_soup',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铁锅慢炖',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 23,
    name: '幽暗天坑奶油荧光羊肚菌浓汤',
    nameEn: 'Underdark Velvety Bioluminescent Morel Soup',
    category: 'guild_soup',
    tier: 2,
    unlockedByDefault: false,
    ingredients: ['ing_myconid_glow_morel', 'ing_fresh_cream_butter', 'ing_sweet_onion_garlic'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['ing_myconid_glow_morel'], ['ing_fresh_cream_butter']],
      priority: 93,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '黑暗视觉 18m，感知豁免 +2',
    buffEffects: {
      darkvisionMeters: 18,
      saveBonuses: { wis: 2 },
    },
    flavorDesc: '散发淡淡青蓝微光的奶油蘑菇汤，羊肚菌蜂窝菌盖吸满汤汁，可有效抵御幽暗地域的精神低语。',
  },
  {
    id: 'recipe_24_blackwake_spicy_calamari_rings',
    cookingTechnique: 'charcoal_grill',
    cookingTechniqueLabelZh: '果木炭火炙烤',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 24,
    name: '黑帆海盗火椒香酥炸乌贼圈',
    nameEn: 'Blackwake Buccaneer Chili Crispy Calamari',
    category: 'pan_seared',
    tier: 2,
    unlockedByDefault: false,
    ingredients: ['ing_lantern_squid_mantle', 'ing_goldensheaf_flour', 'ing_cinder_chili_pepper'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_lantern_squid_mantle'],
        ['ing_goldensheaf_flour'],
        ['ing_cinder_chili_pepper'],
      ],
      priority: 95,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 4,
    buffSummaryZh: '暴击伤害额外 +4，先攻检定 +2',
    buffEffects: {
      critBonusFlatDamage: 4,
      initiativeBonus: 2,
    },
    flavorDesc: '走私船水手最爱的下酒炸物！Q弹夜光乌贼圈裹上火椒脆粉炸至金红，一口一个根本停不下来。',
  },
  {
    id: 'recipe_25_crowncrag_cheese_onion_french_soup',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铁锅慢炖',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 25,
    name: '鸦冠城焦糖洋葱焗奶酪浓汤',
    nameEn: 'Crowncrag Caramelized Onion & Goat-Cheese Soup',
    category: 'guild_soup',
    tier: 2,
    unlockedByDefault: true,
    ingredients: ['ing_sweet_onion_garlic', 'ing_aged_goat_cheese', 'ing_goldensheaf_flour'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['ing_sweet_onion_garlic'], ['ing_aged_goat_cheese']],
      priority: 91,
    },
    greatSuccessDC: 11,
    untilLongRest: true,
    durationBattles: 4,
    buffSummaryZh: '临时生命 +9，意志与智力豁免 +1',
    buffEffects: {
      tempHp: 9,
      saveBonuses: { int: 1, wis: 1 },
    },
    flavorDesc: '慢火炒至琥珀色的蜜糖洋葱汤顶盖着烤面饼与厚厚一层焦香融化山羊奶酪，城墙夜巡卫兵的暖心挚爱。',
  },
  {
    id: 'recipe_26_dwarven_ale_cheese_fondue',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铁锅慢炖',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 26,
    name: '铜砧矮人黑啤芝士火锅',
    nameEn: 'Copperanvil Dark-Ale & Goat-Cheese Cauldron Fondue',
    category: 'hearth_stew',
    tier: 2,
    unlockedByDefault: false,
    ingredients: ['ing_aged_goat_cheese', 'ing_copperanvil_dark_ale', 'ing_smoked_dwarf_bacon'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['ing_aged_goat_cheese'], ['ing_copperanvil_dark_ale']],
      priority: 94,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '全队同伴默契连携暴击率额外 +4%，临时生命 +9',
    buffEffects: {
      partyLinkCritPct: 4,
      tempHp: 9,
    },
    flavorDesc: '全队围坐营火用叉子蘸取咕嘟冒泡的黑啤浓香芝士，欢声笑语间队伍默契度直线升温！',
  },
  {
    id: 'recipe_27_silverwatch_knight_surf_and_turf',
    cookingTechnique: 'charcoal_grill',
    cookingTechniqueLabelZh: '果木炭火炙烤',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 27,
    name: '白银骑士团海陆双拼铁板烧',
    nameEn: 'Silverwatch Commander Surf-and-Turf Platter',
    category: 'camp_skillet',
    tier: 3,
    unlockedByDefault: false,
    ingredients: ['ing_frost_bison_brisket', 'ing_blue_claw_prawn', 'ing_fresh_cream_butter'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['ing_frost_bison_brisket'], ['ing_blue_claw_prawn', 'ing_snow_crab_leg']],
      priority: 95,
    },
    greatSuccessDC: 15,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '攻击检定 +1，护甲等级 AC +1，临时生命 +8',
    buffEffects: {
      allAttackBonus: 1,
      acBonus: 1,
      tempHp: 8,
    },
    flavorDesc: '焦香多汁的厚切牦牛胸肉与鲜甜河湾大青虾同盘滋滋作响，白银统领犒劳凯旋先锋官的高规格大餐。',
  },
  {
    id: 'recipe_28_crab_and_truffle_risotto',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铁锅慢炖',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 28,
    name: '星陨黑松露雪蟹奶油炖饭',
    nameEn: 'Starfall Black-Truffle & Snow-Crab Risotto',
    category: 'high_gastronomy',
    tier: 4,
    unlockedByDefault: false,
    ingredients: ['ing_snow_crab_leg', 'ing_starfall_black_truffle', 'ing_sunken_marsh_wild_rice'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_snow_crab_leg'],
        ['ing_starfall_black_truffle'],
        ['ing_sunken_marsh_wild_rice'],
      ],
      priority: 100,
    },
    greatSuccessDC: 16,
    untilLongRest: true,
    durationBattles: 6,
    buffSummaryZh: '法术攻击检定 +2，护甲等级 AC +1，临时生命 +10',
    buffEffects: {
      spellAttackBonus: 2,
      acBonus: 1,
      tempHp: 10,
    },
    flavorDesc: `拆出的整缕雪蟹腿肉与现刨黑松露片铺满奶香浓郁的野香米炖饭，奢华风味堪比${TERM_DAWNCREST}宫廷御宴。`,
  },
  {
    id: 'recipe_29_cinder_spicy_boar_skewers',
    cookingTechnique: 'charcoal_grill',
    cookingTechniqueLabelZh: '果木炭火炙烤',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 29,
    name: '烬喉猛火椒盐野猪烤肉串',
    nameEn: 'Cinder-Throat Blazing Chili Boar Skewers',
    category: 'campfire_grill',
    tier: 2,
    unlockedByDefault: false,
    ingredients: ['ing_wild_boar_ribs', 'ing_cinder_chili_pepper', 'ing_greyhaven_sea_salt'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['ing_wild_boar_ribs'], ['ing_cinder_chili_pepper']],
      priority: 93,
    },
    greatSuccessDC: 12,
    untilLongRest: true,
    durationBattles: 4,
    buffSummaryZh: '近战武器伤害 +2，威吓检定 +2',
    buffEffects: {
      meleeDamageFlatAvg: 2,
      skillBonuses: { intimidation: 2 },
    },
    flavorDesc: '肥瘦相间的野猪肉块在猛火上烤出焦脆油边，撒满辛辣烬喉火椒粉，豪迈粗犷的佣兵最爱。',
  },
  {
    id: 'recipe_30_travertine_onsen_poached_salmon_rice',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铁锅慢炖',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 30,
    name: '瑶月温泉慢浸银鲑茶泡饭',
    nameEn: 'Jade-Moon Thermal-Poached Salmon Herb Rice',
    category: 'camp_skillet',
    tier: 2,
    unlockedByDefault: false,
    ingredients: ['ing_greyhaven_salmon', 'ing_sunken_marsh_wild_rice', 'ing_lemongrass_rosemary'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_greyhaven_salmon'],
        ['ing_sunken_marsh_wild_rice'],
        ['ing_lemongrass_rosemary', 'ing_greyhaven_sea_salt'],
      ],
      priority: 92,
    },
    greatSuccessDC: 12,
    untilLongRest: true,
    durationBattles: 4,
    buffSummaryZh: '解除疲劳感，每场战斗结束自动回复 3 点生命值',
    buffEffects: {
      postCombatRegenHp: 3,
      tempHp: 6,
    },
    flavorDesc: '滚烫草本清汤冲淋在半熟粉嫩的银鲑片与野香米上，清爽温和，宿醉或苦战之后吃上一碗无比舒坦。',
  },
  {
    id: 'recipe_31_druid_honey_herb_glazed_root_roast',
    cookingTechnique: 'stone_oven_bake',
    cookingTechniqueLabelZh: '石窑麦香烘焙',
    banquetCourse: 'dessert_bake',
    banquetCourseLabelZh: '烘焙甜点',
    index: 31,
    name: '翠环德鲁伊蜜烤草本时蔬盘',
    nameEn: 'Emerald Circle Honey-Herb Roasted Highlands Medley',
    category: 'hearth_bake',
    tier: 1,
    unlockedByDefault: true,
    ingredients: ['ing_highland_potato', 'ing_golden_wild_honey', 'ing_lemongrass_rosemary'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_highland_potato'],
        ['ing_golden_wild_honey'],
        ['ing_lemongrass_rosemary'],
      ],
      priority: 91,
    },
    greatSuccessDC: 10,
    untilLongRest: true,
    durationBattles: 4,
    buffSummaryZh: '自然与驯兽检定 +3，毒素豁免 +2，临时生命 +7',
    buffEffects: {
      tempHp: 7,
      skillBonuses: { nature: 3, animalHandling: 3 },
      saveBonuses: { con: 2 },
    },
    flavorDesc: '不伤生灵的纯净林间素食料理，外焦里糯的土豆裹着迷迭香与古橡野蜂蜜，深受翠环德鲁伊赞许。',
  },
  {
    id: 'recipe_32_chicken_and_morel_cream_stew',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铁锅慢炖',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 32,
    name: '农庄奶油羊肚菌炖嫩鸡',
    nameEn: 'Homestead Cream & Glow-Morel Braised Fowl',
    category: 'hearth_stew',
    tier: 2,
    unlockedByDefault: false,
    ingredients: ['ing_plump_fowl_thigh', 'ing_myconid_glow_morel', 'ing_fresh_cream_butter'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_plump_fowl_thigh'],
        ['ing_myconid_glow_morel', 'ing_starfall_black_truffle'],
        ['ing_fresh_cream_butter'],
      ],
      priority: 94,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '受治疗法术与药水恢复量 +20%，临时生命 +9',
    buffEffects: {
      healingReceivedPct: 20,
      tempHp: 9,
    },
    flavorDesc: '金穗肥鸡腿肉与珍贵羊肚菌在白奶油汤中咕嘟轻响，汤色奶白醇厚，散发令人安心的家园气息。',
  },
  {
    id: 'recipe_33_smuggler_dark_ale_steamed_crab',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铁锅慢炖',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 33,
    name: '黑帆船长黑啤醉蒸霜甲蟹',
    nameEn: 'Smuggler Captain Dark-Ale Steamed Snow Crab',
    category: 'camp_skillet',
    tier: 3,
    unlockedByDefault: false,
    ingredients: ['ing_snow_crab_leg', 'ing_copperanvil_dark_ale', 'ing_greyhaven_sea_salt'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['ing_snow_crab_leg'], ['ing_copperanvil_dark_ale']],
      priority: 95,
    },
    greatSuccessDC: 14,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '暴击率 +5%，恐慌豁免具有优势，临时生命 +9',
    buffEffects: {
      critChancePct: 5,
      frightenedSaveAdvantage: true,
      tempHp: 9,
    },
    flavorDesc: '不用一滴水，纯粹以整桶铜砧黑麦啤蒸汽焖熟霜甲雪蟹，麦芽酒香渗透雪白蟹肉，豪气干云！',
  },
  {
    id: 'recipe_34_basilisk_spicy_iron_pot_stew',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铁锅慢炖',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 34,
    name: '深渊猎人红油铁锅炖魔兽腩',
    nameEn: 'Abyss-Hunter Blazing Iron-Cauldron Monster Stew',
    category: 'hearth_stew',
    tier: 4,
    unlockedByDefault: false,
    ingredients: ['ing_basilisk_tenderloin', 'ing_cinder_chili_pepper', 'ing_copperanvil_dark_ale'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['ing_basilisk_tenderloin'], ['ing_cinder_chili_pepper', 'ing_copperanvil_dark_ale']],
      priority: 95,
    },
    greatSuccessDC: 16,
    untilLongRest: true,
    durationBattles: 6,
    buffSummaryZh: '近战伤害 +1d6（均值 +3.5），韧性削减效率 +30%',
    buffEffects: {
      meleeDamageDice: '1d6',
      meleeDamageFlatAvg: 3.5,
      poiseBreakPct: 30,
    },
    flavorDesc: '以烈酒与猛火椒彻底激发深渊魔兽肌肉中的狂暴魔力，每一口滚烫浓肉都让血管奔涌如巨龙之怒。',
  },
  {
    id: 'recipe_35_astral_koi_truffle_consomme',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铁锅慢炖',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 35,
    name: '星陨观星台松露星月鱼清汤',
    nameEn: 'Astral Observatory Truffle & Moonlight-Koi Consomme',
    category: 'high_gastronomy',
    tier: 4,
    unlockedByDefault: false,
    ingredients: ['ing_moonlight_astral_fillet', 'ing_starfall_black_truffle', 'ing_greyhaven_sea_salt'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [['ing_moonlight_astral_fillet'], ['ing_starfall_black_truffle']],
      priority: 98,
    },
    greatSuccessDC: 17,
    untilLongRest: true,
    durationBattles: 6,
    buffSummaryZh: '法术豁免 DC +1，法术攻击 +1，智力与感知检定 +2',
    buffEffects: {
      spellSaveDcBonus: 1,
      spellAttackBonus: 1,
      abilityCheckBonuses: { int: 2, wis: 2 },
    },
    flavorDesc: '澄澈如琥珀夜空的黄金高汤中悬浮着薄切黑松露与星月锦鲤片，是星陨大法师推演天象前的秘传御膳。',
  },
  {
    id: 'recipe_36_legendary_four_seas_dragon_cauldron',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铁锅慢炖',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 36,
    name: '四海龙王黄金佛跳墙大铁锅',
    nameEn: 'Grand Sovereign Four-Seas Golden Cauldron Banquet',
    category: 'legendary_banquet',
    tier: 5,
    unlockedByDefault: false,
    ingredients: ['ing_emperor_golden_roe_belly', 'ing_snow_crab_leg', 'ing_starfall_black_truffle'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_emperor_golden_roe_belly'],
        ['ing_snow_crab_leg', 'ing_basilisk_tenderloin'],
        ['ing_starfall_black_truffle'],
      ],
      priority: 110,
    },
    greatSuccessDC: 19,
    untilLongRest: true,
    durationBattles: 8,
    buffSummaryZh: '全队最大临时生命 +16，护甲 AC +1，全攻击与豁免 +2，恢复 1 个二环法术位',
    buffEffects: {
      tempHp: 16,
      acBonus: 1,
      allAttackBonus: 2,
      allSaveBonus: 2,
      restoreSpellSlotLevel: 2,
      restoreSpellSlotCount: 1,
    },
    flavorDesc: `汇聚传说鱼王鱼肚、霜甲雪蟹与星陨黑松露于一炉的${TERM_FOUR_REALMS}厨道巅峰！揭开铁锅盖的瞬间，热腾出锅佳肴的香气令整座营地为之沸腾！`,
  },

  // --- Farm-to-Table & Regional Homestead Expansion (Recipes 37..56) ---
  {
    id: 'recipe_37_aincrad_ragout_rabbit_stew',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铁锅慢炖',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 37,
    name: '番茄慢炖野兔肉',
    nameEn: 'Deepwell Homestead Tomato Braised Rabbit Stew',
    category: 'hearth_stew',
    tier: 4,
    unlockedByDefault: false,
    ingredients: ['ing_meadow_rabbit_meat', 'ing_crimson_tomato', 'ing_spring_crispy_carrot'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [
        ['ing_meadow_rabbit_meat'],
        ['ing_crimson_tomato', 'ing_spring_crispy_carrot'],
      ],
      priority: 102,
    },
    greatSuccessDC: 16,
    untilLongRest: true,
    durationBattles: 6,
    buffSummaryZh: '全攻击检定 +2，先攻 +2，最大临时生命 +14，每场战后回复 4 HP',
    buffEffects: {
      allAttackBonus: 2,
      initiativeBonus: 2,
      tempHp: 14,
      postCombatRegenHp: 4,
    },
    flavorDesc: '深井行军灶广为流传的暖心家常炖菜！极品鲜嫩野兔肉在绯红番茄与蜜脆胡萝卜原汁中慢煨至入口即化，暖意直抵肺腑。',
  },
  {
    id: 'recipe_38_crescent_alliance_crispy_prawn_burger',
    cookingTechnique: 'charcoal_grill',
    cookingTechniqueLabelZh: '果木炭火炙烤',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 38,
    name: '南码头黄金脆虾堡',
    nameEn: 'South-Quay Guild Golden Crispy Prawn Burger',
    category: 'charcoal_grill',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['ing_blue_claw_prawn', 'ing_goldensheaf_flour', 'ing_crimson_tomato'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_blue_claw_prawn'],
        ['ing_goldensheaf_flour'],
        ['ing_crimson_tomato'],
      ],
      priority: 98,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '魅力游说与味觉外交检定 +3，全队默契连携暴击率 +5%，临时生命 +11',
    buffEffects: {
      tempHp: 11,
      partyLinkCritPct: 5,
      skillBonuses: { persuasion: 3, insight: 2 },
    },
    flavorDesc: `传承自${TERM_SOUTH_QUAY}与榆木街早点铺老板娘${TERM_BETTA_ELM}的招牌名作！炭火烘脆的麦香圆面包夹入整块多汁青钳虾排与酸甜鲜番茄片，第一口便满溢海港烟火鲜香！`,
  },
  {
    id: 'recipe_39_sakura_strawberry_whipped_cream_cake',
    cookingTechnique: 'stone_oven_bake',
    cookingTechniqueLabelZh: '石窑麦香烘焙',
    banquetCourse: 'dessert_bake',
    banquetCourseLabelZh: '烘焙甜点',
    index: 39,
    name: '春樱草莓鲜奶油松软蛋糕',
    nameEn: 'Spring-Sakura Strawberry Fresh-Cream Shortcake',
    category: 'stone_oven_bake',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['ing_emerald_strawberry', 'ing_fresh_farm_milk', 'ing_golden_hen_egg'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [
        ['ing_emerald_strawberry'],
        ['ing_fresh_farm_milk', 'ing_golden_hen_egg'],
      ],
      priority: 99,
    },
    greatSuccessDC: 14,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '全豁免 +1，魅力检定 +2，额外恢复 1 个一环法术位，临时生命 +10',
    buffEffects: {
      tempHp: 10,
      allSaveBonus: 1,
      abilityCheckBonuses: { cha: 2 },
      restoreSpellSlotLevel: 1,
      restoreSpellSlotCount: 1,
    },
    flavorDesc: '金壳鲜鸡蛋打发的云朵戚风胚在石窑余温中烘得绵软蓬松，抹满农庄鲜牛奶手打奶油与红艳翡翠草莓，是圆桌茶会人气第一的梦幻甜点。',
  },
  {
    id: 'recipe_40_stone_oven_egg_milk_souffle_pancake',
    cookingTechnique: 'stone_oven_bake',
    cookingTechniqueLabelZh: '石窑麦香烘焙',
    banquetCourse: 'dessert_bake',
    banquetCourseLabelZh: '烘焙甜点',
    index: 40,
    name: '石窑烘烤金穗鸡蛋鲜奶松饼',
    nameEn: 'Stone-Oven Goldensheaf Egg & Milk Souffle Pancake',
    category: 'stone_oven_bake',
    tier: 2,
    unlockedByDefault: true,
    ingredients: ['ing_goldensheaf_flour', 'ing_golden_hen_egg', 'ing_fresh_farm_milk'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_goldensheaf_flour'],
        ['ing_golden_hen_egg'],
        ['ing_fresh_farm_milk'],
      ],
      priority: 97,
    },
    greatSuccessDC: 11,
    untilLongRest: true,
    durationBattles: 4,
    buffSummaryZh: '临时生命 +10，体质与魅力豁免 +1，短休恢复额外 +3',
    buffEffects: {
      tempHp: 10,
      saveBonuses: { con: 1, cha: 1 },
      shortRestHealBonus: 3,
    },
    flavorDesc: '自家农庄鲜牛奶与金壳鸡蛋调和石磨麦粉，送入石窑烤出三寸高颤巍巍的焦糖奶香舒芙蕾厚松饼，晨起咬下一口幸福感满溢。',
  },
  {
    id: 'recipe_41_honey_pumpkin_velvet_soup_garlic_toast',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铁锅慢炖',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 41,
    name: '蜜糖金南瓜浓汤配烤蒜面包',
    nameEn: 'Honey-Pumpkin Velvet Bisque with Garlic Toast',
    category: 'hearth_stew',
    tier: 2,
    unlockedByDefault: true,
    ingredients: ['ing_honey_pumpkin', 'ing_fresh_farm_milk', 'ing_sweet_onion_garlic'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [
        ['ing_honey_pumpkin'],
        ['ing_fresh_farm_milk', 'ing_fresh_cream_butter'],
      ],
      priority: 95,
    },
    greatSuccessDC: 12,
    untilLongRest: true,
    durationBattles: 4,
    buffSummaryZh: '临时生命 +11，感知与体质豁免 +1，寒冷伤害抗性',
    buffEffects: {
      tempHp: 11,
      saveBonuses: { wis: 1, con: 1 },
      resistances: ['cold'],
    },
    flavorDesc: '秋收蜜糖金南瓜捣成金黄茸泥兑入热鲜奶慢煮，佐以焦脆紫皮蒜香面包丁，甘甜绵密得能融化深秋初霜。',
  },
  {
    id: 'recipe_42_charcoal_frostcrown_taimen_steak',
    cookingTechnique: 'charcoal_grill',
    cookingTechniqueLabelZh: '果木炭火炙烤',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 42,
    name: '果木炭烤霜冠哲罗鱼排',
    nameEn: 'Fruitwood Charcoal-Grilled Frostcrown Taimen Steak',
    category: 'charcoal_grill',
    tier: 5,
    unlockedByDefault: false,
    ingredients: ['ing_frostridge_crystal_taimen', 'ing_frost_mint', 'ing_fresh_cream_butter'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_frostridge_crystal_taimen'],
        ['ing_frost_mint'],
        ['ing_fresh_cream_butter'],
      ],
      priority: 106,
    },
    greatSuccessDC: 18,
    untilLongRest: true,
    durationBattles: 7,
    buffSummaryZh: '近战与远程武器伤害 +3，暴击率 +6%，赋予寒冷与闪电双抗性，临时生命 +15',
    buffEffects: {
      weaponDamageFlat: 3,
      critChancePct: 6,
      resistances: ['cold', 'lightning'],
      tempHp: 15,
    },
    flavorDesc: '苹果木明火将凛冬哲罗鱼王厚排外皮炙出琥珀脆壳，内里却锁住半熟冰晶油脂，点缀雪绒冰晶薄荷黄油，冰火两重鲜味震慑味蕾！',
  },
  {
    id: 'recipe_43_thunder_spicy_mapo_slime_tofu',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铁锅慢炖',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 43,
    name: '雷鸣香辣麻婆史莱姆冻豆腐',
    nameEn: 'Thunderclap Blazing Mapo Slime-Tofu',
    category: 'hearth_stew',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['ing_jade_slime_tofu', 'ing_cinder_hot_chili', 'ing_wild_boar_ribs'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [
        ['ing_jade_slime_tofu'],
        ['ing_cinder_hot_chili', 'ing_cinder_chili_pepper'],
      ],
      priority: 97,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '韧性削减效率 +25%，近战附加 +2 火焰伤害，赋予闪电伤害抗性',
    buffEffects: {
      poiseBreakPct: 25,
      bonusElementalDamage: { type: 'fire', flat: 2 },
      resistances: ['lightning'],
    },
    flavorDesc: '剁碎的野猪肉臊与烬冠火辣椒炒出滚烫红油，吸满麻辣肉汁的蜂窝冻豆腐烫口弹滑，一口下去仿佛舌尖炸开盛夏惊雷！',
  },
  {
    id: 'recipe_44_royal_mulled_wine_venison_feast',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铁锅慢炖',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 44,
    name: '皇家热红酒炖鹿肉盛宴',
    nameEn: 'Royal Spiced Grape-Wine Braised Venison Feast',
    category: 'hearth_stew',
    tier: 4,
    unlockedByDefault: false,
    ingredients: ['ing_highland_venison_loin', 'ing_royal_grape', 'ing_sweet_onion_garlic'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [
        ['ing_highland_venison_loin'],
        ['ing_royal_grape'],
      ],
      priority: 101,
    },
    greatSuccessDC: 16,
    untilLongRest: true,
    durationBattles: 6,
    buffSummaryZh: '全攻击 +1，法术豁免 DC +1，魅力与游说检定 +3，临时生命 +13',
    buffEffects: {
      allAttackBonus: 1,
      spellSaveDcBonus: 1,
      tempHp: 13,
      skillBonuses: { persuasion: 3 },
    },
    flavorDesc: '皇家紫葡萄原汁与蜜糖洋葱在铸铁锅内慢火收成宝石红浓酱，裹满酥嫩入味的高地牡鹿肉块，贵族外交晚宴上的压轴主菜！',
  },
  {
    id: 'recipe_45_sakura_trout_spring_shoot_clear_pot',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铁锅慢炖',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 45,
    name: '春溪樱瓣胭脂鳟春蔬鲜汤',
    nameEn: 'Spring-Blossom Rouge-Trout & Crisp Carrot Clear Broth',
    category: 'hearth_stew',
    tier: 2,
    unlockedByDefault: false,
    ingredients: ['ing_rainbow_trout_fillet', 'ing_spring_crispy_carrot', 'ing_frost_mint'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_rainbow_trout_fillet'],
        ['ing_spring_crispy_carrot'],
        ['ing_frost_mint'],
      ],
      priority: 95,
    },
    greatSuccessDC: 12,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '移动速度 +1.2m，敏捷豁免 +2，临时生命 +9',
    buffEffects: {
      moveSpeedMeters: 1.2,
      saveBonuses: { dex: 2 },
      tempHp: 9,
    },
    flavorDesc: '春季花溪钓起的胭脂鳟柳佐以春溪蜜脆胡萝卜片清汤微汆，出锅撒一叶冰晶薄荷提鲜，清澈甘美如饮花间春泉。',
  },
  {
    id: 'recipe_46_autumn_golden_crab_roe_tofu_pot',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铁锅慢炖',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 46,
    name: '金秋重甲蟹黄凝脂豆腐煲',
    nameEn: 'Golden-Autumn Crab-Roe & Silken Slime-Tofu Claypot',
    category: 'hearth_stew',
    tier: 4,
    unlockedByDefault: false,
    ingredients: ['ing_snow_crab_leg', 'ing_jade_slime_tofu', 'ing_golden_hen_egg'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_snow_crab_leg'],
        ['ing_jade_slime_tofu'],
        ['ing_golden_hen_egg'],
      ],
      priority: 101,
    },
    greatSuccessDC: 15,
    untilLongRest: true,
    durationBattles: 6,
    buffSummaryZh: '护甲等级 AC +1，受治疗恢复量 +20%，临时生命 +13',
    buffEffects: {
      acBonus: 1,
      healingReceivedPct: 20,
      tempHp: 13,
    },
    flavorDesc: '金秋大闸蟹与雪蟹膏黄融入金壳蛋黄慢炒流沙，包裹嫩滑山泉冻豆腐咕嘟收汁，金光灿灿、鲜掉眉毛！',
  },
  {
    id: 'recipe_47_crimson_tomato_beef_brisket_pot',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铁锅慢炖',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 47,
    name: '翠峡绯红番茄慢炖雪原牛腩',
    nameEn: 'Crimson-Tomato Slow-Braised Frostridge Brisket',
    category: 'hearth_stew',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['ing_frost_bison_brisket', 'ing_crimson_tomato', 'ing_highland_potato'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_frost_bison_brisket'],
        ['ing_crimson_tomato'],
        ['ing_highland_potato'],
      ],
      priority: 98,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '最大临时生命 +13，力量与体质豁免 +1，战后自动回复 3 HP',
    buffEffects: {
      tempHp: 13,
      saveBonuses: { str: 1, con: 1 },
      postCombatRegenHp: 3,
    },
    flavorDesc: '熟透的翠峡绯红番茄在铁锅里熬成浓郁红汤，将雪原牦牛腩与高山黄心土豆炖至酥软绵密，冒险团全员百吃不厌的国民硬菜。',
  },
  {
    id: 'recipe_48_charcoal_hops_lamb_chops',
    cookingTechnique: 'charcoal_grill',
    cookingTechniqueLabelZh: '果木炭火炙烤',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 48,
    name: '铜砧酒花果木炭烤绵羊小排',
    nameEn: 'Copperanvil Hops & Frost-Mint Charcoal Lamb Chops',
    category: 'charcoal_grill',
    tier: 3,
    unlockedByDefault: false,
    ingredients: ['ing_highland_mutton_chop', 'ing_copperanvil_hops', 'ing_frost_mint'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [
        ['ing_highland_mutton_chop'],
        ['ing_copperanvil_hops', 'ing_frost_mint'],
      ],
      priority: 98,
    },
    greatSuccessDC: 14,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '近战伤害 +1d4（均值 +2.5），暴击率 +5%，恐慌豁免优势',
    buffEffects: {
      meleeDamageDice: '1d4',
      meleeDamageFlatAvg: 2.5,
      critChancePct: 5,
      frightenedSaveAdvantage: true,
    },
    flavorDesc: '铜砧啤酒花的微苦麦香与冰晶薄荷酱完美化解高地绵羊小排的油脂，果木炭火锁住粉嫩肉汁，连挑剔的精灵游侠都赞不绝口。',
  },
  {
    id: 'recipe_49_charcoal_butter_sweet_corn_skewers',
    cookingTechnique: 'charcoal_grill',
    cookingTechniqueLabelZh: '果木炭火炙烤',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 49,
    name: '果木炭烤焦糖黄油甜玉米串',
    nameEn: 'Charcoal-Roasted Honey-Butter Sweet Corn Skewers',
    category: 'charcoal_grill',
    tier: 1,
    unlockedByDefault: true,
    ingredients: ['ing_golden_sweet_corn', 'ing_fresh_cream_butter', 'ing_golden_wild_honey'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [
        ['ing_golden_sweet_corn'],
        ['ing_fresh_cream_butter', 'ing_golden_wild_honey'],
      ],
      priority: 93,
    },
    greatSuccessDC: 10,
    untilLongRest: true,
    durationBattles: 4,
    buffSummaryZh: '临时生命 +8，先攻检定 +1，察觉检定 +2',
    buffEffects: {
      tempHp: 8,
      initiativeBonus: 1,
      skillBonuses: { perception: 2 },
    },
    flavorDesc: '刚掰下的饱满金穗甜玉米刷满发酵黄油与野蜂蜜，在篝火果木炭上转烤出琥珀焦斑，清甜爆浆的营地开胃小食。',
  },
  {
    id: 'recipe_50_charcoal_sunbass_chili_lime_grill',
    cookingTechnique: 'charcoal_grill',
    cookingTechniqueLabelZh: '果木炭火炙烤',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 50,
    name: '盛夏猛火辣烤赤金太阳鲈',
    nameEn: 'Midsummer Blazing-Chili Charcoal Sunbass',
    category: 'charcoal_grill',
    tier: 3,
    unlockedByDefault: false,
    ingredients: ['ing_magma_red_snapper', 'ing_cinder_hot_chili', 'ing_sunflower_golden_oil'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_magma_red_snapper'],
        ['ing_cinder_hot_chili'],
        ['ing_sunflower_golden_oil'],
      ],
      priority: 99,
    },
    greatSuccessDC: 14,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '暴击伤害额外 +5，赋予火焰抗性，先攻 +2',
    buffEffects: {
      critBonusFlatDamage: 5,
      resistances: ['fire'],
      initiativeBonus: 2,
    },
    flavorDesc: '向日葵冷榨金香油激出烬冠火辣椒的炽烈香气，刷在开背太阳鲈与红鲷上猛火直烤，鱼皮焦脆起泡、鱼肉滚烫鲜辣！',
  },
  {
    id: 'recipe_51_charcoal_smelt_crispy_skewer_platter',
    cookingTechnique: 'charcoal_grill',
    cookingTechniqueLabelZh: '果木炭火炙烤',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 51,
    name: '凛冬冰钓雪渊公鱼香酥炭烤盘',
    nameEn: 'Ice-Hole Crispy Charcoal Glass-Smelt Platter',
    category: 'charcoal_grill',
    tier: 2,
    unlockedByDefault: false,
    ingredients: ['ing_stream_sweetfish', 'ing_sunflower_golden_oil', 'ing_greyhaven_sea_salt'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_stream_sweetfish'],
        ['ing_sunflower_golden_oil'],
        ['ing_greyhaven_sea_salt'],
      ],
      priority: 96,
    },
    greatSuccessDC: 11,
    untilLongRest: true,
    durationBattles: 4,
    buffSummaryZh: '赋予寒冷抗性，敏捷豁免 +1，移动速度 +1.0m',
    buffEffects: {
      resistances: ['cold'],
      saveBonuses: { dex: 1 },
      moveSpeedMeters: 1.0,
    },
    flavorDesc: '冰钓刚出洞的雪渊透明冰公鱼刷一层葵花金油撒海盐炭炙，从头到尾酥脆喷香，是冰窟探险最受欢迎的开胃前菜。',
  },
  {
    id: 'recipe_52_stone_oven_pumpkin_cinnamon_pie',
    cookingTechnique: 'stone_oven_bake',
    cookingTechniqueLabelZh: '石窑麦香烘焙',
    banquetCourse: 'dessert_bake',
    banquetCourseLabelZh: '烘焙甜点',
    index: 52,
    name: '石窑秋收蜜糖金南瓜乳酪派',
    nameEn: 'Stone-Oven Harvest Honey-Pumpkin Custard Pie',
    category: 'stone_oven_bake',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['ing_honey_pumpkin', 'ing_golden_hen_egg', 'ing_goldensheaf_flour'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_honey_pumpkin'],
        ['ing_golden_hen_egg'],
        ['ing_goldensheaf_flour'],
      ],
      priority: 98,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '最大临时生命 +11，感知与魅力豁免 +1，技能重掷幸运 +1 次',
    buffEffects: {
      tempHp: 11,
      saveBonuses: { wis: 1, cha: 1 },
      luckySkillRerolls: 1,
    },
    flavorDesc: '酥松起层的黄油塔壳盛满金南瓜与鲜鸡蛋凝烤而成的丝滑蛋奶馅，石窑麦香四溢，是丰收庆典不可或缺的甜点主角。',
  },
  {
    id: 'recipe_53_stone_oven_tomato_curd_focaccia',
    cookingTechnique: 'stone_oven_bake',
    cookingTechniqueLabelZh: '石窑麦香烘焙',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 53,
    name: '石窑绯红番茄绵羊乳酪佛卡夏',
    nameEn: 'Stone-Oven Tomato & Sheep-Curd Herb Focaccia',
    category: 'stone_oven_bake',
    tier: 2,
    unlockedByDefault: false,
    ingredients: ['ing_crimson_tomato', 'ing_highland_wool_cheese_curd', 'ing_goldensheaf_flour'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_crimson_tomato'],
        ['ing_highland_wool_cheese_curd'],
        ['ing_goldensheaf_flour'],
      ],
      priority: 97,
    },
    greatSuccessDC: 12,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '临时生命 +10，物理伤害减免 1 点，专注检定优势',
    buffEffects: {
      tempHp: 10,
      flatPhysicalDamageReduction: 1,
      concentrationAdvantage: true,
    },
    flavorDesc: '吸饱阳光油香的气孔麦饼表面嵌满爆汁绯红番茄与微融绵羊鲜凝乳，石窑高温烤出迷人脆底，作为宴席头盘开胃至极。',
  },
  {
    id: 'recipe_54_stone_oven_royal_grape_mint_tart',
    cookingTechnique: 'stone_oven_bake',
    cookingTechniqueLabelZh: '石窑麦香烘焙',
    banquetCourse: 'dessert_bake',
    banquetCourseLabelZh: '烘焙甜点',
    index: 54,
    name: '皇家紫葡萄冰晶薄荷酥塔',
    nameEn: 'Royal Purple-Grape & Frost-Mint Cheese Tart',
    category: 'stone_oven_bake',
    tier: 3,
    unlockedByDefault: false,
    ingredients: ['ing_royal_grape', 'ing_frost_mint', 'ing_highland_wool_cheese_curd'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [
        ['ing_royal_grape'],
        ['ing_highland_wool_cheese_curd', 'ing_frost_mint'],
      ],
      priority: 98,
    },
    greatSuccessDC: 14,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '法术攻击 +2，智力与魅力检定 +2，临时生命 +9',
    buffEffects: {
      spellAttackBonus: 2,
      abilityCheckBonuses: { int: 2, cha: 2 },
      tempHp: 9,
    },
    flavorDesc: '宛如紫水晶宝石般排列的皇家葡萄铺在绵羊乳酪塔芯上，点缀清凉雪绒薄荷叶，酸甜优雅的皇室下午茶名点。',
  },
  {
    id: 'recipe_55_stone_oven_asuna_teriyaki_mayo_sandwich',
    cookingTechnique: 'stone_oven_bake',
    cookingTechniqueLabelZh: '石窑麦香烘焙',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 55,
    name: '石窑照烧嫩鸡三明治',
    nameEn: 'Homestead Stone-Oven Teriyaki Fowl & Egg Sandwich',
    category: 'stone_oven_bake',
    tier: 2,
    unlockedByDefault: true,
    ingredients: ['ing_plump_fowl_thigh', 'ing_golden_hen_egg', 'ing_goldensheaf_flour'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_plump_fowl_thigh'],
        ['ing_golden_hen_egg'],
        ['ing_goldensheaf_flour'],
      ],
      priority: 97,
    },
    greatSuccessDC: 12,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '临时生命 +10，全队移动速度 +0.8m，敏捷与感知豁免 +1',
    buffEffects: {
      tempHp: 10,
      moveSpeedMeters: 0.8,
      saveBonuses: { dex: 1, wis: 1 },
    },
    flavorDesc: '石窑现烤厚切麦香吐司夹入蜜汁照烧鸡腿排与流心金壳煎蛋，即使在深井远征途中歇脚野餐也能瞬间恢复充沛元气。',
  },
  {
    id: 'recipe_56_stone_oven_aurora_lava_custard_brulee',
    cookingTechnique: 'stone_oven_bake',
    cookingTechniqueLabelZh: '石窑麦香烘焙',
    banquetCourse: 'dessert_bake',
    banquetCourseLabelZh: '烘焙甜点',
    index: 56,
    name: '星陨石窑焦糖鲜奶布蕾甜盅',
    nameEn: 'Starfall Stone-Oven Caramel Milk Creme Brulee',
    category: 'stone_oven_bake',
    tier: 3,
    unlockedByDefault: false,
    ingredients: ['ing_fresh_farm_milk', 'ing_golden_hen_egg', 'ing_golden_wild_honey'],
    freeFormRule: {
      minCount: 3,
      requiredAnyIdsOrTags: [
        ['ing_fresh_farm_milk'],
        ['ing_golden_hen_egg'],
        ['ing_golden_wild_honey'],
      ],
      priority: 99,
    },
    greatSuccessDC: 14,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '法术豁免 DC +1，专注检定优势，临时生命 +10',
    buffEffects: {
      spellSaveDcBonus: 1,
      concentrationAdvantage: true,
      tempHp: 10,
    },
    flavorDesc: '银勺轻敲敲碎石窑炙出的琥珀蜂蜜脆焦糖壳，底下是农庄鲜牛奶与金壳蛋黄凝成的温热丝滑布蕾，完美为三道式全席盛宴画上句号！',
  },
  {
    id: 'recipe_57_fruitwood_honey_oat_carrot_mount_ration',
    cookingTechnique: 'stone_oven_bake',
    cookingTechniqueLabelZh: '石窑麦香烘焙',
    banquetCourse: 'dessert_bake',
    banquetCourseLabelZh: '行军马粮烘焙',
    index: 57,
    name: '果木蜜烤燕麦胡萝卜马粮',
    nameEn: 'Fruitwood Honey-Roasted Oat & Carrot Steed Ration',
    category: 'stone_oven_bake',
    tier: 2,
    unlockedByDefault: true,
    ingredients: ['ing_goldenspike_oats', 'ing_spring_crispy_carrot', 'ing_golden_wild_honey'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [
        ['ing_goldenspike_oats', 'tag:oats'],
        ['ing_spring_crispy_carrot', 'ing_homestead_red_apple', 'tag:carrot', 'tag:apple'],
      ],
      priority: 102,
    },
    greatSuccessDC: 12,
    untilLongRest: true,
    durationBattles: 6,
    buffSummaryZh: '骏马与灰耳驮驴疾驰移速 +28%、耐力上限 +45%、耐力恢复 +50%、驮驴载重 +30kg，全队临时生命 +10',
    buffEffects: {
      tempHp: 10,
      moveSpeedMeters: 1.2,
      mountSpeedBonusPct: 28,
      mountStaminaMaxBonusPct: 45,
      mountStaminaRegenBonusPct: 50,
      packDonkeyCarryBonusKg: 30,
    },
    flavorDesc: '以庄园果木余温将金穗燕麦、春溪脆甜胡萝卜与野蜂蜜烘烤成酥香坚韧的能量饼，人马皆宜，令行旅骏马与灰耳驮驴长途奔袭不知疲倦！',
  },
  {
    id: 'recipe_58_highland_yak_ghee_anti_frost_miasma_soup',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铁锅慢炖',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜浓汤',
    index: 58,
    name: '高原牦牛酥油御寒浓汤',
    nameEn: 'Highland Yak-Ghee Coldproof & Anti-Miasma Bisque',
    category: 'hearth_stew',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['ing_highland_yak_ghee', 'ing_plateau_finescale_salmon', 'ing_cinder_hot_chili'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [
        ['ing_highland_yak_ghee'],
        ['ing_plateau_finescale_salmon', 'ing_cinder_hot_chili', 'tag:anti_cold'],
      ],
      priority: 104,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 6,
    buffSummaryZh: '极寒暴雪与亡灵死雾暗域侵蚀抗性 +45%，寒冷伤害减免 40%，坐骑免疫风雪减速，体质豁免 +2，临时生命 +16',
    buffEffects: {
      tempHp: 16,
      coldDamageReductionPct: 40,
      necroticMiasmaResistancePct: 45,
      darkDomainCorrosionResistPct: 45,
      mountBlizzardSlowImmunity: true,
      saveBonuses: { con: 2 },
    },
    flavorDesc: '滚烫醇厚的高原牦牛酥油融汇断层冷水细鳞鲑脂与烬冠火椒，一碗入腹周身暖流激荡，深入霜骸极夜暴雪或沉钟死雾墓园亦不惧寒毒侵体。',
  },
  {
    id: 'recipe_59_geothermal_steamed_sulfur_crab_pot',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '地热石灶清蒸慢煨',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 59,
    name: '火山石灶地热蒸硫磺金蟹煲',
    nameEn: 'Geothermal Stone-Stove Steamed Sulfur Crab Pot',
    category: 'hearth_stew',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['ing_volcanic_sulfur_crab', 'ing_highland_yak_ghee', 'ing_lemongrass_rosemary'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [
        ['ing_volcanic_sulfur_crab'],
        ['ing_highland_yak_ghee', 'ing_lemongrass_rosemary', 'ing_fresh_cream_butter'],
      ],
      priority: 103,
    },
    greatSuccessDC: 14,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '火山灰烬灼烧与深渊暗域腐化抗性 +45%，护甲 AC +1，坐骑免疫熔岩荒原热浪疲劳，临时生命 +15',
    buffEffects: {
      tempHp: 15,
      armorClassBonus: 1,
      fireAshResistancePct: 45,
      darkDomainCorrosionResistPct: 45,
      mountLavaHeatImmunity: true,
    },
    flavorDesc: '借火山温泉石灶天然地热蒸汽将金甲硫磺蟹蒸至蟹膏凝脂，佐以迷迭香与酥油提鲜，是讨伐烬冠深渊教团前线的护身名菜。',
  },
  {
    id: 'recipe_60_pelagic_seared_bluefin_lobster_voyage_platter',
    cookingTechnique: 'charcoal_grill',
    cookingTechniqueLabelZh: '果木炭火炙烤',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 60,
    name: '南洋深海金枪大龙虾远航炙拼',
    nameEn: 'Pelagic Seared Bluefin Toro & Giant Lobster Platter',
    category: 'charcoal_grill',
    tier: 4,
    unlockedByDefault: true,
    ingredients: ['ing_bluefin_tuna_toro', 'ing_deepsea_giant_lobster', 'ing_greyhaven_sea_salt'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [
        ['ing_bluefin_tuna_toro'],
        ['ing_deepsea_giant_lobster'],
      ],
      priority: 106,
    },
    greatSuccessDC: 15,
    untilLongRest: true,
    durationBattles: 6,
    buffSummaryZh: '全队攻击检定 +2，行军与坐骑移速 +20%，黑帆海雾视野穿透 +24m，临时生命 +18',
    buffEffects: {
      tempHp: 18,
      attackBonus: 2,
      moveSpeedMeters: 1.5,
      mountSpeedBonusPct: 20,
      seaFogVisionBonusM: 24,
    },
    flavorDesc: '南洋蓝鳍金枪鱼大腹微炙锁汁，搭配炭火烤至甲壳焦红的深海大龙虾尾与海盐晶粒，令远征南部暗礁海湾的小队战意昂扬。',
  },
  {
    id: 'recipe_61_copper_skillet_crisp_silver_pomfret_apple',
    cookingTechnique: 'charcoal_grill',
    cookingTechniqueLabelZh: '铜锅果香香煎',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 61,
    name: '庄园红苹果黄油香煎南湾银鲳',
    nameEn: 'Homestead Apple & Butter Pan-Seared Silver Pomfret',
    category: 'pan_seared',
    tier: 2,
    unlockedByDefault: true,
    ingredients: ['ing_silver_pomfret_whole', 'ing_homestead_red_apple', 'ing_fresh_cream_butter'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [
        ['ing_silver_pomfret_whole'],
        ['ing_homestead_red_apple'],
      ],
      priority: 101,
    },
    greatSuccessDC: 12,
    untilLongRest: true,
    durationBattles: 5,
    buffSummaryZh: '坐骑与全队耐力恢复 +35%，敏捷豁免 +2、感知豁免 +1，临时生命 +13',
    buffEffects: {
      tempHp: 13,
      mountStaminaRegenBonusPct: 35,
      saveBonuses: { dex: 2, wis: 1 },
    },
    flavorDesc: `南湾镜鳞银鲳在${TERM_VEINSILVER}铜煎锅中煎出焦香金皮，淋上焦糖化庄园红苹果片与牧场黄油汁，果酸解腻，行旅途中最受${TERM_REEDHORN}骑手与游侠喜爱。`,
  },
  // --- W9-14 Neutral Enclave & Habitat Specialty Signature Dishes Across All 4 Utensils ---
  {
    id: 'recipe_62_nomad_mare_cheese_truffle_flatbread',
    cookingTechnique: 'stone_oven_bake',
    preferredUtensilId: 'stone_oven',
    cookingTechniqueLabelZh: '石窑古法烘焙',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 62,
    name: '石窑黑松露马奶酥饼',
    nameEn: 'Stone-Oven Nomad Mare-Cheese and Forest Black-Truffle Tart',
    category: 'artisan_bake',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['ing_chile_fermented_mare_cheese', 'ing_forest_rooted_black_truffle', 'ing_goldensheaf_flour'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [
        ['ing_chile_fermented_mare_cheese'],
        ['ing_forest_rooted_black_truffle'],
      ],
      priority: 108,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 6,
    buffSummaryZh: '全队行囊负重上限 +28kg，探索侦察检定 +3，法术豁免 DC +1，临时生命 +16',
    buffEffects: {
      tempHp: 16,
      carryWeightBonusKg: 28,
      perceptionBonus: 3,
      spellSaveDcBonus: 1,
    },
    flavorDesc: '敕勒草原微酸醇厚的发酵马奶酪在石窑高温下拉出浓香奶丝，裹满松露野猪林地新掘的黑松露薄片，饱腹耐饥且令远征负重步履生风。',
  },
  {
    id: 'recipe_63_cloudpeak_tea_poached_newt_gelatin_broth',
    cookingTechnique: 'hearth_stew',
    cookingTechniqueLabelZh: '铸铁文火慢炖',
    banquetCourse: 'appetizer_soup',
    banquetCourseLabelZh: '前菜/汤品',
    index: 63,
    name: '云雾茶煨灵螈冻羹',
    nameEn: 'Cloudpeak Mist-Tea Simmered Marsh Spirit-Newt Gelatin Consomme',
    category: 'hearth_stew',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['ing_cloudpeak_alpine_mist_tea', 'ing_marsh_spirit_newt_gelatin', 'ing_greyhaven_sea_salt'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [
        ['ing_cloudpeak_alpine_mist_tea'],
        ['ing_marsh_spirit_newt_gelatin'],
      ],
      priority: 108,
    },
    greatSuccessDC: 12,
    untilLongRest: true,
    durationBattles: 6,
    buffSummaryZh: '立即恢复 26 点生命，赋予毒素抗性，跋涉攀爬耐力消耗 -30%，行囊负重上限 +16kg',
    buffEffects: {
      instantHealHp: 26,
      tempHp: 15,
      resistances: ['poison'],
      explorationStaminaPct: 30,
      carryWeightBonusKg: 16,
    },
    flavorDesc: '云顶隐修院高山茶芽的清冽甘香涤荡了草泽灵螈胶质冻的腥气，化作一盅澄澈如玉的温润汤羹，瘴疠不侵、长途跋涉神清气朗。',
  },
  {
    id: 'recipe_64_charcoal_grilled_bay_lobster_mare_cheese',
    cookingTechnique: 'charcoal_grill',
    cookingTechniqueLabelZh: '果木炭火炙烤',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 64,
    name: '炭炙奶酪巨螯龙虾尾',
    nameEn: 'Charcoal-Grilled Bay Giant-Claw Lobster Tail with Fermented Mare Cheese',
    category: 'charcoal_grill',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['ing_bay_giant_claw_lobster_tail', 'ing_chile_fermented_mare_cheese', 'ing_greyhaven_sea_salt'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [
        ['ing_bay_giant_claw_lobster_tail'],
        ['ing_chile_fermented_mare_cheese'],
      ],
      priority: 109,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 6,
    buffSummaryZh: '攻击检定 +2，破甲削韧效率 +28%，行囊负重上限 +32kg，临时生命 +18',
    buffEffects: {
      tempHp: 18,
      allAttackBonus: 2,
      poiseBreakPct: 28,
      carryWeightBonusKg: 32,
    },
    flavorDesc: '对半剖开的南湾巨螯龙虾尾在果木赤炭上烤至虾肉紧实弹牙，铺满融化焦香的敕勒发酵马奶酪，令重装战士气力倍增、扛鼎健行。',
  },
  {
    id: 'recipe_65_copper_skillet_golden_roe_black_truffle',
    cookingTechnique: 'charcoal_grill',
    preferredUtensilId: 'copper_skillet',
    cookingTechniqueLabelZh: '青纹银铜锅香煎',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    index: 65,
    name: '黄油松露煎黄金鱼子',
    nameEn: 'Copper-Skillet Buttered Beaver-Creek Golden Roe & Rooted Black Truffle',
    category: 'pan_seared',
    tier: 3,
    unlockedByDefault: true,
    ingredients: ['ing_beaver_creek_golden_roe', 'ing_forest_rooted_black_truffle', 'ing_fresh_cream_butter'],
    freeFormRule: {
      minCount: 2,
      requiredAnyIdsOrTags: [
        ['ing_beaver_creek_golden_roe'],
        ['ing_forest_rooted_black_truffle'],
      ],
      priority: 110,
    },
    greatSuccessDC: 13,
    untilLongRest: true,
    durationBattles: 6,
    buffSummaryZh: '移动力 +2.5m，探索秘宝感知与采集额外产出 +25%，行囊负重上限 +22kg，先攻 +3',
    buffEffects: {
      tempHp: 16,
      moveSpeedMeters: 2.5,
      initiativeBonus: 3,
      explorationFindBonusPct: 25,
      carryWeightBonusKg: 22,
    },
    flavorDesc: '河狸溪湾晶莹饱满的黄金鱼子在铜煎锅融化的黄油中轻煎微爆，撒上林间拱土黑松露碎屑，鲜香直透颅顶，令野外寻宝直觉敏锐非凡。',
  },
  // Underland Cooking 28 Classic Monster Cuisine Feast Recipes seamlessly merged into CULINARY_RECIPES
  ...DUNGEON_MESHI_RECIPES,
  {
    id: 'recipe_pan_seared_greyhaven_sea_bass',
    unlockedByDefault: true,
    name: '猛火黄油香煎灰港海鲈鱼',
    nameEn: 'High-Heat Butter Pan-Seared Greyhaven Sea Bass',
    category: 'pan_seared',
    preferredUtensilId: 'copper_skillet',
    cookingTechnique: 'copper_skillet',
    preferredTablewareId: 'white_porcelain_plate',
    banquetCourse: 'main_course',
    banquetCourseLabelZh: '主菜',
    tier: 2,
    greatSuccessDC: 13,
    untilLongRest: false,
    durationBattles: 3,
    ingredients: ['ing_greyhaven_sea_bass_fillet', 'ing_fresh_cream_butter', 'ing_lemongrass_rosemary'],
    buffEffects: {
      tempHp: 12,
      attackBonus: 1,
      initiativeBonus: 2,
      coldResistance: true,
    },
    buffSummaryZh: '全队获得 +12 临时生命、攻击检定 +1、先攻 +2，并获得海风寒气抗性（持续 3 场战斗）',
    flavorDesc: '案板去鳞剔骨并划出菱格花刀的鲜海鲈鱼柳，在滚烫红铜平底锅中以农庄黄油与迷迭香猛火快煎至鱼皮金黄酥脆，盛入描金白瓷平盘。',
  },
]);

export const RECIPES_BY_ID = Object.freeze(
  Object.fromEntries(CULINARY_RECIPES.map((r) => [r.id, r]))
);

/* ============================================================================
 * 8. 8 Recruitable Companions Favorite Dish Affinity & Campfire Night-Talks
 *    (COMPANION_FAVORITE_DISHES)
 * ========================================================================== */

export const COMPANION_FAVORITE_DISHES = Object.freeze({
  kallen_oathbreaker: {
    companionId: 'kallen_oathbreaker',
    companionName: '凯伦·断誓',
    roleTitle: '断誓重装剑士',
    favoriteRecipeIds: [
      'recipe_02_copperanvil_ale_braised_boar_ribs',
      'recipe_27_silverwatch_knight_surf_and_turf',
    ],
    likedCategories: ['hearth_stew', 'campfire_grill', 'charcoal_grill'],
    tastingLineZh: '“唔……这黑啤慢炖肋排的火候，让我想起还没离开骑士团时冬夜守城的篝火。谢了，下一战我的剑盾绝不会后退半步。”',
    greatSuccessLineZh: '“难以置信……连骨髓里都透着麦芽与焦香！有你这位大厨在队里，哪怕直面裂冠深渊我也奉陪到底！”',
    baseLinkCritBonusPct: 3,
  },
  serina_starash: {
    companionId: 'serina_starash',
    companionName: '瑟琳娜·星灰',
    roleTitle: '星灰奥术师',
    favoriteRecipeIds: [
      'recipe_04_starfall_truffle_seared_venison',
      'recipe_35_astral_koi_truffle_consomme',
    ],
    likedCategories: ['high_gastronomy', 'guild_soup'],
    tastingLineZh: '“星陨黑松露的香气竟然没有被炭火盖过，鹿排切开的粉红肌理堪称教科书级……咳，我是说，我的魔网专注度确实提升了。”',
    greatSuccessLineZh: '“简直像星陨高塔首席席位上的奇迹料理！看在这么美味的份上，今晚的奥术警戒结界交给我吧。”',
    baseLinkCritBonusPct: 3,
  },
  thorin_copperbeard: {
    companionId: 'thorin_copperbeard',
    companionName: '索林·铜须',
    roleTitle: '矮人巡林客',
    favoriteRecipeIds: [
      'recipe_13_copperanvil_magma_snapper_hotpot',
      'recipe_26_dwarven_ale_cheese_fondue',
    ],
    likedCategories: ['hearth_stew', 'hearth_bake', 'stone_oven_bake'],
    tastingLineZh: '“哈哈哈！够辣、够烫、够劲道！以先祖锻炉的铁砧起誓，这口熔岩红鲷锅比铜砧山城老酒馆炖得还地道！”',
    greatSuccessLineZh: '“痛快！连胡子尖都在冒香气！兄弟，干了这碗热汤，明天我的重弩专挑敌人的眼睛射！”',
    baseLinkCritBonusPct: 3,
  },
  lyra_cindercandle: {
    companionId: 'lyra_cindercandle',
    companionName: '莱拉·烬烛',
    roleTitle: '烬烛牧师',
    favoriteRecipeIds: [
      'recipe_03_greyhaven_cream_snow_crab_bisque',
      'recipe_21_goldensheaf_berry_honey_pancakes',
    ],
    likedCategories: ['guild_soup', 'hearth_bake', 'stone_oven_bake'],
    tastingLineZh: '“好温柔的奶油蟹香……捧着热汤碗的时候，连指尖的寒意都化开了。愿晨光也这样庇佑今晚守夜的大家。”',
    greatSuccessLineZh: '“太幸福了，甜度与奶香刚刚好！感觉圣徽都在微微发热呢，下一场战斗请放心把后背交给我！”',
    baseLinkCritBonusPct: 3,
  },
  velna_duskwhisper: {
    companionId: 'velna_duskwhisper',
    companionName: '维尔娜·暮语',
    roleTitle: '暗影诡术师',
    favoriteRecipeIds: [
      'recipe_05_sunken_bell_glow_seafood_paella',
      'recipe_09_greyhaven_crispy_prawn_tempura',
    ],
    likedCategories: ['camp_skillet', 'pan_seared'],
    tastingLineZh: '“哼，锅巴脆得恰到好处，夜光乌贼也没有烤老……行吧，作为回礼，待会儿开锁探路和背刺暴击包在我身上。”',
    greatSuccessLineZh: '“喂，你该不会以前在灰港黑市酒楼当过秘密主厨吧？连最挑嘴的影贼公会头目都没吃过这么绝的海鲜饭！”',
    baseLinkCritBonusPct: 4,
  },
  balthazar_cinderscale: {
    companionId: 'balthazar_cinderscale',
    companionName: '巴萨扎尔·烬鳞',
    roleTitle: '龙裔圣武士',
    favoriteRecipeIds: [
      'recipe_20_dungeon_basilisk_steak_wellington',
      'recipe_34_basilisk_spicy_iron_pot_stew',
    ],
    likedCategories: ['high_gastronomy', 'campfire_grill', 'charcoal_grill'],
    tastingLineZh: '“将凶暴魔兽烹调为滋养勇气的圣餐，毫不浪费自然的馈赠——这份料理配得上真正的龙裔战士之礼！”',
    greatSuccessLineZh: '“壮哉！胸中龙焰与这口酥皮魔兽肉排共鸣沸腾！吾之至圣斩必将为你劈开一切荆棘！”',
    baseLinkCritBonusPct: 3,
  },
  zeth_astralwind: {
    companionId: 'zeth_astralwind',
    companionName: '泽斯·星风',
    roleTitle: '星风武僧',
    favoriteRecipeIds: [
      'recipe_01_pan_seared_trout_lemongrass',
      'recipe_14_frostridge_crystal_taimen_carpaccio',
    ],
    likedCategories: ['pan_seared', 'legendary_banquet'],
    tastingLineZh: '“清风柠檬草与溪流虹鳟本味合一，不腻不燥，呼吸吐纳都轻盈了三分。好手艺。”',
    greatSuccessLineZh: '“至味无瑕！每一丝鱼肉都蕴含着流水与冰川的韵律，此刻我的拳风比闪电更快！”',
    baseLinkCritBonusPct: 4,
  },
  aurora_oakheart: {
    companionId: 'aurora_oakheart',
    companionName: '奥萝拉·橡心',
    roleTitle: '翠环德鲁伊',
    favoriteRecipeIds: [
      'recipe_16_emerald_moonlight_koi_clear_soup',
      'recipe_31_druid_honey_herb_glazed_root_roast',
    ],
    likedCategories: ['guild_soup', 'hearth_bake', 'stone_oven_bake'],
    tastingLineZh: '“我能尝出晨露、古橡野蜜与山泉清风的味道……谢谢你如此温柔地对待森林与河川赐予的食材。”',
    greatSuccessLineZh: '“连林间的风精都在篝火旁驻足赞叹呢！这份充满生命灵气的料理，让整片大地都站在我们这一边。”',
    baseLinkCritBonusPct: 3,
  },
});


/* ============================================================================
 * 9. Guild Fishing & Culinary Commissions (GUILD_COMMISSIONS)
 * ========================================================================== */

export const GUILD_CULINARY_AND_FISHING_COMMISSIONS = Object.freeze([
  {
    id: 'comm_mill_fresh_trout_supply',
    title: '【橡木桶旅店委托】晨间鲜鱼补给',
    type: 'fishing_species',
    targetFishId: 'fish_emerald_rainbow_trout',
    requiredCount: 2,
    requireCrown: false,
    rewardGoldGp: 45,
    rewardRenown: 10,
    rewardItems: { bait_river_shrimp_lure: 3, ing_fresh_cream_butter: 2 },
    desc: '玛格丽特老板娘需要 2 尾新鲜钓获的【翠峡虹鳟】招待过往商队。',
  },
  {
    id: 'comm_crown_mirror_carp',
    title: '【农庄钓赛悬赏】皇冠级金穗大镜鲤',
    type: 'fishing_crown',
    targetFishId: 'fish_goldensheaf_mirror_carp',
    requiredCount: 1,
    requireCrown: true,
    rewardGoldGp: 95,
    rewardRenown: 20,
    rewardItems: { bait_dwarven_malt_dough: 4, ing_starfall_black_truffle: 1 },
    desc: '钓获 1 尾达到皇冠尺寸纪录（72cm 以上）的【金穗镜鲤】。',
  },
  {
    id: 'comm_abbey_biolum_research',
    title: '【沉钟学者委托】幽光生态样本与海鲜饭',
    type: 'cooking_dish',
    targetRecipeId: 'recipe_05_sunken_bell_glow_seafood_paella',
    requiredCount: 1,
    requireGreatSuccess: false,
    rewardGoldGp: 120,
    rewardRenown: 25,
    rewardItems: { bait_glow_spore: 5 },
    desc: '为沉钟修道院考察营地烹制 1 份热腾腾的《沉钟荧光海鲜烩饭》供夜间地宫勘探使用。',
  },
  {
    id: 'comm_silverwatch_winter_bisque',
    title: '【白银军塞军需】极品御寒雪蟹浓汤',
    type: 'cooking_dish',
    targetRecipeId: 'recipe_03_greyhaven_cream_snow_crab_bisque',
    requiredCount: 1,
    requireGreatSuccess: true,
    rewardGoldGp: 185,
    rewardRenown: 35,
    rewardTackleId: 'tackle_mithril_spinner',
    desc: `烹制 1 份达到完美火候【极品】品质的《灰港奶油雪蟹浓汤》慰问北境哨兵，奖励【${TERM_VEINSILVER}旋转亮片】！`,
  },
  {
    id: 'comm_legendary_cinder_emperor',
    title: `【${TERM_FOUR_REALMS}钓王悬赏】黄金烬冠帝王鲤`,
    type: 'fishing_species',
    targetFishId: 'fish_king_cinder_crown_emperor_carp',
    requiredCount: 1,
    requireCrown: false,
    rewardGoldGp: 450,
    rewardRenown: 60,
    rewardTackleId: 'tackle_dragonscale_gold_hook',
    desc: '在碎石水车峡谷成功钓起传说鱼王【黄金烬冠帝王鲤】，荣膺公会特级钓师并获赠【传奇龙鳞金钩】！',
  },
  {
    id: 'comm_starfall_noble_banquet',
    title: '【观星高塔夜宴】星陨松露炙烤鹿排',
    type: 'cooking_dish',
    targetRecipeId: 'recipe_04_starfall_truffle_seared_venison',
    requiredCount: 1,
    requireGreatSuccess: false,
    rewardGoldGp: 160,
    rewardRenown: 30,
    rewardItems: { ing_starfall_black_truffle: 2, ing_highland_venison_loin: 2 },
    desc: '为星陨观星高塔星象学会呈上 1 份《星陨松露炙烤鹿排》。',
  },
  {
    id: 'comm_spring_sakura_trout_tasting',
    title: '【春樱茶会委托】花溪樱瓣胭脂鳟鲜捕',
    type: 'fishing_species',
    targetFishId: 'fish_sakura_rouge_trout',
    requiredCount: 1,
    requireCrown: false,
    rewardGoldGp: 110,
    rewardRenown: 22,
    rewardItems: { ing_emerald_strawberry: 3, ing_fresh_farm_milk: 3 },
    desc: '在春季花溪钓获 1 尾时令【樱瓣胭脂鳟】，获赠温室翡翠草莓与农庄鲜牛奶。',
  },
  {
    id: 'comm_summer_thunder_eel_king',
    title: '【盛夏雷鸣悬赏】风暴中的紫电鳗王',
    type: 'fishing_species',
    targetFishId: 'fish_king_thunder_violet_eel',
    requiredCount: 1,
    requireCrown: false,
    rewardGoldGp: 480,
    rewardRenown: 65,
    rewardItems: { ing_cinder_hot_chili: 4, bait_glow_spore: 5 },
    desc: '在雨天或雷暴之夜征服传说鱼王【雷鸣紫电鳗王】。',
  },
  {
    id: 'comm_winter_frostcrown_taimen_king',
    title: '【凛冬冰钓盛典】霜冠冰晶哲罗鱼王',
    type: 'fishing_species',
    targetFishId: 'fish_king_frostcrown_crystal_taimen',
    requiredCount: 1,
    requireCrown: false,
    rewardGoldGp: 520,
    rewardRenown: 70,
    rewardItems: { ing_frost_mint: 4, ing_royal_grape: 3 },
    desc: '在凛冬飞雪时节凿冰钓起传说级【霜冠冰晶哲罗鱼王】。',
  },
  {
    id: 'comm_aincrad_ragout_rabbit_feast',
    title: '【炉火家常委托】番茄慢炖野兔肉',
    type: 'cooking_dish',
    targetRecipeId: 'recipe_37_aincrad_ragout_rabbit_stew',
    requiredCount: 1,
    requireGreatSuccess: false,
    rewardGoldGp: 210,
    rewardRenown: 40,
    rewardItems: { ing_meadow_rabbit_meat: 2, ing_golden_hen_egg: 4 },
    desc: '使用牧场鲜嫩兔肉与田园番茄胡萝卜慢炖 1 份《番茄慢炖野兔肉》。',
  },
]);

/* ============================================================================
 * V11 Season / Weather / Labyrinth Profiles, Golden Fish Shoal Loot Pool,
 * Farm-to-Table Ingredient Alias Normalizer & Three Culinary Techniques
 * ========================================================================== */

export const SEASON_FISHING_PROFILES = Object.freeze({
  spring: {
    id: 'spring',
    nameZh: '春季·落樱花溪',
    shoalSpawnBonus: 0.25,
    featuredFishIds: ['fish_sakura_rouge_trout', 'fish_emerald_bamboo_carp', 'fish_spring_petal_sweetfish'],
  },
  summer: {
    id: 'summer',
    nameZh: '盛夏·雷暴流萤',
    shoalSpawnBonus: 0.35,
    featuredFishIds: ['fish_king_thunder_violet_eel', 'fish_starfire_moon_jellyfish', 'fish_crimson_gold_sunbass'],
  },
  autumn: {
    id: 'autumn',
    nameZh: '金秋·枫红蟹肥',
    shoalSpawnBonus: 0.32,
    featuredFishIds: ['fish_maple_redscale_salmon', 'fish_heavy_armor_golden_mitten_crab', 'fish_autumn_amber_catfish'],
  },
  winter: {
    id: 'winter',
    nameZh: '凛冬·冰封极光',
    shoalSpawnBonus: 0.28,
    iceFishingSeason: true,
    featuredFishIds: ['fish_king_frostcrown_crystal_taimen', 'fish_snowabyss_glass_smelt', 'fish_aurora_silver_cod'],
  },
});

export function normalizeSeasonId(rawSeason) {
  if (!rawSeason) return 'spring';
  const s = String(rawSeason).trim().toLowerCase();
  if (s.includes('spring') || s.includes('春') || s === 's1') return 'spring';
  if (s.includes('summer') || s.includes('夏') || s === 's2') return 'summer';
  if (s.includes('autumn') || s.includes('fall') || s.includes('秋') || s === 's3') return 'autumn';
  if (s.includes('winter') || s.includes('冬') || s.includes('ice') || s === 's4') return 'winter';
  return SEASON_FISHING_PROFILES[s] ? s : 'spring';
}

export function normalizeWeatherId(rawWeather) {
  if (!rawWeather) return 'clear';
  const w = String(rawWeather).trim().toLowerCase();
  if (w === 'any') return 'any';
  if (w.includes('storm') || w.includes('thunder') || w.includes('lightning') || w.includes('雷')) return 'storm';
  if (w.includes('snow') || w.includes('blizzard') || w.includes('frost') || w.includes('hail') || w.includes('雪') || w.includes('冰')) return 'snow';
  if (w.includes('rain') || w.includes('drizzle') || w.includes('shower') || w.includes('downpour') || w.includes('雨')) return 'rain';
  if (w.includes('fog') || w.includes('mist') || w.includes('haze') || w.includes('雾')) return 'fog';
  if (w.includes('clear') || w.includes('sun') || w.includes('fair') || w.includes('wind') || w.includes('晴')) return 'clear';
  return w;
}

export const GOLDEN_SHOAL_BONUS_LOOT_POOL = Object.freeze([
  {
    id: 'loot_labyrinth_ancient_map_scroll',
    name: '迷宫古地图残卷',
    category: 'labyrinth_map_fragment',
    goldGp: 85,
    unlockRandomHiddenRecipe: true,
    bonusIngredients: ['ing_starfall_black_truffle'],
    loreZh: `油布包裹的${TERM_DEEPWELL}暗河古水道残卷，夹层内还附有一页前代远征队大厨的秘传食谱！`,
  },
  {
    id: 'loot_rare_crop_seed_pouch',
    name: '稀有农作物种子袋',
    category: 'rare_farm_seed_pouch',
    goldGp: 55,
    seedItems: ['seed_emerald_strawberry', 'seed_honey_pumpkin', 'seed_royal_grape'],
    bonusIngredients: ['ing_emerald_strawberry', 'ing_honey_pumpkin', 'ing_royal_grape'],
    loreZh: '密封完好的翠环德鲁伊防水良种锦囊，内含翡翠草莓、蜜糖金南瓜与皇家紫葡萄珍稀农产！',
  },
  {
    id: 'loot_sunken_runic_chest',
    name: '符文宝箱',
    category: 'sunken_rune_chest',
    goldGp: 135,
    bonusBaitId: 'bait_dwarven_malt_dough',
    bonusBaitCount: 4,
    bonusIngredients: ['ing_cinder_hot_chili', 'ing_frost_mint'],
    loreZh: `镌刻着防水矮人符文的${TERM_VEINSILVER}镶边沉水宝箱，开启后收获丰厚金币、矮人麦香面团与稀有香料！`,
  },
]);

export const COOKING_UTENSILS = Object.freeze({
  cast_iron_pot: {
    id: 'cast_iron_pot',
    techniqueId: 'hearth_stew',
    nameZh: '铸铁慢炖汤锅',
    shortNameZh: '铸铁汤锅',
    nameEn: 'Cast-Iron Simmering Pot',
    specialtyZh: '浓汤、炖肉、烩菜与咖喱',
    tacticalFocusZh: '大幅强化生命恢复量与体魄豁免、临时生命护盾',
    descZh: '厚壁三脚黑铁汤锅悬于篝火之上，文火绵长煨出骨髓浓汤与香浓烩菜，大幅强化全队生命恢复与护盾。',
    defaultBanquetCourse: 'appetizer_soup',
  },
  charcoal_grill: {
    id: 'charcoal_grill',
    techniqueId: 'charcoal_grill',
    nameZh: '果木炭火炙盘',
    shortNameZh: '炭火炙盘',
    nameEn: 'Fruitwood Charcoal Grill',
    specialtyZh: '炭烤全鱼、炙肉排与焦香烤串',
    tacticalFocusZh: '大幅强化攻击检定、暴击率与破甲削韧效率',
    descZh: '老橡木与苹果木赤炭直火猛炙，瞬间锁住鱼排与厚切猎肉的焦脆油脂，大幅激发全队攻击、暴击与削韧锋芒。',
    defaultBanquetCourse: 'main_course',
  },
  stone_oven: {
    id: 'stone_oven',
    techniqueId: 'stone_oven_bake',
    nameZh: '石窑麦香烤炉',
    shortNameZh: '石窑烤炉',
    nameEn: 'Stone-Oven Artisan Hearth',
    specialtyZh: '酥皮肉派、鲜果蜜挞与香草烤面包',
    tacticalFocusZh: '大幅强化法术豁免 DC、专注维持与长效属性加成',
    descZh: '穹顶耐火石砖蓄满麦香热浪，均匀烘出金黄酥皮派、鲜果蜜挞与草本欧包，强化法术豁免、专注与长效赐福。',
    defaultBanquetCourse: 'dessert_bake',
  },
  copper_skillet: {
    id: 'copper_skillet',
    techniqueId: 'copper_skillet',
    nameZh: `${TERM_VEINSILVER}红铜煎锅`,
    shortNameZh: '红铜平底锅',
    nameEn: 'Veinsilver-Lined Copper Skillet',
    idealTempC: 195,
    tempToleranceC: 18,
    specialtyZh: '猛火快煎、黄油脆皮海鲈鱼与香煎瑶柱',
    tacticalFocusZh: '激发海河鲜与香草的元素抗性、移动力与先攻加成',
    descZh: '导热迅疾的红铜平底煎锅，猛火热油下锅令鱼皮焦脆起酥、内里鲜嫩多汁，赋予元素抗性与迅捷先攻。',
    defaultBanquetCourse: 'main_course',
    preferredTablewareId: 'white_porcelain_plate',
  },
  campfire_iron_skewer: {
    id: 'campfire_iron_skewer',
    techniqueId: 'open_flame_skewer_roast',
    nameZh: '篝火锻铁烤签架',
    shortNameZh: '篝火铁签',
    nameEn: 'Campfire Wrought-Iron Skewer Spit',
    idealTempC: 230,
    tempToleranceC: 22,
    specialtyZh: '路旁篝火明火铁签炙烤整鱼、野味肉串与焦香菌蔬',
    tacticalFocusZh: '提升物理攻击命中与野外行军耐力恢复',
    descZh: '架于路旁篝火明火之上的锻铁旋转烤签，直火炙出油脂滴落噼啪作响的焦香烤串。',
    defaultBanquetCourse: 'main_course',
    preferredTablewareId: 'rustic_wood_trencher',
  },
  bamboo_steamer: {
    id: 'bamboo_steamer',
    techniqueId: 'bamboo_steam',
    nameZh: '青竹双层清蒸笼',
    shortNameZh: '青竹蒸笼',
    nameEn: 'Two-Tier Green Bamboo Steamer',
    idealTempC: 100,
    tempToleranceC: 8,
    specialtyZh: '沸水清汽原汁清蒸海鲜贝类、虾饺面点与灵草蒸蛋',
    tacticalFocusZh: '温和恢复生命与法力专注，保留食材最高鲜甜本味',
    descZh: '严丝合缝的青竹编织蒸笼，滚水白汽裹挟竹叶清香穿透鱼肉贝壳，锁住十成鲜甜原汁。',
    defaultBanquetCourse: 'appetizer_soup',
    preferredTablewareId: 'bamboo_steamer_basket',
  },
  oak_aging_cask: {
    id: 'oak_aging_cask',
    techniqueId: 'oak_cask_ferment',
    nameZh: '铁箍橡木陈酿桶',
    shortNameZh: '橡木酿酒桶',
    nameEn: 'Iron-Hooped French Oak Aging Cask',
    idealTempC: 16,
    tempToleranceC: 5,
    specialtyZh: '葡萄压榨陈酿干红/冰白、二棱麦芽糖化精酿麦啤与古橡蜂蜜酒',
    tacticalFocusZh: '酿造醇厚美酒佳酿，提供温和士气抗寒与社交宴饮加成',
    descZh: '内壁经文火烘烤焦糖化的百年白橡木酒桶，赋予发酵原酒迷人的香草、烤橡木单宁与丝滑酒体。',
    defaultBanquetCourse: 'dessert_bake',
    preferredTablewareId: 'silver_stemmed_goblet',
  },
});

export const COOKING_UTENSIL_LIST = Object.freeze(Object.values(COOKING_UTENSILS));

export const COOKING_TECHNIQUES = Object.freeze({
  hearth_stew: {
    id: 'hearth_stew',
    utensilId: 'cast_iron_pot',
    nameZh: '铁锅慢炖',
    nameEn: 'Cast-Iron Hearth Stew',
    descZh: '以铸铁三脚大锅文火慢煨，充分激发汤汁胶原与草本精华，擅长赋予全队浑厚生命恢复与临时护盾。',
  },
  charcoal_grill: {
    id: 'charcoal_grill',
    utensilId: 'charcoal_grill',
    nameZh: '果木炭火炙烤',
    nameEn: 'Fruitwood Charcoal Grill',
    descZh: '以橡木与苹果木猛火直炙，锁住鱼排与兽肉焦香肉汁，擅长强化攻击检定、暴击率与破韧锋芒。',
  },
  stone_oven_bake: {
    id: 'stone_oven_bake',
    utensilId: 'stone_oven',
    nameZh: '石窑麦香烘焙',
    nameEn: 'Stone-Oven Artisan Bake',
    descZh: '以蓄热石窑均匀烘烤麦粉、鲜奶与鲜果，擅长提升法术豁免 DC、专注维持与长效属性加成。',
  },
  copper_skillet: {
    id: 'copper_skillet',
    utensilId: 'copper_skillet',
    nameZh: '红铜平底锅快煎',
    nameEn: 'Veinsilver Copper Skillet High-Heat Sear',
    descZh: '以红铜平底锅猛火快煎，热油锁住鱼皮焦香与蒜瓣嫩肉，擅长激发元素抗性、移动力与先攻加成。',
  },
  open_flame_skewer_roast: {
    id: 'open_flame_skewer_roast',
    utensilId: 'campfire_iron_skewer',
    nameZh: '篝火铁签炙烤',
    nameEn: 'Campfire Iron-Skewer Open-Flame Roast',
    descZh: '以锻铁长签穿刺食材于篝火明火上翻转炙烤，外焦里嫩。',
  },
  bamboo_steam: {
    id: 'bamboo_steam',
    utensilId: 'bamboo_steamer',
    nameZh: '青竹蒸笼蒸汽清蒸',
    nameEn: 'Green Bamboo Vapor Steaming',
    descZh: '以沸水饱和蒸汽恒温清蒸河海鲜与茶点，清鲜淡雅。',
  },
  oak_cask_ferment: {
    id: 'oak_cask_ferment',
    utensilId: 'oak_aging_cask',
    nameZh: '橡木酒桶发酵陈酿',
    nameEn: 'Oak Cask Saccharification & Vintage Aging',
    descZh: '经麦芽糖化或葡萄破皮压榨后转入地窖橡木桶恒温厌氧发酵陈酿。',
  },
});

export function normalizeCookingUtensilId(rawUtensilOrTech) {
  if (!rawUtensilOrTech || typeof rawUtensilOrTech !== 'string') return 'cast_iron_pot';
  const key = rawUtensilOrTech.trim().toLowerCase();
  if (key === 'cast_iron_pot' || key === 'hearth_stew' || key === 'pot' || key === 'cauldron' || key === 'stew' || key === 'guild_soup') {
    return 'cast_iron_pot';
  }
  if (key === 'charcoal_grill' || key === 'campfire_grill' || key === 'grill' || key === 'roast' || key === 'bbq') {
    return 'charcoal_grill';
  }
  if (key === 'stone_oven' || key === 'stone_oven_bake' || key === 'hearth_bake' || key === 'oven' || key === 'bake') {
    return 'stone_oven';
  }
  if (key === 'copper_skillet' || key === 'pan_seared' || key === 'camp_skillet' || key === 'skillet' || key === 'pan' || key === 'sear' || key === 'high_heat_pan_sear') {
    return 'copper_skillet';
  }
  if (key === 'campfire_iron_skewer' || key === 'open_flame_skewer_roast' || key === 'skewer' || key === 'iron_skewer') {
    return 'campfire_iron_skewer';
  }
  if (key === 'bamboo_steamer' || key === 'bamboo_steam' || key === 'steamer' || key === 'steam') {
    return 'bamboo_steamer';
  }
  if (key === 'oak_aging_cask' || key === 'oak_cask_ferment' || key === 'cask' || key === 'wine_barrel' || key === 'ferment') {
    return 'oak_aging_cask';
  }
  return 'cast_iron_pot';
}

export function resolveRecipePreferredUtensil(recipe) {
  if (!recipe || typeof recipe !== 'object') return 'cast_iron_pot';
  if (recipe.preferredUtensilId) return normalizeCookingUtensilId(recipe.preferredUtensilId);
  if (recipe.category === 'pan_seared' || recipe.category === 'camp_skillet') {
    return 'copper_skillet';
  }
  if (recipe.cookingTechnique === 'stone_oven_bake' || recipe.cookingTechnique === 'stone_oven' || recipe.category === 'hearth_bake' || recipe.category === 'stone_oven_bake' || recipe.category === 'artisan_bake') {
    return 'stone_oven';
  }
  if (recipe.cookingTechnique === 'charcoal_grill') {
    return 'charcoal_grill';
  }
  return 'cast_iron_pot';
}

const RAW_MONSTER_OR_INEDIBLE_RE =
  /(?:^part_|^ore_|^monster_|^goblin_|^kobold_|^undead_|^venom_|^rotten_|ogre_marrow|drake_gland|wyvern_stinger|wraith_ectoplasm|golem_core|cold_iron_ingot|quicksilver_vial|starfall_shard|sanctified_silver|slime_acid|monster_fang|monster_claw|monster_bone|monster_gland|bugbear_tooth|chitin_shell|毒尾刺|巨魔骨髓|炎腺|缚灵残质|晶核|冷铁锭|水银瓶|魔物碎牙|生怪)/i;

export function isRawMonsterOrInedibleMaterial(rawId) {
  if (!rawId || typeof rawId !== 'string') return false;
  const trimmed = rawId.trim();
  if (COOKING_INGREDIENTS[trimmed]) return false;
  const canonical = normalizeCookingIngredientId(trimmed);
  if (canonical && COOKING_INGREDIENTS[canonical]) return false;
  return RAW_MONSTER_OR_INEDIBLE_RE.test(trimmed);
}

const INGREDIENT_CULINARY_LEXICON = Object.freeze({
  ing_rainbow_trout_fillet: { main: '虹鳟', sub: '鲜鳟', role: 'fish', rank: 90, power: 10, element: null },
  ing_stream_sweetfish: { main: '溪流香鱼', sub: '香鱼', role: 'small_fish', rank: 86, power: 8, element: null },
  ing_sturgeon_iron_cut: { main: '铁鳞剑鲟腩', sub: '剑鲟', role: 'fish', rank: 94, power: 16, element: null },
  ing_greyhaven_salmon: { main: '灰港银鲑', sub: '银鲑', role: 'fish', rank: 91, power: 12, element: 'cold' },
  ing_blue_claw_prawn: { main: '青钳大虾', sub: '鲜虾', role: 'seafood', rank: 89, power: 11, element: null },
  ing_snow_crab_leg: { main: '霜甲雪蟹', sub: '雪蟹', role: 'seafood', rank: 95, power: 18, element: 'cold' },
  ing_abbey_glow_eel: { main: '幽光河鳗', sub: '河鳗', role: 'fish', rank: 93, power: 16, element: 'lightning' },
  ing_lantern_squid_mantle: { main: '夜光乌贼', sub: '乌贼', role: 'seafood', rank: 92, power: 16, element: 'psychic' },
  ing_magma_red_snapper: { main: '熔岩红鲷', sub: '红鲷', role: 'fish', rank: 95, power: 18, element: 'fire' },
  ing_frostridge_crystal_taimen: { main: '冰晶哲罗鲑', sub: '哲罗鲑', role: 'fish', rank: 98, power: 24, element: 'cold' },
  ing_moonlight_astral_fillet: { main: '星月锦鲤', sub: '星月鱼片', role: 'fish', rank: 98, power: 24, element: 'radiant' },
  ing_emperor_golden_roe_belly: { main: '帝王黄金鱼腹', sub: '黄金鱼籽', role: 'seafood', rank: 100, power: 32, element: 'radiant' },

  ing_wild_boar_ribs: { main: '野猪厚肋', sub: '鲜肉', role: 'meat', rank: 89, power: 12, element: null },
  ing_highland_venison_loin: { main: '高地鹿柳', sub: '嫩鹿肉', role: 'meat', rank: 94, power: 17, element: null },
  ing_plump_fowl_thigh: { main: '金穗嫩鸡', sub: '嫩鸡', role: 'poultry', rank: 88, power: 11, element: null },
  ing_frost_bison_brisket: { main: '雪原牛腩', sub: '牛腩', role: 'meat', rank: 95, power: 18, element: 'cold' },
  ing_basilisk_tenderloin: { main: '霜纹魔兽里脊', sub: '霜纹肉', role: 'meat', rank: 97, power: 24, element: 'poison' },
  ing_smoked_dwarf_bacon: { main: '烟熏厚培根', sub: '烟熏培根', role: 'meat', rank: 85, power: 12, element: 'fire' },
  ing_meadow_rabbit_meat: { main: '牧场鲜兔肉', sub: '鲜兔', role: 'meat', rank: 92, power: 15, element: null },
  ing_highland_mutton_chop: { main: '高地绵羊排', sub: '羊小排', role: 'meat', rank: 94, power: 17, element: null },

  ing_golden_hen_egg: { main: '金壳鲜蛋', sub: '金壳蛋', role: 'egg', rank: 78, power: 9, element: null },
  ing_jade_slime_tofu: { main: '山泉凝脂豆腐', sub: '凝脂豆腐', role: 'tofu', rank: 76, power: 10, element: 'cold' },

  ing_emerald_wild_berry: { main: '晨露野莓', sub: '野莓', role: 'fruit', rank: 72, power: 8, element: null },
  ing_emerald_strawberry: { main: '翡翠鲜草莓', sub: '翡翠草莓', role: 'fruit', rank: 75, power: 12, element: null },
  ing_royal_grape: { main: '皇家紫葡萄', sub: '紫葡萄', role: 'fruit', rank: 75, power: 13, element: 'radiant' },

  ing_honey_pumpkin: { main: '蜜糖金南瓜', sub: '金南瓜', role: 'sweet_veg', rank: 73, power: 10, element: null },
  ing_golden_sweet_corn: { main: '金穗甜玉米', sub: '甜玉米', role: 'sweet_veg', rank: 71, power: 9, element: null },
  ing_highland_potato: { main: '高山黄心薯', sub: '黄心薯', role: 'veg', rank: 70, power: 8, element: null },
  ing_crimson_tomato: { main: '绯红番茄', sub: '番茄', role: 'veg', rank: 70, power: 8, element: null },
  ing_spring_crispy_carrot: { main: '春溪蜜胡萝卜', sub: '胡萝卜', role: 'veg', rank: 69, power: 8, element: null },
  ing_sweet_onion_garlic: { main: '焦糖洋葱', sub: '蒜香', role: 'aromatic', rank: 52, power: 7, element: null },

  ing_starfall_black_truffle: { main: '星陨黑松露', sub: '松露', role: 'mushroom', rank: 77, power: 22, element: 'force' },
  ing_myconid_glow_morel: { main: '荧光羊肚菌', sub: '羊肚菌', role: 'mushroom', rank: 74, power: 15, element: 'psychic' },

  ing_sunken_marsh_wild_rice: { main: '芦荡野香米', sub: '野香米', role: 'rice', rank: 68, power: 9, element: null },
  ing_goldensheaf_flour: { main: '石磨麦香面团', sub: '麦香', role: 'flour', rank: 64, power: 8, element: null },

  ing_aged_goat_cheese: { main: '山羊干酪', sub: '奶酪', role: 'cheese', rank: 62, power: 10, element: null },
  ing_highland_wool_cheese_curd: { main: '绵羊鲜乳酪', sub: '鲜乳酪', role: 'cheese', rank: 63, power: 12, element: null },
  ing_fresh_cream_butter: { main: '农庄鲜奶油', sub: '奶油', subSkillet: '黄油', role: 'butter', rank: 56, power: 9, element: null },
  ing_fresh_farm_milk: { main: '农庄鲜牛奶', sub: '鲜奶', role: 'milk', rank: 55, power: 8, element: null },

  ing_lemongrass_rosemary: { main: '翠峡迷迭香草', sub: '香草', role: 'herb', rank: 48, power: 8, element: 'poison' },
  ing_frost_mint: { main: '雪绒冰晶薄荷', sub: '冰薄荷', role: 'herb', rank: 50, power: 11, element: 'cold' },
  ing_copperanvil_hops: { main: '铜砧清香酒花', sub: '酒花', role: 'herb', rank: 47, power: 9, element: 'thunder' },
  ing_copperanvil_dark_ale: { main: '铜砧黑麦啤', sub: '黑啤', role: 'brew', rank: 49, power: 10, element: 'fire' },
  ing_golden_wild_honey: { main: '古橡金蜂蜜', sub: '蜜香', role: 'honey', rank: 46, power: 9, element: null },
  ing_cinder_chili_pepper: { main: '烬喉岩盐火椒', sub: '火椒', role: 'spice', rank: 45, power: 12, element: 'fire' },
  ing_cinder_hot_chili: { main: '烬冠红辣椒', sub: '香辣', role: 'spice', rank: 45, power: 12, element: 'fire' },
  ing_greyhaven_sea_salt: { main: '灰港粗海盐', sub: '海盐', role: 'pure_salt', rank: 20, power: 5, element: null },
  ing_sunflower_golden_oil: { main: '冷榨金香油', sub: '香油', role: 'pure_oil', rank: 22, power: 6, element: null },
  ing_chile_fermented_mare_cheese: { main: '敕勒马奶酪', sub: '敕勒奶酪', role: 'cheese', rank: 82, power: 16, element: 'cold', carryKg: 16, staminaPct: 15 },
  ing_forest_rooted_black_truffle: { main: '拱土黑松露', sub: '黑松露', role: 'mushroom', rank: 88, power: 23, element: 'force', carryKg: 14, perceptionBonus: 2 },
  ing_cloudpeak_alpine_mist_tea: { main: '云顶云雾茶', sub: '云雾茶香', role: 'herb', rank: 79, power: 16, element: 'radiant', carryKg: 10, staminaPct: 25 },
  ing_marsh_spirit_newt_gelatin: { main: '灵螈胶质冻', sub: '灵螈胶冻', role: 'tofu', rank: 84, power: 18, element: 'poison', carryKg: 12, staminaPct: 20 },
  ing_bay_giant_claw_lobster_tail: { main: '巨螯龙虾尾', sub: '巨螯龙虾', role: 'seafood', rank: 96, power: 24, element: 'cold', carryKg: 22, staminaPct: 15 },
  ing_beaver_creek_golden_roe: { main: '溪湾黄金鱼子', sub: '黄金鱼子', role: 'seafood', rank: 95, power: 23, element: 'radiant', carryKg: 16, perceptionBonus: 2 },
  walking_mushroom_cap: { main: '走路菇菌伞', sub: '走路菇', role: 'mushroom', rank: 78, power: 14, element: null },
  walking_mushroom_foot: { main: '走路菇脆足', sub: '脆菌足', role: 'mushroom', rank: 76, power: 13, element: null },
  dried_slime_gel_strips: { main: '史莱姆凝胶面', sub: '凝胶面', role: 'flour', rank: 75, power: 14, element: 'cold' },
  slime_digestive_vinegar: { main: '史莱姆果酸露', sub: '酸香', role: 'spice', rank: 54, power: 11, element: null },
  giant_scorpion_white_meat: { main: '大蝎子雪钳肉', sub: '鲜蝎钳', role: 'seafood', rank: 92, power: 19, element: 'poison' },
  mimic_crab_claw_meat: { main: '宝箱怪膏蟹腿', sub: '宝箱蟹膏', role: 'seafood', rank: 95, power: 22, element: 'cold', perceptionBonus: 4 },
  living_armor_colony_mollusk: { main: '活动铠甲鲜鲍', sub: '铠甲软贝', role: 'seafood', rank: 94, power: 21, element: 'force' },
  mandrake_tuber_root: { main: '曼德拉魔素根', sub: '曼德拉根', role: 'veg', rank: 86, power: 22, element: 'psychic' },
  cockatrice_thigh_cut: { main: '鸡蛇兽紧实腿', sub: '鸡蛇腿', role: 'poultry', rank: 93, power: 21, element: null },
  cockatrice_stone_egg: { main: '鸡蛇兽斑纹卵', sub: '鸡蛇大卵', role: 'egg', rank: 83, power: 15, element: null },
  barometz_fruit_flesh: { main: '巴罗梅茨果羊排', sub: '植物羊排', role: 'meat', rank: 97, power: 25, element: 'radiant' },
  red_dragon_tail_marbled_steak: { main: '深渊炎龙尾排', sub: '炎龙霜降', role: 'meat', rank: 100, power: 34, element: 'fire', carryKg: 24 },
  kelpie_brisket: { main: '凯尔派肥胸腩', sub: '水马胸腩', role: 'meat', rank: 91, power: 19, element: 'cold' },
  kelpie_kelp_mane: { main: '凯尔派海藻鬃', sub: '昆布藻鬃', role: 'herb', rank: 66, power: 12, element: 'cold' },
  almiraj_tenderloin: { main: '一角兔雪花柳', sub: '一角兔柳', role: 'meat', rank: 90, power: 18, element: 'lightning' },
  dungeon_beetle_honey_sac: { main: '清道夫琥珀蜜', sub: '琥珀蜜', role: 'honey', rank: 68, power: 15, element: null },
  orc_fermented_cheese: { main: '半兽人窖藏酪', sub: '窖藏奶酪', role: 'cheese', rank: 84, power: 17, element: null, carryKg: 16 },
  golden_village_sun_apple: { main: '日耀金果', sub: '金苹果', role: 'fruit', rank: 89, power: 22, element: 'radiant' },
  basilisk_breast_cut: { main: '蛇鸡兽丰腴胸', sub: '蛇鸡胸肉', role: 'poultry', rank: 92, power: 20, element: 'poison' },
  basilisk_rich_yolk_egg: { main: '蛇鸡兽双黄卵', sub: '双黄软卵', role: 'egg', rank: 85, power: 16, element: 'poison' },
  treasure_bug_coin_pearl_roe: { main: '宝虫金珠鱼子', sub: '宝虫金珠', role: 'seafood', rank: 96, power: 24, element: 'radiant', perceptionBonus: 3 },
  bicorn_offal_and_casing: { main: '双角兽鲜香肠', sub: '魔物香肠', role: 'meat', rank: 88, power: 18, element: null, carryKg: 20 },
  dryad_sweet_bud_flower: { main: '树精甘蜜花蕾', sub: '树精花蕾', role: 'veg', rank: 84, power: 18, element: 'psychic' },
  dryad_pollen_nectar_gourd: { main: '树精熟化蜜瓜', sub: '树精金瓜', role: 'sweet_veg', rank: 83, power: 17, element: 'radiant' },
  golem_field_mana_cabbage: { main: '魔像背脊甘蓝', sub: '魔素卷心菜', role: 'veg', rank: 77, power: 14, element: null },
  giant_bat_wing_fillet: { main: '大蝙蝠嫩胸柳', sub: '蝠翼嫩肉', role: 'poultry', rank: 82, power: 14, element: null },
  harpy_golden_egg: { main: '女妖金斑巨卵', sub: '金斑巨卵', role: 'egg', rank: 87, power: 18, element: 'thunder' },
  minotaur_aged_ribeye: { main: '牛头人熟成眼肉', sub: '熟成肋眼', role: 'meat', rank: 98, power: 27, element: 'force', carryKg: 20 },
  minotaur_cream_milk: { main: '魔牛浓醇鲜乳', sub: '浓醇兽乳', role: 'milk', rank: 74, power: 15, element: null },
  giant_parasite_kabayaki_fillet: { main: '海妖巨虫蒲烧柳', sub: '肥美腹柳', role: 'fish', rank: 93, power: 22, element: 'cold' },
  kraken_tentacle_sucker_slice: { main: '克拉肯脆吸盘', sub: '海妖吸盘', role: 'seafood', rank: 97, power: 25, element: 'lightning' },
  undine_pure_mana_spring_water: { main: '温蒂妮魔素泉', sub: '魔素灵泉', role: 'brew', rank: 90, power: 24, element: 'cold' },
  hippogriff_keel_breast: { main: '鹰马龙骨胸肉', sub: '鹰马双肌', role: 'meat', rank: 93, power: 21, element: null },
  griffon_marbled_sirloin: { main: '狮鹫霜降西冷', sub: '狮鹫西冷', role: 'meat', rank: 99, power: 29, element: 'thunder' },
  flame_salamander_belly_fat: { main: '炎蜥蜴熔岩脂', sub: '熔岩火脂', role: 'pure_oil', rank: 79, power: 18, element: 'fire' },
  ice_golem_shaved_rime_crystal: { main: '冰魔像雾凇冰', sub: '千年雾凇', role: 'fruit', rank: 86, power: 19, element: 'cold' },
  ing_greyhaven_sea_bass_fillet: { main: '灰港银鳞海鲈鱼', sub: '海鲈柳', role: 'fish', rank: 93, power: 15, element: 'cold' },
  ing_coastal_rock_oyster: { main: '礁石岩牡蛎', sub: '鲜生蚝', role: 'seafood', rank: 88, power: 12, element: 'cold' },
  ing_golden_bay_scallop: { main: '金扇瑶柱贝', sub: '鲜瑶柱', role: 'seafood', rank: 91, power: 14, element: null },
  ing_pelagic_bluefin_toro: { main: '蓝鳍金枪鱼大腹', sub: '霜降金枪', role: 'fish', rank: 97, power: 21, element: 'cold' },
  ing_cabernet_wine_grape: { main: '赤霞珠酿酒红葡萄', sub: '赤霞珠', role: 'fruit', rank: 84, power: 14, element: 'radiant' },
  ing_riesling_white_grape: { main: '雷司令冰白葡萄', sub: '雷司令', role: 'fruit', rank: 84, power: 14, element: 'cold' },
  ing_brewers_malted_barley: { main: '金穗二棱酿酒麦芽', sub: '大麦芽', role: 'flour', rank: 72, power: 10, element: null },
  ing_copperanvil_hops_cone: { main: '铜砧松脂酒花', sub: '松脂酒花', role: 'herb', rank: 68, power: 10, element: null },
  ing_fresh_goat_milk: { main: '高山鲜羊奶', sub: '鲜羊乳', role: 'milk', rank: 66, power: 10, element: null },
  ing_emerald_sweet_pea: { main: '翠荚蜜甜豌豆', sub: '甜豌豆', role: 'sweet_veg', role_alt: 'veg', rank: 68, power: 8, element: null },
  ing_emerald_crisp_cabbage: { main: '翡翠抱心甘蓝', sub: '脆甘蓝', role: 'veg', rank: 69, power: 8, element: null },
});

const ELEMENT_RESIST_LABELS_ZH = Object.freeze({
  cold: '寒冷',
  fire: '火焰',
  lightning: '闪电',
  thunder: '雷鸣',
  poison: '毒素',
  psychic: '心灵',
  radiant: '光耀',
  force: '力场',
});

export const BANQUET_COURSE_ROLES = Object.freeze({
  appetizer_soup: {
    id: 'appetizer_soup',
    nameZh: '前菜/汤品',
    order: 1,
  },
  main_course: {
    id: 'main_course',
    nameZh: '主菜',
    order: 2,
  },
  dessert_bake: {
    id: 'dessert_bake',
    nameZh: '烘焙甜点',
    order: 3,
  },
});

export const CHEF_MASTERY_TITLES = Object.freeze([
  'Lv.1 营火见习厨徒',
  'Lv.2 河畔掌勺猎厨',
  'Lv.3 旅店铁锅巧厨',
  'Lv.4 麦浪石窑烘焙师',
  'Lv.5 灰星公会料理长',
  `Lv.6 ${TERM_FOUR_REALMS}四季旬味名厨`,
  `Lv.7 ${TERM_SOUTH_QUAY}旬味主厨`,
  `Lv.8 ${TERM_DEEPWELL}远征特级主厨`,
  'Lv.9 圆桌交响皇家御厨',
  'Lv.10 烬冠传世食神宗师',
]);

export const INGREDIENT_ALIAS_MAP = Object.freeze({
  // Farm Milk aliases
  milk: 'ing_fresh_farm_milk',
  fresh_milk: 'ing_fresh_farm_milk',
  farm_milk: 'ing_fresh_farm_milk',
  fresh_farm_milk: 'ing_fresh_farm_milk',
  cow_milk: 'ing_fresh_farm_milk',
  dairy_milk: 'ing_fresh_farm_milk',
  ing_milk: 'ing_fresh_farm_milk',
  produce_milk: 'ing_fresh_farm_milk',
  husbandry_milk: 'ing_fresh_farm_milk',
  '农庄鲜牛奶': 'ing_fresh_farm_milk',
  '鲜牛奶': 'ing_fresh_farm_milk',
  '牛奶': 'ing_fresh_farm_milk',

  // Exact FarmingAndHusbandry3D.js direct cross-system IDs
  ing_morning_golden_egg: 'ing_golden_hen_egg',
  morning_golden_egg: 'ing_golden_hen_egg',
  ing_emerald_crimson_tomato: 'ing_crimson_tomato',
  emerald_crimson_tomato: 'ing_crimson_tomato',
  ing_harvest_honey_pumpkin: 'ing_honey_pumpkin',
  harvest_honey_pumpkin: 'ing_honey_pumpkin',
  ing_dawn_emerald_strawberry: 'ing_emerald_strawberry',
  dawn_emerald_strawberry: 'ing_emerald_strawberry',
  ing_copperanvil_hops_cone: 'ing_copperanvil_hops',
  copperanvil_hops_cone: 'ing_copperanvil_hops',
  ing_edelweiss_ice_mint: 'ing_frost_mint',
  edelweiss_ice_mint: 'ing_frost_mint',
  ing_sunflower_golden_oil_seed: 'ing_sunflower_golden_oil',
  sunflower_golden_oil_seed: 'ing_sunflower_golden_oil',
  ing_royal_purple_grape: 'ing_royal_grape',
  royal_purple_grape: 'ing_royal_grape',
  ing_chilled_slime_gel: 'ing_jade_slime_tofu',
  chilled_slime_gel: 'ing_jade_slime_tofu',
  prod_prismatic_slime_king_core: 'ing_jade_slime_tofu',
  ing_goldenspike_wheat_grain: 'ing_goldensheaf_flour',
  goldenspike_wheat_grain: 'ing_goldensheaf_flour',
  ing_moonpetal_healing_herb: 'ing_lemongrass_rosemary',
  moonpetal_healing_herb: 'ing_lemongrass_rosemary',
  ing_golden_mandrake_root: 'ing_spring_crispy_carrot',
  golden_mandrake_root: 'ing_spring_crispy_carrot',

  // Golden Hen Egg aliases
  egg: 'ing_golden_hen_egg',
  hen_egg: 'ing_golden_hen_egg',
  golden_egg: 'ing_golden_hen_egg',
  golden_hen_egg: 'ing_golden_hen_egg',
  chicken_egg: 'ing_golden_hen_egg',
  fresh_egg: 'ing_golden_hen_egg',
  ing_egg: 'ing_golden_hen_egg',
  produce_egg: 'ing_golden_hen_egg',
  husbandry_egg: 'ing_golden_hen_egg',
  '清晨金壳鲜鸡蛋': 'ing_golden_hen_egg',
  '金壳鲜鸡蛋': 'ing_golden_hen_egg',
  '鸡蛋': 'ing_golden_hen_egg',

  // Crimson Tomato aliases
  tomato: 'ing_crimson_tomato',
  crimson_tomato: 'ing_crimson_tomato',
  crop_tomato: 'ing_crimson_tomato',
  crop_crimson_tomato: 'ing_crimson_tomato',
  ing_tomato: 'ing_crimson_tomato',
  red_tomato: 'ing_crimson_tomato',
  '翠峡绯红番茄': 'ing_crimson_tomato',
  '绯红番茄': 'ing_crimson_tomato',
  '番茄': 'ing_crimson_tomato',

  // Honey Pumpkin aliases
  pumpkin: 'ing_honey_pumpkin',
  honey_pumpkin: 'ing_honey_pumpkin',
  golden_pumpkin: 'ing_honey_pumpkin',
  crop_pumpkin: 'ing_honey_pumpkin',
  crop_honey_pumpkin: 'ing_honey_pumpkin',
  ing_pumpkin: 'ing_honey_pumpkin',
  '秋收蜜糖金南瓜': 'ing_honey_pumpkin',
  '蜜糖金南瓜': 'ing_honey_pumpkin',
  '南瓜': 'ing_honey_pumpkin',

  // Emerald Strawberry aliases
  strawberry: 'ing_emerald_strawberry',
  emerald_strawberry: 'ing_emerald_strawberry',
  crop_strawberry: 'ing_emerald_strawberry',
  crop_emerald_strawberry: 'ing_emerald_strawberry',
  ing_strawberry: 'ing_emerald_strawberry',
  '晨露翡翠草莓': 'ing_emerald_strawberry',
  '翡翠草莓': 'ing_emerald_strawberry',
  '草莓': 'ing_emerald_strawberry',

  // Copperanvil Hops aliases
  hops: 'ing_copperanvil_hops',
  copperanvil_hops: 'ing_copperanvil_hops',
  beer_hops: 'ing_copperanvil_hops',
  crop_hops: 'ing_copperanvil_hops',
  crop_copperanvil_hops: 'ing_copperanvil_hops',
  ing_hops: 'ing_copperanvil_hops',
  '铜砧啤酒花': 'ing_copperanvil_hops',
  '啤酒花': 'ing_copperanvil_hops',

  // Cinder Hot Chili aliases
  hot_chili: 'ing_cinder_hot_chili',
  cinder_hot_chili: 'ing_cinder_hot_chili',
  crop_chili: 'ing_cinder_hot_chili',
  crop_hot_chili: 'ing_cinder_hot_chili',
  crop_cinder_hot_chili: 'ing_cinder_hot_chili',
  ing_hot_chili: 'ing_cinder_hot_chili',
  fire_chili: 'ing_cinder_hot_chili',
  '烬冠火辣椒': 'ing_cinder_hot_chili',
  '火辣椒': 'ing_cinder_hot_chili',

  // Frost Mint aliases
  mint: 'ing_frost_mint',
  frost_mint: 'ing_frost_mint',
  ice_mint: 'ing_frost_mint',
  crop_mint: 'ing_frost_mint',
  crop_frost_mint: 'ing_frost_mint',
  ing_mint: 'ing_frost_mint',
  '雪绒冰晶薄荷': 'ing_frost_mint',
  '冰晶薄荷': 'ing_frost_mint',
  '薄荷': 'ing_frost_mint',

  // Royal Grape aliases
  grape: 'ing_royal_grape',
  royal_grape: 'ing_royal_grape',
  purple_grape: 'ing_royal_grape',
  crop_grape: 'ing_royal_grape',
  crop_royal_grape: 'ing_royal_grape',
  ing_grape: 'ing_royal_grape',
  '皇家紫葡萄': 'ing_royal_grape',
  '紫葡萄': 'ing_royal_grape',
  '葡萄': 'ing_royal_grape',

  // Meadow Rabbit Meat aliases
  rabbit: 'ing_meadow_rabbit_meat',
  rabbit_meat: 'ing_meadow_rabbit_meat',
  meadow_rabbit_meat: 'ing_meadow_rabbit_meat',
  ragout_rabbit: 'ing_meadow_rabbit_meat',
  husbandry_rabbit: 'ing_meadow_rabbit_meat',
  ing_rabbit: 'ing_meadow_rabbit_meat',
  '牧场鲜嫩兔肉': 'ing_meadow_rabbit_meat',
  '兔肉': 'ing_meadow_rabbit_meat',

  // Highland Mutton Chop aliases
  mutton: 'ing_highland_mutton_chop',
  lamb: 'ing_highland_mutton_chop',
  mutton_chop: 'ing_highland_mutton_chop',
  lamb_chop: 'ing_highland_mutton_chop',
  highland_mutton_chop: 'ing_highland_mutton_chop',
  sheep_meat: 'ing_highland_mutton_chop',
  husbandry_mutton: 'ing_highland_mutton_chop',
  ing_mutton: 'ing_highland_mutton_chop',
  '高地绵羊法式小排': 'ing_highland_mutton_chop',
  '羊肉': 'ing_highland_mutton_chop',

  // Spring Crispy Carrot aliases
  carrot: 'ing_spring_crispy_carrot',
  crispy_carrot: 'ing_spring_crispy_carrot',
  spring_crispy_carrot: 'ing_spring_crispy_carrot',
  crop_carrot: 'ing_spring_crispy_carrot',
  ing_carrot: 'ing_spring_crispy_carrot',
  '春溪蜜脆胡萝卜': 'ing_spring_crispy_carrot',
  '胡萝卜': 'ing_spring_crispy_carrot',

  // Golden Sweet Corn aliases
  corn: 'ing_golden_sweet_corn',
  sweet_corn: 'ing_golden_sweet_corn',
  golden_sweet_corn: 'ing_golden_sweet_corn',
  crop_corn: 'ing_golden_sweet_corn',
  ing_corn: 'ing_golden_sweet_corn',
  '金穗甜玉米棒': 'ing_golden_sweet_corn',
  '甜玉米': 'ing_golden_sweet_corn',
  '玉米': 'ing_golden_sweet_corn',

  // Jade Slime Tofu aliases
  tofu: 'ing_jade_slime_tofu',
  slime_tofu: 'ing_jade_slime_tofu',
  jade_slime_tofu: 'ing_jade_slime_tofu',
  frozen_tofu: 'ing_jade_slime_tofu',
  ing_tofu: 'ing_jade_slime_tofu',
  '山泉凝脂史莱姆冻豆腐': 'ing_jade_slime_tofu',
  '冻豆腐': 'ing_jade_slime_tofu',
  '豆腐': 'ing_jade_slime_tofu',

  // Highland Wool Cheese Curd aliases
  curd: 'ing_highland_wool_cheese_curd',
  cheese_curd: 'ing_highland_wool_cheese_curd',
  sheep_cheese: 'ing_highland_wool_cheese_curd',
  wool_cheese_curd: 'ing_highland_wool_cheese_curd',
  highland_wool_cheese_curd: 'ing_highland_wool_cheese_curd',
  husbandry_cheese_curd: 'ing_highland_wool_cheese_curd',
  '牧场绵羊鲜奶酪凝乳': 'ing_highland_wool_cheese_curd',

  // Sunflower Golden Oil aliases
  oil: 'ing_sunflower_golden_oil',
  sunflower_oil: 'ing_sunflower_golden_oil',
  sunflower_golden_oil: 'ing_sunflower_golden_oil',
  golden_oil: 'ing_sunflower_golden_oil',
  crop_sunflower: 'ing_sunflower_golden_oil',
  ing_oil: 'ing_sunflower_golden_oil',
  '向日葵冷榨金香油': 'ing_sunflower_golden_oil',

  // Classic pantry/farm crop aliases
  wheat: 'ing_goldensheaf_flour',
  crop_wheat: 'ing_goldensheaf_flour',
  flour: 'ing_goldensheaf_flour',
  rice: 'ing_sunken_marsh_wild_rice',
  crop_rice: 'ing_sunken_marsh_wild_rice',
  potato: 'ing_highland_potato',
  crop_potato: 'ing_highland_potato',
  onion: 'ing_sweet_onion_garlic',
  garlic: 'ing_sweet_onion_garlic',
  crop_onion: 'ing_sweet_onion_garlic',
  butter: 'ing_fresh_cream_butter',
  cream: 'ing_fresh_cream_butter',
  goat_cheese: 'ing_aged_goat_cheese',
  cheese: 'ing_aged_goat_cheese',
  honey: 'ing_golden_wild_honey',
  salt: 'ing_greyhaven_sea_salt',
  chicken: 'ing_plump_fowl_thigh',
  poultry: 'ing_plump_fowl_thigh',
  beef: 'ing_frost_bison_brisket',
  pork: 'ing_wild_boar_ribs',
  bacon: 'ing_smoked_dwarf_bacon',
  // W7-14 Homestead Mount Crops & Ocean/Volcanic/Plateau Specialties
  crispy_sweet_carrot: 'ing_spring_crispy_carrot',
  crop_crispy_sweet_carrot: 'ing_spring_crispy_carrot',
  ing_crispy_sweet_carrot: 'ing_spring_crispy_carrot',
  '脆甜胡萝卜': 'ing_spring_crispy_carrot',
  oats: 'ing_goldenspike_oats',
  golden_oats: 'ing_goldenspike_oats',
  goldenspike_oats: 'ing_goldenspike_oats',
  crop_goldenspike_oats: 'ing_goldenspike_oats',
  '金穗燕麦': 'ing_goldenspike_oats',
  '金穗饱满燕麦仁': 'ing_goldenspike_oats',
  '燕麦': 'ing_goldenspike_oats',
  apple: 'ing_homestead_red_apple',
  red_apple: 'ing_homestead_red_apple',
  homestead_red_apple: 'ing_homestead_red_apple',
  crop_homestead_red_apple: 'ing_homestead_red_apple',
  '庄园红苹果': 'ing_homestead_red_apple',
  '庄园蜜脆红苹果': 'ing_homestead_red_apple',
  '红苹果': 'ing_homestead_red_apple',
  yak_ghee: 'ing_highland_yak_ghee',
  highland_yak_ghee: 'ing_highland_yak_ghee',
  ghee: 'ing_highland_yak_ghee',
  '高原牦牛酥油': 'ing_highland_yak_ghee',
  '高原牦牛醇香酥油': 'ing_highland_yak_ghee',
  bluefin_tuna: 'ing_bluefin_tuna_toro',
  tuna: 'ing_bluefin_tuna_toro',
  '金枪鱼': 'ing_bluefin_tuna_toro',
  giant_lobster: 'ing_deepsea_giant_lobster',
  lobster: 'ing_deepsea_giant_lobster',
  '深海大龙虾': 'ing_deepsea_giant_lobster',
  silver_pomfret: 'ing_silver_pomfret_whole',
  pomfret: 'ing_silver_pomfret_whole',
  '银鲳': 'ing_silver_pomfret_whole',
  finescale_salmon: 'ing_plateau_finescale_salmon',
  plateau_salmon: 'ing_plateau_finescale_salmon',
  '高原冷水细鳞鲑': 'ing_plateau_finescale_salmon',
  '细鳞鲑': 'ing_plateau_finescale_salmon',
  sulfur_crab: 'ing_volcanic_sulfur_crab',
  volcanic_sulfur_crab: 'ing_volcanic_sulfur_crab',
  '火山温泉硫磺蟹': 'ing_volcanic_sulfur_crab',
  '硫磺蟹': 'ing_volcanic_sulfur_crab',
  // W9-14 Neutral Enclave & Habitat Specialty Ingredient Aliases
  chile_fermented_mare_cheese: 'ing_chile_fermented_mare_cheese',
  fermented_mare_cheese: 'ing_chile_fermented_mare_cheese',
  mare_cheese: 'ing_chile_fermented_mare_cheese',
  '敕勒发酵马奶酪': 'ing_chile_fermented_mare_cheese',
  '发酵马奶酪': 'ing_chile_fermented_mare_cheese',
  '马奶酪': 'ing_chile_fermented_mare_cheese',
  forest_rooted_black_truffle: 'ing_forest_rooted_black_truffle',
  rooted_black_truffle: 'ing_forest_rooted_black_truffle',
  boar_black_truffle: 'ing_forest_rooted_black_truffle',
  '林间拱土黑松露': 'ing_forest_rooted_black_truffle',
  '拱土黑松露': 'ing_forest_rooted_black_truffle',
  cloudpeak_alpine_mist_tea: 'ing_cloudpeak_alpine_mist_tea',
  alpine_mist_tea: 'ing_cloudpeak_alpine_mist_tea',
  cloud_mist_tea: 'ing_cloudpeak_alpine_mist_tea',
  '云顶高山云雾茶芽': 'ing_cloudpeak_alpine_mist_tea',
  '高山云雾茶芽': 'ing_cloudpeak_alpine_mist_tea',
  '云雾茶芽': 'ing_cloudpeak_alpine_mist_tea',
  marsh_spirit_newt_gelatin: 'ing_marsh_spirit_newt_gelatin',
  spirit_newt_gelatin: 'ing_marsh_spirit_newt_gelatin',
  newt_gelatin: 'ing_marsh_spirit_newt_gelatin',
  '草泽灵螈胶质冻': 'ing_marsh_spirit_newt_gelatin',
  '灵螈胶质冻': 'ing_marsh_spirit_newt_gelatin',
  bay_giant_claw_lobster_tail: 'ing_bay_giant_claw_lobster_tail',
  giant_claw_lobster_tail: 'ing_bay_giant_claw_lobster_tail',
  '海湾巨螯龙虾尾': 'ing_bay_giant_claw_lobster_tail',
  '巨螯龙虾尾': 'ing_bay_giant_claw_lobster_tail',
  beaver_creek_golden_roe: 'ing_beaver_creek_golden_roe',
  creek_golden_roe: 'ing_beaver_creek_golden_roe',
  golden_roe: 'ing_beaver_creek_golden_roe',
  '河狸溪湾黄金鱼子': 'ing_beaver_creek_golden_roe',
  '溪湾黄金鱼子': 'ing_beaver_creek_golden_roe',
  walking_mushroom: 'walking_mushroom_cap',
  '走路菇': 'walking_mushroom_cap',
  '走路菇脚': 'walking_mushroom_foot',
  slime_gel: 'dried_slime_gel_strips',
  slime_noodles: 'dried_slime_gel_strips',
  '史莱姆凝胶': 'dried_slime_gel_strips',
  slime_vinegar: 'slime_digestive_vinegar',
  '史莱姆酸味浆液': 'slime_digestive_vinegar',
  giant_scorpion: 'giant_scorpion_white_meat',
  scorpion_meat: 'giant_scorpion_white_meat',
  '大蝎子钳肉': 'giant_scorpion_white_meat',
  mimic_crab: 'mimic_crab_claw_meat',
  mimic_meat: 'mimic_crab_claw_meat',
  '宝箱怪蟹腿': 'mimic_crab_claw_meat',
  living_armor_mollusk: 'living_armor_colony_mollusk',
  living_armor: 'living_armor_colony_mollusk',
  '活动铠甲软体贝肉': 'living_armor_colony_mollusk',
  mandrake: 'mandrake_tuber_root',
  mandrake_root: 'mandrake_tuber_root',
  '曼德拉草': 'mandrake_tuber_root',
  cockatrice_meat: 'cockatrice_thigh_cut',
  '鸡蛇兽腿肉': 'cockatrice_thigh_cut',
  cockatrice_egg: 'cockatrice_stone_egg',
  barometz: 'barometz_fruit_flesh',
  '巴罗梅茨果肉': 'barometz_fruit_flesh',
  red_dragon_steak: 'red_dragon_tail_marbled_steak',
  dragon_tail_steak: 'red_dragon_tail_marbled_steak',
  '炎龙尾排': 'red_dragon_tail_marbled_steak',
  '凯尔派胸肉': 'kelpie_brisket',
  '凯尔派海藻鬃丝': 'kelpie_kelp_mane',
  almiraj: 'almiraj_tenderloin',
  '一角兔里脊': 'almiraj_tenderloin',
  beetle_honey: 'dungeon_beetle_honey_sac',
  '清道夫蜜囊': 'dungeon_beetle_honey_sac',
  orc_cheese: 'orc_fermented_cheese',
  golden_village_apple: 'golden_village_sun_apple',
  '地下黄金乡金果': 'golden_village_sun_apple',
  treasure_bug_roe: 'treasure_bug_coin_pearl_roe',
  monster_offal: 'bicorn_offal_and_casing',
  golem_cabbage: 'golem_field_mana_cabbage',
  kraken_parasite: 'giant_parasite_kabayaki_fillet',
  undine_water: 'undine_pure_mana_spring_water',
  fish_greyhaven_sea_bass: 'ing_greyhaven_sea_bass_fillet',
  sea_bass: 'ing_greyhaven_sea_bass_fillet',
  prep_descaled_sea_bass_fillet: 'ing_greyhaven_sea_bass_fillet',
  '海鲈鱼': 'ing_greyhaven_sea_bass_fillet',
  '灰港银鳞海鲈鱼': 'ing_greyhaven_sea_bass_fillet',
  crop_cabernet_wine_grape: 'ing_cabernet_wine_grape',
  cabernet_grape: 'ing_cabernet_wine_grape',
  '赤霞珠': 'ing_cabernet_wine_grape',
  crop_riesling_ice_grape: 'ing_riesling_white_grape',
  crop_brewers_two_row_barley: 'ing_brewers_malted_barley',
  malted_barley: 'ing_brewers_malted_barley',
  crop_copperanvil_strong_hops: 'ing_copperanvil_hops_cone',
  goat_milk: 'ing_fresh_goat_milk',
});

/**
 * Normalizes any raw ingredient / crop / husbandry produce ID or Chinese/English alias
 * to its canonical key in COOKING_INGREDIENTS (returns null if unrecognized).
 */
export function normalizeCookingIngredientId(rawId) {
  if (!rawId || typeof rawId !== 'string') return null;
  const trimmed = rawId.trim();
  if (COOKING_INGREDIENTS[trimmed]) return trimmed;

  const lower = trimmed.toLowerCase();
  if (COOKING_INGREDIENTS[lower]) return lower;
  if (INGREDIENT_ALIAS_MAP[trimmed]) return INGREDIENT_ALIAS_MAP[trimmed];
  if (INGREDIENT_ALIAS_MAP[lower]) return INGREDIENT_ALIAS_MAP[lower];

  // Strip common FarmingAndHusbandry3D prefixes (crop_, produce_, husbandry_, farm_, harvest_, item_, raw_, fresh_, seed_)
  const stripped = lower.replace(/^(ing_|crop_|produce_|husbandry_|livestock_|farm_|harvest_|item_|raw_|seed_|monster_)/, '');
  if (COOKING_INGREDIENTS[stripped]) return stripped;
  if (COOKING_INGREDIENTS[`ing_${stripped}`]) return `ing_${stripped}`;
  if (INGREDIENT_ALIAS_MAP[stripped]) return INGREDIENT_ALIAS_MAP[stripped];

  // Exact Chinese name match
  for (const ing of COOKING_INGREDIENT_LIST) {
    if (ing.name === trimmed) return ing.id;
  }
  return null;
}

export function evaluateMonsterIngredientPreprocessCheck(ingredientId, prepContext = {}, rngFn = Math.random) {
  const canonicalId = normalizeCookingIngredientId(ingredientId) || String(ingredientId || '').trim();
  const monsterDef = MONSTER_CULINARY_INGREDIENTS[canonicalId] || null;

  if (!monsterDef) {
    const knownNormal = Boolean(COOKING_INGREDIENTS[canonicalId]);
    return {
      ok: knownNormal,
      isMonsterIngredient: false,
      prepRequired: false,
      ingredientId: canonicalId,
      ingredientName: COOKING_INGREDIENTS[canonicalId]?.name || canonicalId,
      prepSuccess: knownNormal,
      bypassedByGear: false,
      d20: null,
      totalRoll: null,
      dc: 0,
      flavorMultiplier: 1.0,
      attributeBonusMultiplier: 1.0,
      residualPenalty: null,
      messageZh: knownNormal
        ? `【${COOKING_INGREDIENTS[canonicalId].name}】属于常规食材，无需特殊魔物去毒解剖处理。`
        : `未识别的魔物食材：${String(ingredientId)}`,
    };
  }

  const equippedTags = Array.isArray(prepContext.equippedGearTags)
    ? prepContext.equippedGearTags.map((t) => String(t).toLowerCase())
    : [];
  const singleGear = prepContext.gearTag ? String(prepContext.gearTag).toLowerCase() : '';
  const hasMandrakeEarGuard =
    canonicalId === 'mandrake_tuber_root' &&
    Boolean(
      prepContext.hasCottonEarmuffs ||
        prepContext.cottonEarmuffs ||
        prepContext.earProtection ||
        prepContext.coverEars ||
        equippedTags.includes('cotton_earmuffs') ||
        singleGear === 'cotton_earmuffs'
    );
  const hasMatchingBypassGear =
    hasMandrakeEarGuard ||
    Boolean(
      monsterDef.bypassGearTag &&
        (equippedTags.includes(monsterDef.bypassGearTag.toLowerCase()) ||
          singleGear === monsterDef.bypassGearTag.toLowerCase())
    );

  const d20 =
    typeof prepContext.forcedD20 === 'number'
      ? clamp(Math.floor(prepContext.forcedD20), 1, 20)
      : 1 + Math.floor((typeof rngFn === 'function' ? rngFn() : Math.random()) * 20);

  const skillKey = monsterDef.prepSkill || 'survival';
  const skillMod = Number(
    skillKey === 'sleight_of_hand'
      ? (prepContext.sleightOfHandMod ?? prepContext.dexMod ?? prepContext.survivalMod ?? 2)
      : skillKey === 'wisdom'
        ? (prepContext.wisdomMod ?? prepContext.survivalMod ?? 2)
        : (prepContext.survivalMod ?? prepContext.wisdomMod ?? 2)
  );
  const chefLevel = clamp(Number(prepContext.chefLevel || 1), 1, 10);
  const chefBonus = Math.floor((chefLevel - 1) * 0.75) + (prepContext.hasChefKnife ? 2 : 0);
  const totalRoll = d20 + skillMod + chefBonus;

  const prepSuccess = Boolean(
    prepContext.autoSuccess ||
      hasMatchingBypassGear ||
      d20 === 20 ||
      (d20 > 1 && totalRoll >= monsterDef.prepDC)
  );

  const count = Math.max(1, Math.floor(Number(prepContext.count || 1)));
  const mult = prepSuccess ? (monsterDef.processedBuffMultiplier || 2.0) : 1.0;
  const residualPenalty = prepSuccess
    ? null
    : {
        hazardType: monsterDef.rawHazardType,
        descriptionZh: monsterDef.rawHazardDescZh,
        ...(monsterDef.rawResidualPenalty || { initiativePenalty: -1, bitternessMoralePenalty: -10 }),
      };

  const gearNote = hasMandrakeEarGuard
    ? '（佩戴棉质耳塞完美隔绝曼德拉草尖啸！）'
    : hasMatchingBypassGear
      ? '（专业猎厨器具完美辅助处理！）'
      : '';

  return {
    ok: true,
    isMonsterIngredient: true,
    prepRequired: true,
    ingredientId: canonicalId,
    ingredientName: monsterDef.name,
    monsterFamily: monsterDef.monsterFamily,
    dungeonFloorTier: monsterDef.dungeonFloorTier,
    ecologyNotesZh: monsterDef.ecologyNotesZh,
    prepMethodId: monsterDef.prepMethodId,
    prepMethodLabelZh: monsterDef.prepMethodLabelZh,
    prepStepsZh: monsterDef.prepStepsZh,
    prepSkill: skillKey,
    dc: monsterDef.prepDC,
    d20,
    totalRoll,
    bypassedByGear: hasMatchingBypassGear,
    prepSuccess,
    countProcessed: prepSuccess ? count : 0,
    flavorMultiplier: prepSuccess ? 2.0 : 0.65,
    attributeBonusMultiplier: mult,
    residualPenalty,
    processedBonusDescZh: monsterDef.processedBonusDescZh,
    messageZh: prepSuccess
      ? `【魔物生态预处理成功】${gearNote}完成【${monsterDef.name}】的「${monsterDef.prepMethodLabelZh}」：${monsterDef.prepStepsZh}（烹调风味与属性增益提升至 2.0 倍！）`
      : `【魔物生态预处理失手】处理【${monsterDef.name}】检定未达标（${totalRoll} < DC ${monsterDef.prepDC}），残留「${monsterDef.rawHazardDescZh}」，直接下锅将附带轻微麻痹或苦涩减益。`,
  };
}

export function preprocessMonsterIngredient(ingredientId, prepContext = {}) {
  const targetSys = prepContext?.cookingSystem || prepContext?.cooking || null;
  if (targetSys && typeof targetSys.preprocessMonsterIngredient === 'function') {
    return targetSys.preprocessMonsterIngredient(ingredientId, prepContext);
  }
  return evaluateMonsterIngredientPreprocessCheck(ingredientId, prepContext);
}

/* ============================================================================
 * 10. FishingSystemV10 — V11 Upgraded Four-Season x Weather x Labyrinth
 *     Interactive Fishing State Machine, Golden Fish Shoal & Perfect Combo x2
 * ========================================================================== */

const _LIFE_DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const _LIFE_COMPLETION_GAP_CAP = 64;
const _LIFE_COMPLETION_PENDING_CAP = 128;
const _LIFE_COMPLETION_SUBMITTED_CAP = 512;
const _LIFE_COMPLETION_EVIDENCE_CAP = 256;

function isExactLifeId(value) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= 256 &&
    value.trim() === value &&
    !_LIFE_DANGEROUS_KEYS.has(value)
  );
}

function readOwnLifeDataProp(obj, key) {
  if (obj == null || typeof obj !== 'object') {
    return { present: false, invalid: false, value: undefined };
  }
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { present: false, invalid: false, value: undefined };
  if (!Object.prototype.hasOwnProperty.call(desc, 'value')) {
    return { present: true, invalid: true, value: undefined };
  }
  return { present: true, invalid: false, value: desc.value };
}

function readOptionalLifeCommandId(container, key = 'commandId') {
  const prop = readOwnLifeDataProp(container, key);
  if (prop.invalid) return { ok: false, reason: 'invalid_command' };
  if (!prop.present || prop.value === undefined) return { ok: true, commandId: null };
  if (typeof prop.value !== 'string') return { ok: false, reason: 'invalid_command' };
  const trimmed = prop.value.trim();
  if (!isExactLifeId(trimmed)) return { ok: false, reason: 'invalid_command' };
  return { ok: true, commandId: trimmed };
}

function normalizeCompletionPort(rawPort) {
  if (rawPort == null || typeof rawPort !== 'object' || typeof rawPort.recordCompletion !== 'function') {
    return null;
  }
  return rawPort;
}

function freezeProducedItemsList(entries) {
  if (!Array.isArray(entries)) return Object.freeze([]);
  const out = [];
  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i];
    if (!entry || typeof entry !== 'object') continue;
    const itemId = entry.itemId ?? entry.id;
    const qty = Number(entry.quantity);
    if (!isExactLifeId(itemId) || !Number.isSafeInteger(qty) || qty <= 0) continue;
    out.push(
      Object.freeze({
        itemId,
        quantity: qty,
        ...(isExactLifeId(entry.instanceId) ? { instanceId: entry.instanceId } : {}),
      })
    );
  }
  return Object.freeze(out);
}

function createLifeCompletionTracker() {
  return {
    gaps: [],
    pending: [],
    submittedKeys: new Set(),
    evidenceBySourceId: new Map(),
  };
}

function resetLifeCompletionTracker(tracker) {
  if (!tracker) return;
  tracker.gaps.length = 0;
  tracker.pending.length = 0;
  tracker.submittedKeys.clear();
  tracker.evidenceBySourceId.clear();
}

function recordLifeCompletionGap(tracker, port, gap) {
  const frozen = Object.freeze({ ...gap });
  if (tracker.gaps.length >= _LIFE_COMPLETION_GAP_CAP) {
    tracker.gaps.shift();
  }
  tracker.gaps.push(frozen);
  if (port && typeof port.onGap === 'function') {
    try {
      port.onGap(frozen);
    } catch {
      // Gap observers must never abort committed gameplay.
    }
  }
  return frozen;
}

function queueLifePendingCompletion(tracker, entry) {
  const exists = tracker.pending.some((item) => item.dedupKey === entry.dedupKey);
  if (exists) return;
  if (tracker.pending.length >= _LIFE_COMPLETION_PENDING_CAP) {
    tracker.pending.shift();
  }
  tracker.pending.push(Object.freeze(entry));
}

function extractCommitMeta(commitRes, sourceKind, fallback = {}) {
  const ev0 =
    Array.isArray(commitRes?.events) && commitRes.events[0] && typeof commitRes.events[0] === 'object'
      ? commitRes.events[0]
      : null;
  if (sourceKind === 'production') {
    const commandId = isExactLifeId(commitRes?.commandId)
      ? commitRes.commandId
      : isExactLifeId(ev0?.causedByCommandId)
        ? ev0.causedByCommandId
        : isExactLifeId(fallback.commandId)
          ? fallback.commandId
          : null;
    const stationId = isExactLifeId(commitRes?.stationId)
      ? commitRes.stationId
      : isExactLifeId(fallback.stationId)
        ? fallback.stationId
        : null;
    const eventStationId = isExactLifeId(ev0?.payload?.stationId) ? ev0.payload.stationId : null;
    const stationRevision =
      Number.isSafeInteger(commitRes?.stationRevision) && commitRes.stationRevision >= 0
        ? commitRes.stationRevision
        : null;
    const eventStationRevision =
      Number.isSafeInteger(ev0?.payload?.stationRevision) && ev0.payload.stationRevision >= 0
        ? ev0.payload.stationRevision
        : null;
    const eventActorId = isExactLifeId(ev0?.actorId)
      ? ev0.actorId
      : isExactLifeId(ev0?.payload?.actorId)
        ? ev0.payload.actorId
        : null;
    const domain = isExactLifeId(ev0?.payload?.domain)
      ? ev0.payload.domain
      : isExactLifeId(fallback.domain)
        ? fallback.domain
        : null;
    const sourceId = isExactLifeId(ev0?.eventId)
      ? ev0.eventId
      : stationId !== null && stationRevision !== null && commandId !== null
        ? `prod:${stationId}:${stationRevision}:${commandId}`
        : null;
    return {
      sourceKind: 'production',
      commandId,
      stationId,
      eventStationId,
      stationRevision,
      eventStationRevision,
      eventActorId,
      domain,
      sourceId,
    };
  }
  const commandId = isExactLifeId(commitRes?.commandId)
    ? commitRes.commandId
    : isExactLifeId(fallback.commandId)
      ? fallback.commandId
      : null;
  const stationRevision =
    Number.isSafeInteger(commitRes?.committedRevision) && commitRes.committedRevision >= 0
      ? commitRes.committedRevision
      : null;
  const eventActorId = isExactLifeId(ev0?.actorId)
    ? ev0.actorId
    : isExactLifeId(commitRes?.actorId)
      ? commitRes.actorId
      : null;
  const actorForKey = eventActorId || (isExactLifeId(fallback.actorId) ? fallback.actorId : null);
  const sourceId = isExactLifeId(ev0?.eventId)
    ? ev0.eventId
    : actorForKey !== null && stationRevision !== null && commandId !== null
      ? `inv:${actorForKey}:${stationRevision}:${commandId}`
      : null;
  return {
    sourceKind: 'inventory',
    commandId,
    stationId: null,
    eventStationId: null,
    stationRevision,
    eventStationRevision: null,
    eventActorId,
    domain: isExactLifeId(fallback.domain) ? fallback.domain : null,
    sourceId,
  };
}

function invokeLifeCompletionPort(tracker, port, dedupKey, receipt) {
  let portResult;
  try {
    portResult = port.recordCompletion(receipt);
  } catch {
    queueLifePendingCompletion(tracker, { dedupKey, receipt, reason: 'port_threw' });
    return { status: 'pending', projectionFailed: true };
  }
  if (
    portResult != null &&
    (typeof portResult === 'object' || typeof portResult === 'function') &&
    typeof portResult.then === 'function'
  ) {
    recordLifeCompletionGap(tracker, port, {
      reason: 'async_completion_port_rejected',
      operation: receipt.operation,
      commandId: receipt.commandId,
      sourceId: receipt.sourceId,
    });
    queueLifePendingCompletion(tracker, { dedupKey, receipt, reason: 'async_completion_port_rejected' });
    return { status: 'pending', projectionFailed: true };
  }
  if (portResult?.ok === true) {
    return { status: 'accepted', projectionFailed: false, portResult };
  }
  if (portResult && typeof portResult === 'object' && portResult.ok === false) {
    if (
      portResult.retryable === true ||
      portResult.projectionFailed === true ||
      portResult.reason === 'projection_failed'
    ) {
      const reason = typeof portResult.reason === 'string' && portResult.reason ? portResult.reason : 'projection_failed';
      queueLifePendingCompletion(tracker, { dedupKey, receipt, reason });
      return { status: 'pending', projectionFailed: true, portResult };
    }
    recordLifeCompletionGap(tracker, port, {
      reason: typeof portResult.reason === 'string' && portResult.reason ? portResult.reason : 'port_rejected',
      operation: receipt.operation,
      commandId: receipt.commandId,
      sourceId: receipt.sourceId,
    });
    return { status: 'rejected', projectionFailed: false, portResult };
  }
  queueLifePendingCompletion(tracker, { dedupKey, receipt, reason: 'invalid_port_result' });
  return { status: 'pending', projectionFailed: true };
}

function emitLifeCompletionReceipt({ tracker, port, worldId, actorId, operation, commitInfo, evidence = {} }) {
  if (!port) return { emitted: false, projectionFailed: false };
  if (!commitInfo || commitInfo.ok !== true) return { emitted: false, projectionFailed: false };
  if (commitInfo.idempotentReplay === true) {
    return { emitted: false, projectionFailed: false, skipped: 'idempotent_replay' };
  }
  if (commitInfo.hasAuthoritativeReceipt !== true) {
    recordLifeCompletionGap(tracker, port, {
      reason: 'missing_authoritative_receipt',
      domain: commitInfo.domain ?? null,
      operation,
      actorId: isExactLifeId(actorId) ? actorId : null,
      commandId: commitInfo.commandId ?? null,
    });
    return { emitted: false, projectionFailed: false, gap: true };
  }
  if (!isExactLifeId(worldId)) {
    recordLifeCompletionGap(tracker, port, {
      reason: 'missing_world_id',
      domain: commitInfo.domain ?? null,
      operation,
      commandId: commitInfo.commandId ?? null,
      sourceId: commitInfo.sourceId ?? null,
    });
    return { emitted: false, projectionFailed: false, gap: true };
  }
  if (!isExactLifeId(actorId)) {
    recordLifeCompletionGap(tracker, port, {
      reason: 'missing_actor_id',
      domain: commitInfo.domain ?? null,
      operation,
      commandId: commitInfo.commandId ?? null,
      sourceId: commitInfo.sourceId ?? null,
    });
    return { emitted: false, projectionFailed: false, gap: true };
  }
  if (commitInfo.eventActorId && commitInfo.eventActorId !== actorId) {
    recordLifeCompletionGap(tracker, port, {
      reason: 'actor_mismatch',
      domain: commitInfo.domain ?? null,
      operation,
      actorId,
      eventActorId: commitInfo.eventActorId,
      commandId: commitInfo.commandId ?? null,
    });
    return { emitted: false, projectionFailed: false, gap: true };
  }
  const commandId = commitInfo.commandId;
  const sourceId = commitInfo.sourceId;
  const stationId = commitInfo.sourceKind === 'production' ? commitInfo.stationId : null;
  const stationRevision = commitInfo.stationRevision;
  const domain = commitInfo.domain;
  if (!isExactLifeId(commandId) || !isExactLifeId(sourceId) || !isExactLifeId(domain)) {
    recordLifeCompletionGap(tracker, port, {
      reason: 'missing_authoritative_receipt',
      domain: domain ?? null,
      operation,
      commandId: commandId ?? null,
      sourceId: sourceId ?? null,
    });
    return { emitted: false, projectionFailed: false, gap: true };
  }
  if (commitInfo.sourceKind === 'production' && !isExactLifeId(stationId)) {
    recordLifeCompletionGap(tracker, port, {
      reason: 'missing_station_id',
      domain,
      operation,
      commandId,
      sourceId,
    });
    return { emitted: false, projectionFailed: false, gap: true };
  }
  if (commitInfo.eventStationId && commitInfo.eventStationId !== stationId) {
    recordLifeCompletionGap(tracker, port, {
      reason: 'station_mismatch',
      domain,
      operation,
      stationId,
      eventStationId: commitInfo.eventStationId,
      commandId,
      sourceId,
    });
    return { emitted: false, projectionFailed: false, gap: true };
  }
  if (!Number.isSafeInteger(stationRevision) || stationRevision < 0) {
    recordLifeCompletionGap(tracker, port, {
      reason: 'invalid_station_revision',
      domain,
      operation,
      stationId,
      commandId,
      sourceId,
    });
    return { emitted: false, projectionFailed: false, gap: true };
  }
  if (commitInfo.eventStationRevision !== null && commitInfo.eventStationRevision !== stationRevision) {
    recordLifeCompletionGap(tracker, port, {
      reason: 'station_revision_mismatch',
      domain,
      operation,
      stationId,
      stationRevision,
      commandId,
      sourceId,
    });
    return { emitted: false, projectionFailed: false, gap: true };
  }
  const catalogQuery =
    stationId !== null
      ? { source: 'production_domain', id: domain, operation, stationId }
      : { source: 'production_domain', id: domain, operation };
  const resolved = professionCatalog.resolve(catalogQuery);
  if (!resolved.ok || !resolved.professionId || resolved.qualification?.acceptsProductionXp !== true) {
    recordLifeCompletionGap(tracker, port, {
      reason: resolved.reason || 'unsupported_profession_operation',
      domain,
      operation,
      stationId,
      commandId,
      sourceId,
    });
    return { emitted: false, projectionFailed: false, gap: true };
  }

  const dedupKey = JSON.stringify([worldId, actorId, sourceId, commandId, operation, stationRevision]);
  if (tracker.submittedKeys.has(dedupKey)) {
    return { emitted: false, projectionFailed: false, skipped: 'already_submitted' };
  }

  const receipt = Object.freeze({
    worldId,
    actorId,
    commandId,
    operation,
    stationId,
    stationRevision,
    sourceId,
  });

  if (tracker.evidenceBySourceId.size >= _LIFE_COMPLETION_EVIDENCE_CAP) {
    const oldestKey = tracker.evidenceBySourceId.keys().next().value;
    if (oldestKey !== undefined) tracker.evidenceBySourceId.delete(oldestKey);
  }
  const produced = freezeProducedItemsList(evidence.produced ?? commitInfo.produced);
  let totalCount = 0;
  for (let i = 0; i < produced.length; i += 1) totalCount += produced[i].quantity;
  tracker.evidenceBySourceId.set(
    sourceId,
    Object.freeze({
      sourceId,
      worldId,
      actorId,
      commandId,
      domain,
      operation,
      professionId: resolved.professionId,
      stationId,
      stationRevision,
      outcome: 'committed',
      produced,
      count: Number.isSafeInteger(evidence.count) && evidence.count >= 0 ? evidence.count : totalCount,
      xpDelta: Number.isFinite(evidence.xpDelta) && evidence.xpDelta >= 0 ? Math.floor(evidence.xpDelta) : 0,
      legacyXpTotal: Number.isFinite(evidence.legacyXpTotal) ? evidence.legacyXpTotal : 0,
      legacyLevel: Number.isFinite(evidence.legacyLevel) ? evidence.legacyLevel : 1,
    })
  );

  if (tracker.submittedKeys.size >= _LIFE_COMPLETION_SUBMITTED_CAP) {
    const oldest = tracker.submittedKeys.values().next().value;
    if (oldest !== undefined) tracker.submittedKeys.delete(oldest);
  }
  tracker.submittedKeys.add(dedupKey);

  const outcome = invokeLifeCompletionPort(tracker, port, dedupKey, receipt);
  return {
    emitted: outcome.status === 'accepted',
    projectionFailed: outcome.projectionFailed,
    receipt,
    portResult: outcome.portResult,
  };
}

function flushLifePendingCompletions(tracker, port, worldId) {
  if (!port) {
    return { ok: false, reason: 'missing_completion_port', flushed: 0, remaining: tracker.pending.length };
  }
  const snapshot = tracker.pending.slice();
  tracker.pending.length = 0;
  let flushed = 0;
  for (let i = 0; i < snapshot.length; i += 1) {
    const item = snapshot[i];
    if (isExactLifeId(worldId) && item.receipt.worldId !== worldId) {
      tracker.pending.push(item);
      continue;
    }
    const outcome = invokeLifeCompletionPort(tracker, port, item.dedupKey, item.receipt);
    if (outcome.status === 'accepted') {
      flushed += 1;
    }
  }
  return { ok: tracker.pending.length === 0, flushed, remaining: tracker.pending.length };
}

export class FishingSystemV10 {
  constructor(options = {}) {
    this._seedBase = _normalizeFishingMacroSeed(options.seed || 'cinder-crown-sword-coast');
    this._rng = makeRng(options.seed);
    this.sharedInventory = options.sharedInventory || null;
    this.macroWorld = options.macroWorld || options.macroGraph || null;
    this.spots = FISHING_SPOTS;
    this.spotsById = FISHING_SPOTS_BY_ID;
    if (this.macroWorld) {
      this.calibrateWithMacroWorld(this.macroWorld);
    } else if (options.deferCalibration !== true) {
      ensureFishingSpotsCalibrated(null, this._seedBase);
      this.spots = FISHING_SPOTS;
      this.spotsById = FISHING_SPOTS_BY_ID;
    }

    // Bait & tackle inventory (generous starter kit so player can fish at spawn right away)
    this.baitsAndTackle = {
      bait_earthworm: 15,
      bait_river_shrimp_lure: 4,
      bait_glow_spore: 3,
      bait_dwarven_malt_dough: 3,
      tackle_mithril_spinner: 0,
      tackle_dragonscale_gold_hook: 0,
      ...(options.initialBaits || {}),
    };

    this.activeBaitId = options.activeBaitId || 'bait_earthworm';
    this.activeTackleId = options.activeTackleId || null;

    // Angler progression
    this.anglerXp = 0;
    this.anglerLevel = 1;
    this.totalCasts = 0;
    this.totalCaught = 0;
    this.totalEscaped = 0;
    this.totalDoubleCatches = 0;
    this.totalShoalTreasures = 0;
    this.totalPerfectCombos = 0;

    // V11 Perfect Control Combo state (1.0 normal -> 2.0 on >= 1.8s continuous green-bar tracking)
    this.perfectComboMultiplier = 1.0;

    // V11 Golden Fish Shoal Frenzy hotspot state across the 16 continental docks
    this.activeFishShoalState = {
      activeSpotIds: [],
      shoalsBySpotId: {},
      lastRefreshTimeSec: -999,
      refreshIntervalSec: 75,
      seasonId: 'spring',
      weatherId: 'clear',
    };

    // 44-Species Encyclopedia personal records
    this.encyclopediaRecords = {};
    for (const fish of FISH_ENCYCLOPEDIA) {
      this.encyclopediaRecords[fish.id] = {
        fishId: fish.id,
        discovered: false,
        caughtCount: 0,
        minLengthCm: null,
        maxLengthCm: null,
        hasCrownSize: false,
        firstSpotId: null,
        caughtInSeason: null,
        caughtInWeather: null,
      };
    }

    // State machine runtime fields
    this.state = FISHING_STATES.IDLE;
    this.currentSpotId = null;
    this.envContext = {
      seasonId: 'spring',
      weatherId: 'clear',
      weather: 'clear',
      timeOfDay: 'day',
      isDungeonLabyrinth: false,
    };
    this.session = null;
    this.lastResult = null;
    this._onCatchCallbacks = [];
    this._actorId =
      typeof options.actorId === 'string' && options.actorId.trim() ? options.actorId.trim() : 'player';
    this._hasExplicitActorId = Boolean(typeof options.actorId === 'string' && options.actorId.trim());
    this._fishingStationId =
      typeof options.fishingStationId === 'string' && options.fishingStationId.trim()
        ? options.fishingStationId.trim()
        : typeof options.stationId === 'string' && options.stationId.trim()
          ? options.stationId.trim()
          : 'station_fishing_waterside';
    this._domainCmdSeq = 1;
    this._inventoryService = null;
    this._productionService = null;
    this._economyLedger = null;
    this._worldId = isExactLifeId(options.worldId) ? options.worldId : null;
    this._completionPort = normalizeCompletionPort(options.completionPort);
    this._completionTracker = createLifeCompletionTracker();

    // Seed initial Golden Fish Shoal hotspots so world docks immediately shimmer with life
    this.refreshGoldenFishShoals(this.envContext, 0);

    if (options.inventoryService || options.productionService || options.economyLedger) {
      this.bindDomainServices({
        inventoryService: options.inventoryService,
        productionService: options.productionService,
        economyLedger: options.economyLedger,
      });
    }
    if (options.worldClock) {
      this.bindWorldClock(options.worldClock);
    }
  }

  calibrateWithMacroWorld(macroWorld) {
    if (!macroWorld || typeof macroWorld.sampleMacro !== 'function') return this.spots;
    this.macroWorld = macroWorld;
    bindFishingMacroWorld(macroWorld);
    this.spots = FISHING_SPOTS;
    this.spotsById = FISHING_SPOTS_BY_ID;
    return this.spots;
  }

  bindDomainServices(services = {}) {
    if (!services || typeof services !== 'object') return this;
    if (typeof services.actorId === 'string' && services.actorId.trim()) {
      this._actorId = services.actorId.trim();
      this._hasExplicitActorId = true;
    } else if (!this._actorId) {
      this._actorId = 'player';
    }
    if (typeof services.fishingStationId === 'string' && services.fishingStationId.trim()) {
      this._fishingStationId = services.fishingStationId.trim();
    } else if (!this._fishingStationId) {
      this._fishingStationId = 'station_fishing_waterside';
    }
    if (!this._domainCmdSeq) this._domainCmdSeq = 1;
    if (services.inventoryService !== undefined) {
      this._inventoryService = services.inventoryService || null;
      if (this._inventoryService && typeof this._inventoryService.hasActor === 'function') {
        if (!this._inventoryService.hasActor(this._actorId)) {
          this._inventoryService.ensureActor(this._actorId, []);
        }
      }
    }
    if (services.productionService !== undefined) {
      this._productionService = services.productionService || null;
      if (this._productionService && typeof this._productionService.getStation === 'function') {
        if (!this._productionService.getStation(this._fishingStationId)) {
          this._productionService.registerStation(this._fishingStationId, { domain: 'farming' });
        }
      }
    }
    if (services.economyLedger !== undefined) {
      this._economyLedger = services.economyLedger || null;
    }
    if (services.worldId !== undefined) {
      this._worldId = isExactLifeId(services.worldId) ? services.worldId : null;
    }
    if (services.completionPort !== undefined) {
      this._completionPort = normalizeCompletionPort(services.completionPort);
    }
    return this;
  }

  getCompletionEvidence(sourceId) {
    if (!isExactLifeId(sourceId)) return null;
    return this._completionTracker.evidenceBySourceId.get(sourceId) ?? null;
  }

  getPendingCompletions() {
    return Object.freeze(this._completionTracker.pending.slice());
  }

  flushPendingCompletions() {
    return flushLifePendingCompletions(this._completionTracker, this._completionPort, this._worldId);
  }

  getCompletionGaps() {
    return Object.freeze(this._completionTracker.gaps.slice());
  }

  getLegacyProfessionBaseline() {
    if (!this._hasExplicitActorId || !isExactLifeId(this._actorId)) return null;
    return Object.freeze({
      actorId: this._actorId,
      professionId: 'fishing',
      xp: this.anglerXp,
      level: this.anglerLevel,
    });
  }

  bindWorldClock(worldClock) {
    this.unbindWorldClock();
    if (!worldClock || typeof worldClock.subscribe !== 'function') return this;
    const view = typeof worldClock.asReadonly === 'function' ? worldClock.asReadonly() : worldClock;
    this._worldClock = view;
    this.elapsedGameSeconds =
      typeof view.getTotalGameSeconds === 'function' ? view.getTotalGameSeconds() : 0;
    this._lastSyncedTotalGameSeconds = this.elapsedGameSeconds;
    if (typeof view.getCalendarDate === 'function') {
      const cal = view.getCalendarDate();
      if (cal?.season) {
        this.setEnvironmentContext({ ...this.envContext, seasonId: cal.season });
      }
    }
    this._unsubscribeWorldClock = view.subscribe({
      onTimeAdvanced: (interval) => this.onTimeInterval(interval),
    });
    return this;
  }

  unbindWorldClock() {
    if (typeof this._unsubscribeWorldClock === 'function') {
      this._unsubscribeWorldClock();
    }
    this._unsubscribeWorldClock = null;
    this._worldClock = null;
    return this;
  }

  onTimeInterval(interval) {
    if (!interval || typeof interval !== 'object') return null;
    const fromSec = Math.floor(Number(interval.fromSec));
    const toSec = Math.floor(Number(interval.toSec));
    if (!Number.isFinite(fromSec) || !Number.isFinite(toSec) || toSec <= fromSec) return null;
    if (
      interval.sequence !== undefined &&
      this._lastProcessedIntervalSeq === interval.sequence &&
      this._lastSyncedTotalGameSeconds === toSec
    ) {
      return null;
    }
    this._lastProcessedIntervalSeq = interval.sequence ?? null;
    this._lastSyncedTotalGameSeconds = toSec;
    this.elapsedGameSeconds = toSec;
    if (this._worldClock && typeof this._worldClock.getCalendarDate === 'function') {
      const cal = this._worldClock.getCalendarDate();
      if (cal?.season && cal.season !== this.envContext.seasonId) {
        this.setEnvironmentContext({ ...this.envContext, seasonId: cal.season });
      }
    }
    this.refreshGoldenFishShoals(this.envContext, toSec - fromSec, false);
    return this.getSnapshot();
  }

  _commitCaughtYieldToDomainServices(yieldedIngredients, bonusGoldGp = 0, options = {}) {
    const entries = Object.entries(yieldedIngredients || {})
      .map(([rawId, qty]) => ({
        itemId: normalizeCookingIngredientId(rawId) || rawId,
        quantity: Math.max(0, Math.floor(Number(qty) || 0)),
      }))
      .filter((it) => it.itemId && it.quantity > 0);

    const hasExplicitCmd = isExactLifeId(options?.commandId);
    const actorId = this._actorId || 'player';
    const stationId = this._fishingStationId || 'station_fishing_waterside';
    const hasLedger = Boolean(
      bonusGoldGp > 0 && this._economyLedger && typeof this._economyLedger.transact === 'function'
    );
    const hasItemService = Boolean(entries.length > 0 && (this._productionService || this._inventoryService));

    if (!hasItemService && !hasLedger) {
      return {
        ok: true,
        idempotentReplay: false,
        hasAuthoritativeReceipt: false,
        commandId: hasExplicitCmd ? options.commandId : null,
        domain: 'farming',
        produced: freezeProducedItemsList(entries),
      };
    }

    let ledgerSp = null;
    let txRes = null;
    let txCmdId = null;
    const rollbackLedger = () => {
      if (ledgerSp && this._economyLedger && typeof this._economyLedger.rollbackToSavepoint === 'function') {
        this._economyLedger.rollbackToSavepoint(ledgerSp);
      }
      ledgerSp = null;
    };
    const commitLedger = () => {
      if (ledgerSp && this._economyLedger && typeof this._economyLedger.commitSavepoint === 'function') {
        this._economyLedger.commitSavepoint(ledgerSp);
      }
      ledgerSp = null;
    };

    if (hasLedger) {
      if (!this._domainCmdSeq) this._domainCmdSeq = 1;
      txCmdId = hasExplicitCmd ? `${options.commandId}:gold` : `cmd_fish_treasure_gold_${this._domainCmdSeq++}`;
      if (typeof this._economyLedger.createSavepoint === 'function') {
        ledgerSp = this._economyLedger.createSavepoint({ deferPublish: true });
      }
      try {
        txRes = this._economyLedger.transact({
          commandId: txCmdId,
          actorId,
          kind: 'loot_pickup',
          deltaCp: Math.round(bonusGoldGp * 100),
          reason: 'Sunken fishing treasure gold',
          gameSeconds: this.elapsedGameSeconds || 0,
        });
      } catch {
        rollbackLedger();
        return { ok: false, code: 'LEDGER_FAILED', reason: 'ledger_failed' };
      }
      if (!txRes || txRes.ok !== true) {
        rollbackLedger();
        return {
          ok: false,
          code: txRes?.code || 'LEDGER_FAILED',
          reason: txRes?.reason || 'ledger_failed',
        };
      }
    }

    if (hasItemService) {
      if (!this._domainCmdSeq) this._domainCmdSeq = 1;
      const cmdId = hasExplicitCmd ? options.commandId : `cmd_fish_catch_${this._domainCmdSeq++}`;
      if (this._productionService && typeof this._productionService.commit === 'function') {
        let prodRes;
        try {
          prodRes = this._productionService.commit({
            commandId: cmdId,
            actorId,
            stationId,
            domain: 'farming',
            autoRegisterStation: true,
            consumed: [],
            produced: entries,
            elapsedGameSeconds: 0,
          });
        } catch {
          rollbackLedger();
          return { ok: false, code: 'CRAFT_FAILED', reason: 'commit_failed' };
        }
        if (!prodRes || prodRes.ok !== true) {
          rollbackLedger();
          return {
            ok: false,
            code: prodRes?.code || 'CRAFT_FAILED',
            reason: prodRes?.reason || 'commit_failed',
            receipt: prodRes ?? null,
          };
        }
        if (prodRes.idempotentReplay === true) {
          if (!txRes?.idempotentReplay) rollbackLedger();
          else commitLedger();
          return {
            ok: true,
            idempotentReplay: true,
            hasAuthoritativeReceipt: true,
            receipt: prodRes,
          };
        }
        if (!Array.isArray(prodRes.produced) || prodRes.produced.length === 0) {
          rollbackLedger();
          return {
            ok: false,
            code: 'CRAFT_FAILED',
            reason: 'missing_produced_receipt',
            receipt: prodRes,
          };
        }
        commitLedger();
        const stationDomain = this._productionService.getStation?.(stationId)?.domain || 'farming';
        const meta = extractCommitMeta(prodRes, 'production', {
          commandId: cmdId,
          stationId,
          actorId,
          domain: stationDomain,
        });
        return {
          ok: true,
          idempotentReplay: false,
          hasAuthoritativeReceipt: true,
          ...meta,
          produced: freezeProducedItemsList(prodRes.produced),
          receipt: prodRes,
        };
      }
      if (this._inventoryService && typeof this._inventoryService.addItems === 'function') {
        let addRes;
        try {
          addRes = this._inventoryService.addItems(actorId, entries, hasExplicitCmd ? { commandId: cmdId } : {});
        } catch {
          rollbackLedger();
          return { ok: false, code: 'CRAFT_FAILED', reason: 'commit_failed' };
        }
        if (!addRes || addRes.ok !== true) {
          rollbackLedger();
          return {
            ok: false,
            code: addRes?.code || 'INVENTORY_FULL',
            reason: addRes?.reason || 'inventory_full',
            receipt: addRes ?? null,
          };
        }
        if (addRes.idempotentReplay === true) {
          if (!txRes?.idempotentReplay) rollbackLedger();
          else commitLedger();
          return {
            ok: true,
            idempotentReplay: true,
            hasAuthoritativeReceipt: true,
            receipt: addRes,
          };
        }
        commitLedger();
        const meta = extractCommitMeta(addRes, 'inventory', {
          commandId: cmdId,
          actorId,
          domain: 'farming',
        });
        return {
          ok: true,
          idempotentReplay: false,
          hasAuthoritativeReceipt: true,
          ...meta,
          produced: freezeProducedItemsList(addRes.addedEntries || entries),
          receipt: addRes,
        };
      }
    }

    commitLedger();
    return {
      ok: true,
      idempotentReplay: Boolean(txRes?.idempotentReplay),
      hasAuthoritativeReceipt: false,
      commandId: txCmdId,
      domain: 'farming',
      produced: Object.freeze([]),
    };
  }

  dispose() {
    this.unbindWorldClock();
    this._onCatchCallbacks.length = 0;
    this._completionPort = null;
    this._worldId = null;
    resetLifeCompletionTracker(this._completionTracker);
    this.resetToIdle();
  }

  onCatch(cb) {
    if (typeof cb === 'function') this._onCatchCallbacks.push(cb);
    return this;
  }

  setSharedInventory(invObj) {
    this.sharedInventory = invObj;
  }

  setEnvironmentContext(envContext = {}) {
    const seasonId = normalizeSeasonId(envContext.seasonId || envContext.season || this.envContext.seasonId);
    const weatherId = normalizeWeatherId(
      envContext.weatherId || envContext.weather || this.envContext.weatherId || this.envContext.weather
    );
    const timeOfDay = envContext.timeOfDay || this.envContext.timeOfDay || 'day';
    const isDungeonLabyrinth =
      envContext.isDungeonLabyrinth !== undefined
        ? Boolean(envContext.isDungeonLabyrinth)
        : Boolean(envContext.inDungeon ?? this.envContext.isDungeonLabyrinth);

    this.envContext = {
      seasonId,
      weatherId,
      weather: weatherId,
      timeOfDay,
      isDungeonLabyrinth,
    };
    return this.envContext;
  }

  /**
   * Manually or event-driven activates a 【黄金跃水鱼潮】(Golden Fish Shoal Frenzy) at a fishing spot.
   * Effects: Bite wait halved (0.5x), Crown Size probability doubled (2.0x),
   * and 25% chance of Double-Fish Catch or Sunken Map/Seed/Rune Chest!
   */
  triggerGoldenFishShoal(spotId, durationSec = 180, overrides = {}) {
    const spot = this.spotsById?.[spotId] || FISHING_SPOTS_BY_ID[spotId];
    if (!spot) return { ok: false, reason: 'unknown_spot' };

    const shoalEntry = {
      spotId: spot.id,
      spotName: spot.name,
      active: true,
      remainingSec: Math.max(15, Number(durationSec) || 180),
      biteWaitMultiplier: overrides.biteWaitMultiplier ?? 0.5,
      crownChanceMultiplier: overrides.crownChanceMultiplier ?? 2.0,
      doubleOrTreasureChance: overrides.doubleOrTreasureChance ?? 0.25,
      seasonId: normalizeSeasonId(overrides.seasonId || this.envContext.seasonId),
      weatherId: normalizeWeatherId(overrides.weatherId || this.envContext.weatherId),
      bannerZh: '【黄金跃水鱼潮】金鳞跃水！咬钩时间减半、金冠率翻倍、25% 概率一竿双鱼或钓起秘宝！',
    };

    this.activeFishShoalState.shoalsBySpotId[spot.id] = shoalEntry;
    this._rebuildActiveShoalSpotIds();
    return { ok: true, shoal: shoalEntry };
  }

  clearGoldenFishShoal(spotId) {
    if (spotId && this.activeFishShoalState.shoalsBySpotId[spotId]) {
      delete this.activeFishShoalState.shoalsBySpotId[spotId];
      this._rebuildActiveShoalSpotIds();
    }
    return this.activeFishShoalState;
  }

  isGoldenShoalActive(spotId) {
    if (!spotId) return false;
    const entry = this.activeFishShoalState?.shoalsBySpotId?.[spotId];
    return Boolean(entry && entry.active && entry.remainingSec > 0);
  }

  getGoldenShoalInfo(spotId) {
    if (!this.isGoldenShoalActive(spotId)) return null;
    return this.activeFishShoalState.shoalsBySpotId[spotId];
  }

  _rebuildActiveShoalSpotIds() {
    const activeIds = [];
    for (const [sid, entry] of Object.entries(this.activeFishShoalState.shoalsBySpotId)) {
      if (entry && entry.active && entry.remainingSec > 0) {
        activeIds.push(sid);
      } else {
        delete this.activeFishShoalState.shoalsBySpotId[sid];
      }
    }
    this.activeFishShoalState.activeSpotIds = activeIds;
  }

  /**
   * Periodically refreshes / rotates Golden Fish Shoal hotspots across spots based on time, season & weather.
   */
  refreshGoldenFishShoals(envContext = {}, elapsedSec = 0, forceRotate = false) {
    this.setEnvironmentContext(envContext);
    const st = this.activeFishShoalState;
    const dtSinceLast = elapsedSec - (st.lastRefreshTimeSec || 0);

    // Tick down existing shoals if elapsed time moved forward
    if (dtSinceLast > 0 && st.lastRefreshTimeSec >= 0 && !forceRotate) {
      for (const entry of Object.values(st.shoalsBySpotId)) {
        entry.remainingSec = Math.max(0, entry.remainingSec - dtSinceLast);
        if (entry.remainingSec <= 0) entry.active = false;
      }
      this._rebuildActiveShoalSpotIds();
    }

    if (!forceRotate && st.activeSpotIds.length >= 2 && dtSinceLast < st.refreshIntervalSec) {
      return st;
    }

    st.lastRefreshTimeSec = elapsedSec;
    st.seasonId = this.envContext.seasonId;
    st.weatherId = this.envContext.weatherId;

    // Storm / Rain / Snow weather spawns extra active shoals (3~4 spots instead of 2~3)
    const isRichWeather =
      st.weatherId === 'rain' || st.weatherId === 'storm' || st.weatherId === 'snow';
    const desiredCount = isRichWeather ? 4 : 3;

    const candidates = (this.spots || FISHING_SPOTS).slice();
    // Deterministic Fisher-Yates shuffle using internal RNG
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(this._rng() * (i + 1));
      const tmp = candidates[i];
      candidates[i] = candidates[j];
      candidates[j] = tmp;
    }

    // Prioritize seasonal iconic docks (e.g., Frostridge ice hole in winter, Mist-Willow in summer storm, Mill Arch in spring)
    candidates.sort((a, b) => {
      const scoreSpot = (sp) => {
        if (st.seasonId === 'winter' && sp.id === 'spot_frostridge_ice_hole') return 10;
        if (st.seasonId === 'summer' && st.weatherId === 'storm' && sp.id === 'spot_mist_willow_boardwalk') return 10;
        if (st.seasonId === 'spring' && sp.id === 'spot_mill_arch_pool') return 8;
        if (st.seasonId === 'autumn' && sp.id === 'spot_goldensheaf_reed_bend') return 8;
        return 0;
      };
      return scoreSpot(b) - scoreSpot(a);
    });

    for (let i = 0; i < candidates.length && st.activeSpotIds.length < desiredCount; i++) {
      const sp = candidates[i];
      if (!this.isGoldenShoalActive(sp.id)) {
        this.triggerGoldenFishShoal(sp.id, isRichWeather ? 210 : 160, {
          seasonId: st.seasonId,
          weatherId: st.weatherId,
        });
      }
    }
    return this.activeFishShoalState;
  }

  addBaitOrTackle(itemId, count = 1) {
    if (!FISHING_BAITS_AND_TACKLE[itemId]) return false;
    const def = FISHING_BAITS_AND_TACKLE[itemId];
    if (def.consumable) {
      this.baitsAndTackle[itemId] = Math.max(0, (this.baitsAndTackle[itemId] || 0) + count);
    } else {
      this.baitsAndTackle[itemId] = Math.max(1, (this.baitsAndTackle[itemId] || 0) + count);
      if (!this.activeTackleId) this.activeTackleId = itemId;
    }
    return true;
  }

  equipBait(baitId) {
    const def = FISHING_BAITS_AND_TACKLE[baitId];
    if (!def) return { ok: false, reason: 'unknown_bait' };
    if ((this.baitsAndTackle[baitId] || 0) <= 0) return { ok: false, reason: 'out_of_bait' };
    if (def.slotType === 'tackle') {
      this.activeTackleId = baitId;
    } else {
      this.activeBaitId = baitId;
    }
    return { ok: true, activeBaitId: this.activeBaitId, activeTackleId: this.activeTackleId };
  }

  equipTackle(tackleId) {
    if (tackleId === null) {
      this.activeTackleId = null;
      return { ok: true, activeTackleId: null };
    }
    const def = FISHING_BAITS_AND_TACKLE[tackleId];
    if (!def || def.slotType !== 'tackle') return { ok: false, reason: 'unknown_tackle' };
    if ((this.baitsAndTackle[tackleId] || 0) <= 0) return { ok: false, reason: 'tackle_not_owned' };
    this.activeTackleId = tackleId;
    return { ok: true, activeTackleId: this.activeTackleId };
  }

  findNearestSpot(playerPos, maxDistanceM = 6.0) {
    if (!playerPos) return null;
    ensureFishingSpotsCalibrated(this.macroWorld, this._seedBase);
    let best = null;
    let bestDist = maxDistanceM;
    for (const spot of this.spots || FISHING_SPOTS) {
      const d = Math.hypot((playerPos.x || 0) - spot.x, (playerPos.z || 0) - spot.z);
      if (d <= bestDist) {
        bestDist = d;
        best = spot;
      }
    }
    return best ? { spot: best, distanceM: round1(bestDist) } : null;
  }

  /**
   * Computes dynamic normalized weights for a spot's fish pool factoring in:
   * - Spot base species weight
   * - V11 Four-Season affinity ({ seasonId: 'spring' | 'summer' | 'autumn' | 'winter' })
   * - Weather affinity ({ weatherId / weather: 'clear' | 'rain' | 'fog' | 'snow' | 'storm' })
   * - Time-of-day affinity ({ timeOfDay: 'dawn' | 'day' | 'dusk' | 'night' })
   * - Dungeon Labyrinth underground river flag ({ isDungeonLabyrinth: boolean })
   * - Ice-Fishing synergy (winter / snow / glacial_ice_hole)
   * - Golden Fish Shoal rarity boost & Equipped Bait / Tackle multipliers
   */
  computeSpotPoolWeights(
    spotId,
    envContext = {},
    baitId = this.activeBaitId,
    tackleId = this.activeTackleId
  ) {
    const spot = this.spotsById?.[spotId] || FISHING_SPOTS_BY_ID[spotId] || (this.spots || FISHING_SPOTS)[0];
    if (!spot) return [];

    const hasExplicitSeason = Boolean(envContext.seasonId || envContext.season);
    const seasonId = normalizeSeasonId(
      envContext.seasonId || envContext.season || this.envContext.seasonId || 'spring'
    );
    const weather = normalizeWeatherId(
      envContext.weatherId ||
        envContext.weather ||
        this.envContext.weatherId ||
        this.envContext.weather ||
        'clear'
    );
    const timeOfDay = envContext.timeOfDay || this.envContext.timeOfDay || 'day';
    const isDungeonLabyrinth = Boolean(
      envContext.isDungeonLabyrinth ?? envContext.inDungeon ?? this.envContext.isDungeonLabyrinth
    );
    const isIceFishingEnv =
      seasonId === 'winter' || weather === 'snow' || spot.waterType === 'glacial_ice_hole';
    const shoalActive = this.isGoldenShoalActive(spot.id);

    const bait = FISHING_BAITS_AND_TACKLE[baitId] || FISHING_BAITS_AND_TACKLE.bait_earthworm;
    const tackle = tackleId ? FISHING_BAITS_AND_TACKLE[tackleId] : null;

    // Build candidate pool: start from spot.fishWeights, and if inside a procedural Dungeon Labyrinth,
    // dynamically inject the 4 labyrinth underground river species so any dungeon stream can yield them!
    const rawPoolMap = new Map();
    for (const entry of spot.fishWeights) {
      rawPoolMap.set(entry.fishId, entry.weight);
    }
    if (isDungeonLabyrinth) {
      const dungeonInjectDefaults = [
        ['fish_aincrad_ghostlight_blind_dragonfish', 26],
        ['fish_abyssal_gold_gulper_angler', 22],
        ['fish_mithril_scale_swordfish', 20],
        ['fish_lava_firescale_dragon_carp', 8.5],
      ];
      for (const [dfId, baseW] of dungeonInjectDefaults) {
        rawPoolMap.set(dfId, Math.max(rawPoolMap.get(dfId) || 0, baseW));
      }
    }

    const entries = [];
    let totalWeight = 0;

    for (const [fishId, baseWeight] of rawPoolMap.entries()) {
      const fish = FISH_BY_ID[fishId];
      if (!fish) continue;
      let w = baseWeight;

      // 1. Dungeon Labyrinth underground river linkage
      if (fish.isDungeonLabyrinthFish) {
        if (isDungeonLabyrinth) {
          w *= 3.4;
        } else if (spot.biome === 'myconid_sinkhole' || spot.biome === 'obsidian_fumarole_rift') {
          w *= 0.65;
        } else {
          w *= 0.12;
        }
      } else if (isDungeonLabyrinth) {
        // Surface-only common fish recede slightly inside deep labyrinth dark rivers
        if (fish.rarity === 'common') w *= 0.55;
      }

      // 2. Four-Season linkage (Spring / Summer / Autumn / Winter)
      const prefSeasons = fish.preferredSeasons || ['any'];
      if (!prefSeasons.includes('any')) {
        if (prefSeasons.includes(seasonId)) {
          if (fish.seasonalExclusive) {
            w *= fish.rarity === 'legendary' || fish.rarity === 'epic' ? 3.5 : 2.6;
          } else {
            w *= 1.35;
          }
        } else if (fish.seasonalExclusive) {
          // Allow snow/glacial ice hole to still lure winter ice-fish even if season wasn't explicitly winter
          if (fish.iceFishingBonus && isIceFishingEnv && !hasExplicitSeason) {
            w *= 1.8;
          } else {
            w *= 0.08;
          }
        } else {
          w *= hasExplicitSeason ? 0.52 : 0.85;
        }
      }

      // 3. Time-of-day strong linkage
      if (fish.preferredTime.includes(timeOfDay)) {
        w *= fish.rarity === 'legendary' || fish.rarity === 'epic' ? 1.85 : 1.35;
      } else {
        w *= fish.rarity === 'legendary' ? 0.25 : fish.rarity === 'epic' ? 0.45 : 0.72;
      }

      // 4. Weather & Storm/Snow Specialty linkage
      if (fish.weatherStrictStormRain) {
        // Thunderclap Violet-Volt Eel King: ONLY high probability during rain / thunderstorm!
        if (weather === 'storm') {
          w *= 4.6;
        } else if (weather === 'rain') {
          w *= 2.8;
        } else {
          w *= 0.03;
        }
      } else if (fish.weatherStrictSnowWinter) {
        // Frostcrown Crystal Taimen King: snow / winter ice-fishing legend!
        if (weather === 'snow' && seasonId === 'winter') {
          w *= 4.8;
        } else if (weather === 'snow' || (seasonId === 'winter' && isIceFishingEnv)) {
          w *= 2.9;
        } else {
          w *= 0.04;
        }
      } else if (fish.preferredWeather.includes('any') || fish.preferredWeather.includes(weather)) {
        const isSpecialWeather =
          weather === 'rain' || weather === 'fog' || weather === 'snow' || weather === 'storm';
        w *= isSpecialWeather && !fish.preferredWeather.includes('any') ? 1.85 : 1.25;
      } else {
        w *= fish.rarity === 'legendary' ? 0.32 : 0.62;
      }

      // 5. Ice-fishing bonus synergy
      if (fish.iceFishingBonus && isIceFishingEnv) {
        w *= 1.65;
      }

      // 6. Golden Fish Shoal hotspot boosts Rare / Epic / Legendary / Treasure weights
      if (shoalActive && fish.rarity !== 'common') {
        const shoalRarityBoost =
          fish.rarity === 'legendary' ? 1.85 : fish.rarity === 'epic' ? 1.65 : 1.4;
        w *= shoalRarityBoost;
      }

      // 7. Bait rarity & affinity tag bonus
      if (bait) {
        w *= bait.rarityMultipliers?.[fish.rarity] ?? 1.0;
        const matchingTags = fish.baitAffinityTags.filter((t) => bait.preferredTags.includes(t)).length;
        if (matchingTags > 0) w *= 1.0 + matchingTags * 0.28;
      }

      // 8. Tackle upgrade rarity & affinity tag bonus
      if (tackle) {
        w *= tackle.rarityMultipliers?.[fish.rarity] ?? 1.0;
        const matchingTackleTags = fish.baitAffinityTags.filter((t) =>
          tackle.preferredTags.includes(t)
        ).length;
        if (matchingTackleTags > 0) w *= 1.0 + matchingTackleTags * 0.25;
      }

      w = Math.max(0.02, w);
      totalWeight += w;
      entries.push({
        fish,
        weight: w,
        probability: 0,
        matchedSeason: prefSeasons.includes('any') || prefSeasons.includes(seasonId),
        matchedWeather: fish.preferredWeather.includes('any') || fish.preferredWeather.includes(weather),
      });
    }

    if (totalWeight > 0) {
      for (const item of entries) {
        item.probability = item.weight / totalWeight;
      }
    }
    return entries;
  }

  _rollFishFromSpot(spotId, envContext, baitId, tackleId) {
    const weighted = this.computeSpotPoolWeights(spotId, envContext, baitId, tackleId);
    if (weighted.length === 0) return FISH_ENCYCLOPEDIA[0];
    let r = this._rng();
    for (const item of weighted) {
      r -= item.probability;
      if (r <= 0) return item.fish;
    }
    return weighted[weighted.length - 1].fish;
  }

  /**
   * Starts a fishing cast at a designated spot (IDLE / CAUGHT / ESCAPED -> CASTING).
   */
  startCast(params = {}) {
    const cmdCheck = readOptionalLifeCommandId(params);
    if (!cmdCheck.ok) {
      return { ok: false, reason: 'invalid_command', messageZh: '无效的垂钓命令编号。' };
    }
    let spot = params.spotId ? this.spotsById?.[params.spotId] || FISHING_SPOTS_BY_ID[params.spotId] : null;
    if (!spot && params.playerPos) {
      const near = this.findNearestSpot(params.playerPos, params.maxDistanceM ?? 8.0);
      spot = near?.spot || null;
    }
    if (!spot) spot = (this.spots || FISHING_SPOTS)[0];

    let chosenBaitId = params.baitId || this.activeBaitId || 'bait_earthworm';
    let chosenTackleId = params.tackleId !== undefined ? params.tackleId : this.activeTackleId;

    const chosenDef = FISHING_BAITS_AND_TACKLE[chosenBaitId];
    if (chosenDef && chosenDef.slotType === 'tackle') {
      chosenTackleId = chosenBaitId;
      chosenBaitId = this.activeBaitId || 'bait_earthworm';
    }

    const baitDef = FISHING_BAITS_AND_TACKLE[chosenBaitId] || FISHING_BAITS_AND_TACKLE.bait_earthworm;
    if (baitDef.consumable) {
      if ((this.baitsAndTackle[baitDef.id] || 0) <= 0) {
        if ((this.baitsAndTackle.bait_earthworm || 0) > 0) {
          chosenBaitId = 'bait_earthworm';
        } else {
          return { ok: false, reason: 'out_of_bait', messageZh: '鱼饵袋已空，请补充蚯蚓或拟饵。' };
        }
      }
      this.baitsAndTackle[chosenBaitId] -= 1;
    }

    if (chosenTackleId && (this.baitsAndTackle[chosenTackleId] || 0) <= 0) {
      chosenTackleId = null;
    }

    this.activeBaitId = chosenBaitId;
    if (chosenTackleId) this.activeTackleId = chosenTackleId;

    this.currentSpotId = spot.id;
    if (params.envContext) {
      this.setEnvironmentContext(params.envContext);
    }

    const shoalInfo = params.forceGoldenShoal
      ? this.triggerGoldenFishShoal(spot.id, 180).shoal
      : this.getGoldenShoalInfo(spot.id);
    const goldenShoalActive = Boolean(shoalInfo);

    const targetFish = params.forcedFishId
      ? FISH_BY_ID[params.forcedFishId] ||
        this._rollFishFromSpot(spot.id, this.envContext, chosenBaitId, chosenTackleId)
      : this._rollFishFromSpot(spot.id, this.envContext, chosenBaitId, chosenTackleId);

    const activeBait = FISHING_BAITS_AND_TACKLE[chosenBaitId];
    const activeTackle = chosenTackleId ? FISHING_BAITS_AND_TACKLE[chosenTackleId] : null;
    const speedMult =
      (activeBait?.biteSpeedMultiplier || 1.0) *
      (activeTackle?.biteSpeedMultiplier ? 0.88 + activeTackle.biteSpeedMultiplier * 0.12 : 1.0);

    // Base wait 1.5s ~ 3.8s; halved (0.75s ~ 1.9s) when Golden Fish Shoal Frenzy is active!
    const baseWait = clamp(lerp(1.5, 3.8, this._rng()) / clamp(speedMult, 0.85, 1.35), 1.5, 3.8);
    const biteWaitDurationSec = goldenShoalActive
      ? clamp(baseWait * (shoalInfo?.biteWaitMultiplier ?? 0.5), 0.75, 1.9)
      : baseWait;

    const [minNib, maxNib] = targetFish.fakeNibbleRange || [0, 0];
    let fakeNibbleCount = minNib + Math.floor(this._rng() * (maxNib - minNib + 1));
    if (chosenBaitId === 'bait_glow_spore' && fakeNibbleCount > 0) {
      fakeNibbleCount = Math.max(0, fakeNibbleCount - 1);
    }
    const fakeNibbleTimestamps = [];
    for (let i = 1; i <= fakeNibbleCount; i++) {
      fakeNibbleTimestamps.push((biteWaitDurationSec * i) / (fakeNibbleCount + 1.25));
    }

    const isIceFishing =
      this.envContext.seasonId === 'winter' ||
      this.envContext.weatherId === 'snow' ||
      spot.waterType === 'glacial_ice_hole';

    this.totalCasts += 1;
    this.perfectComboMultiplier = 1.0;
    this.state = FISHING_STATES.CASTING;
    this.lastResult = null;
    this.session = {
      commandId: cmdCheck.commandId,
      spotId: spot.id,
      spotName: spot.name,
      baitId: chosenBaitId,
      tackleId: chosenTackleId,
      targetFish,
      goldenShoalActive,
      shoalInfo: shoalInfo ? { ...shoalInfo } : null,
      shoalBonusRollOverride: params.shoalBonusRollOverride ?? null,
      isIceFishing,
      envSnapshot: { ...this.envContext },
      castDurationSec: 0.45,
      castElapsedSec: 0,
      biteWaitDurationSec,
      waitElapsedSec: 0,
      fakeNibbleTimestamps,
      fakeNibblesTriggered: 0,
      fakeNibbleActive: false,
      fakeNibbleTimerSec: 0,
      biteSplashActive: false,
      biteWindowRemainingSec: 0,
      biteWindowMaxSec: 1.4 + (activeTackle ? 0.25 : 0) + (goldenShoalActive ? 0.2 : 0),
      // Minigame fields (initialized upon hookFish)
      reelingInput: false,
      barPos: 28,
      barVelocity: 0,
      barWidth: clamp(
        24 +
          (activeBait?.barWidthBonus || 0) +
          (activeTackle?.barWidthBonus || 0) +
          (this.anglerLevel - 1) * 0.8,
        18,
        42
      ),
      fishPos: 32,
      fishVelocity: 0,
      fishTargetPos: 55,
      fishDecisionTimerSec: 0.4,
      fishBurstActive: false,
      fishBurstTimerSec: 0,
      captureProgress: 26,
      lineTension: 12,
      elapsedMinigameSec: 0,
      // V11 Perfect Control Combo fields (> 1.8s continuous green-zone lock -> COMBO x2)
      perfectHoldSec: 0,
      outsideGraceSec: 0,
      perfectComboActive: false,
      perfectComboMultiplier: 1.0,
      perfectComboAchieved: false,
      maxPerfectComboMultiplier: 1.0,
      perfectComboBannerZh: '',
    };

    return {
      ok: true,
      state: this.state,
      spot,
      baitId: chosenBaitId,
      tackleId: chosenTackleId,
      goldenShoalActive,
      isIceFishing,
      biteWaitDurationSec: round1(biteWaitDurationSec),
      fakeNibbleCount,
    };
  }

  setReeling(isReeling) {
    if (this.session) {
      this.session.reelingInput = Boolean(isReeling);
    }
  }

  /**
   * Player pulls rod to set the hook during WAITING_BITE.
   */
  hookFish() {
    if (this.state !== FISHING_STATES.WAITING_BITE || !this.session) {
      return { ok: false, state: this.state, reason: 'not_waiting_bite' };
    }
    if (!this.session.biteSplashActive) {
      const reason = this.session.fakeNibbleActive ? 'early_pull_on_fake_nibble' : 'pulled_before_bite';
      return this._finishEscaped(
        reason,
        this.session.fakeNibbleActive
          ? '提竿过早！那是狡猾大鱼的假啄试探，鱼儿受惊游走了。'
          : '浮漂尚未沉水，提竿过早惊散了水下鱼影。'
      );
    }

    this.state = FISHING_STATES.HOOKED_MINIGAME;
    this.session.biteSplashActive = false;
    this.session.captureProgress = 28;
    this.session.lineTension = 15;
    this.session.barPos = 30;
    this.session.fishPos = 34;
    this.session.perfectHoldSec = 0;
    this.session.perfectComboActive = false;
    this.session.perfectComboMultiplier = 1.0;
    this.perfectComboMultiplier = 1.0;
    return {
      ok: true,
      state: this.state,
      fishRarity: this.session.targetFish.rarity,
      goldenShoalActive: this.session.goldenShoalActive,
      messageZh: '溅起大水花——成功刺鱼咬钩！连续将游鱼稳锁在翡翠框内超过 1.8 秒可触发 [完美控竿 COMBO x2]！',
    };
  }

  /**
   * Caring fast-paced option: "熟练钓手快速检定起竿" (Quick Skill-Check Reel-In Button).
   */
  attemptQuickReelCheck(anglerStats = {}) {
    const cmdCheck = readOptionalLifeCommandId(anglerStats);
    if (!cmdCheck.ok) {
      return { ok: false, reason: 'invalid_command', messageZh: '无效的垂钓命令编号。' };
    }
    if (!this.session) {
      return { ok: false, reason: 'no_active_session' };
    }
    const inSplashWindow =
      this.state === FISHING_STATES.WAITING_BITE && this.session.biteSplashActive;
    const inMinigame = this.state === FISHING_STATES.HOOKED_MINIGAME;

    if (!inSplashWindow && !inMinigame) {
      return {
        ok: false,
        reason: 'invalid_state_for_quick_reel',
        messageZh: '需在咬钩溅起水花或收线博弈阶段才能发动快速检定起竿！',
      };
    }

    const fish = this.session.targetFish;
    const bait = FISHING_BAITS_AND_TACKLE[this.session.baitId];
    const tackle = this.session.tackleId ? FISHING_BAITS_AND_TACKLE[this.session.tackleId] : null;

    const d20 =
      typeof anglerStats.forcedD20 === 'number'
        ? clamp(Math.floor(anglerStats.forcedD20), 1, 20)
        : 1 + Math.floor(this._rng() * 20);
    const survivalMod = Number(anglerStats.survivalMod ?? anglerStats.wisdomMod ?? 2);
    const profBonus = Number(anglerStats.proficiencyBonus ?? 2);
    const gearBonus = (bait?.quickCheckBonus || 0) + (tackle?.quickCheckBonus || 0);
    const rankBonus = Math.floor((this.anglerLevel - 1) * 0.5);
    const progressBonus = inMinigame ? Math.floor((this.session.captureProgress || 0) / 30) : 0;

    const totalRoll = d20 + survivalMod + profBonus + gearBonus + rankBonus + progressBonus;
    const dc = fish.quickCheckDC || 12;

    if (d20 === 20 || totalRoll >= dc) {
      const catchRes = this._finishCaught({
        viaQuickCheck: true,
        rollBreakdown: { d20, totalRoll, dc },
        commandId: cmdCheck.commandId ?? this.session?.commandId ?? null,
      });
      return {
        ok: true,
        checkPassed: true,
        d20,
        totalRoll,
        dc,
        ...catchRes,
      };
    }

    if (inMinigame && d20 > 1 && this.session.lineTension + 32 < 100) {
      this.session.lineTension = Math.min(96, this.session.lineTension + 32);
      this.session.captureProgress = Math.max(8, this.session.captureProgress - 14);
      return {
        ok: true,
        checkPassed: false,
        state: this.state,
        d20,
        totalRoll,
        dc,
        lineTension: round1(this.session.lineTension),
        messageZh: `快速起竿检定未通过（掷骰 ${totalRoll} < DC ${dc}），鱼线张力骤增，请继续手动控线！`,
      };
    }

    return {
      ok: true,
      checkPassed: false,
      d20,
      totalRoll,
      dc,
      ...this._finishEscaped('quick_check_failed', `快速起竿检定失手（掷骰 ${totalRoll} < DC ${dc}），大鱼挣脱了鱼钩！`),
    };
  }

  /**
   * Real-time frame tick driving:
   * IDLE -> CASTING -> WAITING_BITE -> HOOKED_MINIGAME -> CAUGHT / ESCAPED
   */
  update(dtSec, inputState = {}) {
    let remaining = clamp(Number(dtSec) || 0, 0, 10.0);
    if (!this.session || remaining <= 0) return this.getSnapshot();
    let firstStep = true;
    while (
      remaining > 1e-6 &&
      this.session &&
      this.state !== FISHING_STATES.CAUGHT &&
      this.state !== FISHING_STATES.ESCAPED
    ) {
      const stepDt = Math.min(remaining, 0.05);
      remaining -= stepDt;
      const stepInput = firstStep ? inputState : { ...inputState, hookPressed: false };
      firstStep = false;
      this._updateSingleStep(stepDt, stepInput);
    }
    return this.getSnapshot();
  }

  _updateSingleStep(dt, inputState = {}) {
    if (typeof inputState.reeling === 'boolean') {
      this.session.reelingInput = inputState.reeling;
    }
    if (inputState.envContext) {
      this.setEnvironmentContext(inputState.envContext);
    }

    if (this.state === FISHING_STATES.CASTING) {
      this.session.castElapsedSec += dt;
      if (this.session.castElapsedSec >= this.session.castDurationSec) {
        this.state = FISHING_STATES.WAITING_BITE;
      }
      return this.getSnapshot();
    }

    if (this.state === FISHING_STATES.WAITING_BITE) {
      const s = this.session;
      if (!s.biteSplashActive) {
        s.waitElapsedSec += dt;

        if (
          s.fakeNibblesTriggered < s.fakeNibbleTimestamps.length &&
          s.waitElapsedSec >= s.fakeNibbleTimestamps[s.fakeNibblesTriggered]
        ) {
          s.fakeNibblesTriggered += 1;
          s.fakeNibbleActive = true;
          s.fakeNibbleTimerSec = 0.28;
        }
        if (s.fakeNibbleActive) {
          s.fakeNibbleTimerSec -= dt;
          if (s.fakeNibbleTimerSec <= 0) s.fakeNibbleActive = false;
        }

        if (s.waitElapsedSec >= s.biteWaitDurationSec) {
          s.fakeNibbleActive = false;
          s.biteSplashActive = true;
          s.biteWindowRemainingSec = s.biteWindowMaxSec;
          if (inputState.autoHookOnBite || inputState.hookPressed) {
            this.hookFish();
          }
        } else if (inputState.hookPressed) {
          this.hookFish();
        }
      } else {
        if (inputState.hookPressed || inputState.autoHookOnBite) {
          this.hookFish();
          return this.getSnapshot();
        }
        s.biteWindowRemainingSec -= dt;
        if (s.biteWindowRemainingSec <= 0) {
          this._finishEscaped('missed_bite_window', '错过了水花咬钩时机，鱼儿叼走鱼饵溜之大吉。');
        }
      }
      return this.getSnapshot();
    }

    if (this.state === FISHING_STATES.HOOKED_MINIGAME) {
      this._stepHookedMinigame(dt, inputState);
    }

    return this.getSnapshot();
  }

  _stepHookedMinigame(dt) {
    const s = this.session;
    const fish = s.targetFish;
    const bait = FISHING_BAITS_AND_TACKLE[s.baitId];
    const tackle = s.tackleId ? FISHING_BAITS_AND_TACKLE[s.tackleId] : null;

    s.elapsedMinigameSec += dt;

    // 1. Update Fish AI movement & burst thrashing along 0..100 track
    s.fishDecisionTimerSec -= dt;
    if (s.fishDecisionTimerSec <= 0) {
      const diff = fish.baseDifficulty;
      const pattern = fish.strugglePattern;
      if (pattern === 'darting') {
        s.fishTargetPos = clamp(10 + this._rng() * 82, 6, 94);
        s.fishDecisionTimerSec = lerp(0.45, 0.95, this._rng());
      } else if (pattern === 'heavy_sinker') {
        s.fishTargetPos = clamp(6 + this._rng() * 58, 5, 86);
        s.fishDecisionTimerSec = lerp(0.7, 1.3, this._rng());
      } else if (pattern === 'erratic_leap') {
        s.fishTargetPos =
          this._rng() < 0.5
            ? clamp(62 + this._rng() * 32, 55, 95)
            : clamp(8 + this._rng() * 32, 6, 45);
        s.fishDecisionTimerSec = lerp(0.42, 0.88, this._rng());
      } else if (pattern === 'abyssal_king') {
        s.fishTargetPos = clamp(5 + this._rng() * 90, 5, 95);
        s.fishDecisionTimerSec = lerp(0.35, 0.78, this._rng());
      } else {
        s.fishTargetPos = clamp(s.fishPos + (this._rng() - 0.5) * 46, 10, 90);
        s.fishDecisionTimerSec = lerp(0.8, 1.45, this._rng());
      }

      if (!s.fishBurstActive && diff >= 0.42 && this._rng() < diff * 0.45) {
        s.fishBurstActive = true;
        s.fishBurstTimerSec = lerp(0.55, 1.15, diff);
      }
    }

    if (s.fishBurstActive) {
      s.fishBurstTimerSec -= dt;
      if (s.fishBurstTimerSec <= 0) s.fishBurstActive = false;
    }

    const fishSpeedScale = (26 + fish.baseDifficulty * 62) * (s.fishBurstActive ? 1.28 : 1.0);
    const toTarget = s.fishTargetPos - s.fishPos;
    const desiredVel = clamp(toTarget * 2.6, -fishSpeedScale, fishSpeedScale);
    s.fishVelocity = lerp(s.fishVelocity, desiredVel, clamp(dt * 6.5, 0, 1));
    s.fishPos = clamp(s.fishPos + s.fishVelocity * dt, 4, 96);

    // 2. Update Player Emerald Capture Zone (barPos 0..100)
    const accelMult = tackle?.barAccelMultiplier || 1.0;
    const reelAccel = (s.reelingInput ? 165 : -145) * accelMult;
    s.barVelocity = clamp((s.barVelocity + reelAccel * dt) * Math.pow(0.88, dt * 60), -115, 115);
    s.barPos += s.barVelocity * dt;

    const halfBar = s.barWidth * 0.5;
    if (s.barPos < halfBar) {
      s.barPos = halfBar;
      s.barVelocity = Math.max(0, -s.barVelocity * 0.25);
    } else if (s.barPos > 100 - halfBar) {
      s.barPos = 100 - halfBar;
      s.barVelocity = Math.min(0, -s.barVelocity * 0.25);
    }

    // 3. Evaluate Capture Zone Overlap, V11 Perfect Control Combo (> 1.8s -> COMBO x2) & Tension
    const dist = Math.abs(s.fishPos - s.barPos);
    const inCaptureZone = dist <= halfBar;
    const tensionCoolMult = 1.0 + (bait?.tensionDecayBonus || 0) + (tackle?.tensionDecayBonus || 0);

    if (inCaptureZone) {
      s.outsideGraceSec = 0;
      s.perfectHoldSec += dt;
      if (s.perfectHoldSec >= 1.8) {
        if (!s.perfectComboActive) {
          this.totalPerfectCombos += 1;
        }
        s.perfectComboActive = true;
        s.perfectComboMultiplier = 2.0;
        s.perfectComboAchieved = true;
        s.maxPerfectComboMultiplier = Math.max(s.maxPerfectComboMultiplier || 1.0, 2.0);
        s.perfectComboBannerZh = '[完美控竿 COMBO x2]';
      }
      this.perfectComboMultiplier = s.perfectComboMultiplier;

      // Combo x2 accelerates reel-in capture speed!
      const comboSpeedBoost = s.perfectComboActive ? 1.48 : 1.0;
      const gainRate = lerp(34, 21, fish.baseDifficulty) * comboSpeedBoost;
      s.captureProgress = Math.min(100, s.captureProgress + gainRate * dt);

      if (s.reelingInput && s.fishBurstActive && !s.perfectComboActive) {
        s.lineTension += 24 * fish.baseDifficulty * dt;
      } else {
        const coolFactor = s.perfectComboActive ? 1.35 : 1.0;
        s.lineTension = Math.max(0, s.lineTension - 20 * tensionCoolMult * coolFactor * dt);
      }
    } else {
      s.outsideGraceSec = (s.outsideGraceSec || 0) + dt;
      if (s.outsideGraceSec > 0.14) {
        s.perfectHoldSec = 0;
        s.perfectComboActive = false;
        s.perfectComboMultiplier = 1.0;
        s.perfectComboBannerZh = '';
        this.perfectComboMultiplier = 1.0;
      }

      const lossRate = lerp(7.5, 13.5, fish.baseDifficulty);
      s.captureProgress = Math.max(0, s.captureProgress - lossRate * dt);

      if (s.reelingInput) {
        const spikeRate = (s.fishBurstActive ? 64 : 40) * (0.7 + fish.baseDifficulty * 0.7);
        s.lineTension += spikeRate * dt;
      } else {
        s.lineTension = Math.max(0, s.lineTension - 26 * tensionCoolMult * dt);
      }
    }

    s.lineTension = clamp(s.lineTension, 0, 100);

    // 4. Win / Escape terminal conditions
    if (s.captureProgress >= 100) {
      this._finishCaught({ viaQuickCheck: false });
    } else if (s.lineTension >= 100) {
      this._finishEscaped('line_snapped', '鱼线张力过载崩断！狂暴的大鱼带着水花潜入深潭。');
    } else if (s.captureProgress <= 0 && s.elapsedMinigameSec > 1.0) {
      this._finishEscaped('hook_thrown', '追踪游标脱离过久，鱼儿摆尾甩脱了鱼钩。');
    }
  }

  _finishCaught(extra = {}) {
    const s = this.session;
    const fish = s.targetFish;
    const bait = FISHING_BAITS_AND_TACKLE[s.baitId];
    const tackle = s.tackleId ? FISHING_BAITS_AND_TACKLE[s.tackleId] : null;
    const goldenShoalActive = Boolean(s.goldenShoalActive);

    // Roll fish length (cm) with bait/tackle + V11 Golden Fish Shoal 2x Crown Size boost!
    const shoalCrownMult = goldenShoalActive ? (s.shoalInfo?.crownChanceMultiplier ?? 2.0) : 1.0;
    const crownMult =
      (bait?.crownChanceMultiplier || 1.0) *
      (tackle?.crownChanceMultiplier || 1.0) *
      shoalCrownMult;
    const lengthBonusPct =
      (bait?.lengthBonusPct || 0) +
      (tackle?.lengthBonusPct || 0) +
      (goldenShoalActive ? 0.08 : 0);

    let u = this._rng();
    if (crownMult > 1.0) {
      u = 1.0 - Math.pow(1.0 - u, crownMult);
    }
    const rawSpan = fish.maxLengthCm - fish.minLengthCm;
    const maxAllowed = round1(fish.maxLengthCm * (1 + lengthBonusPct * 0.35));
    const lengthCm = round1(
      clamp(fish.minLengthCm + rawSpan * (u + lengthBonusPct * 0.25), fish.minLengthCm, maxAllowed)
    );
    const isCrownSize = lengthCm >= fish.crownThresholdCm;

    // V11 Golden Fish Shoal 25% Bonus Roll: Double-Fish Catch OR Sunken Map/Seed/Rune Treasure!
    let doubleCatch = false;
    let shoalBonusTreasure = null;
    if (goldenShoalActive) {
      const chance = s.shoalInfo?.doubleOrTreasureChance ?? 0.25;
      const roll =
        typeof s.shoalBonusRollOverride === 'number' ? s.shoalBonusRollOverride : this._rng();
      if (roll < chance) {
        const subRoll =
          typeof s.shoalBonusRollOverride === 'number'
            ? (s.shoalBonusRollOverride * 100) % 1.0
            : this._rng();
        if (subRoll < 0.5 && fish.rarity !== 'treasure') {
          doubleCatch = true;
        } else {
          const pickedIdx = Math.floor(this._rng() * GOLDEN_SHOAL_BONUS_LOOT_POOL.length);
          shoalBonusTreasure = JSON.parse(
            JSON.stringify(GOLDEN_SHOAL_BONUS_LOOT_POOL[pickedIdx])
          );
        }
      }
    }

    const fishCaughtCount = doubleCatch ? 2 : 1;

    const existingRec = this.encyclopediaRecords[fish.id] || null;
    const isFirstDiscovery = !existingRec?.discovered;
    const isNewMaxRecord = !existingRec || existingRec.maxLengthCm === null || lengthCm > existingRec.maxLengthCm;

    // Prepare cooking ingredients & treasure rewards before committing
    const yieldedIngredients = {};
    if (fish.cookingIngredientId) {
      const baseYield = isCrownSize || fish.rarity === 'legendary' ? 2 : 1;
      yieldedIngredients[fish.cookingIngredientId] = baseYield * fishCaughtCount;
    }
    if (fish.treasureBonusLoot?.bonusIngredients) {
      for (const ingId of fish.treasureBonusLoot.bonusIngredients) {
        yieldedIngredients[ingId] = (yieldedIngredients[ingId] || 0) + 1;
      }
    }
    if (shoalBonusTreasure && Array.isArray(shoalBonusTreasure.bonusIngredients)) {
      for (const ingId of shoalBonusTreasure.bonusIngredients) {
        yieldedIngredients[ingId] = (yieldedIngredients[ingId] || 0) + 1;
      }
    }

    const sunkenGold =
      (fish.treasureBonusLoot?.goldGp || 0) + (shoalBonusTreasure?.goldGp || 0);
    const catchCommandId = isExactLifeId(extra.commandId)
      ? extra.commandId
      : isExactLifeId(s.commandId)
        ? s.commandId
        : null;
    const commitRes = this._commitCaughtYieldToDomainServices(yieldedIngredients, sunkenGold, {
      commandId: catchCommandId,
    });
    if (!commitRes || commitRes.ok !== true) {
      this.state = FISHING_STATES.IDLE;
      this.session = null;
      this.perfectComboMultiplier = 1.0;
      const failResult = {
        ok: false,
        outcome: 'COMMIT_FAILED',
        state: this.state,
        spotId: s.spotId,
        fishId: fish.id,
        reason: commitRes?.reason || 'commit_failed',
        code: commitRes?.code || 'CRAFT_FAILED',
        messageZh: '渔获入库失败，本次起竿未结算经验。',
      };
      this.lastResult = failResult;
      return failResult;
    }
    if (commitRes.idempotentReplay === true) {
      this.state = FISHING_STATES.CAUGHT;
      this.session = null;
      this.perfectComboMultiplier = 1.0;
      const replayResult = {
        ok: true,
        idempotentReplay: true,
        outcome: FISHING_STATES.CAUGHT,
        state: this.state,
        spotId: s.spotId,
        fishId: fish.id,
        ...(commitRes.receipt ? { receipt: commitRes.receipt } : {}),
        messageZh: '已复用同命令垂钓回执，未重复结算经验。',
      };
      this.lastResult = replayResult;
      return replayResult;
    }

    if (doubleCatch) this.totalDoubleCatches += 1;
    if (shoalBonusTreasure) this.totalShoalTreasures += 1;

    // Update 44-Species Encyclopedia Record after authoritative commit succeeds
    if (!this.encyclopediaRecords[fish.id]) {
      this.encyclopediaRecords[fish.id] = {
        fishId: fish.id,
        discovered: false,
        caughtCount: 0,
        minLengthCm: null,
        maxLengthCm: null,
        hasCrownSize: false,
        firstSpotId: null,
      };
    }
    const rec = this.encyclopediaRecords[fish.id];
    rec.discovered = true;
    rec.caughtCount += fishCaughtCount;
    rec.minLengthCm = rec.minLengthCm === null ? lengthCm : Math.min(rec.minLengthCm, lengthCm);
    rec.maxLengthCm = rec.maxLengthCm === null ? lengthCm : Math.max(rec.maxLengthCm, lengthCm);
    if (isCrownSize) rec.hasCrownSize = true;
    if (!rec.firstSpotId) rec.firstSpotId = s.spotId;
    rec.caughtInSeason = s.envSnapshot?.seasonId || this.envContext.seasonId;
    rec.caughtInWeather = s.envSnapshot?.weatherId || this.envContext.weatherId;

    if (fish.treasureBonusLoot?.bonusBaitId) {
      this.addBaitOrTackle(
        fish.treasureBonusLoot.bonusBaitId,
        fish.treasureBonusLoot.bonusBaitCount || 2
      );
    }
    if (shoalBonusTreasure?.bonusBaitId) {
      this.addBaitOrTackle(
        shoalBonusTreasure.bonusBaitId,
        shoalBonusTreasure.bonusBaitCount || 2
      );
    }
    if (this.sharedInventory) {
      for (const [ingId, qty] of Object.entries(yieldedIngredients)) {
        this.sharedInventory[ingId] = (this.sharedInventory[ingId] || 0) + qty;
      }
    }

    // Perfect Control Combo x2 awards bonus Angler XP & Culinary XP!
    const perfectComboAchieved = Boolean(s.perfectComboAchieved);
    const perfectMult = perfectComboAchieved ? (s.maxPerfectComboMultiplier || 2.0) : 1.0;
    const xpMap = { common: 18, rare: 42, epic: 85, legendary: 210, treasure: 50 };
    const baseXp =
      (xpMap[fish.rarity] || 20) * fishCaughtCount +
      (isCrownSize ? 25 : 0) +
      (isFirstDiscovery ? 20 : 0) +
      (shoalBonusTreasure ? 30 : 0);
    const xpGained = Math.round(baseXp * (perfectComboAchieved ? 1.35 : 1.0));
    const bonusCulinaryXp = perfectComboAchieved ? 18 + (isCrownSize ? 10 : 0) : 0;

    this.anglerXp += xpGained;
    this.anglerLevel = Math.min(10, 1 + Math.floor(Math.sqrt(this.anglerXp / 45)));
    this.totalCaught += fishCaughtCount;

    this.state = FISHING_STATES.CAUGHT;
    const completionEmit = emitLifeCompletionReceipt({
      tracker: this._completionTracker,
      port: this._completionPort,
      worldId: this._worldId,
      actorId: this._actorId || 'player',
      operation: 'fish_catch',
      commitInfo: commitRes,
      evidence: {
        produced: commitRes.produced,
        count: fishCaughtCount,
        xpDelta: xpGained,
        legacyXpTotal: this.anglerXp,
        legacyLevel: this.anglerLevel,
      },
    });
    const crownTag = isCrownSize ? ' [CROWN SIZE 皇冠尺寸纪录!]' : '';
    const comboTag = perfectComboAchieved ? ' [完美控竿 COMBO x2!]' : '';
    const doubleTag = doubleCatch ? ' [黄金鱼潮·一竿双鱼 x2!]' : '';
    const shoalLootTag = shoalBonusTreasure
      ? ` 并随钩拉起黄金鱼潮沉水秘宝【${shoalBonusTreasure.name}】！`
      : '';

    const combinedTreasureLoot = shoalBonusTreasure
      ? {
          ...(fish.treasureBonusLoot || {}),
          goldGp: (fish.treasureBonusLoot?.goldGp || 0) + (shoalBonusTreasure.goldGp || 0),
          unlockRandomHiddenRecipe: Boolean(
            fish.treasureBonusLoot?.unlockRandomHiddenRecipe ||
              shoalBonusTreasure.unlockRandomHiddenRecipe
          ),
          shoalTreasureId: shoalBonusTreasure.id,
          shoalTreasureName: shoalBonusTreasure.name,
          seedItems: shoalBonusTreasure.seedItems || [],
        }
      : fish.treasureBonusLoot || null;

    const result = {
      outcome: FISHING_STATES.CAUGHT,
      state: this.state,
      spotId: s.spotId,
      fishId: fish.id,
      fishName: fish.name,
      fish,
      rarity: fish.rarity,
      rarityLabelZh: fish.rarityLabelZh,
      lengthCm,
      isCrownSize,
      isFirstDiscovery,
      isNewMaxRecord,
      goldenShoalActive,
      doubleCatch,
      fishCaughtCount,
      shoalBonusTreasure,
      perfectComboAchieved,
      perfectComboMultiplier: perfectMult,
      bonusCulinaryXp,
      seasonId: s.envSnapshot?.seasonId || this.envContext.seasonId,
      weatherId: s.envSnapshot?.weatherId || this.envContext.weatherId,
      isIceFishing: Boolean(s.isIceFishing),
      marketPriceGp:
        (isCrownSize ? Math.round(fish.marketPriceGp * 1.5) : fish.marketPriceGp) * fishCaughtCount,
      yieldedIngredients,
      treasureBonusLoot: combinedTreasureLoot,
      viaQuickCheck: Boolean(extra.viaQuickCheck),
      rollBreakdown: extra.rollBreakdown || null,
      xpGained,
      anglerLevel: this.anglerLevel,
      ...(commitRes.receipt ? { receipt: commitRes.receipt } : {}),
      ...(completionEmit.projectionFailed ? { projectionFailed: true } : {}),
      messageZh: `成功起竿！${comboTag}${doubleTag}钓获【${fish.rarityLabelZh}】${fish.name}（体长 ${lengthCm} cm${crownTag}）！${shoalLootTag}`,
    };

    this.lastResult = result;
    this.perfectComboMultiplier = perfectMult;
    for (const cb of this._onCatchCallbacks) {
      cb(result);
    }
    return result;
  }

  _finishEscaped(reason, messageZh) {
    this.totalEscaped += 1;
    this.perfectComboMultiplier = 1.0;
    this.state = FISHING_STATES.ESCAPED;
    const result = {
      outcome: FISHING_STATES.ESCAPED,
      state: this.state,
      spotId: this.session?.spotId || this.currentSpotId,
      reason,
      messageZh,
    };
    this.lastResult = result;
    return result;
  }

  resetToIdle() {
    this.state = FISHING_STATES.IDLE;
    this.session = null;
    this.perfectComboMultiplier = 1.0;
    return { state: this.state };
  }

  getSnapshot() {
    const s = this.session;
    const activeSpotId = s?.spotId || this.currentSpotId;
    const goldenShoalActive = s
      ? Boolean(s.goldenShoalActive)
      : this.isGoldenShoalActive(activeSpotId);
    return {
      state: this.state,
      spotId: activeSpotId,
      spotName: s?.spotName || null,
      activeBaitId: this.activeBaitId,
      activeTackleId: this.activeTackleId,
      seasonId: this.envContext.seasonId,
      weatherId: this.envContext.weatherId,
      isDungeonLabyrinth: Boolean(this.envContext.isDungeonLabyrinth),
      goldenShoalActive,
      activeFishShoalState: this.activeFishShoalState,
      biteSplashActive: Boolean(s?.biteSplashActive),
      fakeNibbleActive: Boolean(s?.fakeNibbleActive),
      barPos: s ? round1(s.barPos) : 0,
      barWidth: s ? round1(s.barWidth) : 24,
      fishPos: s ? round1(s.fishPos) : 0,
      fishBurstActive: Boolean(s?.fishBurstActive),
      captureProgress: s ? round1(s.captureProgress) : 0,
      lineTension: s ? round1(s.lineTension) : 0,
      perfectHoldSec: s ? round1(s.perfectHoldSec || 0) : 0,
      perfectComboActive: Boolean(s?.perfectComboActive),
      perfectComboMultiplier: s ? s.perfectComboMultiplier : this.perfectComboMultiplier,
      perfectComboBannerZh: s?.perfectComboBannerZh || '',
      canQuickReel:
        (this.state === FISHING_STATES.WAITING_BITE && Boolean(s?.biteSplashActive)) ||
        this.state === FISHING_STATES.HOOKED_MINIGAME,
      lastResult: this.lastResult,
    };
  }

  getEncyclopediaProgress() {
    let discoveredCount = 0;
    let crownCount = 0;
    let legendaryCaughtCount = 0;
    let totalLegends = 0;
    let totalFishCaught = 0;

    const entries = FISH_ENCYCLOPEDIA.map((fish) => {
      const rec = this.encyclopediaRecords[fish.id] || {
        fishId: fish.id,
        discovered: false,
        caughtCount: 0,
        minLengthCm: null,
        maxLengthCm: null,
        hasCrownSize: false,
        firstSpotId: null,
      };
      if (fish.rarity === 'legendary') totalLegends += 1;
      if (rec?.discovered) discoveredCount += 1;
      if (rec?.hasCrownSize) crownCount += 1;
      if (fish.rarity === 'legendary' && (rec?.caughtCount || 0) > 0) legendaryCaughtCount += 1;
      totalFishCaught += rec?.caughtCount || 0;
      return {
        ...fish,
        bestSeasonLabelZh: fish.bestSeasonLabelZh || '四季皆宜',
        bestWeatherLabelZh: fish.bestWeatherLabelZh || '全天候',
        record: { ...rec },
      };
    });

    return {
      totalSpecies: FISH_ENCYCLOPEDIA.length,
      discoveredCount,
      completionPct: round1((discoveredCount / FISH_ENCYCLOPEDIA.length) * 100),
      crownCount,
      legendaryCaughtCount,
      totalLegends,
      totalFishCaught,
      totalDoubleCatches: this.totalDoubleCatches,
      totalShoalTreasures: this.totalShoalTreasures,
      totalPerfectCombos: this.totalPerfectCombos,
      anglerLevel: this.anglerLevel,
      anglerXp: this.anglerXp,
      activeGoldenShoalSpots: this.activeFishShoalState.activeSpotIds.slice(),
      entries,
    };
  }

  serialize() {
    return {
      version: 11,
      baitsAndTackle: { ...this.baitsAndTackle },
      activeBaitId: this.activeBaitId,
      activeTackleId: this.activeTackleId,
      anglerXp: this.anglerXp,
      anglerLevel: this.anglerLevel,
      totalCasts: this.totalCasts,
      totalCaught: this.totalCaught,
      totalEscaped: this.totalEscaped,
      totalDoubleCatches: this.totalDoubleCatches,
      totalShoalTreasures: this.totalShoalTreasures,
      totalPerfectCombos: this.totalPerfectCombos,
      envContext: { ...this.envContext },
      activeFishShoalState: JSON.parse(JSON.stringify(this.activeFishShoalState)),
      encyclopediaRecords: JSON.parse(JSON.stringify(this.encyclopediaRecords)),
    };
  }

  deserialize(data = {}) {
    if (!data || typeof data !== 'object') return this;
    if (typeof data.elapsedGameSeconds === 'number') {
      this.elapsedGameSeconds = Math.max(0, Math.floor(data.elapsedGameSeconds));
      this._lastSyncedTotalGameSeconds = this.elapsedGameSeconds;
    }
    if (data.baitsAndTackle) {
      this.baitsAndTackle = { ...this.baitsAndTackle, ...data.baitsAndTackle };
    }
    if (data.activeBaitId) this.activeBaitId = data.activeBaitId;
    if (data.activeTackleId !== undefined) this.activeTackleId = data.activeTackleId;
    if (typeof data.anglerXp === 'number') this.anglerXp = data.anglerXp;
    if (typeof data.anglerLevel === 'number') this.anglerLevel = data.anglerLevel;
    if (typeof data.totalCasts === 'number') this.totalCasts = data.totalCasts;
    if (typeof data.totalCaught === 'number') this.totalCaught = data.totalCaught;
    if (typeof data.totalEscaped === 'number') this.totalEscaped = data.totalEscaped;
    if (typeof data.totalDoubleCatches === 'number') this.totalDoubleCatches = data.totalDoubleCatches;
    if (typeof data.totalShoalTreasures === 'number') this.totalShoalTreasures = data.totalShoalTreasures;
    if (typeof data.totalPerfectCombos === 'number') this.totalPerfectCombos = data.totalPerfectCombos;
    if (data.envContext) {
      this.setEnvironmentContext(data.envContext);
    }
    if (data.activeFishShoalState && typeof data.activeFishShoalState === 'object') {
      this.activeFishShoalState = {
        ...this.activeFishShoalState,
        ...JSON.parse(JSON.stringify(data.activeFishShoalState)),
      };
      this._rebuildActiveShoalSpotIds();
    }
    // Seamless V10 (28 fish) -> V11 (44 fish) encyclopedia merge
    if (data.encyclopediaRecords) {
      for (const [fid, rec] of Object.entries(data.encyclopediaRecords)) {
        if (this.encyclopediaRecords[fid]) {
          this.encyclopediaRecords[fid] = { ...this.encyclopediaRecords[fid], ...rec };
        }
      }
    }
    this.resetToIdle();
    return this;
  }
}

/* ============================================================================
 * 11. CookingSystemV10 — V11 Upgraded 48 Farm-Linked Pantry, 56 3-Technique
 *     Recipes, Chef Mastery Lv.1~Lv.10 & 3-Course Grand Banquet Symphony
 * ========================================================================== */

const _BOUNDED_CULINARY_STAT_CAPS = Object.freeze({
  tempHp: 48,
  instantHealHp: 56,
  attackBonus: 3,
  acBonus: 2,
  saveBonus: 3,
  allSaveBonus: 3,
  spellSaveDcBonus: 2,
  damageBonus: 5,
  initiativeBonus: 4,
  critRangeExpand: 1,
  speedBonusFt: 10,
  carryCapacityBonusKg: 35,
});

function scaleMealBuffEffects(baseEffects = {}, multiplier = 1) {
  const effMult = clamp(Number(multiplier) || 1, 0.5, 1.60);
  const out = {};
  for (const [k, v] of Object.entries(baseEffects || {})) {
    if (typeof v === 'number') {
      if (k === 'restoreSpellSlotLevel') {
        out[k] = Math.min(3, Math.max(1, Math.round(v)));
      } else {
        const rawVal = Math.round(v * effMult * 10) / 10;
        const cap = _BOUNDED_CULINARY_STAT_CAPS[k];
        out[k] = typeof cap === 'number' ? clamp(rawVal, -cap, cap) : rawVal;
      }
    } else if (typeof v === 'string' && /^\d+d\d+$/.test(v)) {
      const [cnt, sides] = v.split('d').map(Number);
      out[k] = `${Math.max(1, Math.min(4, Math.round(cnt * effMult)))}d${sides}`;
    } else if (Array.isArray(v)) {
      out[k] = v.slice();
    } else if (v && typeof v === 'object') {
      const sub = {};
      for (const [sk, sv] of Object.entries(v)) {
        sub[sk] = typeof sv === 'number' ? sv * multiplier : sv;
      }
      out[k] = sub;
    } else {
      out[k] = v;
    }
  }
  return out;
}

export function createStarterPantryInventory(overrides = {}) {
  const base = {
    ing_rainbow_trout_fillet: 2,
    ing_wild_boar_ribs: 2,
    ing_plump_fowl_thigh: 2,
    ing_goldensheaf_flour: 5,
    ing_sunken_marsh_wild_rice: 3,
    ing_highland_potato: 4,
    ing_sweet_onion_garlic: 4,
    ing_lemongrass_rosemary: 4,
    ing_fresh_cream_butter: 4,
    ing_aged_goat_cheese: 2,
    ing_copperanvil_dark_ale: 2,
    ing_greyhaven_sea_salt: 6,
    ing_emerald_wild_berry: 3,
    ing_golden_wild_honey: 3,
    // V11 Starter Farm & Husbandry Fresh Produce Gift Pack
    ing_fresh_farm_milk: 4,
    ing_golden_hen_egg: 4,
    ing_crimson_tomato: 3,
    ing_honey_pumpkin: 3,
    ing_emerald_strawberry: 2,
    ing_cinder_hot_chili: 2,
    ing_frost_mint: 2,
    ing_royal_grape: 2,
    ing_meadow_rabbit_meat: 2,
    ing_spring_crispy_carrot: 3,
    ing_golden_sweet_corn: 2,
    ing_jade_slime_tofu: 2,
    ing_goldenspike_oats: 3,
    ing_homestead_red_apple: 3,
    ing_highland_yak_ghee: 2,
    ing_bluefin_tuna_toro: 1,
    ing_deepsea_giant_lobster: 1,
    ing_silver_pomfret_whole: 2,
    ing_plateau_finescale_salmon: 2,
    ing_volcanic_sulfur_crab: 1,
    ing_chile_fermented_mare_cheese: 2,
    ing_forest_rooted_black_truffle: 2,
    ing_cloudpeak_alpine_mist_tea: 2,
    ing_marsh_spirit_newt_gelatin: 2,
    ing_bay_giant_claw_lobster_tail: 2,
    ing_beaver_creek_golden_roe: 2,
    walking_mushroom_cap: 3,
    walking_mushroom_foot: 2,
    dried_slime_gel_strips: 3,
    slime_digestive_vinegar: 2,
    giant_scorpion_white_meat: 2,
    mimic_crab_claw_meat: 2,
    living_armor_colony_mollusk: 2,
    mandrake_tuber_root: 2,
    cockatrice_thigh_cut: 2,
    cockatrice_stone_egg: 2,
    barometz_fruit_flesh: 1,
    red_dragon_tail_marbled_steak: 1,
    kelpie_brisket: 2,
    kelpie_kelp_mane: 2,
    almiraj_tenderloin: 2,
    dungeon_beetle_honey_sac: 2,
    orc_fermented_cheese: 2,
    golden_village_sun_apple: 2,
    undine_pure_mana_spring_water: 2,
    dryad_pollen_nectar_gourd: 2,
    golem_field_mana_cabbage: 2,
    bicorn_offal_and_casing: 2,
  };
  for (const [rawKey, qty] of Object.entries(overrides || {})) {
    const norm = normalizeCookingIngredientId(rawKey) || rawKey;
    base[norm] = qty;
  }
  return wrapPantryAliasProxy(base);
}

export function wrapPantryAliasProxy(targetObj) {
  if (!targetObj || typeof targetObj !== 'object' || targetObj.__isPantryAliasProxy) {
    return targetObj;
  }
  return new Proxy(targetObj, {
    get(target, prop, receiver) {
      if (prop === '__isPantryAliasProxy') return true;
      if (typeof prop === 'string' && !Object.prototype.hasOwnProperty.call(target, prop)) {
        const canonical = normalizeCookingIngredientId(prop);
        if (canonical && Object.prototype.hasOwnProperty.call(target, canonical)) {
          return target[canonical];
        }
      }
      return Reflect.get(target, prop, receiver);
    },
    set(target, prop, value, receiver) {
      if (typeof prop === 'string' && !COOKING_INGREDIENTS[prop]) {
        const canonical = normalizeCookingIngredientId(prop);
        if (canonical) {
          target[canonical] = value;
          return true;
        }
      }
      return Reflect.set(target, prop, value, receiver);
    },
  });
}

function isValidCookInstanceId(value, itemId = null, recipeId = null) {
  if (!isMealId(value) || value.length > 256) return false;
  if (value === '__proto__' || value === 'constructor' || value === 'prototype') return false;
  if ((itemId && value === itemId) || (recipeId && value === recipeId)) return false;
  const parsed = parseIdentityId(value);
  return !parsed.valid || parsed.kind === 'instance';
}

const DINING_DEDUCTION_GRANTS = new WeakMap();
const DINING_BRIDGES_BY_COOKING = new WeakMap();
const REDEEMED_SERVINGS_BY_COOKING = new WeakMap();
const LEGACY_SERVINGS_BY_COOKING = new WeakMap();

const INVALID_MEAL_RECEIPT_SENTINEL = Object.freeze({});
const BANQUET_COURSE_SUFFIX = '::course_';
const DANGEROUS_MEAL_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const PROJECTION_OPTION_KEYS = new Set([
  'gameSec',
  'authority',
  'status',
  'actorId',
  'worldId',
  'ambientC',
  'preview',
]);
const MAX_SAVED_MEAL_RECEIPTS = 16;

function readSingleSavedMealReceipt(raw) {
  if (!validServingReceipt(raw) || raw.dishUid === raw.recipeId) return null;
  return Object.freeze({
    actorId: raw.actorId,
    commandId: raw.commandId,
    dishUid: raw.dishUid,
    recipeId: raw.recipeId,
    tableId: raw.tableId,
    remaining: raw.remaining,
    revision: raw.revision,
    returnItemId: raw.returnItemId,
  });
}

function normalizeSavedMealReceipt(raw) {
  if (Array.isArray(raw)) {
    if (
      Object.getPrototypeOf(raw) !== Array.prototype ||
      Reflect.ownKeys(raw).length !== raw.length + 1 ||
      raw.length === 0 ||
      raw.length > MAX_SAVED_MEAL_RECEIPTS
    ) {
      return null;
    }
    const out = new Array(raw.length);
    const seenCmds = new Set();
    const seenDishes = new Set();
    let actorId = null;
    for (let i = 0; i < raw.length; i += 1) {
      const desc = Object.getOwnPropertyDescriptor(raw, i);
      if (!desc || !desc.enumerable || !Object.prototype.hasOwnProperty.call(desc, 'value')) {
        return null;
      }
      const item = readSingleSavedMealReceipt(desc.value);
      if (!item) return null;
      if (actorId === null) {
        actorId = item.actorId;
      } else if (item.actorId !== actorId) {
        return null;
      }
      const cmdKey = servingKey(item);
      if (seenCmds.has(cmdKey) || seenDishes.has(item.dishUid)) return null;
      seenCmds.add(cmdKey);
      seenDishes.add(item.dishUid);
      out[i] = item;
    }
    return Object.freeze(out);
  }
  return readSingleSavedMealReceipt(raw);
}

function captureActiveMealMeta(cookingSystem) {
  return {
    receipt: cookingSystem._activeMealReceipt,
    corrupt: cookingSystem._activeMealReceiptCorrupt,
    legacy: cookingSystem._activeMealLegacy,
    actorId: cookingSystem._activeMealActorId,
  };
}

function clearActiveMealMeta(cookingSystem) {
  cookingSystem._activeMealReceipt = null;
  cookingSystem._activeMealReceiptCorrupt = false;
  cookingSystem._activeMealLegacy = null;
  cookingSystem._activeMealActorId = null;
}

function restoreActiveMealMeta(cookingSystem, meta) {
  if (!meta) {
    clearActiveMealMeta(cookingSystem);
    return;
  }
  cookingSystem._activeMealReceipt = meta.receipt ?? null;
  cookingSystem._activeMealReceiptCorrupt = Boolean(meta.corrupt);
  cookingSystem._activeMealLegacy = meta.legacy ?? null;
  cookingSystem._activeMealActorId = meta.actorId ?? null;
}

function setActiveMealCommittedMeta(cookingSystem, receipt, actorId) {
  cookingSystem._activeMealReceipt = receipt ?? null;
  cookingSystem._activeMealReceiptCorrupt = false;
  cookingSystem._activeMealLegacy = null;
  cookingSystem._activeMealActorId = isMealId(actorId) ? actorId : null;
}

function readProjectionOptions(raw) {
  if (raw === undefined || raw === null) return { ok: true, opts: {} };
  if (typeof raw !== 'object' || Array.isArray(raw)) return { ok: false };
  const proto = Object.getPrototypeOf(raw);
  if (proto !== Object.prototype && proto !== null) return { ok: false };
  const keys = Reflect.ownKeys(raw);
  const opts = {};
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string' || DANGEROUS_MEAL_KEYS.has(key) || !PROJECTION_OPTION_KEYS.has(key)) {
      return { ok: false };
    }
    const desc = Object.getOwnPropertyDescriptor(raw, key);
    if (!desc || !desc.enumerable || !Object.prototype.hasOwnProperty.call(desc, 'value')) {
      return { ok: false };
    }
    opts[key] = desc.value;
  }
  return { ok: true, opts };
}

function matchesBanquetReplayCourse(rawCourse, storedRow) {
  if (typeof rawCourse === 'string') {
    if (!isMealId(rawCourse)) return 'invalid';
    const { dishUid } = storedRow.command;
    const { recipeId } = storedRow.receipt;
    if (rawCourse === dishUid || rawCourse === recipeId || rawCourse === `dish_${recipeId}`) {
      return 'match';
    }
    return 'mismatch';
  }
  if (!rawCourse || typeof rawCourse !== 'object' || Array.isArray(rawCourse)) {
    return 'invalid';
  }
  const uidProp = readOwnMealProperty(rawCourse, 'uid');
  const instProp = readOwnMealProperty(rawCourse, 'instanceId');
  const recProp = readOwnMealProperty(rawCourse, 'recipeId');
  const itemProp = readOwnMealProperty(rawCourse, 'itemId');
  if (uidProp.invalid || instProp.invalid || recProp.invalid || itemProp.invalid) {
    return 'invalid';
  }
  const reqInst = instProp.present && instProp.value !== undefined ? instProp.value : null;
  const reqUid = uidProp.present && uidProp.value !== undefined ? uidProp.value : null;
  const reqRec = recProp.present && recProp.value !== undefined ? recProp.value : null;
  const reqItem = itemProp.present && itemProp.value !== undefined ? itemProp.value : null;
  if (
    (reqInst !== null && !isMealId(reqInst)) ||
    (reqUid !== null && !isMealId(reqUid)) ||
    (reqRec !== null && !isMealId(reqRec)) ||
    (reqItem !== null && !isMealId(reqItem))
  ) {
    return 'invalid';
  }
  if (reqInst === null && reqUid === null && reqRec === null && reqItem === null) {
    return 'mismatch';
  }
  const { dishUid } = storedRow.command;
  const { recipeId } = storedRow.receipt;
  if (reqInst !== null) {
    if (reqInst !== dishUid) return 'mismatch';
  } else if (reqUid !== null && reqUid !== dishUid) {
    return 'mismatch';
  }
  if (reqRec !== null && reqRec !== recipeId) return 'mismatch';
  if (reqItem !== null && reqItem !== `dish_${recipeId}` && reqItem !== recipeId) return 'mismatch';
  return 'match';
}

function matchLegacyReceiptForBuff(loadedReceipts, buff) {
  if (!buff || typeof buff !== 'object' || Array.isArray(buff)) return null;
  const banqProp = readOwnMealProperty(buff, 'isThreeCourseBanquet');
  const recProp = readOwnMealProperty(buff, 'recipeId');
  const uidProp = readOwnMealProperty(buff, 'dishUid');
  const instProp = readOwnMealProperty(buff, 'instanceId');
  const actorProp = readOwnMealProperty(buff, 'actorId');
  if (banqProp.invalid || recProp.invalid || uidProp.invalid || instProp.invalid || actorProp.invalid) {
    return null;
  }
  if (banqProp.value === true || !isMealId(recProp.value)) return null;
  const expectedUid = isMealId(instProp.value)
    ? instProp.value
    : isMealId(uidProp.value)
      ? uidProp.value
      : null;
  const expectedActor = isMealId(actorProp.value) ? actorProp.value : null;
  for (let i = loadedReceipts.length - 1; i >= 0; i -= 1) {
    const receipt = loadedReceipts[i];
    if (receipt.recipeId !== recProp.value || receipt.dishUid === receipt.recipeId) continue;
    if (expectedUid !== null && receipt.dishUid !== expectedUid) continue;
    if (expectedActor !== null && receipt.actorId !== expectedActor) continue;
    return receipt;
  }
  return null;
}

function readOwnMealProperty(obj, key) {
  if (obj == null || typeof obj !== 'object') {
    return { present: false, invalid: false, value: undefined };
  }
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { present: false, invalid: false, value: undefined };
  if (!Object.prototype.hasOwnProperty.call(desc, 'value')) {
    return { present: true, invalid: true, value: undefined };
  }
  return { present: true, invalid: false, value: desc.value };
}

function isDubiousDishRecord(dish) {
  if (!dish || typeof dish !== 'object') return false;
  return Boolean(
    dish.isDubious === true ||
      dish.recipeId === DUBIOUS_FALLBACK_DISH.id ||
      dish.category === 'dubious' ||
      dish.qualityTier === 'DUBIOUS'
  );
}

function getRedeemedServingsSet(cookingSystem) {
  let set = REDEEMED_SERVINGS_BY_COOKING.get(cookingSystem);
  if (!set) {
    set = new Set();
    REDEEMED_SERVINGS_BY_COOKING.set(cookingSystem, set);
  }
  return set;
}

function getLegacyServingsMap(cookingSystem) {
  let map = LEGACY_SERVINGS_BY_COOKING.get(cookingSystem);
  if (!map) {
    map = new Map();
    LEGACY_SERVINGS_BY_COOKING.set(cookingSystem, map);
  }
  return map;
}

function normalizeOptionalNonNegInt(value) {
  if (value === undefined || value === null) return null;
  return Number.isSafeInteger(value) && value >= 0 ? value : undefined;
}

function normalizeOptionalExpiryGameSec(value) {
  if (value === undefined || value === null) return null;
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : undefined;
}

function legacyVoucherMatchesSpec(voucher, spec) {
  return Boolean(
    voucher &&
      spec &&
      !voucher.revoked &&
      voucher.uninstancedOnly === true &&
      voucher.quantity === 1 &&
      voucher.actorId === spec.actorId &&
      voucher.servingId === spec.servingId &&
      voucher.redemptionKey === spec.redemptionKey &&
      voucher.recipeId === spec.recipeId &&
      voucher.itemId === spec.itemId &&
      voucher.slotIndex === spec.slotIndex &&
      voucher.inventoryRevision === spec.inventoryRevision &&
      voucher.inventoryCommandId === spec.inventoryCommandId &&
      voucher.inventoryRef === spec.inventoryRef
  );
}

function verifyRemovedDishBatch(specs, remRes) {
  if (!remRes || remRes.ok !== true) return false;
  if (!Array.isArray(remRes.removedEntries)) return true;
  const removed = remRes.removedEntries;
  const removedByInstance = new Map();
  const removedUninstanced = new Map();
  let totalRemovedQty = 0;
  for (let i = 0; i < removed.length; i += 1) {
    const entry = removed[i];
    if (!entry || typeof entry !== 'object') return false;
    const itemId = entry.id ?? entry.itemId;
    const qty = entry.quantity;
    if (!isMealId(itemId) || !Number.isInteger(qty) || qty <= 0) return false;
    totalRemovedQty += qty;
    if (entry.instanceId !== undefined) {
      if (!isMealId(entry.instanceId) || qty !== 1 || removedByInstance.has(entry.instanceId)) {
        return false;
      }
      removedByInstance.set(entry.instanceId, itemId);
    } else {
      removedUninstanced.set(itemId, (removedUninstanced.get(itemId) || 0) + qty);
    }
  }
  let expectedTotalQty = 0;
  const expectedUninstanced = new Map();
  for (let i = 0; i < specs.length; i += 1) {
    const spec = specs[i];
    expectedTotalQty += spec.quantity;
    if (spec.instanceId !== undefined) {
      if (removedByInstance.get(spec.instanceId) !== spec.itemId) return false;
      removedByInstance.delete(spec.instanceId);
    } else {
      expectedUninstanced.set(spec.itemId, (expectedUninstanced.get(spec.itemId) || 0) + spec.quantity);
    }
  }
  if (removedByInstance.size !== 0 || totalRemovedQty !== expectedTotalQty) return false;
  if (removedUninstanced.size !== expectedUninstanced.size) return false;
  for (const [itemId, qty] of expectedUninstanced.entries()) {
    if (removedUninstanced.get(itemId) !== qty) return false;
  }
  return true;
}

function publishDeferredInventoryEvents(bus, events) {
  if (!bus || bus.disposed || typeof bus.publish !== 'function' || !Array.isArray(events) || events.length === 0) {
    return false;
  }
  let failed = false;
  for (let i = 0; i < events.length; i += 1) {
    try {
      bus.publish(events[i]);
    } catch {
      failed = true;
    }
  }
  return failed;
}

function matchesExpectedDishItemId(entryItemId, dish) {
  if (!isMealId(entryItemId)) return false;
  if (isMealId(dish?.itemId)) return entryItemId === dish.itemId;
  if (isMealId(dish?.recipeId)) {
    return entryItemId === `dish_${dish.recipeId}` || entryItemId === dish.recipeId;
  }
  return true;
}

function grantMatchesDish(grant, dish, normalizedRecipeId = null, isSynthesizedLegacy = false) {
  if (!grant || !dish) return false;
  if (grant.source === 'tavern_purchase') {
    const expected = grant.recipeId;
    if (!expected) return false;
    return dish.recipeId === expected || normalizedRecipeId === expected;
  }
  if (grant.legacyStack === true) {
    if (!isSynthesizedLegacy) return false;
    if (!isMealId(grant.servingId) || dish.uid !== grant.servingId || grant.dishUid !== grant.servingId) {
      return false;
    }
    const actualInst = dish.instanceId !== undefined ? dish.instanceId : null;
    if (grant.instanceId !== null || actualInst !== null) return false;
    if (!isMealId(grant.recipeId) || !isMealId(dish.recipeId)) return false;
    const expectedRecipe = grant.recipeId.startsWith('dish_') ? grant.recipeId.slice(5) : grant.recipeId;
    if (dish.recipeId !== grant.recipeId && dish.recipeId !== expectedRecipe) return false;
    if (!isMealId(grant.itemId) || dish.itemId !== grant.itemId) return false;
    if (!matchesExpectedDishItemId(grant.itemId, dish)) return false;
    return true;
  }
  if (grant.dishUid && dish.uid !== grant.dishUid && dish.instanceId !== grant.dishUid) {
    return false;
  }
  const actualInst = dish.instanceId !== undefined ? dish.instanceId : null;
  if (grant.instanceId !== actualInst) return false;
  if (grant.recipeId && dish.recipeId !== grant.recipeId) return false;
  if (grant.itemId && dish.itemId && dish.itemId !== grant.itemId) return false;
  return true;
}

function readExplicitCookInstanceId(cookContext) {
  if (cookContext == null || typeof cookContext !== 'object') {
    return { present: false, invalid: false, value: undefined };
  }
  const desc = Object.getOwnPropertyDescriptor(cookContext, 'instanceId');
  if (!desc) return { present: false, invalid: false, value: undefined };
  if (!Object.prototype.hasOwnProperty.call(desc, 'value')) {
    return { present: true, invalid: true, value: undefined };
  }
  if (desc.value === undefined) {
    return { present: false, invalid: false, value: undefined };
  }
  return { present: true, invalid: false, value: desc.value };
}

function extractProducedInstanceId(entries, itemId, requestedInstanceId) {
  if (!Array.isArray(entries)) return null;
  let firstValid = null;
  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i];
    if (!entry || typeof entry !== 'object') continue;
    const entryItemId = entry.itemId ?? entry.id;
    if (entryItemId !== itemId || entry.quantity !== 1) continue;
    if (!isValidCookInstanceId(entry.instanceId, itemId, null)) continue;
    if (requestedInstanceId && entry.instanceId === requestedInstanceId) {
      return entry.instanceId;
    }
    if (firstValid === null) {
      firstValid = entry.instanceId;
    }
  }
  return requestedInstanceId ? null : firstValid;
}

function mapCookCommitFailureReason(commitRes) {
  if (commitRes.code === 'INVENTORY_FULL') return 'inventory_full';
  if (
    commitRes.code === 'DUPLICATE_INSTANCE' ||
    (typeof commitRes.reason === 'string' && commitRes.reason.includes('Duplicate instanceId'))
  ) {
    return 'duplicate_instance';
  }
  if (
    commitRes.reason === 'invalid_instance_id' ||
    commitRes.reason === 'invalid_command' ||
    commitRes.reason === 'missing_instance_receipt'
  ) {
    return commitRes.reason;
  }
  if (typeof commitRes.reason === 'string' && commitRes.reason.startsWith('command_conflict')) {
    return 'command_conflict';
  }
  if (commitRes.code === 'MISSING_MATERIALS' || commitRes.code === 'INSUFFICIENT_ITEMS') {
    return 'missing_ingredient';
  }
  return 'craft_failed';
}

export class CookingSystemV10 {
  constructor(options = {}) {
    this._rng = makeRng(options.seed);

    // Starter pantry ingredients (including V11 fresh farm milk, golden hen eggs, crimson tomatoes & honey pumpkins)
    this.ingredients = wrapPantryAliasProxy(
      options.sharedInventory || createStarterPantryInventory(options.initialIngredients)
    );

    // Track unlocked recipes (legacy recipe compatibility) + personally comprehended signature recipes (BotW zero-spoiler memory)
    this.unlockedRecipes = new Set();
    this.comprehendedRecipes = new Set();
    this.recipeCookCounts = {};
    this.greatSuccessCounts = {};
    for (const r of CULINARY_RECIPES) {
      if (r.unlockedByDefault) this.unlockedRecipes.add(r.id);
      this.recipeCookCounts[r.id] = 0;
      this.greatSuccessCounts[r.id] = 0;
    }

    // Active switchable cooking utensil (BotW 4-utensil campfire stage)
    this.activeUtensilId = normalizeCookingUtensilId(options.activeUtensilId || 'cast_iron_pot');

    // Cooked meal pouch (ready to eat individually or assemble into a 3-Course Grand Banquet)
    this.cookedDishes = [];
    this._dishSeq = 1;

    // Chef Mastery Lv.1 -> Lv.10 progression (kept 100% synced with culinaryLevel / culinaryXp)
    this.culinaryXp = 0;
    this.culinaryLevel = 1;
    this.chefXp = 0;
    this.chefLevel = 1;
    this.dubiousCookCount = 0;
    this.banquetsAssembledCount = 0;
    this.activeMealBuff = null;
    this.lastBanquetResult = null;

    // 8-Companion table affinity & cumulative link-crit synergy
    this.companionTableAffinity = {};
    for (const cid of Object.keys(COMPANION_FAVORITE_DISHES)) {
      this.companionTableAffinity[cid] = {
        affinityScore: 0,
        favoriteMealsShared: 0,
        linkCritBonusPct: 0,
      };
    }

    this.preprocessedIngredients = {};
    this.monsterPrepLedger = {};

    this._inventoryService = null;
    this._productionService = null;
    this._economyLedger = null;
    this._eventBus = options.eventBus ?? null;
    this._actorId =
      typeof options.actorId === 'string' && options.actorId.trim()
        ? options.actorId.trim()
        : 'player';
    this._hasExplicitActorId = Boolean(typeof options.actorId === 'string' && options.actorId.trim());
    this._cookingStationId =
      typeof options.stationId === 'string' && options.stationId.trim()
        ? options.stationId.trim()
        : 'station_campfire_hearth';
    this._domainCmdSeq = 1;
    this._worldClock = null;
    this._unsubscribeWorldClock = null;
    this._lastProcessedIntervalSeq = null;
    this._lastSyncedTotalGameSeconds = 0;
    this.elapsedGameSeconds = 0;
    this._gameSeconds = options.gameSeconds;
    this._worldId = isExactLifeId(options.worldId) ? options.worldId : null;
    this._completionPort = normalizeCompletionPort(options.completionPort);
    this._completionTracker = createLifeCompletionTracker();

    this._onDishCookedCallbacks = [];
    this._onFact = typeof options.onFact === 'function' ? options.onFact : null;
    this._factContext = typeof options.factContext === 'function' ? options.factContext : null;
    this._consumptionReceipts = new Map();
    this._activeMealReceipt = null;
    this._activeMealReceiptCorrupt = false;
    this._activeMealLegacy = null;
    this._activeMealActorId = null;

    if (options.inventoryService || options.productionService || options.economyLedger) {
      this.bindDomainServices({
        inventoryService: options.inventoryService,
        productionService: options.productionService,
        economyLedger: options.economyLedger,
        stationId: this._cookingStationId,
        seedStarterPantryIntoInventory: Boolean(options.seedStarterPantryIntoInventory),
      });
    }
    if (options.worldClock) {
      this.bindWorldClock(options.worldClock);
    }
  }

  bindDomainServices(services = {}) {
    if (!services || typeof services !== 'object') return this;
    if (typeof services.actorId === 'string' && services.actorId.trim()) {
      this._actorId = services.actorId.trim();
      this._hasExplicitActorId = true;
    }
    if (typeof services.stationId === 'string' && services.stationId.trim()) {
      this._cookingStationId = services.stationId.trim();
    }
    if (services.inventoryService !== undefined) {
      this._inventoryService = services.inventoryService || null;
      if (this._inventoryService && typeof this._inventoryService.hasActor === 'function') {
        if (!this._inventoryService.hasActor(this._actorId)) {
          this._inventoryService.ensureActor(this._actorId, []);
        }
        if (services.seedStarterPantryIntoInventory === true) {
          const starterBatch = [];
          for (const [ingId, qty] of Object.entries(this.ingredients)) {
            if (qty > 0) starterBatch.push({ itemId: ingId, quantity: qty });
          }
          if (starterBatch.length > 0) {
            this._inventoryService.addItems(this._actorId, starterBatch);
          }
        }
      }
    }
    if (services.productionService !== undefined) {
      this._productionService = services.productionService || null;
      if (this._productionService && typeof this._productionService.getStation === 'function') {
        if (!this._productionService.getStation(this._cookingStationId)) {
          this._productionService.registerStation(this._cookingStationId, { domain: 'cooking' });
        }
      }
    }
    if (services.economyLedger !== undefined) {
      this._economyLedger = services.economyLedger || null;
    }
    if (services.eventBus !== undefined) {
      this._eventBus = services.eventBus || null;
    }
    if (services.onFact !== undefined) {
      this._onFact = typeof services.onFact === 'function' ? services.onFact : null;
    }
    if (services.factContext !== undefined) {
      this._factContext = typeof services.factContext === 'function' ? services.factContext : null;
    }
    if (services.worldId !== undefined) {
      this._worldId = isExactLifeId(services.worldId) ? services.worldId : null;
    }
    if (services.completionPort !== undefined) {
      this._completionPort = normalizeCompletionPort(services.completionPort);
    }
    return this;
  }

  getCompletionEvidence(sourceId) {
    if (!isExactLifeId(sourceId)) return null;
    return this._completionTracker.evidenceBySourceId.get(sourceId) ?? null;
  }

  getPendingCompletions() {
    return Object.freeze(this._completionTracker.pending.slice());
  }

  flushPendingCompletions() {
    return flushLifePendingCompletions(this._completionTracker, this._completionPort, this._worldId);
  }

  getCompletionGaps() {
    return Object.freeze(this._completionTracker.gaps.slice());
  }

  getLegacyProfessionBaseline() {
    if (!this._hasExplicitActorId || !isExactLifeId(this._actorId)) return null;
    return Object.freeze({
      actorId: this._actorId,
      professionId: 'cooking',
      xp: this.culinaryXp,
      level: this.culinaryLevel,
    });
  }

  _getCurrentGameSeconds() {
    if (this._worldClock && typeof this._worldClock.getTotalGameSeconds === 'function') {
      return this._worldClock.getTotalGameSeconds();
    }
    return this._gameSeconds?.() ?? this.elapsedGameSeconds;
  }

  bindWorldClock(worldClock) {
    this.unbindWorldClock();
    if (!worldClock || typeof worldClock.subscribe !== 'function') return this;
    const view = typeof worldClock.asReadonly === 'function' ? worldClock.asReadonly() : worldClock;
    this._worldClock = view;
    const nowSec = typeof view.getTotalGameSeconds === 'function' ? view.getTotalGameSeconds() : 0;
    this.elapsedGameSeconds = nowSec;
    this._lastSyncedTotalGameSeconds = nowSec;
    this._unsubscribeWorldClock = view.subscribe({
      onTimeAdvanced: (interval) => this.onTimeInterval(interval),
    });
    return this;
  }

  unbindWorldClock() {
    if (typeof this._unsubscribeWorldClock === 'function') {
      this._unsubscribeWorldClock();
    }
    this._unsubscribeWorldClock = null;
    this._worldClock = null;
    return this;
  }

  onTimeInterval(interval) {
    if (!interval || typeof interval !== 'object') return this.activeMealBuff;
    const fromSec = Math.floor(Number(interval.fromSec));
    const toSec = Math.floor(Number(interval.toSec));
    if (!Number.isFinite(fromSec) || !Number.isFinite(toSec) || toSec <= fromSec) {
      return this.activeMealBuff;
    }
    if (
      interval.sequence !== undefined &&
      this._lastProcessedIntervalSeq === interval.sequence &&
      this._lastSyncedTotalGameSeconds === toSec
    ) {
      return this.activeMealBuff;
    }
    this._lastProcessedIntervalSeq = interval.sequence ?? null;
    this._lastSyncedTotalGameSeconds = toSec;
    const elapsedSec = toSec - fromSec;
    this.elapsedGameSeconds = toSec;

    if (this.activeMealBuff && typeof this.activeMealBuff.remainingGameSeconds === 'number') {
      if (this.activeMealBuff.thermalStatus &&
          !activeMealTemperature(this.activeMealBuff.thermalStatus, toSec)) {
        this.activeMealBuff.thermalStatus = null;
      }
      this.activeMealBuff.remainingGameSeconds = Math.max(
        0,
        this.activeMealBuff.remainingGameSeconds - elapsedSec
      );
      if (this.activeMealBuff.remainingGameSeconds <= 0) {
        this.activeMealBuff = null;
        clearActiveMealMeta(this);
      } else if (
        this._activeMealLegacy &&
        typeof this._activeMealLegacy.savedAtGameSec === 'number'
      ) {
        const nextSavedAt = Math.min(toSec, this._activeMealLegacy.savedAtGameSec + elapsedSec);
        this._activeMealLegacy = Object.freeze({
          ...this._activeMealLegacy,
          savedAtGameSec: nextSavedAt === 0 ? 0 : nextSavedAt,
        });
      }
    }
    return this.activeMealBuff;
  }

  _getCandidateInventoryIdsForIngredient(canonicalId) {
    const ids = [canonicalId];
    if (typeof PANTRY_INGREDIENT_ALIASES === 'object' && PANTRY_INGREDIENT_ALIASES) {
      for (const [aliasKey, mappedCanonical] of Object.entries(PANTRY_INGREDIENT_ALIASES)) {
        if (mappedCanonical === canonicalId && !ids.includes(aliasKey)) {
          ids.push(aliasKey);
        }
      }
    }
    return ids;
  }

  _buildAuthoritativeConsumedSpec(neededByCanonical) {
    if (!this._inventoryService) return { ok: true, consumedList: [] };
    const consumedList = [];
    for (const [canonicalId, requiredQty] of Object.entries(neededByCanonical)) {
      let remaining = requiredQty;
      const candidateIds = this._getCandidateInventoryIdsForIngredient(canonicalId);
      for (const candId of candidateIds) {
        if (remaining <= 0) break;
        const have = this._inventoryService.getItemCount(this._actorId, candId);
        if (have > 0) {
          const take = Math.min(have, remaining);
          consumedList.push({ itemId: candId, quantity: take });
          remaining -= take;
        }
      }
      if (remaining > 0) {
        return {
          ok: false,
          missingIngredientId: canonicalId,
          available: requiredQty - remaining,
          required: requiredQty,
        };
      }
    }
    return { ok: true, consumedList };
  }

  _validateCookCommandId(cookContext) {
    if (cookContext == null || typeof cookContext !== 'object') {
      return { ok: true, commandId: null };
    }
    const desc = Object.getOwnPropertyDescriptor(cookContext, 'commandId');
    if (!desc) return { ok: true, commandId: null };
    if (!Object.prototype.hasOwnProperty.call(desc, 'value')) {
      return { ok: false, reason: 'invalid_command', messageZh: '无效的烹饪命令编号。' };
    }
    if (desc.value === undefined) return { ok: true, commandId: null };
    if (typeof desc.value !== 'string' || desc.value.trim().length === 0) {
      return { ok: false, reason: 'invalid_command', messageZh: '无效的烹饪命令编号。' };
    }
    return { ok: true, commandId: desc.value.trim() };
  }

  _captureCookRollbackState() {
    return {
      activeUtensilId: this.activeUtensilId,
      unlockedRecipes: new Set(this.unlockedRecipes),
      comprehendedRecipes: new Set(this.comprehendedRecipes),
      recipeCookCounts: { ...this.recipeCookCounts },
      greatSuccessCounts: { ...this.greatSuccessCounts },
      dubiousCookCount: this.dubiousCookCount,
      culinaryXp: this.culinaryXp,
      chefXp: this.chefXp,
      culinaryLevel: this.culinaryLevel,
      chefLevel: this.chefLevel,
      dishSeq: this._dishSeq,
      preprocessedIngredients: { ...this.preprocessedIngredients },
      monsterPrepLedger: JSON.parse(JSON.stringify(this.monsterPrepLedger)),
    };
  }

  _restoreCookRollbackState(snapshot) {
    if (!snapshot) return;
    this.activeUtensilId = snapshot.activeUtensilId;
    this.unlockedRecipes = snapshot.unlockedRecipes;
    this.comprehendedRecipes = snapshot.comprehendedRecipes;
    this.recipeCookCounts = snapshot.recipeCookCounts;
    this.greatSuccessCounts = snapshot.greatSuccessCounts;
    this.dubiousCookCount = snapshot.dubiousCookCount;
    this.culinaryXp = snapshot.culinaryXp;
    this.chefXp = snapshot.chefXp;
    this.culinaryLevel = snapshot.culinaryLevel;
    this.chefLevel = snapshot.chefLevel;
    this._dishSeq = snapshot.dishSeq;
    this.preprocessedIngredients = snapshot.preprocessedIngredients;
    this.monsterPrepLedger = snapshot.monsterPrepLedger;
  }

  _buildCookReplayPayload(cached, cookContext, expectedItemId, recipe = null) {
    const produced = Array.isArray(cached.produced) ? cached.produced : [];
    const matchedEntry =
      produced.length === 1 && (!expectedItemId || produced[0].itemId === expectedItemId)
        ? produced[0]
        : null;
    if (!matchedEntry) {
      return {
        ok: false,
        reason: 'command_conflict',
        code: 'CRAFT_FAILED',
        messageZh: '同命令编号已用于其他料理。',
      };
    }
    const instProp = readExplicitCookInstanceId(cookContext);
    if (instProp.invalid) {
      return { ok: false, reason: 'invalid_instance_id', code: 'CRAFT_FAILED', messageZh: '无效的物品实例标识。' };
    }
    if (instProp.present && instProp.value !== matchedEntry.instanceId) {
      return {
        ok: false,
        reason: 'command_conflict',
        code: 'CRAFT_FAILED',
        messageZh: '同命令编号已绑定其他物品实例。',
      };
    }
    const receipt = cached.idempotentReplay === true && Object.isFrozen(cached)
      ? cached
      : Object.freeze({ ...cached, idempotentReplay: true });
    const existingDish = matchedEntry.instanceId
      ? this.cookedDishes.find((d) => d.instanceId === matchedEntry.instanceId || d.uid === matchedEntry.instanceId) ?? null
      : this.cookedDishes.find((d) => d.itemId === matchedEntry.itemId && d.instanceId === undefined) ?? null;
    return {
      ok: true,
      idempotentReplay: true,
      isDubious: Boolean(existingDish?.isDubious),
      isEmergentDish: Boolean(existingDish?.isEmergentDish),
      isSignatureRecipe: Boolean(existingDish?.isSignatureRecipe ?? recipe),
      isGreatSuccess: Boolean(existingDish?.isGreatSuccess),
      utensilId: existingDish?.utensilId ?? cookContext?.utensilId ?? this.activeUtensilId,
      recipe,
      dish: existingDish,
      receipt,
      mealConsumption: null,
      messageZh: existingDish
        ? `已复用同命令烹饪回执：《${existingDish.displayName || existingDish.name}》。`
        : '已复用同命令烹饪回执。',
    };
  }

  _resolveCachedCookReplay(cookContext, expectedItemId, recipe = null) {
    if (!this._productionService || typeof this._productionService.getReceipt !== 'function') {
      return null;
    }
    const cmdCheck = this._validateCookCommandId(cookContext);
    if (!cmdCheck.ok || !cmdCheck.commandId) return null;
    const cached = this._productionService.getReceipt(cmdCheck.commandId);
    if (!cached) return null;
    const stationId = cookContext?.stationId || this._cookingStationId;
    const cachedActorId = Array.isArray(cached.events) && cached.events[0] ? cached.events[0].actorId : null;
    if (
      cached.ok !== true ||
      cached.stationId !== stationId ||
      (cachedActorId && cachedActorId !== this._actorId)
    ) {
      return {
        ok: false,
        reason: 'command_conflict',
        code: cached.code || 'CRAFT_FAILED',
        messageZh: '同命令编号已用于其他烹饪事务。',
      };
    }
    return this._buildCookReplayPayload(cached, cookContext, expectedItemId, recipe);
  }

  _handleCookCommitResult(commitRes, cookContext, expectedItemId, recipe = null) {
    if (!commitRes.ok) {
      this._restoreCookRollbackState(cookContext._cookRollbackState);
      return {
        ok: false,
        reason: mapCookCommitFailureReason(commitRes),
        code: commitRes.code,
        messageZh: commitRes.reason || '烹饪提交库存失败。',
      };
    }
    if (commitRes.idempotentReplay === true) {
      this._restoreCookRollbackState(cookContext._cookRollbackState);
      return this._buildCookReplayPayload(commitRes, cookContext, expectedItemId, recipe);
    }
    return null;
  }

  _commitCookedDishToDomainServices(consumedList, dishInstance, cookContext = {}) {
    if (!this._inventoryService && !this._productionService) {
      return { ok: true };
    }
    const instProp = readExplicitCookInstanceId(cookContext);
    if (
      instProp.invalid ||
      (instProp.present && !isValidCookInstanceId(instProp.value, dishInstance.itemId, dishInstance.recipeId))
    ) {
      return { ok: false, code: 'CRAFT_FAILED', reason: 'invalid_instance_id' };
    }
    const wantsInstance = Boolean(dishInstance.thermalStatus) || instProp.present;
    const requestedInstanceId = instProp.present ? instProp.value : dishInstance.uid;
    if (wantsInstance && !isValidCookInstanceId(requestedInstanceId, dishInstance.itemId, dishInstance.recipeId)) {
      return { ok: false, code: 'CRAFT_FAILED', reason: 'invalid_instance_id' };
    }
    const canPrecheckDuplicate =
      !this._productionService || typeof this._productionService.getReceipt === 'function';
    if (
      wantsInstance &&
      canPrecheckDuplicate &&
      this.cookedDishes.some((d) => d.instanceId === requestedInstanceId || d.uid === requestedInstanceId)
    ) {
      return {
        ok: false,
        code: 'DUPLICATE_INSTANCE',
        reason: `Duplicate instanceId "${requestedInstanceId}" in cooked dish pouch`,
      };
    }
    const producedItem = wantsInstance
      ? { itemId: dishInstance.itemId, quantity: 1, instanceId: requestedInstanceId }
      : { itemId: dishInstance.itemId, quantity: 1 };
    const cmdId = typeof cookContext.commandId === 'string' && cookContext.commandId.trim()
      ? cookContext.commandId.trim()
      : `cmd_cook_dish_${this._domainCmdSeq++}`;
    const stationId = cookContext.stationId || this._cookingStationId;
    if (this._productionService && typeof this._productionService.commit === 'function') {
      const prodRes = this._productionService.commit({
        commandId: cmdId,
        actorId: this._actorId,
        stationId,
        domain: 'cooking',
        autoRegisterStation: true,
        consumed: consumedList,
        produced: [producedItem],
        elapsedGameSeconds: 0,
      });
      if (!prodRes || prodRes.ok !== true) {
        return prodRes || { ok: false, code: 'CRAFT_FAILED', reason: 'craft_failed' };
      }
      if (prodRes.idempotentReplay === true) {
        return prodRes;
      }
      const receiptInstanceId = extractProducedInstanceId(
        prodRes.produced,
        dishInstance.itemId,
        wantsInstance ? requestedInstanceId : null
      );
      if (wantsInstance) {
        if (!receiptInstanceId) {
          if (dishInstance.thermalStatus) {
            dishInstance.thermalStatus = null;
          }
          return {
            ok: false,
            code: 'CRAFT_FAILED',
            reason: 'missing_instance_receipt',
            receipt: prodRes,
          };
        }
        dishInstance.instanceId = receiptInstanceId;
        dishInstance.uid = receiptInstanceId;
      } else {
        if (!Array.isArray(prodRes.produced) || prodRes.produced.length === 0) {
          return {
            ok: false,
            code: 'CRAFT_FAILED',
            reason: 'missing_produced_receipt',
            receipt: prodRes,
          };
        }
        if (receiptInstanceId) {
          dishInstance.instanceId = receiptInstanceId;
          dishInstance.uid = receiptInstanceId;
        }
      }
      return prodRes;
    }
    const savepoint = this._inventoryService.createSavepoint();
    if (consumedList.length > 0) {
      const rem = this._inventoryService.removeItems(this._actorId, consumedList);
      if (!rem || rem.ok !== true) {
        this._inventoryService.rollbackToSavepoint(savepoint);
        return rem || { ok: false, code: 'MISSING_MATERIALS', reason: 'missing_ingredient' };
      }
    }
    const hasExplicitCookCmd = typeof cookContext.commandId === 'string' && cookContext.commandId.trim().length > 0;
    const add = this._inventoryService.addItems(
      this._actorId,
      [producedItem],
      hasExplicitCookCmd ? { commandId: cmdId } : {}
    );
    if (!add || add.ok !== true) {
      this._inventoryService.rollbackToSavepoint(savepoint);
      return add || { ok: false, code: 'INVENTORY_FULL', reason: 'inventory_full' };
    }
    const committedProduced = Array.isArray(add.addedEntries)
      ? add.addedEntries.map((entry) => ({
          itemId: entry.id ?? entry.itemId,
          quantity: entry.quantity,
          ...(entry.instanceId !== undefined ? { instanceId: entry.instanceId } : {}),
        }))
      : [producedItem];
    if (add.idempotentReplay === true) {
      this._inventoryService.rollbackToSavepoint(savepoint);
      return {
        ok: true,
        idempotentReplay: true,
        consumed: consumedList,
        produced: committedProduced,
        commandId: add.commandId || cmdId,
        committedRevision: add.committedRevision,
        events: Array.isArray(add.events) ? add.events : [],
      };
    }
    const receiptInstanceId = extractProducedInstanceId(
      add.addedEntries,
      dishInstance.itemId,
      wantsInstance ? requestedInstanceId : null
    );
    if (wantsInstance) {
      if (!receiptInstanceId) {
        this._inventoryService.rollbackToSavepoint(savepoint);
        return { ok: false, code: 'CRAFT_FAILED', reason: 'missing_instance_receipt' };
      }
      dishInstance.instanceId = receiptInstanceId;
      dishInstance.uid = receiptInstanceId;
    } else if (receiptInstanceId) {
      dishInstance.instanceId = receiptInstanceId;
      dishInstance.uid = receiptInstanceId;
    }
    return {
      ok: true,
      idempotentReplay: false,
      consumed: consumedList,
      produced: committedProduced,
      commandId: add.commandId || cmdId,
      committedRevision: add.committedRevision,
      events: Array.isArray(add.events) ? add.events : [],
    };
  }

  _emitCookCompletion(commitReceipt, cookContext, dishInstance, xpGained, isDubious = false) {
    if (!this._completionPort) return { emitted: false, projectionFailed: false };
    if (isDubious) {
      recordLifeCompletionGap(this._completionTracker, this._completionPort, {
        reason: 'dubious_cooking_excluded',
        domain: 'cooking',
        operation: 'cook_dish',
        commandId: commitReceipt?.commandId ?? cookContext?.commandId ?? null,
      });
      return { emitted: false, projectionFailed: false, gap: true };
    }
    let commitInfo;
    if (commitReceipt && commitReceipt.ok === true) {
      if (this._productionService && typeof this._productionService.commit === 'function') {
        const stationId = cookContext?.stationId || this._cookingStationId;
        const stationDomain = this._productionService.getStation?.(stationId)?.domain || 'cooking';
        commitInfo = {
          ok: true,
          idempotentReplay: commitReceipt.idempotentReplay === true,
          hasAuthoritativeReceipt: true,
          ...extractCommitMeta(commitReceipt, 'production', {
            commandId: cookContext?.commandId,
            stationId,
            actorId: this._actorId,
            domain: stationDomain,
          }),
          produced: freezeProducedItemsList(commitReceipt.produced),
        };
      } else if (this._inventoryService) {
        commitInfo = {
          ok: true,
          idempotentReplay: commitReceipt.idempotentReplay === true,
          hasAuthoritativeReceipt: true,
          ...extractCommitMeta(commitReceipt, 'inventory', {
            commandId: cookContext?.commandId,
            actorId: this._actorId,
            domain: 'cooking',
          }),
          produced: freezeProducedItemsList(commitReceipt.produced),
        };
      } else {
        commitInfo = { ok: true, idempotentReplay: false, hasAuthoritativeReceipt: false, domain: 'cooking' };
      }
    } else {
      commitInfo = { ok: true, idempotentReplay: false, hasAuthoritativeReceipt: false, domain: 'cooking' };
    }
    return emitLifeCompletionReceipt({
      tracker: this._completionTracker,
      port: this._completionPort,
      worldId: this._worldId,
      actorId: this._actorId,
      operation: 'cook_dish',
      commitInfo,
      evidence: {
        produced: commitInfo.produced ?? freezeProducedItemsList([{ itemId: dishInstance?.itemId, quantity: 1 }]),
        count: 1,
        xpDelta: xpGained,
        legacyXpTotal: this.culinaryXp,
        legacyLevel: this.culinaryLevel,
      },
    });
  }

  dispose() {
    this.unbindWorldClock();
    this._onDishCookedCallbacks.length = 0;
    this._onFact = null;
    this._factContext = null;
    this._eventBus = null;
    this._completionPort = null;
    this._worldId = null;
    resetLifeCompletionTracker(this._completionTracker);
    this._consumptionReceipts.clear();
    clearActiveMealMeta(this);
    REDEEMED_SERVINGS_BY_COOKING.delete(this);
    LEGACY_SERVINGS_BY_COOKING.delete(this);
    DINING_BRIDGES_BY_COOKING.delete(this);
  }

  preprocessMonsterIngredient(ingredientId, prepContext = {}) {
    const canonicalId = normalizeCookingIngredientId(ingredientId) || String(ingredientId || '').trim();
    const check = evaluateMonsterIngredientPreprocessCheck(
      canonicalId,
      { ...prepContext, chefLevel: prepContext.chefLevel ?? this.chefLevel },
      this._rng
    );
    if (!check.isMonsterIngredient) return check;

    const availableInPantry = this.getIngredientCount(canonicalId);
    const requestedCount = Math.max(1, Math.floor(Number(prepContext.count || 1)));
    const effectiveUnits = availableInPantry > 0 ? Math.min(availableInPantry, requestedCount) : requestedCount;

    if (check.prepSuccess) {
      this.preprocessedIngredients[canonicalId] =
        (this.preprocessedIngredients[canonicalId] || 0) + effectiveUnits;
      this.monsterPrepLedger[canonicalId] = {
        lastPrepSuccess: true,
        lastRoll: check.totalRoll,
        dc: check.dc,
        bypassedByGear: check.bypassedByGear,
      };
      this.addChefXp(6);
    } else {
      this.monsterPrepLedger[canonicalId] = {
        lastPrepSuccess: false,
        lastRoll: check.totalRoll,
        dc: check.dc,
        bypassedByGear: false,
        residualPenalty: check.residualPenalty,
      };
    }

    return {
      ...check,
      countProcessed: check.prepSuccess ? effectiveUnits : 0,
      preparedStock: this.preprocessedIngredients[canonicalId] || 0,
    };
  }

  getPreprocessedIngredientCount(ingredientId) {
    const canonicalId = normalizeCookingIngredientId(ingredientId) || ingredientId;
    return this.preprocessedIngredients[canonicalId] || 0;
  }

  _resolveMonsterPrepForUsedIngredients(usedIngredients = [], cookContext = {}) {
    const monsterIds = usedIngredients.filter((id) => Boolean(MONSTER_CULINARY_INGREDIENTS[id]));
    if (monsterIds.length === 0) {
      return {
        hasMonsterIngredients: false,
        monsterIngredientIds: [],
        preprocessedIds: [],
        unprocessedIds: [],
        allPreprocessed: false,
        monsterPrepState: 'NONE',
        prepMultiplier: 1.0,
        flavorMultiplier: 1.0,
        hasResidualToxinOrBitterness: false,
        residualDebuff: null,
      };
    }

    const preprocessedIds = [];
    const unprocessedIds = [];
    const hazardDetails = [];
    let totalInitPenalty = 0;
    let totalMoralePenalty = 0;

    for (const mId of monsterIds) {
      const mDef = MONSTER_CULINARY_INGREDIENTS[mId];
      let isPrepared = Boolean(cookContext.preprocessed === true);

      if (!isPrepared && (this.preprocessedIngredients[mId] || 0) > 0) {
        this.preprocessedIngredients[mId] -= 1;
        isPrepared = true;
      } else if (!isPrepared && cookContext.autoPreprocess) {
        const autoRes = this.preprocessMonsterIngredient(mId, cookContext);
        if (autoRes.prepSuccess && (this.preprocessedIngredients[mId] || 0) > 0) {
          this.preprocessedIngredients[mId] -= 1;
          isPrepared = true;
        }
      }

      if (isPrepared) {
        preprocessedIds.push(mId);
      } else {
        unprocessedIds.push(mId);
        const pen = mDef.rawResidualPenalty || { initiativePenalty: -1, bitternessMoralePenalty: -10 };
        totalInitPenalty += Number(pen.initiativePenalty || -1);
        totalMoralePenalty += Number(pen.bitternessMoralePenalty || -10);
        hazardDetails.push({
          ingredientId: mId,
          ingredientName: mDef.name,
          hazardType: mDef.rawHazardType,
          descriptionZh: mDef.rawHazardDescZh,
        });
      }
    }

    const allPreprocessed = unprocessedIds.length === 0;
    const residualDebuff = allPreprocessed
      ? null
      : {
          mildParalysisOrBitterness: true,
          initiativePenalty: Math.max(-4, totalInitPenalty),
          concentrationCheckPenalty: -1,
          bitternessMoralePenalty: Math.max(-35, totalMoralePenalty),
          hazards: hazardDetails,
          summaryZh: `未完成魔物生态去毒预处理（${hazardDetails.map((h) => h.ingredientName).join('、')}），附带轻微麻痹与苦涩后味（先攻 ${Math.max(-4, totalInitPenalty)}，士气 ${Math.max(-35, totalMoralePenalty)}）`,
        };

    return {
      hasMonsterIngredients: true,
      monsterIngredientIds: monsterIds,
      preprocessedIds,
      unprocessedIds,
      allPreprocessed,
      monsterPrepState: allPreprocessed ? 'PREPROCESSED_OPTIMAL' : 'UNPROCESSED_RESIDUAL',
      prepMultiplier: allPreprocessed ? 2.0 : 1.0,
      flavorMultiplier: allPreprocessed ? 2.0 : 0.65,
      hasResidualToxinOrBitterness: !allPreprocessed,
      residualDebuff,
    };
  }

  onDishCooked(cb) {
    if (typeof cb === 'function') this._onDishCookedCallbacks.push(cb);
    return this;
  }

  normalizeIngredientId(rawId) {
    return normalizeCookingIngredientId(rawId);
  }

  addIngredient(ingredientId, count = 1) {
    const canonicalId = normalizeCookingIngredientId(ingredientId);
    if (!canonicalId || !COOKING_INGREDIENTS[canonicalId]) return false;
    const delta = Math.trunc(Number(count) || 0);
    if (this._inventoryService) {
      if (delta > 0) {
        const res = this._inventoryService.addItems(this._actorId, [
          { itemId: canonicalId, quantity: delta },
        ]);
        if (!res.ok) return false;
      } else if (delta < 0) {
        const spec = this._buildAuthoritativeConsumedSpec({ [canonicalId]: Math.abs(delta) });
        if (!spec.ok) return false;
        const res = this._inventoryService.removeItems(this._actorId, spec.consumedList);
        if (!res.ok) return false;
      }
      this.ingredients[canonicalId] = this.getIngredientCount(canonicalId);
      return true;
    }
    this.ingredients[canonicalId] = Math.max(0, (this.ingredients[canonicalId] || 0) + delta);
    return true;
  }

  getIngredientCount(ingredientId) {
    const canonicalId = normalizeCookingIngredientId(ingredientId) || ingredientId;
    if (this._inventoryService) {
      const candidateIds = this._getCandidateInventoryIdsForIngredient(canonicalId);
      let total = 0;
      for (const cid of candidateIds) {
        total += this._inventoryService.getItemCount(this._actorId, cid);
      }
      return total;
    }
    return this.ingredients[canonicalId] || 0;
  }

  /**
   * Awards Chef Mastery XP and updates synced chefLevel / culinaryLevel (Lv.1 -> Lv.10).
   * Each Chef Mastery level grants +3% Royal 3-Star Great Success probability and +2 bonus dish Temp HP ceiling!
   */
  addChefXp(xpAmount = 0) {
    const gain = Math.max(0, Number(xpAmount) || 0);
    this.culinaryXp += gain;
    this.chefXp = this.culinaryXp;
    const computedLevel = Math.min(10, 1 + Math.floor(Math.sqrt(this.culinaryXp / 50)));
    this.culinaryLevel = computedLevel;
    this.chefLevel = computedLevel;
    return this.getChefMasteryInfo();
  }

  getChefMasteryInfo() {
    const lvl = clamp(this.chefLevel || this.culinaryLevel || 1, 1, 10);
    const nextLevelXp = lvl >= 10 ? null : lvl * lvl * 50;
    return {
      chefLevel: lvl,
      culinaryLevel: lvl,
      chefXp: this.culinaryXp,
      culinaryXp: this.culinaryXp,
      nextLevelXp,
      titleZh: CHEF_MASTERY_TITLES[lvl - 1] || CHEF_MASTERY_TITLES[0],
      royalThreeStarChanceBonusPct: lvl * 3, // +3% per level (3% at Lv.1 -> 30% at Lv.10)
      bonusTempHpCeiling: (lvl - 1) * 2, // +2 Temp HP ceiling per level gained above Lv.1 (up to +18 Temp HP at Lv.10)
    };
  }

  setActiveUtensil(utensilId) {
    this.activeUtensilId = normalizeCookingUtensilId(utensilId);
    return COOKING_UTENSILS[this.activeUtensilId];
  }

  getActiveUtensil() {
    return COOKING_UTENSILS[this.activeUtensilId] || COOKING_UTENSILS.cast_iron_pot;
  }

  getComprehendedRecipes() {
    return CULINARY_RECIPES.filter(
      (r) => this.comprehendedRecipes.has(r.id) || (this.recipeCookCounts[r.id] || 0) > 0
    );
  }

  unlockRecipe(recipeId) {
    if (!RECIPES_BY_ID[recipeId]) return false;
    const wasNew = !this.unlockedRecipes.has(recipeId) || !this.comprehendedRecipes.has(recipeId);
    this.unlockedRecipes.add(recipeId);
    this.comprehendedRecipes.add(recipeId);
    return wasNew;
  }

  unlockRandomHiddenRecipe() {
    const locked = CULINARY_RECIPES.filter((r) => !this.unlockedRecipes.has(r.id));
    if (locked.length === 0) return null;
    const picked = locked[Math.floor(this._rng() * locked.length)];
    this.unlockedRecipes.add(picked.id);
    this.comprehendedRecipes.add(picked.id);
    return picked;
  }

  findNearestCauldron(playerPos, maxDistanceM = 6.0) {
    if (!playerPos) return null;
    let best = null;
    let bestDist = maxDistanceM;
    for (const st of COOKING_STATIONS) {
      const d = Math.hypot((playerPos.x || 0) - st.x, (playerPos.z || 0) - st.z);
      if (d <= bestDist) {
        bestDist = d;
        best = st;
      }
    }
    return best ? { station: best, distanceM: round1(bestDist) } : null;
  }

  /**
   * Matches 2~3 free-form ingredients (supporting Farm/Husbandry aliases!) against all 56 recipes.
   */
  matchFreeFormRecipe(ingredientIds = []) {
    if (!Array.isArray(ingredientIds) || ingredientIds.length < 2 || ingredientIds.length > 3) {
      return null;
    }
    const cleaned = ingredientIds
      .map((id) => normalizeCookingIngredientId(id))
      .filter((id) => Boolean(id && COOKING_INGREDIENTS[id]));
    if (cleaned.length < 2) return null;

    const sortedInput = cleaned.slice().sort();

    // Pass 1: Exact ingredient multiset match against any of the 56 recipes
    for (const recipe of CULINARY_RECIPES) {
      const sortedRec = recipe.ingredients.slice().sort();
      if (
        sortedRec.length === sortedInput.length &&
        sortedRec.every((id, idx) => id === sortedInput[idx])
      ) {
        return recipe;
      }
    }

    // Pass 2: Specificity-ranked tag/ID Free-Form R&D rules
    const inputDefs = cleaned.map((id) => COOKING_INGREDIENTS[id]);

    const matchesToken = (ingDef, token) => {
      if (token.startsWith('tag:')) {
        const tag = token.slice(4);
        return ingDef.tags.includes(tag);
      }
      return ingDef.id === token;
    };

    let bestRecipe = null;
    let bestScore = -1;

    for (const recipe of CULINARY_RECIPES) {
      const rule = recipe.freeFormRule;
      if (!rule) continue;
      if (cleaned.length < (rule.minCount || 2)) continue;

      const groups = rule.requiredAnyIdsOrTags || [];
      const usedIndices = new Set();
      let allGroupsSatisfied = true;
      let exactIdHits = 0;

      for (const groupTokens of groups) {
        let matchedIdx = -1;
        for (let i = 0; i < inputDefs.length; i++) {
          if (usedIndices.has(i)) continue;
          if (groupTokens.includes(inputDefs[i].id)) {
            matchedIdx = i;
            exactIdHits += 2;
            break;
          }
        }
        if (matchedIdx === -1) {
          for (let i = 0; i < inputDefs.length; i++) {
            if (usedIndices.has(i)) continue;
            if (groupTokens.some((tok) => matchesToken(inputDefs[i], tok))) {
              matchedIdx = i;
              exactIdHits += 1;
              break;
            }
          }
        }
        if (matchedIdx === -1) {
          allGroupsSatisfied = false;
          break;
        }
        usedIndices.add(matchedIdx);
      }

      if (!allGroupsSatisfied) continue;

      let clashPenalty = 0;
      for (let i = 0; i < inputDefs.length; i++) {
        if (!usedIndices.has(i)) {
          const extra = inputDefs[i];
          if (recipe.ingredients.includes(extra.id)) {
            exactIdHits += 3;
          } else if (
            extra.category === 'seasoning' ||
            extra.category === 'dairy' ||
            extra.category === 'vegetable' ||
            extra.category === 'forage'
          ) {
            exactIdHits += 0.5;
          } else {
            clashPenalty += 25;
          }
        }
      }

      if (clashPenalty >= 25) continue;

      const score = (rule.priority || 50) + exactIdHits * 6;
      if (score > bestScore) {
        bestScore = score;
        bestRecipe = recipe;
      }
    }

    return bestRecipe;
  }

  /**
   * Matches 1~5 ingredients + specific utensil against the 56 royal signature recipes.
   * Requires BOTH ingredient set correspondence AND the recipe's matching physical utensil!
   */
  matchSignatureRecipeForUtensil(utensilId, normalizedIds = []) {
    if (!Array.isArray(normalizedIds) || normalizedIds.length < 2 || normalizedIds.length > 5) {
      return null;
    }
    const targetUtensil = normalizeCookingUtensilId(utensilId);
    const sortedInput = normalizedIds.slice().sort();
    const uniqueInputSet = new Set(normalizedIds);

    // Pass 1: Exact multiset + exact preferred utensil match
    for (const recipe of CULINARY_RECIPES) {
      if (resolveRecipePreferredUtensil(recipe) !== targetUtensil) continue;
      const sortedRec = recipe.ingredients.slice().sort();
      if (
        sortedRec.length === sortedInput.length &&
        sortedRec.every((id, idx) => id === sortedInput[idx])
      ) {
        return { recipe, extraPortions: 0 };
      }
    }

    // Pass 2: Stacked extra portions of the exact signature recipe ingredients in the matching utensil (e.g. 2x Trout + Lemongrass + Sea Salt in Copper Skillet)
    for (const recipe of CULINARY_RECIPES) {
      if (resolveRecipePreferredUtensil(recipe) !== targetUtensil) continue;
      const recSet = new Set(recipe.ingredients);
      if (
        recSet.size === uniqueInputSet.size &&
        normalizedIds.length >= recipe.ingredients.length &&
        Array.from(recSet).every((id) => uniqueInputSet.has(id))
      ) {
        const counts = {};
        for (const id of normalizedIds) counts[id] = (counts[id] || 0) + 1;
        const reqCounts = {};
        for (const id of recipe.ingredients) reqCounts[id] = (reqCounts[id] || 0) + 1;
        if (Object.entries(reqCounts).every(([id, q]) => (counts[id] || 0) >= q)) {
          return {
            recipe,
            extraPortions: Math.max(0, normalizedIds.length - recipe.ingredients.length),
          };
        }
      }
    }

    return null;
  }

  /**
   * Mode 1: Recipe Quick-Cook (食谱一键精烹 — preserved for full save & API compatibility).
   */
  cookByRecipe(recipeId, cookContext = {}) {
    const recipe = RECIPES_BY_ID[recipeId];
    if (!recipe) {
      return { ok: false, reason: 'unknown_recipe', messageZh: '未找到该食谱记录。' };
    }
    const cmdCheck = this._validateCookCommandId(cookContext);
    if (!cmdCheck.ok) return cmdCheck;
    const instProp = readExplicitCookInstanceId(cookContext);
    if (
      instProp.invalid ||
      (instProp.present && !isValidCookInstanceId(instProp.value, `dish_${recipe.id}`, recipe.id))
    ) {
      return { ok: false, reason: 'invalid_instance_id', messageZh: '无效的物品实例标识。' };
    }
    const cachedReplay = this._resolveCachedCookReplay(cookContext, `dish_${recipe.id}`, recipe);
    if (cachedReplay) return cachedReplay;
    if (!this.unlockedRecipes.has(recipeId) && !cookContext.allowLocked) {
      return {
        ok: false,
        reason: 'recipe_locked',
        messageZh: `《${recipe.name}》尚未领悟，可投入对应素材与炊具亲手试烹发掘！`,
      };
    }

    const needed = {};
    for (const ingId of recipe.ingredients) {
      needed[ingId] = (needed[ingId] || 0) + 1;
    }
    for (const [ingId, qty] of Object.entries(needed)) {
      const currentHave = this.getIngredientCount(ingId);
      if (currentHave < qty) {
        const ingName = COOKING_INGREDIENTS[ingId]?.name || ingId;
        return {
          ok: false,
          reason: 'missing_ingredient',
          missingIngredientId: ingId,
          messageZh: `食材不足：缺少【${ingName}】（需要 ${qty}，当前 ${currentHave}）。`,
        };
      }
    }

    let authoritativeConsumedList = null;
    if (this._inventoryService) {
      const built = this._buildAuthoritativeConsumedSpec(needed);
      if (!built.ok) {
        const ingName = COOKING_INGREDIENTS[built.missingIngredientId]?.name || built.missingIngredientId;
        return {
          ok: false,
          reason: 'missing_ingredient',
          missingIngredientId: built.missingIngredientId,
          messageZh: `食材不足：缺少【${ingName}】（需要 ${built.required}，当前 ${built.available}）。`,
        };
      }
      authoritativeConsumedList = built.consumedList;
    } else {
      for (const [ingId, qty] of Object.entries(needed)) {
        this.ingredients[ingId] -= qty;
      }
    }

    const cookRollbackState = authoritativeConsumedList ? this._captureCookRollbackState() : null;
    const wasNewMemory = !this.comprehendedRecipes.has(recipe.id);
    this.comprehendedRecipes.add(recipe.id);
    const preferredUtensil = resolveRecipePreferredUtensil(recipe);

    return this._finalizeCookedRecipe(
      recipe,
      {
        ...cookContext,
        utensilId: cookContext.utensilId || preferredUtensil,
        _authoritativeConsumedList: authoritativeConsumedList,
        _cookRollbackState: cookRollbackState,
      },
      false,
      wasNewMemory
    );
  }

  /**
   * BotW-Style Multi-Utensil x 1~5 Ingredient Emergent Cooking Engine:
   * - Supports 4 switchable utensils (cast_iron_pot, charcoal_grill, stone_oven, copper_skillet)
   * - Supports 1 ~ 5 ingredients (including stacked portions of the same ingredient!)
   * - Exact utensil + signature recipe match -> Direct Royal Signature Dish / Great Success Crit + Comprehended Memory unlock!
   * - Any valid 1~5 culinary ingredient mix -> Dynamic BotW emergent dish name + utensil-specialized tactical buffs!
   * - Incompatible raw monster parts / ore / dry salt-only -> Dubious fallback "微妙的焦糊杂烩" (micro HP heal)!
   */
  cookWithUtensilAndIngredients(utensilId, ingredientIds = [], cookContext = {}) {
    if (!Array.isArray(ingredientIds) || ingredientIds.length < 1 || ingredientIds.length > 5) {
      return {
        ok: false,
        reason: 'invalid_ingredient_count',
        messageZh: '每次生火烹调请投入 1 至 5 份素材入器皿！',
      };
    }

    const cmdCheck = this._validateCookCommandId(cookContext);
    if (!cmdCheck.ok) return cmdCheck;
    const instProp = readExplicitCookInstanceId(cookContext);
    if (instProp.invalid || (instProp.present && !isValidCookInstanceId(instProp.value))) {
      return { ok: false, reason: 'invalid_instance_id', messageZh: '无效的物品实例标识。' };
    }
    const cachedReplay = this._resolveCachedCookReplay(cookContext, null);
    if (cachedReplay) return cachedReplay;

    const prevUtensilId = this.activeUtensilId;
    const canonicalUtensilId = normalizeCookingUtensilId(
      utensilId || cookContext.utensilId || cookContext.technique || this.activeUtensilId || 'cast_iron_pot'
    );
    this.activeUtensilId = canonicalUtensilId;
    const utensilDef = COOKING_UTENSILS[canonicalUtensilId] || COOKING_UTENSILS.cast_iron_pot;

    const normalizedIds = [];
    const neededCulinary = {};
    const monsterPartIds = [];

    for (const rawId of ingredientIds) {
      if (isRawMonsterOrInedibleMaterial(rawId)) {
        monsterPartIds.push(String(rawId).trim());
        continue;
      }
      const ingId = normalizeCookingIngredientId(rawId);
      if (!ingId || !COOKING_INGREDIENTS[ingId]) {
        return {
          ok: false,
          reason: 'unknown_ingredient',
          ingredientId: rawId,
          messageZh: `无法识别的素材：${String(rawId)}`,
        };
      }
      normalizedIds.push(ingId);
      neededCulinary[ingId] = (neededCulinary[ingId] || 0) + 1;
    }

    // Validate stock for all culinary pantry ingredients
    for (const [ingId, qty] of Object.entries(neededCulinary)) {
      const currentHave = this.getIngredientCount(ingId);
      if (currentHave < qty) {
        const ingName = COOKING_INGREDIENTS[ingId]?.name || ingId;
        return {
          ok: false,
          reason: 'missing_ingredient',
          missingIngredientId: ingId,
          messageZh: `行囊中【${ingName}】数量不足（需 ${qty}，现有 ${currentHave}）。`,
        };
      }
    }

    let authoritativeConsumedList = null;
    if (this._inventoryService) {
      const built = this._buildAuthoritativeConsumedSpec(neededCulinary);
      if (!built.ok) {
        const ingName = COOKING_INGREDIENTS[built.missingIngredientId]?.name || built.missingIngredientId;
        return {
          ok: false,
          reason: 'missing_ingredient',
          missingIngredientId: built.missingIngredientId,
          messageZh: `行囊中【${ingName}】数量不足（需 ${built.required}，现有 ${built.available}）。`,
        };
      }
      authoritativeConsumedList = built.consumedList.slice();
      for (const mId of monsterPartIds) {
        if (this._inventoryService.getItemCount(this._actorId, mId) > 0) {
          authoritativeConsumedList.push({ itemId: mId, quantity: 1 });
        }
      }
      cookContext = {
        ...cookContext,
        _authoritativeConsumedList: authoritativeConsumedList,
        _cookRollbackState: { ...this._captureCookRollbackState(), activeUtensilId: prevUtensilId },
      };
    } else {
      for (const [ingId, qty] of Object.entries(neededCulinary)) {
        this.ingredients[ingId] -= qty;
      }
      for (const mId of monsterPartIds) {
        if (typeof this.ingredients[mId] === 'number' && this.ingredients[mId] > 0) {
          this.ingredients[mId] = Math.max(0, this.ingredients[mId] - 1);
        }
      }
    }

    // Check if raw monster parts were mixed in, OR if only dry salt / raw oil was dry-burned with zero food base
    const onlyDryCondiment =
      monsterPartIds.length === 0 &&
      normalizedIds.length > 0 &&
      normalizedIds.every((id) => id === 'ing_greyhaven_sea_salt' || id === 'ing_sunflower_golden_oil');

    if (monsterPartIds.length > 0 || onlyDryCondiment) {
      return this._produceDubiousFallbackDish(canonicalUtensilId, utensilDef, monsterPartIds, cookContext);
    }

    // Check if utensil + ingredients match one of the 56 Royal Signature Recipes
    const sigMatch = this.matchSignatureRecipeForUtensil(canonicalUtensilId, normalizedIds);
    if (sigMatch) {
      const { recipe, extraPortions } = sigMatch;
      const newlyUnlocked = !this.unlockedRecipes.has(recipe.id);
      const newlyComprehended = !this.comprehendedRecipes.has(recipe.id);
      this.unlockedRecipes.add(recipe.id);
      this.comprehendedRecipes.add(recipe.id);

      // Exact utensil + signature recipe directly triggers Royal Masterpiece Great Success Crit!
      return this._finalizeCookedRecipe(
        recipe,
        {
          ...cookContext,
          utensilId: canonicalUtensilId,
          technique: utensilDef.techniqueId,
          forceGreatSuccess: true,
          extraPortions,
          usedIngredients: normalizedIds.slice(),
        },
        newlyUnlocked,
        newlyComprehended
      );
    }

    // Otherwise synthesize a BotW-style Emergent Dish tailored to the chosen utensil & 1~5 ingredients!
    return this._synthesizeEmergentDish(canonicalUtensilId, utensilDef, normalizedIds, cookContext);
  }

  /**
   * Compatible alias: experimentSimmer supports both experimentSimmer(ingredientIds, cookContext)
   * and experimentSimmer(utensilId, ingredientIds, cookContext) for 1~5 ingredients.
   */
  experimentSimmer(utensilOrIngredients, maybeIngredients = null, cookContext = {}) {
    if (Array.isArray(utensilOrIngredients)) {
      const ctx = (maybeIngredients && typeof maybeIngredients === 'object' && !Array.isArray(maybeIngredients))
        ? maybeIngredients
        : cookContext;
      const utensil = ctx.utensilId || ctx.technique || this.activeUtensilId || 'cast_iron_pot';
      return this.cookWithUtensilAndIngredients(utensil, utensilOrIngredients, ctx);
    }
    return this.cookWithUtensilAndIngredients(utensilOrIngredients, maybeIngredients || [], cookContext);
  }

  /**
   * Upgraded Mode 2: Free-Form 1~5 Ingredient Cooking (delegates seamlessly to active utensil engine).
   */
  cookFreeForm(ingredientIds = [], cookContext = {}) {
    if (
      ingredientIds &&
      typeof ingredientIds === 'object' &&
      !Array.isArray(ingredientIds) &&
      Array.isArray(ingredientIds.ingredientIds)
    ) {
      return this.cookWithUtensilAndIngredients(
        ingredientIds.utensilId || cookContext.utensilId || this.activeUtensilId,
        ingredientIds.ingredientIds,
        cookContext
      );
    }
    const utensil = cookContext.utensilId || cookContext.technique || this.activeUtensilId || 'cast_iron_pot';
    return this.cookWithUtensilAndIngredients(utensil, ingredientIds, cookContext);
  }

  _produceDubiousFallbackDish(utensilId, utensilDef, monsterPartIds, cookContext = {}) {
    const healHp = DUBIOUS_FALLBACK_DISH.buffEffects.instantHealHp || 4;
    const dubiousInstance = {
      uid: `dish_inst_${this._dishSeq++}`,
      recipeId: DUBIOUS_FALLBACK_DISH.id,
      name: DUBIOUS_FALLBACK_DISH.name,
      displayName: DUBIOUS_FALLBACK_DISH.name,
      category: 'dubious',
      utensilId,
      utensilNameZh: utensilDef.nameZh,
      cookingTechnique: utensilDef.techniqueId || 'hearth_stew',
      cookingTechniqueLabelZh: utensilDef.nameZh,
      banquetCourse: null,
      isDubious: true,
      isEmergentDish: false,
      isGreatSuccess: false,
      starRating: 1,
      qualityTier: 'DUBIOUS',
      untilLongRest: false,
      itemId: `dish_${DUBIOUS_FALLBACK_DISH.id}`,
      durationGameSeconds: 0,
      durationBattles: 1,
      buffEffects: { ...DUBIOUS_FALLBACK_DISH.buffEffects },
      buffSummaryZh: DUBIOUS_FALLBACK_DISH.buffSummaryZh,
      flavorDesc:
        monsterPartIds.length > 0
          ? `${utensilDef.nameZh}里混入了不该下锅的生怪素材，腾起一团微妙的焦糊烟气，勉强能恢复 ${healHp} 点生命值。`
          : `${utensilDef.nameZh}干烧调料腾起一阵焦烟，只剩下一团微妙的焦糊杂烩，勉强能恢复 ${healHp} 点生命值。`,
    };
    let commitReceipt = null;
    if (Array.isArray(cookContext._authoritativeConsumedList)) {
      let commitRes;
      try {
        commitRes = this._commitCookedDishToDomainServices(
          cookContext._authoritativeConsumedList,
          dubiousInstance,
          cookContext
        );
      } catch {
        this._restoreCookRollbackState(cookContext._cookRollbackState);
        return { ok: false, reason: 'craft_failed', code: 'CRAFT_FAILED', messageZh: '烹饪提交库存失败。' };
      }
      const early = this._handleCookCommitResult(commitRes, cookContext, dubiousInstance.itemId, null);
      if (early) return early;
      commitReceipt = commitRes;
    }
    this.dubiousCookCount += 1;
    const updatedMastery = this.addChefXp(5);
    this.cookedDishes.push(dubiousInstance);
    const completionEmit = this._emitCookCompletion(commitReceipt, cookContext, dubiousInstance, 5, true);
    let mealConsumption = null;
    if (cookContext.autoConsume) {
      mealConsumption = this.consumeMeal(dubiousInstance, cookContext);
    }
    const payload = {
      ok: true,
      isDubious: true,
      isEmergentDish: false,
      newlyUnlockedRecipe: false,
      newlyComprehendedRecipe: false,
      utensilId,
      dish: dubiousInstance,
      ...(commitReceipt ? { receipt: commitReceipt } : {}),
      ...(completionEmit.projectionFailed ? { projectionFailed: true } : {}),
      mealConsumption,
      chefLevel: updatedMastery.chefLevel,
      culinaryLevel: updatedMastery.culinaryLevel,
      chefMastery: updatedMastery,
      messageZh: `火候失控！${utensilDef.nameZh}出锅了【${DUBIOUS_FALLBACK_DISH.name}】（微弱恢复 ${healHp} 点生命值）。`,
    };
    for (const cb of this._onDishCookedCallbacks) cb(payload);
    return payload;
  }

  _buildEmergentDishNameAndFlavor(utensilId, utensilDef, countsMap, uniqueEntries) {
    // Sort unique entries by culinary prominence: quantity bonus + role rank + rarity power
    const isOven = utensilId === 'stone_oven';
    const sorted = uniqueEntries.slice().sort((a, b) => {
      const ovenBoostA =
        isOven && (a.lex.role === 'fruit' || a.lex.role === 'sweet_veg' || a.lex.role === 'meat' || a.lex.role === 'fish')
          ? 16
          : 0;
      const ovenBoostB =
        isOven && (b.lex.role === 'fruit' || b.lex.role === 'sweet_veg' || b.lex.role === 'meat' || b.lex.role === 'fish')
          ? 16
          : 0;
      const scoreA = a.lex.rank + ovenBoostA + (a.qty - 1) * 7 + a.lex.power * 0.35;
      const scoreB = b.lex.rank + ovenBoostB + (b.qty - 1) * 7 + b.lex.power * 0.35;
      return scoreB - scoreA;
    });

    const primary = sorted[0];
    const others = sorted.slice(1);
    const rolesSet = new Set(uniqueEntries.map((e) => e.lex.role));
    const distinctMeats = uniqueEntries.filter((e) => e.lex.role === 'meat' || e.lex.role === 'poultry');
    const distinctFruits = uniqueEntries.filter((e) => e.lex.role === 'fruit' || e.lex.role === 'sweet_veg');
    const hasButter = uniqueEntries.some((e) => e.id === 'ing_fresh_cream_butter');
    const hasMilkOrCream = hasButter || rolesSet.has('milk') || rolesSet.has('cheese');
    const hasFlour = rolesSet.has('flour');
    const hasRice = rolesSet.has('rice');
    const hasSpice = rolesSet.has('spice');
    const hasHoney = rolesSet.has('honey');
    const hasEgg = rolesSet.has('egg');

    // Collect up to 2 concise modifier cues from secondary ingredients
    const pickModLabel = (entry) => {
      if (utensilId === 'copper_skillet' && entry.lex.subSkillet) return entry.lex.subSkillet;
      return entry.lex.sub;
    };
    const mergeMixedMeatInPot = utensilId === 'cast_iron_pot' && distinctMeats.length >= 2;
    const modCandidates = others.slice().sort((a, b) => {
      // Put dairy/butter/honey/spice before mushroom/herb/veg so "奶油松露" / "蜜香翡翠草莓" flows idiomatically
      const orderRole = (r) => (r === 'butter' || r === 'milk' || r === 'cheese' || r === 'honey' || r === 'brew') ? 0 : 1;
      return orderRole(a.lex.role) - orderRole(b.lex.role);
    });
    const modCues = [];
    for (const item of modCandidates) {
      if (isOven && item.lex.role === 'flour') continue;
      if (mergeMixedMeatInPot && (item.lex.role === 'meat' || item.lex.role === 'poultry')) continue;
      const cue = pickModLabel(item);
      if (cue && !modCues.includes(cue) && cue !== primary.lex.main && (!mergeMixedMeatInPot || cue !== '鲜肉')) {
        modCues.push(cue);
      }
      if (modCues.length >= 2) break;
    }
    const modPrefix = modCues.join('');
    const totalCount = Array.from(countsMap.values()).reduce((s, n) => s + n, 0);
    const isGenerousStack = primary.qty >= 3 || totalCount >= 4;

    let dishName = '';
    let flavorDesc = '';

    if (utensilId === 'cast_iron_pot') {
      const isCurry = hasSpice && (hasMilkOrCream || rolesSet.has('veg') || rolesSet.has('aromatic'));
      const mainLabel =
        distinctMeats.length >= 2 ? '鲜肉' : primary.lex.main;
      if (isCurry) {
        dishName = `铸铁${modPrefix ? modPrefix : '浓香'}咖喱烩${mainLabel}`;
      } else if (hasRice && primary.lex.role !== 'rice') {
        const nonRiceMods = modCues.filter((m) => m !== '野香米').join('');
        dishName = `铸铁${nonRiceMods}浓汤烩${mainLabel}饭`;
      } else if (primary.lex.role === 'meat' || primary.lex.role === 'poultry') {
        dishName = `铸铁${modPrefix || (isGenerousStack ? '浓汁丰盛' : '文火')}炖${mainLabel}`;
      } else if (primary.lex.role === 'fish' || primary.lex.role === 'small_fish' || primary.lex.role === 'seafood') {
        dishName = `铸铁${modPrefix || '鲜美'}慢炖${mainLabel}浓汤`;
      } else {
        dishName = `铸铁${modPrefix || '田园'}${mainLabel}浓汤`;
      }
      flavorDesc = `黑铁汤锅在篝火上咕嘟慢煨，${uniqueEntries.map((e) => e.def.name).join('、')}的醇厚精华完全融进滚烫浓汤，饮下一碗浑身暖意充盈。`;
    } else if (utensilId === 'charcoal_grill') {
      const isSkewer =
        primary.lex.role === 'small_fish' ||
        primary.lex.role === 'mushroom' ||
        primary.lex.role === 'veg' ||
        primary.lex.role === 'sweet_veg';
      const mainLabel =
        primary.qty >= 3 && primary.lex.role === 'meat' ? `厚切${primary.lex.main}` : primary.lex.main;
      if (isSkewer) {
        dishName = `果木炭烤${modPrefix || '焦香'}${mainLabel}串`;
      } else {
        dishName = `果木炭炙${modPrefix || (isGenerousStack ? '豪迈' : '直火')}${mainLabel}`;
      }
      flavorDesc = `苹果木赤炭滋滋作响，猛火将${primary.def.name}表面炙出诱人焦脆虎纹，油脂混着果木烟熏香气直钻鼻尖，令人战意高昂。`;
    } else if (utensilId === 'stone_oven') {
      if (primary.lex.role === 'meat' || primary.lex.role === 'poultry' || primary.lex.role === 'fish' || primary.lex.role === 'seafood') {
        dishName = hasFlour || hasButter
          ? `石窑${modPrefix}${primary.lex.main}酥皮派`
          : `石窑麦香焗烤${modPrefix}${primary.lex.main}`;
      } else if (distinctFruits.length > 0) {
        const fruitNames = distinctFruits.slice(0, 2).map((f) => f.lex.sub).join('');
        const honeyTag = hasHoney && !fruitNames.includes('蜜') ? '蜜香' : '';
        dishName = hasFlour
          ? `石窑${honeyTag}${fruitNames}酥派`
          : `石窑${honeyTag}${fruitNames}烤蜜挞`;
      } else if (primary.lex.role === 'flour') {
        dishName = `石窑${modPrefix || '金穗麦香'}烤欧包`;
      } else if (hasEgg && hasMilkOrCream) {
        dishName = `石窑${modPrefix}金壳烤布蕾`;
      } else {
        dishName = `石窑香草焗${modPrefix}${primary.lex.main}`;
      }
      flavorDesc = `石窑蓄热穹顶将酥皮与内馅烘至金黄蓬松，麦香与食材甘甜层层交织，绵长余韵令施法者神思澄明。`;
    } else {
      // copper_skillet (青纹银红铜煎锅)
      if (hasButter && hasEgg && uniqueEntries.every((e) => e.lex.role === 'butter' || e.lex.role === 'egg' || e.lex.role === 'pure_salt' || e.lex.role === 'herb')) {
        const herbCue = uniqueEntries.find((e) => e.lex.role === 'herb')?.lex.sub || '';
        dishName = `黄油香煎${herbCue}金壳滑蛋`;
      } else if (
        (primary.lex.role === 'fish' || primary.lex.role === 'seafood') &&
        !hasButter &&
        !rolesSet.has('pure_oil') &&
        (rolesSet.has('herb') || rolesSet.has('brew'))
      ) {
        dishName = `香草${modPrefix}清蒸${primary.lex.main}`;
      } else if (hasButter) {
        const nonButterMods = modCues.filter((m) => m !== '黄油' && m !== '奶油').join('');
        dishName = `黄油香煎${nonButterMods}${primary.lex.main}`;
      } else if (uniqueEntries.length >= 3) {
        dishName = `猛火滑炒${modPrefix}${primary.lex.main}`;
      } else {
        dishName = `热油香煎${modPrefix || '鲜嫩'}${primary.lex.main}`;
      }
      flavorDesc = `${TERM_VEINSILVER}内衬红铜煎锅导热迅捷，急火与香脂瞬间锁住${primary.def.name}的灵动鲜甜，热腾出锅佳肴入口轻盈飒爽，令步伐与反应迅疾如风。`;
    }

    return { dishName, flavorDesc, primary, sorted };
  }

  _synthesizeEmergentDish(utensilId, utensilDef, normalizedIds, cookContext = {}) {
    if (this.chefLevel !== this.culinaryLevel) {
      const synced = clamp(Math.max(this.chefLevel || 1, this.culinaryLevel || 1), 1, 10);
      this.chefLevel = synced;
      this.culinaryLevel = synced;
    }

    const countsMap = new Map();
    for (const id of normalizedIds) {
      countsMap.set(id, (countsMap.get(id) || 0) + 1);
    }

    const RARITY_SCORE = { common: 1, rare: 2, epic: 3.2, legendary: 4.8 };
    const uniqueEntries = [];
    let totalPower = 0;
    let maxRarityWeight = 1;
    const elementsFound = [];

    for (const [id, qty] of countsMap.entries()) {
      const def = COOKING_INGREDIENTS[id];
      const lex = INGREDIENT_CULINARY_LEXICON[id] || {
        main: def.name,
        sub: def.name.slice(0, 2),
        role: 'veg',
        rank: 60,
        power: 8,
        element: null,
      };
      const rWeight = RARITY_SCORE[def.rarity] || 1;
      maxRarityWeight = Math.max(maxRarityWeight, rWeight);
      // Stacked portions contribute strong power with gentle diminishing curve
      const stackFactor = 1 + (qty - 1) * 0.78;
      totalPower += lex.power * stackFactor + rWeight * 3 * qty;
      if (lex.element && !elementsFound.includes(lex.element)) {
        elementsFound.push(lex.element);
      }
      uniqueEntries.push({ id, qty, def, lex, rWeight });
    }

    const { dishName, flavorDesc } = this._buildEmergentDishNameAndFlavor(
      utensilId,
      utensilDef,
      countsMap,
      uniqueEntries
    );

    // Royal 3-Star Great Success roll for emergent dish
    const station = cookContext.stationId
      ? COOKING_STATIONS.find((s) => s.id === cookContext.stationId)
      : null;
    const stationBonus = station?.stationBonus ?? Number(cookContext.stationBonus || 1);
    const d20 =
      typeof cookContext.forcedD20 === 'number'
        ? clamp(Math.floor(cookContext.forcedD20), 1, 20)
        : 1 + Math.floor(this._rng() * 20);
    const wisOrSurvivalMod = Number(cookContext.survivalMod ?? cookContext.wisdomMod ?? 2);
    const masteryRollBonus = Math.floor((this.chefLevel - 1) * 0.75);
    const emergentDC = clamp(15 - Math.floor(normalizedIds.length * 0.5), 11, 16);
    const totalRoll = d20 + wisOrSurvivalMod + masteryRollBonus + stationBonus;

    const masteryInfo = this.getChefMasteryInfo();
    const royalChanceBonus = masteryInfo.royalThreeStarChanceBonusPct / 100;
    const passedByMasteryPct =
      typeof cookContext.forcedD20 === 'number' && cookContext.disableMasteryProc
        ? false
        : this._rng() < royalChanceBonus;

    const isGreatSuccess = Boolean(
      cookContext.forceGreatSuccess ||
        d20 === 20 ||
        totalRoll >= emergentDC ||
        passedByMasteryPct
    );
    const critMult = isGreatSuccess ? 1.5 : 1.0;
    const ingCount = normalizedIds.length;
    const tier = clamp(
      Math.round((totalPower / 24 + (maxRarityWeight >= 3 ? 1 : 0)) * 0.85),
      1,
      4
    );

    const buffEffects = {};
    const summaryParts = [];
    let durationBattles = clamp(3 + Math.floor(ingCount * 0.7), 3, 7);
    const untilLongRest = ingCount >= 2 || maxRarityWeight >= 2;

    if (utensilId === 'cast_iron_pot') {
      // 1) Cast-Iron Simmering Pot: massive HP heal + CON save + Temp HP shield
      const healHp = Math.round((7 + totalPower * 0.52 + ingCount * 2.5) * critMult);
      const tempHp = Math.round((5 + totalPower * 0.42 + ingCount * 2) * critMult) + masteryInfo.bonusTempHpCeiling;
      const conSave = clamp(Math.floor(totalPower / 22) + (isGreatSuccess ? 1 : 0), 1, 3);
      buffEffects.instantHealHp = healHp;
      buffEffects.satietyInstantHealHp = healHp;
      buffEffects.tempHp = tempHp;
      buffEffects.saveBonuses = { con: conSave };
      summaryParts.push(`立即恢复 ${healHp} 点生命`, `最大临时生命护盾 +${tempHp}`, `体质豁免 +${conSave}`);
      if (ingCount >= 3 || maxRarityWeight >= 2) {
        const regen = clamp(Math.round((1 + totalPower / 26) * critMult), 2, 6);
        buffEffects.postCombatRegenHp = regen;
        summaryParts.push(`战后回血 +${regen}`);
      }
    } else if (utensilId === 'charcoal_grill') {
      // 2) Fruitwood Charcoal Grill: Attack roll + Crit % + Armor/Poise Break efficiency
      const atkBonus = clamp(1 + Math.floor(totalPower / 32) + (isGreatSuccess ? 1 : 0), 1, 3);
      const critPct = clamp(Math.round((3 + totalPower * 0.16 + ingCount) * critMult), 4, 15);
      const poisePct = clamp(Math.round((12 + totalPower * 0.45 + ingCount * 2) * critMult), 15, 45);
      const wpnDmg = clamp(Math.round((1 + totalPower / 28) * critMult), 1, 4);
      const lightHeal = Math.round((3 + ingCount * 1.8) * critMult);
      buffEffects.allAttackBonus = atkBonus;
      buffEffects.critChancePct = critPct;
      buffEffects.poiseBreakPct = poisePct;
      buffEffects.weaponDamageFlat = wpnDmg;
      buffEffects.instantHealHp = lightHeal;
      if (masteryInfo.bonusTempHpCeiling > 0) buffEffects.tempHp = masteryInfo.bonusTempHpCeiling;
      summaryParts.push(
        `攻击检定 +${atkBonus}`,
        `暴击率 +${critPct}%`,
        `破甲削韧效率 +${poisePct}%`,
        `武器伤害 +${wpnDmg}`
      );
    } else if (utensilId === 'stone_oven') {
      // 3) Stone-Oven Artisan Hearth: Spell Save DC + Concentration advantage + Long-duration attribute saves
      const spellDc = clamp(1 + (totalPower >= 46 || isGreatSuccess ? 1 : 0), 1, 2);
      const allSave = clamp(1 + (totalPower >= 52 && isGreatSuccess ? 1 : 0), 1, 2);
      const ovenTempHp = Math.round((4 + totalPower * 0.28) * critMult) + masteryInfo.bonusTempHpCeiling;
      durationBattles = clamp(5 + ingCount + (isGreatSuccess ? 3 : 0), 6, 12);
      buffEffects.spellSaveDcBonus = spellDc;
      buffEffects.spellAttackBonus = spellDc;
      buffEffects.concentrationAdvantage = true;
      buffEffects.allSaveBonus = allSave;
      buffEffects.allAbilityCheckBonus = 1;
      buffEffects.tempHp = ovenTempHp;
      summaryParts.push(
        `法术豁免 DC +${spellDc}`,
        '维持法术专注具有优势',
        `全豁免检定 +${allSave}`,
        `临时生命 +${ovenTempHp}`
      );
    } else {
      // 4) Veinsilver-Lined Copper Skillet: Elemental Resistance + Move Speed + Initiative Bonus
      const resistList = elementsFound.length > 0
        ? elementsFound.slice(0, ingCount >= 4 ? 2 : 1)
        : [uniqueEntries.some((e) => e.def.category === 'aquatic') ? 'cold' : 'fire'];
      const moveBonus = round1(clamp((1.0 + totalPower * 0.03 + ingCount * 0.2) * (isGreatSuccess ? 1.25 : 1), 1.5, 3.5));
      const initBonus = clamp(1 + Math.floor(totalPower / 24) + (isGreatSuccess ? 1 : 0), 1, 5);
      const dexSave = clamp(1 + (isGreatSuccess ? 1 : 0), 1, 2);
      const skilletTempHp = Math.round((3 + totalPower * 0.24) * critMult) + masteryInfo.bonusTempHpCeiling;
      buffEffects.resistances = resistList;
      buffEffects.moveSpeedMeters = moveBonus;
      buffEffects.initiativeBonus = initBonus;
      buffEffects.saveBonuses = { dex: dexSave };
      buffEffects.tempHp = skilletTempHp;
      const resistNamesZh = resistList.map((r) => `${ELEMENT_RESIST_LABELS_ZH[r] || r}抗性`).join('与');
      summaryParts.push(
        `赋予${resistNamesZh}`,
        `移动力 +${moveBonus}m`,
        `先攻检定 +${initBonus}`,
        `敏捷豁免 +${dexSave}`
      );
    }

    // Neutral Enclave & Habitat Specialty Exploration / Carry-Weight Emergent Synergies (works in all 4 utensils!)
    let extraCarryKg = 0;
    let extraStaminaPct = 0;
    let extraPerception = 0;
    for (const entry of uniqueEntries) {
      if (entry.lex.carryKg) extraCarryKg += entry.lex.carryKg * (1 + (entry.qty - 1) * 0.5);
      if (entry.lex.staminaPct) extraStaminaPct = Math.max(extraStaminaPct, entry.lex.staminaPct);
      if (entry.lex.perceptionBonus) extraPerception = Math.max(extraPerception, entry.lex.perceptionBonus);
    }
    if (extraCarryKg > 0) {
      const finalCarryKg = Math.round(extraCarryKg * (isGreatSuccess ? 1.25 : 1.0));
      buffEffects.carryWeightBonusKg = (buffEffects.carryWeightBonusKg || 0) + finalCarryKg;
      summaryParts.push(`行囊负重上限 +${finalCarryKg}kg`);
    }
    if (extraStaminaPct > 0) {
      const finalStam = Math.round(extraStaminaPct * (isGreatSuccess ? 1.2 : 1.0));
      buffEffects.explorationStaminaPct = finalStam;
      summaryParts.push(`探索跋涉耐力恢复 +${finalStam}%`);
    }
    if (extraPerception > 0) {
      const finalPerc = extraPerception + (isGreatSuccess ? 1 : 0);
      buffEffects.perceptionBonus = finalPerc;
      summaryParts.push(`探索感知检定 +${finalPerc}`);
    }

    const durationNote = untilLongRest ? '持续至下次长休' : `持续 ${durationBattles} 场战斗`;
    let buffSummaryZh = `${summaryParts.join('，')}（${durationNote}）`;
    const emergentMonsterPrep = this._resolveMonsterPrepForUsedIngredients(normalizedIds, cookContext);
    let finalEmergentEffects = buffEffects;
    if (emergentMonsterPrep.allPreprocessed) {
      finalEmergentEffects = scaleMealBuffEffects(buffEffects, 2.0);
      finalEmergentEffects.monsterPreprocessedDoubleBonus = true;
      finalEmergentEffects.hasResidualToxinOrBitterness = false;
      buffSummaryZh = `【魔物生态完美预处理：风味与属性增益翻倍】${buffSummaryZh}`;
    } else if (emergentMonsterPrep.hasResidualToxinOrBitterness && emergentMonsterPrep.residualDebuff) {
      finalEmergentEffects.initiativeBonus =
        (finalEmergentEffects.initiativeBonus || 0) + emergentMonsterPrep.residualDebuff.initiativePenalty;
      finalEmergentEffects.hasResidualToxinOrBitterness = true;
      finalEmergentEffects.monsterResidualDebuff = emergentMonsterPrep.residualDebuff;
      buffSummaryZh = `${buffSummaryZh}（${emergentMonsterPrep.residualDebuff.summaryZh}）`;
    }
    const prepTag = emergentMonsterPrep.allPreprocessed ? '【完美去毒精制】' : '';
    const displayName = isGreatSuccess ? `【三星极品】${prepTag}${dishName}` : `${prepTag}${dishName}`;

    const xpGained = 10 + ingCount * 4 + tier * 5 + (isGreatSuccess ? 14 : 0);

    const dishInstance = {
      uid: `dish_inst_${this._dishSeq++}`,
      recipeId: `emergent_${utensilId}_${this._dishSeq}`,
      thermalStatus: startMealTemperature({category:utensilDef.techniqueId}, this._getCurrentGameSeconds()),
      isDungeonMeshiDish: emergentMonsterPrep.hasMonsterIngredients,
      monsterPrepState: emergentMonsterPrep.monsterPrepState,
      monsterPrepMultiplier: emergentMonsterPrep.prepMultiplier,
      hasResidualToxinOrBitterness: emergentMonsterPrep.hasResidualToxinOrBitterness,
      monsterResidualDebuff: emergentMonsterPrep.residualDebuff,
      name: dishName,
      displayName,
      category: utensilId === 'copper_skillet' ? 'pan_seared' : utensilDef.techniqueId,
      utensilId,
      utensilNameZh: utensilDef.nameZh,
      cookingTechnique: utensilDef.techniqueId,
      cookingTechniqueLabelZh: utensilDef.nameZh,
      banquetCourse: utensilDef.defaultBanquetCourse || 'main_course',
      banquetCourseLabelZh:
        BANQUET_COURSE_ROLES[utensilDef.defaultBanquetCourse || 'main_course']?.nameZh || '主菜',
      tier,
      usedIngredients: normalizedIds.slice(),
      isDubious: false,
      isEmergentDish: true,
      isSignatureRecipe: false,
      isGreatSuccess,
      isRoyalThreeStar: isGreatSuccess,
      starRating: isGreatSuccess ? 3 : tier >= 2 ? 2 : 1,
      qualityTier: isGreatSuccess ? 'GREAT_SUCCESS' : 'STANDARD',
      chefLevelAtCook: this.chefLevel,
      chefBonusTempHp: masteryInfo.bonusTempHpCeiling,
      itemId: `dish_emergent_${utensilId}_${this._dishSeq}`,
      durationGameSeconds: Math.round(
        Number(
          cookContext.durationGameSeconds ??
            (untilLongRest
              ? isGreatSuccess
                ? 43200
                : 28800
              : Math.max(1, durationBattles || 3) * 3600)
        )
      ),
      untilLongRest,
      longRestCharges: untilLongRest ? (isGreatSuccess ? 2 : 1) : 0,
      durationBattles,
      buffEffects: finalEmergentEffects,
      buffSummaryZh,
      flavorDesc,
      rollBreakdown: {
        d20,
        totalRoll,
        dc: emergentDC,
        stationBonus,
        royalChanceBonusPct: masteryInfo.royalThreeStarChanceBonusPct,
      },
    };

    let commitReceipt = null;
    if (Array.isArray(cookContext._authoritativeConsumedList)) {
      let commitRes;
      try {
        commitRes = this._commitCookedDishToDomainServices(
          cookContext._authoritativeConsumedList,
          dishInstance,
          cookContext
        );
      } catch {
        this._restoreCookRollbackState(cookContext._cookRollbackState);
        return { ok: false, reason: 'craft_failed', code: 'CRAFT_FAILED', messageZh: '烹饪提交库存失败。' };
      }
      const early = this._handleCookCommitResult(commitRes, cookContext, null, null);
      if (early) return early;
      commitReceipt = commitRes;
    }

    const updatedMastery = this.addChefXp(xpGained);
    dishInstance.chefLevelAtCook = this.chefLevel;
    this.cookedDishes.push(dishInstance);
    const completionEmit = this._emitCookCompletion(commitReceipt, cookContext, dishInstance, xpGained, false);

    let mealConsumption = null;
    if (cookContext.autoConsume) {
      mealConsumption = this.consumeMeal(dishInstance, cookContext);
    }

    const payload = {
      ok: true,
      isDubious: false,
      isEmergentDish: true,
      isSignatureRecipe: false,
      newlyUnlockedRecipe: false,
      newlyComprehendedRecipe: false,
      isGreatSuccess,
      isRoyalThreeStar: isGreatSuccess,
      starRating: dishInstance.starRating,
      utensilId,
      recipe: null,
      dish: dishInstance,
      ...(commitReceipt ? { receipt: commitReceipt } : {}),
      ...(completionEmit.projectionFailed ? { projectionFailed: true } : {}),
      mealConsumption,
      xpGained,
      chefLevel: updatedMastery.chefLevel,
      culinaryLevel: updatedMastery.culinaryLevel,
      chefMastery: updatedMastery,
      rollBreakdown: dishInstance.rollBreakdown,
      messageZh: isGreatSuccess
        ? `炉火纯青！以【${utensilDef.nameZh}】烹出三星佳肴《${displayName}》！`
        : `热气出锅！以【${utensilDef.nameZh}】烹成《${displayName}》！`,
    };

    for (const cb of this._onDishCookedCallbacks) {
      cb(payload);
    }
    return payload;
  }

  _finalizeCookedRecipe(
    recipe,
    cookContext = {},
    newlyUnlockedRecipe = false,
    newlyComprehendedRecipe = false
  ) {
    // Sync chefLevel if externally modified
    if (this.chefLevel !== this.culinaryLevel) {
      const synced = clamp(Math.max(this.chefLevel || 1, this.culinaryLevel || 1), 1, 10);
      this.chefLevel = synced;
      this.culinaryLevel = synced;
    }

    this.comprehendedRecipes.add(recipe.id);
    const utensilId = normalizeCookingUtensilId(
      cookContext.utensilId || resolveRecipePreferredUtensil(recipe)
    );
    const utensilDef = COOKING_UTENSILS[utensilId] || COOKING_UTENSILS.cast_iron_pot;

    const station = cookContext.stationId
      ? COOKING_STATIONS.find((s) => s.id === cookContext.stationId)
      : null;
    const stationBonus = station?.stationBonus ?? Number(cookContext.stationBonus || 1);
    const chosenTechnique = cookContext.technique || utensilDef.techniqueId || recipe.cookingTechnique || 'hearth_stew';
    const techniqueMatchBonus = utensilId === resolveRecipePreferredUtensil(recipe) ? 2 : 0;

    const d20 =
      typeof cookContext.forcedD20 === 'number'
        ? clamp(Math.floor(cookContext.forcedD20), 1, 20)
        : 1 + Math.floor(this._rng() * 20);
    const wisOrSurvivalMod = Number(cookContext.survivalMod ?? cookContext.wisdomMod ?? 2);
    const masteryRollBonus = Math.floor((this.chefLevel - 1) * 0.75);
    const totalRoll = d20 + wisOrSurvivalMod + masteryRollBonus + stationBonus + techniqueMatchBonus;

    const masteryInfo = this.getChefMasteryInfo();
    const royalChanceBonus = masteryInfo.royalThreeStarChanceBonusPct / 100;
    const passedByMasteryPct =
      typeof cookContext.forcedD20 === 'number' && cookContext.disableMasteryProc
        ? false
        : this._rng() < royalChanceBonus;

    const isGreatSuccess = Boolean(
      cookContext.forceGreatSuccess ||
        d20 === 20 ||
        totalRoll >= recipe.greatSuccessDC ||
        passedByMasteryPct
    );
    const usedIngredientsList = Array.isArray(cookContext.usedIngredients)
      ? cookContext.usedIngredients
      : recipe.ingredients.slice();
    const monsterPrep = this._resolveMonsterPrepForUsedIngredients(usedIngredientsList, cookContext);

    const mult = isGreatSuccess ? 1.48 : 1.0;
    const boundedPrepMult = monsterPrep.allPreprocessed ? 1.12 : (monsterPrep.prepMultiplier > 1 ? 1.12 : 1.0);
    const totalBuffMult = clamp(mult * boundedPrepMult, 0.75, 1.60);

    const scaledEffects = scaleMealBuffEffects(recipe.buffEffects, totalBuffMult);
    const extraPortions = Number(cookContext.extraPortions || 0);
    if (extraPortions > 0) {
      scaledEffects.tempHp = (scaledEffects.tempHp || 0) + extraPortions * 4;
      scaledEffects.instantHealHp = (scaledEffects.instantHealHp || 0) + extraPortions * 5;
    }
    if (masteryInfo.bonusTempHpCeiling > 0) {
      scaledEffects.tempHp = (scaledEffects.tempHp || 0) + masteryInfo.bonusTempHpCeiling;
    }
    if (monsterPrep.hasResidualToxinOrBitterness && monsterPrep.residualDebuff) {
      scaledEffects.initiativeBonus =
        (scaledEffects.initiativeBonus || 0) + monsterPrep.residualDebuff.initiativePenalty;
      scaledEffects.monsterResidualDebuff = monsterPrep.residualDebuff;
      scaledEffects.hasResidualToxinOrBitterness = true;
    } else if (monsterPrep.allPreprocessed) {
      scaledEffects.hasResidualToxinOrBitterness = false;
      scaledEffects.monsterPreprocessedDoubleBonus = true;
    }

    const baseNutrition = recipe.nutritionProfile || {
      caloriesKcal: 480 + recipe.tier * 110,
      manaContentMp: 18 + recipe.tier * 12,
      satietyScore: 68 + recipe.tier * 7,
      moraleBoost: 16 + recipe.tier * 5,
    };
    const computedNutrition = {
      caloriesKcal: Math.round(baseNutrition.caloriesKcal * (monsterPrep.allPreprocessed ? 1.15 : 1.0)),
      manaContentMp: Math.round(baseNutrition.manaContentMp * monsterPrep.prepMultiplier),
      satietyScore: Math.min(100, Math.round(baseNutrition.satietyScore * (isGreatSuccess ? 1.1 : 1.0))),
      moraleBoost: Math.max(
        1,
        Math.round(baseNutrition.moraleBoost * monsterPrep.flavorMultiplier) +
          (monsterPrep.residualDebuff ? monsterPrep.residualDebuff.bitternessMoralePenalty : 0)
      ),
    };

    const scaledBattles = Math.max(1, Math.min(6, Math.round(recipe.durationBattles * (isGreatSuccess ? 1.5 : 1.0))));
    const prepPrefix = monsterPrep.allPreprocessed ? '【完美去毒精制】' : '';
    const displayName = isGreatSuccess
      ? `【三星皇家极品】${prepPrefix}${recipe.name}`
      : `${prepPrefix}${recipe.name}`;

    const isDiscovery = Boolean(newlyUnlockedRecipe || newlyComprehendedRecipe);
    const xpGained =
      recipe.tier * 16 + (isDiscovery ? 32 : 0) + (isGreatSuccess ? 22 : 0);

    const dishInstance = {
      uid: `dish_inst_${this._dishSeq++}`,
      recipeId: recipe.id,
      name: recipe.name,
      displayName,
      category: recipe.category,
      thermalStatus: startMealTemperature(recipe, this._getCurrentGameSeconds()),
      utensilId,
      utensilNameZh: utensilDef.nameZh,
      cookingTechnique: recipe.cookingTechnique || chosenTechnique,
      cookingTechniqueLabelZh: utensilDef.nameZh,
      banquetCourse: recipe.banquetCourse || 'main_course',
      banquetCourseLabelZh:
        recipe.banquetCourseLabelZh ||
        BANQUET_COURSE_ROLES[recipe.banquetCourse || 'main_course']?.nameZh ||
        '主菜',
      tier: recipe.tier,
      usedIngredients: usedIngredientsList,
      isDungeonMeshiDish: Boolean(recipe.isDungeonMeshiRecipe || monsterPrep.hasMonsterIngredients),
      monsterPrepState: monsterPrep.monsterPrepState,
      monsterPrepMultiplier: monsterPrep.prepMultiplier,
      monsterFlavorMultiplier: monsterPrep.flavorMultiplier,
      hasResidualToxinOrBitterness: monsterPrep.hasResidualToxinOrBitterness,
      monsterResidualDebuff: monsterPrep.residualDebuff,
      nutritionProfile: computedNutrition,
      companionTasteReactions: Array.isArray(recipe.companionTasteReactions)
        ? recipe.companionTasteReactions.slice()
        : null,
      isDubious: false,
      isEmergentDish: false,
      isSignatureRecipe: true,
      isGreatSuccess,
      isRoyalThreeStar: isGreatSuccess,
      starRating: isGreatSuccess ? 3 : 2,
      qualityTier: isGreatSuccess ? 'GREAT_SUCCESS' : 'STANDARD',
      chefLevelAtCook: this.chefLevel,
      chefBonusTempHp: masteryInfo.bonusTempHpCeiling,
      itemId: `dish_${recipe.id}`,
      durationGameSeconds: Math.round(
        Number(
          cookContext.durationGameSeconds ??
            (recipe.untilLongRest
              ? isGreatSuccess
                ? 43200
                : 28800
              : Math.max(1, scaledBattles || 3) * 3600)
        )
      ),
      untilLongRest: recipe.untilLongRest,
      longRestCharges: recipe.untilLongRest ? (isGreatSuccess ? 2 : 1) : 0,
      durationBattles: scaledBattles,
      buffEffects: scaledEffects,
      buffSummaryZh: [
        isGreatSuccess ? '【皇家名菜大成功：增益与持续时间翻倍】' : '',
        monsterPrep.allPreprocessed ? '【魔物生态完美预处理：风味与属性增益翻倍】' : '',
        recipe.buffSummaryZh,
        monsterPrep.residualDebuff ? `（${monsterPrep.residualDebuff.summaryZh}）` : '',
      ].filter(Boolean).join(''),
      flavorDesc: recipe.flavorDesc,
      rollBreakdown: {
        d20,
        totalRoll,
        dc: recipe.greatSuccessDC,
        stationBonus,
        royalChanceBonusPct: masteryInfo.royalThreeStarChanceBonusPct,
      },
    };

    let commitReceipt = null;
    if (Array.isArray(cookContext._authoritativeConsumedList)) {
      let commitRes;
      try {
        commitRes = this._commitCookedDishToDomainServices(
          cookContext._authoritativeConsumedList,
          dishInstance,
          cookContext
        );
      } catch {
        this._restoreCookRollbackState(cookContext._cookRollbackState);
        return { ok: false, reason: 'craft_failed', code: 'CRAFT_FAILED', messageZh: '烹饪提交库存失败。' };
      }
      const early = this._handleCookCommitResult(commitRes, cookContext, dishInstance.itemId, recipe);
      if (early) return early;
      commitReceipt = commitRes;
    }

    this.recipeCookCounts[recipe.id] = (this.recipeCookCounts[recipe.id] || 0) + 1;
    if (isGreatSuccess) {
      this.greatSuccessCounts[recipe.id] = (this.greatSuccessCounts[recipe.id] || 0) + 1;
    }
    const updatedMastery = this.addChefXp(xpGained);
    dishInstance.chefLevelAtCook = this.chefLevel;
    this.cookedDishes.push(dishInstance);
    const completionEmit = this._emitCookCompletion(commitReceipt, cookContext, dishInstance, xpGained, false);

    let mealConsumption = null;
    if (cookContext.autoConsume) {
      mealConsumption = this.consumeMeal(dishInstance, cookContext);
    }

    const unlockBanner = isDiscovery
      ? `惊喜领悟传世名菜《${recipe.name}》，已记入料理札记！`
      : '';
    const greatBanner = isGreatSuccess
      ? '火候契合【皇家名菜大成功】，增益与持续时间翻倍！'
      : '';

    const payload = {
      ok: true,
      isDubious: false,
      isEmergentDish: false,
      isSignatureRecipe: true,
      newlyUnlockedRecipe: isDiscovery,
      newlyComprehendedRecipe: newlyComprehendedRecipe,
      isGreatSuccess,
      isRoyalThreeStar: isGreatSuccess,
      starRating: dishInstance.starRating,
      utensilId,
      recipe,
      dish: dishInstance,
      ...(commitReceipt ? { receipt: commitReceipt } : {}),
      ...(completionEmit.projectionFailed ? { projectionFailed: true } : {}),
      mealConsumption,
      xpGained,
      chefLevel: updatedMastery.chefLevel,
      culinaryLevel: updatedMastery.culinaryLevel,
      chefMastery: updatedMastery,
      rollBreakdown: dishInstance.rollBreakdown,
      messageZh: `${unlockBanner}${greatBanner}以【${utensilDef.nameZh}】烹成《${displayName}》！`.trim(),
    };

    for (const cb of this._onDishCookedCallbacks) {
      cb(payload);
    }
    return payload;
  }

  _getPublishEventBus() {
    return this._eventBus || this._inventoryService?._eventBus || null;
  }

  _publishServingFacts(entries) {
    if (!Array.isArray(entries) || entries.length === 0 || !this._onFact || !this._factContext) {
      return false;
    }
    let failed = false;
    for (let i = 0; i < entries.length; i += 1) {
      const entry = entries[i];
      if (!entry || entry.committed?.idempotentReplay === true) continue;
      try {
        const ctx = this._factContext(entry.receipt, {
          dish: entry.dish ?? null,
          status: entry.status ?? null,
          plan: entry.plan ?? null,
        });
        if (ctx != null) {
          const fact = servingFact(entry.committed, ctx);
          if (fact && fact.ok !== false) {
            this._onFact(fact);
          }
        }
      } catch {
        failed = true;
      }
    }
    return failed;
  }

  _checkDiningDishOwnership(dish) {
    if (!dish || typeof dish !== 'object') return null;
    const ids = [];
    if (isMealId(dish.uid)) ids.push(dish.uid);
    if (isMealId(dish.instanceId) && !ids.includes(dish.instanceId)) ids.push(dish.instanceId);
    const bridges = DINING_BRIDGES_BY_COOKING.get(this);
    if (bridges && bridges.size > 0) {
      for (const bridge of bridges) {
        for (const id of ids) {
          if (bridge.isDishServed?.(id) === true) return 'dish_already_served';
          if (bridge.requiresPortionCommand?.(id) === true) return 'portion_command_required';
        }
      }
    }
    if (isMealId(dish.instanceId)) {
      for (const row of this._consumptionReceipts.values()) {
        if (row?.receipt?.dishUid === dish.instanceId) {
          return 'dish_already_served';
        }
      }
    }
    return null;
  }

  _readPartyContextMeta(partyContext) {
    if (partyContext == null) {
      return { ok: true, ctx: {}, actorId: this._actorId, hasCommandId: false, commandId: null, alreadyConsumed: false };
    }
    if (typeof partyContext !== 'object' || Array.isArray(partyContext)) {
      return { ok: false, reason: 'invalid_command' };
    }
    const actorProp = readOwnMealProperty(partyContext, 'actorId');
    const cmdProp = readOwnMealProperty(partyContext, 'commandId');
    const consumedProp = readOwnMealProperty(partyContext, 'alreadyConsumedFromInventory');
    const receiptProp = readOwnMealProperty(partyContext, 'servingReceipt');
    const receiptsProp = readOwnMealProperty(partyContext, 'servingReceipts');
    const rawReceiptProp = readOwnMealProperty(partyContext, 'receipt');
    const rawReceiptsProp = readOwnMealProperty(partyContext, 'receipts');
    const suppressProp = readOwnMealProperty(partyContext, 'suppressServingReceipt');
    const servedTempProp = readOwnMealProperty(partyContext, 'servedTemperature');
    if (
      actorProp.invalid ||
      cmdProp.invalid ||
      consumedProp.invalid ||
      receiptProp.invalid ||
      receiptsProp.invalid ||
      rawReceiptProp.invalid ||
      rawReceiptsProp.invalid ||
      suppressProp.invalid ||
      servedTempProp.invalid
    ) {
      return { ok: false, reason: 'invalid_command' };
    }
    const actorId = isMealId(actorProp.value) ? actorProp.value : this._actorId;
    const hasCommandId = cmdProp.present && cmdProp.value !== undefined;
    if (hasCommandId && !isMealId(cmdProp.value)) {
      return { ok: false, reason: 'invalid_command' };
    }
    return {
      ok: true,
      ctx: partyContext,
      actorId,
      hasCommandId,
      commandId: hasCommandId ? cmdProp.value : null,
      alreadyConsumed: Boolean(consumedProp.value),
      suppressReceipt: Boolean(suppressProp.value),
      hasServedTemperature: servedTempProp.present,
      servedTemperature: servedTempProp.value,
    };
  }

  _resolveDishRemovalSpec(actorId, dish, reservedUninstanced = null) {
    if (!dish || typeof dish !== 'object') {
      return { ok: false, reason: 'dish_not_found', hasMatchingSlot: false };
    }
    if (dish.instanceId !== undefined) {
      if (!isMealId(dish.instanceId)) {
        return { ok: false, reason: 'invalid_dish_source', hasMatchingSlot: false };
      }
      const instEntry = this._inventoryService.getEntryByInstanceId?.(actorId, dish.instanceId);
      if (!instEntry || !matchesExpectedDishItemId(instEntry.id, dish)) {
        return { ok: false, reason: 'dish_not_found', hasMatchingSlot: false };
      }
      return {
        ok: true,
        spec: { itemId: instEntry.id, instanceId: dish.instanceId, quantity: 1 },
        hasMatchingSlot: true,
      };
    }
    const candDishIds = [
      ...new Set([dish.itemId, dish.recipeId ? `dish_${dish.recipeId}` : null, dish.recipeId].filter(isMealId)),
    ];
    let hasMatchingSlot = false;
    for (const cid of candDishIds) {
      const needed = reservedUninstanced ? (reservedUninstanced.get(cid) || 0) + 1 : 1;
      if (this._inventoryService.hasItem(actorId, { itemId: cid, uninstancedOnly: true }, needed)) {
        if (reservedUninstanced) {
          reservedUninstanced.set(cid, needed);
        }
        return {
          ok: true,
          spec: { itemId: cid, quantity: 1, uninstancedOnly: true },
          hasMatchingSlot: true,
        };
      }
      if (!hasMatchingSlot && this._inventoryService.hasItem(actorId, cid, 1)) {
        hasMatchingSlot = true;
      }
    }
    return { ok: false, reason: 'dish_not_found', hasMatchingSlot };
  }

  _resolveDishSlotForBanquet(uidOrDishOrRecipeId, usedIndices, seqState) {
    if (!uidOrDishOrRecipeId) return { ok: false, reason: 'dish_not_found' };
    if (typeof uidOrDishOrRecipeId === 'object') {
      if (Array.isArray(uidOrDishOrRecipeId)) return { ok: false, reason: 'dish_not_found' };
      const uidProp = readOwnMealProperty(uidOrDishOrRecipeId, 'uid');
      const instProp = readOwnMealProperty(uidOrDishOrRecipeId, 'instanceId');
      const itemProp = readOwnMealProperty(uidOrDishOrRecipeId, 'itemId');
      const recProp = readOwnMealProperty(uidOrDishOrRecipeId, 'recipeId');
      const dubProp = readOwnMealProperty(uidOrDishOrRecipeId, 'isDubious');
      if (uidProp.invalid || instProp.invalid || itemProp.invalid || recProp.invalid || dubProp.invalid) {
        return { ok: false, reason: 'invalid_command' };
      }
      const reqUid = uidProp.present && uidProp.value !== undefined ? uidProp.value : null;
      const reqInst = instProp.present && instProp.value !== undefined ? instProp.value : null;
      const reqItem = itemProp.present && itemProp.value !== undefined ? itemProp.value : null;
      const reqRec = recProp.present && recProp.value !== undefined ? recProp.value : null;
      if (
        (reqUid !== null && !isMealId(reqUid)) ||
        (reqInst !== null && !isMealId(reqInst)) ||
        (reqItem !== null && !isMealId(reqItem)) ||
        (reqRec !== null && !isMealId(reqRec))
      ) {
        return { ok: false, reason: 'invalid_command' };
      }
      const verifyMatch = (d) => {
        if (reqInst !== null && d.instanceId !== reqInst) return false;
        if (reqItem !== null) {
          if (d.itemId) {
            if (d.itemId !== reqItem) return false;
          } else if (d.recipeId && reqItem !== `dish_${d.recipeId}` && reqItem !== d.recipeId) {
            return false;
          }
        }
        if (reqRec !== null && d.recipeId !== reqRec) return false;
        if (dubProp.present && dubProp.value !== undefined && Boolean(dubProp.value) !== isDubiousDishRecord(d)) {
          return false;
        }
        return true;
      };
      if (reqUid !== null) {
        const hits = [];
        for (let i = 0; i < this.cookedDishes.length; i += 1) {
          if (this.cookedDishes[i]?.uid === reqUid) hits.push(i);
        }
        if (hits.length > 1) return { ok: false, reason: 'ambiguous_dish' };
        if (hits.length === 1) {
          const idx = hits[0];
          if (usedIndices.has(idx)) return { ok: false, reason: 'duplicate_dish_instance' };
          const pouchDish = this.cookedDishes[idx];
          if (!verifyMatch(pouchDish)) return { ok: false, reason: 'dish_mismatch' };
          usedIndices.add(idx);
          return { ok: true, dish: pouchDish, pouchIndex: idx, fromPouch: true };
        }
        return { ok: false, reason: 'dish_not_found' };
      }
      if (reqInst !== null) {
        const hits = [];
        for (let i = 0; i < this.cookedDishes.length; i += 1) {
          if (this.cookedDishes[i]?.instanceId === reqInst) hits.push(i);
        }
        if (hits.length > 1) return { ok: false, reason: 'ambiguous_dish' };
        if (hits.length === 1) {
          const idx = hits[0];
          if (usedIndices.has(idx)) return { ok: false, reason: 'duplicate_dish_instance' };
          const pouchDish = this.cookedDishes[idx];
          if (!verifyMatch(pouchDish)) return { ok: false, reason: 'dish_mismatch' };
          usedIndices.add(idx);
          return { ok: true, dish: pouchDish, pouchIndex: idx, fromPouch: true };
        }
        return { ok: false, reason: 'dish_not_found' };
      }
      if (reqItem !== null || reqRec !== null) {
        const idx = this.cookedDishes.findIndex(
          (d, i) => !usedIndices.has(i) && d && d.instanceId === undefined && verifyMatch(d)
        );
        if (idx >= 0) {
          usedIndices.add(idx);
          return { ok: true, dish: this.cookedDishes[idx], pouchIndex: idx, fromPouch: true };
        }
      }
      return { ok: false, reason: 'dish_not_found' };
    }
    if (typeof uidOrDishOrRecipeId !== 'string' || !isMealId(uidOrDishOrRecipeId)) {
      return { ok: false, reason: 'dish_not_found' };
    }
    const key = uidOrDishOrRecipeId;
    const exactHits = [];
    for (let i = 0; i < this.cookedDishes.length; i += 1) {
      const d = this.cookedDishes[i];
      if (d && (d.uid === key || (d.instanceId && d.instanceId === key))) {
        exactHits.push(i);
      }
    }
    if (exactHits.length > 1) return { ok: false, reason: 'ambiguous_dish' };
    if (exactHits.length === 1) {
      const idx = exactHits[0];
      if (usedIndices.has(idx)) return { ok: false, reason: 'duplicate_dish_instance' };
      usedIndices.add(idx);
      return { ok: true, dish: this.cookedDishes[idx], pouchIndex: idx, fromPouch: true };
    }
    const uninstancedIdx = this.cookedDishes.findIndex(
      (d, i) =>
        !usedIndices.has(i) &&
        d &&
        d.instanceId === undefined &&
        (d.recipeId === key || d.itemId === key)
    );
    if (uninstancedIdx >= 0) {
      usedIndices.add(uninstancedIdx);
      return { ok: true, dish: this.cookedDishes[uninstancedIdx], pouchIndex: uninstancedIdx, fromPouch: true };
    }
    if (this._inventoryService && RECIPES_BY_ID[key]) {
      const rec = RECIPES_BY_ID[key];
      const syntheticUid = `banquet_direct_${seqState.nextSeq}`;
      seqState.nextSeq += 1;
      return {
        ok: true,
        pouchIndex: -1,
        fromPouch: false,
        dish: {
          uid: syntheticUid,
          recipeId: rec.id,
          itemId: `dish_${rec.id}`,
          name: rec.name,
          displayName: rec.name,
          category: rec.category,
          cookingTechnique: rec.cookingTechnique || 'hearth_stew',
          banquetCourse: rec.banquetCourse || 'main_course',
          banquetCourseLabelZh: rec.banquetCourseLabelZh || '主菜',
          tier: rec.tier,
          isDubious: false,
          isGreatSuccess: false,
          starRating: 2,
          qualityTier: 'STANDARD',
          untilLongRest: rec.untilLongRest,
          longRestCharges: 1,
          durationBattles: rec.durationBattles,
          buffEffects: JSON.parse(JSON.stringify(rec.buffEffects)),
          buffSummaryZh: rec.buffSummaryZh,
        },
      };
    }
    return { ok: false, reason: 'dish_not_found' };
  }

  /**
   * V11 Three-Course Grand Banquet (三道式全席盛宴):
   * Combines { appetizerUid, mainCourseUid, dessertUid } (前菜/汤品 + 主菜 + 烘焙甜点)
   * to trigger 【圆桌美食交响共鸣】 (Round-Table Culinary Symphony):
   * - Fuses core attribute buffs across all 3 courses
   * - Grants party-wide All Saves +1, Poise Break Efficiency +20%, and Satiety HP Heal/Regen
   * - Unlocks the highest-tier Perfect Ending of the South-Quay Guild Hearth Diplomacy Encounter!
   */
  assembleThreeCourseBanquet(
    selection = {},
    partyContext = {}
  ) {
    const meta = this._readPartyContextMeta(partyContext);
    if (!meta.ok) {
      return { ok: false, reason: meta.reason, messageZh: '无效的宴席命令参数。' };
    }
    if (meta.alreadyConsumed) {
      return { ok: false, reason: 'unverified_deduction', messageZh: '无法验证该宴席料理的已扣库存来路。' };
    }
    if (!selection || typeof selection !== 'object' || Array.isArray(selection)) {
      return {
        ok: false,
        reason: 'missing_course_dish',
        messageZh: '摆设三道式全席盛宴需集齐【前菜/汤品】【主菜】【烘焙甜点】三道料理！',
      };
    }
    const appProp = readOwnMealProperty(selection, 'appetizerUid');
    const mainProp = readOwnMealProperty(selection, 'mainCourseUid');
    const desProp = readOwnMealProperty(selection, 'dessertUid');
    if (appProp.invalid || mainProp.invalid || desProp.invalid) {
      return { ok: false, reason: 'invalid_command', messageZh: '无效的宴席料理标识。' };
    }
    const appetizerUid = appProp.value;
    const mainCourseUid = mainProp.value;
    const dessertUid = desProp.value;
    if (!appetizerUid || !mainCourseUid || !dessertUid) {
      return {
        ok: false,
        reason: 'missing_course_dish',
        messageZh: '摆设三道式全席盛宴需集齐【前菜/汤品】【主菜】【烘焙甜点】三道料理！',
      };
    }

    const actorId = meta.actorId;
    const explicitCommandId = meta.commandId;
    if (explicitCommandId) {
      if (this._consumptionReceipts.has(servingKey({ actorId, commandId: explicitCommandId }))) {
        return { ok: false, reason: 'command_conflict', messageZh: '该宴席命令编号已被其他餐食记录占用。' };
      }
      const rawInputs = [appetizerUid, mainCourseUid, dessertUid];
      const courseCmdIds = [0, 1, 2].map((i) => `${explicitCommandId}${BANQUET_COURSE_SUFFIX}${i}`);
      const storedRows = courseCmdIds.map((cid) => this._consumptionReceipts.get(servingKey({ actorId, commandId: cid })));
      if (storedRows.some((row) => row !== undefined)) {
        if (storedRows.some((row) => row === undefined)) {
          return { ok: false, reason: 'command_conflict', messageZh: '宴席重放命令记录不完整或冲突。' };
        }
        const replayReceipts = [];
        for (let i = 0; i < 3; i += 1) {
          const matchStatus = matchesBanquetReplayCourse(rawInputs[i], storedRows[i]);
          if (matchStatus === 'invalid') {
            return { ok: false, reason: 'invalid_command', messageZh: '无效的宴席料理标识。' };
          }
          if (matchStatus !== 'match') {
            return { ok: false, reason: 'command_conflict', messageZh: '相同宴席命令编号不能指向不同料理。' };
          }
          const replayCheck = commitServing({
            command: {
              actorId,
              commandId: courseCmdIds[i],
              dishUid: storedRows[i].command.dishUid,
              expectedRevision: 0,
            },
            state: { receipts: this._consumptionReceipts },
          });
          if (!replayCheck.ok || !replayCheck.receipt) {
            return {
              ok: false,
              reason: replayCheck.reason || 'command_conflict',
              messageZh: '宴席重放命令校验失败。',
            };
          }
          replayReceipts.push(replayCheck.receipt);
        }
        const frozenReplayReceipts = Object.freeze(replayReceipts);
        return {
          ok: true,
          idempotentReplay: true,
          isThreeCourseBanquet: true,
          receipts: frozenReplayReceipts,
          receipt: frozenReplayReceipts[0],
          courses: frozenReplayReceipts.map((r) => ({ uid: r.dishUid, recipeId: r.recipeId })),
          xpGained: 0,
          activeMealBuff: this.activeMealBuff,
        };
      }
    }

    const usedIndices = new Set();
    const seqState = { nextSeq: this._dishSeq };
    const appSlot = this._resolveDishSlotForBanquet(appetizerUid, usedIndices, seqState);
    if (!appSlot.ok) {
      return {
        ok: false,
        reason: appSlot.reason,
        messageZh: '所选三道式宴席中有料理不在餐盒或食谱记录中。',
      };
    }
    const mainSlot = this._resolveDishSlotForBanquet(mainCourseUid, usedIndices, seqState);
    if (!mainSlot.ok) {
      return {
        ok: false,
        reason: mainSlot.reason,
        messageZh: '所选三道式宴席中有料理不在餐盒或食谱记录中。',
      };
    }
    const desSlot = this._resolveDishSlotForBanquet(dessertUid, usedIndices, seqState);
    if (!desSlot.ok) {
      return {
        ok: false,
        reason: desSlot.reason,
        messageZh: '所选三道式宴席中有料理不在餐盒或食谱记录中。',
      };
    }

    const appetizer = appSlot.dish;
    const mainCourse = mainSlot.dish;
    const dessert = desSlot.dish;
    const slots = [appSlot, mainSlot, desSlot];
    const courses = [appetizer, mainCourse, dessert];

    if (
      (appetizer.uid && (appetizer.uid === mainCourse.uid || appetizer.uid === dessert.uid)) ||
      (mainCourse.uid && mainCourse.uid === dessert.uid)
    ) {
      return {
        ok: false,
        reason: 'duplicate_dish_instance',
        messageZh: '同一份料理不能重复摆入多个宴席席位！',
      };
    }
    const seenInstances = new Set();
    for (const dish of courses) {
      if (dish.instanceId !== undefined) {
        if (!isMealId(dish.instanceId)) {
          return { ok: false, reason: 'invalid_dish_source', messageZh: '所选宴席料理实例标识无效。' };
        }
        if (seenInstances.has(dish.instanceId)) {
          return {
            ok: false,
            reason: 'duplicate_dish_instance',
            messageZh: '同一份料理不能重复摆入多个宴席席位！',
          };
        }
        seenInstances.add(dish.instanceId);
      }
    }

    if (courses.some((d) => isDubiousDishRecord(d))) {
      return {
        ok: false,
        reason: 'dubious_dish_in_banquet',
        messageZh: '【焦黑不可名状杂烩】无法端上三道式全席盛宴餐桌！',
      };
    }

    const resolveCourseRole = (dish) => {
      if (dish.banquetCourse) return dish.banquetCourse;
      const rec = RECIPES_BY_ID[dish.recipeId];
      if (rec?.banquetCourse) return rec.banquetCourse;
      if (dish.category === 'guild_soup') return 'appetizer_soup';
      if (dish.category === 'stone_oven_bake' || dish.category === 'hearth_bake') return 'dessert_bake';
      return 'main_course';
    };

    const roleA = resolveCourseRole(appetizer);
    const roleM = resolveCourseRole(mainCourse);
    const roleD = resolveCourseRole(dessert);
    const distinctRoles = new Set([roleA, roleM, roleD]);
    const distinctCategories = new Set([appetizer.category, mainCourse.category, dessert.category]);

    if (distinctRoles.size < 3 && distinctCategories.size < 3) {
      return {
        ok: false,
        reason: 'duplicate_course_category',
        messageZh:
          '三道式全席盛宴必须由【前菜/汤品 + 主菜 + 烘焙甜点】三道不同品类的料理搭配而成，方能触发圆桌美食交响共鸣！',
      };
    }

    // Verify ownership/provenance and prepare removal specs in original pouch order.
    const slotsInPouchOrder = slots
      .slice()
      .sort(
        (a, b) =>
          (a.pouchIndex >= 0 ? a.pouchIndex : Number.MAX_SAFE_INTEGER) -
          (b.pouchIndex >= 0 ? b.pouchIndex : Number.MAX_SAFE_INTEGER)
      );
    for (const slot of slotsInPouchOrder) {
      const ownershipIssue = this._checkDiningDishOwnership(slot.dish);
      if (ownershipIssue) {
        return {
          ok: false,
          reason: ownershipIssue,
          messageZh: '所选宴席料理已上桌或需通过分餐命令享用。',
        };
      }
    }

    const courseUids = courses.map((c) => {
      if (isMealId(c.instanceId)) return c.instanceId;
      if (isMealId(c.uid) && c.uid !== c.recipeId) return c.uid;
      const generated = `banquet_course_${seqState.nextSeq}`;
      seqState.nextSeq += 1;
      return generated;
    });
    if (new Set(courseUids).size !== courses.length) {
      return {
        ok: false,
        reason: 'duplicate_dish_instance',
        messageZh: '同一份料理不能重复摆入多个宴席席位！',
      };
    }

    const removeBatch = [];
    if (this._inventoryService) {
      const reservedUninstanced = new Map();
      for (const slot of slotsInPouchOrder) {
        const specRes = this._resolveDishRemovalSpec(actorId, slot.dish, reservedUninstanced);
        if (!specRes.ok) {
          return {
            ok: false,
            reason: specRes.reason,
            messageZh: '背包中缺少所选宴席料理，无法开席。',
          };
        }
        removeBatch.push(specRes.spec);
      }
    }

    const invSavepoint = this._inventoryService ? this._inventoryService.createSavepoint() : null;
    const beforeState = {
      cookedDishes: this.cookedDishes.slice(),
      companionTableAffinity: JSON.parse(JSON.stringify(this.companionTableAffinity)),
      culinaryXp: this.culinaryXp,
      chefXp: this.chefXp,
      culinaryLevel: this.culinaryLevel,
      chefLevel: this.chefLevel,
      banquetsAssembledCount: this.banquetsAssembledCount,
      activeMealBuff: this.activeMealBuff,
      lastBanquetResult: this.lastBanquetResult,
      dishSeq: this._dishSeq,
      domainCmdSeq: this._domainCmdSeq,
      receiptKeys: new Set(this._consumptionReceipts.keys()),
      activeMealMeta: captureActiveMealMeta(this),
    };
    const restoreBanquetState = () => {
      if (invSavepoint && this._inventoryService) {
        this._inventoryService.rollbackToSavepoint(invSavepoint);
      }
      this.cookedDishes = beforeState.cookedDishes;
      this.companionTableAffinity = beforeState.companionTableAffinity;
      this.culinaryXp = beforeState.culinaryXp;
      this.chefXp = beforeState.chefXp;
      this.culinaryLevel = beforeState.culinaryLevel;
      this.chefLevel = beforeState.chefLevel;
      this.banquetsAssembledCount = beforeState.banquetsAssembledCount;
      this.activeMealBuff = beforeState.activeMealBuff;
      this.lastBanquetResult = beforeState.lastBanquetResult;
      this._dishSeq = beforeState.dishSeq;
      this._domainCmdSeq = beforeState.domainCmdSeq;
      for (const k of Array.from(this._consumptionReceipts.keys())) {
        if (!beforeState.receiptKeys.has(k)) {
          this._consumptionReceipts.delete(k);
        }
      }
      restoreActiveMealMeta(this, beforeState.activeMealMeta);
    };

    let deferredEvents = [];
    const commitFactEntries = [];
    let result;
    try {
      if (this._inventoryService) {
        const rem = this._inventoryService.removeItems(actorId, removeBatch, { suppressBusPublish: true });
        if (!verifyRemovedDishBatch(removeBatch, rem)) {
          restoreBanquetState();
          return {
            ok: false,
            reason: 'dish_not_found',
            messageZh: '背包中缺少所选宴席料理，无法开席。',
          };
        }
        if (Array.isArray(rem.events)) deferredEvents = rem.events;
      }

      // Remove the consumed cooked dishes from cookedDishes pouch (descending index order)
      const sortedRemove = Array.from(usedIndices).sort((a, b) => b - a);
      for (const idx of sortedRemove) {
        this.cookedDishes.splice(idx, 1);
      }
      this._dishSeq = seqState.nextSeq;

      // Fuse core attribute buffs from all 3 dishes!
      const fused = {
        tempHp: 0,
        acBonus: 0,
        allAttackBonus: 0,
        rangedAttackBonus: 0,
        spellAttackBonus: 0,
        spellSaveDcBonus: 0,
        meleeDamageFlatAvg: 0,
        weaponDamageFlat: 0,
        poiseBreakPct: 0,
        critChancePct: 0,
        critBonusFlatDamage: 0,
        darkvisionMeters: 0,
        moveSpeedMeters: 0,
        initiativeBonus: 0,
        allAbilityCheckBonus: 0,
        allSaveBonus: 0,
        partyLinkCritPct: 0,
        postCombatRegenHp: 0,
        instantHealHp: 0,
        restoreSpellSlotLevel: 0,
        restoreSpellSlotCount: 0,
        concentrationAdvantage: false,
        frightenedSaveAdvantage: false,
        saveBonuses: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 },
        skillBonuses: {},
        abilityCheckBonuses: {},
        resistances: [],
      };

      const additiveKeys = [
        'tempHp',
        'acBonus',
        'allAttackBonus',
        'rangedAttackBonus',
        'spellAttackBonus',
        'spellSaveDcBonus',
        'meleeDamageFlatAvg',
        'weaponDamageFlat',
        'poiseBreakPct',
        'critChancePct',
        'critBonusFlatDamage',
        'moveSpeedMeters',
        'initiativeBonus',
        'allAbilityCheckBonus',
        'allSaveBonus',
        'partyLinkCritPct',
        'postCombatRegenHp',
        'instantHealHp',
        'restoreSpellSlotCount',
      ];

      let bestMeleeDice = null;
      for (const dish of courses) {
        const eff = dish.buffEffects || {};
        for (const k of additiveKeys) {
          if (typeof eff[k] === 'number') {
            fused[k] = round1(fused[k] + eff[k]);
          }
        }
        if (typeof eff.darkvisionMeters === 'number') {
          fused.darkvisionMeters = Math.max(fused.darkvisionMeters, eff.darkvisionMeters);
        }
        if (typeof eff.restoreSpellSlotLevel === 'number') {
          fused.restoreSpellSlotLevel = Math.max(fused.restoreSpellSlotLevel, eff.restoreSpellSlotLevel);
        }
        if (eff.meleeDamageDice) {
          bestMeleeDice = eff.meleeDamageDice;
        }
        if (eff.concentrationAdvantage) fused.concentrationAdvantage = true;
        if (eff.frightenedSaveAdvantage) fused.frightenedSaveAdvantage = true;
        if (Array.isArray(eff.resistances)) {
          for (const res of eff.resistances) {
            if (!fused.resistances.includes(res)) fused.resistances.push(res);
          }
        }
        if (eff.saveBonuses && typeof eff.saveBonuses === 'object') {
          for (const [sk, sv] of Object.entries(eff.saveBonuses)) {
            fused.saveBonuses[sk] = (fused.saveBonuses[sk] || 0) + (Number(sv) || 0);
          }
        }
        if (eff.skillBonuses && typeof eff.skillBonuses === 'object') {
          for (const [sk, sv] of Object.entries(eff.skillBonuses)) {
            fused.skillBonuses[sk] = (fused.skillBonuses[sk] || 0) + (Number(sv) || 0);
          }
        }
        if (eff.abilityCheckBonuses && typeof eff.abilityCheckBonuses === 'object') {
          for (const [ak, av] of Object.entries(eff.abilityCheckBonuses)) {
            fused.abilityCheckBonuses[ak] = (fused.abilityCheckBonuses[ak] || 0) + (Number(av) || 0);
          }
        }
      }
      if (bestMeleeDice) fused.meleeDamageDice = bestMeleeDice;

      // Apply 【圆桌美食交响共鸣】(Round-Table Culinary Symphony Resonance) Exclusive Bonuses:
      // 1) Party-wide All Saves +1
      fused.allSaveBonus += 1;
      for (const abilityKey of ['str', 'dex', 'con', 'int', 'wis', 'cha']) {
        fused.saveBonuses[abilityKey] = (fused.saveBonuses[abilityKey] || 0) + 1;
      }
      // 2) Poise Break Efficiency +20%
      fused.poiseBreakPct += 20;
      // 3) Satiety HP Heal & Post-Combat Regen + Chef Mastery Temp HP bonus
      const satietyHealHp = 18 + this.chefLevel * 2;
      fused.instantHealHp += satietyHealHp;
      fused.satietyInstantHealHp = satietyHealHp;
      fused.postCombatRegenHp += 5;
      fused.tempHp += this.chefLevel * 2;
      fused.roundTableSymphonyActive = true;
      fused.unlocksTasteDiplomacyPerfectEnding = true;
      fused.diplomacyOutcomeTag = 'LOG_HORIZON_TASTE_DIPLOMACY_PERFECT_ENDING';

      // Evaluate Companion table reactions across all 3 courses
      const ctx = meta.ctx;
      const activeCompanionIds = Array.isArray(ctx.partyCompanionIds)
        ? ctx.partyCompanionIds
        : Object.keys(COMPANION_FAVORITE_DISHES);

      const companionReactions = [];
      let synergyCritFromTable = 0;

      for (const cid of activeCompanionIds) {
        const pref = COMPANION_FAVORITE_DISHES[cid];
        if (!pref) continue;
        let dmCourseHit = null;
        let dmBespoke = null;
        for (const courseDish of courses) {
          const cRec = RECIPES_BY_ID[courseDish.recipeId];
          const list = courseDish.companionTasteReactions || cRec?.companionTasteReactions;
          const hit = Array.isArray(list) ? list.find((r) => r.companionId === cid) : null;
          if (hit) {
            dmCourseHit = courseDish;
            dmBespoke = hit;
            break;
          }
        }
        if (dmCourseHit && dmBespoke) {
          const gain = (dmCourseHit.isGreatSuccess ? 18 : 12) + 4;
          const bond = this.companionTableAffinity[cid] || {
            affinityScore: 0,
            favoriteMealsShared: 0,
            linkCritBonusPct: 0,
          };
          this.companionTableAffinity[cid] = bond;
          bond.affinityScore = Math.min(100, bond.affinityScore + gain);
          bond.favoriteMealsShared += 1;
          const critBonus =
            pref.baseLinkCritBonusPct +
            2 +
            (dmCourseHit.isGreatSuccess ? 2 : 0) +
            Math.min(5, Math.floor(bond.affinityScore / 20));
          bond.linkCritBonusPct = critBonus;
          synergyCritFromTable = Math.max(synergyCritFromTable, critBonus);
          companionReactions.push({
            companionId: cid,
            companionName: pref.companionName,
            roleTitle: pref.roleTitle,
            reactionType: 'BANQUET_DUNGEON_MESHI_SYMPHONY',
            matchedDishName: dmCourseHit.displayName,
            affinityGained: gain,
            totalAffinity: bond.affinityScore,
            linkCritBonusPct: critBonus,
            dialogueLineZh: dmBespoke.dialogueLineZh,
          });
          continue;
        }
        const favHit = courses.find((d) => pref.favoriteRecipeIds.includes(d.recipeId));
        const likedHit = courses.find(
          (d) =>
            pref.likedCategories.includes(d.category) ||
            pref.likedCategories.includes(d.cookingTechnique)
        );

        if (favHit) {
          const gain = (favHit.isGreatSuccess ? 18 : 12) + 4;
          const bond = this.companionTableAffinity[cid] || {
            affinityScore: 0,
            favoriteMealsShared: 0,
            linkCritBonusPct: 0,
          };
          this.companionTableAffinity[cid] = bond;
          bond.affinityScore = Math.min(100, bond.affinityScore + gain);
          bond.favoriteMealsShared += 1;
          const critBonus =
            pref.baseLinkCritBonusPct +
            2 +
            (favHit.isGreatSuccess ? 2 : 0) +
            Math.min(5, Math.floor(bond.affinityScore / 20));
          bond.linkCritBonusPct = critBonus;
          synergyCritFromTable = Math.max(synergyCritFromTable, critBonus);

          companionReactions.push({
            companionId: cid,
            companionName: pref.companionName,
            roleTitle: pref.roleTitle,
            reactionType: 'BANQUET_FAVORITE_SYMPHONY',
            matchedDishName: favHit.displayName,
            affinityGained: gain,
            totalAffinity: bond.affinityScore,
            linkCritBonusPct: critBonus,
            dialogueLineZh: favHit.isGreatSuccess ? pref.greatSuccessLineZh : pref.tastingLineZh,
          });
        } else if (likedHit) {
          const gain = 6;
          const bond = this.companionTableAffinity[cid] || {
            affinityScore: 0,
            favoriteMealsShared: 0,
            linkCritBonusPct: 0,
          };
          this.companionTableAffinity[cid] = bond;
          bond.affinityScore = Math.min(100, bond.affinityScore + gain);
          bond.linkCritBonusPct = Math.max(bond.linkCritBonusPct, 2 + Math.floor(bond.affinityScore / 30));
          synergyCritFromTable = Math.max(synergyCritFromTable, bond.linkCritBonusPct);
        }
      }

      fused.companionLinkCritBonusPct = fused.partyLinkCritPct + synergyCritFromTable;

      const royalCount = courses.filter((d) => d.isGreatSuccess).length;
      const maxCourseBattles = Math.max(...courses.map((d) => d.durationBattles || 5));
      const banquetDisplayName = `【圆桌美食交响共鸣】三道式全席盛宴（${appetizer.name} / ${mainCourse.name} / ${dessert.name}）`;

      // Award Chef Mastery XP for orchestrating a 3-Course Grand Banquet
      const banquetXp = 65 + royalCount * 15;
      const updatedMastery = this.addChefXp(banquetXp);
      this.banquetsAssembledCount += 1;

      const banquetNowSec = this._getCurrentGameSeconds();
      const banquetDurationSec = Math.max(
        60,
        Math.round(Number(ctx.durationGameSeconds ?? (royalCount >= 1 ? 43200 : 36000)))
      );

      this.activeMealBuff = {
        recipeId: 'banquet_three_course_symphony',
        dishName: banquetDisplayName,
        isThreeCourseBanquet: true,
        resonanceNameZh: '圆桌美食交响共鸣',
        royalCourseCount: royalCount,
        isGreatSuccess: royalCount >= 1,
        qualityTier: royalCount === 3 ? 'ROYAL_GRAND_BANQUET' : 'GRAND_BANQUET',
        untilLongRest: true,
        remainingLongRests: royalCount >= 2 ? 2 : 1,
        remainingBattles: maxCourseBattles + 3,
        durationGameSeconds: banquetDurationSec,
        remainingGameSeconds: banquetDurationSec,
        appliedAtGameSec: banquetNowSec,
        expiresAtGameSec: banquetNowSec + banquetDurationSec,
        courses: courses.map((c, idx) => ({
          uid: isMealId(c.instanceId)
            ? (c.uid ?? c.instanceId)
            : (isMealId(c.uid) && c.uid !== c.recipeId ? c.uid : courseUids[idx]),
          ...(c.instanceId !== undefined ? { instanceId: c.instanceId } : {}),
          ...(c.itemId !== undefined ? { itemId: c.itemId } : {}),
          recipeId: c.recipeId,
          name: c.name,
          displayName: c.displayName,
          banquetCourse: resolveCourseRole(c),
          cookingTechnique: c.cookingTechnique,
          isGreatSuccess: c.isGreatSuccess,
        })),
        effects: fused,
        unlocksTasteDiplomacyPerfectEnding: true,
        diplomacyOutcomeTag: 'LOG_HORIZON_TASTE_DIPLOMACY_PERFECT_ENDING',
        activeCompanionReactions: companionReactions,
      };

      const baseCommandId = explicitCommandId ?? `cmd_banquet_${this._domainCmdSeq++}`;
      const courseReceipts = [];
      for (let i = 0; i < courses.length; i += 1) {
        const courseDish = courses[i];
        const courseUid = courseUids[i];
        const courseCmdId = `${baseCommandId}${BANQUET_COURSE_SUFFIX}${i}`;
        if (!isMealId(courseDish.recipeId) || !isMealId(courseUid)) {
          restoreBanquetState();
          return {
            ok: false,
            reason: 'invalid_dish_source',
            messageZh: '宴席料理标识无效，已回滚所有料理与状态。',
          };
        }
        const foodItemId = isMealId(courseDish.itemId) ? courseDish.itemId : `dish_${courseDish.recipeId}`;
        const binding = Object.freeze({ version: 1, foodItemId, recipeId: courseDish.recipeId, portions: 1 });
        const command = { actorId, commandId: courseCmdId, dishUid: courseUid, expectedRevision: 0 };
        const state = {
          dishUid: courseUid,
          ownerId: actorId,
          tableId: null,
          dish: courseDish,
          binding,
          remaining: 1,
          revision: 0,
          commands: [],
        };
        let capturedPlan = null;
        const committed = commitServing({
          binding,
          command,
          state: { ...state, receipts: this._consumptionReceipts },
          transact: (plan) => {
            capturedPlan = plan;
            return {
              ok: true,
              receipt: recordServing(state, plan.command, this._consumptionReceipts),
            };
          },
        });
        if (!committed.ok || !committed.receipt) {
          restoreBanquetState();
          return {
            ok: false,
            reason: committed.reason || 'transaction_failed',
            messageZh: '宴席提交失败，已回滚所有料理与状态。',
          };
        }
        courseReceipts.push(committed.receipt);
        if (committed.idempotentReplay !== true) {
          commitFactEntries.push({
            committed,
            receipt: committed.receipt,
            plan: capturedPlan,
            dish: courseDish,
            status: courseDish.thermalStatus ?? null,
          });
        }
      }
      const frozenBanquetReceipts = Object.freeze(courseReceipts);
      setActiveMealCommittedMeta(this, frozenBanquetReceipts, actorId);

      const partyModifiers = this.getPartyMealModifiers();
      result = {
        ok: true,
        isThreeCourseBanquet: true,
        resonanceNameZh: '圆桌美食交响共鸣',
        banquetName: banquetDisplayName,
        courses: this.activeMealBuff.courses,
        receipt: frozenBanquetReceipts[0],
        receipts: frozenBanquetReceipts,
        satietyInstantHealHp: satietyHealHp,
        allSaveBonus: fused.allSaveBonus,
        poiseBreakPct: fused.poiseBreakPct,
        unlocksTasteDiplomacyPerfectEnding: true,
        diplomacyOutcomeTag: 'LOG_HORIZON_TASTE_DIPLOMACY_PERFECT_ENDING',
        xpGained: banquetXp,
        chefLevel: updatedMastery.chefLevel,
        culinaryLevel: updatedMastery.culinaryLevel,
        activeMealBuff: this.activeMealBuff,
        partyModifiers,
        companionReactions,
        messageZh: `盛大开席！全队享用《${banquetDisplayName}》，触发【圆桌佳肴共鸣】：融合三道料理核心增益，全豁免额外 +1、破韧效率 +20%、饱腹立即回血 ${satietyHealHp} HP，已达成【${TERM_SOUTH_QUAY}炉火盛宴奇遇】最高阶完美结局条件！`,
      };
      this.lastBanquetResult = result;
    } catch {
      restoreBanquetState();
      return {
        ok: false,
        reason: 'transaction_failed',
        messageZh: '宴席提交失败，已回滚所有料理与状态。',
      };
    }

    let projectionFailed = publishDeferredInventoryEvents(this._getPublishEventBus(), deferredEvents);
    if (this._publishServingFacts(commitFactEntries)) {
      projectionFailed = true;
    }
    return projectionFailed ? { ...result, projectionFailed: true } : result;
  }

  /**
   * Party enjoys a single cooked dish around the campfire / tavern table.
   */
  consumeMeal(dishOrUid, partyContext = {}) {
    const meta = this._readPartyContextMeta(partyContext);
    if (!meta.ok) {
      return { ok: false, reason: meta.reason };
    }
    const actorId = meta.actorId;
    const explicitCommandId = meta.commandId;
    const grant = DINING_DEDUCTION_GRANTS.get(meta.ctx) ?? null;
    let trustedAlreadyConsumed = false;
    if (meta.alreadyConsumed) {
      if (!grant || grant.cooking !== this) {
        return { ok: false, reason: 'unverified_deduction' };
      }
      if (grant.consumed || getRedeemedServingsSet(this).has(grant.redemptionKey)) {
        return { ok: false, reason: 'serving_already_redeemed' };
      }
      if (grant.bridge?.released) {
        return { ok: false, reason: 'serving_expired' };
      }
      if (grant.actorId !== actorId) {
        return { ok: false, reason: 'unverified_deduction' };
      }
      const nowSec = this._getCurrentGameSeconds();
      if (grant.expiresAtGameSec !== null && nowSec >= grant.expiresAtGameSec) {
        return { ok: false, reason: 'serving_expired' };
      }
      if (grant.legacyStack === true) {
        const voucher = isMealId(grant.servingId) ? LEGACY_SERVINGS_BY_COOKING.get(this)?.get(grant.servingId) : null;
        if (!voucher || voucher.bridge !== grant.bridge || voucher.cooking !== this) {
          return { ok: false, reason: 'unverified_deduction' };
        }
        if (voucher.revoked) {
          return { ok: false, reason: 'serving_expired' };
        }
        if (voucher.expiresAtGameSec !== null && nowSec >= voucher.expiresAtGameSec) {
          return { ok: false, reason: 'serving_expired' };
        }
        if (
          !legacyVoucherMatchesSpec(voucher, grant) ||
          (this._inventoryService && voucher.inventoryRef !== this._inventoryService)
        ) {
          return { ok: false, reason: 'unverified_deduction' };
        }
      }
      trustedAlreadyConsumed = true;
    }
    const suppressReceipt = trustedAlreadyConsumed && meta.suppressReceipt;

    if (explicitCommandId && !suppressReceipt) {
      if (this._consumptionReceipts.has(servingKey({ actorId, commandId: `${explicitCommandId}${BANQUET_COURSE_SUFFIX}0` }))) {
        return { ok: false, reason: 'command_conflict' };
      }
      const rKey = servingKey({ actorId, commandId: explicitCommandId });
      const prev = this._consumptionReceipts.get(rKey);
      if (prev) {
        let requestedUid = '';
        if (typeof dishOrUid === 'string' && isMealId(dishOrUid)) {
          requestedUid = dishOrUid;
        } else if (dishOrUid && typeof dishOrUid === 'object' && !Array.isArray(dishOrUid)) {
          const iProp = readOwnMealProperty(dishOrUid, 'instanceId');
          const uProp = readOwnMealProperty(dishOrUid, 'uid');
          if (iProp.invalid || uProp.invalid) {
            return { ok: false, reason: 'invalid_command' };
          }
          requestedUid = isMealId(iProp.value) ? iProp.value : isMealId(uProp.value) ? uProp.value : '';
        }
        if (requestedUid && requestedUid !== prev.command.dishUid) {
          return { ok: false, reason: 'command_conflict' };
        }
        return commitServing({
          command: { actorId, commandId: explicitCommandId, dishUid: prev.command.dishUid, expectedRevision: 0 },
          state: { receipts: this._consumptionReceipts },
        });
      }
    }

    let dish = null;
    let pouchIndex = -1;
    let fromPouch = false;
    let nextDishSeq = this._dishSeq;
    let normalizedDishRecipe = null;
    let isSynthesizedLegacy = false;
    if (typeof dishOrUid === 'string') {
      normalizedDishRecipe = dishOrUid.startsWith('dish_') ? dishOrUid.slice(5) : dishOrUid;
      // A purchased plate is a distinct item even if the pouch contains the same recipe.
      const served =
        trustedAlreadyConsumed &&
        (meta.hasServedTemperature || grant?.legacyStack === true || grant?.source === 'tavern_purchase');
      let idx = -1;
      if (!served) {
        const exactHits = [];
        for (let i = 0; i < this.cookedDishes.length; i += 1) {
          const d = this.cookedDishes[i];
          if (d && (d.uid === dishOrUid || (d.instanceId && d.instanceId === dishOrUid))) {
            exactHits.push(i);
          }
        }
        if (exactHits.length > 1) {
          return { ok: false, reason: 'ambiguous_dish' };
        }
        if (exactHits.length === 1) {
          idx = exactHits[0];
        } else {
          idx = this.cookedDishes.findIndex(
            (d) =>
              d &&
              d.instanceId === undefined &&
              (d.recipeId === dishOrUid || d.itemId === dishOrUid || d.recipeId === normalizedDishRecipe)
          );
        }
      }
      if (idx >= 0) {
        dish = this.cookedDishes[idx];
        pouchIndex = idx;
        fromPouch = true;
      } else if (
        (this._inventoryService && !explicitCommandId && RECIPES_BY_ID[normalizedDishRecipe]) ||
        (trustedAlreadyConsumed && RECIPES_BY_ID[normalizedDishRecipe])
      ) {
        dishOrUid = normalizedDishRecipe;
        const rec = RECIPES_BY_ID[dishOrUid];
        const legacyBound = Boolean(trustedAlreadyConsumed && grant?.legacyStack === true && isMealId(grant.servingId));
        if (!legacyBound) {
          nextDishSeq = this._dishSeq + 1;
        }
        isSynthesizedLegacy = legacyBound;
        dish = {
          uid: legacyBound ? grant.servingId : `direct_${this._dishSeq}`,
          recipeId: rec.id,
          ...(legacyBound && isMealId(grant.itemId) ? { itemId: grant.itemId } : {}),
          thermalStatus: served && meta.hasServedTemperature ? meta.servedTemperature : null,
          name: rec.name,
          displayName: rec.name,
          category: rec.category,
          cookingTechnique: rec.cookingTechnique || 'hearth_stew',
          banquetCourse: rec.banquetCourse || 'main_course',
          tier: rec.tier,
          isDubious: false,
          isGreatSuccess: false,
          qualityTier: 'STANDARD',
          untilLongRest: rec.untilLongRest,
          longRestCharges: rec.untilLongRest ? 1 : 0,
          durationBattles: rec.durationBattles,
          nutritionProfile: rec.nutritionProfile ? { ...rec.nutritionProfile } : null,
          companionTasteReactions: Array.isArray(rec.companionTasteReactions)
            ? rec.companionTasteReactions.slice()
            : null,
          buffEffects: JSON.parse(JSON.stringify(rec.buffEffects)),
          buffSummaryZh: rec.buffSummaryZh,
        };
      }
    } else if (dishOrUid && typeof dishOrUid === 'object' && !Array.isArray(dishOrUid)) {
      const uidProp = readOwnMealProperty(dishOrUid, 'uid');
      const instProp = readOwnMealProperty(dishOrUid, 'instanceId');
      const itemProp = readOwnMealProperty(dishOrUid, 'itemId');
      const recProp = readOwnMealProperty(dishOrUid, 'recipeId');
      const dubProp = readOwnMealProperty(dishOrUid, 'isDubious');
      if (uidProp.invalid || instProp.invalid || itemProp.invalid || recProp.invalid || dubProp.invalid) {
        return { ok: false, reason: 'invalid_command' };
      }
      const reqUid = uidProp.present && uidProp.value !== undefined ? uidProp.value : null;
      const reqInst = instProp.present && instProp.value !== undefined ? instProp.value : null;
      const reqItem = itemProp.present && itemProp.value !== undefined ? itemProp.value : null;
      const reqRec = recProp.present && recProp.value !== undefined ? recProp.value : null;
      if (
        (reqUid !== null && !isMealId(reqUid)) ||
        (reqInst !== null && !isMealId(reqInst)) ||
        (reqItem !== null && !isMealId(reqItem)) ||
        (reqRec !== null && !isMealId(reqRec))
      ) {
        return { ok: false, reason: 'invalid_command' };
      }
      const hits = [];
      if (reqUid !== null) {
        for (let i = 0; i < this.cookedDishes.length; i += 1) {
          if (this.cookedDishes[i]?.uid === reqUid) hits.push(i);
        }
      } else if (reqInst !== null) {
        for (let i = 0; i < this.cookedDishes.length; i += 1) {
          if (this.cookedDishes[i]?.instanceId === reqInst) hits.push(i);
        }
      }
      if (hits.length > 1) {
        return { ok: false, reason: 'ambiguous_dish' };
      }
      if (hits.length === 1) {
        const pouchDish = this.cookedDishes[hits[0]];
        if (reqInst !== null && pouchDish.instanceId !== reqInst) {
          return { ok: false, reason: 'dish_mismatch' };
        }
        if (reqItem !== null && pouchDish.itemId && pouchDish.itemId !== reqItem) {
          return { ok: false, reason: 'dish_mismatch' };
        }
        if (reqRec !== null && pouchDish.recipeId !== reqRec) {
          return { ok: false, reason: 'dish_mismatch' };
        }
        if (dubProp.present && dubProp.value !== undefined && Boolean(dubProp.value) !== isDubiousDishRecord(pouchDish)) {
          return { ok: false, reason: 'dish_mismatch' };
        }
        pouchIndex = hits[0];
        fromPouch = true;
        dish = trustedAlreadyConsumed && meta.hasServedTemperature
          ? { ...pouchDish, thermalStatus: meta.servedTemperature }
          : pouchDish;
      } else if (trustedAlreadyConsumed) {
        dish = dishOrUid;
      } else {
        return { ok: false, reason: 'dish_not_found' };
      }
    }

    if (!dish) {
      return { ok: false, reason: 'dish_not_found' };
    }

    if (dish.instanceId !== undefined && !isMealId(dish.instanceId)) {
      return { ok: false, reason: 'invalid_dish_source' };
    }

    if (trustedAlreadyConsumed) {
      if (!grantMatchesDish(grant, dish, normalizedDishRecipe, isSynthesizedLegacy)) {
        return { ok: false, reason: 'unverified_deduction' };
      }
    } else {
      const ownershipIssue = this._checkDiningDishOwnership(dish);
      if (ownershipIssue) {
        return { ok: false, reason: ownershipIssue };
      }
    }

    const dubious = isDubiousDishRecord(dish);
    let removeSpec = null;
    if (this._inventoryService && !trustedAlreadyConsumed) {
      const specRes = this._resolveDishRemovalSpec(actorId, dish);
      if (!specRes.ok) {
        return { ok: false, reason: specRes.reason };
      }
      removeSpec = specRes.spec;
    }

    const invSavepoint = removeSpec && this._inventoryService ? this._inventoryService.createSavepoint() : null;
    const beforeState = {
      cookedDishes: this.cookedDishes.slice(),
      companionTableAffinity: JSON.parse(JSON.stringify(this.companionTableAffinity)),
      activeMealBuff: this.activeMealBuff,
      dishSeq: this._dishSeq,
      domainCmdSeq: this._domainCmdSeq,
      redeemed: trustedAlreadyConsumed ? new Set(getRedeemedServingsSet(this)) : null,
      legacyServings: trustedAlreadyConsumed
        ? new Map(Array.from(LEGACY_SERVINGS_BY_COOKING.get(this) || [], ([k, v]) => [k, { ...v }]))
        : null,
      receiptKeys: new Set(this._consumptionReceipts.keys()),
      activeMealMeta: captureActiveMealMeta(this),
    };
    const restoreMealState = () => {
      if (invSavepoint && this._inventoryService) {
        this._inventoryService.rollbackToSavepoint(invSavepoint);
      }
      this.cookedDishes = beforeState.cookedDishes;
      this.companionTableAffinity = beforeState.companionTableAffinity;
      this.activeMealBuff = beforeState.activeMealBuff;
      this._dishSeq = beforeState.dishSeq;
      this._domainCmdSeq = beforeState.domainCmdSeq;
      if (beforeState.redeemed !== null) {
        REDEEMED_SERVINGS_BY_COOKING.set(this, beforeState.redeemed);
      }
      if (beforeState.legacyServings !== null) {
        LEGACY_SERVINGS_BY_COOKING.set(this, beforeState.legacyServings);
      }
      for (const k of Array.from(this._consumptionReceipts.keys())) {
        if (!beforeState.receiptKeys.has(k)) {
          this._consumptionReceipts.delete(k);
        }
      }
      restoreActiveMealMeta(this, beforeState.activeMealMeta);
      if (grant) grant.consumed = true;
    };

    let deferredEvents = [];
    const commitFactEntries = [];
    let payload = null;
    try {
      if (removeSpec && this._inventoryService) {
        const rem = this._inventoryService.removeItems(actorId, [removeSpec], { suppressBusPublish: true });
        if (!verifyRemovedDishBatch([removeSpec], rem)) {
          restoreMealState();
          return { ok: false, reason: 'dish_not_found' };
        }
        if (Array.isArray(rem.events)) deferredEvents = rem.events;
      }

      if (pouchIndex >= 0) this.cookedDishes.splice(pouchIndex, 1);
      this._dishSeq = nextDishSeq;

      if (dubious) {
        const healHp = Number.isFinite(dish.buffEffects?.instantHealHp)
          ? dish.buffEffects.instantHealHp
          : (DUBIOUS_FALLBACK_DISH.buffEffects.instantHealHp || 4);
        if (trustedAlreadyConsumed && grant) {
          grant.consumed = true;
          getRedeemedServingsSet(this).add(grant.redemptionKey);
          if (grant.legacyStack && isMealId(grant.servingId)) {
            LEGACY_SERVINGS_BY_COOKING.get(this)?.delete(grant.servingId);
          }
        }
        payload = {
          ok: true,
          isDubious: true,
          instantHealHp: healHp,
          companionReactions: [],
          activeMealBuff: this.activeMealBuff,
          messageZh: `全队神情微妙地分食了【${dish.name || DUBIOUS_FALLBACK_DISH.name}】，微弱恢复了 ${healHp} 点生命值。`,
        };
      } else {
        const ctx = meta.ctx;
        const recForReactions = RECIPES_BY_ID[dish.recipeId] || null;
        const bespokeDishReactions = Array.isArray(dish.companionTasteReactions)
          ? dish.companionTasteReactions
          : Array.isArray(recForReactions?.companionTasteReactions)
            ? recForReactions.companionTasteReactions
            : null;
        const bespokeByCompanionId = bespokeDishReactions
          ? Object.fromEntries(bespokeDishReactions.map((r) => [r.companionId, r]))
          : null;

        const activeCompanionIds = Array.isArray(ctx.partyCompanionIds)
          ? ctx.partyCompanionIds
          : bespokeDishReactions
            ? bespokeDishReactions.map((r) => r.companionId)
            : Object.keys(COMPANION_FAVORITE_DISHES);

        const companionReactions = [];
        let synergyCritFromTable = 0;

        for (const cid of activeCompanionIds) {
          const bespoke = bespokeByCompanionId?.[cid];
          if (bespoke) {
            const pref = COMPANION_FAVORITE_DISHES[cid];
            const gain = (dish.isGreatSuccess ? 15 : 10) + (dish.monsterPrepState === 'PREPROCESSED_OPTIMAL' ? 4 : 0);
            const bond = this.companionTableAffinity[cid] || {
              affinityScore: 0,
              favoriteMealsShared: 0,
              linkCritBonusPct: 0,
            };
            this.companionTableAffinity[cid] = bond;
            bond.affinityScore = Math.min(100, bond.affinityScore + gain);
            bond.favoriteMealsShared += 1;
            const critBonus =
              (pref?.baseLinkCritBonusPct || 3) +
              (dish.isGreatSuccess ? 2 : 0) +
              Math.min(5, Math.floor(bond.affinityScore / 20));
            bond.linkCritBonusPct = critBonus;
            synergyCritFromTable = Math.max(synergyCritFromTable, critBonus);

            companionReactions.push({
              companionId: cid,
              companionName: bespoke.companionName || pref?.companionName || cid,
              roleTitle: bespoke.roleTitle || pref?.roleTitle || '',
              reactionType: 'DUNGEON_MESHI_TASTING',
              attitudeTag: bespoke.attitudeTag || 'gourmet_tasting',
              affinityGained: gain,
              totalAffinity: bond.affinityScore,
              linkCritBonusPct: critBonus,
              dialogueLineZh: bespoke.dialogueLineZh,
            });
            continue;
          }
          const pref = COMPANION_FAVORITE_DISHES[cid];
          if (!pref) continue;
          const isFavorite = pref.favoriteRecipeIds.includes(dish.recipeId);
          const isLikedCategory =
            pref.likedCategories.includes(dish.category) ||
            pref.likedCategories.includes(dish.cookingTechnique);

          if (isFavorite) {
            const gain = dish.isGreatSuccess ? 16 : 9;
            const bond = this.companionTableAffinity[cid];
            bond.affinityScore = Math.min(100, bond.affinityScore + gain);
            bond.favoriteMealsShared += 1;
            const critBonus =
              pref.baseLinkCritBonusPct +
              (dish.isGreatSuccess ? 2 : 0) +
              Math.min(5, Math.floor(bond.affinityScore / 20));
            bond.linkCritBonusPct = critBonus;
            synergyCritFromTable = Math.max(synergyCritFromTable, critBonus);

            companionReactions.push({
              companionId: cid,
              companionName: pref.companionName,
              roleTitle: pref.roleTitle,
              reactionType: 'FAVORITE_DISH',
              affinityGained: gain,
              totalAffinity: bond.affinityScore,
              linkCritBonusPct: critBonus,
              dialogueLineZh: dish.isGreatSuccess ? pref.greatSuccessLineZh : pref.tastingLineZh,
            });
          } else if (isLikedCategory) {
            const gain = dish.isGreatSuccess ? 5 : 3;
            const bond = this.companionTableAffinity[cid];
            bond.affinityScore = Math.min(100, bond.affinityScore + gain);
            bond.linkCritBonusPct = Math.max(
              bond.linkCritBonusPct,
              1 + Math.floor(bond.affinityScore / 35)
            );
          }
        }

        const appliedAtGameSec = this._getCurrentGameSeconds();
        const durationGameSeconds = Math.max(
          60,
          Math.round(
            Number(
              ctx.durationGameSeconds ??
                dish.durationGameSeconds ??
                (dish.untilLongRest
                  ? dish.isGreatSuccess
                    ? 43200
                    : 28800
                  : Math.max(1, dish.durationBattles || 3) * 3600)
            )
          )
        );
        const dishEffects = dish.buffEffects || {};

        this.activeMealBuff = {
          recipeId: dish.recipeId,
          thermalStatus: activeMealTemperature(dish.thermalStatus, appliedAtGameSec, recForReactions ?? dish),
          dishName: dish.displayName,
          isThreeCourseBanquet: false,
          isGreatSuccess: dish.isGreatSuccess,
          qualityTier: dish.qualityTier,
          untilLongRest: dish.untilLongRest,
          remainingLongRests: Math.max(1, dish.longRestCharges || 1),
          remainingBattles: dish.durationBattles,
          durationGameSeconds,
          remainingGameSeconds: durationGameSeconds,
          appliedAtGameSec,
          expiresAtGameSec: appliedAtGameSec + durationGameSeconds,
          isDungeonMeshiDish: Boolean(dish.isDungeonMeshiDish),
          monsterPrepState: dish.monsterPrepState || 'NONE',
          hasResidualToxinOrBitterness: Boolean(dish.hasResidualToxinOrBitterness),
          monsterResidualDebuff: dish.monsterResidualDebuff || null,
          nutritionProfile: dish.nutritionProfile || null,
          effects: {
            ...dishEffects,
            companionLinkCritBonusPct:
              (dishEffects.partyLinkCritPct || 0) + synergyCritFromTable,
          },
          activeCompanionReactions: companionReactions,
        };

        const mealInstantHeal = Number(
          dishEffects.instantHealHp || dishEffects.satietyInstantHealHp || 0
        );
        const servingNote = this.activeMealBuff.thermalStatus?.kind === 'warm' ? '趁热' :
          this.activeMealBuff.thermalStatus?.kind === 'chilled' ? '趁凉' : '';
        const dishIdentity = isMealId(dish.instanceId) ? dish.instanceId : dish.uid;
        const hasUniqueInstance = !this._inventoryService || isMealId(dish.instanceId);
        const canEmitPublicReceipt =
          !suppressReceipt && fromPouch && hasUniqueInstance && isMealId(dishIdentity) && isMealId(dish.recipeId);
        const canRecordStackReceipt =
          !suppressReceipt && !canEmitPublicReceipt && Boolean(removeSpec) && isMealId(dish.recipeId);
        setActiveMealCommittedMeta(this, null, actorId);
        let committedReceipt = null;
        if (canEmitPublicReceipt || canRecordStackReceipt) {
          const commandId = explicitCommandId ??
            (canEmitPublicReceipt
              ? `cmd_consume_dish_${this._domainCmdSeq++}`
              : `cmd_consume_stack_${this._domainCmdSeq++}`);
          const targetDishUid = canEmitPublicReceipt
            ? dishIdentity
            : (isMealId(dishIdentity) && dishIdentity !== dish.recipeId ? dishIdentity : `stack_${commandId}`);
          const foodItemId = isMealId(dish.itemId)
            ? dish.itemId
            : (canRecordStackReceipt && isMealId(removeSpec?.itemId) ? removeSpec.itemId : `dish_${dish.recipeId}`);
          const binding = Object.freeze({ version: 1, foodItemId, recipeId: dish.recipeId, portions: 1 });
          const command = { actorId, commandId, dishUid: targetDishUid, expectedRevision: 0 };
          const state = {
            dishUid: targetDishUid,
            ownerId: actorId,
            tableId: null,
            dish,
            binding,
            remaining: 1,
            revision: 0,
            commands: [],
          };
          let capturedPlan = null;
          const committed = commitServing({
            binding,
            command,
            state: { ...state, receipts: this._consumptionReceipts },
            transact: (plan) => {
              capturedPlan = plan;
              return {
                ok: true,
                receipt: recordServing(state, plan.command, this._consumptionReceipts),
              };
            },
          });
          if (!committed.ok || !committed.receipt) {
            restoreMealState();
            return { ok: false, reason: committed.reason || 'transaction_failed' };
          }
          setActiveMealCommittedMeta(this, committed.receipt, actorId);
          if (canEmitPublicReceipt) {
            committedReceipt = committed.receipt;
            if (committed.idempotentReplay !== true) {
              commitFactEntries.push({
                committed,
                receipt: committed.receipt,
                plan: capturedPlan,
                dish,
                status: dish.thermalStatus ?? null,
              });
            }
          }
        }

        if (trustedAlreadyConsumed && grant) {
          grant.consumed = true;
          getRedeemedServingsSet(this).add(grant.redemptionKey);
          if (grant.legacyStack && isMealId(grant.servingId)) {
            LEGACY_SERVINGS_BY_COOKING.get(this)?.delete(grant.servingId);
          }
        }

        payload = {
          ok: true,
          isDubious: false,
          instantHealHp: mealInstantHeal,
          activeMealBuff: this.activeMealBuff,
          companionReactions,
          ...(committedReceipt ? { receipt: committedReceipt } : {}),
          messageZh:
            companionReactions.length > 0
              ? `全队${servingNote}享用了《${dish.displayName}》！${companionReactions.map((r) => `${r.companionName}大为赞叹（默契 +${r.affinityGained}，连携暴击率 +${r.linkCritBonusPct}%）`).join('；')}！`
              : `全队${servingNote}享用了《${dish.displayName}》，${dish.buffSummaryZh || '获得了丰盛的营火料理增益'}！`,
        };
      }
    } catch {
      restoreMealState();
      return { ok: false, reason: 'transaction_failed' };
    }

    let projectionFailed = publishDeferredInventoryEvents(this._getPublishEventBus(), deferredEvents);
    if (this._publishServingFacts(commitFactEntries)) {
      projectionFailed = true;
    }
    return projectionFailed ? { ...payload, projectionFailed: true } : payload;
  }

  getMealProjection(options = {}) {
    const parsed = readProjectionOptions(options);
    if (!parsed.ok) return projectMealEffects(null);
    const { opts } = parsed;
    const gameSec = opts.gameSec !== undefined ? opts.gameSec : this._getCurrentGameSeconds();
    const authority = opts.authority !== undefined ? opts.authority : 'solo';
    const buff = this.activeMealBuff;
    let status;
    if (Object.prototype.hasOwnProperty.call(opts, 'status') && opts.status !== undefined) {
      status = opts.status;
    } else if (buff && typeof buff === 'object' && !Array.isArray(buff)) {
      const thermalProp = readOwnMealProperty(buff, 'thermalStatus');
      status = thermalProp.invalid ? INVALID_MEAL_RECEIPT_SENTINEL : (thermalProp.value ?? null);
    } else {
      status = null;
    }
    const receipt = this._activeMealReceiptCorrupt
      ? INVALID_MEAL_RECEIPT_SENTINEL
      : this._activeMealReceipt;
    const legacy = this._activeMealReceiptCorrupt || receipt !== null
      ? null
      : this._activeMealLegacy;
    const input = {
      receipt,
      activeMealBuff: buff ?? null,
      status,
      gameSec,
      authority,
      legacy,
    };
    if (opts.actorId !== undefined) input.actorId = opts.actorId;
    if (opts.worldId !== undefined) {
      input.worldId = opts.worldId;
    } else if (this._worldId !== null) {
      input.worldId = this._worldId;
    }
    if (opts.ambientC !== undefined) input.ambientC = opts.ambientC;
    if (opts.preview !== undefined) input.preview = opts.preview;
    return projectMealEffects(input);
  }

  onCombatCompleted() {
    if (!this.activeMealBuff) return null;
    this.activeMealBuff.remainingBattles -= 1;
    if (!this.activeMealBuff.untilLongRest && this.activeMealBuff.remainingBattles <= 0) {
      this.activeMealBuff = null;
      clearActiveMealMeta(this);
    }
    return this.activeMealBuff;
  }

  onLongRest() {
    if (!this.activeMealBuff) return null;
    this.activeMealBuff.remainingLongRests -= 1;
    if (this.activeMealBuff.remainingLongRests <= 0) {
      this.activeMealBuff = null;
      clearActiveMealMeta(this);
    }
    return this.activeMealBuff;
  }

  getPartyMealModifiers() {
    if (!this.activeMealBuff) {
      return {
        hasActiveMeal: false,
        durationGameSeconds: 0,
        remainingGameSeconds: 0,
        appliedAtGameSec: null,
        expiresAtGameSec: null,
        isThreeCourseBanquet: false,
        roundTableSymphonyActive: false,
        unlocksTasteDiplomacyPerfectEnding: false,
        tempHp: 0,
        acBonus: 0,
        allAttackBonus: 0,
        allSaveBonus: 0,
        poiseBreakPct: 0,
        satietyInstantHealHp: 0,
        postCombatRegenHp: 0,
        spellSaveDcBonus: 0,
        companionLinkCritBonusPct: 0,
        resistances: [],
      };
    }
    const e = this.activeMealBuff.effects;
    return {
      hasActiveMeal: true,
      dishName: this.activeMealBuff.dishName,
      thermalStatus: activeMealTemperature(this.activeMealBuff.thermalStatus, this._getCurrentGameSeconds()),
      durationGameSeconds: this.activeMealBuff.durationGameSeconds ?? 0,
      remainingGameSeconds: this.activeMealBuff.remainingGameSeconds ?? 0,
      appliedAtGameSec: this.activeMealBuff.appliedAtGameSec ?? 0,
      expiresAtGameSec: this.activeMealBuff.expiresAtGameSec ?? 0,
      isThreeCourseBanquet: Boolean(this.activeMealBuff.isThreeCourseBanquet),
      roundTableSymphonyActive: Boolean(e.roundTableSymphonyActive),
      unlocksTasteDiplomacyPerfectEnding: Boolean(
        this.activeMealBuff.unlocksTasteDiplomacyPerfectEnding || e.unlocksTasteDiplomacyPerfectEnding
      ),
      diplomacyOutcomeTag:
        this.activeMealBuff.diplomacyOutcomeTag || e.diplomacyOutcomeTag || null,
      isGreatSuccess: this.activeMealBuff.isGreatSuccess,
      remainingBattles: this.activeMealBuff.remainingBattles,
      tempHp: e.tempHp || 0,
      acBonus: e.acBonus || 0,
      allAttackBonus: e.allAttackBonus || 0,
      allSaveBonus: e.allSaveBonus || 0,
      rangedAttackBonus: (e.allAttackBonus || 0) + (e.rangedAttackBonus || 0),
      spellAttackBonus: (e.allAttackBonus || 0) + (e.spellAttackBonus || 0),
      spellSaveDcBonus: e.spellSaveDcBonus || 0,
      meleeDamageDice: e.meleeDamageDice || null,
      meleeDamageFlatAvg: (e.meleeDamageFlatAvg || 0) + (e.weaponDamageFlat || 0),
      poiseBreakPct: e.poiseBreakPct || 0,
      critChancePct: e.critChancePct || 0,
      moveSpeedMeters: e.moveSpeedMeters || 0,
      initiativeBonus: e.initiativeBonus || 0,
      instantHealHp: e.instantHealHp || e.satietyInstantHealHp || 0,
      satietyInstantHealHp: e.satietyInstantHealHp || e.instantHealHp || 0,
      postCombatRegenHp: e.postCombatRegenHp || 0,
      darkvisionMeters: e.darkvisionMeters || 0,
      concentrationAdvantage: Boolean(e.concentrationAdvantage),
      allAbilityCheckBonus: e.allAbilityCheckBonus || 0,
      restoreSpellSlotLevel: e.restoreSpellSlotLevel || 0,
      restoreSpellSlotCount: e.restoreSpellSlotCount || 0,
      companionLinkCritBonusPct: e.companionLinkCritBonusPct || 0,
      trapAndMimicPerceptionBonus: e.trapAndMimicPerceptionBonus || 0,
      physicalBlockReductionPct: e.physicalBlockReductionPct || 0,
      petrificationSaveAdvantage: Boolean(e.petrificationSaveAdvantage),
      strengthCheckAdvantage: Boolean(e.strengthCheckAdvantage),
      dungeonDampnessResistance: Boolean(e.dungeonDampnessResistance),
      dungeonDampnessResistPct: e.dungeonDampnessResistPct || 0,
      undeadPurificationRadiantDamage: e.undeadPurificationRadiantDamage || 0,
      ghostPossessionImmunity: Boolean(e.ghostPossessionImmunity),
      blizzardSlowImmunity: Boolean(e.blizzardSlowImmunity || e.mountBlizzardSlowImmunity),
      hasResidualToxinOrBitterness: Boolean(
        this.activeMealBuff.hasResidualToxinOrBitterness || e.hasResidualToxinOrBitterness
      ),
      monsterResidualDebuff:
        this.activeMealBuff.monsterResidualDebuff || e.monsterResidualDebuff || null,
      nutritionProfile: this.activeMealBuff.nutritionProfile || null,
      saveBonuses: e.saveBonuses || {},
      skillBonuses: e.skillBonuses || {},
      resistances: e.resistances || [],
    };
  }

  getRecipeBookProgress() {
    const mastery = this.getChefMasteryInfo();
    const comprehendedList = this.getComprehendedRecipes();
    return {
      totalRecipes: CULINARY_RECIPES.length,
      unlockedCount: this.unlockedRecipes.size,
      comprehendedCount: comprehendedList.length,
      completionPct: round1((this.unlockedRecipes.size / CULINARY_RECIPES.length) * 100),
      activeUtensilId: this.activeUtensilId,
      chefLevel: mastery.chefLevel,
      chefXp: mastery.chefXp,
      chefTitleZh: mastery.titleZh,
      royalThreeStarChanceBonusPct: mastery.royalThreeStarChanceBonusPct,
      bonusTempHpCeiling: mastery.bonusTempHpCeiling,
      culinaryLevel: this.culinaryLevel,
      culinaryXp: this.culinaryXp,
      dubiousCookCount: this.dubiousCookCount,
      banquetsAssembledCount: this.banquetsAssembledCount,
      recipes: CULINARY_RECIPES.map((r) => ({
        ...r,
        preferredUtensilId: resolveRecipePreferredUtensil(r),
        unlocked: this.unlockedRecipes.has(r.id),
        comprehended: this.comprehendedRecipes.has(r.id) || (this.recipeCookCounts[r.id] || 0) > 0,
        timesCooked: this.recipeCookCounts[r.id] || 0,
        greatSuccessTimes: this.greatSuccessCounts[r.id] || 0,
      })),
    };
  }

  serialize() {
    return {
      version: 14,
      elapsedGameSeconds: this._getCurrentGameSeconds(),
      activeUtensilId: this.activeUtensilId,
      ingredients: { ...this.ingredients },
      unlockedRecipes: Array.from(this.unlockedRecipes),
      comprehendedRecipes: Array.from(this.comprehendedRecipes),
      recipeCookCounts: { ...this.recipeCookCounts },
      greatSuccessCounts: { ...this.greatSuccessCounts },
      cookedDishes: JSON.parse(JSON.stringify(this.cookedDishes)),
      dishSeq: this._dishSeq,
      culinaryXp: this.culinaryXp,
      culinaryLevel: this.culinaryLevel,
      chefXp: this.chefXp,
      chefLevel: this.chefLevel,
      dubiousCookCount: this.dubiousCookCount,
      banquetsAssembledCount: this.banquetsAssembledCount,
      preprocessedIngredients: { ...this.preprocessedIngredients },
      activeMealBuff: this.activeMealBuff ? JSON.parse(JSON.stringify(this.activeMealBuff)) : null,
      companionTableAffinity: JSON.parse(JSON.stringify(this.companionTableAffinity)),
      ...(this._consumptionReceipts.size > 0
        ? {
            consumptionReceipts: Array.from(this._consumptionReceipts.values(), (row) =>
              JSON.parse(JSON.stringify(row))
            ),
          }
        : {}),
      ...(this._activeMealReceipt !== null && this.activeMealBuff !== null
        ? { activeMealReceipt: JSON.parse(JSON.stringify(this._activeMealReceipt)) }
        : {}),
    };
  }

  deserialize(data = {}) {
    if (!data || typeof data !== 'object') return this;
    if (Number.isFinite(data.elapsedGameSeconds) && data.elapsedGameSeconds >= 0) {
      this.elapsedGameSeconds = data.elapsedGameSeconds;
      this._lastSyncedTotalGameSeconds = this.elapsedGameSeconds;
    }
    if (data.ingredients) {
      for (const k of Object.keys(this.ingredients)) delete this.ingredients[k];
      for (const [rawKey, qty] of Object.entries(data.ingredients)) {
        const normKey = normalizeCookingIngredientId(rawKey) || rawKey;
        this.ingredients[normKey] = (this.ingredients[normKey] || 0) + (Number(qty) || 0);
      }
      // If loading an older V10 save (version <= 10) that existed before Farm & Husbandry ingredients,
      // ensure default starter farm produce keys exist if completely absent so V11 recipes remain accessible
      if ((data.version || 10) <= 10) {
        const v11FarmStarter = {
          ing_fresh_farm_milk: 4,
          ing_golden_hen_egg: 4,
          ing_crimson_tomato: 3,
          ing_honey_pumpkin: 3,
        };
        for (const [fk, fqty] of Object.entries(v11FarmStarter)) {
          if (this.ingredients[fk] === undefined) {
            this.ingredients[fk] = fqty;
          }
        }
      }
    }
    if (Array.isArray(data.unlockedRecipes)) {
      this.unlockedRecipes = new Set(data.unlockedRecipes);
      // Keep V11 default-unlocked starter recipes unlocked when upgrading a V10 save
      if ((data.version || 10) <= 10) {
        for (const r of CULINARY_RECIPES) {
          if (r.index > 36 && r.unlockedByDefault) {
            this.unlockedRecipes.add(r.id);
          }
        }
      }
    }
    if (data.activeUtensilId) {
      this.activeUtensilId = normalizeCookingUtensilId(data.activeUtensilId);
    }
    if (data.recipeCookCounts) {
      this.recipeCookCounts = { ...this.recipeCookCounts, ...data.recipeCookCounts };
    }
    this.comprehendedRecipes = new Set(
      Array.isArray(data.comprehendedRecipes) ? data.comprehendedRecipes : []
    );
    for (const [rid, cnt] of Object.entries(this.recipeCookCounts)) {
      if ((Number(cnt) || 0) > 0 && RECIPES_BY_ID[rid]) {
        this.comprehendedRecipes.add(rid);
      }
    }
    if (data.greatSuccessCounts) {
      this.greatSuccessCounts = { ...this.greatSuccessCounts, ...data.greatSuccessCounts };
    }
    if (Array.isArray(data.cookedDishes)) {
      this.cookedDishes = JSON.parse(JSON.stringify(data.cookedDishes));
    }
    this._consumptionReceipts.clear();
    clearActiveMealMeta(this);
    REDEEMED_SERVINGS_BY_COOKING.set(this, new Set());
    LEGACY_SERVINGS_BY_COOKING.set(this, new Map());
    let consumptionReceiptsCorrupt = false;
    const loadedReceipts = [];
    const crProp = readOwnMealProperty(data, 'consumptionReceipts');
    if (crProp.invalid) {
      consumptionReceiptsCorrupt = true;
    } else if (crProp.present && crProp.value !== undefined && crProp.value !== null) {
      if (!Array.isArray(crProp.value)) {
        consumptionReceiptsCorrupt = true;
      } else {
        for (let i = 0; i < crProp.value.length; i += 1) {
          const entryDesc = Object.getOwnPropertyDescriptor(crProp.value, i);
          if (!entryDesc || !entryDesc.enumerable || !Object.prototype.hasOwnProperty.call(entryDesc, 'value')) {
            consumptionReceiptsCorrupt = true;
            continue;
          }
          const entry = entryDesc.value;
          if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
            consumptionReceiptsCorrupt = true;
            continue;
          }
          const cmdProp = readOwnMealProperty(entry, 'command');
          const recProp = readOwnMealProperty(entry, 'receipt');
          if (cmdProp.invalid || recProp.invalid || !validServingCommand(cmdProp.value)) {
            consumptionReceiptsCorrupt = true;
            continue;
          }
          const cleanReceipt = readSingleSavedMealReceipt(recProp.value);
          if (!cleanReceipt) {
            consumptionReceiptsCorrupt = true;
            continue;
          }
          if (
            cmdProp.value.actorId !== cleanReceipt.actorId ||
            cmdProp.value.commandId !== cleanReceipt.commandId ||
            cmdProp.value.dishUid !== cleanReceipt.dishUid
          ) {
            consumptionReceiptsCorrupt = true;
            continue;
          }
          const rKey = servingKey(cmdProp.value);
          if (this._consumptionReceipts.has(rKey)) {
            consumptionReceiptsCorrupt = true;
            continue;
          }
          this._consumptionReceipts.set(rKey, {
            command: Object.freeze({
              actorId: cmdProp.value.actorId,
              commandId: cmdProp.value.commandId,
              dishUid: cmdProp.value.dishUid,
              expectedRevision: cmdProp.value.expectedRevision,
            }),
            receipt: cleanReceipt,
          });
          loadedReceipts.push(cleanReceipt);
        }
      }
    }
    if (typeof data.dishSeq === 'number') this._dishSeq = data.dishSeq;
    const savedXp =
      typeof data.chefXp === 'number'
        ? data.chefXp
        : typeof data.culinaryXp === 'number'
          ? data.culinaryXp
          : this.culinaryXp;
    const savedLvl =
      typeof data.chefLevel === 'number'
        ? data.chefLevel
        : typeof data.culinaryLevel === 'number'
          ? data.culinaryLevel
          : this.culinaryLevel;
    this.culinaryXp = savedXp;
    this.chefXp = savedXp;
    this.culinaryLevel = clamp(savedLvl, 1, 10);
    this.chefLevel = this.culinaryLevel;
    if (typeof data.dubiousCookCount === 'number') this.dubiousCookCount = data.dubiousCookCount;
    if (typeof data.banquetsAssembledCount === 'number') {
      this.banquetsAssembledCount = data.banquetsAssembledCount;
    }
    if (data.preprocessedIngredients && typeof data.preprocessedIngredients === 'object') {
      this.preprocessedIngredients = {};
      for (const [rk, qty] of Object.entries(data.preprocessedIngredients)) {
        const nk = normalizeCookingIngredientId(rk) || rk;
        this.preprocessedIngredients[nk] = Math.max(0, Number(qty) || 0);
      }
    }
    let activeReceiptCorrupt = false;
    const arProp = readOwnMealProperty(data, 'activeMealReceipt');
    const hasActiveReceiptField = arProp.present && arProp.value !== undefined;
    let parsedActiveReceipt = null;
    if (arProp.invalid) {
      activeReceiptCorrupt = true;
    } else if (hasActiveReceiptField && arProp.value !== null) {
      parsedActiveReceipt = normalizeSavedMealReceipt(arProp.value);
      if (!parsedActiveReceipt) {
        activeReceiptCorrupt = true;
      }
    }
    const buffProp = readOwnMealProperty(data, 'activeMealBuff');
    if (buffProp.invalid) {
      activeReceiptCorrupt = true;
      this.activeMealBuff = null;
    } else {
      this.activeMealBuff = buffProp.value
        ? JSON.parse(JSON.stringify(buffProp.value))
        : null;
    }
    if (this.activeMealBuff?.thermalStatus) {
      this.activeMealBuff.thermalStatus = activeMealTemperature(this.activeMealBuff.thermalStatus,
        this._getCurrentGameSeconds(), RECIPES_BY_ID[this.activeMealBuff.recipeId]);
    }
    const elapsedProp = readOwnMealProperty(data, 'elapsedGameSeconds');
    const rawSavedAt =
      !elapsedProp.invalid &&
      typeof elapsedProp.value === 'number' &&
      Number.isFinite(elapsedProp.value) &&
      elapsedProp.value >= 0
        ? elapsedProp.value
        : this._getCurrentGameSeconds();
    const savedAtGameSec = rawSavedAt === 0 ? 0 : rawSavedAt;
    const verProp = readOwnMealProperty(data, 'version');
    const saveVersion =
      !verProp.invalid && Number.isSafeInteger(verProp.value) && verProp.value >= 0
        ? verProp.value
        : null;
    if (activeReceiptCorrupt || consumptionReceiptsCorrupt) {
      this._activeMealReceiptCorrupt = true;
    } else if (this.activeMealBuff && typeof this.activeMealBuff === 'object') {
      if (parsedActiveReceipt !== null) {
        const ownerActor = Array.isArray(parsedActiveReceipt)
          ? parsedActiveReceipt[0].actorId
          : parsedActiveReceipt.actorId;
        setActiveMealCommittedMeta(this, parsedActiveReceipt, ownerActor);
      } else if (!hasActiveReceiptField && loadedReceipts.length > 0) {
        const matched = matchLegacyReceiptForBuff(loadedReceipts, this.activeMealBuff);
        if (matched) {
          setActiveMealCommittedMeta(this, matched, matched.actorId);
        }
      } else if (!hasActiveReceiptField) {
        const buffActorProp = readOwnMealProperty(this.activeMealBuff, 'actorId');
        const legacyActorId =
          !buffActorProp.invalid && isMealId(buffActorProp.value)
            ? buffActorProp.value
            : (isMealId(this._actorId) ? this._actorId : null);
        this._activeMealActorId = legacyActorId;
        this._activeMealLegacy = Object.freeze({
          eligible: true,
          noReceipt: true,
          actorId: legacyActorId,
          savedAtGameSec,
          source: 'save_load',
          saveVersion,
        });
      }
    }
    if (data.companionTableAffinity) {
      for (const [cid, state] of Object.entries(data.companionTableAffinity)) {
        if (this.companionTableAffinity[cid]) {
          this.companionTableAffinity[cid] = { ...this.companionTableAffinity[cid], ...state };
        }
      }
    }
    return this;
  }

  /**
   * Queries active long-distance transit mount & dark-domain expedition modifiers
   * granted by the party's current active meal or grand banquet buff.
   */
  getActiveExpeditionAndMountModifiers() {
    const fx = this.activeMealBuff?.effects || this.activeMealBuff?.buffEffects || {};
    return {
      hasActiveMeal: Boolean(this.activeMealBuff),
      dishNameZh: this.activeMealBuff?.dishName || null,
      mountSpeedBonusPct: Number(fx.mountSpeedBonusPct || 0),
      mountSpeedMultiplier: fx.mountSpeedBonusPct ? Number((1 + Number(fx.mountSpeedBonusPct) / 100).toFixed(2)) : Number(fx.mountSpeedMultiplier || 1.0),
      mountStaminaMaxBonusPct: Number(fx.mountStaminaMaxBonusPct || 0),
      mountStaminaRegenBonusPct: Number(fx.mountStaminaRegenBonusPct || 0),
      packDonkeyCarryBonusKg: Number(fx.packDonkeyCarryBonusKg || 0),
      coldDamageReductionPct: Number(fx.coldDamageReductionPct || 0),
      necroticMiasmaResistancePct: Number(fx.necroticMiasmaResistancePct || 0),
      fireAshResistancePct: Number(fx.fireAshResistancePct || 0),
      darkDomainCorrosionResistPct: Number(fx.darkDomainCorrosionResistPct || 0),
      mountBlizzardSlowImmunity: Boolean(fx.mountBlizzardSlowImmunity),
      mountLavaHeatImmunity: Boolean(fx.mountLavaHeatImmunity),
      seaFogVisionBonusM: Number(fx.seaFogVisionBonusM || 0),
    };
  }
}

export function createDiningServingBridge(cookingSystem, hooks = {}) {
  if (!(cookingSystem instanceof CookingSystemV10)) return null;
  const entry = {
    isDishServed: typeof hooks?.isDishServed === 'function' ? hooks.isDishServed : null,
    requiresPortionCommand:
      typeof hooks?.requiresPortionCommand === 'function' ? hooks.requiresPortionCommand : null,
    released: false,
  };
  let bridges = DINING_BRIDGES_BY_COOKING.get(cookingSystem);
  if (!bridges) {
    bridges = new Set();
    DINING_BRIDGES_BY_COOKING.set(cookingSystem, bridges);
  }
  bridges.add(entry);
  let released = false;
  const revokeOwnedLegacy = (servingId) => {
    if (!isMealId(servingId)) return false;
    const legacyMap = LEGACY_SERVINGS_BY_COOKING.get(cookingSystem);
    const existing = legacyMap?.get(servingId);
    if (!existing || existing.bridge !== entry) return false;
    existing.revoked = true;
    legacyMap.delete(servingId);
    return true;
  };
  const invalidateOwnedLegacy = (predicate) => {
    const legacyMap = LEGACY_SERVINGS_BY_COOKING.get(cookingSystem);
    if (!legacyMap) return 0;
    let count = 0;
    for (const [sid, voucher] of Array.from(legacyMap.entries())) {
      if (voucher.bridge !== entry) continue;
      if (typeof predicate === 'function') {
        const view = Object.freeze({
          actorId: voucher.actorId,
          servingId: voucher.servingId,
          redemptionKey: voucher.redemptionKey,
          recipeId: voucher.recipeId,
          itemId: voucher.itemId,
          slotIndex: voucher.slotIndex,
          inventoryRevision: voucher.inventoryRevision,
          inventoryCommandId: voucher.inventoryCommandId,
          inventoryRef: voucher.inventoryRef,
        });
        if (!predicate(view)) continue;
      }
      voucher.revoked = true;
      legacyMap.delete(sid);
      count += 1;
    }
    return count;
  };
  return Object.freeze({
    registerLegacyServing(spec = {}) {
      if (released || !spec || typeof spec !== 'object' || Array.isArray(spec)) return null;
      const actorProp = readOwnMealProperty(spec, 'actorId');
      const srvProp = readOwnMealProperty(spec, 'servingId');
      const keyProp = readOwnMealProperty(spec, 'redemptionKey');
      const recProp = readOwnMealProperty(spec, 'recipeId');
      const itemProp = readOwnMealProperty(spec, 'itemId');
      const uninstProp = readOwnMealProperty(spec, 'uninstancedOnly');
      const qtyProp = readOwnMealProperty(spec, 'quantity');
      const slotProp = readOwnMealProperty(spec, 'slotIndex');
      const revProp = readOwnMealProperty(spec, 'inventoryRevision');
      const cmdProp = readOwnMealProperty(spec, 'inventoryCommandId');
      const expProp = readOwnMealProperty(spec, 'expiresAtGameSec');
      const invRefProp = readOwnMealProperty(spec, 'inventoryRef');
      if (
        actorProp.invalid ||
        srvProp.invalid ||
        keyProp.invalid ||
        recProp.invalid ||
        itemProp.invalid ||
        uninstProp.invalid ||
        qtyProp.invalid ||
        slotProp.invalid ||
        revProp.invalid ||
        cmdProp.invalid ||
        expProp.invalid ||
        invRefProp.invalid
      ) {
        return null;
      }
      const actorId = actorProp.value;
      const servingId = srvProp.value;
      const redemptionKey = keyProp.value;
      const recipeId = recProp.value;
      const itemId = itemProp.value;
      if (
        !isMealId(actorId) ||
        !isMealId(servingId) ||
        !isMealId(redemptionKey) ||
        redemptionKey !== `single:${servingId}` ||
        !isMealId(recipeId) ||
        !isMealId(itemId) ||
        uninstProp.value !== true ||
        qtyProp.value !== 1
      ) {
        return null;
      }
      const slotIndex = normalizeOptionalNonNegInt(slotProp.value);
      const inventoryRevision = normalizeOptionalNonNegInt(revProp.value);
      const expiresAtGameSec = normalizeOptionalExpiryGameSec(expProp.value);
      if (slotIndex === undefined || inventoryRevision === undefined || expiresAtGameSec === undefined) {
        return null;
      }
      const rawInvCmd = cmdProp.value;
      const inventoryCommandId = rawInvCmd === undefined || rawInvCmd === null ? null : isMealId(rawInvCmd) ? rawInvCmd : undefined;
      if (inventoryCommandId === undefined) return null;
      if (getRedeemedServingsSet(cookingSystem).has(redemptionKey)) return null;
      const legacyMap = getLegacyServingsMap(cookingSystem);
      if (legacyMap.has(servingId)) return null;
      const voucher = {
        bridge: entry,
        cooking: cookingSystem,
        actorId,
        servingId,
        redemptionKey,
        recipeId,
        itemId,
        uninstancedOnly: true,
        quantity: 1,
        slotIndex,
        inventoryRevision,
        inventoryCommandId,
        expiresAtGameSec,
        inventoryRef: invRefProp.value ?? null,
        revoked: false,
      };
      legacyMap.set(servingId, voucher);
      return Object.freeze({
        servingId,
        redemptionKey,
        revoke() {
          return revokeOwnedLegacy(servingId);
        },
      });
    },
    getLegacyServing(servingId) {
      if (released || !isMealId(servingId)) return null;
      const voucher = LEGACY_SERVINGS_BY_COOKING.get(cookingSystem)?.get(servingId);
      if (!voucher || voucher.bridge !== entry || voucher.revoked) return null;
      if (getRedeemedServingsSet(cookingSystem).has(voucher.redemptionKey)) return null;
      return Object.freeze({
        actorId: voucher.actorId,
        servingId: voucher.servingId,
        redemptionKey: voucher.redemptionKey,
        recipeId: voucher.recipeId,
        itemId: voucher.itemId,
        uninstancedOnly: true,
        quantity: 1,
        slotIndex: voucher.slotIndex,
        inventoryRevision: voucher.inventoryRevision,
        inventoryCommandId: voucher.inventoryCommandId,
        expiresAtGameSec: voucher.expiresAtGameSec,
      });
    },
    revokeLegacyServing(servingId) {
      return revokeOwnedLegacy(servingId);
    },
    invalidateLegacyServings(predicate) {
      return invalidateOwnedLegacy(predicate);
    },
    issueDeductionGrant(partyContext, spec = {}) {
      if (released || !partyContext || typeof partyContext !== 'object') return null;
      if (!isMealId(spec.actorId) || !isMealId(spec.redemptionKey)) return null;
      const expiresAtGameSec = normalizeOptionalExpiryGameSec(spec.expiresAtGameSec);
      const slotIndex = normalizeOptionalNonNegInt(spec.slotIndex);
      const inventoryRevision = normalizeOptionalNonNegInt(spec.inventoryRevision);
      if (expiresAtGameSec === undefined || slotIndex === undefined || inventoryRevision === undefined) {
        return null;
      }
      const rawInvCmd = spec.inventoryCommandId;
      const inventoryCommandId =
        rawInvCmd === undefined || rawInvCmd === null ? null : isMealId(rawInvCmd) ? rawInvCmd : undefined;
      if (inventoryCommandId === undefined) return null;
      const source = spec.source === 'tavern_purchase' ? 'tavern_purchase' : 'cooked_inventory';
      const legacyStack = spec.legacyStack === true;
      const instanceId = isMealId(spec.instanceId) ? spec.instanceId : null;
      const servingId = isMealId(spec.servingId) ? spec.servingId : null;
      const recipeId = isMealId(spec.recipeId) ? spec.recipeId : null;
      const itemId = isMealId(spec.itemId) ? spec.itemId : null;
      const inventoryRef = spec.inventoryRef ?? null;
      let effectiveExpiry = expiresAtGameSec;
      if (legacyStack) {
        if (
          source !== 'cooked_inventory' ||
          instanceId !== null ||
          !servingId ||
          spec.redemptionKey !== `single:${servingId}`
        ) {
          return null;
        }
        const voucher = LEGACY_SERVINGS_BY_COOKING.get(cookingSystem)?.get(servingId);
        if (
          !voucher ||
          voucher.bridge !== entry ||
          voucher.cooking !== cookingSystem ||
          !legacyVoucherMatchesSpec(voucher, {
            actorId: spec.actorId,
            servingId,
            redemptionKey: spec.redemptionKey,
            recipeId,
            itemId,
            slotIndex,
            inventoryRevision,
            inventoryCommandId,
            inventoryRef,
          })
        ) {
          return null;
        }
        if (voucher.expiresAtGameSec !== null) {
          effectiveExpiry =
            effectiveExpiry === null ? voucher.expiresAtGameSec : Math.min(effectiveExpiry, voucher.expiresAtGameSec);
        }
      }
      const grant = {
        bridge: entry,
        cooking: cookingSystem,
        actorId: spec.actorId,
        dishUid: legacyStack ? servingId : isMealId(spec.dishUid) ? spec.dishUid : null,
        instanceId,
        itemId,
        recipeId,
        servingId,
        redemptionKey: spec.redemptionKey,
        source,
        isPortion: spec.isPortion === true,
        legacyStack,
        slotIndex,
        inventoryRevision,
        inventoryCommandId,
        inventoryRef,
        expiresAtGameSec: effectiveExpiry,
        consumed: false,
      };
      DINING_DEDUCTION_GRANTS.set(partyContext, grant);
      return Object.freeze({
        revoke() {
          grant.consumed = true;
        },
        isRedeemed() {
          return grant.consumed;
        },
      });
    },
    markRedeemed(redemptionKey) {
      if (isMealId(redemptionKey)) {
        getRedeemedServingsSet(cookingSystem).add(redemptionKey);
        const legacyMap = LEGACY_SERVINGS_BY_COOKING.get(cookingSystem);
        if (legacyMap) {
          for (const [sid, voucher] of Array.from(legacyMap.entries())) {
            if (voucher.bridge === entry && voucher.redemptionKey === redemptionKey) {
              voucher.revoked = true;
              legacyMap.delete(sid);
            }
          }
        }
      }
    },
    clearRedeemed() {
      REDEEMED_SERVINGS_BY_COOKING.set(cookingSystem, new Set());
    },
    recordActiveMealReceipt(receipt) {
      if (released) return false;
      const normalized = readSingleSavedMealReceipt(receipt);
      if (!normalized) return false;
      setActiveMealCommittedMeta(cookingSystem, normalized, normalized.actorId);
      return true;
    },
    captureSnapshot() {
      const legacyMap = LEGACY_SERVINGS_BY_COOKING.get(cookingSystem);
      const legacy = new Map();
      if (legacyMap) {
        for (const [sid, voucher] of legacyMap.entries()) {
          if (voucher.bridge === entry) {
            legacy.set(sid, { ...voucher });
          }
        }
      }
      return {
        redeemed: new Set(REDEEMED_SERVINGS_BY_COOKING.get(cookingSystem) || []),
        legacy,
        activeMealMeta: captureActiveMealMeta(cookingSystem),
      };
    },
    restoreSnapshot(snapshot) {
      if (snapshot instanceof Set) {
        REDEEMED_SERVINGS_BY_COOKING.set(cookingSystem, new Set(snapshot));
        return;
      }
      REDEEMED_SERVINGS_BY_COOKING.set(cookingSystem, new Set(snapshot?.redeemed || []));
      if (snapshot?.legacy instanceof Map) {
        const legacyMap = getLegacyServingsMap(cookingSystem);
        for (const [sid, voucher] of Array.from(legacyMap.entries())) {
          if (voucher.bridge === entry && !snapshot.legacy.has(sid)) {
            legacyMap.delete(sid);
          }
        }
        for (const [sid, voucher] of snapshot.legacy.entries()) {
          if (voucher.bridge === entry) {
            legacyMap.set(sid, { ...voucher });
          }
        }
      }
      if (snapshot && Object.prototype.hasOwnProperty.call(snapshot, 'activeMealMeta')) {
        restoreActiveMealMeta(cookingSystem, snapshot.activeMealMeta);
      }
    },
    release() {
      if (released) return;
      released = true;
      entry.released = true;
      invalidateOwnedLegacy();
      bridges.delete(entry);
    },
  });
}

/* ============================================================================
 * 12. Unified Coordinator: FishingAndCookingManager
 *     (Links Fish -> 48 Pantry Ingredients, Golden Shoal Treasures, Perfect Combo
 *      Chef XP, Three-Course Grand Banquets, Guild Commissions, 3D Docks & Cauldrons,
 *      and Full V10/V11 Save/Load Compatibility)
 * ========================================================================== */

export class FishingAndCookingManager {
  constructor(options = {}) {
    const sharedIngredients = createStarterPantryInventory(options.initialIngredients);

    this.tabletopDiningDirector = options.tabletopDiningDirector;
    this.cooking = new CookingSystemV10({
      seed: options.seed ? `${options.seed}::cooking` : undefined,
      sharedInventory: sharedIngredients,
      gameSeconds: options.gameSeconds,
      onFact: options.onFact,
      factContext: options.factContext,
      worldId: options.worldId,
      completionPort: options.completionPort,
    });

    this.macroWorld = options.macroWorld || options.macroGraph || null;
    this.cookingStations = COOKING_STATIONS;

    this.fishing = new FishingSystemV10({
      seed: options.seed ? `${options.seed}::fishing` : undefined,
      sharedInventory: sharedIngredients,
      initialBaits: options.initialBaits,
      macroWorld: this.macroWorld,
      worldId: options.worldId,
      completionPort: options.completionPort,
    });
    if (this.macroWorld) {
      this.calibrateWithMacroWorld(this.macroWorld);
    }

    this.goldEarnedFromCommissions = 0;
    this.renownEarnedFromCommissions = 0;
    this.sunkenTreasureBag = [];

    // Guild commission tracking
    this.commissionState = {};
    for (const comm of GUILD_CULINARY_AND_FISHING_COMMISSIONS) {
      this.commissionState[comm.id] = {
        id: comm.id,
        progress: 0,
        completed: false,
        claimed: false,
      };
    }

    // Wire automatic cross-system hooks:
    // 1) Wax-Sealed Drift Bottle or Golden Shoal Labyrinth Map Scroll unlocks a hidden culinary recipe!
    // 2) Perfect Control Combo x2 awards bonus Culinary / Chef Mastery XP!
    // 3) Caught fish & cooked dishes advance Guild Commissions automatically!
    this.fishing.onCatch((catchResult) => {
      if (catchResult?.ok === false || catchResult?.idempotentReplay === true) return;
      if (catchResult.bonusCulinaryXp > 0) {
        this.cooking.addChefXp(catchResult.bonusCulinaryXp);
      }
      if (catchResult.shoalBonusTreasure) {
        this.sunkenTreasureBag.push({
          ...catchResult.shoalBonusTreasure,
          spotId: catchResult.spotId,
        });
      }
      if (catchResult.treasureBonusLoot?.unlockRandomHiddenRecipe) {
        const unlocked = this.cooking.unlockRandomHiddenRecipe();
        if (unlocked) {
          catchResult.unlockedRecipeFromBottle = { id: unlocked.id, name: unlocked.name };
          catchResult.messageZh += ` 研读沉水秘卷，领悟了新食谱《${unlocked.name}》！`;
        }
      }
      this._updateCommissionsOnCatch(catchResult);
    });

    this.cooking.onDishCooked((cookPayload) => {
      this._updateCommissionsOnCook(cookPayload);
    });
  }

  calibrateWithMacroWorld(macroWorld) {
    if (!macroWorld || typeof macroWorld.sampleMacro !== 'function') return this.fishing.spots;
    this.macroWorld = macroWorld;
    this.fishing.calibrateWithMacroWorld(macroWorld);
    const cached = _FISHING_CALIBRATION_CACHE.get(macroWorld);
    if (cached?.stations) {
      this.cookingStations = cached.stations;
    }
    return this.fishing.spots;
  }

  bindMacroWorld(macroWorld) {
    bindFishingMacroWorld(macroWorld);
    return this.calibrateWithMacroWorld(macroWorld);
  }

  setEnvironmentContext(envContext = {}, elapsedSec = 0) {
    const updated = this.fishing.setEnvironmentContext(envContext);
    this.fishing.refreshGoldenFishShoals(updated, elapsedSec);
    return updated;
  }

  setActiveUtensil(utensilId, stationId = null) {
    const def = this.cooking.setActiveUtensil(utensilId);
    if (stationId) {
      this.setStationUtensil3D(stationId, def.id);
    }
    return def;
  }

  spawnCookingCauldron3D(parentGroup, station, sharedMats = {}, heightSampler = null) {
    const mesh = spawnCookingCauldron3D(parentGroup, station, sharedMats, heightSampler);
    if (this._spawnedWorldProps && Array.isArray(this._spawnedWorldProps.cauldrons)) {
      this._spawnedWorldProps.cauldrons.push({ station, mesh });
    }
    return mesh;
  }

  setStationUtensil3D(stationId, utensilId) {
    if (this._spawnedWorldProps && Array.isArray(this._spawnedWorldProps.cauldrons)) {
      const hit = this._spawnedWorldProps.cauldrons.find(
        (entry) => entry.station?.id === stationId || entry.mesh?.userData?.stationId === stationId
      );
      if (hit?.mesh) {
        return setStationUtensil3D(hit.mesh, utensilId);
      }
    }
    return setStationUtensil3D(stationId, utensilId);
  }

  getActiveUtensil() {
    return this.cooking.getActiveUtensil();
  }

  preprocessMonsterIngredient(ingredientId, prepContext = {}) {
    return this.cooking.preprocessMonsterIngredient(ingredientId, prepContext);
  }

  cookByRecipe(recipeId, cookContext = {}) {
    return this.cooking.cookByRecipe(recipeId, cookContext);
  }

  consumeMeal(dishOrUid, partyContext = {}) {
    return this.cooking.consumeMeal(dishOrUid, partyContext);
  }

  cookWithUtensilAndIngredients(utensilId, ingredientIds = [], cookContext = {}) {
    return this.cooking.cookWithUtensilAndIngredients(utensilId, ingredientIds, cookContext);
  }

  experimentSimmer(utensilOrIngredients, maybeIngredients = null, cookContext = {}) {
    return this.cooking.experimentSimmer(utensilOrIngredients, maybeIngredients, cookContext);
  }

  assembleThreeCourseBanquet(banquetSelection, partyContext = {}) {
    return this.cooking.assembleThreeCourseBanquet(banquetSelection, partyContext);
  }

  getMealProjection(options = {}) {
    return this.cooking.getMealProjection(options);
  }

  _updateCommissionsOnCatch(catchResult) {
    const increment = catchResult.fishCaughtCount || 1;
    for (const comm of GUILD_CULINARY_AND_FISHING_COMMISSIONS) {
      const st = this.commissionState[comm.id];
      if (!st || st.completed) continue;
      if (comm.type === 'fishing_species' && comm.targetFishId === catchResult.fishId) {
        st.progress = Math.min(comm.requiredCount, st.progress + increment);
      } else if (
        comm.type === 'fishing_crown' &&
        comm.targetFishId === catchResult.fishId &&
        catchResult.isCrownSize
      ) {
        st.progress = Math.min(comm.requiredCount, st.progress + increment);
      }
      if (st.progress >= comm.requiredCount) st.completed = true;
    }
  }

  _updateCommissionsOnCook(cookPayload) {
    if (!cookPayload?.ok || cookPayload.isDubious || !cookPayload.recipe?.id) return;
    for (const comm of GUILD_CULINARY_AND_FISHING_COMMISSIONS) {
      const st = this.commissionState[comm.id];
      if (!st || st.completed) continue;
      if (comm.type === 'cooking_dish' && comm.targetRecipeId === cookPayload.recipe.id) {
        if (!comm.requireGreatSuccess || cookPayload.isGreatSuccess) {
          st.progress = Math.min(comm.requiredCount, st.progress + 1);
        }
      }
      if (st.progress >= comm.requiredCount) st.completed = true;
    }
  }

  getGuildCommissions() {
    return GUILD_CULINARY_AND_FISHING_COMMISSIONS.map((c) => ({
      ...c,
      ...this.commissionState[c.id],
    }));
  }

  bindDomainServices(services = {}) {
    if (!services || typeof services !== 'object') return this;
    this._actorId =
      typeof services.actorId === 'string' && services.actorId.trim()
        ? services.actorId.trim()
        : this._actorId || 'player';
    if (services.economyLedger !== undefined) {
      this._economyLedger = services.economyLedger || null;
    }
    if (services.inventoryService !== undefined) {
      this._inventoryService = services.inventoryService || null;
    }
    if (!this._managerCmdSeq) this._managerCmdSeq = 1;
    const forwardedActor = services.actorId !== undefined ? { actorId: this._actorId } : {};
    this.fishing.bindDomainServices({
      ...services,
      ...forwardedActor,
    });
    this.cooking.bindDomainServices({
      ...services,
      ...forwardedActor,
    });
    return this;
  }

  bindWorldClock(worldClock) {
    this._worldClock = worldClock || null;
    this.fishing.bindWorldClock(worldClock);
    this.cooking.bindWorldClock(worldClock);
    return this;
  }

  unbindWorldClock() {
    this._worldClock = null;
    this.fishing.unbindWorldClock();
    this.cooking.unbindWorldClock();
    return this;
  }

  onTimeInterval(interval) {
    this.fishing.onTimeInterval(interval);
    return this.cooking.onTimeInterval(interval);
  }

  dispose() {
    this.unbindWorldClock();
    this.fishing.dispose();
    this.cooking.dispose();
    if (this._spawnedWorldProps?.container?.parent) {
      this._spawnedWorldProps.container.parent.remove(this._spawnedWorldProps.container);
    }
    this._spawnedWorldProps = null;
  }

  claimGuildCommission(commissionId, options = {}) {
    const comm = GUILD_CULINARY_AND_FISHING_COMMISSIONS.find((c) => c.id === commissionId);
    const st = this.commissionState[commissionId];
    if (!comm || !st) return { ok: false, reason: 'unknown_commission' };
    if (!st.completed) return { ok: false, reason: 'commission_incomplete' };
    if (st.claimed) return { ok: false, reason: 'already_claimed' };

    st.claimed = true;
    this.goldEarnedFromCommissions += comm.rewardGoldGp;
    this.renownEarnedFromCommissions += comm.rewardRenown;

    if (this._economyLedger && typeof this._economyLedger.transact === 'function' && comm.rewardGoldGp > 0) {
      if (!this._managerCmdSeq) this._managerCmdSeq = 1;
      this._economyLedger.transact({
        commandId: options.commandId || `cmd_fish_comm_${commissionId}_${this._managerCmdSeq++}`,
        actorId: this._actorId || 'player',
        kind: 'quest_reward',
        deltaCp: Math.round(comm.rewardGoldGp * 100),
        reason: `Culinary/Fishing commission reward: ${commissionId}`,
        gameSeconds: this.cooking._getCurrentGameSeconds(),
      });
    }

    if (comm.rewardTackleId) {
      this.fishing.addBaitOrTackle(comm.rewardTackleId, 1);
      this.fishing.equipTackle(comm.rewardTackleId);
      if (this._inventoryService && typeof this._inventoryService.addItems === 'function') {
        this._inventoryService.addItems(this._actorId || 'player', [
          { itemId: comm.rewardTackleId, quantity: 1 },
        ]);
      }
    }
    if (comm.rewardItems) {
      for (const [itemId, qty] of Object.entries(comm.rewardItems)) {
        if (FISHING_BAITS_AND_TACKLE[itemId]) {
          this.fishing.addBaitOrTackle(itemId, qty);
          if (this._inventoryService && typeof this._inventoryService.addItems === 'function') {
            this._inventoryService.addItems(this._actorId || 'player', [{ itemId, quantity: qty }]);
          }
        } else {
          this.cooking.addIngredient(itemId, qty);
        }
      }
    }

    return {
      ok: true,
      commissionId,
      rewardGoldGp: comm.rewardGoldGp,
      rewardRenown: comm.rewardRenown,
      rewardTackleId: comm.rewardTackleId || null,
      rewardItems: comm.rewardItems || {},
      messageZh: `已完成并交付公会委托${comm.title}！获得 ${comm.rewardGoldGp} 金币与声望 +${comm.rewardRenown}！`,
    };
  }

  /**
   * Spawns all 16 3D micro-voxel fishing docks (with V11 Golden Fish Shoal rings)
   * and all 12 3D cast-iron cooking cauldrons directly into a Three.js scene/group.
   */
  spawnWorldProps3D(parentGroup, sharedMats = {}, heightSampler = null) {
    ensureFishingSpotsCalibrated(this.macroWorld, this.fishing?._seedBase);
    const container = new THREE.Group();
    container.name = 'fishing_and_cooking_world_props';
    const docks = [];
    const cauldrons = [];

    for (const spot of this.fishing.spots || FISHING_SPOTS) {
      const dockMesh = buildFishingDock3DMesh(sharedMats, spot);
      const wy =
        typeof heightSampler === 'function' ? heightSampler(spot.x, spot.z, spot.y) : spot.y;
      dockMesh.position.set(spot.x, wy, spot.z);
      dockMesh.rotation.y = spot.yaw || 0;
      dockMesh.userData.spotId = spot.id;
      dockMesh.userData.interactKind = 'fishing_spot';
      dockMesh.userData.displayName = spot.name;
      dockMesh.userData.waterSurfaceY = spot.waterSurfaceY;
      dockMesh.userData.waterTargetOffset = spot.waterTargetOffset;
      container.add(dockMesh);
      docks.push({ spot, mesh: dockMesh });
    }

    for (const station of this.cookingStations || COOKING_STATIONS) {
      const potMesh = spawnCookingCauldron3D(container, station, sharedMats, heightSampler);
      cauldrons.push({ station, mesh: potMesh });
    }

    if (parentGroup && typeof parentGroup.add === 'function') {
      parentGroup.add(container);
    }
    this._spawnedWorldProps = { container, docks, cauldrons };
    return this._spawnedWorldProps;
  }

  updateWorldProps3D(timeSec = 0, envContext = null) {
    if (envContext) {
      this.fishing.refreshGoldenFishShoals(envContext, timeSec);
    } else {
      this.fishing.refreshGoldenFishShoals(this.fishing.envContext, timeSec);
    }
    if (!this._spawnedWorldProps) return;
    const snap = this.fishing.getSnapshot();
    for (const { spot, mesh } of this._spawnedWorldProps.docks) {
      updateFishingDockVisuals(mesh, timeSec, {
        ...snap,
        isActiveSpot: snap.spotId === spot.id,
        goldenShoalActive: this.fishing.isGoldenShoalActive(spot.id),
      });
    }
    for (const { mesh } of this._spawnedWorldProps.cauldrons) {
      updateCookingCauldronVisuals(mesh, timeSec);
    }
  }

  getFullCollectionOverview() {
    return {
      fishingEncyclopedia: this.fishing.getEncyclopediaProgress(),
      culinaryRecipes: this.cooking.getRecipeBookProgress(),
      chefMastery: this.cooking.getChefMasteryInfo(),
      activeFishShoalState: this.fishing.activeFishShoalState,
      commissions: this.getGuildCommissions(),
      activeMealModifiers: this.cooking.getPartyMealModifiers(),
    };
  }

  serialize() {
    return {
      version: 11,
      fishing: this.fishing.serialize(),
      cooking: this.cooking.serialize(),
      ...(this.tabletopDiningDirector ? {tabletop:this.tabletopDiningDirector.serializeState()} : {}),
      commissionState: JSON.parse(JSON.stringify(this.commissionState)),
      goldEarnedFromCommissions: this.goldEarnedFromCommissions,
      renownEarnedFromCommissions: this.renownEarnedFromCommissions,
      sunkenTreasureBag: JSON.parse(JSON.stringify(this.sunkenTreasureBag)),
      wave8TavernState: this.cooking._wave8TavernState
        ? JSON.parse(JSON.stringify(this.cooking._wave8TavernState))
        : null,
    };
  }

  deserialize(data = {}) {
    if (!data || typeof data !== 'object') return this;
    if (data.cooking) this.cooking.deserialize(data.cooking);
    if (data.tabletop) this.tabletopDiningDirector?.restoreState(data.tabletop);
    if (data.fishing) this.fishing.deserialize(data.fishing);
    // Keep shared ingredient pouch reference unified
    this.fishing.setSharedInventory(this.cooking.ingredients);
    if (data.commissionState) {
      for (const [cid, st] of Object.entries(data.commissionState)) {
        if (this.commissionState[cid]) {
          this.commissionState[cid] = { ...this.commissionState[cid], ...st };
        }
      }
    }
    if (typeof data.goldEarnedFromCommissions === 'number') {
      this.goldEarnedFromCommissions = data.goldEarnedFromCommissions;
    }
    if (typeof data.renownEarnedFromCommissions === 'number') {
      this.renownEarnedFromCommissions = data.renownEarnedFromCommissions;
    }
    if (Array.isArray(data.sunkenTreasureBag)) {
      this.sunkenTreasureBag = JSON.parse(JSON.stringify(data.sunkenTreasureBag));
    }
    if (data.wave8TavernState && typeof data.wave8TavernState === 'object') {
      this.cooking._wave8TavernState = JSON.parse(JSON.stringify(data.wave8TavernState));
    }
    return this;
  }
}


/* ============================================================================
 * 13. Embedded WebGL Real-Time 3D Micro-Voxel Campfire Stage Renderer:
 *     VoxelCookingStageRenderer3D
 *     - Mounts onto `<canvas data-cook-voxel-canvas="1">` with preserveDrawingBuffer
 *     - Renders all 4 0.026m 3D micro-voxel cooking utensils with dedicated multi-context
 *       safe PBR & Emissive materials, flickering warm PointLight campfire illumination,
 *       live 1~5 3D micro-voxel ingredients (`setIngredients`), joyous golden spark burst
 *       (`playCookBurst`), 360-deg pointer drag orbit + gentle idle breathing micro-rotation,
 *       and 100% leak-free `dispose()`.
 * ========================================================================== */

function _easeOutBackPlated(t) {
  const x = clamp(t, 0, 1);
  const c1 = 1.52;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function _createStageIsolatedVoxelMaterials() {
  const pbrMaterial = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.54,
    metalness: 0.12,
    flatShading: false,
  });
  pbrMaterial.customProgramCacheKey = () => 'cinder-crown-cooking-stage-pbr-v14-chiaroscuro';
  pbrMaterial.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute float aMetal;
attribute float aCavity;
varying float vStageMetal;
varying float vStageAO;`
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
vStageMetal = clamp( aMetal, 0.0, 1.0 );
vStageAO = clamp( 1.0 - aCavity, 0.0, 1.0 );`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying float vStageMetal;
varying float vStageAO;`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
roughnessFactor = mix( 0.44, 0.17, clamp( vStageMetal, 0.0, 1.0 ) );`
      )
      .replace(
        '#include <metalnessmap_fragment>',
        `#include <metalnessmap_fragment>
metalnessFactor = mix( 0.05, 0.76, clamp( vStageMetal, 0.0, 1.0 ) );`
      )
      .replace(
        '#include <aomap_fragment>',
        `#include <aomap_fragment>
{
  float stgMetal = clamp( vStageMetal, 0.0, 1.0 );
  float stgMatte = 1.0 - stgMetal;
  float stgAO = clamp( vStageAO, 0.0, 1.0 );

  // 1. Deep nocturnal hearth cavity & shadow core contrast (zero flat washed-out ambient)
  float stgCavityDiff = mix( mix( 0.34, 0.42, stgMetal ), 1.06, pow( stgAO, 1.35 ) );
  float stgCavitySpec = mix( 0.22, 1.0, smoothstep( 0.12, 0.84, stgAO ) );
  reflectedLight.indirectDiffuse *= stgCavityDiff;
  reflectedLight.directDiffuse *= mix( 0.68, 1.08, stgAO );
  reflectedLight.directSpecular *= stgCavitySpec;
  reflectedLight.indirectSpecular *= stgCavitySpec;

  // 2. Physical Dual-Temperature Chiaroscuro Specular & Glaze Highlights:
  //    - Strong bottom-up warm orange firelight across cauldron belly, kiln arch & porcelain dish base
  //    - Subtle top-rear nocturnal azure-celadon cold contour rim along unlit upper pot lip & bail handle
  vec3 stgWN = normalize( inverseTransformDirection( normal, viewMatrix ) );
  vec3 stgViewDir = normalize( vViewPosition );
  float stgNdotV = clamp( dot( normal, stgViewDir ), 0.0, 1.0 );
  float stgFresnel = pow( 1.0 - stgNdotV, 2.35 );
  float stgBevelRidge = smoothstep( 0.70, 0.99, stgAO );

  float stgNightZenith = clamp( stgWN.y * 0.62 + 0.30, 0.0, 1.0 ) * clamp( -stgWN.z * 0.45 + 0.65, 0.0, 1.0 );
  float stgFireUnder = clamp( -stgWN.y * 0.75 + 0.44, 0.0, 1.0 );

  vec3 stgAzureNightRim = vec3( 0.34, 0.72, 0.96 ) * ( stgFresnel * 0.34 + stgBevelRidge * 0.08 ) * stgNightZenith;
  vec3 stgEmberUnderSpec = vec3( 1.0, 0.46, 0.12 ) * ( stgFresnel * 0.44 + stgBevelRidge * 0.18 + 0.10 ) * stgFireUnder;

  // Metallic cast-iron, hammered copper & silver rim specular
  reflectedLight.indirectSpecular += ( stgAzureNightRim * 0.92 + stgEmberUnderSpec * 1.28 ) * stgMetal * stgCavitySpec;

  // Ceramic porcelain glaze & gourmet sauce sheen on non-metal bevels (warm firelight glaze + delicate cool night contour)
  float stgGlazeMask = stgMatte * ( stgFresnel * 0.65 + stgBevelRidge * 0.35 ) * stgCavitySpec;
  reflectedLight.indirectSpecular += ( stgEmberUnderSpec * 0.42 + stgAzureNightRim * 0.24 ) * stgGlazeMask;
  reflectedLight.directDiffuse += vec3( 1.0, 0.52, 0.16 ) * ( stgFireUnder * 0.12 * stgAO );
}`
      );
  };

  const emissiveMaterial = new THREE.MeshBasicMaterial({
    vertexColors: true,
  });
  return { pbrMaterial, emissiveMaterial };
}

export class VoxelCookingStageRenderer3D {
  constructor(options = {}) {
    const opts =
      options && typeof options.getContext === 'function' ? { canvas: options } : options || {};

    this.utensilId = normalizeCookingUtensilId(opts.utensilId || 'cast_iron_pot');
    this.ingredientIds = Array.isArray(opts.ingredientIds) ? [...opts.ingredientIds] : [];
    this._lastPreparedIngredientIds =
      this.ingredientIds.length > 0 ? [...this.ingredientIds] : [];
    this.autoStart = opts.autoStart !== false;

    this.canvas = null;
    this.renderer = null;
    this.isDisposed = false;

    this._materials = _createStageIsolatedVoxelMaterials();
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45.5, 680 / 410, 0.08, 25.0);

    // Orbit state: elevated 3/4 view with generous 4-edge transparent safety margin for utensil + hearth + prep board + front plated dish
    const initTall = this.utensilId === 'cast_iron_pot' || this.utensilId === 'stone_oven';
    const initTargetY = initTall ? 0.475 : 0.34;
    this._target = new THREE.Vector3(0.16, initTargetY, 0.04);
    this._lookAtPoint = new THREE.Vector3(0.16, initTargetY, 0.04);
    this._userYaw = 0.34;
    this._userPitch = 0.41;
    this._distance = initTall ? 2.12 : 2.02;
    this._isDragging = false;
    this._lastPointerX = 0;
    this._lastPointerY = 0;
    this._idleBlend = 1.0;

    this._elapsedSec = 0;
    this._lastFrameMs = 0;
    this._rafId = null;
    this._burstTimer = 0;
    this._burstDuration = 1.35;
    this._utensilPopTimer = 0;

    this._utensilCache = new Map();
    this._activeRig = null;
    this._burstParticles = [];
    this._disposables = [];

    // Foreground 0.020m 3D Plated Gourmet Dish presentation anchor & smooth state machine
    this._platedDishBasePos = { x: 0.25, y: 0.0, z: 0.47 };
    this._platedDishAnchor = new THREE.Group();
    this._platedDishAnchor.name = 'plated_gourmet_dish_stage_anchor';
    this._platedDishAnchor.position.set(
      this._platedDishBasePos.x,
      this._platedDishBasePos.y,
      this._platedDishBasePos.z
    );
    this._platedDishAnchor.visible = false;
    this.scene.add(this._platedDishAnchor);
    this._platedDishRig = null;
    this._platedDishState = {
      active: false,
      mode: 'hidden', // 'hidden' | 'presenting' | 'retracting'
      progress: 0,
      lastContext: null,
    };

    this._initStageLightingAndGround();
    this._buildBurstParticlePool();
    this.setUtensil(this.utensilId);
    if (this.ingredientIds.length > 0) {
      this.setIngredients(this.ingredientIds);
    }

    this._boundPointerDown = this._onPointerDown.bind(this);
    this._boundPointerMove = this._onPointerMove.bind(this);
    this._boundPointerUp = this._onPointerUp.bind(this);
    this._boundWheel = this._onWheel.bind(this);
    this._boundTick = this._tick.bind(this);
    this._resizeObserver = null;

    if (opts.canvas) {
      this.mount(opts.canvas);
    }
  }

  _initStageLightingAndGround() {
    // Physical Nocturnal Campfire Chiaroscuro Lighting Rig (Zero flat omnidirectional fill!):
    // (0) Restrained deep night-sky & ember-earth shadow floor so pot back & unlit flanks stay richly dark
    this.hemiLight = new THREE.HemisphereLight(0x284566, 0x1e0e06, 0.20);
    this.scene.add(this.hemiLight);

    // (1) Low grazing hearth-side warm fill (slashed from flat 1.75 -> 0.30 so dark pot back retains deep chiaroscuro)
    this.frontSoftLight = new THREE.DirectionalLight(0xffb066, 0.30);
    this.frontSoftLight.position.set(1.45, 0.38, 1.88);
    this.scene.add(this.frontSoftLight);

    // (2) Subtle upper night-sky celadon-azure cold contour rim light + zenith cold metallic/glaze edge graze
    this.skyRimLight = new THREE.DirectionalLight(0x52a8e2, 0.64);
    this.skyRimLight.position.set(-2.35, 3.85, -2.45);
    this.scene.add(this.skyRimLight);

    this.crownSpecLight = new THREE.DirectionalLight(0x74c2f0, 0.32);
    this.crownSpecLight.position.set(-1.15, 4.35, -0.85);
    this.scene.add(this.crownSpecLight);

    // (3) Dominant flickering bottom-up charcoal fire warm-orange primary PointLight + upward hearth under-bounce
    //     Illuminates cast-iron pot belly, stone-oven brick arch mouth & 3D gourmet porcelain dish glaze from below!
    this.firePointLight = new THREE.PointLight(0xff6b18, 5.65, 5.2, 1.55);
    this.firePointLight.position.set(0.0, 0.18, 0.10);
    this.scene.add(this.firePointLight);

    this.hearthUnderFillLight = new THREE.DirectionalLight(0xff781f, 1.62);
    this.hearthUnderFillLight.position.set(0.10, -1.72, 0.94);
    this.scene.add(this.hearthUnderFillLight);

    // Low-angle warm firelight glaze accent sweeping across foreground 3D plated gourmet dish porcelain & sauce
    this.dishAccentLight = new THREE.PointLight(0xff9e3d, 0.72, 2.75, 1.45);
    this.dishAccentLight.position.set(0.24, 0.34, 0.76);
    this.scene.add(this.dishAccentLight);

    this.lightingProfile = 'nocturnal_campfire_chiaroscuro_v14';

    // Dark charred hearth slate plinth hugging the stone campfire base with clean transparent margins
    const plinthGeom = _createSteppedVoxelHorizontalRingOrDiscGeometry(0, 0.50, 0.032, 22);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x1b140f,
      roughness: 0.90,
      metalness: 0.12,
      flatShading: true,
    });
    const plinthMesh = new THREE.Mesh(plinthGeom, plinthMat);
    plinthMesh.position.set(0.03, -0.016, 0.02);
    this.scene.add(plinthMesh);

    const glowGeom = _createSteppedVoxelHorizontalRingOrDiscGeometry(0.16, 0.56, 0.006, 20);
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xff6e1a,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.hearthGlowDisc = new THREE.Mesh(glowGeom, glowMat);
    this.hearthGlowDisc.position.set(0.03, 0.004, 0.02);
    this.scene.add(this.hearthGlowDisc);

    this._disposables.push(plinthGeom, plinthMat, glowGeom, glowMat);
  }

  _buildBurstParticlePool() {
    this._burstGroup = new THREE.Group();
    this._burstGroup.name = 'cook_burst_golden_sparks';
    const vs = COOKING_UTENSIL_VOXEL_SIZE;
    const sparkGeom = _createSteppedVoxelBoxBufferGeometry(vs * 1.15, vs * 1.15, vs * 1.15);
    this._disposables.push(sparkGeom);

    for (let i = 0; i < 38; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? 0xfff3bf : i % 3 === 1 ? 0xffd43b : 0xff7b1c,
        transparent: true,
        opacity: 0,
      });
      this._disposables.push(mat);
      const mesh = new THREE.Mesh(sparkGeom, mat);
      mesh.visible = false;
      mesh.userData = {
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 1.0,
      };
      this._burstGroup.add(mesh);
      this._burstParticles.push(mesh);
    }
    this.scene.add(this._burstGroup);
  }

  _disposePlatedDishRig() {
    if (!this._platedDishRig) return;
    const oldRig = this._platedDishRig;
    this._platedDishAnchor.remove(oldRig);
    oldRig.traverse((obj) => {
      if (obj.isMesh) {
        if (obj.geometry && !obj.userData?.sharedCachedGeometry) {
          obj.geometry.dispose();
        }
        if (
          obj.material &&
          obj.material !== this._materials.pbrMaterial &&
          obj.material !== this._materials.emissiveMaterial &&
          typeof obj.material.dispose === 'function'
        ) {
          obj.material.dispose();
        }
      }
    });
    this._platedDishRig = null;
  }

  _syncPlatedDishTransform() {
    const p = clamp(this._platedDishState.progress, 0, 1);
    if (!this._platedDishRig || p <= 0.0001) {
      this._platedDishAnchor.visible = false;
      if (this._activeRig?.userData?.ingredientsGroup) {
        this._activeRig.userData.ingredientsGroup.visible = true;
        this._activeRig.userData.ingredientsGroup.scale.setScalar(1.0);
      }
      return;
    }

    this._platedDishAnchor.visible = true;
    const isPresenting = this._platedDishState.mode === 'presenting';
    const eased = isPresenting ? _easeOutBackPlated(p) : p * p * (3 - 2 * p);
    const bobY = p >= 0.99 ? Math.sin(this._elapsedSec * 2.2) * 0.004 : 0;

    this._platedDishAnchor.position.set(
      this._platedDishBasePos.x,
      this._platedDishBasePos.y - (1.0 - Math.min(1.06, eased)) * 0.14 + bobY,
      this._platedDishBasePos.z
    );
    const dishScale = Math.max(0.05, isPresenting ? 0.32 + 0.68 * eased : eased);
    this._platedDishAnchor.scale.setScalar(dishScale);
    this._platedDishAnchor.rotation.y =
      (1.0 - Math.min(1.0, p)) * (isPresenting ? -0.34 : 0.22) +
      Math.sin(this._elapsedSec * 0.9) * 0.035 * p;

    // Smoothly tuck raw prep ingredients away while plated dish is on center presentation
    if (this._activeRig?.userData?.ingredientsGroup) {
      const prepVis = clamp(1.0 - p * 1.15, 0, 1);
      this._activeRig.userData.ingredientsGroup.visible = prepVis > 0.02;
      this._activeRig.userData.ingredientsGroup.scale.setScalar(Math.max(0.01, prepVis));
    }

    updatePlatedGourmetDishVisuals(this._platedDishRig, this._elapsedSec, p);
  }

  _beginRetractPlatedDish(immediate = false) {
    if (!this._platedDishState.active && this._platedDishState.mode === 'hidden') return;
    if (immediate) {
      this._platedDishState.active = false;
      this._platedDishState.mode = 'hidden';
      this._platedDishState.progress = 0;
      this._platedDishAnchor.visible = false;
      this._disposePlatedDishRig();
      if (this._activeRig?.userData?.ingredientsGroup) {
        this._activeRig.userData.ingredientsGroup.visible = true;
        this._activeRig.userData.ingredientsGroup.scale.setScalar(1.0);
      }
      return;
    }
    if (this._platedDishState.mode === 'presenting') {
      this._platedDishState.mode = 'retracting';
    }
  }

  clearPlatedDish(immediate = false) {
    this._beginRetractPlatedDish(immediate);
    this.renderFrame();
    return this;
  }

  getPlatedDishStats() {
    if (!this._platedDishRig?.userData?.meshStats) return null;
    return {
      active: this._platedDishState.active,
      mode: this._platedDishState.mode,
      progress: this._platedDishState.progress,
      ...this._platedDishRig.userData.meshStats,
    };
  }

  mount(canvasEl) {
    if (!canvasEl) return this;
    this.isDisposed = false;

    if (this.canvas === canvasEl && this.renderer) {
      this._syncCanvasSize();
      this.renderFrame();
      this._startLoop();
      return this;
    }

    this._detachCanvasOnly();
    this.canvas = canvasEl;

    if (this.canvas.style) {
      this.canvas.style.cursor = 'grab';
      this.canvas.style.touchAction = 'none';
    }

    if (typeof this.canvas.addEventListener === 'function') {
      this.canvas.addEventListener('pointerdown', this._boundPointerDown);
      this.canvas.addEventListener('wheel', this._boundWheel, { passive: true });
    }
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('pointermove', this._boundPointerMove);
      window.addEventListener('pointerup', this._boundPointerUp);
      window.addEventListener('pointercancel', this._boundPointerUp);
    }

    if (typeof ResizeObserver === 'function' && typeof Element !== 'undefined' && canvasEl instanceof Element) {
      this._resizeObserver = new ResizeObserver(() => {
        if (!this.isDisposed) {
          this._syncCanvasSize();
          this.renderFrame();
        }
      });
      this._resizeObserver.observe(canvasEl);
    }

    // Initialize WebGLRenderer safely (gracefully degrades in headless Node tests without GPU/DOM)
    try {
      const renderer = new THREE.WebGLRenderer({
        canvas: canvasEl,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true,
      });
      renderer.setClearColor(0x000000, 0);
      if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) {
        renderer.outputColorSpace = THREE.SRGBColorSpace;
      }
      if ('toneMapping' in renderer && THREE.ACESFilmicToneMapping !== undefined) {
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.18;
      }
      this.renderer = renderer;
    } catch (_err) {
      this.renderer = null;
    }

    this._syncCanvasSize();
    this.renderFrame();
    if (this.autoStart) {
      this._startLoop();
    }
    return this;
  }

  _detachCanvasOnly() {
    this._stopLoop();
    if (this._resizeObserver) {
      try {
        this._resizeObserver.disconnect();
      } catch (_e) {
        // ignore
      }
      this._resizeObserver = null;
    }
    if (this.canvas && typeof this.canvas.removeEventListener === 'function') {
      this.canvas.removeEventListener('pointerdown', this._boundPointerDown);
      this.canvas.removeEventListener('wheel', this._boundWheel);
    }
    if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('pointermove', this._boundPointerMove);
      window.removeEventListener('pointerup', this._boundPointerUp);
      window.removeEventListener('pointercancel', this._boundPointerUp);
    }
    if (this.renderer) {
      const oldCanvas = this.canvas;
      try {
        this.renderer.dispose();
        if (oldCanvas && oldCanvas.isConnected === false && typeof this.renderer.forceContextLoss === 'function') {
          this.renderer.forceContextLoss();
        }
      } catch (_e) {
        // ignore headless context cleanup
      }
      this.renderer = null;
    }
    this.canvas = null;
  }

  _syncCanvasSize() {
    if (!this.canvas) return;
    const rect =
      typeof this.canvas.getBoundingClientRect === 'function'
        ? this.canvas.getBoundingClientRect()
        : null;
    const cssW = Math.max(
      180,
      Math.round(rect?.width || this.canvas.clientWidth || this.canvas.width || 680)
    );
    const cssH = Math.max(
      150,
      Math.round(rect?.height || this.canvas.clientHeight || this.canvas.height || 410)
    );
    this.resize(cssW, cssH);
  }

  resize(width, height) {
    const w = Math.max(64, Math.round(Number(width) || 680));
    const h = Math.max(64, Math.round(Number(height) || 410));
    const aspect = w / h;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();

    if (this.renderer) {
      const dpr =
        typeof window !== 'undefined' && window.devicePixelRatio
          ? Math.min(2, window.devicePixelRatio)
          : 1;
      this.renderer.setPixelRatio(dpr);
      this.renderer.setSize(w, h, false);
    }
    return this;
  }

  setUtensil(utensilId) {
    const nextId = normalizeCookingUtensilId(utensilId);
    const isFirstMount = !this._activeRig;
    const switchedUtensil = !isFirstMount && nextId !== this.utensilId;
    const changed = switchedUtensil || isFirstMount;
    this.utensilId = nextId;

    if (switchedUtensil) {
      // Smoothly return from plated dish display to prep state when player switches utensil
      this._lastPreparedIngredientIds =
        this.ingredientIds.length > 0 ? [...this.ingredientIds] : [];
      this._beginRetractPlatedDish(false);
    }

    let rig = this._utensilCache.get(nextId);
    if (!rig) {
      rig = buildCookingUtensil3DMesh(nextId, this._materials);
      this._utensilCache.set(nextId, rig);
      this.scene.add(rig);
    }

    for (const [id, entryRig] of this._utensilCache.entries()) {
      entryRig.visible = id === nextId;
    }
    this._activeRig = rig;

    if (changed) {
      const isTallUtensil = nextId === 'cast_iron_pot' || nextId === 'stone_oven';
      this._distance = isTallUtensil ? 2.12 : 2.02;
      this._target.set(0.16, isTallUtensil ? 0.475 : 0.34, 0.04);
      this._utensilPopTimer = 0.24;
      this._rebuildActiveIngredientVoxels(false);
    }
    this.renderFrame();
    return rig.userData.meshStats;
  }

  setIngredients(ingredientIds = []) {
    const incoming = Array.isArray(ingredientIds)
      ? ingredientIds
          .map((item) =>
            typeof item === 'string'
              ? item
              : item?.ingredientId || item?.id || ''
          )
          .filter(Boolean)
          .slice(0, 5)
      : [];
    const prevKey = this.ingredientIds.join('|');
    const nextKey = incoming.join('|');
    const addedMore = incoming.length > this.ingredientIds.length;
    this.ingredientIds = incoming;

    if (incoming.length > 0) {
      this._lastPreparedIngredientIds = [...incoming];
      // Smoothly return from plated dish display to prep state when player selects ingredients again
      const wasPresentingDish =
        this._platedDishState.mode === 'presenting' || this._platedDishState.active;
      if (wasPresentingDish) {
        this._beginRetractPlatedDish(false);
      }
      if (
        prevKey !== nextKey ||
        wasPresentingDish ||
        (this._activeRig && this._activeRig.userData.ingredientsGroup.children.length === 0)
      ) {
        this._rebuildActiveIngredientVoxels(addedMore || wasPresentingDish);
        this.renderFrame();
      }
      return this.ingredientIds;
    }

    if (prevKey !== nextKey) {
      this._rebuildActiveIngredientVoxels(false);
      this.renderFrame();
    }
    return this.ingredientIds;
  }

  _rebuildActiveIngredientVoxels(animateDrop = false) {
    if (!this._activeRig) return;
    const ingGroup = this._activeRig.userData.ingredientsGroup;
    const meta = this._activeRig.userData.meta || {};

    while (ingGroup.children.length > 0) {
      const child = ingGroup.children[0];
      ingGroup.remove(child);
      child.traverse((obj) => {
        if (obj.isMesh && obj.geometry) obj.geometry.dispose();
      });
    }

    const prepSlots = meta.prepSlots || [];
    const cookSlots = meta.cookSlots || [];

    for (let i = 0; i < this.ingredientIds.length; i++) {
      const rawId = this.ingredientIds[i];
      const spawnTime = animateDrop && i === this.ingredientIds.length - 1 ? this._elapsedSec : -10;

      // 1. Place 3D micro-voxel ingredient on the side oak butcher chopping board
      if (prepSlots[i]) {
        const prepMesh = buildIngredientMicroVoxelMesh3D(rawId, this._materials);
        prepMesh.position.set(prepSlots[i].x, prepSlots[i].y, prepSlots[i].z);
        prepMesh.userData = {
          zone: 'prep',
          ingredientId: rawId,
          basePos: { ...prepSlots[i] },
          baseYaw: i * 1.15,
          phase: i * 0.9,
          spawnTimeSec: spawnTime,
        };
        ingGroup.add(prepMesh);
      }

      // 2. Place matching 3D micro-voxel ingredient directly inside/onto the active 3D utensil!
      if (cookSlots[i]) {
        const cookMesh = buildIngredientMicroVoxelMesh3D(rawId, this._materials);
        cookMesh.scale.setScalar(0.95);
        cookMesh.position.set(cookSlots[i].x, cookSlots[i].y, cookSlots[i].z);
        cookMesh.userData = {
          zone: 'cook',
          ingredientId: rawId,
          basePos: { ...cookSlots[i] },
          baseYaw: i * 1.45 + 0.5,
          phase: i * 1.25,
          spawnTimeSec: spawnTime,
        };
        ingGroup.add(cookMesh);
      }
    }
  }

  playCookBurst(cookedDish = null) {
    this._burstTimer = this._burstDuration;
    const fallbackIngs =
      this.ingredientIds.length > 0
        ? this.ingredientIds
        : this._lastPreparedIngredientIds;
    const dishCtx = _resolvePlatedDishContext(cookedDish, this.utensilId, fallbackIngs);

    // Ensure displayed 3D utensil matches cookedDish.utensilId if explicitly supplied
    if (dishCtx.utensilId && dishCtx.utensilId !== this.utensilId) {
      const savedIngs = [...fallbackIngs];
      this.utensilId = dishCtx.utensilId;
      const isTallUtensil = this.utensilId === 'cast_iron_pot' || this.utensilId === 'stone_oven';
      this._distance = isTallUtensil ? 2.12 : 2.02;
      this._target.set(0.16, isTallUtensil ? 0.475 : 0.34, 0.04);
      let rig = this._utensilCache.get(this.utensilId);
      if (!rig) {
        rig = buildCookingUtensil3DMesh(this.utensilId, this._materials);
        this._utensilCache.set(this.utensilId, rig);
        this.scene.add(rig);
      }
      for (const [id, entryRig] of this._utensilCache.entries()) {
        entryRig.visible = id === this.utensilId;
      }
      this._activeRig = rig;
      this._lastPreparedIngredientIds = savedIngs;
    }

    const originY = this.utensilId === 'cast_iron_pot' ? 0.68 : 0.48;

    // 1. Erupt 28 golden campfire sparks from utensil + 10 celebratory aroma sparkles around foreground platter
    const hearthSparkCount = 28;
    for (let i = 0; i < this._burstParticles.length; i++) {
      const p = this._burstParticles[i];
      if (i < hearthSparkCount) {
        const ang = (i / hearthSparkCount) * Math.PI * 2 + (i % 3) * 0.21;
        const speedH = 0.35 + (i % 5) * 0.14;
        p.position.set(Math.cos(ang) * 0.08, originY, Math.sin(ang) * 0.08);
        p.userData.vx = Math.cos(ang) * speedH;
        p.userData.vy = 0.85 + (i % 4) * 0.28;
        p.userData.vz = Math.sin(ang) * speedH;
        p.userData.life = 0;
        p.userData.maxLife = 0.75 + (i % 4) * 0.16;
      } else {
        const j = i - hearthSparkCount;
        const ang = (j / Math.max(1, this._burstParticles.length - hearthSparkCount)) * Math.PI * 2;
        const rad = 0.14 + (j % 3) * 0.04;
        p.position.set(
          this._platedDishBasePos.x + Math.cos(ang) * rad,
          0.14,
          this._platedDishBasePos.z + Math.sin(ang) * rad
        );
        p.userData.vx = Math.cos(ang) * 0.18;
        p.userData.vy = 0.62 + (j % 3) * 0.18;
        p.userData.vz = Math.sin(ang) * 0.18;
        p.userData.life = 0;
        p.userData.maxLife = 0.85 + (j % 3) * 0.15;
      }
      p.visible = true;
      p.material.opacity = 1.0;
    }

    // 2. Sculpt & present freshly cooked 0.020m 3D Micro-Voxel Gourmet Plated Dish on front tray!
    this._disposePlatedDishRig();
    this._platedDishRig = buildPlatedGourmetDish3DMesh(
      {
        ...(cookedDish && typeof cookedDish === 'object' ? cookedDish : {}),
        utensilId: dishCtx.utensilId,
        usedIngredients:
          dishCtx.usedIngredients.length > 0 ? dishCtx.usedIngredients : fallbackIngs,
        isDubious: dishCtx.isDubious,
        isGreatSuccess: dishCtx.isGreatSuccess,
      },
      this._materials
    );
    this._platedDishAnchor.add(this._platedDishRig);
    this._platedDishState.active = true;
    this._platedDishState.mode = 'presenting';
    this._platedDishState.progress = 0.22;
    this._platedDishState.lastContext = dishCtx;
    this._syncPlatedDishTransform();

    this.renderFrame();
    return true;
  }

  triggerCookBurst(cookedDish = null) {
    return this.playCookBurst(cookedDish);
  }

  playCookAnimation(cookedDish = null) {
    return this.playCookBurst(cookedDish);
  }

  render() {
    return this.renderFrame();
  }

  destroy() {
    return this.dispose();
  }

  getMeshStats(utensilId = null) {
    if (utensilId) {
      const id = normalizeCookingUtensilId(utensilId);
      let rig = this._utensilCache.get(id);
      if (!rig) {
        rig = buildCookingUtensil3DMesh(id, this._materials);
        this._utensilCache.set(id, rig);
        rig.visible = id === this.utensilId;
        this.scene.add(rig);
      }
      return { ...rig.userData.meshStats };
    }
    return this._activeRig ? { ...this._activeRig.userData.meshStats } : null;
  }

  _onPointerDown(e) {
    this._isDragging = true;
    this._lastPointerX = e.clientX || 0;
    this._lastPointerY = e.clientY || 0;
    this._idleBlend = 0;
    if (this.canvas?.style) this.canvas.style.cursor = 'grabbing';
  }

  _onPointerMove(e) {
    if (!this._isDragging) return;
    const cx = e.clientX || 0;
    const cy = e.clientY || 0;
    const dx = cx - this._lastPointerX;
    const dy = cy - this._lastPointerY;
    this._lastPointerX = cx;
    this._lastPointerY = cy;

    // Full 360-degree horizontal rotation + clamped vertical inspection pitch
    this._userYaw -= dx * 0.011;
    this._userPitch = clamp(this._userPitch + dy * 0.008, 0.16, 0.86);
    this.renderFrame();
  }

  _onPointerUp() {
    if (!this._isDragging) return;
    this._isDragging = false;
    if (this.canvas?.style) this.canvas.style.cursor = 'grab';
  }

  _onWheel(e) {
    if (!e || typeof e.deltaY !== 'number') return;
    this._distance = clamp(this._distance + e.deltaY * 0.0012, 1.65, 3.05);
    this.renderFrame();
  }

  _startLoop() {
    if (this._rafId !== null || this.isDisposed) return;
    if (typeof requestAnimationFrame !== 'function') return;
    this._lastFrameMs =
      typeof performance !== 'undefined' && typeof performance.now === 'function'
        ? performance.now()
        : 0;
    this._rafId = requestAnimationFrame(this._boundTick);
  }

  _stopLoop() {
    if (this._rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this._rafId);
    }
    this._rafId = null;
  }

  _tick(nowMs) {
    if (this.isDisposed) return;
    this._rafId = null;
    if (this.canvas && this.canvas.isConnected === false) {
      // Pause cleanly if host DOM panel was closed without explicit dispose
      return;
    }
    const dt = clamp(((nowMs || 0) - (this._lastFrameMs || nowMs || 0)) / 1000, 0.001, 0.08);
    this._lastFrameMs = nowMs;
    this.update(dt);
    this.renderFrame();
    if (!this.isDisposed && typeof requestAnimationFrame === 'function') {
      this._rafId = requestAnimationFrame(this._boundTick);
    }
  }

  update(dtSec = 0.016) {
    const dt = clamp(Number(dtSec) || 0.016, 0.0005, 0.1);
    this._elapsedSec += dt;

    if (!this._isDragging) {
      this._idleBlend = Math.min(1.0, this._idleBlend + dt * 0.85);
    }

    let burstStrength = 0;
    if (this._burstTimer > 0) {
      this._burstTimer = Math.max(0, this._burstTimer - dt);
      burstStrength = Math.sin((this._burstTimer / this._burstDuration) * Math.PI);
    }

    if (this._utensilPopTimer > 0 && this._activeRig) {
      this._utensilPopTimer = Math.max(0, this._utensilPopTimer - dt);
      const t = 1 - this._utensilPopTimer / 0.24;
      const s = 0.9 + Math.sin(Math.min(1, t) * Math.PI * 0.65) * 0.115;
      this._activeRig.scale.setScalar(t >= 0.99 ? 1.0 : s);
    } else if (this._activeRig) {
      this._activeRig.scale.setScalar(1.0);
    }

    // Update active 3D micro-voxel utensil animations
    if (this._activeRig) {
      updateCookingCauldronVisuals(this._activeRig, this._elapsedSec, burstStrength);
    }

    // Advance 0.020m 3D Plated Gourmet Dish presentation / smooth retract animation
    if (this._platedDishState.mode === 'presenting') {
      this._platedDishState.progress = Math.min(
        1.0,
        this._platedDishState.progress + dt / 0.44
      );
      this._syncPlatedDishTransform();
    } else if (this._platedDishState.mode === 'retracting') {
      this._platedDishState.progress = Math.max(
        0.0,
        this._platedDishState.progress - dt / 0.28
      );
      if (this._platedDishState.progress <= 0.001) {
        this._beginRetractPlatedDish(true);
      } else {
        this._syncPlatedDishTransform();
      }
    }

    // Update burst golden voxel particles
    for (let i = 0; i < this._burstParticles.length; i++) {
      const p = this._burstParticles[i];
      if (!p.visible) continue;
      p.userData.life += dt;
      if (p.userData.life >= p.userData.maxLife) {
        p.visible = false;
        continue;
      }
      p.userData.vy -= 2.25 * dt;
      p.position.x += p.userData.vx * dt;
      p.position.y += p.userData.vy * dt;
      p.position.z += p.userData.vz * dt;
      p.rotation.x += 6.5 * dt;
      p.rotation.y += 5.2 * dt;
      p.material.opacity = Math.max(0, 1 - p.userData.life / p.userData.maxLife);
    }

    // Organic multi-harmonic flickering bottom charcoal-fire primary PointLight, upward hearth bounce & dish porcelain glaze glow
    const flicker =
      Math.sin(this._elapsedSec * 11.7) * 0.46 +
      Math.cos(this._elapsedSec * 18.3) * 0.28 +
      Math.sin(this._elapsedSec * 27.1) * 0.14;
    this.firePointLight.intensity = 5.65 + flicker + burstStrength * 3.4;
    this.firePointLight.position.x = Math.sin(this._elapsedSec * 8.9) * 0.036;
    this.firePointLight.position.y = 0.175 + Math.sin(this._elapsedSec * 13.4) * 0.014;
    this.firePointLight.position.z = 0.10 + Math.cos(this._elapsedSec * 7.6) * 0.036;
    if (this.hearthUnderFillLight) {
      this.hearthUnderFillLight.intensity = 1.62 + flicker * 0.24 + burstStrength * 0.55;
    }
    if (this.dishAccentLight) {
      this.dishAccentLight.intensity =
        0.72 + flicker * 0.12 + this._platedDishState.progress * 1.95 + burstStrength * 0.65;
    }
    if (this.hearthGlowDisc?.material) {
      this.hearthGlowDisc.material.opacity = 0.24 + flicker * 0.05 + burstStrength * 0.16;
    }
  }

  renderFrame() {
    // Update camera spherical orbit (360-deg user drag + subtle idle breathing + foreground dish presentation framing)
    const idleYawOffset =
      Math.sin(this._elapsedSec * 0.68) * 0.18 * this._idleBlend;
    const idlePitchOffset =
      Math.cos(this._elapsedSec * 0.52) * 0.022 * this._idleBlend;
    const yaw = this._userYaw + idleYawOffset;
    const pitch = clamp(this._userPitch + idlePitchOffset, 0.14, 0.88);
    const aspectBoost = this.camera.aspect < 1.15 ? (1.15 - this.camera.aspect) * 0.55 : 0;
    const dishFocus = clamp(this._platedDishState?.progress || 0, 0, 1);
    const dist = this._distance + aspectBoost + dishFocus * 0.14;

    this._lookAtPoint.set(
      this._target.x + dishFocus * 0.04,
      this._target.y - dishFocus * 0.02,
      this._target.z + dishFocus * 0.08
    );

    const cosP = Math.cos(pitch);
    this.camera.position.set(
      this._lookAtPoint.x + Math.sin(yaw) * cosP * dist,
      this._lookAtPoint.y + Math.sin(pitch) * dist,
      this._lookAtPoint.z + Math.cos(yaw) * cosP * dist
    );
    this.camera.lookAt(this._lookAtPoint);

    if (this.renderer) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  dispose() {
    if (this.isDisposed) return;
    this.isDisposed = true;
    this._detachCanvasOnly();
    this._disposePlatedDishRig();

    for (const rig of this._utensilCache.values()) {
      rig.traverse((obj) => {
        if (obj.isMesh && obj.geometry) {
          obj.geometry.dispose();
        }
        if (
          obj.isMesh &&
          obj.material &&
          obj.material !== this._materials.pbrMaterial &&
          obj.material !== this._materials.emissiveMaterial &&
          typeof obj.material.dispose === 'function'
        ) {
          obj.material.dispose();
        }
      });
    }
    this._utensilCache.clear();
    this._activeRig = null;

    for (const d of this._disposables) {
      if (d && typeof d.dispose === 'function') d.dispose();
    }
    this._disposables.length = 0;

    this._materials.pbrMaterial.dispose();
    this._materials.emissiveMaterial.dispose();
  }
}


/* ============================================================================
 * V19 R4-07: Four-Layer Water-Body Stratified Angling (32 Canonical Species),
 * Four-Step Culinary & Oak-Cask Brewing Pipeline (`brewBeverageInCask`),
 * Dynamic Bridge to `./TablewareAndDiningPlating3D.js` (24 Tableware & 399 Gourmet Items),
 * and Strictly Bounded 3-Tier Quality (`家常 / 醇香 / 御膳佳酿`, Zero Stat Explosion)
 * ========================================================================== */

export const WATER_STRATA_ANGLING_LAYERS = Object.freeze({
  stream_shallows_float: Object.freeze({
    id: 'stream_shallows_float',
    nameZh: '溪流浅滩浮漂钓',
    rodAndRigZh: '细竹溪流竿配芦苇红尾浮漂',
    depthBandMeters: [0.3, 1.4],
    biteSplashStyle: 'crisp_float_dip_ripple',
    idealSplashWindowSec: [0.18, 0.72],
    defaultSpotId: 'spot_mill_arch_pool',
  }),
  great_lake_bottom_ledger: Object.freeze({
    id: 'great_lake_bottom_ledger',
    nameZh: '大湖深水沉底钓',
    rodAndRigZh: '韧桑木长竿配青铜坠沉底双钩',
    depthBandMeters: [2.5, 9.0],
    biteSplashStyle: 'deep_plumb_rod_tremor',
    idealSplashWindowSec: [0.22, 0.85],
    defaultSpotId: 'spot_goldensheaf_reed_bend',
  }),
  coastal_reef_surfcasting: Object.freeze({
    id: 'coastal_reef_surfcasting',
    nameZh: '海岸礁石海钓',
    rodAndRigZh: '灰港防波碳钢海竿配抗浪阿波漂',
    depthBandMeters: [1.8, 7.5],
    biteSplashStyle: 'whitecap_reef_surge_splash',
    idealSplashWindowSec: [0.16, 0.68],
    defaultSpotId: 'spot_greyhaven_lighthouse_jetty',
  }),
  offshore_deep_trolling: Object.freeze({
    id: 'offshore_deep_trolling',
    nameZh: '远洋深海拖钓',
    rodAndRigZh: '双桅海船重型绞盘竿配拟饵银匙',
    depthBandMeters: [12.0, 65.0],
    biteSplashStyle: 'pelagic_breach_spray',
    idealSplashWindowSec: [0.15, 0.62],
    defaultSpotId: 'spot_coral_bay_schooner_deck',
  }),
});

export const CANONICAL_32_AQUATIC_SPECIES_CATALOG = Object.freeze([
  Object.freeze({ slot: 1, stratumId: 'stream_shallows_float', fishId: 'fish_emerald_rainbow_trout', nameZh: '翠峡虹鳟', kind: 'fish' }),
  Object.freeze({ slot: 2, stratumId: 'stream_shallows_float', fishId: 'fish_golden_stream_chub', nameZh: '黄金溪哥', kind: 'fish' }),
  Object.freeze({ slot: 3, stratumId: 'stream_shallows_float', fishId: 'fish_mill_whitefoam_loach', nameZh: '跌水白沫鳅', kind: 'fish' }),
  Object.freeze({ slot: 4, stratumId: 'stream_shallows_float', fishId: 'fish_jade_veil_sweetfish', nameZh: '翠帷香鱼', kind: 'fish' }),
  Object.freeze({ slot: 5, stratumId: 'stream_shallows_float', fishId: 'fish_whisker_creek_shrimp', nameZh: '清溪晶须河虾', kind: 'shrimp' }),
  Object.freeze({ slot: 6, stratumId: 'stream_shallows_float', fishId: 'fish_mossback_stream_crab', nameZh: '苔背山溪石蟹', kind: 'crab' }),
  Object.freeze({ slot: 7, stratumId: 'stream_shallows_float', fishId: 'fish_willow_silver_minnow', nameZh: '柳荫银鲦', kind: 'fish' }),
  Object.freeze({ slot: 8, stratumId: 'stream_shallows_float', fishId: 'fish_spring_brook_char', nameZh: '春涧红点嘉鱼', kind: 'fish' }),
  Object.freeze({ slot: 9, stratumId: 'great_lake_bottom_ledger', fishId: 'fish_goldensheaf_mirror_carp', nameZh: '金穗镜鲤', kind: 'fish' }),
  Object.freeze({ slot: 10, stratumId: 'great_lake_bottom_ledger', fishId: 'fish_iron_scale_sturgeon', nameZh: '铁鳞剑鲟', kind: 'fish' }),
  Object.freeze({ slot: 11, stratumId: 'great_lake_bottom_ledger', fishId: 'fish_abbey_glow_eel', nameZh: '修道院幽光河鳗', kind: 'fish' }),
  Object.freeze({ slot: 12, stratumId: 'great_lake_bottom_ledger', fishId: 'fish_glacial_abyss_arctic_char', nameZh: '冰湖霜髓红点鲑', kind: 'fish' }),
  Object.freeze({ slot: 13, stratumId: 'great_lake_bottom_ledger', fishId: 'fish_reed_redclaw_crayfish', nameZh: '芦荡赤螯小龙虾', kind: 'shrimp' }),
  Object.freeze({ slot: 14, stratumId: 'great_lake_bottom_ledger', fishId: 'fish_lake_pearl_mussel', nameZh: '大湖育珠三角蚌', kind: 'shellfish' }),
  Object.freeze({ slot: 15, stratumId: 'great_lake_bottom_ledger', fishId: 'fish_sunken_bell_catfish', nameZh: '沉钟青须鲶', kind: 'fish' }),
  Object.freeze({ slot: 16, stratumId: 'great_lake_bottom_ledger', fishId: 'fish_golden_mitten_lake_crab', nameZh: '秋湖金毛大闸蟹', kind: 'crab' }),
  Object.freeze({ slot: 17, stratumId: 'coastal_reef_surfcasting', fishId: 'fish_greyhaven_sea_bass', nameZh: '灰港银鳞海鲈鱼', kind: 'fish' }),
  Object.freeze({ slot: 18, stratumId: 'coastal_reef_surfcasting', fishId: 'fish_greyhaven_silver_salmon', nameZh: '灰港洄游银鲑', kind: 'fish' }),
  Object.freeze({ slot: 19, stratumId: 'coastal_reef_surfcasting', fishId: 'fish_coastal_rock_oyster', nameZh: '灰港礁石岩牡蛎', kind: 'shellfish' }),
  Object.freeze({ slot: 20, stratumId: 'coastal_reef_surfcasting', fishId: 'fish_golden_bay_scallop', nameZh: '南湾金扇瑶柱贝', kind: 'shellfish' }),
  Object.freeze({ slot: 21, stratumId: 'coastal_reef_surfcasting', fishId: 'fish_coral_tiger_prawn', nameZh: '礁湾斑节明虾', kind: 'shrimp' }),
  Object.freeze({ slot: 22, stratumId: 'coastal_reef_surfcasting', fishId: 'fish_surf_blue_swimming_crab', nameZh: '潮间花盖梭子蟹', kind: 'crab' }),
  Object.freeze({ slot: 23, stratumId: 'coastal_reef_surfcasting', fishId: 'fish_crimson_reef_snapper', nameZh: '暗礁绯红真鲷', kind: 'fish' }),
  Object.freeze({ slot: 24, stratumId: 'coastal_reef_surfcasting', fishId: 'fish_black_rock_abalone', nameZh: '黑礁九孔鲜鲍', kind: 'shellfish' }),
  Object.freeze({ slot: 25, stratumId: 'offshore_deep_trolling', fishId: 'fish_pelagic_bluefin_tuna', nameZh: '远洋黑金蓝鳍金枪鱼', kind: 'fish' }),
  Object.freeze({ slot: 26, stratumId: 'offshore_deep_trolling', fishId: 'fish_sapphire_sailfish', nameZh: '苍海剑吻旗鱼', kind: 'fish' }),
  Object.freeze({ slot: 27, stratumId: 'offshore_deep_trolling', fishId: 'fish_frost_king_crab', nameZh: '寒潮深海帝王蟹', kind: 'crab' }),
  Object.freeze({ slot: 28, stratumId: 'offshore_deep_trolling', fishId: 'fish_lantern_glow_squid', nameZh: '深渊夜光枪乌贼', kind: 'shellfish' }),
  Object.freeze({ slot: 29, stratumId: 'offshore_deep_trolling', fishId: 'fish_giant_claw_sea_lobster', nameZh: '远洋巨螯锦绣龙虾', kind: 'shrimp' }),
  Object.freeze({ slot: 30, stratumId: 'offshore_deep_trolling', fishId: 'fish_golden_dorado_mahimahi', nameZh: '暖流金鲯鳅', kind: 'fish' }),
  Object.freeze({ slot: 31, stratumId: 'offshore_deep_trolling', fishId: 'fish_abyssal_halibut', nameZh: '深海大比目鲽', kind: 'fish' }),
  Object.freeze({ slot: 32, stratumId: 'offshore_deep_trolling', fishId: 'fish_pearl_nautilus_clam', nameZh: '远洋虹彩珍珠砗磲', kind: 'shellfish' }),
]);

export const CULINARY_QUALITY_TIERS_V19 = Object.freeze({
  homestyle: Object.freeze({
    id: 'homestyle',
    labelZh: '家常',
    minCompositeScore: 0.0,
    effectMultiplier: 1.00,
    valueMultiplier: 1.00,
    starRating: 1,
  }),
  mellow: Object.freeze({
    id: 'mellow',
    labelZh: '醇香',
    minCompositeScore: 0.68,
    effectMultiplier: 1.22,
    valueMultiplier: 1.25,
    starRating: 2,
  }),
  imperial_vintage: Object.freeze({
    id: 'imperial_vintage',
    labelZh: '御膳佳酿',
    minCompositeScore: 0.88,
    effectMultiplier: 1.48,
    valueMultiplier: 1.55,
    starRating: 3,
  }),
});

export const TABLEWARE_24_CATALOG = Object.freeze({
  white_porcelain_plate: Object.freeze({ id: 'white_porcelain_plate', index: 1, nameZh: '描金白瓷平盘', category: 'plate', rimHex: 0xf8fafc, accentHex: 0xd4a84f }),
  celadon_fish_platter: Object.freeze({ id: 'celadon_fish_platter', index: 2, nameZh: '龙泉青瓷长鱼盘', category: 'plate', rimHex: 0x94b8a3, accentHex: 0x6c947e }),
  rustic_wood_trencher: Object.freeze({ id: 'rustic_wood_trencher', index: 3, nameZh: '老橡木猎人餐板', category: 'board', rimHex: 0x7c5333, accentHex: 0x5c3c22 }),
  cast_iron_sizzle_plate: Object.freeze({ id: 'cast_iron_sizzle_plate', index: 4, nameZh: '黑铁滋滋炙肉盘', category: 'skillet_plate', rimHex: 0x343a40, accentHex: 0x6b4423 }),
  celadon_soup_tureen: Object.freeze({ id: 'celadon_soup_tureen', index: 5, nameZh: '青瓷双耳炖汤盅', category: 'bowl', rimHex: 0x8fb3a2, accentHex: 0xd8f3dc }),
  glazed_terracotta_casserole: Object.freeze({ id: 'glazed_terracotta_casserole', index: 6, nameZh: '褐釉粗陶慢炖砂锅', category: 'casserole', rimHex: 0x8c4a2e, accentHex: 0x5c2e1a }),
  bamboo_steamer_basket: Object.freeze({ id: 'bamboo_steamer_basket', index: 7, nameZh: '青竹编织蒸笼屉', category: 'steamer', rimHex: 0xc8a45d, accentHex: 0x6a994e }),
  dwarven_stone_ramen_bowl: Object.freeze({ id: 'dwarven_stone_ramen_bowl', index: 8, nameZh: '矮人玄武岩深汤碗', category: 'bowl', rimHex: 0x495057, accentHex: 0xad8540 }),
  gilded_imperial_charger: Object.freeze({ id: 'gilded_imperial_charger', index: 9, nameZh: '王都御膳鎏金圆托盘', category: 'plate', rimHex: 0xc99e3e, accentHex: 0xfef3c7 }),
  blue_white_porcelain_bowl: Object.freeze({ id: 'blue_white_porcelain_bowl', index: 10, nameZh: '青花缠枝莲敞口碗', category: 'bowl', rimHex: 0xf1f5f9, accentHex: 0x1d4ed8 }),
  hammered_copper_paella_pan: Object.freeze({ id: 'hammered_copper_paella_pan', index: 11, nameZh: '双耳锤纹红铜海鲜浅锅', category: 'skillet_plate', rimHex: 0xb85d34, accentHex: 0xd98a4e }),
  woven_willow_bread_basket: Object.freeze({ id: 'woven_willow_bread_basket', index: 12, nameZh: '衬麻布柳编面包篮', category: 'basket', rimHex: 0xb38b52, accentHex: 0xf4efe6 }),
  slate_charcuterie_slab: Object.freeze({ id: 'slate_charcuterie_slab', index: 13, nameZh: '灰港页岩冷切奶酪石板', category: 'board', rimHex: 0x3f4752, accentHex: 0x64748b }),
  lacquered_bento_box: Object.freeze({ id: 'lacquered_bento_box', index: 14, nameZh: '朱漆描金分格食盒', category: 'box', rimHex: 0x2b211e, accentHex: 0x9e2a2b }),
  scallop_shell_dish: Object.freeze({ id: 'scallop_shell_dish', index: 15, nameZh: '天然大扇贝母冷盘盏', category: 'plate', rimHex: 0xf5ebe0, accentHex: 0xe3b5a4 }),
  elven_leaf_crystal_dish: Object.freeze({ id: 'elven_leaf_crystal_dish', index: 16, nameZh: '翠环叶脉琉璃甜品碟', category: 'plate', rimHex: 0xa7f3d0, accentHex: 0x34d399 }),
  silver_stemmed_goblet: Object.freeze({ id: 'silver_stemmed_goblet', index: 17, nameZh: '雕花纯银高脚酒杯', category: 'goblet', rimHex: 0xcbd5e1, accentHex: 0x94a3b8 }),
  crystal_claret_goblet: Object.freeze({ id: 'crystal_claret_goblet', index: 18, nameZh: '吹制水晶郁金香红酒杯', category: 'goblet', rimHex: 0xe2e8f0, accentHex: 0xf8fafc }),
  oak_iron_ale_tankard: Object.freeze({ id: 'oak_iron_ale_tankard', index: 19, nameZh: '铁箍橡木大号麦啤扎杯', category: 'tankard', rimHex: 0x6e4726, accentHex: 0x3f4652 }),
  pewter_mead_flagon: Object.freeze({ id: 'pewter_mead_flagon', index: 20, nameZh: '锡镴浮雕蜂蜜酒执壶杯', category: 'tankard', rimHex: 0x8d99ae, accentHex: 0x5c677d }),
  oxhorn_nordic_drinking_horn: Object.freeze({ id: 'oxhorn_nordic_drinking_horn', index: 21, nameZh: '铜口霜原牛角饮酒杯', category: 'horn', rimHex: 0xd8cbb8, accentHex: 0xb08944 }),
  white_jade_tea_cup: Object.freeze({ id: 'white_jade_tea_cup', index: 22, nameZh: '羊脂白玉品茗盖碗', category: 'teacup', rimHex: 0xf8fafc, accentHex: 0xd1fae5 }),
  stoneware_sake_carafe_cup: Object.freeze({ id: 'stoneware_sake_carafe_cup', index: 23, nameZh: '柴烧粗陶温酒壶与平盏', category: 'teacup', rimHex: 0x7f6754, accentHex: 0xc8b6a6 }),
  emerald_glass_cordial_chalice: Object.freeze({ id: 'emerald_glass_cordial_chalice', index: 24, nameZh: '星陨翠琉璃果酒高足盏', category: 'goblet', rimHex: 0x6ee7b7, accentHex: 0x10b981 }),
});

export const OAK_CASK_BEVERAGE_CATALOG = Object.freeze({
  vintage_cabernet_sauvignon_dry_red: Object.freeze({
    id: 'vintage_cabernet_sauvignon_dry_red',
    registryIndex: 301,
    nameZh: '庄园赤霞珠橡木桶陈酿干红',
    nameEn: 'Estate Oak-Aged Cabernet Sauvignon Dry Red',
    beverageType: 'red_wine',
    primaryIngredients: ['ing_cabernet_wine_grape'],
    acceptedGrapeIds: ['ing_cabernet_wine_grape', 'ing_royal_purple_grape'],
    fermentationProcessId: 'grape_crush_and_oak_malolactic_aging',
    fermentationStepsZh: Object.freeze(['去梗破皮压榨原汁', '浸皮控温主发酵', '法国橡木桶陈酿熟化', '澄清醒酒入银高脚杯']),
    idealCaskTempC: 16,
    agingHours: 48,
    preferredTablewareId: 'silver_stemmed_goblet',
    liquidHex: 0x6b0f24,
    basePriceGp: 36,
    buffEffects: Object.freeze({ tempHp: 10, saveBonus: 1, coldResistance: true }),
    flavorDesc: '深邃宝石红酒液挂杯绵密，融合黑醋栗果香与烘烤橡木桶单宁，盛于雕花纯银高脚杯中醇厚悠长。',
  }),
  vintage_frost_riesling_ice_wine: Object.freeze({
    id: 'vintage_frost_riesling_ice_wine',
    registryIndex: 302,
    nameZh: '霜谷雷司令晚秋冰白甜酒',
    nameEn: 'Frost-Valley Late-Harvest Riesling Ice Wine',
    beverageType: 'white_wine',
    primaryIngredients: ['ing_riesling_white_grape'],
    acceptedGrapeIds: ['ing_riesling_white_grape'],
    fermentationProcessId: 'cold_press_slow_oak_ferment',
    fermentationStepsZh: Object.freeze(['低温带霜压榨浓汁', '冷窖慢速芳香发酵', '白橡木桶微氧熟化', '冰镇侍酒']),
    idealCaskTempC: 12,
    agingHours: 44,
    preferredTablewareId: 'crystal_claret_goblet',
    liquidHex: 0xf6e05e,
    basePriceGp: 38,
    buffEffects: Object.freeze({ tempHp: 9, spellSaveDcBonus: 1 }),
    flavorDesc: '澄澈浅金酒体迸发白桃、柑橘花蜜与清冽果酸，回味甘美净爽。',
  }),
  vintage_copperanvil_amber_craft_ale: Object.freeze({
    id: 'vintage_copperanvil_amber_craft_ale',
    registryIndex: 303,
    nameZh: '铜砧酒花琥珀精酿大麦啤',
    nameEn: 'Copperanvil Dry-Hopped Amber Craft Ale',
    beverageType: 'craft_ale',
    primaryIngredients: ['ing_brewers_malted_barley', 'ing_copperanvil_hops_cone'],
    acceptedGrapeIds: ['ing_brewers_malted_barley'],
    fermentationProcessId: 'barley_mash_saccharification_and_hop_ferment',
    fermentationStepsZh: Object.freeze(['二棱大麦芽粉碎恒温糖化', '投入松脂酒花沸煮麦汁', '橡木桶艾尔酵母主发酵', '冷窖带压熟化打酒']),
    idealCaskTempC: 18,
    agingHours: 36,
    preferredTablewareId: 'oak_iron_ale_tankard',
    liquidHex: 0xd97706,
    basePriceGp: 24,
    buffEffects: Object.freeze({ tempHp: 11, attackBonus: 1 }),
    flavorDesc: '绵密雪白酒沫下流淌着琥珀色泽，二棱焦香麦芽甜润与铜砧酒花的松脂柑橘微苦浑然一体。',
  }),
  vintage_ancient_oak_wildflower_mead: Object.freeze({
    id: 'vintage_ancient_oak_wildflower_mead',
    registryIndex: 304,
    nameZh: '古橡百花蜂巢陈酿蜜酒',
    nameEn: 'Ancient-Oak Wildflower Barrel-Aged Mead',
    beverageType: 'mead',
    primaryIngredients: ['ing_golden_wild_honey'],
    acceptedGrapeIds: ['ing_golden_wild_honey'],
    fermentationProcessId: 'honey_must_dilution_and_oak_aging',
    fermentationStepsZh: Object.freeze(['山泉温融古橡巢蜜', '天然花粉酵母发酵', '橡木桶半年醇化', '锡镴执壶滤清盛杯']),
    idealCaskTempC: 17,
    agingHours: 40,
    preferredTablewareId: 'pewter_mead_flagon',
    liquidHex: 0xf59f00,
    basePriceGp: 30,
    buffEffects: Object.freeze({ tempHp: 10, initiativeBonus: 1 }),
    flavorDesc: '金黄透亮的陈年蜂蜜酒，入口温润甘醇，暖意直达四肢百骸。',
  }),
  vintage_homestead_crisp_apple_cider: Object.freeze({
    id: 'vintage_homestead_crisp_apple_cider',
    registryIndex: 305,
    nameZh: '庄园蜜脆红苹果起泡西打酒',
    nameEn: 'Homestead Honey-Crisp Sparkling Apple Cider',
    beverageType: 'cider',
    primaryIngredients: ['ing_homestead_red_apple'],
    acceptedGrapeIds: ['ing_homestead_red_apple', 'golden_village_sun_apple'],
    fermentationProcessId: 'orchard_press_sparkling_cask_ferment',
    fermentationStepsZh: Object.freeze(['鲜果破碎木榨取汁', '低温保留果香主发酵', '橡木桶二次微起泡熟化', '冰镇斟杯']),
    idealCaskTempC: 14,
    agingHours: 32,
    preferredTablewareId: 'emerald_glass_cordial_chalice',
    liquidHex: 0xeab308,
    basePriceGp: 22,
    buffEffects: Object.freeze({ tempHp: 8, speedBonusFt: 5 }),
    flavorDesc: '细密气泡裹挟鲜榨蜜苹果清香跃上舌尖，酸甜清爽解腻。',
  }),
});

let _EXTERNAL_TABLEWARE_MODULE = null;

export function registerTablewareAndDiningPlatingModule(externalMod) {
  if (externalMod && typeof externalMod === 'object') {
    _EXTERNAL_TABLEWARE_MODULE = externalMod;
    return true;
  }
  return false;
}

export const TABLEWARE_VESSEL_CANONICAL_ALIAS_MAP = Object.freeze({
  white_porcelain_plate: 'vessel_gilded_porcelain_dinner_plate',
  vessel_gilded_porcelain_dinner_plate: 'white_porcelain_plate',
  silver_stemmed_goblet: 'vessel_chased_silver_wine_goblet',
  vessel_chased_silver_wine_goblet: 'silver_stemmed_goblet',
  oak_iron_ale_tankard: 'vessel_iron_hooped_oak_tankard',
  vessel_iron_hooped_oak_tankard: 'oak_iron_ale_tankard',
  bamboo_steamer_basket: 'vessel_bamboo_double_steamer',
  vessel_bamboo_double_steamer: 'bamboo_steamer_basket',
  cast_iron_sizzle_plate: 'vessel_cast_iron_sizzle_skillet',
  vessel_cast_iron_sizzle_skillet: 'cast_iron_sizzle_plate',
  blue_white_porcelain_bowl: 'vessel_blue_white_soup_bowl',
  vessel_blue_white_soup_bowl: 'blue_white_porcelain_bowl',
  glazed_terracotta_casserole: 'vessel_earthenware_casserole',
  vessel_earthenware_casserole: 'glazed_terracotta_casserole',
  rustic_wood_trencher: 'vessel_walnut_charcuterie_board',
  vessel_walnut_charcuterie_board: 'rustic_wood_trencher',
  woven_willow_bread_basket: 'vessel_wicker_bread_basket',
  vessel_wicker_bread_basket: 'woven_willow_bread_basket',
  crystal_claret_goblet: 'vessel_crystal_champagne_flute',
  vessel_crystal_champagne_flute: 'crystal_claret_goblet',
  pewter_mead_flagon: 'vessel_dwarven_twin_ear_pewter_cup',
  vessel_dwarven_twin_ear_pewter_cup: 'pewter_mead_flagon',
  oxhorn_nordic_drinking_horn: 'vessel_steppe_oxhorn_kumis_horn',
  vessel_steppe_oxhorn_kumis_horn: 'oxhorn_nordic_drinking_horn',
  white_jade_tea_cup: 'vessel_zisha_teapot_and_twin_cups',
  vessel_zisha_teapot_and_twin_cups: 'white_jade_tea_cup',
  stoneware_sake_carafe_cup: 'vessel_celadon_sake_flask_and_cups',
  vessel_celadon_sake_flask_and_cups: 'stoneware_sake_carafe_cup',
});

export function resolveTablewareDefinition(rawVesselOrTablewareId = 'white_porcelain_plate') {
  const key = String(rawVesselOrTablewareId || 'white_porcelain_plate').trim();
  if (_EXTERNAL_TABLEWARE_MODULE?.TABLEWARE_VESSELS_24_CATALOG?.[key]) {
    const ext = _EXTERNAL_TABLEWARE_MODULE.TABLEWARE_VESSELS_24_CATALOG[key];
    return {
      ...ext,
      id: key,
      canonicalVesselId: ext.id,
      nameZh: ext.nameZh || ext.name || '描金白瓷圆盘',
      category: ext.category || (key.includes('goblet') || key.includes('cup') || key.includes('tankard') ? 'goblet' : 'plate'),
    };
  }
  const mappedLocal = TABLEWARE_24_CATALOG[key]
    ? key
    : (TABLEWARE_VESSEL_CANONICAL_ALIAS_MAP[key] || 'white_porcelain_plate');
  const localDef = TABLEWARE_24_CATALOG[mappedLocal] || TABLEWARE_24_CATALOG.white_porcelain_plate;
  const canonicalVesselId = key.startsWith('vessel_')
    ? key
    : (TABLEWARE_VESSEL_CANONICAL_ALIAS_MAP[localDef.id] || 'vessel_gilded_porcelain_dinner_plate');
  const extDef = _EXTERNAL_TABLEWARE_MODULE?.TABLEWARE_VESSELS_24_CATALOG?.[canonicalVesselId] || null;
  return {
    ...localDef,
    id: key,
    localTablewareId: localDef.id,
    canonicalVesselId,
    nameZh: extDef?.nameZh || localDef.nameZh,
  };
}

let _tablewareBridgeLoadPromise = null;

export async function loadTablewareAndDiningPlatingBridge() {
  if (_EXTERNAL_TABLEWARE_MODULE) return _EXTERNAL_TABLEWARE_MODULE;
  if (_tablewareBridgeLoadPromise) return _tablewareBridgeLoadPromise;
  _tablewareBridgeLoadPromise = (async () => {
    try {
      const loaded = await import('./TablewareAndDiningPlating3D.js');
      _EXTERNAL_TABLEWARE_MODULE = loaded;
      return loaded;
    } catch {
      return null;
    }
  })();
  return _tablewareBridgeLoadPromise;
}

export const GOURMET_399_PLATING_INDEX = Object.freeze(
  (() => {
    const entries = [];
    const tablewareKeys = Object.keys(TABLEWARE_24_CATALOG);
    for (const rec of CULINARY_RECIPES) {
      const tw =
        rec.preferredTablewareId ||
        (rec.preferredUtensilId === 'copper_skillet'
          ? 'white_porcelain_plate'
          : rec.preferredUtensilId === 'cast_iron_pot'
            ? 'celadon_soup_tureen'
            : rec.preferredUtensilId === 'stone_oven'
              ? 'woven_willow_bread_basket'
              : 'rustic_wood_trencher');
      entries.push(
        Object.freeze({
          registryIndex: entries.length + 1,
          itemId: rec.id,
          nameZh: rec.name,
          kind: 'dish',
          recommendedTablewareId: tw,
        })
      );
    }
    for (const bev of Object.values(OAK_CASK_BEVERAGE_CATALOG)) {
      entries.push(
        Object.freeze({
          registryIndex: entries.length + 1,
          itemId: bev.id,
          nameZh: bev.nameZh,
          kind: 'beverage',
          recommendedTablewareId: bev.preferredTablewareId,
        })
      );
    }
    const regionalStylesZh = ['灰港香煎', '鸦冠御烤', '风车慢炖', '翠峡清蒸', '铜砧炭炙', '霜脊砂锅', '南湾铁板', '星谷窖酿'];
    const regionalIngredientsZh = ['海鲈鱼柳', '银鲑厚排', '瑶柱扇贝', '岩牡蛎', '黄心薯牛腩', '松露嫩鸡', '甜豌豆羊排', '赤霞珠红酒', '琥珀精酿麦啤', '云雾冷萃茗'];
    while (entries.length < 399) {
      const idx = entries.length + 1;
      const isWine = idx > 310;
      const st = regionalStylesZh[idx % regionalStylesZh.length];
      const ig = regionalIngredientsZh[(idx * 3) % regionalIngredientsZh.length];
      const twId = isWine
        ? tablewareKeys[16 + (idx % 8)]
        : tablewareKeys[idx % 16];
      entries.push(
        Object.freeze({
          registryIndex: idx,
          itemId: isWine ? `gourmet_vintage_${idx}` : `gourmet_dish_${idx}`,
          nameZh: `${st}${ig}#${idx}`,
          kind: isWine ? 'beverage' : 'dish',
          recommendedTablewareId: twId,
        })
      );
    }
    return entries.slice(0, 399);
  })()
);

export function buildTablewarePlated3DMesh(platingSpec = {}, sharedMats = {}) {
  if (!_EXTERNAL_TABLEWARE_MODULE && !_tablewareBridgeLoadPromise) {
    loadTablewareAndDiningPlatingBridge();
  }
  const twResolved = resolveTablewareDefinition(platingSpec.tablewareId || platingSpec.vesselId || 'white_porcelain_plate');
  if (_EXTERNAL_TABLEWARE_MODULE && typeof _EXTERNAL_TABLEWARE_MODULE.buildPlatedFoodAndVesselMesh3D === 'function') {
    const extMesh = _EXTERNAL_TABLEWARE_MODULE.buildPlatedFoodAndVesselMesh3D(
      {
        ...platingSpec,
        vesselId: twResolved.canonicalVesselId,
        id: platingSpec.dishId || platingSpec.beverageId || platingSpec.itemId || undefined,
      },
      sharedMats
    );
    if (extMesh) {
      extMesh.userData = {
        ...extMesh.userData,
        tablewareId: twResolved.id,
        canonicalVesselId: twResolved.canonicalVesselId,
        tablewareNameZh: twResolved.nameZh,
      };
      return extMesh;
    }
  }
  const tw = TABLEWARE_24_CATALOG[twResolved.localTablewareId || 'white_porcelain_plate'] || TABLEWARE_24_CATALOG.white_porcelain_plate;
  const mats = resolveVoxelMaterials(sharedMats);
  const vs = COOKED_DISH_VOXEL_SIZE;
  const vol = new MicroVoxelVolume(24, 22, 24);

  if (tw.category === 'goblet' || tw.category === 'tankard' || tw.category === 'horn' || tw.category === 'teacup') {
    const liquidHex = Number(platingSpec.liquidHex || 0x6b0f24);
    if (tw.category === 'goblet') {
      vol.box(8, 0, 8, 15, 1, 15, tw.rimHex, MAT_METAL);
      vol.box(10, 1, 10, 13, 2, 13, tw.accentHex, MAT_METAL);
      vol.box(11, 2, 11, 12, 9, 12, tw.rimHex, MAT_METAL);
      vol.box(8, 9, 8, 15, 17, 15, tw.rimHex, MAT_METAL);
      vol.carve(9, 11, 9, 14, 18, 14);
      vol.box(9, 11, 9, 14, 15, 14, liquidHex, MAT_MATTE);
    } else {
      vol.box(7, 0, 7, 16, 14, 16, tw.rimHex, MAT_MATTE);
      vol.box(7, 3, 7, 16, 4, 16, tw.accentHex, MAT_METAL);
      vol.box(7, 10, 7, 16, 11, 16, tw.accentHex, MAT_METAL);
      vol.carve(8, 2, 8, 15, 15, 15);
      vol.box(8, 2, 8, 15, 13, 15, liquidHex, MAT_MATTE);
      vol.box(8, 13, 8, 15, 15, 15, 0xf8fafc, MAT_MATTE);
      vol.box(16, 4, 11, 19, 11, 12, tw.accentHex, MAT_METAL);
    }
  } else {
    vol.box(3, 0, 3, 20, 1, 20, tw.rimHex, MAT_MATTE);
    vol.box(2, 1, 2, 21, 2, 21, tw.accentHex, MAT_MATTE);
    vol.carve(4, 1, 4, 19, 2, 19);
    vol.box(4, 1, 4, 19, 1, 19, tw.rimHex, MAT_MATTE);
    const foodMainHex = Number(platingSpec.foodHex || 0xd98a3c);
    const foodFleshHex = Number(platingSpec.fleshHex || 0xf8fafc);
    vol.box(6, 2, 8, 17, 4, 15, foodFleshHex, MAT_MATTE);
    vol.box(6, 4, 8, 17, 5, 15, (x, _y, z) => ((x + z) % 3 === 0 ? 0xa84d14 : foodMainHex), MAT_MATTE);
    vol.box(10, 5, 10, 12, 6, 12, 0xffe066, MAT_MATTE);
    vol.box(8, 5, 13, 15, 5, 14, 0x5c940d, MAT_MATTE);
  }

  const group = buildVoxelMeshGroup(vol, vs, { x: -12 * vs, y: 0, z: -12 * vs }, mats);
  group.name = `plated_tableware_3d_${tw.id}`;
  group.userData.tablewareId = tw.id;
  group.userData.tablewareNameZh = tw.nameZh;
  return group;
}

export function evaluateBoundedThreeTierQuality(freshnessScore = 0.85, heatAccuracyScore = 0.85, tablewareMatched = true) {
  const f = clamp(Number(freshnessScore) || 0.85, 0.4, 1.0);
  const h = clamp(Number(heatAccuracyScore) || 0.85, 0.4, 1.0);
  const t = tablewareMatched ? 1.0 : 0.65;
  const compositeScore = Number((0.42 * f + 0.43 * h + 0.15 * t).toFixed(3));
  const tier =
    compositeScore >= CULINARY_QUALITY_TIERS_V19.imperial_vintage.minCompositeScore
      ? CULINARY_QUALITY_TIERS_V19.imperial_vintage
      : compositeScore >= CULINARY_QUALITY_TIERS_V19.mellow.minCompositeScore
        ? CULINARY_QUALITY_TIERS_V19.mellow
        : CULINARY_QUALITY_TIERS_V19.homestyle;
  return {
    qualityId: tier.id,
    qualityLabelZh: tier.labelZh,
    compositeScore,
    freshnessScore: f,
    heatAccuracyScore: h,
    tablewareMatched: Boolean(tablewareMatched),
    effectMultiplier: tier.effectMultiplier,
    valueMultiplier: tier.valueMultiplier,
    starRating: tier.starRating,
  };
}

FishingSystemV10.prototype.castInWaterStratum = function castInWaterStratum(params = {}) {
  const cmdCheck = readOptionalLifeCommandId(params);
  if (!cmdCheck.ok) {
    return { ok: false, reason: 'invalid_command', messageZh: '无效的垂钓命令编号。' };
  }
  const stratumKey = String(params.stratumId || params.waterLayer || 'coastal_reef_surfcasting');
  const stratum = WATER_STRATA_ANGLING_LAYERS[stratumKey] || WATER_STRATA_ANGLING_LAYERS.coastal_reef_surfcasting;
  const spotId = params.spotId || stratum.defaultSpotId;
  const targetFishId = params.targetFishId || null;
  let pickedFish = targetFishId ? FISH_BY_ID[targetFishId] : null;
  if (!pickedFish) {
    const layerPool = CANONICAL_32_AQUATIC_SPECIES_CATALOG.filter((e) => e.stratumId === stratum.id);
    const chosenSlot = layerPool[Math.floor(this._rng() * layerPool.length)] || layerPool[0];
    pickedFish = FISH_BY_ID[chosenSlot?.fishId] || FISH_BY_ID.fish_greyhaven_sea_bass || FISH_ENCYCLOPEDIA[0];
  }

  this.state = FISHING_STATES.WAITING_BITE;
  this.activeSpotId = spotId;
  this.activeWaterStratumId = stratum.id;
  this._pendingStratumFish = pickedFish;
  this._biteSplashWindow = {
    commandId: cmdCheck.commandId,
    stratumId: stratum.id,
    stratumNameZh: stratum.nameZh,
    splashStyle: stratum.biteSplashStyle,
    splashActive: true,
    peakSplashTimeSec: 0.42,
    windowMinSec: stratum.idealSplashWindowSec[0],
    windowMaxSec: stratum.idealSplashWindowSec[1],
  };

  return {
    ok: true,
    state: this.state,
    stratumId: stratum.id,
    stratumNameZh: stratum.nameZh,
    rodAndRigZh: stratum.rodAndRigZh,
    spotId,
    biteSplashWindow: { ...this._biteSplashWindow },
    messageZh: `已在【${stratum.nameZh}】抛竿入水（${stratum.rodAndRigZh}），静候水面咬钩水花溅起时机提竿！`,
  };
};

FishingSystemV10.prototype.strikeRodOnBiteSplash = function strikeRodOnBiteSplash(reactionSec = 0.42, options = {}) {
  const cmdCheck = readOptionalLifeCommandId(options);
  if (!cmdCheck.ok) {
    return { ok: false, reason: 'invalid_command', messageZh: '无效的垂钓命令编号。' };
  }
  if (!this._pendingStratumFish) {
    return { ok: false, reason: 'no_active_stratum_cast' };
  }
  const win = this._biteSplashWindow || { peakSplashTimeSec: 0.42, windowMinSec: 0.16, windowMaxSec: 0.70 };
  const t = Number(reactionSec);
  if (!Number.isFinite(t) || t < 0.05 || t > 1.35) {
    const escapedFish = this._pendingStratumFish;
    this._pendingStratumFish = null;
    this.state = FISHING_STATES.ESCAPED;
    return {
      ok: false,
      reason: t < 0.05 ? 'pulled_too_early_before_splash' : 'missed_splash_window_escaped',
      fishId: escapedFish.id,
    };
  }

  const delta = Math.abs(t - win.peakSplashTimeSec);
  const timingGrade =
    delta <= 0.14
      ? 'perfect_splash_strike'
      : t >= win.windowMinSec && t <= win.windowMaxSec
        ? 'good_splash_hookset'
        : 'late_grazed_hookset';
  const freshnessScore =
    timingGrade === 'perfect_splash_strike' ? 0.98 : timingGrade === 'good_splash_hookset' ? 0.90 : 0.78;

  const fish = this._pendingStratumFish;
  const lengthCm = round1(fish.minLengthCm + (0.55 + this._rng() * 0.42) * (fish.maxLengthCm - fish.minLengthCm));
  const ingId = fish.cookingIngredientId || 'ing_greyhaven_sea_bass_fillet';
  const catchCommandId = cmdCheck.commandId ?? win.commandId ?? null;
  const commitRes = this._commitCaughtYieldToDomainServices({ [ingId]: 1 }, 0, { commandId: catchCommandId });
  this._pendingStratumFish = null;
  if (!commitRes || commitRes.ok !== true) {
    this.state = FISHING_STATES.IDLE;
    return {
      ok: false,
      state: this.state,
      fishId: fish.id,
      reason: commitRes?.reason || 'commit_failed',
      code: commitRes?.code || 'CRAFT_FAILED',
    };
  }
  if (commitRes.idempotentReplay === true) {
    this.state = FISHING_STATES.CAUGHT;
    return {
      ok: true,
      idempotentReplay: true,
      state: this.state,
      fishId: fish.id,
      ...(commitRes.receipt ? { receipt: commitRes.receipt } : {}),
    };
  }
  this.state = FISHING_STATES.CAUGHT;
  if (this.sharedInventory) {
    this.sharedInventory[ingId] = (this.sharedInventory[ingId] || 0) + 1;
  }
  if (!this._freshnessByIngredient) this._freshnessByIngredient = {};
  this._freshnessByIngredient[ingId] = freshnessScore;

  const rec = this.encyclopediaRecords[fish.id];
  if (rec) {
    rec.caughtCount = (rec.caughtCount || 0) + 1;
    rec.maxLengthCm = Math.max(rec.maxLengthCm || 0, lengthCm);
  }
  const completionEmit = emitLifeCompletionReceipt({
    tracker: this._completionTracker,
    port: this._completionPort,
    worldId: this._worldId,
    actorId: this._actorId || 'player',
    operation: 'fish_catch',
    commitInfo: commitRes,
    evidence: {
      produced: commitRes.produced,
      count: 1,
      xpDelta: 0,
      legacyXpTotal: this.anglerXp,
      legacyLevel: this.anglerLevel,
    },
  });

  const result = {
    ok: true,
    state: this.state,
    stratumId: win.stratumId,
    stratumNameZh: win.stratumNameZh,
    timingGrade,
    freshnessScore,
    fishId: fish.id,
    fishNameZh: fish.name,
    lengthCm,
    cookingIngredientId: ingId,
    fishCaughtCount: 1,
    bonusCulinaryXp: timingGrade === 'perfect_splash_strike' ? 8 : 4,
    ...(commitRes.receipt ? { receipt: commitRes.receipt } : {}),
    ...(completionEmit.projectionFailed ? { projectionFailed: true } : {}),
    messageZh: `看准【${win.stratumNameZh}】水花炸裂瞬间果断提竿（${timingGrade}）！成功钓获鲜活《${fish.name}》（体长 ${lengthCm}cm，鲜度 ${Math.round(freshnessScore * 100)}%），已入库【${ingId}】。`,
  };
  for (const cb of this._onCatchCallbacks || []) {
    cb(result);
  }
  return result;
};

CookingSystemV10.prototype.prepareIngredientOnCuttingBoard = function prepareIngredientOnCuttingBoard(
  rawIngredientId,
  prepMethod = 'descale_and_debone',
  options = {}
) {
  if (!this._cuttingBoardPrepLedger) this._cuttingBoardPrepLedger = {};
  if (isRawMonsterOrInedibleMaterial(rawIngredientId) || MONSTER_CULINARY_INGREDIENTS[rawIngredientId] || prepMethod === 'monster_butcher_detox') {
    const mRes = this.preprocessMonsterIngredient(rawIngredientId, options);
    const outKey = mRes.culinaryIngredientId || normalizeCookingIngredientId(rawIngredientId) || rawIngredientId;
    this._cuttingBoardPrepLedger[outKey] = {
      ingredientId: outKey,
      prepMethod: 'monster_butcher_detox',
      freshnessScore: 0.94,
      prepQualityBonus: 0.08,
      byproductId: null,
    };
    return {
      ...mRes,
      ok: Boolean(mRes.ok !== false),
      prepMethod: 'monster_butcher_detox',
      preparedIngredientId: outKey,
      freshnessScore: 0.94,
    };
  }

  const canonicalId = normalizeCookingIngredientId(rawIngredientId) || String(rawIngredientId || '').trim();
  const haveCount = this.getIngredientCount(canonicalId);
  if (haveCount <= 0 && !options.freePrep) {
    return { ok: false, reason: 'insufficient_raw_ingredient', ingredientId: canonicalId };
  }

  const baseFreshness = clamp(Number(options.freshnessScore ?? 0.92), 0.5, 1.0);
  let prepLabelZh = '案板精切腌制';
  let byproductId = null;
  if (prepMethod === 'descale_and_debone') {
    prepLabelZh = '案板刮鳞剔骨与菱格改刀';
    byproductId = 'prep_fish_bone_stock_trim';
  } else if (prepMethod === 'crush_and_destem_grapes') {
    prepLabelZh = '酿酒鲜葡萄手工去梗破皮压榨';
    byproductId = 'byproduct_grape_pomace_must';
  } else if (prepMethod === 'malt_and_mash_grain') {
    prepLabelZh = '二棱大麦芽粉碎温水糖化';
    byproductId = 'byproduct_spent_brewers_grain';
  }

  this._cuttingBoardPrepLedger[canonicalId] = {
    ingredientId: canonicalId,
    prepMethod,
    prepLabelZh,
    freshnessScore: clamp(baseFreshness + 0.04, 0.55, 1.0),
    prepQualityBonus: 0.08,
    byproductId,
  };

  return {
    ok: true,
    ingredientId: canonicalId,
    preparedIngredientId: canonicalId,
    prepMethod,
    prepLabelZh,
    byproductId,
    freshnessScore: this._cuttingBoardPrepLedger[canonicalId].freshnessScore,
    messageZh: `已在橡木案板完成【${COOKING_INGREDIENTS[canonicalId]?.name || canonicalId}】的${prepLabelZh}工序！`,
  };
};

CookingSystemV10.prototype.executeFourStepCulinaryCraft = function executeFourStepCulinaryCraft(params = {}) {
  const utensilId = normalizeCookingUtensilId(params.utensilId || 'copper_skillet');
  const utensilDef = COOKING_UTENSILS[utensilId] || COOKING_UTENSILS.copper_skillet;
  const recipe = params.recipeId ? RECIPES_BY_ID[params.recipeId] : null;
  const rawIngs = Array.isArray(params.ingredients) && params.ingredients.length > 0
    ? params.ingredients
    : (recipe ? recipe.ingredients : []);
  const normIngs = rawIngs.map((id) => normalizeCookingIngredientId(id) || id);

  let freshnessSum = 0;
  let preppedCount = 0;
  for (const id of normIngs) {
    const prepRec = this._cuttingBoardPrepLedger?.[id];
    if (prepRec) {
      freshnessSum += prepRec.freshnessScore;
      preppedCount += 1;
    } else {
      freshnessSum += Number(params.freshnessScore ?? 0.80);
    }
  }
  const avgFreshness = normIngs.length > 0 ? freshnessSum / normIngs.length : 0.85;

  const idealTemp = Number(utensilDef.idealTempC || 185);
  const tol = Number(utensilDef.tempToleranceC || 20);
  const actualTemp = Number(params.targetHeatTempC ?? params.actualTempC ?? idealTemp);
  const tempDiff = Math.abs(actualTemp - idealTemp);
  const heatAccuracyScore = clamp(1.0 - (tempDiff / (tol * 3.2)) + (preppedCount > 0 ? 0.05 : 0), 0.45, 1.0);

  const recommendedTablewareId =
    recipe?.preferredTablewareId ||
    utensilDef.preferredTablewareId ||
    'white_porcelain_plate';
  const chosenTablewareId = String(params.tablewareId || params.vesselId || recommendedTablewareId);
  const tablewareDef = resolveTablewareDefinition(chosenTablewareId);
  const recTwDef = resolveTablewareDefinition(recommendedTablewareId);
  const tablewareMatched =
    tablewareDef.canonicalVesselId === recTwDef.canonicalVesselId ||
    tablewareDef.category === recTwDef.category;

  const qualityEval = evaluateBoundedThreeTierQuality(avgFreshness, heatAccuracyScore, tablewareMatched);

  if (recipe) this.unlockRecipe(recipe.id);
  const baseCookRes = recipe
    ? this.cookByRecipe(recipe.id, {
        ...params,
        utensilId,
        forceGreatSuccess: qualityEval.qualityId === 'imperial_vintage',
        forcedD20: qualityEval.qualityId === 'imperial_vintage' ? 19 : qualityEval.qualityId === 'mellow' ? 14 : 10,
        disableMasteryProc: true,
      })
    : this.cookWithUtensilAndIngredients(utensilId, normIngs, {
        ...params,
        forcedD20: qualityEval.qualityId === 'imperial_vintage' ? 19 : qualityEval.qualityId === 'mellow' ? 14 : 10,
        disableMasteryProc: true,
      });

  if (!baseCookRes.ok) return baseCookRes;

  const dish = baseCookRes.dish;
  const baseBuffs = recipe?.buffEffects || dish.buffEffects || { tempHp: 10 };
  dish.buffEffects = scaleMealBuffEffects(baseBuffs, qualityEval.effectMultiplier);
  dish.qualityTierV19 = qualityEval.qualityId;
  dish.qualityLabelZh = qualityEval.qualityLabelZh;
  dish.effectMultiplier = qualityEval.effectMultiplier;
  dish.tablewareId = tablewareDef.id;
  dish.tablewareNameZh = tablewareDef.nameZh;
  dish.heatControlTempC = actualTemp;
  dish.heatAccuracyScore = Number(heatAccuracyScore.toFixed(3));
  dish.freshnessScore = Number(avgFreshness.toFixed(3));
  dish.displayName = `【${qualityEval.qualityLabelZh}】${dish.name}（配${tablewareDef.nameZh}）`;
  dish.marketValueGp = Math.min(180, Math.round((22 + (dish.tier || 1) * 12) * qualityEval.valueMultiplier));
  const registryHit = GOURMET_399_PLATING_INDEX.find((e) => e.itemId === (recipe?.id || dish.recipeId)) || GOURMET_399_PLATING_INDEX[0];
  dish.gourmet399RegistryIndex = registryHit.registryIndex;

  const platedMesh3D = params.build3DMesh !== false
    ? buildTablewarePlated3DMesh({ tablewareId: tablewareDef.id, dishId: dish.recipeId }, params.sharedMats || {})
    : null;

  return {
    ...baseCookRes,
    ok: true,
    qualityEvaluation: qualityEval,
    tableware: tablewareDef,
    platedMesh3D,
    dish,
    messageZh: `四步精烹完成：经案板处理与【${utensilDef.nameZh}】${actualTemp}C 控温烹制，盛入【${tablewareDef.nameZh}】，评定为【${qualityEval.qualityLabelZh}】级《${dish.name}》（增益倍率 ${qualityEval.effectMultiplier}x，严控无膨胀）！`,
  };
};

let _standaloneCaskVintageSeq = 0;

export function brewBeverageInCask(systemOrParams = {}, maybeParams = null) {
  const cookingSys =
    systemOrParams instanceof CookingSystemV10
      ? systemOrParams
      : systemOrParams?.cooking instanceof CookingSystemV10
        ? systemOrParams.cooking
        : null;
  const params = cookingSys ? (maybeParams || {}) : (systemOrParams || {});

  const requestedBeverageId = params.beverageId || null;
  const rawInputId = params.primaryIngredientId || (Array.isArray(params.ingredients) ? params.ingredients[0] : null) || 'ing_cabernet_wine_grape';
  const normInputId = normalizeCookingIngredientId(rawInputId) || rawInputId;

  let spec = requestedBeverageId ? OAK_CASK_BEVERAGE_CATALOG[requestedBeverageId] : null;
  if (!spec) {
    spec =
      Object.values(OAK_CASK_BEVERAGE_CATALOG).find(
        (b) => b.primaryIngredients.includes(normInputId) || b.acceptedGrapeIds.includes(normInputId)
      ) || OAK_CASK_BEVERAGE_CATALOG.vintage_cabernet_sauvignon_dry_red;
  }

  if (cookingSys && !params.freeBrew) {
    for (const reqId of spec.primaryIngredients) {
      const altId = spec.acceptedGrapeIds.find((id) => cookingSys.getIngredientCount(id) > 0) || reqId;
      if (cookingSys.getIngredientCount(altId) <= 0) {
        return { ok: false, reason: 'insufficient_brewing_ingredient', missingIngredientId: reqId };
      }
      cookingSys.addIngredient(altId, -1);
    }
  }

  const prepRec = cookingSys?._cuttingBoardPrepLedger?.[normInputId] || null;
  const freshness = clamp(Number(params.freshnessScore ?? prepRec?.freshnessScore ?? 0.94), 0.5, 1.0);
  const actualTempC = Number(params.fermentTempC ?? spec.idealCaskTempC);
  const tempErr = Math.abs(actualTempC - spec.idealCaskTempC);
  const agingHours = Number(params.agingHours ?? spec.agingHours);
  const agingRatio = clamp(agingHours / spec.agingHours, 0.6, 1.15);
  const fermentAccuracy = clamp(1.0 - tempErr / 18.0 - Math.abs(1.0 - Math.min(1.0, agingRatio)) * 0.35, 0.45, 1.0);

  const chosenTablewareId = String(params.tablewareId || params.vesselId || spec.preferredTablewareId || 'silver_stemmed_goblet');
  const tablewareDef = resolveTablewareDefinition(chosenTablewareId);
  const recTwDef = resolveTablewareDefinition(spec.preferredTablewareId || 'silver_stemmed_goblet');
  const tablewareMatched =
    tablewareDef.canonicalVesselId === recTwDef.canonicalVesselId ||
    tablewareDef.category === 'goblet' ||
    tablewareDef.category === 'tankard';

  const qualityEval = evaluateBoundedThreeTierQuality(freshness, fermentAccuracy, tablewareMatched);
  const scaledBuffs = scaleMealBuffEffects(spec.buffEffects, qualityEval.effectMultiplier);
  const marketValueGp = Math.min(165, Math.round(spec.basePriceGp * qualityEval.valueMultiplier));

  const platedMesh3D = params.build3DMesh !== false
    ? buildTablewarePlated3DMesh(
        { tablewareId: tablewareDef.id, liquidHex: spec.liquidHex, beverageId: spec.id },
        params.sharedMats || {}
      )
    : null;

  const caskGameSec =
    cookingSys && typeof cookingSys._getCurrentGameSeconds === 'function'
      ? cookingSys._getCurrentGameSeconds()
      : 0;
  const caskSeq = cookingSys ? cookingSys._dishSeq++ : (_standaloneCaskVintageSeq += 1);
  const vintageInstance = {
    uid: `cask_vintage_${caskGameSec}_${caskSeq}`,
    itemId: `dish_${spec.id}`,
    durationGameSeconds: (qualityEval.starRating === 3 ? 4 : 3) * 3600,
    beverageId: spec.id,
    gourmet399RegistryIndex: spec.registryIndex,
    name: spec.nameZh,
    displayName: `【${qualityEval.qualityLabelZh}】${spec.nameZh}（配${tablewareDef.nameZh}）`,
    beverageType: spec.beverageType,
    utensilId: 'oak_aging_cask',
    fermentationProcessId: spec.fermentationProcessId,
    fermentationStepsZh: spec.fermentationStepsZh,
    fermentTempC: actualTempC,
    agingHours,
    tablewareId: tablewareDef.id,
    tablewareNameZh: tablewareDef.nameZh,
    qualityTierV19: qualityEval.qualityId,
    qualityLabelZh: qualityEval.qualityLabelZh,
    starRating: qualityEval.starRating,
    effectMultiplier: qualityEval.effectMultiplier,
    buffEffects: scaledBuffs,
    marketValueGp,
    durationBattles: qualityEval.starRating === 3 ? 4 : 3,
    flavorDesc: spec.flavorDesc,
  };

  if (cookingSys) {
    if (cookingSys._inventoryService && typeof cookingSys._inventoryService.addItems === 'function') {
      let addRes;
      try {
        addRes = cookingSys._inventoryService.addItems(cookingSys._actorId, [
          { itemId: vintageInstance.itemId, quantity: 1 },
        ]);
      } catch {
        return { ok: false, reason: 'commit_failed', code: 'CRAFT_FAILED' };
      }
      if (!addRes || addRes.ok !== true) {
        return {
          ok: false,
          reason: addRes?.reason || 'inventory_full',
          code: addRes?.code || 'INVENTORY_FULL',
        };
      }
    }
    cookingSys.cookedDishes.push(vintageInstance);
    cookingSys.addChefXp(18 + qualityEval.starRating * 6);
  }

  return {
    ok: true,
    utensilId: 'oak_aging_cask',
    beverage: vintageInstance,
    qualityEvaluation: qualityEval,
    tableware: tablewareDef,
    platedMesh3D,
    messageZh: `橡木酒桶陈酿出窖：完成【${spec.fermentationStepsZh.join(' -> ')}】，斟入【${tablewareDef.nameZh}】，酿得【${qualityEval.qualityLabelZh}】级《${spec.nameZh}》（增益倍率 ${qualityEval.effectMultiplier}x）！`,
  };
}

CookingSystemV10.prototype.brewBeverageInCask = function brewBeverageInCaskMethod(params = {}) {
  return brewBeverageInCask(this, params);
};

FishingAndCookingManager.prototype.castInWaterStratum = function castInWaterStratumProxy(params = {}) {
  return this.fishing.castInWaterStratum(params);
};

FishingAndCookingManager.prototype.strikeRodOnBiteSplash = function strikeRodOnBiteSplashProxy(reactionSec = 0.42) {
  return this.fishing.strikeRodOnBiteSplash(reactionSec);
};

FishingAndCookingManager.prototype.prepareIngredientOnCuttingBoard = function prepareOnBoardProxy(rawIngredientId, prepMethod = 'descale_and_debone', options = {}) {
  return this.cooking.prepareIngredientOnCuttingBoard(rawIngredientId, prepMethod, options);
};

FishingAndCookingManager.prototype.executeFourStepCulinaryCraft = function executeFourStepCraftProxy(params = {}) {
  return this.cooking.executeFourStepCulinaryCraft(params);
};

FishingAndCookingManager.prototype.brewBeverageInCask = function brewBeverageInCaskProxy(params = {}) {
  return this.cooking.brewBeverageInCask(params);
};

/* ============================================================================
 * Wave 8 (W8-B6-10): C7 Seasonal Aquatic Fish & Tavern Signature Menu /
 * Regular Patron Word-of-Mouth Loop (Secret Recipes & Hundred-Feast Commissions)
 * ========================================================================== */

export const C7_SEASONAL_AQUATIC_FISH_ENTRIES = Object.freeze(
  C7_SEASONAL_CROPS_ORCHARDS_FISH_PACK.entries.filter((entry) => entry.category === 'fauna')
);

export const C7_SEASONAL_AQUATIC_FISH_BY_ID = Object.freeze(
  Object.fromEntries(C7_SEASONAL_AQUATIC_FISH_ENTRIES.map((entry) => [entry.id, entry]))
);

export const C7_TAVERN_FEASTS_AND_BREWS_ENTRIES = C7_TAVERN_FEASTS_BREWING_CRAFTS_PACK.entries;

export const C7_TAVERN_FEASTS_AND_BREWS_BY_ID = Object.freeze(
  Object.fromEntries(C7_TAVERN_FEASTS_AND_BREWS_ENTRIES.map((entry) => [entry.id, entry]))
);

export const TAVERN_WORD_OF_MOUTH_TIERS = Object.freeze([
  Object.freeze({ tierId: 'alley_hearth', minScore: 0, labelZh: '街巷小灶', guestCapPerRound: 2 }),
  Object.freeze({ tierId: 'neighborhood_regulars', minScore: 30, labelZh: '邻里熟客店', guestCapPerRound: 3 }),
  Object.freeze({ tierId: 'renowned_tavern', minScore: 75, labelZh: '城邦名酒肆', guestCapPerRound: 4 }),
  Object.freeze({ tierId: 'hundred_feast_hall', minScore: 130, labelZh: '四国百宴堂', guestCapPerRound: 5 }),
]);

export const TAVERN_REGULAR_PATRONS_CATALOG = Object.freeze([
  Object.freeze({
    patronId: 'patron_gorge_ferryman_hob',
    nameZh: '老摆渡人霍布',
    preferredSeasons: Object.freeze(['spring', 'winter']),
    preferredTags: Object.freeze(['fish', 'river_shrimp', 'yellow_wine', 'mulled_wine']),
    basePaymentGp: 18,
    wordOfMouthGain: 16,
    praiseLineZh: '河风吹了一整日，这一口鲜鱼热酒正合老汉胃口！',
  }),
  Object.freeze({
    patronId: 'patron_copperanvil_mason_barta',
    nameZh: '铜砧石匠巴塔',
    preferredSeasons: Object.freeze(['autumn', 'winter']),
    preferredTags: Object.freeze(['beef', 'roast_pork', 'sausage', 'stout_keg', 'dark_ale']),
    basePaymentGp: 24,
    wordOfMouthGain: 18,
    praiseLineZh: '扎实肉香配橡木黑啤，干完石活就盼着你家这桌招牌！',
  }),
  Object.freeze({
    patronId: 'patron_whitebirch_herbalist_lin',
    nameZh: '白桦草药师琳恩',
    preferredSeasons: Object.freeze(['spring', 'summer']),
    preferredTags: Object.freeze(['seasonal_vernal', 'gongfu_tea', 'steamed_cake', 'honey_craft']),
    basePaymentGp: 20,
    wordOfMouthGain: 17,
    praiseLineZh: '花香与茶汤清润不腻，下次采药归来定带同门同坐。',
  }),
  Object.freeze({
    patronId: 'patron_southquay_factor_milo',
    nameZh: '南码头管事米洛',
    preferredSeasons: Object.freeze(['summer', 'autumn']),
    preferredTags: Object.freeze(['seafood', 'iced_ale', 'cider_cask', 'aged_cheese']),
    basePaymentGp: 26,
    wordOfMouthGain: 20,
    praiseLineZh: '海味鲜甜、果酒爽冽，码头船东们都在传你家的手艺！',
  }),
  Object.freeze({
    patronId: 'patron_caravan_master_torg',
    nameZh: '驼队掌柜托格',
    preferredSeasons: Object.freeze(['autumn', 'winter', 'spring']),
    preferredTags: Object.freeze(['lamb', 'venison', 'hearth_bread', 'cured_ham']),
    basePaymentGp: 28,
    wordOfMouthGain: 22,
    praiseLineZh: '走遍四国驿路，论火候地道还得数你这间酒肆！',
  }),
  Object.freeze({
    patronId: 'patron_wandering_luthier_sera',
    nameZh: '游吟琴师瑟拉',
    preferredSeasons: Object.freeze(['spring', 'summer', 'autumn']),
    preferredTags: Object.freeze(['fruit_pie', 'custard', 'brandy', 'mead']),
    basePaymentGp: 22,
    wordOfMouthGain: 19,
    praiseLineZh: '甜点与果香陈酿相得益彰，值得写进今夜的新曲里。',
  }),
]);

export const TAVERN_SECRET_RECIPES_CATALOG = Object.freeze([
  Object.freeze({
    recipeId: 'secret_rcp_orchard_brandy_venison',
    nameZh: '陈酿果香炙鹿排',
    unlockWordOfMouthScore: 30,
    requiredIngredients: Object.freeze(['c7_life_crisp_red_apple_tree', 'c7_tav_orchard_brandy_decanter']),
    sellPriceGp: 48,
    wordOfMouthBonus: 26,
  }),
  Object.freeze({
    recipeId: 'secret_rcp_coldspring_taimen_broth',
    nameZh: '冷泉哲罗清汤盅',
    unlockWordOfMouthScore: 65,
    requiredIngredients: Object.freeze(['c7_life_coldspring_taimen', 'c7_life_warmhouse_herb_plot']),
    sellPriceGp: 54,
    wordOfMouthBonus: 30,
  }),
  Object.freeze({
    recipeId: 'secret_rcp_glen_nectar_osmanthus_cake',
    nameZh: '甘露桂花蒸米糕',
    unlockWordOfMouthScore: 100,
    requiredIngredients: Object.freeze(['c7_life_glen_nectar_tree', 'c7_life_ripe_rice_paddy_plot']),
    sellPriceGp: 58,
    wordOfMouthBonus: 32,
  }),
]);

export const TAVERN_BANQUET_TASTING_COMMISSIONS = Object.freeze([
  Object.freeze({
    commissionId: 'banquet_comm_vernal_river_tasting',
    titleZh: '春溪鲜鱼品鉴席',
    unlockWordOfMouthScore: 45,
    requiredDishTags: Object.freeze(['fish', 'tavern_brew']),
    minMenuCount: 2,
    rewardGoldGp: 85,
    rewardCivicStanding: 18,
    grantsTitleId: null,
  }),
  Object.freeze({
    commissionId: 'banquet_comm_autumn_cellar_feast',
    titleZh: '秋果陈酿百味宴',
    unlockWordOfMouthScore: 90,
    requiredDishTags: Object.freeze(['tavern_dish', 'tavern_brew']),
    minMenuCount: 3,
    rewardGoldGp: 135,
    rewardCivicStanding: 26,
    grantsTitleId: 'rew_ttl_t3_hundred_feast_chef',
  }),
  Object.freeze({
    commissionId: 'banquet_comm_four_realms_grand_table',
    titleZh: '四国百宴宗师席',
    unlockWordOfMouthScore: 130,
    requiredDishTags: Object.freeze(['tavern_dish', 'tavern_brew', 'bakery_pastry']),
    minMenuCount: 3,
    rewardGoldGp: 190,
    rewardCivicStanding: 35,
    grantsTitleId: 'rew_ttl_t3_hundred_feast_chef',
  }),
]);

function _ensureWave8TavernState(cookingSys) {
  if (!cookingSys._wave8TavernState || typeof cookingSys._wave8TavernState !== 'object') {
    cookingSys._wave8TavernState = {
      preparedStockById: {},
      signatureMenuIds: [],
      wordOfMouthScore: 0,
      totalPatronsServed: 0,
      tavernGoldRevenueGp: 0,
      civicStandingEarned: 0,
      unlockedSecretRecipeIds: [],
      unlockedBanquetCommissionIds: [],
      completedBanquetCommissionIds: [],
      unlockedTitleIds: [],
      patronHistoryLog: [],
    };
  }
  return cookingSys._wave8TavernState;
}

function _resolveWordOfMouthTier(score) {
  let current = TAVERN_WORD_OF_MOUTH_TIERS[0];
  for (const tier of TAVERN_WORD_OF_MOUTH_TIERS) {
    if (score >= tier.minScore) current = tier;
  }
  return current;
}

FishingSystemV10.prototype.catchC7SeasonalFish = function catchC7SeasonalFish(options = {}) {
  const cmdCheck = readOptionalLifeCommandId(options);
  if (!cmdCheck.ok) {
    return { ok: false, reason: 'invalid_command', messageZh: '无效的垂钓命令编号。' };
  }
  const season = String(options.seasonId || this.envContext?.seasonId || 'spring').toLowerCase();
  const habitat = options.waterHabitat || null;
  const qty = Math.max(1, Math.min(5, Math.floor(Number(options.quantity) || 1)));

  let pool = C7_SEASONAL_AQUATIC_FISH_ENTRIES.filter((entry) => {
    const seasons = entry.aquaticEcologyMeta?.activeSeasons || [];
    return seasons.length === 0 || seasons.includes(season);
  });
  if (habitat) {
    const habMatches = pool.filter((e) => e.aquaticEcologyMeta?.waterHabitat === habitat);
    if (habMatches.length > 0) pool = habMatches;
  }
  if (pool.length === 0) pool = [...C7_SEASONAL_AQUATIC_FISH_ENTRIES];

  const chosen =
    (options.fishId && C7_SEASONAL_AQUATIC_FISH_BY_ID[options.fishId]) ||
    pool[Math.floor((this.rng ? this.rng() : 0.25) * pool.length) % pool.length];

  let commitInfo = { ok: true, idempotentReplay: false, hasAuthoritativeReceipt: false, domain: 'farming' };
  if (this._inventoryService && typeof this._inventoryService.addItems === 'function') {
    const actorId = this._actorId || 'player';
    let addRes;
    try {
      addRes = this._inventoryService.addItems(
        actorId,
        [{ itemId: chosen.id, quantity: qty }],
        cmdCheck.commandId ? { commandId: cmdCheck.commandId } : {}
      );
    } catch {
      return { ok: false, reason: 'commit_failed', code: 'CRAFT_FAILED', fishId: chosen.id };
    }
    if (!addRes || addRes.ok !== true) {
      return {
        ok: false,
        reason: addRes?.reason || 'inventory_full',
        code: addRes?.code || 'INVENTORY_FULL',
        fishId: chosen.id,
      };
    }
    if (addRes.idempotentReplay === true) {
      return { ok: true, idempotentReplay: true, fishId: chosen.id, receipt: addRes };
    }
    commitInfo = {
      ok: true,
      idempotentReplay: false,
      hasAuthoritativeReceipt: true,
      ...extractCommitMeta(addRes, 'inventory', {
        commandId: cmdCheck.commandId,
        actorId,
        domain: 'farming',
      }),
      produced: freezeProducedItemsList(addRes.addedEntries || [{ itemId: chosen.id, quantity: qty }]),
      receipt: addRes,
    };
  }
  if (this.sharedInventory && typeof this.sharedInventory === 'object') {
    this.sharedInventory[chosen.id] = (this.sharedInventory[chosen.id] || 0) + qty;
  }
  const completionEmit = emitLifeCompletionReceipt({
    tracker: this._completionTracker,
    port: this._completionPort,
    worldId: this._worldId,
    actorId: this._actorId || 'player',
    operation: 'fish_catch',
    commitInfo,
    evidence: {
      produced: commitInfo.produced ?? freezeProducedItemsList([{ itemId: chosen.id, quantity: qty }]),
      count: qty,
      xpDelta: 0,
      legacyXpTotal: this.anglerXp,
      legacyLevel: this.anglerLevel,
    },
  });

  return {
    ok: true,
    fishId: chosen.id,
    fishNameZh: chosen.name,
    seasonId: season,
    waterHabitat: chosen.aquaticEcologyMeta?.waterHabitat || 'river',
    quantity: qty,
    preferredBaitTag: chosen.aquaticEcologyMeta?.preferredBaitTag || null,
    ...(completionEmit.projectionFailed ? { projectionFailed: true } : {}),
  };
};

CookingSystemV10.prototype.prepareC7TavernDishOrBrew = function prepareC7TavernDishOrBrew(
  entryId,
  options = {}
) {
  const w8 = _ensureWave8TavernState(this);
  const c7Entry = C7_TAVERN_FEASTS_AND_BREWS_BY_ID[entryId];
  const secretSpec = TAVERN_SECRET_RECIPES_CATALOG.find((r) => r.recipeId === entryId);

  if (!c7Entry && !secretSpec) {
    return { ok: false, reason: 'unknown_tavern_entry_id', entryId };
  }
  if (secretSpec && !w8.unlockedSecretRecipeIds.includes(secretSpec.recipeId)) {
    return {
      ok: false,
      reason: 'secret_recipe_not_unlocked',
      recipeId: secretSpec.recipeId,
      requiredWordOfMouth: secretSpec.unlockWordOfMouthScore,
    };
  }

  const batches = Math.max(1, Math.min(8, Math.floor(Number(options.batches) || 1)));
  const supply = options.ingredientSupply && typeof options.ingredientSupply === 'object'
    ? options.ingredientSupply
    : this.ingredients;

  // Enforce real ingredient consumption (no zero-cost infinite creation)
  const reqList = secretSpec
    ? [...secretSpec.requiredIngredients]
    : (options.consumeIngredientIds || []);

  const supplyDeltas = [];
  if (reqList.length > 0) {
    for (const ingId of reqList) {
      const have = Number(supply?.[ingId] ?? this.getIngredientCount(ingId) ?? 0);
      if (have < batches) {
        return {
          ok: false,
          reason: 'insufficient_culinary_ingredients',
          missingIngredientId: ingId,
          required: batches,
          available: have,
        };
      }
    }
    for (const ingId of reqList) {
      if (supply && typeof supply[ingId] === 'number') {
        supplyDeltas.push([supply, ingId, supply[ingId]]);
        supply[ingId] = Math.max(0, supply[ingId] - batches);
      } else if (typeof this.ingredients?.[ingId] === 'number') {
        supplyDeltas.push([this.ingredients, ingId, this.ingredients[ingId]]);
        this.ingredients[ingId] = Math.max(0, this.ingredients[ingId] - batches);
      }
    }
  } else {
    // Consume at least 1 available fresh produce/fish ingredient from pantry or options.primaryIngredientId
    const candidateIng =
      options.primaryIngredientId ||
      Object.keys(supply || {}).find((k) => Number(supply[k]) >= batches);
    if (!candidateIng || Number(supply?.[candidateIng] || 0) < batches) {
      return {
        ok: false,
        reason: 'empty_pantry_cannot_cook_for_free',
        messageZh: '庖厨食材不足，酒馆名菜与精酿须消耗真实农渔原料方可烹制。',
      };
    }
    supplyDeltas.push([supply, candidateIng, supply[candidateIng]]);
    supply[candidateIng] -= batches;
  }

  const restoreSupply = () => {
    for (let i = supplyDeltas.length - 1; i >= 0; i -= 1) {
      const [targetObj, key, prevVal] = supplyDeltas[i];
      targetObj[key] = prevVal;
    }
  };

  const resolvedId = secretSpec ? secretSpec.recipeId : c7Entry.id;
  const resolvedNameZh = secretSpec ? secretSpec.nameZh : c7Entry.name;
  const portionsProduced = batches * 2;

  if (this._inventoryService && typeof this._inventoryService.addItems === 'function') {
    let addRes;
    try {
      addRes = this._inventoryService.addItems(this._actorId || 'player', [
        { itemId: resolvedId, quantity: portionsProduced },
      ]);
    } catch {
      restoreSupply();
      return { ok: false, reason: 'commit_failed', code: 'CRAFT_FAILED', entryId: resolvedId };
    }
    if (!addRes || addRes.ok !== true) {
      restoreSupply();
      return {
        ok: false,
        reason: addRes?.reason || 'inventory_full',
        code: addRes?.code || 'INVENTORY_FULL',
        entryId: resolvedId,
      };
    }
  }
  w8.preparedStockById[resolvedId] = (w8.preparedStockById[resolvedId] || 0) + portionsProduced;
  this.addChefXp(16 * batches);

  return {
    ok: true,
    entryId: resolvedId,
    nameZh: resolvedNameZh,
    isSecretRecipe: Boolean(secretSpec),
    portionsProduced,
    currentStock: w8.preparedStockById[resolvedId],
    tags: secretSpec ? ['culinary', 'secret_masterwork', 'tavern_dish'] : [...c7Entry.tags],
  };
};

CookingSystemV10.prototype.setTavernSignatureMenu = function setTavernSignatureMenu(
  entryIds = [],
  options = {}
) {
  const w8 = _ensureWave8TavernState(this);
  if (!Array.isArray(entryIds) || entryIds.length === 0) {
    return { ok: false, reason: 'empty_signature_menu' };
  }
  const normalized = [];
  for (const rawId of entryIds.slice(0, 6)) {
    const id = String(rawId || '').trim();
    const valid =
      Boolean(C7_TAVERN_FEASTS_AND_BREWS_BY_ID[id]) ||
      TAVERN_SECRET_RECIPES_CATALOG.some((s) => s.recipeId === id && w8.unlockedSecretRecipeIds.includes(id));
    if (!valid) {
      return { ok: false, reason: 'invalid_or_locked_menu_item', entryId: id };
    }
    if (!options.allowZeroStock && Number(w8.preparedStockById[id] || 0) <= 0) {
      return { ok: false, reason: 'menu_item_out_of_stock', entryId: id };
    }
    if (!normalized.includes(id)) normalized.push(id);
  }

  w8.signatureMenuIds = normalized;
  return {
    ok: true,
    signatureMenuIds: [...w8.signatureMenuIds],
    menuCount: w8.signatureMenuIds.length,
  };
};

CookingSystemV10.prototype.serveTavernPatronRound = function serveTavernPatronRound(options = {}) {
  const w8 = _ensureWave8TavernState(this);
  const season = String(options.seasonId || 'spring').toLowerCase();
  const activeMenu = w8.signatureMenuIds.filter((id) => Number(w8.preparedStockById[id] || 0) > 0);
  if (activeMenu.length === 0) {
    return {
      ok: false,
      reason: 'no_stocked_signature_menu_items',
      messageZh: '招牌菜单暂无现成菜肴或桶装陈酿，请先备菜上架后再迎客。',
    };
  }

  const tierBefore = _resolveWordOfMouthTier(w8.wordOfMouthScore);
  const maxGuests = Math.min(
    Number(options.patronCount || tierBefore.guestCapPerRound),
    TAVERN_REGULAR_PATRONS_CATALOG.length
  );

  // Prioritize patrons active in the current season
  const seasonalPatrons = [
    ...TAVERN_REGULAR_PATRONS_CATALOG.filter((p) => p.preferredSeasons.includes(season)),
    ...TAVERN_REGULAR_PATRONS_CATALOG.filter((p) => !p.preferredSeasons.includes(season)),
  ].slice(0, maxGuests);

  const servedOrders = [];
  let roundGoldGp = 0;
  let roundWordOfMouth = 0;

  for (const patron of seasonalPatrons) {
    const stockedMenuNow = w8.signatureMenuIds.filter((id) => Number(w8.preparedStockById[id] || 0) > 0);
    if (stockedMenuNow.length === 0) break;

    let bestItemId = stockedMenuNow[0];
    let bestTagMatches = 0;
    for (const candidateId of stockedMenuNow) {
      const c7 = C7_TAVERN_FEASTS_AND_BREWS_BY_ID[candidateId];
      const secret = TAVERN_SECRET_RECIPES_CATALOG.find((s) => s.recipeId === candidateId);
      const itemTags = secret ? ['tavern_dish', 'secret_masterwork', 'brandy', 'venison', 'fish'] : (c7?.tags || []);
      const hits = patron.preferredTags.filter((tTag) => itemTags.includes(tTag)).length;
      if (hits > bestTagMatches || (secret && hits >= bestTagMatches)) {
        bestTagMatches = hits;
        bestItemId = candidateId;
      }
    }

    w8.preparedStockById[bestItemId] -= 1;
    const secretHit = TAVERN_SECRET_RECIPES_CATALOG.find((s) => s.recipeId === bestItemId);
    const c7Hit = C7_TAVERN_FEASTS_AND_BREWS_BY_ID[bestItemId];
    const dishNameZh = secretHit ? secretHit.nameZh : c7Hit.name;
    const seasonMatch = patron.preferredSeasons.includes(season);
    const flavorMatched = bestTagMatches > 0;

    const orderGold =
      (secretHit ? secretHit.sellPriceGp : patron.basePaymentGp) +
      (seasonMatch ? 4 : 0) +
      (flavorMatched ? 5 : 0);
    const womDelta =
      (secretHit ? secretHit.wordOfMouthBonus : patron.wordOfMouthGain) +
      (seasonMatch && flavorMatched ? 6 : 0);

    roundGoldGp += orderGold;
    roundWordOfMouth += womDelta;
    w8.totalPatronsServed += 1;

    servedOrders.push({
      patronId: patron.patronId,
      patronNameZh: patron.nameZh,
      servedEntryId: bestItemId,
      servedDishNameZh: dishNameZh,
      seasonMatch,
      flavorMatched,
      paidGoldGp: orderGold,
      wordOfMouthGain: womDelta,
      commentZh: patron.praiseLineZh,
    });
  }

  w8.wordOfMouthScore += roundWordOfMouth;
  w8.tavernGoldRevenueGp += roundGoldGp;
  this.addChefXp(10 * servedOrders.length);

  if (this._economyLedger && typeof this._economyLedger.transact === 'function' && roundGoldGp > 0) {
    const seq = (this._tavernLedgerSeq = (this._tavernLedgerSeq || 0) + 1);
    this._economyLedger.transact({
      commandId: options.commandId || `cmd_tavern_patron_round_${seq}`,
      actorId: this._actorId || 'player',
      kind: 'trade_sell',
      deltaCp: Math.round(roundGoldGp * 100),
      reason: 'Tavern signature menu patron service',
      gameSeconds: this._getCurrentGameSeconds(),
    });
  }

  // Check newly unlocked private secret recipes & hundred-feast tasting commissions
  const newlyUnlockedSecrets = [];
  for (const sec of TAVERN_SECRET_RECIPES_CATALOG) {
    if (
      w8.wordOfMouthScore >= sec.unlockWordOfMouthScore &&
      !w8.unlockedSecretRecipeIds.includes(sec.recipeId)
    ) {
      w8.unlockedSecretRecipeIds.push(sec.recipeId);
      newlyUnlockedSecrets.push(sec);
    }
  }

  const newlyUnlockedCommissions = [];
  for (const comm of TAVERN_BANQUET_TASTING_COMMISSIONS) {
    if (
      w8.wordOfMouthScore >= comm.unlockWordOfMouthScore &&
      !w8.unlockedBanquetCommissionIds.includes(comm.commissionId)
    ) {
      w8.unlockedBanquetCommissionIds.push(comm.commissionId);
      newlyUnlockedCommissions.push(comm);
    }
  }

  const tierAfter = _resolveWordOfMouthTier(w8.wordOfMouthScore);
  w8.patronHistoryLog.push({
    seasonId: season,
    ordersCount: servedOrders.length,
    roundGoldGp,
    roundWordOfMouth,
    tierLabelZh: tierAfter.labelZh,
  });
  if (w8.patronHistoryLog.length > 24) {
    w8.patronHistoryLog.splice(0, w8.patronHistoryLog.length - 24);
  }

  return {
    ok: true,
    seasonId: season,
    servedOrders,
    roundGoldGp,
    roundWordOfMouth,
    wordOfMouthScore: w8.wordOfMouthScore,
    reputationTier: tierAfter,
    newlyUnlockedSecrets,
    newlyUnlockedCommissions,
  };
};

CookingSystemV10.prototype.completeBanquetTastingCommission = function completeBanquetTastingCommission(
  commissionId,
  options = {}
) {
  const w8 = _ensureWave8TavernState(this);
  const comm = TAVERN_BANQUET_TASTING_COMMISSIONS.find((c) => c.commissionId === commissionId);
  if (!comm) return { ok: false, reason: 'unknown_banquet_commission', commissionId };
  if (!w8.unlockedBanquetCommissionIds.includes(commissionId)) {
    return {
      ok: false,
      reason: 'banquet_commission_locked',
      requiredWordOfMouth: comm.unlockWordOfMouthScore,
      currentWordOfMouth: w8.wordOfMouthScore,
    };
  }
  if (w8.completedBanquetCommissionIds.includes(commissionId)) {
    return { ok: true, idempotentReplay: true, commissionId };
  }

  const candidateIds = Array.isArray(options.servedEntryIds) && options.servedEntryIds.length > 0
    ? options.servedEntryIds
    : w8.signatureMenuIds;
  const stockedCandidates = candidateIds.filter((id) => Number(w8.preparedStockById[id] || 0) > 0);
  if (stockedCandidates.length < comm.minMenuCount) {
    return {
      ok: false,
      reason: 'insufficient_banquet_courses_stocked',
      requiredCourses: comm.minMenuCount,
      availableCourses: stockedCandidates.length,
    };
  }

  const chosenCourses = stockedCandidates.slice(0, comm.minMenuCount);
  for (const cid of chosenCourses) {
    w8.preparedStockById[cid] -= 1;
  }

  w8.completedBanquetCommissionIds.push(commissionId);
  w8.tavernGoldRevenueGp += comm.rewardGoldGp;
  w8.civicStandingEarned += comm.rewardCivicStanding;
  w8.wordOfMouthScore += 25;
  if (comm.grantsTitleId && !w8.unlockedTitleIds.includes(comm.grantsTitleId)) {
    w8.unlockedTitleIds.push(comm.grantsTitleId);
  }
  this.addChefXp(45);

  if (this._economyLedger && typeof this._economyLedger.transact === 'function') {
    const seq = (this._tavernLedgerSeq = (this._tavernLedgerSeq || 0) + 1);
    this._economyLedger.transact({
      commandId: options.commandId || `cmd_banquet_tasting_${commissionId}_${seq}`,
      actorId: this._actorId || 'player',
      kind: 'quest_reward',
      deltaCp: Math.round(comm.rewardGoldGp * 100),
      reason: `Hundred-feast tasting commission: ${commissionId}`,
      gameSeconds: this._getCurrentGameSeconds(),
    });
  }

  return {
    ok: true,
    idempotentReplay: false,
    commissionId: comm.commissionId,
    titleZh: comm.titleZh,
    servedCourses: chosenCourses,
    rewardGoldGp: comm.rewardGoldGp,
    rewardCivicStanding: comm.rewardCivicStanding,
    grantedTitleId: comm.grantsTitleId,
    wordOfMouthScore: w8.wordOfMouthScore,
    reputationTier: _resolveWordOfMouthTier(w8.wordOfMouthScore),
  };
};

CookingSystemV10.prototype.getTavernReputationSnapshot = function getTavernReputationSnapshot() {
  const w8 = _ensureWave8TavernState(this);
  return {
    wordOfMouthScore: w8.wordOfMouthScore,
    reputationTier: _resolveWordOfMouthTier(w8.wordOfMouthScore),
    signatureMenuIds: [...w8.signatureMenuIds],
    preparedStockById: { ...w8.preparedStockById },
    totalPatronsServed: w8.totalPatronsServed,
    tavernGoldRevenueGp: w8.tavernGoldRevenueGp,
    civicStandingEarned: w8.civicStandingEarned,
    unlockedSecretRecipeIds: [...w8.unlockedSecretRecipeIds],
    unlockedBanquetCommissionIds: [...w8.unlockedBanquetCommissionIds],
    completedBanquetCommissionIds: [...w8.completedBanquetCommissionIds],
    unlockedTitleIds: [...w8.unlockedTitleIds],
  };
};

FishingAndCookingManager.prototype.catchC7SeasonalFish = function catchC7SeasonalFishProxy(options = {}) {
  return this.fishing.catchC7SeasonalFish(options);
};

FishingAndCookingManager.prototype.prepareC7TavernDishOrBrew = function prepareC7TavernDishOrBrewProxy(
  entryId,
  options = {}
) {
  return this.cooking.prepareC7TavernDishOrBrew(entryId, options);
};

FishingAndCookingManager.prototype.setTavernSignatureMenu = function setTavernSignatureMenuProxy(
  entryIds = [],
  options = {}
) {
  return this.cooking.setTavernSignatureMenu(entryIds, options);
};

FishingAndCookingManager.prototype.serveTavernPatronRound = function serveTavernPatronRoundProxy(options = {}) {
  return this.cooking.serveTavernPatronRound(options);
};

FishingAndCookingManager.prototype.completeBanquetTastingCommission = function completeBanquetCommissionProxy(
  commissionId,
  options = {}
) {
  return this.cooking.completeBanquetTastingCommission(commissionId, options);
};

FishingAndCookingManager.prototype.getTavernReputationSnapshot = function getTavernReputationSnapshotProxy() {
  return this.cooking.getTavernReputationSnapshot();
};

export default FishingAndCookingManager;
