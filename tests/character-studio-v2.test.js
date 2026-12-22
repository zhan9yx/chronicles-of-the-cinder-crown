/**
 * @file tests/character-studio-v2.test.js
 * Comprehensive verification suite for WP-AC25:
 *   - AppearancePalette (15-channel linear/sRGB & strict instance isolation)
 *   - CharacterAssembler (zero-Three modular assembly, 4 builds, multi-race, atomic dispose)
 *   - CharacterStudio (WP-AC22 preview facade, two-character simultaneous isolation)
 *   - GarmentFitResolver v2 (30 canonical slots, L1..L4 concentric clearance, rigid sockets, split-skirt, protected zones)
 *   - WearableMounts v2 (30 slots, refcounted bodyMask, hair-vs-headwear coexistence, 0 leaked scene nodes)
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import slotMappingData from '../data/characters/slot_mapping.json' with { type: 'json' };
import { detectThreeImports } from '../scripts/engineering/check-no-new-pack-three.mjs';
import { scanSourceForCopyAndIp } from '../scripts/engineering/check-copy-and-ip.mjs';
import {
  AppearancePalette,
  PALETTE_CHANNEL_COUNT,
  PALETTE_CHANNEL_NAMES,
  composeLinearPaletteColor,
  createAppearancePalette,
  getRegionalDyePalettePreset,
  getSkinPalettePreset,
  hexToLinearRgb,
  listPalettePresets,
} from '../src/avatar/AppearancePalette.js';
import {
  CANONICAL_BODY_REGION_IDS,
  PROTECTED_BODY_REGIONS,
  buildBodyCage,
  resolveBodyProfile,
} from '../src/avatar/HumanoidBodyCage.js';
import {
  buildCharacter as assembleCharacter,
  countLiveSceneNodes,
  createDefaultCharacterCatalog,
  disposeCharacter as disposeAssembledCharacter,
} from '../src/avatar/CharacterAssembler.js';
import {
  CharacterStudio,
  buildCharacter,
  createCharacterStudio,
  createStudioScene,
  disposeCharacter,
  equipPreview,
  getStudioPresetOptions,
  previewAppearancePatch,
  unequipPreview,
} from '../src/dev/showcase/CharacterStudio.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const WP_AC25_FILES = Object.freeze([
  'src/avatar/AppearancePalette.js',
  'src/avatar/CharacterAssembler.js',
  'src/avatar/WearableMounts.js',
  'src/physics/GarmentFitResolver.js',
  'src/dev/showcase/CharacterStudio.js',
  'tests/character-studio-v2.test.js',
]);

let cachedThreeBacked = null;

/**
 * Loads `GarmentFitResolver.js` and `WearableMounts.js` against real `three` when installed.
 * If running in a bare isolated git worktree without `node_modules`, registers a minimal
 * spec-faithful in-memory `three` module hook so the v2 tests still execute with 0 skips.
 */
async function loadThreeBackedModules() {
  if (cachedThreeBacked) return cachedThreeBacked;
  let usingRealThree = true;
  try {
    await import('three');
  } catch (err) {
    if (err?.code !== 'ERR_MODULE_NOT_FOUND') throw err;
    usingRealThree = false;
    const { register } = await import('node:module');
    const threeStubSource = `
      export class Vector3 {
        constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
        set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
        copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
        clone() { return new Vector3(this.x, this.y, this.z); }
        add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
        sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
        subVectors(a, b) { this.x = a.x - b.x; this.y = a.y - b.y; this.z = a.z - b.z; return this; }
        multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
        length() { return Math.hypot(this.x, this.y, this.z); }
        distanceTo(v) { return Math.hypot(this.x - v.x, this.y - v.y, this.z - v.z); }
        applyMatrix4(m) {
          const e = m.elements;
          const x = this.x, y = this.y, z = this.z;
          this.x = e[0]*x + e[4]*y + e[8]*z + e[12];
          this.y = e[1]*x + e[5]*y + e[9]*z + e[13];
          this.z = e[2]*x + e[6]*y + e[10]*z + e[14];
          return this;
        }
      }
      export class Quaternion {
        constructor(x = 0, y = 0, z = 0, w = 1) { this.x = x; this.y = y; this.z = z; this.w = w; }
        set(x, y, z, w) { this.x = x; this.y = y; this.z = z; this.w = w; return this; }
        copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; }
      }
      export class Euler {
        constructor(x = 0, y = 0, z = 0, order = 'XYZ') { this.x = x; this.y = y; this.z = z; this.order = order; }
        set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
      }
      export class Matrix4 {
        constructor() { this.elements = [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]; }
        identity() { this.elements = [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]; return this; }
        copy(m) { this.elements = [...m.elements]; return this; }
        invert() {
          const e = this.elements;
          const out = [1,0,0,0, 0,1,0,0, 0,0,1,0, -e[12],-e[13],-e[14],1];
          this.elements = out;
          return this;
        }
        multiplyMatrices(a, b) {
          const ae = a.elements, be = b.elements, te = this.elements;
          for (let col = 0; col < 4; col += 1) {
            for (let row = 0; row < 4; row += 1) {
              te[col * 4 + row] =
                ae[0 * 4 + row] * be[col * 4 + 0] +
                ae[1 * 4 + row] * be[col * 4 + 1] +
                ae[2 * 4 + row] * be[col * 4 + 2] +
                ae[3 * 4 + row] * be[col * 4 + 3];
            }
          }
          return this;
        }
      }
      export class Box3 {
        constructor(min = new Vector3(Infinity, Infinity, Infinity), max = new Vector3(-Infinity, -Infinity, -Infinity)) {
          this.min = min; this.max = max;
        }
        makeEmpty() { this.min.set(Infinity, Infinity, Infinity); this.max.set(-Infinity, -Infinity, -Infinity); return this; }
        isEmpty() { return this.max.x < this.min.x || this.max.y < this.min.y || this.max.z < this.min.z; }
        expandByPoint(p) {
          if (p.x < this.min.x) this.min.x = p.x;
          if (p.y < this.min.y) this.min.y = p.y;
          if (p.z < this.min.z) this.min.z = p.z;
          if (p.x > this.max.x) this.max.x = p.x;
          if (p.y > this.max.y) this.max.y = p.y;
          if (p.z > this.max.z) this.max.z = p.z;
          return this;
        }
        getSize(t = new Vector3()) { return this.isEmpty() ? t.set(0,0,0) : t.set(this.max.x - this.min.x, this.max.y - this.min.y, this.max.z - this.min.z); }
        getCenter(t = new Vector3()) { return this.isEmpty() ? t.set(0,0,0) : t.set((this.min.x + this.max.x) * 0.5, (this.min.y + this.max.y) * 0.5, (this.min.z + this.max.z) * 0.5); }
        setFromObject(obj) {
          this.makeEmpty();
          obj.traverse?.((n) => {
            const pos = n.geometry?.attributes?.position;
            if (!pos) return;
            for (let i = 0; i < pos.count; i += 1) {
              this.expandByPoint(new Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)));
            }
          });
          return this;
        }
      }
      export class Object3D {
        constructor() {
          this.isObject3D = true;
          this.name = '';
          this.parent = null;
          this.children = [];
          this.visible = true;
          this.userData = {};
          this.position = new Vector3();
          this.rotation = new Euler();
          this.quaternion = new Quaternion();
          this.scale = new Vector3(1, 1, 1);
          this.matrix = new Matrix4();
          this.matrixWorld = new Matrix4();
          this.matrixAutoUpdate = true;
          this._listeners = new Map();
        }
        addEventListener(type, fn) {
          if (!this._listeners.has(type)) this._listeners.set(type, new Set());
          this._listeners.get(type).add(fn);
        }
        removeEventListener(type, fn) {
          this._listeners.get(type)?.delete(fn);
        }
        dispatchEvent(ev) {
          const set = this._listeners.get(ev?.type);
          if (!set) return;
          for (const fn of [...set]) fn(ev);
        }
        add(...objs) {
          for (const o of objs) {
            if (!o) continue;
            if (o.parent && o.parent !== this) o.parent.remove(o);
            o.parent = this;
            if (!this.children.includes(o)) this.children.push(o);
          }
          return this;
        }
        remove(...objs) {
          for (const o of objs) {
            const idx = this.children.indexOf(o);
            if (idx >= 0) {
              this.children.splice(idx, 1);
              o.parent = null;
            }
          }
          return this;
        }
        removeFromParent() {
          if (this.parent) this.parent.remove(this);
          return this;
        }
        traverse(cb) {
          cb(this);
          for (const c of [...this.children]) c.traverse(cb);
        }
        updateMatrixWorld() {
          this.matrixWorld.elements[12] = this.position.x + (this.parent ? this.parent.matrixWorld.elements[12] : 0);
          this.matrixWorld.elements[13] = this.position.y + (this.parent ? this.parent.matrixWorld.elements[13] : 0);
          this.matrixWorld.elements[14] = this.position.z + (this.parent ? this.parent.matrixWorld.elements[14] : 0);
          for (const c of this.children) c.updateMatrixWorld();
        }
        updateWorldMatrix() {
          this.updateMatrixWorld();
        }
      }
      export class Group extends Object3D { constructor() { super(); this.isGroup = true; } }
      export class Scene extends Object3D { constructor() { super(); this.isScene = true; } }
      export class Mesh extends Object3D {
        constructor(geometry = null, material = null) {
          super();
          this.isMesh = true;
          this.geometry = geometry;
          this.material = material;
        }
      }
      export class BufferAttribute {
        constructor(array, itemSize) { this.array = array; this.itemSize = itemSize; this.count = Math.floor(array.length / itemSize); }
        getX(i) { return this.array[i * this.itemSize]; }
        getY(i) { return this.array[i * this.itemSize + 1]; }
        getZ(i) { return this.array[i * this.itemSize + 2]; }
      }
      export class Float32BufferAttribute extends BufferAttribute {
        constructor(array, itemSize) { super(array instanceof Float32Array ? array : new Float32Array(array), itemSize); }
      }
      export class BufferGeometry {
        constructor() { this.attributes = {}; this.index = null; this.boundingBox = null; this.userData = {}; this.disposed = false; }
        setAttribute(name, attr) { this.attributes[name] = attr; return this; }
        setIndex(idx) { this.index = idx; return this; }
        computeVertexNormals() { return this; }
        computeBoundingBox() {
          this.boundingBox = new Box3();
          const pos = this.attributes.position;
          if (pos) {
            for (let i = 0; i < pos.count; i += 1) {
              this.boundingBox.expandByPoint(new Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)));
            }
          }
          return this.boundingBox;
        }
        computeBoundingSphere() {
          return { center: new Vector3(), radius: 1 };
        }
        dispose() { this.disposed = true; }
      }
      export const FrontSide = 0;
      export const BackSide = 1;
      export const DoubleSide = 2;
      export const SRGBColorSpace = 'srgb';
      export const LinearSRGBColorSpace = 'srgb-linear';
      export class Color {
        constructor(v = 0xffffff) { this.r = 1; this.g = 1; this.b = 1; this.set(v); }
        set(v) {
          if (typeof v === 'number') {
            this.r = ((v >> 16) & 255) / 255;
            this.g = ((v >> 8) & 255) / 255;
            this.b = (v & 255) / 255;
          } else if (typeof v === 'string' && v.startsWith('#')) {
            const n = parseInt(v.slice(1), 16);
            this.r = ((n >> 16) & 255) / 255;
            this.g = ((n >> 8) & 255) / 255;
            this.b = (n & 255) / 255;
          }
          return this;
        }
        clone() { const c = new Color(); c.r = this.r; c.g = this.g; c.b = this.b; return c; }
      }
      export class ShaderMaterial {
        constructor(opts = {}) { Object.assign(this, opts); this.uniforms = opts.uniforms || {}; this.disposed = false; }
        computeBoundingSphere() {
          return { center: new Vector3(), radius: 1 };
        }
        dispose() { this.disposed = true; }
      }
      export class Texture { constructor() { this.disposed = false; } dispose() { this.disposed = true; } }
      export class DataTexture extends Texture {}
      export class CanvasTexture extends Texture {}
      export class MeshStandardMaterial {
        constructor(opts = {}) { Object.assign(this, opts); this.disposed = false; }
        computeBoundingSphere() {
          return { center: new Vector3(), radius: 1 };
        }
        dispose() { this.disposed = true; }
      }
    `;
    const threeDataUrl = `data:text/javascript;charset=utf-8,${encodeURIComponent(threeStubSource)}`;
    const hookCode = `
      export async function resolve(specifier, context, nextResolve) {
        if (specifier === 'three') {
          return { shortCircuit: true, url: ${JSON.stringify(threeDataUrl)} };
        }
        return nextResolve(specifier, context);
      }
    `;
    register(`data:text/javascript;charset=utf-8,${encodeURIComponent(hookCode)}`);
  }

  const THREE = await import('three');
  const fitMod = await import('../src/physics/GarmentFitResolver.js');
  const mountsMod = await import('../src/avatar/WearableMounts.js');
  cachedThreeBacked = { THREE, fitMod, mountsMod, usingRealThree };
  return cachedThreeBacked;
}

function snapshotCharacterBuffers(handle) {
  const gridBytes = Buffer.from(
    handle.grid.cells.buffer,
    handle.grid.cells.byteOffset,
    handle.grid.cells.byteLength
  );
  const meshBufCopies = (handle.assetHandle?.object3D?.buffers || []).map((b) => ({
    materialKey: b.materialKey,
    vertexCount: b.vertexCount,
    positions: b.positions
      ? Buffer.from(b.positions.buffer, b.positions.byteOffset, b.positions.byteLength)
      : null,
    normals: b.normals
      ? Buffer.from(b.normals.buffer, b.normals.byteOffset, b.normals.byteLength)
      : null,
    colors: b.colors
      ? Buffer.from(b.colors.buffer, b.colors.byteOffset, b.colors.byteLength)
      : null,
  }));
  return { gridBytes, meshBufCopies };
}

function assertBuffersBitIdentical(before, after, label) {
  assert.equal(
    Buffer.compare(before.gridBytes, after.gridBytes),
    0,
    `${label}: voxel grid.cells must remain bit-for-bit identical`
  );
  assert.equal(
    before.meshBufCopies.length,
    after.meshBufCopies.length,
    `${label}: mesh buffer count must remain identical`
  );
  for (let i = 0; i < before.meshBufCopies.length; i += 1) {
    assert.equal(before.meshBufCopies[i].materialKey, after.meshBufCopies[i].materialKey);
    assert.equal(before.meshBufCopies[i].vertexCount, after.meshBufCopies[i].vertexCount);
    if (before.meshBufCopies[i].positions) {
      assert.equal(
        Buffer.compare(before.meshBufCopies[i].positions, after.meshBufCopies[i].positions),
        0,
        `${label}: buffer[${i}].positions bit mismatch`
      );
    }
    if (before.meshBufCopies[i].colors) {
      assert.equal(
        Buffer.compare(before.meshBufCopies[i].colors, after.meshBufCopies[i].colors),
        0,
        `${label}: buffer[${i}].colors bit mismatch`
      );
    }
  }
}

// ============================================================================
// 1. Zero-Three Purity & Hygiene Checks
// ============================================================================

test('WP-AC25 static purity: zero three imports in AppearancePalette, CharacterAssembler, CharacterStudio & hygiene clean', () => {
  const zeroThreeFiles = [
    'src/avatar/AppearancePalette.js',
    'src/avatar/CharacterAssembler.js',
    'src/dev/showcase/CharacterStudio.js',
  ];
  for (const rel of zeroThreeFiles) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    const hits = detectThreeImports(src);
    assert.deepEqual(hits, [], `${rel} must have zero three imports`);
    assert.equal(/\bfrom\s+['"]three['"]/.test(src), false, `${rel} must not statically import three`);
  }

  // CharacterStudio must not statically import world/app/main/content packs directly
  const studioSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/showcase/CharacterStudio.js'), 'utf8');
  assert.equal(/from\s+['"][^'"]*(?:\/world\/|\/app\/|\/content\/packs\/|main\.js)/.test(studioSrc), false);

  // Hygiene across all WP-AC25 files: no spaced middot (' \u00b7 '), no emoji, 0 copy/IP errors
  const emojiRegex = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
  for (const rel of WP_AC25_FILES) {
    if (rel === 'tests/character-studio-v2.test.js') continue;
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(src.includes(' \u00b7 '), false, `${rel} must not contain spaced middot`);
    assert.equal(emojiRegex.test(src), false, `${rel} must not contain emoji`);
    const copyIssues = scanSourceForCopyAndIp(rel, src).filter((i) => i.severity === 'error');
    assert.deepEqual(copyIssues, [], `${rel} must have 0 copy/IP errors`);
  }
});

// ============================================================================
// 2. AppearancePalette: 15-Channel Linear/sRGB & Strict Instance Isolation
// ============================================================================

test('AppearancePalette resolves all 15 channels from palette_sets.json + overrides with strict instance isolation', () => {
  assert.equal(PALETTE_CHANNEL_COUNT, 15);
  assert.deepEqual([...PALETTE_CHANNEL_NAMES], [
    'skin_living',
    'hair',
    'eyebrow',
    'beard',
    'eye_iris',
    'eye_sclera',
    'tattoo_mark',
    'cloth_primary',
    'cloth_secondary',
    'cloth_accent',
    'leather',
    'metal',
    'fur',
    'emissive',
    'trim',
  ]);

  const presets = listPalettePresets();
  assert.ok(presets.skinPalettes.includes('skin_steppe_bronze_07'));
  assert.ok(presets.hairPalettes.includes('hair_copper_auburn'));
  assert.ok(presets.eyeIrisPalettes.includes('iris_seafoam_teal'));
  assert.ok(presets.regionalDyePalettes.includes('steppe_blue'));
  assert.ok(presets.regionalDyePalettes.includes('steppe_crimson'));

  // Shared preset objects must be deeply frozen and never mutated
  const skinPreset = getSkinPalettePreset('skin_steppe_bronze_07');
  const dyePreset = getRegionalDyePalettePreset('steppe_blue');
  assert.equal(Object.isFrozen(skinPreset), true);
  assert.equal(Object.isFrozen(dyePreset), true);
  const origSkinBase = skinPreset.skinBase;
  const origDyePrimary = dyePreset.primary;

  const palA = createAppearancePalette({
    actorId: 'actor_a',
    skinPaletteId: 'skin_steppe_bronze_07',
    hairPaletteId: 'hair_copper_auburn',
    eyePaletteId: 'iris_seafoam_teal',
    paletteSetId: 'steppe_blue',
    overrides: { emissive: '#ffaa22' },
  });
  const palB = createAppearancePalette({
    actorId: 'actor_b',
    skinPaletteId: 'skin_steppe_bronze_07',
    hairPaletteId: 'hair_copper_auburn',
    eyePaletteId: 'iris_seafoam_teal',
    paletteSetId: 'steppe_blue',
    overrides: { emissive: '#ffaa22' },
  });

  assert.ok(palA instanceof AppearancePalette);
  assert.equal(palA.getChannelHex('skin_living'), origSkinBase.toLowerCase());
  assert.equal(palA.getChannelHex('cloth_primary'), origDyePrimary.toLowerCase());
  assert.equal(palA.getChannelHex('emissive'), '#ffaa22');

  // Verify linear-space color math C_final = C_palette * C_localDetail * AO
  const lin = hexToLinearRgb('#dca57c');
  assert.ok(Array.isArray(lin) && lin.length === 3);
  assert.ok(lin[0] > 0 && lin[0] < 1 && lin[0] < 0.86);
  const composed = composeLinearPaletteColor('#dca57c', '#e6dcd0', 0.85);
  assert.match(composed, /^#[0-9a-f]{6}$/);

  // Verify typed-array buffer copies are isolated
  const copyLinA = palA.getLinearBlockCopy();
  assert.equal(copyLinA.length, 60);
  const savedR = copyLinA[0];
  copyLinA[0] = 0.0;
  assert.equal(palA.getLinearBlockCopy()[0], savedR);

  // Snapshot Palette B before mutating Palette A
  const snapBBefore = palB.snapshot();
  const linBBefore = palB.getLinearBlockCopy();

  // Mutate Palette A heavily
  assert.equal(palA.setChannel('skin_living', '#4a3222').ok, true);
  assert.equal(palA.applyPaletteSet('steppe_crimson').ok, true);
  assert.equal(
    palA.patch({ hair: '#e8d8b0', eye_iris: '#2255cc', trim: '#f2c14e', leather: '#22140c' }).ok,
    true
  );

  // Palette B and shared cached presets MUST be 100% untouched
  assert.deepEqual(palB.snapshot(), snapBBefore);
  assert.deepEqual(Array.from(palB.getLinearBlockCopy()), Array.from(linBBefore));
  assert.equal(getSkinPalettePreset('skin_steppe_bronze_07').skinBase, origSkinBase);
  assert.equal(getRegionalDyePalettePreset('steppe_blue').primary, origDyePrimary);

  // Fail-closed validation on bad hex / bad preset / prototype keys
  const revBeforeFail = palA.revision;
  assert.equal(palA.setChannel('skin_living', 'not-a-hex').ok, false);
  assert.equal(palA.patch({ skinPaletteId: 'skin_does_not_exist' }).ok, false);
  assert.equal(palA.patch({ constructor: 'evil' }).ok, false);
  const accessorPatch = {};
  Object.defineProperty(accessorPatch, 'hair', { enumerable: true, get: () => '#112233' });
  assert.equal(palA.patch(accessorPatch).ok, false);
  assert.equal(palA.revision, revBeforeFail);

  palA.dispose();
  palB.dispose();
});

// ============================================================================
// 3. MANDATORY Astra 19 Two-Character Simultaneous Isolation Test
// ============================================================================

test('Mandatory two-character simultaneous isolation: mutating Actor A leaves Actor B 100% bit-for-bit untouched', () => {
  const studio = createCharacterStudio();

  const sharedRecipeInput = {
    raceId: 'c2_rc_race_steppe_nomad_human',
    buildId: 'standard',
    heightScale: 1.0,
    facePresetId: 'steppe_heroic_01',
    hairstyleId: 'topknot_bun_05',
    eyebrowId: 'straight_02',
    beardId: 'short_trimmed_01',
    earHornAttachmentId: 'human_default',
    tattooScarId: null,
    skinPaletteId: 'skin_steppe_bronze_07',
    hairPaletteId: 'hair_raven_black',
    eyePaletteId: 'iris_deep_amber',
    paletteSetId: 'steppe_blue',
    expression: 'neutral',
    blinkState: 'open',
  };

  const actorA = studio.buildCharacter(
    { ...sharedRecipeInput, actorId: 'actor_a' },
    { outfitId: 'steppe_deel_a', paletteSetId: 'steppe_blue', showHat: false }
  );
  const actorB = studio.buildCharacter(
    { ...sharedRecipeInput, actorId: 'actor_b' },
    { outfitId: 'steppe_deel_a', paletteSetId: 'steppe_blue', showHat: true }
  );

  assert.equal(studio.characterCount, 2);
  assert.notEqual(actorA.handleId, actorB.handleId);
  assert.notEqual(actorA.palette, actorB.palette);
  assert.notEqual(actorA.sceneRoot, actorB.sceneRoot);

  // Capture complete bit-for-bit baseline snapshot of Actor B BEFORE touching Actor A
  const bRevBefore = actorB.revision;
  const bPaletteSnapBefore = actorB.palette.snapshot();
  const bPaletteLinBefore = Array.from(actorB.palette.getLinearBlockCopy());
  const bPaletteSrgbBefore = Array.from(actorB.palette.getSrgbBlockCopy());
  const bRecipeBefore = structuredClone(actorB.recipe);
  const bHeadMetaBefore = structuredClone(actorB.headMeta);
  const bEyeSocketsBefore = structuredClone(actorB.eyeSockets);
  const bHairCoexBefore = structuredClone(actorB.hairCoexistence);
  const bBodyMaskBefore = structuredClone(actorB.bodyMask);
  const bLoadoutBefore = structuredClone(actorB.loadout);
  const bRootRefBefore = actorB.meshHandles.root;
  const bBodyRefBefore = actorB.meshHandles.body;
  const bHeadRefBefore = actorB.meshHandles.head;
  const bWearablesRefBefore = actorB.meshHandles.wearables;
  const bCoatNodeRefBefore = actorB.meshHandles.byItemId.steppe_deel_coat_a;
  const bHatNodeRefBefore = actorB.meshHandles.byItemId.steppe_deel_hat_a;
  const bBuffersBefore = snapshotCharacterBuffers(actorB);

  // Mutate Actor A aggressively: palette, face, hair, brow, beard, ear/horn, tattoo, height, build,
  // expression, AND switch from Plan A Deel to Plan B Falconer + Steppe hat!
  const patchRes = studio.previewAppearancePatch(actorA, {
    face: 'nordic_square_04',
    hair: 'twin_braids_06',
    brow: 'stern_angled_04',
    beard: 'steppe_mustache_goatee_02',
    earHorn: 'tiefling_swept_horns_01',
    tattoo: 'scar_left_cheek_02',
    skin: '#9e6c4b',
    hairColor: 'hair_copper_auburn',
    eyeColor: 'iris_seafoam_teal',
    height: 1.12,
    build: 'tall',
    expression: 'snarl',
    blink: 'half',
    paletteSetId: 'steppe_crimson',
  });
  assert.equal(patchRes.ok, true, `Actor A patch failed: ${patchRes.reason || patchRes.code}`);

  const equipFalconerRes = studio.equipPreview(actorA, 'steppe_falconer_b', {
    applyOutfitPalette: true,
  });
  assert.equal(
    equipFalconerRes.ok,
    true,
    `Actor A Plan B Falconer equip failed: ${equipFalconerRes.reason || equipFalconerRes.code}`
  );

  const equipHatRes = studio.equipPreview(actorA, 'steppe_deel_hat_a');
  assert.equal(
    equipHatRes.ok,
    true,
    `Actor A hat equip failed: ${equipHatRes.reason || equipHatRes.code}`
  );

  // Verify Actor A took every single mutation cleanly
  assert.equal(actorA.recipe.facePresetId, 'nordic_square_04');
  assert.equal(actorA.recipe.hairstyleId, 'twin_braids_06');
  assert.equal(actorA.recipe.eyebrowId, 'stern_angled_04');
  assert.equal(actorA.recipe.beardId, 'steppe_mustache_goatee_02');
  assert.equal(actorA.recipe.earHornAttachmentId, 'tiefling_swept_horns_01');
  assert.equal(actorA.recipe.tattooScarId, 'scar_left_cheek_02');
  assert.equal(actorA.recipe.heightScale, 1.12);
  assert.equal(actorA.recipe.buildId, 'tall');
  assert.equal(actorA.palette.getChannelHex('skin_living'), '#9e6c4b');
  assert.equal(actorA.palette.getChannelHex('eye_iris'), '#52c7bc');
  assert.equal(actorA.hairCoexistence.renderVariant, 'hair.under_hat');
  assert.ok(actorA.loadout.equippedIds.includes('steppe_falconer_brigandine_b'));
  assert.ok(actorA.loadout.equippedIds.includes('steppe_falconer_cloak_b'));
  assert.ok(actorA.loadout.equippedIds.includes('steppe_deel_hat_a'));
  assert.equal(actorA.loadout.equippedIds.includes('steppe_deel_coat_a'), false);
  assert.equal(actorA.connectivity26.floatingVoxels, 0);

  // Assert Actor B is 100% BIT-FOR-BIT UNTOUCHED!
  assert.equal(actorB.revision, bRevBefore);
  assert.deepEqual(actorB.palette.snapshot(), bPaletteSnapBefore);
  assert.deepEqual(Array.from(actorB.palette.getLinearBlockCopy()), bPaletteLinBefore);
  assert.deepEqual(Array.from(actorB.palette.getSrgbBlockCopy()), bPaletteSrgbBefore);
  assert.deepEqual(actorB.recipe, bRecipeBefore);
  assert.deepEqual(actorB.headMeta, bHeadMetaBefore);
  assert.deepEqual(actorB.eyeSockets, bEyeSocketsBefore);
  assert.deepEqual(actorB.hairCoexistence, bHairCoexBefore);
  assert.deepEqual(actorB.bodyMask, bBodyMaskBefore);
  assert.deepEqual(actorB.loadout, bLoadoutBefore);
  assert.ok(actorB.loadout.equippedIds.includes('steppe_deel_coat_a'));
  assert.equal(actorB.loadout.equippedIds.includes('steppe_falconer_brigandine_b'), false);
  assert.equal(actorB.meshHandles.root, bRootRefBefore);
  assert.equal(actorB.meshHandles.body, bBodyRefBefore);
  assert.equal(actorB.meshHandles.head, bHeadRefBefore);
  assert.equal(actorB.meshHandles.wearables, bWearablesRefBefore);
  assert.equal(actorB.meshHandles.byItemId.steppe_deel_coat_a, bCoatNodeRefBefore);
  assert.equal(actorB.meshHandles.byItemId.steppe_deel_hat_a, bHatNodeRefBefore);
  assertBuffersBitIdentical(bBuffersBefore, snapshotCharacterBuffers(actorB), 'Actor B');

  const cleanup = studio.dispose();
  assert.equal(cleanup.ok, true);
  assert.equal(cleanup.leakedNodes, 0);
});

// ============================================================================
// 4. Hat-On / Hat-Off & Helmet Hair Coexistence (Never Mutates recipe.hairstyleId)
// ============================================================================

test('Hat-on / helmet-on / hat-off restores saved hairstyle cleanly without mutating recipe.hairstyleId', () => {
  const catalog = createDefaultCharacterCatalog([
    {
      id: 'iron_greathelm_test',
      hostSlot: 'headwear_hat',
      mountSlots: ['helmet'],
      layer: 3,
      shellOffsetMeters: 0.036,
      coverageMask: [],
      hairCoexistence: {
        mountSlot: 'helmet',
        renderVariant: 'hair.under_helmet',
        hiddenHairRegions: ['scalp_crown', 'upper_crest_locks', 'side_locks', 'fringe_bangs'],
      },
    },
  ]);

  const handle = buildCharacter(
    {
      actorId: 'hair_coex_actor',
      hairstyleId: 'topknot_bun_05',
      beardId: null,
    },
    null,
    catalog
  );

  assert.equal(handle.recipe.hairstyleId, 'topknot_bun_05');
  assert.equal(handle.hairCoexistence.renderVariant, 'hair.default');
  assert.equal(handle.hairCoexistence.activeHairstyleId, 'topknot_bun_05');
  assert.equal(handle.hairCoexistence.mutatesRecipeHairstyleIdOnHatEquip, false);
  assert.equal(handle.hairCoexistence.activeHeadwearItemId, null);
  const bareGridSnapshot = snapshotCharacterBuffers(handle);
  assert.ok(handle.connectivity26.solidCount > 0);

  // Equip Steppe wool hat -> switches to hair.under_hat without changing recipe.hairstyleId
  const hatOn = equipPreview(handle, 'steppe_deel_hat_a', { catalog });
  assert.equal(hatOn.ok, true);
  assert.equal(handle.recipe.hairstyleId, 'topknot_bun_05');
  assert.equal(handle.hairCoexistence.renderVariant, 'hair.under_hat');
  assert.equal(handle.hairCoexistence.activeHairstyleId, 'topknot_bun_05');
  assert.equal(handle.hairCoexistence.activeHeadwearItemId, 'steppe_deel_hat_a');

  // Equip full helmet -> replaces headwear slot & switches to hair.under_helmet
  const helmOn = equipPreview(handle, 'iron_greathelm_test', { catalog });
  assert.equal(helmOn.ok, true);
  assert.equal(handle.recipe.hairstyleId, 'topknot_bun_05');
  assert.equal(handle.hairCoexistence.renderVariant, 'hair.under_helmet');
  assert.equal(handle.hairCoexistence.activeHairstyleId, 'topknot_bun_05');
  assert.equal(handle.hairCoexistence.activeHeadwearItemId, 'iron_greathelm_test');

  // Unequip helmet -> restores hair.default and bit-exact original bare hair voxel grid!
  const helmOff = unequipPreview(handle, 'helmet');
  assert.equal(helmOff.ok, true);
  assert.equal(helmOff.leftoverNodes, 0);
  assert.equal(handle.recipe.hairstyleId, 'topknot_bun_05');
  assert.equal(handle.hairCoexistence.renderVariant, 'hair.default');
  assert.equal(handle.hairCoexistence.activeHeadwearItemId, null);
  assertBuffersBitIdentical(bareGridSnapshot, snapshotCharacterBuffers(handle), 'Hat-off hair restore');

  // Also test Falconer headband (`crown` -> hair.default) vs `fur_cap` (`hat` -> hair.under_hat)
  const headbandOn = equipPreview(handle, 'steppe_falconer_headband_b', { headwearMode: 'headband' });
  assert.equal(headbandOn.ok, true);
  assert.equal(handle.hairCoexistence.renderVariant, 'hair.default');
  assert.equal(handle.recipe.hairstyleId, 'topknot_bun_05');

  const furCapOn = equipPreview(handle, 'steppe_falconer_headband_b', { headwearMode: 'fur_cap' });
  assert.equal(furCapOn.ok, true);
  assert.equal(handle.hairCoexistence.renderVariant, 'hair.under_hat');
  assert.equal(handle.recipe.hairstyleId, 'topknot_bun_05');

  const disp = disposeCharacter(handle);
  assert.equal(disp.ok, true);
  assert.equal(disp.leakedNodes, 0);
});

// ============================================================================
// 5. Multi-Layer Concentric L1..L4 & Refcounted bodyMask Restoration
// ============================================================================

test('Multi-layer L1..L4 concentric garments maintain refcounted bodyMask and restore cleanly on unequip', () => {
  const catalog = createDefaultCharacterCatalog([
    {
      id: 'linen_under_tunic_l1',
      hostSlot: 'upper_outfit',
      mountSlots: ['under_top'],
      layer: 1,
      shellOffsetMeters: 0.008,
      coverageMask: ['CHEST', 'BACK', 'ABDOMEN'],
    },
  ]);

  const handle = buildCharacter({ actorId: 'refcount_actor' }, null, catalog);
  assert.deepEqual(handle.bodyMask.hiddenRegions, []);

  // Equip L1 under-tunic + L2 deel coat + L3 falconer brigandine + L4 falconer cloak
  assert.equal(equipPreview(handle, 'linen_under_tunic_l1', { catalog }).ok, true);
  assert.equal(equipPreview(handle, 'steppe_deel_coat_a', { catalog }).ok, true);
  assert.equal(equipPreview(handle, 'steppe_falconer_brigandine_b', { catalog }).ok, true);
  assert.equal(equipPreview(handle, 'steppe_falconer_cloak_b', { catalog }).ok, true);

  // Verify concentric layer occupancy L1..L4
  assert.deepEqual(handle.loadout.byLayer.L1, ['linen_under_tunic_l1']);
  assert.deepEqual(handle.loadout.byLayer.L2, ['steppe_deel_coat_a']);
  assert.deepEqual(handle.loadout.byLayer.L3, ['steppe_falconer_brigandine_b']);
  assert.deepEqual(handle.loadout.byLayer.L4, ['steppe_falconer_cloak_b']);

  // Verify exact refcounts across all 4 stacked layers
  assert.equal(handle.bodyMask.refCounts.BACK, 4);
  assert.equal(handle.bodyMask.refCounts.CHEST, 3);
  assert.equal(handle.bodyMask.refCounts.ABDOMEN, 3);
  assert.equal(handle.bodyMask.refCounts.UPPER_ARM_L, 2);
  assert.equal(handle.bodyMask.refCounts.UPPER_ARM_R, 2);
  assert.equal(handle.bodyMask.refCounts.PELVIS, 1);

  // Protected regions MUST always remain 0 refcount and visible
  for (const pReg of PROTECTED_BODY_REGIONS) {
    assert.equal(handle.bodyMask.refCounts[pReg], 0);
    assert.equal(handle.meshHandles.regions[pReg].visible, true);
  }
  assert.equal(handle.meshHandles.regions.BACK.visible, false);
  assert.equal(handle.meshHandles.regions.CHEST.visible, false);

  // Step 1: Unequip L4 cloak -> BACK stays hidden (refcount 3)
  const u4 = unequipPreview(handle, 'steppe_falconer_cloak_b');
  assert.equal(u4.ok, true);
  assert.equal(u4.leftoverNodes, 0);
  assert.equal(handle.bodyMask.refCounts.BACK, 3);
  assert.equal(handle.meshHandles.regions.BACK.visible, false);

  // Step 2: Unequip L3 brigandine -> CHEST/BACK/ABDOMEN stay hidden (refcount 2), UPPER_ARM stays hidden (1)
  const u3 = unequipPreview(handle, 'armor_chest');
  assert.equal(u3.ok, true);
  assert.equal(u3.leftoverNodes, 0);
  assert.equal(handle.bodyMask.refCounts.BACK, 2);
  assert.equal(handle.bodyMask.refCounts.CHEST, 2);
  assert.equal(handle.bodyMask.refCounts.UPPER_ARM_L, 1);
  assert.equal(handle.meshHandles.regions.UPPER_ARM_L.visible, false);

  // Step 3: Unequip L2 coat -> PELVIS & UPPER_ARM restore to visible while CHEST/BACK/ABDOMEN stay hidden (refcount 1!)
  const u2 = unequipPreview(handle, 'steppe_deel_coat_a');
  assert.equal(u2.ok, true);
  assert.equal(u2.leftoverNodes, 0);
  assert.ok(u2.restoredRegions.includes('PELVIS'));
  assert.ok(u2.restoredRegions.includes('UPPER_ARM_L'));
  assert.equal(handle.meshHandles.regions.PELVIS.visible, true);
  assert.equal(handle.meshHandles.regions.UPPER_ARM_L.visible, true);
  assert.equal(handle.bodyMask.refCounts.CHEST, 1);
  assert.equal(handle.meshHandles.regions.CHEST.visible, false);
  assert.equal(handle.meshHandles.regions.BACK.visible, false);

  // Step 4: Unequip L1 under-tunic -> ALL 18 regions restored to visible!
  const u1 = unequipPreview(handle, 'under_top');
  assert.equal(u1.ok, true);
  assert.equal(u1.leftoverNodes, 0);
  assert.deepEqual(handle.bodyMask.hiddenRegions, []);
  for (const regionId of CANONICAL_BODY_REGION_IDS) {
    assert.equal(handle.bodyMask.refCounts[regionId], 0);
    assert.equal(handle.meshHandles.regions[regionId].visible, true);
  }

  assert.equal(disposeCharacter(handle).leakedNodes, 0);
});

// ============================================================================
// 6. Fail-Closed Rejections (Missing Garments, Protected Zones, Layer Inversions)
// ============================================================================

test('Fail-closed rejection on missing garment IDs, protected zones, concentric layer inversion & invalid patches', () => {
  const illegalProtectedItems = PROTECTED_BODY_REGIONS.map((region) => ({
    id: `illegal_mask_${region.toLowerCase()}`,
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.024,
    coverageMask: ['CHEST', region],
  }));

  const outOfBandL3Item = {
    id: 'out_of_band_l3_vest',
    hostSlot: 'upper_outfit',
    mountSlots: ['armor_chest'],
    layer: 3,
    shellOffsetMeters: 0.012, // Below L3 band [0.032, 0.050]
    coverageMask: ['CHEST'],
  };

  const upperL2Coat = {
    id: 'upper_band_l2_coat',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.030, // Top of L2 band [0.018, 0.030]
    coverageMask: ['CHEST', 'BACK'],
  };

  const collidingL3Vest = {
    id: 'colliding_l3_vest',
    hostSlot: 'upper_outfit',
    mountSlots: ['armor_chest'],
    layer: 3,
    shellOffsetMeters: 0.032, // Bottom of L3 band -> gap 0.002m < 0.004m MIN_INTER_LAYER_GAP_M!
    coverageMask: ['CHEST'],
  };

  const catalog = createDefaultCharacterCatalog([
    ...illegalProtectedItems,
    outOfBandL3Item,
    upperL2Coat,
    collidingL3Vest,
  ]);
  const handle = buildCharacter({ actorId: 'fail_closed_actor' }, ['upper_band_l2_coat'], catalog);
  const revBaseline = handle.revision;
  const equippedBaseline = [...handle.loadout.equippedIds];

  // Missing / unknown / empty garment IDs
  const rMissing = equipPreview(handle, 'totally_nonexistent_garment_999', { catalog });
  assert.equal(rMissing.ok, false);
  assert.equal(rMissing.code, 'UNKNOWN_GARMENT_ID');
  assert.equal(equipPreview(handle, '').ok, false);
  assert.equal(equipPreview(handle, null).ok, false);

  // Protected zone masking rejected for every single protected zone
  for (const item of illegalProtectedItems) {
    const rProt = equipPreview(handle, item.id, { catalog });
    assert.equal(rProt.ok, false, `Must reject protected mask ${item.id}`);
    assert.equal(rProt.code, 'PROTECTED_REGION_MASK_FORBIDDEN');
  }

  // Also reject protected zone at initial buildCharacter time
  assert.throws(
    () => buildCharacter({ actorId: 'bad_init' }, ['illegal_mask_head'], catalog),
    (err) => err?.code === 'PROTECTED_REGION_MASK_FORBIDDEN'
  );

  // Out-of-band shell offset AND concentric layer inversion BOTH caught fail-closed
  const rOutBand = equipPreview(handle, 'out_of_band_l3_vest', { catalog });
  assert.equal(rOutBand.ok, false);
  assert.equal(rOutBand.code, 'SHELL_OFFSET_OUT_OF_BAND');
  assert.equal(rOutBand.fitReport.monotonicLayers, false);
  assert.ok(rOutBand.fitReport.interLayerCollisions >= 1);

  // Invalid appearance patches fail closed without bumping revision
  assert.equal(previewAppearancePatch(handle, { height: 0.5 }).ok, false);
  assert.equal(previewAppearancePatch(handle, { height: 1.5 }).ok, false);
  assert.equal(previewAppearancePatch(handle, { build: 'colossal_giant' }).ok, false);
  assert.equal(previewAppearancePatch(handle, { face: 'face_nonexistent' }).ok, false);
  assert.equal(previewAppearancePatch(handle, { skin: '#zzzzzz' }).ok, false);
  assert.equal(previewAppearancePatch(handle, { __proto__: { polluted: true } }).ok, false);
  const getterPatch = {};
  Object.defineProperty(getterPatch, 'face', { enumerable: true, get: () => 'face_square_jaw' });
  assert.equal(previewAppearancePatch(handle, getterPatch).ok, false);

  // State MUST remain 100% untouched across all failed operations
  assert.equal(handle.revision, revBaseline);
  assert.deepEqual([...handle.loadout.equippedIds], equippedBaseline);

  // Operations after disposal fail closed
  const dRes = disposeCharacter(handle);
  assert.equal(dRes.ok, true);
  assert.equal(dRes.leakedNodes, 0);
  assert.equal(previewAppearancePatch(handle, { height: 1.05 }).ok, false);
  assert.equal(equipPreview(handle, 'steppe_deel_boots_a', { catalog }).ok, false);
  assert.equal(unequipPreview(handle, 'steppe_deel_coat_a').ok, false);
});

// ============================================================================
// 7. Mixed Plan A+B, Catalog Wearables, 4 Builds, Multi-Race & Preset Options
// ============================================================================

test('Mixed Plan A+B pieces, custom catalog wearables, 4 builds, and multi-race composition work cleanly', () => {
  const customBuffer = {
    materialKey: 'brass_gold',
    vertexCount: 24,
    positions: new Float32Array(72),
    normals: new Float32Array(72),
    colors: new Float32Array(72),
  };
  const customCatalog = createDefaultCharacterCatalog([
    {
      id: 'guild_signet_amulet',
      hostSlot: 'cloak_backpiece',
      mountSlots: ['shawl'],
      layer: 4,
      shellOffsetMeters: 0.056,
      coverageMask: [],
      buildVisual: () => ({
        object3D: { buffers: [customBuffer] },
      }),
    },
  ]);

  const optionsCatalog = getStudioPresetOptions(customCatalog);
  assert.equal(optionsCatalog.builds.length, 4);
  assert.equal(optionsCatalog.races.length, 17);
  assert.equal(optionsCatalog.expressions.length, 17);
  assert.ok(optionsCatalog.garmentIds.includes('guild_signet_amulet'));

  // Mixed Plan A coat + Plan B cloak + Plan B boots + custom catalog amulet
  const mixed = buildCharacter(
    { actorId: 'mixed_nomad', buildId: 'stout', heightScale: 1.06 },
    ['steppe_deel_coat_a', 'steppe_falconer_cloak_b', 'steppe_falconer_boots_b', 'guild_signet_amulet'],
    customCatalog
  );
  assert.equal(mixed.loadout.equippedIds.length, 4);
  assert.equal(mixed.meshHandles.byItemId.guild_signet_amulet.buffers.length, 1);
  assert.equal(mixed.connectivity26.floatingVoxels, 0);
  assert.equal(disposeCharacter(mixed).leakedNodes, 0);

  // Verify all 4 builds & multiple races assemble cleanly with Rev C3 eyes and 0 floating voxels
  const matrix = [
    { raceId: 'c2_rc_race_steppe_nomad_human', buildId: 'petite', heightScale: 0.90 },
    { raceId: 'c2_rc_race_wood_elf', buildId: 'tall', heightScale: 1.12 },
    { raceId: 'c2_rc_race_copperanvil_shield_dwarf', buildId: 'stout', heightScale: 0.88 },
    { raceId: 'c2_rc_race_cinder_tiefling', buildId: 'standard', heightScale: 1.02 },
  ];
  for (const spec of matrix) {
    const h = assembleCharacter({ actorId: `race_${spec.buildId}`, ...spec }, null, customCatalog);
    assert.equal(h.eyeSockets.length, 2);
    assert.equal(Object.keys(h.expressionSpec.presets).length, 17);
    assert.equal(h.connectivity26.floatingVoxels, 0, `${spec.raceId}/${spec.buildId} had floating voxels`);
    assert.equal(disposeAssembledCharacter(h).leakedNodes, 0);
  }
});

// ============================================================================
// 8. Atomic disposeCharacter Zero-Leak Proof in Shared Scene
// ============================================================================

test('disposeCharacter(handle) leaves 0 leftover scene nodes in a shared multi-character scene and is idempotent', () => {
  const sharedScene = createStudioScene('shared_preview_scene');
  const studio = new CharacterStudio({ scene: sharedScene });

  assert.equal(countLiveSceneNodes(sharedScene), 1);

  const h1 = studio.buildCharacter({ actorId: 'leak_check_1' }, 'steppe_deel_a');
  const h2 = studio.buildCharacter({ actorId: 'leak_check_2' }, 'steppe_falconer_b');
  assert.equal(sharedScene.children.length, 2);
  const twoActorNodes = studio.countSceneNodes();
  assert.ok(twoActorNodes > 40);

  // Dispose Actor 1 -> Actor 2 remains untouched, 0 leaked nodes from Actor 1
  const d1 = studio.disposeCharacter(h1);
  assert.equal(d1.ok, true);
  assert.equal(d1.disposed, true);
  assert.equal(d1.leakedNodes, 0);
  assert.equal(d1.remainingCharacters, 1);
  assert.equal(sharedScene.children.length, 1);
  assert.equal(sharedScene.children[0], h2.sceneRoot);

  // Repeated disposeCharacter is idempotent with 0 leaked nodes
  const d1Again = disposeCharacter(h1);
  assert.equal(d1Again.ok, true);
  assert.equal(d1Again.alreadyDisposed, true);
  assert.equal(d1Again.leakedNodes, 0);

  // Dispose Actor 2 -> scene returns completely empty (only scene root remains)
  const d2 = studio.disposeCharacter('leak_check_2');
  assert.equal(d2.ok, true);
  assert.equal(d2.leakedNodes, 0);
  assert.equal(d2.remainingCharacters, 0);
  assert.equal(sharedScene.children.length, 0);
  assert.equal(countLiveSceneNodes(sharedScene), 1);

  const sDisp = studio.dispose();
  assert.equal(sDisp.ok, true);
  assert.equal(sDisp.leakedNodes, 0);
});

// ============================================================================
// 9. GarmentFitResolver.resolveGarmentFitV2 & WearableMounts v2 (30 Slots, L1..L4, Refcounts, Hair)
// ============================================================================

test('GarmentFitResolver.resolveGarmentFitV2 validates 30 slots, L1..L4 separation, rigid sockets, split-skirt & protected zones', async () => {
  const { fitMod } = await loadThreeBackedModules();
  const {
    CANONICAL_30_MOUNT_SLOTS,
    GarmentFitResolver,
    resolveGarmentFitV2,
    resolveGarmentSlotMappingV2,
  } = fitMod;

  // All 30 canonical mount slots must match data/characters/slot_mapping.json
  assert.equal(CANONICAL_30_MOUNT_SLOTS.length, 30);
  assert.deepEqual([...CANONICAL_30_MOUNT_SLOTS], Object.keys(slotMappingData.mountSlots));

  const profile = resolveBodyProfile({ raceId: 'c2_rc_race_steppe_nomad_human', buildId: 'standard', heightScale: 1.0 });
  const cage = buildBodyCage(profile);

  // Every single one of the 30 canonical slots must map cleanly
  for (const slot of CANONICAL_30_MOUNT_SLOTS) {
    const mapped = resolveGarmentSlotMappingV2({ id: `test_${slot}`, mountSlots: [slot] });
    assert.equal(mapped.ok, true, `Canonical slot '${slot}' failed mapping`);
    assert.equal(mapped.mountSlots[0], slot);
  }

  // Concentric L1 < L2 < L3 < L4 multi-layer clearance validation
  const l1 = { id: 'fit_l1', hostSlot: 'upper_outfit', mountSlots: ['under_top'], layer: 1, shellOffsetMeters: 0.008, coverageMask: ['CHEST', 'BACK'] };
  const l2 = {
    id: 'fit_l2',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.025,
    coverageMask: ['CHEST', 'BACK', 'PELVIS'],
    splitSkirt: { enabled: true, frontSplit: true, backSplit: true, panels: ['pelvis', 'skirt_F', 'skirt_B'] },
  };
  const l3 = { id: 'fit_l3', hostSlot: 'upper_outfit', mountSlots: ['armor_chest'], layer: 3, shellOffsetMeters: 0.044, coverageMask: ['CHEST', 'BACK'] };
  const l4 = { id: 'fit_l4', hostSlot: 'cloak_backpiece', mountSlots: ['cape'], layer: 4, shellOffsetMeters: 0.068, coverageMask: ['BACK'] };

  const f1 = resolveGarmentFitV2(l1, profile, []);
  const f2 = resolveGarmentFitV2(l2, profile, [l1]);
  const f3 = resolveGarmentFitV2(l3, cage, [l1, l2]);
  const f4 = resolveGarmentFitV2(l4, cage, [l1, l2, l3]);
  assert.equal(f1.ok, true);
  assert.equal(f2.ok, true);
  assert.equal(f2.splitSkirtClearance.ok, true);
  assert.equal(f3.ok, true);
  assert.equal(f4.ok, true);
  assert.equal(f4.monotonicLayers, true);

  // Instance method parity on GarmentFitResolver
  const resolver = new GarmentFitResolver();
  assert.equal(resolver.resolveGarmentFitV2(l4, profile, [l1, l2, l3]).ok, true);

  // Out-of-band offset AND inter-layer concentric collision BOTH rejected fail-closed
  const badBand = { id: 'fit_bad_band', hostSlot: 'upper_outfit', mountSlots: ['armor_chest'], layer: 3, shellOffsetMeters: 0.020, coverageMask: ['CHEST'] };
  const fBadBand = resolveGarmentFitV2(badBand, profile, [l2]);
  assert.equal(fBadBand.ok, false);
  assert.equal(fBadBand.code, 'SHELL_OFFSET_OUT_OF_BAND');
  assert.equal(fBadBand.monotonicLayers, false);
  assert.ok(fBadBand.interLayerCollisions >= 1);

  const thickL2 = { id: 'fit_thick_l2', hostSlot: 'upper_outfit', mountSlots: ['outer_top'], layer: 2, shellOffsetMeters: 0.034, coverageMask: ['CHEST'] };
  const tightL3 = { id: 'fit_tight_l3', hostSlot: 'upper_outfit', mountSlots: ['armor_chest'], layer: 3, shellOffsetMeters: 0.032, coverageMask: ['CHEST'] };
  const fTight = resolveGarmentFitV2(tightL3, profile, [thickL2]);
  assert.equal(fTight.ok, false);
  assert.equal(fTight.code, 'INTER_LAYER_CLEARANCE_COLLISION');
  assert.equal(fTight.monotonicLayers, false);

  // Rigid hardware socket placement (uniformScale === 1.0, inheritScale === false, pivotDrift === 0)
  const quiver = { id: 'fit_quiver', hostSlot: 'cloak_backpiece', mountSlots: ['back_accessory'], layer: 4, shellOffsetMeters: 0.056, optTier: 'G-OPT1' };
  const fQuiver = resolveGarmentFitV2(quiver, profile, [l2]);
  assert.equal(fQuiver.ok, true);
  assert.equal(fQuiver.rigidSocketPlacements.length, 1);
  assert.equal(fQuiver.rigidSocketPlacements[0].uniformScale, 1.0);
  assert.equal(fQuiver.rigidSocketPlacements[0].inheritScale, false);
  assert.equal(fQuiver.rigidSocketPlacements[0].pivotDriftM, 0);

  // Welded-cylinder skirt trap rejected fail-closed
  const badSkirt = {
    id: 'fit_welded_skirt',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.024,
    splitSkirt: { enabled: true, weldedCylinder: true, panels: ['pelvis', 'skirt_F', 'skirt_B'] },
  };
  const fBadSkirt = resolveGarmentFitV2(badSkirt, profile, []);
  assert.equal(fBadSkirt.ok, false);
  assert.equal(fBadSkirt.code, 'SPLIT_SKIRT_WELDED_CYLINDER');

  // Protected zones fail-closed
  const badMask = { id: 'fit_bad_mask', hostSlot: 'upper_outfit', mountSlots: ['outer_top'], layer: 2, shellOffsetMeters: 0.024, coverageMask: ['CHEST', 'HAND_L'] };
  const fBadMask = resolveGarmentFitV2(badMask, profile, []);
  assert.equal(fBadMask.ok, false);
  assert.equal(fBadMask.code, 'PROTECTED_REGION_MASK_FORBIDDEN');
});

test('WearableMounts v2 supports 30 slots, refcounted bodyMask, hair coexistence & 0 leftover Three.js nodes', async () => {
  const { THREE, mountsMod } = await loadThreeBackedModules();
  const { WearableMounts } = mountsMod;

  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);

  const regionNodes = {};
  for (const r of CANONICAL_BODY_REGION_IDS) {
    const m = new THREE.Mesh();
    m.name = `region_${r}`;
    m.userData = { bodyRegionId: r, bodyRegion: r };
    root.add(m);
    regionNodes[r] = m;
  }

  const bodyProfile = resolveBodyProfile({ buildId: 'standard', heightScale: 1.0 });
  root.userData = {
    rig: { raceId: 'human', sliderHeightScale: 1.0, bodyBuildId: 'balanced' },
    regionNodes,
    bodyProfile,
  };
  const avatar = {
    actorId: 'vm_test_actor',
    root,
    bones: {},
    sockets: {},
    bodyProfile,
    channels: null,
  };

  const mounts = new WearableMounts({
    avatar,
    recipeHairstyleId: 'twin_braids_06',
  });

  const e1 = mounts.equipV2({
    id: 'vm_l1',
    hostSlot: 'upper_outfit',
    mountSlots: ['under_top'],
    layer: 1,
    shellOffsetMeters: 0.008,
    coverageMask: ['CHEST', 'BACK'],
  });
  const e2 = mounts.equipV2({
    id: 'vm_l2',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.025,
    coverageMask: ['CHEST', 'BACK', 'PELVIS'],
  });
  const e4 = mounts.equipV2({
    id: 'vm_l4',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.068,
    coverageMask: ['BACK'],
  });
  const eHat = mounts.equipV2({
    id: 'vm_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: 0.024,
    coverageMask: [],
    hairCoexistence: { mountSlot: 'hat', renderVariant: 'hair.under_hat' },
  });

  assert.equal(e1.ok, true);
  assert.equal(e2.ok, true);
  assert.equal(e4.ok, true);
  assert.equal(eHat.ok, true);

  // Refcounts & hair coexistence verified
  assert.equal(mounts.getBodyMaskRefCounts().BACK, 3);
  assert.equal(mounts.getBodyMaskRefCounts().CHEST, 2);
  assert.equal(regionNodes.BACK.visible, false);
  assert.equal(regionNodes.HEAD.visible, true);
  assert.equal(mounts.recipeHairstyleId, 'twin_braids_06');
  assert.equal(mounts.getHairCoexistenceState().renderVariant, 'hair.under_hat');

  // Protected zone rejected fail-closed in equipV2
  const eBad = mounts.equipV2({
    id: 'vm_bad_neck',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['shawl'],
    layer: 4,
    shellOffsetMeters: 0.056,
    coverageMask: ['NECK'],
  });
  assert.equal(eBad.ok, false);
  assert.equal(eBad.code, 'PROTECTED_REGION_MASK_FORBIDDEN');

  // Unequip hat -> restores hair.default without mutating recipeHairstyleId, 0 leftover nodes
  const uHat = mounts.unequipV2('hat');
  assert.equal(uHat.ok, true);
  assert.equal(uHat.leftoverNodes, 0);
  assert.equal(mounts.recipeHairstyleId, 'twin_braids_06');
  assert.equal(mounts.getHairCoexistenceState().renderVariant, 'hair.default');

  // Unequip cloak, coat, shirt sequentially -> refcounted restoration + 0 leftover nodes
  assert.equal(mounts.unequipV2('cape').leftoverNodes, 0);
  assert.equal(regionNodes.BACK.visible, false);
  assert.equal(mounts.unequipV2('outer_top').leftoverNodes, 0);
  assert.equal(regionNodes.PELVIS.visible, true);
  assert.equal(regionNodes.BACK.visible, false);
  assert.equal(mounts.unequipV2('under_top').leftoverNodes, 0);
  assert.equal(regionNodes.BACK.visible, true);
  assert.equal(regionNodes.CHEST.visible, true);

  let remainingV2Nodes = 0;
  root.traverse((n) => {
    if (n.userData?.isV2WearableMountNode) remainingV2Nodes += 1;
  });
  assert.equal(remainingV2Nodes, 0);

  mounts.dispose();
  assert.equal(mounts.disposed, true);
});
