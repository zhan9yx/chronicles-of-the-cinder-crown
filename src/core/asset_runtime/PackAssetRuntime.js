import * as THREE from 'three';
import { VoxelCraftGrid } from '../VoxelCraftKernel.js';
import { DesktopRenderBudgetManager, desktopProfiles } from './DesktopRenderBudgetManager.js';
import { SpecialMaterialChannels, voxelSurfaceChannel } from './SpecialMaterialChannels.js';
import { KineticAndWaterDriver } from './KineticAndWaterDriver.js';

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

const tags = ['kineticParts','clothParts','glassPanes','waterFeatures'];

/** Shares proxy geometry with the hydrator prototype scope. Instances live in the zone scope. */
export class PackAssetRuntime {
  constructor(profile,world) {
    this.world = world;
    this.followQuality = !profile;
    this.materials = new SpecialMaterialChannels();
    this.driver = new KineticAndWaterDriver(this.materials);
    this.budget = new DesktopRenderBudgetManager(profile);
    this.shells = new WeakMap();
    this.poses = new Set();
    this.clip = new THREE.Matrix4();
    this.frustum = new THREE.Frustum();
  }

  // Bind at mesh creation. Joint pivots and omitted empty buffers make child indices unreliable.
  surfaceMesh(geometry,materialKey,fallback) {
    const channel=voxelSurfaceChannel(materialKey);
    // Flow and water require anchors and attributes from the shared feature driver.
    if (channel) {
      const mesh=new THREE.Mesh(geometry,this.materials.get(channel));
      this.materials.bind(mesh,channel);
      return mesh;
    }
    const mesh=new THREE.Mesh(geometry,fallback());
    mesh.castShadow=mesh.receiveShadow=true;
    return mesh;
  }

  prepare(template,visual,grid,scope,convert) {
    if (!template) return;
    if (visual.bindMotion && visual.motionProfile) {
      template.userData.bindMotion = visual.bindMotion;
      template.userData.motionProfile = visual.motionProfile;
    }
    for (const key of tags) if (visual[key]) template.userData[key] = visual[key];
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

  mount(zone) {
    for (const root of zone.group.children) {
      const meta = root.userData;
      const entry = meta.packEntry;
      if (!entry) continue;
      const dna = meta.motionProfile??entry.motionProfile;
      if (dna && meta.bindMotion) {
        const id = meta.placementId??(zone.zoneKey+'_'+root.position.x+'_'+root.position.z);
        const actor = {root,driver:meta.bindMotion(root,dna,id),point:new THREE.Vector3(),params:{}};
        this.poses.add(actor);
        zone.scope.trackDisposable(()=>this.poses.delete(actor));
      }
      const proxies = meta.obb && this.shells.get(root.children[0]?.geometry);
      let near = root;
      if (proxies) {
        near = new THREE.Group();
        near.add(...root.children.slice());
        root.add(near);
      }
      if (tags.some(key=>meta[key] || entry[key])) {
        const spec = Object.fromEntries(tags.map(key=>[key,meta[key]??entry[key]]));
        const binding = this.driver.bind(near,spec);
        zone.scope.trackDisposable(binding.dispose);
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
    const renderer = this.world?.renderer3d;
    const tier = renderer?.getRenderQualityTier?.();
    if (this.followQuality && tier) this.budget.caps = desktopProfiles[tier]??desktopProfiles.balanced;
    const camera = renderer?.camera;
    if (camera?.isCamera) {
      camera.updateWorldMatrix(true,false);
      this.clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      this.frustum.setFromProjectionMatrix(this.clip);
    }
    const frame = this.budget.update(focus,seconds,camera?.isCamera ? this.frustum : null);
    for (const {root,driver,point,params} of this.poses) {
      if (!root.visible) continue;
      root.getWorldPosition(point);
      params.distance = Math.hypot(point.x-focus.x,point.y-(focus.y??0),point.z-focus.z);
      if (params.distance>=95) continue;
      if (frame.rigs>=this.budget.caps.rigs) { frame.frozen++; continue; }
      frame.rigs++;
      driver.update(seconds,root.userData.clip??'idle',params);
    }
    this.driver.update(seconds,hour,focus);
  }

  dispose() {
    this.poses.clear();
    this.driver.dispose();
    this.budget.dispose();
    this.materials.dispose();
  }
}
