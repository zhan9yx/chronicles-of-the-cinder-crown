/**
 * @file src/dev/combatVfxLabApp.js
 * Real WebGL2 Combat & Spell VFX Showcase Lab (`combat-vfx-lab.html`).
 *
 * Reuses real repository runtime modules (zero fake mock shaders, zero CPU software rasterizer):
 *   - HeroicMiniatureSculptor3D (sculpted hero & enemy rigs)
 *   - WeaponSlashRibbon3D (dual-layer cel-stepped ink + HDR ribbon shader)
 *   - PooledSpellVfxDirector3D (9 spell schools, anisotropic 4-point cross-star hitsparks, hit-flash)
 *   - KinematicActionChoreographer3D
 *   - Three.js ACESFilmicToneMapping + Directional shadows + EffectComposer UnrealBloomPass
 *
 * URL query modes for interactive review & deterministic headless Chrome capture:
 *   ?preset=<id>&t=<seconds>&yaw=<deg>&elev=<deg>&lighting=day|dusk|night
 *   ?grid=all | ?grid=melee | ?grid=spells | ?grid=sheet1 | ?grid=sheet2 | ?grid=sheet3 | ?grid=sheet4
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { HeroicMiniatureSculptor3D } from '../world/HeroicMiniatureSculptor3D.js';
import {
  KinematicActionChoreographer3D,
  NINE_CANONICAL_SPELL_SCHOOLS,
  PooledSpellVfxDirector3D,
  SEVEN_CANONICAL_MELEE_STYLES,
  WeaponSlashRibbon3D,
} from '../engine/KinematicCombatAndSpellVfx3D.js';

export const LAB_MELEE_PRESETS = Object.freeze([
  { id: '1h_sword', label: '单手剑', kind: 'melee', hero: 'paladin', enemy: 'goblin_raider', action: 'lunge_slash', peakT: 0.14, hitT: 0.11, sparkColor: 0x38bdf8, heroX: -0.92, enemyX: 1.48 },
  { id: '2h_greatsword', label: '双手大剑', kind: 'melee', hero: 'fighter', enemy: 'orc_berserker', action: 'heavy_cleave', peakT: 0.16, hitT: 0.12, sparkColor: 0xf59e0b, heroX: -0.98, enemyX: 1.48 },
  { id: '2h_hammer', label: '双手战锤', kind: 'melee', hero: 'barbarian', enemy: 'orc_berserker', action: 'heavy_cleave', peakT: 0.16, hitT: 0.11, sparkColor: 0xf59e0b, heroX: -0.95, enemyX: 1.45 },
  { id: 'polearm', label: '长柄枪戟', kind: 'melee', hero: 'fighter', enemy: 'skeleton_pikeman', action: 'lunge_slash', peakT: 0.14, hitT: 0.10, sparkColor: 0x22d3ee, heroX: -1.35, enemyX: 1.55 },
  { id: 'dual_blades', label: '双持短刃', kind: 'melee', hero: 'rogue', enemy: 'goblin_raider', action: 'lunge_slash', peakT: 0.14, hitT: 0.10, sparkColor: 0xf43f5e, heroX: -0.78, enemyX: 1.05 },
  { id: 'sword_shield_parry', label: '剑盾格挡', kind: 'melee', hero: 'paladin', enemy: 'skeleton_pikeman', action: 'shield_bash', peakT: 0.14, hitT: 0.08, sparkColor: 0xfbbf24, heroX: -0.98, enemyX: 1.38 },
  { id: 'bow', label: '长弓射击', kind: 'melee', hero: 'ranger', enemy: 'goblin_raider', action: 'bow_draw_release', peakT: 0.195, hitT: 0.175, sparkColor: 0x34d399, heroX: -1.45, enemyX: 1.60 },
]);

export const LAB_SPELL_PRESETS = Object.freeze([
  { id: 'fire', label: '烈焰火球', kind: 'spell', spellId: 'fireball', hero: 'wizard', enemy: 'goblin_raider', peakT: 0.36, sparkColor: 0xff7b22 },
  { id: 'frost', label: '寒冰晶簇', kind: 'spell', spellId: 'ice_storm', hero: 'wizard', enemy: 'orc_berserker', peakT: 0.30, sparkColor: 0x38bdf8 },
  { id: 'lightning', label: '连锁闪电', kind: 'spell', spellId: 'chain_lightning', hero: 'wizard', enemy: 'skeleton_pikeman', peakT: 0.18, sparkColor: 0x22d3ee },
  { id: 'water', label: '水流涡涛', kind: 'spell', spellId: 'water_surge', hero: 'wizard', enemy: 'goblin_raider', peakT: 0.32, sparkColor: 0x0ea5e9 },
  { id: 'arcane', label: '奥术光束', kind: 'spell', spellId: 'arcane_beam', hero: 'wizard', enemy: 'skeleton_pikeman', peakT: 0.24, sparkColor: 0xa855f7 },
  { id: 'earth', label: '大地岩裂', kind: 'spell', spellId: 'earth_quake', hero: 'wizard', enemy: 'orc_berserker', peakT: 0.30, sparkColor: 0xea580c },
  { id: 'nature', label: '圣愈结界', kind: 'spell', spellId: 'healing_word', comboBarrier: true, hero: 'ranger', enemy: 'goblin_raider', peakT: 0.30, sparkColor: 0x34d399 },
  { id: 'shadow', label: '暗影裂隙', kind: 'spell', spellId: 'eldritch_blast', hero: 'warlock', enemy: 'skeleton_pikeman', peakT: 0.22, sparkColor: 0xd946ef },
  { id: 'holy', label: '圣光裁决', kind: 'spell', spellId: 'divine_smite', hero: 'paladin', enemy: 'skeleton_pikeman', peakT: 0.24, sparkColor: 0xfbbf24 },
]);

export const ALL_LAB_PRESETS = Object.freeze([...LAB_MELEE_PRESETS, ...LAB_SPELL_PRESETS]);

export const LAB_PROOF_SHEETS = Object.freeze({
  sheet1: Object.freeze({
    cols: 2,
    rows: 2,
    cells: Object.freeze([
      { presetId: 'arcane', label: 'Arcane Overlord Sigil & Helical Beam', t: 0.24, lighting: 'night' },
      { presetId: 'holy', label: 'Holy Cathedral Mandala & Smite Shaft', t: 0.24, lighting: 'dusk' },
      { presetId: 'shadow', label: 'Shadow Fractured Eclipse & Void Rift', t: 0.22, lighting: 'night' },
      { presetId: 'nature', label: 'Sacred Healing Lotus & Hex Barrier', t: 0.30, lighting: 'dusk', comboBarrier: true },
    ]),
  }),
  sheet2: Object.freeze({
    cols: 2,
    rows: 2,
    cells: Object.freeze([
      { presetId: 'fire', label: 'Fireball Detonation (Smoke & Embers)', t: 0.36, lighting: 'night' },
      { presetId: 'frost', label: 'Frost Crystalline Nova (Faceted Ice)', t: 0.30, lighting: 'dusk' },
      { presetId: 'lightning', label: 'Chain Lightning (Multi-Branch Bolts)', t: 0.18, lighting: 'night' },
      { presetId: 'water', label: 'Hydro Surge (Swirling Wave & Foam)', t: 0.32, lighting: 'dusk' },
    ]),
  }),
  sheet3: Object.freeze({
    cols: 4,
    rows: 2,
    cells: Object.freeze([
      { presetId: '1h_sword', label: '1H Sword (Precision Arc)', t: 0.14, lighting: 'dusk' },
      { presetId: '2h_greatsword', label: '2H Greatsword (Dual Cleave)', t: 0.16, lighting: 'dusk' },
      { presetId: '2h_hammer', label: '2H Hammer (Molten Crater)', t: 0.16, lighting: 'dusk' },
      { presetId: 'polearm', label: 'Polearm (Helical Thrust)', t: 0.14, lighting: 'dusk' },
      { presetId: 'dual_blades', label: 'Dual Blades (Twin X-Cross)', t: 0.14, lighting: 'dusk' },
      { presetId: 'sword_shield_parry', label: 'Shield Parry (Hex Buckler)', t: 0.14, lighting: 'dusk' },
      { presetId: 'bow', label: 'Longbow (Fletch Wake)', t: 0.195, lighting: 'dusk' },
      { presetId: 'earth', label: 'Earth Seismic Basalt Spires', t: 0.30, lighting: 'dusk' },
    ]),
  }),
  sheet4: Object.freeze({
    cols: 4,
    rows: 2,
    cells: Object.freeze([
      { presetId: 'fire', label: 'Fireball P1: Chant Sigil & Mana', t: 0.08, lighting: 'night' },
      { presetId: 'fire', label: 'Fireball P2: Flame & Smoke Launch', t: 0.20, lighting: 'night' },
      { presetId: 'fire', label: 'Fireball P3: Detonation & Smoke', t: 0.36, lighting: 'night' },
      { presetId: 'fire', label: 'Fireball P4: Scorch Ring & Embers', t: 0.74, lighting: 'night' },
      { presetId: 'arcane', label: 'Arcane P1: Overlord Sigil Stack', t: 0.08, lighting: 'night' },
      { presetId: 'arcane', label: 'Arcane P2: Helical Beam Delivery', t: 0.24, lighting: 'night' },
      { presetId: 'arcane', label: 'Arcane P3: Impact Flash & Shards', t: 0.38, lighting: 'night' },
      { presetId: 'arcane', label: 'Arcane P4: Fading Seal & Sparkles', t: 0.74, lighting: 'night' },
    ]),
  }),
  sheet5: Object.freeze({
    cols: 3,
    rows: 3,
    cells: Object.freeze([
      { presetId: '1h_sword', label: 'Tier 1: Basic Sword Slash', t: 0.135, lighting: 'dusk', vfxTier: 1 },
      { presetId: 'bow', label: 'Tier 1: Basic Bow Shot', t: 0.195, lighting: 'dusk', vfxTier: 1 },
      { presetId: 'fire', label: 'Tier 1: Apprentice Fire Cantrip', t: 0.21, lighting: 'dusk', spellId: 'fire_cantrip', vfxTier: 1 },
      { presetId: '1h_sword', label: 'Tier 2: Azure Sword Skill', t: 0.14, lighting: 'dusk', vfxTier: 2 },
      { presetId: '2h_greatsword', label: 'Tier 2: Molten Greatsword Cleave', t: 0.16, lighting: 'dusk', vfxTier: 2 },
      { presetId: 'frost', label: 'Tier 2: Frost Lance & Snowflakes', t: 0.24, lighting: 'dusk', spellId: 'ray_of_frost', vfxTier: 2 },
      { presetId: 'arcane', label: 'Tier 3: Overlord Arcane Beam', t: 0.24, lighting: 'night', vfxTier: 3 },
      { presetId: 'fire', label: 'Tier 3: Teardown Fireball & Ash', t: 0.36, lighting: 'night', vfxTier: 3 },
      { presetId: 'holy', label: 'Tier 3: Holy Cathedral Judgment', t: 0.24, lighting: 'dusk', vfxTier: 3 },
    ]),
  }),
  sheet6: Object.freeze({
    cols: 3,
    rows: 2,
    cells: Object.freeze([
      { presetId: 'nature', label: 'Spider Silk-Shot (Strand Jet)', t: 0.18, lighting: 'night', spellId: 'spider_silk_shot', comboBarrier: false, vfxTier: 2 },
      { presetId: 'nature', label: 'Spider Web Snare (Radial Web)', t: 0.28, lighting: 'night', spellId: 'web_snare', comboBarrier: false, vfxTier: 2 },
      { presetId: 'shadow', label: 'Venom Sting & Poison Cloud', t: 0.30, lighting: 'night', spellId: 'poison_cloud', comboSting: true, vfxTier: 2 },
      { presetId: 'fire', label: 'Fire Embers & Dark Ash Swarm', t: 0.46, lighting: 'night', vfxTier: 3, swarmShowcase: 'fire' },
      { presetId: 'frost', label: 'Frost Snowflakes & Hydro Spray', t: 0.30, lighting: 'dusk', vfxTier: 2, swarmShowcase: 'frost_hydro' },
      { presetId: 'lightning', label: 'Lightning Sparks & Holy Motes', t: 0.20, lighting: 'night', vfxTier: 3, swarmShowcase: 'lightning_holy' },
    ]),
  }),
});

const LIGHTING_PRESETS = Object.freeze({
  day: {
    bg: 0x6f9ec4,
    fog: 0x9ec0db,
    fogDensity: 0.020,
    sunColor: 0xfff5e0,
    sunIntensity: 2.35,
    sunPos: new THREE.Vector3(7.5, 11.5, 6.2),
    hemiSky: 0x9fd0ff,
    hemiGround: 0x574c3d,
    hemiIntensity: 0.95,
    rimColor: 0x7dd3fc,
    rimIntensity: 0.45,
    exposure: 0.94,
  },
  dusk: {
    bg: 0x262035,
    fog: 0x3b2c44,
    fogDensity: 0.022,
    sunColor: 0xffb878,
    sunIntensity: 1.95,
    sunPos: new THREE.Vector3(9.5, 5.2, 4.5),
    hemiSky: 0xd89684,
    hemiGround: 0x241d29,
    hemiIntensity: 0.80,
    rimColor: 0xfbbf24,
    rimIntensity: 0.55,
    exposure: 0.92,
  },
  night: {
    bg: 0x0b1420,
    fog: 0x101c2c,
    fogDensity: 0.028,
    sunColor: 0x9cc7ff,
    sunIntensity: 1.15,
    sunPos: new THREE.Vector3(-6.0, 9.5, 5.5),
    hemiSky: 0x28476e,
    hemiGround: 0x12151e,
    hemiIntensity: 0.68,
    rimColor: 0x64dfdf,
    rimIntensity: 0.52,
    exposure: 0.96,
  },
});

const HERO_POS = new THREE.Vector3(-1.35, 0, 0.0);
const ENEMY_POS = new THREE.Vector3(1.55, 0, 0.0);
const FIXED_DT = 1 / 60;

function findPreset(id) {
  const key = String(id || '1h_sword').toLowerCase().trim();
  return ALL_LAB_PRESETS.find((p) => p.id === key || p.spellId === key) || LAB_MELEE_PRESETS[0];
}

function buildStylizedCourtyardStage() {
  const stage = new THREE.Group();
  stage.name = 'vfx_lab_courtyard';

  // Checker-tiled carved stone courtyard plinth matching stylized micro-voxel proportions
  const plinthGeo = new THREE.BoxGeometry(10.8, 0.42, 7.6);
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x555e66, roughness: 0.86, metalness: 0.05 });
  const plinth = new THREE.Mesh(plinthGeo, plinthMat);
  plinth.position.y = -0.21;
  plinth.receiveShadow = true;
  stage.add(plinth);

  const tileGeo = new THREE.BoxGeometry(1.16, 0.04, 1.16);
  const tileMatA = new THREE.MeshStandardMaterial({ color: 0x6c7782, roughness: 0.66, metalness: 0.08 });
  const tileMatB = new THREE.MeshStandardMaterial({ color: 0x545f69, roughness: 0.70, metalness: 0.06 });
  const tileMossMat = new THREE.MeshStandardMaterial({ color: 0x4e6c4b, roughness: 0.84, metalness: 0.02 });
  for (let gx = -4; gx <= 4; gx++) {
    for (let gz = -2; gz <= 2; gz++) {
      const mat = Math.abs(gx) === 4 && Math.abs(gz) === 2
        ? tileMossMat
        : (gx + gz) % 2 === 0 ? tileMatA : tileMatB;
      const tile = new THREE.Mesh(tileGeo, mat);
      tile.position.set(gx * 1.18, 0.0, gz * 1.18);
      tile.receiveShadow = true;
      stage.add(tile);
    }
  }

  // Stylized ruin pillars for spatial scale & bloom/daylight readability
  const pillarBaseGeo = new THREE.BoxGeometry(0.92, 0.28, 0.92);
  const pillarShaftGeo = new THREE.BoxGeometry(0.64, 1.0, 0.64);
  const pillarCapGeo = new THREE.BoxGeometry(0.84, 0.22, 0.84);
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x8d959b, roughness: 0.85, metalness: 0.05 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0xaab1b6, roughness: 0.80, metalness: 0.06 });

  const pillarCoords = [
    [-4.6, -2.9, 2.8],
    [-2.0, -3.1, 1.9],
    [2.1, -3.1, 2.4],
    [4.6, -2.9, 3.2],
  ];
  for (const [px, pz, h] of pillarCoords) {
    const base = new THREE.Mesh(pillarBaseGeo, stoneMat);
    base.position.set(px, 0.14, pz);
    base.castShadow = true;
    base.receiveShadow = true;
    stage.add(base);

    const shaft = new THREE.Mesh(pillarShaftGeo, stoneMat);
    shaft.scale.y = h;
    shaft.position.set(px, 0.28 + h * 0.5, pz);
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    stage.add(shaft);

    const cap = new THREE.Mesh(pillarCapGeo, capMat);
    cap.position.set(px, 0.28 + h + 0.11, pz);
    cap.castShadow = true;
    cap.receiveShadow = true;
    stage.add(cap);
  }

  // Subtle brass battle line inset
  const ringGeo = new THREE.RingGeometry(0.62, 0.68, 32);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshStandardMaterial({ color: 0x9c8252, roughness: 0.62, metalness: 0.35 });
  for (const x of [HERO_POS.x, ENEMY_POS.x]) {
    const mark = new THREE.Mesh(ringGeo, ringMat);
    mark.position.set(x, 0.025, 0);
    stage.add(mark);
  }

  return stage;
}

class CombatVfxLabController {
  constructor() {
    this.host = document.getElementById('cvl-canvas-host');
    this.gridOverlay = document.getElementById('cvl-grid-overlay');
    this.params = new URLSearchParams(window.location.search);
    this.gridMode = (this.params.get('grid') || '').toLowerCase();
    this.isHeadlessCapture = Boolean(this.gridMode || this.params.has('preset') || this.params.has('t'));
    if (this.isHeadlessCapture) {
      document.body.classList.add('is-headless-capture');
    }

    this.activePreset = findPreset(this.params.get('preset') || '1h_sword');
    this.lightingKey = LIGHTING_PRESETS[this.params.get('lighting')] ? this.params.get('lighting') : 'dusk';
    this.paused = this.params.has('t') || Boolean(this.gridMode);
    this.timeScale = 1.0;
    this.simElapsed = 0;
    this.hitTriggered = false;
    this.heroGroup = null;
    this.enemyGroup = null;
    this._heroKey = '';
    this._enemyKey = '';

    this._initRenderer();
    this._initScene();
    this._initPostprocessing();
    this._initActorsAndVfx();
    this._applyLighting(this.lightingKey);
    this._applyCameraFromParams();
    this._buildUi();
    this._bindEvents();

    if (
      this.gridMode === 'all' ||
      this.gridMode === 'melee' ||
      this.gridMode === 'spells' ||
      Boolean(LAB_PROOF_SHEETS[this.gridMode])
    ) {
      this._renderGridMode(this.gridMode);
      window.__COMBAT_VFX_LAB_READY__ = true;
      window.__COMBAT_VFX_LAB_INFO__ = {
        mode: `grid:${this.gridMode}`,
        meleeStyles: SEVEN_CANONICAL_MELEE_STYLES,
        spellSchools: NINE_CANONICAL_SPELL_SCHOOLS,
        proofSheets: Object.keys(LAB_PROOF_SHEETS),
      };
      return;
    }

    const targetT = this.params.has('t') ? Math.max(0, Number(this.params.get('t')) || 0) : null;
    this.playPreset(this.activePreset, targetT);
    this._renderFrame();
    if (targetT !== null) {
      window.__COMBAT_VFX_LAB_READY__ = true;
      window.__COMBAT_VFX_LAB_INFO__ = {
        mode: 'preset',
        preset: this.activePreset.id,
        t: targetT,
        diagnostics: this.spellDirector.getActiveVfxDiagnostics(),
      };
    } else {
      window.__COMBAT_VFX_LAB_READY__ = true;
    }

    this._lastWallMs = performance.now();
    this._raf = requestAnimationFrame((now) => this._tick(now));
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.host.appendChild(this.renderer.domElement);
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x2c243a);
    this.scene.fog = new THREE.FogExp2(0x4c3648, 0.026);

    this.camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 80);
    this.camera.position.set(0.85, 3.35, 5.15);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.target.set(0.10, 0.92, 0.0);
    this.controls.minDistance = 2.4;
    this.controls.maxDistance = 16.0;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.update();

    this.hemiLight = new THREE.HemisphereLight(0xd89684, 0x241d29, 0.80);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffb878, 1.95);
    this.sunLight.position.set(9.5, 5.2, 4.5);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 1;
    this.sunLight.shadow.camera.far = 32;
    this.sunLight.shadow.camera.left = -8;
    this.sunLight.shadow.camera.right = 8;
    this.sunLight.shadow.camera.top = 8;
    this.sunLight.shadow.camera.bottom = -8;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);

    this.rimLight = new THREE.DirectionalLight(0xfbbf24, 0.55);
    this.rimLight.position.set(-5.5, 4.0, -5.0);
    this.scene.add(this.rimLight);

    this.stageGroup = buildStylizedCourtyardStage();
    this.scene.add(this.stageGroup);
  }

  _initPostprocessing() {
    this.composer = null;
    try {
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        0.22,
        0.30,
        1.12
      );
      this.composer.addPass(this.bloomPass);
      this.composer.addPass(new OutputPass());
    } catch {
      this.composer = null;
    }
  }

  _initActorsAndVfx() {
    this.actorsRoot = new THREE.Group();
    this.actorsRoot.name = 'vfx_lab_actors';
    this.scene.add(this.actorsRoot);

    this.vfxRoot = new THREE.Group();
    this.vfxRoot.name = 'vfx_lab_effects';
    this.scene.add(this.vfxRoot);

    this.slashRibbons = new WeaponSlashRibbon3D(this.vfxRoot, { poolSize: 20 });
    this.spellDirector = new PooledSpellVfxDirector3D(this.scene, this.vfxRoot, {
      slashRibbons: this.slashRibbons,
      maxLights: 8,
    });
    this.slashRibbons.particleEmitter = this.spellDirector.fineParticles;
    this.choreographer = new KinematicActionChoreographer3D(this.vfxRoot, {
      slashRibbons: this.slashRibbons,
      spellDirector: this.spellDirector,
    });
  }

  _cloneActorMaterials(group) {
    const cloned = new Map();
    group.traverse((n) => {
      if (!n.isMesh) return;
      n.castShadow = true;
      n.receiveShadow = true;
      if (Array.isArray(n.material)) {
        n.material = n.material.map((m) => {
          if (!m || typeof m.clone !== 'function') return m;
          if (!cloned.has(m)) cloned.set(m, m.clone());
          return cloned.get(m);
        });
      } else if (n.material && typeof n.material.clone === 'function') {
        if (!cloned.has(n.material)) cloned.set(n.material, n.material.clone());
        n.material = cloned.get(n.material);
      }
    });
  }

  _ensureActorsForPreset(preset) {
    const heroX = preset.heroX ?? HERO_POS.x;
    const enemyX = preset.enemyX ?? ENEMY_POS.x;
    if (this._heroKey !== preset.hero) {
      if (this.heroGroup) this.actorsRoot.remove(this.heroGroup);
      this.heroGroup = HeroicMiniatureSculptor3D.buildCharacter(preset.hero);
      this._cloneActorMaterials(this.heroGroup);
      this.actorsRoot.add(this.heroGroup);
      this._heroKey = preset.hero;
    }
    this.heroGroup.position.set(heroX, 0, HERO_POS.z);
    this.heroGroup.rotation.set(0, Math.PI * 0.5, 0);

    if (this._enemyKey !== preset.enemy) {
      if (this.enemyGroup) this.actorsRoot.remove(this.enemyGroup);
      this.enemyGroup = HeroicMiniatureSculptor3D.buildCharacter(preset.enemy);
      this._cloneActorMaterials(this.enemyGroup);
      this.actorsRoot.add(this.enemyGroup);
      this._enemyKey = preset.enemy;
    }
    this.enemyGroup.position.set(enemyX, 0, ENEMY_POS.z);
    this.enemyGroup.rotation.set(0, -Math.PI * 0.5, 0);
  }

  _applyLighting(key) {
    const p = LIGHTING_PRESETS[key] || LIGHTING_PRESETS.dusk;
    this.lightingKey = LIGHTING_PRESETS[key] ? key : 'dusk';
    this.scene.background.setHex(p.bg);
    this.scene.fog.color.setHex(p.fog);
    this.scene.fog.density = p.fogDensity;
    this.sunLight.color.setHex(p.sunColor);
    this.sunLight.intensity = p.sunIntensity;
    this.sunLight.position.copy(p.sunPos);
    this.hemiLight.color.setHex(p.hemiSky);
    this.hemiLight.groundColor.setHex(p.hemiGround);
    this.hemiLight.intensity = p.hemiIntensity;
    this.rimLight.color.setHex(p.rimColor);
    this.rimLight.intensity = p.rimIntensity;
    this.renderer.toneMappingExposure = p.exposure;
    document.querySelectorAll('[data-lighting]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-lighting') === this.lightingKey ? 'true' : 'false');
    });
  }

  _applyCameraFromParams() {
    const yawDeg = Number(this.params.get('yaw'));
    const elevDeg = Number(this.params.get('elev'));
    if (Number.isFinite(yawDeg) || Number.isFinite(elevDeg)) {
      const yaw = THREE.MathUtils.degToRad(Number.isFinite(yawDeg) ? yawDeg : 10);
      const elev = THREE.MathUtils.degToRad(THREE.MathUtils.clamp(Number.isFinite(elevDeg) ? elevDeg : 32, 4, 70));
      const dist = 6.1;
      const target = new THREE.Vector3(0.10, 0.92, 0);
      this.camera.position.set(
        target.x + Math.sin(yaw) * Math.cos(elev) * dist,
        target.y + Math.sin(elev) * dist,
        target.z + Math.cos(yaw) * Math.cos(elev) * dist
      );
      this.controls.target.copy(target);
      this.controls.update();
    }
  }

  playPreset(preset, seekTimeSec = null) {
    this.activePreset = preset;
    this.simElapsed = 0;
    this.hitTriggered = false;
    this.choreographer.clearAll();
    this.slashRibbons.clearAll();
    this.spellDirector.clearAll();
    this._ensureActorsForPreset(preset);

    const heroPos = this.heroGroup.position;
    const enemyPos = this.enemyGroup.position;
    const origin = new THREE.Vector3(heroPos.x + 0.55, 1.05, heroPos.z);
    const target = new THREE.Vector3(enemyPos.x - 0.12, 1.02, enemyPos.z);
    const yaw = Math.atan2(target.x - heroPos.x, target.z - heroPos.z);

    if (preset.kind === 'melee') {
      const vfxTier = preset.vfxTier;
      if (preset.id === 'bow') {
        this.choreographer.playAction(this.heroGroup, 'bow_draw_release', {
          targetPos: enemyPos,
          targetGroup: this.enemyGroup,
          suppressDefaultArrow: true,
        });
        this.spellDirector.spawnSpellVfx('arrow', origin, target, undefined, {
          flightTime: 0.24,
          vfxTier,
        });
      } else if (preset.id === 'polearm') {
        this.choreographer.playAction(this.heroGroup, preset.action, {
          targetPos: enemyPos,
          targetGroup: this.enemyGroup,
          suppressDefaultSlash: true,
        });
        this.spellDirector.spawnPolearmThrust(
          new THREE.Vector3(heroPos.x + 0.42, 1.04, heroPos.z + 0.04),
          new THREE.Vector3(enemyPos.x - 0.08, 1.04, enemyPos.z + 0.04),
          { scale: 1.08, duration: 0.44, vfxTier }
        );
      } else if (preset.id === 'sword_shield_parry') {
        this.choreographer.playAction(this.heroGroup, preset.action, {
          targetPos: enemyPos,
          targetGroup: this.enemyGroup,
          suppressDefaultSlash: true,
        });
        this.spellDirector.spawnParryBuckler(
          new THREE.Vector3(heroPos.x + 1.18, 1.06, heroPos.z + 0.10),
          { faceYaw: 0.62, radius: 0.90, duration: 0.46, vfxTier }
        );
      } else if (preset.id === 'dual_blades') {
        this.choreographer.playAction(this.heroGroup, preset.action, {
          targetPos: enemyPos,
          targetGroup: this.enemyGroup,
          suppressDefaultSlash: true,
        });
        this.slashRibbons.spawnSlash(this.heroGroup, 'dual_blades', {
          yaw,
          heightOffset: 1.02,
          dualCross: true,
          crossMode: 'x_cross',
          crossCenter: new THREE.Vector3(enemyPos.x - 0.16, 1.02, 0.06),
          radius: 1.56,
          width: 0.44,
          arcSpan: THREE.MathUtils.degToRad(84),
          roll: 0.663,
          secondaryRoll: Math.PI - 0.663,
          secondaryDelay: 0.015,
          vfxTier,
        });
      } else if (preset.id === '2h_hammer') {
        this.choreographer.playAction(this.heroGroup, preset.action, {
          targetPos: enemyPos,
          targetGroup: this.enemyGroup,
          suppressDefaultSlash: true,
        });
        this.slashRibbons.spawnSlash(this.heroGroup, '2h_hammer', {
          yaw,
          heightOffset: 0.90,
          roll: Math.PI * 0.41,
          pitch: 0.18,
          radius: 1.76,
          width: 1.08,
          vfxTier,
        });
        this.spellDirector.spawnHammerCrater(
          { x: enemyPos.x - 0.14, y: 0.02, z: enemyPos.z },
          { radius: 1.46, chunkCount: 18, duration: 0.68, vfxTier }
        );
      } else if (preset.id === '2h_greatsword') {
        this.choreographer.playAction(this.heroGroup, preset.action, {
          targetPos: enemyPos,
          targetGroup: this.enemyGroup,
          suppressDefaultSlash: true,
        });
        this.slashRibbons.spawnSlash(this.heroGroup, '2h_greatsword', {
          yaw,
          heightOffset: 1.00,
          roll: 0.36,
          pitch: 0.10,
          radius: 2.30,
          width: 1.48,
          doubleBand: true,
          vfxTier,
        });
      } else {
        this.choreographer.playAction(this.heroGroup, preset.action, {
          targetPos: enemyPos,
          targetGroup: this.enemyGroup,
          suppressDefaultSlash: true,
        });
        this.slashRibbons.spawnSlash(this.heroGroup, vfxTier === 1 ? 'basic_sword' : '1h_sword', {
          yaw,
          heightOffset: 1.04,
          roll: 0.44,
          pitch: 0.08,
          radius: vfxTier === 1 ? 1.98 : 2.16,
          width: vfxTier === 1 ? 0.48 : 1.08,
          vfxTier,
        });
      }
    } else {
      const vfxTier = preset.vfxTier;
      const isBioSkill =
        preset.spellId === 'spider_silk_shot' ||
        preset.spellId === 'web_snare' ||
        preset.spellId === 'poison_cloud' ||
        preset.spellId === 'venom_sting';
      if (!isBioSkill && (preset.id === 'arcane' || preset.id === 'holy' || preset.id === 'fire' || preset.id === 'nature')) {
        this.choreographer.playAction(this.heroGroup, 'arcane_chant_cast', {
          targetPos: enemyPos,
          suppressChantCircle: true,
        });
      }
      if (preset.comboBarrier) {
        this.spellDirector.spawnHexBarrier(new THREE.Vector3(heroPos.x, 0.92, heroPos.z), {
          floorY: 0.02,
          radius: 1.24,
          duration: 0.96,
          primaryHex: 0x10b981,
          secondaryHex: 0x38bdf8,
          rimHex: 0xfef08a,
        });
        this.spellDirector.spawnSpellVfx('healing_word', origin, target, () => {
          this.spellDirector.triggerHitFlash(this.enemyGroup, {
            colorHex: preset.sparkColor,
            duration: 0.14,
            intensity: 0.28,
          });
        }, { casterPos: heroPos, vfxTier });
      } else {
        this.spellDirector.spawnSpellVfx(preset.spellId, origin, target, () => {
          this.spellDirector.triggerHitFlash(this.enemyGroup, {
            colorHex: preset.sparkColor,
            duration: 0.14,
            intensity: vfxTier === 1 ? 0.14 : 0.30,
          });
          if (preset.swarmShowcase === 'fire') {
            this.spellDirector.spawnElementalParticleSwarm('fire', target, {
              vfxTier: 3,
              densityMul: 1.35,
              radius: 1.55,
              floorY: 0.04,
            });
          } else if (preset.swarmShowcase === 'frost_hydro') {
            this.spellDirector.spawnElementalParticleSwarm('frost', target, {
              vfxTier: 3,
              densityMul: 1.25,
              radius: 1.48,
              floorY: 0.04,
            });
            this.spellDirector.spawnElementalParticleSwarm('water', new THREE.Vector3(heroPos.x + 0.85, 0.95, heroPos.z), {
              vfxTier: 2,
              densityMul: 1.15,
              radius: 1.10,
              floorY: 0.04,
            });
          } else if (preset.swarmShowcase === 'lightning_holy') {
            this.spellDirector.spawnElementalParticleSwarm('lightning', target, {
              vfxTier: 3,
              densityMul: 1.25,
              radius: 1.25,
              floorY: 0.04,
            });
            this.spellDirector.spawnElementalParticleSwarm('holy', new THREE.Vector3(heroPos.x + 0.15, 0.95, heroPos.z), {
              vfxTier: 3,
              densityMul: 1.30,
              radius: 1.30,
              floorY: 0.04,
            });
          }
        }, { casterPos: heroPos, vfxTier, comboSting: Boolean(preset.comboSting) });
      }
    }

    this._syncPresetButtonStates();

    if (typeof seekTimeSec === 'number' && seekTimeSec > 0) {
      const steps = Math.max(1, Math.round(seekTimeSec / FIXED_DT));
      for (let i = 0; i < steps; i++) {
        this._stepSimulation(FIXED_DT);
      }
    }
  }

  _stepSimulation(dt) {
    this.simElapsed += dt;
    this.choreographer.update(dt);
    this.slashRibbons.update(dt);
    this.spellDirector.update(dt);

    if (
      !this.hitTriggered &&
      this.activePreset.kind === 'melee' &&
      this.simElapsed >= (this.activePreset.hitT ?? 0.10)
    ) {
      this.hitTriggered = true;
      const heroPos = this.heroGroup.position;
      const enemyPos = this.enemyGroup.position;
      const id = this.activePreset.id;

      if (id === 'sword_shield_parry') {
        // spawnParryBuckler already drives the crisp golden 4-point cross-star + deflection sparks
        this.spellDirector.triggerHitFlash(this.heroGroup, {
          colorHex: 0xfef08a,
          duration: 0.14,
          intensity: 0.14,
        });
        return;
      }

      const hitX = id === 'bow'
        ? THREE.MathUtils.lerp(heroPos.x + 0.55, enemyPos.x - 0.12, 0.85)
        : enemyPos.x - 0.16;
      const hitPos = new THREE.Vector3(hitX, 1.04, enemyPos.z + 0.04);
      const sparkScale =
        id === '2h_hammer' ? 0.48
          : id === '2h_greatsword' ? 0.46
            : id === 'dual_blades' ? 0.34
              : 0.40;
      const debrisCount =
        id === '2h_hammer' ? 10
          : id === '2h_greatsword' ? 18
            : 14;
      const primaryHex =
        id === 'bow' ? 0xecfdf5
          : id === 'dual_blades' ? 0xfff1f2
            : 0xf8fafc;
      const isTier1 = this.activePreset.vfxTier === 1;
      this.spellDirector.spawnHitspark(hitPos, {
        primaryHex: isTier1 ? 0xf8fafc : primaryHex,
        secondaryHex: isTier1 ? 0xcbd5e1 : this.activePreset.sparkColor,
        scale: sparkScale,
        debrisCount,
        dustKickup: !isTier1 && id === '2h_greatsword',
        vfxTier: this.activePreset.vfxTier,
      });
      this.spellDirector.triggerHitFlash(this.enemyGroup, {
        colorHex: isTier1 ? 0xe2e8f0 : this.activePreset.sparkColor,
        duration: isTier1 ? 0.10 : 0.14,
        intensity: isTier1 ? 0.12 : 0.24,
      });
    }
  }

  _renderFrame() {
    if (this.composer && !this.gridMode) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  _renderGridMode(mode) {
    const proofSheet = LAB_PROOF_SHEETS[mode] || null;
    const explicitLighting = this.params.has('lighting');
    const savedLighting = this.lightingKey;

    const cells = proofSheet
      ? proofSheet.cells.map((c) => {
          const base = findPreset(c.presetId);
          const merged = { ...base };
          if (c.comboBarrier !== undefined) merged.comboBarrier = c.comboBarrier;
          if (c.spellId !== undefined) merged.spellId = c.spellId;
          if (c.vfxTier !== undefined) merged.vfxTier = c.vfxTier;
          if (c.comboSting !== undefined) merged.comboSting = c.comboSting;
          if (c.swarmShowcase !== undefined) merged.swarmShowcase = c.swarmShowcase;
          return {
            preset: merged,
            label: c.label,
            seekT: c.t ?? base.peakT,
            lighting: c.lighting || null,
          };
        })
      : (mode === 'melee'
          ? LAB_MELEE_PRESETS
          : mode === 'spells'
            ? LAB_SPELL_PRESETS
            : ALL_LAB_PRESETS
        ).map((p) => ({
          preset: p,
          label: p.label,
          seekT: p.peakT,
          lighting: null,
        }));

    const cols = proofSheet ? proofSheet.cols : mode === 'spells' ? 3 : 4;
    const rows = proofSheet ? proofSheet.rows : Math.ceil(cells.length / cols);

    const width = window.innerWidth;
    const height = window.innerHeight;
    this.renderer.setSize(width, height);
    this.renderer.setScissorTest(true);
    this.renderer.setClearColor(0x09101a, 1);
    this.renderer.clear();

    this.gridOverlay.innerHTML = '';
    this.gridOverlay.hidden = false;
    this.gridOverlay.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    this.gridOverlay.style.gridTemplateRows = `repeat(${rows}, 1fr)`;

    const cellW = Math.floor(width / cols);
    const cellH = Math.floor(height / rows);

    const oldAspect = this.camera.aspect;
    this.camera.aspect = cellW / Math.max(1, cellH);
    this.camera.position.set(0.62, 3.15, 5.25);
    this.camera.lookAt(0.10, 0.94, 0.0);
    this.camera.updateProjectionMatrix();

    for (let idx = 0; idx < cells.length; idx++) {
      const entry = cells[idx];
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const vx = col * cellW;
      const vy = height - (row + 1) * cellH;

      if (!explicitLighting && entry.lighting && LIGHTING_PRESETS[entry.lighting]) {
        this._applyLighting(entry.lighting);
      }

      this.playPreset(entry.preset, entry.seekT);
      this.renderer.setViewport(vx, vy, cellW, cellH);
      this.renderer.setScissor(vx, vy, cellW, cellH);
      this.renderer.render(this.scene, this.camera);

      const cell = document.createElement('div');
      cell.className = 'cvl-grid-cell';
      const badge = document.createElement('span');
      badge.className = 'cvl-grid-badge';
      badge.textContent = entry.label;
      cell.appendChild(badge);
      this.gridOverlay.appendChild(cell);
    }

    if (!explicitLighting) {
      this._applyLighting(savedLighting);
    }

    this.renderer.setScissorTest(false);
    this.renderer.setViewport(0, 0, width, height);
    this.camera.aspect = oldAspect;
    this.camera.updateProjectionMatrix();
  }

  _tick(nowMs) {
    const rawDt = Math.min(0.05, Math.max(0.001, (nowMs - this._lastWallMs) / 1000));
    this._lastWallMs = nowMs;
    if (!this.paused) {
      this._stepSimulation(rawDt * this.timeScale);
    }
    this.controls.update();
    this._renderFrame();
    this._raf = requestAnimationFrame((t) => this._tick(t));
  }

  _buildUi() {
    const meleeRow = document.getElementById('cvl-melee-row');
    const spellRow = document.getElementById('cvl-spell-row');

    const makeBtn = (preset) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cvl-btn';
      btn.dataset.preset = preset.id;
      btn.textContent = preset.label;
      btn.addEventListener('click', () => {
        if (this.gridMode) {
          this.gridMode = '';
          this.gridOverlay.hidden = true;
          this.renderer.setScissorTest(false);
          this.renderer.setViewport(0, 0, window.innerWidth, window.innerHeight);
          this.camera.aspect = window.innerWidth / window.innerHeight;
          this.camera.updateProjectionMatrix();
          document.getElementById('cvl-btn-grid')?.setAttribute('aria-pressed', 'false');
        }
        this.paused = false;
        document.getElementById('cvl-btn-pause')?.setAttribute('aria-pressed', 'false');
        this.playPreset(preset);
      });
      return btn;
    };

    for (const p of LAB_MELEE_PRESETS) meleeRow.appendChild(makeBtn(p));
    for (const p of LAB_SPELL_PRESETS) spellRow.appendChild(makeBtn(p));
    this._syncPresetButtonStates();
  }

  _syncPresetButtonStates() {
    document.querySelectorAll('[data-preset]').forEach((btn) => {
      const active = btn.getAttribute('data-preset') === this.activePreset.id;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  _bindEvents() {
    document.getElementById('cvl-btn-replay')?.addEventListener('click', () => {
      this.playPreset(this.activePreset);
    });
    document.getElementById('cvl-btn-pause')?.addEventListener('click', (e) => {
      this.paused = !this.paused;
      e.currentTarget.setAttribute('aria-pressed', this.paused ? 'true' : 'false');
    });
    document.getElementById('cvl-btn-step')?.addEventListener('click', () => {
      this.paused = true;
      document.getElementById('cvl-btn-pause')?.setAttribute('aria-pressed', 'true');
      this._stepSimulation(FIXED_DT);
      this._renderFrame();
    });
    document.getElementById('cvl-btn-slow')?.addEventListener('click', (e) => {
      const slow = this.timeScale < 0.5;
      this.timeScale = slow ? 1.0 : 0.2;
      e.currentTarget.setAttribute('aria-pressed', slow ? 'false' : 'true');
    });
    document.querySelectorAll('[data-lighting]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this._applyLighting(btn.getAttribute('data-lighting'));
        if (this.gridMode) this._renderGridMode(this.gridMode);
      });
    });
    document.getElementById('cvl-btn-grid')?.addEventListener('click', (e) => {
      const enable = !this.gridMode;
      this.gridMode = enable ? 'all' : '';
      e.currentTarget.setAttribute('aria-pressed', enable ? 'true' : 'false');
      if (enable) {
        this.paused = true;
        this._renderGridMode('all');
      } else {
        this.gridOverlay.hidden = true;
        this.paused = false;
        this.playPreset(this.activePreset);
      }
    });
    window.addEventListener('resize', () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.renderer.setSize(w, h);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      if (this.composer) {
        this.composer.setSize(w, h);
      }
      if (this.gridMode) {
        this._renderGridMode(this.gridMode);
      }
    });
  }
}

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  try {
    new CombatVfxLabController();
  } catch (err) {
    const fatal = document.getElementById('cvl-fatal');
    const msg = document.getElementById('cvl-fatal-msg');
    if (msg) msg.textContent = String(err?.message || err);
    if (fatal) fatal.hidden = false;
    console.error('CombatVfxLab init error:', err);
  }
}
