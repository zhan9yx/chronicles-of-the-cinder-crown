import * as THREE from 'three';
import {
  GarmentFitResolver, createContractCharacterRig3D, resolveMonotonicSlotOffsets,
  ALL_18_BODY_PARTITIONS, CANONICAL_17_BODY_REGIONS, ALWAYS_PROTECTED_PARTITIONS,
  CANONICAL_30_MOUNT_SLOTS, CANONICAL_HOST_SLOTS, normalizeShellLayer,
  createBodyMaskRefCounter, resolveGarmentSlotMappingV2, resolveGarmentFitV2,
} from '../physics/GarmentFitResolver.js';
import {
  EXCLUSIVE_ATTACH_CHANNELS, RigAttachmentResolver, extractRigidBoneMatrix4,
  solveRigidSocketMatrix4, toThreeMatrix4, validateAttachmentMatrix,
} from '../physics/RigAttachmentResolver.js';
import { SoftClothSim } from '../engine/hybrid/SoftClothAttachment3D.js';
import { copyVoxelGeometry } from '../core/asset_runtime/SpecialMaterialChannels.js';
import { inspectWearableDescriptor, validateWearableBuffer } from '../core/creature_motion/BodyBindings.js';
import { resolveHairCoexistenceState } from './AppearanceComponents.js';
import { compileDrapeZones } from './DrapeZones.js';
import { selectDrapeMode } from './DrapeCadence.js';
import slotMappingData from '../../data/characters/slot_mapping.json' with { type: 'json' };

export {
  CANONICAL_30_MOUNT_SLOTS,
  CANONICAL_HOST_SLOTS,
  createBodyMaskRefCounter,
  resolveGarmentSlotMappingV2,
  resolveGarmentFitV2,
};

export const HEADWEAR_MOUNT_SLOTS = Object.freeze([
  ...(slotMappingData.hairVsHeadwearPolicy?.headwearMountSlots || ['hat', 'helmet', 'crown']),
]);
const HEADWEAR_MOUNT_SLOT_SET = new Set(HEADWEAR_MOUNT_SLOTS);

const fail = (code,reasonZh,target = null,detail = null,reason = code.toLowerCase()) =>
  Object.freeze({ok:false,code,reason,reasonZh,target,detail});
const validId = id => typeof id === 'string' && id.trim().length > 0;
function requireValid(ok, code, message, target = null, detail = null, reason) {
  if (!ok) throw Object.assign(new Error(message),{code,target,detail,reason});
}
const labelTarget = (base, target) => target ? `${base}: ${target}` : base;

function mask(regions = []) {
  if (regions instanceof Uint32Array)
    return CANONICAL_17_BODY_REGIONS.filter((_,i) => (regions[0] & (1 << i)) !== 0);
  requireValid(Array.isArray(regions) && regions.every(r => ALL_18_BODY_PARTITIONS.includes(r)),
    'INVALID_REGION','衣物遮罩区域无效');
  return regions;
}

function normalize(descriptor,avatar) {
  const meta = descriptor?.garmentMeta ?? descriptor;
  const itemId = descriptor?.itemId ?? meta?.id, slot = meta?.slot ?? descriptor?.slot;
  const isLegacy = descriptor && typeof descriptor === 'object' && descriptor.rigSchema !== 'voxel_v3_wearable' &&
    (descriptor.category === 'garment' || descriptor.garmentMeta != null || validId(slot));
  requireValid(descriptor?.rigSchema === 'voxel_v3_wearable' && validId(itemId) && validId(slot),
    'INVALID_DESCRIPTOR',
    isLegacy ? labelTarget('静态旧服饰缺少独立穿戴部件', itemId) : '需要可穿戴物件和有效栏位',
    validId(itemId) ? itemId : null,
    isLegacy ? 'missing voxel_v3_wearable descriptor' : null,
    isLegacy ? 'static_legacy_garment' : 'invalid_descriptor');
  const profile = descriptor.attachmentProfile;
  const parts = [];
  let panels = descriptor.clothPanels ?? [];
  if (descriptor.hybridRenderHints?.softClothZones?.length ||
      (Array.isArray(panels) && panels.some(p => p?.zoneId != null))) {
    const {zones,gaps} = compileDrapeZones({hints:descriptor.hybridRenderHints,panels,boneMap:descriptor.boneMap});
    requireValid(!gaps.length,'DRAPE_GAP',
      labelTarget('衣物软区缺少面片、固定边或挂点映射', gaps[0]?.zoneId),
      gaps[0]?.zoneId ?? null,gaps[0]?.reason ?? null);
    panels = zones.map(zone => zone.panel);
  }
  const hasSocket = id => {
    const node = avatar.sockets.get(id);
    if (!node) return false;
    for (let parent = node; parent; parent = parent.parent) {
      if (parent.userData.canonicalBoneId && avatar.bones.get(parent.userData.canonicalBoneId) !== parent) return false;
      if (parent === avatar.root) return true;
    }
    return false;
  };
  requireValid(meta.requiredBones == null || Array.isArray(meta.requiredBones),
    'INVALID_DESCRIPTOR','requiredBones 必须是数组',itemId);
  requireValid(descriptor.wearableParts == null ||
    (typeof descriptor.wearableParts === 'object' && !Array.isArray(descriptor.wearableParts)),
    'INVALID_BUFFER','wearableParts 必须是挂点映射',itemId);
  requireValid(panels == null || Array.isArray(panels),'INVALID_PANEL','clothPanels 必须是数组',itemId);
  for (const id of meta.requiredBones ?? [])
    requireValid(avatar.bones.has(id) && hasSocket(id),'MISSING_BONE',
      labelTarget('角色缺少所需骨骼', id),id,`required bone ${id} missing`);
  for (const [id,buffers] of Object.entries(descriptor.wearableParts ?? {})) {
    requireValid(hasSocket(id),'MISSING_SOCKET',labelTarget('衣物挂点不存在', id),id,`socket ${id} missing`);
    requireValid(Array.isArray(buffers),'INVALID_BUFFER',
      labelTarget('需要独立且不含展台的部件缓冲', id),id,`wearableParts.${id} must be an array`);
    for (const buffer of buffers) {
      const checked = validateWearableBuffer(buffer);
      requireValid(checked.ok,'INVALID_BUFFER',
        labelTarget('需要独立且不含展台的部件缓冲', id),id,checked.ok ? null : checked.detail);
      parts.push({id,source:checked.source,key:checked.materialKey});
    }
  }
  const inspection = inspectWearableDescriptor(
    {...descriptor,clothPanels:panels},
    {hasBone:id => avatar.bones.has(id) && hasSocket(id),hasSocket,panels},
  );
  for (const panel of Array.isArray(panels) ? panels : []) {
    requireValid(hasSocket(panel?.socketId),'MISSING_SOCKET',
      labelTarget('布料挂点不存在', panel?.socketId),panel?.socketId ?? null,'cloth panel socket missing');
    requireValid((panel.pinnedEdge ?? 'top') === 'top' && !panel.buffer?.userData?.isDisplayStand,
      'INVALID_PANEL',labelTarget('布料必须固定上缘', panel?.socketId),panel?.socketId ?? null);
  }
  requireValid(parts.length || panels.length,'EMPTY_WEARABLE',labelTarget('物件没有穿戴部件', itemId),itemId);
  if (profile) {
    requireValid(parts.length > 0,'INVALID_PROFILE','刚性挂接缺少实体部件',itemId);
    requireValid(profile.inheritScale === false && Array.isArray(profile.clearanceShapes) &&
      Array.isArray(profile.exclusiveChannels),'INVALID_PROFILE','手持件需要刚性挂接声明',itemId);
    for (const k of ['primary','secondary','stow']) {
      const id = profile[k+'Socket'], grip = profile[k+'Grip'];
      if (k !== 'primary' && id == null && grip == null) continue;
      requireValid(hasSocket(id),'MISSING_SOCKET',
        labelTarget('物件挂点不存在', id),id ?? null,`${k}Socket missing`);
      requireValid(grip && (grip.isMatrix4 || grip.length === 16 || grip.localMatrix?.length === 16 || grip.position)
        && validateAttachmentMatrix(toThreeMatrix4(grip)).ok,'INVALID_GRIP',
        labelTarget('持握矩阵无效', id),id ?? null);
    }
    requireValid(descriptor.mode !== 'stowed' || profile.stowSocket,'MISSING_SOCKET','缺少收纳挂点',itemId);
  }
  if (!inspection.ok) {
    const first = inspection.gaps[0];
    requireValid(false,first.reason.toUpperCase(),
      labelTarget('穿戴描述符校验失败', first.target),first.target,first.detail,first.reason);
  }
  const view = descriptor.firstPersonViewmodel ?? profile?.firstPersonViewmodel;
  if (view) {
    for (const value of [view.offset,view.euler]) if (value != null)
      requireValid(Array.isArray(value) && value.length === 3 && value.every(Number.isFinite),
        'INVALID_VIEWMODEL','手部变换无效');
    requireValid(Number.isFinite(view.scale ?? 1) && (view.scale ?? 1) > 0 && Number.isFinite(view.swayGain ?? 0.3),
      'INVALID_VIEWMODEL','手部缩放或摆幅无效');
  }
  const preserved = mask(meta.preserveMask);
  const coverageMask = mask(meta.coverageMask ?? meta.bodyMask).filter(r => !preserved.includes(r));
  const shellLayer = normalizeShellLayer(meta.layer ?? meta.shellLayer ?? 2).token;
  const exclusive = new Set(profile?.exclusiveChannels ?? meta.exclusiveChannels ?? descriptor.exclusiveChannels ?? []);
  const reserveSocket = id => {
    if (id === 'grip.L' || id === 'grip.R') exclusive.add('HAND_'+id.at(-1));
    if (id === 'back.high' || id === 'back.low') exclusive.add('BACK_CENTER');
    if (id === 'cape.root') exclusive.add('CAPE_VOLUME');
  };
  if (descriptor.mode === 'stowed' && profile) {
    exclusive.delete('HAND_L');
    exclusive.delete('HAND_R');
    reserveSocket(profile.stowSocket);
  } else if (profile) {
    reserveSocket(profile.primarySocket);
    reserveSocket(profile.secondarySocket);
  } else for (const {id} of parts) {
    requireValid(!id.startsWith('grip.'),'INVALID_PROFILE','手持件缺少持握声明');
    reserveSocket(id);
  }
  for (const panel of panels) reserveSocket(panel.socketId);
  requireValid([...exclusive].every(c => EXCLUSIVE_ATTACH_CHANNELS.includes(c)), 'INVALID_CHANNEL','占用通道无效');
  return {descriptor,itemId,id:itemId,slot,parts,panels,profile,exclusive:[...exclusive],coverageMask,shellLayer,
    shellOffsetMeters:meta.shellOffsetMeters ?? descriptor.shellOffsetMeters,
    tags:meta.tags ?? descriptor.tags ?? [],incompatible:meta.incompatibleTags ?? [],
    clearance:meta.clearanceByRegion ?? {}};
}

function panelGeometry(panel, avatar) {
  const spec = panel.buffer ?? panel;
  const cols = THREE.MathUtils.clamp(Math.round(spec.cols ?? panel.cols ?? 8),6,10);
  const rows = THREE.MathUtils.clamp(Math.round(spec.rows ?? panel.rows ?? 10),8,12);
  const positions = spec.positions ?? spec.attributes?.position?.array;
  const palette = spec.colors ?? spec.attributes?.color?.array;
  for (const data of [positions,palette]) if (data)
    requireValid(data.length === cols*rows*3 && data.every(Number.isFinite),'INVALID_PANEL','面片数据与行列数不符');
  const sx = avatar.bodyProfile.shoulderWidth/0.44, sy = avatar.bodyProfile.stature/1.76;
  const sim = new SoftClothSim({...spec,cols,rows,pinnedRows:1,anchorBone:panel.socketId,
    width:(spec.width ?? 0.44)*sx,length:(spec.length ?? 0.84)*sy});
  if (positions) {
    const point = new THREE.Vector3(), other = new THREE.Vector3();
    const scale = new THREE.Vector3(sx,sy,avatar.bodyProfile.chestDepth/0.24);
    for (let i = 0; i < positions.length; i += 3)
      point.fromArray(positions,i).multiply(scale).toArray(sim.rest,i);
    for (const link of sim.constraints) {
      point.fromArray(sim.rest,3*link.a);
      link.restLen = point.distanceTo(other.fromArray(sim.rest,3*link.b));
    }
    sim.reset();
  }
  const geometry = new THREE.BufferGeometry();
  const uv = [], colors = [], indices = [];
  const base = new THREE.Color(spec.colorPrimary ?? 0x275769);
  const trim = new THREE.Color(spec.colorSecondary ?? 0xe2ab60);
  for (let i = 0; i < sim.count; i++) {
    const x = i%cols, y = Math.floor(i/cols);
    uv.push(x/(cols-1),1-y/(rows-1));
    const edge = !x || x === cols-1 || !y || y === rows-1;
    colors.push(...(edge ? trim : base).toArray());
    if (x && y) indices.push(i-cols-1,i-1,i,i-cols-1,i,i-cols);
  }
  geometry.setAttribute('position',new THREE.BufferAttribute(sim.pos,3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(palette ?? colors,3));
  geometry.setAttribute('aFlow',new THREE.BufferAttribute(new Float32Array(sim.count*4),4));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return {geometry,sim,mode:'near',inverse:new THREE.Matrix4(),point:new THREE.Vector3()};
}

function stepPanel(panel,avatar,dt,distance,options) {
  const {mesh,sim,geometry,inverse,point} = panel;
  const {bones,root} = avatar;
  const {mode,reset} = selectDrapeMode({distanceM:distance,previous:panel.mode,
    paused:dt <= 0 || options.paused,visible:options.visible ?? root.visible});
  const {aFlow,position} = geometry.attributes;
  const speed = root.userData.speed ?? 0;
  if (reset) sim.prev.set(sim.pos);
  if (mode === 'near') {
    inverse.copy(mesh.matrixWorld).invert();
    for (const cap of sim.bodyCapsules) {
      if (!cap.id.startsWith('thigh_')) continue;
      const side = cap.id.at(-1);
      point.setFromMatrixPosition(bones['thigh.'+side].matrixWorld).applyMatrix4(inverse);
      cap.ax = point.x; cap.ay = point.y; cap.az = point.z;
      point.setFromMatrixPosition(bones['shin.'+side].matrixWorld).applyMatrix4(inverse);
      cap.bx = point.x; cap.by = point.y; cap.bz = point.z;
      cap.radius = avatar.bodyProfile.hipWidth*0.26;
    }
    sim.step(dt,{characterVelocity:{z:speed},cameraDistanceM:distance,
      wind:options.wind,angularVelocityY:options.angularVelocityY});
    position.needsUpdate = true;
    geometry.computeVertexNormals();
  } else if (mode === 'wind' && reset) {
    sim.pos.set(sim.rest);
    sim.prev.set(sim.pos);
    position.needsUpdate = true;
    geometry.computeVertexNormals();
  }
  if (mode === 'wind' || reset) {
    for (let i = 0; i < sim.count; i++)
      aFlow.setXYZW(i,mode === 'wind' && !sim.pinned[i] ? 1 : 0,speed,
        bones['thigh.L'].rotation.x,bones['thigh.R'].rotation.x);
    aFlow.needsUpdate = true;
  }
  panel.mode = mode;
  mesh.userData.clothMode = mode;
}

// The legacy solver consumes pivot-local metres. Convert into that frame only for the fit,
// then return to the anatomical socket and bake its morph once, before animation.
function fitShell(owner, item, part, geometry, clearance, index) {
  const frame = owner.avatar.frames[part.id];
  if (!frame) return;
  const {offset,scale,pivot} = frame;
  const reference = owner.reference;
  const [x,y,z] = offset;
  const fitId = [item.id,part.id,index,clearance,item.descriptor.lodLevel ?? 0].join('/');
  const template = owner.fitResolver.resolveFittedGarmentTemplate(reference,
    {garmentId:fitId,slotId:'socket_local',shellLayer:item.shellLayer},
    () => [{partName:part.id,targetPivot:pivot,geometry:geometry.translate(x,y,z)}],clearance);
  const fitted = template.parts[0].geometry;
  requireValid(fitted.attributes.position.count === geometry.attributes.position.count,
    'INCOMPATIBLE_TEMPLATE','衣物模板顶点数量不匹配');
  geometry.setAttribute('position',fitted.attributes.position.clone());
  geometry.translate(-x,-y,-z).scale(...scale);
  geometry.userData = {...geometry.userData,isFittedGarmentGeometry:true,
    fittedShellOffsetMeters:template.shellOffsetMeters,cacheKey:template.cacheKey};
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
}

function release(entry) {
  for (const {mesh} of entry.nodes) {
    mesh.removeFromParent();
    mesh.geometry?.dispose?.();
  }
  entry.nodes.length = 0;
  entry.cloth.length = 0;
}

// Solve once in socket space. Cancel any non-rigid scene ancestor after the host moves
// the character, without decomposing the compensating local matrix into lossy TRS.
function syncRigid(entry) {
  if (!entry.gripInverse) return;
  const {parent} = entry.nodes[0];
  const world = parent.matrixWorld;
  const local = entry.local.copy(world).invert();
  local.multiply(extractRigidBoneMatrix4(world,entry.rigid)).multiply(entry.gripInverse);
  for (const {mesh} of entry.nodes) {
    if (!mesh.userData.gripInverse) continue;
    mesh.matrix.copy(local);
    mesh.matrixWorldNeedsUpdate = true;
    mesh.updateMatrixWorld(true);
  }
}

export class WearableMounts {
  constructor({avatar,fitResolver,attachmentResolver,channels,recipeHairstyleId}) {
    this.avatar = avatar;
    this.channels = channels ?? avatar.channels;
    this.fitResolver = fitResolver ?? new GarmentFitResolver();
    this.ownsFit = !fitResolver;
    this.attachmentResolver = attachmentResolver ?? new RigAttachmentResolver();
    this.equipped = new Map();
    this._v2Items = new Map();
    this.mountSlots = new Map();
    this.layers = new Map([
      ['L1', new Map()],
      ['L2', new Map()],
      ['L3', new Map()],
      ['L4', new Map()],
    ]);
    this.bodyMaskRefCounter = createBodyMaskRefCounter();
    this.recipeHairstyleId =
      recipeHairstyleId !== undefined
        ? recipeHairstyleId
        : (avatar?.recipe?.hairstyleId ?? avatar?.root?.userData?.appearanceRecipe?.hairstyleId ?? null);
    this.hairCoexistence = resolveHairCoexistenceState({
      hairstyleId: this.recipeHairstyleId,
    });
    this.disposed = false;
    const rig = avatar.root.userData.rig;
    this.reference = createContractCharacterRig3D({raceId:rig.raceId,
      heightScale:rig.sliderHeightScale,bodyBuildId:rig.bodyBuildId});
    this.onDispose = () => this.dispose();
    this.onPose = () => {
      for (const entry of this.equipped.values()) syncRigid(entry);
    };
    avatar.root.addEventListener('avatar-pose',this.onPose);
    avatar.root.addEventListener('avatar-dispose',this.onDispose);
    this.mask = this.fitResolver.applyBodyMaskToRig(avatar.root,[]);
  }

  _recomputeV2IndicesAndHair() {
    this.mountSlots.clear();
    for (const map of this.layers.values()) map.clear();

    const allEntries = [];
    for (const entry of this.equipped.values()) {
      const slotInfo = resolveGarmentSlotMappingV2(entry.item.descriptor);
      const mounts = slotInfo.ok ? slotInfo.mountSlots : [entry.item.slot];
      const layerTok = entry.item.shellLayer || 'L2';
      allEntries.push({
        itemId: entry.item.id,
        hostSlot: slotInfo.ok ? slotInfo.hostSlot : entry.item.slot,
        mountSlots: mounts,
        layerToken: layerTok,
        descriptor: entry.item.descriptor,
        entry,
      });
    }
    for (const v2Entry of this._v2Items.values()) {
      allEntries.push({
        itemId: v2Entry.itemId,
        hostSlot: v2Entry.hostSlot,
        mountSlots: v2Entry.mountSlots,
        layerToken: v2Entry.layerToken,
        descriptor: v2Entry.descriptor,
        entry: v2Entry,
      });
    }

    let headwearMountSlot = null;
    let activeHeadwearItemId = null;
    let requestedVariant = null;
    let hiddenHairRegions = null;
    const headwearPriority = { crown: 1, hat: 2, helmet: 3 };

    for (const rec of allEntries) {
      const layerMap = this.layers.get(rec.layerToken);
      if (layerMap) layerMap.set(rec.itemId, rec.entry);
      for (const ms of rec.mountSlots) {
        this.mountSlots.set(ms, rec.entry);
        if (HEADWEAR_MOUNT_SLOT_SET.has(ms)) {
          const curPrio = headwearPriority[headwearMountSlot] || 0;
          const nextPrio = headwearPriority[ms] || 0;
          if (nextPrio >= curPrio) {
            const descHair = rec.descriptor?.hairCoexistence || rec.descriptor?.hairInteraction || null;
            const effectiveMount = descHair?.mountSlot && HEADWEAR_MOUNT_SLOT_SET.has(descHair.mountSlot)
              ? descHair.mountSlot
              : ms;
            headwearMountSlot = effectiveMount;
            activeHeadwearItemId = rec.itemId;
            requestedVariant = descHair?.renderVariant || descHair?.mode || null;
            hiddenHairRegions = Array.isArray(descHair?.hiddenHairRegions) && descHair.hiddenHairRegions.length > 0
              ? descHair.hiddenHairRegions
              : Array.isArray(descHair?.hiddenRegions) && descHair.hiddenRegions.length > 0
                ? descHair.hiddenRegions
                : null;
          }
        }
      }
    }

    // Never mutates this.recipeHairstyleId when equipping or removing hats/helmets!
    this.hairCoexistence = resolveHairCoexistenceState({
      hairstyleId: this.recipeHairstyleId,
      headwearMountSlot,
      activeHeadwearItemId,
      requestedVariant,
      hiddenRegions: hiddenHairRegions,
    });
  }

  _applyCombinedBodyMaskToRig() {
    const combinedDescriptors = [];
    for (const entry of this.equipped.values()) {
      combinedDescriptors.push({
        id: entry.item.id,
        slot: entry.item.slot,
        coverageMask: entry.item.coverageMask,
      });
    }
    for (const v2Entry of this._v2Items.values()) {
      combinedDescriptors.push({
        id: v2Entry.itemId,
        slot: v2Entry.hostSlot,
        coverageMask: v2Entry.coverageMask,
      });
    }
    this.bodyMaskRefCounter.recompute(combinedDescriptors, { strict: false });
    this.mask = this.fitResolver.applyBodyMaskToRig(this.avatar.root, combinedDescriptors);
    return this.bodyMaskRefCounter.snapshot();
  }

  setRecipeHairstyle(hairstyleId) {
    this.recipeHairstyleId = hairstyleId ?? null;
    this._recomputeV2IndicesAndHair();
    return this.hairCoexistence;
  }

  getHairCoexistenceState() {
    return this.hairCoexistence;
  }

  getBodyMaskState() {
    return this.bodyMaskRefCounter.snapshot();
  }

  getBodyMaskRefCounts() {
    return this.bodyMaskRefCounter.snapshot().refCounts;
  }

  getMountedBySlot(mountSlot) {
    return this.mountSlots.get(mountSlot) ?? this.equipped.get(mountSlot) ?? null;
  }

  getMountedByLayer(layer) {
    const token = typeof layer === 'number' ? `L${layer}` : String(layer || '').trim().toUpperCase();
    const bucket = this.layers.get(token);
    return Object.freeze(bucket ? [...bucket.values()] : []);
  }

  /**
   * V2 modular garment mount supporting all 30 canonical mount slots, concentric L1..L4 layers,
   * strict permanent protection on HEAD/NECK/HAND_L/HAND_R, refcounted bodyMask, and
   * non-mutating hair-vs-headwear coexistence.
   */
  equipV2(descriptor, options = {}) {
    if (this.disposed) return fail('DISPOSED', '穿戴组件已释放');
    const opts = options && typeof options === 'object' ? options : {};
    const existingDescriptors = [
      ...[...this.equipped.values()].map((e) => e.item.descriptor),
      ...[...this._v2Items.values()].map((e) => e.descriptor),
    ];
    const bodyProfileInput = opts.bodyProfile || this.avatar?.bodyProfile || this.avatar?.root?.userData?.bodyProfile || {};
    const fitReport = resolveGarmentFitV2(descriptor, bodyProfileInput, existingDescriptors, {
      allowSlotReplacement: opts.allowSlotReplacement !== false,
      strictProtectedZones: opts.strictProtectedZones !== false,
    });
    if (!fitReport.ok) {
      return Object.freeze({
        ok: false,
        code: fitReport.code || 'GARMENT_FIT_FAILED',
        reason: (fitReport.code || 'garment_fit_failed').toLowerCase(),
        reasonZh: fitReport.violations[0]?.message || '衣物拟合校验失败',
        target: fitReport.garmentId || null,
        detail: fitReport.violations[0]?.message || null,
        fitReport,
      });
    }

    const itemId = fitReport.garmentId;
    const mountSlots = [...fitReport.mountSlots];
    const exclusiveGroups = new Set(fitReport.exclusiveGroups || []);
    const mountSet = new Set(mountSlots);

    // Collect conflicting v2 items to replace atomically after new nodes are constructed
    const replacedItemIds = [];
    for (const [eid, existing] of this._v2Items) {
      const conflicts =
        eid === itemId ||
        existing.mountSlots.some((m) => mountSet.has(m)) ||
        existing.exclusiveGroups.some((g) => exclusiveGroups.has(g));
      if (conflicts) replacedItemIds.push(eid);
    }

    // Build owned scene nodes cleanly before committing
    const createdNodes = [];
    const createdCloth = [];
    try {
      const buffersBySocket = [];
      if (descriptor.wearableParts && typeof descriptor.wearableParts === 'object' && !Array.isArray(descriptor.wearableParts)) {
        for (const [sockId, list] of Object.entries(descriptor.wearableParts)) {
          if (!Array.isArray(list)) continue;
          for (const buf of list) {
            buffersBySocket.push({ socketId: sockId, buffer: buf });
          }
        }
      } else if (Array.isArray(descriptor.buffers)) {
        const primarySock = fitReport.rigidSocketPlacements[0]?.socketId || 'chest';
        for (const buf of descriptor.buffers) {
          buffersBySocket.push({ socketId: primarySock, buffer: buf });
        }
      }

      if (buffersBySocket.length > 0) {
        for (let i = 0; i < buffersBySocket.length; i += 1) {
          const { socketId, buffer } = buffersBySocket[i];
          const parent = this.avatar.sockets?.[socketId] || this.avatar.bones?.[socketId] || this.avatar.root;
          const geometry = copyVoxelGeometry(buffer);
          let material;
          const matKey = buffer.materialKey || 'opaque_voxel';
          try {
            material = this.channels?.get ? this.channels.get(matKey) : new THREE.MeshStandardMaterial({ vertexColors: true });
          } catch (err) {
            geometry.dispose();
            throw err;
          }
          const mesh = new THREE.Mesh(geometry, material);
          mesh.name = `${itemId}/${socketId}/${i}`;
          mesh.userData = {
            itemId,
            slot: fitReport.hostSlot,
            hostSlot: fitReport.hostSlot,
            mountSlots,
            shellLayer: fitReport.layerToken,
            socketId,
            isV2WearableMountNode: true,
          };
          if (this.channels?.bind) this.channels.bind(mesh, matKey);
          createdNodes.push({ mesh, parent });
        }
      } else {
        // Pure declarative v2 wearable anchor node (tracked & cleaned on unmount/dispose)
        const primarySock = fitReport.rigidSocketPlacements[0]?.socketId || fitReport.mountSlots[0] || 'chest';
        const parent = this.avatar.sockets?.[primarySock] || this.avatar.bones?.[primarySock] || this.avatar.root;
        const anchor = new THREE.Group();
        anchor.name = `${itemId}/${primarySock}`;
        anchor.userData = {
          itemId,
          slot: fitReport.hostSlot,
          hostSlot: fitReport.hostSlot,
          mountSlots,
          shellLayer: fitReport.layerToken,
          socketId: primarySock,
          isV2WearableMountNode: true,
        };
        createdNodes.push({ mesh: anchor, parent });
      }
    } catch (error) {
      for (const { mesh } of createdNodes) {
        mesh.removeFromParent();
        mesh.geometry?.dispose?.();
      }
      return fail(error.code ?? 'BUILD_FAILED', error.message || '穿戴节点构建失败', itemId);
    }

    // Commit: release replaced v2 entries, mount new nodes, update refcounted bodyMask & hairCoexistence
    for (const rid of replacedItemIds) {
      const oldEntry = this._v2Items.get(rid);
      if (oldEntry) {
        release(oldEntry);
        this._v2Items.delete(rid);
      }
    }

    const v2Entry = {
      itemId,
      hostSlot: fitReport.hostSlot,
      mountSlots,
      exclusiveGroups: [...exclusiveGroups],
      layer: fitReport.layer,
      layerToken: fitReport.layerToken,
      shellOffsetMeters: fitReport.shellOffsetMeters,
      coverageMask: [...fitReport.effectiveCoverageMask],
      descriptor,
      fitReport,
      nodes: createdNodes,
      cloth: createdCloth,
    };
    this._v2Items.set(itemId, v2Entry);
    for (const { mesh, parent } of createdNodes) {
      parent.add(mesh);
    }

    const bodyMask = this._applyCombinedBodyMaskToRig();
    this._recomputeV2IndicesAndHair();
    this.avatar.root.updateWorldMatrix(true, true);
    this.avatar.root.dispatchEvent({ type: 'avatar-outfit' });

    return Object.freeze({
      ok: true,
      itemId,
      hostSlot: fitReport.hostSlot,
      mountSlots: Object.freeze(mountSlots),
      layer: fitReport.layer,
      layerToken: fitReport.layerToken,
      fitReport,
      bodyMask,
      hairCoexistence: this.hairCoexistence,
      replacedItemIds: Object.freeze(replacedItemIds),
    });
  }

  /**
   * Cleanly unmounts a v2 garment by `itemId`, any of its 30 canonical `mountSlots`, or `hostSlot`,
   * releasing all owned scene nodes (0 leftover), decrementing bodyMask refcounts, and restoring hair state.
   */
  unequipV2(slotOrItemId) {
    if (this.disposed) return fail('DISPOSED', '穿戴组件已释放');
    const target = String(slotOrItemId || '').trim();
    if (!target) return fail('INVALID_TARGET', '卸载目标无效');

    const toRemove = [];
    if (this._v2Items.has(target)) {
      toRemove.push(target);
    } else {
      for (const [eid, entry] of this._v2Items) {
        if (entry.mountSlots.includes(target) || entry.hostSlot === target) {
          toRemove.push(eid);
        }
      }
    }

    if (toRemove.length === 0) {
      return fail('NOT_MOUNTED', `未找到已穿戴物件或槽位: ${target}`, target);
    }

    for (const eid of toRemove) {
      const entry = this._v2Items.get(eid);
      if (entry) {
        release(entry);
        this._v2Items.delete(eid);
      }
    }

    const bodyMask = this._applyCombinedBodyMaskToRig();
    this._recomputeV2IndicesAndHair();
    this.avatar.root.updateWorldMatrix(true, true);
    this.avatar.root.dispatchEvent({ type: 'avatar-outfit' });

    let leftoverNodes = 0;
    const removedSet = new Set(toRemove);
    this.avatar.root.traverse((node) => {
      if (node.userData && removedSet.has(node.userData.itemId)) {
        leftoverNodes += 1;
      }
    });

    return Object.freeze({
      ok: true,
      removedItemIds: Object.freeze(toRemove),
      bodyMask,
      hairCoexistence: this.hairCoexistence,
      leftoverNodes,
    });
  }

  equip(descriptor) {
    const slot = descriptor?.garmentMeta?.slot ?? descriptor?.slot;
    const list = [...this.equipped.values()].filter(e => e.item.slot !== slot).map(e => e.item.descriptor);
    const result = this.replace([...list,descriptor]);
    if (!result.ok) return result;
    return {ok:true,value:{itemId:this.equipped.get(slot).item.id,slot}};
  }

  unequip(slot) {
    if (this.equipped.has(slot)) {
      return this.replace([...this.equipped.values()].filter(e => e.item.slot !== slot)
        .map(e => e.item.descriptor)).ok;
    }
    if (this._v2Items.size > 0) {
      return this.unequipV2(slot).ok;
    }
    return false;
  }

  applyAppearance(appearance,lookup) {
    if (appearance?.actorId !== this.avatar.actorId || !Array.isArray(appearance?.equippedIds))
      return fail('INVALID_APPEARANCE','角色或装备清单不匹配');
    if (typeof lookup !== 'function' && typeof lookup?.get !== 'function')
      return fail('LOOKUP_FAILED','装备查询接口无效');
    try {
      const descriptors = [...appearance.equippedIds].sort().map(id => {
        const d = typeof lookup === 'function' ? lookup(id) : lookup.get(id);
        requireValid(validId(id) && (d?.itemId ?? d?.garmentMeta?.id ?? d?.id) === id,
          'UNKNOWN_ITEM',labelTarget('未找到对应物件', id),validId(id) ? id : null);
        return d;
      });
      return this.replace(descriptors);
    } catch (error) {
      return fail(error.code ?? 'LOOKUP_FAILED',error.code ? error.message : '装备清单无法解析',
        error.target ?? null,error.detail ?? null,error.reason);
    }
  }

  replace(descriptors) {
    if (this.disposed) return fail('DISPOSED','穿戴组件已释放');
    if (!Array.isArray(descriptors)) return fail('INVALID_DESCRIPTOR','装备列表必须是数组');
    const next = new Map(), created = [];
    let mask;
    try {
      const items = descriptors.map(d => normalize(d,this.avatar));
      const occupied = new Set(), ids = new Set();
      items.sort((a,b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
      for (const item of items) {
        requireValid(!ids.has(item.id) && !items.some(other => other !== item &&
          (other.slot === item.slot || other.tags.some(t => item.incompatible.includes(t)))),
          'ITEM_CONFLICT',labelTarget('栏位或装备标签互斥', item.id),item.id);
        ids.add(item.id);
        for (const c of item.exclusive) {
          requireValid(!occupied.has(c) && !this.attachmentResolver?.isChannelOccupied?.(c),
            'CHANNEL_CONFLICT',labelTarget('装备通道已占用', c),c);
          occupied.add(c);
        }
      }
      const offsets = resolveMonotonicSlotOffsets(items);
      for (const item of items) {
        const offset = offsets.get(item.id).offsetMeters;
        let entry = this.equipped.get(item.slot);
        if (!entry || entry.item.descriptor !== item.descriptor || entry.offset !== offset) {
          entry = {item,offset,nodes:[],cloth:[]};
          created.push(entry);
          this.build(entry);
        }
        next.set(item.slot,entry);
      }
      mask = this.fitResolver.applyBodyMaskToRig(this.avatar.root,items);
    } catch (error) {
      for (const entry of created) release(entry);
      return fail(error.code ?? 'INVALID_WEARABLE',error.code ? error.message : '穿戴部件拟合失败',
        error.target ?? null,error.detail ?? null,error.reason);
    }
    for (const [slot,entry] of this.equipped) if (next.get(slot) !== entry) release(entry);
    this.equipped = next;
    if (this._v2Items.size > 0) {
      this._applyCombinedBodyMaskToRig();
    } else {
      this.bodyMaskRefCounter.recompute([...next.values()].map((e) => e.item), { strict: false });
      this.mask = mask;
    }
    this._recomputeV2IndicesAndHair();
    for (const entry of created) for (const {mesh,parent} of entry.nodes) parent.add(mesh);
    this.avatar.root.updateWorldMatrix(true,true);
    this.onPose();
    this.avatar.root.dispatchEvent({type:'avatar-outfit'});
    return {ok:true,value:[...next.values()].map(e => e.item.id)};
  }

  build(entry) {
    const {avatar,channels} = this, {item,offset} = entry;
    const {profile,descriptor} = item;
    if (profile) {
      const solution = this.attachmentResolver.resolveAttachmentMatrix(this.reference,
        {...profile,id:item.id,mode:descriptor.mode,exclusiveChannels:item.exclusive},{conflictPolicy:'strict_reject'});
      requireValid(solution.ok,solution.errorCode ?? 'INVALID_GRIP','无法解析刚性挂接');
      // Use the live socket, not the legacy reference skeleton's parent or scale.
      const socket = avatar.sockets[solution.socketId];
      socket.updateWorldMatrix(true,false);
      const grip = descriptor.mode === 'stowed' ? profile.stowGrip : profile.primaryGrip;
      const solved = solveRigidSocketMatrix4({boneWorldMatrix:socket.matrixWorld,
        parentWorldMatrix:socket.matrixWorld,gripLocalTransform:grip});
      entry.gripInverse = solved.lGripInv;
      entry.rigid = new THREE.Matrix4();
      entry.local = solved.lItem;
    }
    const add = (id,geometry,key) => {
      const parent = avatar.sockets[id];
      let material;
      try { material = channels.get(key); }
      catch (error) { geometry.dispose(); throw error; }
      const mesh = new THREE.Mesh(geometry,material);
      entry.nodes.push({mesh,parent});
      mesh.name = item.id+'/'+id;
      mesh.userData = {itemId:item.id,slot:item.slot,socketId:id,
        boneId:parent.userData.canonicalBoneId ?? parent.parent.userData.canonicalBoneId,
        firstPersonViewmodel:descriptor.firstPersonViewmodel ?? profile?.firstPersonViewmodel};
      channels.bind(mesh,key);
      return mesh;
    };
    for (const [index,part] of item.parts.entries()) {
      const stowed = descriptor.mode === 'stowed';
      const id = profile ? (stowed ? profile.stowSocket : profile.primarySocket) : part.id;
      const geometry = copyVoxelGeometry(part.source);
      const mesh = add(id,geometry,part.key);
      if (profile) {
        mesh.userData.gripInverse = entry.gripInverse.toArray();
        mesh.matrixAutoUpdate = false;
        mesh.matrix.copy(entry.local);
      } else {
        const region = avatar.bones.get(id)?.children.find(n => n.userData.bodyRegionId)?.userData.bodyRegionId;
        fitShell(this,item,part,geometry,Math.max(offset,item.clearance[region] ?? 0),index);
      }
    }
    for (const spec of item.panels) {
      const panel = panelGeometry(spec,avatar);
      panel.mesh = add(spec.socketId,panel.geometry,'cloth_wearable');
      if (spec.zoneId) panel.mesh.userData.zoneId = spec.zoneId;
      panel.mesh.frustumCulled = false;
      entry.cloth.push(panel);
    }
  }

  update(dtSec,distanceM = 0,options = {}) {
    if (this.disposed) return;
    this.avatar.root.updateWorldMatrix(true,true);
    this.onPose();
    for (const entry of this.equipped.values()) for (const panel of entry.cloth)
      stepPanel(panel,this.avatar,dtSec,distanceM,options);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    const {root} = this.avatar;
    root.removeEventListener('avatar-pose',this.onPose);
    root.removeEventListener('avatar-dispose',this.onDispose);
    for (const entry of this.equipped.values()) release(entry);
    this.equipped.clear();
    for (const v2Entry of this._v2Items.values()) release(v2Entry);
    this._v2Items.clear();
    this.mountSlots.clear();
    for (const map of this.layers.values()) map.clear();
    this.bodyMaskRefCounter.clear();
    this.hairCoexistence = resolveHairCoexistenceState({ hairstyleId: this.recipeHairstyleId });
    this.mask = this.fitResolver.applyBodyMaskToRig(root,[]);
    root.dispatchEvent({type:'avatar-outfit'});
    for (const mesh of Object.values(this.reference.regionNodes)) mesh.geometry.dispose();
    this.reference = null;
    if (this.ownsFit) this.fitResolver.dispose();
  }
}
