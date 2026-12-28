var G=Object.defineProperty;var u=(t,e)=>G(t,"name",{value:e,configurable:!0});import{o as D,B as H,F as B,a7 as R,i as V,e as N}from"./vendor-three-DpCdWH8B.js";import{g as L,D as q}from"./ShaderQuality-CWtXtM9m.js";import{M as Q}from"./MaterialChannels-DZzmV5m9.js";const U=Object.freeze(["opaque_voxel","metallic_forged","iridescent_scale","emissive_rune","translucent_gel","translucent_crystal","glass_window","cloth_wind","water_surface"]),j=Object.freeze({ok:!1,reason:"disposed"}),S=Object.freeze([]),M=L(q,0,"special_cloth_wind");function I(t){if(!t||typeof t!="object")return t;Object.freeze(t);for(const e of Object.values(t))e&&typeof e=="object"&&!Object.isFrozen(e)&&I(e);return t}u(I,"deepFreeze");const h=I({opaque_voxel:{channel:"opaque_voxel",opticalModel:"matte_pbr",transparent:!1,renderOrder:0,depthWrite:!0,castShadow:!0,side:"front",forceSinglePass:!0,sharedExposurePolicy:!0,allowRawVoxel:!0,requiresAnchor:!1,anchorAttribute:null,requiredAttributes:{position:3,normal:3},synthesizedAttributes:[],missingAttributeFallback:"opaque_voxel",preserveTransparentOnDegrade:!1,tiers:{LOW:{mode:"static",motion:!1,wetness:!1,secondaryEffect:!1},MEDIUM:{mode:"static",motion:!1,wetness:!1,secondaryEffect:!1},HIGH:{mode:"static",motion:!1,wetness:!1,secondaryEffect:!1}}},metallic_forged:{channel:"metallic_forged",opticalModel:"metallic_pbr",transparent:!1,renderOrder:0,depthWrite:!0,castShadow:!0,side:"front",forceSinglePass:!0,sharedExposurePolicy:!0,allowRawVoxel:!0,requiresAnchor:!1,anchorAttribute:null,requiredAttributes:{position:3,normal:3},synthesizedAttributes:[],missingAttributeFallback:"opaque_voxel",preserveTransparentOnDegrade:!1,tiers:{LOW:{mode:"static",motion:!1,wetness:!1,secondaryEffect:!1},MEDIUM:{mode:"static",motion:!1,wetness:!1,secondaryEffect:!0},HIGH:{mode:"static",motion:!1,wetness:!1,secondaryEffect:!0}}},iridescent_scale:{channel:"iridescent_scale",opticalModel:"iridescent_film",transparent:!1,renderOrder:0,depthWrite:!0,castShadow:!0,side:"front",forceSinglePass:!0,sharedExposurePolicy:!0,allowRawVoxel:!0,requiresAnchor:!1,anchorAttribute:null,requiredAttributes:{position:3,normal:3},synthesizedAttributes:[],missingAttributeFallback:"opaque_voxel",preserveTransparentOnDegrade:!1,tiers:{LOW:{mode:"reduced_rim",motion:!1,wetness:!1,secondaryEffect:!1},MEDIUM:{mode:"film_rim",motion:!1,wetness:!1,secondaryEffect:!0},HIGH:{mode:"film_rim",motion:!1,wetness:!1,secondaryEffect:!0}}},emissive_rune:{channel:"emissive_rune",opticalModel:"emissive_pulse",transparent:!1,renderOrder:0,depthWrite:!0,castShadow:!0,side:"front",forceSinglePass:!0,sharedExposurePolicy:!0,allowRawVoxel:!0,requiresAnchor:!1,anchorAttribute:null,requiredAttributes:{position:3,normal:3},synthesizedAttributes:[],missingAttributeFallback:"opaque_voxel",preserveTransparentOnDegrade:!1,tiers:{LOW:{mode:"steady_emissive",motion:!1,wetness:!1,secondaryEffect:!1},MEDIUM:{mode:"pulse_emissive",motion:!0,wetness:!1,secondaryEffect:!0},HIGH:{mode:"pulse_emissive",motion:!0,wetness:!1,secondaryEffect:!0}}},translucent_gel:{channel:"translucent_gel",opticalModel:"translucent_gel",transparent:!0,renderOrder:2,depthWrite:!1,castShadow:!1,side:"front",forceSinglePass:!0,sharedExposurePolicy:!0,allowRawVoxel:!0,requiresAnchor:!0,anchorAttribute:"aGel",requiredAttributes:{position:3,normal:3,aGel:3},synthesizedAttributes:["aGel"],missingAttributeFallback:"opaque_voxel",preserveTransparentOnDegrade:!1,tiers:{LOW:{mode:"static_gel",motion:!1,wetness:!1,secondaryEffect:!1},MEDIUM:{mode:"wobble_gel",motion:!0,wetness:!1,secondaryEffect:!0},HIGH:{mode:"wobble_gel",motion:!0,wetness:!1,secondaryEffect:!0}}},translucent_crystal:{channel:"translucent_crystal",opticalModel:"translucent_crystal",transparent:!0,renderOrder:1,depthWrite:!0,castShadow:!1,side:"front",forceSinglePass:!0,sharedExposurePolicy:!0,allowRawVoxel:!0,requiresAnchor:!1,anchorAttribute:null,requiredAttributes:{position:3,normal:3},synthesizedAttributes:[],missingAttributeFallback:"opaque_voxel",preserveTransparentOnDegrade:!1,tiers:{LOW:{mode:"fresnel_crystal",motion:!1,wetness:!1,secondaryEffect:!1},MEDIUM:{mode:"specular_crystal",motion:!1,wetness:!1,secondaryEffect:!0},HIGH:{mode:"specular_crystal",motion:!1,wetness:!1,secondaryEffect:!0}}},glass_window:{channel:"glass_window",opticalModel:"emissive_glass",transparent:!0,renderOrder:1,depthWrite:!1,castShadow:!1,side:"double",forceSinglePass:!0,sharedExposurePolicy:!0,allowRawVoxel:!0,requiresAnchor:!1,anchorAttribute:null,requiredAttributes:{position:3,normal:3},synthesizedAttributes:[],missingAttributeFallback:"opaque_voxel",preserveTransparentOnDegrade:!1,tiers:{LOW:{mode:"tinted_glass",motion:!1,wetness:!1,secondaryEffect:!0},MEDIUM:{mode:"tinted_glass",motion:!1,wetness:!1,secondaryEffect:!0},HIGH:{mode:"tinted_glass",motion:!1,wetness:!1,secondaryEffect:!0}}},cloth_wind:{channel:"cloth_wind",opticalModel:"cloth_sheet",transparent:!1,renderOrder:0,depthWrite:!0,castShadow:!0,side:"double",forceSinglePass:!0,sharedExposurePolicy:!0,allowRawVoxel:!1,requiresAnchor:!0,anchorAttribute:"aFlow",requiredAttributes:{position:3,normal:3,uv:2,aFlow:4},synthesizedAttributes:[],missingAttributeFallback:"opaque_voxel",preserveTransparentOnDegrade:!1,tiers:{LOW:{mode:"primary_wind_only",motion:!0,wetness:!0,secondaryEffect:!1},MEDIUM:{mode:"wind_sheet",motion:!0,wetness:!0,secondaryEffect:!0},HIGH:{mode:"wind_sheet",motion:!0,wetness:!0,secondaryEffect:!0}}},water_surface:{channel:"water_surface",opticalModel:"fixture_water",transparent:!0,renderOrder:2,depthWrite:!1,castShadow:!1,side:"double",forceSinglePass:!0,sharedExposurePolicy:!0,allowRawVoxel:!1,requiresAnchor:!0,anchorAttribute:"aFlow",requiredAttributes:{position:3,normal:3,uv:2,aFlow:4},synthesizedAttributes:[],missingAttributeFallback:"water_surface",preserveTransparentOnDegrade:!0,tiers:{LOW:{mode:"simplified_stylized",motion:!0,wetness:!1,secondaryEffect:!1},MEDIUM:{mode:"bounded_clamped_surface",motion:!0,wetness:!1,secondaryEffect:!0},HIGH:{mode:"multi_layer_voronoi_clamped",motion:!0,wetness:!1,secondaryEffect:!0}}}}),k=new Map([["metallic_forged","forged_metal metal blade_steel brass iron"],["iridescent_scale","carapace_irid silk_irid"],["emissive_rune","emissive_eye emissive_core emissive_glow emissive_gem emissive_lamp glow"],["translucent_gel","slime_gel ooze_gel gel"],["translucent_crystal","ice_crystal amber_gem stained_glass frost_web crystal"],["glass_window","emissive_glass glass"],["cloth_wind","cloth_wearable"],["water_surface","water water_surface_jet"]].flatMap(([t,e])=>e.split(" ").map(s=>[s,t])));function w(t){const e=String(t).trim().toLowerCase();return U.includes(e)?e:k.get(e)??"opaque_voxel"}u(w,"resolveMaterialChannel");function se(t){const e=w(t);return h[e].allowRawVoxel&&e!=="opaque_voxel"?e:null}u(se,"voxelSurfaceChannel");const z={iridescent_scale:`
    float rim = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.2);
    vec3 film = 0.5 + 0.5*cos(6.28318*(rim*0.85+vec3(0.,0.33,0.67)));
    float filmWeight = uQualityLevel > 0.5 ? 0.42 : 0.18;
    outgoingLight += film * diffuseColor.rgb * rim * filmWeight * uExposureMax;`,emissive_rune:`
    float pulse = uQualityLevel > 0.5 ? (0.92 + 0.08*sin(uTime*2.8+vPhase)) : 0.92;
    outgoingLight += diffuseColor.rgb * 1.85 * pulse * uExposureMax;`,translucent_gel:`
    float rim = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.8);
    float rimWeight = uQualityLevel > 0.5 ? 1.0 : 0.45;
    outgoingLight += (diffuseColor.rgb * 0.25 + vec3(0.52,0.78,0.91) * rim * rimWeight) * uExposureMax;
    diffuseColor.a = clamp(0.42 + 0.46*rim, 0.36, 0.88);`,translucent_crystal:`
    vec3 viewRay = normalize(vViewPosition);
    float rim = pow(1.0 - saturate(dot(normal, viewRay)), 3.4);
    vec3 sunView = normalize(mat3(viewMatrix) * uSunDir);
    vec3 halfSum = viewRay + sunView;
    vec3 halfRay = halfSum / max(length(halfSum), 1e-6);
    float specWeight = uQualityLevel > 0.5 ? 1.15 : 0.0;
    outgoingLight = mix(outgoingLight,vec3(0.86,0.94,1.),rim*0.75)
                  + vec3(specWeight * pow(saturate(dot(normal,halfRay)),128.0)) * uExposureMax;
    diffuseColor.a = mix(0.56,0.95,rim);`},K=`
  float h = clamp((position.y - aGel.x) / max(0.001,aGel.y),0.,1.);
  float ph = uTime * 3.4 + vPhase;
  float gelAmp = uQualityLevel > 0.5 ? 1. : 0.;
  float sy = 1. + 0.075*gelAmp*h*sin(ph);
  transformed.y = aGel.x + (position.y-aGel.x)*sy;
  transformed.xz *= inversesqrt(sy);
  transformed.xz += 0.025*gelAmp*h*vec2(sin(ph+position.y*8.),cos(ph+position.y*8.));`;function Y(t,e){const s=t==="translucent_gel",r=t==="translucent_crystal",l=t==="metallic_forged",a=t==="iridescent_scale",i=new N({vertexColors:!0,transparent:s||r,depthWrite:!s,opacity:s?.42:r?.56:1,roughness:l?.26:a?.36:s||r?.13:.87,metalness:l?.86:a?.28:0});return z[t]?(i.customProgramCacheKey=()=>t,i.userData.shaderCacheKey=t,i.onBeforeCompile=o=>{o.uniforms.uTime=e.uTime,o.uniforms.uQualityLevel=e.uQualityLevel,o.uniforms.uExposureMax=e.uExposureMax,o.uniforms.uSunDir=e.uSunDir;const n=`uniform float uTime; uniform float uQualityLevel; uniform float uExposureMax; uniform vec3 uSunDir; varying float vPhase;
`;o.vertexShader=n+(s?`attribute vec3 aGel;
`:"")+o.vertexShader.replace("#include <begin_vertex>",`
          #include <begin_vertex>
          vec4 origin = vec4(0.,0.,0.,1.);
          #ifdef USE_INSTANCING
            origin = instanceMatrix * origin;
          #endif
          vPhase = dot((modelMatrix * origin).xz, vec2(1.7,2.3)) ${s?"+ aGel.z":""};
          ${s?K:""}`),o.fragmentShader=n+o.fragmentShader.replace("#include <opaque_fragment>",z[t]+`
#include <opaque_fragment>`)}):i.userData.shaderCacheKey=L(q,0,t),i}u(Y,"surface");function $(t){const e=new R({uniforms:t,clipping:!0,side:V,vertexColors:!0,vertexShader:`
      #include <clipping_planes_pars_vertex>
      uniform float uTime;
      uniform vec3 uFocus;
      uniform float uWindScale;
      uniform float uQualityLevel;
      attribute vec4 aFlow;
      varying vec3 vTint, vWorld;
      void main() {
        vec3 p = position;
        mat4 world = modelMatrix;
        vTint = color;
        #ifdef USE_INSTANCING
          world = modelMatrix * instanceMatrix;
          #ifdef USE_INSTANCING_COLOR
            vTint *= instanceColor;
          #endif
          float d = distance(world[3].xyz,uFocus);
          float t = (d < 35. ? uTime : d < 95. ? floor(uTime*12.)/12. : 0.) + aFlow.w;
          float w = aFlow.y > 0.5 ? uv.x : 1.-uv.y;
          float detail = uQualityLevel > 0.5 ? 0.28*sin(t*6.7-uv.y*9.) : 0.;
          p.z += aFlow.z*uWindScale*w*w*(sin(t*3.1+uv.x*5.2+uv.y)+detail);
        #else
          float w = pow(smoothstep(0.06,0.95,1.-uv.y),1.6) * aFlow.x;
          float kick = max(0.,mix(sin(aFlow.z),sin(aFlow.w),uv.x));
          p.z += w*(0.022*uWindScale*sin(uTime*3.1+uv.x*5.2) - w*(0.02*aFlow.y+0.12*kick));
        #endif
        vWorld = (world*vec4(p,1.)).xyz;
        vec4 mvPosition = viewMatrix*vec4(vWorld,1.);
        gl_Position = projectionMatrix*mvPosition;
        #include <clipping_planes_vertex>
      }`,fragmentShader:`
      #include <clipping_planes_pars_fragment>
      uniform vec3 uSunDir;
      uniform float uWetness;
      uniform float uQualityLevel;
      varying vec3 vTint, vWorld;
      void main() {
        #include <clipping_planes_fragment>
        vec3 n = normalize(cross(dFdx(vWorld),dFdy(vWorld)));
        float light = 0.48+0.52*abs(dot(n,normalize(uSunDir)));
        float wet = clamp(uWetness,0.,1.);
        vec3 albedo = vTint*mix(1.,0.68,wet);
        vec3 toCam = cameraPosition-vWorld;
        float sheen = uQualityLevel > 0.5
          ? wet*0.14*pow(1.-abs(dot(n,toCam/max(length(toCam),1e-6))),2.)
          : 0.;
        gl_FragColor = vec4(albedo*light+vec3(sheen),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});return e.customProgramCacheKey=()=>M,e.userData.shaderCacheKey=M,e}u($,"cloth");function O(t,e){return t?typeof t.getAttribute=="function"?t.getAttribute(e)??null:t.attributes?.[e]??null:null}u(O,"readGeometryAttribute");const X=new Set(["opaque_voxel","glass_window","water_surface"]),v=class v{constructor({base:e}={}){this.base=e??new Q,this.ownsBase=!e,this.materials=new Map,this.owned=new Set,this.disposed=!1}getCapabilities(e){return e===void 0?h:h[w(e)]}getQualityPolicy(){return this.base.getQualityPolicy()}inspectBinding(e,s,r=this.base.tier){const l=w(s),a=h[l],i=Object.prototype.hasOwnProperty.call(a.tiers,r)?r:this.base.tier,n=!!e?.isMesh?e.geometry:e,d=!!e?.isInstancedMesh,W=d?e.count??0:0,f=[],g=[];if(!n||!n.attributes)f.push(Object.freeze({reason:"missing_geometry",attribute:null}));else{const _=O(n,"position"),A=_?.count??0,E=!!(_&&_.itemSize===3&&A>0);for(const[c,C]of Object.entries(a.requiredAttributes)){const p=O(n,c);if(!p){E&&a.synthesizedAttributes.includes(c)?g.push(c):f.push(Object.freeze({reason:c===a.anchorAttribute?"missing_anchor":"missing_attribute",attribute:c}));continue}const F=p.itemSize!==C,T=p.isInstancedBufferAttribute?!d||p.count<W:E&&p.count!==A;(F||T)&&f.push(Object.freeze({reason:c===a.anchorAttribute?"invalid_anchor":"invalid_attribute",attribute:c}))}}const m=f.length>0,y=m?a.missingAttributeFallback:l,b=h[y],x=b.tiers[i];return Object.freeze({ok:!m,requested:l,resolved:y,degraded:m,motionEnabled:!m&&x.motion,tier:i,mode:m?"static_fallback":x.mode,renderOrder:a.preserveTransparentOnDegrade?a.renderOrder:b.renderOrder,synthesized:g.length?Object.freeze(g):S,gaps:f.length?Object.freeze(f):S})}get(e){if(this.disposed)throw new Error("Material channels disposed");const s=w(e);if(this.materials.has(s))return this.materials.get(s);let r;return X.has(s)?r=this.base.get(s):(r=s==="cloth_wind"?$(this.base.uniforms):Y(s,this.base.uniforms),r.name=s,r.forceSinglePass=!0,this.owned.add(r)),this.materials.set(s,r),r}bind(e,s){if(this.disposed)throw new Error("Material channels disposed");const r=this.inspectBinding(e,s),l=this.get(r.resolved);if(e.material=l,e.renderOrder=r.renderOrder,e.castShadow=!l.transparent,e.receiveShadow=!0,r.resolved==="translucent_gel"&&r.synthesized.includes("aGel")){const a=e.geometry;a.boundingBox||a.computeBoundingBox();const{min:i,max:o}=a.boundingBox,n=new D(new Float32Array(a.attributes.position.count*3),3);for(let d=0;d<n.count;d++)n.setXYZ(d,i.y,o.y-i.y,a.userData.phase??0);a.setAttribute("aGel",n)}return e.userData&&!Object.isFrozen(e.userData)&&(e.userData.materialBinding=r),r}applySurfaceFrame(e){return this.disposed?j:this.base.applySurfaceFrame(e)}update(e,s=12,r){this.disposed||this.base.update(e,s,r)}stats(){const e=this.materials.size,s=this.ownsBase?e:this.owned.size;return{channels:e,owned:s,borrowed:e-s}}dispose(){if(!this.disposed){this.disposed=!0;for(const e of this.owned)e.dispose();this.owned.clear(),this.materials.clear(),this.ownsBase&&this.base.dispose()}}};u(v,"SpecialMaterialChannels");let P=v;function re(t){if(t.isBufferGeometry)return t.clone();const e=new H;for(const[s,r]of[["position",t.positions],["normal",t.normals],["color",t.colors]])r&&e.setAttribute(s,new B(r,3));return t.indices&&e.setIndex(Array.isArray(t.indices)?t.indices:new D(t.indices.slice(),1)),t.normals||e.computeVertexNormals(),e}u(re,"copyVoxelGeometry");export{P as S,re as c,w as r,se as v};
