import test from 'node:test';
import assert from 'node:assert/strict';
import { surveySections } from '../scripts/engineering/lib/body-sections.mjs';
import { measureExposure } from '../scripts/engineering/lib/feature-exposure.mjs';

function grid(solid,cellM=.01) {
  return {dimX:5,dimY:3,dimZ:5,origin:[-.1,.1,-.2],solid,cellM};
}
const cells=[];
for(let z=0;z<5;z++) for(let x=0;x<5;x++) for(let y=0;y<3;y++) cells.push([x,y,z]);
const regions=[{id:'body',cells}];
const sections=(solid,options={})=>surveySections({grid:grid(solid),regions,axis:2,range:[0,4],...options});

test('double constriction and a one-cell bridge remain measurable after support removal',()=>{
  const pinched=sections((x,y,z)=>z%2===0 || x===2);
  assert.equal(pinched.status,'failed');
  assert.deepEqual(pinched.findings.filter(f=>f.code==='section_necking').map(f=>f.measured.index),[1,3]);
  const stand=cells.filter(p=>p[1]===0);
  const load=(x,y,z)=>y===0 || z!==2 || (x===1 && y===1);
  const measured=sections(load,{exclude:[stand]});
  assert.equal(measured.status,'failed');
  assert.equal(measured.sections[2].cells,1);
  assert.equal(measured.sections[2].continuousAreaM2,.01**2);
  assert.ok(measured.findings.some(f=>f.code==='single_cell_bridge'));
});

test('a stand cannot close an air gap and diagonal contacts do not merge into a patch',()=>{
  const onlyStand=(x,y,z)=>z!==2 || y===0;
  const gap=sections(onlyStand,{exclude:cells.filter(([,y])=>y===0)});
  assert.ok(gap.findings.some(f=>f.code==='disconnected_section'));
  const corner=sections((x,y)=>x===y);
  assert.equal(corner.sections[1].bridgeAreaM2,3*.01**2);
  assert.equal(corner.sections[1].continuousAreaM2,.01**2);
  assert.equal(corner.status,'failed');
});

test('world areas use the emitted grid pitch, deduplicate masks and distinguish missing planes',()=>{
  for (const cellM of [.01,.02]) {
    const result=sections(null,{grid:grid(()=>true,cellM),regions:[{id:'body',cells:[...cells,...cells]}]});
    assert.equal(result.status,'passed');
    assert.equal(result.sections[1].areaM2,15*cellM**2);
    assert.equal(result.sections[1].continuousAreaM2,15*cellM**2);
  }
  assert.equal(sections(()=>true,{regions:[{id:'body',cells:cells.slice(15)}]}).status,'unverified');
  assert.throws(()=>sections(()=>true,{range:[0,5]}),RangeError);
});

const eyes=[{id:'left',cells:[[1,1,1]]},{id:'right',cells:[[3,1,1]]}];
const eyesOnly=(x,y,z)=>y===1 && z===1 && (x===1 || x===3);
const views=[[0,0,1],[Math.SQRT1_2,0,Math.SQRT1_2]];
test('a later face layer can obstruct one view without hiding the other eye',()=>{
  for (const cellM of [.01,.02]) {
    const probe=solid=>measureExposure({grid:grid(solid,cellM),regions:eyes,views});
    assert.equal(probe(eyesOnly).status,'passed');
    const covered=probe((x,y,z)=>eyesOnly(x,y,z) || (x===1 && y===1 && z===3));
    assert.equal(covered.status,'failed');
    assert.deepEqual(covered.exposure.map(x=>x.visible),[0,1,1,1]);
    assert.equal(covered.findings[0].subjectId,'left');
  }
});

test('missing named cells, a missing observation and a malformed ray are different conditions',()=>{
  const sample={grid:grid(()=>false),regions:eyes,views};
  assert.equal(measureExposure(sample).findings[0].code,'feature_absent');
  assert.equal(measureExposure({...sample,regions:[]}).status,'unverified');
  assert.equal(measureExposure({...sample,grid:grid(()=>null)}).status,'unverified');
  assert.throws(()=>measureExposure({...sample,views:[[0,0,0]]}),RangeError);
});
