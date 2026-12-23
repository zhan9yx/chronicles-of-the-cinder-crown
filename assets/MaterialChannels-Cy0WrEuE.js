var F=Object.defineProperty;var l=(a,e)=>F(a,"name",{value:e,configurable:!0});import{V as v,Q as M,a0 as W,I as D,i as w,e as y,g as z,q as I,z as E}from"./vendor-three-BEHa09bv.js";import{f as P,r as A,s as L}from"./FixtureWaterMaterial-CBZayuS0.js";import{g as d,S as O,r as Q,D as f}from"./ShaderQuality-CWtXtM9m.js";function x(a,e){if(!Array.isArray(a)||a.length!==3||!a.every(Number.isFinite))throw TypeError("Invalid vector "+e);return new v(...a)}l(x,"vector");function G(a,{node:e,axis:t,pivot:r},i=!1){const s=a.getObjectByName(e);if(!e||!s||s===a)throw Error("Missing movable child "+e);const o=x(t,e);if(o.lengthSq()<1e-10)throw RangeError("Zero axis "+e);o.normalize();const n=s.position.clone(),T=s.quaternion.clone(),p=r?x(r,e):n,C=n.clone().sub(p),m=new M;return g=>{i?s.position.copy(n).addScaledVector(o,g):(m.setFromAxisAngle(o,g),s.quaternion.copy(m).multiply(T),s.position.copy(C).applyQuaternion(m).add(p)),s.updateMatrix()}}l(G,"bindPart");const u=34e37,k=Object.freeze({ok:!1,reason:"disposed"}),N=Object.freeze({ok:!0,applied:!0}),R=Object.freeze({ok:!0,applied:!1}),U=d(f,0,"cloth_wind"),_=Object.freeze(Object.fromEntries(Object.values(O).map(a=>{const e=Q(a),[t,r]=e.effects.bloom.exposureClamp;return[a,Object.freeze({tier:e.tier,level:e.level,performanceTier:e.performanceTier,featureMask:e.featureMask,exposureClamp:Object.freeze([t,r]),exposureMax:r,bloomCeiling:e.water.specularClamp.bloomSafeCeiling})]}))),c=l(a=>a<-u?-u:a>u?u:a,"clampF32");function j(a){const e=Math.hypot(a.x,a.z);return e===0?0:Number.isFinite(e)?e/(e+3):1}l(j,"windStrengthFrom");function b(a){return 1.45*E.smoothstep(a,5.5,7.5)}l(b,"glowFromNoonDistance");const K=`
  #include <clipping_planes_pars_vertex>
  uniform float uTime;
  uniform vec3 uFocus;
  uniform float uWindScale;
  uniform float uQualityLevel;
  attribute vec4 aFlow;
  varying vec2 vUv;
  varying vec3 vTint, vWorld, vNormalWorld;
  varying float vTime, vKind;
  void main() {
    mat4 world = modelMatrix * instanceMatrix;
    float dist = distance(world[3].xyz, uFocus);
    float t = dist < 35.0 ? uTime : (dist < 95.0 ? floor(uTime * 12.0) / 12.0 : 0.0);
    vTime = t + aFlow.w;
    vKind = aFlow.x;
    vUv = uv;
    vTint = instanceColor;
    vec3 p = position;
    #ifdef WIND_SHEET
      float freeEdge = aFlow.y > 0.5 ? uv.x : 1.0 - uv.y;
      float detail = uQualityLevel > 0.5 ? 0.28 * sin(vTime * 6.7 - uv.y * 9.0) : 0.0;
      float flutter = sin(vTime * 3.1 + uv.x * 5.2 + uv.y) + detail;
      p.z += aFlow.z * uWindScale * freeEdge * freeEdge * flutter;
    #endif
    vWorld = (world * vec4(p, 1.0)).xyz;
    vNormalWorld = normalize(mat3(world) * normal);
    vec4 mvPosition = viewMatrix * vec4(vWorld, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <clipping_planes_vertex>
  }
`,H=`
  #include <clipping_planes_pars_fragment>
  uniform vec3 uSunDir;
  uniform float uWetness;
  uniform float uQualityLevel;
  varying vec2 vUv;
  varying vec3 vTint, vWorld, vNormalWorld;
  varying float vTime, vKind;
  void main() {
    #include <clipping_planes_fragment>
    vec3 n = normalize(vNormalWorld);
    #ifdef WIND_SHEET
      vec3 folded = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
      float light = 0.48 + 0.52 * abs(dot(folded, normalize(uSunDir)));
      float wet = clamp(uWetness, 0.0, 1.0);
      vec3 albedo = vTint * mix(1.0, 0.68, wet);
      vec3 toCam = cameraPosition - vWorld;
      float sheen = uQualityLevel > 0.5
        ? wet * 0.14 * pow(1.0 - abs(dot(folded, toCam / max(length(toCam), 1e-6))), 2.0)
        : 0.0;
      gl_FragColor = vec4(albedo * light + vec3(sheen), 1.0);
    #endif
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`,h=class h{constructor(){const e=_[f];this.uniforms={uTime:{value:0},uFocus:{value:new v},uSunDir:{value:new v(.54,.64,.55)},uWind:{value:new W(0,0)},uWindScale:{value:1},uRain01:{value:0},uShelter01:{value:0},uWetness:{value:0},uAmbientC:{value:20},uHeatC:{value:0},uQualityLevel:{value:e.level},uExposureMax:{value:1},uBloomCeiling:{value:e.bloomCeiling}},this.materials=new Map,this.disposed=!1,this.glow=0,this.tier=f,this.surfaceFrame=null,this._qualityPolicy=e}getQualityPolicy(){return this._qualityPolicy}get(e){if(this.disposed)throw Error("Material channels disposed");if(this.materials.has(e))return this.materials.get(e);let t;switch(e){case"opaque_voxel":t=new y({vertexColors:!0,roughness:.87});break;case"emissive_glow":t=new z({color:16763510});break;case"glass_window":t=new y({color:12967672,vertexColors:!0,transparent:!0,opacity:.58,emissive:16750141,emissiveIntensity:this.glow,roughness:.25,depthWrite:!1,side:w});break;case"water_surface":return this.fixture("pool",this.tier);case"cloth_wind":t=new D({clipping:!0,uniforms:this.uniforms,defines:{WIND_SHEET:1},vertexShader:K,fragmentShader:H,side:w}),t.customProgramCacheKey=()=>U;break;default:throw RangeError("Unknown material channel "+e)}return t.name=e,t.forceSinglePass=!0,t.userData.shaderCacheKey=d(f,0,e),this.materials.set(e,t),t}fixture(e,t,r=4364971){if(this.disposed)throw Error("Material channels disposed");const i=t===void 0?this.tier:t,s="water_surface/"+e+"/"+i+"/"+r;if(!this.materials.has(s)){const o=P({role:e,tier:i,uniforms:{...this.uniforms,uWaterColor:{value:new I(r)}}}),n=d(i,o.userData.shaderFeatureMask??0,"water_surface_"+e);o.userData.shaderCacheKey=n,o.customProgramCacheKey=()=>n,e==="pool"&&(o.name="water_surface"),this.materials.set(s,o)}return this.materials.get(s)}applySurfaceFrame(e){if(this.disposed)return k;const t=A(e);if(t.ok===!1)return t;if(this.surfaceFrame!==null&&L(this.surfaceFrame,t))return R;const r=_[t.tier];this.tier=t.tier,this._qualityPolicy=r;const i=this.uniforms;i.uTime.value=t.seconds,i.uSunDir.value.set(t.sunDirection.x,t.sunDirection.y,t.sunDirection.z),i.uWind.value.set(c(t.wind.x),c(t.wind.z)),i.uWindScale.value=j(t.wind),i.uRain01.value=t.rain01,i.uShelter01.value=t.shelter01,i.uWetness.value=t.rain01,i.uAmbientC.value=c(t.ambientC),i.uHeatC.value=c(t.heatC),i.uQualityLevel.value=r.level,i.uExposureMax.value=r.exposureMax,i.uBloomCeiling.value=r.bloomCeiling;const s=Math.acos(E.clamp(t.sunDirection.y,-1,1))/Math.PI*12;this.glow=b(s);const o=this.materials.get("glass_window");return o&&(o.emissiveIntensity=this.glow),this.surfaceFrame=t,N}update(e,t,r){if(this.disposed)return;this.surfaceFrame=null,this.uniforms.uTime.value=e,r&&this.uniforms.uFocus.value.set(r.x,r.y??0,r.z);const i=Math.abs((t%24+24)%24-12);this.glow=b(i);const s=this.materials.get("glass_window");s&&(s.emissiveIntensity=this.glow)}dispose(){for(const e of this.materials.values())e.dispose();this.materials.clear(),this.surfaceFrame=null,this.disposed=!0}};l(h,"MaterialChannels");let S=h;export{S as M,G as b,x as v};
