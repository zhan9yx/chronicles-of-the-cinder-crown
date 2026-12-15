import { BufferAttribute, BufferGeometry } from 'three';
import { visualBuffers } from './VisualBuffers.js';
import { BufferOwnership } from './BufferOwnership.js';

function makeGeometry({positions,normals,colors,indices,uv}) {
  const geo=new BufferGeometry();
  geo.setAttribute('position',new BufferAttribute(positions,3));
  geo.setAttribute('normal',new BufferAttribute(normals,3));
  if (colors) geo.setAttribute('color',new BufferAttribute(colors,colors.length*3/positions.length));
  if (uv) geo.setAttribute('uv',new BufferAttribute(uv,2));
  geo.setIndex(new BufferAttribute(indices,1));
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

// Callers own unscoped geometries. Scope-local sharing uses the actual source
// object, never an asset name that might alias a different LOD or moving part.
const owners=new WeakMap();
function scoped(scope,raw,row,colorSpace) {
  let cache=owners.get(scope);
  if (!cache) {
    cache={ids:new WeakMap(),next:0,owner:new BufferOwnership({scope,createGeometry:makeGeometry})};
    owners.set(scope,cache);
  }
  if (!cache.ids.has(raw)) cache.ids.set(raw,++cache.next);
  return cache.owner.acquire(colorSpace+'/'+cache.ids.get(raw),row).geometry;
}

export function threeVisualGeometry(raw,{scope,colorSpace='linear',colors}={}) {
  const positions=raw?.positions??raw?.attributes?.position??raw?.position;
  if (!positions || (positions.array??positions).length<9) return null;
  const part={positions,normals:raw.normals??raw.attributes?.normal??raw.normal,
    colors:colors??raw.colors??raw.attributes?.color??raw.color,indices:raw.indices??raw.index};
  const [row]=visualBuffers(part,{colorSpace});
  const uv=raw.uvs??raw.attributes?.uv;
  if (uv) {
    row.uv=new Float32Array(uv.array??uv);
    if (row.uv.length*3!==row.positions.length*2 || !row.uv.every(Number.isFinite))
      throw RangeError('Invalid UVs');
  }
  return scope ? scoped(scope,raw,row,colorSpace) : makeGeometry(row);
}

// Native objects may carry extra shader attributes, material groups and morphs.
// Their original handles keep ownership of all borrowed buffers and materials.
export function cloneVisualNode(source,scope) {
  const copy=source.clone(true);
  copy.traverse(node=>{
    if (node.geometry?.isBufferGeometry) {
      const geom=node.geometry.clone();
      if (geom.attributes.position && geom.attributes.normal && !geom.isInstancedBufferGeometry &&
          !geom.attributes.position.isInterleavedBufferAttribute && node.isMesh) {
        const [row]=visualBuffers({positions:geom.attributes.position,normals:geom.attributes.normal,
          indices:geom.index},{colorSpace:'linear'});
        geom.setIndex(new BufferAttribute(row.indices,1));
      }
      scope?.trackGeometry(geom);
      node.geometry=geom;
    }
    const clone=mat=>{
      if (!mat?.isMaterial) return mat;
      const next=mat.clone();
      scope?.trackMaterial(next);
      return next;
    };
    if (node.material) node.material=Array.isArray(node.material)?node.material.map(clone):clone(node.material);
  });
  return copy;
}
