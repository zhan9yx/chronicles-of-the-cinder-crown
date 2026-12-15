// Orthographic first hits in the wall band. All distances refer to occupied voxels,
// independent of palette size, lighting, greedy merging and construction stamp count.
const metric = n => Number(n.toFixed(3));

function frontage(g, plan, side, sign) {
  const {dimX,dimZ,voxelSizeMeters:p} = g;
  const start = side ? plan.c : plan.a;
  const width = (side ? plan.d : plan.b) - start + 1;
  const height = plan.plate - plan.grade;
  const depth = side ? dimX : dimZ;
  const n = width*height;
  const hits = new Int16Array(n).fill(-1);
  const colors = new Uint32Array(n);
  let solid = 0;
  for (let v=0,i=0;v<height;v++) for (let u=0;u<width;u++,i++) {
    const axis = u+start, y = v+plan.grade;
    for (let r=0;r<depth;r++) {
      const k = sign>0 ? depth-1-r : r;
      const value = side ? g.get(k,y,axis) : g.get(axis,y,k);
      if (!value) continue;
      hits[i] = r;
      colors[i] = value & 0xffffff;
      solid++;
      break;
    }
  }
  // Broad relief affects a band on both sides of a step. One-voxel RGB seams
  // or isolated shallow scratches do not turn an entire blank bay into detail.
  const reach = Math.max(1,Math.round(.15/p));
  const jump = Math.ceil(.10/p);
  const squares = new Uint16Array(n);
  let relief = 0, tonal = 0, max = 0, corner;
  for (let v=0,i=0;v<height;v++) for (let u=0;u<width;u++,i++) {
    if (hits[i]<0) continue;
    let edge = false, contrast = false;
    for (const j of [u>=reach?i-reach:-1,u+reach<width?i+reach:-1,
      v>=reach?i-reach*width:-1,v+reach<height?i+reach*width:-1]) {
      if (j<0) continue;
      if (hits[j]<0 || Math.abs(hits[i]-hits[j])>=jump) edge = true;
      else for (const shift of [0,8,16]) {
        if (Math.abs(((colors[i]>>shift)&255)-((colors[j]>>shift)&255))>=24) contrast = true;
      }
    }
    if (edge) { relief++; continue; }
    if (contrast) tonal++;
    const size = 1 + (u && v ? Math.min(squares[i-1],squares[i-width],squares[i-width-1]) : 0);
    squares[i] = size;
    if (size>max) {
      max = size;
      corner = [u+start-size+1,v+plan.grade-size+1];
    }
  }
  return {areaM2:metric(solid*p*p), relief:metric(relief/(solid||1)), contrast:metric(tonal/(solid||1)),
    blankM:metric(max*p), corner};
}

/** Side coordinates are Z/Y, front and rear X/Y. Only the exposed envelope counts. */
export function facadeSurvey(g,plan) {
  if (!g || !plan) return null;
  const {a,b,c,d,grade,plate} = plan;
  if (![a,b,c,d,grade,plate].every(Number.isInteger) ||
    a<0 || c<0 || grade<0 || b>=g.dimX || d>=g.dimZ || plate>g.dimY || a>=b || c>=d || grade>=plate) return null;
  const faces = {
    front:frontage(g,plan,false,1), rear:frontage(g,plan,false,-1),
    left:frontage(g,plan,true,-1), right:frontage(g,plan,true,1),
  };
  const areaM2 = metric(Object.values(faces).reduce((sum,f)=>sum+f.areaM2,0));
  const weak = Object.keys(faces).filter(key=>{
    const f = faces[key];
    return f.areaM2>=12 && (f.blankM>=2.5 || (f.relief<.19 && f.contrast<.12));
  });
  return {areaM2,faces,weak};
}
