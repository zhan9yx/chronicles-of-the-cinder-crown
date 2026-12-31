var j=Object.defineProperty;var c=(i,o)=>j(i,"name",{value:o,configurable:!0});import{V as M,q as v,d as D,aj as q,a7 as B,i as A,a9 as Q,M as k,t as X,ac as K,a3 as Z,k as $}from"./vendor-three-DpCdWH8B.js";import{n as N,S as p,r as W}from"./ShaderQuality-CWtXtM9m.js";import{c as J,R as G,t as ee}from"./RenderDomainPolicy-CdpI2Zzy.js";const a=Object.freeze({NONE:"none",RAIN:"rain",SNOW:"snow",EMBER_ASH:"ember_ash",POLLEN:"pollen",AUTUMN_LEAVES:"autumn_leaves"});Object.freeze(Object.values(a));const te=Object.freeze({none:a.NONE,clear:a.NONE,rain:a.RAIN,storm:a.RAIN,downpour:a.RAIN,snow:a.SNOW,blizzard:a.SNOW,ember_ash:a.EMBER_ASH,ash:a.EMBER_ASH,ember:a.EMBER_ASH,volcanic_ash_rain:a.EMBER_ASH,pollen:a.POLLEN,spores:a.POLLEN,autumn_leaves:a.AUTUMN_LEAVES,leaves:a.AUTUMN_LEAVES}),O=Object.freeze({[a.NONE]:Object.freeze({code:0,colorA:16777215,colorB:16777215,fallSpeed:0,driftAmp:0,quadWidth:.01,quadHeight:.01,opacity:0,buoyant:!1}),[a.RAIN]:Object.freeze({code:1,colorA:12769515,colorB:10205396,fallSpeed:15.5,driftAmp:.35,quadWidth:.022,quadHeight:.56,opacity:.58,buoyant:!1}),[a.SNOW]:Object.freeze({code:2,colorA:16054524,colorB:14411762,fallSpeed:2.1,driftAmp:1.45,quadWidth:.095,quadHeight:.095,opacity:.82,buoyant:!1}),[a.EMBER_ASH]:Object.freeze({code:3,colorA:16743214,colorB:6050640,fallSpeed:-1.35,driftAmp:1.65,quadWidth:.075,quadHeight:.075,opacity:.86,buoyant:!0}),[a.POLLEN]:Object.freeze({code:4,colorA:16246684,colorB:14086326,fallSpeed:-.25,driftAmp:1.85,quadWidth:.068,quadHeight:.068,opacity:.68,buoyant:!0}),[a.AUTUMN_LEAVES]:Object.freeze({code:5,colorA:13193768,colorB:14261030,fallSpeed:2.6,driftAmp:2.15,quadWidth:.145,quadHeight:.095,opacity:.9,buoyant:!1})}),g=Object.freeze({morningstar_valley:Object.freeze({groundMistColor:14279660,groundMistDensity:.014,groundMistBaseY:1.5,groundMistFalloff:.16,valleyBandColor:11913952,valleyBandDensity:.0085,valleyBandCenterY:12,valleyBandHalfHeight:7.5,horizonScatterColor:9023186,horizonScatterDensity:.0032,horizonStartM:42,horizonEndM:280,sunScatterColor:16770229,sunScatterPower:6}),copperanvil_forge:Object.freeze({groundMistColor:5984845,groundMistDensity:.018,groundMistBaseY:0,groundMistFalloff:.12,valleyBandColor:7561816,valleyBandDensity:.011,valleyBandCenterY:14,valleyBandHalfHeight:9,horizonScatterColor:7041144,horizonScatterDensity:.004,horizonStartM:36,horizonEndM:240,sunScatterColor:16757611,sunScatterPower:5}),emeraldbough_glade:Object.freeze({groundMistColor:13164760,groundMistDensity:.017,groundMistBaseY:2,groundMistFalloff:.18,valleyBandColor:10470077,valleyBandDensity:.0095,valleyBandCenterY:10.5,valleyBandHalfHeight:6.5,horizonScatterColor:8169392,horizonScatterDensity:.0035,horizonStartM:38,horizonEndM:260,sunScatterColor:16248514,sunScatterPower:6.5}),ironthorn_frostpass:Object.freeze({groundMistColor:13096678,groundMistDensity:.02,groundMistBaseY:3,groundMistFalloff:.14,valleyBandColor:10203849,valleyBandDensity:.012,valleyBandCenterY:16,valleyBandHalfHeight:8.5,horizonScatterColor:8098733,horizonScatterDensity:.0044,horizonStartM:32,horizonEndM:220,sunScatterColor:14478327,sunScatterPower:7}),subterranean_mist:Object.freeze({groundMistColor:1913144,groundMistDensity:.024,groundMistBaseY:-2,groundMistFalloff:.2,valleyBandColor:1583154,valleyBandDensity:.014,valleyBandCenterY:6,valleyBandHalfHeight:5,horizonScatterColor:1319209,horizonScatterDensity:.0062,horizonStartM:20,horizonEndM:120,sunScatterColor:4943994,sunScatterPower:4})}),ve=`
uniform vec3 uGroundMistColor;
uniform float uGroundMistDensity;
uniform float uGroundMistBaseY;
uniform float uGroundMistFalloff;
uniform vec3 uValleyBandColor;
uniform float uValleyBandDensity;
uniform float uValleyBandCenterY;
uniform float uValleyBandHalfHeight;
uniform vec3 uHorizonScatterColor;
uniform float uHorizonScatterDensity;
uniform float uHorizonStartM;
uniform float uHorizonEndM;
uniform vec3 uSunScatterColor;
uniform float uSunScatterPower;
uniform vec3 uSunDir;
uniform float uFogEnabled;

vec3 applyRouteCHeightFog(vec3 baseColor, vec3 worldPos, vec3 camPos) {
  if (uFogEnabled < 0.5) return baseColor;
  vec3 ray = worldPos - camPos;
  float dist = length(ray);
  vec3 viewDir = ray / max(dist, 1e-5);
  float midY = 0.5 * (camPos.y + worldPos.y);

  // Tier 1: Exponential ground mist
  float groundH = max(0.0, midY - uGroundMistBaseY);
  float rhoGround = uGroundMistDensity * exp(-uGroundMistFalloff * groundH);
  float groundFog = 1.0 - exp(-rhoGround * dist);

  // Tier 2: Gaussian valley band shelf
  float bandNorm = (midY - uValleyBandCenterY) / max(0.5, uValleyBandHalfHeight);
  float rhoValley = uValleyBandDensity * exp(-bandNorm * bandNorm);
  float valleyFog = 1.0 - exp(-rhoValley * dist);

  // Tier 3: Distant horizon aerial perspective + Mie sun forward scatter
  float horT = smoothstep(uHorizonStartM, max(uHorizonStartM + 1.0, uHorizonEndM), dist);
  float horizonFog = clamp(horT * (1.0 - exp(-uHorizonScatterDensity * dist * 1.45)), 0.0, 0.96);
  float sunAlign = pow(max(dot(viewDir, normalize(uSunDir)), 0.0), max(1.0, uSunScatterPower));
  vec3 horizonCol = mix(uHorizonScatterColor, uSunScatterColor, clamp(sunAlign * 0.45, 0.0, 0.45));

  vec3 col = mix(baseColor, uGroundMistColor, clamp(groundFog, 0.0, 0.88));
  col = mix(col, uValleyBandColor, clamp(valleyFog, 0.0, 0.82));
  col = mix(col, horizonCol, horizonFog);
  return col;
}
`;function h(i,o,t){return Number.isFinite(i)?i<o?o:i>t?t:i:o}c(h,"clamp");function oe(i){let o=(Number.isFinite(i)?Math.floor(i):9001)>>>0;return c(function(){o=o+1831565813>>>0;let e=Math.imul(o^o>>>15,1|o);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296},"nextRand")}c(oe,"createMulberry32");function ie(i,o=.45,t=.78,e=.43){const r=i&&Number.isFinite(i.x)?i.x:o,l=i&&Number.isFinite(i.y)?i.y:t,n=i&&Number.isFinite(i.z)?i.z:e,f=Math.hypot(r,l,n);return f<1e-6?[o,t,e]:[r/f,l/f,n/f]}c(ie,"safeNormalizedVec3");function V(i){if(typeof i!="string")return a.NONE;const o=i.trim().toLowerCase();return te[o]||a.NONE}c(V,"normalizeWeatherParticleMode");function ae(i,o,t){const e=i?.x??0,r=i?.y??2,l=i?.z??0,n=o?.x??0,f=o?.y??0,y=o?.z??0,S=n-e,m=f-r,s=y-l,u=Math.hypot(S,m,s);if(!t||t.uFogEnabled?.value<.5||u<1e-5)return{groundFog:0,valleyFog:0,horizonFog:0,combinedFactor:0};const d=.5*(r+f),C=Math.max(0,d-(t.uGroundMistBaseY?.value??1.5)),U=(t.uGroundMistDensity?.value??.014)*Math.exp(-(t.uGroundMistFalloff?.value??.16)*C),F=h(1-Math.exp(-U*u),0,.88),P=(d-(t.uValleyBandCenterY?.value??12))/Math.max(.5,t.uValleyBandHalfHeight?.value??7.5),T=(t.uValleyBandDensity?.value??.0085)*Math.exp(-P*P),E=h(1-Math.exp(-T*u),0,.82),w=t.uHorizonStartM?.value??42,I=Math.max(w+1,t.uHorizonEndM?.value??280),x=h((u-w)/(I-w),0,1),R=x*x*(3-2*x),H=h(R*(1-Math.exp(-(t.uHorizonScatterDensity?.value??.0032)*u*1.45)),0,.96),L=(1-F)*(1-E)*(1-H),Y=h(1-L,0,1);return{groundFog:F,valleyFog:E,horizonFog:H,combinedFactor:Y}}c(ae,"evaluateAnalyticHeightFog");const re=`
varying vec2 vUv;
varying vec3 vWorldNormal;
varying vec3 vWorldPos;

void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,ne=`
uniform vec3 uShaftColor;
uniform float uShaftOpacity;
uniform float uTime;

varying vec2 vUv;
varying vec3 vWorldNormal;
varying vec3 vWorldPos;

void main() {
  vec3 V = normalize(cameraPosition - vWorldPos);
  // Soft volumetric grazing attenuation along cone edge (pure analytic GPU fade)
  float edgeSoft = pow(abs(dot(normalize(vWorldNormal), V)), 1.65);
  float verticalFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
  float shimmer = 0.88 + 0.12 * sin(uTime * 0.9 + vUv.x * 12.566);
  float alpha = clamp(edgeSoft * verticalFade * shimmer * uShaftOpacity, 0.0, 0.42);
  gl_FragColor = vec4(uShaftColor, alpha);
}
`,se=`
attribute vec4 aParticleSeed;

uniform float uTime;
uniform vec3 uFocusPos;
uniform vec3 uVolumeExtent;
uniform vec3 uWindVec;
uniform float uFallSpeed;
uniform float uDriftAmp;
uniform float uQuadWidth;
uniform float uQuadHeight;
uniform float uWeatherModeCode;

varying vec2 vUv;
varying float vMixFactor;
varying float vFade;

void main() {
  vUv = uv;
  vMixFactor = aParticleSeed.w;

  // Deterministic wrapping box around player focus position (zero CPU particle loops!)
  vec3 baseNorm = aParticleSeed.xyz;
  float phase = aParticleSeed.w * 6.2831853;

  vec3 rawPos = baseNorm * uVolumeExtent;
  rawPos.y -= uTime * uFallSpeed * (0.78 + 0.44 * aParticleSeed.w);
  rawPos.x += uWindVec.x * uTime * 0.85 + sin(uTime * 1.8 + phase) * uDriftAmp;
  rawPos.z += uWindVec.z * uTime * 0.85 + cos(uTime * 1.5 + phase * 1.3) * uDriftAmp;

  // Wrap smoothly into centered box around uFocusPos
  vec3 rel = mod(rawPos - uFocusPos + uVolumeExtent * 0.5, uVolumeExtent) - uVolumeExtent * 0.5;
  vec3 worldCenter = uFocusPos + rel;

  // Smooth fade near volume outer boundaries so particles never pop
  vec3 edgeDist = 1.0 - abs(rel) / max(uVolumeExtent * 0.5, vec3(0.1));
  vFade = clamp(min(edgeDist.x, min(edgeDist.y, edgeDist.z)) * 4.5, 0.0, 1.0);

  // Camera-facing billboard basis with velocity/wind slant for rain or tumble for leaves
  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);

  vec2 localPt = position.xy;
  if (uWeatherModeCode > 4.5) {
    // Autumn leaves gentle 2D tumble
    float ang = uTime * 2.4 + phase;
    float cs = cos(ang);
    float sn = sin(ang);
    localPt = vec2(localPt.x * cs - localPt.y * sn, localPt.x * sn + localPt.y * cs);
  }

  vec3 offset = camRight * (localPt.x * uQuadWidth) + camUp * (localPt.y * uQuadHeight);
  if (uWeatherModeCode > 0.5 && uWeatherModeCode < 1.5) {
    // Rain streaks lean subtly with horizontal wind
    offset += vec3(uWindVec.x, 0.0, uWindVec.z) * (localPt.y * 0.035);
  }

  vec4 worldPos = vec4(worldCenter + offset, 1.0);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`,le=`
uniform vec3 uParticleColorA;
uniform vec3 uParticleColorB;
uniform float uParticleOpacity;
uniform float uWeatherIntensity;
uniform float uWeatherModeCode;

varying vec2 vUv;
varying float vMixFactor;
varying float vFade;

void main() {
  vec2 centered = vUv * 2.0 - 1.0;
  float mask = 1.0;

  if (uWeatherModeCode > 0.5 && uWeatherModeCode < 1.5) {
    // Rain: sharp tapered vertical streak
    float rx = 1.0 - smoothstep(0.15, 0.95, abs(centered.x));
    float ry = 1.0 - smoothstep(0.35, 1.0, abs(centered.y));
    mask = rx * ry;
  } else if (uWeatherModeCode > 4.5) {
    // Autumn leaf diamond silhouette
    float d = abs(centered.x) * 0.9 + abs(centered.y) * 1.1;
    mask = 1.0 - smoothstep(0.65, 0.98, d);
  } else {
    // Snow / ember / pollen soft circular disc
    float r = length(centered);
    mask = 1.0 - smoothstep(0.30, 0.98, r);
  }

  float alpha = clamp(mask * vFade * uParticleOpacity * uWeatherIntensity, 0.0, 0.95);
  if (alpha < 0.01) discard;

  vec3 col = mix(uParticleColorA, uParticleColorB, vMixFactor);
  gl_FragColor = vec4(col, alpha);
}
`;function ue(i){return i===p.LOW?160:i===p.HIGH?900:420}c(ue,"getTierInstanceCount");function b(i){return i===p.LOW?0:i===p.HIGH?6:3}c(b,"getTierSunShaftCount");const z=class z{constructor(o={}){this.tier=N(o.tier??o.qualityTier??p.MEDIUM),this.resolvedQuality=W(this.tier),this.weatherMode=V(o.weatherMode??a.NONE),this.weatherIntensity=h(o.weatherIntensity??1,0,1),this.regionPreset=o.regionPreset&&g[o.regionPreset]?o.regionPreset:"morningstar_valley",this._rng=oe(o.seed??4207),this._registry=J(G.ATMOSPHERE_FOG),this._disposed=!1,this._elapsedSec=0,this._maxInstances=900,this._maxSunShafts=6;const t=g[this.regionPreset],[e,r,l]=ie(o.sunDir,.45,.72,.52);this.uniforms={uGroundMistColor:{value:new v(t.groundMistColor)},uGroundMistDensity:{value:t.groundMistDensity},uGroundMistBaseY:{value:t.groundMistBaseY},uGroundMistFalloff:{value:t.groundMistFalloff},uValleyBandColor:{value:new v(t.valleyBandColor)},uValleyBandDensity:{value:t.valleyBandDensity},uValleyBandCenterY:{value:t.valleyBandCenterY},uValleyBandHalfHeight:{value:t.valleyBandHalfHeight},uHorizonScatterColor:{value:new v(t.horizonScatterColor)},uHorizonScatterDensity:{value:t.horizonScatterDensity},uHorizonStartM:{value:t.horizonStartM},uHorizonEndM:{value:t.horizonEndM},uSunScatterColor:{value:new v(t.sunScatterColor)},uSunScatterPower:{value:t.sunScatterPower},uSunDir:{value:new M(e,r,l)},uWindVec:{value:new M(.4,0,.25)},uTime:{value:0},uFogEnabled:{value:o.fogEnabled===!1?0:1},uQualityLevel:{value:this.resolvedQuality.level}},this.root=new D,this.root.name="RouteC_HeightFogAndAtmosphere",this._buildSunShaftRig(),this._buildWeatherField(),this.setQualityTier(this.tier),this.setWeatherMode(this.weatherMode,this.weatherIntensity),ee(this.root,G.ATMOSPHERE_FOG,{metadata:{tier:this.tier,regionPreset:this.regionPreset,weatherMode:this.weatherMode}}),this.root.dispose=()=>this.dispose(),o.parentScene&&typeof o.parentScene.add=="function"&&o.parentScene.add(this.root)}_buildSunShaftRig(){this.sunShaftGroup=new D,this.sunShaftGroup.name="SunShaftRig",this._frameState={time:0,shaftOpacity:0,activeWeatherInstances:0},this._shaftUniforms={uShaftColor:{value:new v(16771261)},uShaftOpacity:{value:.16},uTime:{value:0}};const o=this._registry.trackGeometry(new q(3.2,22,10,1,!0)),t=this._registry.trackMaterial(new B({name:"RouteC_SunShaftMaterial",uniforms:this._shaftUniforms,vertexShader:re,fragmentShader:ne,transparent:!0,depthWrite:!1,blending:Q,side:A}));this.sunShaftMaterial=t,this.sunShaftMeshes=[];for(let e=0;e<this._maxSunShafts;e+=1){const r=new k(o,t);r.name=`SunShaft_${e}`;const l=e/this._maxSunShafts*Math.PI*2,n=12+e%3*7.5;r.position.set(Math.cos(l)*n,12,Math.sin(l)*n),r.userData.baseOffset={x:Math.cos(l)*n,y:12,z:Math.sin(l)*n},this.sunShaftGroup.add(r),this.sunShaftMeshes.push(r)}this.root.add(this.sunShaftGroup)}_buildWeatherField(){const o=this._registry.trackGeometry(new X(1,1)),t=new Float32Array(this._maxInstances*4);for(let n=0;n<this._maxInstances;n+=1)t[n*4]=this._rng(),t[n*4+1]=this._rng(),t[n*4+2]=this._rng(),t[n*4+3]=this._rng();o.setAttribute("aParticleSeed",new K(t,4));const e=O[this.weatherMode];this._weatherUniforms={uTime:{value:0},uFocusPos:{value:new M(0,2,0)},uVolumeExtent:{value:new M(34,22,34)},uWindVec:{value:new M(.4,0,.25)},uFallSpeed:{value:e.fallSpeed},uDriftAmp:{value:e.driftAmp},uQuadWidth:{value:e.quadWidth},uQuadHeight:{value:e.quadHeight},uWeatherModeCode:{value:e.code},uParticleColorA:{value:new v(e.colorA)},uParticleColorB:{value:new v(e.colorB)},uParticleOpacity:{value:e.opacity},uWeatherIntensity:{value:this.weatherIntensity}};const r=this._registry.trackMaterial(new B({name:"RouteC_GPUWeatherField",uniforms:this._weatherUniforms,vertexShader:se,fragmentShader:le,transparent:!0,depthWrite:!1,side:A}));this.weatherMaterial=r,this.weatherFieldMesh=new Z(o,r,this._maxInstances),this.weatherFieldMesh.name="GPUWeatherParticleField",this.weatherFieldMesh.frustumCulled=!1;const l=new $;for(let n=0;n<this._maxInstances;n+=1)this.weatherFieldMesh.setMatrixAt(n,l);this.weatherFieldMesh.instanceMatrix.needsUpdate=!0,this.root.add(this.weatherFieldMesh)}setQualityTier(o){if(this._disposed)return this;this.tier=N(o),this.resolvedQuality=W(this.tier),this.uniforms.uQualityLevel.value=this.resolvedQuality.level;const t=b(this.tier);this.sunShaftGroup.visible=t>0;for(let r=0;r<this.sunShaftMeshes.length;r+=1)this.sunShaftMeshes[r].visible=r<t;const e=ue(this.tier);return this.weatherFieldMesh.count=e,this.root.userData?.renderDomainMeta&&(this.root.userData.renderDomainMeta.tier=this.tier),this}setWeatherMode(o,t=1){if(this._disposed)return this;this.weatherMode=V(o),this.weatherIntensity=h(Number.isFinite(t)?t:1,0,1);const e=O[this.weatherMode];return this._weatherUniforms.uWeatherModeCode.value=e.code,this._weatherUniforms.uFallSpeed.value=e.fallSpeed,this._weatherUniforms.uDriftAmp.value=e.driftAmp,this._weatherUniforms.uQuadWidth.value=e.quadWidth,this._weatherUniforms.uQuadHeight.value=e.quadHeight,this._weatherUniforms.uParticleColorA.value.setHex(e.colorA),this._weatherUniforms.uParticleColorB.value.setHex(e.colorB),this._weatherUniforms.uParticleOpacity.value=e.opacity,this._weatherUniforms.uWeatherIntensity.value=this.weatherIntensity,this.weatherFieldMesh.visible=this.weatherMode!==a.NONE&&this.weatherIntensity>.01,this}setRegionFogPreset(o){if(this._disposed)return this;const t=o&&g[o]?o:"morningstar_valley";this.regionPreset=t;const e=g[t];return this.uniforms.uGroundMistColor.value.setHex(e.groundMistColor),this.uniforms.uGroundMistDensity.value=e.groundMistDensity,this.uniforms.uGroundMistBaseY.value=e.groundMistBaseY,this.uniforms.uGroundMistFalloff.value=e.groundMistFalloff,this.uniforms.uValleyBandColor.value.setHex(e.valleyBandColor),this.uniforms.uValleyBandDensity.value=e.valleyBandDensity,this.uniforms.uValleyBandCenterY.value=e.valleyBandCenterY,this.uniforms.uValleyBandHalfHeight.value=e.valleyBandHalfHeight,this.uniforms.uHorizonScatterColor.value.setHex(e.horizonScatterColor),this.uniforms.uHorizonScatterDensity.value=e.horizonScatterDensity,this.uniforms.uHorizonStartM.value=e.horizonStartM,this.uniforms.uHorizonEndM.value=e.horizonEndM,this.uniforms.uSunScatterColor.value.setHex(e.sunScatterColor),this.uniforms.uSunScatterPower.value=e.sunScatterPower,this}getFogUniforms(){return this.uniforms}evaluateHeightFogFactor(o,t){return ae(o,t,this.uniforms)}update(o=0,t=void 0,e={}){if(this._disposed)return null;const r=Number.isFinite(o)&&o>=0?Math.min(o,.25):0;if(this._elapsedSec=Number.isFinite(t)?t:this._elapsedSec+r,this.uniforms.uTime.value=this._elapsedSec,this._shaftUniforms.uTime.value=this._elapsedSec,this._weatherUniforms.uTime.value=this._elapsedSec,e.focusPos&&typeof e.focusPos=="object"){const s=Number.isFinite(e.focusPos.x)?e.focusPos.x:0,u=Number.isFinite(e.focusPos.y)?e.focusPos.y:2,d=Number.isFinite(e.focusPos.z)?e.focusPos.z:0;this._weatherUniforms.uFocusPos.value.set(s,u,d),this.sunShaftGroup.position.set(s,u,d)}if(e.windVec&&typeof e.windVec=="object"){const s=h(Number.isFinite(e.windVec.x)?e.windVec.x:0,-30,30),u=h(Number.isFinite(e.windVec.y)?e.windVec.y:0,-15,15),d=h(Number.isFinite(e.windVec.z)?e.windVec.z:0,-30,30);this.uniforms.uWindVec.value.set(s,u,d),this._weatherUniforms.uWindVec.value.set(s,u,d)}if(e.sunDir&&typeof e.sunDir=="object"){const s=this.uniforms.uSunDir.value.copy(e.sunDir);(!(s.lengthSq()>1e-12)||!Number.isFinite(s.lengthSq()))&&s.set(.45,.72,.52),s.normalize()}if(e.sunColor!==void 0&&this._shaftUniforms.uShaftColor.value.set(e.sunColor),Number.isFinite(e.weatherIntensity)&&(this.weatherIntensity=h(e.weatherIntensity,0,1),this._weatherUniforms.uWeatherIntensity.value=this.weatherIntensity,this.weatherFieldMesh.visible=this.weatherMode!==a.NONE&&this.weatherIntensity>.01),Number.isFinite(e.fogDensityScale)){const s=h(e.fogDensityScale,0,3),u=g[this.regionPreset];this.uniforms.uGroundMistDensity.value=u.groundMistDensity*s,this.uniforms.uValleyBandDensity.value=u.valleyBandDensity*s,this.uniforms.uHorizonScatterDensity.value=u.horizonScatterDensity*s}const l=this.uniforms.uSunDir.value,n=h(Number.isFinite(e.cloudCover)?e.cloudCover:.25,0,1),f=h((l.y-.06)/.42,0,1),y=b(this.tier),S=y>0?h(f*(1-n*.75)*.22,0,.24):0;if(this._shaftUniforms.uShaftOpacity.value=S,this.sunShaftGroup.visible=y>0&&S>.005,this.sunShaftGroup.visible){const s=h(-l.z*.65,-.75,.75),u=h(l.x*.65,-.75,.75);for(let d=0;d<y;d+=1)this.sunShaftMeshes[d].rotation.set(s,0,u)}const m=this._frameState;return m.time=this._elapsedSec,m.shaftOpacity=S,m.activeWeatherInstances=this.weatherFieldMesh.visible?this.weatherFieldMesh.count:0,m}getState(){return{tier:this.tier,weatherMode:this.weatherMode,weatherIntensity:this.weatherIntensity,regionPreset:this.regionPreset,activeWeatherInstances:this.weatherFieldMesh.visible?this.weatherFieldMesh.count:0,activeSunShafts:this.sunShaftGroup.visible?b(this.tier):0,disposed:this._disposed}}dispose(){this._disposed||(this._disposed=!0,this.root.parent&&this.root.parent.remove(this.root),this._registry.dispose(),this.root.userData?.hybridDisposal&&(this.root.userData.hybridDisposal.disposed=!0))}};c(z,"HeightFogAtmosphereController");let _=z;function me(i={}){return new _(i)}c(me,"createHeightFogAtmosphereController");export{ve as H,g as R,a as W,_ as a,me as c};
