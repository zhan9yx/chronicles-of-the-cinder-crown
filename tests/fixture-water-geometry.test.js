import test from 'node:test';
import assert from 'node:assert/strict';
import { Ray, Vector3 } from 'three';
import { buildArcadeStudy } from '../src/dev/ArcadeStudy.js';
import { CIVIC_V3_SPECS } from '../src/content/packs/buildings_civic/mastercraftPart1.js';
import { PART1_MASTERCRAFT_SPECS } from '../src/content/packs/settlement_layouts/world_event_and_estate_blueprints/mastercraftPart1.js';
import { surveyLegacyWater } from '../src/core/water/LegacyWaterSurvey.js';
import { readWaterLayout } from '../src/core/water/WaterLayout.js';
import { buildWaterGeometry } from '../src/core/water/WaterGeometry.js';

function close(a,b,tolerance = 1e-6) {
  assert.ok(Math.abs(a-b) <= tolerance, a + ' differs from ' + b);
}

// Cast +Y rays against the actual greedy quads of this LOD. The nearest
// crossing above the sample is an outward top face iff we started in solid.
function rays(handle) {
  const { min,max } = handle.bounds;
  const { voxelSizeMeters:cellM } = handle.stats;
  const stride = Math.round((max.x-min.x)/cellM);
  // Bounds in the handle are rounded to four decimals. Recover the actual
  // centred grid before flooring a sample exactly on a voxel boundary.
  const left = -stride*cellM/2, rear = -Math.round((max.z-min.z)/cellM)*cellM/2;
  const columns = new Map();
  for (const {positions:p,normals:n} of handle.object3D.buffers) {
    for (let i = 0; i < p.length; i += 12) {
      if (!n[i+1]) continue;
      const x0 = Math.round((p[i]-min.x)/cellM), x1 = Math.round((p[i+6]-min.x)/cellM);
      const z0 = Math.round((p[i+2]-min.z)/cellM), z1 = Math.round((p[i+8]-min.z)/cellM);
      for (let x = x0; x < x1; x++) for (let z = z0; z < z1; z++) {
        const key = z*stride+x;
        if (!columns.has(key)) columns.set(key,[]);
        columns.get(key).push({y:p[i+1],top:n[i+1] > 0});
      }
    }
  }
  for (const faces of columns.values()) faces.sort((a,b) => a.y-b.y);
  return {cellM,sampleSolid([x,y,z]) {
    if (x < left || z < rear || x >= -left || z >= -rear || y < min.y || y >= max.y) return null;
    const key = Math.floor((z-rear)/cellM)*stride+Math.floor((x-left)/cellM);
    return columns.get(key)?.find(face => face.y > y)?.top ?? false;
  }};
}

import c9Metrics from '../src/content/packs/settlement_layouts/world_event_and_estate_blueprints/descriptorMetrics.json' with { type: 'json' };

const C9_LEGACY_WATER_FEATURES = c9Metrics.rows.find(
  r => r.id === 'c9_blp_fountain_atrium_courtyard'
)?.metrics?.mastercraftMeta?.waterFeatures;

for (const [id,specs,tops,gap,archivedLegacy] of [
  ['c5_civ_griffin_basin_fountain_plaza_pavilion',CIVIC_V3_SPECS,[2.125,2.125],.06,null],
  ['c9_blp_fountain_atrium_courtyard',PART1_MASTERCRAFT_SPECS,[1.0625,1.125],.0525,C9_LEGACY_WATER_FEATURES],
]) for (const lodLevel of [0,1]) {
  test(id + ' measures the built upper bed and all four curtain gaps at LOD ' + lodLevel,() => {
    const handle = specs[id].build(id,{lodLevel});
    try {
      const probe = rays(handle);
      let features = handle.waterFeatures;
      if (features === undefined && archivedLegacy) {
        assert.equal(handle.waterLayout?.version,2);
        features = archivedLegacy;
      }
      const result = surveyLegacyWater(features,probe);
      assert.equal(result.status,'failed');
      const [,upper,jet] = result.candidates;
      const curtains = result.candidates.filter(c => c.kind === 'cascade');
      assert.equal(jet.direction,'unknown');
      const top = tops[lodLevel];
      const [x,y,z] = features[1].position;
      for (const dx of [.34,.38,.40]) {
        assert.equal(probe.sampleSolid([x+dx,top-.001,z]),true);
        assert.equal(probe.sampleSolid([x+dx,top+.001,z]),false);
      }
      const floor = upper.samples.find(s => Math.abs(s.topY-top) < 1e-6);
      assert.ok(floor);
      close(floor.depthM,top-y);
      assert.equal(result.findings.some(f => f.subjectId === upper.subjectId &&
        f.code === 'surface_buried' && Math.abs(f.measured.topY-top) < 1e-6),top >= y);
      assert.equal(curtains.length,4);
      for (const c of curtains) {
        assert.equal(c.receiver,result.candidates[0].subjectId);
        close(c.gapM,gap,.00011);
        assert.ok(result.findings.some(f => f.subjectId === c.subjectId && f.code === 'end_gap'));
      }
    } finally {
      handle.dispose();
    }
    assert.equal(handle.disposed,true);
  });
}

const surface = {id:'pool',kind:'surface',position:[0,.5,0],size:[1.2,1]};
const curtain = {id:'lip',kind:'cascade',position:[0,1,0],size:[.4,1]};
const probe = {cellM:.05,sampleSolid:([,y]) => y < .3 || y >= 1.5};
const codes = result => result.findings.map(f => f.code);

test('a clear stream meets a real outlet and bed, in either declaration order',() => {
  const result = surveyLegacyWater([curtain,surface],probe);
  assert.equal(result.status,'passed');
  assert.deepEqual(result.findings,[]);
  const [flow,pool] = result.candidates;
  assert.equal(flow.receiver,'pool');
  close(pool.samples[0].depthM,-.2);
  assert.deepEqual(surveyLegacyWater([surface,curtain],probe).candidates,[pool,flow]);
  assert.deepEqual(JSON.parse(JSON.stringify(result)),result);
});

test('rotated lips use both edges and rotated surfaces use the local XY footprint',() => {
  const rotated = {...curtain,rotation:[0,Math.PI/2,0],position:[0,1,.36]};
  const result = surveyLegacyWater([surface,rotated],probe);
  assert.equal(result.status,'failed');
  assert.deepEqual(codes(result),['landing_outside']);
  close(result.candidates[1].outsideM,.06);
  const yawed = {...surface,rotation:[-Math.PI/2,0,Math.PI/2]};
  assert.equal(surveyLegacyWater([yawed,rotated],probe).status,'passed');
  const slant = {...curtain,rotation:[Math.PI/6,0,0]};
  const [flow] = surveyLegacyWater([slant,surface],probe).candidates;
  close(flow.lower[2],-.25);
  close(flow.gapM,.5-Math.sqrt(3)/4);
});

test('a narrow outlet obstruction, a detached lip and an immersed end are distinct',() => {
  const blocked = surveyLegacyWater([surface,curtain],{...probe,
    sampleSolid:([x,y]) => y < .3 || (x > .16 && y > 1.44)});
  const wall = blocked.findings.find(f => f.code === 'outlet_blocked');
  assert.ok(wall.at[0] > .16 && wall.at[1] < 1.5);
  const detached = surveyLegacyWater([surface,{...curtain,position:[0,.9,0]}],
    {...probe,sampleSolid:([,y]) => y < .3});
  assert.deepEqual(codes(detached),['end_gap','outlet_detached']);
  close(detached.candidates[1].gapM,-.1);
  const tinyGap = surveyLegacyWater([surface,curtain],{...probe,sampleSolid:([,y]) => y < .3 || y >= 1.505});
  assert.deepEqual(codes(tinyGap),['outlet_detached']);
});

test('a rolled lip misses the water at either side even with its centre exactly on level',() => {
  const angle = Math.PI/6;
  const lip = {...curtain,rotation:[0,0,angle],position:[0,.5+.5*Math.cos(angle),0]};
  const result = surveyLegacyWater([surface,lip],probe);
  const gap = result.findings.find(f => f.code === 'end_gap').measured;
  close(gap.gapM,0);
  close(gap.minGapM,-.1);
  close(gap.maxGapM,.1);
});

test('legacy cylinders keep their direction open even with suggestive IDs and a known bed',() => {
  for (const id of ['tap','fountain']) {
    const jet = {...curtain,kind:'jet',id};
    const result = surveyLegacyWater([surface,jet],probe);
    assert.equal(result.status,'unverified');
    assert.deepEqual(codes(result),['direction_unknown']);
    assert.equal(result.candidates[1].direction,'unknown');
  }
});

test('unknown occupancy, missing declarations and ambiguous receivers never count as clearance',() => {
  assert.equal(surveyLegacyWater([],probe).status,'unverified');
  assert.equal(surveyLegacyWater([surface]).status,'unverified');
  const unknown = surveyLegacyWater([surface,curtain],{...probe,sampleSolid:() => null});
  assert.equal(unknown.status,'unverified');
  assert.deepEqual(codes(unknown),['bed_unverified','outlet_unverified']);
  assert.deepEqual(codes(surveyLegacyWater([curtain],probe)),['receiver_missing']);
  assert.deepEqual(codes(surveyLegacyWater([surface,{...surface,id:'other'},curtain],probe)),
    ['receiver_ambiguous']);
  const noBed = surveyLegacyWater([surface],{...probe,sampleSolid:() => false});
  assert.equal(noBed.status,'unverified');
  const someSolid = surveyLegacyWater([surface],{...probe,sampleSolid:([x]) => x > 0 ? true : null});
  assert.equal(someSolid.status,'failed');
  assert.ok(codes(someSolid).includes('surface_buried'));
});

test('rejects malformed declarations before sampling and refuses invalid occupancy data',() => {
  let calls = 0;
  for (const bad of [{kind:'pour'},{position:[0,NaN,0]},{rotation:[0,0]},{size:[1,0]},{id:'pool'},
    {amplitude:-1},{phase:Infinity}]) {
    assert.throws(() => surveyLegacyWater([surface,{...curtain,...bad}],{...probe,
      sampleSolid:() => { calls++; return false; }}),TypeError);
  }
  assert.equal(calls,0);
  assert.throws(() => surveyLegacyWater([surface],{...probe,cellM:0}),TypeError);
  assert.throws(() => surveyLegacyWater([surface],{...probe,cellM:1e-10}),RangeError);
  assert.throws(() => surveyLegacyWater([surface],{...probe,sampleSolid:() => 1}),TypeError);
  assert.throws(() => surveyLegacyWater([surface],{...probe,sampleSolid:() => { throw Error('unloaded'); }}),/unloaded/);
  assert.equal(surveyLegacyWater([surface],probe).status,'passed');
});

const octagon = [[-1,-.5],[-.5,-1],[.5,-1],[1,-.5],[1,.5],[.5,1],[-.5,1],[-1,.5]];
const basin = {id:'stone',outlineXZ:octagon,bottomY:.32,levelY:.51,rimY:.61,waveM:.015};
const pour = {id:'tap',kind:'pour',source:[.25,.9,-.23],receiver:'stone',landingXZ:[.25,-.06],widthM:.04};
const jet = {...pour,id:'jet',kind:'jet',source:[-.35,.43,.2],apexY:1.24,landingXZ:[.35,.3],widthM:.08};
const sheet = {...pour,id:'sheet',kind:'cascade',source:[0,1.1,-.5],spanXZ:[1,0],landingXZ:[0,.17],widthM:.6};
const layout = (flows,pools = [basin]) => readWaterLayout({version:2,pools,flows});
const position = (part,i) => new Vector3().fromArray(part.positions,i*3);
const normal = (part,i) => new Vector3().fromArray(part.normals,i*3);
const vertices = part => Array.from({length:part.positions.length/3},(_,i) => i);
const row = (part,t) => vertices(part).filter(i => part.flow[4*i] === t);

// The in-memory batch consumer checks the complete A to B buffer contract.
function inspect(part) {
  const {positions,normals,uv,indices,flow,role} = part;
  assert.deepEqual(Object.keys(part).sort(),['flow','indices','normals','positions','role','uv']);
  const count = positions.length/3;
  for (const [stream,stride] of [[positions,3],[normals,3],[uv,2],[flow,4]]) {
    assert.ok(stream instanceof Float32Array && stream.every(Number.isFinite));
    assert.equal(stream.length,count*stride);
  }
  assert.ok(indices instanceof Uint32Array && indices.length > 0 && indices.length%3 === 0);
  assert.ok(indices.every(i => i < count));
  assert.equal(new Set(indices).size,count);
  const keys = [];
  for (const i of vertices(part)) {
    close(normal(part,i).length(),1);
    const [t,edge,maxMove,distance] = flow.subarray(i*4,i*4+4);
    assert.ok(t >= 0 && t <= 1 && edge >= 0 && maxMove >= 0 && distance >= 0);
    if (!edge || (role !== 'pool' && (t === 0 || t === 1))) assert.equal(maxMove,0);
    keys.push(position(part,i).toArray().join(','));
  }
  let area = 0;
  const edges = new Map();
  for (let i = 0; i < indices.length; i += 3) {
    const [a,b,c] = indices.subarray(i,i+3);
    const ab = position(part,b).sub(position(part,a)), ac = position(part,c).sub(position(part,a));
    const n = ab.cross(ac);
    assert.ok(n.length() > 1e-12,'nondegenerate ' + role);
    assert.ok(n.dot(normal(part,a).add(normal(part,b)).add(normal(part,c))) > 0,'winding ' + role);
    area += n.length()/2;
    // Hard normal seams have duplicate vertices. Pair their geometric edges.
    for (const [j,k] of [[a,b],[b,c],[c,a]]) {
      const edge = keys[j] + '/' + keys[k], reverse = keys[k] + '/' + keys[j];
      if (!edges.delete(reverse)) {
        assert.ok(!edges.has(edge));
        edges.set(edge,[j,k]);
      }
    }
  }
  if (role === 'pool') {
    assert.ok(edges.size >= 3);
    for (const pair of edges.values()) for (const i of pair) assert.equal(flow[4*i+1],0);
  } else assert.equal(edges.size,0,'closed ' + role);
  return area;
}

function hits(part,origin,direction) {
  const ray = new Ray(new Vector3(...origin),new Vector3(...direction));
  const results = [];
  for (let i = 0; i < part.indices.length; i += 3) {
    const [a,b,c] = part.indices.subarray(i,i+3);
    const p = ray.intersectTriangle(position(part,a),position(part,b),position(part,c),false,new Vector3());
    if (p && !results.some(hit => hit.distanceTo(p) < 1e-6)) results.push(p);
  }
  return results;
}

function anchors(part,flow) {
  for (const [t,at] of [[0,flow.source],[1,flow.target]]) {
    const end = row(part,t);
    assert.ok(end.some(i => position(part,i).distanceTo(new Vector3(...at)) < 1e-6));
    for (const i of end) {
      close(position(part,i).y,at[1]);
      assert.equal(part.flow[4*i+2],0);
    }
  }
  assert.ok(vertices(part).some(i => part.flow[4*i+2] > 0));
}

test('arcade spout contact is measured independently of the reviewed downward pour decision',() => {
  for (const lodLevel of [0,1]) {
    const handle = buildArcadeStudy({lodLevel});
    try {
      const occupancy = rays(handle);
      const result = surveyLegacyWater(handle.waterFeatures,occupancy);
      const [pool,tap] = result.candidates;
      assert.equal(tap.direction,'unknown');
      assert.equal(tap.gapM,0);
      if (lodLevel === 1) {
        assert.ok(codes(result).includes('outlet_blocked'));
        assert.ok(codes(result).includes('surface_buried'));
        continue;
      }
      assert.deepEqual(codes(result),['direction_unknown']);
      const [x,y,z] = tap.upper;
      assert.equal(occupancy.sampleSolid([x,y+.001,z]),true);
      assert.equal(occupancy.sampleSolid([x,y-.001,z]),false);
      const spec = layout([{...pour,source:tap.upper,widthM:tap.widthM,landingXZ:[x,z]}],
        [{...basin,outlineXZ:pool.outlineXZ,bottomY:pool.samples[0].topY,levelY:pool.levelY,rimY:13/16}]);
      const [water,stream] = buildWaterGeometry(spec);
      anchors(stream,spec.flows[0]);
      assert.equal(stream.role,'pour');
      assert.ok(vertices(water).some(i => water.flow[4*i+3] === 0));
    } finally {
      handle.dispose();
    }
  }
});

for (const lod of [0,1]) {
  test('both windings tile the octagon exactly with pinned edges and metre UVs at LOD ' + lod,() => {
    for (const outlineXZ of [octagon,[...octagon].reverse()]) {
      const [part] = buildWaterGeometry(layout([],[{...basin,outlineXZ}]),{lod});
      close(inspect(part),3.5);
      assert.equal(part.role,'pool');
      for (const i of vertices(part)) {
        const {x,y,z} = position(part,i);
        close(y,basin.levelY);
        assert.equal(part.uv[2*i],x);
        assert.equal(part.uv[2*i+1],z);
        const edge = Math.min(1-Math.abs(x),1-Math.abs(z),(1.5-Math.abs(x)-Math.abs(z))/Math.SQRT2);
        assert.ok(edge >= -1e-6);
        close(part.flow[4*i+1],edge);
        assert.ok(part.flow[4*i+2] <= basin.waveM+1e-7);
        assert.ok(part.flow[4*i+3] > 10);
        close(normal(part,i).y,1);
      }
      assert.ok(vertices(part).filter(i => part.flow[i*4+2] > 0).length > 8);
      assert.equal(hits(part,[.8,2,.8],[0,-1,0]).length,0);
      assert.equal(hits(part,[.8,2,.69],[0,-1,0]).length,1);
    }
  });

  test('off-centre inflows pin the real impacts and stay isolated by receiver at LOD ' + lod,() => {
    const upper = {...basin,id:'upper',levelY:1.2,rimY:1.4};
    const other = {...pour,id:'other',receiver:'upper',source:[0,1.6,0],landingXZ:[0,0]};
    const spec = layout([pour,jet,other],[basin,upper]);
    const [lower,higher,...flows] = buildWaterGeometry(spec,{lod});
    assert.deepEqual(flows.map(p => p.role),['pour','jet','pour']);
    for (const [pool,targets] of [[lower,[pour,jet]],[higher,[other]]]) {
      close(inspect(pool),3.5);
      for (const i of vertices(pool)) {
        const {x,z} = position(pool,i);
        const distance = Math.min(...targets.map(({landingXZ:[u,v]}) => Math.hypot(x-u,z-v)));
        close(pool.flow[i*4+3],distance);
      }
      for (const {landingXZ:[x,z]} of targets) assert.ok(vertices(pool).some(i =>
        pool.flow[4*i+3] === 0 && pool.flow[4*i+2] === 0 &&
        Math.abs(position(pool,i).x-x)+Math.abs(position(pool,i).z-z) < 1e-6));
    }
    flows.forEach((part,i) => {
      inspect(part);
      anchors(part,spec.flows[i]);
      const receivers = spec.flows.filter(f => f.receiver === spec.flows[i].receiver);
      for (const j of vertices(part)) close(part.flow[j*4+3],Math.min(...receivers.map(f =>
        position(part,j).distanceTo(new Vector3(...f.target)))));
    });
    const [tap,arc] = flows;
    const radii = [0,1].map((t,k) => Math.max(...row(tap,t).map(i =>
      position(tap,i).distanceTo(new Vector3(...[pour.source,spec.flows[0].target][k])))));
    close(radii[0],pour.widthM/2);
    assert.ok(radii[1] < radii[0] && radii[1] > 0);
    const crest = vertices(arc).reduce((a,b) => position(arc,a).y > position(arc,b).y ? a : b);
    const up = Math.sqrt(jet.apexY-jet.source[1]), down = Math.sqrt(jet.apexY-basin.levelY);
    const expected = new Vector3(...jet.source).lerp(new Vector3(...spec.flows[1].target),up/(up+down));
    close(position(arc,crest).x,expected.x);
    close(position(arc,crest).z,expected.z);
    close(position(arc,crest).y,jet.apexY);
    assert.ok(arc.flow[4*crest] > 0 && arc.flow[4*crest] < 1);
  });

  test('sloping curtain has distinct faces, narrow sides and a sealed bottom at LOD ' + lod,() => {
    const spec = layout([sheet]);
    const [,part] = buildWaterGeometry(spec,{lod});
    inspect(part);
    anchors(part,spec.flows[0]);
    const faces = hits(part,[.07,.83,-1],[0,0,1]);
    assert.equal(faces.length,2);
    assert.ok(faces[0].distanceTo(faces[1]) > .01);
    const z = (faces[0].z+faces[1].z)/2;
    const sides = hits(part,[-1,.83,z],[1,0,0]);
    assert.equal(sides.length,2);
    close(sides[0].distanceTo(sides[1]),sheet.widthM);
    const bottom = hits(part,[.07,0,.17],[0,1,0]).sort((a,b) => a.y-b.y);
    close(bottom[0].y,basin.levelY);
    assert.ok(bottom[1].y > bottom[0].y);
    for (const i of vertices(part)) if (Math.abs(position(part,i).x) > .299999)
      assert.equal(part.flow[4*i+2],0);
  });
}

test('coaxial and narrow up-and-back jets and straight pours retain stable, closed sections',() => {
  for (const lod of [0,1,2]) for (const [base,dx] of [[jet,0],[jet,.05],[jet,.08],[pour,0]]) {
    const flow = {...base,source:[0,base.source[1],0],landingXZ:[dx,0]};
    const spec = layout([flow]);
    const [,part] = buildWaterGeometry(spec,{lod});
    inspect(part);
    anchors(part,spec.flows[0]);
    if (base === jet) close(Math.max(...vertices(part).map(i => position(part,i).y)),jet.apexY);
    else assert.equal(hits(part,[-1,.66,0],[1,0,0]).length,2);
  }
});

test('a flush or diagonal curtain clips its full thickness inside the receiver',() => {
  const k = Math.SQRT1_2;
  for (const f of [{...sheet,landingXZ:[0,1]},{...sheet,landingXZ:[0,1-1e-8]},
    {...sheet,spanXZ:[k,-k],landingXZ:[.75,.75]},
    {...sheet,widthM:Math.SQRT2,spanXZ:[k,k],landingXZ:[0,0]}]) {
    const spec = layout([f]);
    const [pool,part] = buildWaterGeometry(spec);
    inspect(pool);
    inspect(part);
    anchors(part,spec.flows[0]);
    for (const i of row(part,1)) {
      const {x,z} = position(part,i);
      assert.ok(Math.max(Math.abs(x),Math.abs(z)) <= 1+1e-6 && Math.abs(x)+Math.abs(z) <= 1.5+1e-6);
    }
  }
});

test('duplicate and on-spoke landings do not split the same vertex twice',() => {
  const onSpoke = {...pour,landingXZ:[.2,.1]};
  const [one] = buildWaterGeometry(layout([onSpoke]));
  const [two] = buildWaterGeometry(layout([onSpoke,{...onSpoke,id:'second'}]));
  assert.deepEqual(two,one);
  close(inspect(two),3.5);
});

test('LOD reduces all four meshes without sharing buffers or changing the input',() => {
  const spec = layout([pour,jet,sheet]);
  const snapshot = structuredClone(spec);
  const near = buildWaterGeometry(spec), far = buildWaterGeometry(snapshot,{lod:1});
  assert.deepEqual(spec,snapshot);
  assert.deepEqual(near.map(p => p.role),['pool','pour','jet','cascade']);
  for (const [i,p] of far.entries()) {
    assert.ok(p.indices.length < near[i].indices.length);
    inspect(p);
    if (i) anchors(p,spec.flows[i-1]);
  }
  const repeat = buildWaterGeometry(spec);
  assert.deepEqual(near,repeat);
  near[0].positions.fill(0);
  assert.notDeepEqual(repeat[0].positions,near[0].positions);
});

test('refuses unparsed, stale, misplaced and non-representable data before delivery',() => {
  const good = layout([pour]);
  const build = flow => buildWaterGeometry({...good,flows:[flow]});
  assert.throws(() => build(pour),/resolved/);
  assert.throws(() => build({...good.flows[0],target:[0,2,0]}),/Stale/);
  assert.throws(() => build({...good.flows[0],target:[1,.51,0]}),/landing/);
  assert.throws(() => build({...good.flows[0],widthM:1e-40}),RangeError);
  assert.throws(() => build({...good.flows[0],source:[0,Infinity,0]}),TypeError);
  for (const lod of [-1,3,.5,'0',NaN]) assert.throws(() => buildWaterGeometry(good,{lod}),RangeError);
  assert.deepEqual(buildWaterGeometry(good),buildWaterGeometry(layout([pour])));
});
