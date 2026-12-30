/**
 * @file src/engine/hybrid/RenderDomainPolicy.js
 * Wave 7 Track A (W7-A) — Route C Hybrid Rendering Domain Policy & Budget Gate.
 *
 * Implements V20 Dimension 3.5.5 & Section 9.2 domain-partitioned rendering governance:
 * - Preserves strict `validateNoSmoothPrimitives` enforcement on `VOXEL_STRUCTURE`
 *   (buildings, terrain, stone, furniture, props, rigid character body/armor).
 * - Whitelists 5 Route C hybrid continuous/flexible domains with explicit geometry
 *   whitelists, triangle/vertex/draw-call/transparent-pass budgets, material whitelists,
 *   zero-CSS-blur enforcement, and mandatory GPU resource disposal tracking.
 *
 * Unknown render domains are strictly rejected by default.
 */

import {
  FORBIDDEN_SMOOTH_PRIMITIVES,
  validateNoSmoothPrimitives,
} from '../../contracts/validators.js';

export const ROUTE_C_POLICY_VERSION = 'route_c_v1';

/**
 * Canonical V20 Route C Render Domains.
 */
export const RENDER_DOMAINS = Object.freeze({
  VOXEL_STRUCTURE: 'VOXEL_STRUCTURE',
  FLUID_WATER: 'FLUID_WATER',
  ATMOSPHERE_FOG: 'ATMOSPHERE_FOG',
  SOFT_CLOTH: 'SOFT_CLOTH',
  FACIAL_EXPRESSION: 'FACIAL_EXPRESSION',
  SPELL_VFX: 'SPELL_VFX',
});

export const RENDER_DOMAIN_LIST = Object.freeze(Object.values(RENDER_DOMAINS));

export const WHITELISTED_HYBRID_DOMAINS = Object.freeze([
  RENDER_DOMAINS.FLUID_WATER,
  RENDER_DOMAINS.ATMOSPHERE_FOG,
  RENDER_DOMAINS.SOFT_CLOTH,
  RENDER_DOMAINS.FACIAL_EXPRESSION,
  RENDER_DOMAINS.SPELL_VFX,
]);

const VALID_DOMAIN_SET = new Set(RENDER_DOMAIN_LIST);
const FORBIDDEN_SMOOTH_SET = new Set(FORBIDDEN_SMOOTH_PRIMITIVES);
const CSS_BLUR_REGEX = /\bblur\s*\(/i;

function deepFreeze(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  Object.freeze(obj);
  for (const val of Object.values(obj)) {
    if (val && typeof val === 'object' && !Object.isFrozen(val)) {
      deepFreeze(val);
    }
  }
  return obj;
}

/**
 * Per-domain geometry, material, transparency, and budget policy table.
 * Aligned with V20 Art Bible Section 3.5.5, 3.6, and Blueprint Section 9.2.
 */
export const RENDER_DOMAIN_POLICIES = deepFreeze({
  [RENDER_DOMAINS.VOXEL_STRUCTURE]: {
    domain: RENDER_DOMAINS.VOXEL_STRUCTURE,
    strictVoxel: true,
    allowSmoothPrimitives: false,
    allowedGeometryTypes: ['BufferGeometry', 'BoxGeometry'],
    allowedMaterialTypes: [
      'MeshStandardMaterial',
      'MeshLambertMaterial',
      'MeshBasicMaterial',
      'ShaderMaterial',
    ],
    maxTriangles: 50000,
    maxVertices: 65000,
    maxDrawCalls: 16,
    maxTransparentPasses: 1,
    forbidCssBlur: true,
    requiresDisposalTracking: false,
    description:
      'Strict micro-voxel solid structures: terrain, buildings, stone, props, furniture, and rigid character bodies/armor.',
  },
  [RENDER_DOMAINS.FLUID_WATER]: {
    domain: RENDER_DOMAINS.FLUID_WATER,
    strictVoxel: false,
    allowSmoothPrimitives: true,
    allowedGeometryTypes: [
      'BufferGeometry',
      'PlaneGeometry',
      'CylinderGeometry',
      'CircleGeometry',
      'RingGeometry',
    ],
    allowedMaterialTypes: [
      'ShaderMaterial',
      'MeshStandardMaterial',
      'SpriteMaterial',
      'MeshBasicMaterial',
    ],
    maxTriangles: 12000,
    maxVertices: 16000,
    maxDrawCalls: 16,
    maxTransparentPasses: 16,
    forbidCssBlur: true,
    requiresDisposalTracking: true,
    description:
      'Continuous fluid surfaces: Flow Map rivers, lakes, ocean swells, curved waterfall ribbons, and plunge splash mist.',
  },
  [RENDER_DOMAINS.ATMOSPHERE_FOG]: {
    domain: RENDER_DOMAINS.ATMOSPHERE_FOG,
    strictVoxel: false,
    allowSmoothPrimitives: true,
    allowedGeometryTypes: [
      'BufferGeometry',
      'PlaneGeometry',
      'ConeGeometry',
      'CylinderGeometry',
      'CircleGeometry',
    ],
    allowedMaterialTypes: [
      'ShaderMaterial',
      'SpriteMaterial',
      'PointsMaterial',
      'MeshBasicMaterial',
      'MeshLambertMaterial',
    ],
    maxTriangles: 8000,
    maxVertices: 16000,
    maxDrawCalls: 12,
    maxTransparentPasses: 12,
    forbidCssBlur: true,
    requiresDisposalTracking: true,
    description:
      'Continuous atmospheric media: 3-tier height fog volumes, valley mist bands, sun shafts, and instanced GPU weather fields.',
  },
  [RENDER_DOMAINS.SOFT_CLOTH]: {
    domain: RENDER_DOMAINS.SOFT_CLOTH,
    strictVoxel: false,
    allowSmoothPrimitives: true,
    allowedGeometryTypes: ['BufferGeometry', 'PlaneGeometry'],
    allowedMaterialTypes: [
      'MeshStandardMaterial',
      'MeshLambertMaterial',
      'MeshBasicMaterial',
      'ShaderMaterial',
    ],
    maxTriangles: 1024,
    maxVertices: 1024,
    maxDrawCalls: 2,
    maxTransparentPasses: 1,
    forbidCssBlur: true,
    requiresDisposalTracking: true,
    description:
      'Constrained Verlet/spring ribbon grids for capes, skirt hems, scarves, banners, and secondary hair strands.',
  },
  [RENDER_DOMAINS.FACIAL_EXPRESSION]: {
    domain: RENDER_DOMAINS.FACIAL_EXPRESSION,
    strictVoxel: false,
    allowSmoothPrimitives: true,
    allowedGeometryTypes: [
      'BufferGeometry',
      'PlaneGeometry',
      'CircleGeometry',
      'RingGeometry',
    ],
    allowedMaterialTypes: [
      'MeshBasicMaterial',
      'MeshStandardMaterial',
      'MeshLambertMaterial',
      'ShaderMaterial',
    ],
    maxTriangles: 256,
    maxVertices: 512,
    // 14 base eye/brow/mouth overlays + 2 Option-A closedLash + 1 batched CheekBlushPair = 17 draw calls (+1 headroom).
    maxDrawCalls: 18,
    maxTransparentPasses: 6,
    forbidCssBlur: true,
    requiresDisposalTracking: true,
    description:
      'Lightweight independent facial expression overlays: eyes, irises, eyelids, lashes, brows, catchlights, mouths, and cheek blush.',
  },
  [RENDER_DOMAINS.SPELL_VFX]: {
    domain: RENDER_DOMAINS.SPELL_VFX,
    strictVoxel: false,
    allowSmoothPrimitives: true,
    allowedGeometryTypes: [
      'BufferGeometry',
      'PlaneGeometry',
      'RingGeometry',
      'CircleGeometry',
      'SphereGeometry',
      'CylinderGeometry',
      'ConeGeometry',
      'TubeGeometry',
    ],
    allowedMaterialTypes: [
      'ShaderMaterial',
      'MeshBasicMaterial',
      'PointsMaterial',
      'SpriteMaterial',
      'LineBasicMaterial',
    ],
    maxTriangles: 4096,
    maxVertices: 6144,
    maxDrawCalls: 10,
    maxTransparentPasses: 8,
    forbidCssBlur: true,
    requiresDisposalTracking: true,
    description:
      'Stylized spell language primitives: arcane ribbons, ward shields, ground sigil rings, and impact pulses.',
  },
});

/**
 * Returns true if `domain` is a recognized canonical RENDER_DOMAINS value.
 */
export function isValidRenderDomain(domain) {
  return typeof domain === 'string' && VALID_DOMAIN_SET.has(domain);
}

/**
 * Returns the frozen policy for a canonical domain, or null if unknown.
 */
export function getRenderDomainPolicy(domain) {
  if (!isValidRenderDomain(domain)) return null;
  return RENDER_DOMAIN_POLICIES[domain];
}

/**
 * Reads the assigned render domain from an Object3D or descriptor.
 */
export function getObjectRenderDomain(object3D) {
  if (!object3D || typeof object3D !== 'object') return null;
  const candidate = object3D.userData?.renderDomain ?? object3D.renderDomain ?? null;
  return isValidRenderDomain(candidate) ? candidate : null;
}

/**
 * Collects unique owned geometries, materials, and referenced textures from an Object3D subtree.
 */
function collectDisposableResources(root) {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();

  const inspectMat = (mat) => {
    if (!mat || typeof mat !== 'object') return;
    materials.add(mat);
    for (const key of ['map', 'alphaMap', 'normalMap', 'roughnessMap', 'emissiveMap']) {
      const tex = mat[key];
      if (tex && tex.isTexture) textures.add(tex);
    }
    if (mat.uniforms && typeof mat.uniforms === 'object') {
      for (const u of Object.values(mat.uniforms)) {
        if (u && u.value && u.value.isTexture) {
          textures.add(u.value);
        }
      }
    }
  };

  const visit = (node) => {
    if (!node || typeof node !== 'object') return;
    if (node.geometry && typeof node.geometry === 'object') {
      geometries.add(node.geometry);
    }
    if (Array.isArray(node.material)) {
      for (const m of node.material) inspectMat(m);
    } else if (node.material) {
      inspectMat(node.material);
    }
    if (Array.isArray(node.children)) {
      for (const child of node.children) visit(child);
    }
  };

  visit(root);
  return { geometries, materials, textures };
}

/**
 * Tags a Three.js Object3D (and optionally its children) with a canonical Route C
 * render domain and attaches deterministic GPU disposal tracking metadata.
 *
 * Throws on invalid/unknown domains so unregistered domains cannot silently bypass validation.
 */
export function tagRenderDomain(object3D, domain, options = {}) {
  if (!object3D || typeof object3D !== 'object') {
    throw new TypeError('tagRenderDomain requires a valid Object3D or descriptor object');
  }
  if (!isValidRenderDomain(domain)) {
    throw new RangeError(
      `Unknown renderDomain "${String(domain)}". Expected one of: ${RENDER_DOMAIN_LIST.join(', ')}`
    );
  }

  const propagate = options.propagate !== false;
  const overwriteChildren = options.overwriteChildren === true;
  const trackDisposal = options.trackDisposal !== false;
  const metadata = options.metadata && typeof options.metadata === 'object' ? options.metadata : null;

  const applyTag = (node, isRoot) => {
    if (!node || typeof node !== 'object') return;
    if (!node.userData || typeof node.userData !== 'object') {
      node.userData = {};
    }
    if (isRoot || overwriteChildren || !isValidRenderDomain(node.userData.renderDomain)) {
      node.userData.renderDomain = domain;
      node.userData.routeCVersion = ROUTE_C_POLICY_VERSION;
      if (metadata) {
        node.userData.renderDomainMeta = { ...metadata };
      }
    }
    if (propagate && Array.isArray(node.children)) {
      for (const child of node.children) {
        applyTag(child, false);
      }
    }
  };

  applyTag(object3D, true);

  if (trackDisposal) {
    const owned = collectDisposableResources(object3D);
    object3D.userData.disposable = true;
    object3D.userData.hybridDisposal = {
      domain,
      trackedGeometries: owned.geometries.size,
      trackedMaterials: owned.materials.size,
      trackedTextures: owned.textures.size,
      disposed: false,
    };
  }

  return object3D;
}

/**
 * Disposes all geometries, materials, and owned textures on a domain-tagged Object3D subtree.
 * Safe to call repeatedly (idempotent).
 */
export function disposeRenderDomainObject(object3D, options = {}) {
  if (!object3D || typeof object3D !== 'object') {
    return { geometriesDisposed: 0, materialsDisposed: 0, texturesDisposed: 0 };
  }

  const disposeTextures = options.disposeTextures !== false;
  const owned = collectDisposableResources(object3D);
  let geometriesDisposed = 0;
  let materialsDisposed = 0;
  let texturesDisposed = 0;

  for (const geo of owned.geometries) {
    if (typeof geo.dispose === 'function') {
      geo.dispose();
      geometriesDisposed += 1;
    }
  }
  for (const mat of owned.materials) {
    if (typeof mat.dispose === 'function') {
      mat.dispose();
      materialsDisposed += 1;
    }
  }
  if (disposeTextures) {
    for (const tex of owned.textures) {
      if (typeof tex.dispose === 'function') {
        tex.dispose();
        texturesDisposed += 1;
      }
    }
  }

  if (object3D.userData && typeof object3D.userData === 'object') {
    if (!object3D.userData.hybridDisposal || typeof object3D.userData.hybridDisposal !== 'object') {
      object3D.userData.hybridDisposal = {};
    }
    object3D.userData.hybridDisposal.disposed = true;
  }

  return { geometriesDisposed, materialsDisposed, texturesDisposed };
}

/**
 * Helper to create a lightweight disposal tracker for controllers/rigs.
 */
export function createDisposalRegistry(domain = null) {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  const callbacks = new Set();
  let disposed = false;

  return {
    domain,
    get disposed() {
      return disposed;
    },
    trackGeometry(geo) {
      if (geo && typeof geo.dispose === 'function') geometries.add(geo);
      return geo;
    },
    trackMaterial(mat) {
      if (mat && typeof mat.dispose === 'function') materials.add(mat);
      return mat;
    },
    trackTexture(tex) {
      if (tex && typeof tex.dispose === 'function') textures.add(tex);
      return tex;
    },
    onDispose(fn) {
      if (typeof fn === 'function') callbacks.add(fn);
      return fn;
    },
    getCounts() {
      return {
        geometries: geometries.size,
        materials: materials.size,
        textures: textures.size,
        disposed,
      };
    },
    dispose() {
      if (disposed) return { geometriesDisposed: 0, materialsDisposed: 0, texturesDisposed: 0 };
      disposed = true;
      let geometriesDisposed = 0;
      let materialsDisposed = 0;
      let texturesDisposed = 0;

      for (const fn of callbacks) {
        fn();
      }
      callbacks.clear();

      for (const geo of geometries) {
        geo.dispose();
        geometriesDisposed += 1;
      }
      geometries.clear();

      for (const mat of materials) {
        mat.dispose();
        materialsDisposed += 1;
      }
      materials.clear();

      for (const tex of textures) {
        tex.dispose();
        texturesDisposed += 1;
      }
      textures.clear();

      return { geometriesDisposed, materialsDisposed, texturesDisposed };
    },
  };
}

function getGeometryTypeName(geometry) {
  if (!geometry || typeof geometry !== 'object') return 'UnknownGeometry';
  if (typeof geometry.type === 'string' && geometry.type.length > 0) {
    return geometry.type;
  }
  if (geometry.constructor && typeof geometry.constructor.name === 'string') {
    return geometry.constructor.name;
  }
  return 'UnknownGeometry';
}

function getMaterialTypeName(material) {
  if (!material || typeof material !== 'object') return 'UnknownMaterial';
  if (typeof material.type === 'string' && material.type.length > 0) {
    return material.type;
  }
  if (material.constructor && typeof material.constructor.name === 'string') {
    return material.constructor.name;
  }
  return 'UnknownMaterial';
}

function countGeometryStats(node) {
  if (node.isSprite) {
    return { triangles: 2, vertices: 4 };
  }
  const geo = node.geometry;
  if (!geo || typeof geo !== 'object') {
    return { triangles: 0, vertices: 0 };
  }
  const posAttr = geo.attributes?.position;
  const vertexCount = posAttr && Number.isFinite(posAttr.count) ? posAttr.count : 0;
  let baseTriangles = 0;
  if (geo.index && Number.isFinite(geo.index.count)) {
    baseTriangles = Math.floor(geo.index.count / 3);
  } else if (node.isPoints) {
    baseTriangles = 0;
  } else if (node.isLine) {
    baseTriangles = 0;
  } else {
    baseTriangles = Math.floor(vertexCount / 3);
  }
  const instances =
    node.isInstancedMesh && Number.isFinite(node.count) && node.count >= 0 ? node.count : 1;
  return {
    triangles: baseTriangles * instances,
    vertices: vertexCount * (node.isInstancedMesh ? 1 : 1),
    effectiveVertices: vertexCount * instances,
  };
}

function detectCssBlurViolation(value, path, errors, seen = new WeakSet()) {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') {
    if (CSS_BLUR_REGEX.test(value)) {
      errors.push({
        path,
        code: 'CSS_BLUR_FORBIDDEN',
        message: `CSS blur filter ("${value}") is strictly forbidden across all Route C render domains`,
      });
      return true;
    }
    return false;
  }
  if (typeof value !== 'object') return false;
  if (seen.has(value)) return false;
  seen.add(value);

  // Skip Three.js geometry/buffer typed arrays to keep traversal fast
  if (ArrayBuffer.isView(value) || value.isBufferGeometry || value.isTexture) {
    return false;
  }

  let found = false;
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      if (detectCssBlurViolation(value[i], `${path}[${i}]`, errors, seen)) found = true;
    }
    return found;
  }
  for (const key of ['filter', 'backdropFilter', 'webkitBackdropFilter', 'cssFilter', 'style', 'cssStyle']) {
    if (key in value) {
      if (detectCssBlurViolation(value[key], `${path}.${key}`, errors, seen)) found = true;
    }
  }
  return found;
}

/**
 * Validates a Three.js Object3D hierarchy (or plain geometry descriptor) against the
 * Route C domain policy.
 *
 * - For `VOXEL_STRUCTURE`: enforces strict `validateNoSmoothPrimitives` (from
 *   `src/contracts/validators.js`) plus optional triangle/vertex/draw-call budgets.
 * - For whitelisted Route C domains (`FLUID_WATER`, `ATMOSPHERE_FOG`, `SOFT_CLOTH`,
 *   `FACIAL_EXPRESSION`, `SPELL_VFX`): enforces geometry type whitelist, material
 *   whitelist, explicit triangle/vertex/draw-call/transparent-pass budgets, zero CSS
 *   blur, and GPU disposal tracking.
 *
 * @param {object} object3D - Three.js Object3D/Mesh/Group/InstancedMesh/Sprite or descriptor.
 * @param {string} [domain] - Explicit RENDER_DOMAINS key; falls back to `object3D.userData.renderDomain`.
 * @param {object} [opts] - Optional budget overrides and checks.
 * @returns {{ ok: boolean, domain: string|null, policy: object|null, errors: Array, stats: object }}
 */
export function validateMeshByRenderDomain(object3D, domain = undefined, opts = {}) {
  const errors = [];
  const resolvedDomain = domain ?? getObjectRenderDomain(object3D);
  const policy = getRenderDomainPolicy(resolvedDomain);

  const stats = {
    meshCount: 0,
    drawCalls: 0,
    triangles: 0,
    vertices: 0,
    transparentPasses: 0,
    geometryTypes: [],
    materialTypes: [],
    hasDisposalTracking: false,
    usesCssBlur: false,
  };

  if (!object3D || typeof object3D !== 'object') {
    errors.push({
      path: 'object3D',
      code: 'INVALID_OBJECT3D',
      message: 'validateMeshByRenderDomain requires a non-null Object3D or geometry descriptor',
    });
    return { ok: false, domain: resolvedDomain ?? null, policy, errors, stats };
  }

  if (!policy) {
    errors.push({
      path: 'renderDomain',
      code: 'UNKNOWN_RENDER_DOMAIN',
      message: `Unregistered or missing renderDomain "${String(resolvedDomain)}". Unknown domains are rejected by default.`,
    });
    return { ok: false, domain: resolvedDomain ?? null, policy: null, errors, stats };
  }

  const maxTriangles = Number.isFinite(opts.maxTriangles) ? opts.maxTriangles : policy.maxTriangles;
  const maxVertices = Number.isFinite(opts.maxVertices) ? opts.maxVertices : policy.maxVertices;
  const maxDrawCalls = Number.isFinite(opts.maxDrawCalls) ? opts.maxDrawCalls : policy.maxDrawCalls;
  const maxTransparentPasses = Number.isFinite(opts.maxTransparentPasses)
    ? opts.maxTransparentPasses
    : policy.maxTransparentPasses;
  const requireDisposalTracking =
    typeof opts.requireDisposalTracking === 'boolean'
      ? opts.requireDisposalTracking
      : policy.requiresDisposalTracking;

  const allowedGeoSet = new Set(policy.allowedGeometryTypes);
  const allowedMatSet = new Set(policy.allowedMaterialTypes);
  const geoTypeSet = new Set();
  const matTypeSet = new Set();

  // Check top-level CSS blur options or userData
  if (detectCssBlurViolation(opts, 'opts', errors)) {
    stats.usesCssBlur = true;
  }

  // Disposal tracking check (either controller/wrapper .dispose(), userData.hybridDisposal, or explicit flag)
  stats.hasDisposalTracking = Boolean(
    typeof object3D.dispose === 'function' ||
      object3D.userData?.disposable === true ||
      (object3D.userData?.hybridDisposal && typeof object3D.userData.hybridDisposal === 'object') ||
      opts.disposalTracker
  );

  // If caller passed a plain non-Object3D descriptor (e.g. from unit test or manifest)
  const isThreeObject = Boolean(
    object3D.isObject3D || object3D.isMesh || object3D.isSprite || object3D.isPoints || object3D.isLine || Array.isArray(object3D.children)
  );

  if (!isThreeObject) {
    if (policy.strictVoxel) {
      const res = validateNoSmoothPrimitives(object3D, 'descriptor');
      if (!res.ok) errors.push(...res.errors);
    }
    if (detectCssBlurViolation(object3D, 'descriptor', errors)) {
      stats.usesCssBlur = true;
    }
    if (requireDisposalTracking && !stats.hasDisposalTracking) {
      errors.push({
        path: 'descriptor.disposal',
        code: 'MISSING_DISPOSAL_TRACKING',
        message: `Domain "${resolvedDomain}" requires explicit GPU disposal tracking (tag via tagRenderDomain or provide dispose())`,
      });
    }
    return { ok: errors.length === 0, domain: resolvedDomain, policy, errors, stats };
  }

  // Traverse Three.js scene graph
  const walk = (node, nodePath) => {
    if (!node || typeof node !== 'object') return;

    if (node.userData && detectCssBlurViolation(node.userData, `${nodePath}.userData`, errors)) {
      stats.usesCssBlur = true;
    }

    // Check child domain mismatch when explicitly tagged with a different domain (skip unless mismatching strictness)
    const isRenderable = Boolean(
      node.isMesh || node.isInstancedMesh || node.isSprite || node.isPoints || node.isLine
    );

    if (isRenderable) {
      stats.meshCount += 1;
      stats.drawCalls += 1;

      const geoType = node.isSprite ? 'PlaneGeometry' : getGeometryTypeName(node.geometry);
      geoTypeSet.add(geoType);

      const geoStats = countGeometryStats(node);
      stats.triangles += geoStats.triangles;
      stats.vertices += geoStats.vertices;

      if (policy.strictVoxel) {
        // Strict VOXEL_STRUCTURE gate via canonical validateNoSmoothPrimitives
        const probe = {
          geometryType: geoType,
          constructorName: node.geometry?.constructor?.name || '',
          usesSmoothPrimitives: node.userData?.usesSmoothPrimitives === true,
          geometryMode: node.userData?.geometryMode || '',
          geometryPrimitives: node.userData?.geometryPrimitives || [],
        };
        const smoothCheck = validateNoSmoothPrimitives(probe, `${nodePath}.geometry`);
        if (!smoothCheck.ok) {
          errors.push(...smoothCheck.errors);
        } else if (FORBIDDEN_SMOOTH_SET.has(geoType)) {
          errors.push({
            path: `${nodePath}.geometry`,
            code: 'SMOOTH_PRIMITIVE_FORBIDDEN',
            message: `Smooth primitive "${geoType}" is forbidden in VOXEL_STRUCTURE`,
          });
        }
      } else {
        // Whitelisted Route C domain geometry whitelist check
        if (!allowedGeoSet.has(geoType)) {
          errors.push({
            path: `${nodePath}.geometry`,
            code: 'GEOMETRY_NOT_WHITELISTED',
            message: `Geometry type "${geoType}" is not whitelisted for render domain "${resolvedDomain}" (allowed: ${policy.allowedGeometryTypes.join(', ')})`,
          });
        }
      }

      // Material whitelist & sanity validation
      const mats = Array.isArray(node.material)
        ? node.material
        : node.material
          ? [node.material]
          : [];
      for (let i = 0; i < mats.length; i += 1) {
        const mat = mats[i];
        const matPath = mats.length > 1 ? `${nodePath}.material[${i}]` : `${nodePath}.material`;
        const matType = getMaterialTypeName(mat);
        matTypeSet.add(matType);

        if (!allowedMatSet.has(matType)) {
          errors.push({
            path: matPath,
            code: 'MATERIAL_NOT_WHITELISTED',
            message: `Material type "${matType}" is not whitelisted for render domain "${resolvedDomain}"`,
          });
        }
        if (mat && mat.transparent === true) {
          stats.transparentPasses += 1;
        }
        if (mat && typeof mat.opacity === 'number' && !Number.isFinite(mat.opacity)) {
          errors.push({
            path: `${matPath}.opacity`,
            code: 'INVALID_MATERIAL_OPACITY',
            message: 'Material opacity must be a finite number',
          });
        }
        if (mat && mat.userData && detectCssBlurViolation(mat.userData, `${matPath}.userData`, errors)) {
          stats.usesCssBlur = true;
        }
      }
    }

    if (Array.isArray(node.children)) {
      for (let i = 0; i < node.children.length; i += 1) {
        const child = node.children[i];
        const childName = child?.name ? `${nodePath}.${child.name}` : `${nodePath}.children[${i}]`;
        walk(child, childName);
      }
    }
  };

  walk(object3D, object3D.name || 'root');

  stats.geometryTypes = Array.from(geoTypeSet);
  stats.materialTypes = Array.from(matTypeSet);

  // Enforce explicit budgets
  if (stats.triangles > maxTriangles) {
    errors.push({
      path: 'budget.triangles',
      code: 'OVER_TRIANGLE_BUDGET',
      message: `Mesh triangle count (${stats.triangles}) exceeds domain "${resolvedDomain}" cap (${maxTriangles})`,
    });
  }
  if (stats.vertices > maxVertices) {
    errors.push({
      path: 'budget.vertices',
      code: 'OVER_VERTEX_BUDGET',
      message: `Mesh vertex count (${stats.vertices}) exceeds domain "${resolvedDomain}" cap (${maxVertices})`,
    });
  }
  if (stats.drawCalls > maxDrawCalls) {
    errors.push({
      path: 'budget.drawCalls',
      code: 'OVER_DRAW_CALL_BUDGET',
      message: `Draw call count (${stats.drawCalls}) exceeds domain "${resolvedDomain}" cap (${maxDrawCalls})`,
    });
  }
  if (stats.transparentPasses > maxTransparentPasses) {
    errors.push({
      path: 'budget.transparentPasses',
      code: 'OVER_TRANSPARENT_PASS_BUDGET',
      message: `Transparent pass count (${stats.transparentPasses}) exceeds domain "${resolvedDomain}" cap (${maxTransparentPasses})`,
    });
  }

  if (requireDisposalTracking && !stats.hasDisposalTracking) {
    errors.push({
      path: 'disposal',
      code: 'MISSING_DISPOSAL_TRACKING',
      message: `Domain "${resolvedDomain}" requires disposal tracking (tag with tagRenderDomain or provide dispose())`,
    });
  }

  return {
    ok: errors.length === 0,
    domain: resolvedDomain,
    policy,
    errors,
    stats,
  };
}
