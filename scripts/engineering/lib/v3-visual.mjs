/** Sparse LOD0 tests. Only classify features with both a plausible use and matching geometry. */
import { round } from './v3-evidence.mjs';

const limits = {
  disk: { minSpan:16, minAxisRatio:.8, minCoverage:.13, minIoU:.94, maxAbove:.52 },
  crown: { aspect:2.5, minSpanFraction:.22, minBands:3, minFlatShare:.32, minBandArea:.015 },
  sheet: { minSide:14, maxThicknessRatio:.42, maxHoleArea:12, minHoles:16, minVoid:.12 },
};

/** Compare a solid lower slice to its inscribed ellipse, then require abrupt narrowing. */
function disk(g,b) {
  const {dimX:w,dimZ:d,cells:c}=g,s=w*d,t=limits.disk;
  let best;
  for(let y=b.y0;y<=b.y0+Math.min(6,Math.floor(b.Y*.08));y++) {
    let left=w,right=-1,back=d,front=-1,area=0;
    for(let k=0;k<s;k++) if(c[y*s+k]) {
      const x=k%w,z=Math.floor(k/w);
      area++;
      left=Math.min(left,x); right=Math.max(right,x);
      back=Math.min(back,z); front=Math.max(front,z);
    }
    const X=right-left+1,Z=front-back+1,span=Math.min(X,Z);
    const aboveY=y+Math.ceil(span*.18);
    if(span<t.minSpan || span/Math.max(X,Z)<t.minAxisRatio || area<b.X*b.Z*t.minCoverage ||
      aboveY>b.y0+b.Y*.46) continue;
    let union=0,intersection=0,above=0;
    for(let z=back;z<=front;z++) for(let x=left;x<=right;x++) {
      const k=z*w+x,filled=!!c[y*s+k];
      const inside=((2*x-left-right)/X)**2+((2*z-back-front)/Z)**2<=1;
      if(inside || filled) union++;
      if(inside && filled) intersection++;
      if(c[aboveY*s+k]) above++;
    }
    const iou=intersection/union;
    if(above>t.maxAbove*area || iou<t.minIoU || iou<=(best?.iou??0)) continue;
    best={y,span:[X,Z],area,coverage:round(area/(b.X*b.Z)),iou:round(iou),aboveY,above:round(above/area)};
  }
  return best;
}

function chord(c,i,step,position,length) {
  let a=0,b=0;
  while(a<position && c[i-(a+1)*step]) a++;
  while(b+position+1<length && c[i+(b+1)*step]) b++;
  return a+b+1;
}

/** Count broad, thin vertical runs clustered at separated heights. A single umbrella doesn't qualify. */
function crown(g,{X,Y,Z,y0,y1}) {
  const {dimX:w,dimZ:d,cells:c}=g,s=w*d,t=limits.crown;
  const peaks=new Uint32Array(g.dimY),start=y0+Math.floor(.38*Y);
  let total=0,flat=0;
  for(let k=0;k<s;k++) for(let y=start;y<=y1;) {
    if(!c[y*s+k]) {y++;continue;}
    const from=y;
    while(y<=y1 && c[y*s+k]) y++;
    const thickness=y-from;
    if(thickness<3 || (from===start && c[(from-1)*s+k])) continue;
    total++;
    const mid=Math.floor((from+y-1)/2),i=mid*s+k;
    const width=Math.min(chord(c,i,1,k%w,w),chord(c,i,w,Math.floor(k/w),d));
    if(width>=Math.max(t.minSpanFraction*Math.min(X,Z),thickness*t.aspect)) {
      peaks[mid]++;
      flat++;
    }
  }
  if(!total || flat<t.minFlatShare*total) return;
  const candidates=[],bands=[];
  for(let y=start;y<=y1;y++) {
    const area=(peaks[y-1]||0)+peaks[y]+(peaks[y+1]||0);
    if(area>=X*Z*t.minBandArea) candidates.push({y,area});
  }
  for(const p of candidates.sort((a,b)=>b.area-a.area)) {
    if(bands.every(q=>Math.abs(q.y-p.y)>=Math.max(4,Y*.10))) bands.push(p);
  }
  if(bands.length>=t.minBands) return {flat,total,flatShare:round(flat/total),bands:bands.sort((a,b)=>a.y-b.y)};
}

// Flood the projected air. Silhouette notches and spaces between sails touch the edge.
// Test each recorded drape separately so adjacent masts and distant sails cannot fill the holes.
function sheet(g,samples) {
  const {dimX:w,dimZ:d,cells:c}=g,t=limits.sheet;
  const strides=[1,w*d,w],lo=[w,g.dimY,d],hi=[-1,-1,-1];
  for(const i of samples) {
    const p=[i%w,Math.floor(i/(w*d)),Math.floor(i/w)%d];
    for(let k=0;k<3;k++) {lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k]);}
  }
  const span=hi.map((v,k)=>v-lo[k]+1);
  const [a,b,n]=[0,1,2].sort((u,v)=>span[v]-span[u]);
  const W=span[a],H=span[b],D=span[n];
  if(H<t.minSide || D>H*t.maxThicknessRatio) return;
  const mask=new Uint8Array(W*H),queue=new Uint32Array(mask.length);
  let holes=0,area=0,solid=0;
  const origin=lo[0]+lo[1]*w*d+lo[2]*w;
  for(let v=0;v<H;v++) for(let u=0;u<W;u++) {
    const i=origin+u*strides[a]+v*strides[b];
    for(let j=0;j<D;j++) if(c[i+j*strides[n]]) {
      mask[v*W+u]=1;solid++;break;
    }
  }
  let tail=0;
  function visit(i) {
    if(!mask[i]) {mask[i]=1;queue[tail++]=i;}
  }
  for(let k=0;k<mask.length;k++) if(!mask[k]) {
    let edge=false;
    tail=0;
    visit(k);
    for(let head=0;head<tail;head++) {
      const i=queue[head],x=i%W;
      if(!x || x===W-1 || i<W || i>=mask.length-W) edge=true;
      if(x) visit(i-1);
      if(x<W-1) visit(i+1);
      if(i>=W) visit(i-W);
      if(i<mask.length-W) visit(i+W);
    }
    if(!edge && tail<=t.maxHoleArea) {holes++;area+=tail;}
  }
  if(holes>=t.minHoles && area/(area+solid)>=t.minVoid)
    return {lo,span,axis:'xyz'[n],holes,area,solid,void:round(area/(area+solid))};
}

export function visualEvidence(g,kind,label,bounds) {
  const out={};
  const tree=/(?:^|[_ ])(?:tree|maple|oak|beech|poplar|elm|birch|willow|ginkgo|cherry|whitebirch)(?:[_ ]|$)|乔木|枫树/.test(label);
  const mineral=/(?:^|[_ ])(?:gypsum|boulder|rock|outcrop|quartz|mineral|ore|crystal|geode|stone)(?:[_ ]|$)|晶簇|石簇|矿石/.test(label);
  const planted=/(?:^|[_ ])(?:flora|pine|fir|larch|shrub|bush|fern|palm|sapling|grass)(?:[_ ]|$)/.test(label);
  if(bounds && ((kind===4 && (tree || mineral || planted)) || (kind===1 && mineral)) &&
      !/dish|tableware|platter|pedestal|plinth|coaster|pitcher|dial|altar|beacon|statue|shrine|lantern|lamp|pillar_stone|colossus|wellhead|pool|mud_spring|dais|fount|basin|wishing|stone_blade|conduit|盆栽|餐盘|底座|展台/.test(label)) {
    out.disk=disk(g,bounds);
    if(kind===4 && tree && !/fungi|shroom|stump|sapling|log_|weather|蘑菇/.test(label)) out.crown=crown(g,bounds);
  }
  if([0,2,6].includes(kind) && g.drapes?.length &&
      /sail|ship|vessel|brig|clipper|galleon|boat|seafaring|stall|canopy|awning|tent|帆|篷|棚|摊/.test(label) &&
      !/(?:^|[_ ])(?:net|mesh|lattice|screen)(?:[_ ]|$)|渔网|格栅/.test(label)) {
    const sheets=g.drapes.map(s=>sheet(g,s)).filter(Boolean);
    if(sheets.length) out.sheets=sheets;
  }
  return out;
}

export function checkVisual(shape,add) {
  if(shape.disk) add('baked_coaster_base_disk',1,shape.disk,limits.disk,
    '去掉整圆托盘，保留贴合轮廓的断岩、根脚和稀疏落叶，复拍坡面与俯视。');
  if(shape.crown) add('flat_pancake_canopy',1,shape.crown,limits.crown,
    '打破等厚水平叶盘，交错偏心枝梢、厚薄与垂向团簇，复拍侧面和逆光剪影。');
  if(shape.sheets) add('perforated_sheet_surface',1,{sheets:shape.sheets},limits.sheet,
    '保留桁架与索具，改用连续布面或 clothParts，逆光复核两面与远档孔洞。');
}
