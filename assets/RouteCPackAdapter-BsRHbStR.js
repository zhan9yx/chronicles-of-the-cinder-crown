var Yo=Object.defineProperty;var C=(t,e)=>Yo(t,"name",{value:e,configurable:!0});import{V as Se,q as uo,k as B,r as xt,s as Et,e as fo,U as Xo,t as Zo,u as gt,v as jo,B as ho,p as ke,d as Ye,M as We,i as mt,g as qo,l as vo,w as $o,x as Ko,I as Qo,y as Jo}from"./vendor-three-VVdPHrOk.js";import{e as ea,f as eo}from"./validators-Dc6no0b3.js";const Vt=new WeakMap,to=new Float32Array(16),po=new WeakMap;function xo(t){const{position:e,normal:a,color:o}=t.attributes,r=[];for(let i=0;i+3<e.count&&r.length<96;i+=4){if(o&&(o.getX(i)<o.getZ(i)*1.3||o.getX(i)<o.getY(i))||a?.getY(i)>.9)continue;const s=(e.getX(i)+e.getX(i+1)+e.getX(i+2)+e.getX(i+3))*.25+(a?.getX(i)||0)*.45,n=(e.getY(i)+e.getY(i+1)+e.getY(i+2)+e.getY(i+3))*.25,l=(e.getZ(i)+e.getZ(i+1)+e.getZ(i+2)+e.getZ(i+3))*.25+(a?.getZ(i)||0)*.45;let f=!1;for(let m=0;m<r.length;m+=3)if((r[m]-s)**2+(r[m+1]-n)**2+(r[m+2]-l)**2<3.24){f=!0;break}f||r.push(s,n,l)}return po.set(t,r),r}C(xo,"bakeLampAnchors");const jt=class jt{constructor(e){this.packed=new Float32Array(16),this.positions=new Float32Array(12),this.previous=new Float32Array(16),this.scores=new Float64Array(4).fill(1/0),this.focus=new Se,this.forward=new Se,this.point=new Se,this.matrix=new uo,this.gain=0,Vt.set(e,this)}beginFrame(e,a,o,r,i){const s=1-Math.exp(-12*i),n=this.previous;n.set(this.packed);const l=this.focus.distanceToSquared(e)>24*24;for(let f=0;f<4;f++){const m=f*4,c=f*3,u=this.packed,v=this.positions;if(l||o<=.001)u[m+3]=0;else if(this.scores[f]===1/0){for(let h=0;h<c;h+=3)(u[m]-v[h])**2+(u[m+1]-v[h+1])**2+(u[m+2]-v[h+2])**2<1&&(u[m+3]=0);u[m+3]*=1-s}else{u[m+3]=0;for(let y=0;y<16;y+=4)if((n[y]-v[c])**2+(n[y+1]-v[c+1])**2+(n[y+2]-v[c+2])**2<1){u[m+3]=n[y+3];break}u[m]=v[c],u[m+1]=v[c+1],u[m+2]=v[c+2];const h=1+.035*Math.sin(r*4.7+u[m]+u[m+2]);u[m+3]+=(o*h-u[m+3])*s}this.scores[f]=1/0}this.focus.copy(e),this.forward.subVectors(e,a).normalize(),this.gain=o}submit(e,a,o){const r=e-this.focus.x,i=a-this.focus.y,s=o-this.focus.z,n=r*r+i*i+s*s;if(n>32*32||!Number.isFinite(n))return;const l=this.forward,f=n-3*(r*l.x+i*l.y+s*l.z),m=this.positions,c=this.scores;let u=0;for(;u<4;){const h=u*3;if(c[u]>f||c[u]===f&&(e<m[h]||e===m[h]&&(a<m[h+1]||a===m[h+1]&&o<m[h+2])))break;u++}if(u===4)return;let v=3;for(let h=0;h<4&&c[h]!==1/0;h++){const y=h*3;if((m[y]-e)**2+(m[y+1]-a)**2+(m[y+2]-o)**2<1){if(h<u)return;v=h;break}}for(let h=v;h>u;h--){c[h]=c[h-1];const y=h*3;m[y]=m[y-3],m[y+1]=m[y-2],m[y+2]=m[y-1]}c[u]=f,m[u*3]=e,m[u*3+1]=a,m[u*3+2]=o}};C(jt,"WarmLightPool");let oo=jt;function ta(t,e,a,o,r){const i=Vt.get(e);if(!i||i.gain<=.001||!r)return;const s=po.get(o)||xo(o),n=r.isInstancedMesh?r.count:1;for(let l=0;l<n;l++){r.isInstancedMesh&&r.getMatrixAt(l,i.matrix);for(let f=0;f<s.length;f+=3){const m=i.point.fromArray(s,f);r.isInstancedMesh&&m.applyMatrix4(i.matrix),m.applyMatrix4(r.matrixWorld),i.submit(m.x,m.y,m.z)}}}C(ta,"collectLampMesh");function oa(t){const e={value:to};return t.onBeforeRender=(a,o)=>{e.value=Vt.get(o)?.packed||to},e}C(oa,"bindLanternReceiver");function aa(t,e){t.uniforms.uLocalFires=e,t.fragmentShader=`uniform vec4 uLocalFires[4];
`+t.fragmentShader.replace("#include <opaque_fragment>",`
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
    #include <opaque_fragment>`)}C(aa,"patchLanternReceiver");const ra=0,go=1,So=2,Ut=.25,bo=Object.freeze(["spring","summer","autumn","winter"]),Nt=Object.freeze({spring:0,summer:1,autumn:2,winter:3}),F={uSeasonId:{value:2},uSeasonWeights:{value:new xt(0,0,1,0)},uSnowAccumulation:{value:0},uWetnessGloss:{value:0},uSurfaceWetness:{value:0},uFrostRimIntensity:{value:0},uLightningFlash:{value:0},uSakuraBloomRatio:{value:.52},uManaSporeRim:{value:0},uEclipseTint:{value:0},uManaSporeColor:{value:new B("#3cf0d0")},uEclipseCrimsonColor:{value:new B("#c82838")},uSubterraneanWarmHearthBoost:{value:0},uSubterraneanBiolumRim:{value:0},uSubterraneanBiolumColor:{value:new B("#3cf2d0")},uSubterraneanHearthColor:{value:new B("#ff9a3c")},uTime:{value:0}},yo=new Se(.54,.64,.55).normalize(),T={uShadowContrast:{value:1},uMicroTextureStrength:{value:1},uAmbientShadowFloor:{value:.24},uSunDirection:{value:yo.clone()},uHasCustomSunDir:{value:0},uHostileSurfaceGloom:{value:0},uSkyBounceColor:{value:new B("#8cb8e8")},uGroundBounceColor:{value:new B("#4a3a2c")},uHemiWrapStrength:{value:1},uHorizonBounceStrength:{value:1},uGroundBounceStrength:{value:1},uShadowedAlbedoFloor:{value:.22},uHeightFogColor:{value:new B("#7a9ec2")},uHeightFogParams:{value:new xt(2.2,.036,.24,64e-5)}},St=new Set,Rt=new Set;function q(t){const e=Number(t);return Number.isFinite(e)?e<=0?0:e>=1?1:e:0}C(q,"clamp01");function G(t,e,a,o){const r=Number(t);return Number.isFinite(r)?r<=e?e:r>=a?a:r:o}C(G,"clampRange");function ia(t,e){if(!e)return!1;let a=NaN,o=NaN,r=NaN;if(Array.isArray(e)?(a=Number(e[0]),o=Number(e[1]),r=Number(e[2])):typeof e=="object"&&(a=Number(e.x),o=Number(e.y),r=Number(e.z)),!Number.isFinite(a)||!Number.isFinite(o)||!Number.isFinite(r))return!1;const i=Math.hypot(a,o,r);return i<=1e-6?!1:(t.set(a/i,o/i,r/i),!0)}C(ia,"copyNormalizedSunDirection");function zt(){const t=T.uShadowContrast.value,e=T.uMicroTextureStrength.value,a=T.uAmbientShadowFloor.value,o=T.uSunDirection.value,r=T.uHasCustomSunDir.value,i=T.uHostileSurfaceGloom.value,s=T.uSkyBounceColor.value,n=T.uGroundBounceColor.value,l=T.uHemiWrapStrength.value,f=T.uHorizonBounceStrength.value,m=T.uGroundBounceStrength.value,c=T.uShadowedAlbedoFloor.value,u=T.uHeightFogColor.value,v=T.uHeightFogParams.value,h=F.uSurfaceWetness.value,y=F.uManaSporeRim.value,b=F.uEclipseTint.value,x=F.uManaSporeColor.value,S=F.uEclipseCrimsonColor.value,M=F.uSubterraneanWarmHearthBoost.value,p=F.uSubterraneanBiolumRim.value,g=F.uSubterraneanBiolumColor.value,A=F.uSubterraneanHearthColor.value;for(const w of St){const d=w?.userData?.shader?.uniforms;d&&(d.uShadowContrast&&(d.uShadowContrast.value=t),d.uMicroTextureStrength&&(d.uMicroTextureStrength.value=e),d.uAmbientShadowFloor&&(d.uAmbientShadowFloor.value=a),d.uSunDirection?.value?.copy&&d.uSunDirection.value!==o&&d.uSunDirection.value.copy(o),d.uHasCustomSunDir&&(d.uHasCustomSunDir.value=r),d.uHostileSurfaceGloom&&(d.uHostileSurfaceGloom.value=i),d.uSkyBounceColor?.value?.copy&&d.uSkyBounceColor.value!==s&&d.uSkyBounceColor.value.copy(s),d.uGroundBounceColor?.value?.copy&&d.uGroundBounceColor.value!==n&&d.uGroundBounceColor.value.copy(n),d.uHemiWrapStrength&&(d.uHemiWrapStrength.value=l),d.uHorizonBounceStrength&&(d.uHorizonBounceStrength.value=f),d.uGroundBounceStrength&&(d.uGroundBounceStrength.value=m),d.uShadowedAlbedoFloor&&(d.uShadowedAlbedoFloor.value=c),d.uHeightFogColor?.value?.copy&&d.uHeightFogColor.value!==u&&d.uHeightFogColor.value.copy(u),d.uHeightFogParams?.value?.copy&&d.uHeightFogParams.value!==v&&d.uHeightFogParams.value.copy(v),d.uSurfaceWetness&&(d.uSurfaceWetness.value=h),d.uManaSporeRim&&(d.uManaSporeRim.value=y),d.uEclipseTint&&(d.uEclipseTint.value=b),d.uManaSporeColor?.value?.copy&&d.uManaSporeColor.value!==x&&d.uManaSporeColor.value.copy(x),d.uEclipseCrimsonColor?.value?.copy&&d.uEclipseCrimsonColor.value!==S&&d.uEclipseCrimsonColor.value.copy(S),d.uSubterraneanWarmHearthBoost&&(d.uSubterraneanWarmHearthBoost.value=M),d.uSubterraneanBiolumRim&&(d.uSubterraneanBiolumRim.value=p),d.uSubterraneanBiolumColor?.value?.copy&&d.uSubterraneanBiolumColor.value!==g&&d.uSubterraneanBiolumColor.value.copy(g),d.uSubterraneanHearthColor?.value?.copy&&d.uSubterraneanHearthColor.value!==A&&d.uSubterraneanHearthColor.value.copy(A))}for(const w of Rt){const d=w?.uniforms;d&&(d.uHostileSurfaceGloom&&(d.uHostileSurfaceGloom.value=i),d.uSubterraneanWarmHearthBoost&&(d.uSubterraneanWarmHearthBoost.value=M),d.uSubterraneanBiolumRim&&(d.uSubterraneanBiolumRim.value=p),d.uSubterraneanBiolumColor?.value?.copy&&d.uSubterraneanBiolumColor.value!==g&&d.uSubterraneanBiolumColor.value.copy(g),d.uSubterraneanHearthColor?.value?.copy&&d.uSubterraneanHearthColor.value!==A&&d.uSubterraneanHearthColor.value.copy(A),d.uHeightFogColor?.value?.copy&&d.uHeightFogColor.value!==u&&d.uHeightFogColor.value.copy(u),d.uHeightFogParams?.value?.copy&&d.uHeightFogParams.value!==v&&d.uHeightFogParams.value.copy(v))}}C(zt,"syncRegisteredVoxelMaterialShaderUniforms");function Mo(t,e=!0){if(t===void 0)return T.uShadowContrast.value=1,T.uMicroTextureStrength.value=1,T.uAmbientShadowFloor.value=.24,T.uHostileSurfaceGloom.value=0,T.uHorizonBounceStrength.value=1,T.uGroundBounceStrength.value=1,T.uShadowedAlbedoFloor.value=.22,zt(),vt();if(!t||typeof t!="object")return vt();t.shadowContrast!==void 0&&(T.uShadowContrast.value=G(t.shadowContrast,0,2.5,1)),t.microTextureStrength!==void 0&&(T.uMicroTextureStrength.value=G(t.microTextureStrength,0,2.5,1)),t.ambientShadowFloor!==void 0&&(T.uAmbientShadowFloor.value=G(t.ambientShadowFloor,.08,.65,.24));const a=t.hostileSurfaceGloom!==void 0?t.hostileSurfaceGloom:t.uHostileSurfaceGloom;if(a!==void 0&&(T.uHostileSurfaceGloom.value=q(a)),t.skyBounceColor?.isColor&&T.uSkyBounceColor.value.copy(t.skyBounceColor),t.groundBounceColor?.isColor&&T.uGroundBounceColor.value.copy(t.groundBounceColor),t.hemiWrapStrength!==void 0&&(T.uHemiWrapStrength.value=G(t.hemiWrapStrength,0,2.2,1)),t.horizonBounceStrength!==void 0&&(T.uHorizonBounceStrength.value=G(t.horizonBounceStrength,0,2.5,1)),t.groundBounceStrength!==void 0&&(T.uGroundBounceStrength.value=G(t.groundBounceStrength,0,2.5,1)),t.shadowedAlbedoFloor!==void 0&&(T.uShadowedAlbedoFloor.value=G(t.shadowedAlbedoFloor,.04,.55,.22)),t.heightFogColor?.isColor&&T.uHeightFogColor.value.copy(t.heightFogColor),t.heightFogParams&&typeof t.heightFogParams=="object"){const r=t.heightFogParams,i=T.uHeightFogParams.value;typeof r.x=="number"&&(i.x=r.x),typeof r.y=="number"&&(i.y=G(r.y,.004,.25,.036)),typeof r.z=="number"&&(i.z=G(r.z,0,.85,.24)),typeof r.w=="number"&&(i.w=G(r.w,1e-4,.02,64e-5))}const o=t.sunDirection===void 0?t.sunDir:t.sunDirection;if(o===null?(T.uSunDirection.value.copy(yo),T.uHasCustomSunDir.value=0):o!==void 0&&ia(T.uSunDirection.value,o)&&(T.uHasCustomSunDir.value=1),!!e)return zt(),vt()}C(Mo,"setVoxelLightingAndMaterialParams");function vt(){const t=T.uSunDirection.value,e=Number(T.uHostileSurfaceGloom.value.toFixed(4));return{shadowContrast:Number(T.uShadowContrast.value.toFixed(4)),microTextureStrength:Number(T.uMicroTextureStrength.value.toFixed(4)),ambientShadowFloor:Number(T.uAmbientShadowFloor.value.toFixed(4)),hostileSurfaceGloom:e,uHostileSurfaceGloom:e,sunDirection:new Se(Number(t.x.toFixed(4)),Number(t.y.toFixed(4)),Number(t.z.toFixed(4))),hemiWrapStrength:Number(T.uHemiWrapStrength.value.toFixed(4)),horizonBounceStrength:Number(T.uHorizonBounceStrength.value.toFixed(4)),groundBounceStrength:Number(T.uGroundBounceStrength.value.toFixed(4)),shadowedAlbedoFloor:Number(T.uShadowedAlbedoFloor.value.toFixed(4)),skyBounceColorHex:"#"+T.uSkyBounceColor.value.getHexString(),groundBounceColorHex:"#"+T.uGroundBounceColor.value.getHexString(),heightFogColorHex:"#"+T.uHeightFogColor.value.getHexString(),heightMistStrength:Number(T.uHeightFogParams.value.z.toFixed(4)),hasCustomSunDirection:T.uHasCustomSunDir.value>.5,registeredMaterialCount:St.size}}C(vt,"getVoxelLightingAndMaterialParams");function Yt(t={},e=!0){if(!t||typeof t!="object")return It();const a=F.uSeasonWeights.value;let o=!1;if(t.seasonWeights){const M=t.seasonWeights;let p=0,g=0,A=0,w=0;if(Array.isArray(M)?(p=Math.max(0,Number(M[0])||0),g=Math.max(0,Number(M[1])||0),A=Math.max(0,Number(M[2])||0),w=Math.max(0,Number(M[3])||0),o=!0):typeof M.x=="number"&&typeof M.y=="number"?(p=Math.max(0,Number(M.x)||0),g=Math.max(0,Number(M.y)||0),A=Math.max(0,Number(M.z)||0),w=Math.max(0,Number(M.w)||0),o=!0):typeof M=="object"&&(p=Math.max(0,Number(M.spring)||0),g=Math.max(0,Number(M.summer)||0),A=Math.max(0,Number(M.autumn)||0),w=Math.max(0,Number(M.winter)||0),o=!0),o){const d=p+g+A+w;d>1e-6?a.set(p/d,g/d,A/d,w/d):a.set(0,0,1,0)}}const r=t.season!==void 0?t.season:t.seasonId;if(r!==void 0){if(typeof r=="string"){const M=r.toLowerCase().trim();if(Object.prototype.hasOwnProperty.call(Nt,M)){const p=Nt[M];F.uSeasonId.value=p,o||a.set(p===0?1:0,p===1?1:0,p===2?1:0,p===3?1:0)}}else if(typeof r=="number"&&Number.isFinite(r)){const M=(r%4+4)%4;if(F.uSeasonId.value=M,!o){const p=Math.floor(M)%4,g=(p+1)%4,A=M-Math.floor(M);a.set(0,0,0,0),a.setComponent(p,1-A),a.setComponent(g,A)}}}else if(o){let M=2,p=-1;for(let g=0;g<4;g++){const A=a.getComponent(g);A>p&&(p=A,M=g)}F.uSeasonId.value=M}const i=t.snowAccumulation!==void 0?t.snowAccumulation:t.uSnowAccumulation;i!==void 0&&(F.uSnowAccumulation.value=q(i));const s=t.wetness!==void 0?t.wetness:t.surfaceWetness!==void 0?t.surfaceWetness:t.uSurfaceWetness!==void 0?t.uSurfaceWetness:t.wetnessGloss!==void 0?t.wetnessGloss:t.uWetnessGloss;if(s!==void 0){const M=q(s);F.uWetnessGloss.value=M,F.uSurfaceWetness.value=M}const n=t.frostRimIntensity!==void 0?t.frostRimIntensity:t.uFrostRimIntensity;n!==void 0&&(F.uFrostRimIntensity.value=q(n));const l=t.lightningFlash!==void 0?t.lightningFlash:t.uLightningFlash;l!==void 0&&(F.uLightningFlash.value=q(l));const f=t.sakuraBloomRatio!==void 0?t.sakuraBloomRatio:t.uSakuraBloomRatio;f!==void 0&&(F.uSakuraBloomRatio.value=q(f));const m=t.manaSporeGlow!==void 0?t.manaSporeGlow:t.manaSporeRim!==void 0?t.manaSporeRim:t.uManaSporeRim;let c=!1;m!==void 0&&(F.uManaSporeRim.value=q(m),c=!0);const u=t.eclipseCrimsonTint!==void 0?t.eclipseCrimsonTint:t.eclipseTint!==void 0?t.eclipseTint:t.uEclipseTint;u!==void 0&&(F.uEclipseTint.value=q(u),c=!0),t.manaSporeColor!==void 0&&(t.manaSporeColor?.isColor?F.uManaSporeColor.value.copy(t.manaSporeColor):(typeof t.manaSporeColor=="string"||typeof t.manaSporeColor=="number")&&F.uManaSporeColor.value.set(t.manaSporeColor),c=!0),t.eclipseCrimsonColor!==void 0&&(t.eclipseCrimsonColor?.isColor?F.uEclipseCrimsonColor.value.copy(t.eclipseCrimsonColor):(typeof t.eclipseCrimsonColor=="string"||typeof t.eclipseCrimsonColor=="number")&&F.uEclipseCrimsonColor.value.set(t.eclipseCrimsonColor),c=!0);const v=t.time!==void 0?t.time:t.uTime;typeof v=="number"&&Number.isFinite(v)&&(F.uTime.value=v);const h=t.uSubterraneanWarmHearthBoost!==void 0?t.uSubterraneanWarmHearthBoost:t.subterraneanWarmHearthBoost!==void 0?t.subterraneanWarmHearthBoost:t.warmHearthBoost;h!==void 0&&(F.uSubterraneanWarmHearthBoost.value=G(h,0,1.6,0),c=!0);const y=t.uSubterraneanBiolumRim!==void 0?t.uSubterraneanBiolumRim:t.subterraneanBiolumRim!==void 0?t.subterraneanBiolumRim:t.biolumRim;y!==void 0&&(F.uSubterraneanBiolumRim.value=G(y,0,1.5,0),c=!0);const b=t.uSubterraneanBiolumColor!==void 0?t.uSubterraneanBiolumColor:t.subterraneanBiolumColor;b!==void 0&&(b?.isColor?F.uSubterraneanBiolumColor.value.copy(b):(typeof b=="string"||typeof b=="number")&&F.uSubterraneanBiolumColor.value.set(b),c=!0);const x=t.uSubterraneanHearthColor!==void 0?t.uSubterraneanHearthColor:t.subterraneanHearthColor;x!==void 0&&(x?.isColor?F.uSubterraneanHearthColor.value.copy(x):(typeof x=="string"||typeof x=="number")&&F.uSubterraneanHearthColor.value.set(x),c=!0);const S=t.hostileSurfaceGloom!==void 0?t.hostileSurfaceGloom:t.uHostileSurfaceGloom;if(S!==void 0&&(T.uHostileSurfaceGloom.value=q(S),c=!0),!!e)return(c||s!==void 0)&&zt(),It()}C(Yt,"syncGlobalSeasonShaderUniforms");function sa(t={}){return!t||typeof t!="object"||Yt(t),Bt()}C(sa,"updateVoxelWeatherShaderUniforms");function Bt(){const t=Number(F.uSurfaceWetness.value.toFixed(4)),e=Number(F.uSnowAccumulation.value.toFixed(4)),a=Number(F.uManaSporeRim.value.toFixed(4)),o=Number(F.uEclipseTint.value.toFixed(4));return{wetness:t,surfaceWetness:t,uSurfaceWetness:t,wetnessGloss:Number(F.uWetnessGloss.value.toFixed(4)),snowAccumulation:e,uSnowAccumulation:e,manaSporeGlow:a,manaSporeRim:a,uManaSporeRim:a,eclipseCrimsonTint:o,eclipseTint:o,uEclipseTint:o,frostRimIntensity:Number(F.uFrostRimIntensity.value.toFixed(4)),lightningFlash:Number(F.uLightningFlash.value.toFixed(4)),manaSporeColorHex:"#"+F.uManaSporeColor.value.getHexString(),eclipseCrimsonColorHex:"#"+F.uEclipseCrimsonColor.value.getHexString(),subterraneanWarmHearthBoost:Number(F.uSubterraneanWarmHearthBoost.value.toFixed(4)),uSubterraneanWarmHearthBoost:Number(F.uSubterraneanWarmHearthBoost.value.toFixed(4)),subterraneanBiolumRim:Number(F.uSubterraneanBiolumRim.value.toFixed(4)),uSubterraneanBiolumRim:Number(F.uSubterraneanBiolumRim.value.toFixed(4)),subterraneanBiolumColorHex:"#"+F.uSubterraneanBiolumColor.value.getHexString(),subterraneanHearthColorHex:"#"+F.uSubterraneanHearthColor.value.getHexString(),time:Number(F.uTime.value.toFixed(4))}}C(Bt,"getVoxelWeatherShaderUniforms");function It(){const t=F.uSeasonWeights.value,e=F.uSeasonId.value,a=(Math.round(e)%4+4)%4,o=Number(F.uWetnessGloss.value.toFixed(4)),r=Number(F.uManaSporeRim.value.toFixed(4)),i=Number(F.uEclipseTint.value.toFixed(4));return{seasonId:Number(e.toFixed(4)),seasonKey:bo[a]||"autumn",seasonWeights:{spring:Number(t.x.toFixed(4)),summer:Number(t.y.toFixed(4)),autumn:Number(t.z.toFixed(4)),winter:Number(t.w.toFixed(4))},snowAccumulation:Number(F.uSnowAccumulation.value.toFixed(4)),wetnessGloss:o,surfaceWetness:Number(F.uSurfaceWetness.value.toFixed(4)),frostRimIntensity:Number(F.uFrostRimIntensity.value.toFixed(4)),lightningFlash:Number(F.uLightningFlash.value.toFixed(4)),sakuraBloomRatio:Number(F.uSakuraBloomRatio.value.toFixed(4)),manaSporeGlow:r,manaSporeRim:r,eclipseCrimsonTint:i,eclipseTint:i,subterraneanWarmHearthBoost:Number(F.uSubterraneanWarmHearthBoost.value.toFixed(4)),uSubterraneanWarmHearthBoost:Number(F.uSubterraneanWarmHearthBoost.value.toFixed(4)),subterraneanBiolumRim:Number(F.uSubterraneanBiolumRim.value.toFixed(4)),uSubterraneanBiolumRim:Number(F.uSubterraneanBiolumRim.value.toFixed(4)),time:Number(F.uTime.value.toFixed(4))}}C(It,"getGlobalSeasonShaderSnapshot");const ft=new Float32Array([1,.7666667,.5333333,.3]),na=[[.98,.95,.91],[.84,.88,.94],[1,.99,.96],[.78,.8,.84],[.95,.93,.9],[.82,.86,.93]],la=[{name:"+X",dAxis:0,uAxis:1,vAxis:2,step:1,planeOffset:1,normal:[1,0,0]},{name:"-X",dAxis:0,uAxis:2,vAxis:1,step:-1,planeOffset:0,normal:[-1,0,0]},{name:"+Y",dAxis:1,uAxis:2,vAxis:0,step:1,planeOffset:1,normal:[0,1,0]},{name:"-Y",dAxis:1,uAxis:0,vAxis:2,step:-1,planeOffset:0,normal:[0,-1,0]},{name:"+Z",dAxis:2,uAxis:0,vAxis:1,step:1,planeOffset:1,normal:[0,0,1]},{name:"-Z",dAxis:2,uAxis:1,vAxis:0,step:-1,planeOffset:0,normal:[0,0,-1]}],pt=new Float32Array(256);for(let t=0;t<256;t++){const e=t/255;pt[t]=e<=.04045?e/12.92:Math.pow((e+.055)/1.055,2.4)}function wo(t){Fo(t.target)}C(wo,"forgetAnimatedMaterial");function Co(t){return t&&t.uniforms&&t.uniforms.uTime&&(Rt.add(t),t.addEventListener?.("dispose",wo)),t}C(Co,"registerAnimatedShaderMaterial");function Fo(t){Rt.delete(t),t?.removeEventListener?.("dispose",wo)}C(Fo,"unregisterAnimatedShaderMaterial");function ca(t,e){if(typeof t=="number"&&Number.isFinite(t)&&(F.uTime.value=t,typeof k<"u"&&k.uTime&&(k.uTime.value=t)),e&&typeof k<"u"){const a=e.sunDir||e.sunDirection,o=e.moonDir||e.moonDirection;o&&k.uMoonDir?.value?.copy?k.uMoonDir.value.copy(o).normalize():a&&k.uMoonDir?.value?.set&&k.uMoonDir.value.set(-a.x,Math.max(.26,-a.y),-a.z).normalize(),e.moonColor&&k.uMoonColor?.value?.copy&&k.uMoonColor.value.copy(e.moonColor),typeof e.sunGlintIntensity=="number"&&Number.isFinite(e.sunGlintIntensity)&&(k.uSunGlintIntensity.value=G(e.sunGlintIntensity,0,2.5,1))}if(e&&(e.waterParams||e.causticsIntensity!==void 0||e.shoreFoamDepthThresholdM!==void 0||e.subsurfaceOffsetM!==void 0||e.waveAmplitudeScale!==void 0)&&Ho(e.waterParams||e,!1),e){(e.season!==void 0||e.seasonId!==void 0||e.seasonWeights!==void 0||e.snowAccumulation!==void 0||e.wetness!==void 0||e.surfaceWetness!==void 0||e.uSurfaceWetness!==void 0||e.wetnessGloss!==void 0||e.frostRimIntensity!==void 0||e.lightningFlash!==void 0||e.manaSporeGlow!==void 0||e.manaSporeRim!==void 0||e.uManaSporeRim!==void 0||e.eclipseCrimsonTint!==void 0||e.eclipseTint!==void 0||e.uEclipseTint!==void 0||e.uSubterraneanWarmHearthBoost!==void 0||e.subterraneanWarmHearthBoost!==void 0||e.warmHearthBoost!==void 0||e.uSubterraneanBiolumRim!==void 0||e.subterraneanBiolumRim!==void 0||e.biolumRim!==void 0||e.uSubterraneanBiolumColor!==void 0||e.subterraneanBiolumColor!==void 0||e.uSubterraneanHearthColor!==void 0||e.subterraneanHearthColor!==void 0)&&Yt(e,!1);const a=e.sunDirection||e.sunDir,o=e.hostileSurfaceGloom!==void 0?e.hostileSurfaceGloom:e.uHostileSurfaceGloom;(a!==void 0||e.shadowContrast!==void 0||e.microTextureStrength!==void 0||e.ambientShadowFloor!==void 0||o!==void 0||e.skyBounceColor!==void 0||e.groundBounceColor!==void 0||e.hemiWrapStrength!==void 0||e.horizonBounceStrength!==void 0||e.groundBounceStrength!==void 0||e.shadowedAlbedoFloor!==void 0||e.heightFogColor!==void 0||e.heightFogParams!==void 0)&&Mo(e,!1)}for(const a of Rt){const o=a.uniforms;if(o&&(o.uTime&&(o.uTime.value=t),o.uHostileSurfaceGloom&&(o.uHostileSurfaceGloom.value=T.uHostileSurfaceGloom.value),o.uHeightFogColor?.value?.copy&&o.uHeightFogColor.value.copy(T.uHeightFogColor.value),o.uHeightFogParams?.value?.copy&&o.uHeightFogParams.value.copy(T.uHeightFogParams.value),e)){const r=e.sunDir||e.sunDirection;r&&o.uSunDir?.value?.copy&&o.uSunDir.value.copy(r);const i=e.moonDir||e.moonDirection;i&&o.uMoonDir?.value?.copy?o.uMoonDir.value.copy(i).normalize():r&&o.uMoonDir?.value?.set&&o.uMoonDir.value.set(-r.x,Math.max(.26,-r.y),-r.z).normalize(),e.sunColor&&o.uSunColor?.value?.copy&&o.uSunColor.value.copy(e.sunColor),e.moonColor&&o.uMoonColor?.value?.copy&&o.uMoonColor.value.copy(e.moonColor),e.skyBounceColor&&o.uSkyColor?.value?.copy&&o.uSkyColor.value.copy(e.skyBounceColor),e.fogColor&&o.uFogColor?.value?.copy&&o.uFogColor.value.copy(e.fogColor),typeof e.fogDensity=="number"&&o.uFogDensity&&(o.uFogDensity.value=e.fogDensity),typeof e.sunGlintIntensity=="number"&&o.uSunGlintIntensity&&(o.uSunGlintIntensity.value=e.sunGlintIntensity),typeof e.shoreSwashStrength=="number"&&o.uShoreSwashStrength&&(o.uShoreSwashStrength.value=e.shoreSwashStrength)}}}C(ca,"updateShaderUniforms");function Ro(t){if(typeof t=="number")return t;if(typeof t=="string"){const e=t.startsWith("#")?t.slice(1):t.startsWith("0x")?t.slice(2):t,a=parseInt(e,16);return Number.isNaN(a)?0:a}if(t&&typeof t=="object"){if(typeof t.isColor=="boolean"&&t.isColor)return t.getHex();if(typeof t.color<"u"){const e=Ro(t.color)&16777215;return(((t.mat??t.matFlag??0)&255)<<24|(e||65793))>>>0}}return 0}C(Ro,"parseHexColorInt");function kt(t,e){if(t==null||t===!1||typeof t=="number"&&t<0)return null;const a=Ro(t);if(a===0&&!e)return 0;let o=e,r=a&16777215;return o===void 0?o=a>>>24&255:o=o&255,r===0&&(o>0||e!==void 0)&&(r=131587),((o&255)<<24|r)>>>0}C(kt,"packVoxelValue");const Ft=class Ft{constructor(e,a,o){this.sx=Math.max(1,e|0),this.sy=Math.max(1,a|0),this.sz=Math.max(1,o|0),this.strideZ=this.sx,this.strideY=this.sx*this.sz,this.data=new Uint32Array(this.sx*this.sy*this.sz)}inBounds(e,a,o){return e>=0&&e<this.sx&&a>=0&&a<this.sy&&o>=0&&o<this.sz}index(e,a,o){return e+this.strideZ*o+this.strideY*a}clearAll(){return this.data.fill(0),this}clone(){const e=new Ft(this.sx,this.sy,this.sz);return e.data.set(this.data),e}set(e,a,o,r,i){const s=e|0,n=a|0,l=o|0;if(s<0||s>=this.sx||n<0||n>=this.sy||l<0||l>=this.sz)return this;const f=kt(r,i);return f!==null&&(this.data[s+this.strideZ*l+this.strideY*n]=f),this}get(e,a,o){const r=e|0,i=a|0,s=o|0;return r<0||r>=this.sx||i<0||i>=this.sy||s<0||s>=this.sz?0:this.data[r+this.strideZ*s+this.strideY*i]}_applyAt(e,a,o,r,i,s){const n=typeof r=="function"?r(e,a,o,s):r,l=kt(n,i);l!==null&&(this.data[e+this.strideZ*o+this.strideY*a]=l)}box(e,a,o,r,i,s,n,l){const f=Math.max(0,Math.floor(Math.min(e,r))),m=Math.min(this.sx-1,Math.floor(Math.max(e,r))),c=Math.max(0,Math.floor(Math.min(a,i))),u=Math.min(this.sy-1,Math.floor(Math.max(a,i))),v=Math.max(0,Math.floor(Math.min(o,s))),h=Math.min(this.sz-1,Math.floor(Math.max(o,s)));if(f>m||c>u||v>h)return this;if(typeof n!="function"){const y=kt(n,l);if(y===null)return this;for(let b=c;b<=u;b++){const x=this.strideY*b;for(let S=v;S<=h;S++){let M=x+this.strideZ*S+f;for(let p=f;p<=m;p++,M++)this.data[M]=y}}return this}for(let y=c;y<=u;y++)for(let b=v;b<=h;b++)for(let x=f;x<=m;x++)this._applyAt(x,y,b,n,l);return this}sphere(e,a,o,r,i,s){if(r<=0)return this;const n=r*r,l=Math.max(0,Math.floor(e-r)),f=Math.min(this.sx-1,Math.ceil(e+r)),m=Math.max(0,Math.floor(a-r)),c=Math.min(this.sy-1,Math.ceil(a+r)),u=Math.max(0,Math.floor(o-r)),v=Math.min(this.sz-1,Math.ceil(o+r));for(let h=m;h<=c;h++){const y=h-a,b=y*y;for(let x=u;x<=v;x++){const S=x-o,M=b+S*S;if(!(M>n))for(let p=l;p<=f;p++){const g=p-e;g*g+M<=n&&this._applyAt(p,h,x,i,s)}}}return this}ellipsoid(e,a,o,r,i,s,n,l){const f=1/Math.max(.001,Math.abs(r)),m=1/Math.max(.001,Math.abs(i)),c=1/Math.max(.001,Math.abs(s)),u=Math.max(0,Math.floor(e-Math.abs(r))),v=Math.min(this.sx-1,Math.ceil(e+Math.abs(r))),h=Math.max(0,Math.floor(a-Math.abs(i))),y=Math.min(this.sy-1,Math.ceil(a+Math.abs(i))),b=Math.max(0,Math.floor(o-Math.abs(s))),x=Math.min(this.sz-1,Math.ceil(o+Math.abs(s)));for(let S=h;S<=y;S++){const M=(S-a)*m,p=M*M;if(!(p>1))for(let g=b;g<=x;g++){const A=(g-o)*c,w=p+A*A;if(!(w>1))for(let d=u;d<=v;d++){const W=(d-e)*f;W*W+w<=1&&this._applyAt(d,S,g,n,l)}}}return this}cylinder(e,a,o,r,i,s,n,l){let f=i,m=s,c=n,u=l;typeof s!="number"&&(m=i,c=s,u=n);const v=Math.min(o,r),h=Math.max(o,r),y=o<=r?f:m,b=o<=r?m:f,x=Math.max(0,Math.floor(v)),S=Math.min(this.sy-1,Math.floor(h));if(Math.max(y,b)<0||x>S)return this;const p=Math.max(1e-5,h-v);for(let g=x;g<=S;g++){const A=Math.min(1,Math.max(0,(g-v)/p)),w=y+(b-y)*A;if(w<0)continue;const d=w*w,W=Math.max(0,Math.floor(e-w)),D=Math.min(this.sx-1,Math.ceil(e+w)),H=Math.max(0,Math.floor(a-w)),O=Math.min(this.sz-1,Math.ceil(a+w));for(let N=H;N<=O;N++){const z=N-a,ce=z*z;if(!(ce>d))for(let U=W;U<=D;U++){const se=U-e;se*se+ce<=d&&this._applyAt(U,g,N,c,u)}}}return this}cone(e,a,o,r,i,s,n,l){return typeof s!="number"?this.cylinder(e,a,o,r,i,0,s,n):this.cylinder(e,a,o,r,i,s,n,l)}carve(e,a,o,r,i,s){return this.box(e,a,o,r,i,s,0)}archBridge(e,a,o,r,i,s,n,l){let f=Math.floor(Math.min(e,o)),m=Math.floor(Math.max(e,o)),c=Math.floor(Math.min(a,r)),u=Math.floor(Math.max(a,r));m-f<3&&u-c>=3?(f-=3,m+=3):u-c<3&&(c-=3,u+=3);const v=m-f>=u-c,h=v?f:c,y=v?m:u,b=v?c:f,x=v?u:m,S=.5*(h+y),M=Math.max(0,Math.floor(Math.min(i,s))),p=Math.min(this.sy-1,Math.floor(Math.max(i,s))),g=Math.min(this.sy-1,p+3),A=Math.min(this.sy-1,p+4),w=Math.max(1.5,Math.min(n,.44*(y-h))),W=Math.max(M+1,p-2)-w,D=w*w,H=(w+1.75)*(w+1.75),N=l!==void 0?l:C((Z,$,oe,j)=>{const V=(Z*73856093^$*19349663^oe*83492791)&255;return j==="voussoir"?V>128?9275520:8222832:j==="deck"?V>150?7762539:6907230:j==="parapet"?V>120?8683640:7565160:V>128?7236195:6315094},"defaultStone"),z=Math.max(0,h),ce=Math.min((v?this.sx:this.sz)-1,y),U=Math.max(0,b),se=Math.min((v?this.sz:this.sx)-1,x);for(let Z=z;Z<=ce;Z++){const $=Z-S,oe=$*$,j=(Z-h)%6===0||Z===y;for(let V=U;V<=se;V++){const we=V===b||V===x,He=v?Z:V,Ee=v?V:Z;for(let fe=M;fe<=p;fe++){const Fe=fe-W,Le=oe+Fe*Fe,Xe=fe>=W&&Le<D,tt=fe<W&&Math.abs($)<w;if(Xe||tt)continue;let Ge="pier";fe===p?Ge="deck":fe>=W-1&&Le<=H&&Math.abs($)<=w+1.8&&(Ge="voussoir"),this._applyAt(He,fe,Ee,N,void 0,Ge)}if(we){const fe=j?A:g;for(let Fe=p+1;Fe<=fe;Fe++)!j&&Fe===g&&(Z-h)%3===1||this._applyAt(He,Fe,Ee,N,void 0,"parapet")}}}return this}line(e,a,o,r,i,s,n=.5,l,f){const m=r-e,c=i-a,u=s-o,v=m*m+c*c+u*u;if(n<=.65||v<1e-6){const w=Math.max(1,Math.ceil(Math.sqrt(v)*2.5));for(let d=0;d<=w;d++){const W=d/w,D=Math.round(e+m*W),H=Math.round(a+c*W),O=Math.round(o+u*W);this.inBounds(D,H,O)&&this._applyAt(D,H,O,l,f)}return this}const h=n*n,y=Math.ceil(n),b=Math.max(0,Math.floor(Math.min(e,r)-y)),x=Math.min(this.sx-1,Math.ceil(Math.max(e,r)+y)),S=Math.max(0,Math.floor(Math.min(a,i)-y)),M=Math.min(this.sy-1,Math.ceil(Math.max(a,i)+y)),p=Math.max(0,Math.floor(Math.min(o,s)-y)),g=Math.min(this.sz-1,Math.ceil(Math.max(o,s)+y)),A=1/v;for(let w=S;w<=M;w++){const d=w-a;for(let W=p;W<=g;W++){const D=W-o;for(let H=b;H<=x;H++){const O=H-e;let N=(O*m+d*c+D*u)*A;N<0?N=0:N>1&&(N=1);const z=O-m*N,ce=d-c*N,U=D-u*N;z*z+ce*ce+U*U<=h&&this._applyAt(H,w,W,l,f)}}}return this}};C(Ft,"MicroVoxelVolume");let Pt=Ft;const qt=class qt{constructor(e=1024){this.quadCount=0,this.capacityQuads=Math.max(64,e),this.positions=new Float32Array(this.capacityQuads*12),this.normals=new Float32Array(this.capacityQuads*12),this.colors=new Float32Array(this.capacityQuads*12),this.uvs=new Float32Array(this.capacityQuads*8),this.metals=new Float32Array(this.capacityQuads*4),this.cavities=new Float32Array(this.capacityQuads*4),this.indices=new Uint32Array(this.capacityQuads*6)}reset(){this.quadCount=0}_ensureCapacity(e){if(e<=this.capacityQuads)return;let a=this.capacityQuads*2;for(;a<e;)a*=2;const o=this.quadCount,r=C((i,s,n)=>{const l=new i(a*n);return o>0&&l.set(s.subarray(0,o*n)),l},"grow");this.positions=r(Float32Array,this.positions,12),this.normals=r(Float32Array,this.normals,12),this.colors=r(Float32Array,this.colors,12),this.uvs=r(Float32Array,this.uvs,8),this.metals=r(Float32Array,this.metals,4),this.cavities=r(Float32Array,this.cavities,4),this.indices=r(Uint32Array,this.indices,6),this.capacityQuads=a}pushQuad(e,a,o,r,i,s,n,l,f,m,c,u,v,h,y,b,x,S){const M=this.quadCount;M+1>this.capacityQuads&&this._ensureCapacity(M+1);const p=M*4,g=M*12,A=M*8,w=M*6,d=this.positions,W=this.normals,D=this.colors,H=this.uvs,O=this.metals,N=this.cavities,z=this.indices;if(d[g]=e[0],d[g+1]=e[1],d[g+2]=e[2],d[g+3]=a[0],d[g+4]=a[1],d[g+5]=a[2],d[g+6]=o[0],d[g+7]=o[1],d[g+8]=o[2],d[g+9]=r[0],d[g+10]=r[1],d[g+11]=r[2],W[g]=i,W[g+1]=s,W[g+2]=n,W[g+3]=i,W[g+4]=s,W[g+5]=n,W[g+6]=i,W[g+7]=s,W[g+8]=n,W[g+9]=i,W[g+10]=s,W[g+11]=n,O[p]=x,O[p+1]=x,O[p+2]=x,O[p+3]=x,S)N[p]=0,N[p+1]=0,N[p+2]=0,N[p+3]=0;else{const $=1.4285714285714286,oe=(1-c)*$,j=(1-u)*$,V=(1-v)*$,we=(1-h)*$;N[p]=oe<=0?0:oe>=1?1:oe,N[p+1]=j<=0?0:j>=1?1:j,N[p+2]=V<=0?0:V>=1?1:V,N[p+3]=we<=0?0:we>=1?1:we}const ce=S?.84+.16*c:c,U=S?.84+.16*u:u,se=S?.84+.16*v:v,Z=S?.84+.16*h:h;D[g]=l*ce,D[g+1]=f*ce,D[g+2]=m*ce,D[g+3]=l*U,D[g+4]=f*U,D[g+5]=m*U,D[g+6]=l*se,D[g+7]=f*se,D[g+8]=m*se,D[g+9]=l*Z,D[g+10]=f*Z,D[g+11]=m*Z,H[A]=0,H[A+1]=0,H[A+2]=y,H[A+3]=0,H[A+4]=y,H[A+5]=b,H[A+6]=0,H[A+7]=b,c+v<u+h?(z[w]=p,z[w+1]=p+1,z[w+2]=p+3,z[w+3]=p+1,z[w+4]=p+2,z[w+5]=p+3):(z[w]=p,z[w+1]=p+1,z[w+2]=p+2,z[w+3]=p,z[w+4]=p+2,z[w+5]=p+3),this.quadCount=M+1}toBufferGeometry(){const e=new ho,a=this.quadCount*4,o=this.quadCount*6;if(e.setAttribute("position",new ke(this.positions.slice(0,a*3),3)),e.setAttribute("normal",new ke(this.normals.slice(0,a*3),3)),e.setAttribute("color",new ke(this.colors.slice(0,a*3),3)),e.setAttribute("uv",new ke(this.uvs.slice(0,a*2),2)),e.setAttribute("aMetal",new ke(this.metals.slice(0,a),1)),e.setAttribute("aCavity",new ke(this.cavities.slice(0,a),1)),a<=65535){const r=new Uint16Array(o),i=this.indices;for(let s=0;s<o;s++)r[s]=i[s];e.setIndex(new ke(r,1))}else e.setIndex(new ke(this.indices.slice(0,o),1));return e.computeBoundingBox(),e.computeBoundingSphere(),e}};C(qt,"DynamicMeshBuffers");let bt=qt;const $t=class $t{constructor(e=4096,a=4096,o=512){this.solidBuf=new bt(a),this.emissiveBuf=new bt(o),this.sliceCapacity=Math.max(256,e),this.maskKey=new Uint32Array(this.sliceCapacity),this.maskAO=new Uint8Array(this.sliceCapacity),this.maskRawRGB=new Uint32Array(this.sliceCapacity),this.dims=new Int32Array(3),this.pos=new Int32Array(3),this.air=new Int32Array(3),this.p0=new Float64Array(3),this.p1=new Float64Array(3),this.p2=new Float64Array(3),this.p3=new Float64Array(3)}prepare(e){if(this.solidBuf.reset(),this.emissiveBuf.reset(),e>this.sliceCapacity){let a=this.sliceCapacity*2;for(;a<e;)a*=2;this.maskKey=new Uint32Array(a),this.maskAO=new Uint8Array(a),this.maskRawRGB=new Uint32Array(a),this.sliceCapacity=a}else this.maskKey.fill(0,0,e)}};C($t,"GreedyMesherScratchWorkspace");let Lt=$t;const ma=4,yt=[];function ua(t){let e;return yt.length>0?e=yt.pop():e=new Lt(Math.max(256,t),1024,128),e.prepare(t),e}C(ua,"acquireScratchWorkspace");function fa(t){t&&(t.solidBuf.reset(),t.emissiveBuf.reset(),yt.length<ma&&yt.push(t))}C(fa,"releaseScratchWorkspace");function ht(t,e,a){return t&&e?3:t+e+a}C(ht,"computeCornerAOIndex");function Ao(t,e=Ut,a={x:0,y:0,z:0}){const o=t.sx|0,r=t.sy|0,i=t.sz|0,s=t.strideZ|0,n=t.strideY|0,l=t.data,f=l instanceof Uint32Array&&s===o&&n===o*i,m=a?.x??0,c=a?.y??0,u=a?.z??0,v=Math.max(o*r,r*i,o*i),h=ua(v);try{const y=h.solidBuf,b=h.emissiveBuf,x=h.maskKey,S=h.maskAO,M=h.maskRawRGB,p=h.dims;p[0]=o,p[1]=r,p[2]=i;const g=h.p0,A=h.p1,w=h.p2,d=h.p3,W=h.pos,D=h.air;let H=0;for(let Z=0;Z<6;Z++){const $=la[Z],oe=$.dAxis,j=$.uAxis,V=$.vAxis,we=$.step,He=$.planeOffset,Ee=$.normal,fe=Ee[0],Fe=Ee[1],Le=Ee[2],Xe=na[Z],tt=Xe[0],Ge=Xe[1],Wt=Xe[2],Tt=p[oe],De=p[j],re=p[V],ne=De*re,K=j===0?1:0,ie=j===1?1:0,de=j===2?1:0,me=V===0?1:0,ve=V===1?1:0,pe=V===2?1:0;for(let Oe=0;Oe<Tt;Oe++){let ot=!1;for(let xe=0;xe<re;xe++){const Ce=xe*De;for(let Ne=0;Ne<De;Ne++){const Ie=Ce+Ne;W[oe]=Oe,W[j]=Ne,W[V]=xe;const ze=W[0],Ue=W[1],be=W[2],ye=f?l[ze+s*be+n*Ue]:t.get(ze,Ue,be);if(ye===0){x[Ie]=0;continue}D[0]=ze,D[1]=Ue,D[2]=be,D[oe]=Oe+we;const Q=D[0],J=D[1],ee=D[2];if((f?Q>=0&&Q<o&&J>=0&&J<r&&ee>=0&&ee<i?l[Q+s*ee+n*J]:0:t.get(Q,J,ee))!==0){x[Ie]=0;continue}ot=!0,H++;let Ze=0,je=0,qe=0,$e=0,Ke=0,Qe=0,Re=0,Be=0;if(f){if(Q>=0&&Q<o&&J>=0&&J<r&&ee>=0&&ee<i){let I=Q-K,P=J-ie,L=ee-de;I>=0&&I<o&&P>=0&&P<r&&L>=0&&L<i&&(Ze=l[I+s*L+n*P]!==0?1:0),I=Q+K,P=J+ie,L=ee+de,I>=0&&I<o&&P>=0&&P<r&&L>=0&&L<i&&(je=l[I+s*L+n*P]!==0?1:0),I=Q-me,P=J-ve,L=ee-pe,I>=0&&I<o&&P>=0&&P<r&&L>=0&&L<i&&(qe=l[I+s*L+n*P]!==0?1:0),I=Q+me,P=J+ve,L=ee+pe,I>=0&&I<o&&P>=0&&P<r&&L>=0&&L<i&&($e=l[I+s*L+n*P]!==0?1:0),I=Q-K-me,P=J-ie-ve,L=ee-de-pe,I>=0&&I<o&&P>=0&&P<r&&L>=0&&L<i&&(Ke=l[I+s*L+n*P]!==0?1:0),I=Q+K-me,P=J+ie-ve,L=ee+de-pe,I>=0&&I<o&&P>=0&&P<r&&L>=0&&L<i&&(Qe=l[I+s*L+n*P]!==0?1:0),I=Q+K+me,P=J+ie+ve,L=ee+de+pe,I>=0&&I<o&&P>=0&&P<r&&L>=0&&L<i&&(Re=l[I+s*L+n*P]!==0?1:0),I=Q-K+me,P=J-ie+ve,L=ee-de+pe,I>=0&&I<o&&P>=0&&P<r&&L>=0&&L<i&&(Be=l[I+s*L+n*P]!==0?1:0)}}else Ze=t.get(Q-K,J-ie,ee-de)!==0?1:0,je=t.get(Q+K,J+ie,ee+de)!==0?1:0,qe=t.get(Q-me,J-ve,ee-pe)!==0?1:0,$e=t.get(Q+me,J+ve,ee+pe)!==0?1:0,Ke=t.get(Q-K-me,J-ie-ve,ee-de-pe)!==0?1:0,Qe=t.get(Q+K-me,J+ie-ve,ee+de-pe)!==0?1:0,Re=t.get(Q+K+me,J+ie+ve,ee+de+pe)!==0?1:0,Be=t.get(Q-K+me,J-ie+ve,ee-de+pe)!==0?1:0;const at=ht(Ze,qe,Ke),Io=ht(je,qe,Qe),Po=ht(je,$e,Re),Lo=ht(Ze,$e,Be),Go=ye>>>24&3,Oo=ye>>>16&255,Vo=ye>>>8&255,Uo=ye&255;x[Ie]=(1073741824|Go<<24|(Oo&252)<<16|(Vo&252)<<8|Uo&252)>>>0,S[Ie]=at|Io<<2|Po<<4|Lo<<6,M[Ie]=ye}}if(!ot)continue;const Ve=Oe+He;for(let xe=0;xe<re;xe++)for(let Ce=0;Ce<De;){const Ne=xe*De+Ce,Ie=x[Ne];if(Ie===0){Ce++;continue}const ze=S[Ne],Ue=M[Ne];let be=1;for(;Ce+be<De&&x[Ne+be]===Ie&&S[Ne+be]===ze;)be++;let ye=1;e:for(;xe+ye<re;){const Re=(xe+ye)*De+Ce;for(let Be=0;Be<be;Be++)if(x[Re+Be]!==Ie||S[Re+Be]!==ze)break e;ye++}for(let Re=0;Re<ye;Re++){const Be=(xe+Re)*De+Ce;for(let at=0;at<be;at++)x[Be+at]=0}g[oe]=Ve,g[j]=Ce,g[V]=xe,A[oe]=Ve,A[j]=Ce+be,A[V]=xe,w[oe]=Ve,w[j]=Ce+be,w[V]=xe+ye,d[oe]=Ve,d[j]=Ce,d[V]=xe+ye,g[0]=g[0]*e+m,g[1]=g[1]*e+c,g[2]=g[2]*e+u,A[0]=A[0]*e+m,A[1]=A[1]*e+c,A[2]=A[2]*e+u,w[0]=w[0]*e+m,w[1]=w[1]*e+c,w[2]=w[2]*e+u,d[0]=d[0]*e+m,d[1]=d[1]*e+c,d[2]=d[2]*e+u;const Q=Ue>>>24&3,J=pt[Ue>>>16&255],ee=pt[Ue>>>8&255],Dt=pt[Ue&255],Ze=ft[ze&3],je=ft[ze>>>2&3],qe=ft[ze>>>4&3],$e=ft[ze>>>6&3],Ke=be*e,Qe=ye*e;if(Q===So)b.pushQuad(g,A,w,d,fe,Fe,Le,J*1.25,ee*1.22,Dt*1.15,Ze,je,qe,$e,Ke,Qe,0,!0);else{const Re=Q===go?1:0;y.pushQuad(g,A,w,d,fe,Fe,Le,J*tt,ee*Ge,Dt*Wt,Ze,je,qe,$e,Ke,Qe,Re,!1)}Ce+=be}x.fill(0,0,ne)}}const O=y.quadCount,N=b.quadCount,z=y.toBufferGeometry(),ce=N>0,U=ce?b.toBufferGeometry():void 0;U&&xo(U);const se=O+N;return{geometry:z,emissiveGeometry:U,hasEmissive:ce,stats:{solidQuads:O,emissiveQuads:N,rawExposedFaces:H,reductionRatio:H>0?1-se/H:0}}}finally{fa(h)}}C(Ao,"buildGreedyVoxelGeometry");function Wo(t={}){const e=new fo({vertexColors:!0,roughness:.8,metalness:.05,flatShading:!1,...t});e.userData=e.userData||{},e.userData.seasonUniforms=F,e.userData.lightingUniforms=T,St.add(e),e.addEventListener("dispose",()=>{St.delete(e)});const a=oa(e);return e.customProgramCacheKey=()=>"cinder-voxel-pbr-lantern-1",e.onBeforeCompile=o=>{o.uniforms.uSeasonId=F.uSeasonId,o.uniforms.uSeasonWeights=F.uSeasonWeights,o.uniforms.uSnowAccumulation=F.uSnowAccumulation,o.uniforms.uWetnessGloss=F.uWetnessGloss,o.uniforms.uSurfaceWetness=F.uSurfaceWetness,o.uniforms.uFrostRimIntensity=F.uFrostRimIntensity,o.uniforms.uLightningFlash=F.uLightningFlash,o.uniforms.uSakuraBloomRatio=F.uSakuraBloomRatio,o.uniforms.uManaSporeRim=F.uManaSporeRim,o.uniforms.uEclipseTint=F.uEclipseTint,o.uniforms.uManaSporeColor=F.uManaSporeColor,o.uniforms.uEclipseCrimsonColor=F.uEclipseCrimsonColor,o.uniforms.uSubterraneanWarmHearthBoost=F.uSubterraneanWarmHearthBoost,o.uniforms.uSubterraneanBiolumRim=F.uSubterraneanBiolumRim,o.uniforms.uSubterraneanBiolumColor=F.uSubterraneanBiolumColor,o.uniforms.uSubterraneanHearthColor=F.uSubterraneanHearthColor,o.uniforms.uSeasonTime=F.uTime,o.uniforms.uShadowContrast=T.uShadowContrast,o.uniforms.uMicroTextureStrength=T.uMicroTextureStrength,o.uniforms.uAmbientShadowFloor=T.uAmbientShadowFloor,o.uniforms.uSunDirection=T.uSunDirection,o.uniforms.uHasCustomSunDir=T.uHasCustomSunDir,o.uniforms.uHostileSurfaceGloom=T.uHostileSurfaceGloom,o.uniforms.uSkyBounceColor=T.uSkyBounceColor,o.uniforms.uGroundBounceColor=T.uGroundBounceColor,o.uniforms.uHemiWrapStrength=T.uHemiWrapStrength,o.uniforms.uHorizonBounceStrength=T.uHorizonBounceStrength,o.uniforms.uGroundBounceStrength=T.uGroundBounceStrength,o.uniforms.uShadowedAlbedoFloor=T.uShadowedAlbedoFloor,o.uniforms.uHeightFogColor=T.uHeightFogColor,o.uniforms.uHeightFogParams=T.uHeightFogParams,e.userData.shader=o,o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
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
vAO = clamp( 1.0 - aCavity, 0.0, 1.0 );`),o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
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
#endif`),aa(o,a)},e}C(Wo,"createVoxelPBRMaterial");function To(t={}){const e=t.color instanceof B?t.color.clone():t.color!==void 0?new B(t.color):new B(1,1,1),a=typeof t.opacity=="number"?t.opacity:1,o=typeof t.peakHdr=="number"?t.peakHdr:1.18,r=Xo.merge([Zo.fog,{uTint:{value:e},uOpacity:{value:a},uPeakHdr:{value:o}}]);r.uTime=F.uTime,r.uHostileSurfaceGloom=T.uHostileSurfaceGloom,r.uSubterraneanWarmHearthBoost=F.uSubterraneanWarmHearthBoost;const i=new gt({uniforms:r,vertexColors:t.vertexColors??!0,fog:t.fog??!0,transparent:t.transparent??a<1,depthWrite:t.depthWrite??!0,side:t.side??jo,toneMapped:t.toneMapped??!0,vertexShader:`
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
    `});return i.onBeforeRender=ta,i}C(To,"createVoxelEmissiveMaterial");function ha(t,e=Ut,a={x:0,y:0,z:0},o={}){const{geometry:r,emissiveGeometry:i,stats:s}=Ao(t,e,a),n=new Ye,l=o.pbrMaterial||Wo(),f=new We(r,l);if(f.castShadow=!0,f.receiveShadow=!0,f.name="voxel_solid",n.add(f),i){const m=o.emissiveMaterial||To(),c=new We(i,m);c.castShadow=!1,c.receiveShadow=!1,c.name="voxel_emissive",n.add(c)}return n.userData.voxelStats=s,n}C(ha,"buildVoxelMeshGroup");function da(t={}){const e=new B(t.deepColor||"#0d3b56"),a=new B(t.midColor||"#1f7a8c"),o=new B(t.shallowColor||"#4fb8b0"),r=new B(t.shallowJadeColor||"#389ea0"),i=new B(t.foamColor||"#f4fcff"),s=new B(t.sunColor||"#fff3dc"),n=new B(t.skyColor||"#a8d5f7"),l=new B(t.fogColor||"#324552"),f=t.flowDir?new Et(t.flowDir.x,t.flowDir.y).normalize():new Et(.05,1).normalize(),m=t.sunDirection?t.sunDirection.clone().normalize():new Se(24,26.5,21).normalize(),c=new gt({uniforms:{uTime:{value:0},uDeepColor:{value:e},uMidColor:{value:a},uShallowColor:{value:o},uShallowJadeColor:{value:r},uFoamColor:{value:i},uSunColor:{value:s},uSkyColor:{value:n},uSunDir:{value:m},uMoonDir:k.uMoonDir,uMoonColor:k.uMoonColor,uDynamicRipples:k.uDynamicRipples,uDynamicRippleParams:k.uDynamicRippleParams,uFlowDir:{value:f},uFlowSpeed:{value:t.flowSpeed??1.15},uOpacity:{value:t.opacity??.84},uFogColor:{value:l},uFogDensity:{value:t.fogDensity??.0052},uShoreSwashStrength:{value:t.shoreSwashStrength??1},uSunGlintIntensity:{value:t.sunGlintIntensity??1},uHostileSurfaceGloom:T.uHostileSurfaceGloom,uHeightFogColor:T.uHeightFogColor,uHeightFogParams:T.uHeightFogParams,uSeasonId:F.uSeasonId,uSeasonWeights:F.uSeasonWeights,uSnowAccumulation:F.uSnowAccumulation,uWetnessGloss:F.uWetnessGloss,uSurfaceWetness:F.uSurfaceWetness,uFrostRimIntensity:F.uFrostRimIntensity,uLightningFlash:F.uLightningFlash,uManaSporeRim:F.uManaSporeRim,uEclipseTint:F.uEclipseTint,uManaSporeColor:F.uManaSporeColor,uEclipseCrimsonColor:F.uEclipseCrimsonColor,uSubterraneanBiolumRim:F.uSubterraneanBiolumRim,uSubterraneanBiolumColor:F.uSubterraneanBiolumColor},vertexShader:`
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
    `,transparent:!0,depthWrite:t.depthWrite??!1,side:t.side??mt});return Co(c),c}C(da,"createWaterfallAndRiverMaterial");const Te=Object.freeze({ocean:Object.freeze({id:0,key:"ocean",defaultMinDepthM:1.65,defaultMaxDepthM:4.8,subsurfaceRatio:.42,flowDir:Object.freeze([.28,.96]),flowSpeed:1.24,currentSpeedMps:.94,bands:Object.freeze([Object.freeze({dirX:.3,dirZ:.953939,k:.62,omega:1.48,amp:.135,steepness:.4}),Object.freeze({dirX:.953939,dirZ:-.3,k:1.18,omega:2.05,amp:.064,steepness:.32}),Object.freeze({dirX:-.46,dirZ:.887919,k:2.45,omega:3.15,amp:.028,steepness:.24})])}),lake:Object.freeze({id:1,key:"lake",defaultMinDepthM:1.05,defaultMaxDepthM:3.4,subsurfaceRatio:.38,flowDir:Object.freeze([.16,.987117]),flowSpeed:.74,currentSpeedMps:.24,bands:Object.freeze([Object.freeze({dirX:.22,dirZ:.9755,k:1.26,omega:1.38,amp:.032,steepness:.24}),Object.freeze({dirX:.9755,dirZ:-.22,k:1.96,omega:1.84,amp:.02,steepness:.2}),Object.freeze({dirX:-.62,dirZ:.784602,k:3.28,omega:2.46,amp:.01,steepness:.16})])}),river:Object.freeze({id:2,key:"river",defaultMinDepthM:.75,defaultMaxDepthM:2.85,subsurfaceRatio:.4,flowDir:Object.freeze([.06,.998198]),flowSpeed:1.34,currentSpeedMps:1.48,bands:Object.freeze([Object.freeze({dirX:.06,dirZ:.998198,k:1.86,omega:2.45,amp:.04,steepness:.3}),Object.freeze({dirX:.998198,dirZ:-.06,k:2.64,omega:1.96,amp:.019,steepness:.22}),Object.freeze({dirX:-.58,dirZ:.814616,k:4.1,omega:3.35,amp:.012,steepness:.18})])}),waterfall_plunge:Object.freeze({id:3,key:"waterfall_plunge",defaultMinDepthM:1.35,defaultMaxDepthM:4.55,subsurfaceRatio:.44,flowDir:Object.freeze([0,1]),flowSpeed:1.68,currentSpeedMps:1.96,bands:Object.freeze([Object.freeze({dirX:0,dirZ:1,k:2.12,omega:3.12,amp:.062,steepness:.36}),Object.freeze({dirX:1,dirZ:0,k:2.42,omega:2.86,amp:.04,steepness:.28}),Object.freeze({dirX:.707107,dirZ:.707107,k:3.85,omega:4.18,amp:.024,steepness:.22})])})}),et=8,st=Object.freeze({streamShallowHex:"#4fb8b0",canyonJadeHex:"#2f9b9b",estuaryBrackishHex:"#1f7a8c",pelagicOceanHex:"#0d3b56",streamShallowRgb:Object.freeze([79/255,184/255,176/255]),canyonJadeRgb:Object.freeze([47/255,155/255,155/255]),estuaryBrackishRgb:Object.freeze([31/255,122/255,140/255]),pelagicOceanRgb:Object.freeze([13/255,59/255,86/255])}),k={uTime:{value:0},uWaterShallowColor:{value:new B("#4fb8b0")},uWaterMidColor:{value:new B("#1f7a8c")},uWaterDeepColor:{value:new B("#0d3b56")},uWaterFoamColor:{value:new B("#f4fcff")},uBeerExtinction:{value:new Se(1.42,.54,.33)},uShallowClarityDepthM:{value:1.2},uPseudoRefractionStrength:{value:.055},uCausticsIntensity:{value:1.12},uCausticsScrollSpeed:{value:1.15},uSubsurfaceOffsetM:{value:.38},uShoreFoamDepthThresholdM:{value:.42},uWaveAmplitudeScale:{value:1},uWaterFlowDir:{value:new Et(.06,.998198)},uWaterFlowSpeed:{value:1.18},uFresnelStrength:{value:1},uSunGlintIntensity:{value:1.05},uMoonDir:{value:new Se(-.42,.54,-.73).normalize()},uMoonColor:{value:new B("#cadcff")},uCascadeMistOpacity:{value:.58},uWaterfallRainbowStrength:{value:.86},uPlungeRippleOrigin:{value:new Se(0,0,0)},uPlungeRippleStrength:{value:1},uDynamicRipples:{value:Array.from({length:et},()=>new xt(0,0,-1e4,0))},uDynamicRippleParams:{value:Array.from({length:et},()=>new xt(2.35,7.5,0,0))}},Do=Array.from({length:et},(t,e)=>({slotIndex:e,active:!1,x:0,z:0,startTimeSec:-1e4,amplitude:0,speedMps:2.35,maxRadiusM:7.5,dirX:0,dirZ:0,kind:"idle"}));function ko(t=null){const e=Number.isFinite(Number(t))?Number(t):Number(k.uTime.value)||0,a=[];for(let o=0;o<et;o++){const r=Do[o];if(!r.active||Math.abs(r.amplitude)<=1e-5)continue;const i=e-r.startTimeSec,s=r.maxRadiusM/Math.max(.45,r.speedMps)+1.8;i>=-1e-4&&i<=s&&a.push({slotIndex:r.slotIndex,x:r.x,z:r.z,startTimeSec:r.startTimeSec,ageSec:Number(Math.max(0,i).toFixed(4)),wavefrontRadiusM:Number((Math.max(0,i)*r.speedMps).toFixed(4)),amplitude:r.amplitude,speedMps:r.speedMps,maxRadiusM:r.maxRadiusM,dirX:r.dirX,dirZ:r.dirZ,kind:r.kind})}return a}C(ko,"getActiveWaterRippleImpulses");const va=new Set;function _o(t){if(typeof t=="string"){const e=t.trim().toLowerCase();return e.includes("ocean")||e.includes("sea")||e.includes("coast")?Te.ocean:e.includes("lake")||e.includes("tianchi")||e.includes("pond")?Te.lake:e.includes("plunge")||e.includes("waterfall")||e.includes("cascade")?Te.waterfall_plunge:e.includes("estuary")||e.includes("delta")?Te.river:Te[e]||Te.river}return t&&typeof t=="object"?_o(t.domain||t.waterDomain||"river"):Te.river}C(_o,"resolveWaterDomainProfile");function _e(t,e,a){const o=e-t;if(Math.abs(o)<=1e-8)return a>=e?1:0;const r=q((a-t)/o);return r*r*(3-2*r)}C(_e,"smoothstepJS");function pa(t,e,a){const o=e-t;if(Math.abs(o)<=1e-8)return a>=e?1:0;const r=q((a-t)/o);return r*r*r*(10+r*(-15+6*r))}C(pa,"smootherstepC2JS");function dt(t,e){let a=(Math.imul(t|0,374761393)^Math.imul(e|0,668265263))>>>0;return a=Math.imul(a^a>>>13,1274126177)>>>0,((a^a>>>16)>>>0)/4294967295}C(dt,"hash2DWaterJS");function ao(t,e){const a=Math.floor(t),o=Math.floor(e),r=t-a,i=e-o,s=r*r*(3-2*r),n=i*i*(3-2*i),l=dt(a,o),f=dt(a+1,o),m=dt(a,o+1),c=dt(a+1,o+1);return l+(f-l)*s+(m+(c-m)*s-(l+(f-l)*s))*n}C(ao,"valueNoise2DWaterJS");function ro(t,e,a,o=null){if(o&&typeof o=="object"){if(Number.isFinite(Number(o.depthM)))return Math.max(.08,Number(o.depthM));if(Number.isFinite(Number(o.baseSurfaceY))&&Number.isFinite(Number(o.bedY)))return Math.max(.08,Number(o.baseSurfaceY)-Number(o.bedY))}const r=Number.isFinite(Number(o?.minDepthM))?Number(o.minDepthM):a.defaultMinDepthM,i=Number.isFinite(Number(o?.maxDepthM))?Number(o.maxDepthM):a.defaultMaxDepthM,s=o?.continuousBathymetry===!0,n=ao(t*.045+3.7,e*.045+7.1),l=ao(t*.16-5.3,e*.16+2.9),f=q(.62*n+.38*l);if(o&&typeof o=="object"&&Number.isFinite(Number(o.channelHalfWidthM))&&Number(o.channelHalfWidthM)>.25){const u=Number.isFinite(Number(o.channelCenterX))?Number(o.channelCenterX):0,v=Number(o.channelHalfWidthM),h=q(1-Math.abs(t-u)/v),b=o.allowShallowBanks===!0?.18:r,x=b+(i-b)*Math.pow(_e(0,1,h),1.15)*(.78+.22*f);return Math.max(.08,s?x:Math.round(x*4)*.25)}const m=r+(i-r)*f;if(s)return G(m,Math.min(r,.45),Math.max(i,4.8),r);const c=Math.round(m*4)*.25;return G(c,Math.min(r,.75),Math.max(i,4.8),r)}C(ro,"sampleBathymetricDepthM");function Ho(t={},e=!0){if(t&&typeof t=="object"){const a=t.time??t.timeSec??t.uTime;if(typeof a=="number"&&Number.isFinite(a)&&(k.uTime.value=a,F.uTime.value=a),t.shallowColor!==void 0&&k.uWaterShallowColor.value.set(t.shallowColor),t.midColor!==void 0&&k.uWaterMidColor.value.set(t.midColor),t.deepColor!==void 0&&k.uWaterDeepColor.value.set(t.deepColor),t.foamColor!==void 0&&k.uWaterFoamColor.value.set(t.foamColor),t.beerExtinction&&typeof t.beerExtinction=="object"){const i=Number(t.beerExtinction.x??t.beerExtinction[0]),s=Number(t.beerExtinction.y??t.beerExtinction[1]),n=Number(t.beerExtinction.z??t.beerExtinction[2]);Number.isFinite(i)&&Number.isFinite(s)&&Number.isFinite(n)&&k.uBeerExtinction.value.set(Math.max(.05,i),Math.max(.05,s),Math.max(.05,n))}t.shallowClarityDepthM!==void 0&&(k.uShallowClarityDepthM.value=G(t.shallowClarityDepthM,.35,2.5,1.2)),t.pseudoRefractionStrength!==void 0&&(k.uPseudoRefractionStrength.value=G(t.pseudoRefractionStrength,0,.25,.055)),t.causticsIntensity!==void 0&&(k.uCausticsIntensity.value=G(t.causticsIntensity,0,3,1.12)),t.causticsScrollSpeed!==void 0&&(k.uCausticsScrollSpeed.value=G(t.causticsScrollSpeed,.05,5,1.15)),t.subsurfaceOffsetM!==void 0&&(k.uSubsurfaceOffsetM.value=G(t.subsurfaceOffsetM,.28,.55,.38)),t.shoreFoamDepthThresholdM!==void 0&&(k.uShoreFoamDepthThresholdM.value=G(t.shoreFoamDepthThresholdM,.12,1.2,.42)),t.waveAmplitudeScale!==void 0&&(k.uWaveAmplitudeScale.value=G(t.waveAmplitudeScale,0,3,1));const o=t.flowDir||t.flowDirection;if(o&&typeof o=="object"){const i=Number(o.x??o[0]),s=Number(o.z??o.y??o[1]),n=Math.hypot(i,s);Number.isFinite(n)&&n>1e-6&&k.uWaterFlowDir.value.set(i/n,s/n)}t.flowSpeed!==void 0&&(k.uWaterFlowSpeed.value=G(t.flowSpeed,0,6,1.18)),t.fresnelStrength!==void 0&&(k.uFresnelStrength.value=G(t.fresnelStrength,0,2.5,1)),t.sunGlintIntensity!==void 0&&(k.uSunGlintIntensity.value=G(t.sunGlintIntensity,0,2.5,1.05));const r=t.moonDir||t.moonDirection;if(r&&typeof r=="object"){const i=Number(r.x??r[0]),s=Number(r.y??r[1]),n=Number(r.z??r[2]),l=Math.hypot(i,s,n);Number.isFinite(l)&&l>1e-6&&k.uMoonDir.value.set(i/l,s/l,n/l)}if(t.moonColor!==void 0&&k.uMoonColor.value.set(t.moonColor),t.cascadeMistOpacity!==void 0&&(k.uCascadeMistOpacity.value=G(t.cascadeMistOpacity,.05,.95,.58)),t.waterfallRainbowStrength!==void 0&&(k.uWaterfallRainbowStrength.value=G(t.waterfallRainbowStrength,0,1.5,.86)),t.plungeRippleOrigin&&typeof t.plungeRippleOrigin=="object"){const i=Number(t.plungeRippleOrigin.x??0),s=Number(t.plungeRippleOrigin.y??0),n=Number(t.plungeRippleOrigin.z??0);Number.isFinite(i)&&Number.isFinite(s)&&Number.isFinite(n)&&k.uPlungeRippleOrigin.value.set(i,s,n)}t.plungeRippleStrength!==void 0&&(k.uPlungeRippleStrength.value=G(t.plungeRippleStrength,0,3,1));for(const i of va)t.waterDomain!==void 0&&typeof i.setWaterDomain=="function"&&i.setWaterDomain(t.waterDomain)}if(e)return Eo()}C(Ho,"updateVoxelWaterShaderUniforms");function Eo(){return{time:Number(k.uTime.value.toFixed(4)),shallowColorHex:"#"+k.uWaterShallowColor.value.getHexString(),midColorHex:"#"+k.uWaterMidColor.value.getHexString(),deepColorHex:"#"+k.uWaterDeepColor.value.getHexString(),foamColorHex:"#"+k.uWaterFoamColor.value.getHexString(),moonColorHex:"#"+k.uMoonColor.value.getHexString(),shallowClarityDepthM:Number(k.uShallowClarityDepthM.value.toFixed(4)),pseudoRefractionStrength:Number(k.uPseudoRefractionStrength.value.toFixed(4)),causticsIntensity:Number(k.uCausticsIntensity.value.toFixed(4)),causticsScrollSpeed:Number(k.uCausticsScrollSpeed.value.toFixed(4)),subsurfaceOffsetM:Number(k.uSubsurfaceOffsetM.value.toFixed(4)),shoreFoamDepthThresholdM:Number(k.uShoreFoamDepthThresholdM.value.toFixed(4)),waveAmplitudeScale:Number(k.uWaveAmplitudeScale.value.toFixed(4)),flowSpeed:Number(k.uWaterFlowSpeed.value.toFixed(4)),fresnelStrength:Number(k.uFresnelStrength.value.toFixed(4)),sunGlintIntensity:Number(k.uSunGlintIntensity.value.toFixed(4)),cascadeMistOpacity:Number(k.uCascadeMistOpacity.value.toFixed(4)),waterfallRainbowStrength:Number(k.uWaterfallRainbowStrength.value.toFixed(4)),activeDynamicRippleCount:ko().length}}C(Eo,"getVoxelWaterShaderUniforms");function xa(t,e,a){if(e?.domainWeights&&typeof e.domainWeights=="object"){const i=e.domainWeights,s=Math.max(0,Number(i.ocean)||0),n=Math.max(0,Number(i.lake)||0),l=Math.max(0,Number(i.river)||0),f=Math.max(0,Number(i.waterfall_plunge??i.plunge)||0),m=s+n+l+f;if(m>1e-6)return{ocean:s/m,lake:n/m,river:l/m,waterfall_plunge:f/m}}const o=typeof t=="string"&&(t.toLowerCase().includes("estuary")||t.toLowerCase().includes("delta"));if(e?.estuaryBlendT!==void 0||o){let i=.5;Number.isFinite(Number(e?.estuaryBlendT))?i=q(Number(e.estuaryBlendT)):Number.isFinite(Number(e?.estuaryStartZ))&&Number.isFinite(Number(e?.oceanStartZ))&&(i=q((a-Number(e.estuaryStartZ))/Math.max(1,Number(e.oceanStartZ)-Number(e.estuaryStartZ))));const s=pa(0,1,i),n=Math.sin(s*Math.PI)*.24,l=s*(1-n),f=(1-s)*(1-n);return{ocean:l,lake:n,river:f,waterfall_plunge:0}}const r=_o(t);return{ocean:r.key==="ocean"?1:0,lake:r.key==="lake"?1:0,river:r.key==="river"?1:0,waterfall_plunge:r.key==="waterfall_plunge"?1:0}}C(xa,"resolveDomainBlendWeightsJS");function ga(t,e,a,o,r){let i=0,s=0,n=0,l=0,f=0,m=0;for(let c=0;c<o.bands.length;c++){const u=o.bands[c],v=u.amp*r,h=(t*u.dirX+e*u.dirZ)*u.k-a*u.omega,y=Math.sin(h),b=Math.cos(h),x=y-Math.sin(y*6*Math.PI)/(10.5*Math.PI),S=y*.84+x*.16,M=1+u.steepness*.28*b;i+=v*S*M,s+=v*u.k*u.dirX*b*.92,n+=v*u.k*u.dirZ*b*.92,l+=v*u.omega*u.dirX*y*.45,f+=v*u.omega*u.dirZ*y*.45,m+=Math.max(0,y)*(v/Math.max(.01,o.bands[0].amp))}return{dispY:i,dHdx:s,dHdz:n,orbVx:l,orbVz:f,crestAccum:m}}C(ga,"evalGerstnerProfileBandsJS");function Sa(t,e,a,o){let r=0,i=0,s=0,n=0,l=0,f=0;for(let m=0;m<et;m++){const c=Do[m];if(!c.active||Math.abs(c.amplitude)<=1e-5)continue;const u=a-c.startTimeSec,v=c.maxRadiusM/Math.max(.45,c.speedMps)+1.8;if(u<0||u>v)continue;const h=t-c.x,y=e-c.z,b=Math.hypot(h,y);if(b>c.maxRadiusM+1.6)continue;const x=u*c.speedMps,S=.55+.14*Math.min(u,4),M=b-x,p=Math.exp(-(M*M)/(2*S*S)),g=1-_e(c.maxRadiusM*.7,c.maxRadiusM+.8,b),A=Math.exp(-u*.4);let w=1;const d=Math.hypot(c.dirX,c.dirZ);if(d>.05&&b>.08){const Z=c.dirX/d,$=c.dirZ/d,oe=(h*Z+y*$)/b,j=Math.exp(-Math.pow(oe+.58,2)/.18),V=Math.max(0,oe)*.55;w=.44+.72*j+V}const W=5.4,D=M*W,H=Math.sin(D),O=Math.cos(D),N=H-Math.sin(H*6*Math.PI)/(10.5*Math.PI),z=O*.76+(H*.82+N*.18)*.24,ce=-H*.76+O*.24,U=c.amplitude*o*p*g*A*w;if(r+=U*z,b>.001){const Z=U*W*ce,$=h/b,oe=y/b;i+=Z*$,s+=Z*oe,n+=U*c.speedMps*$*O*.55,l+=U*c.speedMps*oe*O*.55}const se=p*g*A*w*(.48+.52*Math.max(0,O));se*.86>f&&(f=q(se*.86))}return{dispY:r,dHdx:i,dHdz:s,orbVx:n,orbVz:l,rippleFoam:f}}C(Sa,"evalDynamicRippleFieldAtJS");function ba(t,e){const a=st.streamShallowRgb,o=st.canyonJadeRgb,r=st.estuaryBrackishRgb,i=st.pelagicOceanRgb,s=q(t.ocean+t.lake*.42),n=_e(.35,3.25,e),l=q(s*.68+n*.48),f=q(t.ocean*.72+_e(1.35,4.2,e)*.55),m=a[0]+(o[0]-a[0])*_e(0,.55,l),c=a[1]+(o[1]-a[1])*_e(0,.55,l),u=a[2]+(o[2]-a[2])*_e(0,.55,l),v=_e(.25,.85,l),h=m+(r[0]-m)*v,y=c+(r[1]-c)*v,b=u+(r[2]-u)*v,x=q(h+(i[0]-h)*f),S=q(y+(i[1]-y)*f),M=q(b+(i[2]-b)*f),p=Math.round(x*255)<<16|Math.round(S*255)<<8|Math.round(M*255);return{r:Number(x.toFixed(5)),g:Number(S.toFixed(5)),b:Number(M.toFixed(5)),hex:"#"+p.toString(16).padStart(6,"0")}}C(ba,"interpolateEstuaryWaterColorRgb");function ya(t,e,a=0,o="ocean"){const r=Number.isFinite(Number(t))?Number(t):0,i=Number.isFinite(Number(e))?Number(e):0,s=Number.isFinite(Number(a))?Number(a):0,n=o&&typeof o=="object"?o:null,l=xa(o,n,i);let f=Te.river,m=-1;for(const re of["ocean","lake","river","waterfall_plunge"])l[re]>m&&(m=l[re],f=Te[re]);const c=Number.isFinite(Number(n?.baseSurfaceY))?Number(n.baseSurfaceY):0;let u=0;if(n&&(Number.isFinite(Number(n.depthM))||Number.isFinite(Number(n.baseSurfaceY))&&Number.isFinite(Number(n.bedY))))u=ro(r,i,f,n);else for(const re of["ocean","lake","river","waterfall_plunge"]){const ne=l[re];ne<=1e-6||(u+=ne*ro(r,i,Te[re],n))}const v=Number.isFinite(Number(n?.bedY))?Number(n.bedY):c-u,h=G(n?.waveScale??k.uWaveAmplitudeScale.value,0,3,1),y=1-.72*q(Math.max(F.uSnowAccumulation.value,F.uFrostRimIntensity.value))*(1-_e(.12,.55,u)),b=.25+.75*_e(.06,.52,u),x=h*b*y;let S=0,M=0,p=0,g=0,A=0,w=0,d=0,W=0,D=0,H=0;for(const re of["ocean","lake","river","waterfall_plunge"]){const ne=l[re];if(ne<=1e-6)continue;const K=Te[re],ie=ga(r,i,s,K,x);S+=ne*ie.dispY,M+=ne*ie.dHdx,p+=ne*ie.dHdz,g+=ne*ie.orbVx,A+=ne*ie.orbVz,w+=ne*ie.crestAccum,d+=ne*K.subsurfaceRatio,W+=ne*K.flowDir[0],D+=ne*K.flowDir[1],H+=ne*K.currentSpeedMps}let O=0;const N=n?.plungeCenter?1:l.waterfall_plunge;if(N>1e-4){const re=n?.plungeCenter||k.uPlungeRippleOrigin.value,ne=Number.isFinite(Number(re?.x))?Number(re.x):0,K=Number.isFinite(Number(re?.z))?Number(re.z):0,ie=r-ne,de=i-K,me=Math.hypot(ie,de),ve=Math.exp(-me*.14),pe=me*2.85-s*4.2,Oe=Math.sin(pe),ot=Math.cos(pe),Ve=.048*ve*h*N;S+=Ve*Oe,me>1e-4&&(M+=Ve*2.85*ot*ie/me,p+=Ve*2.85*ot*de/me),O=q(N*ve*(.45+.55*Math.max(0,Oe)))}const z=Sa(r,i,s,Math.max(.35,h));S+=z.dispY,M+=z.dHdx,p+=z.dHdz,g+=z.orbVx,A+=z.orbVz;const ce=v+.12,U=Math.max(ce,c+S),se=Math.max(.12,U-v),Z=G(n?.subsurfaceOffsetM??Math.max(k.uSubsurfaceOffsetM.value,se*d),.28,.55,.38),$=se>=.68?Math.min(Z,se-.12):se*.48,oe=U-$,j=Math.hypot(-M,1,-p)||1,V={x:Number((-M/j).toFixed(6)),y:Number((1/j).toFixed(6)),z:Number((-p/j).toFixed(6))};let we=W,He=D;const Ee=Math.hypot(we,He);if(Ee>1e-6?(we/=Ee,He/=Ee):(we=0,He=1),n?.flowDir&&typeof n.flowDir=="object"){const re=Number(n.flowDir.x??n.flowDir[0]),ne=Number(n.flowDir.z??n.flowDir.y??n.flowDir[1]),K=Math.hypot(re,ne);Number.isFinite(K)&&K>1e-6&&(we=re/K,He=ne/K)}const fe=H*G(k.uWaterFlowSpeed.value/1.18,.15,3,1),Fe={x:Number((we*fe+g).toFixed(5)),y:Number((S*.35).toFixed(5)),z:Number((He*fe+A).toFixed(5))},Le=k.uShoreFoamDepthThresholdM.value,Xe=se<Le?1-_e(.08,Le,se):0,tt=q((w-.82)*.65),Ge=Number(q(Math.max(Xe*.92,Math.max(tt,Math.max(O,z.rippleFoam)))).toFixed(5)),Wt=U+.065+.135*Ge,Tt=Math.max(.12,c-v),De=ba(l,Tt);return{surfaceY:Number(U.toFixed(5)),bedY:Number(v.toFixed(5)),depthM:Number(se.toFixed(5)),normal:V,currentVec:Fe,foamIntensity:Ge,dynamicRippleDispM:Number(z.dispY.toFixed(5)),dynamicRippleFoam:Number(z.rippleFoam.toFixed(5)),subsurfaceY:Number(oe.toFixed(5)),crestFoamY:Number(Wt.toFixed(5)),waterTintHex:De.hex,waterTintRgb:De,domainWeights:{ocean:Number(l.ocean.toFixed(5)),lake:Number(l.lake.toFixed(5)),river:Number(l.river.toFixed(5)),waterfall_plunge:Number(l.waterfall_plunge.toFixed(5))},domain:f.key}}C(ya,"sampleMultiLayerWaterSurfaceAt");const sr=Object.freeze(Object.defineProperty({__proto__:null,DEFAULT_VOXEL_SIZE:Ut,ESTUARY_SPECTRAL_PALETTE:st,GLOBAL_SEASON_SHADER_UNIFORMS:F,GLOBAL_VOXEL_LIGHTING_UNIFORMS:T,GLOBAL_WATER_SHADER_UNIFORMS:k,MAT_EMISSIVE:So,MAT_MATTE:ra,MAT_METAL:go,MAX_DYNAMIC_WATER_RIPPLES:et,MicroVoxelVolume:Pt,SEASON_IDS:bo,SEASON_INDEX_MAP:Nt,WATER_DOMAIN_PROFILES:Te,buildGreedyVoxelGeometry:Ao,buildVoxelMeshGroup:ha,createVoxelEmissiveMaterial:To,createVoxelPBRMaterial:Wo,createWaterfallAndRiverMaterial:da,getActiveWaterRippleImpulses:ko,getGlobalSeasonShaderSnapshot:It,getVoxelLightingAndMaterialParams:vt,getVoxelWaterShaderUniforms:Eo,getVoxelWeatherShaderUniforms:Bt,registerAnimatedShaderMaterial:Co,sampleMultiLayerWaterSurfaceAt:ya,setVoxelLightingAndMaterialParams:Mo,syncGlobalSeasonShaderUniforms:Yt,unregisterAnimatedShaderMaterial:Fo,updateShaderUniforms:ca,updateVoxelWaterShaderUniforms:Ho,updateVoxelWeatherShaderUniforms:sa},Symbol.toStringTag,{value:"Module"})),he=Object.freeze({LOW:"LOW",MEDIUM:"MEDIUM",HIGH:"HIGH"}),Mt=he.MEDIUM,nt=Object.freeze(["triplanarMicroRelief","multiLayerWater","voronoiCaustics","waterfallFoamPass","doubleRainbow","localPostBloom"]),Ma=Object.freeze({triplanarMicroRelief:1,multiLayerWater:2,voronoiCaustics:4,waterfallFoamPass:8,doubleRainbow:16,localPostBloom:32}),wa=Object.freeze({triplanarMicroRelief:"USE_TRIPLANAR_MICRO_RELIEF",multiLayerWater:"USE_MULTI_LAYER_WATER",voronoiCaustics:"USE_VORONOI_CAUSTICS",waterfallFoamPass:"USE_WATERFALL_FOAM_PASS",doubleRainbow:"USE_DOUBLE_RAINBOW",localPostBloom:"USE_LOCAL_POST_BLOOM"}),Ca=Object.freeze(["SHADER_QUALITY_TIER_LOW","SHADER_QUALITY_TIER_MEDIUM","SHADER_QUALITY_TIER_HIGH","SHADER_QUALITY_LEVEL","USE_TRIPLANAR_MICRO_RELIEF","USE_MULTI_LAYER_WATER","USE_VORONOI_CAUSTICS","USE_WATERFALL_FOAM_PASS","USE_DOUBLE_RAINBOW","USE_LOCAL_POST_BLOOM","TERRAIN_SINGLE_LAYER","TERRAIN_BOUNDED_BLENDING","TERRAIN_NEAR_NORMALS","TERRAIN_DISTANT_LOD","TERRAIN_VOXEL_BEVEL","TERRAIN_SUBSURFACE_WRAP","WATER_SIMPLIFIED_STYLIZED","WATER_BOUNDED_SURFACE","WATER_CLAMPED_SPECULAR","WATER_SHORELINE_FOAM","WATER_CAPILLARY_NORMALS","WATER_ANISOTROPIC_GGX","WATER_DYNAMIC_RIPPLES","WATER_MAX_DYNAMIC_RIPPLES","WATER_DEPTH_ABSORPTION","EFFECT_RAINBOW_PRIMARY"]);function At(t){if(!t||typeof t!="object")return t;Object.freeze(t);for(const e of Object.values(t))e&&typeof e=="object"&&!Object.isFrozen(e)&&At(e);return t}C(At,"deepFreeze$1");const No=At({LOW:{tier:he.LOW,level:0,performanceTier:"low",features:{triplanarMicroRelief:!1,multiLayerWater:!1,voronoiCaustics:!1,waterfallFoamPass:!1,doubleRainbow:!1,localPostBloom:!1},terrain:{mode:"single_layer",maxBlendLayers:1,enableNearFieldNormals:!1,nearNormalStartM:0,nearNormalEndM:0,microReliefStartM:0,microReliefEndM:0,microTextureStrength:0,enableVoxelBevelKerf:!1,enableSeasonalWeatherBlend:!1,enableSubsurfaceWrap:!1,brightStoneDamp:.14},water:{mode:"simplified_stylized",maxLayers:1,enableFourLayerFocalOnly:!1,enableShorelineFoam:!1,enableCapillaryNormals:!1,enableAnisotropicGGX:!1,enableDynamicRipples:!1,maxDynamicRipples:0,causticsFadeStartM:0,causticsFadeEndM:0,causticsMaxDepthM:0,specularClamp:{maxFresnel:.42,fresnelPower:4.2,maxSpecularHdr:.55,maxSunGlint:.48,maxMoonGlint:.34,maxFoamMix:.52,maxFoamLuminance:.78,maxCombinedHdr:.88,grazingBandDampStart:.08,grazingBandDampEnd:.38,bloomSafeCeiling:.9}},effects:{waterfall:{enableFoamPass:!1,enableMistCloud:!1,enableSplashSheath:!1,maxFoamMix:.55,maxFoamLuminance:.78,maxRangeM:55,maxOpacity:.92},rainbow:{enabled:!1,allowPrimaryArc:!1,allowSecondaryArc:!1,maxOpacity:0,secondaryOpacityScale:0,maxRangeM:0,requireSunshowerWeather:!0,minSunElevationDeg:8,maxSunElevationDeg:38,maxCloudCover:.55},bloom:{enabled:!1,lazyComposer:!0,threshold:1.05,strength:0,radius:0,maxStrengthWithTrauma:0,localOnly:!0,exposureClamp:[.82,1.02]},aurora:{enabled:!1,maxOpacity:0,maxRangeM:0}},costProfile:{relativeGpuCost:.34,relativeCpuCost:.42,targetPrograms:4}},MEDIUM:{tier:he.MEDIUM,level:1,performanceTier:"standard",features:{triplanarMicroRelief:!1,multiLayerWater:!1,voronoiCaustics:!1,waterfallFoamPass:!0,doubleRainbow:!1,localPostBloom:!1},terrain:{mode:"bounded_near_normals",maxBlendLayers:2,enableNearFieldNormals:!0,nearNormalStartM:14,nearNormalEndM:28,microReliefStartM:0,microReliefEndM:0,microTextureStrength:.65,enableVoxelBevelKerf:!1,enableSeasonalWeatherBlend:!0,enableSubsurfaceWrap:!1,brightStoneDamp:.18},water:{mode:"bounded_clamped_surface",maxLayers:1,enableFourLayerFocalOnly:!1,enableShorelineFoam:!0,enableCapillaryNormals:!0,enableAnisotropicGGX:!1,enableDynamicRipples:!0,maxDynamicRipples:4,causticsFadeStartM:0,causticsFadeEndM:0,causticsMaxDepthM:0,specularClamp:{maxFresnel:.54,fresnelPower:4.4,maxSpecularHdr:.68,maxSunGlint:.62,maxMoonGlint:.42,maxFoamMix:.64,maxFoamLuminance:.84,maxCombinedHdr:.92,grazingBandDampStart:.06,grazingBandDampEnd:.36,bloomSafeCeiling:.92}},effects:{waterfall:{enableFoamPass:!0,enableMistCloud:!0,enableSplashSheath:!1,maxFoamMix:.68,maxFoamLuminance:.84,maxRangeM:95,maxOpacity:.94},rainbow:{enabled:!0,allowPrimaryArc:!0,allowSecondaryArc:!1,maxOpacity:.2,secondaryOpacityScale:0,maxRangeM:240,requireSunshowerWeather:!0,minSunElevationDeg:6,maxSunElevationDeg:40,maxCloudCover:.6},bloom:{enabled:!1,lazyComposer:!0,threshold:.96,strength:.12,radius:.28,maxStrengthWithTrauma:.18,localOnly:!0,exposureClamp:[.8,1.04]},aurora:{enabled:!0,maxOpacity:.42,maxRangeM:320}},costProfile:{relativeGpuCost:.62,relativeCpuCost:.68,targetPrograms:6}},HIGH:{tier:he.HIGH,level:2,performanceTier:"high",features:{triplanarMicroRelief:!0,multiLayerWater:!0,voronoiCaustics:!0,waterfallFoamPass:!0,doubleRainbow:!0,localPostBloom:!0},terrain:{mode:"conditional_triplanar_micro_relief",maxBlendLayers:4,enableNearFieldNormals:!0,nearNormalStartM:20,nearNormalEndM:44,microReliefStartM:24,microReliefEndM:48,microTextureStrength:.95,enableVoxelBevelKerf:!0,enableSeasonalWeatherBlend:!0,enableSubsurfaceWrap:!0,brightStoneDamp:.16},water:{mode:"multi_layer_voronoi_clamped",maxLayers:4,enableFourLayerFocalOnly:!0,enableShorelineFoam:!0,enableCapillaryNormals:!0,enableAnisotropicGGX:!0,enableDynamicRipples:!0,maxDynamicRipples:8,causticsFadeStartM:12,causticsFadeEndM:34,causticsMaxDepthM:1.85,specularClamp:{maxFresnel:.6,fresnelPower:4.2,maxSpecularHdr:.82,maxSunGlint:.78,maxMoonGlint:.52,maxFoamMix:.72,maxFoamLuminance:.88,maxCombinedHdr:1.05,grazingBandDampStart:.05,grazingBandDampEnd:.34,bloomSafeCeiling:1.05}},effects:{waterfall:{enableFoamPass:!0,enableMistCloud:!0,enableSplashSheath:!0,maxFoamMix:.74,maxFoamLuminance:.88,maxRangeM:145,maxOpacity:.95},rainbow:{enabled:!0,allowPrimaryArc:!0,allowSecondaryArc:!0,maxOpacity:.24,secondaryOpacityScale:.36,maxRangeM:320,requireSunshowerWeather:!0,minSunElevationDeg:5,maxSunElevationDeg:42,maxCloudCover:.65},bloom:{enabled:!0,lazyComposer:!0,threshold:.95,strength:.15,radius:.3,maxStrengthWithTrauma:.24,localOnly:!0,exposureClamp:[.78,1.06]},aurora:{enabled:!0,maxOpacity:.64,maxRangeM:480}},costProfile:{relativeGpuCost:1,relativeCpuCost:1,targetPrograms:10}}}),io=At({triplanarMicroRelief:{gpuWeight:.22,cpuWeight:.04,shaderPass:"terrain"},multiLayerWater:{gpuWeight:.24,cpuWeight:.14,shaderPass:"water"},voronoiCaustics:{gpuWeight:.16,cpuWeight:.02,shaderPass:"water"},waterfallFoamPass:{gpuWeight:.09,cpuWeight:.05,shaderPass:"waterfall"},doubleRainbow:{gpuWeight:.05,cpuWeight:.04,shaderPass:"atmosphere"},localPostBloom:{gpuWeight:.18,cpuWeight:.08,shaderPass:"postprocess"}});function ut(t){if(t==null||t==="")return Mt;if(typeof t=="number")return t<=0?he.LOW:t>=2?he.HIGH:he.MEDIUM;const e=String(t).trim().toUpperCase();return e==="LOW"||e==="L"||e==="0"?he.LOW:e==="HIGH"||e==="H"||e==="ULTRA"||e==="2"?he.HIGH:e==="MEDIUM"||e==="MED"||e==="STANDARD"||e==="BALANCED"||e==="M"||e==="1"?he.MEDIUM:Mt}C(ut,"normalizeShaderQualityTier");function Fa(t){let e=0;if(!t||typeof t!="object")return e;for(const a of nt)t[a]===!0&&(e|=Ma[a]);return e}C(Fa,"computeFeatureMask");function Ra(t){return`0x${(Number.isInteger(t)?t&63:0).toString(16).padStart(2,"0")}`}C(Ra,"formatFeatureMask");function Aa(t,e,a=null){const o=ut(t),r=No[o],i={[`SHADER_QUALITY_TIER_${o}`]:1,SHADER_QUALITY_LEVEL:r.level};for(const s of nt)e&&e[s]===!0&&(i[wa[s]]=1);if(a&&typeof a=="object")for(const[s,n]of Object.entries(a))n===!1||n===null||n===void 0||(i[s]=n);return Object.freeze(i)}C(Aa,"buildStaticShaderDefines");function so(t=Mt,e=null){let a=Mt,o=null;t&&typeof t=="object"?(a=ut(t.tier??t.qualityTier),o=t.features||t.featureOverrides||null):a=ut(t);const r=No[a],i={};for(const h of nt){let y=r.features[h];o&&typeof o[h]=="boolean"&&(y=o[h]),e&&typeof e[h]=="boolean"&&(y=e[h]),i[h]=!!y}const s=Fa(i),n=Ra(s),l=Aa(a,i),f={...r.terrain,microReliefStartM:i.triplanarMicroRelief?r.terrain.microReliefStartM||24:0,microReliefEndM:i.triplanarMicroRelief?r.terrain.microReliefEndM||48:0,enableTriplanarMicroRelief:i.triplanarMicroRelief},m={...r.water,maxLayers:i.multiLayerWater?4:1,enableFourLayerFocalOnly:i.multiLayerWater,enableVoronoiCaustics:i.voronoiCaustics,causticsFadeStartM:i.voronoiCaustics?r.water.causticsFadeStartM||12:0,causticsFadeEndM:i.voronoiCaustics?r.water.causticsFadeEndM||34:0,causticsMaxDepthM:i.voronoiCaustics?r.water.causticsMaxDepthM||1.85:0,specularClamp:{...r.water.specularClamp}},c={waterfall:{...r.effects.waterfall,enableFoamPass:i.waterfallFoamPass,enableMistCloud:i.waterfallFoamPass&&r.effects.waterfall.enableMistCloud!==!1?!0:i.waterfallFoamPass,enableSplashSheath:i.waterfallFoamPass&&a===he.HIGH},rainbow:{...r.effects.rainbow,enabled:r.effects.rainbow.enabled||i.doubleRainbow,allowPrimaryArc:r.effects.rainbow.allowPrimaryArc||i.doubleRainbow,allowSecondaryArc:i.doubleRainbow,maxOpacity:i.doubleRainbow?Math.max(r.effects.rainbow.maxOpacity,.22):r.effects.rainbow.maxOpacity,secondaryOpacityScale:i.doubleRainbow?r.effects.rainbow.secondaryOpacityScale||.36:0,maxRangeM:r.effects.rainbow.enabled||i.doubleRainbow?r.effects.rainbow.maxRangeM||240:0},bloom:{...r.effects.bloom,enabled:i.localPostBloom,strength:i.localPostBloom?r.effects.bloom.strength||.14:0,radius:i.localPostBloom?r.effects.bloom.radius||.28:0,threshold:r.effects.bloom.threshold||.95},aurora:{...r.effects.aurora}};let u=.28+r.level*.08,v=.38+r.level*.1;for(const h of nt)i[h]&&(u+=io[h].gpuWeight,v+=io[h].cpuWeight);return At({tier:a,level:r.level,performanceTier:r.performanceTier,features:i,featureMask:s,featureMaskHex:n,defines:l,terrain:f,water:m,effects:c,costProfile:{relativeGpuCost:Number(Math.min(1.5,u).toFixed(4)),relativeCpuCost:Number(Math.min(1.5,v).toFixed(4)),enabledFeatureCount:nt.filter(h=>i[h]).length}})}C(so,"resolveShaderQualityConfig");const lt=new Set(Ca);function ct(t,e){if(!t||!Object.prototype.hasOwnProperty.call(t,e))return!1;const a=t[e];return a!==!1&&a!==void 0&&a!==null}C(ct,"isMacroDefined");function wt(t,e,a){const o=t.trim(),r=/^defined\s*\(\s*([A-Za-z_][A-Za-z0-9_]*)\s*\)$/.exec(o);if(r){const n=r[1];return!a&&!lt.has(n)&&!Object.prototype.hasOwnProperty.call(e,n)?null:ct(e,n)}const i=/^!\s*defined\s*\(\s*([A-Za-z_][A-Za-z0-9_]*)\s*\)$/.exec(o);if(i){const n=i[1];return!a&&!lt.has(n)&&!Object.prototype.hasOwnProperty.call(e,n)?null:!ct(e,n)}const s=/^([A-Za-z_][A-Za-z0-9_]*)\s*(==|!=|>=|<=|>|<)\s*(-?\d+)$/.exec(o);if(s){const[,n,l,f]=s;if(!a&&!lt.has(n)&&!Object.prototype.hasOwnProperty.call(e,n))return null;const m=ct(e,n)?Number(e[n]):0,c=Number(f);if(l==="==")return m===c;if(l==="!=")return m!==c;if(l===">=")return m>=c;if(l==="<=")return m<=c;if(l===">")return m>c;if(l==="<")return m<c}if(o.includes("&&")){const n=o.split("&&");let l=!0;for(const f of n){const m=wt(f,e,a);if(m===null)l=!1;else if(m===!1)return!1}return l?!0:null}if(o.includes("||")){const n=o.split("||");let l=!0;for(const f of n){const m=wt(f,e,a);if(m===null)l=!1;else if(m===!0)return!0}return l?!1:null}return null}C(wt,"evalSimpleIfExpr");function nr(t,e={},a={}){const o=!!a.resolveAllMacros,r=String(t||"").split(`
`),i=[],s=[],n=C(()=>s.length===0?!0:s[s.length-1].active,"isCurrentlyActive");for(const l of r){const f=l.trim(),m=/^#\s*ifdef\s+([A-Za-z_][A-Za-z0-9_]*)/.exec(f),c=/^#\s*ifndef\s+([A-Za-z_][A-Za-z0-9_]*)/.exec(f),u=!m&&!c?/^#\s*if\s+(.+)$/.exec(f):null,v=/^#\s*elif\s+(.+)$/.exec(f),h=/^#\s*else\b/.exec(f),y=/^#\s*endif\b/.exec(f);if(m||c||u){const b=n();let x=null;if(m){const S=m[1];(o||lt.has(S)||Object.prototype.hasOwnProperty.call(e,S))&&(x=ct(e,S))}else if(c){const S=c[1];(o||lt.has(S)||Object.prototype.hasOwnProperty.call(e,S))&&(x=!ct(e,S))}else u&&(x=wt(u[1],e,o));if(x===null)s.push({managed:!1,parentActive:b,branchTaken:!1,active:b}),b&&i.push(l);else{const S=b&&x;s.push({managed:!0,parentActive:b,branchTaken:x,active:S})}continue}if(v&&s.length>0){const b=s[s.length-1];if(!b.managed)b.parentActive&&i.push(l);else if(b.branchTaken||!b.parentActive)b.active=!1;else{const S=!!wt(v[1],e,o);b.branchTaken=S,b.active=b.parentActive&&S}continue}if(h&&s.length>0){const b=s[s.length-1];b.managed?(b.active=b.parentActive&&!b.branchTaken,b.branchTaken=!0):b.parentActive&&i.push(l);continue}if(y&&s.length>0){const b=s.pop();!b.managed&&b.parentActive&&i.push(l);continue}n()&&i.push(l)}return i.join(`
`)}C(nr,"preprocessGlslWithDefines");const Wa="route_c_v1",te=Object.freeze({VOXEL_STRUCTURE:"VOXEL_STRUCTURE",FLUID_WATER:"FLUID_WATER",ATMOSPHERE_FOG:"ATMOSPHERE_FOG",SOFT_CLOTH:"SOFT_CLOTH",FACIAL_EXPRESSION:"FACIAL_EXPRESSION",SPELL_VFX:"SPELL_VFX"}),zo=Object.freeze(Object.values(te));Object.freeze([te.FLUID_WATER,te.ATMOSPHERE_FOG,te.SOFT_CLOTH,te.FACIAL_EXPRESSION,te.SPELL_VFX]);const Ta=new Set(zo),Da=new Set(ea),ka=/\bblur\s*\(/i;function Bo(t){if(!t||typeof t!="object")return t;Object.freeze(t);for(const e of Object.values(t))e&&typeof e=="object"&&!Object.isFrozen(e)&&Bo(e);return t}C(Bo,"deepFreeze");const _a=Bo({[te.VOXEL_STRUCTURE]:{domain:te.VOXEL_STRUCTURE,strictVoxel:!0,allowSmoothPrimitives:!1,allowedGeometryTypes:["BufferGeometry","BoxGeometry"],allowedMaterialTypes:["MeshStandardMaterial","MeshLambertMaterial","MeshBasicMaterial","ShaderMaterial"],maxTriangles:5e4,maxVertices:65e3,maxDrawCalls:16,maxTransparentPasses:1,forbidCssBlur:!0,requiresDisposalTracking:!1,description:"Strict micro-voxel solid structures: terrain, buildings, stone, props, furniture, and rigid character bodies/armor."},[te.FLUID_WATER]:{domain:te.FLUID_WATER,strictVoxel:!1,allowSmoothPrimitives:!0,allowedGeometryTypes:["BufferGeometry","PlaneGeometry","CylinderGeometry","CircleGeometry","RingGeometry"],allowedMaterialTypes:["ShaderMaterial","MeshStandardMaterial","SpriteMaterial","MeshBasicMaterial"],maxTriangles:12e3,maxVertices:16e3,maxDrawCalls:16,maxTransparentPasses:16,forbidCssBlur:!0,requiresDisposalTracking:!0,description:"Continuous fluid surfaces: Flow Map rivers, lakes, ocean swells, curved waterfall ribbons, and plunge splash mist."},[te.ATMOSPHERE_FOG]:{domain:te.ATMOSPHERE_FOG,strictVoxel:!1,allowSmoothPrimitives:!0,allowedGeometryTypes:["BufferGeometry","PlaneGeometry","ConeGeometry","CylinderGeometry","CircleGeometry"],allowedMaterialTypes:["ShaderMaterial","SpriteMaterial","PointsMaterial","MeshBasicMaterial","MeshLambertMaterial"],maxTriangles:8e3,maxVertices:16e3,maxDrawCalls:12,maxTransparentPasses:12,forbidCssBlur:!0,requiresDisposalTracking:!0,description:"Continuous atmospheric media: 3-tier height fog volumes, valley mist bands, sun shafts, and instanced GPU weather fields."},[te.SOFT_CLOTH]:{domain:te.SOFT_CLOTH,strictVoxel:!1,allowSmoothPrimitives:!0,allowedGeometryTypes:["BufferGeometry","PlaneGeometry"],allowedMaterialTypes:["MeshStandardMaterial","MeshLambertMaterial","MeshBasicMaterial","ShaderMaterial"],maxTriangles:1024,maxVertices:1024,maxDrawCalls:2,maxTransparentPasses:1,forbidCssBlur:!0,requiresDisposalTracking:!0,description:"Constrained Verlet/spring ribbon grids for capes, skirt hems, scarves, banners, and secondary hair strands."},[te.FACIAL_EXPRESSION]:{domain:te.FACIAL_EXPRESSION,strictVoxel:!1,allowSmoothPrimitives:!0,allowedGeometryTypes:["BufferGeometry","PlaneGeometry","CircleGeometry","RingGeometry"],allowedMaterialTypes:["MeshBasicMaterial","MeshStandardMaterial","MeshLambertMaterial","ShaderMaterial"],maxTriangles:256,maxVertices:512,maxDrawCalls:16,maxTransparentPasses:6,forbidCssBlur:!0,requiresDisposalTracking:!0,description:"Lightweight independent facial expression overlays: eyes, irises, eyelids, brows, catchlights, and mouths."},[te.SPELL_VFX]:{domain:te.SPELL_VFX,strictVoxel:!1,allowSmoothPrimitives:!0,allowedGeometryTypes:["BufferGeometry","PlaneGeometry","RingGeometry","CircleGeometry","SphereGeometry","CylinderGeometry","ConeGeometry","TubeGeometry"],allowedMaterialTypes:["ShaderMaterial","MeshBasicMaterial","PointsMaterial","SpriteMaterial","LineBasicMaterial"],maxTriangles:4096,maxVertices:6144,maxDrawCalls:10,maxTransparentPasses:8,forbidCssBlur:!0,requiresDisposalTracking:!0,description:"Stylized spell language primitives: arcane ribbons, ward shields, ground sigil rings, and impact pulses."}});function Ct(t){return typeof t=="string"&&Ta.has(t)}C(Ct,"isValidRenderDomain");function Ha(t){return Ct(t)?_a[t]:null}C(Ha,"getRenderDomainPolicy");function Ea(t){if(!t||typeof t!="object")return null;const e=t.userData?.renderDomain??t.renderDomain??null;return Ct(e)?e:null}C(Ea,"getObjectRenderDomain");function Na(t){const e=new Set,a=new Set,o=new Set,r=C(s=>{if(!(!s||typeof s!="object")){a.add(s);for(const n of["map","alphaMap","normalMap","roughnessMap","emissiveMap"]){const l=s[n];l&&l.isTexture&&o.add(l)}if(s.uniforms&&typeof s.uniforms=="object")for(const n of Object.values(s.uniforms))n&&n.value&&n.value.isTexture&&o.add(n.value)}},"inspectMat"),i=C(s=>{if(!(!s||typeof s!="object")){if(s.geometry&&typeof s.geometry=="object"&&e.add(s.geometry),Array.isArray(s.material))for(const n of s.material)r(n);else s.material&&r(s.material);if(Array.isArray(s.children))for(const n of s.children)i(n)}},"visit");return i(t),{geometries:e,materials:a,textures:o}}C(Na,"collectDisposableResources");function Xt(t,e,a={}){if(!t||typeof t!="object")throw new TypeError("tagRenderDomain requires a valid Object3D or descriptor object");if(!Ct(e))throw new RangeError(`Unknown renderDomain "${String(e)}". Expected one of: ${zo.join(", ")}`);const o=a.propagate!==!1,r=a.overwriteChildren===!0,i=a.trackDisposal!==!1,s=a.metadata&&typeof a.metadata=="object"?a.metadata:null,n=C((l,f)=>{if(!(!l||typeof l!="object")&&((!l.userData||typeof l.userData!="object")&&(l.userData={}),(f||r||!Ct(l.userData.renderDomain))&&(l.userData.renderDomain=e,l.userData.routeCVersion=Wa,s&&(l.userData.renderDomainMeta={...s})),o&&Array.isArray(l.children)))for(const m of l.children)n(m,!1)},"applyTag");if(n(t,!0),i){const l=Na(t);t.userData.disposable=!0,t.userData.hybridDisposal={domain:e,trackedGeometries:l.geometries.size,trackedMaterials:l.materials.size,trackedTextures:l.textures.size,disposed:!1}}return t}C(Xt,"tagRenderDomain");function Zt(t=null){const e=new Set,a=new Set,o=new Set,r=new Set;let i=!1;return{domain:t,get disposed(){return i},trackGeometry(s){return s&&typeof s.dispose=="function"&&e.add(s),s},trackMaterial(s){return s&&typeof s.dispose=="function"&&a.add(s),s},trackTexture(s){return s&&typeof s.dispose=="function"&&o.add(s),s},onDispose(s){return typeof s=="function"&&r.add(s),s},getCounts(){return{geometries:e.size,materials:a.size,textures:o.size,disposed:i}},dispose(){if(i)return{geometriesDisposed:0,materialsDisposed:0,texturesDisposed:0};i=!0;let s=0,n=0,l=0;for(const f of r)f();r.clear();for(const f of e)f.dispose(),s+=1;e.clear();for(const f of a)f.dispose(),n+=1;a.clear();for(const f of o)f.dispose(),l+=1;return o.clear(),{geometriesDisposed:s,materialsDisposed:n,texturesDisposed:l}}}}C(Zt,"createDisposalRegistry");function za(t){return!t||typeof t!="object"?"UnknownGeometry":typeof t.type=="string"&&t.type.length>0?t.type:t.constructor&&typeof t.constructor.name=="string"?t.constructor.name:"UnknownGeometry"}C(za,"getGeometryTypeName");function Ba(t){return!t||typeof t!="object"?"UnknownMaterial":typeof t.type=="string"&&t.type.length>0?t.type:t.constructor&&typeof t.constructor.name=="string"?t.constructor.name:"UnknownMaterial"}C(Ba,"getMaterialTypeName");function Ia(t){if(t.isSprite)return{triangles:2,vertices:4};const e=t.geometry;if(!e||typeof e!="object")return{triangles:0,vertices:0};const a=e.attributes?.position,o=a&&Number.isFinite(a.count)?a.count:0;let r=0;e.index&&Number.isFinite(e.index.count)?r=Math.floor(e.index.count/3):t.isPoints||t.isLine?r=0:r=Math.floor(o/3);const i=t.isInstancedMesh&&Number.isFinite(t.count)&&t.count>=0?t.count:1;return{triangles:r*i,vertices:o*(t.isInstancedMesh,1),effectiveVertices:o*i}}C(Ia,"countGeometryStats");function Je(t,e,a,o=new WeakSet){if(t==null)return!1;if(typeof t=="string")return ka.test(t)?(a.push({path:e,code:"CSS_BLUR_FORBIDDEN",message:`CSS blur filter ("${t}") is strictly forbidden across all Route C render domains`}),!0):!1;if(typeof t!="object"||o.has(t)||(o.add(t),ArrayBuffer.isView(t)||t.isBufferGeometry||t.isTexture))return!1;let r=!1;if(Array.isArray(t)){for(let i=0;i<t.length;i+=1)Je(t[i],`${e}[${i}]`,a,o)&&(r=!0);return r}for(const i of["filter","backdropFilter","webkitBackdropFilter","cssFilter","style","cssStyle"])i in t&&Je(t[i],`${e}.${i}`,a,o)&&(r=!0);return r}C(Je,"detectCssBlurViolation");function lr(t,e=void 0,a={}){const o=[],r=e??Ea(t),i=Ha(r),s={meshCount:0,drawCalls:0,triangles:0,vertices:0,transparentPasses:0,geometryTypes:[],materialTypes:[],hasDisposalTracking:!1,usesCssBlur:!1};if(!t||typeof t!="object")return o.push({path:"object3D",code:"INVALID_OBJECT3D",message:"validateMeshByRenderDomain requires a non-null Object3D or geometry descriptor"}),{ok:!1,domain:r??null,policy:i,errors:o,stats:s};if(!i)return o.push({path:"renderDomain",code:"UNKNOWN_RENDER_DOMAIN",message:`Unregistered or missing renderDomain "${String(r)}". Unknown domains are rejected by default.`}),{ok:!1,domain:r??null,policy:null,errors:o,stats:s};const n=Number.isFinite(a.maxTriangles)?a.maxTriangles:i.maxTriangles,l=Number.isFinite(a.maxVertices)?a.maxVertices:i.maxVertices,f=Number.isFinite(a.maxDrawCalls)?a.maxDrawCalls:i.maxDrawCalls,m=Number.isFinite(a.maxTransparentPasses)?a.maxTransparentPasses:i.maxTransparentPasses,c=typeof a.requireDisposalTracking=="boolean"?a.requireDisposalTracking:i.requiresDisposalTracking,u=new Set(i.allowedGeometryTypes),v=new Set(i.allowedMaterialTypes),h=new Set,y=new Set;if(Je(a,"opts",o)&&(s.usesCssBlur=!0),s.hasDisposalTracking=!!(typeof t.dispose=="function"||t.userData?.disposable===!0||t.userData?.hybridDisposal&&typeof t.userData.hybridDisposal=="object"||a.disposalTracker),!!!(t.isObject3D||t.isMesh||t.isSprite||t.isPoints||t.isLine||Array.isArray(t.children))){if(i.strictVoxel){const S=eo(t,"descriptor");S.ok||o.push(...S.errors)}return Je(t,"descriptor",o)&&(s.usesCssBlur=!0),c&&!s.hasDisposalTracking&&o.push({path:"descriptor.disposal",code:"MISSING_DISPOSAL_TRACKING",message:`Domain "${r}" requires explicit GPU disposal tracking (tag via tagRenderDomain or provide dispose())`}),{ok:o.length===0,domain:r,policy:i,errors:o,stats:s}}const x=C((S,M)=>{if(!S||typeof S!="object")return;if(S.userData&&Je(S.userData,`${M}.userData`,o)&&(s.usesCssBlur=!0),!!(S.isMesh||S.isInstancedMesh||S.isSprite||S.isPoints||S.isLine)){s.meshCount+=1,s.drawCalls+=1;const g=S.isSprite?"PlaneGeometry":za(S.geometry);h.add(g);const A=Ia(S);if(s.triangles+=A.triangles,s.vertices+=A.vertices,i.strictVoxel){const d={geometryType:g,constructorName:S.geometry?.constructor?.name||"",usesSmoothPrimitives:S.userData?.usesSmoothPrimitives===!0,geometryMode:S.userData?.geometryMode||"",geometryPrimitives:S.userData?.geometryPrimitives||[]},W=eo(d,`${M}.geometry`);W.ok?Da.has(g)&&o.push({path:`${M}.geometry`,code:"SMOOTH_PRIMITIVE_FORBIDDEN",message:`Smooth primitive "${g}" is forbidden in VOXEL_STRUCTURE`}):o.push(...W.errors)}else u.has(g)||o.push({path:`${M}.geometry`,code:"GEOMETRY_NOT_WHITELISTED",message:`Geometry type "${g}" is not whitelisted for render domain "${r}" (allowed: ${i.allowedGeometryTypes.join(", ")})`});const w=Array.isArray(S.material)?S.material:S.material?[S.material]:[];for(let d=0;d<w.length;d+=1){const W=w[d],D=w.length>1?`${M}.material[${d}]`:`${M}.material`,H=Ba(W);y.add(H),v.has(H)||o.push({path:D,code:"MATERIAL_NOT_WHITELISTED",message:`Material type "${H}" is not whitelisted for render domain "${r}"`}),W&&W.transparent===!0&&(s.transparentPasses+=1),W&&typeof W.opacity=="number"&&!Number.isFinite(W.opacity)&&o.push({path:`${D}.opacity`,code:"INVALID_MATERIAL_OPACITY",message:"Material opacity must be a finite number"}),W&&W.userData&&Je(W.userData,`${D}.userData`,o)&&(s.usesCssBlur=!0)}}if(Array.isArray(S.children))for(let g=0;g<S.children.length;g+=1){const A=S.children[g],w=A?.name?`${M}.${A.name}`:`${M}.children[${g}]`;x(A,w)}},"walk");return x(t,t.name||"root"),s.geometryTypes=Array.from(h),s.materialTypes=Array.from(y),s.triangles>n&&o.push({path:"budget.triangles",code:"OVER_TRIANGLE_BUDGET",message:`Mesh triangle count (${s.triangles}) exceeds domain "${r}" cap (${n})`}),s.vertices>l&&o.push({path:"budget.vertices",code:"OVER_VERTEX_BUDGET",message:`Mesh vertex count (${s.vertices}) exceeds domain "${r}" cap (${l})`}),s.drawCalls>f&&o.push({path:"budget.drawCalls",code:"OVER_DRAW_CALL_BUDGET",message:`Draw call count (${s.drawCalls}) exceeds domain "${r}" cap (${f})`}),s.transparentPasses>m&&o.push({path:"budget.transparentPasses",code:"OVER_TRANSPARENT_PASS_BUDGET",message:`Transparent pass count (${s.transparentPasses}) exceeds domain "${r}" cap (${m})`}),c&&!s.hasDisposalTracking&&o.push({path:"disposal",code:"MISSING_DISPOSAL_TRACKING",message:`Domain "${r}" requires disposal tracking (tag with tagRenderDomain or provide dispose())`}),{ok:o.length===0,domain:r,policy:i,errors:o,stats:s}}C(lr,"validateMeshByRenderDomain");const _=Object.freeze({NEUTRAL:"neutral",HAPPY:"happy",ANGRY:"angry",SURPRISED:"surprised",FOCUSED:"focused",TIRED:"tired",TALKING:"talking",INJURED:"injured"});Object.freeze(Object.values(_));const Pa=Object.freeze({neutral:_.NEUTRAL,calm:_.NEUTRAL,happy:_.HAPPY,smile:_.HAPPY,warm_smile:_.HAPPY,joy:_.HAPPY,angry:_.ANGRY,combat_glare:_.ANGRY,glare:_.ANGRY,furious:_.ANGRY,surprised:_.SURPRISED,shocked:_.SURPRISED,focused:_.FOCUSED,determined:_.FOCUSED,suspicious:_.FOCUSED,tired:_.TIRED,blink_soft:_.TIRED,sleepy:_.TIRED,talking:_.TALKING,speaking:_.TALKING,injured:_.INJURED,pain:_.INJURED,wince:_.INJURED}),R=.036,Me=6*R+.004;function Y(t){return Object.freeze({raceId:"human",headRatio:1,faceFrontZ:Me,eyeY:5.5*R,eyeSpacingX:2.55*R,eyeWidth:.068,eyeHeight:.046,irisScale:.56,pupilShape:"round",glowingEyes:!1,defaultIrisHex:3359061,scleraHex:16317180,eyelidHex:14000250,browY:7.45*R,browWidth:.082,browThickness:.017,browColorHex:3877406,browArch:0,mouthY:2.55*R,mouthZ:Me+.002,mouthWidth:.082,mouthHeight:.018,lipColorHex:9129026,hasTusks:!1,hasSnout:!1,snoutExtensionZ:0,hasBeard:!1,earEmoteScale:1,maxGazeOffsetX:.014,maxGazeOffsetY:.009,...t})}C(Y,"makeProfile");const rt=Object.freeze({human:Y({raceId:"human",defaultIrisHex:3359061,eyelidHex:14000250,browColorHex:4140320,lipColorHex:9720390}),elf:Y({raceId:"elf",headRatio:.98,eyeY:5.65*R,eyeSpacingX:2.65*R,eyeWidth:.074,eyeHeight:.044,irisScale:.58,defaultIrisHex:1096065,eyelidHex:15454387,browY:7.55*R,browWidth:.088,browThickness:.013,browColorHex:10914094,browArch:.06,mouthWidth:.076,lipColorHex:10377812,earEmoteScale:1.25}),high_elf:Y({raceId:"high_elf",headRatio:.98,eyeY:5.65*R,eyeSpacingX:2.65*R,eyeWidth:.074,eyeHeight:.044,irisScale:.58,defaultIrisHex:3718648,eyelidHex:15849920,browY:7.58*R,browWidth:.088,browThickness:.013,browColorHex:12096028,browArch:.08,mouthWidth:.074,earEmoteScale:1.25}),wood_elf:Y({raceId:"wood_elf",headRatio:.98,eyeY:5.62*R,eyeSpacingX:2.62*R,eyeWidth:.072,eyeHeight:.044,defaultIrisHex:2278750,eyelidHex:13935475,browY:7.52*R,browThickness:.014,browColorHex:3886358,browArch:.05,earEmoteScale:1.25}),drow:Y({raceId:"drow",headRatio:.98,eyeY:5.65*R,eyeSpacingX:2.65*R,eyeWidth:.074,eyeHeight:.043,pupilShape:"glowing_solid",glowingEyes:!0,defaultIrisHex:15680580,scleraHex:3874603,eyelidHex:5393512,browY:7.55*R,browThickness:.013,browColorHex:14410474,browArch:.07,lipColorHex:4537177,earEmoteScale:1.3}),dwarf:Y({raceId:"dwarf",headRatio:1.02,eyeY:5.45*R,eyeSpacingX:2.62*R,eyeWidth:.066,eyeHeight:.042,defaultIrisHex:4528643,eyelidHex:13933426,browY:7.35*R,browWidth:.092,browThickness:.024,browColorHex:8138002,browArch:-.04,mouthY:2.72*R,mouthZ:Me+.012,mouthWidth:.078,hasBeard:!0}),mountain_dwarf:Y({raceId:"mountain_dwarf",headRatio:1.02,eyeY:5.45*R,eyeSpacingX:2.64*R,eyeWidth:.066,eyeHeight:.042,defaultIrisHex:4528643,eyelidHex:13933426,browY:7.34*R,browWidth:.094,browThickness:.025,browColorHex:7022608,browArch:-.05,mouthY:2.72*R,mouthZ:Me+.012,hasBeard:!0}),hill_dwarf:Y({raceId:"hill_dwarf",headRatio:1.02,eyeY:5.46*R,eyeSpacingX:2.6*R,eyeWidth:.068,eyeHeight:.043,defaultIrisHex:11817737,eyelidHex:13011801,browY:7.36*R,browWidth:.09,browThickness:.023,browColorHex:2498847,browArch:-.02,mouthY:2.72*R,mouthZ:Me+.012,hasBeard:!0}),duergar:Y({raceId:"duergar",headRatio:1.02,eyeY:5.45*R,eyeSpacingX:2.62*R,eyeWidth:.066,eyeHeight:.041,pupilShape:"glowing_solid",glowingEyes:!0,defaultIrisHex:14870768,scleraHex:4674921,eyelidHex:6583435,browY:7.34*R,browWidth:.094,browThickness:.024,browColorHex:13358561,browArch:-.06,mouthY:2.72*R,mouthZ:Me+.012,lipColorHex:4674921,hasBeard:!0}),tiefling:Y({raceId:"tiefling",headRatio:1,eyeY:5.55*R,eyeSpacingX:2.6*R,eyeWidth:.072,eyeHeight:.044,pupilShape:"glowing_solid",glowingEyes:!0,defaultIrisHex:16498468,scleraHex:4528643,eyelidHex:12131356,browY:7.48*R,browWidth:.088,browThickness:.016,browColorHex:1579035,browArch:.09,lipColorHex:8330525,earEmoteScale:1.15}),dragonborn:Y({raceId:"dragonborn",headRatio:.97,faceFrontZ:Me+.014,eyeY:5.75*R,eyeSpacingX:2.95*R,eyeWidth:.07,eyeHeight:.042,pupilShape:"slit_vertical",glowingEyes:!0,defaultIrisHex:16436245,scleraHex:4528643,eyelidHex:12131356,browY:7.55*R,browWidth:.092,browThickness:.022,browColorHex:7017492,browArch:-.06,mouthY:2.35*R,mouthZ:Me+.165,mouthWidth:.112,mouthHeight:.022,lipColorHex:4524554,hasSnout:!0,snoutExtensionZ:.165,maxGazeOffsetX:.012,maxGazeOffsetY:.008}),half_orc:Y({raceId:"half_orc",headRatio:.96,faceFrontZ:Me+.006,eyeY:5.45*R,eyeSpacingX:2.7*R,eyeWidth:.068,eyeHeight:.041,defaultIrisHex:14251782,scleraHex:16117985,eyelidHex:6060626,browY:7.28*R,browWidth:.096,browThickness:.025,browColorHex:1841431,browArch:-.07,mouthY:2.35*R,mouthZ:Me+.028,mouthWidth:.098,mouthHeight:.021,lipColorHex:3886900,hasTusks:!0}),halfling:Y({raceId:"halfling",headRatio:1.08,eyeY:5.4*R,eyeSpacingX:2.45*R,eyeWidth:.074,eyeHeight:.052,irisScale:.62,defaultIrisHex:1409085,eyelidHex:14857359,browY:7.45*R,browWidth:.078,browThickness:.016,browColorHex:7025165,browArch:.04,mouthY:2.55*R,mouthWidth:.076,lipColorHex:10574159,maxGazeOffsetX:.015,maxGazeOffsetY:.011}),gnome:Y({raceId:"gnome",headRatio:1.1,eyeY:5.42*R,eyeSpacingX:2.48*R,eyeWidth:.078,eyeHeight:.054,irisScale:.64,defaultIrisHex:165063,eyelidHex:15055001,browY:7.52*R,browWidth:.082,browThickness:.017,browColorHex:11817737,browArch:.07,mouthY:2.52*R,mouthWidth:.076,lipColorHex:10902610,maxGazeOffsetX:.016,maxGazeOffsetY:.011}),half_elf:Y({raceId:"half_elf",headRatio:.99,eyeY:5.58*R,eyeSpacingX:2.6*R,eyeWidth:.072,eyeHeight:.046,irisScale:.58,defaultIrisHex:889992,eyelidHex:15122074,browY:7.5*R,browWidth:.085,browThickness:.015,browColorHex:4528643,browArch:.04,mouthWidth:.078,earEmoteScale:1.15}),githyanki:Y({raceId:"githyanki",headRatio:.98,eyeY:5.65*R,eyeSpacingX:2.48*R,eyeWidth:.07,eyeHeight:.04,irisScale:.54,defaultIrisHex:16436245,scleraHex:16710083,eyelidHex:10725464,browY:7.46*R,browWidth:.084,browThickness:.014,browColorHex:4528643,browArch:.06,mouthY:2.5*R,mouthWidth:.072,lipColorHex:7041076}),aasimar:Y({raceId:"aasimar",headRatio:.99,eyeY:5.56*R,eyeSpacingX:2.56*R,eyeWidth:.072,eyeHeight:.046,pupilShape:"celestial_halo",glowingEyes:!0,defaultIrisHex:16707722,scleraHex:16776171,eyelidHex:16114120,browY:7.5*R,browWidth:.084,browThickness:.015,browColorHex:13936955,browArch:.03,lipColorHex:11035738}),goliath:Y({raceId:"goliath",headRatio:.95,eyeY:5.55*R,eyeSpacingX:2.68*R,eyeWidth:.066,eyeHeight:.04,defaultIrisHex:3718648,eyelidHex:9741240,browY:7.36*R,browWidth:.094,browThickness:.023,browColorHex:3359061,browArch:-.05,mouthY:2.48*R,mouthWidth:.088,lipColorHex:6583435}),beastkin_silverwolf_vanguard:Y({raceId:"beastkin_silverwolf_vanguard",headRatio:.99,eyeY:5.56*R,eyeSpacingX:2.58*R,eyeWidth:.074,eyeHeight:.045,pupilShape:"slit_vertical",defaultIrisHex:3718648,eyelidHex:15454905,browY:7.48*R,browWidth:.086,browThickness:.016,browColorHex:9148584,browArch:.03,mouthWidth:.08,earEmoteScale:1.5}),beastkin_ambercat_scout:Y({raceId:"beastkin_ambercat_scout",headRatio:1.02,eyeY:5.5*R,eyeSpacingX:2.52*R,eyeWidth:.078,eyeHeight:.05,irisScale:.62,pupilShape:"slit_vertical",defaultIrisHex:15381256,eyelidHex:15848890,browY:7.5*R,browWidth:.08,browThickness:.014,browColorHex:10116130,browArch:.06,mouthY:2.52*R,mouthWidth:.072,lipColorHex:10902610,earEmoteScale:1.6,maxGazeOffsetX:.016,maxGazeOffsetY:.01}),half_elf_leyline_scholar:Y({raceId:"half_elf_leyline_scholar",headRatio:.99,eyeY:5.6*R,eyeSpacingX:2.6*R,eyeWidth:.074,eyeHeight:.046,irisScale:.6,defaultIrisHex:3003583,eyelidHex:15915716,browY:7.54*R,browWidth:.084,browThickness:.013,browColorHex:9741240,browArch:.05,mouthWidth:.076,earEmoteScale:1.25}),hearth_dwarf_gourmet_smith:Y({raceId:"hearth_dwarf_gourmet_smith",headRatio:1.02,eyeY:5.45*R,eyeSpacingX:2.64*R,eyeWidth:.068,eyeHeight:.043,defaultIrisHex:4528643,eyelidHex:13801326,browY:7.36*R,browWidth:.094,browThickness:.024,browColorHex:6041624,browArch:.01,mouthY:2.74*R,mouthZ:Me+.014,mouthWidth:.082,hasBeard:!0}),otherworld_star_traveler:Y({raceId:"otherworld_star_traveler",headRatio:1,eyeY:5.54*R,eyeSpacingX:2.54*R,eyeWidth:.072,eyeHeight:.048,irisScale:.6,defaultIrisHex:5209260,eyelidHex:15585464,browY:7.48*R,browWidth:.082,browThickness:.015,browColorHex:2303792,browArch:.02,mouthWidth:.078}),tabaxi:Y({raceId:"tabaxi",headRatio:1.01,eyeY:5.52*R,eyeSpacingX:2.54*R,eyeWidth:.078,eyeHeight:.05,pupilShape:"slit_vertical",defaultIrisHex:15381256,eyelidHex:14261074,browColorHex:8145437,mouthZ:Me+.016,earEmoteScale:1.6}),lizardfolk:Y({raceId:"lizardfolk",headRatio:.98,faceFrontZ:Me+.012,eyeY:5.7*R,eyeSpacingX:2.88*R,eyeWidth:.068,eyeHeight:.042,pupilShape:"slit_vertical",defaultIrisHex:14251782,scleraHex:16707722,eyelidHex:5078031,browY:7.45*R,browColorHex:3560212,mouthY:2.38*R,mouthZ:Me+.115,mouthWidth:.104,lipColorHex:2900496,hasSnout:!0,snoutExtensionZ:.115}),goblin:Y({raceId:"goblin",headRatio:1.06,eyeY:5.5*R,eyeSpacingX:2.6*R,eyeWidth:.076,eyeHeight:.048,pupilShape:"slit_vertical",glowingEyes:!0,defaultIrisHex:16436245,scleraHex:7421714,eyelidHex:6660877,browY:7.36*R,browColorHex:4153874,browArch:-.08,mouthY:2.4*R,mouthWidth:.096,lipColorHex:3032332,earEmoteScale:1.5}),automaton:Y({raceId:"automaton",headRatio:1,eyeY:5.55*R,eyeSpacingX:2.58*R,eyeWidth:.068,eyeHeight:.04,pupilShape:"mechanical_aperture",glowingEyes:!0,defaultIrisHex:3718648,scleraHex:1976635,eyelidHex:9741240,browY:7.42*R,browWidth:.084,browThickness:.018,browColorHex:4674921,mouthY:2.5*R,mouthWidth:.086,mouthHeight:.014,lipColorHex:3359061})}),La=Object.freeze({heartlands_human:"human",cormyr_noble_human:"human",shield_dwarf:"mountain_dwarf",gold_dwarf:"hill_dwarf",asmodeus_tiefling:"tiefling",mephistopheles_tiefling:"tiefling",zariel_tiefling:"tiefling",red_dragonborn:"dragonborn",blue_dragonborn:"dragonborn",silver_dragonborn:"dragonborn",bronze_dragonborn:"dragonborn",orc:"half_orc",hobgoblin:"half_orc",bugbear:"half_orc",gnoll:"dragonborn",lightfoot_halfling:"halfling",strongheart_halfling:"halfling",rock_gnome:"gnome",forest_gnome:"gnome",deep_gnome:"gnome",kobold:"lizardfolk",high_half_elf:"half_elf",wood_half_elf:"half_elf",drow_half_elf:"half_elf",protector_aasimar:"aasimar",frostfang_silverwolf:"beastkin_silverwolf_vanguard",silverwolf_beastkin:"beastkin_silverwolf_vanguard",sunwhisker_ambercat:"beastkin_ambercat_scout",ambercat_beastkin:"beastkin_ambercat_scout",feline:"beastkin_ambercat_scout",aurora_starleaf_half_elf:"half_elf_leyline_scholar",adamant_wok_hearth_dwarf:"hearth_dwarf_gourmet_smith",summoned_star_drifter:"otherworld_star_traveler",goblinoid:"goblin",warforged:"automaton"});function Ga(t,e=null){const a=C(o=>{if(typeof o!="string")return null;const r=o.trim().toLowerCase();if(!r)return null;if(Object.prototype.hasOwnProperty.call(rt,r))return rt[r];const i=La[r];return i&&Object.prototype.hasOwnProperty.call(rt,i)?rt[i]:null},"tryKey");return a(e)||a(t)||rt.human}C(Ga,"resolveRaceFacialProfile");function Oa(t){if(typeof t!="string")return _.NEUTRAL;const e=t.trim().toLowerCase();return Pa[e]||_.NEUTRAL}C(Oa,"normalizeExpressionState");const _t=Object.freeze({[_.NEUTRAL]:Object.freeze({upperLidClose:.04,lowerLidRaise:0,browYOffset:0,browTiltRad:0,irisScaleMul:1,mouthWidthScale:1,mouthHeightScale:1,mouthYOffset:0,mouthCornerLift:0,mouthOpenAmount:0}),[_.HAPPY]:Object.freeze({upperLidClose:.14,lowerLidRaise:.34,browYOffset:.008,browTiltRad:.08,irisScaleMul:1.04,mouthWidthScale:1.24,mouthHeightScale:1.25,mouthYOffset:.005,mouthCornerLift:.18,mouthOpenAmount:.25}),[_.ANGRY]:Object.freeze({upperLidClose:.28,lowerLidRaise:.24,browYOffset:-.011,browTiltRad:-.34,irisScaleMul:.9,mouthWidthScale:1.06,mouthHeightScale:1.3,mouthYOffset:-.004,mouthCornerLift:-.22,mouthOpenAmount:.35}),[_.SURPRISED]:Object.freeze({upperLidClose:-.18,lowerLidRaise:-.1,browYOffset:.018,browTiltRad:.14,irisScaleMul:.86,mouthWidthScale:.72,mouthHeightScale:2.4,mouthYOffset:-.006,mouthCornerLift:0,mouthOpenAmount:.92}),[_.FOCUSED]:Object.freeze({upperLidClose:.22,lowerLidRaise:.2,browYOffset:-.006,browTiltRad:-.16,irisScaleMul:.96,mouthWidthScale:.88,mouthHeightScale:.85,mouthYOffset:0,mouthCornerLift:-.04,mouthOpenAmount:0}),[_.TIRED]:Object.freeze({upperLidClose:.56,lowerLidRaise:.14,browYOffset:-.005,browTiltRad:.16,irisScaleMul:.94,mouthWidthScale:.86,mouthHeightScale:1.1,mouthYOffset:-.003,mouthCornerLift:-.1,mouthOpenAmount:.12}),[_.TALKING]:Object.freeze({upperLidClose:.06,lowerLidRaise:.05,browYOffset:.005,browTiltRad:.05,irisScaleMul:1,mouthWidthScale:.96,mouthHeightScale:1.85,mouthYOffset:-.003,mouthCornerLift:.04,mouthOpenAmount:.65}),[_.INJURED]:Object.freeze({upperLidClose:.72,lowerLidRaise:.42,browYOffset:-.008,browTiltRad:.28,irisScaleMul:.88,mouthWidthScale:1.12,mouthHeightScale:1.65,mouthYOffset:-.005,mouthCornerLift:-.26,mouthOpenAmount:.55})});function Va(t){let e=(Number.isFinite(t)?Math.floor(t):1337)>>>0;return C(function(){e=e+1831565813>>>0;let o=Math.imul(e^e>>>15,1|e);return o=o+Math.imul(o^o>>>7,61|o)^o,((o^o>>>14)>>>0)/4294967296},"nextRand")}C(Va,"createMulberry32$1");function Ae(t,e,a){return Number.isFinite(t)?t<e?e:t>a?a:t:e}C(Ae,"clamp$2");function ge(t,e,a){return t+(e-t)*a}C(ge,"lerp");const Kt=class Kt{constructor(e={}){this.profile=Ga(e.raceId,e.subraceId),this.raceId=this.profile.raceId,this.requestedRaceId=e.raceId||this.raceId,this.lodHideDistanceM=Number.isFinite(e.lodHideDistanceM)&&e.lodHideDistanceM>0?e.lodHideDistanceM:18,this.midLodDistanceM=Number.isFinite(e.midLodDistanceM)&&e.midLodDistanceM>0?e.midLodDistanceM:12,this.nearLodDistanceM=Number.isFinite(e.nearLodDistanceM)&&e.nearLodDistanceM>0?e.nearLodDistanceM:5,this._rng=Va(e.seed??7042),this._registry=Zt(te.FACIAL_EXPRESSION),this._disposed=!1,this._expression=_.NEUTRAL,this._targetIntensity=1,this._currentPose={..._t[_.NEUTRAL]},this._blendRate=Number.isFinite(e.blendRate)&&e.blendRate>0?e.blendRate:12,this._blinkDurationSec=.14,this._blinkTimerSec=this._sampleNextBlinkInterval(),this._blinkElapsedSec=-1,this._blinkAmount=0,this._blinkCount=0,this._clockSec=0,this._gazeX=0,this._gazeY=0,this._targetGazeX=0,this._targetGazeY=0,this._lodTier="NEAR",this._slotVisibility={brow:!0,eyelid:!0,mouth:!0};const a=e.irisHex??this.profile.defaultIrisHex,o=e.scleraHex??this.profile.scleraHex,r=e.skinHex??e.eyelidHex??this.profile.eyelidHex,i=e.hairHex??e.browHex??this.profile.browColorHex,s=e.lipHex??this.profile.lipColorHex;this.root=new Ye,this.root.name=`FacialExpressionLayer_${this.raceId}`,this._buildMeshes({irisHex:a,scleraHex:o,eyelidHex:r,browHex:i,lipHex:s}),Array.isArray(e.expressionSlotMask)&&this.setExpressionSlotMask(e.expressionSlotMask),Xt(this.root,te.FACIAL_EXPRESSION,{metadata:{raceId:this.raceId}}),this.root.dispose=()=>this.dispose(),this._applyPoseToMeshes()}_sampleNextBlinkInterval(){return 2.4+this._rng()*3.2}_makeFlatMat(e,a={}){const o=new qo({color:e,side:mt,transparent:!!a.transparent,opacity:a.opacity??1,polygonOffset:!0,polygonOffsetFactor:a.polygonOffsetFactor??-2,polygonOffsetUnits:a.polygonOffsetUnits??-2,depthWrite:a.depthWrite??!a.transparent});return this._registry.trackMaterial(o)}_buildMeshes({irisHex:e,scleraHex:a,eyelidHex:o,browHex:r,lipHex:i}){const s=this.profile,n=this._registry.trackGeometry(new vo(1,1));this._materials={sclera:this._makeFlatMat(a,{polygonOffsetFactor:-1,polygonOffsetUnits:-1}),iris:this._makeFlatMat(e,{polygonOffsetFactor:-2,polygonOffsetUnits:-2}),catchlight:this._makeFlatMat(16777215,{polygonOffsetFactor:-3,polygonOffsetUnits:-3}),eyelid:this._makeFlatMat(o,{polygonOffsetFactor:-4,polygonOffsetUnits:-4}),brow:this._makeFlatMat(r,{polygonOffsetFactor:-4,polygonOffsetUnits:-4}),lip:this._makeFlatMat(i,{polygonOffsetFactor:-2,polygonOffsetUnits:-2}),mouthInner:this._makeFlatMat(2757141,{polygonOffsetFactor:-3,polygonOffsetUnits:-3})},this.eyesGroup=new Ye,this.eyesGroup.name="FacialEyes",this.root.add(this.eyesGroup);const l=C((m,c)=>{const u=new Ye;u.name=`Eye_${c}`,u.position.set(m*s.eyeSpacingX,s.eyeY,s.faceFrontZ);const v=new We(n,this._materials.sclera);v.name=`Sclera_${c}`,v.scale.set(s.eyeWidth,s.eyeHeight,1),u.add(v);const h=s.pupilShape==="slit_vertical"?.52:s.pupilShape==="glowing_solid"?1.15:1,y=s.eyeWidth*s.irisScale*h,b=s.eyeHeight*s.irisScale*(s.pupilShape==="slit_vertical"?1.05:.96),x=new We(n,this._materials.iris);x.name=`Iris_${c}`,x.position.set(0,0,.0018),x.scale.set(y,b,1),u.add(x);const S=new We(n,this._materials.catchlight);S.name=`Catchlight_${c}`,S.position.set(y*.22,b*.24,.0028),S.scale.set(s.eyeWidth*.16,s.eyeHeight*.18,1),u.add(S);const M=new We(n,this._materials.eyelid);M.name=`UpperEyelid_${c}`,M.position.set(0,s.eyeHeight*.5,.0038),M.scale.set(s.eyeWidth*1.08,s.eyeHeight*.08,1),u.add(M);const p=new We(n,this._materials.eyelid);return p.name=`LowerEyelid_${c}`,p.position.set(0,-s.eyeHeight*.5,.0038),p.scale.set(s.eyeWidth*1.08,s.eyeHeight*.04,1),u.add(p),this.eyesGroup.add(u),{group:u,sclera:v,iris:x,catchlight:S,upperLid:M,lowerLid:p,irisBaseW:y,irisBaseH:b}},"buildEyeSide");this.leftEye=l(-1,"L"),this.rightEye=l(1,"R"),this.browsGroup=new Ye,this.browsGroup.name="FacialBrows",this.root.add(this.browsGroup);const f=C((m,c)=>{const u=new We(n,this._materials.brow);return u.name=`Brow_${c}`,u.position.set(m*s.eyeSpacingX,s.browY,s.faceFrontZ+.0045),u.scale.set(s.browWidth,s.browThickness,1),u.rotation.z=m*s.browArch,this.browsGroup.add(u),u},"buildBrowSide");this.leftBrow=f(-1,"L"),this.rightBrow=f(1,"R"),this.mouthGroup=new Ye,this.mouthGroup.name="FacialMouth",this.mouthGroup.position.set(0,s.mouthY,s.mouthZ),this.root.add(this.mouthGroup),this.mouthMesh=new We(n,this._materials.lip),this.mouthMesh.name="MouthLips",this.mouthMesh.scale.set(s.mouthWidth,s.mouthHeight,1),this.mouthGroup.add(this.mouthMesh),this.mouthInnerMesh=new We(n,this._materials.mouthInner),this.mouthInnerMesh.name="MouthInner",this.mouthInnerMesh.position.set(0,0,.0014),this.mouthInnerMesh.scale.set(s.mouthWidth*.72,s.mouthHeight*.45,1),this.mouthInnerMesh.visible=!1,this.mouthGroup.add(this.mouthInnerMesh)}setExpression(e,a=1,o={}){if(this._disposed)return this;if(this._expression=Oa(e),this._targetIntensity=Ae(Number.isFinite(a)?a:1,0,1),o.immediate===!0){const r=this._computeTargetPose();Object.assign(this._currentPose,r),this._applyPoseToMeshes()}return this}setGazeTarget(e,a=0){if(this._disposed)return this;if(e&&typeof e=="object"){const o=Number.isFinite(e.x)?e.x:0,r=Number.isFinite(e.y)?e.y:0,i=Number.isFinite(e.z)?Math.max(Math.abs(e.z),.25):1;this._targetGazeX=Ae(o/i,-1,1),this._targetGazeY=Ae(r/i,-1,1)}else this._targetGazeX=Ae(Number.isFinite(e)?e:0,-1,1),this._targetGazeY=Ae(Number.isFinite(a)?a:0,-1,1);return this}setExpressionSlotMask(e){if(this._disposed)return this;if(!Array.isArray(e))this._slotVisibility.brow=!0,this._slotVisibility.eyelid=!0,this._slotVisibility.mouth=!0;else{const a=new Set(e.map(o=>String(o).toLowerCase()));this._slotVisibility.brow=a.has("brow"),this._slotVisibility.eyelid=a.has("eyelid"),this._slotVisibility.mouth=a.has("mouth")}return this.browsGroup.visible=this._slotVisibility.brow,this.eyesGroup.visible=this._slotVisibility.eyelid,this.mouthGroup.visible=this._slotVisibility.mouth,this}triggerBlink(){return this._disposed?this:(this._blinkElapsedSec=0,this._blinkTimerSec=this._sampleNextBlinkInterval(),this)}attachToHead(e,a=null){return this._disposed||!e||typeof e.add!="function"?this:(e.add(this.root),a&&typeof a=="object"&&this.root.position.set(Number.isFinite(a.x)?a.x:0,Number.isFinite(a.y)?a.y:0,Number.isFinite(a.z)?a.z:0),this)}_computeTargetPose(){const e=_t[_.NEUTRAL],a=_t[this._expression]||e,o=this._targetIntensity;return{upperLidClose:ge(e.upperLidClose,a.upperLidClose,o),lowerLidRaise:ge(e.lowerLidRaise,a.lowerLidRaise,o),browYOffset:ge(e.browYOffset,a.browYOffset,o),browTiltRad:ge(e.browTiltRad,a.browTiltRad,o),irisScaleMul:ge(e.irisScaleMul,a.irisScaleMul,o),mouthWidthScale:ge(e.mouthWidthScale,a.mouthWidthScale,o),mouthHeightScale:ge(e.mouthHeightScale,a.mouthHeightScale,o),mouthYOffset:ge(e.mouthYOffset,a.mouthYOffset,o),mouthCornerLift:ge(e.mouthCornerLift,a.mouthCornerLift,o),mouthOpenAmount:ge(e.mouthOpenAmount,a.mouthOpenAmount,o)}}update(e=1/60,a={}){if(this._disposed)return this;const o=Number.isFinite(e)?Ae(e,0,.1):1/60;this._clockSec+=o;let r=null;if(Number.isFinite(a.cameraDistanceM))r=Math.max(0,a.cameraDistanceM);else if(a.cameraPos&&typeof a.cameraPos=="object"){const n=new Se;this.root.getWorldPosition(n);const l=(a.cameraPos.x??0)-n.x,f=(a.cameraPos.y??0)-n.y,m=(a.cameraPos.z??0)-n.z;r=Math.hypot(l,f,m)}if(r!==null){if(r>this.lodHideDistanceM)return this._lodTier="HIDDEN",this.root.visible=!1,this;this.root.visible=!0,r<=this.nearLodDistanceM?this._lodTier="NEAR":r<=this.midLodDistanceM?this._lodTier="MID":this._lodTier="FAR"}else this.root.visible=!0,this._lodTier="NEAR";const i=1-Math.exp(-this._blendRate*o),s=this._computeTargetPose();for(const n of Object.keys(this._currentPose))this._currentPose[n]=ge(this._currentPose[n],s[n],i);if(this._lodTier==="NEAR"){const n=1-Math.exp(-14*o);this._gazeX=ge(this._gazeX,this._targetGazeX,n),this._gazeY=ge(this._gazeY,this._targetGazeY,n)}else this._gazeX=ge(this._gazeX,0,i),this._gazeY=ge(this._gazeY,0,i);if(this._lodTier!=="FAR")if(this._blinkElapsedSec>=0)if(this._blinkElapsedSec+=o,this._blinkElapsedSec>=this._blinkDurationSec)this._blinkElapsedSec=-1,this._blinkAmount=0,this._blinkCount+=1;else{const n=this._blinkElapsedSec/this._blinkDurationSec;this._blinkAmount=n<.42?n/.42:Math.max(0,1-(n-.42)/.58)}else this._blinkTimerSec-=o,this._blinkTimerSec<=0&&(this._blinkElapsedSec=0,this._blinkTimerSec=this._sampleNextBlinkInterval());else this._blinkAmount=0;return this._applyPoseToMeshes(),this}_applyPoseToMeshes(){const e=this.profile,a=this._currentPose,o=Ae(Math.max(a.upperLidClose,this._blinkAmount),0,1),r=Ae(a.lowerLidRaise,0,.55),i=Ae(this._gazeX,-1,1)*e.maxGazeOffsetX,s=Ae(this._gazeY,-1,1)*e.maxGazeOffsetY,n=C(v=>{const h=Ae(a.irisScaleMul,.7,1.25);v.iris.scale.set(v.irisBaseW*h,v.irisBaseH*h,1),v.iris.position.set(i,s,.0018);const y=o<.88;v.iris.visible=y,v.catchlight.visible=y&&this._lodTier==="NEAR",v.catchlight.position.set(i+v.irisBaseW*.22,s+v.irisBaseH*.24,.0028);const b=Math.max(.002,e.eyeHeight*(.08+o*.96));v.upperLid.scale.set(e.eyeWidth*1.08,b,1),v.upperLid.position.set(0,e.eyeHeight*.5-b*.5,.0038);const x=Math.max(.0015,e.eyeHeight*(.04+r*.55));v.lowerLid.scale.set(e.eyeWidth*1.08,x,1),v.lowerLid.position.set(0,-e.eyeHeight*.5+x*.5,.0038)},"updateEye");n(this.leftEye),n(this.rightEye);const l=e.browY+a.browYOffset;this.leftBrow.position.set(-e.eyeSpacingX,l,e.faceFrontZ+.0045),this.rightBrow.position.set(e.eyeSpacingX,l,e.faceFrontZ+.0045),this.leftBrow.rotation.z=-e.browArch+a.browTiltRad,this.rightBrow.rotation.z=e.browArch-a.browTiltRad;let f=1;this._expression===_.TALKING&&this._targetIntensity>.05&&(f=.45+.95*(.5+.5*Math.sin(this._clockSec*14.5)*Math.cos(this._clockSec*5.7)));const m=Math.max(.02,e.mouthWidth*a.mouthWidthScale),c=Math.max(.008,e.mouthHeight*a.mouthHeightScale*f);this.mouthGroup.position.set(0,e.mouthY+a.mouthYOffset,e.mouthZ),this.mouthMesh.scale.set(m,c,1),this.mouthMesh.rotation.z=this._expression===_.INJURED?-.1*this._targetIntensity:0;const u=Ae(a.mouthOpenAmount*f,0,1);this.mouthInnerMesh.visible=u>.18,this.mouthInnerMesh.visible&&this.mouthInnerMesh.scale.set(m*.72,Math.max(.006,c*.58*u),1)}getState(){return{raceId:this.raceId,expression:this._expression,intensity:this._targetIntensity,blinkAmount:this._blinkAmount,blinkCount:this._blinkCount,gaze:{x:this._gazeX,y:this._gazeY},lodTier:this._lodTier,visible:this.root.visible,slotVisibility:{...this._slotVisibility},disposed:this._disposed}}dispose(){this._disposed||(this._disposed=!0,this.root.parent&&this.root.parent.remove(this.root),this._registry.dispose(),this.root.userData?.hybridDisposal&&(this.root.userData.hybridDisposal.disposed=!0))}};C(Kt,"FacialExpressionRig");let Gt=Kt;function cr(t={}){return new Gt(t)}C(cr,"createFacialExpressionRig");const Pe=Object.freeze({HIGH:"HIGH",MEDIUM:"MEDIUM",LOW:"LOW"}),ae=Object.freeze({CAPE:"cape",SKIRT:"skirt",SCARF:"scarf",HAIR:"hair",TASSEL:"tassel",TABARD:"tabard"}),no=Object.freeze({[ae.CAPE]:Object.freeze({cols:6,rows:8,width:.56,length:.86,flareRatio:1.24,anchorBone:"cape.root",hangDirZ:-1,offsetZ:-.04,stiffness:.42,damping:.25,windScale:.72,gravityScale:1}),[ae.SKIRT]:Object.freeze({cols:7,rows:6,width:.62,length:.56,flareRatio:1.22,anchorBone:"pelvis",hangDirZ:-1,offsetZ:-.02,stiffness:.45,damping:.26,windScale:.68,gravityScale:1.05}),[ae.SCARF]:Object.freeze({cols:3,rows:7,width:.16,length:.44,flareRatio:1.05,anchorBone:"neck",hangDirZ:1,offsetZ:.05,stiffness:.3,damping:.21,windScale:.82,gravityScale:.92}),[ae.HAIR]:Object.freeze({cols:3,rows:6,width:.18,length:.36,flareRatio:.85,anchorBone:"head",hangDirZ:-1,offsetZ:-.05,stiffness:.36,damping:.22,windScale:.76,gravityScale:.95}),[ae.TASSEL]:Object.freeze({cols:2,rows:4,width:.06,length:.18,flareRatio:1,anchorBone:"head",hangDirZ:-1,offsetZ:-.02,stiffness:.34,damping:.22,windScale:.66,gravityScale:.95}),[ae.TABARD]:Object.freeze({cols:4,rows:6,width:.24,length:.48,flareRatio:1.06,anchorBone:"pelvis",hangDirZ:1,offsetZ:.04,stiffness:.44,damping:.26,windScale:.65,gravityScale:1.05})});function E(t,e,a){return Number.isFinite(t)?t<e?e:t>a?a:t:e}C(E,"clamp$1");function le(t,e){return Number.isFinite(t)?t:e}C(le,"safeNum");function Ua(t,e,a){const o=`${t} ${e||""} ${a}`.toLowerCase();return o.includes("scarf")||o.includes("muffler")?ae.SCARF:o.includes("tabard")?ae.TABARD:o.includes("skirt")||o.includes("kilt")||o.includes("robe")||o.includes("pelvis")?ae.SKIRT:o.includes("ponytail")||o.includes("braid")||o.includes("hair")||o.includes("plait")||o.includes("fringe")||o.includes("wolftail")||o.includes("curtain")||o.includes("bun")||o.includes("locks")?ae.HAIR:o.includes("tassel")||o.includes("cord")||o.includes("feather")||o.includes("strap")||o.includes("brim")?ae.TASSEL:ae.CAPE}C(Ua,"inferClothKind");function Ya(t,e=-1){if(t===ae.CAPE)return[{id:"torso",ax:0,ay:-.04,az:.145,bx:0,by:-.44,bz:.145,radius:.135},{id:"pelvis",ax:0,ay:-.44,az:.14,bx:0,by:-.62,bz:.14,radius:.125},{id:"thigh_L",ax:-.095,ay:-.58,az:.135,bx:-.095,by:-.92,bz:.135,radius:.085},{id:"thigh_R",ax:.095,ay:-.58,az:.135,bx:.095,by:-.92,bz:.135,radius:.085}];if(t===ae.SKIRT||t===ae.TABARD){const a=e>=0?-1:1;return[{id:"pelvis",ax:0,ay:-.02,az:a*.12,bx:0,by:-.18,bz:a*.12,radius:.11},{id:"thigh_L",ax:-.09,ay:-.15,az:a*.11,bx:-.09,by:-.56,bz:a*.11,radius:.085},{id:"thigh_R",ax:.09,ay:-.15,az:a*.11,bx:.09,by:-.56,bz:a*.11,radius:.085}]}if(t===ae.SCARF){const a=e>=0?-1:1;return[{id:"chest",ax:0,ay:-.04,az:a*.15,bx:0,by:-.42,bz:a*.15,radius:.125}]}return[{id:"skull",ax:0,ay:.06,az:.13,bx:0,by:-.08,bz:.13,radius:.115},{id:"upper_back",ax:0,ay:-.14,az:.14,bx:0,by:-.42,bz:.14,radius:.12}]}C(Ya,"buildDefaultBodyCapsules");function Xa(t={},e=0){const a=t&&typeof t=="object"?t:{},o=Number.isInteger(a.zoneIndex)&&a.zoneIndex>=0?a.zoneIndex:e,r=a.hybridRenderHints||(Array.isArray(a.softClothZones)?a:null),i=Array.isArray(r?.softClothZones)?r.softClothZones:null,s=i&&i.length>0?i[Math.min(o,i.length-1)]:null,n=a.clothZone||a.zoneId||s?.zoneId||a.id||"cape_cloth",l=a.anchorBone||a.anchorBoneId||s?.anchorBoneId||Array.isArray(r?.anchorSockets)&&r.anchorSockets[0]||"cape.root",f=a.slot||a.garmentMeta?.slot||"",m=a.kind||Ua(n,f,l),c=no[m]||no[ae.CAPE];let u=Number.isFinite(a.hangDirZ)?Math.sign(a.hangDirZ)||-1:c.hangDirZ;if(typeof n=="string"){const D=n.toLowerCase();D.includes("front")||D.includes("chest")||D.includes("forehead")?u=1:(D.includes("back")||D.includes("nape")||D.includes("cloak")||D.includes("cape"))&&(u=-1)}let v=le(a.width,c.width),h=le(a.length,c.length);a.width===void 0&&a.bounds?.max?.x!==void 0&&(v=E((a.bounds.max.x-a.bounds.min.x)*.78,.08,.92)),a.length===void 0&&a.bounds?.max?.y!==void 0&&(h=E((a.bounds.max.y-a.bounds.min.y)*.86,.14,1.15));const y=Math.max(2,Math.min(12,Math.round(le(a.cols,c.cols)))),b=Math.max(3,Math.min(14,Math.round(le(a.rows,c.rows)))),x=E(le(a.stiffness??s?.stiffness,c.stiffness),.05,.98),S=le(a.damping??s?.damping,c.damping),M=E(le(a.windScale??s?.windResponse,c.windScale),0,2.5),p=E(le(a.gravityScale,c.gravityScale),.1,2.5),g=Array.isArray(a.swingWeightRange)&&a.swingWeightRange.length>=2?a.swingWeightRange:Array.isArray(s?.swingWeightRange)&&s.swingWeightRange.length>=2?s.swingWeightRange:null,A=g?[E(g[0],0,1),E(g[1],0,1)]:[.15,.92],w=a.colorPrimary??a.defaultPrimaryHex??5791334,d=a.colorSecondary??a.defaultSecondaryHex??11904649,W=Array.isArray(a.bodyCapsules)?a.bodyCapsules.map(D=>({...D})):Ya(m,u);return{id:a.id||n,clothZone:n,kind:m,anchorBone:l,cols:y,rows:b,pinnedRows:Math.max(1,Math.min(2,Math.round(le(a.pinnedRows,1)))),width:v,length:h,flareRatio:E(le(a.flareRatio,c.flareRatio),.5,1.8),hangDirZ:u,offsetZ:le(a.offsetZ,c.offsetZ*(u<0?1:-1)),stiffness:x,damping:S,windScale:M,gravityScale:p,swingWeightRange:A,maxStretchRatio:E(le(a.maxStretchRatio,1.08),1.01,1.35),capsuleSafetyMargin:E(le(a.capsuleSafetyMargin,.02),.005,.08),colorPrimary:w,colorSecondary:d,materialFinish:a.materialFinish||r?.materialFinish||"woven_wool_matte",initialLod:a.lod||Pe.HIGH,bodyCapsules:W}}C(Xa,"normalizeClothSpecFromHints");const Qt=class Qt{constructor(e={}){this.spec=Xa(e),this.cols=this.spec.cols,this.rows=this.spec.rows,this.count=this.cols*this.rows,this.pinnedRows=this.spec.pinnedRows,this.lod=this._normalizeLod(this.spec.initialLod);const a=this.spec.damping;this.velRetention=a>.65?E(a,.65,.99):E(1-E(a,0,.65)*.24,.82,.985),this.pos=new Float32Array(this.count*3),this.prev=new Float32Array(this.count*3),this.rest=new Float32Array(this.count*3),this.pinned=new Uint8Array(this.count),this.swingWeights=new Float32Array(this.count),this.restDy=this.spec.length/Math.max(1,this.rows-1),this.constraints=[],this.bodyCapsules=this.spec.bodyCapsules.map(o=>({...o})),this._timeSec=0,this._pendulumAngleX=0,this._pendulumAngleZ=0,this._initGrid(),this._initConstraints(),this._solveBodyCollisions(),this.prev.set(this.pos)}_normalizeLod(e){const a=String(e||"HIGH").trim().toUpperCase();return a==="LOW"||a==="0"?Pe.LOW:a==="MEDIUM"||a==="STANDARD"||a==="1"?Pe.MEDIUM:Pe.HIGH}setLod(e){const a=this._normalizeLod(e);return a!==this.lod&&(this.lod=a,this.prev.set(this.pos)),this.lod}_idx(e,a){return a*this.cols+e}_initGrid(){const{cols:e,rows:a,width:o,length:r,flareRatio:i,hangDirZ:s,offsetZ:n,swingWeightRange:l}=this.spec,[f,m]=l;for(let c=0;c<a;c+=1){const u=a>1?c/(a-1):0,v=o*(1+(i-1)*u),h=-u*r,y=n+s*(.025+.055*u),b=c<this.pinnedRows?1:0,x=b?0:f+(m-f)*u;for(let S=0;S<e;S+=1){const M=e>1?S/(e-1)-.5:0,p=M*v,g=-s*(M*M*.06),A=this._idx(S,c),w=A*3;this.rest[w]=p,this.rest[w+1]=h,this.rest[w+2]=y+g,this.pos[w]=this.rest[w],this.pos[w+1]=this.rest[w+1],this.pos[w+2]=this.rest[w+2],this.prev[w]=this.rest[w],this.prev[w+1]=this.rest[w+1],this.prev[w+2]=this.rest[w+2],this.pinned[A]=b,this.swingWeights[A]=x}}}_addConstraint(e,a,o=1){const r=this.rest[e*3],i=this.rest[e*3+1],s=this.rest[e*3+2],n=this.rest[a*3],l=this.rest[a*3+1],f=this.rest[a*3+2],m=Math.hypot(n-r,l-i,f-s);m>1e-6&&this.constraints.push({a:e,b:a,restLen:m,stiffnessScale:o})}_initConstraints(){this.constraints.length=0;const{cols:e,rows:a}=this;for(let o=0;o<a;o+=1)for(let r=0;r<e;r+=1){const i=this._idx(r,o);r+1<e&&this._addConstraint(i,this._idx(r+1,o),1),o+1<a&&this._addConstraint(i,this._idx(r,o+1),1),r+1<e&&o+1<a&&(this._addConstraint(i,this._idx(r+1,o+1),.55),this._addConstraint(this._idx(r+1,o),this._idx(r,o+1),.55)),o+2<a&&this._addConstraint(i,this._idx(r,o+2),.35)}}reset(){return this.pos.set(this.rest),this._solveBodyCollisions(),this.prev.set(this.pos),this._pendulumAngleX=0,this._pendulumAngleZ=0,this}step(e=1/60,a={}){const o=Number.isFinite(e)&&e>0?e:0;if(o<=0)return;if(Number.isFinite(a.cameraDistanceM)){const b=a.cameraDistanceM;b<=8?this.setLod(Pe.HIGH):b<=18?this.setLod(Pe.MEDIUM):this.setLod(Pe.LOW)}const r=E(o,0,.05),i=r>.022?2:1,s=r/i,n=a.windVec||a.wind||{x:0,y:0,z:0},l=a.characterVelocity||a.velocity||{x:0,y:0,z:0},f=E(le(a.angularVelocityY,0),-12,12),m=E(le(n.x,0),-30,30),c=E(le(n.y,0),-15,15),u=E(le(n.z,0),-30,30),v=E(le(l.x,0),-25,25),h=E(le(l.y,0),-25,25),y=E(le(l.z,0),-25,25);for(let b=0;b<i;b+=1)this._timeSec+=s,this.lod===Pe.LOW?this._stepRigidPendulum(s,m,u,v,y,f):this.lod===Pe.MEDIUM?this._stepMediumTwoRow(s,m,c,u,v,h,y,f):this._stepHighVerlet(s,m,c,u,v,h,y,f)}_computeExternalAccel(e,a,o,r,i,s,n,l,f){const m=this._idx(e,a),c=this.swingWeights[m],u=this.spec.windScale*(.45+.55*c),v=-9.81*this.spec.gravityScale,h=this._timeSec*4.2-a*.65+e*.42,y=Math.hypot(o,i),b=Math.hypot(s,l),x=Math.min(3.5,(.35+y*.22+b*.18)*u),S=Math.sin(h)*x*.6,M=Math.cos(h*1.17)*x*.85,p=1.65*(.5+.5*c),g=this.cols>1?e/(this.cols-1)-.5:0,A=this.spec.hangDirZ*Math.min(6,Math.abs(f)*1.15),w=-f*.9*(a/Math.max(1,this.rows-1)),d=E(o*u*1.6-s*p+S+w,-45,45),W=E(v+r*u*.6-n*.7,-35,18),D=E(i*u*1.6-l*p+M+A+g*.15*y,-45,45);return[d,W,D]}_stepHighVerlet(e,a,o,r,i,s,n,l){const f=e*e,m=this.velRetention,c=.28;for(let h=0;h<this.rows;h+=1)for(let y=0;y<this.cols;y+=1){const b=this._idx(y,h),x=b*3;if(this.pinned[b]){this.pos[x]=this.rest[x],this.pos[x+1]=this.rest[x+1],this.pos[x+2]=this.rest[x+2],this.prev[x]=this.rest[x],this.prev[x+1]=this.rest[x+1],this.prev[x+2]=this.rest[x+2];continue}const S=this.pos[x],M=this.pos[x+1],p=this.pos[x+2],g=E((S-this.prev[x])*m,-c,c),A=E((M-this.prev[x+1])*m,-c,c),w=E((p-this.prev[x+2])*m,-c,c);this.prev[x]=S,this.prev[x+1]=M,this.prev[x+2]=p;const[d,W,D]=this._computeExternalAccel(y,h,a,o,r,i,s,n,l);this.pos[x]=S+g+d*f,this.pos[x+1]=M+A+W*f,this.pos[x+2]=p+w+D*f}const u=.55+.4*this.spec.stiffness,v=4;for(let h=0;h<v;h+=1)this._relaxDistanceConstraints(u),this._enforceMaxStretchClamp(),this._solveBodyCollisions();this._sanitizeFinite()}_stepMediumTwoRow(e,a,o,r,i,s,n,l){const f=e*e,m=this.velRetention,c=Math.max(this.pinnedRows,Math.floor((this.rows-1)*.5)),u=this.rows-1,v=c===u?[u]:[c,u];for(let y=0;y<this.pinnedRows;y+=1)for(let b=0;b<this.cols;b+=1){const x=this._idx(b,y)*3;this.pos[x]=this.rest[x],this.pos[x+1]=this.rest[x+1],this.pos[x+2]=this.rest[x+2],this.prev[x]=this.rest[x],this.prev[x+1]=this.rest[x+1],this.prev[x+2]=this.rest[x+2]}for(const y of v)for(let b=0;b<this.cols;b+=1){const S=this._idx(b,y)*3,M=this.pos[S],p=this.pos[S+1],g=this.pos[S+2],A=E((M-this.prev[S])*m,-.24,.24),w=E((p-this.prev[S+1])*m,-.24,.24),d=E((g-this.prev[S+2])*m,-.24,.24);this.prev[S]=M,this.prev[S+1]=p,this.prev[S+2]=g;const[W,D,H]=this._computeExternalAccel(b,y,a,o,r,i,s,n,l);this.pos[S]=M+A+W*f,this.pos[S+1]=p+w+D*f,this.pos[S+2]=g+d+H*f}const h=this.pinnedRows-1;for(let y=0;y<2;y+=1){for(let b=0;b<this.cols;b+=1){const x=this._idx(b,h),S=this._idx(b,c),M=this._idx(b,u);this._solveSingleConstraint(x,S,(c-h)*this.restDy,.9),c!==u&&this._solveSingleConstraint(S,M,(u-c)*this.restDy,.9)}for(const b of v)for(let x=0;x+1<this.cols;x+=1){const S=this._idx(x,b),M=this._idx(x+1,b),p=Math.hypot(this.rest[M*3]-this.rest[S*3],this.rest[M*3+1]-this.rest[S*3+1],this.rest[M*3+2]-this.rest[S*3+2]);this._solveSingleConstraint(S,M,p,.85)}}for(let y=0;y<this.cols;y+=1){const b=this._idx(y,h)*3,x=this._idx(y,c)*3,S=this._idx(y,u)*3;for(let M=h+1;M<c;M+=1){const p=(M-h)/Math.max(1,c-h),g=this._idx(y,M)*3;this.pos[g]=this.pos[b]+(this.pos[x]-this.pos[b])*p,this.pos[g+1]=this.pos[b+1]+(this.pos[x+1]-this.pos[b+1])*p,this.pos[g+2]=this.pos[b+2]+(this.pos[x+2]-this.pos[b+2])*p}for(let M=c+1;M<u;M+=1){const p=(M-c)/Math.max(1,u-c),g=this._idx(y,M)*3;this.pos[g]=this.pos[x]+(this.pos[S]-this.pos[x])*p,this.pos[g+1]=this.pos[x+1]+(this.pos[S+1]-this.pos[x+1])*p,this.pos[g+2]=this.pos[x+2]+(this.pos[S+2]-this.pos[x+2])*p}}this._enforceMaxStretchClamp(),this._solveBodyCollisions(),this._sanitizeFinite()}_stepRigidPendulum(e,a,o,r,i,s){const n=o*this.spec.windScale-i*1.15,l=a*this.spec.windScale-r*.9-s*.45,f=Math.sin(this._timeSec*3.4)*.06*this.spec.windScale,m=E((-n*.055+f)*-this.spec.hangDirZ,-.58,.72),c=E(l*.045,-.45,.45),u=1-Math.exp(-8*e);this._pendulumAngleX+=(m-this._pendulumAngleX)*u,this._pendulumAngleZ+=(c-this._pendulumAngleZ)*u;const v=Math.cos(this._pendulumAngleX),h=Math.sin(this._pendulumAngleX),y=Math.cos(this._pendulumAngleZ),b=Math.sin(this._pendulumAngleZ);for(let x=0;x<this.rows;x+=1)for(let S=0;S<this.cols;S+=1){const M=this._idx(S,x),p=M*3,g=this.rest[p],A=this.rest[p+1],w=this.rest[p+2];if(this.pinned[M])this.pos[p]=g,this.pos[p+1]=A,this.pos[p+2]=w;else{const d=A*v-w*h,W=A*h+w*v,D=g*y-d*b,H=g*b+d*y;this.pos[p]=D,this.pos[p+1]=H,this.pos[p+2]=W}this.prev[p]=this.pos[p],this.prev[p+1]=this.pos[p+1],this.prev[p+2]=this.pos[p+2]}this._solveBodyCollisions(),this._sanitizeFinite()}_solveSingleConstraint(e,a,o,r){const i=this.pinned[e]===1,s=this.pinned[a]===1;if(i&&s)return;const n=e*3,l=a*3,f=this.pos[l]-this.pos[n],m=this.pos[l+1]-this.pos[n+1],c=this.pos[l+2]-this.pos[n+2],u=Math.hypot(f,m,c);if(u<1e-7)return;const v=(u-o)/u*r;if(i)this.pos[l]-=f*v,this.pos[l+1]-=m*v,this.pos[l+2]-=c*v;else if(s)this.pos[n]+=f*v,this.pos[n+1]+=m*v,this.pos[n+2]+=c*v;else{const h=v*.5;this.pos[n]+=f*h,this.pos[n+1]+=m*h,this.pos[n+2]+=c*h,this.pos[l]-=f*h,this.pos[l+1]-=m*h,this.pos[l+2]-=c*h}}_relaxDistanceConstraints(e){for(let a=0;a<this.constraints.length;a+=1){const o=this.constraints[a];this._solveSingleConstraint(o.a,o.b,o.restLen,E(e*o.stiffnessScale,.1,.98))}}_enforceMaxStretchClamp(){const e=this.spec.maxStretchRatio,a=this.restDy*e;for(let o=this.pinnedRows;o<this.rows;o+=1)for(let r=0;r<this.cols;r+=1){const i=this._idx(r,o)*3,s=this._idx(r,o-1)*3,n=this.pos[i]-this.pos[s],l=this.pos[i+1]-this.pos[s+1],f=this.pos[i+2]-this.pos[s+2],m=Math.hypot(n,l,f);if(m>a&&m>1e-7){const c=a/m;this.pos[i]=this.pos[s]+n*c,this.pos[i+1]=this.pos[s+1]+l*c,this.pos[i+2]=this.pos[s+2]+f*c}}}_solveBodyCollisions(){if(!this.bodyCapsules.length)return;const e=this.spec.capsuleSafetyMargin,a=this.spec.hangDirZ<0?-1:1;for(let o=0;o<this.count;o+=1){if(this.pinned[o])continue;const r=o*3;let i=this.pos[r],s=this.pos[r+1],n=this.pos[r+2];for(let l=0;l<this.bodyCapsules.length;l+=1){const f=this.bodyCapsules[l],m=f.bx-f.ax,c=f.by-f.ay,u=f.bz-f.az,v=m*m+c*c+u*u;let h=0;v>1e-8&&(h=((i-f.ax)*m+(s-f.ay)*c+(n-f.az)*u)/v,h=E(h,0,1));const y=f.ax+m*h,b=f.ay+c*h,x=f.az+u*h,S=i-y,M=s-b,p=n-x,g=Math.hypot(S,M,p),A=f.radius+e;if(g<A)if(g>1e-6){const w=A/g;i=y+S*w,s=b+M*w,n=x+p*w}else n=x+a*A}this.pos[r]=i,this.pos[r+1]=s,this.pos[r+2]=n}}_sanitizeFinite(){for(let e=0;e<this.pos.length;e+=1)Number.isFinite(this.pos[e])||(this.pos[e]=this.rest[e],this.prev[e]=this.rest[e])}measureMinCapsuleClearance(){if(!this.bodyCapsules.length)return 1/0;let e=1/0;for(let a=0;a<this.count;a+=1){if(this.pinned[a])continue;const o=a*3,r=this.pos[o],i=this.pos[o+1],s=this.pos[o+2];for(let n=0;n<this.bodyCapsules.length;n+=1){const l=this.bodyCapsules[n],f=l.bx-l.ax,m=l.by-l.ay,c=l.bz-l.az,u=f*f+m*m+c*c;let v=0;u>1e-8&&(v=E(((r-l.ax)*f+(i-l.ay)*m+(s-l.az)*c)/u,0,1));const y=Math.hypot(r-(l.ax+f*v),i-(l.ay+m*v),s-(l.az+c*v))-l.radius;y<e&&(e=y)}}return e}countNonFiniteValues(){let e=0;for(let a=0;a<this.pos.length;a+=1)Number.isFinite(this.pos[a])||(e+=1),Number.isFinite(this.prev[a])||(e+=1);return e}};C(Qt,"SoftClothSim");let Ot=Qt;function Za(t={}){const e=new Ot(t),{cols:a,rows:o}=e,r=Zt(te.SOFT_CLOTH),i=r.trackGeometry(new ho),s=new Float32Array(e.pos.length);s.set(e.pos);const n=new Float32Array(e.count*2),l=new Float32Array(e.count*3),f=new B(e.spec.colorPrimary),m=new B(e.spec.colorSecondary);for(let p=0;p<o;p+=1){const g=o>1?p/(o-1):0,A=p===o-1||p===0,w=1-.14*(p&1),d=A?m:f;for(let W=0;W<a;W+=1){const D=p*a+W;n[D*2]=a>1?W/(a-1):0,n[D*2+1]=g,l[D*3]=E(d.r*w,0,1),l[D*3+1]=E(d.g*w,0,1),l[D*3+2]=E(d.b*w,0,1)}}const c=[];for(let p=0;p<o-1;p+=1)for(let g=0;g<a-1;g+=1){const A=p*a+g,w=A+1,d=(p+1)*a+g,W=d+1;c.push(A,d,w),c.push(w,d,W)}i.setAttribute("position",new ke(s,3)),i.setAttribute("uv",new ke(n,2)),i.setAttribute("color",new ke(l,3)),i.setIndex(c),i.computeVertexNormals();const u=r.trackMaterial(new fo({vertexColors:!0,roughness:e.spec.materialFinish.includes("satin")||e.spec.materialFinish.includes("gloss")?.52:.84,metalness:.04,side:mt})),v=new We(i,u);v.name=`SoftCloth_${e.spec.clothZone}`,v.castShadow=!0,v.receiveShadow=!0,v.frustumCulled=!1,Xt(v,te.SOFT_CLOTH,{metadata:{clothZone:e.spec.clothZone,kind:e.spec.kind,anchorBone:e.spec.anchorBone,materialFinish:e.spec.materialFinish}});let h=!1;function y(){const p=i.attributes.position;p.array.set(e.pos),p.needsUpdate=!0,i.computeVertexNormals()}C(y,"syncGeometry");function b(p,g={}){h||(e.step(p,g),y())}C(b,"update");function x(p){return e.setLod(p)}C(x,"setLod");function S(p,g){if(h)return;const A=new B(p??e.spec.colorPrimary),w=new B(g??e.spec.colorSecondary),d=i.attributes.color;for(let W=0;W<o;W+=1){const D=W===o-1||W===0,H=1-.14*(W&1),O=D?w:A;for(let N=0;N<a;N+=1){const z=W*a+N;d.array[z*3]=E(O.r*H,0,1),d.array[z*3+1]=E(O.g*H,0,1),d.array[z*3+2]=E(O.b*H,0,1)}}d.needsUpdate=!0}C(S,"setColors");function M(){h||(h=!0,v.parent&&v.parent.remove(v),r.dispose(),v.userData?.hybridDisposal&&(v.userData.hybridDisposal.disposed=!0))}return C(M,"dispose"),v.dispose=M,{id:e.spec.id,clothZone:e.spec.clothZone,anchorBone:e.spec.anchorBone,kind:e.spec.kind,spec:e.spec,sim:e,mesh:v,geometry:i,material:u,update:b,setLod:x,setColors:S,measureMinCapsuleClearance:C(()=>e.measureMinCapsuleClearance(),"measureMinCapsuleClearance"),countNonFiniteValues:C(()=>e.countNonFiniteValues(),"countNonFiniteValues"),get lod(){return e.lod},get disposed(){return h},dispose:M}}C(Za,"createSoftClothAttachment");function mr(t,e={}){const a=t?.hybridRenderHints?.softClothZones;return!Array.isArray(a)||a.length===0?[]:a.map((o,r)=>Za({...t,...e,zoneIndex:r,clothZone:o.zoneId,anchorBone:o.anchorBoneId,swingWeightRange:e.swingWeightRange??o.swingWeightRange,stiffness:e.stiffness??o.stiffness,damping:e.damping??o.damping,windScale:e.windScale??o.windResponse}))}C(mr,"createSoftClothAttachmentsForEntry");const X=Object.freeze({NONE:"none",RAIN:"rain",SNOW:"snow",EMBER_ASH:"ember_ash",POLLEN:"pollen",AUTUMN_LEAVES:"autumn_leaves"});Object.freeze(Object.values(X));const ja=Object.freeze({none:X.NONE,clear:X.NONE,rain:X.RAIN,storm:X.RAIN,downpour:X.RAIN,snow:X.SNOW,blizzard:X.SNOW,ember_ash:X.EMBER_ASH,ash:X.EMBER_ASH,ember:X.EMBER_ASH,volcanic_ash_rain:X.EMBER_ASH,pollen:X.POLLEN,spores:X.POLLEN,autumn_leaves:X.AUTUMN_LEAVES,leaves:X.AUTUMN_LEAVES}),lo=Object.freeze({[X.NONE]:Object.freeze({code:0,colorA:16777215,colorB:16777215,fallSpeed:0,driftAmp:0,quadWidth:.01,quadHeight:.01,opacity:0,buoyant:!1}),[X.RAIN]:Object.freeze({code:1,colorA:12769515,colorB:10205396,fallSpeed:15.5,driftAmp:.35,quadWidth:.022,quadHeight:.56,opacity:.58,buoyant:!1}),[X.SNOW]:Object.freeze({code:2,colorA:16054524,colorB:14411762,fallSpeed:2.1,driftAmp:1.45,quadWidth:.095,quadHeight:.095,opacity:.82,buoyant:!1}),[X.EMBER_ASH]:Object.freeze({code:3,colorA:16743214,colorB:6050640,fallSpeed:-1.35,driftAmp:1.65,quadWidth:.075,quadHeight:.075,opacity:.86,buoyant:!0}),[X.POLLEN]:Object.freeze({code:4,colorA:16246684,colorB:14086326,fallSpeed:-.25,driftAmp:1.85,quadWidth:.068,quadHeight:.068,opacity:.68,buoyant:!0}),[X.AUTUMN_LEAVES]:Object.freeze({code:5,colorA:13193768,colorB:14261030,fallSpeed:2.6,driftAmp:2.15,quadWidth:.145,quadHeight:.095,opacity:.9,buoyant:!1})}),it=Object.freeze({morningstar_valley:Object.freeze({groundMistColor:14279660,groundMistDensity:.014,groundMistBaseY:1.5,groundMistFalloff:.16,valleyBandColor:11913952,valleyBandDensity:.0085,valleyBandCenterY:12,valleyBandHalfHeight:7.5,horizonScatterColor:9023186,horizonScatterDensity:.0032,horizonStartM:42,horizonEndM:280,sunScatterColor:16770229,sunScatterPower:6}),copperanvil_forge:Object.freeze({groundMistColor:5984845,groundMistDensity:.018,groundMistBaseY:0,groundMistFalloff:.12,valleyBandColor:7561816,valleyBandDensity:.011,valleyBandCenterY:14,valleyBandHalfHeight:9,horizonScatterColor:7041144,horizonScatterDensity:.004,horizonStartM:36,horizonEndM:240,sunScatterColor:16757611,sunScatterPower:5}),emeraldbough_glade:Object.freeze({groundMistColor:13164760,groundMistDensity:.017,groundMistBaseY:2,groundMistFalloff:.18,valleyBandColor:10470077,valleyBandDensity:.0095,valleyBandCenterY:10.5,valleyBandHalfHeight:6.5,horizonScatterColor:8169392,horizonScatterDensity:.0035,horizonStartM:38,horizonEndM:260,sunScatterColor:16248514,sunScatterPower:6.5}),ironthorn_frostpass:Object.freeze({groundMistColor:13096678,groundMistDensity:.02,groundMistBaseY:3,groundMistFalloff:.14,valleyBandColor:10203849,valleyBandDensity:.012,valleyBandCenterY:16,valleyBandHalfHeight:8.5,horizonScatterColor:8098733,horizonScatterDensity:.0044,horizonStartM:32,horizonEndM:220,sunScatterColor:14478327,sunScatterPower:7}),subterranean_mist:Object.freeze({groundMistColor:1913144,groundMistDensity:.024,groundMistBaseY:-2,groundMistFalloff:.2,valleyBandColor:1583154,valleyBandDensity:.014,valleyBandCenterY:6,valleyBandHalfHeight:5,horizonScatterColor:1319209,horizonScatterDensity:.0062,horizonStartM:20,horizonEndM:120,sunScatterColor:4943994,sunScatterPower:4})}),ur=`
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
`;function ue(t,e,a){return Number.isFinite(t)?t<e?e:t>a?a:t:e}C(ue,"clamp");function qa(t){let e=(Number.isFinite(t)?Math.floor(t):9001)>>>0;return C(function(){e=e+1831565813>>>0;let o=Math.imul(e^e>>>15,1|e);return o=o+Math.imul(o^o>>>7,61|o)^o,((o^o>>>14)>>>0)/4294967296},"nextRand")}C(qa,"createMulberry32");function $a(t,e=.45,a=.78,o=.43){const r=t&&Number.isFinite(t.x)?t.x:e,i=t&&Number.isFinite(t.y)?t.y:a,s=t&&Number.isFinite(t.z)?t.z:o,n=Math.hypot(r,i,s);return n<1e-6?[e,a,o]:[r/n,i/n,s/n]}C($a,"safeNormalizedVec3");function co(t){if(typeof t!="string")return X.NONE;const e=t.trim().toLowerCase();return ja[e]||X.NONE}C(co,"normalizeWeatherParticleMode");function Ka(t,e,a){const o=t?.x??0,r=t?.y??2,i=t?.z??0,s=e?.x??0,n=e?.y??0,l=e?.z??0,f=s-o,m=n-r,c=l-i,u=Math.hypot(f,m,c);if(!a||a.uFogEnabled?.value<.5||u<1e-5)return{groundFog:0,valleyFog:0,horizonFog:0,combinedFactor:0};const v=.5*(r+n),h=Math.max(0,v-(a.uGroundMistBaseY?.value??1.5)),y=(a.uGroundMistDensity?.value??.014)*Math.exp(-(a.uGroundMistFalloff?.value??.16)*h),b=ue(1-Math.exp(-y*u),0,.88),x=(v-(a.uValleyBandCenterY?.value??12))/Math.max(.5,a.uValleyBandHalfHeight?.value??7.5),S=(a.uValleyBandDensity?.value??.0085)*Math.exp(-x*x),M=ue(1-Math.exp(-S*u),0,.82),p=a.uHorizonStartM?.value??42,g=Math.max(p+1,a.uHorizonEndM?.value??280),A=ue((u-p)/(g-p),0,1),w=A*A*(3-2*A),d=ue(w*(1-Math.exp(-(a.uHorizonScatterDensity?.value??.0032)*u*1.45)),0,.96),W=(1-b)*(1-M)*(1-d),D=ue(1-W,0,1);return{groundFog:b,valleyFog:M,horizonFog:d,combinedFactor:D}}C(Ka,"evaluateAnalyticHeightFog");const Qa=`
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
`,Ja=`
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
`,er=`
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
`,tr=`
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
`;function or(t){return t===he.LOW?160:t===he.HIGH?900:420}C(or,"getTierInstanceCount");function Ht(t){return t===he.LOW?0:t===he.HIGH?6:3}C(Ht,"getTierSunShaftCount");const Jt=class Jt{constructor(e={}){this.tier=ut(e.tier??e.qualityTier??he.MEDIUM),this.resolvedQuality=so(this.tier),this.weatherMode=co(e.weatherMode??X.NONE),this.weatherIntensity=ue(e.weatherIntensity??1,0,1),this.regionPreset=e.regionPreset&&it[e.regionPreset]?e.regionPreset:"morningstar_valley",this._rng=qa(e.seed??4207),this._registry=Zt(te.ATMOSPHERE_FOG),this._disposed=!1,this._elapsedSec=0,this._maxInstances=900,this._maxSunShafts=6;const a=it[this.regionPreset],[o,r,i]=$a(e.sunDir,.45,.72,.52);this.uniforms={uGroundMistColor:{value:new B(a.groundMistColor)},uGroundMistDensity:{value:a.groundMistDensity},uGroundMistBaseY:{value:a.groundMistBaseY},uGroundMistFalloff:{value:a.groundMistFalloff},uValleyBandColor:{value:new B(a.valleyBandColor)},uValleyBandDensity:{value:a.valleyBandDensity},uValleyBandCenterY:{value:a.valleyBandCenterY},uValleyBandHalfHeight:{value:a.valleyBandHalfHeight},uHorizonScatterColor:{value:new B(a.horizonScatterColor)},uHorizonScatterDensity:{value:a.horizonScatterDensity},uHorizonStartM:{value:a.horizonStartM},uHorizonEndM:{value:a.horizonEndM},uSunScatterColor:{value:new B(a.sunScatterColor)},uSunScatterPower:{value:a.sunScatterPower},uSunDir:{value:new Se(o,r,i)},uWindVec:{value:new Se(.4,0,.25)},uTime:{value:0},uFogEnabled:{value:e.fogEnabled===!1?0:1},uQualityLevel:{value:this.resolvedQuality.level}},this.root=new Ye,this.root.name="RouteC_HeightFogAndAtmosphere",this._buildSunShaftRig(),this._buildWeatherField(),this.setQualityTier(this.tier),this.setWeatherMode(this.weatherMode,this.weatherIntensity),Xt(this.root,te.ATMOSPHERE_FOG,{metadata:{tier:this.tier,regionPreset:this.regionPreset,weatherMode:this.weatherMode}}),this.root.dispose=()=>this.dispose(),e.parentScene&&typeof e.parentScene.add=="function"&&e.parentScene.add(this.root)}_buildSunShaftRig(){this.sunShaftGroup=new Ye,this.sunShaftGroup.name="SunShaftRig",this._frameState={time:0,shaftOpacity:0,activeWeatherInstances:0},this._shaftUniforms={uShaftColor:{value:new B(16771261)},uShaftOpacity:{value:.16},uTime:{value:0}};const e=this._registry.trackGeometry(new $o(3.2,22,10,1,!0)),a=this._registry.trackMaterial(new gt({name:"RouteC_SunShaftMaterial",uniforms:this._shaftUniforms,vertexShader:Qa,fragmentShader:Ja,transparent:!0,depthWrite:!1,blending:Ko,side:mt}));this.sunShaftMaterial=a,this.sunShaftMeshes=[];for(let o=0;o<this._maxSunShafts;o+=1){const r=new We(e,a);r.name=`SunShaft_${o}`;const i=o/this._maxSunShafts*Math.PI*2,s=12+o%3*7.5;r.position.set(Math.cos(i)*s,12,Math.sin(i)*s),r.userData.baseOffset={x:Math.cos(i)*s,y:12,z:Math.sin(i)*s},this.sunShaftGroup.add(r),this.sunShaftMeshes.push(r)}this.root.add(this.sunShaftGroup)}_buildWeatherField(){const e=this._registry.trackGeometry(new vo(1,1)),a=new Float32Array(this._maxInstances*4);for(let s=0;s<this._maxInstances;s+=1)a[s*4]=this._rng(),a[s*4+1]=this._rng(),a[s*4+2]=this._rng(),a[s*4+3]=this._rng();e.setAttribute("aParticleSeed",new Qo(a,4));const o=lo[this.weatherMode];this._weatherUniforms={uTime:{value:0},uFocusPos:{value:new Se(0,2,0)},uVolumeExtent:{value:new Se(34,22,34)},uWindVec:{value:new Se(.4,0,.25)},uFallSpeed:{value:o.fallSpeed},uDriftAmp:{value:o.driftAmp},uQuadWidth:{value:o.quadWidth},uQuadHeight:{value:o.quadHeight},uWeatherModeCode:{value:o.code},uParticleColorA:{value:new B(o.colorA)},uParticleColorB:{value:new B(o.colorB)},uParticleOpacity:{value:o.opacity},uWeatherIntensity:{value:this.weatherIntensity}};const r=this._registry.trackMaterial(new gt({name:"RouteC_GPUWeatherField",uniforms:this._weatherUniforms,vertexShader:er,fragmentShader:tr,transparent:!0,depthWrite:!1,side:mt}));this.weatherMaterial=r,this.weatherFieldMesh=new Jo(e,r,this._maxInstances),this.weatherFieldMesh.name="GPUWeatherParticleField",this.weatherFieldMesh.frustumCulled=!1;const i=new uo;for(let s=0;s<this._maxInstances;s+=1)this.weatherFieldMesh.setMatrixAt(s,i);this.weatherFieldMesh.instanceMatrix.needsUpdate=!0,this.root.add(this.weatherFieldMesh)}setQualityTier(e){if(this._disposed)return this;this.tier=ut(e),this.resolvedQuality=so(this.tier),this.uniforms.uQualityLevel.value=this.resolvedQuality.level;const a=Ht(this.tier);this.sunShaftGroup.visible=a>0;for(let r=0;r<this.sunShaftMeshes.length;r+=1)this.sunShaftMeshes[r].visible=r<a;const o=or(this.tier);return this.weatherFieldMesh.count=o,this.root.userData?.renderDomainMeta&&(this.root.userData.renderDomainMeta.tier=this.tier),this}setWeatherMode(e,a=1){if(this._disposed)return this;this.weatherMode=co(e),this.weatherIntensity=ue(Number.isFinite(a)?a:1,0,1);const o=lo[this.weatherMode];return this._weatherUniforms.uWeatherModeCode.value=o.code,this._weatherUniforms.uFallSpeed.value=o.fallSpeed,this._weatherUniforms.uDriftAmp.value=o.driftAmp,this._weatherUniforms.uQuadWidth.value=o.quadWidth,this._weatherUniforms.uQuadHeight.value=o.quadHeight,this._weatherUniforms.uParticleColorA.value.setHex(o.colorA),this._weatherUniforms.uParticleColorB.value.setHex(o.colorB),this._weatherUniforms.uParticleOpacity.value=o.opacity,this._weatherUniforms.uWeatherIntensity.value=this.weatherIntensity,this.weatherFieldMesh.visible=this.weatherMode!==X.NONE&&this.weatherIntensity>.01,this}setRegionFogPreset(e){if(this._disposed)return this;const a=e&&it[e]?e:"morningstar_valley";this.regionPreset=a;const o=it[a];return this.uniforms.uGroundMistColor.value.setHex(o.groundMistColor),this.uniforms.uGroundMistDensity.value=o.groundMistDensity,this.uniforms.uGroundMistBaseY.value=o.groundMistBaseY,this.uniforms.uGroundMistFalloff.value=o.groundMistFalloff,this.uniforms.uValleyBandColor.value.setHex(o.valleyBandColor),this.uniforms.uValleyBandDensity.value=o.valleyBandDensity,this.uniforms.uValleyBandCenterY.value=o.valleyBandCenterY,this.uniforms.uValleyBandHalfHeight.value=o.valleyBandHalfHeight,this.uniforms.uHorizonScatterColor.value.setHex(o.horizonScatterColor),this.uniforms.uHorizonScatterDensity.value=o.horizonScatterDensity,this.uniforms.uHorizonStartM.value=o.horizonStartM,this.uniforms.uHorizonEndM.value=o.horizonEndM,this.uniforms.uSunScatterColor.value.setHex(o.sunScatterColor),this.uniforms.uSunScatterPower.value=o.sunScatterPower,this}getFogUniforms(){return this.uniforms}evaluateHeightFogFactor(e,a){return Ka(e,a,this.uniforms)}update(e=0,a=void 0,o={}){if(this._disposed)return null;const r=Number.isFinite(e)&&e>=0?Math.min(e,.25):0;if(this._elapsedSec=Number.isFinite(a)?a:this._elapsedSec+r,this.uniforms.uTime.value=this._elapsedSec,this._shaftUniforms.uTime.value=this._elapsedSec,this._weatherUniforms.uTime.value=this._elapsedSec,o.focusPos&&typeof o.focusPos=="object"){const c=Number.isFinite(o.focusPos.x)?o.focusPos.x:0,u=Number.isFinite(o.focusPos.y)?o.focusPos.y:2,v=Number.isFinite(o.focusPos.z)?o.focusPos.z:0;this._weatherUniforms.uFocusPos.value.set(c,u,v),this.sunShaftGroup.position.set(c,u,v)}if(o.windVec&&typeof o.windVec=="object"){const c=ue(Number.isFinite(o.windVec.x)?o.windVec.x:0,-30,30),u=ue(Number.isFinite(o.windVec.y)?o.windVec.y:0,-15,15),v=ue(Number.isFinite(o.windVec.z)?o.windVec.z:0,-30,30);this.uniforms.uWindVec.value.set(c,u,v),this._weatherUniforms.uWindVec.value.set(c,u,v)}if(o.sunDir&&typeof o.sunDir=="object"){const c=this.uniforms.uSunDir.value.copy(o.sunDir);(!(c.lengthSq()>1e-12)||!Number.isFinite(c.lengthSq()))&&c.set(.45,.72,.52),c.normalize()}if(o.sunColor!==void 0&&this._shaftUniforms.uShaftColor.value.set(o.sunColor),Number.isFinite(o.weatherIntensity)&&(this.weatherIntensity=ue(o.weatherIntensity,0,1),this._weatherUniforms.uWeatherIntensity.value=this.weatherIntensity,this.weatherFieldMesh.visible=this.weatherMode!==X.NONE&&this.weatherIntensity>.01),Number.isFinite(o.fogDensityScale)){const c=ue(o.fogDensityScale,0,3),u=it[this.regionPreset];this.uniforms.uGroundMistDensity.value=u.groundMistDensity*c,this.uniforms.uValleyBandDensity.value=u.valleyBandDensity*c,this.uniforms.uHorizonScatterDensity.value=u.horizonScatterDensity*c}const i=this.uniforms.uSunDir.value,s=ue(Number.isFinite(o.cloudCover)?o.cloudCover:.25,0,1),n=ue((i.y-.06)/.42,0,1),l=Ht(this.tier),f=l>0?ue(n*(1-s*.75)*.22,0,.24):0;if(this._shaftUniforms.uShaftOpacity.value=f,this.sunShaftGroup.visible=l>0&&f>.005,this.sunShaftGroup.visible){const c=ue(-i.z*.65,-.75,.75),u=ue(i.x*.65,-.75,.75);for(let v=0;v<l;v+=1)this.sunShaftMeshes[v].rotation.set(c,0,u)}const m=this._frameState;return m.time=this._elapsedSec,m.shaftOpacity=f,m.activeWeatherInstances=this.weatherFieldMesh.visible?this.weatherFieldMesh.count:0,m}getState(){return{tier:this.tier,weatherMode:this.weatherMode,weatherIntensity:this.weatherIntensity,regionPreset:this.regionPreset,activeWeatherInstances:this.weatherFieldMesh.visible?this.weatherFieldMesh.count:0,activeSunShafts:this.sunShaftGroup.visible?Ht(this.tier):0,disposed:this._disposed}}dispose(){this._disposed||(this._disposed=!0,this.root.parent&&this.root.parent.remove(this.root),this._registry.dispose(),this.root.userData?.hybridDisposal&&(this.root.userData.hybridDisposal.disposed=!0))}};C(Jt,"HeightFogAtmosphereController");let mo=Jt;_.NEUTRAL,_.HAPPY,_.ANGRY,_.SURPRISED,_.FOCUSED,_.TIRED,_.TALKING,_.INJURED;_.NEUTRAL+"",_.HAPPY+"",_.ANGRY+"",_.SURPRISED+"",_.FOCUSED+"",_.TIRED+"",_.TALKING+"",_.INJURED+"";ae.CAPE,ae.CAPE,ae.SKIRT,ae.SKIRT,ae.SCARF,ae.HAIR;export{bo as A,Nt as B,It as C,Ut as D,Yt as E,F as G,ur as H,Pt as M,te as R,he as S,sr as V,oo as W,it as a,Aa as b,Zt as c,mo as d,Wo as e,To as f,Ao as g,xo as h,ra as i,go as j,So as k,ha as l,Co as m,ut as n,da as o,nr as p,mr as q,so as r,Mo as s,Xt as t,Za as u,lr as v,Ga as w,cr as x,T as y,ya as z};
