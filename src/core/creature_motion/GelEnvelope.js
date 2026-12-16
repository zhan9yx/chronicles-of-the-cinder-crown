import { gelNormal } from './GelCycle.js';

function finite(v,length) {
  if (v?.length!==length) throw TypeError('Invalid gel frame');
  for (let i=0;i<length;i++) if (!Number.isFinite(v[i])) throw TypeError('Invalid gel coordinate');
  return v;
}

function rigid(m) {
  finite(m,16);
  const dot=(a,b)=>m[a]*m[b]+m[a+1]*m[b+1]+m[a+2]*m[b+2];
  const det=m[0]*(m[5]*m[10]-m[6]*m[9])+m[1]*(m[6]*m[8]-m[4]*m[10])+
    m[2]*(m[4]*m[9]-m[5]*m[8]);
  if (Math.max(Math.abs(det-1),Math.abs(dot(0,0)-1),Math.abs(dot(4,4)-1),Math.abs(dot(8,8)-1),
      Math.abs(dot(0,4)),Math.abs(dot(0,8)),Math.abs(dot(4,8)),Math.abs(m[3]),Math.abs(m[7]),
      Math.abs(m[11]),Math.abs(m[15]-1))>1e-4) throw RangeError('Expected an unscaled gel frame');
}

/** world is the rigid bind frame before applying the cycle. shader.phase is
 * aGel.z, not vPhase. Cores omit shader but use the same baseY as the shell.
 * The xyz cloud has no triangle topology: volumeRatio is the determinant of
 * the common squash/stretch, not an inferred closed volume of an open mesh.
 */
export function measureGelEnvelope({vertices,world,plane,cycle,shader,baseY=shader?.baseY??0}) {
  rigid(world);
  if (!plane || cycle?.stage==='unverified')
    return {status:'unverified',minDistanceM:null,maxDistanceM:null,volumeRatio:null};
  const [ox,oy,oz]=finite(cycle.offsetM,3);
  const [sx,sy,sz]=finite(cycle.scale,3);
  if (Math.min(sx,sy,sz)<=0 || !Number.isFinite(baseY)) throw RangeError('Invalid gel transform');
  const model=Array.from(world);
  const shift=baseY*(1-sy);
  for(let i=0;i<3;i++) {
    model[i]*=sx;
    model[i+4]*=sy;
    model[i+8]*=sz;
    model[i+12]+=[ox,oy,oz][i]+world[i+4]*shift;
  }
  return {...projectGelVertices({vertices,model,plane,shader}),volumeRatio:sx*sy*sz};
}

// Child meshes rotated underneath a scaled body can have shear. Use their
// full final model matrices, without attempting a second decomposition.
export function projectGelVertices({vertices,model,plane,shader}) {
  if (!vertices?.length || vertices.length%3 ||
      !(Array.isArray(vertices) || vertices instanceof Float32Array || vertices instanceof Float64Array))
    throw TypeError('Expected xyz gel vertices');
  const [nx,ny,nz]=gelNormal(plane.normal);
  const [ax,ay,az]=finite(plane.at,3);
  // Project the affine transform once, keeping all per-vertex work scalar.
  const m=finite(model,16);
  const dot=i=>nx*m[i]+ny*m[i+1]+nz*m[i+2];
  const dx=dot(0),dy=dot(4),dz=dot(8);
  const x0=m[12],y0=m[13],z0=m[14];
  const distance=nx*(x0-ax)+ny*(y0-ay)+nz*(z0-az);
  let ph;
  if (shader) {
    finite([shader.time,shader.phase,shader.baseY,shader.heightM],4);
    if (shader.heightM<0) throw RangeError('Invalid gel channel height');
    ph=shader.time*3.4+x0*1.7+z0*2.3+shader.phase;
  }
  let minDistanceM=Infinity,maxDistanceM=-Infinity;
  for (let i=0;i<vertices.length;i+=3) {
    let x=vertices[i], y=vertices[i+1], z=vertices[i+2];
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z))
      throw TypeError('Non-finite gel vertex');
    if (shader) {
      // Mirror SpecialMaterialChannels.gelVertex before the model transform.
      const h=Math.max(0,Math.min(1,(y-shader.baseY)/Math.max(.001,shader.heightM)));
      const pulse=1+.075*h*Math.sin(ph);
      const spread=1/Math.sqrt(pulse);
      x=x*spread+.025*h*Math.sin(ph+y*8);
      z=z*spread+.025*h*Math.cos(ph+y*8);
      y=shader.baseY+(y-shader.baseY)*pulse;
    }
    const d=distance+dx*x+dy*y+dz*z;
    minDistanceM=Math.min(minDistanceM,d);
    maxDistanceM=Math.max(maxDistanceM,d);
  }
  return {minDistanceM,maxDistanceM};
}
