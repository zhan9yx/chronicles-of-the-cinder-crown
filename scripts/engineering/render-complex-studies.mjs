#!/usr/bin/env node
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import studies from '../../docs/voxel_v3/complex_studies.json' with {type:'json'};
import { complexCell, readComplexPlan } from '../../src/world/architecture/ComplexPlan.js';

// A review sheet of the two dated studies. Draw only the selected slice and the
// group envelopes, never allocate a mesh or imply certified connectivity.
const paper='#faf8f1',ink='#18303b',muted='#476170',amber='#ca582f',gold='#deab55';
const teal='#167c78',aqua='#71bfb2',blue='#45749b',slate='#3b5463',orchid='#81618a';
const fill={stair:amber,turn:teal,lobby:gold,service:gold,gallery:teal,shop:blue,
  twin:blue,suite:orchid,accessible:aqua,landing:gold,crown:gold,gate:amber,
  hall:blue,corner:slate,court:'#deca9e',arcade:teal,wall:slate,gatehouse:gold,
  roof:amber,sanctum:teal,spire:gold};
const rect=(x,y,w,h,c,stroke='none')=>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${stroke}"/>`;
const label=(x,y,value,size=16,color=ink,anchor='start')=>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${value}</text>`;
const frame=(x,y,inner)=>`<g transform="translate(${x} ${y})">${inner.join('\n')}</g>`;
const key=(x,y,k,v)=>rect(x,y-12,12,12,fill[k])+label(x+19,y,v,15);
const factor=2.25;

function slice(plan,level) {
  const body=[rect(0,0,432,360,'url(#grid)','#afc2c0')];
  for(const g of plan.groups) {
    if (g.atM[1]>level || level>=g.maxM[1]) continue;
    const [w,h,d]=g.stepM;
    const j=Math.floor((level-g.atM[1])/h);
    for(let i=0;i<g.repeat[0];i++) for(let k=0;k<g.repeat[2];k++) {
      const cell=complexCell(plan,g.id,[i,j,k],{siteId:'survey',seed:1});
      const [x,,z]=cell.position;
      if (!Object.hasOwn(fill,cell.module)) throw Error('Missing study colour '+cell.module);
      body.push(rect(factor*(x-w/2),factor*(z-d/2),factor*w,factor*d,fill[cell.module],paper));
    }
  }
  return body;
}

function massing(plan,x,y) {
  const project=([u,v,w])=>[1.48*(u-w),.63*(u+w)-v*1.48];
  const points=arr=>arr.map(p=>project(p).map(n=>+n.toFixed(2)).join(',')).join(' ');
  const face=(vertices,color)=>`<polygon points="${points(vertices)}" fill="${color}" stroke="${paper}" stroke-width=".85"/>`;
  const body=[face([[0,0,0],[192,0,0],[192,0,160],[0,0,160]],'#dce6dd')];
  // Orthographic view from +X,+Z. Disjoint runs can be ordered by their
  // separating planes. Tops are shown as solid reservation volumes.
  const pending=[...plan.groups];
  while(pending.length) {
    const i=pending.findIndex(g=>!pending.some(other=>
      other.maxM.some((n,k)=>n<=g.atM[k]) && !g.maxM.some((n,k)=>n<=other.atM[k])));
    const [g]=pending.splice(i<0?0:i,1);
    const [a,b,c]=g.atM,[d,e,f]=g.maxM;
    body.push(face([[a,b,f],[d,b,f],[d,e,f],[a,e,f]],'#739199'),
      face([[d,b,f],[d,b,c],[d,e,c],[d,e,f]],slate),
      face([[a,e,c],[d,e,c],[d,e,f],[a,e,f]],fill[g.choices.length===1?g.choices[0]:'twin']));
    for(let level=1;level<g.repeat[1];level++) {
      const y=b+g.stepM[1]*level;
      const line=points([[a,y,f],[d,y,f],[d,y,c]]);
      body.push(`<polyline points="${line}" fill="none" stroke="${paper}" opacity=".44" stroke-width=".8"/>`);
    }
  }
  return frame(x,y,body);
}

export function renderStudies() {
  const [hotel,palace]=studies.map(readComplexPlan);
  if([hotel,palace].some(p=>p.sizeM[0]!==192 || p.sizeM[2]!==160 || p.minM.some(n=>n!==0)))
    throw Error('Review scale and crop of the study sheet');
  const views=[
    [hotel,0,'01   旅馆首层','北侧后勤入口','南侧大堂',
      [['shop','店铺'],['gallery','环廊'],['stair','楼梯'],['landing','梯厅与入口']]],
    [hotel,4,'02   旅馆标准层','每层 76 个房跨','四角梯厅连接环廊',
      [['twin','双床'],['suite','套间'],['accessible','无障碍'],['gallery','环廊']]],
    [palace,0,'03   宫城首层','北闸','南闸',
      [['wall','围墙与塔'],['hall','正殿'],['arcade','列廊'],['gate','闸门与前阶']]],
  ];
  const body=[
    '<svg xmlns="http://www.w3.org/2000/svg" width="1488" height="1120" viewBox="0 0 1488 1120">',
    '<title>旅馆与宫城的模块布局研究</title>',
    '<defs><pattern id="grid" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18" fill="none" stroke="#dfe7df"/></pattern></defs>',
    '<g font-family="Hiragino Sans GB, PingFang SC, Noto Sans CJK SC, sans-serif">',
    rect(0,0,1488,1120,paper),rect(0,0,1488,106,ink),
    label(48,49,'超大建筑的模块布局',32,paper),
    label(48,81,'同尺度平面与体量研究    /    每小格 8 m    /    上北下南',17,'#c9dad5'),
    label(1440,48,'TURN 15     /     CX 01 + 02',20,'#f1c786','end'),
    label(1440,80,'布局示意，未验证门洞、路径或性能',16,paper,'end')];
  for(const [i,[p,y,title,north,south,legend]] of views.entries()) {
    const data=slice(p,y);
    data.push(label(0,-26,title,22),label(432,-26,'192 × 160 m',16,muted,'end'),
      label(216,60,north,15,muted,'middle'),label(i===2?250:216,305,south,15,muted,i===2?'start':'middle'));
    if(i<2) data.push(label(216,185,'中庭',21,muted,'middle'));
    for(const [j,[k,v]] of legend.entries()) data.push(key(j*106,395,k,v));
    body.push(frame(48+i*480,181,data));
  }
  body.push(rect(48,605,1392,1,'#afc2c0'),
    label(48,651,'旅馆    /    18 个使用层与四角屋冠',22),
    label(796,651,'宫城    /    外围城防与内院殿堂',22),
    massing(hotel,330,808),massing(palace,1078,808),
    label(48,1065,`高度 ${hotel.sizeM[1]} m    /    ${hotel.modules.length} 类模块    /    ${hotel.groups.length} 组    /    ${hotel.count} 个逻辑格`,17),
    label(796,1065,`高度 ${palace.sizeM[1]} m    /    ${palace.modules.length} 类模块    /    ${palace.groups.length} 组    /    ${palace.count} 个逻辑格`,17),
    label(48,1096,'图中颜色区分用途。体量图显示各组预留空间，未雕刻立面与室内。',15,muted),
    label(1440,1096,'complex_studies.json    /    survey    /    seed 1',15,muted,'end'),'</g></svg>');
  return body.join('\n')+'\n';
}
if (resolve(process.argv[1]??'')===fileURLToPath(import.meta.url)) process.stdout.write(renderStudies());
