import {grid,paint,lathe,strand,finish} from '../../../core/VoxelV3SurfaceCraft.js';

export function paella(id,ctx){
  const g=grid(68,24,58,.006);
  const iron=paint('metal',0x343546),rice=paint('glaze',0xe7a125);
  lathe(g,33,28,[[0,19],[2,23],[7,26],[9,26]],iron,'hammered_iron');
  lathe(g,33,28,[[8,24],[10,23],[11,20]],rice);
  for(const s of [-1,1]){
    const X=i=>33+s*i;
    strand(g,[[X(24),7,21],[X(31),10,21],[X(32),10,24],[X(32),10,32],[X(31),10,35],[X(24),7,35]],iron,1,'hammered_iron');
    for(const z of [21,35])g.ellipsoid(X(25),8,z,1.5,1.5,1.5,0xc28a4a);
  }
  for(let i=0;i<180;i++){
    const t=i*2.4,r=Math.sqrt(i)*1.65, x=33+Math.sin(t)*r,z=28+Math.cos(t)*r;
    g.ellipsoid(Math.round(x),r>20?11:12,Math.round(z),i%3?1:.7,.6,1,
      i%7===0?0x468133:i%3?0xffcb42:0xffe599);
  }
  for(let k=0;k<4;k++){
    const a=k*Math.PI/2;
    const p=(u,y,v)=>[33+Math.cos(a)*u-Math.sin(a)*v,y,28+Math.sin(a)*u+Math.cos(a)*v];
    for(let j=0;j<=11;j++){
      const t=j*.39,rad=3-j*.13;
      g.ellipsoid(...p(13+5*Math.cos(t),13,5*Math.sin(t)),rad,rad,rad,j%3===2?0xffb078:0xef5529);
    }
    for(let v=-2;v<=2;v+=2) strand(g,[p(11,13,-4),p(15,14,-7+v)],0xd44227,1);
    g.set(...p(19,15,1),0x271724);
    for(const s of [-1,1])for(let j=0;j<=7;j++){
      g.ellipsoid(...p(11+j*.4,12+j,12+s*j*.57),4.5,1.1,1.4,j===7?0x507088:0x172441);
    }
    g.ellipsoid(...p(12,15,12),3,3,1.8,0xff7c14);
    strand(g,[p(4,12,1),p(6,13,6),p(3,13,10)],0xbc251e,1);
    if(k%2===0) for(let j=-5;j<=5;j++){
      const h=Math.floor(Math.sqrt(26-j*j));
      for(let y=0;y<=h;y++)g.set(...p(2,12+y,j),y===h?0xffbb02:j%3===0?0xfff4bb:0xffe143);
      strand(g,[p(2,12,j),p(5,12,j)],0xffd326);
    }
  }
  return finish(id,g,ctx);
}

export const entryId = 'c2_dish_feast_greyharbor_seafood_paella_pan';

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['plate', 'pan', 'small_prop', 'culinary_feast']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.402,0.126,0.318]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.402,0.126,0.318]),
      }),
    ]),
  }),
});

export function build(id = entryId, ctx = {}) {
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const resolvedCtx = typeof id === 'object' && id !== null ? id : ctx;
  return paella(resolvedId, resolvedCtx);
}
