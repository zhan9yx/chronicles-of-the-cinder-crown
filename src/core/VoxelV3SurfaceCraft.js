import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from './VoxelCraftKernel.js';

export const MASTER = 'v3_mastercraft';
export const grid = (w,h,d,voxelSizeMeters) => new VoxelCraftGrid(w,h,d,{voxelSizeMeters});
const wave = Math.sin;
const bands = (x,y) => wave(Math.floor(x)*4.73 + Math.floor(y)*2.13);
const modulo = (n,m) => ((n%m)+m)%m;

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function blockHash2(a, b, seed = 17) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function blockHash3(a, b, c, seed = 23) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = clamp01(t);
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  const r = Math.round(ar + (br - ar) * k);
  const g = Math.round(ag + (bg - ag) * k);
  const bl = Math.round(ab + (bb - ab) * k);
  return (r << 16) | (g << 8) | bl;
}

function tintHex(hex, mulR, mulG = mulR, mulB = mulR) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * mulR)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * mulG)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 255) * mulB)));
  return (r << 16) | (g << 8) | b;
}

function normalizeSurfacePlane(opts) {
  if (!opts || typeof opts !== 'object') return null;
  const raw = opts.plane ?? opts.axis;
  if (typeof raw !== 'string') return null;
  const key = raw.trim().toLowerCase();
  if (key === 'xy' || key === 'yx' || key === 'x' || key === 'front' || key === 'rear') return 'xy';
  if (key === 'zy' || key === 'yz' || key === 'z' || key === 'left' || key === 'right') return 'zy';
  if (key === 'xz' || key === 'zx' || key === 'y' || key === 'top' || key === 'deck' || key === 'roof' || key === 'floor' || key === 'horizontal') return 'xz';
  return null;
}

function pickQuantizedBlockTone(baseHex, palette, h, variation, warmCoolShift) {
  if (palette) {
    const idx = Math.min(palette.length - 1, Math.floor(h * palette.length));
    return palette[idx];
  }
  const idx = Math.min(8, Math.floor(h * 9));
  const f = 1 + (idx - 4) * (variation * 0.48);
  const shift = ((idx % 3) - 1) * warmCoolShift;
  return tintHex(baseHex, f + shift, f, f - shift * 0.85);
}

function deepFreeze(value) {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  for (const key of Object.keys(value)) deepFreeze(value[key]);
  return Object.freeze(value);
}

// Quantise *features*, never independent RGB jitter. Direction follows the grain of each material.
// Supports both curried `paint(kind, base, opts)` -> `(x, y, z) => hex` and direct
// `paint(kind, base, x, y, z, opts)` -> `hex`. Architectural presets (`ashlar`, `plaster`,
// `timber`, `tile`, `thatch`) use orthogonal 3D or explicit face-tangent (`opts.plane`/`opts.axis`:
// `'xy' | 'zy' | 'xz'`) coordinates so horizontal slabs never produce 45-degree `x + z` chevrons.
export function paint(kind, base, optsOrX, yArg, zArg, directOpts) {
  if (typeof optsOrX === 'number' && typeof yArg === 'number' && typeof zArg === 'number') {
    return paint(kind, base, directOpts)(optsOrX, yArg, zArg);
  }
  const opts = optsOrX && typeof optsOrX === 'object' ? optsOrX : null;
  const step = typeof opts?.variance === 'number' && Number.isFinite(opts.variance)
    ? Math.max(0.015, Math.min(0.06, opts.variance * 0.45))
    : 0.035;
  const lo = 1 - step * 8;
  const palette = Array.from({length:17},(_,i)=>shadeColorHex(base, lo+i*step));
  const plane = normalizeSurfacePlane(opts);
  const courseH = Math.max(2, Math.round(opts?.courseH || 5));
  const blockW = Math.max(4, Math.round(opts?.blockW || 14));
  const blockD = Math.max(4, Math.round(opts?.blockD || blockW));
  const stagger = typeof opts?.staggerRatio === 'number' && Number.isFinite(opts.staggerRatio)
    ? opts.staggerRatio : 0.5;
  const halfW = Math.floor(blockW * stagger);
  const halfD = Math.floor(blockD * stagger);
  const yOff = Math.round(opts?.yOffset || 0);
  const showMortar = opts?.mortar !== false;
  const plankW = Math.max(2, Math.round(opts?.plankW || 6));
  const plankLen = Math.max(8, Math.round(opts?.plankLen || 32));
  const tileRowH = Math.max(2, Math.round(opts?.courseH || 5));
  const tileColW = Math.max(2, Math.round(opts?.blockW || (kind === 'tile' ? 9 : 5)));

  return (x,y,z) => {
    const u=x+z;
    let k=8;
    switch(kind) {
      case 'ashlar': {
        if (plane === 'xz') {
          const row = Math.floor(z / blockD);
          const sx = x + (row & 1) * halfW;
          const col = Math.floor(sx / blockW);
          const isMortar = showMortar && (modulo(z, blockD) === 0 || modulo(sx, blockW) === 0);
          k = isMortar ? 1 : 8 + 3 * bands(col, row);
        } else if (plane === 'xy') {
          const wy = y + yOff;
          const course = Math.floor(wy / courseH);
          const sx = x + (course & 1) * halfW;
          const col = Math.floor(sx / blockW);
          const isMortar = showMortar && (modulo(wy, courseH) === 0 || modulo(sx, blockW) === 0);
          k = isMortar ? 1 : 8 + 3 * bands(col, course);
        } else if (plane === 'zy') {
          const wy = y + yOff;
          const course = Math.floor(wy / courseH);
          const sz = z + (course & 1) * halfD;
          const col = Math.floor(sz / blockD);
          const isMortar = showMortar && (modulo(wy, courseH) === 0 || modulo(sz, blockD) === 0);
          k = isMortar ? 1 : 8 + 3 * bands(col, course);
        } else {
          // Orthogonal 3D running-bond blocks: crisp ashlar on XY/ZY walls and
          // axis-aligned rectangular slabs on XZ decks with zero 45-degree diagonal stripes.
          const wy = y + yOff;
          const course = Math.floor(wy / courseH);
          const sx = x + (course & 1) * halfW;
          const sz = z + ((course + 1) & 1) * halfD;
          const bx = Math.floor(sx / blockW);
          const bz = Math.floor(sz / blockD);
          const tone = 8 + 3 * wave(bx * 4.73 + course * 2.13 + bz * 7.19);
          k = showMortar && modulo(wy, courseH) === 0
            ? Math.max(1, Math.min(3, Math.round(tone * 0.25)))
            : tone;
        }
        break;
      }
      case 'plaster': {
        if (plane === 'xz') {
          k = 8 + 2 * bands(x / 17, z / 17);
        } else if (plane === 'xy') {
          k = 8 + 2 * bands((x + 3 * wave(y / 9)) / 17, y / 12) - (y < 18 ? 3 : 0);
        } else if (plane === 'zy') {
          k = 8 + 2 * bands((z + 3 * wave(y / 9)) / 17, y / 12) - (y < 18 ? 3 : 0);
        } else {
          const drift = 3 * wave(y / 9);
          const px = Math.floor((x + drift) / 17);
          const pz = Math.floor((z + drift) / 17);
          const py = Math.floor(y / 12);
          k = 8 + 2 * wave(px * 4.73 + py * 2.13 + pz * 3.17) - (y < 18 ? 3 : 0);
        }
        break;
      }
      case 'timber': {
        if (plane === 'xy') {
          const row = Math.floor((y + yOff) / plankW);
          const sx = x + (row & 1) * Math.floor(plankLen * 0.5);
          const knot = Math.hypot(modulo(x, 47) - 15, (modulo(y, 31) - 7) * 2);
          k = knot < 5 ? 3 + 3 * wave(knot * 2)
            : (showMortar && modulo(y + yOff, plankW) === 0 ? 3 : 8 + 3 * bands(sx / plankLen, row));
        } else if (plane === 'zy') {
          const row = Math.floor((y + yOff) / plankW);
          const sz = z + (row & 1) * Math.floor(plankLen * 0.5);
          const knot = Math.hypot(modulo(z, 47) - 15, (modulo(y, 31) - 7) * 2);
          k = knot < 5 ? 3 + 3 * wave(knot * 2)
            : (showMortar && modulo(y + yOff, plankW) === 0 ? 3 : 8 + 3 * bands(sz / plankLen, row));
        } else if (plane === 'xz') {
          const grainZ = opts?.grainAxis === 'z';
          const main = grainZ ? z : x;
          const cross = grainZ ? x : z;
          const row = Math.floor(cross / plankW);
          const sm = main + (row & 1) * Math.floor(plankLen * 0.5);
          const knot = Math.hypot(modulo(main, 47) - 15, (modulo(cross, 31) - 7) * 2);
          k = knot < 5 ? 3 + 3 * wave(knot * 2)
            : (showMortar && modulo(cross, plankW) === 0 ? 3 : 8 + 3 * bands(sm / plankLen, row));
        } else {
          const knot=Math.hypot(modulo(x,47)-15, (modulo(z,31)-7)*2);
          k=knot<5?3+3*wave(knot*2):8+3*bands(x/plankLen+Math.floor(z/plankW)*.43,Math.floor(y/plankW)+Math.floor(z/plankW));
        }
        break;
      }
      case 'endgrain': k=7+3*wave(Math.floor(Math.hypot(x,z))*1.7); break;
      case 'tile': case 'thatch': {
        if (plane === 'xy' || plane === 'zy') {
          const wy = y + yOff;
          const row = Math.floor(wy / tileRowH);
          const span = plane === 'zy' ? z : x;
          const col = Math.floor((span + (row & 1) * 4) / tileColW);
          k = 8 + 3 * bands(col, row) - (showMortar && modulo(wy, tileRowH) === 0 ? 3 : 0);
        } else {
          const row=Math.floor(z/tileRowH), col=Math.floor((x+modulo(row,2)*4)/tileColW);
          k=8+3*bands(col,row)-(showMortar && modulo(z,tileRowH)===0?3:0);
        }
        break;
      }
      case 'metal': k=8+2*bands(u/4,y/3)+(modulo(x+2*z-y,17)<3?4:0); break;
      case 'silk': k=8+3*wave(Math.floor(x/3)*1.4+Math.floor(y/14))+(y%9===0?1:0); break;
      case 'fur': case 'feather': case 'scale':
        k=8+3*bands((u+y*.55)/4,y/3)+(kind==='scale'&&modulo(y+Math.round(1.6*wave(u)),5)===0?-3:0); break;
      case 'glaze': k=8+4*bands((x+z*.5)/2,z/2)+(y%3===0?2:-1); break;
      default: throw new Error('Unknown surface '+kind);
    }
    return palette[Math.max(0,Math.min(16,Math.round(k)))];
  };
}

// Supercover a path by visiting every intermediate axis step, even on a one-cell strand.
export function strand(g,points,color,r=0,mat=1) {
  let [x,y,z]=points[0].map(Math.round);
  function stamp(){
    if(r) g.ellipsoid(x,y,z,r,r,r,color,mat);
    else g.set(x,y,z,typeof color==='function'?color(x,y,z):color,mat);
  }
  stamp();
  for(const [a,b,c] of points.slice(1)){
    const X=x,Y=y,Z=z,n=Math.ceil(Math.max(Math.abs(a-X),Math.abs(b-Y),Math.abs(c-Z)));
    for(let i=1;i<=n;i++){
      const t=i/n;
      x=Math.round(X+(a-X)*t);stamp();
      y=Math.round(Y+(b-Y)*t);stamp();
      z=Math.round(Z+(c-Z)*t);stamp();
    }
  }
}

// Parametric cloth, both warp and weft supercovered so folds stay connected at steep slopes.
export function drape(g,width,height,point,color,mat=1){
  const last=[], samples=[];
  (g.drapes??=[]).push(samples);
  for(let y=0;y<=height;y++) for(let x=0;x<=width;x++){
    const p=point(x,y);
    samples.push(g._idx(...p.map(Math.round)));
    if(y) strand(g,[last[x],p],color,0,mat);
    if(x) strand(g,[last[x-1],p],color,0,mat);
    last[x]=p;
  }
}

export function lathe(g,x,z,profile,color,mat=1){
  for(let i=1;i<profile.length;i++){
    const [y0,r0]=profile[i-1], [y1,r1]=profile[i];
    for(let y=y0;y<=y1;y++){
      const r=r0+(r1-r0)*(y-y0)/Math.max(1,y1-y0);
      g.ellipsoid(x,y,z,r,.5,r,color,mat);
    }
  }
}

export function relief(g,x,y,z,w,h,color){
  for(let i=0;i<2;i++) strand(g,[[x+i,y+i,z+i],[x+w-i,y+i,z+i],[x+w-i,y+h-i,z+i],
    [x+i,y+h-i,z+i],[x+i,y+i,z+i]],color);
}

export function windowBay(g,x,y,z,wood,shutter,side=1){
  // Exterior at z, wall is 5 cells deep. Leave lit glass recessed behind the mullions.
  const Z=d=>z+side*d;
  for(let i=-9;i<=9;i++){
    const top=y+15+Math.round(Math.sqrt(81-i*i)*.6);
    g.clearBox(x+i,y,Z(-5),x+i,top,Z(2));
    g.box(x+i,y,Z(-4),x+i,top,Z(-4),i===0?wood:0xffcf78,'emissive_glass');
    g.box(x+i,top+1,z,x+i,top+2,Z(1),wood);
    if(i%5===0) g.box(x+i,y,Z(-3),x+i,top,Z(-3),wood);
  }
  for(const j of [6,13]) g.box(x-9,y+j,Z(-3),x+9,y+j,Z(-3),wood);
  g.box(x-12,y-2,Z(-2),x+12,y-1,Z(3),wood);
  for(const s of [-1,1]){
    g.box(x+s*10,y,z,x+s*11,y+17,Z(1),wood);
    g.box(x+s*12,y,z,x+s*17,y+16,Z(1),shutter);
    for(const h of [2,13]) g.box(x+s*11,y+h,Z(2),x+s*17,y+h,Z(2),wood);
  }
}

// Inclusive plate rectangle. Fill gables and eave closures up to each roof sample.
// Neighbour overlap is computed from actual rise, including non-linear sag and kick.
export function lockRoof(g,{x0,x1,z0,z1,plate,rise,hip=false,kick=0,sag=0,cover,wall,over=7}){
  const cx=(x0+x1)/2,cz=(z0+z1)/2;
  function at(x,z){
    const u=Math.abs(x-cx)/(x1-cx),v=Math.abs(z-cz)/(z1-cz);
    const t=hip?Math.max(u,v):v;
    return plate+2+Math.round(rise*Math.max(0,1-t)+kick*Math.pow(t,4)-sag*Math.max(0,1-u*u)*Math.max(0,1-v));
  }
  for(let z=z0-over;z<=z1+over;z++) for(let x=x0-over;x<=x1+over;x++){
    const h=at(x,z), low=Math.min(h-2,at(x-1,z),at(x,z-1));
    const edge=x>=x0&&x<=x1&&z>=z0&&z<=z1&&Math.min(x-x0,x1-x,z-z0,z1-z)<5;
    if(edge) {
      g.box(x,Math.min(plate,low),z,x,Math.max(plate,low),z,wall);
      (g.roofSeams??=[]).push([x,z,plate,h]);
    }
    g.box(x,low,z,x,h+(Math.floor(Math.abs(z-cz))%5===0?1:0),z,cover);
  }
}

// Some RoomKit adapters forward (entryId, ctx) to a builder that takes
// only (ctx). Recover only that exact synchronous call, never a sub-asset.
let currentInspection;
export function inspectCraftBuild(entryId, ctx, build) {
  const previous = currentInspection;
  currentInspection = { entryId, ctx };
  try {
    return build(ctx);
  } finally {
    currentInspection = previous;
  }
}

export function finish(id,g,ctx={},extra={}){
  if (typeof ctx === 'string' && ctx === id && currentInspection?.entryId === id) {
    ctx = currentInspection.ctx;
  }
  ctx.inspectGrid?.(g,'root');
  const h=buildCraftAssetHandle(id,g,{lodLevel:ctx.lodLevel});
  Object.assign(h,{craftTier:MASTER,...extra});
  Object.assign(h.object3D,{name:id,craftTier:MASTER});
  h.object3D.userData.craftTier=MASTER;
  return h;
}

// Retain the original contract-budget renderer for constrained callers and regression tests.
// Gallery dimensions are generated from the measured, occupied LOD0 cells, never nominal canvases.
export function upgrade(entry,build,vs,span,overrides={}){
  const [w,h,d]=span.map(n=>+(n*vs).toFixed(5));
  const bounds={min:{x:-w/2,y:0,z:-d/2},max:{x:w/2,y:h,z:d/2}};
  const scalePoint=p=>Object.fromEntries(['x','y','z'].map(k=>[k,
    bounds.min[k]+(p[k]-entry.bounds.min[k])*(bounds.max[k]-bounds.min[k])/(entry.bounds.max[k]-entry.bounds.min[k])]));
  const colliders=entry.colliders?.map(c=>c.bounds?{...c,bounds:{min:scalePoint(c.bounds.min),max:scalePoint(c.bounds.max)}}:c);
  return Object.freeze({...entry,craftTier:MASTER,bounds,colliders,
    ...(entry.furnishingMeta?{furnishingMeta:{...entry.furnishingMeta,colliders,heightM:h}}:{}),
    budget:{...entry.budget,voxelSizeMeters:vs},
    ...(entry.creatureMeta?{creatureMeta:{...entry.creatureMeta,colliders,voxelSizeMeters:vs}}:{}),
    budgetVariant:entry,
    buildVisual(ctx={}){
      if(ctx.contractBudget)return entry.buildVisual(ctx);
      const handle=build(entry.id,ctx);
      if(ctx.scope?.onDispose&&typeof handle?.dispose==='function'){
        const dispose=handle.dispose.bind(handle);
        const cancel=ctx.scope.onDispose(dispose);
        handle.dispose=()=>{cancel?.();dispose();};
      }
      return handle;
    },
    ...overrides});
}

// ============================================================================
// MegaFacadeCraftV2 — Greedy-Mesher-Friendly Super-Large Architecture Helpers
// Pure JS, zero `three` imports, zero static water, strictly block-quantized.
// ============================================================================

export const MEGA_FACADE_STANDARD_LIMITS = deepFreeze({
  voxelSizeMeters: 0.0625,
  maxLod0Verts: 330000,
  minReliefDepthVoxels: 2,
  heroReliefDepthVoxels: 4,
  minChromaticHueBuckets: 5,
  minBlockQuantumW: 8,
  minBlockQuantumH: 4,
  forbidDiagonalDeckStripes: true,
  forbidStaticWater: true,
  forbidThreeImports: true,
});

/**
 * Compute a greedy-mesh-friendly, face-tangent dressed-stone block color at (x, y, z).
 * Quantizes color per macro stone block (`blockW x courseH`, default `16 x 8` voxels)
 * instead of per-voxel noise, keeping LOD0 vertex counts 30%-50% leaner while eliminating
 * 45-degree `u = x + z` diagonal stripes on horizontal surfaces.
 *
 * @param {number} x
 * @param {number} y
 * @param {number} z
 * @param {object} [opts]
 * @returns {number} 24-bit 0xRRGGBB integer color
 */
export function dressedBlockColor(x, y, z, opts = {}) {
  const palette = Array.isArray(opts.palette) && opts.palette.length > 0 ? opts.palette : null;
  const baseHex = typeof opts.baseHex === 'number' ? (opts.baseHex & 0x00ffffff) : (palette ? palette[0] : 0xc4b092);
  const courseH = Math.max(2, Math.round(opts.courseH ?? 8));
  const blockW = Math.max(4, Math.round(opts.blockW ?? 16));
  const blockD = Math.max(4, Math.round(opts.blockD ?? blockW));
  const staggerRatio = typeof opts.staggerRatio === 'number' && Number.isFinite(opts.staggerRatio)
    ? opts.staggerRatio : 0.5;
  const widthJitter = Math.max(0, Math.round(opts.widthJitter ?? 0));
  const yOffset = Math.round(opts.yOffset ?? 0);
  const seed = Math.round(opts.seed ?? 101);
  const variation = typeof opts.variation === 'number' && Number.isFinite(opts.variation)
    ? opts.variation : 0.11;
  const warmCoolShift = typeof opts.warmCoolShift === 'number' && Number.isFinite(opts.warmCoolShift)
    ? opts.warmCoolShift : 0.04;
  const showMortar = opts.mortar !== false;
  const mortarChance = typeof opts.mortarChance === 'number' && Number.isFinite(opts.mortarChance)
    ? opts.mortarChance : 1.0;
  const mortarHex = typeof opts.mortarHex === 'number'
    ? (opts.mortarHex & 0x00ffffff)
    : shadeColorHex(baseHex, 0.58);
  const plane = normalizeSurfacePlane(opts);

  if (plane === 'xz') {
    const row = Math.floor(z / blockD);
    const offset = Math.round((row & 1) * blockW * staggerRatio);
    const ux = x + offset;
    const col = Math.floor(ux / blockW);
    if (showMortar && (modulo(z, blockD) === 0 || modulo(ux, blockW) === 0)) {
      if (mortarChance >= 1 || blockHash2(col, row, seed + 5) < mortarChance) {
        return mortarHex;
      }
    }
    return pickQuantizedBlockTone(baseHex, palette, blockHash2(col, row, seed), variation, warmCoolShift);
  }

  const wy = y + yOffset;
  const row = Math.floor(wy / courseH);

  if (plane === 'xy' || plane === 'zy') {
    const localU = plane === 'zy' ? z : x;
    const baseSpan = plane === 'zy' ? blockD : blockW;
    const span = widthJitter > 0
      ? Math.max(4, baseSpan + (modulo(row * 3, 5) - 2) * widthJitter)
      : baseSpan;
    const offset = widthJitter > 0
      ? Math.round((modulo(row * 7, 11) / 11) * span)
      : Math.round((row & 1) * span * staggerRatio);
    const u = localU + offset;
    const col = Math.floor(u / span);
    if (showMortar && (modulo(wy, courseH) === 0 || modulo(u, span) === 0)) {
      if (mortarChance >= 1 || blockHash2(col, row, seed + 5) < mortarChance) {
        return mortarHex;
      }
    }
    return pickQuantizedBlockTone(baseHex, palette, blockHash2(col, row, seed), variation, warmCoolShift);
  }

  // Orthogonal 3D running-bond blocks: zero x + z diagonal shear on horizontal decks.
  const sx = x + Math.round((row & 1) * blockW * staggerRatio);
  const sz = z + Math.round(((row + 1) & 1) * blockD * staggerRatio);
  const bx = Math.floor(sx / blockW);
  const bz = Math.floor(sz / blockD);
  const tone = pickQuantizedBlockTone(baseHex, palette, blockHash3(bx, row, bz, seed), variation, warmCoolShift);
  if (showMortar && modulo(wy, courseH) === 0) {
    if (mortarChance >= 1 || blockHash3(bx, row, bz, seed + 5) < mortarChance) {
      return mixHex(tone, mortarHex, 0.78);
    }
  }
  return tone;
}

/**
 * Apply macro vertical weathering and tonal zoning snapped strictly to quantized course bands
 * (`courseH`, default 8 voxels) so greedy meshing preserves large horizontal quads.
 * Zones: damp/mossy plinth -> cool splash lower wall -> sunlit mid-wall -> rain-streaked /
 * sun-bleached upper parapet.
 *
 * @param {number} hex 24-bit 0xRRGGBB base color
 * @param {number} y vertical voxel coordinate
 * @param {number} height total wall height in voxels
 * @param {object} [opts]
 * @returns {number} 24-bit 0xRRGGBB weathered color
 */
export function verticalWeatheringMod(hex, y, height, opts = {}) {
  const base = hex & 0x00ffffff;
  const wallH = Math.max(1, Number(height) || 192);
  const courseH = Math.max(2, Math.round(opts.courseH ?? 8));
  const yOffset = Math.round(opts.yOffset ?? 0);
  const wy = y + yOffset;
  const courseIdx = Math.floor(wy / courseH);
  const t = clamp01(((courseIdx + 0.5) * courseH) / wallH);

  const plinthEnd = typeof opts.plinthEnd === 'number' ? opts.plinthEnd : 0.20;
  const lowerEnd = typeof opts.lowerEnd === 'number' ? opts.lowerEnd : 0.36;
  const crownStart = typeof opts.crownStart === 'number' ? opts.crownStart : 0.80;
  const plinthDarken = typeof opts.plinthDarken === 'number' ? opts.plinthDarken : 0.22;
  const lowerCool = typeof opts.lowerCool === 'number' ? opts.lowerCool : 0.06;
  const bleachedLift = typeof opts.bleachedLift === 'number' ? opts.bleachedLift : 0.09;
  const plinthTintHex = typeof opts.plinthTintHex === 'number' ? (opts.plinthTintHex & 0x00ffffff) : 0x35433b;
  const mossStrength = clamp01(typeof opts.mossStrength === 'number' ? opts.mossStrength : 0.25);
  const mossHex = typeof opts.mossHex === 'number' ? (opts.mossHex & 0x00ffffff) : 0x3c5830;
  const mossBlockW = Math.max(4, Math.round(opts.mossBlockW ?? 8));
  const rainStreakStrength = clamp01(typeof opts.rainStreakStrength === 'number' ? opts.rainStreakStrength : 0.28);
  const stainHex = typeof opts.stainHex === 'number' ? (opts.stainHex & 0x00ffffff) : 0x565047;
  const streakW = Math.max(2, Math.round(opts.streakWidth ?? 4));
  const streakSpacing = Math.max(streakW * 2, Math.round(opts.streakSpacing ?? 24));
  const corniceFrac = typeof opts.corniceFrac === 'number' ? opts.corniceFrac : crownStart;
  const seed = Math.round(opts.seed ?? 211);
  const hasHorizontalCoord = typeof opts.u === 'number' || typeof opts.x === 'number' || typeof opts.z === 'number';
  const uCoord = typeof opts.u === 'number'
    ? opts.u
    : (opts.axis === 'z' || opts.plane === 'zy' ? (opts.z ?? 0) : (opts.x ?? 0));

  let out = base;

  if (t < plinthEnd && plinthEnd > 0) {
    const depth = clamp01(1 - t / plinthEnd);
    const mul = 1 - plinthDarken * (0.45 + 0.55 * depth);
    out = tintHex(out, mul * 0.97, mul, mul * 1.02);
    out = mixHex(out, plinthTintHex, 0.16 * depth);
    if (mossStrength > 0 && hasHorizontalCoord) {
      const mCol = Math.floor(uCoord / mossBlockW);
      const h = blockHash2(mCol, courseIdx, seed + 19);
      if (h < mossStrength * (0.35 + 0.65 * depth)) {
        out = mixHex(out, mossHex, clamp01(0.32 + 0.42 * depth));
      }
    }
  } else if (t < lowerEnd && lowerEnd > plinthEnd) {
    const k = clamp01(1 - (t - plinthEnd) / (lowerEnd - plinthEnd));
    const mul = 1 - lowerCool * k;
    out = tintHex(out, mul * 0.985, mul, mul * 1.015);
  } else if (t >= crownStart && crownStart < 1) {
    const k = clamp01((t - crownStart) / Math.max(0.05, 1 - crownStart));
    const lift = 1 + bleachedLift * (0.35 + 0.65 * k);
    out = tintHex(out, lift * 1.01, lift, lift * 0.985);
  }

  // Quantized vertical rain-streak columns dropping below the upper cornice line
  if (rainStreakStrength > 0 && hasHorizontalCoord && t < corniceFrac && t >= Math.max(plinthEnd, corniceFrac - 0.34)) {
    const bucket = Math.floor(uCoord / streakSpacing);
    const localU = modulo(uCoord, streakSpacing);
    const streakCenter = Math.floor(blockHash2(bucket, 1, seed + 37) * Math.max(1, streakSpacing - streakW));
    if (localU >= streakCenter && localU < streakCenter + streakW) {
      const dropFrac = 0.08 + blockHash2(bucket, 2, seed + 41) * 0.24;
      const distBelow = corniceFrac - t;
      if (distBelow <= dropFrac) {
        const fade = clamp01(1 - distBelow / Math.max(0.04, dropFrac));
        out = mixHex(out, stainHex, rainStreakStrength * (0.35 + 0.65 * fade));
      }
    }
  }

  return out;
}

/**
 * Compute polychrome horizontal masonry banding, inlaid geometric friezes, carved entablature
 * courses, or hammered-bronze structural bands while preserving block-level greedy meshing
 * and orthogonal horizontal deck layout (zero `u = x + z` diagonal stripes).
 *
 * @param {number} x
 * @param {number} y
 * @param {number} z
 * @param {object} [opts]
 * @returns {number} 24-bit 0xRRGGBB integer color
 */
export function bandedCourseColor(x, y, z, opts = {}) {
  const courseH = Math.max(2, Math.round(opts.courseH ?? 8));
  const blockW = Math.max(4, Math.round(opts.blockW ?? 16));
  const blockD = Math.max(4, Math.round(opts.blockD ?? blockW));
  const yOffset = Math.round(opts.yOffset ?? 0);
  const wy = y + yOffset;
  const plane = normalizeSurfacePlane(opts);
  const primaryPalette = Array.isArray(opts.primaryPalette) && opts.primaryPalette.length > 0 ? opts.primaryPalette : null;
  const secondaryPalette = Array.isArray(opts.secondaryPalette) && opts.secondaryPalette.length > 0 ? opts.secondaryPalette : null;
  const primaryHex = typeof opts.primaryHex === 'number' ? (opts.primaryHex & 0x00ffffff) : (primaryPalette ? primaryPalette[0] : 0xe3d9c5);
  const secondaryHex = typeof opts.secondaryHex === 'number' ? (opts.secondaryHex & 0x00ffffff) : (secondaryPalette ? secondaryPalette[0] : 0x2f506e);
  const accentHex = typeof opts.accentHex === 'number' ? (opts.accentHex & 0x00ffffff) : 0xd9b04c;
  const accentStep = Math.max(4, Math.round(opts.accentStep ?? 12));
  const pattern = opts.pattern || 'striped';
  const seed = Math.round(opts.seed ?? 307);

  // Horizontal deck plane: strictly orthogonal bordered stone courses in (x, z), never x + z.
  if (plane === 'xz') {
    const periodRows = Math.max(2, Math.round(opts.periodCourses ?? 4));
    const secondaryRows = Math.max(1, Math.min(periodRows - 1, Math.round(opts.secondaryCourses ?? 1)));
    const row = Math.floor(z / blockD);
    const isBandRow = modulo(row, periodRows) >= periodRows - secondaryRows;
    if (isBandRow) {
      return dressedBlockColor(x, y, z, {
        baseHex: secondaryHex,
        palette: secondaryPalette,
        mortarHex: opts.secondaryMortarHex ?? shadeColorHex(secondaryHex, 0.62),
        plane: 'xz',
        blockW,
        blockD,
        mortar: opts.mortar,
        seed: seed + 17,
      });
    }
    return dressedBlockColor(x, y, z, {
      baseHex: primaryHex,
      palette: primaryPalette,
      mortarHex: opts.primaryMortarHex ?? opts.mortarHex ?? shadeColorHex(primaryHex, 0.68),
      plane: 'xz',
      blockW,
      blockD,
      mortar: opts.mortar,
      seed,
    });
  }

  const localU = plane === 'zy' ? z : x;

  const evalBandPattern = (pat, bHex, bPal, aHex, step, bandY0, bandH, bMortar) => {
    const relY = wy - bandY0;
    const cellU = modulo(localU, step);
    if (pat === 'inlaid_key') {
      const marginY = bandH >= 6 ? 2 : 1;
      if (relY >= marginY && relY < bandH - marginY && cellU >= 2 && cellU < Math.min(step - 2, 6)) {
        return aHex;
      }
      return bPal ? bPal[Math.floor(blockHash2(Math.floor(localU / step), Math.floor(bandY0 / courseH), seed + 29) * bPal.length)] : bHex;
    }
    if (pat === 'checker_frieze') {
      const slot = Math.floor(localU / step);
      return (slot & 1) === 0 ? bHex : aHex;
    }
    if (pat === 'bronze_band') {
      const midY = Math.floor(bandH * 0.5);
      if (relY >= midY - 1 && relY <= midY && cellU >= 2 && cellU < 4) {
        return aHex;
      }
      return bHex;
    }
    return dressedBlockColor(x, y, z, {
      baseHex: bHex,
      palette: bPal,
      mortarHex: bMortar ?? shadeColorHex(bHex, 0.62),
      plane,
      courseH,
      blockW,
      blockD,
      yOffset,
      mortar: opts.mortar,
      seed: seed + 17,
    });
  };

  // Explicit elevation belts take priority when defined
  if (Array.isArray(opts.bands)) {
    for (let i = 0; i < opts.bands.length; i += 1) {
      const b = opts.bands[i];
      if (!b || wy < b.y0 || wy > b.y1) continue;
      const bHex = typeof b.color === 'number' ? (b.color & 0x00ffffff) : secondaryHex;
      const bPal = Array.isArray(b.palette) && b.palette.length > 0 ? b.palette : null;
      const aHex = typeof b.accentColor === 'number' ? (b.accentColor & 0x00ffffff) : accentHex;
      const step = Math.max(4, Math.round(b.accentStep ?? accentStep));
      return evalBandPattern(b.pattern || pattern, bHex, bPal, aHex, step, b.y0, Math.max(2, b.y1 - b.y0 + 1), b.mortarHex);
    }
  }

  // Periodic repeating course bands
  const periodCourses = Math.max(2, Math.round(opts.periodCourses ?? 4));
  const secondaryCourses = Math.max(1, Math.min(periodCourses - 1, Math.round(opts.secondaryCourses ?? 1)));
  const course = Math.floor(wy / courseH);
  const courseInPeriod = modulo(course, periodCourses);
  if (courseInPeriod >= periodCourses - secondaryCourses) {
    const bandStartY = (course - (courseInPeriod - (periodCourses - secondaryCourses))) * courseH;
    return evalBandPattern(
      pattern,
      secondaryHex,
      secondaryPalette,
      accentHex,
      accentStep,
      bandStartY,
      secondaryCourses * courseH,
      opts.secondaryMortarHex
    );
  }

  return dressedBlockColor(x, y, z, {
    baseHex: primaryHex,
    palette: primaryPalette,
    mortarHex: opts.primaryMortarHex ?? opts.mortarHex ?? shadeColorHex(primaryHex, 0.68),
    plane,
    courseH,
    blockW,
    blockD,
    yOffset,
    mortar: opts.mortar,
    seed,
  });
}

/**
 * Quantized architectural relief depth shading for recessed niches/coffers/blind arcades
 * (`depthOffset < 0`) and projecting pilasters/buttresses/quoins/dentils (`depthOffset > 0`).
 * Snaps depth to discrete `stepSize` tiers (default 2 voxels) so each relief plane merges cleanly.
 *
 * @param {number} baseHex 24-bit 0xRRGGBB color
 * @param {number} depthOffset signed voxel offset from wall datum (<0 recessed, >0 projecting)
 * @param {object} [opts]
 * @returns {number} 24-bit 0xRRGGBB shaded color
 */
export function recessedReliefColor(baseHex, depthOffset, opts = {}) {
  const base = baseHex & 0x00ffffff;
  const depth = Number(depthOffset) || 0;
  if (depth === 0) return base;

  const stepSize = Math.max(1, Math.round(opts.stepSize ?? 2));
  const recessStep = typeof opts.recessStep === 'number' ? opts.recessStep : 0.09;
  const projectStep = typeof opts.projectStep === 'number' ? opts.projectStep : 0.045;
  const minShade = typeof opts.minShade === 'number' ? opts.minShade : 0.56;
  const maxShade = typeof opts.maxShade === 'number' ? opts.maxShade : 1.16;
  const coolShift = typeof opts.coolShift === 'number' ? opts.coolShift : 0.03;
  const warmShift = typeof opts.warmShift === 'number' ? opts.warmShift : 0.02;

  const tier = depth < 0 ? -Math.ceil(-depth / stepSize) : Math.ceil(depth / stepSize);
  if (tier < 0) {
    const mul = Math.max(minShade, 1 + tier * recessStep);
    let out = tintHex(base, mul * (1 - coolShift), mul, mul * (1 + coolShift * 1.2));
    if (typeof opts.ambientTintHex === 'number') {
      out = mixHex(out, opts.ambientTintHex & 0x00ffffff, Math.min(0.35, -tier * 0.08));
    }
    return out;
  }

  const mul = Math.min(maxShade, 1 + tier * projectStep);
  return tintHex(base, mul * (1 + warmShift), mul, mul * (1 - warmShift * 0.8));
}

/**
 * Canonical 7 Super-Large Architectural Facade Grammar Presets for `MegaFacadeCraftV2`.
 * Each landmark picks a distinct grammar aligned with its district and civic role;
 * never clone the same facade grammar across unrelated super-large structures.
 */
export const FACADE_GRAMMAR_PRESETS = deepFreeze({
  OPT1_ASHLAR_WEATHERING: {
    id: 'OPT1_ASHLAR_WEATHERING',
    code: 'OPT1',
    name: 'Ashlar + Weathering',
    nameZh: '条石风化',
    districts: ['harbor_seawall', 'quay_wharf', 'stone_bridge', 'canal_lock', 'lower_retaining_tier'],
    block: { blockW: 24, courseH: 8, blockD: 22, deckBlockW: 24, deckBlockD: 16, staggerRatio: 0.5, widthJitter: 2 },
    palette: {
      plinth: [0x3b4146, 0x454c50, 0x4e5453, 0x38433e, 0x565b59],
      plinthMortar: 0x282c2f,
      wall: [0xc4b092, 0xcfbb9b, 0xb29e81, 0xd4c2a2, 0xbfa98b, 0xad9a7f],
      wallMortar: 0x5d5548,
      secondary: [0x827b6e, 0x918876, 0x767268, 0x9d927f],
      accent: 0x9e6340,
      trim: 0xc2b399,
      metal: 0x272c32,
      brass: 0xc29848,
      glass: 0x334c63,
      glow: 0xffd27a,
      deck: [0xd9cfb9, 0xe2d8c3, 0xcfc4ac, 0xe6dcc8],
      back: [0x585c60, 0x5f6367, 0x53575b, 0x64686c],
      foliage: [0x334d2b, 0x446136, 0x577540, 0x446b5e],
    },
    materials: ['stone', 'ashlar', 'iron', 'brass', 'glass', 'foliage', 'emissive_rune'],
    banding: { enabled: false, periodCourses: 4, secondaryCourses: 1, pattern: 'striped', accentStep: 12 },
    weathering: {
      plinthEnd: 0.22,
      lowerEnd: 0.38,
      crownStart: 0.80,
      plinthDarken: 0.24,
      lowerCool: 0.08,
      bleachedLift: 0.10,
      mossStrength: 0.35,
      rainStreakStrength: 0.38,
      plinthTintHex: 0x33413b,
      mossHex: 0x3e5c32,
      stainHex: 0x5e584e,
    },
    relief: {
      minDepthVoxels: 3,
      heroDepthVoxels: 12,
      stepSize: 2,
      motifs: ['battered_basalt_plinth', 'bossed_quoins', 'deep_blind_arcades', 'rain_streaked_cornice', 'leaded_mullion_windows', 'dry_stormwater_culvert'],
    },
    budgets: { voxelSizeMeters: 0.0625, maxLod0Verts: 330000, minHueBuckets: 5 },
  },

  OPT2_POLYCHROME_MOSAIC: {
    id: 'OPT2_POLYCHROME_MOSAIC',
    code: 'OPT2',
    name: 'Polychrome Mosaic',
    nameZh: '多色嵌画',
    districts: ['acropolis_curtain_wall', 'ceremonial_plaza', 'palace_crown', 'processional_stairway'],
    block: { blockW: 24, courseH: 12, blockD: 24, deckBlockW: 24, deckBlockD: 16, staggerRatio: 0.5, widthJitter: 0 },
    palette: {
      plinth: [0x505a66, 0x5c6672, 0x46505c, 0x67707a],
      plinthMortar: 0x353c45,
      wall: [0xe3d9c5, 0xebe2d0, 0xd8cdb6, 0xded3be, 0xeee6d6],
      wallMortar: 0xb7a98e,
      secondary: [0x2f506e, 0x37769c, 0xa85639, 0x8f2f2b],
      accent: 0xd9b04c,
      trim: 0xf0eadc,
      metal: 0x2b3038,
      brass: 0xd9b04c,
      glass: 0x7cb6cc,
      glow: 0xffe08a,
      deck: [0xe3d9c5, 0xebe2d0, 0xd8cdb6, 0xf0eadc],
      back: [0x4c545e, 0x535b65, 0x474f58, 0x57606b],
      foliage: [0x3c6b48, 0x508057],
    },
    materials: ['stone', 'ashlar', 'tile', 'glaze', 'iron', 'brass', 'emissive_rune'],
    banding: { enabled: true, periodCourses: 4, secondaryCourses: 1, pattern: 'inlaid_key', accentStep: 12 },
    weathering: {
      plinthEnd: 0.15,
      lowerEnd: 0.28,
      crownStart: 0.84,
      plinthDarken: 0.14,
      lowerCool: 0.04,
      bleachedLift: 0.06,
      mossStrength: 0.0,
      rainStreakStrength: 0.12,
      plinthTintHex: 0x404a56,
      mossHex: 0x3c5830,
      stainHex: 0x7a7368,
    },
    relief: {
      minDepthVoxels: 3,
      heroDepthVoxels: 12,
      stepSize: 2,
      motifs: ['polychrome_horizontal_banding', 'striped_voussoir_archivolts', 'recessed_mosaic_fresco_niches', 'gilded_brass_keystones', 'greek_key_frieze'],
    },
    budgets: { voxelSizeMeters: 0.0625, maxLod0Verts: 330000, minHueBuckets: 5 },
  },

  OPT3_BUTTRESS_IRON_IVY: {
    id: 'OPT3_BUTTRESS_IRON_IVY',
    code: 'OPT3',
    name: 'Buttress + Iron + Ivy',
    nameZh: '扶壁铁藤',
    districts: ['rampart_gatehouse', 'cliffside_keep', 'cathedral_sanctum', 'guild_bastion', 'skybridge_towers'],
    block: { blockW: 22, courseH: 9, blockD: 20, deckBlockW: 24, deckBlockD: 16, staggerRatio: 0.5, widthJitter: 2 },
    palette: {
      plinth: [0x3d4045, 0x474a50, 0x34383d, 0x52555a],
      plinthMortar: 0x25282c,
      wall: [0x7c7a74, 0x87837b, 0x706e6a, 0x928c81, 0x76746f, 0x8d877c],
      wallMortar: 0x4c4a46,
      secondary: [0xaca392, 0xb5ab98, 0xa29888],
      accent: 0x9c323a,
      trim: 0xa69f92,
      metal: 0x22262b,
      brass: 0xba9244,
      glass: 0x2f4354,
      glow: 0xf2b955,
      deck: [0x7c7a74, 0x87837b, 0x706e6a, 0x928c81],
      back: [0x4c4f53, 0x53565a, 0x474a4e, 0x595c60],
      foliage: [0x243f1f, 0x33562b, 0x446d36, 0x578542, 0x426158],
    },
    materials: ['stone', 'ashlar', 'timber', 'iron', 'brass', 'glass', 'foliage', 'emissive_rune'],
    banding: { enabled: false, periodCourses: 5, secondaryCourses: 1, pattern: 'striped', accentStep: 12 },
    weathering: {
      plinthEnd: 0.20,
      lowerEnd: 0.36,
      crownStart: 0.82,
      plinthDarken: 0.22,
      lowerCool: 0.06,
      bleachedLift: 0.04,
      mossStrength: 0.24,
      rainStreakStrength: 0.30,
      plinthTintHex: 0x303638,
      mossHex: 0x2f5228,
      stainHex: 0x484642,
    },
    relief: {
      minDepthVoxels: 4,
      heroDepthVoxels: 15,
      stepSize: 2,
      motifs: ['stepped_gothic_buttresses', 'pointed_lancet_rose_tracery', 'amber_backlit_stained_glass', 'wrought_iron_tie_rods_sconces', 'rooted_climbing_ivy'],
    },
    budgets: { voxelSizeMeters: 0.0625, maxLod0Verts: 330000, minHueBuckets: 5 },
  },

  OPT4_CLASSICAL_COLONNADE_COFFERED: {
    id: 'OPT4_CLASSICAL_COLONNADE_COFFERED',
    code: 'OPT4',
    name: 'Classical Colonnade + Coffered Portico',
    nameZh: '古典柱廊',
    districts: ['grand_senate', 'pantheon', 'grand_library', 'civic_law_court', 'forum_basilica'],
    block: { blockW: 20, courseH: 10, blockD: 20, deckBlockW: 20, deckBlockD: 20, staggerRatio: 0.5, widthJitter: 0 },
    palette: {
      plinth: [0x6a727c, 0x767e88, 0x5f6770, 0x808892],
      plinthMortar: 0x4a5159,
      wall: [0xe7e1d4, 0xefeae0, 0xdcd5c5, 0xf3efe6, 0xd4cbb8],
      wallMortar: 0xb8afa0,
      secondary: [0x66343d, 0x354761, 0x9a968e, 0x87847d],
      accent: 0xb58d46,
      trim: 0xf2ece0,
      metal: 0x6d5b3e,
      brass: 0xb58d46,
      glass: 0x4b7a6c,
      glow: 0xffd478,
      deck: [0xe7e1d4, 0xdcd5c5, 0x6a727c, 0xefeae0],
      back: [0x8c877d, 0x807c73, 0x969187, 0x78746c],
      foliage: [0x5c6e3b, 0x4b7a6c],
    },
    materials: ['stone', 'ashlar', 'brass', 'iron', 'glaze', 'emissive_rune'],
    banding: { enabled: true, periodCourses: 5, secondaryCourses: 1, pattern: 'checker_frieze', accentStep: 12 },
    weathering: {
      plinthEnd: 0.14,
      lowerEnd: 0.26,
      crownStart: 0.84,
      plinthDarken: 0.14,
      lowerCool: 0.04,
      bleachedLift: 0.07,
      mossStrength: 0.0,
      rainStreakStrength: 0.14,
      plinthTintHex: 0x5a626b,
      mossHex: 0x4d6138,
      stainHex: 0x8c877c,
    },
    relief: {
      minDepthVoxels: 4,
      heroDepthVoxels: 16,
      stepSize: 2,
      motifs: ['fluted_marble_colonnades', 'recessed_coffered_portico_soffits', 'carved_pediment_friezes', 'bronze_corinthian_capitals', 'stepped_stylobate'],
    },
    budgets: { voxelSizeMeters: 0.0625, maxLod0Verts: 330000, minHueBuckets: 5 },
  },

  OPT5_MERCANTILE_TIMBER_COPPER: {
    id: 'OPT5_MERCANTILE_TIMBER_COPPER',
    code: 'OPT5',
    name: 'Mercantile Timber + Verdigris Copper',
    nameZh: '商行铜穹',
    districts: ['grand_bazaar_rotunda', 'guild_exchange_palace', 'harbor_customs', 'merchant_arcade'],
    block: { blockW: 16, courseH: 8, blockD: 16, deckBlockW: 16, deckBlockD: 16, staggerRatio: 0.5, widthJitter: 1 },
    palette: {
      plinth: [0xa89274, 0xb59f80, 0x998468, 0xbfa98b],
      plinthMortar: 0x6e5f4b,
      wall: [0xe6dbc4, 0xeee4cf, 0xdccfb4, 0xd4c6aa],
      wallMortar: 0xb5a68a,
      secondary: [0x4a3424, 0x593f2b, 0x3f7b6e, 0xb85838],
      accent: 0xd99b38,
      trim: 0x4a3424,
      metal: 0x3f7b6e,
      brass: 0xb8683e,
      glass: 0x2f5a78,
      glow: 0xffcc6e,
      deck: [0xa89274, 0xb59f80, 0xb85838, 0x998468],
      back: [0x6e5f4b, 0x7a6a55, 0x635544, 0x85745e],
      foliage: [0x3f7b6e, 0x62a494, 0x8c3030],
    },
    materials: ['stone', 'ashlar', 'plaster', 'timber', 'tile', 'brass', 'iron', 'glass', 'emissive_rune'],
    banding: { enabled: true, periodCourses: 3, secondaryCourses: 1, pattern: 'striped', accentStep: 12 },
    weathering: {
      plinthEnd: 0.20,
      lowerEnd: 0.34,
      crownStart: 0.82,
      plinthDarken: 0.18,
      lowerCool: 0.05,
      bleachedLift: 0.05,
      mossStrength: 0.10,
      rainStreakStrength: 0.22,
      plinthTintHex: 0x5a4c3b,
      mossHex: 0x426138,
      stainHex: 0x6e6254,
    },
    relief: {
      minDepthVoxels: 3,
      heroDepthVoxels: 10,
      stepSize: 2,
      motifs: ['dressed_lower_stone_arcade', 'cantilevered_dark_oak_half_timber', 'verdigris_copper_ribbed_domes', 'terracotta_awning_galleries', 'guild_clock_pediment'],
    },
    budgets: { voxelSizeMeters: 0.0625, maxLod0Verts: 330000, minHueBuckets: 5 },
  },

  OPT6_BASALT_FORTRESS_AQUEDUCT: {
    id: 'OPT6_BASALT_FORTRESS_AQUEDUCT',
    code: 'OPT6',
    name: 'Basalt Fortress + Hammered Bronze Aqueduct',
    nameZh: '玄岩铜箍',
    districts: ['seagate_lighthouse', 'fortress_bridge', 'grand_aqueduct', 'gorge_viaduct', 'hydro_citadel'],
    block: { blockW: 24, courseH: 12, blockD: 24, deckBlockW: 24, deckBlockD: 16, staggerRatio: 0.5, widthJitter: 2 },
    palette: {
      plinth: [0x272c33, 0x30363e, 0x22272d, 0x383f47],
      plinthMortar: 0x181b20,
      wall: [0x484d55, 0x545962, 0x3e434b, 0x5e636b, 0x4f4959],
      wallMortar: 0x20242a,
      secondary: [0xa47438, 0xb88644, 0x875d2b, 0x7d442d],
      accent: 0xd6a656,
      trim: 0x8c8b84,
      metal: 0x23272e,
      brass: 0xb88644,
      glass: 0x334e63,
      glow: 0xffd97d,
      deck: [0x484d55, 0x545962, 0x686c70, 0x3e434b],
      back: [0x33373e, 0x3a3f47, 0x2c3036, 0x414750],
      foliage: [0x2d543c, 0x3c6b62],
    },
    materials: ['stone', 'ashlar', 'iron', 'brass', 'foliage', 'emissive_rune'],
    banding: { enabled: true, periodCourses: 4, secondaryCourses: 1, pattern: 'bronze_band', accentStep: 12 },
    weathering: {
      plinthEnd: 0.26,
      lowerEnd: 0.42,
      crownStart: 0.82,
      plinthDarken: 0.26,
      lowerCool: 0.08,
      bleachedLift: 0.05,
      mossStrength: 0.30,
      rainStreakStrength: 0.35,
      plinthTintHex: 0x202a2a,
      mossHex: 0x2d543c,
      stainHex: 0x2c3036,
    },
    relief: {
      minDepthVoxels: 4,
      heroDepthVoxels: 14,
      stepSize: 2,
      motifs: ['cyclopean_rusticated_basalt', 'hammered_bronze_rivet_bands', 'tiered_arched_aqueduct_piers', 'machicolation_corbel_gallery', 'dry_closed_shell_flume'],
    },
    budgets: { voxelSizeMeters: 0.0625, maxLod0Verts: 330000, minHueBuckets: 5 },
  },

  OPT7_TRAVERTINE_LATTICE_HANGING_GARDEN: {
    id: 'OPT7_TRAVERTINE_LATTICE_HANGING_GARDEN',
    code: 'OPT7',
    name: 'Travertine Lattice + Hanging Garden',
    nameZh: '砂岩花窗',
    districts: ['imperial_observatory', 'colosseum_amphitheater', 'cliff_shipyard', 'hanging_gardens'],
    block: { blockW: 20, courseH: 8, blockD: 20, deckBlockW: 20, deckBlockD: 16, staggerRatio: 0.5, widthJitter: 1 },
    palette: {
      plinth: [0xb5865a, 0xc29366, 0xa3764d, 0xcc9f72],
      plinthMortar: 0x7c593b,
      wall: [0xd9ba8e, 0xe3c69b, 0xccac7e, 0xebd1aa, 0xc4a174],
      wallMortar: 0x997952,
      secondary: [0x284e82, 0x328a8c, 0xc45448, 0xb8446c],
      accent: 0xe0b548,
      trim: 0xf0e2c8,
      metal: 0xc99a32,
      brass: 0xe0b548,
      glass: 0x328a8c,
      glow: 0xffdf85,
      deck: [0xd9ba8e, 0xe3c69b, 0xf0e2c8, 0xccac7e],
      back: [0x8c7054, 0x967a5c, 0x80654b, 0xa18466],
      foliage: [0x2f5932, 0x42733f, 0x5a8c4e, 0xb8446c],
    },
    materials: ['stone', 'ashlar', 'glaze', 'tile', 'brass', 'timber', 'foliage', 'emissive_rune'],
    banding: { enabled: true, periodCourses: 4, secondaryCourses: 1, pattern: 'inlaid_key', accentStep: 12 },
    weathering: {
      plinthEnd: 0.16,
      lowerEnd: 0.30,
      crownStart: 0.78,
      plinthDarken: 0.16,
      lowerCool: 0.04,
      bleachedLift: 0.11,
      mossStrength: 0.08,
      rainStreakStrength: 0.14,
      plinthTintHex: 0x6e4e35,
      mossHex: 0x386637,
      stainHex: 0x876c4f,
    },
    relief: {
      minDepthVoxels: 4,
      heroDepthVoxels: 12,
      stepSize: 2,
      motifs: ['sun_warmed_carved_travertine', 'pierced_mashrabiya_lattice_screens', 'stepped_hanging_garden_terraces', 'gilded_astronomical_brass_rings', 'celestial_lapis_inlay'],
    },
    budgets: { voxelSizeMeters: 0.0625, maxLod0Verts: 330000, minHueBuckets: 5 },
  },
});

/**
 * Create a composed, zero-allocation `(x, y, z) => hex` facade painter bound to one of the
 * 7 canonical `FACADE_GRAMMAR_PRESETS`. Combines quantized dressed/banded blocks, course-snapped
 * vertical weathering, and discrete architectural relief shading.
 *
 * @param {string|object} presetOrId preset ID in `FACADE_GRAMMAR_PRESETS` or preset object
 * @param {object} [opts]
 * @returns {(x: number, y: number, z: number) => number}
 */
export function createMegaFacadePainter(presetOrId, opts = {}) {
  const preset = typeof presetOrId === 'string' ? FACADE_GRAMMAR_PRESETS[presetOrId] : presetOrId;
  if (!preset || !preset.palette || !preset.block) {
    throw new Error(`Unknown MegaFacadeCraftV2 preset: ${String(presetOrId)}`);
  }

  const mode = opts.mode || (preset.banding?.enabled ? 'banded' : 'wall');
  const plane = normalizeSurfacePlane(opts);
  const blockW = Math.max(4, Math.round(opts.blockW ?? (mode === 'deck' ? preset.block.deckBlockW : preset.block.blockW)));
  const blockD = Math.max(4, Math.round(opts.blockD ?? (mode === 'deck' ? preset.block.deckBlockD : preset.block.blockD)));
  const courseH = Math.max(2, Math.round(opts.courseH ?? preset.block.courseH));
  const wallHeight = typeof opts.wallHeight === 'number' ? opts.wallHeight : 0;
  const depthOffset = Number(opts.depthOffset) || 0;
  const seed = Math.round(opts.seed ?? 101);
  const yOffset = Math.round(opts.yOffset ?? 0);
  const mortar = opts.mortar !== false;

  const blockOpts = {
    palette: mode === 'plinth'
      ? preset.palette.plinth
      : mode === 'deck'
        ? preset.palette.deck
        : mode === 'back'
          ? preset.palette.back
          : preset.palette.wall,
    mortarHex: mode === 'plinth' ? preset.palette.plinthMortar : preset.palette.wallMortar,
    plane: mode === 'deck' ? 'xz' : plane,
    blockW,
    blockD,
    courseH,
    staggerRatio: opts.staggerRatio ?? preset.block.staggerRatio,
    widthJitter: opts.widthJitter ?? (mode === 'deck' || mode === 'back' ? 0 : preset.block.widthJitter),
    yOffset,
    mortar: mode === 'back' ? (opts.mortar === true) : mortar,
    seed,
  };

  const bandedOpts = {
    primaryPalette: preset.palette.wall,
    secondaryPalette: preset.palette.secondary,
    primaryMortarHex: preset.palette.wallMortar,
    accentHex: preset.palette.accent,
    plane: mode === 'deck' ? 'xz' : plane,
    blockW,
    blockD,
    courseH,
    periodCourses: opts.periodCourses ?? preset.banding?.periodCourses ?? 4,
    secondaryCourses: opts.secondaryCourses ?? preset.banding?.secondaryCourses ?? 1,
    pattern: opts.pattern ?? preset.banding?.pattern ?? 'striped',
    accentStep: opts.accentStep ?? preset.banding?.accentStep ?? 12,
    bands: opts.bands,
    yOffset,
    mortar,
    seed,
  };

  const weatherBase = {
    ...preset.weathering,
    ...(opts.weathering || {}),
    courseH,
    yOffset,
    seed: seed + 111,
  };
  const useWeathering = wallHeight > 0 && mode !== 'deck' && mode !== 'back' && opts.weathering !== false;
  const reliefOpts = { stepSize: preset.relief?.stepSize ?? 2, ...(opts.relief || {}) };

  return (x, y, z) => {
    let col = mode === 'banded'
      ? bandedCourseColor(x, y, z, bandedOpts)
      : dressedBlockColor(x, y, z, blockOpts);

    if (useWeathering) {
      weatherBase.x = x;
      weatherBase.z = z;
      weatherBase.plane = plane;
      col = verticalWeatheringMod(col, y, wallHeight, weatherBase);
    }

    if (depthOffset !== 0) {
      col = recessedReliefColor(col, depthOffset, reliefOpts);
    }

    return col;
  };
}
