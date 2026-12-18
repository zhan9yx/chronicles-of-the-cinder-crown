var qo=Object.defineProperty;var k=(e,o)=>qo(e,"name",{value:o,configurable:!0});import{V as ye,k as Ko,q as K,a0 as Ze,e as Jo,a1 as to,ac as Qo,aw as $o,J as Co,ad as ea,B as oa,o as Ae,d as aa,M as ho,i as ta}from"./vendor-three-B6qp0Xrr.js";const co=new WeakMap,go=new Float32Array(16),yo=new WeakMap;function wo(e){const{position:o,normal:r,color:a}=e.attributes,t=[];for(let i=0;i+3<o.count&&t.length<96;i+=4){if(a&&(a.getX(i)<a.getZ(i)*1.3||a.getX(i)<a.getY(i))||r?.getY(i)>.9)continue;const n=(o.getX(i)+o.getX(i+1)+o.getX(i+2)+o.getX(i+3))*.25+(r?.getX(i)||0)*.45,l=(o.getY(i)+o.getY(i+1)+o.getY(i+2)+o.getY(i+3))*.25,c=(o.getZ(i)+o.getZ(i+1)+o.getZ(i+2)+o.getZ(i+3))*.25+(r?.getZ(i)||0)*.45;let d=!1;for(let m=0;m<t.length;m+=3)if((t[m]-n)**2+(t[m+1]-l)**2+(t[m+2]-c)**2<3.24){d=!0;break}d||t.push(n,l,c)}return yo.set(e,t),t}k(wo,"bakeLampAnchors");const fo=class fo{constructor(o){this.packed=new Float32Array(16),this.positions=new Float32Array(12),this.previous=new Float32Array(16),this.scores=new Float64Array(4).fill(1/0),this.focus=new ye,this.forward=new ye,this.point=new ye,this.matrix=new Ko,this.gain=0,co.set(o,this)}beginFrame(o,r,a,t,i){const n=1-Math.exp(-12*i),l=this.previous;l.set(this.packed);const c=this.focus.distanceToSquared(o)>24*24;for(let d=0;d<4;d++){const m=d*4,u=d*3,v=this.packed,M=this.positions;if(c||a<=.001)v[m+3]=0;else if(this.scores[d]===1/0){for(let p=0;p<u;p+=3)(v[m]-M[p])**2+(v[m+1]-M[p+1])**2+(v[m+2]-M[p+2])**2<1&&(v[m+3]=0);v[m+3]*=1-n}else{v[m+3]=0;for(let S=0;S<16;S+=4)if((l[S]-M[u])**2+(l[S+1]-M[u+1])**2+(l[S+2]-M[u+2])**2<1){v[m+3]=l[S+3];break}v[m]=M[u],v[m+1]=M[u+1],v[m+2]=M[u+2];const p=1+.035*Math.sin(t*4.7+v[m]+v[m+2]);v[m+3]+=(a*p-v[m+3])*n}this.scores[d]=1/0}this.focus.copy(o),this.forward.subVectors(o,r).normalize(),this.gain=a}submit(o,r,a){const t=o-this.focus.x,i=r-this.focus.y,n=a-this.focus.z,l=t*t+i*i+n*n;if(l>32*32||!Number.isFinite(l))return;const c=this.forward,d=l-3*(t*c.x+i*c.y+n*c.z),m=this.positions,u=this.scores;let v=0;for(;v<4;){const p=v*3;if(u[v]>d||u[v]===d&&(o<m[p]||o===m[p]&&(r<m[p+1]||r===m[p+1]&&a<m[p+2])))break;v++}if(v===4)return;let M=3;for(let p=0;p<4&&u[p]!==1/0;p++){const S=p*3;if((m[S]-o)**2+(m[S+1]-r)**2+(m[S+2]-a)**2<1){if(p<v)return;M=p;break}}for(let p=M;p>v;p--){u[p]=u[p-1];const S=p*3;m[S]=m[S-3],m[S+1]=m[S-2],m[S+2]=m[S-1]}u[v]=d,m[v*3]=o,m[v*3+1]=r,m[v*3+2]=a}};k(fo,"WarmLightPool");let So=fo;function ra(e,o,r,a,t){const i=co.get(o);if(!i||i.gain<=.001||!t)return;const n=yo.get(a)||wo(a),l=t.isInstancedMesh?t.count:1;for(let c=0;c<l;c++){t.isInstancedMesh&&t.getMatrixAt(c,i.matrix);for(let d=0;d<n.length;d+=3){const m=i.point.fromArray(n,d);t.isInstancedMesh&&m.applyMatrix4(i.matrix),m.applyMatrix4(t.matrixWorld),i.submit(m.x,m.y,m.z)}}}k(ra,"collectLampMesh");function ia(e){const o={value:go};return e.onBeforeRender=(r,a)=>{o.value=co.get(a)?.packed||go},o}k(ia,"bindLanternReceiver");function la(e,o){e.uniforms.uLocalFires=o,e.fragmentShader=`uniform vec4 uLocalFires[4];
`+e.fragmentShader.replace("#include <opaque_fragment>",`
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
    #include <opaque_fragment>`)}k(la,"patchLanternReceiver");const sa=0,Fo=1,Wo=2,uo=.25,Ro=Object.freeze(["spring","summer","autumn","winter"]),ro=Object.freeze({spring:0,summer:1,autumn:2,winter:3}),f={uSeasonId:{value:2},uSeasonWeights:{value:new Ze(0,0,1,0)},uSnowAccumulation:{value:0},uWetnessGloss:{value:0},uSurfaceWetness:{value:0},uFrostRimIntensity:{value:0},uLightningFlash:{value:0},uSakuraBloomRatio:{value:.52},uManaSporeRim:{value:0},uEclipseTint:{value:0},uManaSporeColor:{value:new K("#3cf0d0")},uEclipseCrimsonColor:{value:new K("#c82838")},uSubterraneanWarmHearthBoost:{value:0},uSubterraneanBiolumRim:{value:0},uSubterraneanBiolumColor:{value:new K("#3cf2d0")},uSubterraneanHearthColor:{value:new K("#ff9a3c")},uTime:{value:0}},ko=new ye(.54,.64,.55).normalize(),g={uShadowContrast:{value:1},uMicroTextureStrength:{value:1},uAmbientShadowFloor:{value:.24},uSunDirection:{value:ko.clone()},uHasCustomSunDir:{value:0},uHostileSurfaceGloom:{value:0},uSkyBounceColor:{value:new K("#8cb8e8")},uGroundBounceColor:{value:new K("#4a3a2c")},uHemiWrapStrength:{value:1},uHorizonBounceStrength:{value:1},uGroundBounceStrength:{value:1},uShadowedAlbedoFloor:{value:.22},uHeightFogColor:{value:new K("#7a9ec2")},uHeightFogParams:{value:new Ze(2.2,.036,.24,64e-5)}},je=new Set,Qe=new Set;function V(e){const o=Number(e);return Number.isFinite(o)?o<=0?0:o>=1?1:o:0}k(V,"clamp01");function P(e,o,r,a){const t=Number(e);return Number.isFinite(t)?t<=o?o:t>=r?r:t:a}k(P,"clampRange");function na(e,o){if(!o)return!1;let r=NaN,a=NaN,t=NaN;if(Array.isArray(o)?(r=Number(o[0]),a=Number(o[1]),t=Number(o[2])):typeof o=="object"&&(r=Number(o.x),a=Number(o.y),t=Number(o.z)),!Number.isFinite(r)||!Number.isFinite(a)||!Number.isFinite(t))return!1;const i=Math.hypot(r,a,t);return i<=1e-6?!1:(e.set(r/i,a/i,t/i),!0)}k(na,"copyNormalizedSunDirection");function io(){const e=g.uShadowContrast.value,o=g.uMicroTextureStrength.value,r=g.uAmbientShadowFloor.value,a=g.uSunDirection.value,t=g.uHasCustomSunDir.value,i=g.uHostileSurfaceGloom.value,n=g.uSkyBounceColor.value,l=g.uGroundBounceColor.value,c=g.uHemiWrapStrength.value,d=g.uHorizonBounceStrength.value,m=g.uGroundBounceStrength.value,u=g.uShadowedAlbedoFloor.value,v=g.uHeightFogColor.value,M=g.uHeightFogParams.value,p=f.uSurfaceWetness.value,S=f.uManaSporeRim.value,w=f.uEclipseTint.value,F=f.uManaSporeColor.value,R=f.uEclipseCrimsonColor.value,b=f.uSubterraneanWarmHearthBoost.value,h=f.uSubterraneanBiolumRim.value,x=f.uSubterraneanBiolumColor.value,W=f.uSubterraneanHearthColor.value;for(const C of je){const s=C?.userData?.shader?.uniforms;s&&(s.uShadowContrast&&(s.uShadowContrast.value=e),s.uMicroTextureStrength&&(s.uMicroTextureStrength.value=o),s.uAmbientShadowFloor&&(s.uAmbientShadowFloor.value=r),s.uSunDirection?.value?.copy&&s.uSunDirection.value!==a&&s.uSunDirection.value.copy(a),s.uHasCustomSunDir&&(s.uHasCustomSunDir.value=t),s.uHostileSurfaceGloom&&(s.uHostileSurfaceGloom.value=i),s.uSkyBounceColor?.value?.copy&&s.uSkyBounceColor.value!==n&&s.uSkyBounceColor.value.copy(n),s.uGroundBounceColor?.value?.copy&&s.uGroundBounceColor.value!==l&&s.uGroundBounceColor.value.copy(l),s.uHemiWrapStrength&&(s.uHemiWrapStrength.value=c),s.uHorizonBounceStrength&&(s.uHorizonBounceStrength.value=d),s.uGroundBounceStrength&&(s.uGroundBounceStrength.value=m),s.uShadowedAlbedoFloor&&(s.uShadowedAlbedoFloor.value=u),s.uHeightFogColor?.value?.copy&&s.uHeightFogColor.value!==v&&s.uHeightFogColor.value.copy(v),s.uHeightFogParams?.value?.copy&&s.uHeightFogParams.value!==M&&s.uHeightFogParams.value.copy(M),s.uSurfaceWetness&&(s.uSurfaceWetness.value=p),s.uManaSporeRim&&(s.uManaSporeRim.value=S),s.uEclipseTint&&(s.uEclipseTint.value=w),s.uManaSporeColor?.value?.copy&&s.uManaSporeColor.value!==F&&s.uManaSporeColor.value.copy(F),s.uEclipseCrimsonColor?.value?.copy&&s.uEclipseCrimsonColor.value!==R&&s.uEclipseCrimsonColor.value.copy(R),s.uSubterraneanWarmHearthBoost&&(s.uSubterraneanWarmHearthBoost.value=b),s.uSubterraneanBiolumRim&&(s.uSubterraneanBiolumRim.value=h),s.uSubterraneanBiolumColor?.value?.copy&&s.uSubterraneanBiolumColor.value!==x&&s.uSubterraneanBiolumColor.value.copy(x),s.uSubterraneanHearthColor?.value?.copy&&s.uSubterraneanHearthColor.value!==W&&s.uSubterraneanHearthColor.value.copy(W))}for(const C of Qe){const s=C?.uniforms;s&&(s.uHostileSurfaceGloom&&(s.uHostileSurfaceGloom.value=i),s.uSubterraneanWarmHearthBoost&&(s.uSubterraneanWarmHearthBoost.value=b),s.uSubterraneanBiolumRim&&(s.uSubterraneanBiolumRim.value=h),s.uSubterraneanBiolumColor?.value?.copy&&s.uSubterraneanBiolumColor.value!==x&&s.uSubterraneanBiolumColor.value.copy(x),s.uSubterraneanHearthColor?.value?.copy&&s.uSubterraneanHearthColor.value!==W&&s.uSubterraneanHearthColor.value.copy(W),s.uHeightFogColor?.value?.copy&&s.uHeightFogColor.value!==v&&s.uHeightFogColor.value.copy(v),s.uHeightFogParams?.value?.copy&&s.uHeightFogParams.value!==M&&s.uHeightFogParams.value.copy(M))}}k(io,"syncRegisteredVoxelMaterialShaderUniforms");function Ao(e,o=!0){if(e===void 0)return g.uShadowContrast.value=1,g.uMicroTextureStrength.value=1,g.uAmbientShadowFloor.value=.24,g.uHostileSurfaceGloom.value=0,g.uHorizonBounceStrength.value=1,g.uGroundBounceStrength.value=1,g.uShadowedAlbedoFloor.value=.22,io(),Xe();if(!e||typeof e!="object")return Xe();e.shadowContrast!==void 0&&(g.uShadowContrast.value=P(e.shadowContrast,0,2.5,1)),e.microTextureStrength!==void 0&&(g.uMicroTextureStrength.value=P(e.microTextureStrength,0,2.5,1)),e.ambientShadowFloor!==void 0&&(g.uAmbientShadowFloor.value=P(e.ambientShadowFloor,.08,.65,.24));const r=e.hostileSurfaceGloom!==void 0?e.hostileSurfaceGloom:e.uHostileSurfaceGloom;if(r!==void 0&&(g.uHostileSurfaceGloom.value=V(r)),e.skyBounceColor?.isColor&&g.uSkyBounceColor.value.copy(e.skyBounceColor),e.groundBounceColor?.isColor&&g.uGroundBounceColor.value.copy(e.groundBounceColor),e.hemiWrapStrength!==void 0&&(g.uHemiWrapStrength.value=P(e.hemiWrapStrength,0,2.2,1)),e.horizonBounceStrength!==void 0&&(g.uHorizonBounceStrength.value=P(e.horizonBounceStrength,0,2.5,1)),e.groundBounceStrength!==void 0&&(g.uGroundBounceStrength.value=P(e.groundBounceStrength,0,2.5,1)),e.shadowedAlbedoFloor!==void 0&&(g.uShadowedAlbedoFloor.value=P(e.shadowedAlbedoFloor,.04,.55,.22)),e.heightFogColor?.isColor&&g.uHeightFogColor.value.copy(e.heightFogColor),e.heightFogParams&&typeof e.heightFogParams=="object"){const t=e.heightFogParams,i=g.uHeightFogParams.value;typeof t.x=="number"&&(i.x=t.x),typeof t.y=="number"&&(i.y=P(t.y,.004,.25,.036)),typeof t.z=="number"&&(i.z=P(t.z,0,.85,.24)),typeof t.w=="number"&&(i.w=P(t.w,1e-4,.02,64e-5))}const a=e.sunDirection===void 0?e.sunDir:e.sunDirection;if(a===null?(g.uSunDirection.value.copy(ko),g.uHasCustomSunDir.value=0):a!==void 0&&na(g.uSunDirection.value,a)&&(g.uHasCustomSunDir.value=1),!!o)return io(),Xe()}k(Ao,"setVoxelLightingAndMaterialParams");function Xe(){const e=g.uSunDirection.value,o=Number(g.uHostileSurfaceGloom.value.toFixed(4));return{shadowContrast:Number(g.uShadowContrast.value.toFixed(4)),microTextureStrength:Number(g.uMicroTextureStrength.value.toFixed(4)),ambientShadowFloor:Number(g.uAmbientShadowFloor.value.toFixed(4)),hostileSurfaceGloom:o,uHostileSurfaceGloom:o,sunDirection:new ye(Number(e.x.toFixed(4)),Number(e.y.toFixed(4)),Number(e.z.toFixed(4))),hemiWrapStrength:Number(g.uHemiWrapStrength.value.toFixed(4)),horizonBounceStrength:Number(g.uHorizonBounceStrength.value.toFixed(4)),groundBounceStrength:Number(g.uGroundBounceStrength.value.toFixed(4)),shadowedAlbedoFloor:Number(g.uShadowedAlbedoFloor.value.toFixed(4)),skyBounceColorHex:"#"+g.uSkyBounceColor.value.getHexString(),groundBounceColorHex:"#"+g.uGroundBounceColor.value.getHexString(),heightFogColorHex:"#"+g.uHeightFogColor.value.getHexString(),heightMistStrength:Number(g.uHeightFogParams.value.z.toFixed(4)),hasCustomSunDirection:g.uHasCustomSunDir.value>.5,registeredMaterialCount:je.size}}k(Xe,"getVoxelLightingAndMaterialParams");function vo(e={},o=!0){if(!e||typeof e!="object")return so();const r=f.uSeasonWeights.value;let a=!1;if(e.seasonWeights){const b=e.seasonWeights;let h=0,x=0,W=0,C=0;if(Array.isArray(b)?(h=Math.max(0,Number(b[0])||0),x=Math.max(0,Number(b[1])||0),W=Math.max(0,Number(b[2])||0),C=Math.max(0,Number(b[3])||0),a=!0):typeof b.x=="number"&&typeof b.y=="number"?(h=Math.max(0,Number(b.x)||0),x=Math.max(0,Number(b.y)||0),W=Math.max(0,Number(b.z)||0),C=Math.max(0,Number(b.w)||0),a=!0):typeof b=="object"&&(h=Math.max(0,Number(b.spring)||0),x=Math.max(0,Number(b.summer)||0),W=Math.max(0,Number(b.autumn)||0),C=Math.max(0,Number(b.winter)||0),a=!0),a){const s=h+x+W+C;s>1e-6?r.set(h/s,x/s,W/s,C/s):r.set(0,0,1,0)}}const t=e.season!==void 0?e.season:e.seasonId;if(t!==void 0){if(typeof t=="string"){const b=t.toLowerCase().trim();if(Object.prototype.hasOwnProperty.call(ro,b)){const h=ro[b];f.uSeasonId.value=h,a||r.set(h===0?1:0,h===1?1:0,h===2?1:0,h===3?1:0)}}else if(typeof t=="number"&&Number.isFinite(t)){const b=(t%4+4)%4;if(f.uSeasonId.value=b,!a){const h=Math.floor(b)%4,x=(h+1)%4,W=b-Math.floor(b);r.set(0,0,0,0),r.setComponent(h,1-W),r.setComponent(x,W)}}}else if(a){let b=2,h=-1;for(let x=0;x<4;x++){const W=r.getComponent(x);W>h&&(h=W,b=x)}f.uSeasonId.value=b}const i=e.snowAccumulation!==void 0?e.snowAccumulation:e.uSnowAccumulation;i!==void 0&&(f.uSnowAccumulation.value=V(i));const n=e.wetness!==void 0?e.wetness:e.surfaceWetness!==void 0?e.surfaceWetness:e.uSurfaceWetness!==void 0?e.uSurfaceWetness:e.wetnessGloss!==void 0?e.wetnessGloss:e.uWetnessGloss;if(n!==void 0){const b=V(n);f.uWetnessGloss.value=b,f.uSurfaceWetness.value=b}const l=e.frostRimIntensity!==void 0?e.frostRimIntensity:e.uFrostRimIntensity;l!==void 0&&(f.uFrostRimIntensity.value=V(l));const c=e.lightningFlash!==void 0?e.lightningFlash:e.uLightningFlash;c!==void 0&&(f.uLightningFlash.value=V(c));const d=e.sakuraBloomRatio!==void 0?e.sakuraBloomRatio:e.uSakuraBloomRatio;d!==void 0&&(f.uSakuraBloomRatio.value=V(d));const m=e.manaSporeGlow!==void 0?e.manaSporeGlow:e.manaSporeRim!==void 0?e.manaSporeRim:e.uManaSporeRim;let u=!1;m!==void 0&&(f.uManaSporeRim.value=V(m),u=!0);const v=e.eclipseCrimsonTint!==void 0?e.eclipseCrimsonTint:e.eclipseTint!==void 0?e.eclipseTint:e.uEclipseTint;v!==void 0&&(f.uEclipseTint.value=V(v),u=!0),e.manaSporeColor!==void 0&&(e.manaSporeColor?.isColor?f.uManaSporeColor.value.copy(e.manaSporeColor):(typeof e.manaSporeColor=="string"||typeof e.manaSporeColor=="number")&&f.uManaSporeColor.value.set(e.manaSporeColor),u=!0),e.eclipseCrimsonColor!==void 0&&(e.eclipseCrimsonColor?.isColor?f.uEclipseCrimsonColor.value.copy(e.eclipseCrimsonColor):(typeof e.eclipseCrimsonColor=="string"||typeof e.eclipseCrimsonColor=="number")&&f.uEclipseCrimsonColor.value.set(e.eclipseCrimsonColor),u=!0);const M=e.time!==void 0?e.time:e.uTime;typeof M=="number"&&Number.isFinite(M)&&(f.uTime.value=M);const p=e.uSubterraneanWarmHearthBoost!==void 0?e.uSubterraneanWarmHearthBoost:e.subterraneanWarmHearthBoost!==void 0?e.subterraneanWarmHearthBoost:e.warmHearthBoost;p!==void 0&&(f.uSubterraneanWarmHearthBoost.value=P(p,0,1.6,0),u=!0);const S=e.uSubterraneanBiolumRim!==void 0?e.uSubterraneanBiolumRim:e.subterraneanBiolumRim!==void 0?e.subterraneanBiolumRim:e.biolumRim;S!==void 0&&(f.uSubterraneanBiolumRim.value=P(S,0,1.5,0),u=!0);const w=e.uSubterraneanBiolumColor!==void 0?e.uSubterraneanBiolumColor:e.subterraneanBiolumColor;w!==void 0&&(w?.isColor?f.uSubterraneanBiolumColor.value.copy(w):(typeof w=="string"||typeof w=="number")&&f.uSubterraneanBiolumColor.value.set(w),u=!0);const F=e.uSubterraneanHearthColor!==void 0?e.uSubterraneanHearthColor:e.subterraneanHearthColor;F!==void 0&&(F?.isColor?f.uSubterraneanHearthColor.value.copy(F):(typeof F=="string"||typeof F=="number")&&f.uSubterraneanHearthColor.value.set(F),u=!0);const R=e.hostileSurfaceGloom!==void 0?e.hostileSurfaceGloom:e.uHostileSurfaceGloom;if(R!==void 0&&(g.uHostileSurfaceGloom.value=V(R),u=!0),!!o)return(u||n!==void 0)&&io(),so()}k(vo,"syncGlobalSeasonShaderUniforms");function ma(e={}){return!e||typeof e!="object"||vo(e),lo()}k(ma,"updateVoxelWeatherShaderUniforms");function lo(){const e=Number(f.uSurfaceWetness.value.toFixed(4)),o=Number(f.uSnowAccumulation.value.toFixed(4)),r=Number(f.uManaSporeRim.value.toFixed(4)),a=Number(f.uEclipseTint.value.toFixed(4));return{wetness:e,surfaceWetness:e,uSurfaceWetness:e,wetnessGloss:Number(f.uWetnessGloss.value.toFixed(4)),snowAccumulation:o,uSnowAccumulation:o,manaSporeGlow:r,manaSporeRim:r,uManaSporeRim:r,eclipseCrimsonTint:a,eclipseTint:a,uEclipseTint:a,frostRimIntensity:Number(f.uFrostRimIntensity.value.toFixed(4)),lightningFlash:Number(f.uLightningFlash.value.toFixed(4)),manaSporeColorHex:"#"+f.uManaSporeColor.value.getHexString(),eclipseCrimsonColorHex:"#"+f.uEclipseCrimsonColor.value.getHexString(),subterraneanWarmHearthBoost:Number(f.uSubterraneanWarmHearthBoost.value.toFixed(4)),uSubterraneanWarmHearthBoost:Number(f.uSubterraneanWarmHearthBoost.value.toFixed(4)),subterraneanBiolumRim:Number(f.uSubterraneanBiolumRim.value.toFixed(4)),uSubterraneanBiolumRim:Number(f.uSubterraneanBiolumRim.value.toFixed(4)),subterraneanBiolumColorHex:"#"+f.uSubterraneanBiolumColor.value.getHexString(),subterraneanHearthColorHex:"#"+f.uSubterraneanHearthColor.value.getHexString(),time:Number(f.uTime.value.toFixed(4))}}k(lo,"getVoxelWeatherShaderUniforms");function so(){const e=f.uSeasonWeights.value,o=f.uSeasonId.value,r=(Math.round(o)%4+4)%4,a=Number(f.uWetnessGloss.value.toFixed(4)),t=Number(f.uManaSporeRim.value.toFixed(4)),i=Number(f.uEclipseTint.value.toFixed(4));return{seasonId:Number(o.toFixed(4)),seasonKey:Ro[r]||"autumn",seasonWeights:{spring:Number(e.x.toFixed(4)),summer:Number(e.y.toFixed(4)),autumn:Number(e.z.toFixed(4)),winter:Number(e.w.toFixed(4))},snowAccumulation:Number(f.uSnowAccumulation.value.toFixed(4)),wetnessGloss:a,surfaceWetness:Number(f.uSurfaceWetness.value.toFixed(4)),frostRimIntensity:Number(f.uFrostRimIntensity.value.toFixed(4)),lightningFlash:Number(f.uLightningFlash.value.toFixed(4)),sakuraBloomRatio:Number(f.uSakuraBloomRatio.value.toFixed(4)),manaSporeGlow:t,manaSporeRim:t,eclipseCrimsonTint:i,eclipseTint:i,subterraneanWarmHearthBoost:Number(f.uSubterraneanWarmHearthBoost.value.toFixed(4)),uSubterraneanWarmHearthBoost:Number(f.uSubterraneanWarmHearthBoost.value.toFixed(4)),subterraneanBiolumRim:Number(f.uSubterraneanBiolumRim.value.toFixed(4)),uSubterraneanBiolumRim:Number(f.uSubterraneanBiolumRim.value.toFixed(4)),time:Number(f.uTime.value.toFixed(4))}}k(so,"getGlobalSeasonShaderSnapshot");const Ve=new Float32Array([1,.7666667,.5333333,.3]),ca=[[.98,.95,.91],[.84,.88,.94],[1,.99,.96],[.78,.8,.84],[.95,.93,.9],[.82,.86,.93]],ua=[{name:"+X",dAxis:0,uAxis:1,vAxis:2,step:1,planeOffset:1,normal:[1,0,0]},{name:"-X",dAxis:0,uAxis:2,vAxis:1,step:-1,planeOffset:0,normal:[-1,0,0]},{name:"+Y",dAxis:1,uAxis:2,vAxis:0,step:1,planeOffset:1,normal:[0,1,0]},{name:"-Y",dAxis:1,uAxis:0,vAxis:2,step:-1,planeOffset:0,normal:[0,-1,0]},{name:"+Z",dAxis:2,uAxis:0,vAxis:1,step:1,planeOffset:1,normal:[0,0,1]},{name:"-Z",dAxis:2,uAxis:1,vAxis:0,step:-1,planeOffset:0,normal:[0,0,-1]}],Ye=new Float32Array(256);for(let e=0;e<256;e++){const o=e/255;Ye[e]=o<=.04045?o/12.92:Math.pow((o+.055)/1.055,2.4)}function Do(e){To(e.target)}k(Do,"forgetAnimatedMaterial");function No(e){return e&&e.uniforms&&e.uniforms.uTime&&(Qe.add(e),e.addEventListener?.("dispose",Do)),e}k(No,"registerAnimatedShaderMaterial");function To(e){Qe.delete(e),e?.removeEventListener?.("dispose",Do)}k(To,"unregisterAnimatedShaderMaterial");function va(e,o){if(typeof e=="number"&&Number.isFinite(e)&&(f.uTime.value=e,typeof y<"u"&&y.uTime&&(y.uTime.value=e)),o&&typeof y<"u"){const r=o.sunDir||o.sunDirection,a=o.moonDir||o.moonDirection;a&&y.uMoonDir?.value?.copy?y.uMoonDir.value.copy(a).normalize():r&&y.uMoonDir?.value?.set&&y.uMoonDir.value.set(-r.x,Math.max(.26,-r.y),-r.z).normalize(),o.moonColor&&y.uMoonColor?.value?.copy&&y.uMoonColor.value.copy(o.moonColor),typeof o.sunGlintIntensity=="number"&&Number.isFinite(o.sunGlintIntensity)&&(y.uSunGlintIntensity.value=P(o.sunGlintIntensity,0,2.5,1))}if(o&&(o.waterParams||o.causticsIntensity!==void 0||o.shoreFoamDepthThresholdM!==void 0||o.subsurfaceOffsetM!==void 0||o.waveAmplitudeScale!==void 0)&&Eo(o.waterParams||o,!1),o){(o.season!==void 0||o.seasonId!==void 0||o.seasonWeights!==void 0||o.snowAccumulation!==void 0||o.wetness!==void 0||o.surfaceWetness!==void 0||o.uSurfaceWetness!==void 0||o.wetnessGloss!==void 0||o.frostRimIntensity!==void 0||o.lightningFlash!==void 0||o.manaSporeGlow!==void 0||o.manaSporeRim!==void 0||o.uManaSporeRim!==void 0||o.eclipseCrimsonTint!==void 0||o.eclipseTint!==void 0||o.uEclipseTint!==void 0||o.uSubterraneanWarmHearthBoost!==void 0||o.subterraneanWarmHearthBoost!==void 0||o.warmHearthBoost!==void 0||o.uSubterraneanBiolumRim!==void 0||o.subterraneanBiolumRim!==void 0||o.biolumRim!==void 0||o.uSubterraneanBiolumColor!==void 0||o.subterraneanBiolumColor!==void 0||o.uSubterraneanHearthColor!==void 0||o.subterraneanHearthColor!==void 0)&&vo(o,!1);const r=o.sunDirection||o.sunDir,a=o.hostileSurfaceGloom!==void 0?o.hostileSurfaceGloom:o.uHostileSurfaceGloom;(r!==void 0||o.shadowContrast!==void 0||o.microTextureStrength!==void 0||o.ambientShadowFloor!==void 0||a!==void 0||o.skyBounceColor!==void 0||o.groundBounceColor!==void 0||o.hemiWrapStrength!==void 0||o.horizonBounceStrength!==void 0||o.groundBounceStrength!==void 0||o.shadowedAlbedoFloor!==void 0||o.heightFogColor!==void 0||o.heightFogParams!==void 0)&&Ao(o,!1)}for(const r of Qe){const a=r.uniforms;if(a&&(a.uTime&&(a.uTime.value=e),a.uHostileSurfaceGloom&&(a.uHostileSurfaceGloom.value=g.uHostileSurfaceGloom.value),a.uHeightFogColor?.value?.copy&&a.uHeightFogColor.value.copy(g.uHeightFogColor.value),a.uHeightFogParams?.value?.copy&&a.uHeightFogParams.value.copy(g.uHeightFogParams.value),o)){const t=o.sunDir||o.sunDirection;t&&a.uSunDir?.value?.copy&&a.uSunDir.value.copy(t);const i=o.moonDir||o.moonDirection;i&&a.uMoonDir?.value?.copy?a.uMoonDir.value.copy(i).normalize():t&&a.uMoonDir?.value?.set&&a.uMoonDir.value.set(-t.x,Math.max(.26,-t.y),-t.z).normalize(),o.sunColor&&a.uSunColor?.value?.copy&&a.uSunColor.value.copy(o.sunColor),o.moonColor&&a.uMoonColor?.value?.copy&&a.uMoonColor.value.copy(o.moonColor),o.skyBounceColor&&a.uSkyColor?.value?.copy&&a.uSkyColor.value.copy(o.skyBounceColor),o.fogColor&&a.uFogColor?.value?.copy&&a.uFogColor.value.copy(o.fogColor),typeof o.fogDensity=="number"&&a.uFogDensity&&(a.uFogDensity.value=o.fogDensity),typeof o.sunGlintIntensity=="number"&&a.uSunGlintIntensity&&(a.uSunGlintIntensity.value=o.sunGlintIntensity),typeof o.shoreSwashStrength=="number"&&a.uShoreSwashStrength&&(a.uShoreSwashStrength.value=o.shoreSwashStrength)}}}k(va,"updateShaderUniforms");function Bo(e){if(typeof e=="number")return e;if(typeof e=="string"){const o=e.startsWith("#")?e.slice(1):e.startsWith("0x")?e.slice(2):e,r=parseInt(o,16);return Number.isNaN(r)?0:r}if(e&&typeof e=="object"){if(typeof e.isColor=="boolean"&&e.isColor)return e.getHex();if(typeof e.color<"u"){const o=Bo(e.color)&16777215;return(((e.mat??e.matFlag??0)&255)<<24|(o||65793))>>>0}}return 0}k(Bo,"parseHexColorInt");function ao(e,o){if(e==null||e===!1||typeof e=="number"&&e<0)return null;const r=Bo(e);if(r===0&&!o)return 0;let a=o,t=r&16777215;return a===void 0?a=r>>>24&255:a=a&255,t===0&&(a>0||o!==void 0)&&(t=131587),((a&255)<<24|t)>>>0}k(ao,"packVoxelValue");const Je=class Je{constructor(o,r,a){this.sx=Math.max(1,o|0),this.sy=Math.max(1,r|0),this.sz=Math.max(1,a|0),this.strideZ=this.sx,this.strideY=this.sx*this.sz,this.data=new Uint32Array(this.sx*this.sy*this.sz)}inBounds(o,r,a){return o>=0&&o<this.sx&&r>=0&&r<this.sy&&a>=0&&a<this.sz}index(o,r,a){return o+this.strideZ*a+this.strideY*r}clearAll(){return this.data.fill(0),this}clone(){const o=new Je(this.sx,this.sy,this.sz);return o.data.set(this.data),o}set(o,r,a,t,i){const n=o|0,l=r|0,c=a|0;if(n<0||n>=this.sx||l<0||l>=this.sy||c<0||c>=this.sz)return this;const d=ao(t,i);return d!==null&&(this.data[n+this.strideZ*c+this.strideY*l]=d),this}get(o,r,a){const t=o|0,i=r|0,n=a|0;return t<0||t>=this.sx||i<0||i>=this.sy||n<0||n>=this.sz?0:this.data[t+this.strideZ*n+this.strideY*i]}_applyAt(o,r,a,t,i,n){const l=typeof t=="function"?t(o,r,a,n):t,c=ao(l,i);c!==null&&(this.data[o+this.strideZ*a+this.strideY*r]=c)}box(o,r,a,t,i,n,l,c){const d=Math.max(0,Math.floor(Math.min(o,t))),m=Math.min(this.sx-1,Math.floor(Math.max(o,t))),u=Math.max(0,Math.floor(Math.min(r,i))),v=Math.min(this.sy-1,Math.floor(Math.max(r,i))),M=Math.max(0,Math.floor(Math.min(a,n))),p=Math.min(this.sz-1,Math.floor(Math.max(a,n)));if(d>m||u>v||M>p)return this;if(typeof l!="function"){const S=ao(l,c);if(S===null)return this;for(let w=u;w<=v;w++){const F=this.strideY*w;for(let R=M;R<=p;R++){let b=F+this.strideZ*R+d;for(let h=d;h<=m;h++,b++)this.data[b]=S}}return this}for(let S=u;S<=v;S++)for(let w=M;w<=p;w++)for(let F=d;F<=m;F++)this._applyAt(F,S,w,l,c);return this}sphere(o,r,a,t,i,n){if(t<=0)return this;const l=t*t,c=Math.max(0,Math.floor(o-t)),d=Math.min(this.sx-1,Math.ceil(o+t)),m=Math.max(0,Math.floor(r-t)),u=Math.min(this.sy-1,Math.ceil(r+t)),v=Math.max(0,Math.floor(a-t)),M=Math.min(this.sz-1,Math.ceil(a+t));for(let p=m;p<=u;p++){const S=p-r,w=S*S;for(let F=v;F<=M;F++){const R=F-a,b=w+R*R;if(!(b>l))for(let h=c;h<=d;h++){const x=h-o;x*x+b<=l&&this._applyAt(h,p,F,i,n)}}}return this}ellipsoid(o,r,a,t,i,n,l,c){const d=1/Math.max(.001,Math.abs(t)),m=1/Math.max(.001,Math.abs(i)),u=1/Math.max(.001,Math.abs(n)),v=Math.max(0,Math.floor(o-Math.abs(t))),M=Math.min(this.sx-1,Math.ceil(o+Math.abs(t))),p=Math.max(0,Math.floor(r-Math.abs(i))),S=Math.min(this.sy-1,Math.ceil(r+Math.abs(i))),w=Math.max(0,Math.floor(a-Math.abs(n))),F=Math.min(this.sz-1,Math.ceil(a+Math.abs(n)));for(let R=p;R<=S;R++){const b=(R-r)*m,h=b*b;if(!(h>1))for(let x=w;x<=F;x++){const W=(x-a)*u,C=h+W*W;if(!(C>1))for(let s=v;s<=M;s++){const A=(s-o)*d;A*A+C<=1&&this._applyAt(s,R,x,l,c)}}}return this}cylinder(o,r,a,t,i,n,l,c){let d=i,m=n,u=l,v=c;typeof n!="number"&&(m=i,u=n,v=l);const M=Math.min(a,t),p=Math.max(a,t),S=a<=t?d:m,w=a<=t?m:d,F=Math.max(0,Math.floor(M)),R=Math.min(this.sy-1,Math.floor(p));if(Math.max(S,w)<0||F>R)return this;const h=Math.max(1e-5,p-M);for(let x=F;x<=R;x++){const W=Math.min(1,Math.max(0,(x-M)/h)),C=S+(w-S)*W;if(C<0)continue;const s=C*C,A=Math.max(0,Math.floor(o-C)),D=Math.min(this.sx-1,Math.ceil(o+C)),T=Math.max(0,Math.floor(r-C)),U=Math.min(this.sz-1,Math.ceil(r+C));for(let N=T;N<=U;N++){const B=N-r,oe=B*B;if(!(oe>s))for(let L=A;L<=D;L++){const $=L-o;$*$+oe<=s&&this._applyAt(L,x,N,u,v)}}}return this}cone(o,r,a,t,i,n,l,c){return typeof n!="number"?this.cylinder(o,r,a,t,i,0,n,l):this.cylinder(o,r,a,t,i,n,l,c)}carve(o,r,a,t,i,n){return this.box(o,r,a,t,i,n,0)}archBridge(o,r,a,t,i,n,l,c){let d=Math.floor(Math.min(o,a)),m=Math.floor(Math.max(o,a)),u=Math.floor(Math.min(r,t)),v=Math.floor(Math.max(r,t));m-d<3&&v-u>=3?(d-=3,m+=3):v-u<3&&(u-=3,v+=3);const M=m-d>=v-u,p=M?d:u,S=M?m:v,w=M?u:d,F=M?v:m,R=.5*(p+S),b=Math.max(0,Math.floor(Math.min(i,n))),h=Math.min(this.sy-1,Math.floor(Math.max(i,n))),x=Math.min(this.sy-1,h+3),W=Math.min(this.sy-1,h+4),C=Math.max(1.5,Math.min(l,.44*(S-p))),A=Math.max(b+1,h-2)-C,D=C*C,T=(C+1.75)*(C+1.75),N=c!==void 0?c:k((E,_,q,O)=>{const I=(E*73856093^_*19349663^q*83492791)&255;return O==="voussoir"?I>128?9275520:8222832:O==="deck"?I>150?7762539:6907230:O==="parapet"?I>120?8683640:7565160:I>128?7236195:6315094},"defaultStone"),B=Math.max(0,p),oe=Math.min((M?this.sx:this.sz)-1,S),L=Math.max(0,w),$=Math.min((M?this.sz:this.sx)-1,F);for(let E=B;E<=oe;E++){const _=E-R,q=_*_,O=(E-p)%6===0||E===S;for(let I=L;I<=$;I++){const ce=I===w||I===F,he=M?E:I,ge=M?I:E;for(let te=b;te<=h;te++){const ve=te-A,we=q+ve*ve,De=te>=A&&we<D,Ie=te<A&&Math.abs(_)<C;if(De||Ie)continue;let Fe="pier";te===h?Fe="deck":te>=A-1&&we<=T&&Math.abs(_)<=C+1.8&&(Fe="voussoir"),this._applyAt(he,te,ge,N,void 0,Fe)}if(ce){const te=O?W:x;for(let ve=h+1;ve<=te;ve++)!O&&ve===x&&(E-p)%3===1||this._applyAt(he,ve,ge,N,void 0,"parapet")}}}return this}line(o,r,a,t,i,n,l=.5,c,d){const m=t-o,u=i-r,v=n-a,M=m*m+u*u+v*v;if(l<=.65||M<1e-6){const C=Math.max(1,Math.ceil(Math.sqrt(M)*2.5));for(let s=0;s<=C;s++){const A=s/C,D=Math.round(o+m*A),T=Math.round(r+u*A),U=Math.round(a+v*A);this.inBounds(D,T,U)&&this._applyAt(D,T,U,c,d)}return this}const p=l*l,S=Math.ceil(l),w=Math.max(0,Math.floor(Math.min(o,t)-S)),F=Math.min(this.sx-1,Math.ceil(Math.max(o,t)+S)),R=Math.max(0,Math.floor(Math.min(r,i)-S)),b=Math.min(this.sy-1,Math.ceil(Math.max(r,i)+S)),h=Math.max(0,Math.floor(Math.min(a,n)-S)),x=Math.min(this.sz-1,Math.ceil(Math.max(a,n)+S)),W=1/M;for(let C=R;C<=b;C++){const s=C-r;for(let A=h;A<=x;A++){const D=A-a;for(let T=w;T<=F;T++){const U=T-o;let N=(U*m+s*u+D*v)*W;N<0?N=0:N>1&&(N=1);const B=U-m*N,oe=s-u*N,L=D-v*N;B*B+oe*oe+L*L<=p&&this._applyAt(T,C,A,c,d)}}}return this}};k(Je,"MicroVoxelVolume");let no=Je;const xo=class xo{constructor(o=1024){this.quadCount=0,this.capacityQuads=Math.max(64,o),this.positions=new Float32Array(this.capacityQuads*12),this.normals=new Float32Array(this.capacityQuads*12),this.colors=new Float32Array(this.capacityQuads*12),this.uvs=new Float32Array(this.capacityQuads*8),this.metals=new Float32Array(this.capacityQuads*4),this.cavities=new Float32Array(this.capacityQuads*4),this.indices=new Uint32Array(this.capacityQuads*6)}reset(){this.quadCount=0}_ensureCapacity(o){if(o<=this.capacityQuads)return;let r=this.capacityQuads*2;for(;r<o;)r*=2;const a=this.quadCount,t=k((i,n,l)=>{const c=new i(r*l);return a>0&&c.set(n.subarray(0,a*l)),c},"grow");this.positions=t(Float32Array,this.positions,12),this.normals=t(Float32Array,this.normals,12),this.colors=t(Float32Array,this.colors,12),this.uvs=t(Float32Array,this.uvs,8),this.metals=t(Float32Array,this.metals,4),this.cavities=t(Float32Array,this.cavities,4),this.indices=t(Uint32Array,this.indices,6),this.capacityQuads=r}pushQuad(o,r,a,t,i,n,l,c,d,m,u,v,M,p,S,w,F,R){const b=this.quadCount;b+1>this.capacityQuads&&this._ensureCapacity(b+1);const h=b*4,x=b*12,W=b*8,C=b*6,s=this.positions,A=this.normals,D=this.colors,T=this.uvs,U=this.metals,N=this.cavities,B=this.indices;if(s[x]=o[0],s[x+1]=o[1],s[x+2]=o[2],s[x+3]=r[0],s[x+4]=r[1],s[x+5]=r[2],s[x+6]=a[0],s[x+7]=a[1],s[x+8]=a[2],s[x+9]=t[0],s[x+10]=t[1],s[x+11]=t[2],A[x]=i,A[x+1]=n,A[x+2]=l,A[x+3]=i,A[x+4]=n,A[x+5]=l,A[x+6]=i,A[x+7]=n,A[x+8]=l,A[x+9]=i,A[x+10]=n,A[x+11]=l,U[h]=F,U[h+1]=F,U[h+2]=F,U[h+3]=F,R)N[h]=0,N[h+1]=0,N[h+2]=0,N[h+3]=0;else{const _=1.4285714285714286,q=(1-u)*_,O=(1-v)*_,I=(1-M)*_,ce=(1-p)*_;N[h]=q<=0?0:q>=1?1:q,N[h+1]=O<=0?0:O>=1?1:O,N[h+2]=I<=0?0:I>=1?1:I,N[h+3]=ce<=0?0:ce>=1?1:ce}const oe=R?.84+.16*u:u,L=R?.84+.16*v:v,$=R?.84+.16*M:M,E=R?.84+.16*p:p;D[x]=c*oe,D[x+1]=d*oe,D[x+2]=m*oe,D[x+3]=c*L,D[x+4]=d*L,D[x+5]=m*L,D[x+6]=c*$,D[x+7]=d*$,D[x+8]=m*$,D[x+9]=c*E,D[x+10]=d*E,D[x+11]=m*E,T[W]=0,T[W+1]=0,T[W+2]=S,T[W+3]=0,T[W+4]=S,T[W+5]=w,T[W+6]=0,T[W+7]=w,u+M<v+p?(B[C]=h,B[C+1]=h+1,B[C+2]=h+3,B[C+3]=h+1,B[C+4]=h+2,B[C+5]=h+3):(B[C]=h,B[C+1]=h+1,B[C+2]=h+2,B[C+3]=h,B[C+4]=h+2,B[C+5]=h+3),this.quadCount=b+1}toBufferGeometry(){const o=new oa,r=this.quadCount*4,a=this.quadCount*6;if(o.setAttribute("position",new Ae(this.positions.slice(0,r*3),3)),o.setAttribute("normal",new Ae(this.normals.slice(0,r*3),3)),o.setAttribute("color",new Ae(this.colors.slice(0,r*3),3)),o.setAttribute("uv",new Ae(this.uvs.slice(0,r*2),2)),o.setAttribute("aMetal",new Ae(this.metals.slice(0,r),1)),o.setAttribute("aCavity",new Ae(this.cavities.slice(0,r),1)),r<=65535){const t=new Uint16Array(a),i=this.indices;for(let n=0;n<a;n++)t[n]=i[n];o.setIndex(new Ae(t,1))}else o.setIndex(new Ae(this.indices.slice(0,a),1));return o.computeBoundingBox(),o.computeBoundingSphere(),o}};k(xo,"DynamicMeshBuffers");let qe=xo;const po=class po{constructor(o=4096,r=4096,a=512){this.solidBuf=new qe(r),this.emissiveBuf=new qe(a),this.sliceCapacity=Math.max(256,o),this.maskKey=new Uint32Array(this.sliceCapacity),this.maskAO=new Uint8Array(this.sliceCapacity),this.maskRawRGB=new Uint32Array(this.sliceCapacity),this.dims=new Int32Array(3),this.pos=new Int32Array(3),this.air=new Int32Array(3),this.p0=new Float64Array(3),this.p1=new Float64Array(3),this.p2=new Float64Array(3),this.p3=new Float64Array(3)}prepare(o){if(this.solidBuf.reset(),this.emissiveBuf.reset(),o>this.sliceCapacity){let r=this.sliceCapacity*2;for(;r<o;)r*=2;this.maskKey=new Uint32Array(r),this.maskAO=new Uint8Array(r),this.maskRawRGB=new Uint32Array(r),this.sliceCapacity=r}else this.maskKey.fill(0,0,o)}};k(po,"GreedyMesherScratchWorkspace");let mo=po;const fa=4,Ke=[];function xa(e){let o;return Ke.length>0?o=Ke.pop():o=new mo(Math.max(256,e),1024,128),o.prepare(e),o}k(xa,"acquireScratchWorkspace");function da(e){e&&(e.solidBuf.reset(),e.emissiveBuf.reset(),Ke.length<fa&&Ke.push(e))}k(da,"releaseScratchWorkspace");function Ue(e,o,r){return e&&o?3:e+o+r}k(Ue,"computeCornerAOIndex");function zo(e,o=uo,r={x:0,y:0,z:0}){const a=e.sx|0,t=e.sy|0,i=e.sz|0,n=e.strideZ|0,l=e.strideY|0,c=e.data,d=c instanceof Uint32Array&&n===a&&l===a*i,m=r?.x??0,u=r?.y??0,v=r?.z??0,M=Math.max(a*t,t*i,a*i),p=xa(M);try{const S=p.solidBuf,w=p.emissiveBuf,F=p.maskKey,R=p.maskAO,b=p.maskRawRGB,h=p.dims;h[0]=a,h[1]=t,h[2]=i;const x=p.p0,W=p.p1,C=p.p2,s=p.p3,A=p.pos,D=p.air;let T=0;for(let E=0;E<6;E++){const _=ua[E],q=_.dAxis,O=_.uAxis,I=_.vAxis,ce=_.step,he=_.planeOffset,ge=_.normal,te=ge[0],ve=ge[1],we=ge[2],De=ca[E],Ie=De[0],Fe=De[1],$e=De[2],eo=h[q],de=h[O],J=h[I],ee=de*J,X=O===0?1:0,Q=O===1?1:0,re=O===2?1:0,ae=I===0?1:0,ie=I===1?1:0,le=I===2?1:0;for(let We=0;We<eo;We++){let Le=!1;for(let se=0;se<J;se++){const ue=se*de;for(let Se=0;Se<de;Se++){const Ce=ue+Se;A[q]=We,A[O]=Se,A[I]=se;const be=A[0],ke=A[1],ne=A[2],me=d?c[be+n*ne+l*ke]:e.get(be,ke,ne);if(me===0){F[Ce]=0;continue}D[0]=be,D[1]=ke,D[2]=ne,D[q]=We+ce;const Y=D[0],Z=D[1],j=D[2];if((d?Y>=0&&Y<a&&Z>=0&&Z<t&&j>=0&&j<i?c[Y+n*j+l*Z]:0:e.get(Y,Z,j))!==0){F[Ce]=0;continue}Le=!0,T++;let Ne=0,Te=0,Be=0,ze=0,He=0,Ge=0,fe=0,Me=0;if(d){if(Y>=0&&Y<a&&Z>=0&&Z<t&&j>=0&&j<i){let z=Y-X,H=Z-Q,G=j-re;z>=0&&z<a&&H>=0&&H<t&&G>=0&&G<i&&(Ne=c[z+n*G+l*H]!==0?1:0),z=Y+X,H=Z+Q,G=j+re,z>=0&&z<a&&H>=0&&H<t&&G>=0&&G<i&&(Te=c[z+n*G+l*H]!==0?1:0),z=Y-ae,H=Z-ie,G=j-le,z>=0&&z<a&&H>=0&&H<t&&G>=0&&G<i&&(Be=c[z+n*G+l*H]!==0?1:0),z=Y+ae,H=Z+ie,G=j+le,z>=0&&z<a&&H>=0&&H<t&&G>=0&&G<i&&(ze=c[z+n*G+l*H]!==0?1:0),z=Y-X-ae,H=Z-Q-ie,G=j-re-le,z>=0&&z<a&&H>=0&&H<t&&G>=0&&G<i&&(He=c[z+n*G+l*H]!==0?1:0),z=Y+X-ae,H=Z+Q-ie,G=j+re-le,z>=0&&z<a&&H>=0&&H<t&&G>=0&&G<i&&(Ge=c[z+n*G+l*H]!==0?1:0),z=Y+X+ae,H=Z+Q+ie,G=j+re+le,z>=0&&z<a&&H>=0&&H<t&&G>=0&&G<i&&(fe=c[z+n*G+l*H]!==0?1:0),z=Y-X+ae,H=Z-Q+ie,G=j-re+le,z>=0&&z<a&&H>=0&&H<t&&G>=0&&G<i&&(Me=c[z+n*G+l*H]!==0?1:0)}}else Ne=e.get(Y-X,Z-Q,j-re)!==0?1:0,Te=e.get(Y+X,Z+Q,j+re)!==0?1:0,Be=e.get(Y-ae,Z-ie,j-le)!==0?1:0,ze=e.get(Y+ae,Z+ie,j+le)!==0?1:0,He=e.get(Y-X-ae,Z-Q-ie,j-re-le)!==0?1:0,Ge=e.get(Y+X-ae,Z+Q-ie,j+re-le)!==0?1:0,fe=e.get(Y+X+ae,Z+Q+ie,j+re+le)!==0?1:0,Me=e.get(Y-X+ae,Z-Q+ie,j-re+le)!==0?1:0;const Ee=Ue(Ne,Be,He),Vo=Ue(Te,Be,Ge),Uo=Ue(Te,ze,fe),_o=Ue(Ne,ze,Me),Xo=me>>>24&3,Yo=me>>>16&255,Zo=me>>>8&255,jo=me&255;F[Ce]=(1073741824|Xo<<24|(Yo&252)<<16|(Zo&252)<<8|jo&252)>>>0,R[Ce]=Ee|Vo<<2|Uo<<4|_o<<6,b[Ce]=me}}if(!Le)continue;const Re=We+he;for(let se=0;se<J;se++)for(let ue=0;ue<de;){const Se=se*de+ue,Ce=F[Se];if(Ce===0){ue++;continue}const be=R[Se],ke=b[Se];let ne=1;for(;ue+ne<de&&F[Se+ne]===Ce&&R[Se+ne]===be;)ne++;let me=1;e:for(;se+me<J;){const fe=(se+me)*de+ue;for(let Me=0;Me<ne;Me++)if(F[fe+Me]!==Ce||R[fe+Me]!==be)break e;me++}for(let fe=0;fe<me;fe++){const Me=(se+fe)*de+ue;for(let Ee=0;Ee<ne;Ee++)F[Me+Ee]=0}x[q]=Re,x[O]=ue,x[I]=se,W[q]=Re,W[O]=ue+ne,W[I]=se,C[q]=Re,C[O]=ue+ne,C[I]=se+me,s[q]=Re,s[O]=ue,s[I]=se+me,x[0]=x[0]*o+m,x[1]=x[1]*o+u,x[2]=x[2]*o+v,W[0]=W[0]*o+m,W[1]=W[1]*o+u,W[2]=W[2]*o+v,C[0]=C[0]*o+m,C[1]=C[1]*o+u,C[2]=C[2]*o+v,s[0]=s[0]*o+m,s[1]=s[1]*o+u,s[2]=s[2]*o+v;const Y=ke>>>24&3,Z=Ye[ke>>>16&255],j=Ye[ke>>>8&255],oo=Ye[ke&255],Ne=Ve[be&3],Te=Ve[be>>>2&3],Be=Ve[be>>>4&3],ze=Ve[be>>>6&3],He=ne*o,Ge=me*o;if(Y===Wo)w.pushQuad(x,W,C,s,te,ve,we,Z*1.25,j*1.22,oo*1.15,Ne,Te,Be,ze,He,Ge,0,!0);else{const fe=Y===Fo?1:0;S.pushQuad(x,W,C,s,te,ve,we,Z*Ie,j*Fe,oo*$e,Ne,Te,Be,ze,He,Ge,fe,!1)}ue+=ne}F.fill(0,0,ee)}}const U=S.quadCount,N=w.quadCount,B=S.toBufferGeometry(),oe=N>0,L=oe?w.toBufferGeometry():void 0;L&&wo(L);const $=U+N;return{geometry:B,emissiveGeometry:L,hasEmissive:oe,stats:{solidQuads:U,emissiveQuads:N,rawExposedFaces:T,reductionRatio:T>0?1-$/T:0}}}finally{da(p)}}k(zo,"buildGreedyVoxelGeometry");function Ho(e={}){const o=new Jo({vertexColors:!0,roughness:.8,metalness:.05,flatShading:!1,...e});o.userData=o.userData||{},o.userData.seasonUniforms=f,o.userData.lightingUniforms=g,je.add(o),o.addEventListener("dispose",()=>{je.delete(o)});const r=ia(o);return o.customProgramCacheKey=()=>"cinder-voxel-pbr-lantern-1",o.onBeforeCompile=a=>{a.uniforms.uSeasonId=f.uSeasonId,a.uniforms.uSeasonWeights=f.uSeasonWeights,a.uniforms.uSnowAccumulation=f.uSnowAccumulation,a.uniforms.uWetnessGloss=f.uWetnessGloss,a.uniforms.uSurfaceWetness=f.uSurfaceWetness,a.uniforms.uFrostRimIntensity=f.uFrostRimIntensity,a.uniforms.uLightningFlash=f.uLightningFlash,a.uniforms.uSakuraBloomRatio=f.uSakuraBloomRatio,a.uniforms.uManaSporeRim=f.uManaSporeRim,a.uniforms.uEclipseTint=f.uEclipseTint,a.uniforms.uManaSporeColor=f.uManaSporeColor,a.uniforms.uEclipseCrimsonColor=f.uEclipseCrimsonColor,a.uniforms.uSubterraneanWarmHearthBoost=f.uSubterraneanWarmHearthBoost,a.uniforms.uSubterraneanBiolumRim=f.uSubterraneanBiolumRim,a.uniforms.uSubterraneanBiolumColor=f.uSubterraneanBiolumColor,a.uniforms.uSubterraneanHearthColor=f.uSubterraneanHearthColor,a.uniforms.uSeasonTime=f.uTime,a.uniforms.uShadowContrast=g.uShadowContrast,a.uniforms.uMicroTextureStrength=g.uMicroTextureStrength,a.uniforms.uAmbientShadowFloor=g.uAmbientShadowFloor,a.uniforms.uSunDirection=g.uSunDirection,a.uniforms.uHasCustomSunDir=g.uHasCustomSunDir,a.uniforms.uHostileSurfaceGloom=g.uHostileSurfaceGloom,a.uniforms.uSkyBounceColor=g.uSkyBounceColor,a.uniforms.uGroundBounceColor=g.uGroundBounceColor,a.uniforms.uHemiWrapStrength=g.uHemiWrapStrength,a.uniforms.uHorizonBounceStrength=g.uHorizonBounceStrength,a.uniforms.uGroundBounceStrength=g.uGroundBounceStrength,a.uniforms.uShadowedAlbedoFloor=g.uShadowedAlbedoFloor,a.uniforms.uHeightFogColor=g.uHeightFogColor,a.uniforms.uHeightFogParams=g.uHeightFogParams,o.userData.shader=a,a.vertexShader=a.vertexShader.replace("#include <common>",`#include <common>
attribute float aMetal;
attribute float aCavity;
varying float vVoxelMetal;
varying float vMatKind;
varying float vAO;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vLocalPos;
varying vec3 vLocalNormal;`).replace("#include <project_vertex>",`#include <project_vertex>
vec4 mvxWorld = vec4( transformed, 1.0 );
vec3 mvxNorm = objectNormal;
#ifdef USE_INSTANCING
  mvxWorld = instanceMatrix * mvxWorld;
  mvxNorm = mat3( instanceMatrix ) * mvxNorm;
#endif
vWorldPos = ( modelMatrix * mvxWorld ).xyz;
vWorldNormal = normalize( mat3( modelMatrix ) * mvxNorm );
vLocalPos = transformed;
vLocalNormal = normalize( objectNormal );
vVoxelMetal = aMetal;
vMatKind = aMetal;
vAO = clamp( 1.0 - aCavity, 0.0, 1.0 );`),a.fragmentShader=a.fragmentShader.replace("#include <common>",`#include <common>
uniform float uSeasonId;
uniform vec4 uSeasonWeights;
uniform float uSnowAccumulation;
uniform float uWetnessGloss;
uniform float uSurfaceWetness;
uniform float uFrostRimIntensity;
uniform float uLightningFlash;
uniform float uSakuraBloomRatio;
uniform float uManaSporeRim;
uniform float uEclipseTint;
uniform vec3 uManaSporeColor;
uniform vec3 uEclipseCrimsonColor;
uniform float uSubterraneanWarmHearthBoost;
uniform float uSubterraneanBiolumRim;
uniform vec3 uSubterraneanBiolumColor;
uniform vec3 uSubterraneanHearthColor;
uniform float uSeasonTime;

uniform float uShadowContrast;
uniform float uMicroTextureStrength;
uniform float uAmbientShadowFloor;
uniform vec3 uSunDirection;
uniform float uHasCustomSunDir;
uniform float uHostileSurfaceGloom;
uniform vec3 uSkyBounceColor;
uniform vec3 uGroundBounceColor;
uniform float uHemiWrapStrength;
uniform float uHorizonBounceStrength;
uniform float uGroundBounceStrength;
uniform float uShadowedAlbedoFloor;
uniform vec3 uHeightFogColor;
uniform vec4 uHeightFogParams;

varying float vVoxelMetal;
varying float vMatKind;
varying float vAO;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vLocalPos;
varying vec3 vLocalNormal;

float mvxHash21( vec2 p ) {
  vec3 p3 = fract( vec3( p.xyx ) * vec3( 0.1031, 0.1030, 0.0973 ) );
  p3 += dot( p3, p3.yzx + 33.33 );
  return fract( ( p3.x + p3.y ) * p3.z );
}

float mvxHash31( vec3 p3 ) {
  p3 = fract( p3 * vec3( 0.1031, 0.1030, 0.0973 ) );
  p3 += dot( p3, p3.yxz + 33.33 );
  return fract( ( p3.x + p3.y ) * p3.z );
}

float mvxNoise2( vec2 p ) {
  vec2 i = floor( p );
  vec2 f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  float a = mvxHash21( i );
  float b = mvxHash21( i + vec2( 1.0, 0.0 ) );
  float c = mvxHash21( i + vec2( 0.0, 1.0 ) );
  float d = mvxHash21( i + vec2( 1.0, 1.0 ) );
  return mix( mix( a, b, f.x ), mix( c, d, f.x ), f.y );
}

float mvxNoise3( vec3 p ) {
  vec3 i = floor( p );
  vec3 f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  float n000 = mvxHash31( i );
  float n100 = mvxHash31( i + vec3( 1.0, 0.0, 0.0 ) );
  float n010 = mvxHash31( i + vec3( 0.0, 1.0, 0.0 ) );
  float n110 = mvxHash31( i + vec3( 1.0, 1.0, 0.0 ) );
  float n001 = mvxHash31( i + vec3( 0.0, 0.0, 1.0 ) );
  float n101 = mvxHash31( i + vec3( 1.0, 0.0, 1.0 ) );
  float n011 = mvxHash31( i + vec3( 0.0, 1.0, 1.0 ) );
  float n111 = mvxHash31( i + vec3( 1.0, 1.0, 1.0 ) );
  vec4 nz = mix(
    vec4( n000, n100, n010, n110 ),
    vec4( n001, n101, n011, n111 ),
    f.z
  );
  vec2 ny = mix( nz.xy, nz.zw, f.y );
  return mix( ny.x, ny.y, f.x );
}

// 2D Hexagonal Columnar Basalt Grid Helper:
// Returns vec2(edgeDistInHexUnits [0..0.5], perColumnHash [0..1])
vec2 mvxHexGridDist( vec2 p ) {
  const vec2 s = vec2( 1.0, 1.7320508 );
  vec4 hC = floor( vec4( p, p - vec2( 0.5, 1.0 ) ) / s.xyxy ) + 0.5;
  vec4 h = vec4( p - hC.xy * s, p - ( hC.zw + 0.5 ) * s );
  vec4 chosen = ( dot( h.xy, h.xy ) < dot( h.zw, h.zw ) )
    ? vec4( h.xy, hC.xy )
    : vec4( h.zw, hC.zw + 0.5 );
  vec2 a = abs( chosen.xy );
  float hexCenterDist = max( dot( a, s * 0.5 ), a.x );
  float edgeDist = max( 0.5 - hexCenterDist, 0.0 );
  return vec2( edgeDist, mvxHash21( chosen.zw ) );
}

// V17 Zero-Texture True 3-Plane Tri-Planar Micro-Grain Sampler (eliminates 45-deg bevel UV stretching)
float mvxTriplanarNoise2( vec3 pos, vec3 triW, vec2 freq ) {
  float nX = mvxNoise2( pos.zy * freq );
  float nY = mvxNoise2( pos.xz * freq );
  float nZ = mvxNoise2( pos.xy * freq );
  return nX * triW.x + nY * triW.y + nZ * triW.z;
}`).replace("#include <color_fragment>",`#include <color_fragment>
float mvxRawAO = clamp( vAO, 0.0, 1.0 );
// Unbake linear vertex AO factor [0.30..1.0] when aCavity > 0 (exact 1.0 identity when aCavity == 0)
// so material hue classification is pure and final outgoing light obeys the power-1.85 cavity AO curve.
float mvxVertexBakedAO = mix( 0.30, 1.0, mvxRawAO );
diffuseColor.rgb /= max( mvxVertexBakedAO, 0.22 );

float mvxMetal = clamp( vMatKind, 0.0, 1.0 );
float mvxMatte = 1.0 - mvxMetal;
float mvxTargetRough = 0.82;
float mvxTargetMetal = mix( 0.04, 0.86, mvxMetal );
float mvxReliefH = 0.0;
float mvxSnowMask = 0.0;
float mvxWetEff = 0.0;
float mvxWetRippleSpec = 0.0;
float mvxPuddleMask = 0.0;
float mvxSubsurfaceMask = 0.0;
float mvxSlopeSpecMask = 0.0;
float mvxGlazeFresnelMask = 0.0;
float mvxWoodSheenMask = 0.0;
float mvxSurfaceCrevice = 0.0;
float mvxArchCreviceWeight = 0.78;
float mvxFoliageWeight = 0.0;
float mvxNaturalSurfaceWeight = 0.0;

vec3 mvxWN = normalize( vWorldNormal );

// Multi-Band Procedural Mipmap LOD (keeps stone plaza masonry & roof tiles crisp across Royal Capital views):
float mvxTexStr = clamp( uMicroTextureStrength, 0.0, 2.5 );
float mvxCamDist = distance( cameraPosition, vWorldPos );
float mvxMacroLod = ( 1.0 - smoothstep( 68.0, 125.0, mvxCamDist ) ) * mvxTexStr;
float mvxMidLod = ( 1.0 - smoothstep( 32.0, 72.0, mvxCamDist ) ) * mvxTexStr;
float mvxDistLod = ( 1.0 - smoothstep( 18.0, 44.0, mvxCamDist ) ) * mvxTexStr;
float mvxVoxelKerf = 0.0;

// Lock static world terrain, walls, plazas & buildings to vWorldPos (seamless Triplanar 3D world projection),
// while locking rotating props/characters (waterwheels, articulated limbs) to local space.
float mvxAxisAlign = smoothstep( 0.90, 0.992, max( abs( mvxWN.x ), max( abs( mvxWN.y ), abs( mvxWN.z ) ) ) );
vec3 mvxPos = mix( vLocalPos, vWorldPos, mvxAxisAlign );
vec3 mvxN = normalize( mix( vLocalNormal, mvxWN, mvxAxisAlign ) );
vec3 mvxAbsN = abs( mvxN );

// Seamless 3D Triplanar Blend Weights & Orthogonal World Planes (zero UV stretching on any face or slope)
vec3 mvxTriW = pow( max( mvxAbsN, vec3( 0.0001 ) ), vec3( 4.0 ) );
mvxTriW /= max( mvxTriW.x + mvxTriW.y + mvxTriW.z, 0.0001 );
vec2 mvxPlaneM = mvxPos.zy * mvxTriW.x + mvxPos.xz * mvxTriW.y + mvxPos.xy * mvxTriW.z;
float mvxFootprintM = clamp( max( length( dFdx( mvxPlaneM ) ), length( dFdy( mvxPlaneM ) ) ), 0.0005, 0.35 );
float mvxMacroFade = ( 1.0 - smoothstep( 0.11, 0.28, mvxFootprintM ) ) * clamp( mvxMacroLod, 0.0, 1.6 );
float mvxMidFade = ( 1.0 - smoothstep( 0.045, 0.125, mvxFootprintM ) ) * clamp( mvxMidLod, 0.0, 1.6 );
float mvxMicroFade = ( 1.0 - smoothstep( 0.020, 0.068, mvxFootprintM ) ) * clamp( mvxDistLod, 0.0, 1.6 );

// =========================================================================
// V14-1. ZERO-REMESH FOUR-SEASON ADAPTIVE VEGETATION COLORATION
// =========================================================================
vec3 mvxBaseSrgb = pow( max( diffuseColor.rgb, vec3( 0.0001 ) ), vec3( 0.4545 ) );
float mvxBaseMaxC = max( mvxBaseSrgb.r, max( mvxBaseSrgb.g, mvxBaseSrgb.b ) );
float mvxBaseMinC = min( mvxBaseSrgb.r, min( mvxBaseSrgb.g, mvxBaseSrgb.b ) );
float mvxBaseSat = ( mvxBaseMaxC - mvxBaseMinC ) / max( mvxBaseMaxC, 0.001 );

float mvxSeasonSum = max( uSeasonWeights.x + uSeasonWeights.y + uSeasonWeights.z + uSeasonWeights.w, 0.0001 );
vec4 mvxSW = uSeasonWeights / mvxSeasonSum; // x: Spring, y: Summer, z: Autumn, w: Winter

// Separate Elven Emerald-Jade Glazed Roof Tiles (high cyan-blue vs low red) from Chlorophyll Green Foliage
float mvxEmeraldCeramicPre = smoothstep( 1.95, 2.75, mvxBaseSrgb.b / max( mvxBaseSrgb.r, 0.004 ) )
  * step( mvxBaseSrgb.r * 1.45, mvxBaseSrgb.g )
  * smoothstep( 0.56, 0.72, mvxBaseSat )
  * mvxMatte;

// Detect Green Foliage (Meadow Turf / Moss / Ferns / Conifer Pine / Elder Canopy)
float mvxGreenVeg = step( mvxBaseSrgb.r * 1.04, mvxBaseSrgb.g )
  * step( mvxBaseSrgb.b * 1.14, mvxBaseSrgb.g )
  * ( 1.0 - mvxEmeraldCeramicPre )
  * mvxMatte;
float mvxEvergreenPine = mvxGreenVeg * ( 1.0 - smoothstep( 0.50, 0.62, mvxBaseSrgb.r / max( mvxBaseSrgb.g, 0.001 ) ) );
float mvxGreenBroadOrTurf = mvxGreenVeg * ( 1.0 - mvxEvergreenPine );
float mvxElevatedGreenCrown = mvxGreenBroadOrTurf
  * smoothstep( 4.2, 6.4, vWorldPos.y )
  * smoothstep( 0.35, 0.52, mvxBaseSat );
float mvxMeadowTurf = mvxGreenBroadOrTurf * ( 1.0 - mvxElevatedGreenCrown );

// Detect Golden-Amber / Crimson-Maple Broadleaf Tree Canopies
float mvxAutumnOakCanopy = smoothstep( 0.78, 0.86, mvxBaseSat )
  * smoothstep( 1.02, 1.12, mvxBaseSrgb.r / max( mvxBaseSrgb.g, 0.001 ) )
  * smoothstep( 2.48, 2.88, mvxBaseSrgb.g / max( mvxBaseSrgb.b, 0.003 ) )
  * smoothstep( 0.18, 0.28, mvxBaseMaxC )
  * ( 1.0 - smoothstep( 0.88, 0.96, mvxBaseSrgb.r ) )
  * ( 1.0 - mvxGreenVeg )
  * mvxMatte;

float mvxBroadleafCanopy = clamp( max( mvxAutumnOakCanopy, mvxElevatedGreenCrown ), 0.0, 1.0 );

if ( mvxBroadleafCanopy > 0.005 ) {
  float treeCrownHash = mvxNoise3( vWorldPos * 0.14 + vec3( 4.1, 1.7, 6.3 ) );
  float boughPuff = mvxNoise3( vWorldPos * 1.65 );
  float canopyTier = clamp( ( mvxBaseMaxC - 0.18 ) / 0.68, 0.0, 1.0 );
  float aoShadeScale = clamp( mvxBaseMaxC / max( mix( 0.32, 0.86, canopyTier ), 0.08 ), 0.36, 1.16 );

  float sakuraMask = smoothstep(
    1.0 - uSakuraBloomRatio - 0.12,
    1.0 - uSakuraBloomRatio + 0.12,
    treeCrownHash + ( boughPuff - 0.5 ) * 0.24
  );
  vec3 springSproutSrgb = mix(
    vec3( 0.24, 0.52, 0.18 ),
    vec3( 0.54, 0.82, 0.32 ),
    clamp( canopyTier * 0.82 + boughPuff * 0.22, 0.0, 1.0 )
  );
  vec3 springSakuraSrgb = mix(
    vec3( 0.78, 0.45, 0.57 ),
    vec3( 0.95, 0.84, 0.89 ),
    clamp( canopyTier * 0.78 + boughPuff * 0.28, 0.0, 1.0 )
  );
  vec3 springCanopySrgb = mix( springSproutSrgb, springSakuraSrgb, sakuraMask );

  vec3 summerCanopySrgb = mix(
    vec3( 0.14, 0.36, 0.16 ),
    vec3( 0.32, 0.61, 0.23 ),
    clamp( canopyTier * 0.84 + boughPuff * 0.18, 0.0, 1.0 )
  );

  vec3 autumnMapleSrgb = mix(
    vec3( 0.62, 0.19, 0.09 ),
    vec3( 0.90, 0.66, 0.09 ),
    clamp( canopyTier * 0.76 + treeCrownHash * 0.28, 0.0, 1.0 )
  );
  vec3 autumnCanopySrgb = mix( autumnMapleSrgb, mvxBaseSrgb, mvxAutumnOakCanopy * 0.82 );

  vec3 winterCanopySrgb = mix(
    vec3( 0.18, 0.29, 0.28 ),
    vec3( 0.42, 0.54, 0.55 ),
    clamp( canopyTier * 0.76 + boughPuff * 0.24, 0.0, 1.0 )
  );

  vec3 blendedCanopySrgb = (
    springCanopySrgb * mvxSW.x +
    summerCanopySrgb * mvxSW.y +
    autumnCanopySrgb * mvxSW.z +
    winterCanopySrgb * mvxSW.w
  ) * mix( aoShadeScale, 1.0, 0.28 );

  vec3 blendedCanopyLin = pow( max( blendedCanopySrgb, vec3( 0.001 ) ), vec3( 2.2 ) );
  diffuseColor.rgb = mix( diffuseColor.rgb, blendedCanopyLin, mvxBroadleafCanopy );
}

if ( mvxMeadowTurf > 0.005 ) {
  vec3 turfSpring = diffuseColor.rgb * vec3( 0.78, 1.22, 0.76 );
  vec3 turfSummer = diffuseColor.rgb * vec3( 0.70, 1.12, 0.66 );
  vec3 turfAutumn = diffuseColor.rgb;
  float turfLuma = dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
  vec3 turfWinter = mix( diffuseColor.rgb * vec3( 0.68, 0.86, 0.96 ), vec3( turfLuma ) * vec3( 0.74, 0.86, 0.92 ), 0.48 );

  if ( mvxSW.x > 0.15 && mvxDistLod > 0.1 && mvxWN.y > 0.65 ) {
    float fallenPetal = step( 0.968, mvxHash31( floor( mvxPos / 0.065 ) ) ) * clamp( mvxDistLod, 0.0, 1.0 );
    turfSpring = mix( turfSpring, vec3( 0.82, 0.52, 0.64 ), fallenPetal * 0.72 );
  }

  vec3 seasonalTurf = turfSpring * mvxSW.x + turfSummer * mvxSW.y + turfAutumn * mvxSW.z + turfWinter * mvxSW.w;
  diffuseColor.rgb = mix( diffuseColor.rgb, seasonalTurf, mvxMeadowTurf );
}

if ( mvxEvergreenPine > 0.005 ) {
  vec3 pineTint =
    vec3( 0.90, 1.14, 0.88 ) * mvxSW.x +
    vec3( 0.85, 1.05, 0.85 ) * mvxSW.y +
    vec3( 1.00, 1.00, 1.00 ) * mvxSW.z +
    vec3( 0.80, 0.96, 1.16 ) * mvxSW.w;
  vec3 pineCol = diffuseColor.rgb * pineTint + vec3( 0.032, 0.048, 0.065 ) * ( mvxSW.w * uFrostRimIntensity * clamp( mvxWN.y * 0.5 + 0.5, 0.0, 1.0 ) );
  diffuseColor.rgb = mix( diffuseColor.rgb, pineCol, mvxEvergreenPine );
}

// =========================================================================
// V14-2. PROCEDURAL 3D TRIPLANAR PBR MICRO-GRAIN & ROUGHNESS/METALNESS SPLIT
// =========================================================================
{
  vec3 mvxSrgb = pow( max( diffuseColor.rgb, vec3( 0.0001 ) ), vec3( 0.4545 ) );
  float mvxMaxC = max( mvxSrgb.r, max( mvxSrgb.g, mvxSrgb.b ) );
  float mvxMinC = min( mvxSrgb.r, min( mvxSrgb.g, mvxSrgb.b ) );
  float mvxSat = ( mvxMaxC - mvxMinC ) / max( mvxMaxC, 0.001 );

  // 1) Grass, Moss & Tree Canopy Foliage -> High Roughness (0.88 ~ 0.96) + Subsurface Canopy Wrap
  float mvxIsGrass = step( mvxSrgb.r * 1.05, mvxSrgb.g )
    * step( mvxSrgb.b * 1.13, mvxSrgb.g )
    * ( 1.0 - mvxEmeraldCeramicPre )
    * mvxMatte;
  float mvxIsFoliage = clamp( max( mvxIsGrass, max( mvxBroadleafCanopy, mvxEvergreenPine ) ), 0.0, 1.0 );

  // 2) Gilded Brass / Bronze Architectural Finials & Forged Metal -> Low Roughness (0.28 ~ 0.44) + High Metalness
  float mvxGildedBrass = smoothstep( 0.68, 0.84, mvxSat )
    * smoothstep( 0.72, 0.88, mvxSrgb.r )
    * smoothstep( 1.14, 1.48, mvxSrgb.r / max( mvxSrgb.g, 0.002 ) )
    * smoothstep( 2.40, 3.60, mvxSrgb.g / max( mvxSrgb.b, 0.002 ) )
    * ( 1.0 - mvxIsFoliage )
    * mvxMatte;
  float mvxEffMetal = clamp( max( mvxMetal, mvxGildedBrass * 0.82 ), 0.0, 1.0 );

  // 3) Glazed Ceramic Roof Tiles (Cobalt Blue, Sapphire, Crimson, Emerald Glaze, Copper-Terracotta) -> Roughness 0.30 ~ 0.46
  float mvxCobaltGlaze = smoothstep( 1.28, 1.52, mvxSrgb.b / max( mvxSrgb.r, 0.004 ) )
    * smoothstep( 1.12, 1.32, mvxSrgb.b / max( mvxSrgb.g, 0.004 ) )
    * smoothstep( 0.42, 0.60, mvxSat );
  float mvxCrimsonGlaze = smoothstep( 1.92, 2.45, mvxSrgb.r / max( mvxSrgb.g, 0.004 ) )
    * smoothstep( 1.45, 1.95, mvxSrgb.r / max( mvxSrgb.b, 0.004 ) )
    * smoothstep( 0.56, 0.74, mvxSat );
  float mvxTerracottaGlaze = step( 0.34, mvxAbsN.y )
    * smoothstep( 0.54, 0.68, mvxSat )
    * smoothstep( 1.62, 2.08, mvxSrgb.r / max( mvxSrgb.g, 0.003 ) )
    * smoothstep( 1.45, 1.95, mvxSrgb.g / max( mvxSrgb.b, 0.003 ) );
  float mvxIsGlazedTile = clamp(
    max( max( mvxCobaltGlaze, mvxCrimsonGlaze ), max( mvxEmeraldCeramicPre, mvxTerracottaGlaze ) ),
    0.0,
    1.0
  ) * ( 1.0 - mvxIsFoliage ) * ( 1.0 - mvxEffMetal );

  // 4) Loamy Soil & Dirt Paths -> High Roughness (0.88 ~ 0.95)
  float mvxIsSoil = smoothstep( 0.10, 0.18, mvxSat )
    * ( 1.0 - smoothstep( 0.32, 0.42, mvxSat ) )
    * smoothstep( 1.04, 1.16, mvxSrgb.r / max( mvxSrgb.g, 0.002 ) )
    * smoothstep( 1.06, 1.22, mvxSrgb.g / max( mvxSrgb.b, 0.002 ) )
    * ( 1.0 - smoothstep( 0.50, 0.62, mvxMaxC ) )
    * ( 1.0 - mvxIsFoliage )
    * ( 1.0 - mvxIsGlazedTile )
    * ( 1.0 - mvxEffMetal );

  // 4B) V17 Matte Terracotta Tiles & Weathered Slate Shingles (low-saturation harmonized medieval roofs)
  float mvxPitchedRoofGate = smoothstep( 0.28, 0.56, mvxAbsN.y ) * smoothstep( 2.2, 3.8, vWorldPos.y );
  float mvxMatteTerracottaTile = mvxPitchedRoofGate
    * smoothstep( 0.18, 0.30, mvxSat )
    * ( 1.0 - smoothstep( 0.54, 0.66, mvxSat ) )
    * smoothstep( 1.26, 1.48, mvxSrgb.r / max( mvxSrgb.g, 0.003 ) )
    * smoothstep( 1.10, 1.30, mvxSrgb.g / max( mvxSrgb.b, 0.003 ) )
    * smoothstep( 0.22, 0.32, mvxMaxC );
  float mvxWeatheredSlateRoof = mvxPitchedRoofGate
    * ( 1.0 - smoothstep( 0.22, 0.34, mvxSat ) )
    * smoothstep( 0.98, 1.09, mvxSrgb.b / max( mvxSrgb.r, 0.003 ) )
    * smoothstep( 0.18, 0.26, mvxMaxC )
    * ( 1.0 - smoothstep( 0.46, 0.56, mvxMaxC ) );
  float mvxIsRoofTileSlate = clamp( max( mvxMatteTerracottaTile, mvxWeatheredSlateRoof ), 0.0, 1.0 )
    * ( 1.0 - mvxIsFoliage )
    * ( 1.0 - mvxIsGlazedTile )
    * ( 1.0 - mvxEffMetal );

  // 5) Timber / Half-Timber Dark Oak Beams / Planks / Wood Shingles -> Roughness (0.62 ~ 0.75) + Warm Wax Sheen
  float mvxWarmTimber = smoothstep( 0.24, 0.38, mvxSat )
    * ( 1.0 - smoothstep( 0.74, 0.88, mvxSat ) )
    * smoothstep( 1.12, 1.28, mvxSrgb.r / max( mvxSrgb.g, 0.002 ) )
    * ( 1.0 - smoothstep( 2.15, 2.55, mvxSrgb.r / max( mvxSrgb.g, 0.002 ) ) )
    * smoothstep( 1.14, 1.32, mvxSrgb.g / max( mvxSrgb.b, 0.002 ) )
    * smoothstep( 0.08, 0.15, mvxMaxC )
    * ( 1.0 - smoothstep( 0.68, 0.80, mvxMaxC ) );
  float mvxIsWood = clamp( mvxWarmTimber, 0.0, 1.0 )
    * ( 1.0 - mvxIsFoliage )
    * ( 1.0 - mvxIsGlazedTile )
    * ( 1.0 - mvxIsRoofTileSlate * 0.90 )
    * ( 1.0 - mvxEffMetal )
    * ( 1.0 - mvxIsSoil * 0.75 );

  // 6) Cut Stone / Curtain Walls / Plaza Flagstones & Pale Dressed Limestone/Plaster -> Roughness (0.74 ~ 0.88)
  float mvxLowSatMineral = ( 1.0 - smoothstep( 0.24, 0.38, mvxSat ) )
    * ( 1.0 - mvxIsFoliage )
    * ( 1.0 - mvxIsWood )
    * ( 1.0 - mvxIsGlazedTile )
    * ( 1.0 - mvxIsRoofTileSlate * 0.88 )
    * ( 1.0 - mvxEffMetal )
    * ( 1.0 - mvxIsSoil * 0.80 );
  float mvxIsPlaster = mvxLowSatMineral * smoothstep( 0.80, 0.90, mvxMaxC );
  float mvxIsStone = mvxLowSatMineral * ( 1.0 - mvxIsPlaster * 0.72 );

  // Temper overly bright pale stone/plaster (> 0.60 sRGB) against bloom threshold while preserving mineral depth
  float mvxBrightStoneDamp = smoothstep( 0.58, 0.88, mvxMaxC ) * max( mvxIsStone, mvxIsPlaster );
  diffuseColor.rgb *= ( 1.0 - mvxBrightStoneDamp * 0.14 );

  // Establish baseline physical PBR Roughness & Metalness per classified material family
  mvxTargetRough = 0.81;
  mvxTargetRough = mix( mvxTargetRough, 0.81, mvxIsStone );
  mvxTargetRough = mix( mvxTargetRough, 0.85, mvxIsPlaster );
  mvxTargetRough = mix( mvxTargetRough, 0.91, mvxIsSoil );
  mvxTargetRough = mix( mvxTargetRough, 0.92, mvxIsFoliage );
  mvxTargetRough = mix( mvxTargetRough, 0.68, mvxIsWood );
  mvxTargetRough = mix( mvxTargetRough, 0.36, mvxIsGlazedTile );
  mvxTargetRough = mix( mvxTargetRough, 0.33, mvxEffMetal );

  mvxTargetMetal = mix( 0.03, 0.18, mvxIsGlazedTile );
  mvxTargetMetal = mix( mvxTargetMetal, 0.84, mvxEffMetal );

  // Shared multi-scale 3D world-space mineral / organic noise fields
  float mvxFineW = smoothstep( 0.15, 0.55, mvxMicroFade );
  float mvxGrain2cm = ( mvxFineW > 0.01 )
    ? ( mvxNoise3( mvxPos * 48.0 ) - 0.5 ) * mvxFineW
    : 0.0;
  float mvxGrain6cm = ( mvxMidFade > 0.01 )
    ? ( mvxNoise3( mvxPos * 16.5 ) - 0.5 ) * clamp( mvxMidFade, 0.0, 1.3 )
    : 0.0;
  float mvxMacroNoise = ( mvxMacroFade > 0.01 )
    ? ( mvxNoise3( mvxPos * 3.1 ) - 0.5 )
    : 0.0;

  // --- A. Stone / Curtain Walls / Plaza Flagstones: Staggered Mortar Grooves & Granite Mineral Grain ---
  if ( mvxIsStone > 0.01 && mvxMacroFade > 0.002 ) {
    float isHorizPlaza = mvxTriW.y;
    // Differentiate dressed architectural masonry / Tier-1 imperial ashlar flagstones from dark wild rock & crushed-gravel roads
    float gravelSuppress = step( 0.72, mvxWN.y )
      * smoothstep( 0.08, 0.15, mvxSat )
      * ( 1.0 - smoothstep( 0.54, 0.62, mvxMaxC ) )
      * smoothstep( 1.03, 1.11, mvxSrgb.r / max( mvxSrgb.b, 0.002 ) );
    float archMasonryW = smoothstep( 0.28, 0.46, mvxMaxC ) * ( 1.0 - gravelSuppress * 0.86 );

    // Triplanar Staggered Running-Bond Stone Blocks:
    // Horizontal plazas & terraces: 0.68m x 0.44m flagstones; Vertical walls & risers: 0.62m x 0.31m ashlar courses
    vec2 blockScale = mix( vec2( 0.62, 0.31 ), vec2( 0.68, 0.44 ), step( 0.5, isHorizPlaza ) );
    float courseRow = floor( mvxPlaneM.y / blockScale.y );
    float courseStagger = mod( courseRow, 2.0 ) * 0.5 * blockScale.x;
    vec2 stoneUV = vec2( ( mvxPlaneM.x + courseStagger ) / blockScale.x, mvxPlaneM.y / blockScale.y );
    vec2 stoneCell = floor( stoneUV );
    vec2 stoneFrac = fract( stoneUV );

    // Subtle hand-dressed stone edge chatter + derivative-filtered anti-aliased mortar groove (0.024m width)
    float edgeChatter = mvxGrain6cm * 0.012;
    vec2 edgeDistM = min( stoneFrac, 1.0 - stoneFrac ) * blockScale + edgeChatter;
    float minJointM = min( edgeDistM.x, edgeDistM.y );
    float aaWidth = clamp( mvxFootprintM * 0.85, 0.004, 0.042 );
    float mortarGroove = ( 1.0 - smoothstep( 0.011, 0.022 + aaWidth, minJointM ) )
      * archMasonryW
      * clamp( mvxMacroFade, 0.0, 1.25 );
    float stoneChiselLip = smoothstep( 0.016, 0.036 + aaWidth * 0.5, minJointM )
      * ( 1.0 - smoothstep( 0.038, 0.072 + aaWidth, minJointM ) )
      * archMasonryW
      * clamp( mvxMidFade, 0.0, 1.2 );

    // Per-block subtle quarry tone variation + granite mineral speckle & cliff sedimentary strata
    float blockHash = mvxHash21( stoneCell + vec2( courseRow * 0.37, 11.3 ) );
    float blockTone = ( blockHash - 0.5 ) * 0.11 * archMasonryW * clamp( mvxMacroFade, 0.0, 1.2 );
    float strataBand = ( mvxNoise3( vec3( mvxPos.x * 2.4, mvxPos.y * 9.5 + mvxGrain6cm * 1.2, mvxPos.z * 2.4 ) ) - 0.5 )
      * ( 1.0 - isHorizPlaza ) * ( 1.0 - archMasonryW * 0.45 );
    float triSandPore = mvxMidFade < .01 ? 0. : ( mvxTriplanarNoise2( mvxPos, mvxTriW, vec2( 26.0, 26.0 ) ) - 0.5 ) * clamp( mvxMidFade, 0.0, 1.25 );
    float graniteSpeck = mvxGrain2cm * 0.78 + mvxGrain6cm * 0.52 + triSandPore * 0.42 + mvxMacroNoise * 0.22 * clamp( mvxMacroFade, 0.0, 1.0 );

    float stoneAlbedoMod = 1.0
      + blockTone
      + graniteSpeck * 0.135
      + strataBand * 0.10 * clamp( mvxMidFade, 0.0, 1.2 )
      + stoneChiselLip * 0.045
      - mortarGroove * 0.235;
    vec3 mortarCoolTint = mix( vec3( 1.0 ), vec3( 0.92, 0.94, 0.98 ), mortarGroove * 0.55 );
    diffuseColor.rgb *= mix( vec3( 1.0 ), clamp( stoneAlbedoMod, 0.68, 1.15 ) * mortarCoolTint, mvxIsStone );

    // Dynamic Stone Roughness tightly distributed in [0.74 ~ 0.88]
    float mineralGlint = smoothstep( 0.18, 0.44, graniteSpeck ) * ( 1.0 - mortarGroove );
    float stoneRough = clamp(
      0.81 + mortarGroove * 0.07 - mineralGlint * 0.07 - stoneChiselLip * 0.03 + ( 0.5 - blockHash ) * 0.03,
      0.74,
      0.88
    );
    mvxTargetRough = mix( mvxTargetRough, stoneRough, mvxIsStone );

    mvxReliefH += mvxIsStone * (
      graniteSpeck * 0.0135
      + strataBand * 0.0085 * clamp( mvxMidFade, 0.0, 1.2 )
      + stoneChiselLip * 0.0038
      - mortarGroove * 0.0095
      + blockTone * 0.0030
    );
    mvxSurfaceCrevice = max( mvxSurfaceCrevice, mvxIsStone * mortarGroove * 0.85 );
    mvxSlopeSpecMask = max( mvxSlopeSpecMask, mvxIsStone * ( 0.34 + 0.38 * stoneChiselLip ) * ( 1.0 - mortarGroove ) );
  }

  // --- B. Hand-Troweled Lime Plaster & Dressed Pale Limestone Upper Walls ---
  if ( mvxIsPlaster > 0.01 && mvxMacroFade > 0.002 ) {
    float plasterStucco = ( mvxNoise3( mvxPos * 19.0 ) - 0.5 ) * clamp( mvxMidFade, 0.0, 1.2 )
      + mvxGrain2cm * 0.48
      + mvxMacroNoise * 0.24 * clamp( mvxMacroFade, 0.0, 1.0 );
    diffuseColor.rgb *= 1.0 + plasterStucco * 0.085 * mvxIsPlaster;
    float plasterRough = clamp( 0.84 - plasterStucco * 0.05, 0.78, 0.88 );
    mvxTargetRough = mix( mvxTargetRough, plasterRough, mvxIsPlaster );
    mvxReliefH += mvxIsPlaster * plasterStucco * 0.0075;
    mvxSubsurfaceMask = max( mvxSubsurfaceMask, mvxIsPlaster * 0.18 );
  }

  // --- C. Timber / Half-Timber Beams / Wood Shingles: Anisotropic Wood Fibers & Oiled Edge Sheen ---
  if ( mvxIsWood > 0.01 && mvxMacroFade > 0.002 ) {
    float isRoofOrDeck = step( 0.42, mvxAbsN.y );
    // Choose fiber orientation: vertical posts vs horizontal beams/planks
    vec2 woodUv = mvxPlaneM;
    float ringWarp = ( mvxNoise2( woodUv * vec2( 1.8, 6.5 ) ) - 0.5 ) * 0.85;
    float fiberPhase = woodUv.y / 0.042 + ringWarp;
    float fiberWave = sin( fiberPhase * 6.2831853 ) * 0.5 + 0.5;
    float fineFiber = ( mvxMidFade > 0.01 )
      ? mvxNoise2( vec2( woodUv.x * 4.5, woodUv.y * 28.0 ) )
      : 0.5;
    float woodGrain = ( fiberWave * 0.56 + fineFiber * 0.44 - 0.5 ) * clamp( mvxMidFade, 0.35 * mvxMacroFade, 1.35 );

    // Plank / Shingle course seams (visible from overview & close-up)
    float plankPitch = mix( 0.25, 0.16, isRoofOrDeck );
    float plankRow = floor( woodUv.y / plankPitch );
    float plankStagger = mod( plankRow, 2.0 ) * 0.22;
    vec2 shingleUV = vec2( ( woodUv.x + plankStagger ) / 0.36, woodUv.y / plankPitch );
    vec2 shingleF = fract( shingleUV );
    float woodAa = clamp( mvxFootprintM * 0.75, 0.005, 0.045 );
    float plankGroove = ( 1.0 - smoothstep( 0.006, 0.022 + woodAa, min( shingleF.y, 1.0 - shingleF.y ) * plankPitch ) )
      * clamp( mvxMacroFade, 0.0, 1.2 );
    float lapShadow = ( 1.0 - smoothstep( 0.0, 0.18, shingleF.y ) ) * isRoofOrDeck * clamp( mvxMidFade, 0.0, 1.2 );
    float lapWaxLip = smoothstep( 0.12, 0.24, shingleF.y )
      * ( 1.0 - smoothstep( 0.25, 0.40, shingleF.y ) )
      * isRoofOrDeck
      * clamp( mvxMidFade, 0.0, 1.2 );
    float boardTone = ( mvxHash21( floor( shingleUV ) ) - 0.5 ) * 0.09 * clamp( mvxMacroFade, 0.0, 1.15 );

    float woodMod = 1.0
      + woodGrain * 0.165
      + boardTone
      + lapWaxLip * 0.065
      - plankGroove * 0.165
      - lapShadow * 0.185;
    diffuseColor.rgb *= mix( 1.0, clamp( woodMod, 0.68, 1.15 ), mvxIsWood );

    // Dynamic Timber Roughness in [0.62 ~ 0.75] with warm oiled-wood sheen on fiber crests
    float woodRough = clamp(
      0.69 - fiberWave * 0.05 - lapWaxLip * 0.04 + plankGroove * 0.05 + lapShadow * 0.04,
      0.62,
      0.75
    );
    mvxTargetRough = mix( mvxTargetRough, woodRough, mvxIsWood );
    mvxReliefH += mvxIsWood * (
      woodGrain * 0.0155
      + lapWaxLip * 0.0028
      - plankGroove * 0.0060
      - lapShadow * 0.0055
    );
    mvxWoodSheenMask = max( mvxWoodSheenMask, mvxIsWood * ( 0.65 + 0.35 * fiberWave ) * ( 1.0 - plankGroove ) );
    mvxSurfaceCrevice = max( mvxSurfaceCrevice, mvxIsWood * max( plankGroove, lapShadow ) * 0.72 );
    mvxSlopeSpecMask = max( mvxSlopeSpecMask, mvxIsWood * 0.58 * ( 1.0 - plankGroove ) );
  }

  // --- C2. V17 Matte Terracotta Tiles & Weathered Slate Shingles: Imbricated Overlap & Weathering ---
  if ( mvxIsRoofTileSlate > 0.01 && mvxMacroFade > 0.002 ) {
    float tileCoursePitch = 0.22;
    float tileWidthPitch = 0.19;
    float tRow = floor( mvxPlaneM.y / tileCoursePitch );
    float tStagger = mod( tRow, 2.0 ) * 0.5 * tileWidthPitch;
    vec2 roofUv = vec2( ( mvxPlaneM.x + tStagger ) / tileWidthPitch, mvxPlaneM.y / tileCoursePitch );
    vec2 roofF = fract( roofUv );
    float roofAa = clamp( mvxFootprintM * 0.72, 0.005, 0.048 );

    float sideGap = ( 1.0 - smoothstep( 0.004, 0.018 + roofAa, min( roofF.x, 1.0 - roofF.x ) * tileWidthPitch ) )
      * clamp( mvxMacroFade, 0.0, 1.2 );
    float courseLapShadow = ( 1.0 - smoothstep( 0.0, 0.22 + roofAa, roofF.y ) )
      * clamp( mvxMacroFade, 0.0, 1.25 );
    float courseLipHighlight = smoothstep( 0.16, 0.28, roofF.y )
      * ( 1.0 - smoothstep( 0.30, 0.46, roofF.y ) )
      * clamp( mvxMidFade, 0.35 * mvxMacroFade, 1.2 );

    // Tri-planar laminar slate cleavage striations & weathered kiln grain
    float slateStriation = ( mvxTriplanarNoise2( mvxPos, mvxTriW, vec2( 11.0, 36.0 ) ) - 0.5 )
      * clamp( mvxMidFade, 0.25 * mvxMacroFade, 1.25 );
    float tileVar = ( mvxHash21( floor( roofUv ) ) - 0.5 ) * 0.10 * clamp( mvxMacroFade, 0.0, 1.15 );

    float roofAlbedoMod = 1.0
      + tileVar
      + slateStriation * 0.125
      + mvxGrain2cm * 0.085
      + courseLipHighlight * 0.070
      - sideGap * 0.185
      - courseLapShadow * 0.225;
    diffuseColor.rgb *= mix( 1.0, clamp( roofAlbedoMod, 0.64, 1.16 ), mvxIsRoofTileSlate );

    float slateOrTerraRough = mix( 0.72, 0.60, mvxWeatheredSlateRoof );
    float roofTileRough = clamp(
      slateOrTerraRough - courseLipHighlight * 0.08 + courseLapShadow * 0.10 + slateStriation * 0.05,
      0.50,
      0.84
    );
    mvxTargetRough = mix( mvxTargetRough, roofTileRough, mvxIsRoofTileSlate );
    mvxReliefH += mvxIsRoofTileSlate * (
      slateStriation * 0.0115
      + courseLipHighlight * 0.0042
      - sideGap * 0.0068
      - courseLapShadow * 0.0082
    );
    mvxSurfaceCrevice = max( mvxSurfaceCrevice, mvxIsRoofTileSlate * max( sideGap * 0.75, courseLapShadow * 0.88 ) );
    mvxSlopeSpecMask = max( mvxSlopeSpecMask, mvxIsRoofTileSlate * ( 0.44 + 0.36 * courseLipHighlight ) );
    mvxGlazeFresnelMask = max( mvxGlazeFresnelMask, mvxWeatheredSlateRoof * 0.28 * ( 1.0 - courseLapShadow ) );
  }

  // --- D. Glazed Ceramic Roof Tiles (Cobalt, Crimson, Emerald, Copper-Terracotta): Barrel Ribs & Fresnel Glaze ---
  if ( mvxIsGlazedTile > 0.01 && mvxMacroFade > 0.002 ) {
    // Barrel-tile (-/-) lateral sinusoidal ribs (0.20m pitch) + overlapped 0.25m horizontal courses
    float ribPhase = fract( mvxPlaneM.x / 0.20 );
    float barrelArch = sin( ribPhase * 3.14159265 ); // 0 at tile valley, 1 at rounded glazed crown
    float courseF = fract( mvxPlaneM.y / 0.25 );
    float tileAa = clamp( mvxFootprintM * 0.65, 0.006, 0.050 );
    float valleySeam = ( 1.0 - smoothstep( 0.0, 0.16 + tileAa, min( ribPhase, 1.0 - ribPhase ) ) )
      * clamp( mvxMacroFade, 0.0, 1.2 );
    float courseUnderShadow = ( 1.0 - smoothstep( 0.0, 0.19 + tileAa, courseF ) )
      * clamp( mvxMacroFade, 0.0, 1.2 );
    float glazeLipCatch = smoothstep( 0.14, 0.26, courseF )
      * ( 1.0 - smoothstep( 0.27, 0.42, courseF ) )
      * clamp( mvxMidFade, 0.35 * mvxMacroFade, 1.2 );
    float kilnVar = ( mvxHash21( floor( vec2( mvxPlaneM.x / 0.20, mvxPlaneM.y / 0.25 ) ) ) - 0.5 )
      * 0.085 * clamp( mvxMacroFade, 0.0, 1.15 );

    float glazeMod = 1.0
      + ( barrelArch - 0.55 ) * 0.13 * clamp( mvxMidFade, 0.45 * mvxMacroFade, 1.2 )
      + kilnVar
      + glazeLipCatch * 0.075
      - valleySeam * 0.175
      - courseUnderShadow * 0.215;
    diffuseColor.rgb *= mix( 1.0, clamp( glazeMod, 0.66, 1.16 ), mvxIsGlazedTile );

    // Glazed Roof Tile Roughness in [0.28 ~ 0.46]
    float glazeRough = clamp(
      0.34 - barrelArch * 0.06 + valleySeam * 0.08 + courseUnderShadow * 0.07,
      0.28,
      0.46
    );
    mvxTargetRough = mix( mvxTargetRough, glazeRough, mvxIsGlazedTile );
    mvxReliefH += mvxIsGlazedTile * (
      ( barrelArch - 0.5 ) * 0.0115 * clamp( mvxMidFade, 0.40 * mvxMacroFade, 1.2 )
      + glazeLipCatch * 0.0032
      - valleySeam * 0.0062
      - courseUnderShadow * 0.0068
    );
    mvxGlazeFresnelMask = max( mvxGlazeFresnelMask, mvxIsGlazedTile * ( 0.45 + 0.55 * barrelArch ) * ( 1.0 - courseUnderShadow * 0.7 ) );
    mvxSurfaceCrevice = max( mvxSurfaceCrevice, mvxIsGlazedTile * max( valleySeam, courseUnderShadow ) * 0.80 );
    mvxSlopeSpecMask = max( mvxSlopeSpecMask, mvxIsGlazedTile * 0.92 );
  }

  // --- E. Forged Iron / Steel / Bronze / Gilded Finials: Brushed Hammered Metal & Cold/Gold Specular ---
  if ( mvxEffMetal > 0.01 ) {
    float brushedAniso = ( mvxNoise3( mvxPos * vec3( 34.0, 14.0, 34.0 ) ) - 0.5 ) * clamp( mvxMidFade, 0.0, 1.3 );
    float hammerFacet = ( mvxNoise3( mvxPos * 9.5 ) - 0.5 ) * clamp( mvxMacroFade, 0.0, 1.15 );
    float metalMod = 1.0 + brushedAniso * 0.085 + hammerFacet * 0.055;
    diffuseColor.rgb *= mix( 1.0, clamp( metalMod, 0.84, 1.14 ), mvxEffMetal );

    // Forged Metal Roughness tightly in [0.28 ~ 0.46]
    float metalRough = clamp( 0.34 + brushedAniso * 0.09 - hammerFacet * 0.04, 0.28, 0.46 );
    mvxTargetRough = mix( mvxTargetRough, metalRough, mvxEffMetal );
    mvxReliefH += mvxEffMetal * ( brushedAniso * 0.0055 + hammerFacet * 0.0042 );
    mvxGlazeFresnelMask = max( mvxGlazeFresnelMask, mvxEffMetal * 0.96 );
    mvxSlopeSpecMask = max( mvxSlopeSpecMask, mvxEffMetal * 0.96 );
  }

  // --- F. Grass / Foliage / Canopy Leaves: Soft Velvety Matte (Roughness 0.88 ~ 0.96) + Subsurface Wrap ---
  if ( mvxIsFoliage > 0.01 ) {
    float tuftCluster = ( mvxNoise3( mvxPos * 10.5 ) - 0.5 ) * clamp( mvxMidFade, 0.25 * mvxMacroFade, 1.25 );
    float macroPatch = ( mvxNoise3( mvxPos * 1.95 ) - 0.5 ) * clamp( mvxMacroFade, 0.0, 1.15 );
    float triBladeMicro = ( mvxTriplanarNoise2( mvxPos, mvxTriW, vec2( 24.0, 24.0 ) ) - 0.5 ) * clamp( mvxMidFade, 0.0, 1.25 );
    float leafVelvet = mvxGrain2cm * 0.55 + mvxGrain6cm * 0.45 + tuftCluster * 0.45 + triBladeMicro * 0.38;

    vec3 lushTint = mix(
      vec3( 0.92, 0.96, 0.93 ),
      vec3( 1.08, 1.06, 0.90 ),
      clamp( 0.5 + leafVelvet * 0.85 + macroPatch * 0.48, 0.0, 1.0 )
    );
    diffuseColor.rgb *= mix( vec3( 1.0 ), lushTint * ( 1.0 + macroPatch * 0.11 ), mvxIsFoliage );

    float foliageRough = clamp( 0.92 - leafVelvet * 0.04, 0.88, 0.96 );
    mvxTargetRough = mix( mvxTargetRough, foliageRough, mvxIsFoliage );
    mvxReliefH += mvxIsFoliage * ( leafVelvet * 0.0110 + tuftCluster * 0.0048 );
    mvxSubsurfaceMask = max( mvxSubsurfaceMask, mvxIsFoliage * 0.95 );
  }

  // --- G. Loamy Soil / Underdeveloped Tier-4 Mud Tracks & Crushed-Gravel Tier-2/3 Wagon Roads ---
  float mvxHorizGround = smoothstep( 0.68, 0.90, mvxWN.y );
  float mvxIsCoastalSand = ( 1.0 - smoothstep( 3.95, 5.65, vWorldPos.y ) )
    * smoothstep( 0.44, 0.72, mvxWN.y )
    * smoothstep( 0.13, 0.23, mvxSat )
    * ( 1.0 - smoothstep( 0.54, 0.66, mvxSat ) )
    * smoothstep( 0.48, 0.62, mvxMaxC )
    * smoothstep( 1.03, 1.12, mvxSrgb.r / max( mvxSrgb.g, 0.002 ) )
    * ( 1.0 - smoothstep( 1.40, 1.56, mvxSrgb.r / max( mvxSrgb.g, 0.002 ) ) )
    * smoothstep( 1.12, 1.28, mvxSrgb.g / max( mvxSrgb.b, 0.002 ) )
    * ( 1.0 - mvxIsFoliage )
    * ( 1.0 - mvxIsGlazedTile )
    * ( 1.0 - mvxEffMetal );

  // Tier-2/3 Crushed-Gravel Wagon Road vs Tier-1 Dressed Imperial Ashlar Avenue
  float mvxIsGravelRoad = mvxHorizGround
    * smoothstep( 0.07, 0.13, mvxSat )
    * ( 1.0 - smoothstep( 0.25, 0.33, mvxSat ) )
    * smoothstep( 0.26, 0.34, mvxMaxC )
    * ( 1.0 - smoothstep( 0.56, 0.64, mvxMaxC ) )
    * smoothstep( 1.02, 1.10, mvxSrgb.r / max( mvxSrgb.b, 0.002 ) )
    * ( 1.0 - mvxIsFoliage )
    * ( 1.0 - mvxIsCoastalSand )
    * ( 1.0 - mvxIsGlazedTile )
    * ( 1.0 - mvxEffMetal );

  if ( mvxIsSoil > 0.01 && mvxIsCoastalSand < 0.65 ) {
    float effSoil = mvxIsSoil * ( 1.0 - mvxIsCoastalSand );
    float soilClod = ( mvxNoise3( mvxPos * 7.8 + vec3( 2.3, 5.1, 1.7 ) ) - 0.5 ) * clamp( mvxMidFade, 0.3 * mvxMacroFade, 1.25 );
    float soilPebble = smoothstep( 0.26, 0.45, mvxGrain2cm * 0.68 + mvxGrain6cm * 0.55 );

    // Underdeveloped Tier-4 Mud Track Wheel Ruts & Churned Hoof Micro-Troughs (derivative-filtered)
    float rutAaFade = ( 1.0 - smoothstep( 0.045, 0.135, mvxFootprintM ) ) * mvxHorizGround;
    float rutWarp = ( mvxNoise2( vWorldPos.xz * 0.85 ) - 0.5 ) * 0.55;
    float wheelRutWave = sin( ( mvxPlaneM.x + mvxPlaneM.y * 0.35 + rutWarp ) * 8.4 );
    float mudTrough = smoothstep( 0.42, 0.92, wheelRutWave ) * rutAaFade * clamp( mvxMidFade, 0.0, 1.15 );
    float soilSignal = mvxGrain2cm * 0.58 + mvxGrain6cm * 0.48 + soilClod * 0.42 - mudTrough * 0.16;

    float soilMod = 1.0 + soilSignal * 0.155 + soilPebble * 0.065 - mudTrough * 0.125;
    diffuseColor.rgb *= mix( 1.0, clamp( soilMod, 0.74, 1.15 ), effSoil );

    // Damp compacted mud-rut troughs have lower roughness (0.58~0.72) contrasting crumbly clod crests (0.90~0.96)
    float soilRough = clamp( 0.93 - soilPebble * 0.05 - mudTrough * 0.24 + soilClod * 0.04, 0.58, 0.96 );
    mvxTargetRough = mix( mvxTargetRough, soilRough, effSoil );
    mvxReliefH += effSoil * ( soilSignal * 0.0130 + soilPebble * 0.0045 - mudTrough * 0.0085 );
    mvxSurfaceCrevice = max( mvxSurfaceCrevice, effSoil * mudTrough * 0.52 );
    mvxSlopeSpecMask = max( mvxSlopeSpecMask, effSoil * mudTrough * 0.44 );
  }

  if ( mvxIsGravelRoad > 0.01 && mvxMacroFade > 0.002 ) {
    // Crushed Macadam & Angular Wagon-Road Gravel Aggregate (contrasts clean cut ashlar street flagstones)
    float gravelFineFade = 1.0 - smoothstep( 0.025, 0.085, mvxFootprintM );
    float gravelCoarse = ( mvxNoise3( mvxPos * 22.0 + vec3( 4.1, 1.3, 2.9 ) ) - 0.5 ) * clamp( mvxMidFade, 0.0, 1.25 );
    float gravelGrit = ( mvxNoise3( mvxPos * 56.0 ) - 0.5 ) * gravelFineFade * clamp( mvxMicroFade, 0.0, 1.25 );
    float angularChip = smoothstep( 0.14, 0.36, gravelCoarse * 0.65 + gravelGrit * 0.55 );
    float wagonCompactBand = smoothstep( 0.35, 0.85, sin( ( mvxPlaneM.x + mvxMacroNoise * 0.35 ) * 5.2 ) )
      * ( 1.0 - smoothstep( 0.05, 0.15, mvxFootprintM ) );

    float gravelMod = 1.0 + gravelCoarse * 0.15 + gravelGrit * 0.11 + angularChip * 0.065 - wagonCompactBand * 0.055;
    diffuseColor.rgb *= mix( 1.0, clamp( gravelMod, 0.78, 1.16 ), mvxIsGravelRoad * 0.85 );
    float gravelRough = clamp( 0.91 - wagonCompactBand * 0.11 - angularChip * 0.04 + abs( gravelCoarse ) * 0.05, 0.76, 0.95 );
    mvxTargetRough = mix( mvxTargetRough, gravelRough, mvxIsGravelRoad * 0.88 );
    mvxReliefH += mvxIsGravelRoad * ( gravelCoarse * 0.0105 + gravelGrit * 0.0065 + angularChip * 0.0035 - wagonCompactBand * 0.0038 );
    mvxSurfaceCrevice = max( mvxSurfaceCrevice, mvxIsGravelRoad * clamp( -gravelCoarse * 0.75, 0.0, 0.48 ) );
  }

  // --- G2. Coastal Golden Sand & Wet Intertidal Swash Grit (Wave Sand Ripples & Waterline Micro-Specular) ---
  if ( mvxIsCoastalSand > 0.01 ) {
    float sandRippleFade = ( 1.0 - smoothstep( 0.028, 0.095, mvxFootprintM ) ) * clamp( mvxMidFade, 0.0, 1.25 );
    float shoreSwashNoise = ( mvxNoise2( vWorldPos.xz * 0.68 + vec2( 3.4, 1.9 ) ) - 0.5 ) * 0.34;
    float rippleCoord = ( vWorldPos.x * 0.64 + vWorldPos.z * 0.77 ) * 14.5
      + ( mvxNoise2( vWorldPos.xz * 2.15 ) - 0.5 ) * 2.6;
    float sandWaveRipple = sin( rippleCoord ) * sandRippleFade;
    float sandCrest = smoothstep( 0.25, 0.92, sandWaveRipple ) * sandRippleFade;
    float shellQuartzGrit = ( mvxGrain2cm * 0.72 + mvxGrain6cm * 0.48 );

    // Intertidal Wet Zone near WATER_LEVEL_Y (2.00m ~ 2.86m)
    float tidalElev = vWorldPos.y + shoreSwashNoise;
    float intertidalWet = 1.0 - smoothstep( 2.02, 2.84, tidalElev );
    float waterlineLip = smoothstep( 2.02, 2.30, tidalElev ) * ( 1.0 - smoothstep( 2.32, 2.78, tidalElev ) );

    float sandAlbedoMod = 1.0
      + sandWaveRipple * 0.065 * ( 1.0 - intertidalWet * 0.45 )
      + sandCrest * 0.042
      + shellQuartzGrit * 0.105;
    vec3 sandTinted = diffuseColor.rgb * clamp( sandAlbedoMod, 0.84, 1.14 );
    // Wet tidal sand darkens & shifts slightly warm-amber with crisp sky-water specular film
    sandTinted *= mix( vec3( 1.0 ), vec3( 0.62, 0.60, 0.58 ), intertidalWet * 0.88 );
    diffuseColor.rgb = mix( diffuseColor.rgb, sandTinted, mvxIsCoastalSand );

    float drySandRough = clamp( 0.87 - shellQuartzGrit * 0.06 - sandCrest * 0.03, 0.78, 0.92 );
    float wetSandRough = clamp( 0.21 + ( 1.0 - waterlineLip ) * 0.11 + abs( shellQuartzGrit ) * 0.05, 0.16, 0.36 );
    mvxTargetRough = mix( mvxTargetRough, mix( drySandRough, wetSandRough, intertidalWet ), mvxIsCoastalSand );
    mvxReliefH += mvxIsCoastalSand * (
      sandWaveRipple * 0.0068 * ( 1.0 - intertidalWet * 0.52 )
      + shellQuartzGrit * 0.0052
    );
    mvxGlazeFresnelMask = max( mvxGlazeFresnelMask, mvxIsCoastalSand * clamp( intertidalWet * 0.78 + waterlineLip * 0.35, 0.0, 1.0 ) );
    mvxSlopeSpecMask = max( mvxSlopeSpecMask, mvxIsCoastalSand * ( 0.22 + intertidalWet * 0.74 ) );
  }

  // --- G3. Active Volcanic Basalt & Scorched Obsidian (Physical Hexagonal Columnar Jointing, Zero Fake Emissive Honeycomb) ---
  float mvxScorchedCharcoal = ( 1.0 - smoothstep( 0.20, 0.31, mvxMaxC ) )
    * ( 1.0 - smoothstep( 0.28, 0.42, mvxSat ) )
    * ( 1.0 - mvxIsFoliage )
    * ( 1.0 - mvxIsSoil * 0.85 )
    * ( 1.0 - mvxIsGlazedTile )
    * ( 1.0 - mvxEffMetal )
    * ( 1.0 - mvxIsCoastalSand );
  float mvxIsVolcanicBasalt = clamp( mvxScorchedCharcoal, 0.0, 1.0 );

  if ( mvxIsVolcanicBasalt > 0.01 && mvxMacroFade > 0.002 ) {
    // Project hexagonal columnar joints onto world horizontal/triplanar coordinates (0.48m prism diameter)
    vec2 hexDomain = ( mix( mvxPlaneM, vWorldPos.xz, step( 0.38, mvxAbsN.y ) ) + vec2( mvxGrain6cm * 0.028 ) ) / 0.48;
    vec2 hexInfo = mvxHexGridDist( hexDomain );
    float hexEdgeM = hexInfo.x * 0.48;
    float hexColHash = hexInfo.y;
    float hexAa = clamp( mvxFootprintM * 0.92, 0.005, 0.052 );

    float hexSeam = ( 1.0 - smoothstep( 0.008, 0.024 + hexAa, hexEdgeM ) )
      * clamp( mvxMacroFade, 0.0, 1.25 );
    float hexPrismLip = smoothstep( 0.014, 0.036 + hexAa * 0.5, hexEdgeM )
      * ( 1.0 - smoothstep( 0.038, 0.076 + hexAa, hexEdgeM ) )
      * clamp( mvxMidFade, 0.0, 1.20 );
    float basaltVesicle = ( mvxGrain2cm * 0.80 + mvxGrain6cm * 0.50 );

    float basaltTone = 1.0
      + ( hexColHash - 0.5 ) * 0.14 * clamp( mvxMacroFade, 0.0, 1.15 )
      + hexPrismLip * 0.095
      + basaltVesicle * 0.115
      - hexSeam * 0.28;
    diffuseColor.rgb *= mix( 1.0, clamp( basaltTone, 0.62, 1.20 ), mvxIsVolcanicBasalt );

    // Subtle non-emissive warm iron-oxide mineral tint strictly inside warm volcanic charcoal seams
    float warmCharBias = smoothstep( 1.08, 1.34, mvxSrgb.r / max( mvxSrgb.b, 0.004 ) );
    diffuseColor.rgb = mix(
      diffuseColor.rgb,
      vec3( 0.075, 0.024, 0.016 ),
      clamp( hexSeam * warmCharBias * mvxIsVolcanicBasalt * 0.35, 0.0, 0.45 )
    );

    float basaltRough = clamp( 0.80 - hexPrismLip * 0.10 + hexSeam * 0.10 - basaltVesicle * 0.05, 0.64, 0.94 );
    mvxTargetRough = mix( mvxTargetRough, basaltRough, mvxIsVolcanicBasalt );
    mvxReliefH += mvxIsVolcanicBasalt * (
      hexPrismLip * 0.0054
      + basaltVesicle * 0.0085
      - hexSeam * 0.0115
      + ( hexColHash - 0.5 ) * 0.0040
    );
    mvxSurfaceCrevice = max( mvxSurfaceCrevice, mvxIsVolcanicBasalt * hexSeam * 0.85 );
  }

  // --- G4. High-Altitude Glacial Snow-Rock (Snow-Crystal Micro-Glint & Cold-Blue Ice Crevasse Tones) ---
  float mvxHighAlpineGate = smoothstep( 8.2, 12.6, vWorldPos.y );
  float mvxColdRockOrIce = smoothstep( 0.94, 1.08, mvxSrgb.b / max( mvxSrgb.r, 0.003 ) )
    * ( 1.0 - smoothstep( 0.34, 0.48, mvxSat ) );
  float mvxIsGlacialSnowRock = mvxHighAlpineGate
    * mvxColdRockOrIce
    * ( 1.0 - mvxIsFoliage )
    * ( 1.0 - mvxIsWood )
    * ( 1.0 - mvxIsGlazedTile )
    * ( 1.0 - mvxEffMetal );

  if ( mvxIsGlacialSnowRock > 0.01 && mvxMacroFade > 0.002 ) {
    float iceFractureField = abs( mvxNoise3( mvxPos * 4.2 + vec3( 1.3, 2.7, 0.8 ) ) - 0.5 );
    float iceAa = clamp( mvxFootprintM * 1.15, 0.008, 0.065 );
    float glacialCrevasse = ( 1.0 - smoothstep( 0.018, 0.075 + iceAa, iceFractureField ) )
      * clamp( mvxMidFade, 0.35 * mvxMacroFade, 1.2 );
    float coldPocket = clamp( glacialCrevasse * 0.75 + ( 1.0 - mvxRawAO ) * 0.45, 0.0, 1.0 );

    // Deep cold-blue glacial crevasse shadow tinting
    vec3 glacialBlueTint = mix( vec3( 1.0 ), vec3( 0.62, 0.78, 0.98 ), coldPocket * 0.72 );
    diffuseColor.rgb *= mix( vec3( 1.0 ), glacialBlueTint, mvxIsGlacialSnowRock );

    // Derivative-filtered snow/ice crystal micro-glint
    float glacialSparkle = 0.0;
    if ( mvxMicroFade > 0.06 ) {
      vec3 gViewBin = floor( normalize( cameraPosition - vWorldPos ) * 15.0 );
      float gHash = mvxHash31( floor( mvxPos / 0.034 ) + gViewBin * 0.41 );
      glacialSparkle = smoothstep( 0.958, 0.996, gHash )
        * mvxMicroFade
        * smoothstep( 0.42, 0.85, mvxMaxC );
    }

    float glacialRough = clamp( 0.68 - glacialSparkle * 0.34 - glacialCrevasse * 0.14, 0.24, 0.82 );
    mvxTargetRough = mix( mvxTargetRough, glacialRough, mvxIsGlacialSnowRock * 0.78 );
    mvxReliefH += mvxIsGlacialSnowRock * ( -glacialCrevasse * 0.0092 + mvxGrain2cm * 0.0055 );
    mvxSurfaceCrevice = max( mvxSurfaceCrevice, mvxIsGlacialSnowRock * glacialCrevasse * 0.78 );
    mvxGlazeFresnelMask = max( mvxGlazeFresnelMask, mvxIsGlacialSnowRock * ( 0.24 + glacialSparkle * 0.68 ) );
    totalEmissiveRadiance += vec3( 0.14, 0.19, 0.27 ) * ( glacialSparkle * mvxIsGlacialSnowRock );
  }

  // --- H. Smart Material-Aware Micro-Bevel Edge Catchlight (Suppresses Natural Grass/Soil/Sand/Gravel Grid Seams by 88%) ---
  float mvxNaturalTerrain = clamp(
    max( max( mvxIsFoliage, mvxIsSoil ), max( mvxIsCoastalSand, max( mvxIsGravelRoad * 0.9, mvxIsVolcanicBasalt * 0.85 ) ) ),
    0.0,
    1.0
  );
  mvxArchCreviceWeight = clamp( 1.0 - mvxNaturalTerrain * 0.84, 0.16, 1.0 );
  float mvxCliffRockSuppress = mvxIsStone * ( 1.0 - step( 0.55, mvxAbsN.y ) * 0.45 ) * ( 1.0 - smoothstep( 0.32, 0.52, mvxMaxC ) );
  float mvxSeamAllow = clamp( 1.0 - mvxNaturalTerrain * 0.88 - mvxCliffRockSuppress * 0.68, 0.08, 1.0 );
  float mvxBevelFade = ( 1.0 - smoothstep( 0.018, 0.058, mvxFootprintM ) ) * mvxSeamAllow * clamp( mvxMidLod, 0.0, 1.35 );

  if ( mvxBevelFade > 0.002 ) {
    vec2 mvxVoxGrid = mvxPlaneM / 0.25;
    vec2 mvxVoxFrac = fract( mvxVoxGrid );
    vec2 mvxEdgeM = min( mvxVoxFrac, 1.0 - mvxVoxFrac ) * 0.25;
    float mvxMinEdgeM = min( mvxEdgeM.x, mvxEdgeM.y );

    mvxVoxelKerf = ( 1.0 - smoothstep( 0.001, 0.0058 + mvxFootprintM * 0.26, mvxMinEdgeM ) ) * mvxBevelFade;
    float mvxBevelCatch = smoothstep( 0.0030, 0.0135, mvxMinEdgeM )
      * ( 1.0 - smoothstep( 0.014, 0.028, mvxMinEdgeM ) )
      * mvxBevelFade;

    diffuseColor.rgb *= ( 1.0 - mvxVoxelKerf * 0.095 );
    mvxTargetRough = clamp( mvxTargetRough - mvxBevelCatch * ( 0.04 + 0.06 * mvxEffMetal ), 0.14, 0.97 );
    mvxReliefH += ( smoothstep( 0.0, 0.016, mvxMinEdgeM ) - 1.0 ) * 0.0052 * mvxBevelFade;
    mvxSlopeSpecMask = max( mvxSlopeSpecMask, mvxBevelCatch * 0.90 );
  }

  mvxFoliageWeight = mvxIsFoliage;
  mvxNaturalSurfaceWeight = mvxNaturalTerrain;
  mvxMetal = mvxEffMetal;
  mvxMatte = 1.0 - mvxMetal;
}

// Detect pre-baked dark terrain crevices (for external chunk geometries where aCavity == 0)
float mvxLuma = dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
float mvxDarkRockToe = ( 1.0 - smoothstep( 0.008, 0.055, mvxLuma ) ) * mvxMatte;
diffuseColor.rgb += vec3( 0.006, 0.008, 0.012 ) * mvxDarkRockToe;

float mvxGradCrease = clamp( fwidth( mvxLuma ) / max( mvxLuma, 0.045 ) * 1.85, 0.0, 1.0 )
  * ( 1.0 - smoothstep( 0.10, 0.34, mvxLuma ) );
mvxSurfaceCrevice = max( mvxSurfaceCrevice, mvxGradCrease * 0.65 );

// =========================================================================
// V18-3. REAL-TIME UPWARD-NORMAL SNOW BLANKET & SPARKLE CRYSTALS (N.y > 0.55)
// =========================================================================
if ( uSnowAccumulation > 0.001 ) {
  float snowDriftMacro = mvxNoise3( vWorldPos * 0.72 + vec3( 1.7, 0.9, 3.1 ) );
  float snowGranuleMid = mvxNoise3( mvxPos * 8.8 );
  float snowLod = clamp( mvxDistLod, 0.0, 1.0 );
  float snowFluffFine = ( snowLod > 0.04 )
    ? mix( 0.5, mvxHash31( floor( mvxPos / 0.034 ) ), snowLod )
    : 0.5;
  float snowElevBonus = smoothstep( 1.5, 24.0, vWorldPos.y ) * 0.065;
  float snowEdgeNoise = ( snowDriftMacro - 0.5 ) * 0.14
    + ( snowGranuleMid - 0.5 ) * 0.12
    + ( snowFluffFine - 0.5 ) * 0.12 * snowLod;

  // Center snow blanket threshold cleanly around upward surfaces N.y > 0.55 (roof ridges, tree crowns, rock steps)
  float snowSlopeGate = smoothstep( 0.49, 0.61, mvxWN.y + snowEdgeNoise + snowElevBonus * 0.55 );
  float snowCoverageField = 0.35 + mvxWN.y * 0.42 + snowElevBonus + snowDriftMacro * 0.20 + snowGranuleMid * 0.12
    - ( 1.0 - mvxRawAO ) * 0.14 * ( 1.0 - uSnowAccumulation * 0.68 );
  float snowDepthFill = smoothstep(
    1.0 - clamp( uSnowAccumulation * 1.20, 0.0, 1.06 ),
    1.04 - clamp( uSnowAccumulation * 0.94, 0.0, 0.96 ),
    snowCoverageField
  );
  mvxSnowMask = clamp( snowSlopeGate * snowDepthFill * smoothstep( 0.0, 0.10, uSnowAccumulation ), 0.0, 1.0 );

  if ( mvxSnowMask > 0.002 ) {
    float snowPillow = mvxNoise3( mvxPos * 5.0 ) * 0.62 + snowGranuleMid * 0.38;
    mvxReliefH = mix( mvxReliefH, ( snowPillow - 0.45 ) * 0.0105 * snowLod, mvxSnowMask * 0.80 );
    mvxReliefH += mvxSnowMask * ( 1.0 - mvxSnowMask ) * 0.0145 * snowLod;

    float snowLightMix = clamp( mvxRawAO * 0.64 + mvxWN.y * 0.36 - mvxGradCrease * 0.18, 0.0, 1.0 );
    vec3 snowSkyShadow = vec3( 0.55, 0.68, 0.86 );
    vec3 snowSunWhite = vec3( 0.82, 0.86, 0.91 );
    vec3 snowAlbedo = mix( snowSkyShadow, snowSunWhite, snowLightMix );

    float snowCrystalSparkle = 0.0;
    if ( snowLod > 0.06 ) {
      vec3 quantView = floor( normalize( cameraPosition - vWorldPos ) * 16.0 );
      float sparklePhase = floor( uSeasonTime * 2.4 ) * 0.013;
      float sparkleHash = mvxHash31( floor( mvxPos / 0.030 ) + quantView * 0.37 + vec3( sparklePhase ) );
      snowCrystalSparkle = smoothstep( 0.958, 0.997, sparkleHash ) * mvxSnowMask * snowLod;
    }

    diffuseColor.rgb = mix( diffuseColor.rgb, snowAlbedo, mvxSnowMask );
    mvxMetal *= ( 1.0 - mvxSnowMask * 0.92 );
    mvxTargetMetal *= ( 1.0 - mvxSnowMask * 0.92 );
    mvxTargetRough = mix( mvxTargetRough, clamp( 0.70 - snowCrystalSparkle * 0.36, 0.20, 0.82 ), mvxSnowMask );
    mvxSurfaceCrevice *= ( 1.0 - mvxSnowMask * 0.76 );
    mvxSubsurfaceMask = mix( mvxSubsurfaceMask, 0.68, mvxSnowMask );
    mvxSlopeSpecMask = max( mvxSlopeSpecMask, snowCrystalSparkle * 0.85 );
    totalEmissiveRadiance += vec3( 0.014, 0.022, 0.035 ) * mvxSnowMask + vec3( 0.24, 0.29, 0.38 ) * snowCrystalSparkle;
  }
}

// Windward vertical rock & timber hoarfrost rime crystals during heavy winter snow / alpine blizzard
if ( uFrostRimIntensity > 0.22 && mvxSnowMask < 0.72 && mvxMatte > 0.15 ) {
  float mvxWindwardSide = clamp( ( mvxWN.x * 0.62 - mvxWN.z * 0.54 ) * 0.5 + 0.5, 0.0, 1.0 );
  float mvxVertWallFrost = ( 1.0 - smoothstep( 0.38, 0.74, abs( mvxWN.y ) ) ) * mvxWindwardSide;
  float mvxRimeNoise = mvxNoise3( mvxPos * 12.5 + vec3( 1.9, 0.4, 2.7 ) );
  float mvxRimeDust = smoothstep( 0.52, 0.86, mvxRimeNoise + uFrostRimIntensity * 0.18 )
    * mvxVertWallFrost
    * clamp( uFrostRimIntensity, 0.0, 1.0 )
    * ( 1.0 - mvxSnowMask )
    * smoothstep( 0.30, 0.92, mvxRawAO );
  if ( mvxRimeDust > 0.004 ) {
    diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.68, 0.78, 0.89 ), mvxRimeDust * 0.54 );
    mvxTargetRough = mix( mvxTargetRough, 0.48, mvxRimeDust * 0.55 );
    mvxGlazeFresnelMask = max( mvxGlazeFresnelMask, mvxRimeDust * 0.42 );
  }
}

// =========================================================================
// V18-4. RAIN PUDDLE SPECULAR GLOSS, VERTICAL WET CLIFF STREAKS & RIPPLES (uSurfaceWetness)
// =========================================================================
float mvxRawWetInput = clamp( max( uSurfaceWetness, uWetnessGloss ), 0.0, 1.0 );
mvxWetEff = clamp( mvxRawWetInput * ( 1.0 - mvxSnowMask * 0.88 ), 0.0, 1.0 );
if ( mvxWetEff > 0.002 ) {
  float upwardWetExposure = smoothstep( 0.25, 0.95, mvxWN.y );
  // Vertical monsoon rain runoff streaks along rock cliffs & dressed masonry walls
  float vertCliffMask = ( 1.0 - smoothstep( 0.32, 0.72, abs( mvxWN.y ) ) ) * mvxMatte;
  float runoffWave = mvxNoise2( vec2( ( vWorldPos.x + vWorldPos.z ) * 3.4, vWorldPos.y * 0.85 - uSeasonTime * 0.55 ) );
  float vertWetRunoff = smoothstep( 0.36, 0.78, runoffWave ) * vertCliffMask * mvxWetEff;
  // Wet porous stone, slate roofs, timber & soil darken richly while preserving a clean dark-stone readability toe
  float wetDarken = mix( 1.0, mix( 0.73, 0.61, upwardWetExposure ), mvxWetEff * mvxMatte * 0.86 );
  vec3 wetRichCol = pow( max( diffuseColor.rgb, vec3( 0.0001 ) ), vec3( 1.07 ) ) * 1.06;
  vec3 darkenedWetCol = mix( diffuseColor.rgb, wetRichCol, mvxWetEff * mvxMatte * 0.42 ) * wetDarken;
  // Prevent monsoon wet darkening from crushing low-albedo basalt/slate below readable mineral floor
  vec3 wetMineralToe = vec3( 0.016, 0.020, 0.026 ) * ( mvxWetEff * mvxMatte );
  diffuseColor.rgb = max( darkenedWetCol, min( diffuseColor.rgb, wetMineralToe ) );
  mvxGlazeFresnelMask = max( mvxGlazeFresnelMask, vertWetRunoff * 0.62 );
  mvxSlopeSpecMask = max( mvxSlopeSpecMask, vertWetRunoff * 0.54 );

  // Upward horizontal micro-voxel surfaces (street flagstones, pitched roof tiles, rock ledges)
  float horizWetSurface = smoothstep( 0.54, 0.94, mvxWN.y ) * mvxMatte;
  float flatPuddleZone = smoothstep( 0.84, 0.98, mvxWN.y ) * mvxMatte;
  float puddleField = mvxNoise2( vWorldPos.xz * 0.54 + vec2( 2.3, 4.9 ) ) * 0.68
    + mvxNoise2( vWorldPos.xz * 1.65 + vec2( 6.1, 1.7 ) ) * 0.32;
  mvxPuddleMask = smoothstep( 0.44, 0.70, puddleField ) * flatPuddleZone * mvxWetEff;
  float rainImpactMask = clamp( max( mvxPuddleMask, horizWetSurface * mvxWetEff * 0.68 ), 0.0, 1.0 );

  if ( rainImpactMask > 0.01 && mvxMidLod > 0.05 ) {
    // Layer A: Primary concentric raindrop impact rings (0.52m cells)
    vec2 pCellA = floor( vWorldPos.xz * 1.92 );
    vec2 pLocalA = fract( vWorldPos.xz * 1.92 ) - 0.5;
    float rSeedA = mvxHash21( pCellA );
    float ringAgeA = fract( uSeasonTime * ( 1.38 + rSeedA * 0.78 ) + rSeedA * 7.13 );
    vec2 dropCenterA = ( vec2( rSeedA, fract( rSeedA * 13.7 ) ) - 0.5 ) * 0.34;
    float rDistA = length( pLocalA - dropCenterA );
    float ringDeltaA = rDistA - ringAgeA * 0.45;
    float rippleWaveA = sin( ringDeltaA * 54.0 )
      * exp( -abs( ringDeltaA ) * 21.0 )
      * ( 1.0 - ringAgeA );
    float crestRingA = ( 1.0 - smoothstep( 0.0, 0.036, abs( ringDeltaA ) ) ) * ( 1.0 - ringAgeA );

    // Layer B: Secondary offset raindrop micro-rings (0.31m cells) for dense downpour liveliness
    vec2 pCellB = floor( vWorldPos.xz * 3.25 + vec2( 0.41, 0.63 ) );
    vec2 pLocalB = fract( vWorldPos.xz * 3.25 + vec2( 0.41, 0.63 ) ) - 0.5;
    float rSeedB = mvxHash21( pCellB + vec2( 19.3, 7.7 ) );
    float ringAgeB = fract( uSeasonTime * ( 1.72 + rSeedB * 0.85 ) + rSeedB * 11.4 );
    vec2 dropCenterB = ( vec2( rSeedB, fract( rSeedB * 17.3 ) ) - 0.5 ) * 0.30;
    float rDistB = length( pLocalB - dropCenterB );
    float ringDeltaB = rDistB - ringAgeB * 0.42;
    float rippleWaveB = sin( ringDeltaB * 58.0 )
      * exp( -abs( ringDeltaB ) * 24.0 )
      * ( 1.0 - ringAgeB ) * 0.72;
    float crestRingB = ( 1.0 - smoothstep( 0.0, 0.042, abs( ringDeltaB ) ) ) * ( 1.0 - ringAgeB ) * 0.75;

    float combinedWave = rippleWaveA + rippleWaveB;
    float rainFade = clamp( mvxMidLod, 0.0, 1.0 );
    mvxReliefH += combinedWave * 0.0056 * rainImpactMask * rainFade;
    mvxWetRippleSpec = clamp( max( crestRingA, crestRingB ) * rainImpactMask * rainFade, 0.0, 1.0 );
  }

  vec3 puddleSkySheen = mix( uSkyBounceColor * 0.24, vec3( 0.14, 0.20, 0.28 ), 0.55 )
    + vec3( 0.26, 0.32, 0.44 ) * uLightningFlash;
  diffuseColor.rgb = mix( diffuseColor.rgb, puddleSkySheen, mvxPuddleMask * 0.36 );
  mvxTargetRough = clamp(
    mvxTargetRough - mvxWetEff * ( 0.30 + 0.22 * upwardWetExposure ) - mvxPuddleMask * 0.24 - mvxWetRippleSpec * 0.12,
    0.08,
    0.96
  );
  mvxTargetMetal = clamp( mvxTargetMetal + mvxWetEff * 0.13 * ( 1.0 - mvxMetal ), 0.0, 0.95 );
  mvxGlazeFresnelMask = max( mvxGlazeFresnelMask, clamp( horizWetSurface * mvxWetEff * 0.58 + mvxPuddleMask * 0.86, 0.0, 1.0 ) );
  mvxSlopeSpecMask = max( mvxSlopeSpecMask, mvxWetRippleSpec * 0.95 );
}

if ( uLightningFlash > 0.002 ) {
  float skyExpose = clamp( mvxWN.y * 0.55 + 0.45, 0.0, 1.0 );
  totalEmissiveRadiance += vec3( 0.055, 0.078, 0.12 ) * ( uLightningFlash * skyExpose * ( 0.45 + 0.55 * mvxWetEff ) );
}

// V15. HOSTILE TERRITORY SURFACE GLOOM: WITHERED COLD FOLIAGE SUPPRESSION & CARVED MASONRY CLARITY (exact no-op at 0.0)
// Note: True magma rivers, altar braziers & undead soul-crystals render exclusively via createVoxelEmissiveMaterial (chunk_emissive).
// Solid terrain/foliage/stone meshes NEVER promote yellow/orange/green voxels into fake self-emissive glow.
if ( uHostileSurfaceGloom > 0.001 ) {
  float mvxGloomRaw = clamp( uHostileSurfaceGloom, 0.0, 1.0 );
  vec3 mvxChkSrgb = pow( max( diffuseColor.rgb, vec3( 0.0001 ) ), vec3( 0.4545 ) );
  float mvxChkMax = max( mvxChkSrgb.r, max( mvxChkSrgb.g, mvxChkSrgb.b ) );
  float mvxChkMin = min( mvxChkSrgb.r, min( mvxChkSrgb.g, mvxChkSrgb.b ) );
  float mvxChkSat = ( mvxChkMax - mvxChkMin ) / max( mvxChkMax, 0.001 );

  // 1) Detect all solid foliage (autumn yellow/orange crowns, green willow tendrils, conifers, turf) & warm light bark
  float mvxWarmTreeCrownOrBark = smoothstep( 0.34, 0.62, mvxChkSat )
    * smoothstep( 1.25, 2.05, mvxChkSrgb.r / max( mvxChkSrgb.b, 0.01 ) )
    * smoothstep( 2.2, 4.5, vWorldPos.y )
    * mvxMatte
    * ( 1.0 - mvxSnowMask );
  float mvxHostileVegMask = clamp(
    max( max( mvxFoliageWeight, mvxBroadleafCanopy ), max( mvxGreenVeg, mvxWarmTreeCrownOrBark ) ),
    0.0,
    1.0
  ) * mvxMatte;

  // Desaturate & cool-darken background trees into brooding low-luminance haunted woods so they never outshine dark citadels
  float mvxPreGloomLum = dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
  vec3 mvxWitheredAshWood = vec3( mvxPreGloomLum ) * vec3( 0.70, 0.77, 0.89 );
  diffuseColor.rgb = mix( diffuseColor.rgb, mvxWitheredAshWood, mvxGloomRaw * mvxHostileVegMask * 0.70 );
  diffuseColor.rgb *= mix( 1.0, 0.46, mvxGloomRaw * mvxHostileVegMask );
  mvxSubsurfaceMask *= ( 1.0 - mvxGloomRaw * 0.86 );

  // 2) Moderate cold-slate desaturation on corrupted non-vegetated soil & natural ground
  float mvxHostileSoilMask = clamp( mvxNaturalSurfaceWeight - mvxHostileVegMask, 0.0, 1.0 ) * mvxMatte * ( 1.0 - mvxSnowMask * 0.75 );
  vec3 mvxCorruptedSlate = vec3( mvxPreGloomLum ) * vec3( 0.80, 0.85, 0.96 );
  diffuseColor.rgb = mix( diffuseColor.rgb, mvxCorruptedSlate, mvxGloomRaw * mvxHostileSoilMask * 0.42 );
  diffuseColor.rgb *= mix( 1.0, 0.84, mvxGloomRaw * mvxHostileSoilMask );

  // 3) Architectural Carved Masonry, Gothic Arches, Obsidian Battlements & Ironwork Readability Lift:
  // Prevent near-black authored obsidian/slate stone (sRGB < 0.22) from multiplying into pitch-black silhouettes,
  // while keeping mortar kerfs & deep joints crisp so every stone block, arch & iron bar reads clearly in gloom.
  float mvxArchSolidMask = clamp( 1.0 - max( mvxNaturalSurfaceWeight, mvxHostileVegMask ), 0.0, 1.0 );
  float mvxDarkMasonryMask = ( 1.0 - smoothstep( 0.006, 0.058, mvxPreGloomLum ) )
    * mvxArchSolidMask
    * ( 1.0 - mvxVoxelKerf * 0.88 );
  vec3 mvxCarvedSlateFloor = mix(
    vec3( 0.038, 0.042, 0.050 ),
    diffuseColor.rgb * 2.25 + vec3( 0.026, 0.030, 0.038 ),
    0.52
  );
  diffuseColor.rgb = mix(
    diffuseColor.rgb,
    max( diffuseColor.rgb, mvxCarvedSlateFloor ),
    mvxDarkMasonryMask * mvxGloomRaw * 0.88
  );
  mvxSlopeSpecMask = max( mvxSlopeSpecMask, mvxArchSolidMask * mvxGloomRaw * 0.34 );
}`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor = clamp( mvxTargetRough * ( roughness / 0.80 ), 0.10, 0.98 );`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
metalnessFactor = clamp( max( metalnessFactor, mvxTargetMetal ), 0.0, 0.95 );`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
vec3 mvxDpdx = dFdx( vViewPosition );
vec3 mvxDpdy = dFdy( vViewPosition );
float mvxDhdX = dFdx( mvxReliefH );
float mvxDhdY = dFdy( mvxReliefH );
if ( mvxMacroLod > 0.002 && ( abs( mvxDhdX ) + abs( mvxDhdY ) ) > 1e-7 ) {
  vec3 mvxR1 = cross( mvxDpdy, normal );
  vec3 mvxR2 = cross( normal, mvxDpdx );
  float mvxDet = dot( mvxDpdx, mvxR1 );
  if ( abs( mvxDet ) > 1e-7 ) {
    vec3 mvxSurfGrad = sign( mvxDet ) * ( mvxDhdX * mvxR1 + mvxDhdY * mvxR2 );
    normal = normalize( abs( mvxDet ) * normal - mvxSurfGrad );
  }
}`).replace("#include <aomap_fragment>",`#include <aomap_fragment>
// =========================================================================
// V14-5. DEEP CHIAROSCURO, POWER-1.85 CAVITY AO, DOWNWARD SOFFIT SHADE,
//        COOL CERULEAN BACK-SHADOW SPLIT & MATERIAL FRESNEL / SSS OPTICS
// =========================================================================
{
  float mvxGloom = clamp( uHostileSurfaceGloom, 0.0, 1.0 );
  float mvxContrast = clamp( uShadowContrast, 0.0, 2.5 );
  float mvxAmbFloor = clamp( uAmbientShadowFloor * mix( 1.0, 1.24, mvxGloom ), 0.08, 0.65 );

  // 1) Deep Contact & Crevice Cavity AO: pow(clamp(vAO, 0.0, 1.0), 1.85) preserving crisp mortar/corner crevices
  float mvxAoExponent = mix( 1.0, 1.85, clamp( mvxContrast, 0.0, 1.6 ) );
  float mvxCurvedAO = pow( mvxRawAO, mvxAoExponent );
  float mvxArchCornerFloor = clamp( mvxAmbFloor * mix( 0.83, 1.02, mvxGloom ), 0.14, 0.46 );
  float mvxOrganicCornerFloor = clamp( mvxAmbFloor * 1.00, 0.16, 0.48 );
  float mvxCornerFloor = mix( mvxOrganicCornerFloor, mvxArchCornerFloor, mvxArchCreviceWeight );
  float mvxVertexCavityAO = mix( mvxCornerFloor, 1.0, mvxCurvedAO );
  float mvxCreviceOcc = 1.0 - clamp( mvxSurfaceCrevice * 0.34 * clamp( mvxContrast, 0.0, 1.45 ), 0.0, 0.46 );
  float mvxFinalAO = clamp( mvxVertexCavityAO * mvxCreviceOcc, mix( 0.18, 0.24, mvxGloom * mvxArchCreviceWeight ), 1.0 );

  // 2) Resolve World-Space Primary Sun Direction
  vec3 mvxPerturbedWN = normalize( inverseTransformDirection( normal, viewMatrix ) );
  vec3 mvxSunDirW = normalize( uSunDirection );
  #if NUM_DIR_LIGHTS > 0
    if ( uHasCustomSunDir < 0.5 ) {
      mvxSunDirW = normalize( inverseTransformDirection( directionalLights[ 0 ].direction, viewMatrix ) );
    }
  #endif

  float mvxGeoNdotSun = dot( mvxWN, mvxSunDirW );
  float mvxPertNdotSun = dot( mvxPerturbedWN, mvxSunDirW );

  // 3) Downward-Facing Floating-Island Underbelly / Roof Eave / Bridge Soffit Shading (gentle volumetric turn, zero black crush)
  float mvxDownMask = smoothstep( -0.10, -0.58, mvxWN.y );
  float mvxDownTarget = mix( 0.78, 0.66, smoothstep( -0.25, -0.96, mvxWN.y ) );
  float mvxSoffitAtten = mix( 1.0, mvxDownTarget, mvxDownMask * clamp( mvxContrast, 0.0, 1.35 ) );

  // 4) Backlit Cliff Risers, Canyon Steps & Curtain Walls (dot(N, sunDir) <= 0.0) -> Translucent Cerulean Sky Shadow
  float mvxAlbedoLum = max( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ), 0.025 );
  float mvxDirectLum = dot( reflectedLight.directDiffuse, vec3( 0.2126, 0.7152, 0.0722 ) );
  float mvxDirectRatio = mvxDirectLum / mvxAlbedoLum;

  // Differentiate grazing lateral cliffs (dot ~ -0.15) from anti-solar back cliffs (dot <= -0.55) for crisp 3D volume turn
  float mvxBackSideT = smoothstep( 0.06, -0.56, mvxGeoNdotSun );
  float mvxCastShadowT = smoothstep( 0.03, 0.22, mvxGeoNdotSun )
    * ( 1.0 - smoothstep( 0.08, 0.38, mvxDirectRatio ) );
  float mvxShadeDepth = clamp( max( mvxBackSideT, mvxCastShadowT * 0.88 ), 0.0, 1.0 );

  // Preserve full sky-dome indirect luminance in shadow while shifting chroma cool-cerulean (never crushing indirect fill!)
  float mvxBaseShadeTarget = clamp( mix( 0.90, 0.76, mvxBackSideT ) * ( uAmbientShadowFloor / 0.24 ), 0.56, 0.98 );
  float mvxHostileShadeTarget = mix( 0.88, 0.74, mvxBackSideT );
  float mvxShadeIndirectTarget = mix( mvxBaseShadeTarget, mvxHostileShadeTarget, mvxGloom );
  float mvxShadeIndirectScale = mix( 1.0, mvxShadeIndirectTarget, mvxShadeDepth * clamp( mvxContrast, 0.0, 1.35 ) );

  float mvxEclipseW = clamp( uEclipseTint, 0.0, 1.0 );
  vec3 mvxEclipseCoronalHue = mix( vec3( 0.96, 0.42, 0.48 ), uEclipseCrimsonColor * 1.18, 0.55 );
  vec3 mvxTargetColdShadowCol = mix( vec3( 0.78, 0.87, 1.03 ), vec3( 0.82, 0.90, 1.05 ), mvxGloom * 0.75 );
  mvxTargetColdShadowCol = mix( mvxTargetColdShadowCol, mvxEclipseCoronalHue, mvxEclipseW * 0.62 );
  vec3 mvxCoolSkyShadowTint = mix(
    vec3( 1.0 ),
    mvxTargetColdShadowCol,
    clamp( mvxShadeDepth * clamp( 0.84 * mvxContrast, 0.0, 1.0 ), 0.0, 1.0 )
  );

  // V18 Multi-Azimuth Horizontal Sky-Horizon Bounce + Warm Ground Albedo Indirect Fill + Shadowed Albedo Floor:
  float mvxSkyFacing = smoothstep( -0.82, 0.96, mvxPerturbedWN.y );
  float mvxUnderBellyMask = smoothstep( 0.22, -0.88, mvxPerturbedWN.y );
  float mvxAntiSunWrap = smoothstep( 0.36, -0.78, mvxPertNdotSun );
  vec3 mvxHemiSplitTint = mix( vec3( 0.94, 0.91, 0.90 ), vec3( 0.97, 1.00, 1.05 ), mvxSkyFacing );

  reflectedLight.indirectDiffuse *= mvxFinalAO * mvxSoffitAtten * mvxShadeIndirectScale * mvxCoolSkyShadowTint * mvxHemiSplitTint;

  // 4A) Horizontal Sky-Horizon Bounce (abs(N.x) + abs(N.z) Vertical Rock Cliff, Canyon Riser & Fortress Wall Compensation):
  // Differentiates orthogonal lateral cliff planes via cross-sun azimuth warm/cool scatter so 90-deg shadow corners stay crisp
  float mvxWrapStr = clamp( uHemiWrapStrength, 0.0, 2.2 );
  float mvxHorizStr = clamp( uHorizonBounceStrength, 0.0, 2.5 );
  float mvxGroundStr = clamp( uGroundBounceStrength, 0.0, 2.5 );

  float mvxVertWallWeight = clamp( ( abs( mvxPerturbedWN.x ) + abs( mvxPerturbedWN.z ) ) * 0.78, 0.0, 1.0 )
    * ( 1.0 - smoothstep( 0.64, 0.96, abs( mvxPerturbedWN.y ) ) );
  vec3 mvxSunRightXZ = normalize( vec3( -mvxSunDirW.z, 0.0, mvxSunDirW.x ) + vec3( 1e-4, 0.0, 0.0 ) );
  float mvxLateralAzimuth = dot( mvxPerturbedWN, mvxSunRightXZ ) * 0.5 + 0.5;
  vec3 mvxAzimuthTempSplit = mix( vec3( 0.89, 0.97, 1.08 ), vec3( 1.06, 0.99, 0.91 ), mvxLateralAzimuth );
  vec3 mvxEffSkyBounceCol = mix( max( uSkyBounceColor, vec3( 0.32, 0.42, 0.56 ) ), vec3( 0.64, 0.79, 0.96 ), 0.34 );
  mvxEffSkyBounceCol = mix( mvxEffSkyBounceCol, mvxEclipseCoronalHue, mvxEclipseW * 0.65 );

  vec3 mvxZenithSkyWrap = mvxEffSkyBounceCol
    * ( ( 0.062 + 0.072 * mvxAntiSunWrap ) * ( 0.38 + 0.62 * mvxSkyFacing ) * mvxWrapStr );
  vec3 mvxHorizCliffWrap = mvxEffSkyBounceCol * mvxAzimuthTempSplit
    * ( ( 0.125 + 0.115 * mvxAntiSunWrap ) * mvxVertWallWeight * mvxHorizStr );

  // 4B) Warm Ground Albedo Indirect Uplift (Floating-Island Underbellies N.y < 0, Bridge Vaults & Deep Roof Eaves):
  float mvxHighIslandScatter = smoothstep( 16.0, 58.0, vWorldPos.y );
  vec3 mvxWarmEarthAlbedo = max( uGroundBounceColor * 2.40, vec3( 0.28, 0.22, 0.17 ) );
  vec3 mvxGroundUpliftCol = mix(
    mvxWarmEarthAlbedo,
    mix( mvxWarmEarthAlbedo, mvxEffSkyBounceCol * 0.76, 0.40 ),
    mvxHighIslandScatter
  );
  mvxGroundUpliftCol = mix( mvxGroundUpliftCol, uEclipseCrimsonColor * 0.58, mvxEclipseW * 0.48 );
  vec3 mvxGroundWrapEnergy = mvxGroundUpliftCol
    * ( ( 0.155 + 0.115 * smoothstep( -0.04, -0.92, mvxWN.y ) ) * mvxUnderBellyMask * mvxGroundStr );

  reflectedLight.indirectDiffuse += diffuseColor.rgb
    * ( mvxZenithSkyWrap + mvxHorizCliffWrap + mvxGroundWrapEnergy )
    * mvxFinalAO;

  // 4C) Allow Non-Shadow-Casting Backlight Cool-Blue Sky Fill DirectionalLight to Sculpt Backlit Cliffs & Walls:
  if ( mvxGeoNdotSun <= 0.04 ) {
    vec3 mvxViewCheck = normalize( vViewPosition );
    float mvxEdgeFres = pow( 1.0 - clamp( dot( normal, mvxViewCheck ), 0.0, 1.0 ), 2.3 );
    float mvxArchRidgeMask = clamp(
      ( mvxEdgeFres * 1.12 + smoothstep( 0.72, 0.99, mvxRawAO ) * 0.42 ) * mvxArchCreviceWeight,
      0.0,
      1.0
    );
    float mvxCoolFillRatio = smoothstep(
      0.86,
      1.12,
      reflectedLight.directDiffuse.b / max( reflectedLight.directDiffuse.r, 0.0001 )
    );
    float mvxBackFillFloor = mix( 0.80, mix( 0.86, 1.0, mvxArchRidgeMask ), mvxGloom );
    float mvxBackRimDamp = mix(
      1.0,
      mvxBackFillFloor,
      smoothstep( 0.04, -0.32, mvxGeoNdotSun ) * mvxCoolFillRatio * ( 1.0 - mvxGloom * 0.70 )
    );
    reflectedLight.directDiffuse *= mix( mvxSoffitAtten, 1.0, 0.45 + mvxGloom * 0.35 ) * mvxBackRimDamp;
    vec3 mvxBackFillTint = mix( vec3( 0.84, 0.92, 1.04 ), mvxEclipseCoronalHue, mvxEclipseW * 0.65 );
    reflectedLight.directDiffuse *= mix( vec3( 1.0 ), mvxBackFillTint, mvxCoolFillRatio * ( 0.55 - 0.35 * mvxGloom ) );
  }

  // 4D) Universal Shadowed Albedo Floor & Backlit Micro-Voxel Bevel / Sedimentary Strata Readability Guarantee:
  // Guarantees non-emissive rock cliffs, dirt risers, fortress masonry & floating-island undersides NEVER crush
  // into #000000~#080808 black blocks, while preserving pow(vAO, 1.85) contact crevices & mortar joints!
  {
    float mvxFloorParam = clamp( uShadowedAlbedoFloor, 0.04, 0.55 );
    float mvxCavityPreserve = mix( 0.28, 1.0, mvxFinalAO )
      * ( 1.0 - mvxSurfaceCrevice * 0.52 )
      * ( 1.0 - mvxVoxelKerf * 0.58 );
    vec3 mvxShadowFloorTint = mix(
      mvxEffSkyBounceCol * mvxAzimuthTempSplit * 1.08,
      mvxGroundUpliftCol * 1.95,
      mvxUnderBellyMask * 0.56
    );
    vec3 mvxChromaNorm = diffuseColor.rgb / max( max( diffuseColor.r, max( diffuseColor.g, diffuseColor.b ) ), 0.035 );
    vec3 mvxDarkMineralToe = mix( vec3( 0.015, 0.018, 0.024 ), mvxChromaNorm * 0.022, 0.55 ) * mvxMatte;
    vec3 mvxMinShadowDiffuse = (
      diffuseColor.rgb * ( 0.24 + 0.74 * mvxFloorParam )
      + mvxDarkMineralToe
    ) * mvxShadowFloorTint * mvxCavityPreserve;

    // Subtle sky-rim catchlight along backlit micro-voxel cliff ledges, stone chisel lips & strata bands
    if ( mvxShadeDepth > 0.12 ) {
      vec3 mvxViewSh = normalize( vViewPosition );
      float mvxShFres = pow( 1.0 - clamp( dot( normal, mvxViewSh ), 0.0, 1.0 ), 2.35 );
      float mvxStrataCatch = ( mvxSlopeSpecMask * 0.48 + mvxShFres * 0.52 )
        * smoothstep( 0.42, 0.95, mvxFinalAO )
        * mvxShadeDepth;
      reflectedLight.indirectSpecular += mvxEffSkyBounceCol * ( 0.038 * mvxStrataCatch * mvxWrapStr );
    }

    vec3 mvxPreFloorDiff = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
    reflectedLight.indirectDiffuse += max( vec3( 0.0 ), mvxMinShadowDiffuse - mvxPreFloorDiff );
  }

  // Deepen direct diffuse inside tight contact crevices & mortar grooves even on sunlit faces
  float mvxDirectCavity = mix( 0.28, 1.0, smoothstep( 0.16, 0.82, mvxFinalAO ) );
  reflectedLight.directDiffuse *= mvxDirectCavity;

  float mvxSpecCavityOcc = mix( 0.18, 1.0, smoothstep( 0.18, 0.86, mvxFinalAO ) )
    * ( 1.0 - mvxVoxelKerf * 0.65 )
    * mvxSoffitAtten;
  reflectedLight.indirectSpecular *= mvxSpecCavityOcc * mix( 1.0, 0.48, mvxShadeDepth );
  reflectedLight.directSpecular *= mvxSpecCavityOcc;

  // 5) Warm Golden Sunlit Key, Canopy Subsurface Wrap & Material-Specific Fresnel Specular Highlights
  float mvxSunLitMask = smoothstep( 0.03, 0.26, mvxPertNdotSun ) * ( 1.0 - mvxCastShadowT * 0.88 );
  float mvxSunHeadroom = 1.0 - smoothstep( 0.48, 0.80, mvxDirectLum );

  // Warm sunlit diffuse richness on unshadowed sun-facing surfaces
  vec3 mvxWarmKeyBoost = diffuseColor.rgb * vec3( 0.088, 0.064, 0.028 )
    * ( mvxSunLitMask * mvxSunHeadroom * smoothstep( 0.25, 0.95, mvxFinalAO ) * ( 1.0 - mvxSnowMask * 0.70 ) );
  reflectedLight.directDiffuse += mvxWarmKeyBoost;

  #if NUM_DIR_LIGHTS > 0
    vec3 mvxViewDir = normalize( vViewPosition );
    vec3 mvxSunDirV = normalize( directionalLights[ 0 ].direction );
    vec3 mvxSunCol = directionalLights[ 0 ].color;

    float mvxNdotV = clamp( dot( normal, mvxViewDir ), 0.0, 1.0 );
    float mvxFresnel = pow( 1.0 - mvxNdotV, 3.2 );
    float mvxRidgeExposure = smoothstep( 0.42, 0.94, mvxFinalAO );

    // Canopy-edge & meadow turf Subsurface Wrap (warm-green transmitted sunlight glow)
    if ( mvxSubsurfaceMask > 0.01 ) {
      float mvxWrapTerm = clamp( ( mvxPertNdotSun + 0.38 ) / 1.38, 0.0, 1.0 );
      float mvxBackTransmit = pow( clamp( dot( -mvxViewDir, mvxSunDirV ) * 0.5 + 0.5, 0.0, 1.0 ), 2.1 );
      float mvxCanopyEdge = pow( 1.0 - mvxNdotV, 2.2 );
      float mvxSssEnergy = mvxSubsurfaceMask
        * ( 0.055 * mvxBackTransmit + 0.045 * mvxCanopyEdge * mvxWrapTerm )
        * ( 1.0 - mvxCastShadowT * 0.65 )
        * mvxRidgeExposure
        * mvxSunHeadroom;
      vec3 mvxWarmGreenSss = mix( diffuseColor.rgb * vec3( 1.15, 1.28, 0.72 ), vec3( 0.62, 0.90, 0.30 ), 0.34 );
      reflectedLight.directDiffuse += mvxWarmGreenSss * mvxSunCol * mvxSssEnergy;
    }

    // Bevel catchlights, oiled-timber warm sheen, glazed ceramic tile & forged-metal Fresnel reflections
    vec3 mvxHalfV = normalize( mvxSunDirV + mvxViewDir );
    float mvxNdotH = max( dot( normal, mvxHalfV ), 0.0 );
    float mvxSpecPower = mix( 18.0, 118.0, clamp( 1.0 - roughnessFactor, 0.0, 1.0 ) );
    float mvxSpecWeight = 0.012 * mvxSlopeSpecMask
      + 0.036 * mvxWoodSheenMask
      + ( 0.095 + 0.14 * mvxFresnel ) * mvxGlazeFresnelMask;
    float mvxMicroSpec = pow( mvxNdotH, mvxSpecPower )
      * mvxSpecWeight
      * mvxSunLitMask
      * mvxRidgeExposure
      * mvxSpecCavityOcc;

    vec3 mvxSpecTint = mix(
      vec3( 1.0, 0.93, 0.80 ),
      mix( vec3( 0.90, 0.95, 1.0 ), diffuseColor.rgb + vec3( 0.35 ), mvxMetal * 0.65 ),
      mvxGlazeFresnelMask
    );
    reflectedLight.directSpecular += mix( mvxSpecTint, mvxSunCol, 0.38 ) * mvxMicroSpec;

    // Subtle cool sky Fresnel rim sheen on glossy glazed roof tiles & forged metal
    if ( mvxGlazeFresnelMask > 0.02 ) {
      vec3 mvxSkyFresnelCol = vec3( 0.74, 0.84, 0.98 ) * ( 0.038 * mvxFresnel * mvxGlazeFresnelMask * mvxSpecCavityOcc );
      reflectedLight.indirectSpecular += mvxSkyFresnelCol * clamp( mvxPerturbedWN.y * 0.5 + 0.6, 0.15, 1.0 );
    }

    // Crisp 3D architectural normal-relief & grazing contour rim catchlight in somber hostile domains
    // Brings out Gothic flying buttresses, pointed stone arches, obsidian battlements & iron cages without flattening crevices
    if ( mvxGloom > 0.005 ) {
      float mvxArchMask = clamp( 1.0 - mvxNaturalSurfaceWeight, 0.0, 1.0 );
      float mvxGrazingRim = pow( 1.0 - mvxNdotV, 2.2 );
      float mvxUpwardChamfer = clamp( mvxPerturbedWN.y * 0.5 + 0.5, 0.0, 1.0 );
      float mvxSharpRidge = smoothstep( 0.56, 0.96, mvxRawAO )
        * ( mvxGrazingRim * 0.74 + 0.26 * mvxUpwardChamfer + 0.24 * mvxSlopeSpecMask )
        * mix( 0.22, 1.0, mvxArchMask )
        * mvxSpecCavityOcc;
      vec3 mvxColdIronContour = mix(
        vec3( 0.62, 0.74, 0.90 ),
        normalize( max( mvxSunCol, vec3( 0.08 ) ) ) * 0.78 + vec3( 0.24, 0.30, 0.38 ),
        0.48
      );
      reflectedLight.indirectSpecular += mvxColdIronContour * ( 0.115 * mvxGloom * mvxSharpRidge );
      reflectedLight.indirectDiffuse += diffuseColor.rgb * mvxColdIronContour * ( 0.32 * mvxGloom * mvxArchMask * mvxUpwardChamfer * smoothstep( 0.45, 0.95, mvxFinalAO ) );
    }
  #endif

  // 6) V18 Raindrop Concentric Micro-Ripple Specular Glints (visible under both sunlit showers & overcast downpours)
  if ( mvxWetRippleSpec > 0.004 ) {
    vec3 mvxViewWet = normalize( vViewPosition );
    float mvxWetFres = 0.25 + 0.75 * pow( 1.0 - clamp( dot( normal, mvxViewWet ), 0.0, 1.0 ), 2.2 );
    vec3 mvxRippleSkyHighlight = mix( max( uSkyBounceColor, vec3( 0.46, 0.60, 0.78 ) ), vec3( 0.88, 0.94, 1.0 ), 0.48 );
    reflectedLight.indirectSpecular += mvxRippleSkyHighlight * ( mvxWetRippleSpec * ( 0.16 + 0.14 * mvxWetFres ) * mvxSpecCavityOcc );
  }

  // 7) V18 Otherworld Mana Aurora Tide & Underground Giant Mushroom Spore Bioluminescent Micro-Rim (uManaSporeRim)
  if ( uManaSporeRim > 0.002 ) {
    float mvxSporeAmt = clamp( uManaSporeRim, 0.0, 1.0 );
    vec3 mvxViewSpore = normalize( vViewPosition );
    float mvxSporeNdotV = clamp( dot( normal, mvxViewSpore ), 0.0, 1.0 );
    float mvxSporeFresnel = pow( 1.0 - mvxSporeNdotV, 2.35 );

    // Drifting 3D bioluminescent aurora-spore phase + fine settled spore speckles on rims, foliage & overhang gills
    float mvxSporeWave = mvxNoise3(
      vWorldPos * 0.42 + vec3( sin( uSeasonTime * 0.32 ) * 0.45, -uSeasonTime * 0.24, cos( uSeasonTime * 0.27 ) * 0.45 )
    );
    float mvxSporeMicro = mvxNoise3( mvxPos * 11.5 + vec3( 0.0, -uSeasonTime * 0.18, 0.0 ) );
    float mvxSporeMote = smoothstep( 0.74, 0.96, mvxSporeMicro ) * clamp( mvxMidLod, 0.25, 1.0 );
    float mvxOverhangGill = smoothstep( 0.10, -0.72, mvxWN.y ) * 0.34;
    float mvxOrganicAffinity = mix( 0.56, 1.18, clamp( mvxFoliageWeight + mvxOverhangGill, 0.0, 1.0 ) );

    float mvxSporeEdgeMask = (
      mvxSporeFresnel * 0.68
      + smoothstep( 0.68, 0.98, mvxRawAO ) * mvxSlopeSpecMask * 0.32
      + mvxSporeMote * 0.42
    ) * mvxOrganicAffinity * smoothstep( 0.26, 0.90, mvxFinalAO ) * ( 1.0 - mvxVoxelKerf * 0.75 );

    // Smoothly shift between deep cerulean-azure (#2ec4ff), luminous mana-aqua (uManaSporeColor), and emerald-gold (#b6f264)
    vec3 mvxAzureSpore = vec3( 0.16, 0.72, 1.00 );
    vec3 mvxEmeraldGoldSpore = vec3( 0.52, 0.96, 0.44 );
    vec3 mvxBioPalette = mix(
      mix( mvxAzureSpore, uManaSporeColor, 0.58 ),
      mvxEmeraldGoldSpore,
      smoothstep( 0.32, 0.76, mvxSporeWave )
    );
    totalEmissiveRadiance += mvxBioPalette * ( mvxSporeAmt * mvxSporeEdgeMask * ( 0.14 + 0.10 * mvxShadeDepth ) );
  }

  // 8) V18 Demon-King Solar Eclipse Crimson Atmospheric Cast & Carved Stone Rim Clarity (uEclipseTint)
  if ( uEclipseTint > 0.002 ) {
    float mvxEcl = clamp( uEclipseTint, 0.0, 1.0 );
    vec3 mvxViewEcl = normalize( vViewPosition );
    float mvxEclRim = pow( 1.0 - clamp( dot( normal, mvxViewEcl ), 0.0, 1.0 ), 2.35 );
    vec3 mvxCoronaCol = mix( uEclipseCrimsonColor, vec3( 0.96, 0.32, 0.24 ), 0.35 );
    reflectedLight.directDiffuse = mix(
      reflectedLight.directDiffuse,
      reflectedLight.directDiffuse * mix( vec3( 1.0 ), vec3( 1.18, 0.58, 0.54 ), 0.76 ),
      mvxEcl
    );
    float mvxEclRidge = ( mvxEclRim * 0.72 + mvxSlopeSpecMask * 0.36 ) * smoothstep( 0.32, 0.95, mvxFinalAO );
    reflectedLight.indirectSpecular += mvxCoronaCol * ( 0.095 * mvxEcl * mvxEclRidge );
    reflectedLight.indirectDiffuse += diffuseColor.rgb * mvxCoronaCol * ( 0.14 * mvxEcl * mvxEclRim * smoothstep( 0.35, 0.92, mvxFinalAO ) );
  }

  // 9) V18 R5-03 Subterranean Delicious-in-Dungeon Bioluminescent Mycelium Normal-Edge Micro-Rim (uSubterraneanBiolumRim)
  //    & Cottage/Forge Warm Hearth Chiaroscuro Uplift (uSubterraneanWarmHearthBoost)
  if ( uSubterraneanBiolumRim > 0.002 || uSubterraneanWarmHearthBoost > 0.002 ) {
    vec3 mvxSubView = normalize( vViewPosition );
    float mvxSubNdotV = clamp( dot( normal, mvxSubView ), 0.0, 1.0 );
    float mvxSubFresnel = pow( 1.0 - mvxSubNdotV, 2.25 );
    float mvxTerraceLip = smoothstep( 0.62, 0.98, mvxRawAO )
      * ( mvxSlopeSpecMask * 0.68 + smoothstep( 0.25, 0.88, mvxPerturbedWN.y ) * ( 1.0 - smoothstep( 0.92, 0.995, mvxPerturbedWN.y ) ) * 0.55 );
    float mvxCavityGate = smoothstep( 0.24, 0.88, mvxFinalAO ) * ( 1.0 - mvxVoxelKerf * 0.82 );

    if ( uSubterraneanBiolumRim > 0.002 ) {
      float mvxBioAmt = clamp( uSubterraneanBiolumRim, 0.0, 1.4 );
      // Organic 3D filamentous mycelium veins clinging to damp cavern rock terrace edges & overhang gills
      float mvxHyphaeMacro = mvxNoise3( vWorldPos * 0.65 + vec3( 2.1, 0.7, 4.3 ) );
      float mvxHyphaeFine = mvxNoise3( mvxPos * 7.8 + vec3( 0.0, sin( uSeasonTime * 0.45 ) * 0.08, 0.0 ) );
      float mvxMyceliumVein = smoothstep( 0.36, 0.82, mvxHyphaeMacro * 0.58 + mvxHyphaeFine * 0.52 );
      float mvxOverhangSpore = smoothstep( 0.12, -0.75, mvxWN.y ) * 0.42;

      float mvxMyceliumRimMask = clamp(
        ( mvxSubFresnel * 0.58 + mvxTerraceLip * 0.54 + mvxOverhangSpore * 0.38 )
          * ( 0.42 + 0.72 * mvxMyceliumVein )
          * mvxCavityGate,
        0.0,
        1.0
      );

      vec3 mvxBioSecondary = mix( uSubterraneanBiolumColor, vec3( 0.46, 0.96, 0.68 ), 0.32 );
      vec3 mvxMyceliumTint = mix( uSubterraneanBiolumColor, mvxBioSecondary, smoothstep( 0.30, 0.78, mvxHyphaeMacro ) );
      // Strictly bounded below 0.93 bloom threshold so rock terraces stay crisp & never whiteout
      vec3 mvxBioRimRadiance = min(
        mvxMyceliumTint * ( mvxBioAmt * mvxMyceliumRimMask * ( 0.125 + 0.085 * mvxShadeDepth ) ),
        vec3( 0.26 )
      );
      totalEmissiveRadiance += mvxBioRimRadiance;
      reflectedLight.indirectSpecular += mvxMyceliumTint * ( 0.048 * mvxBioAmt * mvxMyceliumRimMask * mvxSpecCavityOcc );
    }

    if ( uSubterraneanWarmHearthBoost > 0.002 ) {
      float mvxHearthAmt = clamp( uSubterraneanWarmHearthBoost, 0.0, 1.5 );
      // Warm amber hearth radiance embraces timber beams, cottage walls & lower-hemisphere step risers,
      // contrasting cleanly against cool skylight/bioluminescent cavern tops without washing out dark crevices
      float mvxWarmAffinity = clamp(
        mvxWoodSheenMask * 0.85
          + ( 1.0 - mvxNaturalSurfaceWeight ) * 0.55
          + smoothstep( 0.45, -0.65, mvxPerturbedWN.y ) * 0.42,
        0.18,
        1.15
      );
      float mvxHearthPulse = 0.96 + 0.04 * sin( uSeasonTime * 2.3 + vWorldPos.x * 0.35 + vWorldPos.z * 0.29 );
      vec3 mvxHearthBounce = uSubterraneanHearthColor
        * ( 0.135 * mvxHearthAmt * mvxWarmAffinity * mvxHearthPulse * mvxCavityGate );
      reflectedLight.indirectDiffuse += diffuseColor.rgb * mvxHearthBounce;
      reflectedLight.indirectSpecular += uSubterraneanHearthColor
        * ( 0.032 * mvxHearthAmt * mvxWoodSheenMask * mvxSubFresnel * mvxSpecCavityOcc );
    }
  }
}`).replace("#include <fog_fragment>",`#ifdef USE_FOG
  float mvxBaseFogF = 0.0;
  #ifdef FOG_EXP2
    mvxBaseFogF = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
  #else
    mvxBaseFogF = smoothstep( fogNear, fogFar, vFogDepth );
  #endif
  float mvxValleyBand = exp( -max( vWorldPos.y - uHeightFogParams.x, 0.0 ) * uHeightFogParams.y );
  float mvxDistGate = smoothstep( 32.0, 155.0, vFogDepth ) * ( 1.0 - mvxBaseFogF * 0.84 );
  float mvxHeightMistF = clamp( mvxValleyBand * mvxDistGate * uHeightFogParams.z, 0.0, 0.56 );
  vec3 mvxEclFogTint = mix( uHeightFogColor, uEclipseCrimsonColor * 0.42, clamp( uEclipseTint, 0.0, 1.0 ) * 0.65 );
  vec3 mvxMistTint = mix( fogColor, mvxEclFogTint, clamp( ( 1.0 - mvxBaseFogF ) * 0.70, 0.0, 0.70 ) );
  float mvxCombinedFogF = clamp( mvxBaseFogF + mvxHeightMistF * ( 1.0 - mvxBaseFogF ), 0.0, 1.0 );
  vec3 mvxFinalFogCol = mix( mvxMistTint, fogColor, smoothstep( 0.52, 0.96, mvxBaseFogF ) );
  gl_FragColor.rgb = mix( gl_FragColor.rgb, mvxFinalFogCol, mvxCombinedFogF );
#endif`),la(a,r)},o}k(Ho,"createVoxelPBRMaterial");function Go(e={}){const o=e.color instanceof K?e.color.clone():e.color!==void 0?new K(e.color):new K(1,1,1),r=typeof e.opacity=="number"?e.opacity:1,a=typeof e.peakHdr=="number"?e.peakHdr:1.18,t=Qo.merge([$o.fog,{uTint:{value:o},uOpacity:{value:r},uPeakHdr:{value:a}}]);t.uTime=f.uTime,t.uHostileSurfaceGloom=g.uHostileSurfaceGloom,t.uSubterraneanWarmHearthBoost=f.uSubterraneanWarmHearthBoost;const i=new Co({uniforms:t,vertexColors:e.vertexColors??!0,fog:e.fog??!0,transparent:e.transparent??r<1,depthWrite:e.depthWrite??!0,side:e.side??ea,toneMapped:e.toneMapped??!0,vertexShader:`
      #include <common>
      #include <color_pars_vertex>
      #include <fog_pars_vertex>

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vLocalPos;
      varying vec3 vLocalNormal;
      varying vec2 vFaceUv;

      void main() {
        #include <color_vertex>
        #include <beginnormal_vertex>
        #include <defaultnormal_vertex>
        #include <begin_vertex>
        #include <project_vertex>
        #include <fog_vertex>

        vec4 emWorld = vec4( transformed, 1.0 );
        vec3 emNorm = objectNormal;
        #ifdef USE_INSTANCING
          emWorld = instanceMatrix * emWorld;
          emNorm = mat3( instanceMatrix ) * emNorm;
        #endif
        vWorldPos = ( modelMatrix * emWorld ).xyz;
        vWorldNormal = normalize( mat3( modelMatrix ) * emNorm );
        vLocalPos = transformed;
        vLocalNormal = normalize( objectNormal );
        vFaceUv = uv;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uHostileSurfaceGloom;
      uniform float uSubterraneanWarmHearthBoost;
      uniform vec3 uTint;
      uniform float uOpacity;
      uniform float uPeakHdr;

      #include <common>
      #include <color_pars_fragment>
      #include <fog_pars_fragment>

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec3 vLocalPos;
      varying vec3 vLocalNormal;
      varying vec2 vFaceUv;

      float emHash21( vec2 p ) {
        vec3 p3 = fract( vec3( p.xyx ) * vec3( 0.1031, 0.1030, 0.0973 ) );
        p3 += dot( p3, p3.yzx + 33.33 );
        return fract( ( p3.x + p3.y ) * p3.z );
      }

      float emHash31( vec3 p3 ) {
        p3 = fract( p3 * vec3( 0.1031, 0.1030, 0.0973 ) );
        p3 += dot( p3, p3.yxz + 33.33 );
        return fract( ( p3.x + p3.y ) * p3.z );
      }

      float emNoise2( vec2 p ) {
        vec2 i = floor( p );
        vec2 f = fract( p );
        f = f * f * ( 3.0 - 2.0 * f );
        float a = emHash21( i );
        float b = emHash21( i + vec2( 1.0, 0.0 ) );
        float c = emHash21( i + vec2( 0.0, 1.0 ) );
        float d = emHash21( i + vec2( 1.0, 1.0 ) );
        return mix( mix( a, b, f.x ), mix( c, d, f.x ), f.y );
      }

      void main() {
        vec3 rawIn = vec3( 1.0, 0.62, 0.22 );
        #if defined( USE_COLOR_ALPHA )
          rawIn = vColor.rgb;
        #elif defined( USE_COLOR )
          rawIn = vColor;
        #endif
        rawIn = max( rawIn * uTint, vec3( 0.001 ) );

        // Recover normalized chroma hue (undoing pre-baked 1.25x~1.28x vertex boost) while preserving corner AO
        float peakIn = max( rawIn.r, max( rawIn.g, rawIn.b ) );
        vec3 baseHue = rawIn / max( peakIn, 0.001 );
        float cornerShade = clamp( peakIn / 1.20, 0.68, 1.02 );

        vec3 N = normalize( vWorldNormal );
        vec3 locN = normalize( vLocalNormal );
        vec3 absLocN = abs( locN );
        vec3 V = normalize( cameraPosition - vWorldPos );
        float camDist = distance( cameraPosition, vWorldPos );
        float detailLod = 1.0 - smoothstep( 45.0, 95.0, camDist );

        // Resolve local in-face meter coordinates (greedy quad UVs are exact meter multiples 0..w*0.25)
        vec2 fallbackPlaneM = ( absLocN.y >= absLocN.x && absLocN.y >= absLocN.z )
          ? vLocalPos.xz
          : ( ( absLocN.x >= absLocN.z ) ? vLocalPos.zy : vLocalPos.xy );
        float uvDeriv = abs( dFdx( vFaceUv.x ) ) + abs( dFdy( vFaceUv.y ) ) + abs( dFdx( vFaceUv.y ) ) + abs( dFdy( vFaceUv.x ) );
        vec2 faceM = ( uvDeriv > 1e-6 ) ? vFaceUv : fallbackPlaneM;

        // Dual-scale wrought-iron lantern chamber (0.50m) + leaded stained-glass casement pane (0.25m)
        vec2 cell50 = fract( faceM / 0.50 );
        vec2 cell25 = fract( faceM / 0.25 );
        float edgeDist50 = min( min( cell50.x, 1.0 - cell50.x ), min( cell50.y, 1.0 - cell50.y ) ) * 0.50;
        float edgeDist25 = min( min( cell25.x, 1.0 - cell25.x ), min( cell25.y, 1.0 - cell25.y ) ) * 0.25;

        float footprintM = clamp( max( length( dFdx( faceM ) ), length( dFdy( faceM ) ) ), 0.001, 0.16 );
        float ironBezel50 = ( 1.0 - smoothstep( 0.005, 0.036 + footprintM * 0.35, edgeDist50 ) );
        float leadMullion25 = ( 1.0 - smoothstep( 0.0015, 0.012 + footprintM * 0.25, edgeDist25 ) ) * detailLod;
        float frameMask = clamp( max( ironBezel50, leadMullion25 * 0.68 ), 0.0, 1.0 );

        // Desynchronized per-fixture gentle candlewick breathing flicker
        vec3 fixtureId = floor( vWorldPos * 1.25 + vec3( 0.17 ) );
        float lampPhase = emHash31( fixtureId );
        float paneVar = emHash21( floor( faceM / 0.25 ) + fixtureId.xz * 0.41 );
        float candleBreathe = 1.0
          + 0.048 * sin( uTime * ( 3.0 + lampPhase * 1.5 ) + lampPhase * 6.28318 )
          + 0.024 * sin( uTime * ( 7.1 + lampPhase * 2.1 ) + paneVar * 6.28318 );

        // Lower-center warm amber candlewick hotspot (only compact center core touches 0.93 bloom threshold)
        vec2 wickVec50 = ( cell50 - vec2( 0.50, 0.43 ) ) * vec2( 1.0, 0.86 );
        vec2 wickVec25 = ( cell25 - vec2( 0.50, 0.45 ) ) * vec2( 1.0, 0.88 );
        float r50 = length( wickVec50 );
        float r25 = length( wickVec25 );

        float wickHot50 = exp( -r50 * r50 * 28.0 );
        float wickHot25 = exp( -r25 * r25 * 22.0 ) * ( 0.48 + 0.24 * paneVar );
        float wickCore = clamp( max( wickHot50, wickHot25 ) * ( 1.0 - frameMask * 0.90 ), 0.0, 1.0 );

        // Smooth glass radial falloff from warm honey center toward deep copper-brown perimeter
        float glassGlow50 = 1.0 - smoothstep( 0.05, 0.52, r50 );
        float glassGlow25 = 1.0 - smoothstep( 0.04, 0.54, r25 );
        float glassRadial = clamp( mix( glassGlow50, glassGlow25, 0.36 ), 0.0, 1.0 );

        // Subtle frosted stained-glass ripple texture & warm rose-honey pane variation
        float frostGrain = ( detailLod > 0.05 )
          ? ( emNoise2( faceM * 28.0 + vec2( paneVar * 4.7 ) ) - 0.5 ) * 0.075 * detailLod
          : 0.0;
        // Preserve eerie spectral phosgene-green / ice-cyan soul-fire hue without shifting green flames orange
        float spectralFlameMask = clamp(
          max(
            smoothstep( 1.08, 1.48, baseHue.g / max( baseHue.r, 0.04 ) ),
            smoothstep( 1.12, 1.52, baseHue.b / max( baseHue.r, 0.04 ) )
          ),
          0.0,
          1.0
        );
        vec3 warmPaneTarget = mix(
          baseHue * vec3( 1.03, 0.86, 0.70 ),
          mix( baseHue, vec3( 1.0, 0.74, 0.36 ), 0.24 ),
          paneVar
        );
        vec3 spectralPaneTarget = mix(
          baseHue * vec3( 0.72, 1.05, 0.96 ),
          mix( baseHue, vec3( 0.46, 1.0, 0.86 ), 0.28 ),
          paneVar
        );
        vec3 paneHue = mix( warmPaneTarget, spectralPaneTarget, spectralFlameMask );

        float hearthWarmLift = 1.0 + 0.20 * clamp( uSubterraneanWarmHearthBoost, 0.0, 1.4 ) * ( 1.0 - spectralFlameMask * 0.65 );
        float gloomHdrLift = mix( 1.0, 1.32, clamp( uHostileSurfaceGloom, 0.0, 1.0 ) ) * hearthWarmLift;
        vec3 wroughtIronCol = mix( vec3( 0.042, 0.025, 0.018 ), baseHue * 0.095, 0.42 );
        vec3 deepCopperEdge = mix(
          baseHue * vec3( 0.26, 0.135, 0.072 ) + vec3( 0.032, 0.015, 0.008 ),
          baseHue * vec3( 0.10, 0.28, 0.24 ) + vec3( 0.008, 0.028, 0.024 ),
          spectralFlameMask
        );
        vec3 stainedGlassBody = paneHue * ( 0.38 + 0.32 * glassRadial + frostGrain ) * mix( 1.0, 1.18, clamp( uHostileSurfaceGloom, 0.0, 1.0 ) );
        vec3 coreTarget = mix( vec3( 1.0, 0.91, 0.68 ), vec3( 0.74, 1.0, 0.92 ), spectralFlameMask );
        vec3 warmWickCore = mix( baseHue, coreTarget, 0.38 ) * ( uPeakHdr * gloomHdrLift );

        // 3D normal & grazing-angle Fresnel glass thickness attenuation (eliminates flat 3D yellow box look)
        float ndotv = clamp( abs( dot( N, V ) ), 0.0, 1.0 );
        float grazingFalloff = mix( 0.54, 1.0, pow( ndotv, 0.68 ) );
        float capDim = mix( 1.0, 0.66, smoothstep( 0.68, 0.95, abs( N.y ) ) * ( 1.0 - wickCore * 0.35 ) );

        vec3 lanternCol = mix( deepCopperEdge, stainedGlassBody, glassRadial );
        lanternCol = mix( lanternCol, warmWickCore, wickCore );
        lanternCol *= candleBreathe * cornerShade * grazingFalloff * capDim;
        lanternCol = mix( lanternCol, wroughtIronCol, frameMask * 0.88 );

        gl_FragColor = vec4( lanternCol, uOpacity );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
    `});return i.onBeforeRender=ra,i}k(Go,"createVoxelEmissiveMaterial");function pa(e,o=uo,r={x:0,y:0,z:0},a={}){const{geometry:t,emissiveGeometry:i,stats:n}=zo(e,o,r),l=new aa,c=a.pbrMaterial||Ho(),d=new ho(t,c);if(d.castShadow=!0,d.receiveShadow=!0,d.name="voxel_solid",l.add(d),i){const m=a.emissiveMaterial||Go(),u=new ho(i,m);u.castShadow=!1,u.receiveShadow=!1,u.name="voxel_emissive",l.add(u)}return l.userData.voxelStats=n,l}k(pa,"buildVoxelMeshGroup");function ha(e={}){const o=new K(e.deepColor||"#0d3b56"),r=new K(e.midColor||"#1f7a8c"),a=new K(e.shallowColor||"#4fb8b0"),t=new K(e.shallowJadeColor||"#389ea0"),i=new K(e.foamColor||"#f4fcff"),n=new K(e.sunColor||"#fff3dc"),l=new K(e.skyColor||"#a8d5f7"),c=new K(e.fogColor||"#324552"),d=e.flowDir?new to(e.flowDir.x,e.flowDir.y).normalize():new to(.05,1).normalize(),m=e.sunDirection?e.sunDirection.clone().normalize():new ye(24,26.5,21).normalize(),u=new Co({uniforms:{uTime:{value:0},uDeepColor:{value:o},uMidColor:{value:r},uShallowColor:{value:a},uShallowJadeColor:{value:t},uFoamColor:{value:i},uSunColor:{value:n},uSkyColor:{value:l},uSunDir:{value:m},uMoonDir:y.uMoonDir,uMoonColor:y.uMoonColor,uDynamicRipples:y.uDynamicRipples,uDynamicRippleParams:y.uDynamicRippleParams,uFlowDir:{value:d},uFlowSpeed:{value:e.flowSpeed??1.15},uOpacity:{value:e.opacity??.84},uFogColor:{value:c},uFogDensity:{value:e.fogDensity??.0052},uShoreSwashStrength:{value:e.shoreSwashStrength??1},uSunGlintIntensity:{value:e.sunGlintIntensity??1},uHostileSurfaceGloom:g.uHostileSurfaceGloom,uHeightFogColor:g.uHeightFogColor,uHeightFogParams:g.uHeightFogParams,uSeasonId:f.uSeasonId,uSeasonWeights:f.uSeasonWeights,uSnowAccumulation:f.uSnowAccumulation,uWetnessGloss:f.uWetnessGloss,uSurfaceWetness:f.uSurfaceWetness,uFrostRimIntensity:f.uFrostRimIntensity,uLightningFlash:f.uLightningFlash,uManaSporeRim:f.uManaSporeRim,uEclipseTint:f.uEclipseTint,uManaSporeColor:f.uManaSporeColor,uEclipseCrimsonColor:f.uEclipseCrimsonColor,uSubterraneanBiolumRim:f.uSubterraneanBiolumRim,uSubterraneanBiolumColor:f.uSubterraneanBiolumColor},vertexShader:`
      attribute float aWaterDepth;

      uniform float uTime;
      uniform float uFlowSpeed;
      uniform float uSnowAccumulation;
      uniform float uFrostRimIntensity;

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec2 vUv;
      varying float vWaveSwell;
      varying float vWaterDepth;

      void main() {
        vUv = uv;
        vWaterDepth = aWaterDepth;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vec3 wNormal = normalize(mat3(modelMatrix) * normal);

        // Smooth 3D Gerstner-like surface waves across 0.5m subdivided river & lake vertices
        float horiz = smoothstep(0.52, 0.88, abs(wNormal.y));
        float bankDistV = clamp(min(uv.x, 1.0 - uv.x), 0.0, 0.5);
        float hasAttrDepth = step(0.01, aWaterDepth);
        float bankCalm = mix(
          smoothstep(0.0, 0.14, bankDistV),
          smoothstep(0.05, 0.38, aWaterDepth),
          hasAttrDepth
        );
        float freezeSignal = clamp(max(uSnowAccumulation, uFrostRimIntensity), 0.0, 1.0);
        float shoreFreezeZone = mix(
          1.0 - smoothstep(0.02, 0.22, bankDistV),
          1.0 - smoothstep(0.06, 0.42, aWaterDepth),
          hasAttrDepth
        );
        float edgeFreezeDamp = 1.0 - freezeSignal * shoreFreezeZone * 0.80;

        float t = uTime * uFlowSpeed;
        float ph1 = worldPos.x * 1.92 + worldPos.z * 1.34 - t * 2.15;
        float ph2 = worldPos.x * 2.68 - worldPos.z * 2.05 - t * 1.62;
        float ph3 = (worldPos.x * 0.88 - worldPos.z * 1.18) * 3.25 + t * 2.55;

        float w1 = sin(ph1);
        float w2 = cos(ph2);
        float w3 = sin(ph3);
        float waveEnv = bankCalm * edgeFreezeDamp * horiz;
        float swell = (w1 * 0.46 + w2 * 0.34 + w3 * 0.20) * bankCalm * edgeFreezeDamp;
        float amp = 0.022 * waveEnv;

        worldPos.y += (w1 * 0.46 + w2 * 0.34 + w3 * 0.20) * amp;

        // Analytical 3D vertex wave slope normal perturbation for dynamic wave refraction
        float dHdx = (cos(ph1) * (1.92 * 0.46) - sin(ph2) * (2.68 * 0.34) + cos(ph3) * (0.88 * 3.25 * 0.20)) * amp;
        float dHdz = (cos(ph1) * (1.34 * 0.46) + sin(ph2) * (2.05 * 0.34) - cos(ph3) * (1.18 * 3.25 * 0.20)) * amp;
        wNormal = normalize(wNormal + vec3(-dHdx * 1.35, 0.0, -dHdz * 1.35));

        vWaveSwell = swell;
        vWorldPos = worldPos.xyz;
        vWorldNormal = wNormal;

        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform vec3 uDeepColor;
      uniform vec3 uMidColor;
      uniform vec3 uShallowColor;
      uniform vec3 uShallowJadeColor;
      uniform vec3 uFoamColor;
      uniform vec3 uSunColor;
      uniform vec3 uSkyColor;
      uniform vec3 uSunDir;
      uniform vec3 uMoonDir;
      uniform vec3 uMoonColor;
      uniform vec4 uDynamicRipples[8];
      uniform vec4 uDynamicRippleParams[8];
      uniform vec2 uFlowDir;
      uniform float uFlowSpeed;
      uniform float uOpacity;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      uniform float uShoreSwashStrength;
      uniform float uSunGlintIntensity;
      uniform float uHostileSurfaceGloom;
      uniform vec3 uHeightFogColor;
      uniform vec4 uHeightFogParams;

      uniform float uSeasonId;
      uniform vec4 uSeasonWeights;
      uniform float uSnowAccumulation;
      uniform float uWetnessGloss;
      uniform float uSurfaceWetness;
      uniform float uFrostRimIntensity;
      uniform float uLightningFlash;
      uniform float uManaSporeRim;
      uniform float uEclipseTint;
      uniform vec3 uManaSporeColor;
      uniform vec3 uEclipseCrimsonColor;
      uniform float uSubterraneanBiolumRim;
      uniform vec3 uSubterraneanBiolumColor;

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec2 vUv;
      varying float vWaveSwell;
      varying float vWaterDepth;

      #include <common>

      float hash21(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }

      float valueNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      // Rotated 4-octave continuous 2D FBM (smooth, crease-free, zero polygon grid lines)
      float fbm2(vec2 p) {
        const mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
        float sum = 0.0;
        float amp = 0.52;
        for (int i = 0; i < 4; i++) {
          sum += amp * valueNoise(p);
          p = rot * p * 2.05 + vec2(3.17, 1.83);
          amp *= 0.48;
        }
        return sum;
      }

      // V17 Dual-Layer Gravity Swell + Counter-Propagating Capillary Wave Interference Field
      float evalDualWaterRipple(vec2 xz, vec2 flow, float t, float detailWeight) {
        vec2 perp = vec2(-flow.y, flow.x);

        // Layer 1: Primary directional swell train & organic eddy FBM
        vec2 uv1 = xz * 1.82 - flow * (t * 0.94) + perp * (t * 0.26);
        float g1 = sin(dot(xz, flow * 3.15 + perp * 1.28) - t * 2.28) * 0.38
                 + cos(dot(xz, flow * 2.02 - perp * 2.45) - t * 1.76) * 0.26;
        float f1 = fbm2(uv1) - 0.5;

        // Layer 2: Cross-wind capillary interference wavelets creating shimmering sun-glint scale facets
        vec2 uv2 = xz * 4.45 - flow * (t * 0.40) - perp * (t * 0.62) + vec2(4.7, 2.3);
        float g2 = sin(dot(xz, -flow * 4.60 + perp * 5.35) + t * 2.82) * 0.21
                 + sin(dot(xz, flow * 5.85 + perp * 3.90) - t * 3.35) * 0.14;
        float f2 = (fbm2(uv2) - 0.5) * 0.70;

        float primaryLayer = g1 * 0.40 + f1 * 0.60;
        float capillaryLayer = g2 * 0.42 + f2 * 0.58;
        return primaryLayer + capillaryLayer * 0.64 * detailWeight;
      }

      // Crisp Layered Ripple Foam Lace evaluator around a waterfall plunge or splash focus
      float evalPlungeRippleLace(
        vec2 worldXz,
        vec2 centerXz,
        vec2 radScale,
        float minZGate,
        float t,
        float laceField,
        float warp
      ) {
        vec2 d = (worldXz - centerXz) * radScale;
        float r = length(d);
        float downstreamGate = smoothstep(minZGate - 0.45, minZGate + 0.35, worldXz.y + warp * 0.25);
        if (r > 2.65 || downstreamGate <= 0.001) return 0.0;

        // Layer 1: Tight aerated filigree impact collar right at the asymptotic waterfall toe
        float toeCollar = (1.0 - smoothstep(0.18, 0.62, r - warp * 0.16))
          * smoothstep(0.36, 0.72, laceField * 0.82 + 0.24);

        // Layer 2: Outward-propagating dual-frequency concentric lace ripple rings
        // Leaves clear emerald-jade water visible between every crisp ripple ring!
        float ringEnv = smoothstep(0.20, 0.52, r) * (1.0 - smoothstep(1.05, 2.45, r));
        float phaseA = fract(r * 2.35 - t * 0.78 + warp * 0.38);
        float phaseB = fract(r * 4.10 - t * 1.12 - warp * 0.28 + 0.37);
        float crestA = 1.0 - smoothstep(0.0, 0.115, abs(phaseA - 0.5));
        float crestB = (1.0 - smoothstep(0.0, 0.085, abs(phaseB - 0.5))) * 0.72;
        float lacePerforation = smoothstep(0.38, 0.74, laceField);
        float concentricLace = max(crestA, crestB) * ringEnv * lacePerforation * 0.92;

        return clamp(max(toeCollar * 0.88, concentricLace) * downstreamGate, 0.0, 0.92);
      }

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 toCam = cameraPosition - vWorldPos;
        float camDist = length(toCam);
        vec3 V = toCam / max(camDist, 1e-5);
        vec3 L = normalize(uSunDir);

        float absNy = abs(N.y);
        // Parabolic waterfall meshes encode vUv.y >= 10.0 so curved weir lips & asymptotic toes blend seamlessly
        float isCurvedWaterfallUv = step(9.5, vUv.y);
        float fallCurvParam = clamp(vUv.y - 10.0, 0.0, 1.0);
        float normalRiverMask = smoothstep(0.56, 0.82, absNy);
        float curvedEndBlend = isCurvedWaterfallUv * (
          (1.0 - smoothstep(0.0, 0.14, fallCurvParam)) +
          smoothstep(0.84, 1.0, fallCurvParam)
        );
        float isRiver = mix(normalRiverMask, clamp(curvedEndBlend, 0.0, 1.0), isCurvedWaterfallUv);
        float isFall = 1.0 - isRiver;

        float t = uTime * uFlowSpeed;
        vec2 flow = normalize(uFlowDir + vec2(1e-5, 0.0));
        vec2 perpFlow = vec2(-flow.y, flow.x);

        float microRippleFade = 1.0 - smoothstep(48.0, 92.0, camDist);

        // Transverse river cross-section distance [0.0 at shoreline -> 0.5 at channel center]
        float bankDist = clamp(min(vUv.x, 1.0 - vUv.x), 0.0, 0.5);

        float winterWeight = clamp(uSeasonWeights.w, 0.0, 1.0);
        float winterFreeze = clamp(max(winterWeight * 0.78 + uSnowAccumulation * 0.52, uFrostRimIntensity), 0.0, 1.0);

        // Physical Water Depth: read real per-vertex aWaterDepth (> 0.01), or auto-fallback to bankDist
        float bedMacro = fbm2(vWorldPos.xz * 0.38 + vec2(3.1, 7.4));
        float bedPebble = valueNoise(vWorldPos.xz * 2.85 + vec2(1.4, 5.2));
        float channelNorm = clamp(bankDist / 0.47, 0.0, 1.0);
        float channelCurve = pow(smoothstep(0.0, 1.0, channelNorm), 1.15);
        float fallbackDepthM = clamp(
          mix(0.10, 2.35, channelCurve)
            + (bedMacro - 0.5) * mix(0.05, 0.34, channelNorm)
            + (bedPebble - 0.5) * 0.03,
          0.08,
          2.55
        );
        bool hasRealDepth = (vWaterDepth > 0.01) && (isCurvedWaterfallUv < 0.5);
        float waterDepthM = hasRealDepth
          ? clamp(vWaterDepth + (bedPebble - 0.5) * 0.025 * smoothstep(0.10, 0.45, vWaterDepth), 0.05, 3.20)
          : fallbackDepthM;

        // Dual Micro-Normals computed early so shallow caustics & Fresnel share exact wave slope
        vec3 shadingN = N;
        vec2 rippleSlopeXz = vec2(0.0);
        if (isRiver > 0.002) {
          float eps = 0.065;
          float hC = evalDualWaterRipple(vWorldPos.xz, flow, t, microRippleFade);
          float hX = evalDualWaterRipple(vWorldPos.xz + vec2(eps, 0.0), flow, t, microRippleFade);
          float hZ = evalDualWaterRipple(vWorldPos.xz + vec2(0.0, eps), flow, t, microRippleFade);
          float shallowCalm = mix(0.62, 1.0, smoothstep(0.08, 0.52, waterDepthM));
          rippleSlopeXz = vec2(hC - hX, hC - hZ) * (1.85 * shallowCalm);
        }

        // Physical Beer-Lambert Spectral Absorption (absorbs red first -> jade #1e6b68 -> sapphire-emerald #0c3542)
        vec3 beerTransmittance = exp(-vec3(1.68, 0.56, 0.38) * waterDepthM);

        vec3 riverBase = uMidColor;
        float riverFoamMask = 0.0;
        float iceRimMask = 0.0;
        float iceCrystalGrain = 0.0;
        float rainSplashGlint = 0.0;

        // =====================================================================
        // 1. HORIZONTAL RIVER & LAKE: REAL DEPTH REFRACTION, CAUSTICS & LACE
        // =====================================================================
        if (isRiver > 0.002) {
          float shallowToJadeT = smoothstep(0.08, 0.62, waterDepthM);
          vec3 crystalShallowCol = mix(uShallowColor, uShallowJadeColor, shallowToJadeT);
          float jadeToDeepT = smoothstep(0.45, 1.95, waterDepthM);
          vec3 deepVolumeCol = mix(uMidColor, uDeepColor, jadeToDeepT);

          // Subtle winter glacial cooling
          crystalShallowCol = mix(crystalShallowCol, vec3(0.22, 0.40, 0.46), winterFreeze * 0.34);
          deepVolumeCol = mix(deepVolumeCol, vec3(0.04, 0.15, 0.22), winterFreeze * 0.40);

          riverBase = crystalShallowCol * beerTransmittance * mix(0.98, 0.40, jadeToDeepT)
                    + deepVolumeCol * (vec3(1.0) - beerTransmittance);

          // Warm Sunlit Underwater Wave-Focusing Caustics Dapples (vivid in depth < 0.35m..0.75m, zero Voronoi lines)
          float sunDayVis = smoothstep(0.02, 0.30, L.y);
          float causticDepthMask = (1.0 - smoothstep(0.18, 0.95, waterDepthM))
            * (0.65 + 0.35 * (1.0 - smoothstep(0.05, 0.35, waterDepthM)))
            * sunDayVis
            * (1.0 - winterFreeze * 0.72);
          if (causticDepthMask > 0.004) {
            vec2 refrXz = vWorldPos.xz + rippleSlopeXz * (0.12 + 0.18 * clamp(waterDepthM, 0.05, 0.65));
            float cWarpA = fbm2(refrXz * 1.85 - flow * (t * 0.48));
            float cWarpB = fbm2(refrXz * 2.15 + perpFlow * (t * 0.36) + vec2(2.9, 5.1));
            float cw1 = sin(dot(refrXz, vec2(4.4, 2.6)) - t * 1.62 + cWarpA * 3.6);
            float cw2 = sin(dot(refrXz, vec2(-3.3, 4.7)) + t * 1.34 + cWarpB * 3.4);
            float cw3 = cos(dot(refrXz, vec2(2.2, -5.1)) - t * 1.88 + (cWarpA - cWarpB) * 2.2);
            float causticFocus = pow(clamp((cw1 * 0.42 + cw2 * 0.40 + cw3 * 0.18) * 0.5 + 0.5, 0.0, 1.0), 3.1);
            vec3 warmCausticGold = mix(vec3(1.0, 0.88, 0.58), uSunColor, 0.45);
            riverBase += warmCausticGold * beerTransmittance * (causticFocus * 0.24 * causticDepthMask);
          }

          // Winter Crystalline Shoreline Thin-Ice & Frost Shelf
          float shoreMetric = hasRealDepth ? clamp(waterDepthM * 0.42, 0.0, 0.5) : bankDist;
          if (winterFreeze > 0.01) {
            float iceMacro = fbm2(vWorldPos.xz * 2.4 + vec2(2.7, 6.1));
            float iceFine = valueNoise(vWorldPos.xz * 8.5 + vec2(1.3, 4.9));
            float iceReach = mix(0.035, 0.20, winterFreeze) + (iceMacro - 0.5) * 0.10 + (iceFine - 0.5) * 0.04;
            iceRimMask = (1.0 - smoothstep(iceReach - 0.042, iceReach + 0.026, shoreMetric)) * winterFreeze;
            iceCrystalGrain = smoothstep(0.42, 0.82, iceMacro * 0.55 + iceFine * 0.55) * iceRimMask;
          }

          // Raindrop water-surface concentric dimples during rain / thunderstorm
          float waterRainWet = max(uSurfaceWetness, uWetnessGloss);
          if (waterRainWet > 0.04 && microRippleFade > 0.05) {
            vec2 rainCell = floor(vWorldPos.xz * 3.2);
            float rHash = hash21(rainCell);
            float rPhase = fract(uTime * (2.1 + rHash * 1.3) + rHash * 11.3);
            float rRad = length(fract(vWorldPos.xz * 3.2) - 0.5);
            rainSplashGlint = (1.0 - smoothstep(0.0, 0.05, abs(rRad - rPhase * 0.44))) * (1.0 - rPhase) * waterRainWet * microRippleFade;
          }

          // Crisp Layered Ripple Foam Lace (Shoreline Dual-Ripple Lace + Plunge-Pool Concentric Ripple Lace)
          float laceNoiseA = fbm2(vWorldPos.xz * 5.2 - flow * (t * 0.68));
          float laceNoiseB = valueNoise(vWorldPos.xz * 14.5 + perpFlow * (t * 0.42));
          float laceField = laceNoiseA * 0.56 + laceNoiseB * 0.48;
          float shoreDepthDist = hasRealDepth ? waterDepthM : (bankDist * 2.6);

          // V17 Dynamic Shoreward-Advancing Surf Swash & Multi-Band Cellular Foam Lace (Rivers, Lakes & Ocean Coasts)
          float swashStr = clamp(uShoreSwashStrength, 0.0, 2.0);
          // Layer 1: Animated shore-contact swash surge oscillating gently along wet beach/cobbles (depth < 0.18m)
          float swashTide = 0.035 * sin(uTime * 1.45 + laceNoiseA * 4.2);
          float effShoreDist = max(0.0, shoreDepthDist + swashTide);
          float shoreContactLace = (1.0 - smoothstep(0.035, 0.185, effShoreDist))
            * smoothstep(0.46, 0.76, laceField + 0.08)
            * 0.84;

          // Layer 2: Shoreward-rolling asymmetric surf crests (steep whitecap front + trailing lacy bubble wake, depth 0.08m .. 0.54m)
          float surfTrainA = fract(shoreDepthDist * 4.85 + uTime * 0.62 + (laceNoiseA - 0.5) * 0.48);
          float surfCrestA = smoothstep(0.36, 0.52, surfTrainA) * (1.0 - smoothstep(0.53, 0.63, surfTrainA));
          float surfWakeA = smoothstep(0.18, 0.50, surfTrainA) * (1.0 - smoothstep(0.50, 0.56, surfTrainA))
            * smoothstep(0.52, 0.80, laceNoiseB) * 0.52;

          float surfTrainB = fract(shoreDepthDist * 8.20 + uTime * 0.88 - (laceNoiseA - 0.5) * 0.36 + 0.43);
          float surfCrestB = (1.0 - smoothstep(0.0, 0.095, abs(surfTrainB - 0.5))) * 0.68;

          float shoalEnvelope = smoothstep(0.04, 0.12, shoreDepthDist) * (1.0 - smoothstep(0.28, 0.56, shoreDepthDist));
          float shoreSecondLace = max(surfCrestA + surfWakeA, surfCrestB)
            * shoalEnvelope
            * smoothstep(0.40, 0.74, laceField)
            * 0.72;
          vec2 steppedPixXz = floor(vWorldPos.xz * 8.0) / 8.0;
          float steppedFoamCell = hash21(steppedPixXz + floor(uTime * 2.2) * 0.13);
          float shallowPixelBand = (1.0 - smoothstep(0.24, 0.42, shoreDepthDist))
            * step(0.38, fract(shoreDepthDist * 5.6 + uTime * 0.72 + steppedFoamCell * 0.35))
            * 0.78;
          float shoreFoam = clamp(max(max(shoreContactLace, shoreSecondLace), shallowPixelBand) * swashStr, 0.0, 0.93);

          // Plunge-Pool Concentric Ripple Foam Lace below Lower Waterfall, Upper Waterfall & Waterwheel
          float plungeWarp = (fbm2(vWorldPos.xz * 2.4 - flow * (t * 1.15)) - 0.5) * 1.25;
          float lowerToeX = sin(-9.95 * 0.055) * 1.25;
          float upperToeX = sin(-20.05 * 0.055) * 1.25;

          float lowerLace = evalPlungeRippleLace(
            vWorldPos.xz,
            vec2(lowerToeX, -9.85),
            vec2(0.42, 0.78),
            -10.35,
            t,
            laceField,
            plungeWarp
          ) * (1.0 - smoothstep(0.5, 1.4, abs(vWorldPos.y - 2.0)));

          float upperLace = evalPlungeRippleLace(
            vWorldPos.xz,
            vec2(upperToeX, -20.05),
            vec2(0.45, 0.82),
            -20.55,
            t,
            laceField,
            plungeWarp
          ) * (1.0 - smoothstep(0.5, 1.4, abs(vWorldPos.y - 5.6)));

          float wheelLace = evalPlungeRippleLace(
            vWorldPos.xz,
            vec2(-6.3, -4.25),
            vec2(0.85, 0.85),
            -5.6,
            t * 0.9,
            laceField,
            plungeWarp * 0.6
          ) * (1.0 - smoothstep(0.5, 1.4, abs(vWorldPos.y - 2.0))) * 0.82;

          riverFoamMask = clamp(max(shoreFoam, max(max(lowerLace, upperLace), wheelLace)), 0.0, 0.88);
        }

        // =====================================================================
        // 2. 3D PARABOLIC ROUNDED-WEIR WATERFALL CURTAIN (Opacity 0.91 ~ 0.97)
        // =====================================================================
        vec3 fallWaterCol = uMidColor;
        float fallFoamMask = 0.0;
        float fallMistGlint = 0.0;

        if (isFall > 0.002) {
          float lateral = abs(N.x) > abs(N.z) ? vWorldPos.z : vWorldPos.x;
          float streamCoord = isCurvedWaterfallUv > 0.5
            ? (fallCurvParam * 4.6)
            : (-vWorldPos.y * 0.72);

          float silkWarp = (fbm2(vec2(lateral * 1.75, streamCoord * 0.65 - t * 2.25)) - 0.5) * 0.30;
          vec2 curtainUv1 = vec2((lateral + silkWarp) * 4.4, streamCoord * 0.92 - t * 3.9);
          vec2 curtainUv2 = vec2((lateral - silkWarp * 0.55) * 8.8 + 2.7, streamCoord * 1.45 - t * 5.4);
          vec2 curtainUv3 = vec2(lateral * 15.5 - 1.3, streamCoord * 2.20 - t * 6.8);

          float silkA = fbm2(curtainUv1);
          float silkB = (microRippleFade > 0.04) ? fbm2(curtainUv2) : silkA;
          float silkC = (microRippleFade > 0.15) ? valueNoise(curtainUv3) : silkB;
          float silkStrands = smoothstep(0.32, 0.76, silkA * 0.48 + silkB * 0.36 + silkC * 0.22);
          float fineRibbons = smoothstep(0.56, 0.86, silkB * 0.55 + silkC * 0.48);

          if (microRippleFade > 0.05) {
            float fineSpray = valueNoise(vec2(lateral * 16.0, streamCoord * 4.2 - t * 7.8));
            fallMistGlint = smoothstep(0.76, 0.95, fineSpray) * silkStrands * microRippleFade;
          }

          // Aerated rounded weir rollover crest, mid-cascade rock bulges & asymptotic plunge lace
          float crestAndPlunge = 0.0;
          if (isCurvedWaterfallUv > 0.5) {
            float weirCrest = smoothstep(0.03, 0.17, fallCurvParam) * (1.0 - smoothstep(0.19, 0.42, fallCurvParam));
            float midRockCascade = exp(-pow((fallCurvParam - 0.50) / 0.16, 2.0)) * smoothstep(0.45, 0.78, silkA);
            float toeApronLace = smoothstep(0.68, 0.92, fallCurvParam);
            crestAndPlunge = clamp(max(weirCrest * 0.90, max(midRockCascade * 0.68, toeApronLace * 0.95)), 0.0, 1.0);
          } else {
            float nearY92 = 1.0 - smoothstep(0.0, 0.75, abs(vWorldPos.y - 9.2));
            float nearY80 = 1.0 - smoothstep(0.0, 0.55, abs(vWorldPos.y - 8.0));
            float nearY56 = 1.0 - smoothstep(0.0, 0.85, abs(vWorldPos.y - 5.6));
            float nearY20 = 1.0 - smoothstep(0.0, 0.95, abs(vWorldPos.y - 2.0));
            crestAndPlunge = clamp(max(max(nearY92, nearY80), max(nearY56, nearY20)), 0.0, 1.0);
          }

          float mistBillow = fbm2(vec2(lateral * 3.4, streamCoord * 1.5 - t * 3.3));
          float aerateLace = smoothstep(0.30, 0.76, crestAndPlunge * (0.48 + mistBillow * 0.64));
          float edgeVeil = (1.0 - smoothstep(0.008, 0.09, bankDist)) * smoothstep(0.36, 0.74, silkA) * 0.68;

          // Rich emerald-jade body (#1e6b68 -> #33998e) woven with bright aerated whitewater strands
          vec3 deepJadeCore = mix(uDeepColor, uMidColor, 0.68);
          vec3 sunlitJadeBody = mix(uMidColor, uShallowJadeColor, clamp(silkA * 0.78 + 0.24, 0.0, 1.0));
          fallWaterCol = mix(deepJadeCore, sunlitJadeBody, clamp(0.35 + silkStrands * 0.65, 0.0, 1.0));
          fallFoamMask = clamp(
            max(silkStrands * 0.58 + fineRibbons * 0.24, max(aerateLace * 0.86, edgeVeil)),
            0.0,
            0.90
          );
        }

        // =====================================================================
        // 3. FRESNEL SKY-CLOUD REFLECTION & PINPOINT SUNLIGHT GOLD SPARKLES
        // =====================================================================
        vec3 baseWater = mix(fallWaterCol, riverBase, isRiver);
        float foamMask = mix(fallFoamMask, riverFoamMask, isRiver);

        if (isRiver > 0.002) {
          float iceDamp = 1.0 - iceRimMask * 0.85;
          vec3 rippleGrad = vec3(rippleSlopeXz.x, 0.0, rippleSlopeXz.y) * (isRiver * iceDamp);
          shadingN = normalize(N + rippleGrad);
        } else {
          // Subtle 3D normal fluting along waterfall silk strands for lively specular catchlights
          float latFlute = sin(vWorldPos.x * 9.5 + uTime * 3.2) * 0.08;
          shadingN = normalize(N + vec3(latFlute, 0.06, 0.0));
        }

        // Physical Schlick Fresnel
        float fresnel = 0.03 + 0.97 * pow(1.0 - max(dot(shadingN, V), 0.0), 4.0);

        // Luminous sky dome + drifting soft cumulus cloud reflections
        vec3 R = reflect(-V, shadingN);
        float reflElev = clamp(R.y, 0.0, 1.0);
        float sunElevVis = smoothstep(-0.04, 0.22, L.y);
        float sunAzimuthGlow = pow(max(dot(normalize(vec3(R.x, max(R.y, 0.04), R.z)), L), 0.0), 4.0) * sunElevVis;
        vec3 skyHorizonCol = mix(uSkyColor * vec3(0.88, 0.93, 0.98), uSunColor * 0.72, (0.22 + 0.30 * sunAzimuthGlow) * sunElevVis);
        vec3 skyZenithCol = uSkyColor * vec3(0.54, 0.74, 0.96);
        vec3 skyReflection = mix(skyHorizonCol, skyZenithCol, smoothstep(0.03, 0.68, reflElev));

        // Soft drifting sky clouds reflected across calm & rippled water
        vec2 skyCloudUv = R.xz / max(R.y + 0.28, 0.22) * 0.85 + vec2(uTime * 0.018, -uTime * 0.012);
        float cloudWisp = smoothstep(0.48, 0.78, fbm2(skyCloudUv));
        vec3 cloudCol = mix(vec3(0.86, 0.92, 0.98), uSunColor * 0.92, 0.28 * sunElevVis);
        skyReflection = mix(skyReflection, cloudCol, cloudWisp * 0.34 * smoothstep(0.02, 0.45, reflElev));

        // V17 Three-Tier Sun-Glint Specular Scales (Broad Solar Path + Interference Wave-Scale Glints + Diamond Sparkles)
        float gloomWater = clamp(uHostileSurfaceGloom, 0.0, 1.0);
        skyReflection = mix(skyReflection, mix(uFogColor * 1.12, vec3(0.16, 0.22, 0.28), 0.45), gloomWater * 0.62);
        skyReflection = mix(skyReflection, uEclipseCrimsonColor * 0.72, clamp(uEclipseTint, 0.0, 1.0) * 0.58);
        skyReflection += uManaSporeColor * (clamp(uManaSporeRim, 0.0, 1.0) * 0.16 * fresnel);
        skyReflection += uSubterraneanBiolumColor * (clamp(uSubterraneanBiolumRim, 0.0, 1.2) * 0.18 * fresnel);

        // Dynamic vessel-wake & frog/otter splash rings on single-pass river surface
        if (isRiver > 0.01) {
          for (int i = 0; i < 8; i++) {
            vec4 rip = uDynamicRipples[i];
            if (abs(rip.w) > 1e-4) {
              vec4 rp = uDynamicRippleParams[i];
              float age = uTime - rip.z;
              float maxLife = rp.y / max(0.45, rp.x) + 1.8;
              if (age >= 0.0 && age <= maxLife) {
                float rD = length(vWorldPos.xz - rip.xy);
                if (rD <= rp.y + 1.0) {
                  float dR = abs(rD - age * rp.x);
                  float band = (1.0 - smoothstep(0.0, 0.34, dR)) * exp(-age * 0.42) * (1.0 - smoothstep(rp.y * 0.72, rp.y, rD));
                  foamMask = clamp(max(foamMask, band * 0.82 * isRiver), 0.0, 0.92);
                }
              }
            }
          }
        }

        vec3 M = normalize(uMoonDir.y > 0.03 ? uMoonDir : vec3(-L.x, max(0.28, -L.y), -L.z));
        float moonElevVis = (1.0 - smoothstep(-0.06, 0.12, L.y)) * smoothstep(0.02, 0.25, M.y);
        vec3 H = normalize(L + V);
        float NdotH = max(dot(shadingN, H), 0.0);
        float glintScaleA = valueNoise(vWorldPos.xz * 8.6 + vec2(t * 1.35, -t * 1.05));
        float glintScaleB = valueNoise(vWorldPos.xz * 15.2 + vec2(-t * 1.15, t * 1.48) + vec2(3.7, 6.1));
        float scaleInterference = smoothstep(0.46, 0.84, glintScaleA * 0.55 + glintScaleB * 0.55);
        float diamondFacet = smoothstep(0.74, 0.95, glintScaleA * glintScaleB * 1.45) * microRippleFade;

        // Anisotropic horizontal solar/lunar glint ribbon stretching toward low dawn/dusk/moon horizon
        vec3 sunAzAxis = normalize(vec3(L.x, 0.0, L.z) + vec3(1e-4, 0.0, 0.0));
        vec3 T_sun = normalize(sunAzAxis - shadingN * dot(sunAzAxis, shadingN) + vec3(1e-4, 0.0, 0.0));
        vec3 B_sun = normalize(cross(shadingN, T_sun));
        float aLongS = mix(0.28, 0.09, smoothstep(0.04, 0.60, L.y));
        float aTranS = mix(0.06, 0.038, smoothstep(0.04, 0.60, L.y));
        float ggxDenS = (dot(T_sun, H) * dot(T_sun, H)) / (aLongS * aLongS) + (dot(B_sun, H) * dot(B_sun, H)) / (aTranS * aTranS) + NdotH * NdotH;
        float anisoSunD = 1.0 / max(3.14159 * aLongS * aTranS * ggxDenS * ggxDenS, 1e-3);
        float anisoSunRibbon = (anisoSunD * 0.045) / (1.0 + anisoSunD * 0.038);

        vec3 Hm = normalize(M + V);
        vec3 moonAzAxis = normalize(vec3(M.x, 0.0, M.z) + vec3(1e-4, 0.0, 0.0));
        vec3 T_moon = normalize(moonAzAxis - shadingN * dot(moonAzAxis, shadingN) + vec3(1e-4, 0.0, 0.0));
        vec3 B_moon = normalize(cross(shadingN, T_moon));
        float NdotHm = max(dot(shadingN, Hm), 0.0);
        float ggxDenM = (dot(T_moon, Hm) * dot(T_moon, Hm)) / 0.048 + (dot(B_moon, Hm) * dot(B_moon, Hm)) / 0.0028 + NdotHm * NdotHm;
        float anisoMoonD = 1.0 / max(3.14159 * 0.22 * 0.053 * ggxDenM * ggxDenM, 1e-3);
        float moonSilverRibbon = ((anisoMoonD * 0.038) / (1.0 + anisoMoonD * 0.035)) * (0.65 + 0.65 * scaleInterference) * moonElevVis;

        float glintBoost = clamp(uSunGlintIntensity, 0.0, 2.2) * mix(1.0, 0.32, gloomWater);
        float sunPinpointGlint = (
          anisoSunRibbon * (0.72 + diamondFacet * 0.85)
          + pow(NdotH, 320.0) * (0.55 + diamondFacet * 0.95)
          + pow(NdotH, 105.0) * scaleInterference * 0.38
        ) * sunElevVis * glintBoost;
        float sunWarmSheen = pow(NdotH, 34.0) * (0.65 + 0.35 * scaleInterference) * sunElevVis * glintBoost;

        // Clean, crisp pearlescent white-aqua surf foam (tempered cleanly in dark hostile domains)
        float sunLitFoam = clamp(dot(N, L) * 0.34 + 0.68, 0.56, 0.98);
        vec3 shadedFoam = uFoamColor * mix(vec3(0.78, 0.89, 0.94), vec3(0.96, 0.98, 0.99), sunLitFoam);
        shadedFoam *= mix(1.0, 0.72, gloomWater);

        vec3 finalCol = mix(baseWater * mix(1.0, 0.78, gloomWater), shadedFoam, foamMask);

        // Translucent winter riverbank thin-ice shelf
        if (iceRimMask > 0.002) {
          vec3 glacialIceCol = mix(
            vec3(0.58, 0.75, 0.86),
            vec3(0.80, 0.88, 0.94),
            clamp(iceCrystalGrain * 0.72 + (1.0 - bankDist * 4.5) * 0.35, 0.0, 1.0)
          );
          finalCol = mix(finalCol, glacialIceCol, clamp(iceRimMask * 0.78, 0.0, 0.88));
        }

        float reflWeight = clamp(fresnel * 0.66 * (1.0 - foamMask * 0.76), 0.0, 0.72);
        finalCol = mix(finalCol, skyReflection, reflWeight);

        vec3 gildedSunCol = mix(uSunColor, vec3(1.0, 0.76, 0.36), (1.0 - smoothstep(0.04, 0.42, L.y)) * 0.55);
        vec3 sunSparkleTerm = gildedSunCol * (
          (sunPinpointGlint * (0.88 + iceRimMask * 0.25) + sunWarmSheen * 0.048) * (1.0 - foamMask * 0.56)
          + fallMistGlint * isFall * 0.22 * sunElevVis
        ) + uMoonColor * (moonSilverRibbon * glintBoost * (1.0 - foamMask * 0.56));
        finalCol += sunSparkleTerm;
        finalCol += vec3(0.64, 0.78, 0.90) * (rainSplashGlint * 0.26)
                  + vec3(0.32, 0.42, 0.56) * (uLightningFlash * (0.20 + fresnel * 0.32));

        // Crystal-clear shallow shore (depth < 0.35m -> alpha 0.26 ~ 0.42) -> deep sapphire-emerald core (0.84 ~ 0.90)
        // Parabolic 3D waterfall curtain has rich silky body opacity (0.91 ~ 0.97) so zero terrain blocks show through!
        float opacityScale = clamp(uOpacity / 0.84, 0.74, 1.12);
        float shallowAlphaT = smoothstep(0.05, 0.35, waterDepthM);
        float deepAlphaT = smoothstep(0.35, 1.95, waterDepthM);
        float beerDepthAlpha = mix(
          mix(0.24, 0.38, shallowAlphaT),
          0.85,
          deepAlphaT
        );
        float riverAlpha = clamp(
          beerDepthAlpha * opacityScale + fresnel * 0.14 + foamMask * 0.34 + iceRimMask * 0.26,
          0.26,
          0.92
        );
        float fallAlpha = clamp(
          0.91 + fallFoamMask * 0.055 + fresnel * 0.015,
          0.91,
          0.97
        );
        float alpha = mix(fallAlpha, riverAlpha, isRiver);

        // V17 Exponential Rayleigh + Diurnal Valley Height-Fog Aerial Perspective
        float baseFogF = 1.0 - exp(-uFogDensity * uFogDensity * camDist * camDist);
        float valleyBand = exp(-max(vWorldPos.y - uHeightFogParams.x, 0.0) * uHeightFogParams.y);
        float distGate = smoothstep(20.0, 175.0, camDist) * (1.0 - baseFogF * 0.84);
        float heightMistF = clamp(valleyBand * distGate * uHeightFogParams.z * 0.85, 0.0, 0.52);
        vec3 mistTint = mix(uFogColor, uHeightFogColor, clamp((1.0 - baseFogF) * 0.68, 0.0, 0.68));
        float combinedFogF = clamp(baseFogF + heightMistF * (1.0 - baseFogF), 0.0, 1.0);
        vec3 resolvedFogCol = mix(mistTint, uFogColor, smoothstep(0.52, 0.96, baseFogF));
        finalCol = mix(finalCol, resolvedFogCol, combinedFogF);

        gl_FragColor = vec4(finalCol, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,transparent:!0,depthWrite:e.depthWrite??!1,side:e.side??ta});return No(u),u}k(ha,"createWaterfallAndRiverMaterial");const xe=Object.freeze({ocean:Object.freeze({id:0,key:"ocean",defaultMinDepthM:1.65,defaultMaxDepthM:4.8,subsurfaceRatio:.42,flowDir:Object.freeze([.28,.96]),flowSpeed:1.24,currentSpeedMps:.94,bands:Object.freeze([Object.freeze({dirX:.3,dirZ:.953939,k:.62,omega:1.48,amp:.135,steepness:.4}),Object.freeze({dirX:.953939,dirZ:-.3,k:1.18,omega:2.05,amp:.064,steepness:.32}),Object.freeze({dirX:-.46,dirZ:.887919,k:2.45,omega:3.15,amp:.028,steepness:.24})])}),lake:Object.freeze({id:1,key:"lake",defaultMinDepthM:1.05,defaultMaxDepthM:3.4,subsurfaceRatio:.38,flowDir:Object.freeze([.16,.987117]),flowSpeed:.74,currentSpeedMps:.24,bands:Object.freeze([Object.freeze({dirX:.22,dirZ:.9755,k:1.26,omega:1.38,amp:.032,steepness:.24}),Object.freeze({dirX:.9755,dirZ:-.22,k:1.96,omega:1.84,amp:.02,steepness:.2}),Object.freeze({dirX:-.62,dirZ:.784602,k:3.28,omega:2.46,amp:.01,steepness:.16})])}),river:Object.freeze({id:2,key:"river",defaultMinDepthM:.75,defaultMaxDepthM:2.85,subsurfaceRatio:.4,flowDir:Object.freeze([.06,.998198]),flowSpeed:1.34,currentSpeedMps:1.48,bands:Object.freeze([Object.freeze({dirX:.06,dirZ:.998198,k:1.86,omega:2.45,amp:.04,steepness:.3}),Object.freeze({dirX:.998198,dirZ:-.06,k:2.64,omega:1.96,amp:.019,steepness:.22}),Object.freeze({dirX:-.58,dirZ:.814616,k:4.1,omega:3.35,amp:.012,steepness:.18})])}),waterfall_plunge:Object.freeze({id:3,key:"waterfall_plunge",defaultMinDepthM:1.35,defaultMaxDepthM:4.55,subsurfaceRatio:.44,flowDir:Object.freeze([0,1]),flowSpeed:1.68,currentSpeedMps:1.96,bands:Object.freeze([Object.freeze({dirX:0,dirZ:1,k:2.12,omega:3.12,amp:.062,steepness:.36}),Object.freeze({dirX:1,dirZ:0,k:2.42,omega:2.86,amp:.04,steepness:.28}),Object.freeze({dirX:.707107,dirZ:.707107,k:3.85,omega:4.18,amp:.024,steepness:.22})])})}),Pe=8,Oe=Object.freeze({streamShallowHex:"#4fb8b0",canyonJadeHex:"#2f9b9b",estuaryBrackishHex:"#1f7a8c",pelagicOceanHex:"#0d3b56",streamShallowRgb:Object.freeze([79/255,184/255,176/255]),canyonJadeRgb:Object.freeze([47/255,155/255,155/255]),estuaryBrackishRgb:Object.freeze([31/255,122/255,140/255]),pelagicOceanRgb:Object.freeze([13/255,59/255,86/255])}),y={uTime:{value:0},uWaterShallowColor:{value:new K("#4fb8b0")},uWaterMidColor:{value:new K("#1f7a8c")},uWaterDeepColor:{value:new K("#0d3b56")},uWaterFoamColor:{value:new K("#f4fcff")},uBeerExtinction:{value:new ye(1.42,.54,.33)},uShallowClarityDepthM:{value:1.2},uPseudoRefractionStrength:{value:.055},uCausticsIntensity:{value:1.12},uCausticsScrollSpeed:{value:1.15},uSubsurfaceOffsetM:{value:.38},uShoreFoamDepthThresholdM:{value:.42},uWaveAmplitudeScale:{value:1},uWaterFlowDir:{value:new to(.06,.998198)},uWaterFlowSpeed:{value:1.18},uFresnelStrength:{value:1},uSunGlintIntensity:{value:1.05},uMoonDir:{value:new ye(-.42,.54,-.73).normalize()},uMoonColor:{value:new K("#cadcff")},uCascadeMistOpacity:{value:.58},uWaterfallRainbowStrength:{value:.86},uPlungeRippleOrigin:{value:new ye(0,0,0)},uPlungeRippleStrength:{value:1},uDynamicRipples:{value:Array.from({length:Pe},()=>new Ze(0,0,-1e4,0))},uDynamicRippleParams:{value:Array.from({length:Pe},()=>new Ze(2.35,7.5,0,0))}},Po=Array.from({length:Pe},(e,o)=>({slotIndex:o,active:!1,x:0,z:0,startTimeSec:-1e4,amplitude:0,speedMps:2.35,maxRadiusM:7.5,dirX:0,dirZ:0,kind:"idle"}));function Io(e=null){const o=Number.isFinite(Number(e))?Number(e):Number(y.uTime.value)||0,r=[];for(let a=0;a<Pe;a++){const t=Po[a];if(!t.active||Math.abs(t.amplitude)<=1e-5)continue;const i=o-t.startTimeSec,n=t.maxRadiusM/Math.max(.45,t.speedMps)+1.8;i>=-1e-4&&i<=n&&r.push({slotIndex:t.slotIndex,x:t.x,z:t.z,startTimeSec:t.startTimeSec,ageSec:Number(Math.max(0,i).toFixed(4)),wavefrontRadiusM:Number((Math.max(0,i)*t.speedMps).toFixed(4)),amplitude:t.amplitude,speedMps:t.speedMps,maxRadiusM:t.maxRadiusM,dirX:t.dirX,dirZ:t.dirZ,kind:t.kind})}return r}k(Io,"getActiveWaterRippleImpulses");const ga=new Set;function Lo(e){if(typeof e=="string"){const o=e.trim().toLowerCase();return o.includes("ocean")||o.includes("sea")||o.includes("coast")?xe.ocean:o.includes("lake")||o.includes("tianchi")||o.includes("pond")?xe.lake:o.includes("plunge")||o.includes("waterfall")||o.includes("cascade")?xe.waterfall_plunge:o.includes("estuary")||o.includes("delta")?xe.river:xe[o]||xe.river}return e&&typeof e=="object"?Lo(e.domain||e.waterDomain||"river"):xe.river}k(Lo,"resolveWaterDomainProfile");function pe(e,o,r){const a=o-e;if(Math.abs(a)<=1e-8)return r>=o?1:0;const t=V((r-e)/a);return t*t*(3-2*t)}k(pe,"smoothstepJS");function Sa(e,o,r){const a=o-e;if(Math.abs(a)<=1e-8)return r>=o?1:0;const t=V((r-e)/a);return t*t*t*(10+t*(-15+6*t))}k(Sa,"smootherstepC2JS");function _e(e,o){let r=(Math.imul(e|0,374761393)^Math.imul(o|0,668265263))>>>0;return r=Math.imul(r^r>>>13,1274126177)>>>0,((r^r>>>16)>>>0)/4294967295}k(_e,"hash2DWaterJS");function bo(e,o){const r=Math.floor(e),a=Math.floor(o),t=e-r,i=o-a,n=t*t*(3-2*t),l=i*i*(3-2*i),c=_e(r,a),d=_e(r+1,a),m=_e(r,a+1),u=_e(r+1,a+1);return c+(d-c)*n+(m+(u-m)*n-(c+(d-c)*n))*l}k(bo,"valueNoise2DWaterJS");function Mo(e,o,r,a=null){if(a&&typeof a=="object"){if(Number.isFinite(Number(a.depthM)))return Math.max(.08,Number(a.depthM));if(Number.isFinite(Number(a.baseSurfaceY))&&Number.isFinite(Number(a.bedY)))return Math.max(.08,Number(a.baseSurfaceY)-Number(a.bedY))}const t=Number.isFinite(Number(a?.minDepthM))?Number(a.minDepthM):r.defaultMinDepthM,i=Number.isFinite(Number(a?.maxDepthM))?Number(a.maxDepthM):r.defaultMaxDepthM,n=a?.continuousBathymetry===!0,l=bo(e*.045+3.7,o*.045+7.1),c=bo(e*.16-5.3,o*.16+2.9),d=V(.62*l+.38*c);if(a&&typeof a=="object"&&Number.isFinite(Number(a.channelHalfWidthM))&&Number(a.channelHalfWidthM)>.25){const v=Number.isFinite(Number(a.channelCenterX))?Number(a.channelCenterX):0,M=Number(a.channelHalfWidthM),p=V(1-Math.abs(e-v)/M),w=a.allowShallowBanks===!0?.18:t,F=w+(i-w)*Math.pow(pe(0,1,p),1.15)*(.78+.22*d);return Math.max(.08,n?F:Math.round(F*4)*.25)}const m=t+(i-t)*d;if(n)return P(m,Math.min(t,.45),Math.max(i,4.8),t);const u=Math.round(m*4)*.25;return P(u,Math.min(t,.75),Math.max(i,4.8),t)}k(Mo,"sampleBathymetricDepthM");function Eo(e={},o=!0){if(e&&typeof e=="object"){const r=e.time??e.timeSec??e.uTime;if(typeof r=="number"&&Number.isFinite(r)&&(y.uTime.value=r,f.uTime.value=r),e.shallowColor!==void 0&&y.uWaterShallowColor.value.set(e.shallowColor),e.midColor!==void 0&&y.uWaterMidColor.value.set(e.midColor),e.deepColor!==void 0&&y.uWaterDeepColor.value.set(e.deepColor),e.foamColor!==void 0&&y.uWaterFoamColor.value.set(e.foamColor),e.beerExtinction&&typeof e.beerExtinction=="object"){const i=Number(e.beerExtinction.x??e.beerExtinction[0]),n=Number(e.beerExtinction.y??e.beerExtinction[1]),l=Number(e.beerExtinction.z??e.beerExtinction[2]);Number.isFinite(i)&&Number.isFinite(n)&&Number.isFinite(l)&&y.uBeerExtinction.value.set(Math.max(.05,i),Math.max(.05,n),Math.max(.05,l))}e.shallowClarityDepthM!==void 0&&(y.uShallowClarityDepthM.value=P(e.shallowClarityDepthM,.35,2.5,1.2)),e.pseudoRefractionStrength!==void 0&&(y.uPseudoRefractionStrength.value=P(e.pseudoRefractionStrength,0,.25,.055)),e.causticsIntensity!==void 0&&(y.uCausticsIntensity.value=P(e.causticsIntensity,0,3,1.12)),e.causticsScrollSpeed!==void 0&&(y.uCausticsScrollSpeed.value=P(e.causticsScrollSpeed,.05,5,1.15)),e.subsurfaceOffsetM!==void 0&&(y.uSubsurfaceOffsetM.value=P(e.subsurfaceOffsetM,.28,.55,.38)),e.shoreFoamDepthThresholdM!==void 0&&(y.uShoreFoamDepthThresholdM.value=P(e.shoreFoamDepthThresholdM,.12,1.2,.42)),e.waveAmplitudeScale!==void 0&&(y.uWaveAmplitudeScale.value=P(e.waveAmplitudeScale,0,3,1));const a=e.flowDir||e.flowDirection;if(a&&typeof a=="object"){const i=Number(a.x??a[0]),n=Number(a.z??a.y??a[1]),l=Math.hypot(i,n);Number.isFinite(l)&&l>1e-6&&y.uWaterFlowDir.value.set(i/l,n/l)}e.flowSpeed!==void 0&&(y.uWaterFlowSpeed.value=P(e.flowSpeed,0,6,1.18)),e.fresnelStrength!==void 0&&(y.uFresnelStrength.value=P(e.fresnelStrength,0,2.5,1)),e.sunGlintIntensity!==void 0&&(y.uSunGlintIntensity.value=P(e.sunGlintIntensity,0,2.5,1.05));const t=e.moonDir||e.moonDirection;if(t&&typeof t=="object"){const i=Number(t.x??t[0]),n=Number(t.y??t[1]),l=Number(t.z??t[2]),c=Math.hypot(i,n,l);Number.isFinite(c)&&c>1e-6&&y.uMoonDir.value.set(i/c,n/c,l/c)}if(e.moonColor!==void 0&&y.uMoonColor.value.set(e.moonColor),e.cascadeMistOpacity!==void 0&&(y.uCascadeMistOpacity.value=P(e.cascadeMistOpacity,.05,.95,.58)),e.waterfallRainbowStrength!==void 0&&(y.uWaterfallRainbowStrength.value=P(e.waterfallRainbowStrength,0,1.5,.86)),e.plungeRippleOrigin&&typeof e.plungeRippleOrigin=="object"){const i=Number(e.plungeRippleOrigin.x??0),n=Number(e.plungeRippleOrigin.y??0),l=Number(e.plungeRippleOrigin.z??0);Number.isFinite(i)&&Number.isFinite(n)&&Number.isFinite(l)&&y.uPlungeRippleOrigin.value.set(i,n,l)}e.plungeRippleStrength!==void 0&&(y.uPlungeRippleStrength.value=P(e.plungeRippleStrength,0,3,1));for(const i of ga)e.waterDomain!==void 0&&typeof i.setWaterDomain=="function"&&i.setWaterDomain(e.waterDomain)}if(o)return Oo()}k(Eo,"updateVoxelWaterShaderUniforms");function Oo(){return{time:Number(y.uTime.value.toFixed(4)),shallowColorHex:"#"+y.uWaterShallowColor.value.getHexString(),midColorHex:"#"+y.uWaterMidColor.value.getHexString(),deepColorHex:"#"+y.uWaterDeepColor.value.getHexString(),foamColorHex:"#"+y.uWaterFoamColor.value.getHexString(),moonColorHex:"#"+y.uMoonColor.value.getHexString(),shallowClarityDepthM:Number(y.uShallowClarityDepthM.value.toFixed(4)),pseudoRefractionStrength:Number(y.uPseudoRefractionStrength.value.toFixed(4)),causticsIntensity:Number(y.uCausticsIntensity.value.toFixed(4)),causticsScrollSpeed:Number(y.uCausticsScrollSpeed.value.toFixed(4)),subsurfaceOffsetM:Number(y.uSubsurfaceOffsetM.value.toFixed(4)),shoreFoamDepthThresholdM:Number(y.uShoreFoamDepthThresholdM.value.toFixed(4)),waveAmplitudeScale:Number(y.uWaveAmplitudeScale.value.toFixed(4)),flowSpeed:Number(y.uWaterFlowSpeed.value.toFixed(4)),fresnelStrength:Number(y.uFresnelStrength.value.toFixed(4)),sunGlintIntensity:Number(y.uSunGlintIntensity.value.toFixed(4)),cascadeMistOpacity:Number(y.uCascadeMistOpacity.value.toFixed(4)),waterfallRainbowStrength:Number(y.uWaterfallRainbowStrength.value.toFixed(4)),activeDynamicRippleCount:Io().length}}k(Oo,"getVoxelWaterShaderUniforms");function ba(e,o,r){if(o?.domainWeights&&typeof o.domainWeights=="object"){const i=o.domainWeights,n=Math.max(0,Number(i.ocean)||0),l=Math.max(0,Number(i.lake)||0),c=Math.max(0,Number(i.river)||0),d=Math.max(0,Number(i.waterfall_plunge??i.plunge)||0),m=n+l+c+d;if(m>1e-6)return{ocean:n/m,lake:l/m,river:c/m,waterfall_plunge:d/m}}const a=typeof e=="string"&&(e.toLowerCase().includes("estuary")||e.toLowerCase().includes("delta"));if(o?.estuaryBlendT!==void 0||a){let i=.5;Number.isFinite(Number(o?.estuaryBlendT))?i=V(Number(o.estuaryBlendT)):Number.isFinite(Number(o?.estuaryStartZ))&&Number.isFinite(Number(o?.oceanStartZ))&&(i=V((r-Number(o.estuaryStartZ))/Math.max(1,Number(o.oceanStartZ)-Number(o.estuaryStartZ))));const n=Sa(0,1,i),l=Math.sin(n*Math.PI)*.24,c=n*(1-l),d=(1-n)*(1-l);return{ocean:c,lake:l,river:d,waterfall_plunge:0}}const t=Lo(e);return{ocean:t.key==="ocean"?1:0,lake:t.key==="lake"?1:0,river:t.key==="river"?1:0,waterfall_plunge:t.key==="waterfall_plunge"?1:0}}k(ba,"resolveDomainBlendWeightsJS");function Ma(e,o,r,a,t){let i=0,n=0,l=0,c=0,d=0,m=0;for(let u=0;u<a.bands.length;u++){const v=a.bands[u],M=v.amp*t,p=(e*v.dirX+o*v.dirZ)*v.k-r*v.omega,S=Math.sin(p),w=Math.cos(p),F=S-Math.sin(S*6*Math.PI)/(10.5*Math.PI),R=S*.84+F*.16,b=1+v.steepness*.28*w;i+=M*R*b,n+=M*v.k*v.dirX*w*.92,l+=M*v.k*v.dirZ*w*.92,c+=M*v.omega*v.dirX*S*.45,d+=M*v.omega*v.dirZ*S*.45,m+=Math.max(0,S)*(M/Math.max(.01,a.bands[0].amp))}return{dispY:i,dHdx:n,dHdz:l,orbVx:c,orbVz:d,crestAccum:m}}k(Ma,"evalGerstnerProfileBandsJS");function Ca(e,o,r,a){let t=0,i=0,n=0,l=0,c=0,d=0;for(let m=0;m<Pe;m++){const u=Po[m];if(!u.active||Math.abs(u.amplitude)<=1e-5)continue;const v=r-u.startTimeSec,M=u.maxRadiusM/Math.max(.45,u.speedMps)+1.8;if(v<0||v>M)continue;const p=e-u.x,S=o-u.z,w=Math.hypot(p,S);if(w>u.maxRadiusM+1.6)continue;const F=v*u.speedMps,R=.55+.14*Math.min(v,4),b=w-F,h=Math.exp(-(b*b)/(2*R*R)),x=1-pe(u.maxRadiusM*.7,u.maxRadiusM+.8,w),W=Math.exp(-v*.4);let C=1;const s=Math.hypot(u.dirX,u.dirZ);if(s>.05&&w>.08){const E=u.dirX/s,_=u.dirZ/s,q=(p*E+S*_)/w,O=Math.exp(-Math.pow(q+.58,2)/.18),I=Math.max(0,q)*.55;C=.44+.72*O+I}const A=5.4,D=b*A,T=Math.sin(D),U=Math.cos(D),N=T-Math.sin(T*6*Math.PI)/(10.5*Math.PI),B=U*.76+(T*.82+N*.18)*.24,oe=-T*.76+U*.24,L=u.amplitude*a*h*x*W*C;if(t+=L*B,w>.001){const E=L*A*oe,_=p/w,q=S/w;i+=E*_,n+=E*q,l+=L*u.speedMps*_*U*.55,c+=L*u.speedMps*q*U*.55}const $=h*x*W*C*(.48+.52*Math.max(0,U));$*.86>d&&(d=V($*.86))}return{dispY:t,dHdx:i,dHdz:n,orbVx:l,orbVz:c,rippleFoam:d}}k(Ca,"evalDynamicRippleFieldAtJS");function ya(e,o){const r=Oe.streamShallowRgb,a=Oe.canyonJadeRgb,t=Oe.estuaryBrackishRgb,i=Oe.pelagicOceanRgb,n=V(e.ocean+e.lake*.42),l=pe(.35,3.25,o),c=V(n*.68+l*.48),d=V(e.ocean*.72+pe(1.35,4.2,o)*.55),m=r[0]+(a[0]-r[0])*pe(0,.55,c),u=r[1]+(a[1]-r[1])*pe(0,.55,c),v=r[2]+(a[2]-r[2])*pe(0,.55,c),M=pe(.25,.85,c),p=m+(t[0]-m)*M,S=u+(t[1]-u)*M,w=v+(t[2]-v)*M,F=V(p+(i[0]-p)*d),R=V(S+(i[1]-S)*d),b=V(w+(i[2]-w)*d),h=Math.round(F*255)<<16|Math.round(R*255)<<8|Math.round(b*255);return{r:Number(F.toFixed(5)),g:Number(R.toFixed(5)),b:Number(b.toFixed(5)),hex:"#"+h.toString(16).padStart(6,"0")}}k(ya,"interpolateEstuaryWaterColorRgb");function wa(e,o,r=0,a="ocean"){const t=Number.isFinite(Number(e))?Number(e):0,i=Number.isFinite(Number(o))?Number(o):0,n=Number.isFinite(Number(r))?Number(r):0,l=a&&typeof a=="object"?a:null,c=ba(a,l,i);let d=xe.river,m=-1;for(const J of["ocean","lake","river","waterfall_plunge"])c[J]>m&&(m=c[J],d=xe[J]);const u=Number.isFinite(Number(l?.baseSurfaceY))?Number(l.baseSurfaceY):0;let v=0;if(l&&(Number.isFinite(Number(l.depthM))||Number.isFinite(Number(l.baseSurfaceY))&&Number.isFinite(Number(l.bedY))))v=Mo(t,i,d,l);else for(const J of["ocean","lake","river","waterfall_plunge"]){const ee=c[J];ee<=1e-6||(v+=ee*Mo(t,i,xe[J],l))}const M=Number.isFinite(Number(l?.bedY))?Number(l.bedY):u-v,p=P(l?.waveScale??y.uWaveAmplitudeScale.value,0,3,1),S=1-.72*V(Math.max(f.uSnowAccumulation.value,f.uFrostRimIntensity.value))*(1-pe(.12,.55,v)),w=.25+.75*pe(.06,.52,v),F=p*w*S;let R=0,b=0,h=0,x=0,W=0,C=0,s=0,A=0,D=0,T=0;for(const J of["ocean","lake","river","waterfall_plunge"]){const ee=c[J];if(ee<=1e-6)continue;const X=xe[J],Q=Ma(t,i,n,X,F);R+=ee*Q.dispY,b+=ee*Q.dHdx,h+=ee*Q.dHdz,x+=ee*Q.orbVx,W+=ee*Q.orbVz,C+=ee*Q.crestAccum,s+=ee*X.subsurfaceRatio,A+=ee*X.flowDir[0],D+=ee*X.flowDir[1],T+=ee*X.currentSpeedMps}let U=0;const N=l?.plungeCenter?1:c.waterfall_plunge;if(N>1e-4){const J=l?.plungeCenter||y.uPlungeRippleOrigin.value,ee=Number.isFinite(Number(J?.x))?Number(J.x):0,X=Number.isFinite(Number(J?.z))?Number(J.z):0,Q=t-ee,re=i-X,ae=Math.hypot(Q,re),ie=Math.exp(-ae*.14),le=ae*2.85-n*4.2,We=Math.sin(le),Le=Math.cos(le),Re=.048*ie*p*N;R+=Re*We,ae>1e-4&&(b+=Re*2.85*Le*Q/ae,h+=Re*2.85*Le*re/ae),U=V(N*ie*(.45+.55*Math.max(0,We)))}const B=Ca(t,i,n,Math.max(.35,p));R+=B.dispY,b+=B.dHdx,h+=B.dHdz,x+=B.orbVx,W+=B.orbVz;const oe=M+.12,L=Math.max(oe,u+R),$=Math.max(.12,L-M),E=P(l?.subsurfaceOffsetM??Math.max(y.uSubsurfaceOffsetM.value,$*s),.28,.55,.38),_=$>=.68?Math.min(E,$-.12):$*.48,q=L-_,O=Math.hypot(-b,1,-h)||1,I={x:Number((-b/O).toFixed(6)),y:Number((1/O).toFixed(6)),z:Number((-h/O).toFixed(6))};let ce=A,he=D;const ge=Math.hypot(ce,he);if(ge>1e-6?(ce/=ge,he/=ge):(ce=0,he=1),l?.flowDir&&typeof l.flowDir=="object"){const J=Number(l.flowDir.x??l.flowDir[0]),ee=Number(l.flowDir.z??l.flowDir.y??l.flowDir[1]),X=Math.hypot(J,ee);Number.isFinite(X)&&X>1e-6&&(ce=J/X,he=ee/X)}const te=T*P(y.uWaterFlowSpeed.value/1.18,.15,3,1),ve={x:Number((ce*te+x).toFixed(5)),y:Number((R*.35).toFixed(5)),z:Number((he*te+W).toFixed(5))},we=y.uShoreFoamDepthThresholdM.value,De=$<we?1-pe(.08,we,$):0,Ie=V((C-.82)*.65),Fe=Number(V(Math.max(De*.92,Math.max(Ie,Math.max(U,B.rippleFoam)))).toFixed(5)),$e=L+.065+.135*Fe,eo=Math.max(.12,u-M),de=ya(c,eo);return{surfaceY:Number(L.toFixed(5)),bedY:Number(M.toFixed(5)),depthM:Number($.toFixed(5)),normal:I,currentVec:ve,foamIntensity:Fe,dynamicRippleDispM:Number(B.dispY.toFixed(5)),dynamicRippleFoam:Number(B.rippleFoam.toFixed(5)),subsurfaceY:Number(q.toFixed(5)),crestFoamY:Number($e.toFixed(5)),waterTintHex:de.hex,waterTintRgb:de,domainWeights:{ocean:Number(c.ocean.toFixed(5)),lake:Number(c.lake.toFixed(5)),river:Number(c.river.toFixed(5)),waterfall_plunge:Number(c.waterfall_plunge.toFixed(5))},domain:d.key}}k(wa,"sampleMultiLayerWaterSurfaceAt");const Ra=Object.freeze(Object.defineProperty({__proto__:null,DEFAULT_VOXEL_SIZE:uo,ESTUARY_SPECTRAL_PALETTE:Oe,GLOBAL_SEASON_SHADER_UNIFORMS:f,GLOBAL_VOXEL_LIGHTING_UNIFORMS:g,GLOBAL_WATER_SHADER_UNIFORMS:y,MAT_EMISSIVE:Wo,MAT_MATTE:sa,MAT_METAL:Fo,MAX_DYNAMIC_WATER_RIPPLES:Pe,MicroVoxelVolume:no,SEASON_IDS:Ro,SEASON_INDEX_MAP:ro,WATER_DOMAIN_PROFILES:xe,buildGreedyVoxelGeometry:zo,buildVoxelMeshGroup:pa,createVoxelEmissiveMaterial:Go,createVoxelPBRMaterial:Ho,createWaterfallAndRiverMaterial:ha,getActiveWaterRippleImpulses:Io,getGlobalSeasonShaderSnapshot:so,getVoxelLightingAndMaterialParams:Xe,getVoxelWaterShaderUniforms:Oo,getVoxelWeatherShaderUniforms:lo,registerAnimatedShaderMaterial:No,sampleMultiLayerWaterSurfaceAt:wa,setVoxelLightingAndMaterialParams:Ao,syncGlobalSeasonShaderUniforms:vo,unregisterAnimatedShaderMaterial:To,updateShaderUniforms:va,updateVoxelWaterShaderUniforms:Eo,updateVoxelWeatherShaderUniforms:ma},Symbol.toStringTag,{value:"Module"}));export{uo as D,f as G,no as M,Ro as S,Ra as V,So as W,Go as a,zo as b,Ho as c,wo as d,sa as e,Fo as f,Wo as g,wa as h,ro as i,so as j,vo as k,pa as l,ha as m,g as n,No as r,Ao as s};
