import * as THREE from 'three';
import { motionTerrain } from '../creature_motion/MotionTerrain.js';
import { resolveFixtureWater } from '../water/FixtureLayout.js';
import { VoxelCraftGrid } from '../VoxelCraftKernel.js';
import { normalizeShaderQualityTier } from '../../engine/ShaderQuality.js';
import { DesktopRenderBudgetManager, desktopProfiles } from './DesktopRenderBudgetManager.js';
import { SpecialMaterialChannels, resolveMaterialChannel, voxelSurfaceChannel } from './SpecialMaterialChannels.js';
import { featureChannels, featureSpec, KineticAndWaterDriver } from './KineticAndWaterDriver.js';
import { readSurfaceFrame, sameSurfaceFrame } from './SurfaceFrame.js';

const DISPOSED_RESULT = Object.freeze({ ok: false, reason: 'disposed' });
const INVALID_MATERIAL_RESULT = Object.freeze({ ok: false, reason: 'invalid_material_result' });
const APPLIED_RESULT = Object.freeze({ ok: true, applied: true });
const UNCHANGED_RESULT = Object.freeze({ ok: true, applied: false });
const MAX_MATERIAL_GAPS = 256;
const TIER_DESKTOP_PROFILE = Object.freeze({
  LOW: desktopProfiles.low,
  MEDIUM: desktopProfiles.balanced,
  HIGH: desktopProfiles.high,
});

function desktopProfileForTier(tier) {
  return TIER_DESKTOP_PROFILE[normalizeShaderQualityTier(tier)] ?? desktopProfiles.balanced;
}

// Opaque distant shells do not need faces inside sealed cavities. Flood only exterior air.
function seal(grid) {
  const {dimX:w,dimZ:d,dimY:h,cells} = grid;
  const queue = new Uint32Array(cells.length), outside = new Uint8Array(cells.length);
  let head = 0, end = 0;
  const visit = i => {
    if (!cells[i] && !outside[i]) { outside[i]=1; queue[end++]=i; }
  };
  const plane = w*d;
  for (let i=0;i<cells.length;i++) {
    const x=i%w, z=Math.floor(i/w)%d;
    if (!x || !z || x===w-1 || z===d-1 || i<plane || i>=plane*(h-1)) visit(i);
  }
  while (head<end) {
    const i=queue[head++], x=i%w, z=Math.floor(i/w)%d;
    if (x) visit(i-1);
    if (x<w-1) visit(i+1);
    if (z) visit(i-w);
    if (z<d-1) visit(i+w);
    if (i>=plane) visit(i-plane);
    if (i<cells.length-plane) visit(i+plane);
  }
  for (let i=0;i<cells.length;i++) if (!cells[i] && !outside[i]) cells[i]=0x017a7261;
}

// One conservative reduction per prototype, preserving thin roofs. No second call to an asset builder.
function reduce(source, step) {
  const {dimX:w,dimZ:d,dimY:h,cells} = source;
  const out = new VoxelCraftGrid(Math.ceil(w/step),Math.ceil(h/step),Math.ceil(d/step));
  for (let y=0;y<h;y++) for (let z=0;z<d;z++) {
    const from = (y*d+z)*w;
    const to = (Math.floor(y/step)*out.dimZ+Math.floor(z/step))*out.dimX;
    for (let x=0;x<w;x++) {
      const cell=cells[from+x];
      if (cell) out.cells[to+Math.floor(x/step)] = 0x01000000 | (cell & 0xf8f8f8);
    }
  }
  seal(out);
  return out;
}

/** Shared with offline calibration. Keep proxy sampling independent of gallery LOD1. */
export function buildShellGrids(grid) {
  const middle = reduce(grid,4);
  return [middle,reduce(middle,3)];
}

function ignoreProxy() {}

/** Shares proxy geometry with the hydrator prototype scope. Instances live in the zone scope. */
export class PackAssetRuntime {
  constructor(profile,world,sampleGroundY) {
    this.sampleGroundY=sampleGroundY;
    this.world = world;
    this.followQuality = !profile;
    this.materials = new SpecialMaterialChannels();
    this.driver = new KineticAndWaterDriver(this.materials);
    this.budget = new DesktopRenderBudgetManager(profile);
    this.shells = new WeakMap();
    this.poses = new Set();
    this.facilities = new Map();
    this.observers = new Set();
    this.clip = new THREE.Matrix4();
    this.frustum = new THREE.Frustum();
    this.surfaceFrame = null;
    this._lastUpdatedFrame = null;
    this.materialGaps = new Map();
    this.disposed = false;
  }

  _recordMaterialGap(report, reasonOverride = null) {
    const tokens = report.gaps.length
      ? report.gaps.map(g => `${g.reason}:${g.attribute ?? ''}`).sort()
      : [reasonOverride ?? 'degraded'];
    const key = `${report.requested}|${report.resolved}|${tokens.join(',')}`;
    const prev = this.materialGaps.get(key);
    if (prev) {
      prev.count += 1;
      return;
    }
    if (this.materialGaps.size >= MAX_MATERIAL_GAPS) return;
    this.materialGaps.set(key, {
      channel: report.requested,
      resolved: report.resolved,
      reason: reasonOverride ?? report.gaps[0]?.reason ?? 'degraded',
      missing: Object.freeze(report.gaps.map(g => g.attribute).filter(Boolean).sort()),
      count: 1,
    });
  }

  getMaterialGaps() {
    return Object.freeze(
      Array.from(this.materialGaps.entries())
        .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
        .map(([, entry]) => Object.freeze({ ...entry }))
    );
  }

  /** Apply a validated pure-data SurfaceFrame without allocating materials or double-stepping. */
  applySurfaceFrame(value) {
    if (this.disposed) return DISPOSED_RESULT;
    const parsed = readSurfaceFrame(value);
    if (parsed.ok === false) return parsed;
    if (this.surfaceFrame !== null && sameSurfaceFrame(this.surfaceFrame, parsed)) {
      return UNCHANGED_RESULT;
    }
    const nextCaps = desktopProfileForTier(parsed.tier);
    const applied = this.materials.applySurfaceFrame(parsed);
    if (this.disposed) return DISPOSED_RESULT;
    if (!applied || typeof applied !== 'object' || typeof applied.then === 'function' || applied.ok !== true) {
      return applied && typeof applied === 'object' && applied.ok === false && typeof applied.then !== 'function'
        ? applied
        : INVALID_MATERIAL_RESULT;
    }
    if (this.followQuality) this.budget.caps = nextCaps;
    this.surfaceFrame = parsed;
    return APPLIED_RESULT;
  }

  // Bind at mesh creation. Joint pivots and omitted empty buffers make child indices unreliable.
  surfaceMesh(geometry,materialKey,fallback) {
    const channel=voxelSurfaceChannel(materialKey);
    // Flow and water require anchors and attributes from the shared feature driver.
    if (channel) {
      const inspection = this.materials.inspectBinding(geometry, channel);
      const mesh=new THREE.Mesh(geometry,this.materials.get(inspection.resolved));
      const report=this.materials.bind(mesh,channel);
      if (report.degraded) this._recordMaterialGap(report);
      return mesh;
    }
    const requested = resolveMaterialChannel(materialKey);
    if (requested !== 'opaque_voxel') {
      const inspection = this.materials.inspectBinding(geometry, requested);
      this._recordMaterialGap(inspection, 'raw_voxel_no_anchors');
    }
    const mesh=new THREE.Mesh(geometry,fallback());
    mesh.castShadow=mesh.receiveShadow=true;
    return mesh;
  }

  prepare(template,visual,grid,scope,convert,entry,lod=0) {
    if (!template) return;
    if (visual.bindMotion && (visual.motionProfile || visual.motionFit)) {
      template.userData.bindMotion = visual.bindMotion;
      template.userData.motionProfile = visual.motionProfile ?? {};
      template.userData.motionFit = visual.motionFit;
    }
    for (const key of featureChannels) {
      if (visual[key]) template.userData[key] = visual[key];
    }
    if (visual.waterLayout) template.userData.waterLayout=visual.waterLayout;
    const water=resolveFixtureWater(visual,featureSpec(visual,entry));
    if (water) {
      template.userData.fixture=water;
      template.userData.fixtureLod=lod;
    }
    if (!visual.object3D?.buffers?.length || !template.children.length) return;
    if (!grid?.cells || !template.children[0].isMesh) return;
    const size = new THREE.Box3().setFromObject(template).getSize(new THREE.Vector3());
    const proxies = [];
    for (const coarse of buildShellGrids(grid)) {
      const raw = coarse.meshWithBakedAO().buffers[0];
      if (!raw) return;
      const geometry = convert(raw);
      const span = geometry.boundingBox.getSize(new THREE.Vector3());
      geometry.scale(size.x/span.x,size.y/span.y,size.z/span.z);
      scope.track(geometry);
      proxies.push(geometry);
    }
    this.shells.set(template.children[0].geometry,proxies);
  }

  observeFacilities(listener) {
    this.observers.add(listener);
    for (const host of this.facilities.values()) listener(host,true);
    return ()=>this.observers.delete(listener);
  }

  releaseFacility(root) {
    const host=this.facilities.get(root);
    if (!host) return;
    this.facilities.delete(root);
    for (const notify of this.observers) notify(host,false);
  }

  bindFeatures(root,meta=root.userData) {
    const spec=featureSpec(meta,meta.packEntry);
    if (!Object.keys(spec).length) return null;
    return this.driver.bind(root,spec,{entry:meta.packEntry,category:meta.packEntry?.category,
      fixture:meta.fixture,lod:meta.fixtureLod,
      tier:this.surfaceFrame?.tier ?? this.world?.renderer3d?.getRenderQualityTier?.()});
  }

  mount(zone) {
    for (const root of zone.group.children) {
      const meta = root.userData;
      const entry = meta.packEntry;
      if (!entry) continue;
      const dna = meta.motionProfile??entry.motionProfile;
      if (dna && meta.bindMotion) {
        const id = meta.placementId??(zone.zoneKey+'_'+root.position.x+'_'+root.position.z);
        const actor = {root,driver:meta.bindMotion(root,dna,id),point:new THREE.Vector3(),params:{}};
        if (meta.motionFit) actor.terrain=motionTerrain(root,this.sampleGroundY);
        this.poses.add(actor);
        this._lastUpdatedFrame = null;
        zone.scope.trackDisposable(()=>this.poses.delete(actor));
      }
      const proxies = meta.obb && this.shells.get(root.children[0]?.geometry);
      let near = root;
      if (proxies) {
        near = new THREE.Group();
        near.add(...root.children.slice());
        root.add(near);
      }
      const binding=this.bindFeatures(near,meta);
      if (binding) {
        this._lastUpdatedFrame = null;
        zone.scope.trackDisposable(binding.dispose);
      }
      const placement=meta.placementId??meta.obb?.id;
      if (placement && entry.atomicSpec?.ports?.some(p=>p.kind==='light' || p.kind==='control')) {
        const id='site/'+JSON.stringify([zone.zoneKey,placement,entry.assetId??entry.id]);
        const host={id,entry,root,binding,facilities:meta.facilities??entry.facilities,exterior:true};
        this.facilities.set(root,host);
        zone.scope.trackDisposable(()=>this.releaseFacility(root));
        for (const notify of this.observers) notify(host,true);
      }
      if (!proxies) continue;
      const levels = [near];
      for (const geometry of proxies) {
        const mesh = new THREE.Mesh(geometry,this.materials.get('opaque_voxel'));
        mesh.name = 'exterior_lod'+levels.length;
        mesh.raycast = ignoreProxy;
        mesh.receiveShadow = true;
        mesh.castShadow = levels.length===1;
        root.add(mesh);
        levels.push(mesh);
      }
      zone.scope.trackDisposable(this.budget.register({root,levels}));
    }
  }

  update(focus,seconds,hour) {
    if (this.disposed) return;
    const activeFrame = this.surfaceFrame;
    const effectiveSeconds = activeFrame ? activeFrame.seconds : seconds;
    const renderer = this.world?.renderer3d;
    const tier = activeFrame ? activeFrame.tier : renderer?.getRenderQualityTier?.();
    if (this.followQuality && tier) this.budget.caps = desktopProfileForTier(tier);
    const camera = renderer?.camera;
    if (camera?.isCamera) {
      camera.updateWorldMatrix(true,false);
      this.clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      this.frustum.setFromProjectionMatrix(this.clip);
    }
    const frame = this.budget.update(focus,effectiveSeconds,camera?.isCamera ? this.frustum : null);
    const liveBase = !this.materials.disposed && this.materials.base && !this.materials.base.disposed
      ? this.materials.base
      : null;
    if (activeFrame && sameSurfaceFrame(this._lastUpdatedFrame, activeFrame)) {
      if (focus && liveBase?.uniforms?.uFocus) {
        liveBase.uniforms.uFocus.value.set(focus.x,focus.y??0,focus.z);
      }
      return;
    }
    for (const {root,driver,point,params,terrain} of this.poses) {
      if (!root.visible) continue;
      root.getWorldPosition(point);
      params.distance = Math.hypot(point.x-focus.x,point.y-(focus.y??0),point.z-focus.z);
      if (params.distance>=95) continue;
      if (frame.rigs>=this.budget.caps.rigs) { frame.frozen++; continue; }
      frame.rigs++;
      terrain?.(params);
      driver.update(effectiveSeconds,root.userData.clip??'idle',params);
    }
    if (activeFrame) {
      const noonDistance = (Math.acos(THREE.MathUtils.clamp(activeFrame.sunDirection.y, -1, 1)) / Math.PI) * 12;
      const glowHour = 12 - noonDistance;
      this.driver.update(effectiveSeconds, glowHour, focus, hour ?? glowHour, activeFrame.wind);
      if (liveBase && !this.materials.disposed && !liveBase.disposed) {
        liveBase.surfaceFrame = activeFrame;
      }
      this._lastUpdatedFrame = activeFrame;
    } else {
      this._lastUpdatedFrame = null;
      this.driver.update(seconds,hour,focus);
    }
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.surfaceFrame = null;
    this._lastUpdatedFrame = null;
    this.materialGaps.clear();
    for (const root of this.facilities.keys()) this.releaseFacility(root);
    this.observers.clear();
    this.poses.clear();
    this.driver.dispose();
    this.budget.dispose();
    this.materials.dispose();
  }
}
