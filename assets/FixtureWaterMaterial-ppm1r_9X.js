var fe=Object.defineProperty;var u=(e,t)=>fe(e,"name",{value:t,configurable:!0});import{V as B,q as F,z as ue,i as de}from"./vendor-three-DKV4GH_6.js";import{n as me,S as C,D as ve,r as pe,g as he,p as ge,d as _e}from"./ShaderQuality-BBMwpVUK.js";const J=new Set(["__proto__","constructor","prototype"]),ye=new Set(["frame","sample","tier","sunDirection"]),Se=new Set(["worldId","authority","tick","gameSec","simMs","round","paused","phase","hour"]),Ae=new Set(["ambientC","rain01","shelter01","wind","heatC"]),Fe=new Set(["tick","seconds","tier","sunDirection","ambientC","rain01","shelter01","wind","heatC"]),we=new Set(["x","z"]),Re=new Set(["x","y","z"]),Ee=new Set(["solo","host","guest"]),xe=new Set(["LOW","MEDIUM","HIGH","STANDARD","BALANCED"]),Ce=1e-4,o=u(e=>Object.freeze({ok:!1,reason:e}),"fail"),T=u((e,t)=>Object.prototype.hasOwnProperty.call(e,t),"hasOwn"),h=u(e=>typeof e=="number"&&Number.isFinite(e),"isFiniteNumber"),$=u(e=>h(e)&&Number.isFinite(Math.fround(e)),"isFloat32Finite"),U=u(e=>typeof e=="number"&&Number.isSafeInteger(e)&&e>=0,"isNonNegativeSafeInt"),H=u(e=>typeof e=="string"&&e.length>0&&e===e.trim(),"isTrimmedNonEmptyString"),S=u(e=>Object.is(e,-0),"isNegZero"),m=u(e=>e===0?0:e,"cleanZero");function ee(e){if(e===null||typeof e!="object"||Array.isArray(e))return!1;const t=Object.getPrototypeOf(e);return t===Object.prototype||t===null}u(ee,"isPlainRecord");function M(e,t,n){if(!ee(e))return o(n);const r=Reflect.ownKeys(e);for(let i=0;i<r.length;i+=1){const a=r[i];if(typeof a!="string")return o(n);if(J.has(a))return o("dangerous_property");if(!t.has(a))return o("unknown_field");const l=Object.getOwnPropertyDescriptor(e,a);if(!l||!l.enumerable||!T(l,"value"))return o(n)}return r.length!==t.size?o(n):e}u(M,"readExactFields");function te(e){const t=M(e,Re,"invalid_sun_direction");if(t.ok===!1)return o("invalid_sun_direction");const{x:n,y:r,z:i}=t;if(!h(n)||!h(r)||!h(i))return o("invalid_sun_direction");const a=Math.hypot(n,r,i);return!Number.isFinite(a)||Math.abs(a-1)>Ce?o("invalid_sun_direction"):t}u(te,"validateUnitVec3");function ne(e,t){const n=M(e,we,t);return n.ok===!1||!h(n.x)||!h(n.z)?o(t):n}u(ne,"validateWind2");function Te(e){const t=M(e,Se,"invalid_frame");if(t.ok===!1)return o("invalid_frame");const{worldId:n,authority:r,tick:i,gameSec:a,simMs:l,round:c,paused:f,phase:g,hour:v}=t;if(!H(n)||typeof r!="string"||!Ee.has(r)||!U(i)||!h(a)||a<0||!h(l)||l<0||!(c===null||U(c))||typeof f!="boolean"||!H(g)||!h(v)||v<0||v>=24)return o("invalid_frame");const p=l/1e3;return $(p)?{tick:i,seconds:p}:o("invalid_frame")}u(Te,"parseReadFrame");function Oe(e){const t=M(e,Ae,"invalid_sample");if(t.ok===!1)return o("invalid_sample");const{ambientC:n,rain01:r,shelter01:i,wind:a,heatC:l}=t;if(!h(n)||!h(r)||r<0||r>1||!h(i)||i<0||i>1||!h(l))return o("invalid_sample");const c=ne(a,"invalid_sample");return c.ok===!1?c:{ambientC:n,rain01:r,shelter01:i,wind:c,heatC:l}}u(Oe,"parseSample");function De(e){return!H(e)||!xe.has(e.toUpperCase())?o("invalid_tier"):me(e)}u(De,"parseTier");function Ye(e){if(!ee(e))return o("invalid_input");const t=Reflect.ownKeys(e);for(let l=0;l<t.length;l+=1){const c=t[l];if(typeof c!="string")return o("invalid_input");if(J.has(c))return o("dangerous_property");if(!ye.has(c))return o("unknown_field");const f=Object.getOwnPropertyDescriptor(e,c);if(!f||!f.enumerable||!T(f,"value"))return o("invalid_input")}const n=T(e,"frame")?Te(e.frame):o("invalid_frame");if(n.ok===!1)return n;const r=T(e,"sample")?Oe(e.sample):o("invalid_sample");if(r.ok===!1)return r;const i=T(e,"tier")?De(e.tier):o("invalid_tier");if(i.ok===!1)return i;const a=T(e,"sunDirection")?te(e.sunDirection):o("invalid_sun_direction");return a.ok===!1?a:Object.freeze({tick:m(n.tick),seconds:m(n.seconds),tier:i,sunDirection:Object.freeze({x:m(a.x),y:m(a.y),z:m(a.z)}),ambientC:m(r.ambientC),rain01:m(r.rain01),shelter01:m(r.shelter01),wind:Object.freeze({x:m(r.wind.x),z:m(r.wind.z)}),heatC:m(r.heatC)})}u(Ye,"surfaceFrame");function Pe(e){if(e==null)return o("missing_frame");const t=M(e,Fe,"invalid_surface_frame");if(t.ok===!1)return t.reason==="dangerous_property"?t:o("invalid_surface_frame");const{tick:n,seconds:r,tier:i,sunDirection:a,ambientC:l,rain01:c,shelter01:f,wind:g,heatC:v}=t;if(!U(n)||!$(r)||r<0||typeof i!="string"||!T(C,i)||!h(l)||!h(c)||c<0||c>1||!h(f)||f<0||f>1||!h(v))return o("invalid_surface_frame");const p=te(a);if(p.ok===!1)return o("invalid_sun_direction");const _=ne(g,"invalid_surface_frame");return _.ok===!1?_:Object.isFrozen(t)&&Object.isFrozen(p)&&Object.isFrozen(_)&&!S(n)&&!S(r)&&!S(p.x)&&!S(p.y)&&!S(p.z)&&!S(l)&&!S(c)&&!S(f)&&!S(_.x)&&!S(_.z)&&!S(v)?t:Object.freeze({tick:m(n),seconds:m(r),tier:i,sunDirection:Object.freeze({x:m(p.x),y:m(p.y),z:m(p.z)}),ambientC:m(l),rain01:m(c),shelter01:m(f),wind:Object.freeze({x:m(_.x),z:m(_.z)}),heatC:m(v)})}u(Pe,"readSurfaceFrame");function be(e,t){return e===t?!0:!e||!t?!1:e.tick===t.tick&&e.seconds===t.seconds&&e.tier===t.tier&&e.sunDirection.x===t.sunDirection.x&&e.sunDirection.y===t.sunDirection.y&&e.sunDirection.z===t.sunDirection.z&&e.ambientC===t.ambientC&&e.rain01===t.rain01&&e.shelter01===t.shelter01&&e.wind.x===t.wind.x&&e.wind.z===t.wind.z&&e.heatC===t.heatC}u(be,"sameSurfaceFrame");const Me=Object.freeze({ok:!1,reason:"disposed"}),Le=Object.freeze({ok:!0,applied:!0}),Ie=Object.freeze({ok:!0,applied:!1}),ke=Object.freeze([]),Ne=Object.freeze([Object.freeze({id:"no_standard_derivatives",target:"FixtureWaterMaterial",reason:"downgraded_to_low_tier"})]),q={pool:[32,5.4],jet:[24,10],pour:[15,12],cascade:[19,8]},ze=`
  #include <clipping_planes_pars_vertex>
  uniform float uTime;
  uniform vec3 uFocus;
  attribute vec4 aFlow;
  varying vec4 vFlow;
  varying vec2 vUv;
  varying vec3 vPosition, vNormal;
  varying float vTime, vFade, vHeight, vNormalScale;

  // Local metres throughout. Keep a common cadence across all the seams
  // of one fixture, independent of the number and order of the fragments.
  void main() {
    float rangeM = distance(modelMatrix[3].xyz, uFocus);
    float t = rangeM < 35.0 ? uTime : (rangeM < 95.0 ? floor(uTime * 12.0) / 12.0 : 0.0);
    vTime = t;
    vFade = clamp((FOAM_RANGE - rangeM) / (FOAM_RANGE * 0.35), 0.0, 1.0);
    vFlow = aFlow;
    vUv = uv;
    float limit = aFlow.z * smoothstep(0.0, EDGE_M, aFlow.y);
    #ifdef FIXTURE_POOL
      float wave = sin(dot(position.xz, vec2(5.3, 3.7)) - 2.1 * t);
      #ifdef WATER_DYNAMIC_RIPPLES
        float d = min(aFlow.w, 1.2);
        float response = smoothstep(0.0, 0.045, d) * (1.0 - smoothstep(0.1, 1.2, d));
        wave = mix(wave, sin(d * PATH_PHASE - t * PATH_RATE), 0.75 * response);
      #endif
    #else
      float s = aFlow.x;
      limit *= smoothstep(0.0, 0.1, s) * (1.0 - smoothstep(0.9, 1.0, s));
      float wave = sin(s * PATH_PHASE - t * PATH_RATE);
    #endif
    float offsetM = limit * wave;
    vec3 n = normalize(normal);
    vec3 local = position + n * offsetM;
    vec4 mvPosition = modelViewMatrix * vec4(local, 1.0);
    vPosition = mvPosition.xyz;
    // Inverse transpose takes the local normal to view space. Its reciprocal
    // length converts a normal height to metres perpendicular to that plane.
    vec3 transformedNormal = normalMatrix * n;
    vNormalScale = 1.0 / max(length(transformedNormal), 1e-7);
    vNormal = transformedNormal * vNormalScale;
    #ifdef WATER_CAPILLARY_NORMALS
      vHeight = offsetM * vNormalScale;
    #else
      vHeight = wave;
    #endif
    gl_Position = projectionMatrix * mvPosition;
    #include <clipping_planes_vertex>
  }
`,Z=`
  #include <clipping_planes_pars_fragment>
  uniform vec3 uWaterColor, uSkyColor, uFoamColor, uSunColor, uSunDir, uFogColor;
  uniform float uThicknessM, uOpacity, uFogDensity;
  #ifdef WATER_CAPILLARY_NORMALS
    #ifdef FIXTURE_POOL
      uniform float uRain01, uRainRippleScale, uQualityLevel;
    #endif
  #endif
  varying vec4 vFlow;
  varying vec2 vUv;
  varying vec3 vPosition, vNormal;
  varying float vTime, vFade, vHeight, vNormalScale;

  #ifdef WATER_CAPILLARY_NORMALS
    // Surface gradient in view space, also valid for vertical sheets and
    // curved streams without requiring a UV tangent frame at the apex.
    vec3 perturb(vec3 n, float height) {
      vec3 dx = dFdx(vPosition), dy = dFdy(vPosition);
      vec3 r1 = cross(dy, n), r2 = cross(n, dx);
      float det = dot(dx, r1);
      vec3 gradient = dFdx(height) * r1 + dFdy(height) * r2;
      return normalize(n - sign(det) * gradient / max(abs(det), 1e-10));
    }
  #endif

  #ifdef FIXTURE_SPRAY
    // One ballistic bead per lane in the splash sheath. Bounded to the
    // bottom of the stream, with no particle allocations or extra pass.
    float droplets(vec2 point, float t) {
      float lane = floor(point.x);
      float age = fract(t * 2.6 + lane * 0.618034);
      float arc = 4.0 * age * (1.0 - age);
      vec2 centre = vec2(0.5 + 0.28 * sin(3.7 * lane) * age, 0.78 * arc);
      vec2 delta = (vec2(fract(point.x), point.y) - centre) * vec2(1.0, 2.0);
      float radius = 0.16 * arc;
      float aa = clamp(fwidth(length(delta)), 0.01, 0.18);
      return arc * (1.0 - smoothstep(radius - aa, radius + aa, length(delta)));
    }
  #endif

  void main() {
    vec4 diffuseColor = vec4(1.0);
    #include <clipping_planes_fragment>
    vec3 n = normalize(vNormal);
    float foam = 0.0;
    float sheen = 0.0;
    #ifdef WATER_CAPILLARY_NORMALS
      float edge = smoothstep(0.0, EDGE_M, vFlow.y);
      #ifdef FIXTURE_POOL
        float d = min(vFlow.w, 1.2);
        float crest = sin(d * PATH_PHASE - vTime * PATH_RATE);
        float ripple = crest * (1.0 - smoothstep(0.04, 0.7, d));
        // Narrow travelling rings separate the impact from the still rim.
        sheen = pow(max(0.0, crest), 5.0) * (1.0 - smoothstep(0.04, 0.62, d)) * edge;
        float detail = 0.0015 * ripple + 0.0007 * sin(dot(vUv, vec2(31.0, -19.0)) - 4.0 * vTime);
        foam = (1.0 - smoothstep(0.015, 0.14, d)) * (0.72 + 0.28 * crest);
        float rainAmt = clamp(uRain01, 0.0, 1.0) * step(0.5, uRainRippleScale) * step(0.5, uQualityLevel);
        if (rainAmt > 0.001) {
          vec2 rp = vUv * 4.5;
          vec2 ri = floor(rp);
          vec2 rf = fract(rp) - 0.5;
          float rh = fract(sin(dot(ri, vec2(127.1, 311.7))) * 43758.5453);
          float age = fract(vTime * 0.85 + rh);
          vec2 jitter = (vec2(fract(rh * 17.3), fract(rh * 41.9)) - 0.5) * 0.36;
          float rad = length(rf - jitter);
          float front = age * 0.42;
          float ring = smoothstep(0.08, 0.0, abs(rad - front)) * (1.0 - age) * rainAmt;
          detail += 0.0012 * ring * sin((rad - front) * 52.0);
          foam += ring * 0.16;
          sheen = max(sheen, ring * 0.35 * edge);
        }
      #else
        float phase = vFlow.x * PATH_PHASE - vTime * PATH_RATE;
        float strand = sin(phase * 2.0 + 1.3 * sin(vUv.x * 31.41593));
        float filament = sin(vUv.x * 62.83185 + 0.9 * strand + 0.4 * sin(phase));
        sheen = pow(max(0.0, filament), 4.0) * (0.6 + 0.4 * strand) * edge;
        float detail = strand * 0.0012 + filament * 0.00045;
        foam = smoothstep(0.81, 1.0, vFlow.x) * (0.58 + 0.24 * strand);
        #ifdef FIXTURE_SPRAY
          foam += droplets(vec2(clamp(vUv.x, 0.0, 1.0) * SPRAY_LANES, (1.0 - vFlow.x) * 5.0), vTime);
        #endif
      #endif
      foam *= vFade * edge;
      n = perturb(n, vHeight + detail * vNormalScale * edge * vFade);
      float thickness = uThicknessM * vNormalScale * mix(0.18, 1.0, edge);
    #endif
    if (!gl_FrontFacing) n = -n;
    vec3 eye = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(-vPosition);
    float facing = clamp(abs(dot(n, eye)), 0.0, 1.0);
    float fresnel = MAX_FRESNEL * pow(1.0 - facing, FRESNEL_POWER);
    vec3 light = normalize(mat3(viewMatrix) * uSunDir);
    float glint = pow(max(dot(reflect(-light, n), eye), 0.0), 48.0);
    vec3 water = uWaterColor;
    float opacity = uOpacity;
    #ifdef WATER_CAPILLARY_NORMALS
      float opticalPath = thickness / max(0.22, facing);
      vec3 transmission = exp(-vec3(1.42, 0.54, 0.33) * opticalPath);
      water *= transmission;
      opacity *= 1.0 - 0.55 * exp(-7.0 * opticalPath);
    #else
      // A pinned curtain can fill exactly the same pixels from straight on.
      // Reuse its travelling vertex phase even without fragment derivatives.
      water *= 1.0 + 0.08 * vHeight;
    #endif
    water = mix(water, uSkyColor, 0.12 + 0.88 * fresnel) + uSunColor * (0.24 * glint);
    water += uSkyColor * (0.19 * sheen * vFade);
    foam = min(foam, MAX_FOAM);
    water = mix(water, min(uFoamColor, vec3(FOAM_CEILING)), foam);
    diffuseColor.rgb = clamp(water, vec3(0.0), vec3(HDR_CEILING));
    if (uFogDensity > 0.0) {
      float camDist = length(vPosition);
      float fogF = 1.0 - exp(-uFogDensity * uFogDensity * camDist * camDist);
      diffuseColor.rgb = mix(diffuseColor.rgb, uFogColor, clamp(fogF, 0.0, 1.0));
    }
    diffuseColor.a *= min(MAX_OPACITY, opacity + 0.28 * fresnel + 0.3 * foam);
    gl_FragColor = diffuseColor;
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;function je(e,t,n,r,i){const a=u((l,c,f)=>{const g=Math.min(1,Math.max(0,(f-l)/(c-l)));return g*g*(3-2*g)},"smooth");return([l,,c],[f,g,v,p],_,P=0)=>{const s=P<35?_:P<95?Math.floor(_*12)/12:0,D=v*a(0,n,g);if(!D||!e&&(f===0||f===1))return 0;if(!e)return D*a(0,.1,f)*(1-a(.9,1,f))*Math.sin(f*r-s*i);const b=Math.sin(l*5.3+c*3.7-2.1*s),k=t?.75*a(0,.045,p)*(1-a(.1,1.2,p)):0;return D*(b+k*(Math.sin(Math.min(p,1.2)*r-s*i)-b))}}u(je,"sampler");const O=u(e=>Number.isFinite(e)&&Number.isFinite(Math.fround(e)),"finite");function z(e){return!!(e&&typeof e=="object"&&O(e.r)&&O(e.g)&&O(e.b))}u(z,"isColorLike");function j(e,t){return e.r===t.r&&e.g===t.g&&e.b===t.b}u(j,"sameColor");function Ge({role:e,tier:t=ve,uniforms:n={},capabilities:r=null}){if(typeof e!="string"||!Object.hasOwn(q,e)||typeof t!="string"||!Object.hasOwn(C,t))throw new TypeError("Invalid fixture role or tier");if(!n||typeof n!="object"||Array.isArray(n))throw new TypeError("Invalid uniforms");if(r!==null&&(typeof r!="object"||Array.isArray(r)))throw new TypeError("Invalid fixture capabilities");const i=r?.standardDerivatives!==!1,a=i?t:C.LOW,l=pe(a),{water:c,effects:{waterfall:f}}=l,g=c.specularClamp,v=e==="pool",p=v?.065:.012,[_,P]=q[e],s={uTime:{value:0},uFocus:{value:new B},uWaterColor:n.uWaterShallowColor??n.uShallowColor??{value:new F(4364971)},uFoamColor:n.uWaterFoamColor??{value:new F(14676728)},uSkyColor:{value:new F(10144488)},uSunColor:{value:new F(16773852)},uFogColor:{value:new F(7576514)},uSunDir:{value:new B(.54,.64,.55)},uOpacity:{value:.84},uThicknessM:{value:v?.19:.04},uFogDensity:{value:0},uRain01:{value:0},uQualityLevel:{value:l.level}};for(const A of Object.keys(s)){Object.hasOwn(n,A)&&(s[A]=n[A]);const d=s[A]?.value;if(!(A.endsWith("Color")?d?.isColor&&[d.r,d.g,d.b].every(O):A==="uSunDir"||A==="uFocus"?d?.isVector3&&[d.x,d.y,d.z].every(O):O(d)))throw new TypeError("Invalid fixture uniform "+A)}if(s.uSunDir.value.lengthSq()===0||s.uThicknessM.value<=0||s.uOpacity.value<0||s.uOpacity.value>1||s.uFogDensity.value<0||s.uRain01.value<0||s.uRain01.value>1||s.uQualityLevel.value<0||s.uQualityLevel.value>2)throw new RangeError("Invalid fixture optics");const D=v&&a!==C.LOW;s.uRainRippleScale={value:D?1:0};const b=he(a,l.features,{FIXTURE_POOL:v,WATER_DYNAMIC_RIPPLES:v&&c.enableDynamicRipples,WATER_CAPILLARY_NORMALS:c.enableCapillaryNormals,FIXTURE_SPRAY:!v&&f.enableSplashSheath,SPRAY_LANES:!v&&f.enableSplashSheath&&c.maxDynamicRipples.toFixed(1),EDGE_M:p,PATH_PHASE:_.toFixed(1),PATH_RATE:P.toFixed(1),FOAM_RANGE:f.maxRangeM.toFixed(1),MAX_OPACITY:f.maxOpacity,MAX_FRESNEL:g.maxFresnel,FRESNEL_POWER:g.fresnelPower,HDR_CEILING:g.maxCombinedHdr,MAX_FOAM:Math.min(g.maxFoamMix,f.maxFoamMix),FOAM_CEILING:Math.min(g.maxFoamLuminance,f.maxFoamLuminance)}),k=i?Z:ge(Z,{...b,FIXTURE_POOL:v?1:!1,FIXTURE_SPRAY:!1,WATER_CAPILLARY_NORMALS:!1,WATER_DYNAMIC_RIPPLES:!1}),w=new ue({name:"fixture_water_"+e,vertexShader:ze,fragmentShader:k,defines:b,uniforms:s,side:de,clipping:!0,transparent:!0,depthWrite:!1,forceSinglePass:!0}),re=i?ke:Ne;w.userData={shaderQualityTier:a,requestedShaderQualityTier:t,shaderFeatureMask:l.featureMask,shaderRole:e,standardDerivatives:i,capabilityGaps:re,surfaceFrame:null},w.sampleDisplacement=je(v,c.enableDynamicRipples,p,_,P);let W=!1,L=null,Y=!1,G=0,X=a;const Q=new F,V=new F,K=new F,ae=s.uSunColor.value.clone(),ie=s.uSkyColor.value.clone(),oe=s.uFogColor.value.clone();return w.addEventListener("dispose",()=>{W=!0,L=null,w.userData.surfaceFrame=null}),w.applySurfaceFrame=(A,d=null)=>{if(W)return Me;const y=Pe(A);if(y.ok===!1)return y;const se=d?.effectiveTier&&Object.hasOwn(C,d.effectiveTier)?d.effectiveTier:y.tier,I=i?se:C.LOW,R=z(d?.sunColor)?d.sunColor:ae,E=z(d?.skyColor)?d.skyColor:ie,x=z(d?.fogColor)?d.fogColor:oe,N=O(d?.fogDensity)&&d.fogDensity>=0?d.fogDensity:0,le=Y&&X===I&&G===N&&j(Q,R)&&j(V,E)&&j(K,x);if(L!==null&&be(L,y)&&le)return Ie;const ce=_e[I].level;return s.uTime.value=y.seconds,s.uSunDir.value.set(y.sunDirection.x,y.sunDirection.y,y.sunDirection.z).normalize(),s.uRain01.value=y.rain01,s.uQualityLevel.value=ce,s.uRainRippleScale.value=D&&I!==C.LOW?1:0,s.uSunColor.value.setRGB(R.r,R.g,R.b),s.uSkyColor.value.setRGB(E.r,E.g,E.b),s.uFogColor.value.setRGB(x.r,x.g,x.b),s.uFogDensity.value=N,Q.setRGB(R.r,R.g,R.b),V.setRGB(E.r,E.g,E.b),K.setRGB(x.r,x.g,x.b),G=N,X=I,Y=!0,L=y,w.userData.surfaceFrame=y,Le},w}u(Ge,"fixtureWaterMaterial");export{Ye as a,Ge as f,Pe as r,be as s};
