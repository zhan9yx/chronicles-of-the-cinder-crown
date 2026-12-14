/**
 * @file src/dev/assetViewerApp.js
 * Standalone lightweight 3D Micro-Voxel Asset Museum Viewer.
 * Completely isolated from src/main.js — loads ONLY Three.js + whichever single
 * Track C asset pack is being inspected, enabling silky 60 FPS browsing of all
 * 1,333+ procedural voxel assets without booting the main open-world game.
 */

import * as THREE from 'three';
import manifest from '../content/packs/manifest.json';

const PACK_MODULES = import.meta.glob('../content/packs/**/index.js');

const DOMAIN_LABELS_ZH = Object.freeze({
  all: '全部',
  buildings_rural: '村镇建筑',
  buildings_civic: '主城/公共',
  settlement_layouts: '领地/布局',
  premises: '室内店铺',
  monsters: '生态魔物',
  weapons_tools: '武器工具',
  wardrobe: '衣橱披风',
  furnishings: '庄园家具',
  culinary_tableware: '美食宴席',
  pets: '坐骑伙伴',
  fauna: '自然动物',
  flora: '植被作物',
  biomes: '地貌奇观',
  subterranean: '地下幽暗',
  labyrinth_structures: '百层深井',
  maritime: '航海舰船',
  relics_artifacts: '遗物古玩',
  races_classes: '种族表情',
  quests_factions: '奇遇势力',
  cultures: '文化庆典',
  weather_curtains: '水雾气象',
});

const LIGHT_PRESETS = Object.freeze([
  {
    id: 'day',
    label: '光照：日间',
    bg: 0x1a2230,
    hemiSky: 0xdfeeff,
    hemiGround: 0x3b352e,
    hemiInt: 1.05,
    sunColor: 0xfff0d4,
    sunInt: 1.65,
    rimColor: 0x7cb4ff,
    rimInt: 0.65,
  },
  {
    id: 'dusk',
    label: '光照：黄昏',
    bg: 0x201822,
    hemiSky: 0xffc896,
    hemiGround: 0x2a2433,
    hemiInt: 0.95,
    sunColor: 0xffa65c,
    sunInt: 1.8,
    rimColor: 0x7f88d6,
    rimInt: 0.7,
  },
  {
    id: 'night',
    label: '光照：夜灯',
    bg: 0x0d1119,
    hemiSky: 0x5c7aa8,
    hemiGround: 0x1a1c24,
    hemiInt: 0.85,
    sunColor: 0xaac4f2,
    sunInt: 1.1,
    rimColor: 0xffb35c,
    rimInt: 1.15,
  },
]);

function normalizeColorArray(rawColors, vertexCount) {
  if (!rawColors || rawColors.length === 0) return null;
  const out = new Float32Array(rawColors.length);
  let maxVal = 0;
  for (let i = 0; i < rawColors.length; i += 1) {
    if (rawColors[i] > maxVal) maxVal = rawColors[i];
  }
  const scale = maxVal > 1.01 ? 1 / 255 : 1;
  for (let i = 0; i < rawColors.length; i += 1) {
    out[i] = rawColors[i] * scale;
  }
  if (vertexCount > 0 && out.length === vertexCount * 4) {
    const rgb = new Float32Array(vertexCount * 3);
    for (let i = 0; i < vertexCount; i += 1) {
      rgb[i * 3] = out[i * 4];
      rgb[i * 3 + 1] = out[i * 4 + 1];
      rgb[i * 3 + 2] = out[i * 4 + 2];
    }
    return rgb;
  }
  return out;
}

function makeMaterialForKey(materialKey = '', hasVertexColors = true, wireframe = false) {
  const key = String(materialKey || '').toLowerCase();
  let roughness = 0.82;
  let metalness = 0.08;
  let emissive = 0x000000;
  let emissiveIntensity = 0;
  let transparent = false;
  let opacity = 1;

  if (key.includes('metal') || key.includes('iron') || key.includes('steel') || key.includes('brass') || key.includes('gold') || key.includes('silver')) {
    roughness = 0.36;
    metalness = 0.62;
  } else if (key.includes('emissive') || key.includes('glow') || key.includes('lantern') || key.includes('ember') || key.includes('crystal') || key.includes('rune') || key.includes('magic')) {
    roughness = 0.32;
    metalness = 0.15;
    emissive = 0xffb84d;
    emissiveIntensity = 0.24;
  } else if (key.includes('water') || key.includes('glass') || key.includes('ice') || key.includes('mist')) {
    roughness = 0.18;
    metalness = 0.05;
    transparent = true;
    opacity = 0.86;
  } else if (key.includes('cloth') || key.includes('fabric') || key.includes('foliage') || key.includes('leaf') || key.includes('fur')) {
    roughness = 0.92;
    metalness = 0.0;
  }

  return new THREE.MeshStandardMaterial({
    color: hasVertexColors ? 0xffffff : 0xc7bba6,
    vertexColors: hasVertexColors,
    roughness,
    metalness,
    emissive,
    emissiveIntensity,
    transparent,
    opacity,
    flatShading: true,
    side: THREE.DoubleSide,
    wireframe,
  });
}

function buildBufferGeometryFromRaw(raw) {
  if (!raw || typeof raw !== 'object') return null;

  if (raw instanceof THREE.BufferGeometry) {
    return raw.clone();
  }

  const posSrc =
    raw.attributes?.position?.array ||
    raw.positions ||
    raw.position ||
    null;
  if (!posSrc || posSrc.length < 9) return null;

  const posArr = posSrc instanceof Float32Array ? new Float32Array(posSrc) : new Float32Array(posSrc);
  const vertexCount = Math.floor(posArr.length / 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));

  const normSrc = raw.attributes?.normal?.array || raw.normals || raw.normal || null;
  if (normSrc && normSrc.length === posArr.length) {
    const normArr = normSrc instanceof Float32Array ? new Float32Array(normSrc) : new Float32Array(normSrc);
    geo.setAttribute('normal', new THREE.BufferAttribute(normArr, 3));
  }

  const colSrc = raw.attributes?.color?.array || raw.colors || raw.color || null;
  const colArr = normalizeColorArray(colSrc, vertexCount);
  const hasVertexColors = Boolean(colArr && colArr.length === vertexCount * 3);
  if (hasVertexColors) {
    geo.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
  }

  const idxSrc = raw.index?.array || raw.indices || (Array.isArray(raw.index) ? raw.index : null);
  if (idxSrc && idxSrc.length >= 3) {
    const maxIdx = vertexCount > 65535 ? new Uint32Array(idxSrc) : new Uint16Array(idxSrc);
    geo.setIndex(new THREE.BufferAttribute(maxIdx, 1));
  }

  if (!normSrc) {
    geo.computeVertexNormals();
  }
  geo.computeBoundingBox();
  geo.computeBoundingSphere();

  return { geometry: geo, hasVertexColors };
}

function applyNodeTransform(targetObj, srcNode) {
  if (!srcNode || typeof srcNode !== 'object') return;
  if (srcNode.position) {
    if (Array.isArray(srcNode.position)) {
      targetObj.position.set(srcNode.position[0] || 0, srcNode.position[1] || 0, srcNode.position[2] || 0);
    } else if (typeof srcNode.position === 'object') {
      targetObj.position.set(
        Number(srcNode.position.x) || 0,
        Number(srcNode.position.y) || 0,
        Number(srcNode.position.z) || 0
      );
    }
  }
  if (srcNode.rotation) {
    if (Array.isArray(srcNode.rotation)) {
      targetObj.rotation.set(srcNode.rotation[0] || 0, srcNode.rotation[1] || 0, srcNode.rotation[2] || 0);
    } else if (typeof srcNode.rotation === 'object') {
      targetObj.rotation.set(
        Number(srcNode.rotation.x) || 0,
        Number(srcNode.rotation.y) || 0,
        Number(srcNode.rotation.z) || 0
      );
    }
  }
  if (srcNode.scale) {
    if (Array.isArray(srcNode.scale)) {
      targetObj.scale.set(srcNode.scale[0] || 1, srcNode.scale[1] || 1, srcNode.scale[2] || 1);
    } else if (typeof srcNode.scale === 'object') {
      targetObj.scale.set(
        Number(srcNode.scale.x) || 1,
        Number(srcNode.scale.y) || 1,
        Number(srcNode.scale.z) || 1
      );
    }
  }
}

/**
 * Universal converter turning ANY Track C BuiltAssetHandle (across C1..C11+) into
 * a live renderable THREE.Group + exact mesh/vertex/triangle telemetry.
 */
function convertHandleToThreeGroup(builtHandle, wireframe = false, lodLevel = 0) {
  const group = new THREE.Group();
  const seen = new Set();
  const createdGeos = [];
  const createdMats = [];
  let totalVertices = 0;
  let totalTriangles = 0;
  let drawCalls = 0;

  function addRawGeo(rawGeo, materialKey = '', parent = group, transformNode = null) {
    const res = buildBufferGeometryFromRaw(rawGeo);
    if (!res) return;
    const geo = res instanceof THREE.BufferGeometry ? res : res.geometry;
    const hasVC = res instanceof THREE.BufferGeometry ? Boolean(geo.getAttribute('color')) : res.hasVertexColors;
    const mat = makeMaterialForKey(materialKey, hasVC, wireframe);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (transformNode) applyNodeTransform(mesh, transformNode);
    parent.add(mesh);
    createdGeos.push(geo);
    createdMats.push(mat);

    const posAttr = geo.getAttribute('position');
    totalVertices += posAttr ? posAttr.count : 0;
    totalTriangles += geo.index ? Math.floor(geo.index.count / 3) : Math.floor((posAttr?.count || 0) / 3);
    drawCalls += 1;
  }

  function walk(node, parent) {
    if (!node || typeof node !== 'object' || seen.has(node)) return;
    seen.add(node);

    // Direct geometry buffer object (positions + normals + colors + indices)
    if (node.positions && node.positions.length >= 9) {
      addRawGeo(node, node.materialKey || node.sharedMaterialKey || node.material?.key || '', parent, null);
      return;
    }

    // Node carrying a `geometry` property (headless or Three.js Mesh)
    if (node.geometry) {
      const mKey =
        node.materialKey ||
        node.sharedMaterialKey ||
        node.material?.key ||
        node.material?.name ||
        node.channelRole ||
        '';
      addRawGeo(node.geometry, mKey, parent, node);
    }

    // `buffers` array (e.g., culinary dishes, feasts, single-drawcall builders)
    // Guard against double-rendering when a pack populates BOTH `buffers` and `children`!
    const hasBuffers = Array.isArray(node.buffers) && node.buffers.length > 0;
    if (hasBuffers) {
      for (const buf of node.buffers) {
        addRawGeo(buf, buf?.materialKey || node.materialKey || '', parent, null);
      }
    }

    // `lod0` / `lod1` / `lod2` named LOD sub-objects (e.g., C1 flora, C2 monsters, C3/C4 copperanvil)
    const lodObj = node[`lod${lodLevel}`] || node.lod0 || node.lod1 || null;
    if (!hasBuffers && lodObj && typeof lodObj === 'object') {
      walk(lodObj, parent);
    }

    // `geometryData` (e.g., flora, biomes, seasonal crops)
    if (!hasBuffers && node.geometryData && typeof node.geometryData === 'object') {
      walk(node.geometryData, parent);
    }

    // `mesh` object with `subMeshes` or direct buffers (e.g., C1 buildings_rural)
    const hasSubMeshes = Array.isArray(node.subMeshes) && node.subMeshes.length > 0;
    if (!hasBuffers && node.mesh && typeof node.mesh === 'object') {
      walk(node.mesh, parent);
    }
    if (!hasBuffers && hasSubMeshes) {
      for (const sm of node.subMeshes) {
        walk(sm, parent);
      }
    }
    if (!hasBuffers && !hasSubMeshes && Array.isArray(node.meshes)) {
      for (const m of node.meshes) {
        walk(m, parent);
      }
    }

    // Children hierarchy (only walk when node did not already emit consolidated buffers/subMeshes)
    if (!hasBuffers && !hasSubMeshes && Array.isArray(node.children) && node.children.length > 0) {
      const subGroup = new THREE.Group();
      applyNodeTransform(subGroup, node);
      parent.add(subGroup);
      for (const child of node.children) {
        walk(child, subGroup);
      }
    }
  }

  const rootCandidate = builtHandle?.object3D || builtHandle?.root || builtHandle?.group || builtHandle;
  walk(rootCandidate, group);

  // Fallback for pure-data entries without 3D voxels (render a clean annotated bounds wireframe box)
  let isDataOnly = false;
  if (drawCalls === 0) {
    isDataOnly = true;
    const b = builtHandle?.bounds || rootCandidate?.bounds || null;
    const w = Math.max(0.8, b ? Math.abs((b.max?.x ?? 0.5) - (b.min?.x ?? -0.5)) : 1.4);
    const h = Math.max(0.8, b ? Math.abs((b.max?.y ?? 1.0) - (b.min?.y ?? 0)) : 1.4);
    const d = Math.max(0.8, b ? Math.abs((b.max?.z ?? 0.5) - (b.min?.z ?? -0.5)) : 1.4);
    const boxGeo = new THREE.BoxGeometry(w, h, d);
    const wireMat = new THREE.MeshStandardMaterial({
      color: 0xd9a752,
      wireframe: true,
      roughness: 0.7,
    });
    const boxMesh = new THREE.Mesh(boxGeo, wireMat);
    boxMesh.position.y = h * 0.5;
    group.add(boxMesh);
    createdGeos.push(boxGeo);
    createdMats.push(wireMat);
  }

  return {
    group,
    isDataOnly,
    stats: { totalVertices, totalTriangles, drawCalls },
    dispose() {
      for (const g of createdGeos) g.dispose();
      for (const m of createdMats) m.dispose();
    },
  };
}

class AssetMuseumViewer {
  constructor() {
    this.packManifestEntries = manifest.packs || [];
    this.loadedPacks = new Map();
    this.allEntries = [];
    this.filteredEntries = [];
    this.selectedDomain = 'all';
    this.selectedPackId = 'all';
    this.searchQuery = '';
    this.currentIndex = -1;
    this.currentLod = 0;
    this.autoSpin = true;
    this.wireframe = false;
    this.showScaleRef = true;
    this.lightPresetIdx = 0;

    this.activeBuiltHandle = null;
    this.activeConverted = null;

    // Orbit camera state
    this.yaw = 0.65;
    this.pitch = 0.36;
    this.distance = 8;
    this.target = new THREE.Vector3(0, 1.2, 0);
    this.defaultView = { yaw: 0.65, pitch: 0.36, distance: 8, target: new THREE.Vector3(0, 1.2, 0) };

    this._initScene();
    this._bindControls();
    this._bindUi();
    this._applyUrlParams();
    window.__assetViewer = this;
    this._bootCatalog();
    this._animate();
  }

  _applyUrlParams() {
    try {
      const qs = new URLSearchParams(window.location.search);
      if (qs.get('spin') === '0') {
        this.autoSpin = false;
        document.getElementById('btn-spin')?.classList.remove('active');
      }
      if (qs.get('scale') === '0') {
        this.showScaleRef = false;
        document.getElementById('btn-scale-ref')?.classList.remove('active');
        if (this.scaleRefGroup) this.scaleRefGroup.visible = false;
      }
      if (qs.get('panel') === '0') {
        const aside = document.querySelector('aside');
        if (aside) aside.style.display = 'none';
        const app = document.getElementById('app');
        if (app) app.style.gridTemplateColumns = '1fr';
      }
      this._requestedAssetId = qs.get('asset') || null;
    } catch (_err) {
      this._requestedAssetId = null;
    }
  }

  async selectById(assetId, options = {}) {
    await this._catalogReadyPromise;
    const idx = this.allEntries.findIndex((x) => x.entry.id === assetId);
    if (idx < 0) return { ok: false, error: `Asset not found: ${assetId}` };
    const item = this.allEntries[idx];
    if (options.spin !== undefined) {
      this.autoSpin = Boolean(options.spin);
      document.getElementById('btn-spin')?.classList.toggle('active', this.autoSpin);
    }
    if (options.scaleRef !== undefined) {
      this.showScaleRef = Boolean(options.scaleRef);
      document.getElementById('btn-scale-ref')?.classList.toggle('active', this.showScaleRef);
      if (this.scaleRefGroup) this.scaleRefGroup.visible = this.showScaleRef;
    }
    this._renderEntry(item);
    if (typeof options.yaw === 'number') this.yaw = options.yaw;
    if (typeof options.pitch === 'number') this.pitch = options.pitch;
    if (typeof options.zoomFactor === 'number') this.distance *= options.zoomFactor;
    // Force an immediate synchronous render frame so headless screenshots capture the exact state
    const cosP = Math.cos(this.pitch);
    this.camera.position.set(
      this.target.x + Math.sin(this.yaw) * cosP * this.distance,
      this.target.y + Math.sin(this.pitch) * this.distance,
      this.target.z + Math.cos(this.yaw) * cosP * this.distance
    );
    this.camera.lookAt(this.target);
    this.renderer.render(this.scene, this.camera);
    return {
      ok: true,
      id: item.entry.id,
      name: item.entry.name,
      packId: item.packId,
      stats: this.activeConverted?.stats || null,
    };
  }

  _initScene() {
    this.host = document.getElementById('canvas-host');
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(LIGHT_PRESETS[0].bg);

    this.camera = new THREE.PerspectiveCamera(42, this.host.clientWidth / Math.max(1, this.host.clientHeight), 0.05, 500);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(this.host.clientWidth, this.host.clientHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.host.appendChild(this.renderer.domElement);

    // Three-point studio lighting
    this.hemiLight = new THREE.HemisphereLight(0xdfeeff, 0x3b352e, 1.05);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff0d4, 1.65);
    this.sunLight.position.set(12, 20, 14);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.03;
    this.sunLight.shadow.camera.near = 1;
    this.sunLight.shadow.camera.far = 80;
    this.sunLight.shadow.camera.left = -16;
    this.sunLight.shadow.camera.right = 16;
    this.sunLight.shadow.camera.top = 16;
    this.sunLight.shadow.camera.bottom = -16;
    this.scene.add(this.sunLight);

    this.rimLight = new THREE.DirectionalLight(0x7cb4ff, 0.65);
    this.rimLight.position.set(-14, 10, -12);
    this.scene.add(this.rimLight);

    // Subtle ground grid + pedestal shadow receiver
    this.gridHelper = new THREE.GridHelper(32, 32, 0x4b5568, 0x262c38);
    this.gridHelper.position.y = -0.004;
    this.scene.add(this.gridHelper);

    const floorGeo = new THREE.PlaneGeometry(80, 80);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.34 });
    this.shadowFloor = new THREE.Mesh(floorGeo, floorMat);
    this.shadowFloor.rotation.x = -Math.PI / 2;
    this.shadowFloor.receiveShadow = true;
    this.scene.add(this.shadowFloor);

    this.turntableGroup = new THREE.Group();
    this.scene.add(this.turntableGroup);

    // 1.75m human scale reference figurine (exact KinematicCapsule height=1.75m, radius=0.30m)
    this.scaleRefGroup = this._buildHumanScaleRef();
    this.scene.add(this.scaleRefGroup);

    window.addEventListener('resize', () => {
      const w = this.host.clientWidth;
      const h = Math.max(1, this.host.clientHeight);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });
  }

  _buildHumanScaleRef() {
    const g = new THREE.Group();
    const matBody = new THREE.MeshStandardMaterial({ color: 0xd9a752, roughness: 0.65, flatShading: true });
    const matHead = new THREE.MeshStandardMaterial({ color: 0xf0d6b4, roughness: 0.72, flatShading: true });
    const matBoot = new THREE.MeshStandardMaterial({ color: 0x4b3b2c, roughness: 0.85, flatShading: true });
    const parts = [
      // Legs (0.00m -> 0.82m)
      { geo: [0.18, 0.82, 0.20], pos: [-0.11, 0.41, 0], mat: matBoot },
      { geo: [0.18, 0.82, 0.20], pos: [0.11, 0.41, 0], mat: matBoot },
      // Torso (0.82m -> 1.42m)
      { geo: [0.44, 0.60, 0.24], pos: [0, 1.12, 0], mat: matBody },
      // Arms
      { geo: [0.14, 0.56, 0.16], pos: [-0.30, 1.10, 0], mat: matBody },
      { geo: [0.14, 0.56, 0.16], pos: [0.30, 1.10, 0], mat: matBody },
      // Head (1.42m -> 1.75m exact top!)
      { geo: [0.28, 0.33, 0.28], pos: [0, 1.585, 0], mat: matHead },
    ];
    for (const p of parts) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(...p.geo), p.mat);
      m.position.set(...p.pos);
      m.castShadow = true;
      g.add(m);
    }
    return g;
  }

  _bindControls() {
    let dragging = null;
    let lastX = 0;
    let lastY = 0;

    const el = this.renderer.domElement;
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('pointerdown', (e) => {
      dragging = e.button === 2 ? 'pan' : 'orbit';
      lastX = e.clientX;
      lastY = e.clientY;
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      if (dragging === 'orbit') {
        this.yaw -= dx * 0.007;
        this.pitch = Math.max(-0.45, Math.min(1.42, this.pitch + dy * 0.007));
      } else if (dragging === 'pan') {
        const panScale = this.distance * 0.0016;
        const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
        this.target.addScaledVector(right, -dx * panScale);
        this.target.y += dy * panScale;
      }
    });
    el.addEventListener('pointerup', (e) => {
      dragging = null;
      try { el.releasePointerCapture(e.pointerId); } catch (_err) {}
    });
    el.addEventListener('wheel', (e) => {
      e.preventDefault();
      const factor = e.deltaY > 0 ? 1.12 : 0.89;
      this.distance = Math.max(0.6, Math.min(140, this.distance * factor));
    }, { passive: false });
  }

  _bindUi() {
    document.getElementById('search-input').addEventListener('input', (e) => {
      this.searchQuery = String(e.target.value || '').trim().toLowerCase();
      this._applyFilter();
    });
    document.getElementById('pack-select').addEventListener('change', (e) => {
      this.selectedPackId = e.target.value;
      this._applyFilter();
    });
    document.getElementById('btn-prev').addEventListener('click', () => this._stepSelection(-1));
    document.getElementById('btn-next').addEventListener('click', () => this._stepSelection(1));
    document.getElementById('btn-random').addEventListener('click', () => {
      if (this.filteredEntries.length === 0) return;
      const rnd = Math.floor(Math.random() * this.filteredEntries.length);
      this._selectFilteredIndex(rnd);
    });
    document.getElementById('btn-spin').addEventListener('click', (e) => {
      this.autoSpin = !this.autoSpin;
      e.target.classList.toggle('active', this.autoSpin);
    });
    document.getElementById('btn-wire').addEventListener('click', (e) => {
      this.wireframe = !this.wireframe;
      e.target.classList.toggle('active', this.wireframe);
      if (this.currentIndex >= 0) this._renderEntry(this.filteredEntries[this.currentIndex]);
    });
    document.getElementById('btn-scale-ref').addEventListener('click', (e) => {
      this.showScaleRef = !this.showScaleRef;
      e.target.classList.toggle('active', this.showScaleRef);
      if (this.scaleRefGroup) this.scaleRefGroup.visible = this.showScaleRef;
    });
    for (const lod of [0, 1, 2]) {
      document.getElementById(`btn-lod${lod}`).addEventListener('click', () => {
        this.currentLod = lod;
        for (const k of [0, 1, 2]) {
          document.getElementById(`btn-lod${k}`).classList.toggle('active', k === lod);
        }
        if (this.currentIndex >= 0) this._renderEntry(this.filteredEntries[this.currentIndex]);
      });
    }
    document.getElementById('btn-light').addEventListener('click', (e) => {
      this.lightPresetIdx = (this.lightPresetIdx + 1) % LIGHT_PRESETS.length;
      const p = LIGHT_PRESETS[this.lightPresetIdx];
      this.scene.background.setHex(p.bg);
      this.hemiLight.color.setHex(p.hemiSky);
      this.hemiLight.groundColor.setHex(p.hemiGround);
      this.hemiLight.intensity = p.hemiInt;
      this.sunLight.color.setHex(p.sunColor);
      this.sunLight.intensity = p.sunInt;
      this.rimLight.color.setHex(p.rimColor);
      this.rimLight.intensity = p.rimInt;
      e.target.textContent = p.label;
    });
    document.getElementById('btn-reset').addEventListener('click', () => {
      this.yaw = this.defaultView.yaw;
      this.pitch = this.defaultView.pitch;
      this.distance = this.defaultView.distance;
      this.target.copy(this.defaultView.target);
    });
    window.addEventListener('keydown', (e) => {
      if (document.activeElement?.tagName === 'INPUT') return;
      if (e.key === 'ArrowLeft') this._stepSelection(-1);
      if (e.key === 'ArrowRight') this._stepSelection(1);
    });
  }

  _setStatus(text) {
    const el = document.getElementById('status-banner');
    if (!text) {
      el.style.display = 'none';
      return;
    }
    el.textContent = text;
    el.style.display = 'block';
  }

  async _loadPackByManifestRec(rec) {
    if (this.loadedPacks.has(rec.packId)) return this.loadedPacks.get(rec.packId);
    const key = `../content/packs/${String(rec.modulePath).replace(/^\.\//, '')}`;
    const loader = PACK_MODULES[key];
    if (!loader) return null;
    const mod = await loader();
    const pack = mod.pack || mod.default;
    if (pack && Array.isArray(pack.entries)) {
      this.loadedPacks.set(rec.packId, pack);
      return pack;
    }
    return null;
  }

  _bootCatalog() {
    this._catalogReadyPromise = this._bootCatalogInternal();
    return this._catalogReadyPromise;
  }

  async _bootCatalogInternal() {
    this._setStatus(`正在索引 ${this.packManifestEntries.length} 个素材包...`);

    // Build pack dropdown & domain filter chips immediately
    const packSelect = document.getElementById('pack-select');
    packSelect.innerHTML = `<option value="all">全部素材包 (${this.packManifestEntries.length} 包)</option>`;
    const domains = new Set(['all']);
    for (const rec of this.packManifestEntries) {
      domains.add(rec.domain);
      const opt = document.createElement('option');
      opt.value = rec.packId;
      opt.textContent = `[${DOMAIN_LABELS_ZH[rec.domain] || rec.domain}] ${rec.packId}`;
      packSelect.appendChild(opt);
    }

    const chipHost = document.getElementById('domain-chips');
    chipHost.innerHTML = '';
    for (const dom of domains) {
      const btn = document.createElement('button');
      btn.className = `chip ${dom === 'all' ? 'active' : ''}`;
      btn.textContent = DOMAIN_LABELS_ZH[dom] || dom;
      btn.addEventListener('click', () => {
        this.selectedDomain = dom;
        chipHost.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
        btn.classList.add('active');
        this._applyFilter();
      });
      chipHost.appendChild(btn);
    }

    // Load pack descriptors lazily in small batches (pure metadata, zero 3D building yet!)
    let totalEntries = 0;
    const batchSize = 8;
    for (let i = 0; i < this.packManifestEntries.length; i += batchSize) {
      const batch = this.packManifestEntries.slice(i, i + batchSize);
      const loaded = await Promise.all(batch.map((r) => this._loadPackByManifestRec(r).catch(() => null)));
      for (let j = 0; j < batch.length; j += 1) {
        const rec = batch[j];
        const pack = loaded[j];
        if (!pack) continue;
        for (const entry of pack.entries) {
          this.allEntries.push({
            packId: rec.packId,
            domain: rec.domain,
            entry,
            searchText: `${entry.name || ''} ${entry.nameEn || ''} ${entry.id || ''} ${rec.packId} ${entry.category || ''} ${(entry.tags || []).join(' ')}`.toLowerCase(),
          });
          totalEntries += 1;
        }
      }
      document.getElementById('total-summary').textContent = `${this.loadedPacks.size} 包 / ${totalEntries} 项资产`;
      if (i === 0) {
        this._applyFilter();
        // Auto-pick a visually rich building or monster on first load!
        const firstRich = this.filteredEntries.findIndex(
          (x) => x.packId.includes('guild') || x.packId.includes('homeland') || x.packId.includes('buildings_civic')
        );
        this._selectFilteredIndex(firstRich >= 0 ? firstRich : 0);
      }
    }

    this._applyFilter(true);
    if (this._requestedAssetId) {
      const match = this.allEntries.find((x) => x.entry.id === this._requestedAssetId);
      if (match) this._renderEntry(match);
    }
    this._setStatus('');
  }

  _applyFilter(preserveSelection = false) {
    const currentId = preserveSelection && this.currentIndex >= 0 ? this.filteredEntries[this.currentIndex]?.entry?.id : null;

    this.filteredEntries = this.allEntries.filter((item) => {
      if (this.selectedDomain !== 'all' && item.domain !== this.selectedDomain) return false;
      if (this.selectedPackId !== 'all' && item.packId !== this.selectedPackId) return false;
      if (this.searchQuery && !item.searchText.includes(this.searchQuery)) return false;
      return true;
    });

    document.getElementById('list-count').textContent = `显示 ${this.filteredEntries.length} / ${this.allEntries.length} 项`;
    const listEl = document.getElementById('asset-list');
    listEl.innerHTML = '';

    // Cap initial DOM render at 400 rows with instant load-more if needed so UI stays snappy
    const renderLimit = Math.min(this.filteredEntries.length, 400);
    const frag = document.createDocumentFragment();
    for (let i = 0; i < renderLimit; i += 1) {
      const item = this.filteredEntries[i];
      const el = document.createElement('button');
      el.className = 'asset-item';
      el.dataset.idx = String(i);
      el.innerHTML = `
        <div class="row1">
          <span class="name">${item.entry.name || item.entry.id}</span>
          <span class="cat">${DOMAIN_LABELS_ZH[item.domain] || item.domain}</span>
        </div>
        <div class="meta">${item.packId} | ${item.entry.id}</div>
      `;
      el.addEventListener('click', () => this._selectFilteredIndex(i));
      frag.appendChild(el);
    }
    if (this.filteredEntries.length > renderLimit) {
      const more = document.createElement('div');
      more.style.cssText = 'padding:8px;text-align:center;color:#7f7a70;font-size:11.5px;';
      more.textContent = `还有 ${this.filteredEntries.length - renderLimit} 项，请用搜索或按分包筛选`;
      frag.appendChild(more);
    }
    listEl.appendChild(frag);

    if (currentId) {
      const idx = this.filteredEntries.findIndex((x) => x.entry.id === currentId);
      if (idx >= 0) {
        this.currentIndex = idx;
        this._highlightRow(idx);
      }
    }
  }

  _highlightRow(idx) {
    const listEl = document.getElementById('asset-list');
    listEl.querySelectorAll('.asset-item.active').forEach((n) => n.classList.remove('active'));
    const row = listEl.querySelector(`.asset-item[data-idx="${idx}"]`);
    if (row) {
      row.classList.add('active');
      row.scrollIntoView({ block: 'nearest' });
    }
  }

  _stepSelection(delta) {
    if (this.filteredEntries.length === 0) return;
    const next = (this.currentIndex + delta + this.filteredEntries.length) % this.filteredEntries.length;
    this._selectFilteredIndex(next);
  }

  _selectFilteredIndex(idx) {
    if (idx < 0 || idx >= this.filteredEntries.length) return;
    this.currentIndex = idx;
    this._highlightRow(idx);
    this._renderEntry(this.filteredEntries[idx]);
  }

  _clearActiveVisual() {
    while (this.turntableGroup.children.length > 0) {
      this.turntableGroup.remove(this.turntableGroup.children[0]);
    }
    if (this.activeConverted) {
      this.activeConverted.dispose();
      this.activeConverted = null;
    }
    if (this.activeBuiltHandle) {
      try { this.activeBuiltHandle.dispose?.(); } catch (_err) {}
      this.activeBuiltHandle = null;
    }
  }

  _renderEntry(item) {
    this._clearActiveVisual();
    const { entry, packId, domain } = item;

    let converted = null;
    let buildError = null;
    try {
      if (typeof entry.buildVisual === 'function') {
        this.activeBuiltHandle = entry.buildVisual({ lodLevel: this.currentLod });
        converted = convertHandleToThreeGroup(this.activeBuiltHandle, this.wireframe, this.currentLod);
      } else {
        converted = convertHandleToThreeGroup({ bounds: entry.bounds }, this.wireframe, this.currentLod);
      }
    } catch (err) {
      buildError = err;
      converted = convertHandleToThreeGroup({ bounds: entry.bounds }, this.wireframe, this.currentLod);
    }

    this.activeConverted = converted;
    this.turntableGroup.rotation.y = 0;
    this.turntableGroup.add(converted.group);

    // Auto-center X/Z and place bottom neatly at y = 0, then frame camera to bounding sphere
    const box = new THREE.Box3().setFromObject(converted.group);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    converted.group.position.x -= center.x;
    converted.group.position.z -= center.z;
    if (Number.isFinite(box.min.y)) {
      converted.group.position.y -= box.min.y;
    }

    // Dynamically fit shadow frustum to asset size (eliminates Shadow Acne on small props!)
    const shadowHalf = Math.max(1.5, Math.min(26, radius * 1.6));
    this.sunLight.shadow.camera.left = -shadowHalf;
    this.sunLight.shadow.camera.right = shadowHalf;
    this.sunLight.shadow.camera.top = shadowHalf;
    this.sunLight.shadow.camera.bottom = -shadowHalf;
    this.sunLight.shadow.normalBias = Math.max(0.006, shadowHalf * 0.0022);
    this.sunLight.shadow.camera.updateProjectionMatrix();

    // Position the 1.75m human scale reference neatly to the left-front (clear of bottom-right inspector card)
    if (this.scaleRefGroup) {
      this.scaleRefGroup.visible = this.showScaleRef;
      const offsetX = -Math.max(0.85, size.x * 0.5 + 0.75);
      const offsetZ = Math.max(0.45, size.z * 0.35);
      this.scaleRefGroup.position.set(offsetX, 0, offsetZ);
    }

    const radius = Math.max(0.5, size.length() * 0.5);
    this.target.set(0, Math.max(0.25, size.y * 0.45), 0);
    this.distance = Math.max(1.8, radius * 2.45);
    this.yaw = 0.68;
    this.pitch = 0.34;
    this.defaultView = {
      yaw: this.yaw,
      pitch: this.pitch,
      distance: this.distance,
      target: this.target.clone(),
    };

    // Update inspector panel
    document.getElementById('insp-name').textContent = entry.name || entry.id;
    document.getElementById('insp-sub').textContent = `${entry.nameEn || entry.id} | ${packId}`;
    document.getElementById('insp-lore').textContent = buildError
      ? `构建提示：${buildError.message}`
      : (entry.lore || '（纯结构或数据资产条目）');

    const statsEl = document.getElementById('insp-stats');
    statsEl.innerHTML = `
      <div class="stat-box"><div class="k">顶点数 / 三角面</div><div class="v">${converted.stats.totalVertices.toLocaleString()} / ${converted.stats.totalTriangles.toLocaleString()}</div></div>
      <div class="stat-box"><div class="k">DrawCall / LOD</div><div class="v">${converted.stats.drawCalls} DC | LOD ${this.currentLod}</div></div>
      <div class="stat-box"><div class="k">实测尺寸 (宽×高×深)</div><div class="v">${size.x.toFixed(2)} × ${size.y.toFixed(2)} × ${size.z.toFixed(2)} m</div></div>
      <div class="stat-box"><div class="k">归属域 / 基类</div><div class="v">${DOMAIN_LABELS_ZH[domain] || domain}</div></div>
    `;

    const tagsEl = document.getElementById('insp-tags');
    const tags = [];
    if (converted.isDataOnly) tags.push({ text: '纯数据/配方条目（线框占位）', gold: true });
    if (entry.hybridRenderHints) tags.push({ text: '路线 C 混合渲染兼容', gold: true });
    if (entry.discoveryMeta?.rarityTier !== undefined) tags.push({ text: `建议稀有度 T${entry.discoveryMeta.rarityTier}`, gold: true });
    if (entry.i18nKey) tags.push({ text: '已挂载 i18nKey', gold: false });
    for (const t of (entry.tags || []).slice(0, 8)) {
      tags.push({ text: String(t), gold: false });
    }
    tagsEl.innerHTML = tags
      .map((t) => `<span class="tag ${t.gold ? 'gold' : ''}">${t.text}</span>`)
      .join('');
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    if (this.autoSpin) {
      this.turntableGroup.rotation.y += 0.005;
    }
    const cosP = Math.cos(this.pitch);
    this.camera.position.set(
      this.target.x + Math.sin(this.yaw) * cosP * this.distance,
      this.target.y + Math.sin(this.pitch) * this.distance,
      this.target.z + Math.cos(this.yaw) * cosP * this.distance
    );
    this.camera.lookAt(this.target);
    this.renderer.render(this.scene, this.camera);
  }
}

new AssetMuseumViewer();
