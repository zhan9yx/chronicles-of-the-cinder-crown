import {grid,paint,strand,lathe,lockRoof,windowBay,finish,upgrade} from './VoxelV3SurfaceCraft.js';

const stone=paint('ashlar',0x988876), oak=paint('timber',0x633c27), plank=paint('timber',0xaa7245);
const iron=paint('metal',0x303240), brass=paint('metal',0xe6ac42);
const layouts={
  thatch:[16,153,14,123,'灶间与工坊','寝阁'],
  apiary:[26,172,20,140,'压蜜工坊','塔楼书房'],
  refuge:[16,179,15,142,'猎人备餐间','通铺回廊'],
};

function hearth(g,x,z,large){
  g.box(x-17,4,z,x+17,45,z+14,stone);
  for(let i=-11;i<=11;i++){
    const y=19+Math.round(Math.sqrt(121-i*i));
    g.clearBox(x+i,6,z+3,x+i,y,z+15);
    g.box(x+i,y+1,z+14,x+i,y+3,z+16,0x635346);
  }
  g.box(x-18,34,z+13,x+18,37,z+18,oak);
  g.box(x-9,6,z+6,x+9,7,z+12,0xff701a,'emissive_coal');
  for(const s of [-1,0,1]) g.ellipsoid(x+s*5,8,z+10,3,4,3,0xffbc38,'emissive_coal');
  if(large){
    lathe(g,x,z+14,[[9,6],[12,10],[19,11],[21,9],[22,11]],iron);
    g.ellipsoid(x,22,z+14,8,.5,8,0xa6471c);
    for(const s of [-1,1]) strand(g,[[x+s*9,19,z+14],[x+s*13,21,z+14],[x,31,z+14]],iron,1);
  }
  g.box(x-8,45,z,x+8,157,z+12,stone);
  for(const y of [146,155]) g.box(x-10,y,z-2,x+10,y+2,z+14,stone);
  g.clearBox(x-5,148,z+3,x+5,160,z+9);
}

function workshop(g,x,z,apiary,refuge){
  for(const dx of [-15,15]) for(const dz of [-6,6]) g.box(x+dx,4,z+dz,x+dx+2,17,z+dz+2,oak);
  g.box(x-18,17,z-8,x+18,19,z+9,plank);
  if(apiary){
    lathe(g,x,z,[[20,8],[23,9],[30,8]],brass);
    for(const s of [-1,1]) g.box(x+s*12,20,z,x+s*12+2,39,z+2,oak);
    g.box(x-14,37,z-2,x+14,39,z+3,oak);
    g.box(x-1,29,z,x+1,43,z+2,iron);
    g.box(x-7,42,z,x+7,43,z+1,oak);
  }else{
    for(let i=-2;i<=2;i++) lathe(g,x+i*6,z,[[20,2],[24,3],[27,1]],i%2?0x628368:0xb45430);
    if(refuge){
      g.box(x-16,43,z,x+16,44,z+1,iron);
      for(let i=-2;i<=2;i++){
        g.box(x+i*7,33,z,x+i*7,49,z,iron);
        g.ellipsoid(x+i*7,34,z,3,6,3,i%2?0x597335:0x9d4533);
      }
    }
  }
}

function tower(g,x,z,shellOnly){
  // Open western passage into the workshop and study, with eight clipped corners.
  for(let i=-32;i<=32;i++) for(let j=-32;j<=32;j++){
    const r=Math.max(Math.abs(i),Math.abs(j),Math.abs(i)+Math.abs(j)-19);
    if(r>32) continue;
    for(const y of [3,51]) g.box(x+i,y-2,z+j,x+i,y,z+j,plank);
    if(r>=28 && (i>=0||Math.abs(j)>13)){
      g.box(x+i,4,z+j,x+i,123,z+j,Math.abs(i)===16||Math.abs(j)===16?oak:paintLime);
      g.box(x+i,4,z+j,x+i,15,z+j,stone);
    }
    if(r>=28) g.box(x+i,97,z+j,x+i,124,z+j,paintLime);
    for(const y of [50,96,119]) if(r>=26)g.box(x+i,y,z+j,x+i,y+2,z+j,oak);
  }
  for(const y of [19,65]) windowBay(g,x,y,z+32,oak,0x246758);
  for(const y of [20,64,99]){
    g.clearBox(x+27,y,z-8,x+34,y+14,z+8);
    g.box(x+29,y,z-8,x+29,y+14,z+8,0xffcd76,'emissive_glass');
    for(const j of [-8,-4,0,4,8])g.box(x+30,y,z+j,x+31,y+14,z+j,oak);
    for(const j of [-1,7,15])g.box(x+30,y+j,z-10,x+34,y+j+1,z+10,oak);
  }
  // Writing desk, bookcase and a reading lamp in the octagonal study.
  if(!shellOnly){
    g.box(x-13,52,z-23,x+13,65,z-15,oak);
    g.box(x-15,65,z-26,x+15,67,z-12,plank);
    for(let i=-12;i<=10;i+=3)g.box(x+i,68,z-23,x+i+2,74+i%4,z-19,i%2?0x723329:0x204d45);
    lathe(g,x+10,z-14,[[68,2],[72,1],[76,3]],0xffbf52,'emissive_lamp');
  }
  windowBay(g,x,98,z+32,oak,0x246758);
  g.clearBox(x-9,52,z+27,x+9,90,z+34);
  for(let i=-42;i<=42;i++) for(let j=-42;j<=42;j++){
    const r=Math.max(Math.abs(i),Math.abs(j),Math.abs(i)+Math.abs(j)-25);
    if(r>42)continue;
    const y=124+Math.round(37*(1-r/42)+9*Math.pow(r/42,5));
    g.box(x+i,r>=27&&r<=32?120:y-3,z+j,x+i,y+(r%6===0?1:0),z+j,emerald);
  }
  lathe(g,x,z,[[159,4],[165,2],[168,3],[174,0]],brass);
  g.box(x-44,49,z+32,x+44,51,z+51,plank);
  g.box(x+33,49,z-32,x+44,51,z+51,plank);
  for(let i=-44;i<=44;i+=4) lathe(g,x+i,z+51,[[52,1],[57,1.6],[60,1],[65,1.5]],oak);
  for(let i=-32;i<=51;i+=4) g.box(x+43,52,z+i,x+44,65,z+i+1,oak);
  g.box(x-44,65,z+50,x+44,66,z+51,oak);
  g.box(x+43,65,z-32,x+44,66,z+51,oak);
  for(const s of [-1,1]) g.box(x+s*38,0,z+46,x+s*38+3,49,z+49,oak);
  for(let i=-1;i<=1;i++) for(let k=0;k<2;k++){
    const y=k*19;
    lathe(g,x+i*21,z+41,[[y,9],[y+10,9],[y+16,6],[y+18,3]],paint('thatch',0xc08235));
    for(let h=2;h<14;h+=4) g.ellipsoid(x+i*21,y+h,z+41,9.5,.6,9.5,0xf2c65c);
    g.box(x+i*21-2,y+3,z+49,x+i*21+2,y+5,z+50,0x38251e);
  }
}
const paintLime=paint('plaster',0xe4d6a4), emerald=paint('tile',0x257262);

export function buildHouse(id,ctx={},style){
  const shellOnly=ctx.shellOnly || ctx.interiorMode==='procedural';
  const [a,b,c,d,room,loft]=layouts[style], api=style==='apiary', inn=style==='refuge';
  const g=grid(api?253:204,180,182,1/16), mid=Math.floor((a+b)/2);
  const wall=inn?stone:api?paintLime:paint('plaster',0xcba374);
  const shutter=api?0x26785d:inn?0x913e2a:0x77472b;
  const stairs={x:a+10,z:d-16,width:18,treads:16,run:5,rise:3};
  const {x:sx,z:sz}=stairs;
  g.box(a,0,c,b,3,d,inn?paint('tile',0x918574):plank);
  g.box(a,49,c,b,51,d,plank);
  for(let z=c+7;z<d;z+=15)g.box(a,46,z,b,48,z+3,oak);
  g.clearBox(sx-2,45,sz-79,sx+20,52,sz);
  for(let i=0;i<16;i++){
    const y=6+i*3,z=sz-i*5;
    g.box(sx,y-5,z-4,sx+17,y,z,plank);
    g.box(sx+17,y,z-2,sx+18,y+14,z-1,oak);
    strand(g,[[sx+18,y+13,z],[sx+18,y+16,z-5]],oak,1);
  }
  for(const x of [sx-2,sx+20]){
    g.box(x,65,sz-79,x+1,66,sz+2,oak);
    for(let z=sz-79;z<=sz+2;z+=6)g.box(x,50,z,x+1,65,z+1,oak);
  }
  for(const y of [4,52]){
    g.box(mid+15,y,c+4,mid+17,y+39,c+36,plank);
    g.box(mid+14,y+38,c+4,mid+18,y+42,c+38,oak);
  }
  if(!shellOnly) for(let i=0;i<(inn?3:1);i++){
    const x=mid+29+i*19;
    g.box(x,52,c+16,x+16,58,c+48,oak);
    g.box(x,59,c+16,x+16,62,c+48,paint('silk',0x477975));
    g.box(x+1,63,c+18,x+15,65,c+25,0xe3d5b3);
  }
  for(const z of [c,d-4]) g.box(a,4,z,b,97,z+4,wall);
  for(const x of [a,b-4]) g.box(x,4,c,x+4,97,d,wall);
  for(const y of [4,9,14,47,94]){
    const mat=y<20?stone:oak;
    for(const z of [c-1,d-3])g.box(a-1,y,z,b+1,y+3,z+4,mat);
    for(const x of [a-1,b-3])g.box(x,y,c,x+4,y+3,d,mat);
  }
  for(const x of [a,b])for(const z of [c,d]){
    g.box(x-2,3,z-2,x+2,97,z+2,oak);
    for(let y=3;y<94;y+=10)g.box(x-3,y,z-3,x+3,y+4,z+3,stone);
  }
  for(const z of [c,d]){
    const s=z===d?1:-1;
    for(const x of [mid-22,mid+22]){
      strand(g,[[x,4,z],[x+(style==='thatch'?3:0),48,z],[x,97,z]],oak,2);
      for(const y of [46,93])for(const side of [-1,1])strand(g,[[x,y-13,z],[x+side*13,y,z]],oak,1);
    }
    for(const x of [a+25,b-25])for(const y of [20,65]){
      windowBay(g,x,y,z,oak,shutter,s);
      if(api&&s>0){
        g.box(x-10,y-6,d+1,x+10,y-3,d+6,plank);
        for(let j=-9;j<=9;j+=3){
          g.box(x+j,y-2,d+4,x+j,y+2,d+4,0x40622f);
          g.ellipsoid(x+j,y+2,d+4,1.5,2,1.5,j%2?0xff8245:0xffe2ce);
        }
      }
    }
  }
  for(const x of [a,b]) for(const z of [c+25,d-25]){
    g.box(x-1,4,z,x+1,96,z+2,oak);
    for(const y of [22,68]){
      g.clearBox(x-5,y,z-8,x+5,y+16,z+8);
      g.box(x,y,z-8,x,y+16,z+8,0xffcd79,'emissive_glass');
      for(let j=-8;j<=8;j+=4)g.box(x-1,y,z+j,x+1,y+16,z+j,oak);
      for(const h of [-2,9,17])g.box(x-2,y+h,z-10,x+2,y+h+1,z+10,oak);
    }
  }
  // Full passage to grade. The floor top is authored at grid boundary 4.
  g.clearBox(mid-13,4,d-6,mid+13,42,d+4);
  for(const s of [-1,1]){
    const x=mid+s*16;
    g.box(x-2,3,d-3,x+2,43,d+3,oak);
    strand(g,[[x,0,d+17],[x+(style==='thatch'?s*3:0),42,d+17]],oak,2);
    strand(g,[[x,30,d+17],[x,43,d+5]],oak,1);
  }
  g.box(mid-17,42,d-1,mid+17,45,d+3,oak);
  for(let i=0;i<4;i++)g.box(mid-18,0,d+1+i*5,mid+18,3-i,d+5+i*5,plank);
  for(let i=0;i<=21;i++)g.box(mid-22,47-Math.floor(i/4),d+i,mid+22,49-Math.floor(i/4),d+i,api?emerald:plank);
  g.box(mid+21,38,d,mid+22,41,d+13,iron);
  g.box(mid+16,28,d+11,mid+29,37,d+13,oak);
  g.ellipsoid(mid+22,33,d+14,4,3,1,brass);
  for(let x=a;x<=b;x+=10){
    g.box(x,93,c-8,x+2,96,d+8,oak);
    strand(g,[[x,83,d],[x,94,d+6]],oak,1);
  }
  const cover=api?emerald:inn?paint('tile',0x4a5663):paint('thatch',0xb37832);
  lockRoof(g,{x0:a,x1:b,z0:c,z1:d,plate:97,rise:inn?30:42,hip:api||inn,kick:api?7:0,sag:api||inn?0:5,cover,wall});
  if(!api&&!inn){
    g.box(a-9,140,68,b+9,143,70,oak);
    for(let x=a;x<=b;x+=13) strand(g,[[x,140,68],[x,145,68],[x,140,71]],plank,1);
    for(let j=0;j<21;j++)g.box(a+1-j,47-Math.floor(j/2),c+12,a+1-j,50-Math.floor(j/2),d-9,cover);
    for(const z of [c+15,d-12])g.box(1,0,z,4,40,z+3,oak);
  }
  if(api){
    g.clearBox(b-6,4,d-46,b+2,92,d-22);
    tower(g,b+32,d-34,shellOnly);
    for(const y of [4,52])g.clearBox(b-5,y,d-46,b+6,y+38,d-22);
  }else hearth(g,mid-16,c+4,inn);
  if(inn){
    // Buttressed entrance vestibule and a lower side woodshed.
    for(const x of [a+4,mid-22,mid+22,b-4]){
      for(let h=0;h<6;h++)g.box(x-5,3+h*9,d,x+5,11+h*9,d+12-h,stone);
      g.box(x-6,56,d,x+6,59,d+9,oak);
    }
    for(let j=0;j<27;j++)g.box(mid-30,63-Math.floor(j/3),d+j,mid+30,66-Math.floor(j/3),d+j,cover);
    for(const x of [mid-24,mid+24]) g.box(x-3,0,d+18,x+3,56,d+24,stone);
    for(let j=0;j<22;j++)g.box(b+j,48-Math.floor(j/2),c+12,b+j,51-Math.floor(j/2),d-14,cover);
    for(const z of [c+14,d-21])g.box(b+15,0,z,b+19,41,z+4,oak);
    for(let j=0;j<4;j++)for(let k=0;k<3;k++){
      g.box(b+1+j*4,k*4,c+28,b+5+j*4,k*4+3,d-25,plank);
      g.box(b+2+j*4,k*4,d-24,b+5+j*4,k*4+3,d-24,paint('endgrain',0xc38348));
    }
  }
  // Keep the front-to-stair route clear. The low writing table and stools sit to its right.
  if(!shellOnly){
    const tx=mid+27,tz=c+54;
    for(const y of [4,52]){
      g.box(tx-14,y,tz-14,tx+14,y,tz+15,api?0x285647:inn?0x713e2f:0x7e482f);
      g.box(tx-12,y,tz-12,tx+12,y,tz+13,api?0xc29a4c:0xc09968);
      for(const s of [-1,1]){
        g.box(tx+s*7,y+1,tz-4,tx+s*7+1,y+11,tz+4,0x583729);
        g.box(tx-3,y+1,tz+s*11-2,tx+3,y+6,tz+s*11+2,0x613924);
        g.box(tx-4,y+7,tz+s*11-3,tx+4,y+8,tz+s*11+3,0x9d6337);
      }
      g.box(tx-10,y+12,tz-6,tx+10,y+13,tz+6,plank);
      g.box(tx-5,y+14,tz-3,tx+3,y+14,tz+3,0xe6ce94);
      lathe(g,tx+6,tz,[[y+14,2],[y+17,1],[y+20,2]],0xffc959,'emissive_lamp');
    }
  }
  if(api){
    // The front loggia runs into the corner balcony, with a separate upstairs exit.
    g.clearBox(mid-9,52,d-5,mid+9,89,d+2);
    g.box(mid-24,50,d+1,b+5,51,d+17,0x7a4829);
    g.box(mid-24,65,d+16,b+6,66,d+17,0x402719);
    for(let x=mid-24;x<=b+5;x+=5)g.box(x,52,d+16,x+1,65,d+17,0x8c5834);
    for(const x of [mid-24,b-6]){
      g.box(x,1,d+13,x+2,51,d+15,oak);
      strand(g,[[x,32,d+14],[x,49,d+3]],oak,1);
    }
    for(let i=0;i<3;i++){
      const x=mid-7+i*7;
      g.box(x,62,d+17,x+6,64,d+19,oak);
      g.ellipsoid(x+3,66,d+19,4,2,1,0x497c37);
      g.ellipsoid(x+3,68,d+19,2,1,1,i%2?0xffc830:0xff9771);
    }
  }
  if(!shellOnly) workshop(g,b-34,d-36,api,inn);
  const interiorMeta={floors:[0,3],rooms:[room,loft],stairwell:stairs,
    interiorMode:shellOnly?'procedural':ctx.interiorMode||'baked',
    furnitureZones:shellOnly?[]:[{floor:0,x:b-34,z:d-36},{floor:1,x:mid+29,z:c+16}],
    doorClearanceMeters:{width:27/16,height:38/16},doorBaseY:0,storyHeightsMeters:[3,3],
    plan:{a,b,c,d,mid,grade:4,plate:97},footprintMeters:[(b-a-9)/16,(d-c-9)/16]};
  const h=finish(id,g,ctx,{interiorMeta,groundOffsetY:0});
  for(const buf of h.object3D.buffers)for(let i=1;i<buf.positions.length;i+=3)buf.positions[i]-=.25;
  h.bounds.min.y=-.25;h.bounds.max.y-=.25;
  return h;
}

export function houseEntry(entry,style,span){
  const base=entry.buildingMeta, floor=base.floors[0];
  const [a,b,c,d]=layouts[style],mid=Math.floor((a+b)/2);
  const [xMin,zMin]=style==='thatch'?[0,7]:style==='apiary'?[19,13]:[9,8];
  const X=i=>(i-xMin-span[0]/2)/16,Z=i=>(i-zMin-span[2]/2)/16;
  const portals=base.portals.map(p=>({...p,center:{x:X(mid+.5),y:0,z:Z(d+1)},width:27/16,height:38/16,thresholdY:0}));
  const colliders=[];
  function wall(x,z,x1,z1,y=0,top=6){
    colliders.push({...base.colliders[0],id:entry.id+'_wall_'+colliders.length,tag:'wall_masonry',isTrigger:false,
      bounds:{min:{x:X(x),y,z:Z(z)},max:{x:X(x1),y:top,z:Z(z1)}}});
  }
  wall(a,c,b+1,c+5);
  wall(a,c,a+5,d+1);
  if(style==='apiary'){wall(b-4,c,b+1,d-46);wall(b-4,d-21,b+1,d+1);}
  else wall(b-4,c,b+1,d+1);
  wall(a,d-4,mid-13,d+1);wall(mid+14,d-4,b+1,d+1);wall(mid-13,d-4,mid+14,d+1,38/16);
  const buildingMeta={...base,colliders,portals,stories:2,doorClearWidthM:27/16,doorClearHeightM:38/16,
    floors:[{...floor,bottomY:-.25,topY:0},{...floor,id:floor.id+1,floorId:1,bottomY:2.8125,topY:3}]};
  const e=upgrade(entry,(id,ctx)=>buildHouse(id,ctx,style),1/16,span,{colliders,buildingMeta,allowSubmergedBelowZero:true});
  e.bounds.min.y=-.25;e.bounds.max.y-=.25;
  return e;
}
