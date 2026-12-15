var Tt=Object.defineProperty;var w=(o,e)=>Tt(o,"name",{value:e,configurable:!0});import{V as ve,v as ot,o as G,a1 as uo,K as ko,e as Nt,ac as Et,ai as _t,q as fo,ae as zt,B as Bt,p as Ie,d as Ge,M as Re,i as ho,g as Pt,l as tt,aj as It,y as Gt,m as Lt,I as Ot}from"./vendor-three-aYq-A_lN.js";import{c as at,R as vo,t as rt,C as Ze}from"./SoftClothAttachment3D-HK3eTXd-.js";const Po=new WeakMap,jo=new Float32Array(16),it=new WeakMap;function lt(o){const{position:e,normal:a,color:t}=o.attributes,r=[];for(let i=0;i+3<e.count&&r.length<96;i+=4){if(t&&(t.getX(i)<t.getZ(i)*1.3||t.getX(i)<t.getY(i))||a?.getY(i)>.9)continue;const l=(e.getX(i)+e.getX(i+1)+e.getX(i+2)+e.getX(i+3))*.25+(a?.getX(i)||0)*.45,s=(e.getY(i)+e.getY(i+1)+e.getY(i+2)+e.getY(i+3))*.25,u=(e.getZ(i)+e.getZ(i+1)+e.getZ(i+2)+e.getZ(i+3))*.25+(a?.getZ(i)||0)*.45;let d=!1;for(let n=0;n<r.length;n+=3)if((r[n]-l)**2+(r[n+1]-s)**2+(r[n+2]-u)**2<3.24){d=!0;break}d||r.push(l,s,u)}return it.set(o,r),r}w(lt,"bakeLampAnchors");const Lo=class Lo{constructor(e){this.packed=new Float32Array(16),this.positions=new Float32Array(12),this.previous=new Float32Array(16),this.scores=new Float64Array(4).fill(1/0),this.focus=new ve,this.forward=new ve,this.point=new ve,this.matrix=new ot,this.gain=0,Po.set(e,this)}beginFrame(e,a,t,r,i){const l=1-Math.exp(-12*i),s=this.previous;s.set(this.packed);const u=this.focus.distanceToSquared(e)>24*24;for(let d=0;d<4;d++){const n=d*4,m=d*3,c=this.packed,h=this.positions;if(u||t<=.001)c[n+3]=0;else if(this.scores[d]===1/0){for(let v=0;v<m;v+=3)(c[n]-h[v])**2+(c[n+1]-h[v+1])**2+(c[n+2]-h[v+2])**2<1&&(c[n+3]=0);c[n+3]*=1-l}else{c[n+3]=0;for(let y=0;y<16;y+=4)if((s[y]-h[m])**2+(s[y+1]-h[m+1])**2+(s[y+2]-h[m+2])**2<1){c[n+3]=s[y+3];break}c[n]=h[m],c[n+1]=h[m+1],c[n+2]=h[m+2];const v=1+.035*Math.sin(r*4.7+c[n]+c[n+2]);c[n+3]+=(t*v-c[n+3])*l}this.scores[d]=1/0}this.focus.copy(e),this.forward.subVectors(e,a).normalize(),this.gain=t}submit(e,a,t){const r=e-this.focus.x,i=a-this.focus.y,l=t-this.focus.z,s=r*r+i*i+l*l;if(s>32*32||!Number.isFinite(s))return;const u=this.forward,d=s-3*(r*u.x+i*u.y+l*u.z),n=this.positions,m=this.scores;let c=0;for(;c<4;){const v=c*3;if(m[c]>d||m[c]===d&&(e<n[v]||e===n[v]&&(a<n[v+1]||a===n[v+1]&&t<n[v+2])))break;c++}if(c===4)return;let h=3;for(let v=0;v<4&&m[v]!==1/0;v++){const y=v*3;if((n[y]-e)**2+(n[y+1]-a)**2+(n[y+2]-t)**2<1){if(v<c)return;h=v;break}}for(let v=h;v>c;v--){m[v]=m[v-1];const y=v*3;n[y]=n[y-3],n[y+1]=n[y-2],n[y+2]=n[y-1]}m[c]=d,n[c*3]=e,n[c*3+1]=a,n[c*3+2]=t}};w(Lo,"WarmLightPool");let Xo=Lo;function Vt(o,e,a,t,r){const i=Po.get(e);if(!i||i.gain<=.001||!r)return;const l=it.get(t)||lt(t),s=r.isInstancedMesh?r.count:1;for(let u=0;u<s;u++){r.isInstancedMesh&&r.getMatrixAt(u,i.matrix);for(let d=0;d<l.length;d+=3){const n=i.point.fromArray(l,d);r.isInstancedMesh&&n.applyMatrix4(i.matrix),n.applyMatrix4(r.matrixWorld),i.submit(n.x,n.y,n.z)}}}w(Vt,"collectLampMesh");function Ut(o){const e={value:jo};return o.onBeforeRender=(a,t)=>{e.value=Po.get(t)?.packed||jo},e}w(Ut,"bindLanternReceiver");function Yt(o,e){o.uniforms.uLocalFires=e,o.fragmentShader=`uniform vec4 uLocalFires[4];
`+o.fragmentShader.replace("#include <opaque_fragment>",`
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
    #include <opaque_fragment>`)}w(Yt,"patchLanternReceiver");const jt=0,st=1,nt=2,Io=.25,mt=Object.freeze(["spring","summer","autumn","winter"]),Do=Object.freeze({spring:0,summer:1,autumn:2,winter:3}),x={uSeasonId:{value:2},uSeasonWeights:{value:new uo(0,0,1,0)},uSnowAccumulation:{value:0},uWetnessGloss:{value:0},uSurfaceWetness:{value:0},uFrostRimIntensity:{value:0},uLightningFlash:{value:0},uSakuraBloomRatio:{value:.52},uManaSporeRim:{value:0},uEclipseTint:{value:0},uManaSporeColor:{value:new G("#3cf0d0")},uEclipseCrimsonColor:{value:new G("#c82838")},uSubterraneanWarmHearthBoost:{value:0},uSubterraneanBiolumRim:{value:0},uSubterraneanBiolumColor:{value:new G("#3cf2d0")},uSubterraneanHearthColor:{value:new G("#ff9a3c")},uTime:{value:0}},ct=new ve(.54,.64,.55).normalize(),F={uShadowContrast:{value:1},uMicroTextureStrength:{value:1},uAmbientShadowFloor:{value:.24},uSunDirection:{value:ct.clone()},uHasCustomSunDir:{value:0},uHostileSurfaceGloom:{value:0},uSkyBounceColor:{value:new G("#8cb8e8")},uGroundBounceColor:{value:new G("#4a3a2c")},uHemiWrapStrength:{value:1},uHorizonBounceStrength:{value:1},uGroundBounceStrength:{value:1},uShadowedAlbedoFloor:{value:.22},uHeightFogColor:{value:new G("#7a9ec2")},uHeightFogParams:{value:new uo(2.2,.036,.24,64e-5)}},xo=new Set,Mo=new Set;function X(o){const e=Number(o);return Number.isFinite(e)?e<=0?0:e>=1?1:e:0}w(X,"clamp01");function I(o,e,a,t){const r=Number(o);return Number.isFinite(r)?r<=e?e:r>=a?a:r:t}w(I,"clampRange");function Xt(o,e){if(!e)return!1;let a=NaN,t=NaN,r=NaN;if(Array.isArray(e)?(a=Number(e[0]),t=Number(e[1]),r=Number(e[2])):typeof e=="object"&&(a=Number(e.x),t=Number(e.y),r=Number(e.z)),!Number.isFinite(a)||!Number.isFinite(t)||!Number.isFinite(r))return!1;const i=Math.hypot(a,t,r);return i<=1e-6?!1:(o.set(a/i,t/i,r/i),!0)}w(Xt,"copyNormalizedSunDirection");function To(){const o=F.uShadowContrast.value,e=F.uMicroTextureStrength.value,a=F.uAmbientShadowFloor.value,t=F.uSunDirection.value,r=F.uHasCustomSunDir.value,i=F.uHostileSurfaceGloom.value,l=F.uSkyBounceColor.value,s=F.uGroundBounceColor.value,u=F.uHemiWrapStrength.value,d=F.uHorizonBounceStrength.value,n=F.uGroundBounceStrength.value,m=F.uShadowedAlbedoFloor.value,c=F.uHeightFogColor.value,h=F.uHeightFogParams.value,v=x.uSurfaceWetness.value,y=x.uManaSporeRim.value,b=x.uEclipseTint.value,C=x.uManaSporeColor.value,R=x.uEclipseCrimsonColor.value,M=x.uSubterraneanWarmHearthBoost.value,g=x.uSubterraneanBiolumRim.value,S=x.uSubterraneanBiolumColor.value,H=x.uSubterraneanHearthColor.value;for(const W of xo){const f=W?.userData?.shader?.uniforms;f&&(f.uShadowContrast&&(f.uShadowContrast.value=o),f.uMicroTextureStrength&&(f.uMicroTextureStrength.value=e),f.uAmbientShadowFloor&&(f.uAmbientShadowFloor.value=a),f.uSunDirection?.value?.copy&&f.uSunDirection.value!==t&&f.uSunDirection.value.copy(t),f.uHasCustomSunDir&&(f.uHasCustomSunDir.value=r),f.uHostileSurfaceGloom&&(f.uHostileSurfaceGloom.value=i),f.uSkyBounceColor?.value?.copy&&f.uSkyBounceColor.value!==l&&f.uSkyBounceColor.value.copy(l),f.uGroundBounceColor?.value?.copy&&f.uGroundBounceColor.value!==s&&f.uGroundBounceColor.value.copy(s),f.uHemiWrapStrength&&(f.uHemiWrapStrength.value=u),f.uHorizonBounceStrength&&(f.uHorizonBounceStrength.value=d),f.uGroundBounceStrength&&(f.uGroundBounceStrength.value=n),f.uShadowedAlbedoFloor&&(f.uShadowedAlbedoFloor.value=m),f.uHeightFogColor?.value?.copy&&f.uHeightFogColor.value!==c&&f.uHeightFogColor.value.copy(c),f.uHeightFogParams?.value?.copy&&f.uHeightFogParams.value!==h&&f.uHeightFogParams.value.copy(h),f.uSurfaceWetness&&(f.uSurfaceWetness.value=v),f.uManaSporeRim&&(f.uManaSporeRim.value=y),f.uEclipseTint&&(f.uEclipseTint.value=b),f.uManaSporeColor?.value?.copy&&f.uManaSporeColor.value!==C&&f.uManaSporeColor.value.copy(C),f.uEclipseCrimsonColor?.value?.copy&&f.uEclipseCrimsonColor.value!==R&&f.uEclipseCrimsonColor.value.copy(R),f.uSubterraneanWarmHearthBoost&&(f.uSubterraneanWarmHearthBoost.value=M),f.uSubterraneanBiolumRim&&(f.uSubterraneanBiolumRim.value=g),f.uSubterraneanBiolumColor?.value?.copy&&f.uSubterraneanBiolumColor.value!==S&&f.uSubterraneanBiolumColor.value.copy(S),f.uSubterraneanHearthColor?.value?.copy&&f.uSubterraneanHearthColor.value!==H&&f.uSubterraneanHearthColor.value.copy(H))}for(const W of Mo){const f=W?.uniforms;f&&(f.uHostileSurfaceGloom&&(f.uHostileSurfaceGloom.value=i),f.uSubterraneanWarmHearthBoost&&(f.uSubterraneanWarmHearthBoost.value=M),f.uSubterraneanBiolumRim&&(f.uSubterraneanBiolumRim.value=g),f.uSubterraneanBiolumColor?.value?.copy&&f.uSubterraneanBiolumColor.value!==S&&f.uSubterraneanBiolumColor.value.copy(S),f.uSubterraneanHearthColor?.value?.copy&&f.uSubterraneanHearthColor.value!==H&&f.uSubterraneanHearthColor.value.copy(H),f.uHeightFogColor?.value?.copy&&f.uHeightFogColor.value!==c&&f.uHeightFogColor.value.copy(c),f.uHeightFogParams?.value?.copy&&f.uHeightFogParams.value!==h&&f.uHeightFogParams.value.copy(h))}}w(To,"syncRegisteredVoxelMaterialShaderUniforms");function ut(o,e=!0){if(o===void 0)return F.uShadowContrast.value=1,F.uMicroTextureStrength.value=1,F.uAmbientShadowFloor.value=.24,F.uHostileSurfaceGloom.value=0,F.uHorizonBounceStrength.value=1,F.uGroundBounceStrength.value=1,F.uShadowedAlbedoFloor.value=.22,To(),mo();if(!o||typeof o!="object")return mo();o.shadowContrast!==void 0&&(F.uShadowContrast.value=I(o.shadowContrast,0,2.5,1)),o.microTextureStrength!==void 0&&(F.uMicroTextureStrength.value=I(o.microTextureStrength,0,2.5,1)),o.ambientShadowFloor!==void 0&&(F.uAmbientShadowFloor.value=I(o.ambientShadowFloor,.08,.65,.24));const a=o.hostileSurfaceGloom!==void 0?o.hostileSurfaceGloom:o.uHostileSurfaceGloom;if(a!==void 0&&(F.uHostileSurfaceGloom.value=X(a)),o.skyBounceColor?.isColor&&F.uSkyBounceColor.value.copy(o.skyBounceColor),o.groundBounceColor?.isColor&&F.uGroundBounceColor.value.copy(o.groundBounceColor),o.hemiWrapStrength!==void 0&&(F.uHemiWrapStrength.value=I(o.hemiWrapStrength,0,2.2,1)),o.horizonBounceStrength!==void 0&&(F.uHorizonBounceStrength.value=I(o.horizonBounceStrength,0,2.5,1)),o.groundBounceStrength!==void 0&&(F.uGroundBounceStrength.value=I(o.groundBounceStrength,0,2.5,1)),o.shadowedAlbedoFloor!==void 0&&(F.uShadowedAlbedoFloor.value=I(o.shadowedAlbedoFloor,.04,.55,.22)),o.heightFogColor?.isColor&&F.uHeightFogColor.value.copy(o.heightFogColor),o.heightFogParams&&typeof o.heightFogParams=="object"){const r=o.heightFogParams,i=F.uHeightFogParams.value;typeof r.x=="number"&&(i.x=r.x),typeof r.y=="number"&&(i.y=I(r.y,.004,.25,.036)),typeof r.z=="number"&&(i.z=I(r.z,0,.85,.24)),typeof r.w=="number"&&(i.w=I(r.w,1e-4,.02,64e-5))}const t=o.sunDirection===void 0?o.sunDir:o.sunDirection;if(t===null?(F.uSunDirection.value.copy(ct),F.uHasCustomSunDir.value=0):t!==void 0&&Xt(F.uSunDirection.value,t)&&(F.uHasCustomSunDir.value=1),!!e)return To(),mo()}w(ut,"setVoxelLightingAndMaterialParams");function mo(){const o=F.uSunDirection.value,e=Number(F.uHostileSurfaceGloom.value.toFixed(4));return{shadowContrast:Number(F.uShadowContrast.value.toFixed(4)),microTextureStrength:Number(F.uMicroTextureStrength.value.toFixed(4)),ambientShadowFloor:Number(F.uAmbientShadowFloor.value.toFixed(4)),hostileSurfaceGloom:e,uHostileSurfaceGloom:e,sunDirection:new ve(Number(o.x.toFixed(4)),Number(o.y.toFixed(4)),Number(o.z.toFixed(4))),hemiWrapStrength:Number(F.uHemiWrapStrength.value.toFixed(4)),horizonBounceStrength:Number(F.uHorizonBounceStrength.value.toFixed(4)),groundBounceStrength:Number(F.uGroundBounceStrength.value.toFixed(4)),shadowedAlbedoFloor:Number(F.uShadowedAlbedoFloor.value.toFixed(4)),skyBounceColorHex:"#"+F.uSkyBounceColor.value.getHexString(),groundBounceColorHex:"#"+F.uGroundBounceColor.value.getHexString(),heightFogColorHex:"#"+F.uHeightFogColor.value.getHexString(),heightMistStrength:Number(F.uHeightFogParams.value.z.toFixed(4)),hasCustomSunDirection:F.uHasCustomSunDir.value>.5,registeredMaterialCount:xo.size}}w(mo,"getVoxelLightingAndMaterialParams");function Go(o={},e=!0){if(!o||typeof o!="object")return Eo();const a=x.uSeasonWeights.value;let t=!1;if(o.seasonWeights){const M=o.seasonWeights;let g=0,S=0,H=0,W=0;if(Array.isArray(M)?(g=Math.max(0,Number(M[0])||0),S=Math.max(0,Number(M[1])||0),H=Math.max(0,Number(M[2])||0),W=Math.max(0,Number(M[3])||0),t=!0):typeof M.x=="number"&&typeof M.y=="number"?(g=Math.max(0,Number(M.x)||0),S=Math.max(0,Number(M.y)||0),H=Math.max(0,Number(M.z)||0),W=Math.max(0,Number(M.w)||0),t=!0):typeof M=="object"&&(g=Math.max(0,Number(M.spring)||0),S=Math.max(0,Number(M.summer)||0),H=Math.max(0,Number(M.autumn)||0),W=Math.max(0,Number(M.winter)||0),t=!0),t){const f=g+S+H+W;f>1e-6?a.set(g/f,S/f,H/f,W/f):a.set(0,0,1,0)}}const r=o.season!==void 0?o.season:o.seasonId;if(r!==void 0){if(typeof r=="string"){const M=r.toLowerCase().trim();if(Object.prototype.hasOwnProperty.call(Do,M)){const g=Do[M];x.uSeasonId.value=g,t||a.set(g===0?1:0,g===1?1:0,g===2?1:0,g===3?1:0)}}else if(typeof r=="number"&&Number.isFinite(r)){const M=(r%4+4)%4;if(x.uSeasonId.value=M,!t){const g=Math.floor(M)%4,S=(g+1)%4,H=M-Math.floor(M);a.set(0,0,0,0),a.setComponent(g,1-H),a.setComponent(S,H)}}}else if(t){let M=2,g=-1;for(let S=0;S<4;S++){const H=a.getComponent(S);H>g&&(g=H,M=S)}x.uSeasonId.value=M}const i=o.snowAccumulation!==void 0?o.snowAccumulation:o.uSnowAccumulation;i!==void 0&&(x.uSnowAccumulation.value=X(i));const l=o.wetness!==void 0?o.wetness:o.surfaceWetness!==void 0?o.surfaceWetness:o.uSurfaceWetness!==void 0?o.uSurfaceWetness:o.wetnessGloss!==void 0?o.wetnessGloss:o.uWetnessGloss;if(l!==void 0){const M=X(l);x.uWetnessGloss.value=M,x.uSurfaceWetness.value=M}const s=o.frostRimIntensity!==void 0?o.frostRimIntensity:o.uFrostRimIntensity;s!==void 0&&(x.uFrostRimIntensity.value=X(s));const u=o.lightningFlash!==void 0?o.lightningFlash:o.uLightningFlash;u!==void 0&&(x.uLightningFlash.value=X(u));const d=o.sakuraBloomRatio!==void 0?o.sakuraBloomRatio:o.uSakuraBloomRatio;d!==void 0&&(x.uSakuraBloomRatio.value=X(d));const n=o.manaSporeGlow!==void 0?o.manaSporeGlow:o.manaSporeRim!==void 0?o.manaSporeRim:o.uManaSporeRim;let m=!1;n!==void 0&&(x.uManaSporeRim.value=X(n),m=!0);const c=o.eclipseCrimsonTint!==void 0?o.eclipseCrimsonTint:o.eclipseTint!==void 0?o.eclipseTint:o.uEclipseTint;c!==void 0&&(x.uEclipseTint.value=X(c),m=!0),o.manaSporeColor!==void 0&&(o.manaSporeColor?.isColor?x.uManaSporeColor.value.copy(o.manaSporeColor):(typeof o.manaSporeColor=="string"||typeof o.manaSporeColor=="number")&&x.uManaSporeColor.value.set(o.manaSporeColor),m=!0),o.eclipseCrimsonColor!==void 0&&(o.eclipseCrimsonColor?.isColor?x.uEclipseCrimsonColor.value.copy(o.eclipseCrimsonColor):(typeof o.eclipseCrimsonColor=="string"||typeof o.eclipseCrimsonColor=="number")&&x.uEclipseCrimsonColor.value.set(o.eclipseCrimsonColor),m=!0);const h=o.time!==void 0?o.time:o.uTime;typeof h=="number"&&Number.isFinite(h)&&(x.uTime.value=h);const v=o.uSubterraneanWarmHearthBoost!==void 0?o.uSubterraneanWarmHearthBoost:o.subterraneanWarmHearthBoost!==void 0?o.subterraneanWarmHearthBoost:o.warmHearthBoost;v!==void 0&&(x.uSubterraneanWarmHearthBoost.value=I(v,0,1.6,0),m=!0);const y=o.uSubterraneanBiolumRim!==void 0?o.uSubterraneanBiolumRim:o.subterraneanBiolumRim!==void 0?o.subterraneanBiolumRim:o.biolumRim;y!==void 0&&(x.uSubterraneanBiolumRim.value=I(y,0,1.5,0),m=!0);const b=o.uSubterraneanBiolumColor!==void 0?o.uSubterraneanBiolumColor:o.subterraneanBiolumColor;b!==void 0&&(b?.isColor?x.uSubterraneanBiolumColor.value.copy(b):(typeof b=="string"||typeof b=="number")&&x.uSubterraneanBiolumColor.value.set(b),m=!0);const C=o.uSubterraneanHearthColor!==void 0?o.uSubterraneanHearthColor:o.subterraneanHearthColor;C!==void 0&&(C?.isColor?x.uSubterraneanHearthColor.value.copy(C):(typeof C=="string"||typeof C=="number")&&x.uSubterraneanHearthColor.value.set(C),m=!0);const R=o.hostileSurfaceGloom!==void 0?o.hostileSurfaceGloom:o.uHostileSurfaceGloom;if(R!==void 0&&(F.uHostileSurfaceGloom.value=X(R),m=!0),!!e)return(m||l!==void 0)&&To(),Eo()}w(Go,"syncGlobalSeasonShaderUniforms");function Zt(o={}){return!o||typeof o!="object"||Go(o),No()}w(Zt,"updateVoxelWeatherShaderUniforms");function No(){const o=Number(x.uSurfaceWetness.value.toFixed(4)),e=Number(x.uSnowAccumulation.value.toFixed(4)),a=Number(x.uManaSporeRim.value.toFixed(4)),t=Number(x.uEclipseTint.value.toFixed(4));return{wetness:o,surfaceWetness:o,uSurfaceWetness:o,wetnessGloss:Number(x.uWetnessGloss.value.toFixed(4)),snowAccumulation:e,uSnowAccumulation:e,manaSporeGlow:a,manaSporeRim:a,uManaSporeRim:a,eclipseCrimsonTint:t,eclipseTint:t,uEclipseTint:t,frostRimIntensity:Number(x.uFrostRimIntensity.value.toFixed(4)),lightningFlash:Number(x.uLightningFlash.value.toFixed(4)),manaSporeColorHex:"#"+x.uManaSporeColor.value.getHexString(),eclipseCrimsonColorHex:"#"+x.uEclipseCrimsonColor.value.getHexString(),subterraneanWarmHearthBoost:Number(x.uSubterraneanWarmHearthBoost.value.toFixed(4)),uSubterraneanWarmHearthBoost:Number(x.uSubterraneanWarmHearthBoost.value.toFixed(4)),subterraneanBiolumRim:Number(x.uSubterraneanBiolumRim.value.toFixed(4)),uSubterraneanBiolumRim:Number(x.uSubterraneanBiolumRim.value.toFixed(4)),subterraneanBiolumColorHex:"#"+x.uSubterraneanBiolumColor.value.getHexString(),subterraneanHearthColorHex:"#"+x.uSubterraneanHearthColor.value.getHexString(),time:Number(x.uTime.value.toFixed(4))}}w(No,"getVoxelWeatherShaderUniforms");function Eo(){const o=x.uSeasonWeights.value,e=x.uSeasonId.value,a=(Math.round(e)%4+4)%4,t=Number(x.uWetnessGloss.value.toFixed(4)),r=Number(x.uManaSporeRim.value.toFixed(4)),i=Number(x.uEclipseTint.value.toFixed(4));return{seasonId:Number(e.toFixed(4)),seasonKey:mt[a]||"autumn",seasonWeights:{spring:Number(o.x.toFixed(4)),summer:Number(o.y.toFixed(4)),autumn:Number(o.z.toFixed(4)),winter:Number(o.w.toFixed(4))},snowAccumulation:Number(x.uSnowAccumulation.value.toFixed(4)),wetnessGloss:t,surfaceWetness:Number(x.uSurfaceWetness.value.toFixed(4)),frostRimIntensity:Number(x.uFrostRimIntensity.value.toFixed(4)),lightningFlash:Number(x.uLightningFlash.value.toFixed(4)),sakuraBloomRatio:Number(x.uSakuraBloomRatio.value.toFixed(4)),manaSporeGlow:r,manaSporeRim:r,eclipseCrimsonTint:i,eclipseTint:i,subterraneanWarmHearthBoost:Number(x.uSubterraneanWarmHearthBoost.value.toFixed(4)),uSubterraneanWarmHearthBoost:Number(x.uSubterraneanWarmHearthBoost.value.toFixed(4)),subterraneanBiolumRim:Number(x.uSubterraneanBiolumRim.value.toFixed(4)),uSubterraneanBiolumRim:Number(x.uSubterraneanBiolumRim.value.toFixed(4)),time:Number(x.uTime.value.toFixed(4))}}w(Eo,"getGlobalSeasonShaderSnapshot");const lo=new Float32Array([1,.7666667,.5333333,.3]),qt=[[.98,.95,.91],[.84,.88,.94],[1,.99,.96],[.78,.8,.84],[.95,.93,.9],[.82,.86,.93]],Kt=[{name:"+X",dAxis:0,uAxis:1,vAxis:2,step:1,planeOffset:1,normal:[1,0,0]},{name:"-X",dAxis:0,uAxis:2,vAxis:1,step:-1,planeOffset:0,normal:[-1,0,0]},{name:"+Y",dAxis:1,uAxis:2,vAxis:0,step:1,planeOffset:1,normal:[0,1,0]},{name:"-Y",dAxis:1,uAxis:0,vAxis:2,step:-1,planeOffset:0,normal:[0,-1,0]},{name:"+Z",dAxis:2,uAxis:0,vAxis:1,step:1,planeOffset:1,normal:[0,0,1]},{name:"-Z",dAxis:2,uAxis:1,vAxis:0,step:-1,planeOffset:0,normal:[0,0,-1]}],co=new Float32Array(256);for(let o=0;o<256;o++){const e=o/255;co[o]=e<=.04045?e/12.92:Math.pow((e+.055)/1.055,2.4)}function ft(o){ht(o.target)}w(ft,"forgetAnimatedMaterial");function dt(o){return o&&o.uniforms&&o.uniforms.uTime&&(Mo.add(o),o.addEventListener?.("dispose",ft)),o}w(dt,"registerAnimatedShaderMaterial");function ht(o){Mo.delete(o),o?.removeEventListener?.("dispose",ft)}w(ht,"unregisterAnimatedShaderMaterial");function Qt(o,e){if(typeof o=="number"&&Number.isFinite(o)&&(x.uTime.value=o,typeof A<"u"&&A.uTime&&(A.uTime.value=o)),e&&typeof A<"u"){const a=e.sunDir||e.sunDirection,t=e.moonDir||e.moonDirection;t&&A.uMoonDir?.value?.copy?A.uMoonDir.value.copy(t).normalize():a&&A.uMoonDir?.value?.set&&A.uMoonDir.value.set(-a.x,Math.max(.26,-a.y),-a.z).normalize(),e.moonColor&&A.uMoonColor?.value?.copy&&A.uMoonColor.value.copy(e.moonColor),typeof e.sunGlintIntensity=="number"&&Number.isFinite(e.sunGlintIntensity)&&(A.uSunGlintIntensity.value=I(e.sunGlintIntensity,0,2.5,1))}if(e&&(e.waterParams||e.causticsIntensity!==void 0||e.shoreFoamDepthThresholdM!==void 0||e.subsurfaceOffsetM!==void 0||e.waveAmplitudeScale!==void 0)&&Mt(e.waterParams||e,!1),e){(e.season!==void 0||e.seasonId!==void 0||e.seasonWeights!==void 0||e.snowAccumulation!==void 0||e.wetness!==void 0||e.surfaceWetness!==void 0||e.uSurfaceWetness!==void 0||e.wetnessGloss!==void 0||e.frostRimIntensity!==void 0||e.lightningFlash!==void 0||e.manaSporeGlow!==void 0||e.manaSporeRim!==void 0||e.uManaSporeRim!==void 0||e.eclipseCrimsonTint!==void 0||e.eclipseTint!==void 0||e.uEclipseTint!==void 0||e.uSubterraneanWarmHearthBoost!==void 0||e.subterraneanWarmHearthBoost!==void 0||e.warmHearthBoost!==void 0||e.uSubterraneanBiolumRim!==void 0||e.subterraneanBiolumRim!==void 0||e.biolumRim!==void 0||e.uSubterraneanBiolumColor!==void 0||e.subterraneanBiolumColor!==void 0||e.uSubterraneanHearthColor!==void 0||e.subterraneanHearthColor!==void 0)&&Go(e,!1);const a=e.sunDirection||e.sunDir,t=e.hostileSurfaceGloom!==void 0?e.hostileSurfaceGloom:e.uHostileSurfaceGloom;(a!==void 0||e.shadowContrast!==void 0||e.microTextureStrength!==void 0||e.ambientShadowFloor!==void 0||t!==void 0||e.skyBounceColor!==void 0||e.groundBounceColor!==void 0||e.hemiWrapStrength!==void 0||e.horizonBounceStrength!==void 0||e.groundBounceStrength!==void 0||e.shadowedAlbedoFloor!==void 0||e.heightFogColor!==void 0||e.heightFogParams!==void 0)&&ut(e,!1)}for(const a of Mo){const t=a.uniforms;if(t&&(t.uTime&&(t.uTime.value=o),t.uHostileSurfaceGloom&&(t.uHostileSurfaceGloom.value=F.uHostileSurfaceGloom.value),t.uHeightFogColor?.value?.copy&&t.uHeightFogColor.value.copy(F.uHeightFogColor.value),t.uHeightFogParams?.value?.copy&&t.uHeightFogParams.value.copy(F.uHeightFogParams.value),e)){const r=e.sunDir||e.sunDirection;r&&t.uSunDir?.value?.copy&&t.uSunDir.value.copy(r);const i=e.moonDir||e.moonDirection;i&&t.uMoonDir?.value?.copy?t.uMoonDir.value.copy(i).normalize():r&&t.uMoonDir?.value?.set&&t.uMoonDir.value.set(-r.x,Math.max(.26,-r.y),-r.z).normalize(),e.sunColor&&t.uSunColor?.value?.copy&&t.uSunColor.value.copy(e.sunColor),e.moonColor&&t.uMoonColor?.value?.copy&&t.uMoonColor.value.copy(e.moonColor),e.skyBounceColor&&t.uSkyColor?.value?.copy&&t.uSkyColor.value.copy(e.skyBounceColor),e.fogColor&&t.uFogColor?.value?.copy&&t.uFogColor.value.copy(e.fogColor),typeof e.fogDensity=="number"&&t.uFogDensity&&(t.uFogDensity.value=e.fogDensity),typeof e.sunGlintIntensity=="number"&&t.uSunGlintIntensity&&(t.uSunGlintIntensity.value=e.sunGlintIntensity),typeof e.shoreSwashStrength=="number"&&t.uShoreSwashStrength&&(t.uShoreSwashStrength.value=e.shoreSwashStrength)}}}w(Qt,"updateShaderUniforms");function vt(o){if(typeof o=="number")return o;if(typeof o=="string"){const e=o.startsWith("#")?o.slice(1):o.startsWith("0x")?o.slice(2):o,a=parseInt(e,16);return Number.isNaN(a)?0:a}if(o&&typeof o=="object"){if(typeof o.isColor=="boolean"&&o.isColor)return o.getHex();if(typeof o.color<"u"){const e=vt(o.color)&16777215;return(((o.mat??o.matFlag??0)&255)<<24|(e||65793))>>>0}}return 0}w(vt,"parseHexColorInt");function Wo(o,e){if(o==null||o===!1||typeof o=="number"&&o<0)return null;const a=vt(o);if(a===0&&!e)return 0;let t=e,r=a&16777215;return t===void 0?t=a>>>24&255:t=t&255,r===0&&(t>0||e!==void 0)&&(r=131587),((t&255)<<24|r)>>>0}w(Wo,"packVoxelValue");const yo=class yo{constructor(e,a,t){this.sx=Math.max(1,e|0),this.sy=Math.max(1,a|0),this.sz=Math.max(1,t|0),this.strideZ=this.sx,this.strideY=this.sx*this.sz,this.data=new Uint32Array(this.sx*this.sy*this.sz)}inBounds(e,a,t){return e>=0&&e<this.sx&&a>=0&&a<this.sy&&t>=0&&t<this.sz}index(e,a,t){return e+this.strideZ*t+this.strideY*a}clearAll(){return this.data.fill(0),this}clone(){const e=new yo(this.sx,this.sy,this.sz);return e.data.set(this.data),e}set(e,a,t,r,i){const l=e|0,s=a|0,u=t|0;if(l<0||l>=this.sx||s<0||s>=this.sy||u<0||u>=this.sz)return this;const d=Wo(r,i);return d!==null&&(this.data[l+this.strideZ*u+this.strideY*s]=d),this}get(e,a,t){const r=e|0,i=a|0,l=t|0;return r<0||r>=this.sx||i<0||i>=this.sy||l<0||l>=this.sz?0:this.data[r+this.strideZ*l+this.strideY*i]}_applyAt(e,a,t,r,i,l){const s=typeof r=="function"?r(e,a,t,l):r,u=Wo(s,i);u!==null&&(this.data[e+this.strideZ*t+this.strideY*a]=u)}box(e,a,t,r,i,l,s,u){const d=Math.max(0,Math.floor(Math.min(e,r))),n=Math.min(this.sx-1,Math.floor(Math.max(e,r))),m=Math.max(0,Math.floor(Math.min(a,i))),c=Math.min(this.sy-1,Math.floor(Math.max(a,i))),h=Math.max(0,Math.floor(Math.min(t,l))),v=Math.min(this.sz-1,Math.floor(Math.max(t,l)));if(d>n||m>c||h>v)return this;if(typeof s!="function"){const y=Wo(s,u);if(y===null)return this;for(let b=m;b<=c;b++){const C=this.strideY*b;for(let R=h;R<=v;R++){let M=C+this.strideZ*R+d;for(let g=d;g<=n;g++,M++)this.data[M]=y}}return this}for(let y=m;y<=c;y++)for(let b=h;b<=v;b++)for(let C=d;C<=n;C++)this._applyAt(C,y,b,s,u);return this}sphere(e,a,t,r,i,l){if(r<=0)return this;const s=r*r,u=Math.max(0,Math.floor(e-r)),d=Math.min(this.sx-1,Math.ceil(e+r)),n=Math.max(0,Math.floor(a-r)),m=Math.min(this.sy-1,Math.ceil(a+r)),c=Math.max(0,Math.floor(t-r)),h=Math.min(this.sz-1,Math.ceil(t+r));for(let v=n;v<=m;v++){const y=v-a,b=y*y;for(let C=c;C<=h;C++){const R=C-t,M=b+R*R;if(!(M>s))for(let g=u;g<=d;g++){const S=g-e;S*S+M<=s&&this._applyAt(g,v,C,i,l)}}}return this}ellipsoid(e,a,t,r,i,l,s,u){const d=1/Math.max(.001,Math.abs(r)),n=1/Math.max(.001,Math.abs(i)),m=1/Math.max(.001,Math.abs(l)),c=Math.max(0,Math.floor(e-Math.abs(r))),h=Math.min(this.sx-1,Math.ceil(e+Math.abs(r))),v=Math.max(0,Math.floor(a-Math.abs(i))),y=Math.min(this.sy-1,Math.ceil(a+Math.abs(i))),b=Math.max(0,Math.floor(t-Math.abs(l))),C=Math.min(this.sz-1,Math.ceil(t+Math.abs(l)));for(let R=v;R<=y;R++){const M=(R-a)*n,g=M*M;if(!(g>1))for(let S=b;S<=C;S++){const H=(S-t)*m,W=g+H*H;if(!(W>1))for(let f=c;f<=h;f++){const D=(f-e)*d;D*D+W<=1&&this._applyAt(f,R,S,s,u)}}}return this}cylinder(e,a,t,r,i,l,s,u){let d=i,n=l,m=s,c=u;typeof l!="number"&&(n=i,m=l,c=s);const h=Math.min(t,r),v=Math.max(t,r),y=t<=r?d:n,b=t<=r?n:d,C=Math.max(0,Math.floor(h)),R=Math.min(this.sy-1,Math.floor(v));if(Math.max(y,b)<0||C>R)return this;const g=Math.max(1e-5,v-h);for(let S=C;S<=R;S++){const H=Math.min(1,Math.max(0,(S-h)/g)),W=y+(b-y)*H;if(W<0)continue;const f=W*W,D=Math.max(0,Math.floor(e-W)),T=Math.min(this.sx-1,Math.ceil(e+W)),E=Math.max(0,Math.floor(a-W)),Z=Math.min(this.sz-1,Math.ceil(a+W));for(let N=E;N<=Z;N++){const _=N-a,ie=_*_;if(!(ie>f))for(let O=D;O<=T;O++){const ae=O-e;ae*ae+ie<=f&&this._applyAt(O,S,N,m,c)}}}return this}cone(e,a,t,r,i,l,s,u){return typeof l!="number"?this.cylinder(e,a,t,r,i,0,l,s):this.cylinder(e,a,t,r,i,l,s,u)}carve(e,a,t,r,i,l){return this.box(e,a,t,r,i,l,0)}archBridge(e,a,t,r,i,l,s,u){let d=Math.floor(Math.min(e,t)),n=Math.floor(Math.max(e,t)),m=Math.floor(Math.min(a,r)),c=Math.floor(Math.max(a,r));n-d<3&&c-m>=3?(d-=3,n+=3):c-m<3&&(m-=3,c+=3);const h=n-d>=c-m,v=h?d:m,y=h?n:c,b=h?m:d,C=h?c:n,R=.5*(v+y),M=Math.max(0,Math.floor(Math.min(i,l))),g=Math.min(this.sy-1,Math.floor(Math.max(i,l))),S=Math.min(this.sy-1,g+3),H=Math.min(this.sy-1,g+4),W=Math.max(1.5,Math.min(s,.44*(y-v))),D=Math.max(M+1,g-2)-W,T=W*W,E=(W+1.75)*(W+1.75),N=u!==void 0?u:w((Y,q,ee,j)=>{const L=(Y*73856093^q*19349663^ee*83492791)&255;return j==="voussoir"?L>128?9275520:8222832:j==="deck"?L>150?7762539:6907230:j==="parapet"?L>120?8683640:7565160:L>128?7236195:6315094},"defaultStone"),_=Math.max(0,v),ie=Math.min((h?this.sx:this.sz)-1,y),O=Math.max(0,b),ae=Math.min((h?this.sz:this.sx)-1,C);for(let Y=_;Y<=ie;Y++){const q=Y-R,ee=q*q,j=(Y-v)%6===0||Y===y;for(let L=O;L<=ae;L++){const Se=L===b||L===C,Ae=h?Y:L,He=h?L:Y;for(let ne=M;ne<=g;ne++){const ye=ne-D,Ee=ee+ye*ye,Le=ne>=D&&Ee<T,Ke=ne<D&&Math.abs(q)<W;if(Le||Ke)continue;let _e="pier";ne===g?_e="deck":ne>=D-1&&Ee<=E&&Math.abs(q)<=W+1.8&&(_e="voussoir"),this._applyAt(Ae,ne,He,N,void 0,_e)}if(Se){const ne=j?H:S;for(let ye=g+1;ye<=ne;ye++)!j&&ye===S&&(Y-v)%3===1||this._applyAt(Ae,ye,He,N,void 0,"parapet")}}}return this}line(e,a,t,r,i,l,s=.5,u,d){const n=r-e,m=i-a,c=l-t,h=n*n+m*m+c*c;if(s<=.65||h<1e-6){const W=Math.max(1,Math.ceil(Math.sqrt(h)*2.5));for(let f=0;f<=W;f++){const D=f/W,T=Math.round(e+n*D),E=Math.round(a+m*D),Z=Math.round(t+c*D);this.inBounds(T,E,Z)&&this._applyAt(T,E,Z,u,d)}return this}const v=s*s,y=Math.ceil(s),b=Math.max(0,Math.floor(Math.min(e,r)-y)),C=Math.min(this.sx-1,Math.ceil(Math.max(e,r)+y)),R=Math.max(0,Math.floor(Math.min(a,i)-y)),M=Math.min(this.sy-1,Math.ceil(Math.max(a,i)+y)),g=Math.max(0,Math.floor(Math.min(t,l)-y)),S=Math.min(this.sz-1,Math.ceil(Math.max(t,l)+y)),H=1/h;for(let W=R;W<=M;W++){const f=W-a;for(let D=g;D<=S;D++){const T=D-t;for(let E=b;E<=C;E++){const Z=E-e;let N=(Z*n+f*m+T*c)*H;N<0?N=0:N>1&&(N=1);const _=Z-n*N,ie=f-m*N,O=T-c*N;_*_+ie*ie+O*O<=v&&this._applyAt(E,W,D,u,d)}}}return this}};w(yo,"MicroVoxelVolume");let _o=yo;const Oo=class Oo{constructor(e=1024){this.quadCount=0,this.capacityQuads=Math.max(64,e),this.positions=new Float32Array(this.capacityQuads*12),this.normals=new Float32Array(this.capacityQuads*12),this.colors=new Float32Array(this.capacityQuads*12),this.uvs=new Float32Array(this.capacityQuads*8),this.metals=new Float32Array(this.capacityQuads*4),this.cavities=new Float32Array(this.capacityQuads*4),this.indices=new Uint32Array(this.capacityQuads*6)}reset(){this.quadCount=0}_ensureCapacity(e){if(e<=this.capacityQuads)return;let a=this.capacityQuads*2;for(;a<e;)a*=2;const t=this.quadCount,r=w((i,l,s)=>{const u=new i(a*s);return t>0&&u.set(l.subarray(0,t*s)),u},"grow");this.positions=r(Float32Array,this.positions,12),this.normals=r(Float32Array,this.normals,12),this.colors=r(Float32Array,this.colors,12),this.uvs=r(Float32Array,this.uvs,8),this.metals=r(Float32Array,this.metals,4),this.cavities=r(Float32Array,this.cavities,4),this.indices=r(Uint32Array,this.indices,6),this.capacityQuads=a}pushQuad(e,a,t,r,i,l,s,u,d,n,m,c,h,v,y,b,C,R){const M=this.quadCount;M+1>this.capacityQuads&&this._ensureCapacity(M+1);const g=M*4,S=M*12,H=M*8,W=M*6,f=this.positions,D=this.normals,T=this.colors,E=this.uvs,Z=this.metals,N=this.cavities,_=this.indices;if(f[S]=e[0],f[S+1]=e[1],f[S+2]=e[2],f[S+3]=a[0],f[S+4]=a[1],f[S+5]=a[2],f[S+6]=t[0],f[S+7]=t[1],f[S+8]=t[2],f[S+9]=r[0],f[S+10]=r[1],f[S+11]=r[2],D[S]=i,D[S+1]=l,D[S+2]=s,D[S+3]=i,D[S+4]=l,D[S+5]=s,D[S+6]=i,D[S+7]=l,D[S+8]=s,D[S+9]=i,D[S+10]=l,D[S+11]=s,Z[g]=C,Z[g+1]=C,Z[g+2]=C,Z[g+3]=C,R)N[g]=0,N[g+1]=0,N[g+2]=0,N[g+3]=0;else{const q=1.4285714285714286,ee=(1-m)*q,j=(1-c)*q,L=(1-h)*q,Se=(1-v)*q;N[g]=ee<=0?0:ee>=1?1:ee,N[g+1]=j<=0?0:j>=1?1:j,N[g+2]=L<=0?0:L>=1?1:L,N[g+3]=Se<=0?0:Se>=1?1:Se}const ie=R?.84+.16*m:m,O=R?.84+.16*c:c,ae=R?.84+.16*h:h,Y=R?.84+.16*v:v;T[S]=u*ie,T[S+1]=d*ie,T[S+2]=n*ie,T[S+3]=u*O,T[S+4]=d*O,T[S+5]=n*O,T[S+6]=u*ae,T[S+7]=d*ae,T[S+8]=n*ae,T[S+9]=u*Y,T[S+10]=d*Y,T[S+11]=n*Y,E[H]=0,E[H+1]=0,E[H+2]=y,E[H+3]=0,E[H+4]=y,E[H+5]=b,E[H+6]=0,E[H+7]=b,m+h<c+v?(_[W]=g,_[W+1]=g+1,_[W+2]=g+3,_[W+3]=g+1,_[W+4]=g+2,_[W+5]=g+3):(_[W]=g,_[W+1]=g+1,_[W+2]=g+2,_[W+3]=g,_[W+4]=g+2,_[W+5]=g+3),this.quadCount=M+1}toBufferGeometry(){const e=new Bt,a=this.quadCount*4,t=this.quadCount*6;if(e.setAttribute("position",new Ie(this.positions.slice(0,a*3),3)),e.setAttribute("normal",new Ie(this.normals.slice(0,a*3),3)),e.setAttribute("color",new Ie(this.colors.slice(0,a*3),3)),e.setAttribute("uv",new Ie(this.uvs.slice(0,a*2),2)),e.setAttribute("aMetal",new Ie(this.metals.slice(0,a),1)),e.setAttribute("aCavity",new Ie(this.cavities.slice(0,a),1)),a<=65535){const r=new Uint16Array(t),i=this.indices;for(let l=0;l<t;l++)r[l]=i[l];e.setIndex(new Ie(r,1))}else e.setIndex(new Ie(this.indices.slice(0,t),1));return e.computeBoundingBox(),e.computeBoundingSphere(),e}};w(Oo,"DynamicMeshBuffers");let po=Oo;const Vo=class Vo{constructor(e=4096,a=4096,t=512){this.solidBuf=new po(a),this.emissiveBuf=new po(t),this.sliceCapacity=Math.max(256,e),this.maskKey=new Uint32Array(this.sliceCapacity),this.maskAO=new Uint8Array(this.sliceCapacity),this.maskRawRGB=new Uint32Array(this.sliceCapacity),this.dims=new Int32Array(3),this.pos=new Int32Array(3),this.air=new Int32Array(3),this.p0=new Float64Array(3),this.p1=new Float64Array(3),this.p2=new Float64Array(3),this.p3=new Float64Array(3)}prepare(e){if(this.solidBuf.reset(),this.emissiveBuf.reset(),e>this.sliceCapacity){let a=this.sliceCapacity*2;for(;a<e;)a*=2;this.maskKey=new Uint32Array(a),this.maskAO=new Uint8Array(a),this.maskRawRGB=new Uint32Array(a),this.sliceCapacity=a}else this.maskKey.fill(0,0,e)}};w(Vo,"GreedyMesherScratchWorkspace");let zo=Vo;const Jt=4,go=[];function $t(o){let e;return go.length>0?e=go.pop():e=new zo(Math.max(256,o),1024,128),e.prepare(o),e}w($t,"acquireScratchWorkspace");function ea(o){o&&(o.solidBuf.reset(),o.emissiveBuf.reset(),go.length<Jt&&go.push(o))}w(ea,"releaseScratchWorkspace");function so(o,e,a){return o&&e?3:o+e+a}w(so,"computeCornerAOIndex");function xt(o,e=Io,a={x:0,y:0,z:0}){const t=o.sx|0,r=o.sy|0,i=o.sz|0,l=o.strideZ|0,s=o.strideY|0,u=o.data,d=u instanceof Uint32Array&&l===t&&s===t*i,n=a?.x??0,m=a?.y??0,c=a?.z??0,h=Math.max(t*r,r*i,t*i),v=$t(h);try{const y=v.solidBuf,b=v.emissiveBuf,C=v.maskKey,R=v.maskAO,M=v.maskRawRGB,g=v.dims;g[0]=t,g[1]=r,g[2]=i;const S=v.p0,H=v.p1,W=v.p2,f=v.p3,D=v.pos,T=v.air;let E=0;for(let Y=0;Y<6;Y++){const q=Kt[Y],ee=q.dAxis,j=q.uAxis,L=q.vAxis,Se=q.step,Ae=q.planeOffset,He=q.normal,ne=He[0],ye=He[1],Ee=He[2],Le=qt[Y],Ke=Le[0],_e=Le[1],Co=Le[2],Fo=g[ee],Fe=g[j],oe=g[L],re=Fe*oe,K=j===0?1:0,te=j===1?1:0,ce=j===2?1:0,le=L===0?1:0,ue=L===1?1:0,fe=L===2?1:0;for(let ze=0;ze<Fo;ze++){let Qe=!1;for(let de=0;de<oe;de++){const be=de*Fe;for(let ke=0;ke<Fe;ke++){const Ne=be+ke;D[ee]=ze,D[j]=ke,D[L]=de;const De=D[0],Pe=D[1],xe=D[2],pe=d?u[De+l*xe+s*Pe]:o.get(De,Pe,xe);if(pe===0){C[Ne]=0;continue}T[0]=De,T[1]=Pe,T[2]=xe,T[ee]=ze+Se;const Q=T[0],J=T[1],$=T[2];if((d?Q>=0&&Q<t&&J>=0&&J<r&&$>=0&&$<i?u[Q+l*$+s*J]:0:o.get(Q,J,$))!==0){C[Ne]=0;continue}Qe=!0,E++;let Oe=0,Ve=0,Ue=0,Ye=0,je=0,Xe=0,Me=0,Te=0;if(d){if(Q>=0&&Q<t&&J>=0&&J<r&&$>=0&&$<i){let z=Q-K,B=J-te,P=$-ce;z>=0&&z<t&&B>=0&&B<r&&P>=0&&P<i&&(Oe=u[z+l*P+s*B]!==0?1:0),z=Q+K,B=J+te,P=$+ce,z>=0&&z<t&&B>=0&&B<r&&P>=0&&P<i&&(Ve=u[z+l*P+s*B]!==0?1:0),z=Q-le,B=J-ue,P=$-fe,z>=0&&z<t&&B>=0&&B<r&&P>=0&&P<i&&(Ue=u[z+l*P+s*B]!==0?1:0),z=Q+le,B=J+ue,P=$+fe,z>=0&&z<t&&B>=0&&B<r&&P>=0&&P<i&&(Ye=u[z+l*P+s*B]!==0?1:0),z=Q-K-le,B=J-te-ue,P=$-ce-fe,z>=0&&z<t&&B>=0&&B<r&&P>=0&&P<i&&(je=u[z+l*P+s*B]!==0?1:0),z=Q+K-le,B=J+te-ue,P=$+ce-fe,z>=0&&z<t&&B>=0&&B<r&&P>=0&&P<i&&(Xe=u[z+l*P+s*B]!==0?1:0),z=Q+K+le,B=J+te+ue,P=$+ce+fe,z>=0&&z<t&&B>=0&&B<r&&P>=0&&P<i&&(Me=u[z+l*P+s*B]!==0?1:0),z=Q-K+le,B=J-te+ue,P=$-ce+fe,z>=0&&z<t&&B>=0&&B<r&&P>=0&&P<i&&(Te=u[z+l*P+s*B]!==0?1:0)}}else Oe=o.get(Q-K,J-te,$-ce)!==0?1:0,Ve=o.get(Q+K,J+te,$+ce)!==0?1:0,Ue=o.get(Q-le,J-ue,$-fe)!==0?1:0,Ye=o.get(Q+le,J+ue,$+fe)!==0?1:0,je=o.get(Q-K-le,J-te-ue,$-ce-fe)!==0?1:0,Xe=o.get(Q+K-le,J+te-ue,$+ce-fe)!==0?1:0,Me=o.get(Q+K+le,J+te+ue,$+ce+fe)!==0?1:0,Te=o.get(Q-K+le,J-te+ue,$-ce+fe)!==0?1:0;const Je=so(Oe,Ue,je),Ft=so(Ve,Ue,Xe),Rt=so(Ve,Ye,Me),Wt=so(Oe,Ye,Te),At=pe>>>24&3,Ht=pe>>>16&255,kt=pe>>>8&255,Dt=pe&255;C[Ne]=(1073741824|At<<24|(Ht&252)<<16|(kt&252)<<8|Dt&252)>>>0,R[Ne]=Je|Ft<<2|Rt<<4|Wt<<6,M[Ne]=pe}}if(!Qe)continue;const Be=ze+Ae;for(let de=0;de<oe;de++)for(let be=0;be<Fe;){const ke=de*Fe+be,Ne=C[ke];if(Ne===0){be++;continue}const De=R[ke],Pe=M[ke];let xe=1;for(;be+xe<Fe&&C[ke+xe]===Ne&&R[ke+xe]===De;)xe++;let pe=1;e:for(;de+pe<oe;){const Me=(de+pe)*Fe+be;for(let Te=0;Te<xe;Te++)if(C[Me+Te]!==Ne||R[Me+Te]!==De)break e;pe++}for(let Me=0;Me<pe;Me++){const Te=(de+Me)*Fe+be;for(let Je=0;Je<xe;Je++)C[Te+Je]=0}S[ee]=Be,S[j]=be,S[L]=de,H[ee]=Be,H[j]=be+xe,H[L]=de,W[ee]=Be,W[j]=be+xe,W[L]=de+pe,f[ee]=Be,f[j]=be,f[L]=de+pe,S[0]=S[0]*e+n,S[1]=S[1]*e+m,S[2]=S[2]*e+c,H[0]=H[0]*e+n,H[1]=H[1]*e+m,H[2]=H[2]*e+c,W[0]=W[0]*e+n,W[1]=W[1]*e+m,W[2]=W[2]*e+c,f[0]=f[0]*e+n,f[1]=f[1]*e+m,f[2]=f[2]*e+c;const Q=Pe>>>24&3,J=co[Pe>>>16&255],$=co[Pe>>>8&255],Ro=co[Pe&255],Oe=lo[De&3],Ve=lo[De>>>2&3],Ue=lo[De>>>4&3],Ye=lo[De>>>6&3],je=xe*e,Xe=pe*e;if(Q===nt)b.pushQuad(S,H,W,f,ne,ye,Ee,J*1.25,$*1.22,Ro*1.15,Oe,Ve,Ue,Ye,je,Xe,0,!0);else{const Me=Q===st?1:0;y.pushQuad(S,H,W,f,ne,ye,Ee,J*Ke,$*_e,Ro*Co,Oe,Ve,Ue,Ye,je,Xe,Me,!1)}be+=xe}C.fill(0,0,re)}}const Z=y.quadCount,N=b.quadCount,_=y.toBufferGeometry(),ie=N>0,O=ie?b.toBufferGeometry():void 0;O&&lt(O);const ae=Z+N;return{geometry:_,emissiveGeometry:O,hasEmissive:ie,stats:{solidQuads:Z,emissiveQuads:N,rawExposedFaces:E,reductionRatio:E>0?1-ae/E:0}}}finally{ea(v)}}w(xt,"buildGreedyVoxelGeometry");function pt(o={}){const e=new Nt({vertexColors:!0,roughness:.8,metalness:.05,flatShading:!1,...o});e.userData=e.userData||{},e.userData.seasonUniforms=x,e.userData.lightingUniforms=F,xo.add(e),e.addEventListener("dispose",()=>{xo.delete(e)});const a=Ut(e);return e.customProgramCacheKey=()=>"cinder-voxel-pbr-lantern-1",e.onBeforeCompile=t=>{t.uniforms.uSeasonId=x.uSeasonId,t.uniforms.uSeasonWeights=x.uSeasonWeights,t.uniforms.uSnowAccumulation=x.uSnowAccumulation,t.uniforms.uWetnessGloss=x.uWetnessGloss,t.uniforms.uSurfaceWetness=x.uSurfaceWetness,t.uniforms.uFrostRimIntensity=x.uFrostRimIntensity,t.uniforms.uLightningFlash=x.uLightningFlash,t.uniforms.uSakuraBloomRatio=x.uSakuraBloomRatio,t.uniforms.uManaSporeRim=x.uManaSporeRim,t.uniforms.uEclipseTint=x.uEclipseTint,t.uniforms.uManaSporeColor=x.uManaSporeColor,t.uniforms.uEclipseCrimsonColor=x.uEclipseCrimsonColor,t.uniforms.uSubterraneanWarmHearthBoost=x.uSubterraneanWarmHearthBoost,t.uniforms.uSubterraneanBiolumRim=x.uSubterraneanBiolumRim,t.uniforms.uSubterraneanBiolumColor=x.uSubterraneanBiolumColor,t.uniforms.uSubterraneanHearthColor=x.uSubterraneanHearthColor,t.uniforms.uSeasonTime=x.uTime,t.uniforms.uShadowContrast=F.uShadowContrast,t.uniforms.uMicroTextureStrength=F.uMicroTextureStrength,t.uniforms.uAmbientShadowFloor=F.uAmbientShadowFloor,t.uniforms.uSunDirection=F.uSunDirection,t.uniforms.uHasCustomSunDir=F.uHasCustomSunDir,t.uniforms.uHostileSurfaceGloom=F.uHostileSurfaceGloom,t.uniforms.uSkyBounceColor=F.uSkyBounceColor,t.uniforms.uGroundBounceColor=F.uGroundBounceColor,t.uniforms.uHemiWrapStrength=F.uHemiWrapStrength,t.uniforms.uHorizonBounceStrength=F.uHorizonBounceStrength,t.uniforms.uGroundBounceStrength=F.uGroundBounceStrength,t.uniforms.uShadowedAlbedoFloor=F.uShadowedAlbedoFloor,t.uniforms.uHeightFogColor=F.uHeightFogColor,t.uniforms.uHeightFogParams=F.uHeightFogParams,e.userData.shader=t,t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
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
vAO = clamp( 1.0 - aCavity, 0.0, 1.0 );`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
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
#endif`),Yt(t,a)},e}w(pt,"createVoxelPBRMaterial");function gt(o={}){const e=o.color instanceof G?o.color.clone():o.color!==void 0?new G(o.color):new G(1,1,1),a=typeof o.opacity=="number"?o.opacity:1,t=typeof o.peakHdr=="number"?o.peakHdr:1.18,r=Et.merge([_t.fog,{uTint:{value:e},uOpacity:{value:a},uPeakHdr:{value:t}}]);r.uTime=x.uTime,r.uHostileSurfaceGloom=F.uHostileSurfaceGloom,r.uSubterraneanWarmHearthBoost=x.uSubterraneanWarmHearthBoost;const i=new fo({uniforms:r,vertexColors:o.vertexColors??!0,fog:o.fog??!0,transparent:o.transparent??a<1,depthWrite:o.depthWrite??!0,side:o.side??zt,toneMapped:o.toneMapped??!0,vertexShader:`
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
    `});return i.onBeforeRender=Vt,i}w(gt,"createVoxelEmissiveMaterial");function oa(o,e=Io,a={x:0,y:0,z:0},t={}){const{geometry:r,emissiveGeometry:i,stats:l}=xt(o,e,a),s=new Ge,u=t.pbrMaterial||pt(),d=new Re(r,u);if(d.castShadow=!0,d.receiveShadow=!0,d.name="voxel_solid",s.add(d),i){const n=t.emissiveMaterial||gt(),m=new Re(i,n);m.castShadow=!1,m.receiveShadow=!1,m.name="voxel_emissive",s.add(m)}return s.userData.voxelStats=l,s}w(oa,"buildVoxelMeshGroup");function ta(o={}){const e=new G(o.deepColor||"#0d3b56"),a=new G(o.midColor||"#1f7a8c"),t=new G(o.shallowColor||"#4fb8b0"),r=new G(o.shallowJadeColor||"#389ea0"),i=new G(o.foamColor||"#f4fcff"),l=new G(o.sunColor||"#fff3dc"),s=new G(o.skyColor||"#a8d5f7"),u=new G(o.fogColor||"#324552"),d=o.flowDir?new ko(o.flowDir.x,o.flowDir.y).normalize():new ko(.05,1).normalize(),n=o.sunDirection?o.sunDirection.clone().normalize():new ve(24,26.5,21).normalize(),m=new fo({uniforms:{uTime:{value:0},uDeepColor:{value:e},uMidColor:{value:a},uShallowColor:{value:t},uShallowJadeColor:{value:r},uFoamColor:{value:i},uSunColor:{value:l},uSkyColor:{value:s},uSunDir:{value:n},uMoonDir:A.uMoonDir,uMoonColor:A.uMoonColor,uDynamicRipples:A.uDynamicRipples,uDynamicRippleParams:A.uDynamicRippleParams,uFlowDir:{value:d},uFlowSpeed:{value:o.flowSpeed??1.15},uOpacity:{value:o.opacity??.84},uFogColor:{value:u},uFogDensity:{value:o.fogDensity??.0052},uShoreSwashStrength:{value:o.shoreSwashStrength??1},uSunGlintIntensity:{value:o.sunGlintIntensity??1},uHostileSurfaceGloom:F.uHostileSurfaceGloom,uHeightFogColor:F.uHeightFogColor,uHeightFogParams:F.uHeightFogParams,uSeasonId:x.uSeasonId,uSeasonWeights:x.uSeasonWeights,uSnowAccumulation:x.uSnowAccumulation,uWetnessGloss:x.uWetnessGloss,uSurfaceWetness:x.uSurfaceWetness,uFrostRimIntensity:x.uFrostRimIntensity,uLightningFlash:x.uLightningFlash,uManaSporeRim:x.uManaSporeRim,uEclipseTint:x.uEclipseTint,uManaSporeColor:x.uManaSporeColor,uEclipseCrimsonColor:x.uEclipseCrimsonColor,uSubterraneanBiolumRim:x.uSubterraneanBiolumRim,uSubterraneanBiolumColor:x.uSubterraneanBiolumColor},vertexShader:`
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
    `,transparent:!0,depthWrite:o.depthWrite??!1,side:o.side??ho});return dt(m),m}w(ta,"createWaterfallAndRiverMaterial");const Ce=Object.freeze({ocean:Object.freeze({id:0,key:"ocean",defaultMinDepthM:1.65,defaultMaxDepthM:4.8,subsurfaceRatio:.42,flowDir:Object.freeze([.28,.96]),flowSpeed:1.24,currentSpeedMps:.94,bands:Object.freeze([Object.freeze({dirX:.3,dirZ:.953939,k:.62,omega:1.48,amp:.135,steepness:.4}),Object.freeze({dirX:.953939,dirZ:-.3,k:1.18,omega:2.05,amp:.064,steepness:.32}),Object.freeze({dirX:-.46,dirZ:.887919,k:2.45,omega:3.15,amp:.028,steepness:.24})])}),lake:Object.freeze({id:1,key:"lake",defaultMinDepthM:1.05,defaultMaxDepthM:3.4,subsurfaceRatio:.38,flowDir:Object.freeze([.16,.987117]),flowSpeed:.74,currentSpeedMps:.24,bands:Object.freeze([Object.freeze({dirX:.22,dirZ:.9755,k:1.26,omega:1.38,amp:.032,steepness:.24}),Object.freeze({dirX:.9755,dirZ:-.22,k:1.96,omega:1.84,amp:.02,steepness:.2}),Object.freeze({dirX:-.62,dirZ:.784602,k:3.28,omega:2.46,amp:.01,steepness:.16})])}),river:Object.freeze({id:2,key:"river",defaultMinDepthM:.75,defaultMaxDepthM:2.85,subsurfaceRatio:.4,flowDir:Object.freeze([.06,.998198]),flowSpeed:1.34,currentSpeedMps:1.48,bands:Object.freeze([Object.freeze({dirX:.06,dirZ:.998198,k:1.86,omega:2.45,amp:.04,steepness:.3}),Object.freeze({dirX:.998198,dirZ:-.06,k:2.64,omega:1.96,amp:.019,steepness:.22}),Object.freeze({dirX:-.58,dirZ:.814616,k:4.1,omega:3.35,amp:.012,steepness:.18})])}),waterfall_plunge:Object.freeze({id:3,key:"waterfall_plunge",defaultMinDepthM:1.35,defaultMaxDepthM:4.55,subsurfaceRatio:.44,flowDir:Object.freeze([0,1]),flowSpeed:1.68,currentSpeedMps:1.96,bands:Object.freeze([Object.freeze({dirX:0,dirZ:1,k:2.12,omega:3.12,amp:.062,steepness:.36}),Object.freeze({dirX:1,dirZ:0,k:2.42,omega:2.86,amp:.04,steepness:.28}),Object.freeze({dirX:.707107,dirZ:.707107,k:3.85,omega:4.18,amp:.024,steepness:.22})])})}),qe=8,oo=Object.freeze({streamShallowHex:"#4fb8b0",canyonJadeHex:"#2f9b9b",estuaryBrackishHex:"#1f7a8c",pelagicOceanHex:"#0d3b56",streamShallowRgb:Object.freeze([79/255,184/255,176/255]),canyonJadeRgb:Object.freeze([47/255,155/255,155/255]),estuaryBrackishRgb:Object.freeze([31/255,122/255,140/255]),pelagicOceanRgb:Object.freeze([13/255,59/255,86/255])}),A={uTime:{value:0},uWaterShallowColor:{value:new G("#4fb8b0")},uWaterMidColor:{value:new G("#1f7a8c")},uWaterDeepColor:{value:new G("#0d3b56")},uWaterFoamColor:{value:new G("#f4fcff")},uBeerExtinction:{value:new ve(1.42,.54,.33)},uShallowClarityDepthM:{value:1.2},uPseudoRefractionStrength:{value:.055},uCausticsIntensity:{value:1.12},uCausticsScrollSpeed:{value:1.15},uSubsurfaceOffsetM:{value:.38},uShoreFoamDepthThresholdM:{value:.42},uWaveAmplitudeScale:{value:1},uWaterFlowDir:{value:new ko(.06,.998198)},uWaterFlowSpeed:{value:1.18},uFresnelStrength:{value:1},uSunGlintIntensity:{value:1.05},uMoonDir:{value:new ve(-.42,.54,-.73).normalize()},uMoonColor:{value:new G("#cadcff")},uCascadeMistOpacity:{value:.58},uWaterfallRainbowStrength:{value:.86},uPlungeRippleOrigin:{value:new ve(0,0,0)},uPlungeRippleStrength:{value:1},uDynamicRipples:{value:Array.from({length:qe},()=>new uo(0,0,-1e4,0))},uDynamicRippleParams:{value:Array.from({length:qe},()=>new uo(2.35,7.5,0,0))}},St=Array.from({length:qe},(o,e)=>({slotIndex:e,active:!1,x:0,z:0,startTimeSec:-1e4,amplitude:0,speedMps:2.35,maxRadiusM:7.5,dirX:0,dirZ:0,kind:"idle"}));function bt(o=null){const e=Number.isFinite(Number(o))?Number(o):Number(A.uTime.value)||0,a=[];for(let t=0;t<qe;t++){const r=St[t];if(!r.active||Math.abs(r.amplitude)<=1e-5)continue;const i=e-r.startTimeSec,l=r.maxRadiusM/Math.max(.45,r.speedMps)+1.8;i>=-1e-4&&i<=l&&a.push({slotIndex:r.slotIndex,x:r.x,z:r.z,startTimeSec:r.startTimeSec,ageSec:Number(Math.max(0,i).toFixed(4)),wavefrontRadiusM:Number((Math.max(0,i)*r.speedMps).toFixed(4)),amplitude:r.amplitude,speedMps:r.speedMps,maxRadiusM:r.maxRadiusM,dirX:r.dirX,dirZ:r.dirZ,kind:r.kind})}return a}w(bt,"getActiveWaterRippleImpulses");const aa=new Set;function yt(o){if(typeof o=="string"){const e=o.trim().toLowerCase();return e.includes("ocean")||e.includes("sea")||e.includes("coast")?Ce.ocean:e.includes("lake")||e.includes("tianchi")||e.includes("pond")?Ce.lake:e.includes("plunge")||e.includes("waterfall")||e.includes("cascade")?Ce.waterfall_plunge:e.includes("estuary")||e.includes("delta")?Ce.river:Ce[e]||Ce.river}return o&&typeof o=="object"?yt(o.domain||o.waterDomain||"river"):Ce.river}w(yt,"resolveWaterDomainProfile");function We(o,e,a){const t=e-o;if(Math.abs(t)<=1e-8)return a>=e?1:0;const r=X((a-o)/t);return r*r*(3-2*r)}w(We,"smoothstepJS");function ra(o,e,a){const t=e-o;if(Math.abs(t)<=1e-8)return a>=e?1:0;const r=X((a-o)/t);return r*r*r*(10+r*(-15+6*r))}w(ra,"smootherstepC2JS");function no(o,e){let a=(Math.imul(o|0,374761393)^Math.imul(e|0,668265263))>>>0;return a=Math.imul(a^a>>>13,1274126177)>>>0,((a^a>>>16)>>>0)/4294967295}w(no,"hash2DWaterJS");function Zo(o,e){const a=Math.floor(o),t=Math.floor(e),r=o-a,i=e-t,l=r*r*(3-2*r),s=i*i*(3-2*i),u=no(a,t),d=no(a+1,t),n=no(a,t+1),m=no(a+1,t+1);return u+(d-u)*l+(n+(m-n)*l-(u+(d-u)*l))*s}w(Zo,"valueNoise2DWaterJS");function qo(o,e,a,t=null){if(t&&typeof t=="object"){if(Number.isFinite(Number(t.depthM)))return Math.max(.08,Number(t.depthM));if(Number.isFinite(Number(t.baseSurfaceY))&&Number.isFinite(Number(t.bedY)))return Math.max(.08,Number(t.baseSurfaceY)-Number(t.bedY))}const r=Number.isFinite(Number(t?.minDepthM))?Number(t.minDepthM):a.defaultMinDepthM,i=Number.isFinite(Number(t?.maxDepthM))?Number(t.maxDepthM):a.defaultMaxDepthM,l=t?.continuousBathymetry===!0,s=Zo(o*.045+3.7,e*.045+7.1),u=Zo(o*.16-5.3,e*.16+2.9),d=X(.62*s+.38*u);if(t&&typeof t=="object"&&Number.isFinite(Number(t.channelHalfWidthM))&&Number(t.channelHalfWidthM)>.25){const c=Number.isFinite(Number(t.channelCenterX))?Number(t.channelCenterX):0,h=Number(t.channelHalfWidthM),v=X(1-Math.abs(o-c)/h),b=t.allowShallowBanks===!0?.18:r,C=b+(i-b)*Math.pow(We(0,1,v),1.15)*(.78+.22*d);return Math.max(.08,l?C:Math.round(C*4)*.25)}const n=r+(i-r)*d;if(l)return I(n,Math.min(r,.45),Math.max(i,4.8),r);const m=Math.round(n*4)*.25;return I(m,Math.min(r,.75),Math.max(i,4.8),r)}w(qo,"sampleBathymetricDepthM");function Mt(o={},e=!0){if(o&&typeof o=="object"){const a=o.time??o.timeSec??o.uTime;if(typeof a=="number"&&Number.isFinite(a)&&(A.uTime.value=a,x.uTime.value=a),o.shallowColor!==void 0&&A.uWaterShallowColor.value.set(o.shallowColor),o.midColor!==void 0&&A.uWaterMidColor.value.set(o.midColor),o.deepColor!==void 0&&A.uWaterDeepColor.value.set(o.deepColor),o.foamColor!==void 0&&A.uWaterFoamColor.value.set(o.foamColor),o.beerExtinction&&typeof o.beerExtinction=="object"){const i=Number(o.beerExtinction.x??o.beerExtinction[0]),l=Number(o.beerExtinction.y??o.beerExtinction[1]),s=Number(o.beerExtinction.z??o.beerExtinction[2]);Number.isFinite(i)&&Number.isFinite(l)&&Number.isFinite(s)&&A.uBeerExtinction.value.set(Math.max(.05,i),Math.max(.05,l),Math.max(.05,s))}o.shallowClarityDepthM!==void 0&&(A.uShallowClarityDepthM.value=I(o.shallowClarityDepthM,.35,2.5,1.2)),o.pseudoRefractionStrength!==void 0&&(A.uPseudoRefractionStrength.value=I(o.pseudoRefractionStrength,0,.25,.055)),o.causticsIntensity!==void 0&&(A.uCausticsIntensity.value=I(o.causticsIntensity,0,3,1.12)),o.causticsScrollSpeed!==void 0&&(A.uCausticsScrollSpeed.value=I(o.causticsScrollSpeed,.05,5,1.15)),o.subsurfaceOffsetM!==void 0&&(A.uSubsurfaceOffsetM.value=I(o.subsurfaceOffsetM,.28,.55,.38)),o.shoreFoamDepthThresholdM!==void 0&&(A.uShoreFoamDepthThresholdM.value=I(o.shoreFoamDepthThresholdM,.12,1.2,.42)),o.waveAmplitudeScale!==void 0&&(A.uWaveAmplitudeScale.value=I(o.waveAmplitudeScale,0,3,1));const t=o.flowDir||o.flowDirection;if(t&&typeof t=="object"){const i=Number(t.x??t[0]),l=Number(t.z??t.y??t[1]),s=Math.hypot(i,l);Number.isFinite(s)&&s>1e-6&&A.uWaterFlowDir.value.set(i/s,l/s)}o.flowSpeed!==void 0&&(A.uWaterFlowSpeed.value=I(o.flowSpeed,0,6,1.18)),o.fresnelStrength!==void 0&&(A.uFresnelStrength.value=I(o.fresnelStrength,0,2.5,1)),o.sunGlintIntensity!==void 0&&(A.uSunGlintIntensity.value=I(o.sunGlintIntensity,0,2.5,1.05));const r=o.moonDir||o.moonDirection;if(r&&typeof r=="object"){const i=Number(r.x??r[0]),l=Number(r.y??r[1]),s=Number(r.z??r[2]),u=Math.hypot(i,l,s);Number.isFinite(u)&&u>1e-6&&A.uMoonDir.value.set(i/u,l/u,s/u)}if(o.moonColor!==void 0&&A.uMoonColor.value.set(o.moonColor),o.cascadeMistOpacity!==void 0&&(A.uCascadeMistOpacity.value=I(o.cascadeMistOpacity,.05,.95,.58)),o.waterfallRainbowStrength!==void 0&&(A.uWaterfallRainbowStrength.value=I(o.waterfallRainbowStrength,0,1.5,.86)),o.plungeRippleOrigin&&typeof o.plungeRippleOrigin=="object"){const i=Number(o.plungeRippleOrigin.x??0),l=Number(o.plungeRippleOrigin.y??0),s=Number(o.plungeRippleOrigin.z??0);Number.isFinite(i)&&Number.isFinite(l)&&Number.isFinite(s)&&A.uPlungeRippleOrigin.value.set(i,l,s)}o.plungeRippleStrength!==void 0&&(A.uPlungeRippleStrength.value=I(o.plungeRippleStrength,0,3,1));for(const i of aa)o.waterDomain!==void 0&&typeof i.setWaterDomain=="function"&&i.setWaterDomain(o.waterDomain)}if(e)return wt()}w(Mt,"updateVoxelWaterShaderUniforms");function wt(){return{time:Number(A.uTime.value.toFixed(4)),shallowColorHex:"#"+A.uWaterShallowColor.value.getHexString(),midColorHex:"#"+A.uWaterMidColor.value.getHexString(),deepColorHex:"#"+A.uWaterDeepColor.value.getHexString(),foamColorHex:"#"+A.uWaterFoamColor.value.getHexString(),moonColorHex:"#"+A.uMoonColor.value.getHexString(),shallowClarityDepthM:Number(A.uShallowClarityDepthM.value.toFixed(4)),pseudoRefractionStrength:Number(A.uPseudoRefractionStrength.value.toFixed(4)),causticsIntensity:Number(A.uCausticsIntensity.value.toFixed(4)),causticsScrollSpeed:Number(A.uCausticsScrollSpeed.value.toFixed(4)),subsurfaceOffsetM:Number(A.uSubsurfaceOffsetM.value.toFixed(4)),shoreFoamDepthThresholdM:Number(A.uShoreFoamDepthThresholdM.value.toFixed(4)),waveAmplitudeScale:Number(A.uWaveAmplitudeScale.value.toFixed(4)),flowSpeed:Number(A.uWaterFlowSpeed.value.toFixed(4)),fresnelStrength:Number(A.uFresnelStrength.value.toFixed(4)),sunGlintIntensity:Number(A.uSunGlintIntensity.value.toFixed(4)),cascadeMistOpacity:Number(A.uCascadeMistOpacity.value.toFixed(4)),waterfallRainbowStrength:Number(A.uWaterfallRainbowStrength.value.toFixed(4)),activeDynamicRippleCount:bt().length}}w(wt,"getVoxelWaterShaderUniforms");function ia(o,e,a){if(e?.domainWeights&&typeof e.domainWeights=="object"){const i=e.domainWeights,l=Math.max(0,Number(i.ocean)||0),s=Math.max(0,Number(i.lake)||0),u=Math.max(0,Number(i.river)||0),d=Math.max(0,Number(i.waterfall_plunge??i.plunge)||0),n=l+s+u+d;if(n>1e-6)return{ocean:l/n,lake:s/n,river:u/n,waterfall_plunge:d/n}}const t=typeof o=="string"&&(o.toLowerCase().includes("estuary")||o.toLowerCase().includes("delta"));if(e?.estuaryBlendT!==void 0||t){let i=.5;Number.isFinite(Number(e?.estuaryBlendT))?i=X(Number(e.estuaryBlendT)):Number.isFinite(Number(e?.estuaryStartZ))&&Number.isFinite(Number(e?.oceanStartZ))&&(i=X((a-Number(e.estuaryStartZ))/Math.max(1,Number(e.oceanStartZ)-Number(e.estuaryStartZ))));const l=ra(0,1,i),s=Math.sin(l*Math.PI)*.24,u=l*(1-s),d=(1-l)*(1-s);return{ocean:u,lake:s,river:d,waterfall_plunge:0}}const r=yt(o);return{ocean:r.key==="ocean"?1:0,lake:r.key==="lake"?1:0,river:r.key==="river"?1:0,waterfall_plunge:r.key==="waterfall_plunge"?1:0}}w(ia,"resolveDomainBlendWeightsJS");function la(o,e,a,t,r){let i=0,l=0,s=0,u=0,d=0,n=0;for(let m=0;m<t.bands.length;m++){const c=t.bands[m],h=c.amp*r,v=(o*c.dirX+e*c.dirZ)*c.k-a*c.omega,y=Math.sin(v),b=Math.cos(v),C=y-Math.sin(y*6*Math.PI)/(10.5*Math.PI),R=y*.84+C*.16,M=1+c.steepness*.28*b;i+=h*R*M,l+=h*c.k*c.dirX*b*.92,s+=h*c.k*c.dirZ*b*.92,u+=h*c.omega*c.dirX*y*.45,d+=h*c.omega*c.dirZ*y*.45,n+=Math.max(0,y)*(h/Math.max(.01,t.bands[0].amp))}return{dispY:i,dHdx:l,dHdz:s,orbVx:u,orbVz:d,crestAccum:n}}w(la,"evalGerstnerProfileBandsJS");function sa(o,e,a,t){let r=0,i=0,l=0,s=0,u=0,d=0;for(let n=0;n<qe;n++){const m=St[n];if(!m.active||Math.abs(m.amplitude)<=1e-5)continue;const c=a-m.startTimeSec,h=m.maxRadiusM/Math.max(.45,m.speedMps)+1.8;if(c<0||c>h)continue;const v=o-m.x,y=e-m.z,b=Math.hypot(v,y);if(b>m.maxRadiusM+1.6)continue;const C=c*m.speedMps,R=.55+.14*Math.min(c,4),M=b-C,g=Math.exp(-(M*M)/(2*R*R)),S=1-We(m.maxRadiusM*.7,m.maxRadiusM+.8,b),H=Math.exp(-c*.4);let W=1;const f=Math.hypot(m.dirX,m.dirZ);if(f>.05&&b>.08){const Y=m.dirX/f,q=m.dirZ/f,ee=(v*Y+y*q)/b,j=Math.exp(-Math.pow(ee+.58,2)/.18),L=Math.max(0,ee)*.55;W=.44+.72*j+L}const D=5.4,T=M*D,E=Math.sin(T),Z=Math.cos(T),N=E-Math.sin(E*6*Math.PI)/(10.5*Math.PI),_=Z*.76+(E*.82+N*.18)*.24,ie=-E*.76+Z*.24,O=m.amplitude*t*g*S*H*W;if(r+=O*_,b>.001){const Y=O*D*ie,q=v/b,ee=y/b;i+=Y*q,l+=Y*ee,s+=O*m.speedMps*q*Z*.55,u+=O*m.speedMps*ee*Z*.55}const ae=g*S*H*W*(.48+.52*Math.max(0,Z));ae*.86>d&&(d=X(ae*.86))}return{dispY:r,dHdx:i,dHdz:l,orbVx:s,orbVz:u,rippleFoam:d}}w(sa,"evalDynamicRippleFieldAtJS");function na(o,e){const a=oo.streamShallowRgb,t=oo.canyonJadeRgb,r=oo.estuaryBrackishRgb,i=oo.pelagicOceanRgb,l=X(o.ocean+o.lake*.42),s=We(.35,3.25,e),u=X(l*.68+s*.48),d=X(o.ocean*.72+We(1.35,4.2,e)*.55),n=a[0]+(t[0]-a[0])*We(0,.55,u),m=a[1]+(t[1]-a[1])*We(0,.55,u),c=a[2]+(t[2]-a[2])*We(0,.55,u),h=We(.25,.85,u),v=n+(r[0]-n)*h,y=m+(r[1]-m)*h,b=c+(r[2]-c)*h,C=X(v+(i[0]-v)*d),R=X(y+(i[1]-y)*d),M=X(b+(i[2]-b)*d),g=Math.round(C*255)<<16|Math.round(R*255)<<8|Math.round(M*255);return{r:Number(C.toFixed(5)),g:Number(R.toFixed(5)),b:Number(M.toFixed(5)),hex:"#"+g.toString(16).padStart(6,"0")}}w(na,"interpolateEstuaryWaterColorRgb");function ma(o,e,a=0,t="ocean"){const r=Number.isFinite(Number(o))?Number(o):0,i=Number.isFinite(Number(e))?Number(e):0,l=Number.isFinite(Number(a))?Number(a):0,s=t&&typeof t=="object"?t:null,u=ia(t,s,i);let d=Ce.river,n=-1;for(const oe of["ocean","lake","river","waterfall_plunge"])u[oe]>n&&(n=u[oe],d=Ce[oe]);const m=Number.isFinite(Number(s?.baseSurfaceY))?Number(s.baseSurfaceY):0;let c=0;if(s&&(Number.isFinite(Number(s.depthM))||Number.isFinite(Number(s.baseSurfaceY))&&Number.isFinite(Number(s.bedY))))c=qo(r,i,d,s);else for(const oe of["ocean","lake","river","waterfall_plunge"]){const re=u[oe];re<=1e-6||(c+=re*qo(r,i,Ce[oe],s))}const h=Number.isFinite(Number(s?.bedY))?Number(s.bedY):m-c,v=I(s?.waveScale??A.uWaveAmplitudeScale.value,0,3,1),y=1-.72*X(Math.max(x.uSnowAccumulation.value,x.uFrostRimIntensity.value))*(1-We(.12,.55,c)),b=.25+.75*We(.06,.52,c),C=v*b*y;let R=0,M=0,g=0,S=0,H=0,W=0,f=0,D=0,T=0,E=0;for(const oe of["ocean","lake","river","waterfall_plunge"]){const re=u[oe];if(re<=1e-6)continue;const K=Ce[oe],te=la(r,i,l,K,C);R+=re*te.dispY,M+=re*te.dHdx,g+=re*te.dHdz,S+=re*te.orbVx,H+=re*te.orbVz,W+=re*te.crestAccum,f+=re*K.subsurfaceRatio,D+=re*K.flowDir[0],T+=re*K.flowDir[1],E+=re*K.currentSpeedMps}let Z=0;const N=s?.plungeCenter?1:u.waterfall_plunge;if(N>1e-4){const oe=s?.plungeCenter||A.uPlungeRippleOrigin.value,re=Number.isFinite(Number(oe?.x))?Number(oe.x):0,K=Number.isFinite(Number(oe?.z))?Number(oe.z):0,te=r-re,ce=i-K,le=Math.hypot(te,ce),ue=Math.exp(-le*.14),fe=le*2.85-l*4.2,ze=Math.sin(fe),Qe=Math.cos(fe),Be=.048*ue*v*N;R+=Be*ze,le>1e-4&&(M+=Be*2.85*Qe*te/le,g+=Be*2.85*Qe*ce/le),Z=X(N*ue*(.45+.55*Math.max(0,ze)))}const _=sa(r,i,l,Math.max(.35,v));R+=_.dispY,M+=_.dHdx,g+=_.dHdz,S+=_.orbVx,H+=_.orbVz;const ie=h+.12,O=Math.max(ie,m+R),ae=Math.max(.12,O-h),Y=I(s?.subsurfaceOffsetM??Math.max(A.uSubsurfaceOffsetM.value,ae*f),.28,.55,.38),q=ae>=.68?Math.min(Y,ae-.12):ae*.48,ee=O-q,j=Math.hypot(-M,1,-g)||1,L={x:Number((-M/j).toFixed(6)),y:Number((1/j).toFixed(6)),z:Number((-g/j).toFixed(6))};let Se=D,Ae=T;const He=Math.hypot(Se,Ae);if(He>1e-6?(Se/=He,Ae/=He):(Se=0,Ae=1),s?.flowDir&&typeof s.flowDir=="object"){const oe=Number(s.flowDir.x??s.flowDir[0]),re=Number(s.flowDir.z??s.flowDir.y??s.flowDir[1]),K=Math.hypot(oe,re);Number.isFinite(K)&&K>1e-6&&(Se=oe/K,Ae=re/K)}const ne=E*I(A.uWaterFlowSpeed.value/1.18,.15,3,1),ye={x:Number((Se*ne+S).toFixed(5)),y:Number((R*.35).toFixed(5)),z:Number((Ae*ne+H).toFixed(5))},Ee=A.uShoreFoamDepthThresholdM.value,Le=ae<Ee?1-We(.08,Ee,ae):0,Ke=X((W-.82)*.65),_e=Number(X(Math.max(Le*.92,Math.max(Ke,Math.max(Z,_.rippleFoam)))).toFixed(5)),Co=O+.065+.135*_e,Fo=Math.max(.12,m-h),Fe=na(u,Fo);return{surfaceY:Number(O.toFixed(5)),bedY:Number(h.toFixed(5)),depthM:Number(ae.toFixed(5)),normal:L,currentVec:ye,foamIntensity:_e,dynamicRippleDispM:Number(_.dispY.toFixed(5)),dynamicRippleFoam:Number(_.rippleFoam.toFixed(5)),subsurfaceY:Number(ee.toFixed(5)),crestFoamY:Number(Co.toFixed(5)),waterTintHex:Fe.hex,waterTintRgb:Fe,domainWeights:{ocean:Number(u.ocean.toFixed(5)),lake:Number(u.lake.toFixed(5)),river:Number(u.river.toFixed(5)),waterfall_plunge:Number(u.waterfall_plunge.toFixed(5))},domain:d.key}}w(ma,"sampleMultiLayerWaterSurfaceAt");const Na=Object.freeze(Object.defineProperty({__proto__:null,DEFAULT_VOXEL_SIZE:Io,ESTUARY_SPECTRAL_PALETTE:oo,GLOBAL_SEASON_SHADER_UNIFORMS:x,GLOBAL_VOXEL_LIGHTING_UNIFORMS:F,GLOBAL_WATER_SHADER_UNIFORMS:A,MAT_EMISSIVE:nt,MAT_MATTE:jt,MAT_METAL:st,MAX_DYNAMIC_WATER_RIPPLES:qe,MicroVoxelVolume:_o,SEASON_IDS:mt,SEASON_INDEX_MAP:Do,WATER_DOMAIN_PROFILES:Ce,buildGreedyVoxelGeometry:xt,buildVoxelMeshGroup:oa,createVoxelEmissiveMaterial:gt,createVoxelPBRMaterial:pt,createWaterfallAndRiverMaterial:ta,getActiveWaterRippleImpulses:bt,getGlobalSeasonShaderSnapshot:Eo,getVoxelLightingAndMaterialParams:mo,getVoxelWaterShaderUniforms:wt,getVoxelWeatherShaderUniforms:No,registerAnimatedShaderMaterial:dt,sampleMultiLayerWaterSurfaceAt:ma,setVoxelLightingAndMaterialParams:ut,syncGlobalSeasonShaderUniforms:Go,unregisterAnimatedShaderMaterial:ht,updateShaderUniforms:Qt,updateVoxelWaterShaderUniforms:Mt,updateVoxelWeatherShaderUniforms:Zt},Symbol.toStringTag,{value:"Module"})),me=Object.freeze({LOW:"LOW",MEDIUM:"MEDIUM",HIGH:"HIGH"}),So=me.MEDIUM,to=Object.freeze(["triplanarMicroRelief","multiLayerWater","voronoiCaustics","waterfallFoamPass","doubleRainbow","localPostBloom"]),ca=Object.freeze({triplanarMicroRelief:1,multiLayerWater:2,voronoiCaustics:4,waterfallFoamPass:8,doubleRainbow:16,localPostBloom:32}),ua=Object.freeze({triplanarMicroRelief:"USE_TRIPLANAR_MICRO_RELIEF",multiLayerWater:"USE_MULTI_LAYER_WATER",voronoiCaustics:"USE_VORONOI_CAUSTICS",waterfallFoamPass:"USE_WATERFALL_FOAM_PASS",doubleRainbow:"USE_DOUBLE_RAINBOW",localPostBloom:"USE_LOCAL_POST_BLOOM"}),fa=Object.freeze(["SHADER_QUALITY_TIER_LOW","SHADER_QUALITY_TIER_MEDIUM","SHADER_QUALITY_TIER_HIGH","SHADER_QUALITY_LEVEL","USE_TRIPLANAR_MICRO_RELIEF","USE_MULTI_LAYER_WATER","USE_VORONOI_CAUSTICS","USE_WATERFALL_FOAM_PASS","USE_DOUBLE_RAINBOW","USE_LOCAL_POST_BLOOM","TERRAIN_SINGLE_LAYER","TERRAIN_BOUNDED_BLENDING","TERRAIN_NEAR_NORMALS","TERRAIN_DISTANT_LOD","TERRAIN_VOXEL_BEVEL","TERRAIN_SUBSURFACE_WRAP","WATER_SIMPLIFIED_STYLIZED","WATER_BOUNDED_SURFACE","WATER_CLAMPED_SPECULAR","WATER_SHORELINE_FOAM","WATER_CAPILLARY_NORMALS","WATER_ANISOTROPIC_GGX","WATER_DYNAMIC_RIPPLES","WATER_MAX_DYNAMIC_RIPPLES","WATER_DEPTH_ABSORPTION","EFFECT_RAINBOW_PRIMARY"]);function wo(o){if(!o||typeof o!="object")return o;Object.freeze(o);for(const e of Object.values(o))e&&typeof e=="object"&&!Object.isFrozen(e)&&wo(e);return o}w(wo,"deepFreeze");const Ct=wo({LOW:{tier:me.LOW,level:0,performanceTier:"low",features:{triplanarMicroRelief:!1,multiLayerWater:!1,voronoiCaustics:!1,waterfallFoamPass:!1,doubleRainbow:!1,localPostBloom:!1},terrain:{mode:"single_layer",maxBlendLayers:1,enableNearFieldNormals:!1,nearNormalStartM:0,nearNormalEndM:0,microReliefStartM:0,microReliefEndM:0,microTextureStrength:0,enableVoxelBevelKerf:!1,enableSeasonalWeatherBlend:!1,enableSubsurfaceWrap:!1,brightStoneDamp:.14},water:{mode:"simplified_stylized",maxLayers:1,enableFourLayerFocalOnly:!1,enableShorelineFoam:!1,enableCapillaryNormals:!1,enableAnisotropicGGX:!1,enableDynamicRipples:!1,maxDynamicRipples:0,causticsFadeStartM:0,causticsFadeEndM:0,causticsMaxDepthM:0,specularClamp:{maxFresnel:.42,fresnelPower:4.2,maxSpecularHdr:.55,maxSunGlint:.48,maxMoonGlint:.34,maxFoamMix:.52,maxFoamLuminance:.78,maxCombinedHdr:.88,grazingBandDampStart:.08,grazingBandDampEnd:.38,bloomSafeCeiling:.9}},effects:{waterfall:{enableFoamPass:!1,enableMistCloud:!1,enableSplashSheath:!1,maxFoamMix:.55,maxFoamLuminance:.78,maxRangeM:55,maxOpacity:.92},rainbow:{enabled:!1,allowPrimaryArc:!1,allowSecondaryArc:!1,maxOpacity:0,secondaryOpacityScale:0,maxRangeM:0,requireSunshowerWeather:!0,minSunElevationDeg:8,maxSunElevationDeg:38,maxCloudCover:.55},bloom:{enabled:!1,lazyComposer:!0,threshold:1.05,strength:0,radius:0,maxStrengthWithTrauma:0,localOnly:!0,exposureClamp:[.82,1.02]},aurora:{enabled:!1,maxOpacity:0,maxRangeM:0}},costProfile:{relativeGpuCost:.34,relativeCpuCost:.42,targetPrograms:4}},MEDIUM:{tier:me.MEDIUM,level:1,performanceTier:"standard",features:{triplanarMicroRelief:!1,multiLayerWater:!1,voronoiCaustics:!1,waterfallFoamPass:!0,doubleRainbow:!1,localPostBloom:!1},terrain:{mode:"bounded_near_normals",maxBlendLayers:2,enableNearFieldNormals:!0,nearNormalStartM:14,nearNormalEndM:28,microReliefStartM:0,microReliefEndM:0,microTextureStrength:.65,enableVoxelBevelKerf:!1,enableSeasonalWeatherBlend:!0,enableSubsurfaceWrap:!1,brightStoneDamp:.18},water:{mode:"bounded_clamped_surface",maxLayers:1,enableFourLayerFocalOnly:!1,enableShorelineFoam:!0,enableCapillaryNormals:!0,enableAnisotropicGGX:!1,enableDynamicRipples:!0,maxDynamicRipples:4,causticsFadeStartM:0,causticsFadeEndM:0,causticsMaxDepthM:0,specularClamp:{maxFresnel:.54,fresnelPower:4.4,maxSpecularHdr:.68,maxSunGlint:.62,maxMoonGlint:.42,maxFoamMix:.64,maxFoamLuminance:.84,maxCombinedHdr:.92,grazingBandDampStart:.06,grazingBandDampEnd:.36,bloomSafeCeiling:.92}},effects:{waterfall:{enableFoamPass:!0,enableMistCloud:!0,enableSplashSheath:!1,maxFoamMix:.68,maxFoamLuminance:.84,maxRangeM:95,maxOpacity:.94},rainbow:{enabled:!0,allowPrimaryArc:!0,allowSecondaryArc:!1,maxOpacity:.2,secondaryOpacityScale:0,maxRangeM:240,requireSunshowerWeather:!0,minSunElevationDeg:6,maxSunElevationDeg:40,maxCloudCover:.6},bloom:{enabled:!1,lazyComposer:!0,threshold:.96,strength:.12,radius:.28,maxStrengthWithTrauma:.18,localOnly:!0,exposureClamp:[.8,1.04]},aurora:{enabled:!0,maxOpacity:.42,maxRangeM:320}},costProfile:{relativeGpuCost:.62,relativeCpuCost:.68,targetPrograms:6}},HIGH:{tier:me.HIGH,level:2,performanceTier:"high",features:{triplanarMicroRelief:!0,multiLayerWater:!0,voronoiCaustics:!0,waterfallFoamPass:!0,doubleRainbow:!0,localPostBloom:!0},terrain:{mode:"conditional_triplanar_micro_relief",maxBlendLayers:4,enableNearFieldNormals:!0,nearNormalStartM:20,nearNormalEndM:44,microReliefStartM:24,microReliefEndM:48,microTextureStrength:.95,enableVoxelBevelKerf:!0,enableSeasonalWeatherBlend:!0,enableSubsurfaceWrap:!0,brightStoneDamp:.16},water:{mode:"multi_layer_voronoi_clamped",maxLayers:4,enableFourLayerFocalOnly:!0,enableShorelineFoam:!0,enableCapillaryNormals:!0,enableAnisotropicGGX:!0,enableDynamicRipples:!0,maxDynamicRipples:8,causticsFadeStartM:12,causticsFadeEndM:34,causticsMaxDepthM:1.85,specularClamp:{maxFresnel:.6,fresnelPower:4.2,maxSpecularHdr:.82,maxSunGlint:.78,maxMoonGlint:.52,maxFoamMix:.72,maxFoamLuminance:.88,maxCombinedHdr:1.05,grazingBandDampStart:.05,grazingBandDampEnd:.34,bloomSafeCeiling:1.05}},effects:{waterfall:{enableFoamPass:!0,enableMistCloud:!0,enableSplashSheath:!0,maxFoamMix:.74,maxFoamLuminance:.88,maxRangeM:145,maxOpacity:.95},rainbow:{enabled:!0,allowPrimaryArc:!0,allowSecondaryArc:!0,maxOpacity:.24,secondaryOpacityScale:.36,maxRangeM:320,requireSunshowerWeather:!0,minSunElevationDeg:5,maxSunElevationDeg:42,maxCloudCover:.65},bloom:{enabled:!0,lazyComposer:!0,threshold:.95,strength:.15,radius:.3,maxStrengthWithTrauma:.24,localOnly:!0,exposureClamp:[.78,1.06]},aurora:{enabled:!0,maxOpacity:.64,maxRangeM:480}},costProfile:{relativeGpuCost:1,relativeCpuCost:1,targetPrograms:10}}}),Ko=wo({triplanarMicroRelief:{gpuWeight:.22,cpuWeight:.04,shaderPass:"terrain"},multiLayerWater:{gpuWeight:.24,cpuWeight:.14,shaderPass:"water"},voronoiCaustics:{gpuWeight:.16,cpuWeight:.02,shaderPass:"water"},waterfallFoamPass:{gpuWeight:.09,cpuWeight:.05,shaderPass:"waterfall"},doubleRainbow:{gpuWeight:.05,cpuWeight:.04,shaderPass:"atmosphere"},localPostBloom:{gpuWeight:.18,cpuWeight:.08,shaderPass:"postprocess"}});function io(o){if(o==null||o==="")return So;if(typeof o=="number")return o<=0?me.LOW:o>=2?me.HIGH:me.MEDIUM;const e=String(o).trim().toUpperCase();return e==="LOW"||e==="L"||e==="0"?me.LOW:e==="HIGH"||e==="H"||e==="ULTRA"||e==="2"?me.HIGH:e==="MEDIUM"||e==="MED"||e==="STANDARD"||e==="BALANCED"||e==="M"||e==="1"?me.MEDIUM:So}w(io,"normalizeShaderQualityTier");function da(o){let e=0;if(!o||typeof o!="object")return e;for(const a of to)o[a]===!0&&(e|=ca[a]);return e}w(da,"computeFeatureMask");function ha(o){return`0x${(Number.isInteger(o)?o&63:0).toString(16).padStart(2,"0")}`}w(ha,"formatFeatureMask");function va(o,e,a=null){const t=io(o),r=Ct[t],i={[`SHADER_QUALITY_TIER_${t}`]:1,SHADER_QUALITY_LEVEL:r.level};for(const l of to)e&&e[l]===!0&&(i[ua[l]]=1);if(a&&typeof a=="object")for(const[l,s]of Object.entries(a))s===!1||s===null||s===void 0||(i[l]=s);return Object.freeze(i)}w(va,"buildStaticShaderDefines");function Qo(o=So,e=null){let a=So,t=null;o&&typeof o=="object"?(a=io(o.tier??o.qualityTier),t=o.features||o.featureOverrides||null):a=io(o);const r=Ct[a],i={};for(const v of to){let y=r.features[v];t&&typeof t[v]=="boolean"&&(y=t[v]),e&&typeof e[v]=="boolean"&&(y=e[v]),i[v]=!!y}const l=da(i),s=ha(l),u=va(a,i),d={...r.terrain,microReliefStartM:i.triplanarMicroRelief?r.terrain.microReliefStartM||24:0,microReliefEndM:i.triplanarMicroRelief?r.terrain.microReliefEndM||48:0,enableTriplanarMicroRelief:i.triplanarMicroRelief},n={...r.water,maxLayers:i.multiLayerWater?4:1,enableFourLayerFocalOnly:i.multiLayerWater,enableVoronoiCaustics:i.voronoiCaustics,causticsFadeStartM:i.voronoiCaustics?r.water.causticsFadeStartM||12:0,causticsFadeEndM:i.voronoiCaustics?r.water.causticsFadeEndM||34:0,causticsMaxDepthM:i.voronoiCaustics?r.water.causticsMaxDepthM||1.85:0,specularClamp:{...r.water.specularClamp}},m={waterfall:{...r.effects.waterfall,enableFoamPass:i.waterfallFoamPass,enableMistCloud:i.waterfallFoamPass&&r.effects.waterfall.enableMistCloud!==!1?!0:i.waterfallFoamPass,enableSplashSheath:i.waterfallFoamPass&&a===me.HIGH},rainbow:{...r.effects.rainbow,enabled:r.effects.rainbow.enabled||i.doubleRainbow,allowPrimaryArc:r.effects.rainbow.allowPrimaryArc||i.doubleRainbow,allowSecondaryArc:i.doubleRainbow,maxOpacity:i.doubleRainbow?Math.max(r.effects.rainbow.maxOpacity,.22):r.effects.rainbow.maxOpacity,secondaryOpacityScale:i.doubleRainbow?r.effects.rainbow.secondaryOpacityScale||.36:0,maxRangeM:r.effects.rainbow.enabled||i.doubleRainbow?r.effects.rainbow.maxRangeM||240:0},bloom:{...r.effects.bloom,enabled:i.localPostBloom,strength:i.localPostBloom?r.effects.bloom.strength||.14:0,radius:i.localPostBloom?r.effects.bloom.radius||.28:0,threshold:r.effects.bloom.threshold||.95},aurora:{...r.effects.aurora}};let c=.28+r.level*.08,h=.38+r.level*.1;for(const v of to)i[v]&&(c+=Ko[v].gpuWeight,h+=Ko[v].cpuWeight);return wo({tier:a,level:r.level,performanceTier:r.performanceTier,features:i,featureMask:l,featureMaskHex:s,defines:u,terrain:d,water:n,effects:m,costProfile:{relativeGpuCost:Number(Math.min(1.5,c).toFixed(4)),relativeCpuCost:Number(Math.min(1.5,h).toFixed(4)),enabledFeatureCount:to.filter(v=>i[v]).length}})}w(Qo,"resolveShaderQualityConfig");const ao=new Set(fa);function ro(o,e){if(!o||!Object.prototype.hasOwnProperty.call(o,e))return!1;const a=o[e];return a!==!1&&a!==void 0&&a!==null}w(ro,"isMacroDefined");function bo(o,e,a){const t=o.trim(),r=/^defined\s*\(\s*([A-Za-z_][A-Za-z0-9_]*)\s*\)$/.exec(t);if(r){const s=r[1];return!a&&!ao.has(s)&&!Object.prototype.hasOwnProperty.call(e,s)?null:ro(e,s)}const i=/^!\s*defined\s*\(\s*([A-Za-z_][A-Za-z0-9_]*)\s*\)$/.exec(t);if(i){const s=i[1];return!a&&!ao.has(s)&&!Object.prototype.hasOwnProperty.call(e,s)?null:!ro(e,s)}const l=/^([A-Za-z_][A-Za-z0-9_]*)\s*(==|!=|>=|<=|>|<)\s*(-?\d+)$/.exec(t);if(l){const[,s,u,d]=l;if(!a&&!ao.has(s)&&!Object.prototype.hasOwnProperty.call(e,s))return null;const n=ro(e,s)?Number(e[s]):0,m=Number(d);if(u==="==")return n===m;if(u==="!=")return n!==m;if(u===">=")return n>=m;if(u==="<=")return n<=m;if(u===">")return n>m;if(u==="<")return n<m}if(t.includes("&&")){const s=t.split("&&");let u=!0;for(const d of s){const n=bo(d,e,a);if(n===null)u=!1;else if(n===!1)return!1}return u?!0:null}if(t.includes("||")){const s=t.split("||");let u=!0;for(const d of s){const n=bo(d,e,a);if(n===null)u=!1;else if(n===!0)return!0}return u?!1:null}return null}w(bo,"evalSimpleIfExpr");function Ea(o,e={},a={}){const t=!!a.resolveAllMacros,r=String(o||"").split(`
`),i=[],l=[],s=w(()=>l.length===0?!0:l[l.length-1].active,"isCurrentlyActive");for(const u of r){const d=u.trim(),n=/^#\s*ifdef\s+([A-Za-z_][A-Za-z0-9_]*)/.exec(d),m=/^#\s*ifndef\s+([A-Za-z_][A-Za-z0-9_]*)/.exec(d),c=!n&&!m?/^#\s*if\s+(.+)$/.exec(d):null,h=/^#\s*elif\s+(.+)$/.exec(d),v=/^#\s*else\b/.exec(d),y=/^#\s*endif\b/.exec(d);if(n||m||c){const b=s();let C=null;if(n){const R=n[1];(t||ao.has(R)||Object.prototype.hasOwnProperty.call(e,R))&&(C=ro(e,R))}else if(m){const R=m[1];(t||ao.has(R)||Object.prototype.hasOwnProperty.call(e,R))&&(C=!ro(e,R))}else c&&(C=bo(c[1],e,t));if(C===null)l.push({managed:!1,parentActive:b,branchTaken:!1,active:b}),b&&i.push(u);else{const R=b&&C;l.push({managed:!0,parentActive:b,branchTaken:C,active:R})}continue}if(h&&l.length>0){const b=l[l.length-1];if(!b.managed)b.parentActive&&i.push(u);else if(b.branchTaken||!b.parentActive)b.active=!1;else{const R=!!bo(h[1],e,t);b.branchTaken=R,b.active=b.parentActive&&R}continue}if(v&&l.length>0){const b=l[l.length-1];b.managed?(b.active=b.parentActive&&!b.branchTaken,b.branchTaken=!0):b.parentActive&&i.push(u);continue}if(y&&l.length>0){const b=l.pop();!b.managed&&b.parentActive&&i.push(u);continue}s()&&i.push(u)}return i.join(`
`)}w(Ea,"preprocessGlslWithDefines");const k=Object.freeze({NEUTRAL:"neutral",HAPPY:"happy",ANGRY:"angry",SURPRISED:"surprised",FOCUSED:"focused",TIRED:"tired",TALKING:"talking",INJURED:"injured"});Object.freeze(Object.values(k));const xa=Object.freeze({neutral:k.NEUTRAL,calm:k.NEUTRAL,happy:k.HAPPY,smile:k.HAPPY,warm_smile:k.HAPPY,joy:k.HAPPY,angry:k.ANGRY,combat_glare:k.ANGRY,glare:k.ANGRY,furious:k.ANGRY,surprised:k.SURPRISED,shocked:k.SURPRISED,focused:k.FOCUSED,determined:k.FOCUSED,suspicious:k.FOCUSED,tired:k.TIRED,blink_soft:k.TIRED,sleepy:k.TIRED,talking:k.TALKING,speaking:k.TALKING,injured:k.INJURED,pain:k.INJURED,wince:k.INJURED}),p=.036,ge=6*p+.004;function V(o){return Object.freeze({raceId:"human",headRatio:1,faceFrontZ:ge,eyeY:5.5*p,eyeSpacingX:2.55*p,eyeWidth:.068,eyeHeight:.046,irisScale:.56,pupilShape:"round",glowingEyes:!1,defaultIrisHex:3359061,scleraHex:16317180,eyelidHex:14000250,browY:7.45*p,browWidth:.082,browThickness:.017,browColorHex:3877406,browArch:0,mouthY:2.55*p,mouthZ:ge+.002,mouthWidth:.082,mouthHeight:.018,lipColorHex:9129026,hasTusks:!1,hasSnout:!1,snoutExtensionZ:0,hasBeard:!1,earEmoteScale:1,maxGazeOffsetX:.014,maxGazeOffsetY:.009,...o})}w(V,"makeProfile");const $e=Object.freeze({human:V({raceId:"human",defaultIrisHex:3359061,eyelidHex:14000250,browColorHex:4140320,lipColorHex:9720390}),elf:V({raceId:"elf",headRatio:.98,eyeY:5.65*p,eyeSpacingX:2.65*p,eyeWidth:.074,eyeHeight:.044,irisScale:.58,defaultIrisHex:1096065,eyelidHex:15454387,browY:7.55*p,browWidth:.088,browThickness:.013,browColorHex:10914094,browArch:.06,mouthWidth:.076,lipColorHex:10377812,earEmoteScale:1.25}),high_elf:V({raceId:"high_elf",headRatio:.98,eyeY:5.65*p,eyeSpacingX:2.65*p,eyeWidth:.074,eyeHeight:.044,irisScale:.58,defaultIrisHex:3718648,eyelidHex:15849920,browY:7.58*p,browWidth:.088,browThickness:.013,browColorHex:12096028,browArch:.08,mouthWidth:.074,earEmoteScale:1.25}),wood_elf:V({raceId:"wood_elf",headRatio:.98,eyeY:5.62*p,eyeSpacingX:2.62*p,eyeWidth:.072,eyeHeight:.044,defaultIrisHex:2278750,eyelidHex:13935475,browY:7.52*p,browThickness:.014,browColorHex:3886358,browArch:.05,earEmoteScale:1.25}),drow:V({raceId:"drow",headRatio:.98,eyeY:5.65*p,eyeSpacingX:2.65*p,eyeWidth:.074,eyeHeight:.043,pupilShape:"glowing_solid",glowingEyes:!0,defaultIrisHex:15680580,scleraHex:3874603,eyelidHex:5393512,browY:7.55*p,browThickness:.013,browColorHex:14410474,browArch:.07,lipColorHex:4537177,earEmoteScale:1.3}),dwarf:V({raceId:"dwarf",headRatio:1.02,eyeY:5.45*p,eyeSpacingX:2.62*p,eyeWidth:.066,eyeHeight:.042,defaultIrisHex:4528643,eyelidHex:13933426,browY:7.35*p,browWidth:.092,browThickness:.024,browColorHex:8138002,browArch:-.04,mouthY:2.72*p,mouthZ:ge+.012,mouthWidth:.078,hasBeard:!0}),mountain_dwarf:V({raceId:"mountain_dwarf",headRatio:1.02,eyeY:5.45*p,eyeSpacingX:2.64*p,eyeWidth:.066,eyeHeight:.042,defaultIrisHex:4528643,eyelidHex:13933426,browY:7.34*p,browWidth:.094,browThickness:.025,browColorHex:7022608,browArch:-.05,mouthY:2.72*p,mouthZ:ge+.012,hasBeard:!0}),hill_dwarf:V({raceId:"hill_dwarf",headRatio:1.02,eyeY:5.46*p,eyeSpacingX:2.6*p,eyeWidth:.068,eyeHeight:.043,defaultIrisHex:11817737,eyelidHex:13011801,browY:7.36*p,browWidth:.09,browThickness:.023,browColorHex:2498847,browArch:-.02,mouthY:2.72*p,mouthZ:ge+.012,hasBeard:!0}),duergar:V({raceId:"duergar",headRatio:1.02,eyeY:5.45*p,eyeSpacingX:2.62*p,eyeWidth:.066,eyeHeight:.041,pupilShape:"glowing_solid",glowingEyes:!0,defaultIrisHex:14870768,scleraHex:4674921,eyelidHex:6583435,browY:7.34*p,browWidth:.094,browThickness:.024,browColorHex:13358561,browArch:-.06,mouthY:2.72*p,mouthZ:ge+.012,lipColorHex:4674921,hasBeard:!0}),tiefling:V({raceId:"tiefling",headRatio:1,eyeY:5.55*p,eyeSpacingX:2.6*p,eyeWidth:.072,eyeHeight:.044,pupilShape:"glowing_solid",glowingEyes:!0,defaultIrisHex:16498468,scleraHex:4528643,eyelidHex:12131356,browY:7.48*p,browWidth:.088,browThickness:.016,browColorHex:1579035,browArch:.09,lipColorHex:8330525,earEmoteScale:1.15}),dragonborn:V({raceId:"dragonborn",headRatio:.97,faceFrontZ:ge+.014,eyeY:5.75*p,eyeSpacingX:2.95*p,eyeWidth:.07,eyeHeight:.042,pupilShape:"slit_vertical",glowingEyes:!0,defaultIrisHex:16436245,scleraHex:4528643,eyelidHex:12131356,browY:7.55*p,browWidth:.092,browThickness:.022,browColorHex:7017492,browArch:-.06,mouthY:2.35*p,mouthZ:ge+.165,mouthWidth:.112,mouthHeight:.022,lipColorHex:4524554,hasSnout:!0,snoutExtensionZ:.165,maxGazeOffsetX:.012,maxGazeOffsetY:.008}),half_orc:V({raceId:"half_orc",headRatio:.96,faceFrontZ:ge+.006,eyeY:5.45*p,eyeSpacingX:2.7*p,eyeWidth:.068,eyeHeight:.041,defaultIrisHex:14251782,scleraHex:16117985,eyelidHex:6060626,browY:7.28*p,browWidth:.096,browThickness:.025,browColorHex:1841431,browArch:-.07,mouthY:2.35*p,mouthZ:ge+.028,mouthWidth:.098,mouthHeight:.021,lipColorHex:3886900,hasTusks:!0}),halfling:V({raceId:"halfling",headRatio:1.08,eyeY:5.4*p,eyeSpacingX:2.45*p,eyeWidth:.074,eyeHeight:.052,irisScale:.62,defaultIrisHex:1409085,eyelidHex:14857359,browY:7.45*p,browWidth:.078,browThickness:.016,browColorHex:7025165,browArch:.04,mouthY:2.55*p,mouthWidth:.076,lipColorHex:10574159,maxGazeOffsetX:.015,maxGazeOffsetY:.011}),gnome:V({raceId:"gnome",headRatio:1.1,eyeY:5.42*p,eyeSpacingX:2.48*p,eyeWidth:.078,eyeHeight:.054,irisScale:.64,defaultIrisHex:165063,eyelidHex:15055001,browY:7.52*p,browWidth:.082,browThickness:.017,browColorHex:11817737,browArch:.07,mouthY:2.52*p,mouthWidth:.076,lipColorHex:10902610,maxGazeOffsetX:.016,maxGazeOffsetY:.011}),half_elf:V({raceId:"half_elf",headRatio:.99,eyeY:5.58*p,eyeSpacingX:2.6*p,eyeWidth:.072,eyeHeight:.046,irisScale:.58,defaultIrisHex:889992,eyelidHex:15122074,browY:7.5*p,browWidth:.085,browThickness:.015,browColorHex:4528643,browArch:.04,mouthWidth:.078,earEmoteScale:1.15}),githyanki:V({raceId:"githyanki",headRatio:.98,eyeY:5.65*p,eyeSpacingX:2.48*p,eyeWidth:.07,eyeHeight:.04,irisScale:.54,defaultIrisHex:16436245,scleraHex:16710083,eyelidHex:10725464,browY:7.46*p,browWidth:.084,browThickness:.014,browColorHex:4528643,browArch:.06,mouthY:2.5*p,mouthWidth:.072,lipColorHex:7041076}),aasimar:V({raceId:"aasimar",headRatio:.99,eyeY:5.56*p,eyeSpacingX:2.56*p,eyeWidth:.072,eyeHeight:.046,pupilShape:"celestial_halo",glowingEyes:!0,defaultIrisHex:16707722,scleraHex:16776171,eyelidHex:16114120,browY:7.5*p,browWidth:.084,browThickness:.015,browColorHex:13936955,browArch:.03,lipColorHex:11035738}),goliath:V({raceId:"goliath",headRatio:.95,eyeY:5.55*p,eyeSpacingX:2.68*p,eyeWidth:.066,eyeHeight:.04,defaultIrisHex:3718648,eyelidHex:9741240,browY:7.36*p,browWidth:.094,browThickness:.023,browColorHex:3359061,browArch:-.05,mouthY:2.48*p,mouthWidth:.088,lipColorHex:6583435}),beastkin_silverwolf_vanguard:V({raceId:"beastkin_silverwolf_vanguard",headRatio:.99,eyeY:5.56*p,eyeSpacingX:2.58*p,eyeWidth:.074,eyeHeight:.045,pupilShape:"slit_vertical",defaultIrisHex:3718648,eyelidHex:15454905,browY:7.48*p,browWidth:.086,browThickness:.016,browColorHex:9148584,browArch:.03,mouthWidth:.08,earEmoteScale:1.5}),beastkin_ambercat_scout:V({raceId:"beastkin_ambercat_scout",headRatio:1.02,eyeY:5.5*p,eyeSpacingX:2.52*p,eyeWidth:.078,eyeHeight:.05,irisScale:.62,pupilShape:"slit_vertical",defaultIrisHex:15381256,eyelidHex:15848890,browY:7.5*p,browWidth:.08,browThickness:.014,browColorHex:10116130,browArch:.06,mouthY:2.52*p,mouthWidth:.072,lipColorHex:10902610,earEmoteScale:1.6,maxGazeOffsetX:.016,maxGazeOffsetY:.01}),half_elf_leyline_scholar:V({raceId:"half_elf_leyline_scholar",headRatio:.99,eyeY:5.6*p,eyeSpacingX:2.6*p,eyeWidth:.074,eyeHeight:.046,irisScale:.6,defaultIrisHex:3003583,eyelidHex:15915716,browY:7.54*p,browWidth:.084,browThickness:.013,browColorHex:9741240,browArch:.05,mouthWidth:.076,earEmoteScale:1.25}),hearth_dwarf_gourmet_smith:V({raceId:"hearth_dwarf_gourmet_smith",headRatio:1.02,eyeY:5.45*p,eyeSpacingX:2.64*p,eyeWidth:.068,eyeHeight:.043,defaultIrisHex:4528643,eyelidHex:13801326,browY:7.36*p,browWidth:.094,browThickness:.024,browColorHex:6041624,browArch:.01,mouthY:2.74*p,mouthZ:ge+.014,mouthWidth:.082,hasBeard:!0}),otherworld_star_traveler:V({raceId:"otherworld_star_traveler",headRatio:1,eyeY:5.54*p,eyeSpacingX:2.54*p,eyeWidth:.072,eyeHeight:.048,irisScale:.6,defaultIrisHex:5209260,eyelidHex:15585464,browY:7.48*p,browWidth:.082,browThickness:.015,browColorHex:2303792,browArch:.02,mouthWidth:.078}),tabaxi:V({raceId:"tabaxi",headRatio:1.01,eyeY:5.52*p,eyeSpacingX:2.54*p,eyeWidth:.078,eyeHeight:.05,pupilShape:"slit_vertical",defaultIrisHex:15381256,eyelidHex:14261074,browColorHex:8145437,mouthZ:ge+.016,earEmoteScale:1.6}),lizardfolk:V({raceId:"lizardfolk",headRatio:.98,faceFrontZ:ge+.012,eyeY:5.7*p,eyeSpacingX:2.88*p,eyeWidth:.068,eyeHeight:.042,pupilShape:"slit_vertical",defaultIrisHex:14251782,scleraHex:16707722,eyelidHex:5078031,browY:7.45*p,browColorHex:3560212,mouthY:2.38*p,mouthZ:ge+.115,mouthWidth:.104,lipColorHex:2900496,hasSnout:!0,snoutExtensionZ:.115}),goblin:V({raceId:"goblin",headRatio:1.06,eyeY:5.5*p,eyeSpacingX:2.6*p,eyeWidth:.076,eyeHeight:.048,pupilShape:"slit_vertical",glowingEyes:!0,defaultIrisHex:16436245,scleraHex:7421714,eyelidHex:6660877,browY:7.36*p,browColorHex:4153874,browArch:-.08,mouthY:2.4*p,mouthWidth:.096,lipColorHex:3032332,earEmoteScale:1.5}),automaton:V({raceId:"automaton",headRatio:1,eyeY:5.55*p,eyeSpacingX:2.58*p,eyeWidth:.068,eyeHeight:.04,pupilShape:"mechanical_aperture",glowingEyes:!0,defaultIrisHex:3718648,scleraHex:1976635,eyelidHex:9741240,browY:7.42*p,browWidth:.084,browThickness:.018,browColorHex:4674921,mouthY:2.5*p,mouthWidth:.086,mouthHeight:.014,lipColorHex:3359061})}),pa=Object.freeze({heartlands_human:"human",cormyr_noble_human:"human",shield_dwarf:"mountain_dwarf",gold_dwarf:"hill_dwarf",asmodeus_tiefling:"tiefling",mephistopheles_tiefling:"tiefling",zariel_tiefling:"tiefling",red_dragonborn:"dragonborn",blue_dragonborn:"dragonborn",silver_dragonborn:"dragonborn",bronze_dragonborn:"dragonborn",orc:"half_orc",hobgoblin:"half_orc",bugbear:"half_orc",gnoll:"dragonborn",lightfoot_halfling:"halfling",strongheart_halfling:"halfling",rock_gnome:"gnome",forest_gnome:"gnome",deep_gnome:"gnome",kobold:"lizardfolk",high_half_elf:"half_elf",wood_half_elf:"half_elf",drow_half_elf:"half_elf",protector_aasimar:"aasimar",frostfang_silverwolf:"beastkin_silverwolf_vanguard",silverwolf_beastkin:"beastkin_silverwolf_vanguard",sunwhisker_ambercat:"beastkin_ambercat_scout",ambercat_beastkin:"beastkin_ambercat_scout",feline:"beastkin_ambercat_scout",aurora_starleaf_half_elf:"half_elf_leyline_scholar",adamant_wok_hearth_dwarf:"hearth_dwarf_gourmet_smith",summoned_star_drifter:"otherworld_star_traveler",goblinoid:"goblin",warforged:"automaton"});function ga(o,e=null){const a=w(t=>{if(typeof t!="string")return null;const r=t.trim().toLowerCase();if(!r)return null;if(Object.prototype.hasOwnProperty.call($e,r))return $e[r];const i=pa[r];return i&&Object.prototype.hasOwnProperty.call($e,i)?$e[i]:null},"tryKey");return a(e)||a(o)||$e.human}w(ga,"resolveRaceFacialProfile");function Sa(o){if(typeof o!="string")return k.NEUTRAL;const e=o.trim().toLowerCase();return xa[e]||k.NEUTRAL}w(Sa,"normalizeExpressionState");const Ao=Object.freeze({[k.NEUTRAL]:Object.freeze({upperLidClose:.04,lowerLidRaise:0,browYOffset:0,browTiltRad:0,irisScaleMul:1,mouthWidthScale:1,mouthHeightScale:1,mouthYOffset:0,mouthCornerLift:0,mouthOpenAmount:0}),[k.HAPPY]:Object.freeze({upperLidClose:.14,lowerLidRaise:.34,browYOffset:.008,browTiltRad:.08,irisScaleMul:1.04,mouthWidthScale:1.24,mouthHeightScale:1.25,mouthYOffset:.005,mouthCornerLift:.18,mouthOpenAmount:.25}),[k.ANGRY]:Object.freeze({upperLidClose:.28,lowerLidRaise:.24,browYOffset:-.011,browTiltRad:-.34,irisScaleMul:.9,mouthWidthScale:1.06,mouthHeightScale:1.3,mouthYOffset:-.004,mouthCornerLift:-.22,mouthOpenAmount:.35}),[k.SURPRISED]:Object.freeze({upperLidClose:-.18,lowerLidRaise:-.1,browYOffset:.018,browTiltRad:.14,irisScaleMul:.86,mouthWidthScale:.72,mouthHeightScale:2.4,mouthYOffset:-.006,mouthCornerLift:0,mouthOpenAmount:.92}),[k.FOCUSED]:Object.freeze({upperLidClose:.22,lowerLidRaise:.2,browYOffset:-.006,browTiltRad:-.16,irisScaleMul:.96,mouthWidthScale:.88,mouthHeightScale:.85,mouthYOffset:0,mouthCornerLift:-.04,mouthOpenAmount:0}),[k.TIRED]:Object.freeze({upperLidClose:.56,lowerLidRaise:.14,browYOffset:-.005,browTiltRad:.16,irisScaleMul:.94,mouthWidthScale:.86,mouthHeightScale:1.1,mouthYOffset:-.003,mouthCornerLift:-.1,mouthOpenAmount:.12}),[k.TALKING]:Object.freeze({upperLidClose:.06,lowerLidRaise:.05,browYOffset:.005,browTiltRad:.05,irisScaleMul:1,mouthWidthScale:.96,mouthHeightScale:1.85,mouthYOffset:-.003,mouthCornerLift:.04,mouthOpenAmount:.65}),[k.INJURED]:Object.freeze({upperLidClose:.72,lowerLidRaise:.42,browYOffset:-.008,browTiltRad:.28,irisScaleMul:.88,mouthWidthScale:1.12,mouthHeightScale:1.65,mouthYOffset:-.005,mouthCornerLift:-.26,mouthOpenAmount:.55})});function ba(o){let e=(Number.isFinite(o)?Math.floor(o):1337)>>>0;return w(function(){e=e+1831565813>>>0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296},"nextRand")}w(ba,"createMulberry32$1");function we(o,e,a){return Number.isFinite(o)?o<e?e:o>a?a:o:e}w(we,"clamp$1");function he(o,e,a){return o+(e-o)*a}w(he,"lerp");const Uo=class Uo{constructor(e={}){this.profile=ga(e.raceId,e.subraceId),this.raceId=this.profile.raceId,this.requestedRaceId=e.raceId||this.raceId,this.lodHideDistanceM=Number.isFinite(e.lodHideDistanceM)&&e.lodHideDistanceM>0?e.lodHideDistanceM:18,this.midLodDistanceM=Number.isFinite(e.midLodDistanceM)&&e.midLodDistanceM>0?e.midLodDistanceM:12,this.nearLodDistanceM=Number.isFinite(e.nearLodDistanceM)&&e.nearLodDistanceM>0?e.nearLodDistanceM:5,this._rng=ba(e.seed??7042),this._registry=at(vo.FACIAL_EXPRESSION),this._disposed=!1,this._expression=k.NEUTRAL,this._targetIntensity=1,this._currentPose={...Ao[k.NEUTRAL]},this._blendRate=Number.isFinite(e.blendRate)&&e.blendRate>0?e.blendRate:12,this._blinkDurationSec=.14,this._blinkTimerSec=this._sampleNextBlinkInterval(),this._blinkElapsedSec=-1,this._blinkAmount=0,this._blinkCount=0,this._clockSec=0,this._gazeX=0,this._gazeY=0,this._targetGazeX=0,this._targetGazeY=0,this._lodTier="NEAR",this._slotVisibility={brow:!0,eyelid:!0,mouth:!0};const a=e.irisHex??this.profile.defaultIrisHex,t=e.scleraHex??this.profile.scleraHex,r=e.skinHex??e.eyelidHex??this.profile.eyelidHex,i=e.hairHex??e.browHex??this.profile.browColorHex,l=e.lipHex??this.profile.lipColorHex;this.root=new Ge,this.root.name=`FacialExpressionLayer_${this.raceId}`,this._buildMeshes({irisHex:a,scleraHex:t,eyelidHex:r,browHex:i,lipHex:l}),Array.isArray(e.expressionSlotMask)&&this.setExpressionSlotMask(e.expressionSlotMask),rt(this.root,vo.FACIAL_EXPRESSION,{metadata:{raceId:this.raceId}}),this.root.dispose=()=>this.dispose(),this._applyPoseToMeshes()}_sampleNextBlinkInterval(){return 2.4+this._rng()*3.2}_makeFlatMat(e,a={}){const t=new Pt({color:e,side:ho,transparent:!!a.transparent,opacity:a.opacity??1,polygonOffset:!0,polygonOffsetFactor:a.polygonOffsetFactor??-2,polygonOffsetUnits:a.polygonOffsetUnits??-2,depthWrite:a.depthWrite??!a.transparent});return this._registry.trackMaterial(t)}_buildMeshes({irisHex:e,scleraHex:a,eyelidHex:t,browHex:r,lipHex:i}){const l=this.profile,s=this._registry.trackGeometry(new tt(1,1));this._materials={sclera:this._makeFlatMat(a,{polygonOffsetFactor:-1,polygonOffsetUnits:-1}),iris:this._makeFlatMat(e,{polygonOffsetFactor:-2,polygonOffsetUnits:-2}),catchlight:this._makeFlatMat(16777215,{polygonOffsetFactor:-3,polygonOffsetUnits:-3}),eyelid:this._makeFlatMat(t,{polygonOffsetFactor:-4,polygonOffsetUnits:-4}),brow:this._makeFlatMat(r,{polygonOffsetFactor:-4,polygonOffsetUnits:-4}),lip:this._makeFlatMat(i,{polygonOffsetFactor:-2,polygonOffsetUnits:-2}),mouthInner:this._makeFlatMat(2757141,{polygonOffsetFactor:-3,polygonOffsetUnits:-3})},this.eyesGroup=new Ge,this.eyesGroup.name="FacialEyes",this.root.add(this.eyesGroup);const u=w((n,m)=>{const c=new Ge;c.name=`Eye_${m}`,c.position.set(n*l.eyeSpacingX,l.eyeY,l.faceFrontZ);const h=new Re(s,this._materials.sclera);h.name=`Sclera_${m}`,h.scale.set(l.eyeWidth,l.eyeHeight,1),c.add(h);const v=l.pupilShape==="slit_vertical"?.52:l.pupilShape==="glowing_solid"?1.15:1,y=l.eyeWidth*l.irisScale*v,b=l.eyeHeight*l.irisScale*(l.pupilShape==="slit_vertical"?1.05:.96),C=new Re(s,this._materials.iris);C.name=`Iris_${m}`,C.position.set(0,0,.0018),C.scale.set(y,b,1),c.add(C);const R=new Re(s,this._materials.catchlight);R.name=`Catchlight_${m}`,R.position.set(y*.22,b*.24,.0028),R.scale.set(l.eyeWidth*.16,l.eyeHeight*.18,1),c.add(R);const M=new Re(s,this._materials.eyelid);M.name=`UpperEyelid_${m}`,M.position.set(0,l.eyeHeight*.5,.0038),M.scale.set(l.eyeWidth*1.08,l.eyeHeight*.08,1),c.add(M);const g=new Re(s,this._materials.eyelid);return g.name=`LowerEyelid_${m}`,g.position.set(0,-l.eyeHeight*.5,.0038),g.scale.set(l.eyeWidth*1.08,l.eyeHeight*.04,1),c.add(g),this.eyesGroup.add(c),{group:c,sclera:h,iris:C,catchlight:R,upperLid:M,lowerLid:g,irisBaseW:y,irisBaseH:b}},"buildEyeSide");this.leftEye=u(-1,"L"),this.rightEye=u(1,"R"),this.browsGroup=new Ge,this.browsGroup.name="FacialBrows",this.root.add(this.browsGroup);const d=w((n,m)=>{const c=new Re(s,this._materials.brow);return c.name=`Brow_${m}`,c.position.set(n*l.eyeSpacingX,l.browY,l.faceFrontZ+.0045),c.scale.set(l.browWidth,l.browThickness,1),c.rotation.z=n*l.browArch,this.browsGroup.add(c),c},"buildBrowSide");this.leftBrow=d(-1,"L"),this.rightBrow=d(1,"R"),this.mouthGroup=new Ge,this.mouthGroup.name="FacialMouth",this.mouthGroup.position.set(0,l.mouthY,l.mouthZ),this.root.add(this.mouthGroup),this.mouthMesh=new Re(s,this._materials.lip),this.mouthMesh.name="MouthLips",this.mouthMesh.scale.set(l.mouthWidth,l.mouthHeight,1),this.mouthGroup.add(this.mouthMesh),this.mouthInnerMesh=new Re(s,this._materials.mouthInner),this.mouthInnerMesh.name="MouthInner",this.mouthInnerMesh.position.set(0,0,.0014),this.mouthInnerMesh.scale.set(l.mouthWidth*.72,l.mouthHeight*.45,1),this.mouthInnerMesh.visible=!1,this.mouthGroup.add(this.mouthInnerMesh)}setExpression(e,a=1,t={}){if(this._disposed)return this;if(this._expression=Sa(e),this._targetIntensity=we(Number.isFinite(a)?a:1,0,1),t.immediate===!0){const r=this._computeTargetPose();Object.assign(this._currentPose,r),this._applyPoseToMeshes()}return this}setGazeTarget(e,a=0){if(this._disposed)return this;if(e&&typeof e=="object"){const t=Number.isFinite(e.x)?e.x:0,r=Number.isFinite(e.y)?e.y:0,i=Number.isFinite(e.z)?Math.max(Math.abs(e.z),.25):1;this._targetGazeX=we(t/i,-1,1),this._targetGazeY=we(r/i,-1,1)}else this._targetGazeX=we(Number.isFinite(e)?e:0,-1,1),this._targetGazeY=we(Number.isFinite(a)?a:0,-1,1);return this}setExpressionSlotMask(e){if(this._disposed)return this;if(!Array.isArray(e))this._slotVisibility.brow=!0,this._slotVisibility.eyelid=!0,this._slotVisibility.mouth=!0;else{const a=new Set(e.map(t=>String(t).toLowerCase()));this._slotVisibility.brow=a.has("brow"),this._slotVisibility.eyelid=a.has("eyelid"),this._slotVisibility.mouth=a.has("mouth")}return this.browsGroup.visible=this._slotVisibility.brow,this.eyesGroup.visible=this._slotVisibility.eyelid,this.mouthGroup.visible=this._slotVisibility.mouth,this}triggerBlink(){return this._disposed?this:(this._blinkElapsedSec=0,this._blinkTimerSec=this._sampleNextBlinkInterval(),this)}attachToHead(e,a=null){return this._disposed||!e||typeof e.add!="function"?this:(e.add(this.root),a&&typeof a=="object"&&this.root.position.set(Number.isFinite(a.x)?a.x:0,Number.isFinite(a.y)?a.y:0,Number.isFinite(a.z)?a.z:0),this)}_computeTargetPose(){const e=Ao[k.NEUTRAL],a=Ao[this._expression]||e,t=this._targetIntensity;return{upperLidClose:he(e.upperLidClose,a.upperLidClose,t),lowerLidRaise:he(e.lowerLidRaise,a.lowerLidRaise,t),browYOffset:he(e.browYOffset,a.browYOffset,t),browTiltRad:he(e.browTiltRad,a.browTiltRad,t),irisScaleMul:he(e.irisScaleMul,a.irisScaleMul,t),mouthWidthScale:he(e.mouthWidthScale,a.mouthWidthScale,t),mouthHeightScale:he(e.mouthHeightScale,a.mouthHeightScale,t),mouthYOffset:he(e.mouthYOffset,a.mouthYOffset,t),mouthCornerLift:he(e.mouthCornerLift,a.mouthCornerLift,t),mouthOpenAmount:he(e.mouthOpenAmount,a.mouthOpenAmount,t)}}update(e=1/60,a={}){if(this._disposed)return this;const t=Number.isFinite(e)?we(e,0,.1):1/60;this._clockSec+=t;let r=null;if(Number.isFinite(a.cameraDistanceM))r=Math.max(0,a.cameraDistanceM);else if(a.cameraPos&&typeof a.cameraPos=="object"){const s=new ve;this.root.getWorldPosition(s);const u=(a.cameraPos.x??0)-s.x,d=(a.cameraPos.y??0)-s.y,n=(a.cameraPos.z??0)-s.z;r=Math.hypot(u,d,n)}if(r!==null){if(r>this.lodHideDistanceM)return this._lodTier="HIDDEN",this.root.visible=!1,this;this.root.visible=!0,r<=this.nearLodDistanceM?this._lodTier="NEAR":r<=this.midLodDistanceM?this._lodTier="MID":this._lodTier="FAR"}else this.root.visible=!0,this._lodTier="NEAR";const i=1-Math.exp(-this._blendRate*t),l=this._computeTargetPose();for(const s of Object.keys(this._currentPose))this._currentPose[s]=he(this._currentPose[s],l[s],i);if(this._lodTier==="NEAR"){const s=1-Math.exp(-14*t);this._gazeX=he(this._gazeX,this._targetGazeX,s),this._gazeY=he(this._gazeY,this._targetGazeY,s)}else this._gazeX=he(this._gazeX,0,i),this._gazeY=he(this._gazeY,0,i);if(this._lodTier!=="FAR")if(this._blinkElapsedSec>=0)if(this._blinkElapsedSec+=t,this._blinkElapsedSec>=this._blinkDurationSec)this._blinkElapsedSec=-1,this._blinkAmount=0,this._blinkCount+=1;else{const s=this._blinkElapsedSec/this._blinkDurationSec;this._blinkAmount=s<.42?s/.42:Math.max(0,1-(s-.42)/.58)}else this._blinkTimerSec-=t,this._blinkTimerSec<=0&&(this._blinkElapsedSec=0,this._blinkTimerSec=this._sampleNextBlinkInterval());else this._blinkAmount=0;return this._applyPoseToMeshes(),this}_applyPoseToMeshes(){const e=this.profile,a=this._currentPose,t=we(Math.max(a.upperLidClose,this._blinkAmount),0,1),r=we(a.lowerLidRaise,0,.55),i=we(this._gazeX,-1,1)*e.maxGazeOffsetX,l=we(this._gazeY,-1,1)*e.maxGazeOffsetY,s=w(h=>{const v=we(a.irisScaleMul,.7,1.25);h.iris.scale.set(h.irisBaseW*v,h.irisBaseH*v,1),h.iris.position.set(i,l,.0018);const y=t<.88;h.iris.visible=y,h.catchlight.visible=y&&this._lodTier==="NEAR",h.catchlight.position.set(i+h.irisBaseW*.22,l+h.irisBaseH*.24,.0028);const b=Math.max(.002,e.eyeHeight*(.08+t*.96));h.upperLid.scale.set(e.eyeWidth*1.08,b,1),h.upperLid.position.set(0,e.eyeHeight*.5-b*.5,.0038);const C=Math.max(.0015,e.eyeHeight*(.04+r*.55));h.lowerLid.scale.set(e.eyeWidth*1.08,C,1),h.lowerLid.position.set(0,-e.eyeHeight*.5+C*.5,.0038)},"updateEye");s(this.leftEye),s(this.rightEye);const u=e.browY+a.browYOffset;this.leftBrow.position.set(-e.eyeSpacingX,u,e.faceFrontZ+.0045),this.rightBrow.position.set(e.eyeSpacingX,u,e.faceFrontZ+.0045),this.leftBrow.rotation.z=-e.browArch+a.browTiltRad,this.rightBrow.rotation.z=e.browArch-a.browTiltRad;let d=1;this._expression===k.TALKING&&this._targetIntensity>.05&&(d=.45+.95*(.5+.5*Math.sin(this._clockSec*14.5)*Math.cos(this._clockSec*5.7)));const n=Math.max(.02,e.mouthWidth*a.mouthWidthScale),m=Math.max(.008,e.mouthHeight*a.mouthHeightScale*d);this.mouthGroup.position.set(0,e.mouthY+a.mouthYOffset,e.mouthZ),this.mouthMesh.scale.set(n,m,1),this.mouthMesh.rotation.z=this._expression===k.INJURED?-.1*this._targetIntensity:0;const c=we(a.mouthOpenAmount*d,0,1);this.mouthInnerMesh.visible=c>.18,this.mouthInnerMesh.visible&&this.mouthInnerMesh.scale.set(n*.72,Math.max(.006,m*.58*c),1)}getState(){return{raceId:this.raceId,expression:this._expression,intensity:this._targetIntensity,blinkAmount:this._blinkAmount,blinkCount:this._blinkCount,gaze:{x:this._gazeX,y:this._gazeY},lodTier:this._lodTier,visible:this.root.visible,slotVisibility:{...this._slotVisibility},disposed:this._disposed}}dispose(){this._disposed||(this._disposed=!0,this.root.parent&&this.root.parent.remove(this.root),this._registry.dispose(),this.root.userData?.hybridDisposal&&(this.root.userData.hybridDisposal.disposed=!0))}};w(Uo,"FacialExpressionRig");let Bo=Uo;function _a(o={}){return new Bo(o)}w(_a,"createFacialExpressionRig");const U=Object.freeze({NONE:"none",RAIN:"rain",SNOW:"snow",EMBER_ASH:"ember_ash",POLLEN:"pollen",AUTUMN_LEAVES:"autumn_leaves"});Object.freeze(Object.values(U));const ya=Object.freeze({none:U.NONE,clear:U.NONE,rain:U.RAIN,storm:U.RAIN,downpour:U.RAIN,snow:U.SNOW,blizzard:U.SNOW,ember_ash:U.EMBER_ASH,ash:U.EMBER_ASH,ember:U.EMBER_ASH,volcanic_ash_rain:U.EMBER_ASH,pollen:U.POLLEN,spores:U.POLLEN,autumn_leaves:U.AUTUMN_LEAVES,leaves:U.AUTUMN_LEAVES}),Jo=Object.freeze({[U.NONE]:Object.freeze({code:0,colorA:16777215,colorB:16777215,fallSpeed:0,driftAmp:0,quadWidth:.01,quadHeight:.01,opacity:0,buoyant:!1}),[U.RAIN]:Object.freeze({code:1,colorA:12769515,colorB:10205396,fallSpeed:15.5,driftAmp:.35,quadWidth:.022,quadHeight:.56,opacity:.58,buoyant:!1}),[U.SNOW]:Object.freeze({code:2,colorA:16054524,colorB:14411762,fallSpeed:2.1,driftAmp:1.45,quadWidth:.095,quadHeight:.095,opacity:.82,buoyant:!1}),[U.EMBER_ASH]:Object.freeze({code:3,colorA:16743214,colorB:6050640,fallSpeed:-1.35,driftAmp:1.65,quadWidth:.075,quadHeight:.075,opacity:.86,buoyant:!0}),[U.POLLEN]:Object.freeze({code:4,colorA:16246684,colorB:14086326,fallSpeed:-.25,driftAmp:1.85,quadWidth:.068,quadHeight:.068,opacity:.68,buoyant:!0}),[U.AUTUMN_LEAVES]:Object.freeze({code:5,colorA:13193768,colorB:14261030,fallSpeed:2.6,driftAmp:2.15,quadWidth:.145,quadHeight:.095,opacity:.9,buoyant:!1})}),eo=Object.freeze({morningstar_valley:Object.freeze({groundMistColor:14279660,groundMistDensity:.014,groundMistBaseY:1.5,groundMistFalloff:.16,valleyBandColor:11913952,valleyBandDensity:.0085,valleyBandCenterY:12,valleyBandHalfHeight:7.5,horizonScatterColor:9023186,horizonScatterDensity:.0032,horizonStartM:42,horizonEndM:280,sunScatterColor:16770229,sunScatterPower:6}),copperanvil_forge:Object.freeze({groundMistColor:5984845,groundMistDensity:.018,groundMistBaseY:0,groundMistFalloff:.12,valleyBandColor:7561816,valleyBandDensity:.011,valleyBandCenterY:14,valleyBandHalfHeight:9,horizonScatterColor:7041144,horizonScatterDensity:.004,horizonStartM:36,horizonEndM:240,sunScatterColor:16757611,sunScatterPower:5}),emeraldbough_glade:Object.freeze({groundMistColor:13164760,groundMistDensity:.017,groundMistBaseY:2,groundMistFalloff:.18,valleyBandColor:10470077,valleyBandDensity:.0095,valleyBandCenterY:10.5,valleyBandHalfHeight:6.5,horizonScatterColor:8169392,horizonScatterDensity:.0035,horizonStartM:38,horizonEndM:260,sunScatterColor:16248514,sunScatterPower:6.5}),ironthorn_frostpass:Object.freeze({groundMistColor:13096678,groundMistDensity:.02,groundMistBaseY:3,groundMistFalloff:.14,valleyBandColor:10203849,valleyBandDensity:.012,valleyBandCenterY:16,valleyBandHalfHeight:8.5,horizonScatterColor:8098733,horizonScatterDensity:.0044,horizonStartM:32,horizonEndM:220,sunScatterColor:14478327,sunScatterPower:7}),subterranean_mist:Object.freeze({groundMistColor:1913144,groundMistDensity:.024,groundMistBaseY:-2,groundMistFalloff:.2,valleyBandColor:1583154,valleyBandDensity:.014,valleyBandCenterY:6,valleyBandHalfHeight:5,horizonScatterColor:1319209,horizonScatterDensity:.0062,horizonStartM:20,horizonEndM:120,sunScatterColor:4943994,sunScatterPower:4})}),za=`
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
`;function se(o,e,a){return Number.isFinite(o)?o<e?e:o>a?a:o:e}w(se,"clamp");function Ma(o){let e=(Number.isFinite(o)?Math.floor(o):9001)>>>0;return w(function(){e=e+1831565813>>>0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296},"nextRand")}w(Ma,"createMulberry32");function wa(o,e=.45,a=.78,t=.43){const r=o&&Number.isFinite(o.x)?o.x:e,i=o&&Number.isFinite(o.y)?o.y:a,l=o&&Number.isFinite(o.z)?o.z:t,s=Math.hypot(r,i,l);return s<1e-6?[e,a,t]:[r/s,i/s,l/s]}w(wa,"safeNormalizedVec3");function $o(o){if(typeof o!="string")return U.NONE;const e=o.trim().toLowerCase();return ya[e]||U.NONE}w($o,"normalizeWeatherParticleMode");function Ca(o,e,a){const t=o?.x??0,r=o?.y??2,i=o?.z??0,l=e?.x??0,s=e?.y??0,u=e?.z??0,d=l-t,n=s-r,m=u-i,c=Math.hypot(d,n,m);if(!a||a.uFogEnabled?.value<.5||c<1e-5)return{groundFog:0,valleyFog:0,horizonFog:0,combinedFactor:0};const h=.5*(r+s),v=Math.max(0,h-(a.uGroundMistBaseY?.value??1.5)),y=(a.uGroundMistDensity?.value??.014)*Math.exp(-(a.uGroundMistFalloff?.value??.16)*v),b=se(1-Math.exp(-y*c),0,.88),C=(h-(a.uValleyBandCenterY?.value??12))/Math.max(.5,a.uValleyBandHalfHeight?.value??7.5),R=(a.uValleyBandDensity?.value??.0085)*Math.exp(-C*C),M=se(1-Math.exp(-R*c),0,.82),g=a.uHorizonStartM?.value??42,S=Math.max(g+1,a.uHorizonEndM?.value??280),H=se((c-g)/(S-g),0,1),W=H*H*(3-2*H),f=se(W*(1-Math.exp(-(a.uHorizonScatterDensity?.value??.0032)*c*1.45)),0,.96),D=(1-b)*(1-M)*(1-f),T=se(1-D,0,1);return{groundFog:b,valleyFog:M,horizonFog:f,combinedFactor:T}}w(Ca,"evaluateAnalyticHeightFog");const Fa=`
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
`,Ra=`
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
`,Wa=`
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
`,Aa=`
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
`;function Ha(o){return o===me.LOW?160:o===me.HIGH?900:420}w(Ha,"getTierInstanceCount");function Ho(o){return o===me.LOW?0:o===me.HIGH?6:3}w(Ho,"getTierSunShaftCount");const Yo=class Yo{constructor(e={}){this.tier=io(e.tier??e.qualityTier??me.MEDIUM),this.resolvedQuality=Qo(this.tier),this.weatherMode=$o(e.weatherMode??U.NONE),this.weatherIntensity=se(e.weatherIntensity??1,0,1),this.regionPreset=e.regionPreset&&eo[e.regionPreset]?e.regionPreset:"morningstar_valley",this._rng=Ma(e.seed??4207),this._registry=at(vo.ATMOSPHERE_FOG),this._disposed=!1,this._elapsedSec=0,this._maxInstances=900,this._maxSunShafts=6;const a=eo[this.regionPreset],[t,r,i]=wa(e.sunDir,.45,.72,.52);this.uniforms={uGroundMistColor:{value:new G(a.groundMistColor)},uGroundMistDensity:{value:a.groundMistDensity},uGroundMistBaseY:{value:a.groundMistBaseY},uGroundMistFalloff:{value:a.groundMistFalloff},uValleyBandColor:{value:new G(a.valleyBandColor)},uValleyBandDensity:{value:a.valleyBandDensity},uValleyBandCenterY:{value:a.valleyBandCenterY},uValleyBandHalfHeight:{value:a.valleyBandHalfHeight},uHorizonScatterColor:{value:new G(a.horizonScatterColor)},uHorizonScatterDensity:{value:a.horizonScatterDensity},uHorizonStartM:{value:a.horizonStartM},uHorizonEndM:{value:a.horizonEndM},uSunScatterColor:{value:new G(a.sunScatterColor)},uSunScatterPower:{value:a.sunScatterPower},uSunDir:{value:new ve(t,r,i)},uWindVec:{value:new ve(.4,0,.25)},uTime:{value:0},uFogEnabled:{value:e.fogEnabled===!1?0:1},uQualityLevel:{value:this.resolvedQuality.level}},this.root=new Ge,this.root.name="RouteC_HeightFogAndAtmosphere",this._buildSunShaftRig(),this._buildWeatherField(),this.setQualityTier(this.tier),this.setWeatherMode(this.weatherMode,this.weatherIntensity),rt(this.root,vo.ATMOSPHERE_FOG,{metadata:{tier:this.tier,regionPreset:this.regionPreset,weatherMode:this.weatherMode}}),this.root.dispose=()=>this.dispose(),e.parentScene&&typeof e.parentScene.add=="function"&&e.parentScene.add(this.root)}_buildSunShaftRig(){this.sunShaftGroup=new Ge,this.sunShaftGroup.name="SunShaftRig",this._frameState={time:0,shaftOpacity:0,activeWeatherInstances:0},this._shaftUniforms={uShaftColor:{value:new G(16771261)},uShaftOpacity:{value:.16},uTime:{value:0}};const e=this._registry.trackGeometry(new It(3.2,22,10,1,!0)),a=this._registry.trackMaterial(new fo({name:"RouteC_SunShaftMaterial",uniforms:this._shaftUniforms,vertexShader:Fa,fragmentShader:Ra,transparent:!0,depthWrite:!1,blending:Gt,side:ho}));this.sunShaftMaterial=a,this.sunShaftMeshes=[];for(let t=0;t<this._maxSunShafts;t+=1){const r=new Re(e,a);r.name=`SunShaft_${t}`;const i=t/this._maxSunShafts*Math.PI*2,l=12+t%3*7.5;r.position.set(Math.cos(i)*l,12,Math.sin(i)*l),r.userData.baseOffset={x:Math.cos(i)*l,y:12,z:Math.sin(i)*l},this.sunShaftGroup.add(r),this.sunShaftMeshes.push(r)}this.root.add(this.sunShaftGroup)}_buildWeatherField(){const e=this._registry.trackGeometry(new tt(1,1)),a=new Float32Array(this._maxInstances*4);for(let l=0;l<this._maxInstances;l+=1)a[l*4]=this._rng(),a[l*4+1]=this._rng(),a[l*4+2]=this._rng(),a[l*4+3]=this._rng();e.setAttribute("aParticleSeed",new Lt(a,4));const t=Jo[this.weatherMode];this._weatherUniforms={uTime:{value:0},uFocusPos:{value:new ve(0,2,0)},uVolumeExtent:{value:new ve(34,22,34)},uWindVec:{value:new ve(.4,0,.25)},uFallSpeed:{value:t.fallSpeed},uDriftAmp:{value:t.driftAmp},uQuadWidth:{value:t.quadWidth},uQuadHeight:{value:t.quadHeight},uWeatherModeCode:{value:t.code},uParticleColorA:{value:new G(t.colorA)},uParticleColorB:{value:new G(t.colorB)},uParticleOpacity:{value:t.opacity},uWeatherIntensity:{value:this.weatherIntensity}};const r=this._registry.trackMaterial(new fo({name:"RouteC_GPUWeatherField",uniforms:this._weatherUniforms,vertexShader:Wa,fragmentShader:Aa,transparent:!0,depthWrite:!1,side:ho}));this.weatherMaterial=r,this.weatherFieldMesh=new Ot(e,r,this._maxInstances),this.weatherFieldMesh.name="GPUWeatherParticleField",this.weatherFieldMesh.frustumCulled=!1;const i=new ot;for(let l=0;l<this._maxInstances;l+=1)this.weatherFieldMesh.setMatrixAt(l,i);this.weatherFieldMesh.instanceMatrix.needsUpdate=!0,this.root.add(this.weatherFieldMesh)}setQualityTier(e){if(this._disposed)return this;this.tier=io(e),this.resolvedQuality=Qo(this.tier),this.uniforms.uQualityLevel.value=this.resolvedQuality.level;const a=Ho(this.tier);this.sunShaftGroup.visible=a>0;for(let r=0;r<this.sunShaftMeshes.length;r+=1)this.sunShaftMeshes[r].visible=r<a;const t=Ha(this.tier);return this.weatherFieldMesh.count=t,this.root.userData?.renderDomainMeta&&(this.root.userData.renderDomainMeta.tier=this.tier),this}setWeatherMode(e,a=1){if(this._disposed)return this;this.weatherMode=$o(e),this.weatherIntensity=se(Number.isFinite(a)?a:1,0,1);const t=Jo[this.weatherMode];return this._weatherUniforms.uWeatherModeCode.value=t.code,this._weatherUniforms.uFallSpeed.value=t.fallSpeed,this._weatherUniforms.uDriftAmp.value=t.driftAmp,this._weatherUniforms.uQuadWidth.value=t.quadWidth,this._weatherUniforms.uQuadHeight.value=t.quadHeight,this._weatherUniforms.uParticleColorA.value.setHex(t.colorA),this._weatherUniforms.uParticleColorB.value.setHex(t.colorB),this._weatherUniforms.uParticleOpacity.value=t.opacity,this._weatherUniforms.uWeatherIntensity.value=this.weatherIntensity,this.weatherFieldMesh.visible=this.weatherMode!==U.NONE&&this.weatherIntensity>.01,this}setRegionFogPreset(e){if(this._disposed)return this;const a=e&&eo[e]?e:"morningstar_valley";this.regionPreset=a;const t=eo[a];return this.uniforms.uGroundMistColor.value.setHex(t.groundMistColor),this.uniforms.uGroundMistDensity.value=t.groundMistDensity,this.uniforms.uGroundMistBaseY.value=t.groundMistBaseY,this.uniforms.uGroundMistFalloff.value=t.groundMistFalloff,this.uniforms.uValleyBandColor.value.setHex(t.valleyBandColor),this.uniforms.uValleyBandDensity.value=t.valleyBandDensity,this.uniforms.uValleyBandCenterY.value=t.valleyBandCenterY,this.uniforms.uValleyBandHalfHeight.value=t.valleyBandHalfHeight,this.uniforms.uHorizonScatterColor.value.setHex(t.horizonScatterColor),this.uniforms.uHorizonScatterDensity.value=t.horizonScatterDensity,this.uniforms.uHorizonStartM.value=t.horizonStartM,this.uniforms.uHorizonEndM.value=t.horizonEndM,this.uniforms.uSunScatterColor.value.setHex(t.sunScatterColor),this.uniforms.uSunScatterPower.value=t.sunScatterPower,this}getFogUniforms(){return this.uniforms}evaluateHeightFogFactor(e,a){return Ca(e,a,this.uniforms)}update(e=0,a=void 0,t={}){if(this._disposed)return null;const r=Number.isFinite(e)&&e>=0?Math.min(e,.25):0;if(this._elapsedSec=Number.isFinite(a)?a:this._elapsedSec+r,this.uniforms.uTime.value=this._elapsedSec,this._shaftUniforms.uTime.value=this._elapsedSec,this._weatherUniforms.uTime.value=this._elapsedSec,t.focusPos&&typeof t.focusPos=="object"){const m=Number.isFinite(t.focusPos.x)?t.focusPos.x:0,c=Number.isFinite(t.focusPos.y)?t.focusPos.y:2,h=Number.isFinite(t.focusPos.z)?t.focusPos.z:0;this._weatherUniforms.uFocusPos.value.set(m,c,h),this.sunShaftGroup.position.set(m,c,h)}if(t.windVec&&typeof t.windVec=="object"){const m=se(Number.isFinite(t.windVec.x)?t.windVec.x:0,-30,30),c=se(Number.isFinite(t.windVec.y)?t.windVec.y:0,-15,15),h=se(Number.isFinite(t.windVec.z)?t.windVec.z:0,-30,30);this.uniforms.uWindVec.value.set(m,c,h),this._weatherUniforms.uWindVec.value.set(m,c,h)}if(t.sunDir&&typeof t.sunDir=="object"){const m=this.uniforms.uSunDir.value.copy(t.sunDir);(!(m.lengthSq()>1e-12)||!Number.isFinite(m.lengthSq()))&&m.set(.45,.72,.52),m.normalize()}if(t.sunColor!==void 0&&this._shaftUniforms.uShaftColor.value.set(t.sunColor),Number.isFinite(t.weatherIntensity)&&(this.weatherIntensity=se(t.weatherIntensity,0,1),this._weatherUniforms.uWeatherIntensity.value=this.weatherIntensity,this.weatherFieldMesh.visible=this.weatherMode!==U.NONE&&this.weatherIntensity>.01),Number.isFinite(t.fogDensityScale)){const m=se(t.fogDensityScale,0,3),c=eo[this.regionPreset];this.uniforms.uGroundMistDensity.value=c.groundMistDensity*m,this.uniforms.uValleyBandDensity.value=c.valleyBandDensity*m,this.uniforms.uHorizonScatterDensity.value=c.horizonScatterDensity*m}const i=this.uniforms.uSunDir.value,l=se(Number.isFinite(t.cloudCover)?t.cloudCover:.25,0,1),s=se((i.y-.06)/.42,0,1),u=Ho(this.tier),d=u>0?se(s*(1-l*.75)*.22,0,.24):0;if(this._shaftUniforms.uShaftOpacity.value=d,this.sunShaftGroup.visible=u>0&&d>.005,this.sunShaftGroup.visible){const m=se(-i.z*.65,-.75,.75),c=se(i.x*.65,-.75,.75);for(let h=0;h<u;h+=1)this.sunShaftMeshes[h].rotation.set(m,0,c)}const n=this._frameState;return n.time=this._elapsedSec,n.shaftOpacity=d,n.activeWeatherInstances=this.weatherFieldMesh.visible?this.weatherFieldMesh.count:0,n}getState(){return{tier:this.tier,weatherMode:this.weatherMode,weatherIntensity:this.weatherIntensity,regionPreset:this.regionPreset,activeWeatherInstances:this.weatherFieldMesh.visible?this.weatherFieldMesh.count:0,activeSunShafts:this.sunShaftGroup.visible?Ho(this.tier):0,disposed:this._disposed}}dispose(){this._disposed||(this._disposed=!0,this.root.parent&&this.root.parent.remove(this.root),this._registry.dispose(),this.root.userData?.hybridDisposal&&(this.root.userData.hybridDisposal.disposed=!0))}};w(Yo,"HeightFogAtmosphereController");let et=Yo;k.NEUTRAL,k.HAPPY,k.ANGRY,k.SURPRISED,k.FOCUSED,k.TIRED,k.TALKING,k.INJURED;k.NEUTRAL+"",k.HAPPY+"",k.ANGRY+"",k.SURPRISED+"",k.FOCUSED+"",k.TIRED+"",k.TALKING+"",k.INJURED+"";Ze.CAPE,Ze.CAPE,Ze.SKIRT,Ze.SKIRT,Ze.SCARF,Ze.HAIR;export{Io as D,x as G,za as H,_o as M,eo as R,me as S,Na as V,Xo as W,et as a,va as b,pt as c,gt as d,xt as e,lt as f,jt as g,st as h,nt as i,oa as j,dt as k,ta as l,ga as m,io as n,_a as o,Ea as p,F as q,Qo as r,ut as s,ma as t,mt as u,Do as v,Eo as w,Go as x};
