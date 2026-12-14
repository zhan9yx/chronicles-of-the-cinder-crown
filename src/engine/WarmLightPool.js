import { Matrix4, Vector3 } from 'three';

// Collect only submitted emitter meshes. One frame of latency avoids a second scene traversal.
// The pool and packed vec4 array belong to the scene, including when materials are shared.
const pools = new WeakMap();
const dark = new Float32Array(16);
const anchors = new WeakMap();

export function bakeLampAnchors(geometry) {
  const { position, normal, color } = geometry.attributes;
  const points = [];
  // Greedy mesher emits four vertices per quad. Offset outside the window plane so
  // adjacent masonry catches light. Coalesce panes and skip cold magic/bioluminescence.
  for (let i = 0; i + 3 < position.count && points.length < 96; i += 4) {
    if (color && (color.getX(i) < color.getZ(i) * 1.3 || color.getX(i) < color.getY(i))) continue;
    if (normal?.getY(i) > 0.9) continue;
    const x = (position.getX(i) + position.getX(i+1) + position.getX(i+2) + position.getX(i+3)) * .25 + (normal?.getX(i) || 0) * .45;
    const y = (position.getY(i) + position.getY(i+1) + position.getY(i+2) + position.getY(i+3)) * .25;
    const z = (position.getZ(i) + position.getZ(i+1) + position.getZ(i+2) + position.getZ(i+3)) * .25 + (normal?.getZ(i) || 0) * .45;
    let near = false;
    for (let k = 0; k < points.length; k += 3) {
      if ((points[k]-x)**2 + (points[k+1]-y)**2 + (points[k+2]-z)**2 < 3.24) {
        near = true;
        break;
      }
    }
    if (!near) points.push(x,y,z);
  }
  anchors.set(geometry, points);
  return points;
}

export class WarmLightPool {
  constructor(scene) {
    this.packed = new Float32Array(16);
    this.positions = new Float32Array(12);
    this.previous = new Float32Array(16);
    this.scores = new Float64Array(4).fill(Infinity);
    this.focus = new Vector3();
    this.forward = new Vector3();
    this.point = new Vector3();
    this.matrix = new Matrix4();
    this.gain = 0;
    pools.set(scene, this);
  }

  beginFrame(focus, camera, strength, seconds, dt) {
    const fade = 1 - Math.exp(-12 * dt);
    const prev = this.previous;
    prev.set(this.packed);
    const jump = this.focus.distanceToSquared(focus) > 24 * 24;
    for (let i = 0; i < 4; i++) {
      const j = i * 4, k = i * 3;
      const a = this.packed, p = this.positions;
      if (jump || strength <= .001) a[j+3] = 0;
      else if (this.scores[i] === Infinity) {
        // Never duplicate the same lamp if the ranking changed.
        for (let n=0; n<k; n+=3) {
          if ((a[j]-p[n])**2 + (a[j+1]-p[n+1])**2 + (a[j+2]-p[n+2])**2 < 1) a[j+3] = 0;
        }
        a[j+3] *= 1 - fade;
      }
      else {
        a[j+3] = 0;
        for (let n=0; n<16; n+=4) {
          if ((prev[n]-p[k])**2 + (prev[n+1]-p[k+1])**2 + (prev[n+2]-p[k+2])**2 < 1) {
            a[j+3] = prev[n+3];
            break;
          }
        }
        a[j] = p[k]; a[j+1] = p[k+1]; a[j+2] = p[k+2];
        const pulse = 1 + .035 * Math.sin(seconds * 4.7 + a[j] + a[j+2]);
        a[j+3] += (strength * pulse - a[j+3]) * fade;
      }
      this.scores[i] = Infinity;
    }
    this.focus.copy(focus);
    this.forward.subVectors(focus, camera).normalize();
    this.gain = strength;
  }

  submit(x, y, z) {
    const dx = x-this.focus.x, dy = y-this.focus.y, dz = z-this.focus.z;
    const d2 = dx*dx + dy*dy + dz*dz;
    if (d2 > 32*32 || !Number.isFinite(d2)) return;
    const f = this.forward;
    const score = d2 - 3 * (dx*f.x + dy*f.y + dz*f.z);
    const p = this.positions, s = this.scores;
    let i = 0;
    // Equal-distance lights must not exchange slots when draw order changes.
    while (i < 4) {
      const k = i * 3;
      if (s[i] > score || (s[i] === score && (x < p[k] ||
          (x === p[k] && (y < p[k+1] || (y === p[k+1] && z < p[k+2])))))) break;
      i++;
    }
    if (i === 4) return;
    let end = 3;
    for (let n = 0; n < 4 && s[n] !== Infinity; n++) {
      const k = n*3;
      if ((p[k]-x)**2 + (p[k+1]-y)**2 + (p[k+2]-z)**2 < 1) {
        if (n < i) return;
        end = n;
        break;
      }
    }
    for (let n = end; n > i; n--) {
      s[n] = s[n-1];
      const k = n*3;
      p[k] = p[k-3]; p[k+1] = p[k-2]; p[k+2] = p[k-1];
    }
    s[i] = score;
    p[i*3] = x; p[i*3+1] = y; p[i*3+2] = z;
  }
}

export function collectLampMesh(renderer, scene, camera, geometry, object) {
  const pool = pools.get(scene);
  if (!pool || pool.gain <= .001 || !object) return;
  const points = anchors.get(geometry) || bakeLampAnchors(geometry);
  const count = object.isInstancedMesh ? object.count : 1;
  for (let n = 0; n < count; n++) {
    if (object.isInstancedMesh) object.getMatrixAt(n, pool.matrix);
    for (let i = 0; i < points.length; i += 3) {
      const p = pool.point.fromArray(points,i);
      if (object.isInstancedMesh) p.applyMatrix4(pool.matrix);
      p.applyMatrix4(object.matrixWorld);
      pool.submit(p.x,p.y,p.z);
    }
  }
}

// One program key across day/night and emitter count. aCavity is zero for geometry
// carrying pure vertex-color AO, so this never reverses VoxelCraftKernel's baked shade.
export function bindLanternReceiver(material) {
  const uniform = { value: dark };
  material.onBeforeRender = (renderer, scene) => {
    uniform.value = pools.get(scene)?.packed || dark;
  };
  return uniform;
}

export function patchLanternReceiver(shader, uniform) {
  shader.uniforms.uLocalFires = uniform;
  shader.fragmentShader = 'uniform vec4 uLocalFires[4];\n' + shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    /* glsl */ `
    vec3 ccN = normalize(vWorldNormal);
    float ccSky = clamp(.5 + .5 * ccN.y, 0., 1.);
    float ccSun = clamp(.5 + .5 * dot(ccN, uSunDirection), 0., 1.);
    vec3 ccBounce = mix(vec3(1.09,.91,.77), vec3(.82,.99,1.13), ccSky);
    float ccSeam = min(.32, fwidth(mvxRawAO) * 1.6);
    float ccContact = min(1., (1. - mvxRawAO) * (1. - .55 * abs(ccN.y)) + ccSeam);
    outgoingLight *= mix(ccBounce, vec3(1.06,1.,.92), ccSun * ccSun) * (1. - .17 * ccContact);
    if (uLocalFires[0].w > .001) {
      vec3 ccV = normalize(cameraPosition - vWorldPos);
      for (int i=0; i<4; ++i) {
        vec4 lamp = uLocalFires[i];
        vec3 delta = lamp.xyz - vWorldPos;
        float d2 = dot(delta,delta);
        if (lamp.w <= .001 || d2 >= 42.25) continue;
        float edge = 1. - d2 / 42.25;
        vec3 l = delta * inversesqrt(d2 + .001);
        float incidence = max(dot(ccN,l),0.);
        float gloss = 1. - roughnessFactor;
        float highlight = pow(max(dot(reflect(-l,ccN), ccV),0.), 16.);
        vec3 spill = diffuseColor.rgb * (.08 + incidence) + vec3(highlight * gloss * gloss);
        outgoingLight += vec3(1.,.39,.105) * spill * (lamp.w * edge * edge * 5. / (1. + d2))
          * mix(.24,1.,mvxRawAO);
      }
    }
    #include <opaque_fragment>`
  );
}
