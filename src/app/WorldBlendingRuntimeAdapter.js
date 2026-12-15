import * as THREE from 'three';
import { adaptFoundation, embankments, dressingAnchors, phaseOf, roadDistance, smooth, surfaceAt, warp } from '../world/terrain/index.js';

/** Zone-owned indexed surfaces. The material belongs to the hydrator prototype cache. */
export function buildSettlementSurface({ origin, spanX, spanZ, field, sample, palette, material, scope }) {
  const vertices = [], colors = [], indices = [];
  const stone = new THREE.Color(palette.primaryHex), trim = new THREE.Color(palette.curbHex);
  const gravel = new THREE.Color(0xa48d6d), grass = new THREE.Color(0x75854c), sand = new THREE.Color(0xc4aa79);
  const color = new THREE.Color();
  function grid(cols, rows, vertex) {
    const start = vertices.length/3;
    for (let j=0; j<=rows; j++) for (let i=0; i<=cols; i++) {
      const [x,z,lift,shade] = vertex(i/cols,j/rows);
      const y = sample(x,z), splat = surfaceAt(x,z,field,y);
      for (const k of ['r','g','b']) color[k] = stone[k]*splat.stone + trim[k]*splat.trim +
        gravel[k]*splat.gravel + grass[k]*splat.grass + sand[k]*splat.sand;
      color.multiplyScalar(splat.tone*shade);
      vertices.push(x,y+lift,z);
      colors.push(color.r,color.g,color.b);
      if (i && j) {
        const k = start + j*(cols+1)+i;
        indices.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1);
      }
    }
  }
  // Drape below the ground at the outer edge. No vertical side faces or exposed square seam.
  grid(Math.ceil(spanX/1.6),Math.ceil(spanZ/1.6),(u,v) => {
    const x = origin.x+(u-.5)*spanX, z = origin.z+(v-.5)*spanZ;
    const radius = Math.hypot((u-.5)*1.9,(v-.5)*1.9)+.045*warp(x,z,field.phase);
    let fade = smooth((radius-.81)/.14);
    if (field.outer) {
      // Keep the existing biome beyond the worn verge, including in snowy regions.
      const edge = Math.min(roadDistance(x,z,field.roads),
        Math.hypot(x-field.plaza.x,z-field.plaza.z)-field.plaza.radiusM);
      fade = Math.max(fade,smooth((edge-3)/2.5));
    }
    return [x,z,.025-.42*fade,1];
  });
  // Subpixel shoulder at each edge of a continuous strip instead of axis-aligned paving stamps.
  for (const {ax,az,bx,bz,widthM,startNormal,endNormal} of field.roads) {
    const dx = bx-ax, dz = bz-az, len = Math.hypot(dx,dz);
    if (!len) continue;
    const w = widthM/2;
    const offsets = [-w-.4,-w,-w+.24,-w+.38,0,w-.38,w-.24,w,w+.4];
    grid(8,Math.ceil(len/1.4),(u,t) => {
      const off = offsets[Math.round(u*8)], edge = w-Math.abs(off);
      const kerb = edge >= 0 && edge < .32;
      const nx = startNormal ? startNormal.x*(1-t)+endNormal.x*t : dz/len;
      const nz = startNormal ? startNormal.z*(1-t)+endNormal.z*t : -dx/len;
      return [ax+dx*t+nx*off,az+dz*t+nz*off,edge<0?.016:kerb?.103:.063,kerb?.88:1];
    });
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  scope.track(geometry);
  const mesh = new THREE.Mesh(geometry,material);
  mesh.name = 'settlement_graded_stone_and_meadow';
  mesh.receiveShadow = true;
  mesh.userData = { isHubGroundPlinthApron:true, spanX,spanZ,vertexCount:vertices.length/3 };
  return mesh;
}

const tones = { plinth:0x887b69, step:0xb3a18a, timber:0x64462f, pile:0x604735, masonry:0x817665,
  grass:0x81994b, kerb:0x958a7a, crates:0x885931, flowerbed:0xbc6553, bollard:0x644737 };

export function mountBlocks(blocks, parent, scope) {
  if (!blocks.length) return;
  const geom = new THREE.BoxGeometry(), mat = new THREE.MeshStandardMaterial({ roughness:.92 });
  const mesh = new THREE.InstancedMesh(geom,mat,blocks.length);
  const transform = new THREE.Object3D();
  blocks.forEach(({ x,y,z,w,h,d,yaw,kind },i) => {
    transform.position.set(x,y,z);
    transform.scale.set(w,h,d);
    transform.rotation.y = yaw;
    transform.updateMatrix();
    mesh.setMatrixAt(i,transform.matrix);
    mesh.setColorAt(i,new THREE.Color(tones[kind]));
  });
  mesh.receiveShadow = true;
  mesh.name = 'stepped_foundations_and_verges';
  parent.add(mesh);
  for (const obj of [geom,mat,mesh]) scope.track(obj);
  return mesh;
}

/** @param {{sample:Function,waterY?:number,seed:string}} options */
export function createZoneBlending({ sample, waterY = 3.8, seed }) {
  const blocks = [], plots = new Map();
  const key=(i,j)=>i*65536+j;
  // The same apron serves mesh and walking queries. Never resample through the walking overlay.
  function supportY(x,z,base) {
    const candidates=plots.get(key(Math.floor(x/8),Math.floor(z/8)));
    if(!candidates) return base;
    let y=base;
    for(const height of candidates) y=Math.max(y,height(x,z,base));
    return y;
  }
  function ground(obb, kind, door = true) {
    const bridge=/bridge|pier|quay/.test(kind);
    const result = adaptFoundation({ x:obb.worldCx,z:obb.worldCz,hx:obb.hx,hz:obb.hz,yaw:obb.yawRad },
      sample,{ waterY, door, bridge });
    if(door && !bridge) {
      const bounds=obb.aabb;
      const flight=result.blocks.filter(b=>b.kind==='step');
      const reach=Math.max(2.5,flight.length*.34+.1);
      const height=(x,z,y)=>{
        const dx=x-obb.worldCx,dz=z-obb.worldCz;
        const u=Math.abs(dx*obb.ux+dz*obb.uz),v=dx*obb.vx+dz*obb.vz;
        if(u<=obb.hx && Math.abs(v)<=obb.hz) return result.floorY;
        if(v>=obb.hz && u<=Math.min(.925,obb.hx)) {
          const step=flight[Math.floor((v-obb.hz)/.34)];
          if(step) return step.y+step.h/2;
        }
        // Keep steep retaining faces visible outside the stair flight.
        return result.floorY-result.minY>1.2 ? y : result.apronY(x,z,y);
      };
      for(let i=Math.floor((bounds.minX-reach)/8);i<=Math.floor((bounds.maxX+reach)/8);i++)
        for(let j=Math.floor((bounds.minZ-reach)/8);j<=Math.floor((bounds.maxZ+reach)/8);j++) {
          const k=key(i,j);
          if(!plots.has(k)) plots.set(k,[]);
          plots.get(k).push(height);
        }
    }
    blocks.push(...result.blocks);
    return result.floorY;
  }
  function surface(params) {
    const field = { phase:phaseOf(seed),waterY,roads:params.roads,plaza:params.plaza,outer:params.outer };
    const grade=(x,z)=>supportY(x,z,sample(x,z));
    blocks.push(...embankments(field,params.origin,params.spanX,params.spanZ,sample,params.clear));
    const anchors = dressingAnchors(field,params.clear,grade);
    for (const a of anchors) {
      const { kind } = a;
      const count = kind==='grass'?5:kind==='crates'?2:1;
      for (let i=0;i<count;i++) {
        const h = kind==='grass'?.13+i*.032:kind==='kerb'?.09:kind==='bollard'?.65:.34;
        const w = kind==='grass'?.07:kind==='flowerbed'?.7:.36;
        blocks.push({...a,x:a.x+(i-(count-1)/2)*(w+.04),y:a.y+h/2,w,h,d:kind==='kerb'?.85:w});
      }
    }
    return buildSettlementSurface({...params,field,sample:grade});
  }
  function outerSurface({origin,segments,...params}) {
    const span=96;
    const roads=[];
    for(const r of segments) {
      if (r.isBridgeSpan) continue;
      const dx=r.bx-r.ax,dz=r.bz-r.az,length=Math.hypot(dx,dz);
      if (!length) continue;
      const along=((origin.x-r.ax)*dx+(origin.z-r.az)*dz)/length;
      const distance=Math.abs((origin.x-r.ax)*dz-(origin.z-r.az)*dx)/length;
      if (distance>=span/2) continue;
      const half=Math.sqrt((span/2)**2-distance**2);
      const lo=Math.max(0,(along-half)/length),hi=Math.min(1,(along+half)/length);
      if(hi<=lo) continue;
      roads.push({ax:r.ax+lo*dx,az:r.az+lo*dz,bx:r.ax+hi*dx,bz:r.az+hi*dz,widthM:r.halfWidth*2});
    }
    return surface({...params,origin,outer:true,roads,spanX:span,spanZ:span,plaza:{...origin,radiusM:5.5}});
  }
  return { ground,surface,outerSurface,supportY,finish:(parent,scope) => mountBlocks(blocks,parent,scope) };
}
