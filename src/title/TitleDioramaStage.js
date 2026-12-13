/**
 * @file src/title/TitleDioramaStage.js
 * WP-01-01 Lightweight Self-Contained Title Stage.
 *
 * Completely decoupled from open-world generation, chunk streaming, NPC AI,
 * gameplay systems, and 616-icon rasterization.
 *
 * Hard budgets (from V19 Remediation Plan P0-02 & Performance.d.ts):
 * - <= 30 meshes and <= 30 draw calls in dynamic diorama mode
 * - <= 30 FPS throttle in dynamic diorama mode
 * - Event-driven rendering (renderIfDirty) in static backdrop mode
 * - 0 World Simulation Ticks, 0 NPC Ticks, 0 Chunk Builds, 0 Icon Rasterizations
 * - Deterministic full disposal of all geometries, materials, textures, timers,
 *   DOM elements, and listeners via ResourceScope.
 */

import * as THREE from 'three';
import { ResourceScope } from '../core/ResourceScope.js';

export const TITLE_STAGE_MODES = Object.freeze({
  DIORAMA: 'diorama',
  STATIC: 'static',
});

export const MAX_TITLE_MESHES = 30;
export const MAX_TITLE_DRAW_CALLS = 30;
export const MAX_TITLE_FPS = 30;

export const TITLE_STAGE_BUDGETS = Object.freeze({
  maxMeshes: MAX_TITLE_MESHES,
  maxDrawCalls: MAX_TITLE_DRAW_CALLS,
  maxFps: MAX_TITLE_FPS,
  worldTicksAllowed: 0,
  npcTicksAllowed: 0,
  chunkBuildsAllowed: 0,
  iconRasterizationsAllowed: 0,
});

function clampNumber(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

function normalizeMode(rawMode) {
  return rawMode === TITLE_STAGE_MODES.STATIC
    ? TITLE_STAGE_MODES.STATIC
    : TITLE_STAGE_MODES.DIORAMA;
}

/**
 * Deterministic 16x16 pixel-art voxel dither DataTexture (safe in Node & browser,
 * zero HTML Canvas dependency).
 */
function createProceduralVoxelDataTexture(size, paletteRgba, seedOffset = 0) {
  const dim = Math.max(4, Math.min(32, Math.floor(size)));
  const data = new Uint8Array(dim * dim * 4);
  const count = paletteRgba.length;

  for (let y = 0; y < dim; y += 1) {
    for (let x = 0; x < dim; x += 1) {
      const hash = ((x * 73856093) ^ (y * 19349663) ^ (seedOffset * 83492791)) >>> 0;
      const color = paletteRgba[hash % count];
      const idx = (y * dim + x) * 4;
      data[idx] = color[0];
      data[idx + 1] = color[1];
      data[idx + 2] = color[2];
      data[idx + 3] = color[3];
    }
  }

  const tex = new THREE.DataTexture(data, dim, dim, THREE.RGBAFormat);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Deterministic 16x16 vertical waterfall streak DataTexture (zero DOM dependency).
 */
function createProceduralWaterDataTexture(size = 16) {
  const dim = Math.max(4, Math.min(32, Math.floor(size)));
  const data = new Uint8Array(dim * dim * 4);

  for (let y = 0; y < dim; y += 1) {
    for (let x = 0; x < dim; x += 1) {
      const idx = (y * dim + x) * 4;
      const isStreak = (x + (y >> 2)) % 4 === 0;
      const isFoam = y % 7 === 0 && x % 2 === 0;
      if (isFoam) {
        data[idx] = 228;
        data[idx + 1] = 248;
        data[idx + 2] = 255;
        data[idx + 3] = 235;
      } else if (isStreak) {
        data[idx] = 112;
        data[idx + 1] = 204;
        data[idx + 2] = 228;
        data[idx + 3] = 220;
      } else {
        data[idx] = 52;
        data[idx + 1] = 148;
        data[idx + 2] = 186;
        data[idx + 3] = 212;
      }
    }
  }

  const tex = new THREE.DataTexture(data, dim, dim, THREE.RGBAFormat);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Self-contained lightweight Three.js voxel title diorama / static backdrop stage.
 */
export class TitleDioramaStage {
  /**
   * @param {object} [options]
   * @param {'diorama'|'static'} [options.mode='diorama']
   * @param {number} [options.targetFps=30]
   * @param {number} [options.width=1280]
   * @param {number} [options.height=720]
   * @param {object|null} [options.renderer=null]
   * @param {object|null} [options.container=null]
   * @param {number} [options.backgroundColor=0x111722]
   * @param {number} [options.emberCount=24]
   * @param {string} [options.id='title-diorama-stage']
   * @param {() => number} [options.now]
   */
  constructor(options = {}) {
    this._id = typeof options.id === 'string' && options.id.trim()
      ? options.id.trim()
      : 'title-diorama-stage';
    this._mode = normalizeMode(options.mode);
    this._targetFps = clampNumber(options.targetFps, 1, MAX_TITLE_FPS, MAX_TITLE_FPS);
    this._minFrameIntervalMs = 1000 / this._targetFps;
    this._width = Math.max(1, Math.round(clampNumber(options.width, 1, 8192, 1280)));
    this._height = Math.max(1, Math.round(clampNumber(options.height, 1, 8192, 720)));
    this._backgroundColor = Number.isFinite(options.backgroundColor)
      ? options.backgroundColor
      : 0x111722;
    this._emberCount = Math.round(clampNumber(options.emberCount, 0, 48, 24));
    this._now = typeof options.now === 'function'
      ? options.now
      : () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

    this._renderer = options.renderer || null;
    this._container = options.container || null;
    this._backdropEl = null;

    this._scope = new ResourceScope({ id: this._id, featureId: 'title-stage' });
    this._geometries = new Set();
    this._materials = new Set();
    this._textures = new Set();
    this._meshes = [];
    this._lights = [];

    // Explicit disposal counters for deterministic leak verification
    this._geometriesCreated = 0;
    this._materialsCreated = 0;
    this._texturesCreated = 0;
    this._geometriesDisposed = 0;
    this._materialsDisposed = 0;
    this._texturesDisposed = 0;

    // Explicit zero-simulation invariant counters (always 0 on Title Stage)
    this._worldTicks = 0;
    this._npcTicks = 0;
    this._chunkBuilds = 0;
    this._iconRasterizations = 0;

    // Runtime playback state
    this._mounted = false;
    this._disposed = false;
    this._paused = false;
    this._dirty = true;
    this._elapsed = 0;
    this._lastStepMs = null;
    this._lastRenderMs = null;
    this._renderedFrames = 0;
    this._skippedFrames = 0;
    this._rafHandle = null;
    this._rafUsingTimeout = false;

    // Animated scene references (strictly cosmetic title backdrop)
    this.scene = new THREE.Scene();
    this.scene.name = 'TitleDioramaScene';
    this.scene.background = new THREE.Color(this._backgroundColor);
    this.scene.fog = new THREE.FogExp2(this._backgroundColor, 0.022);

    this.camera = new THREE.PerspectiveCamera(40, this._width / this._height, 0.25, 120);
    this.camera.name = 'TitleDioramaCamera';
    this._orbitRadius = 15.6;
    this._orbitElevation = 8.4;
    this._orbitBaseYaw = 0.56;
    this._lookTarget = new THREE.Vector3(0, 2.35, 0);
    this._updateCameraPose(0);

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'TitleDioramaRoot';
    this.scene.add(this.rootGroup);

    this._beaconMesh = null;
    this._beaconLight = null;
    this._waterTexture = null;
    this._emberInstancedMesh = null;
    this._emberSeeds = [];
    this._dummyMatrix = new THREE.Object3D();

    if (options.autoMount !== false) {
      this.mount();
    }
  }

  get id() {
    return this._id;
  }

  get mode() {
    return this._mode;
  }

  get targetFps() {
    return this._targetFps;
  }

  get mounted() {
    return this._mounted;
  }

  get disposed() {
    return this._disposed;
  }

  get paused() {
    return this._paused;
  }

  get dirty() {
    return this._dirty;
  }

  get meshCount() {
    return this._meshes.length;
  }

  get estimatedDrawCalls() {
    return this._meshes.length;
  }

  get worldTicks() {
    return this._worldTicks;
  }

  get npcTicks() {
    return this._npcTicks;
  }

  get chunkBuilds() {
    return this._chunkBuilds;
  }

  get iconRasterizations() {
    return this._iconRasterizations;
  }

  get renderedFrames() {
    return this._renderedFrames;
  }

  get skippedFrames() {
    return this._skippedFrames;
  }

  _trackGeometry(geometry, idHint) {
    this._geometries.add(geometry);
    this._geometriesCreated += 1;
    const self = this;
    this._scope.trackGeometry(geometry, {
      id: idHint,
      estimatedGpuBytes: 1024,
      disposeFn(g) {
        if (g && typeof g.dispose === 'function') {
          g.dispose();
        }
        self._geometriesDisposed += 1;
      },
    });
    return geometry;
  }

  _trackMaterial(material, idHint) {
    this._materials.add(material);
    this._materialsCreated += 1;
    const self = this;
    this._scope.trackMaterial(material, {
      id: idHint,
      estimatedGpuBytes: 512,
      disposeFn(m) {
        if (m && typeof m.dispose === 'function') {
          m.dispose();
        }
        self._materialsDisposed += 1;
      },
    });
    return material;
  }

  _trackTexture(texture, idHint) {
    this._textures.add(texture);
    this._texturesCreated += 1;
    const self = this;
    this._scope.trackTexture(texture, {
      id: idHint,
      estimatedGpuBytes: 1024,
      disposeFn(t) {
        if (t && typeof t.dispose === 'function') {
          t.dispose();
        }
        self._texturesDisposed += 1;
      },
    });
    return texture;
  }

  _addVoxelMesh(name, geometry, material, pos, rot = null) {
    if (this._meshes.length >= MAX_TITLE_MESHES) {
      throw new Error(
        `TitleDioramaStage exceeded hard mesh budget (${MAX_TITLE_MESHES}) while adding "${name}"`
      );
    }
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.position.set(pos[0], pos[1], pos[2]);
    if (rot) {
      mesh.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
    }
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.matrixAutoUpdate = true;
    this.rootGroup.add(mesh);
    this._meshes.push(mesh);
    return mesh;
  }

  _buildLights() {
    const hemi = new THREE.HemisphereLight(0xffdfb0, 0x26354a, 0.92);
    hemi.position.set(0, 14, 0);
    this.scene.add(hemi);
    this._lights.push(hemi);

    const sun = new THREE.DirectionalLight(0xffcf94, 1.35);
    sun.position.set(10, 15, 9);
    sun.castShadow = false;
    this.scene.add(sun);
    this._lights.push(sun);

    const beaconLight = new THREE.PointLight(0xff9b3d, 1.6, 12, 1.6);
    beaconLight.position.set(-2.3, 4.9, -1.6);
    beaconLight.castShadow = false;
    this.scene.add(beaconLight);
    this._lights.push(beaconLight);
    this._beaconLight = beaconLight;
  }

  _buildDioramaGeometry() {
    // 2 compact procedural pixel-art DataTextures (16x16, NearestFilter, zero DOM)
    const stoneTex = this._trackTexture(
      createProceduralVoxelDataTexture(
        16,
        [
          [88, 96, 112, 255],
          [78, 86, 102, 255],
          [102, 110, 124, 255],
          [70, 76, 92, 255],
        ],
        11
      ),
      'title_stone_tex'
    );
    stoneTex.repeat.set(2, 2);

    const waterTex = this._trackTexture(
      createProceduralWaterDataTexture(16),
      'title_water_tex'
    );
    waterTex.repeat.set(1, 2);
    this._waterTexture = waterTex;

    // Shared flat-shaded voxel materials (minimal shader variants)
    const matCliff = this._trackMaterial(
      new THREE.MeshLambertMaterial({ color: 0x5c6678, map: stoneTex }),
      'title_mat_cliff'
    );
    const matTurf = this._trackMaterial(
      new THREE.MeshLambertMaterial({ color: 0x5e8a47 }),
      'title_mat_turf'
    );
    const matStone = this._trackMaterial(
      new THREE.MeshLambertMaterial({ color: 0x8f8a80, map: stoneTex }),
      'title_mat_stone'
    );
    const matTimber = this._trackMaterial(
      new THREE.MeshLambertMaterial({ color: 0x734a2c }),
      'title_mat_timber'
    );
    const matRoof = this._trackMaterial(
      new THREE.MeshLambertMaterial({ color: 0x8e3b2e }),
      'title_mat_roof'
    );
    const matFoliage = this._trackMaterial(
      new THREE.MeshLambertMaterial({ color: 0xc97b32 }),
      'title_mat_foliage'
    );
    const matWater = this._trackMaterial(
      new THREE.MeshBasicMaterial({
        color: 0x7fd4ec,
        map: waterTex,
        transparent: true,
        opacity: 0.88,
      }),
      'title_mat_water'
    );
    const matFoam = this._trackMaterial(
      new THREE.MeshBasicMaterial({
        color: 0xe6f8ff,
        transparent: true,
        opacity: 0.82,
      }),
      'title_mat_foam'
    );
    const matEmber = this._trackMaterial(
      new THREE.MeshBasicMaterial({ color: 0xffb347 }),
      'title_mat_ember'
    );

    // 1-3: Gorge foundation and stepped cliff terraces (strictly BoxGeometry)
    const gBase = this._trackGeometry(new THREE.BoxGeometry(10.8, 1.8, 10.4), 'title_geo_base');
    this._addVoxelMesh('gorge_cliff_base', gBase, matCliff, [0, 0.9, 0]);

    const gTerraceW = this._trackGeometry(new THREE.BoxGeometry(4.6, 2.2, 8.6), 'title_geo_terrace_w');
    this._addVoxelMesh('gorge_terrace_west', gTerraceW, matCliff, [-2.7, 2.1, -0.3]);

    const gTerraceE = this._trackGeometry(new THREE.BoxGeometry(3.8, 3.2, 7.6), 'title_geo_terrace_e');
    this._addVoxelMesh('gorge_terrace_east', gTerraceE, matCliff, [3.1, 2.6, -0.8]);

    // 4-5: Turf voxel caps
    const gTurfW = this._trackGeometry(new THREE.BoxGeometry(4.5, 0.32, 8.4), 'title_geo_turf_w');
    this._addVoxelMesh('meadow_cap_west', gTurfW, matTurf, [-2.7, 3.36, -0.3]);

    const gTurfE = this._trackGeometry(new THREE.BoxGeometry(3.7, 0.32, 7.4), 'title_geo_turf_e');
    this._addVoxelMesh('meadow_cap_east', gTurfE, matTurf, [3.1, 4.36, -0.8]);

    // 6-8: River basin, cascading waterfall curtain, and plunge foam
    const gRiver = this._trackGeometry(new THREE.BoxGeometry(3.0, 0.24, 10.1), 'title_geo_river');
    this._addVoxelMesh('river_basin', gRiver, matWater, [0.45, 1.86, 0.0]);

    const gFall = this._trackGeometry(new THREE.BoxGeometry(1.9, 2.6, 0.42), 'title_geo_waterfall');
    this._addVoxelMesh('waterfall_curtain', gFall, matWater, [1.2, 3.15, -3.7]);

    const gFoam = this._trackGeometry(new THREE.BoxGeometry(2.3, 0.28, 1.45), 'title_geo_foam');
    this._addVoxelMesh('waterfall_foam', gFoam, matFoam, [1.05, 1.98, -3.15]);

    // 9-11: Stone arch footbridge spanning the gorge (parapets share geometry)
    const gBridge = this._trackGeometry(new THREE.BoxGeometry(4.8, 0.38, 1.5), 'title_geo_bridge');
    this._addVoxelMesh('stone_arch_bridge', gBridge, matStone, [0.45, 2.65, 1.45]);

    const gParapet = this._trackGeometry(new THREE.BoxGeometry(4.6, 0.34, 0.16), 'title_geo_parapet');
    this._addVoxelMesh('bridge_parapet_north', gParapet, matStone, [0.45, 3.0, 0.78]);
    this._addVoxelMesh('bridge_parapet_south', gParapet, matStone, [0.45, 3.0, 2.12]);

    // 12-15: Mill-Gorge Beacon Shrine & glowing Cinder Crown crystal
    const gTower = this._trackGeometry(new THREE.BoxGeometry(2.0, 2.4, 2.0), 'title_geo_tower');
    this._addVoxelMesh('shrine_tower_base', gTower, matStone, [-2.4, 4.7, -1.6]);

    const gRoofLow = this._trackGeometry(new THREE.BoxGeometry(2.6, 0.62, 2.6), 'title_geo_roof_low');
    this._addVoxelMesh('shrine_roof_lower', gRoofLow, matRoof, [-2.4, 6.2, -1.6]);

    const gRoofTop = this._trackGeometry(new THREE.BoxGeometry(1.5, 0.56, 1.5), 'title_geo_roof_top');
    this._addVoxelMesh('shrine_roof_upper', gRoofTop, matRoof, [-2.4, 6.78, -1.6]);

    const gBeacon = this._trackGeometry(new THREE.BoxGeometry(0.52, 0.86, 0.52), 'title_geo_beacon');
    this._beaconMesh = this._addVoxelMesh(
      'cinder_beacon_core',
      gBeacon,
      matEmber,
      [-2.4, 7.65, -1.6],
      [0, Math.PI / 4, 0]
    );

    // 16-17: Stylized autumn amber voxel tree
    const gTrunk = this._trackGeometry(new THREE.BoxGeometry(0.38, 1.4, 0.38), 'title_geo_trunk');
    this._addVoxelMesh('amber_tree_trunk', gTrunk, matTimber, [3.15, 5.2, 0.85]);

    const gCanopy = this._trackGeometry(new THREE.BoxGeometry(1.75, 1.45, 1.75), 'title_geo_canopy');
    this._addVoxelMesh('amber_tree_canopy', gCanopy, matFoliage, [3.15, 6.45, 0.85]);

    // 18: Single InstancedMesh for gently rising embers & autumn leaves (1 draw call)
    if (this._emberCount > 0) {
      const gEmber = this._trackGeometry(new THREE.BoxGeometry(0.14, 0.14, 0.14), 'title_geo_ember');
      const inst = new THREE.InstancedMesh(gEmber, matEmber, this._emberCount);
      inst.name = 'floating_cinders_instanced';
      inst.castShadow = false;
      inst.receiveShadow = false;
      this._emberSeeds = [];
      for (let i = 0; i < this._emberCount; i += 1) {
        const angle = (i / this._emberCount) * Math.PI * 2;
        const radius = 1.6 + ((i * 37) % 100) * 0.042;
        const baseY = 2.2 + ((i * 53) % 100) * 0.048;
        const speed = 0.28 + ((i * 19) % 10) * 0.035;
        this._emberSeeds.push({ angle, radius, baseY, speed, phase: i * 0.71 });
      }
      this.rootGroup.add(inst);
      this._meshes.push(inst);
      this._emberInstancedMesh = inst;
      this._updateEmberInstances(0);
    }
  }

  _buildStaticBackdropGeometry() {
    // Event-driven ultra-light static backdrop: 1 textured quad mesh (1 draw call)
    const skyTex = this._trackTexture(
      createProceduralVoxelDataTexture(
        16,
        [
          [20, 27, 42, 255],
          [26, 35, 54, 255],
          [34, 44, 66, 255],
          [48, 42, 58, 255],
        ],
        29
      ),
      'title_static_backdrop_tex'
    );
    const matBackdrop = this._trackMaterial(
      new THREE.MeshBasicMaterial({ color: 0xffffff, map: skyTex }),
      'title_static_backdrop_mat'
    );
    const geoBackdrop = this._trackGeometry(new THREE.BoxGeometry(22, 13, 0.1), 'title_static_backdrop_geo');
    this._addVoxelMesh('static_title_backdrop', geoBackdrop, matBackdrop, [0, 2.35, -6]);
  }

  _mountOptionalDomBackdrop() {
    if (!this._container || typeof document === 'undefined' || typeof document.createElement !== 'function') {
      return;
    }
    if (this._backdropEl) return;
    const el = document.createElement('div');
    el.dataset.titleStage = this._id;
    el.dataset.titleStageMode = this._mode;
    el.style.cssText =
      'position:absolute;inset:0;pointer-events:none;' +
      'background:radial-gradient(ellipse at 50% 40%, rgba(255,168,76,0.14), rgba(13,16,21,0.92));';
    if (typeof this._container.appendChild === 'function') {
      this._container.appendChild(el);
    }
    this._backdropEl = el;
    this._scope.trackDisposable(() => {
      if (el.parentNode && typeof el.parentNode.removeChild === 'function') {
        el.parentNode.removeChild(el);
      }
      if (this._backdropEl === el) {
        this._backdropEl = null;
      }
    }, { id: 'title_dom_backdrop', kind: 'dom' });
  }

  /**
   * Build and mount the lightweight title stage scene graph. Idempotent.
   *
   * @param {object} [options]
   * @param {object} [options.renderer]
   * @param {object} [options.container]
   */
  mount(options = {}) {
    if (this._disposed) {
      throw new Error(`TitleDioramaStage "${this._id}" is disposed and cannot be remounted`);
    }
    if (options.renderer) {
      this._renderer = options.renderer;
    }
    if (options.container) {
      this._container = options.container;
    }
    if (this._mounted) {
      this._dirty = true;
      return this;
    }

    this._buildLights();
    if (this._mode === TITLE_STAGE_MODES.STATIC) {
      this._buildStaticBackdropGeometry();
      this._mountOptionalDomBackdrop();
    } else {
      this._buildDioramaGeometry();
    }

    this._mounted = true;
    this._dirty = true;
    return this;
  }

  _updateCameraPose(elapsedSec) {
    const yaw = this._orbitBaseYaw + Math.sin(elapsedSec * 0.16) * 0.26;
    const bobY = Math.sin(elapsedSec * 0.34) * 0.35;
    const x = Math.sin(yaw) * this._orbitRadius;
    const z = Math.cos(yaw) * this._orbitRadius;
    this.camera.position.set(x, this._orbitElevation + bobY, z);
    this.camera.lookAt(this._lookTarget);
    this.camera.updateMatrixWorld();
  }

  _updateEmberInstances(elapsedSec) {
    if (!this._emberInstancedMesh || this._emberSeeds.length === 0) return;
    const dummy = this._dummyMatrix;
    for (let i = 0; i < this._emberSeeds.length; i += 1) {
      const s = this._emberSeeds[i];
      const cycle = (s.baseY + elapsedSec * s.speed) % 6.2;
      const a = s.angle + elapsedSec * 0.12;
      const sway = Math.sin(elapsedSec * 1.4 + s.phase) * 0.25;
      dummy.position.set(
        Math.cos(a) * s.radius + sway,
        1.8 + cycle,
        Math.sin(a) * s.radius
      );
      dummy.rotation.set(elapsedSec * 0.6 + s.phase, elapsedSec * 0.8, 0);
      const scale = 0.75 + 0.35 * Math.sin(elapsedSec * 2.1 + s.phase);
      dummy.scale.set(scale, scale, scale);
      dummy.updateMatrix();
      this._emberInstancedMesh.setMatrixAt(i, dummy.matrix);
    }
    this._emberInstancedMesh.instanceMatrix.needsUpdate = true;
  }

  /**
   * Advance strictly cosmetic diorama motion (0 world ticks, 0 NPC ticks, 0 chunk builds).
   *
   * @param {number} dtSeconds
   */
  update(dtSeconds) {
    if (this._disposed || !this._mounted || this._paused) {
      return false;
    }
    if (this._mode === TITLE_STAGE_MODES.STATIC) {
      return false;
    }
    const dt = clampNumber(dtSeconds, 0, 0.1, 0);
    this._elapsed += dt;

    this._updateCameraPose(this._elapsed);

    if (this._beaconMesh) {
      this._beaconMesh.rotation.y += dt * 0.65;
      this._beaconMesh.position.y = 7.65 + Math.sin(this._elapsed * 1.8) * 0.12;
    }
    if (this._beaconLight) {
      this._beaconLight.intensity = 1.45 + Math.sin(this._elapsed * 2.4) * 0.28;
    }
    if (this._waterTexture) {
      this._waterTexture.offset.y = (this._elapsed * 0.55) % 1;
    }
    this._updateEmberInstances(this._elapsed);
    this._dirty = true;
    return true;
  }

  /**
   * Render when dirty (static mode) or when the 30 FPS cadence allows (diorama mode).
   * Never executes world simulation, NPC updates, or terrain chunk builds.
   *
   * @param {object|null} [rendererOverride]
   * @param {number} [nowMs]
   */
  renderIfDirty(rendererOverride = null, nowMs = this._now()) {
    if (this._disposed) {
      return { rendered: false, reason: 'DISPOSED', drawCalls: 0 };
    }
    if (!this._mounted) {
      return { rendered: false, reason: 'NOT_MOUNTED', drawCalls: 0 };
    }
    if (this._paused) {
      return { rendered: false, reason: 'PAUSED', drawCalls: 0 };
    }

    const renderer = rendererOverride || this._renderer;
    const tMs = Number.isFinite(nowMs) ? nowMs : this._now();

    if (this._mode === TITLE_STAGE_MODES.STATIC) {
      if (!this._dirty) {
        this._skippedFrames += 1;
        return { rendered: false, reason: 'CLEAN_STATIC', drawCalls: 0 };
      }
    } else if (
      this._lastRenderMs !== null &&
      !this._dirty &&
      (tMs - this._lastRenderMs) < (this._minFrameIntervalMs - 0.01)
    ) {
      this._skippedFrames += 1;
      return { rendered: false, reason: 'FPS_THROTTLED', drawCalls: 0 };
    } else if (
      this._lastRenderMs !== null &&
      (tMs - this._lastRenderMs) < (this._minFrameIntervalMs - 0.01)
    ) {
      // Enforce <= 30 FPS even if explicitly dirtied on back-to-back ticks
      this._skippedFrames += 1;
      return { rendered: false, reason: 'FPS_THROTTLED', drawCalls: 0 };
    }

    if (this._mode === TITLE_STAGE_MODES.DIORAMA) {
      const dtSec = this._lastStepMs === null
        ? 0
        : clampNumber((tMs - this._lastStepMs) / 1000, 0, 0.1, 0);
      this._lastStepMs = tMs;
      if (dtSec > 0) {
        this.update(dtSec);
      }
    }

    if (renderer && typeof renderer.render === 'function') {
      renderer.render(this.scene, this.camera);
    }

    this._lastRenderMs = tMs;
    this._renderedFrames += 1;
    this._dirty = false;

    return {
      rendered: true,
      reason: 'RENDERED',
      frameIndex: this._renderedFrames,
      drawCalls: this.estimatedDrawCalls,
    };
  }

  /**
   * Unconditionally mark dirty and render a frame immediately (respecting disposal).
   */
  render(rendererOverride = null, nowMs = this._now()) {
    if (this._disposed) {
      return { rendered: false, reason: 'DISPOSED', drawCalls: 0 };
    }
    this._dirty = true;
    this._lastRenderMs = null;
    return this.renderIfDirty(rendererOverride, nowMs);
  }

  /**
   * Start an optional self-managed frame loop capped at <= 30 FPS.
   */
  startLoop(rendererOverride = null) {
    if (this._disposed || !this._mounted) return false;
    if (rendererOverride) {
      this._renderer = rendererOverride;
    }
    if (this._rafHandle !== null) return true;

    const scheduleNext = () => {
      if (this._disposed || this._paused) {
        this._rafHandle = null;
        return;
      }
      if (typeof requestAnimationFrame === 'function' && this._mode === TITLE_STAGE_MODES.DIORAMA) {
        this._rafUsingTimeout = false;
        this._rafHandle = requestAnimationFrame((ts) => {
          this._rafHandle = null;
          this.renderIfDirty(this._renderer, ts);
          if (!this._disposed && !this._paused) {
            scheduleNext();
          }
        });
      } else {
        this._rafUsingTimeout = true;
        this._rafHandle = setTimeout(() => {
          this._rafHandle = null;
          this.renderIfDirty(this._renderer, this._now());
          if (!this._disposed && !this._paused && this._mode === TITLE_STAGE_MODES.DIORAMA) {
            scheduleNext();
          }
        }, Math.ceil(this._minFrameIntervalMs));
      }
    };

    this.renderIfDirty(this._renderer, this._now());
    if (this._mode === TITLE_STAGE_MODES.DIORAMA) {
      scheduleNext();
    }
    return true;
  }

  stopLoop() {
    if (this._rafHandle === null) return;
    if (this._rafUsingTimeout) {
      clearTimeout(this._rafHandle);
    } else if (typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this._rafHandle);
    }
    this._rafHandle = null;
    this._rafUsingTimeout = false;
  }

  resize(width, height) {
    if (this._disposed) return;
    const w = Math.max(1, Math.round(clampNumber(width, 1, 8192, this._width)));
    const h = Math.max(1, Math.round(clampNumber(height, 1, 8192, this._height)));
    this._width = w;
    this._height = h;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this._dirty = true;
  }

  markDirty() {
    if (!this._disposed) {
      this._dirty = true;
    }
  }

  pause() {
    this._paused = true;
    this.stopLoop();
  }

  resume() {
    if (this._disposed) return;
    this._paused = false;
    this._dirty = true;
  }

  /**
   * Return arrays of tracked Three.js GPU assets (useful for tests & diagnostics).
   */
  getTrackedAssets() {
    return {
      geometries: [...this._geometries],
      materials: [...this._materials],
      textures: [...this._textures],
      meshes: [...this._meshes],
      lights: [...this._lights],
    };
  }

  getResourceStats() {
    return this._scope.getStats();
  }

  getMetrics() {
    const scopeStats = this._scope.getStats();
    return Object.freeze({
      id: this._id,
      mode: this._mode,
      targetFps: this._targetFps,
      mounted: this._mounted,
      disposed: this._disposed,
      paused: this._paused,
      dirty: this._dirty,
      meshCount: this._meshes.length,
      estimatedDrawCalls: this.estimatedDrawCalls,
      worldTicks: this._worldTicks,
      npcTicks: this._npcTicks,
      chunkBuilds: this._chunkBuilds,
      iconRasterizations: this._iconRasterizations,
      renderedFrames: this._renderedFrames,
      skippedFrames: this._skippedFrames,
      geometriesCreated: this._geometriesCreated,
      materialsCreated: this._materialsCreated,
      texturesCreated: this._texturesCreated,
      geometriesDisposed: this._geometriesDisposed,
      materialsDisposed: this._materialsDisposed,
      texturesDisposed: this._texturesDisposed,
      activeResources: scopeStats.activeHandles,
      estimatedGpuBytes: scopeStats.totalEstimatedGpuBytes,
    });
  }

  /**
   * Deterministically release every geometry, material, texture, light, mesh,
   * timer, and DOM node owned by this title stage. Idempotent.
   */
  dispose() {
    if (this._disposed) {
      return {
        alreadyDisposed: true,
        geometriesDisposed: this._geometriesDisposed,
        materialsDisposed: this._materialsDisposed,
        texturesDisposed: this._texturesDisposed,
        activeResources: 0,
      };
    }

    this._disposed = true;
    this._mounted = false;
    this._paused = true;
    this._dirty = false;
    this.stopLoop();

    // Sweep scene graph for any externally attached resources not tracked in _scope
    const trackedGeos = this._geometries;
    const trackedMats = this._materials;
    const trackedTex = this._textures;
    this.scene.traverse((node) => {
      if (node.geometry && !trackedGeos.has(node.geometry)) {
        node.geometry.dispose?.();
      }
      if (node.material) {
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        for (const mat of mats) {
          if (mat && !trackedMats.has(mat)) {
            if (mat.map && !trackedTex.has(mat.map)) {
              mat.map.dispose?.();
            }
            mat.dispose?.();
          }
        }
      }
    });

    // Release all tracked geometries, materials, textures, DOM nodes, timers via ResourceScope
    this._scope.dispose();

    // Detach all Three.js objects from rootGroup and scene
    while (this.rootGroup.children.length > 0) {
      this.rootGroup.remove(this.rootGroup.children[0]);
    }
    while (this.scene.children.length > 0) {
      this.scene.remove(this.scene.children[0]);
    }
    this.scene.background = null;
    this.scene.fog = null;

    for (const light of this._lights) {
      if (typeof light.dispose === 'function') {
        light.dispose();
      }
    }

    this._meshes.length = 0;
    this._lights.length = 0;
    this._emberSeeds.length = 0;
    this._geometries.clear();
    this._materials.clear();
    this._textures.clear();

    this._beaconMesh = null;
    this._beaconLight = null;
    this._waterTexture = null;
    this._emberInstancedMesh = null;
    this._renderer = null;
    this._container = null;
    this._backdropEl = null;

    return {
      alreadyDisposed: false,
      geometriesDisposed: this._geometriesDisposed,
      materialsDisposed: this._materialsDisposed,
      texturesDisposed: this._texturesDisposed,
      activeResources: this._scope.getStats().activeHandles,
    };
  }
}

export function createTitleDioramaStage(options = {}) {
  return new TitleDioramaStage(options);
}
