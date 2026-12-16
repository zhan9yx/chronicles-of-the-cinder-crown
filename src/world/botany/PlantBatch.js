import { BoxGeometry, Color, InstancedBufferAttribute, InstancedMesh, Matrix4,
  MeshLambertMaterial, Quaternion, Vector3 } from 'three';
import { evaluateLayer3WaterSurfaceWaveAt } from '../InstancedMicroFoliage3D.js';

const up=new Vector3(0,1,0);
const vector=p=>new Vector3().fromArray(p);
const identity=new Quaternion();

// A placement has no render node per twig or leaf. All branches, fruit and
// pads are instances of the same solid cell. Keep voxels local until packing.
function cells(row) {
  const {plant,lod,stage}=row;
  const {habit,fit,yaw,species,colors:[wood,leaf,tip]}=plant;
  const {segments,clusters}=plant.skeleton(lod);
  const transform=new Matrix4().makeRotationY(yaw).setPosition(vector(fit.at));
  const parts=[];
  function box(center,size,color,gain=1,rotation=identity) {
    const matrix=new Matrix4().compose(center,rotation,size).premultiply(transform);
    parts.push({matrix,color:new Color(color).multiplyScalar(gain)});
  }
  for (const s of segments) {
    const a=vector(s.from), b=vector(s.to);
    // A shelf fungus grows out of the bark without a spoke across the bore.
    if (species==='log' && s.id.startsWith('shelf:') && !s.id.includes('/')) a.lerp(b,.8);
    const axis=b.clone().sub(a);
    const length=axis.length(), width=s.radiusM*2;
    const q=new Quaternion().setFromUnitVectors(up,axis.normalize());
    const center=a.clone().lerp(b,.5);
    if (habit.form==='log' && s.id.startsWith('wood:')) {
      // An annular shell runs through both open ends. Face-adjacent staves
      // overlap slightly so a tilted cut never leaves disconnected end caps.
      for (let i=0;i<8;i++) {
        const rot=q.clone().multiply(new Quaternion().setFromAxisAngle(up,i*Math.PI/4));
        const mid=new Vector3(0,0,width*.39).applyQuaternion(rot).add(center);
        box(mid,new Vector3(width*.44,length+.003,width*.22),wood,.74+.08*(i%4),rot);
        for (const end of [s.id==='wood:0'?-1:0,s.id==='wood:end'?1:0]) if (end) {
          const rim=mid.clone().addScaledVector(axis,end*length*.5);
          box(rim,new Vector3(width*.38,.012,width*.145),leaf,.75+.06*(i%4),rot);
        }
      }
    } else {
      const root=s.id.startsWith('root:');
      box(center,new Vector3(width,length,width),wood,root ? .68 : .94,q);
    }
    if (s.id==='trunk:1' && species==='spruce' && stage==='ready') {
      const sap=a.clone().lerp(b,Math.min(.7,.54/length));
      sap.z+=s.radiusM;
      box(sap,new Vector3(.055,.1,.048),0xda8832,1.08);
      box(sap.clone().add(new Vector3(-.016,.023,.023)),new Vector3(.024,.047,.018),0xffcb6a);
    }
    if (stage==='cut' && (s.id==='trunk:1' || (species==='log' && s.id==='wood:1'))) {
      const bark=center.clone().add(new Vector3(0,0,s.radiusM));
      box(bark,new Vector3(width*.78,Math.min(length,.085),.042),0xd89c57,1,q);
    }
    if (habit.form==='stump' && s.id==='wood:end') {
      for (let i=0;i<5;i++) {
        const rim=b.clone().addScaledVector(up,.003*i);
        const w=width*(.92-i*.16);
        box(rim,new Vector3(w,.012,w),i%2 ? leaf : tip,.87);
      }
    }
    if (species==='spruce' && s.id.startsWith('branch:') && !s.id.includes('/twig:')) {
      // Needles fill the length of each bough. Thin tips still expose sky
      // between whorls, including when the fine sprays drop out at distance.
      const radius=Math.max(.26,Math.min(length*.67,.47))*(s.id.includes('/fork:') ? .65 : 1);
      const mid=center.clone().addScaledVector(up,.035);
      box(mid,new Vector3(radius*1.65,length*1.18,radius),leaf,.72,q);
      if (!lod) {
        box(mid.addScaledVector(up,radius*.38),new Vector3(radius*1.35,length,radius*.74),tip,.91,q);
      }
    }
    if (species==='spruce' && (s.id==='leader' ||
        (s.id.startsWith('trunk:') && a.y>habit.heightM*.55))) {
      const w=Math.min(.88,habit.radiusM*.32)*Math.max(.32,1-(a.y/habit.heightM-.55)*1.38);
      box(center,new Vector3(w,length*1.06,w),leaf,.77,q);
      box(a.clone().lerp(b,.28),new Vector3(w*1.45,length*.48,w*1.35),leaf,.94,q);
    }
    if (species==='cattail' && s.parentId===null) {
      const angle=Math.atan2(s.from[2],s.from[0]);
      for (let i=0;i<(lod?2:4);i++) {
        const theta=angle+i*2.4;
        const end=new Vector3(Math.cos(theta)*.13,length*(1.05+i*.14),Math.sin(theta)*.13);
        const orientation=new Quaternion().setFromUnitVectors(up,end.clone().normalize());
        const size=new Vector3(.027,end.length(),.014);
        box(a.clone().addScaledVector(end,.5),size,leaf,.76+.13*i,orientation);
      }
    }
  }
  for (const [i,c] of clusters.entries()) {
    const at=vector(c.at), size=vector(c.radii).multiplyScalar(2);
    const pad=habit.form==='floating' && c.at[1]===0;
    const accent=(species==='cattail' && !c.segmentId.includes('/blade:')) || (habit.form==='floating' && !pad);
    if (habit.form==='tree') size.multiplyScalar(species==='spruce' ? 1.14 : 1.38);
    if (pad) size.y*=1.5;
    box(at,size.clone().multiply(new Vector3(.8,1,.8)),accent?tip:leaf,.78+.06*(i%5));
    if (pad || !lod) {
      box(at,size.clone().multiply(new Vector3(1,.65,.62)),accent?tip:leaf);
      box(at,size.clone().multiply(new Vector3(.62,.66,1)),accent?tip:leaf,1.12);
    }
    if (habit.form==='tree') {
      const high=at.clone().add(new Vector3(.09*size.x,.35*size.y,.05*size.z));
      box(high,size.clone().multiply(new Vector3(.63,.48,.64)),tip);
      if (!lod) box(at.clone().add(new Vector3(-.3*size.x,-.22*size.y,0)),
        size.clone().multiply(new Vector3(.6,.46,.95)),leaf,.56);
    }
    if (species==='cattail' && accent && stage==='ready') {
      box(at.clone().addScaledVector(up,size.y*.43),new Vector3(size.x*.68,size.y*.31,size.z*.68),0xe7be62);
    }
    if (species==='lily' && !pad) {
      for (let j=0;j<6;j++) {
        const rot=new Quaternion().setFromAxisAngle(up,Math.PI*j/3);
        const outer=new Vector3(0,0,size.z*.45).applyQuaternion(rot).add(at);
        box(outer,new Vector3(.026,.016,size.z*.5),tip,.84+.08*(j%3),rot);
      }
    }
    if (habit.form==='shrub' && stage!=='spent' && (i%2===0 || !lod)) {
      const berry=species==='bramble';
      const end=at.clone().add(new Vector3(size.x*.23,size.y*(berry?-.47:.48),size.z*.3));
      box(end,berry?new Vector3(.049,.068,.046):new Vector3(.055,.025,.058),tip);
    }
  }
  return parts;
}

function materialFor(shader,uniforms) {
  const material=new MeshLambertMaterial();
  material.customProgramCacheKey=()=>shader;
  material.onBeforeCompile=program=>{
    Object.assign(program.uniforms,uniforms);
    program.vertexShader=shader+`
      attribute vec3 aPlantBase;
      uniform float uPlantSeconds;
      uniform vec3 uPlantWind;
    `+program.vertexShader.replace('#include <project_vertex>',`
      vec4 planted = instanceMatrix * vec4(transformed, 1.);
      vec3 local = planted.xyz - vec3(aPlantSite.x, aPlantBase.x, aPlantSite.y);
      local.xz = mat2(aPlantBase.y, aPlantBase.z, -aPlantBase.z, aPlantBase.y) * local.xz;
      vec4 plantWorld = modelMatrix * planted;
      plantWorld.xyz += plantWindOffset(local, uPlantSeconds, uPlantWind);
      vec4 mvPosition = viewMatrix * plantWorld;
      gl_Position = projectionMatrix * mvPosition;
    `).replace('#include <worldpos_vertex>','vec4 worldPosition = plantWorld;');
  };
  return material;
}

function release(mesh) {
  mesh.removeFromParent();
  mesh.geometry.dispose();
  mesh.dispose();
}

export function bindPlantBatch(root) {
  const uniforms={uPlantSeconds:{value:0},uPlantWind:{value:new Vector3()}};
  let mesh,material,capacity=0,disposed=false;
  const floating=[];
  function sync(rows) {
    if (disposed) return;
    const active=rows.filter(r=>r.visible);
    let count=0;
    for (const row of active) {
      const key=row.lod+'/'+row.stage;
      if (row.packed!==key) {
        row.parts=cells(row);
        row.packed=key;
      }
      count+=row.parts.length;
    }
    floating.length=0;
    if (count>capacity) {
      capacity=2**Math.ceil(Math.log2(Math.max(128,count)));
      const geometry=new BoxGeometry();
      for (const [key,n] of [['aPlantWind',4],['aPlantSite',4],['aPlantBase',3]])
        geometry.setAttribute(key,new InstancedBufferAttribute(new Float32Array(capacity*n),n));
      material??=materialFor(active[0].plant.wind.shader,uniforms);
      if (mesh) release(mesh);
      mesh=new InstancedMesh(geometry,material,capacity);
      mesh.name='Harvestable plants';
      mesh.receiveShadow=true;
      root.add(mesh);
    }
    if (!mesh) return;
    mesh.count=count;
    mesh.visible=!!count;
    if (!count) return;
    const {aPlantWind,aPlantSite,aPlantBase}=mesh.geometry.attributes;
    let index=0;
    for (const {parts,plant} of active) {
      const {wind,fit,yaw}=plant;
      const first=index;
      for (const {matrix,color} of parts) {
        mesh.setMatrixAt(index,matrix);
        mesh.setColorAt(index,color);
        aPlantWind.array.set(wind.attributes.aPlantWind,4*index);
        aPlantSite.array.set(wind.attributes.aPlantSite,4*index);
        aPlantBase.setXYZ(index,fit.at[1],Math.cos(yaw),Math.sin(yaw));
        index++;
      }
      if (plant.habit.form==='floating') floating.push({plant,first,end:index});
    }
    for (const a of [aPlantWind,aPlantSite,aPlantBase,mesh.instanceMatrix,mesh.instanceColor]) a.needsUpdate=true;
    mesh.computeBoundingSphere();
    mesh.boundingSphere.radius+=2;
  }
  return {
    sync,
    get mesh(){ return mesh; },
    update({seconds,wind,waterSeconds=seconds,waterOptions={}}) {
      if (disposed || !mesh?.count) return;
      uniforms.uPlantSeconds.value=seconds;
      uniforms.uPlantWind.value.fromArray(wind);
      const site=mesh.geometry.attributes.aPlantSite;
      for (const {plant,first,end} of floating) {
        const {at:[x,y,z],center}=plant.fit;
        const wave=evaluateLayer3WaterSurfaceWaveAt(x,z,y,waterSeconds,
          {...waterOptions,depthM:y-center.groundY});
        const waveY=wave.lilyAnchorY-y;
        plant.wind.update({seconds,wind,waveY});
        for (let i=first;i<end;i++) site.setW(i,waveY);
        site.needsUpdate=true;
      }
    },
    dispose() {
      if (disposed) return;
      disposed=true;
      floating.length=0;
      if (mesh) release(mesh);
      material?.dispose();
    },
  };
}
