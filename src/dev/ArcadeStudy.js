import { archRing, steppedPier, wallFrame } from '../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../core/VoxelV3SurfaceCraft.js';

// A cut-out teaching bay. Fixed occupied extents X=3..189 and Z=4..100
// keep the shared sheet anchors in metres independent of roof and trim edits.
export function buildArcadeStudy(ctx={}) {
  const g=grid(193,120,106,1/16);
  const stone=paint('ashlar',0xbda581), trim=0xe8cca1, timber=0x54332b, tile=paint('tile',0x355764);
  const local=(x,y,z)=>[(x-96)/16,y/16,(z-52)/16];
  const glassPanes=[], clothParts=[];
  g.box(3,0,4,189,1,100,paint('ashlar',0x736461));
  g.box(7,2,7,185,3,92,paint('ashlar',0xb49877));
  g.box(11,4,9,181,73,14,paint('plaster',0xba673e));
  const face=wallFrame(g,'front',71);
  for (const x of [18,70,122,174]) {
    steppedPier(face,{center:x,base:4,spring:43,half:4,stone,trim});
    g.box(x-3,4,14,x+3,74,18,stone);
    g.box(x-2,70,9,x+2,74,83,timber);
    for (let i=0;i<6;i++) face(x-2,65+i,1,x+2,65+i,2+i,timber);
  }
  for (const x of [44,96,148]) {
    archRing(face,{center:x,spring:43,radius:21,thickness:5,depth:6,stone,joint:0x765a48,key:trim});
    g.clearBox(x-12,18,9,x+12,48,14);
    g.box(x-15,15,13,x+15,17,20,trim);
    g.box(x-14,49,13,x+14,51,18,timber);
    for (const u of [-13,-6,0,6,13]) g.box(x+u,18,12,x+u,48,14,timber);
    for (const y of [28,39]) g.box(x-12,y,12,x+12,y,14,timber);
    glassPanes.push({position:local(x,33.5,11),size:[25/16,31/16],tint:0x93b5bd});
    for (const dx of [-16,16]) g.box(x+dx-1,69,13,x+dx+1,72,82,timber);
  }
  face(12,69,-5,180,73,3,stone);
  face(10,72,-7,182,74,5,trim);
  for (let z=5;z<=82;z++) {
    const y=75+Math.floor(Math.min(z-5,82-z)*.59);
    g.box(5,y,z,187,y+2,z,tile);
    for (const x of [7,185]) g.box(x-1,75,z,x+1,y+3,z,timber);
  }
  g.box(4,99,42,188,100,45,0x406853);
  for (const x of [70,122]) {
    face(x-7,61,3,x+7,62,7,0xab7938,'forged_metal');
    clothParts.push({position:local(x,45.5,8+71),size:[.72,2],tint:0x92342b,pin:'top',amplitude:.06});
  }
  // Public drinking trough on one side only. Overflow darkens the stone beneath the lip.
  g.box(22,4,66,65,12,90,stone);
  g.clearBox(25,7,69,62,12,87);
  g.box(41,4,62,47,26,67,0x887054);
  g.box(42,23,67,46,25,75,0xab7938,'forged_metal');
  const waterFeatures=[
    {kind:'surface',position:local(43.5,11,78),size:[38/16,19/16]},
    {kind:'jet',position:local(44,17,75),size:[.09,.75]},
  ];
  // Preserve the old descriptors for the baseline survey. Only v2 is mounted.
  const coarse=ctx.lodLevel>0;
  const [l,r,b,f]=coarse?[-4.375,-2.125,1.125,2.25]:[-4.46875,-2.09375,1.03125,2.21875];
  const source=coarse?[-3.25,1.375,1.35]:local(44,23,75);
  const waterLayout={version:2,pools:[{id:'trough',outlineXZ:[[l,b],[r,b],[r,f],[l,f]],
    levelY:11/16,bottomY:coarse?.5:7/16,rimY:coarse?.875:13/16,waveM:.014}],
    flows:[{id:'tap',kind:'pour',receiver:'trough',source,landingXZ:[source[0],source[2]+.055],widthM:.09}]};
  return finish('exemplar_arcade',g,ctx,{glassPanes,clothParts,waterFeatures,waterLayout,groundOffsetY:0});
}
