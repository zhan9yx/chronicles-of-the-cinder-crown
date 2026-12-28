var Ue=Object.defineProperty;var x=(n,e)=>Ue(n,"name",{value:e,configurable:!0});import{I as Te,q as L,V as J,M as Q,a7 as Ze,p as Ye,g as te,a9 as fe,d as Ae,K as f,B as ne,o as Se,F as de}from"./vendor-three-DpCdWH8B.js";import{r as _e,S as qe,c as ge,V as Xe,a as Qe}from"./SeasonsAndDynamicWeather3D-Cm3dfB_c.js";import{n as be,D as Ke,S as ue,c as ze}from"./ShaderQuality-CWtXtM9m.js";import{r as $e,s as Je}from"./FixtureWaterMaterial-OskUTVcx.js";import{G as Ce}from"./VoxelMesherAndShaders-BaKAWGKp.js";const ce=Object.freeze({ok:!1,reason:"disposed"}),et=Object.freeze({ok:!0,applied:!0}),tt=Object.freeze({ok:!0,applied:!1}),Re=Object.freeze({ok:!1,reason:"sheltered_sky_frame"}),ot=Object.freeze({ok:!1,reason:"missing_inputs"}),Ge=Object.freeze({LOW:0,MEDIUM:1,HIGH:2}),it="CelestialSkyAndAuroraDome3D",V="sky_cloud_wind_vector",U="sky_dome_secondary_rainbow_toggle",K=qe,Oe=.002,De=120,xe=4096,Ne=2048,Pe=1e-4,Fe=.001,Me=Object.freeze([]),at=new Set(["__proto__","constructor","prototype"]),rt=new Set(["tick","seconds","tier","requestedTier","sunDirection","rain01","shelter01","sheltered","cloudWind","secondaryRainbow"]),st=new Set(["permitted","space","x","z","speedMps","direction","calm","clamped","reason"]),nt=new Set(["permitted","value","allowedByTier","primaryAllowedByTier","opacityScale","reason"]),lt=new Set(["x","z"]),ct=new Set(["x","y","z"]),ut=/\buniform\s+float\s+uCloudWindEnabled\b/,ht=/\buCloudWindEnabled\b/g,dt=/\buniform\s+vec2\s+uCloudWindOffset\b/,pt=/\buCloudWindOffset\b/g,mt=/\buniform\s+float\s+uSecondaryRainbowScale\b/,ft=/\buSecondaryRainbowScale\b/g,G=x(n=>Object.freeze({ok:!1,reason:n}),"failSky"),oe=x((n,e)=>Object.prototype.hasOwnProperty.call(n,e),"hasOwn"),q=x(n=>typeof n=="number"&&Number.isFinite(n),"isFiniteNumber"),ye=x(n=>q(n)&&Number.isFinite(Math.fround(n)),"isFloat32Finite"),St=x(n=>typeof n=="number"&&Number.isSafeInteger(n)&&n>=0,"isNonNegativeSafeInt"),je=x(n=>typeof n=="string"&&n.length>0&&n===n.trim(),"isTrimmedNonEmptyString"),k=x(n=>n===0?0:n,"cleanZero");function gt(n){if(n===null||typeof n!="object"||Array.isArray(n))return!1;const e=Object.getPrototypeOf(n);return e===Object.prototype||e===null}x(gt,"isPlainRecord");function he(n,e,o){if(!gt(n))return G(o);const i=Reflect.ownKeys(n),t=Object.create(null);for(let r=0;r<i.length;r+=1){const a=i[r];if(typeof a!="string")return G(o);if(at.has(a))return G("dangerous_property");if(!e.has(a))return G("unknown_field");const s=Object.getOwnPropertyDescriptor(n,a);if(!s||!s.enumerable||!oe(s,"value"))return G(o);t[a]=s.value}return i.length!==e.size?G(o):t}x(he,"readExactDataRecord");function vt(n){const e=he(n,ct,"invalid_sun_direction");if(e.ok===!1)return e;const{x:o,y:i,z:t}=e;if(!q(o)||!q(i)||!q(t))return G("invalid_sun_direction");const r=Math.hypot(o,i,t);return!Number.isFinite(r)||Math.abs(r-1)>Pe?G("invalid_sun_direction"):{x:k(o),y:k(i),z:k(t)}}x(vt,"parseSkyUnitVec3");function yt(n){const e=he(n,st,"invalid_cloud_wind");if(e.ok===!1)return e;const{permitted:o,space:i,x:t,z:r,speedMps:a,direction:s,calm:u,clamped:c,reason:l}=e;if(typeof o!="boolean"||i!=="world_xz"||!ye(t)||!ye(r)||!ye(a)||a<0||typeof u!="boolean"||typeof c!="boolean"||!je(l)||o&&l!=="permitted"||!o&&l==="permitted")return G("invalid_cloud_wind");const p=he(s,lt,"invalid_cloud_wind");if(p.ok===!1)return p;if(!q(p.x)||!q(p.z))return G("invalid_cloud_wind");if(u){if(t!==0||r!==0||a!==0||p.x!==0||p.z!==0)return G("invalid_cloud_wind")}else{const S=Math.hypot(p.x,p.z);if(a<=0||!Number.isFinite(S)||Math.abs(S-1)>Pe)return G("invalid_cloud_wind");const m=t/a,v=r/a;if(!Number.isFinite(m)||!Number.isFinite(v)||Math.abs(m-p.x)>Fe||Math.abs(v-p.z)>Fe)return G("invalid_cloud_wind")}return{permitted:o,x:k(t),z:k(r),speedMps:k(a),dirX:k(p.x),dirZ:k(p.z),calm:u,clamped:c,reason:l}}x(yt,"parseSkyCloudWind");function wt(n){const e=he(n,nt,"invalid_secondary_rainbow");if(e.ok===!1)return e;const{permitted:o,value:i,allowedByTier:t,primaryAllowedByTier:r,opacityScale:a,reason:s}=e;return typeof o!="boolean"||!(typeof i=="boolean"||i===null)||typeof t!="boolean"||typeof r!="boolean"||!q(a)||a<0||a>1||!je(s)||o&&(i===null||s!=="permitted")||!o&&s==="permitted"?G("invalid_secondary_rainbow"):{permitted:o,value:i,allowedByTier:t,primaryAllowedByTier:r,opacityScale:k(a),reason:s}}x(wt,"parseSkySecondaryRainbow");function _t(n){if(n==null)return ot;const e=he(n,rt,"invalid_sky_inputs");if(e.ok===!1)return e;const{tick:o,seconds:i,tier:t,requestedTier:r,sunDirection:a,rain01:s,shelter01:u,sheltered:c,cloudWind:l,secondaryRainbow:p}=e;if(!St(o)||!ye(i)||i<0||typeof t!="string"||!oe(ue,t)||typeof r!="string"||!oe(ue,r)||!q(s)||s<0||s>1||!q(u)||u<0||u>1||typeof c!="boolean"||c!==u>0)return G("invalid_sky_inputs");const S=vt(a);if(S.ok===!1)return S;const m=yt(l);if(m.ok===!1)return m;const v=wt(p);return v.ok===!1?v:{tick:k(o),seconds:k(i),tier:t,requestedTier:r,sunX:S.x,sunY:S.y,sunZ:S.z,rain01:k(s),shelter01:k(u),sheltered:c,cloudWind:m,secondaryRainbow:v}}x(_t,"parseSkyInputs");function We(n){if(!Number.isFinite(n)||n===0)return 0;const e=n%xe;return e>=Ne?k(e-xe):e<-Ne?k(e+xe):k(e)}x(We,"wrapCloudOffset");function bt(n){return n.replace(/\/\*[\s\S]*?\*\//g," ").replace(/\/\/[^\n]*/g," ")}x(bt,"stripGlslComments");function ke(n,e,o){if(!e.test(n))return!1;o.lastIndex=0;let i=0;for(;o.exec(n)!==null;)if(i+=1,i>=2)return!0;return!1}x(ke,"hasDeclaredAndUsedUniform");function Ct(n){const e=bt(n);return{uCloudWindEnabled:ke(e,ut,ht),uCloudWindOffset:ke(e,dt,pt),uSecondaryRainbowScale:ke(e,mt,ft)}}x(Ct,"inspectShaderSourceBindings");function Y(n,e,o){if(!n||typeof n!="object")return null;const i=Object.getOwnPropertyDescriptor(n,e);if(!i||!oe(i,"value"))return null;const t=i.value;if(!t||typeof t!="object")return null;const r=Object.getOwnPropertyDescriptor(t,"value");if(!r||!oe(r,"value")||!r.writable)return null;const a=r.value;if(o==="float")return typeof a=="number"?t:null;if(o==="vec2"){if(!a||typeof a!="object"||a.isVector2!==!0||typeof a.set!="function")return null;const s=Object.getOwnPropertyDescriptor(a,"x"),u=Object.getOwnPropertyDescriptor(a,"y");return s&&u&&oe(s,"value")&&oe(u,"value")&&s.writable&&u.writable&&typeof s.value=="number"&&typeof u.value=="number"?t:null}return null}x(Y,"readUniformSlot");function ve(n,e){return Object.freeze({id:n,target:it,reason:e})}x(ve,"makeSkyGap");function $(n,e,o,i){return Object.freeze({id:n,enabled:e,applied:o,reason:i})}x($,"makeSkyItem");function Ie(n=64e-5,e=768,o=.12,i=0){const t=f.clamp(Number(e)||768,192,2048),r=f.clamp(Number(n)||64e-5,18e-5,.012),a=f.clamp(Number(o)||0,0,1),s=f.clamp(Number(i)||0,-.08,.4),u=r*t,c=f.clamp(u/.4915,.55,2.65),l=f.clamp((t-256)/768,0,1.15),p=f.lerp(.145,.195,Math.min(1,l)),S=Math.pow(c,.42);return f.clamp(p*S+a*.038+s*.11,.115,.34)}x(Ie,"computeHorizonHazeHeightForAtmosphere");const xt=Object.freeze({clear_radiant_breeze:Object.freeze({weatherId:"clear_radiant_breeze",zenithHex:"#235a9e",midSkyHex:"#568ec4",horizonHex:"#739cc4",sunGlowHex:"#ffd29a",mieTintHex:"#ffe4bc",cloudCover:.08,hostileGloomMix:0,eclipseStrength:0,manaAuroraTide:0,hexagramRuneStrength:0,sakuraWarmth:0,sunshowerRainbow:0}),spring_blossom_petal_gust:Object.freeze({weatherId:"spring_blossom_petal_gust",zenithHex:"#2a5fa3",midSkyHex:"#6698c9",horizonHex:"#82a7cd",sunGlowHex:"#ffd6be",mieTintHex:"#ffe1ea",cloudCover:.14,hostileGloomMix:0,eclipseStrength:0,manaAuroraTide:.18,hexagramRuneStrength:.1,sakuraWarmth:.92,sunshowerRainbow:0}),summer_sunshower_rainbow_mist:Object.freeze({weatherId:"summer_sunshower_rainbow_mist",zenithHex:"#2262a8",midSkyHex:"#5a97ca",horizonHex:"#78a6ce",sunGlowHex:"#ffe0a3",mieTintHex:"#fff0c8",cloudCover:.32,hostileGloomMix:0,eclipseStrength:0,manaAuroraTide:.14,hexagramRuneStrength:.06,sakuraWarmth:.12,sunshowerRainbow:1}),monsoon_downpour_storm:Object.freeze({weatherId:"monsoon_downpour_storm",zenithHex:"#25394f",midSkyHex:"#3e5873",horizonHex:"#516f8c",sunGlowHex:"#9fb4c7",mieTintHex:"#8ea6bd",cloudCover:.82,hostileGloomMix:.28,eclipseStrength:0,manaAuroraTide:0,hexagramRuneStrength:0,sakuraWarmth:0,sunshowerRainbow:0}),thunder_tempest_lightning:Object.freeze({weatherId:"thunder_tempest_lightning",zenithHex:"#182436",midSkyHex:"#283a52",horizonHex:"#364a63",sunGlowHex:"#8ba4c4",mieTintHex:"#7d95b5",cloudCover:.94,hostileGloomMix:.46,eclipseStrength:0,manaAuroraTide:0,hexagramRuneStrength:0,sakuraWarmth:0,sunshowerRainbow:0}),autumn_amber_leaf_gale:Object.freeze({weatherId:"autumn_amber_leaf_gale",zenithHex:"#245491",midSkyHex:"#5b89b8",horizonHex:"#7a9ec2",sunGlowHex:"#ffc47d",mieTintHex:"#ffdba8",cloudCover:.16,hostileGloomMix:0,eclipseStrength:0,manaAuroraTide:0,hexagramRuneStrength:0,sakuraWarmth:.26,sunshowerRainbow:0}),dense_valley_spirit_fog:Object.freeze({weatherId:"dense_valley_spirit_fog",zenithHex:"#365d82",midSkyHex:"#5d84a6",horizonHex:"#789ec0",sunGlowHex:"#ffe3b5",mieTintHex:"#e6f4f1",cloudCover:.38,hostileGloomMix:0,eclipseStrength:0,manaAuroraTide:.22,hexagramRuneStrength:.14,sakuraWarmth:0,sunshowerRainbow:.16}),winter_snowfall_flurry:Object.freeze({weatherId:"winter_snowfall_flurry",zenithHex:"#3c5b7c",midSkyHex:"#597999",horizonHex:"#6f90af",sunGlowHex:"#dce9f7",mieTintHex:"#e5effa",cloudCover:.4,hostileGloomMix:.06,eclipseStrength:0,manaAuroraTide:0,hexagramRuneStrength:0,sakuraWarmth:0,sunshowerRainbow:0}),howling_alpine_blizzard:Object.freeze({weatherId:"howling_alpine_blizzard",zenithHex:"#314963",midSkyHex:"#476382",horizonHex:"#5c7c9e",sunGlowHex:"#c8daed",mieTintHex:"#d0e0f0",cloudCover:.88,hostileGloomMix:.24,eclipseStrength:0,manaAuroraTide:0,hexagramRuneStrength:0,sakuraWarmth:0,sunshowerRainbow:0}),volcanic_cinder_ashfall:Object.freeze({weatherId:"volcanic_cinder_ashfall",zenithHex:"#261412",midSkyHex:"#3d1d17",horizonHex:"#4a1c14",sunGlowHex:"#e06d3b",mieTintHex:"#c95a2e",cloudCover:.76,hostileGloomMix:.72,eclipseStrength:.22,manaAuroraTide:0,hexagramRuneStrength:0,sakuraWarmth:0,sunshowerRainbow:0}),isekai_mana_aurora_spore_tide:Object.freeze({weatherId:"isekai_mana_aurora_spore_tide",zenithHex:"#0d2b4c",midSkyHex:"#1b5876",horizonHex:"#2f6e86",sunGlowHex:"#ffe59e",mieTintHex:"#8ef5e2",cloudCover:.12,hostileGloomMix:0,eclipseStrength:0,manaAuroraTide:1,hexagramRuneStrength:.94,sakuraWarmth:0,sunshowerRainbow:0}),eclipse_crimson_miasma:Object.freeze({weatherId:"eclipse_crimson_miasma",zenithHex:"#220916",midSkyHex:"#4f1728",horizonHex:"#4c1828",sunGlowHex:"#d9543e",mieTintHex:"#b8333a",cloudCover:.8,hostileGloomMix:.86,eclipseStrength:1,manaAuroraTide:0,hexagramRuneStrength:.36,sakuraWarmth:0,sunshowerRainbow:0})});function se(n,e,o,i,t,r,a){const s=[[e,o,a,t,o,a,t,r,a,e,r,a],[t,o,i,e,o,i,e,r,i,t,r,i],[e,r,a,t,r,a,t,r,i,e,r,i],[e,o,i,t,o,i,t,o,a,e,o,a],[t,o,a,t,o,i,t,r,i,t,r,a],[e,o,i,e,o,a,e,r,a,e,r,i]];for(let u=0;u<s.length;u++){const c=s[u];n.push(c[0],c[1],c[2],c[3],c[4],c[5],c[6],c[7],c[8],c[0],c[1],c[2],c[6],c[7],c[8],c[9],c[10],c[11])}}x(se,"pushSkyMicroVoxelBox");function Ve(n,e,o,i,t,r,a,s){const u=i-e,c=t-o,l=Math.max(1e-5,Math.hypot(u,c)),p=-c/l*r,S=u/l*r,m=e-p,v=o-S,h=i-p,y=t-S,C=i+p,M=t+S,_=e+p,w=o+S;n.push(m,v,s,h,y,s,C,M,s,m,v,s,C,M,s,_,w,s,h,y,a,m,v,a,_,w,a,h,y,a,_,w,a,C,M,a),n.push(m,v,a,h,y,a,h,y,s,m,v,a,h,y,s,m,v,s,h,y,a,C,M,a,C,M,s,h,y,a,C,M,s,h,y,s,C,M,a,_,w,a,_,w,s,C,M,a,_,w,s,C,M,s,_,w,a,m,v,a,m,v,s,_,w,a,m,v,s,_,w,s)}x(Ve,"pushSkyVoxelOrientedBarXY");function Mt(){const n=[];for(let r=-7;r<=7;r++){const a=r*.098;let s=99,u=-99;for(let c=-7;c<=7;c++){const l=c*.098;Math.hypot(a,l)<=.72&&(c<s&&(s=c),c>u&&(u=c))}if(s<=u){const c=(s-.5)*.098-.0025,l=(u+.5)*.098+.0025,p=(r-.5)*.098-.0025,S=(r+.5)*.098+.0025,m=.028+(1-Math.abs(r)/8)*.024;se(n,p,c,-m,S,l,m)}}const t=new ne;return t.setAttribute("position",new de(n,3)),t.computeVertexNormals(),t.computeBoundingSphere(),t}x(Mt,"buildMicroVoxelSolidSolarCoreDiscGeometry");function Ee(n=6,e=.19,o=1.18,i=!0){const t=[];for(let s=-n;s<=n;s++){const u=s*e;let c=99,l=-99;for(let p=-n;p<=n;p++){const S=p*e;Math.hypot(u,S)<=o&&(p<c&&(c=p),p>l&&(l=p))}if(c<=l){const p=(c-.5)*e-.002,S=(l+.5)*e+.002,m=(s-.5)*e-.002,v=(s+.5)*e+.002;se(t,m,p,-.018,v,S,.018)}}if(i){const s=o+e*.72,u=e*.65;se(t,-s,-u,-.012,s,u,.012),se(t,-u,-s,-.012,u,s,.012)}const a=new ne;return a.setAttribute("position",new de(t,3)),a.computeVertexNormals(),a.computeBoundingSphere(),a}x(Ee,"buildMicroVoxelSteppedSolarCoronaDiscGeometry");function kt(){const n=[];for(let t=-5;t<=5;t++){const r=t*.125;let a=99,s=-99;for(let u=-5;u<=5;u++){const c=u*.125;Math.hypot(r,c)<=.68&&(u<a&&(a=u),u>s&&(s=u))}if(a<=s){const u=(a-.5)*.125,c=(s+.5)*.125,l=(t-.5)*.125,p=(t+.5)*.125,S=.032+(1-Math.abs(t)/6)*.028;se(n,l,u,-S,p,c,S)}}const i=new ne;return i.setAttribute("position",new de(n,3)),i.computeVertexNormals(),i.computeBoundingSphere(),i}x(kt,"buildMicroVoxelEclipseObsidianCoreGeometry");function Ht(){const n=[];for(let t=0;t<24;t++){const r=t/24*Math.PI*2,a=(t+1)/24*Math.PI*2,s=t%2===0?.038:-.018;if(Ve(n,Math.cos(r)*(.8+s),Math.sin(r)*(.8+s),Math.cos(a)*(.8+s),Math.sin(a)*(.8+s),.068,-.022,.022),t%2===0){const u=(r+a)*.5,c=Math.cos(u)*(.8+.14),l=Math.sin(u)*(.8+.14);se(n,c-.048,l-.048,-.026,c+.048,l+.048,.026)}}const i=new ne;return i.setAttribute("position",new de(n,3)),i.computeVertexNormals(),i.computeBoundingSphere(),i}x(Ht,"buildMicroVoxelEclipseGoldCoronaRingGeometry");function Tt(){const n=[];for(let i=0;i<12;i++){const t=i/12*Math.PI*2,r=i%3===0,a=r?5:3,s=r?.82:.46;for(let u=0;u<a;u++){const c=u/a,l=(u+1)/a,p=.86+c*s,S=.86+l*s,m=(r?.088:.056)*(1-c*.68);Ve(n,Math.cos(t)*p,Math.sin(t)*p,Math.cos(t)*S,Math.sin(t)*S,m,-.018,.018)}}const o=new ne;return o.setAttribute("position",new de(n,3)),o.computeVertexNormals(),o.computeBoundingSphere(),o}x(Tt,"buildMicroVoxelEclipseCrimsonFlareCrownGeometry");function At(n=1,e=24){const o=Math.max(8,e|0),i=o+1,r=i*i*6,a=o*o*2*6,s=new Float32Array(r*3),u=new Float32Array(r*3),c=new Float32Array(r*2),l=r>65535?new Uint32Array(a*3):new Uint16Array(a*3),p=[{n:[0,0,1],u:[1,0,0],v:[0,1,0]},{n:[0,0,-1],u:[-1,0,0],v:[0,1,0]},{n:[1,0,0],u:[0,0,-1],v:[0,1,0]},{n:[-1,0,0],u:[0,0,1],v:[0,1,0]},{n:[0,1,0],u:[1,0,0],v:[0,0,-1]},{n:[0,-1,0],u:[1,0,0],v:[0,0,1]}],S=Math.max(.1,Number(n)||1);let m=0,v=0;for(let y=0;y<6;y++){const C=p[y],M=m;for(let _=0;_<=o;_++){const w=_/o,H=Math.tan((w*2-1)*(Math.PI*.25));for(let T=0;T<=o;T++){const F=T/o,W=Math.tan((F*2-1)*(Math.PI*.25)),D=C.n[0]+W*C.u[0]+H*C.v[0],A=C.n[1]+W*C.u[1]+H*C.v[1],z=C.n[2]+W*C.u[2]+H*C.v[2],R=1/Math.max(1e-8,Math.hypot(D,A,z)),I=D*R,E=A*R,P=z*R;s[m*3]=I*S,s[m*3+1]=E*S,s[m*3+2]=P*S,u[m*3]=I,u[m*3+1]=E,u[m*3+2]=P,c[m*2]=F,c[m*2+1]=w,m++}}for(let _=0;_<o;_++){const w=M+_*i,H=M+(_+1)*i;for(let T=0;T<o;T++){const F=w+T,W=F+1,D=H+T,A=D+1;l[v++]=F,l[v++]=W,l[v++]=A,l[v++]=F,l[v++]=A,l[v++]=D}}}const h=new ne;return h.setAttribute("position",new Se(s,3)),h.setAttribute("normal",new Se(u,3)),h.setAttribute("uv",new Se(c,2)),h.setIndex(new Se(l,1)),h.computeBoundingSphere(),h}x(At,"buildCelestialSkyVaultBufferGeometry");const Be=new J(0,0,1),He=class He{constructor(e={}){this.scene=e.scene||null,this._explicitWeatherId=e.weatherId?_e(e.weatherId):null,this.uniforms={uTime:{value:0},uZenithColor:{value:new L("#245a9e")},uMidSkyColor:{value:new L("#588ec2")},uHorizonColor:{value:new L("#739bc2")},uSunDir:{value:new J(.55,.62,.52).normalize()},uSunGlowColor:{value:new L("#ffd096")},uMieTintColor:{value:new L("#ffe2b8")},uAuroraEmerald:{value:new L("#28f09c")},uAuroraCyan:{value:new L("#38e8df")},uAuroraViolet:{value:new L("#9556f0")},uAuroraStarGold:{value:new L("#f6cd61")},uDaylightFactor:{value:.95},uTwilightStrength:{value:.16},uAuroraStrength:{value:0},uStarStrength:{value:0},uCloudCover:{value:.12},uLightningFlash:{value:0},uLightningCloudPulse:{value:0},uFogDensity:{value:64e-5},uRenderDistanceMeters:{value:768},uHorizonHazeHeight:{value:.185},uMieGlowStrength:{value:1},uMieAnisotropy:{value:.78},uHostileGloomMix:{value:0},uHostileCloudTint:{value:new L("#4a1c14")},uCirrusStrength:{value:.36},uCrepuscularStrength:{value:.42},uMilkyWayStrength:{value:1},uOzoneTwilightDepth:{value:.28},uEclipseStrength:{value:0},uManaAuroraTide:{value:0},uHexagramRuneStrength:{value:0},uSakuraWarmth:{value:0},uSunshowerRainbowStrength:{value:0},uCloudWindEnabled:{value:0},uCloudWindOffset:{value:new Te(0,0)},uSecondaryRainbowScale:{value:K}},this._fallbackMieColor=new L("#ffe2b8"),this._fallbackHostileTint=new L("#4a1c14"),this._eclipseTintColor=new L("#5a1428"),this._tmpSunNorm=new J(.55,.62,.52).normalize(),this._trueSolarDir=new J(.55,.62,.52).normalize(),this._isLunarOverrideActive=!1,this._activeWeatherId=this._explicitWeatherId||"clear_radiant_breeze",this._lastOpticalAntiSolarState=ge(this._trueSolarDir,{weatherId:this._activeWeatherId}),this._maxQualityTier=e.maxQualityTier?be(e.maxQualityTier):null,this._hasStandardDerivatives=e.capabilities?.standardDerivatives!==!1,this._allowCloudWindCapability=e.capabilities?.sky_cloud_wind_vector!==!1,this._allowSecondaryRainbowCapability=e.capabilities?.sky_dome_secondary_rainbow_toggle!==!1,this._contextLost=e.capabilities?.contextLost===!0,this._contextGeneration=0,this.qualityTier=e.qualityTier?be(e.qualityTier):Ke,this.surfaceFrame=null,this._disposed=!1,this._cachedShaderSource=null,this._cachedShaderBindings=null,this._capCache={has:!1,disposed:!1,hasMesh:!1,contextLost:!1,contextGeneration:-1,mat:null,matVersion:-1,fragmentShader:null,uniforms:null,cwEnabledSlot:null,cwOffsetSlot:null,srScaleSlot:null,allowCloudWind:!0,allowSecondaryRainbow:!0,standardDerivatives:!0,caps:null,gaps:Me},this._skyInputState={cloudWindApplied:!1,cloudWindX:0,cloudWindZ:0,cloudWindSeconds:0,cloudWindOffsetX:0,cloudWindOffsetZ:0,secondaryRainbowApplied:!1,secondaryRainbowValue:null,secondaryRainbowScale:K},this._lastSkyInputSnap={has:!1,material:null,contextGeneration:-1,cwEnabledSlot:null,cwOffsetSlot:null,srScaleSlot:null,cwSupported:!1,srSupported:!1,tick:-1,seconds:-1,tier:null,requestedTier:null,sunX:0,sunY:0,sunZ:0,rain01:-1,cwPermitted:!1,cwX:0,cwZ:0,cwSpeed:0,cwCalm:!1,cwClamped:!1,cwReason:"",srPermitted:!1,srValue:null,srAllowedByTier:!1,srPrimaryAllowedByTier:!1,srOpacityScale:0,srReason:"",dedupResult:null},this._surfaceSunDirScratch=new J(.55,.62,.52).normalize(),this._surfaceAnchorScratch=new J(0,6,0),this._surfaceStateScratch={},this._lastSurfaceSnap={has:!1,tier:this.qualityTier,hasOverrides:!1,weatherId:null,cloudCover:-1,fogDensity:-1,daylightFactor:-1,twilightStrength:-1,auroraStrength:-1,starStrength:-1,rainbowArcStrength:-1,lightningFlash:-1,hostileGloomMix:-1,horizonHazeHeight:-1,subterraneanFloor:0,zenithHex:-1,midSkyHex:-1,horizonHex:-1,sunGlowHex:-1,anchorX:0,anchorY:6,anchorZ:0,camFar:-1},this._geometry=At(1,24),this._material=this._createSkyMaterial(),this.mesh=new Q(this._geometry,this._material),this.mesh.name="atmosphere_celestial_sky_aurora_dome",this.mesh.frustumCulled=!1,this.mesh.castShadow=!1,this.mesh.receiveShadow=!1,this.mesh.renderOrder=-1e3,this.mesh.raycast=()=>{},this.mesh.scale.setScalar(2440),this._initMicroVoxelEclipseCoronaAssembly(),this.scene&&this.scene.add(this.mesh)}_createSkyMaterial(){return new Ze({uniforms:this.uniforms,side:Ye,depthWrite:!1,depthTest:!0,fog:!1,transparent:!1,toneMapped:!0,vertexShader:`
        varying vec3 vSkyDir;
        void main() {
          vSkyDir = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }
      `,fragmentShader:`
        uniform float uTime;
        uniform vec3 uZenithColor;
        uniform vec3 uMidSkyColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunDir;
        uniform vec3 uSunGlowColor;
        uniform vec3 uMieTintColor;
        uniform vec3 uAuroraEmerald;
        uniform vec3 uAuroraCyan;
        uniform vec3 uAuroraViolet;
        uniform vec3 uAuroraStarGold;
        uniform float uDaylightFactor;
        uniform float uTwilightStrength;
        uniform float uAuroraStrength;
        uniform float uStarStrength;
        uniform float uCloudCover;
        uniform float uLightningFlash;
        uniform float uLightningCloudPulse;
        uniform float uFogDensity;
        uniform float uRenderDistanceMeters;
        uniform float uHorizonHazeHeight;
        uniform float uMieGlowStrength;
        uniform float uMieAnisotropy;
        uniform float uHostileGloomMix;
        uniform vec3 uHostileCloudTint;
        uniform float uCirrusStrength;
        uniform float uCrepuscularStrength;
        uniform float uMilkyWayStrength;
        uniform float uOzoneTwilightDepth;
        uniform float uEclipseStrength;
        uniform float uManaAuroraTide;
        uniform float uHexagramRuneStrength;
        uniform float uSakuraWarmth;
        uniform float uSunshowerRainbowStrength;
        uniform float uCloudWindEnabled;
        uniform vec2 uCloudWindOffset;
        uniform float uSecondaryRainbowScale;

        varying vec3 vSkyDir;

        float skyHash21( vec2 p ) {
          vec3 p3 = fract( vec3( p.xyx ) * vec3( 0.1031, 0.1030, 0.0973 ) );
          p3 += dot( p3, p3.yzx + 33.33 );
          return fract( ( p3.x + p3.y ) * p3.z );
        }

        float skyNoise2( vec2 p ) {
          vec2 i = floor( p );
          vec2 f = fract( p );
          f = f * f * ( 3.0 - 2.0 * f );
          float a = skyHash21( i );
          float b = skyHash21( i + vec2( 1.0, 0.0 ) );
          float c = skyHash21( i + vec2( 0.0, 1.0 ) );
          float d = skyHash21( i + vec2( 1.0, 1.0 ) );
          return mix( mix( a, b, f.x ), mix( c, d, f.x ), f.y );
        }

        // 4-octave rotated FBM for volumetric cumulus billows & hostile storm/ash clouds
        float skyVolumetricFbm( vec2 p ) {
          float sum = 0.0;
          float amp = 0.52;
          mat2 rot = mat2( 0.80, -0.60, 0.60, 0.80 );
          for ( int i = 0; i < 4; i++ ) {
            sum += amp * skyNoise2( p );
            p = rot * p * 2.07 + vec2( 4.17, 2.83 );
            amp *= 0.50;
          }
          return clamp( sum, 0.0, 1.0 );
        }

        // Physical Cornette-Shanks / Henyey-Greenstein aerosol forward-scattering phase function
        float cornetteShanksMie( float cosTheta, float g ) {
          float gc = clamp( g, 0.05, 0.94 );
          float g2 = gc * gc;
          float mu = clamp( cosTheta, -1.0, 1.0 );
          float num = 1.5 * ( 1.0 - g2 ) * ( 1.0 + mu * mu );
          float denom = ( 2.0 + g2 ) * pow( max( 1.0 + g2 - 2.0 * gc * mu, 1e-3 ), 1.5 );
          return num / max( denom, 1e-4 );
        }

        // Signed distance to a 2D line segment for ancient Isekai hexagram star-track watermarks
        float sdSegment2D( vec2 p, vec2 a, vec2 b ) {
          vec2 pa = p - a;
          vec2 ba = b - a;
          float h = clamp( dot( pa, ba ) / max( dot( ba, ba ), 1e-5 ), 0.0, 1.0 );
          return length( pa - ba * h );
        }

        float evalAncientHexagramTrack( vec2 uv, float rotRad ) {
          float c = cos( rotRad );
          float s = sin( rotRad );
          vec2 p = mat2( c, -s, s, c ) * uv;
          float r = length( p );

          // Quantize slightly to subtle micro-voxel astrolabe stepping
          vec2 pq = floor( p * 96.0 + 0.5 ) / 96.0;
          float ringOuter = abs( r - 0.82 );
          float ringInner = abs( r - 0.42 );

          float dHex = 10.0;
          for ( int tri = 0; tri < 2; tri++ ) {
            float off = float( tri ) * 1.04719755;
            vec2 v0 = vec2( cos( off ), sin( off ) ) * 0.80;
            vec2 v1 = vec2( cos( off + 2.0943951 ), sin( off + 2.0943951 ) ) * 0.80;
            vec2 v2 = vec2( cos( off + 4.1887902 ), sin( off + 4.1887902 ) ) * 0.80;
            dHex = min( dHex, sdSegment2D( pq, v0, v1 ) );
            dHex = min( dHex, sdSegment2D( pq, v1, v2 ) );
            dHex = min( dHex, sdSegment2D( pq, v2, v0 ) );
          }

          float trackLine = smoothstep( 0.022, 0.004, min( dHex, min( ringOuter, ringInner ) ) );
          float spokeAngle = atan( p.y, p.x );
          float tickMarks = smoothstep( 0.92, 0.995, cos( spokeAngle * 12.0 ) ) * smoothstep( 0.06, 0.01, abs( r - 0.82 ) );
          return clamp( trackLine + tickMarks * 0.65, 0.0, 1.0 );
        }

        void main() {
          vec3 dir = normalize( vSkyDir );
          float elev = clamp( dir.y, -0.25, 1.0 );
          float upperH = max( elev, 0.0 );
          float eclipseMix = clamp( uEclipseStrength, 0.0, 1.0 );
          float manaTide = clamp( uManaAuroraTide, 0.0, 1.25 );
          float gloomMix = clamp( max( uHostileGloomMix, eclipseMix * 0.82 ), 0.0, 1.0 );

          // 1. Multi-Wavelength Rayleigh Optical-Depth Gradient + Demon-Lord Eclipse & Mana-Tide Vault Shift
          //    C2-continuous transmittance dissolves upper sky into exact uHorizonColor (scene.fog.color)
          float hazeHeight = clamp( uHorizonHazeHeight, 0.11, 0.36 );
          float zenithCurve = pow( smoothstep( 0.09, 0.93, upperH ), 0.84 );

          vec3 baseZenith = mix( uZenithColor, vec3( 0.125, 0.032, 0.082 ), eclipseMix * 0.86 );
          vec3 baseMidSky = mix( uMidSkyColor, vec3( 0.310, 0.086, 0.156 ), eclipseMix * 0.82 );
          if ( manaTide > 0.02 ) {
            baseZenith = mix( baseZenith, vec3( 0.052, 0.175, 0.310 ), clamp( manaTide * 0.42, 0.0, 0.45 ) );
            baseMidSky = mix( baseMidSky, vec3( 0.105, 0.350, 0.465 ), clamp( manaTide * 0.36, 0.0, 0.40 ) );
          }

          vec3 rayleighMid = mix( baseMidSky, baseZenith, smoothstep( 0.0, 0.55, zenithCurve ) );
          vec3 upperSky = mix( rayleighMid, baseZenith, zenithCurve );

          float effectiveTwilight = uTwilightStrength * ( 1.0 - gloomMix * 0.78 );
          if ( effectiveTwilight > 0.01 && uOzoneTwilightDepth > 0.01 ) {
            vec3 chappuisIndigo = baseZenith * vec3( 0.72, 0.80, 1.16 );
            float ozoneMask = smoothstep( 0.24, 0.88, upperH ) * clamp( effectiveTwilight * uOzoneTwilightDepth, 0.0, 0.48 );
            upperSky = mix( upperSky, chappuisIndigo, ozoneMask );
          }

          float horizonClearance = 1.0 - exp( -pow( upperH / hazeHeight, 1.32 ) );
          vec3 skyCol = mix( uHorizonColor, upperSky, horizonClearance );

          vec3 sunN = normalize( uSunDir );
          float sunDot = dot( dir, sunN );
          vec2 horizDir = normalize( dir.xz + vec2( 1e-5 ) );
          vec2 horizSun = normalize( sunN.xz + vec2( 1e-5 ) );
          float azimAlign = clamp( dot( horizDir, horizSun ) * 0.5 + 0.5, 0.0, 1.0 );

          // Anti-solar Belt of Venus (rose-lilac upper arch) & cool Earth-shadow band opposite low sun
          if ( effectiveTwilight > 0.01 ) {
            float antiSolar = pow( 1.0 - azimAlign, 1.45 );
            float earthShadowMask = horizonClearance * exp( -upperH * 4.2 ) * antiSolar * effectiveTwilight;
            float venusBeltMask = horizonClearance * exp( -pow( ( upperH - 0.16 ) / 0.11, 2.0 ) ) * antiSolar * effectiveTwilight;
            vec3 earthShadowTint = mix( uHorizonColor * vec3( 0.82, 0.86, 1.06 ), baseZenith * 1.18, 0.40 );
            vec3 venusRoseTint = mix( uHorizonColor * 1.05, vec3( 0.66, 0.46, 0.64 ), 0.42 );
            skyCol = mix( skyCol, earthShadowTint, clamp( earthShadowMask * 0.36, 0.0, 0.34 ) );
            skyCol = mix( skyCol, venusRoseTint, clamp( venusBeltMask * 0.24 * ( 1.0 - uCloudCover * 0.6 ), 0.0, 0.24 ) );
          }

          // 2. Dual-Lobe Cornette-Shanks Mie Scattering Aureole, Sakura Warmth & Crepuscular Light Rays
          float cloudAtten = ( 1.0 - uCloudCover * 0.70 ) * ( 1.0 - gloomMix * 0.56 );
          float mieStrength = clamp( uMieGlowStrength, 0.0, 2.2 ) * cloudAtten;
          float horizonAnchor = smoothstep( 0.0, max( 0.052, hazeHeight * 0.40 ), upperH );

          float csWide = cornetteShanksMie( sunDot, clamp( uMieAnisotropy * 0.80, 0.32, 0.80 ) );
          float csTight = cornetteShanksMie( sunDot, clamp( uMieAnisotropy, 0.56, 0.91 ) );
          float mieAureole = clamp( csWide * 0.042 + csTight * 0.017, 0.0, 0.70 );

          float solarHazeBelt = exp( -upperH / max( 0.14, hazeHeight * 1.28 ) )
            * pow( azimAlign, mix( 2.45, 1.50, clamp( effectiveTwilight, 0.0, 1.0 ) ) );

          float dayOrTwilight = clamp( uDaylightFactor * 0.85 + effectiveTwilight * 0.65, 0.0, 1.0 );
          vec3 lunarSilverMie = mix( uHorizonColor * 1.26 + vec3( 0.04, 0.07, 0.12 ), vec3( 0.64, 0.80, 1.0 ), 0.48 );
          vec3 sakuraTintedMie = mix( uMieTintColor, vec3( 1.0, 0.85, 0.90 ), clamp( uSakuraWarmth * 0.52, 0.0, 0.55 ) );
          vec3 solarAlignedMie = mix( uHorizonColor * 1.14, sakuraTintedMie, mix( 0.48, 0.78, clamp( effectiveTwilight * 0.85 + 0.25, 0.0, 1.0 ) ) );
          vec3 activeMieColor = mix( lunarSilverMie, solarAlignedMie, dayOrTwilight );
          activeMieColor = mix( activeMieColor, mix( uHorizonColor * 1.06, uHostileCloudTint * 1.16, 0.58 ), gloomMix * 0.62 );
          activeMieColor = mix( activeMieColor, vec3( 0.82, 0.22, 0.28 ), eclipseMix * 0.72 );

          // Subtle crepuscular sunbeam shafts fanning from solar position (boosted in Sunshower Rainbow Mist)
          float lowSunGate = max(
            smoothstep( -0.02, 0.10, sunN.y ) * ( 1.0 - smoothstep( 0.42, 0.76, sunN.y ) ),
            clamp( uSunshowerRainbowStrength, 0.0, 1.0 ) * 0.72 * smoothstep( 0.05, 0.25, sunN.y )
          );
          float rayAngle = atan( dir.y - sunN.y, dot( dir.xz - sunN.xz, vec2( -horizSun.y, horizSun.x ) ) );
          float rayPattern = skyNoise2( vec2( rayAngle * 5.8 + uTime * 0.025, sunDot * 2.2 ) ) * 0.65
            + skyNoise2( vec2( rayAngle * 13.4 - uTime * 0.018, sunDot * 3.5 ) ) * 0.35;
          float crepuscularFan = pow( clamp( sunDot, 0.0, 1.0 ), 3.2 )
            * smoothstep( 0.42, 0.82, rayPattern )
            * lowSunGate
            * clamp( uCrepuscularStrength + uSunshowerRainbowStrength * 0.35, 0.0, 1.35 )
            * ( 0.35 + 0.65 * clamp( uCloudCover * 1.8 + effectiveTwilight * 0.8, 0.0, 1.0 ) )
            * ( 1.0 - gloomMix * 0.82 );

          float mieScatterWeight = clamp(
            ( mieAureole * ( 0.46 + 0.44 * uDaylightFactor )
              + solarHazeBelt * ( 0.14 + 0.28 * effectiveTwilight + 0.10 * uSakuraWarmth )
              + crepuscularFan * 0.16 )
            * mieStrength * horizonAnchor,
            0.0,
            0.66
          );
          skyCol = mix( skyCol, activeMieColor, mieScatterWeight );

          // Sunshower Physical Anti-Solar (-sunN) Continuous Double-Rainbow Atmospheric Mist Veil
          if ( uSunshowerRainbowStrength > 0.008 && elev > 0.004 && sunN.y > 0.0 && sunN.y < 0.6692 ) {
            vec3 antiSunN = -sunN;
            float antiSunCos = dot( dir, antiSunN );
            // Primary 42 deg optical cone (cos 42 deg = 0.74314; outer Red -> inner Violet)
            float primaryBand = clamp( ( antiSunCos - 0.724 ) / 0.038, 0.0, 1.0 );
            float primaryMask = smoothstep( 0.0, 0.22, primaryBand ) * ( 1.0 - smoothstep( 0.78, 1.0, primaryBand ) );
            vec3 rainbowRgb = 0.55 + 0.45 * cos( 6.28318 * ( vec3( 0.0, 0.33, 0.67 ) + primaryBand * 0.82 ) );
            // Secondary 51 deg optical cone (cos 51 deg = 0.62932; reversed inner Red -> outer Violet)
            vec3 secondaryContrib = vec3( 0.0 );
            if ( uSecondaryRainbowScale > 0.0001 ) {
              float secondaryBand = clamp( ( antiSunCos - 0.608 ) / 0.043, 0.0, 1.0 );
              float secondaryMask = smoothstep( 0.0, 0.24, secondaryBand ) * ( 1.0 - smoothstep( 0.76, 1.0, secondaryBand ) );
              vec3 rainbowRgb2 = 0.55 + 0.45 * cos( 6.28318 * ( vec3( 0.0, 0.33, 0.67 ) + ( 1.0 - secondaryBand ) * 0.82 ) );
              secondaryContrib = rainbowRgb2 * secondaryMask * ( 0.16 * clamp( uSecondaryRainbowScale, 0.0, 1.0 ) );
            }
            // C2 Quintic Horizon Valley-Mist Foot Feathering
            float footNorm = clamp( ( elev - 0.004 ) / max( 0.15, hazeHeight * 0.92 ), 0.0, 1.0 );
            float quinticValleyFoot = footNorm * footNorm * footNorm * ( footNorm * ( footNorm * 6.0 - 15.0 ) + 10.0 );
            float bowGate = quinticValleyFoot * horizonClearance * clamp( uSunshowerRainbowStrength, 0.0, 1.0 );
            skyCol += ( rainbowRgb * primaryMask * 0.16 + secondaryContrib ) * bowGate;
          }

          // Dawn Warm-Gold & Dusk Molten-Amber -> Rose-Violet Afterglow Belt
          if ( effectiveTwilight > 0.005 ) {
            float glowBand = exp( -abs( upperH - 0.112 ) * 5.3 ) * pow( azimAlign, 1.56 ) * horizonAnchor;
            float wideRose = exp( -upperH * 2.85 ) * ( 0.28 + 0.72 * pow( azimAlign, 1.15 ) ) * horizonAnchor;
            vec3 moltenGold = mix( uHorizonColor * 1.12, uSunGlowColor * vec3( 1.15, 0.85, 0.54 ), 0.80 );
            vec3 twilightRose = mix( uHorizonColor, vec3( 0.58, 0.28, 0.49 ), 0.62 );
            skyCol = mix(
              skyCol,
              twilightRose,
              clamp( wideRose * effectiveTwilight * 0.26 * ( 1.0 - uCloudCover * 0.55 ), 0.0, 0.34 )
            );
            skyCol += moltenGold * ( glowBand * effectiveTwilight * 0.45 * ( 1.0 - uCloudCover * 0.64 ) );
          }

          // 2B. Solar / Lunar Disc + Demon-Lord Eclipse Obsidian Occultation & Quantized Micro-Voxel Crimson-Gold Corona Ring
          float sunVis = mix(
            smoothstep( -0.015, 0.085, elev ),
            smoothstep( 0.015, 0.115, elev ),
            gloomMix
          );
          if ( eclipseMix < 0.98 ) {
            float normalWeight = 1.0 - eclipseMix;
            float glareSuppression = mix( 1.0, 0.16, gloomMix );
            float corona = pow( clamp( sunDot, 0.0, 1.0 ), mix( 30.0, 16.0, gloomMix ) )
              * ( 1.0 - uCloudCover * 0.82 ) * glareSuppression;
            float innerAureole = pow( clamp( sunDot, 0.0, 1.0 ), 180.0 )
              * ( 1.0 - uCloudCover * 0.86 ) * glareSuppression;
            // Solid quantized micro-voxel solar disc core (zero hollow ring!)
            float solidVoxelSunCore = 0.0;
            if ( sunDot > 0.96 ) {
              vec3 sUpRef = abs( sunN.y ) > 0.92 ? vec3( 1.0, 0.0, 0.0 ) : vec3( 0.0, 1.0, 0.0 );
              vec3 sRight = normalize( cross( sUpRef, sunN ) );
              vec3 sUp = cross( sunN, sRight );
              vec2 sUv = vec2( dot( dir, sRight ), dot( dir, sUp ) );
              vec2 sVox = floor( sUv / 0.0042 + 0.5 ) * 0.0042;
              float sRad = length( sVox );
              solidVoxelSunCore = ( 1.0 - smoothstep( 0.028, 0.038, sRad ) )
                * ( 1.0 - uCloudCover * 0.88 ) * mix( 1.0, 0.24, gloomMix );
            }
            float coreDisc = max(
              solidVoxelSunCore,
              smoothstep( 0.9962, 0.9990, sunDot ) * ( 1.0 - uCloudCover * 0.88 ) * mix( 1.0, 0.22, gloomMix )
            );
            vec3 celestialGlow = mix(
              vec3( 0.76, 0.88, 1.0 ),
              mix( uSunGlowColor, vec3( 1.0, 0.98, 0.90 ), 0.45 ),
              clamp( uDaylightFactor * 1.35, 0.0, 1.0 )
            );
            celestialGlow = mix( celestialGlow, uSunGlowColor * 0.84, gloomMix * 0.75 );
            skyCol += celestialGlow * ( corona * 0.24 + innerAureole * 0.34 + coreDisc * 0.82 ) * sunVis * normalWeight;
          }

          if ( eclipseMix > 0.015 && sunDot > 0.92 ) {
            // Build local tangent plane around uSunDir with pixel-stepped micro-voxel quantization
            vec3 sunUpRef = abs( sunN.y ) > 0.92 ? vec3( 1.0, 0.0, 0.0 ) : vec3( 0.0, 1.0, 0.0 );
            vec3 sunRight = normalize( cross( sunUpRef, sunN ) );
            vec3 sunUp = cross( sunN, sunRight );
            vec2 localSunUv = vec2( dot( dir, sunRight ), dot( dir, sunUp ) );
            // Stepped micro-voxel grid quantization (~0.0045 rad voxel cells)
            vec2 voxelSunUv = floor( localSunUv / 0.0045 + 0.5 ) * 0.0045;
            float radVoxel = length( voxelSunUv );
            float angVoxel = atan( voxelSunUv.y, voxelSunUv.x );

            // Stepped dark-gold inner corona ring & crimson solar prominence flare blocks
            float sectorStep = floor( ( angVoxel + 3.14159265 ) / ( 6.2831853 / 24.0 ) );
            float flarePulse = 0.78 + 0.22 * sin( sectorStep * 3.0 + uTime * 2.1 );
            float goldRingBand = smoothstep( 0.044, 0.052, radVoxel ) * ( 1.0 - smoothstep( 0.068, 0.082, radVoxel ) );
            float crimsonHalo = exp( -max( radVoxel - 0.052, 0.0 ) * 26.0 ) * flarePulse;
            float obsidianMoonCore = 1.0 - smoothstep( 0.045, 0.051, radVoxel );

            vec3 eclipseCoronaCol = vec3( 0.98, 0.72, 0.24 ) * ( goldRingBand * 1.35 )
              + vec3( 0.90, 0.16, 0.24 ) * ( crimsonHalo * 0.82 );
            skyCol += eclipseCoronaCol * eclipseMix * sunVis;
            skyCol = mix( skyCol, vec3( 0.032, 0.008, 0.022 ), obsidianMoonCore * eclipseMix * sunVis * 0.96 );
          }

          // 3. Polar Cold-Night Multi-Magnitude Starfield, Milky Way Band & Ancient Isekai Hexagram Star-Track Watermarks
          float effectiveStarStrength = max(
            uStarStrength * ( 1.0 - gloomMix * 0.86 ),
            manaTide * 0.48 + eclipseMix * 0.28
          );
          if ( effectiveStarStrength > 0.01 && elev > 0.035 ) {
            float starHorizonFade = smoothstep( 0.045, 0.26, elev ) * horizonClearance * ( 1.0 - uCloudCover * 0.78 );
            vec2 sphereProj = dir.xz / ( dir.y + 0.38 );

            // Tier A: Bright primary Planck-colored navigation stars
            vec2 starUvA = sphereProj * 44.0;
            vec2 cellA = floor( starUvA );
            vec2 fracA = fract( starUvA ) - 0.5;
            float hashA = skyHash21( cellA );
            if ( hashA > 0.865 ) {
              vec2 jitA = ( vec2( fract( hashA * 17.3 ), fract( hashA * 43.7 ) ) - 0.5 ) * 0.56;
              float distA = length( fracA - jitA );
              float twinkleA = 0.70 + 0.30 * sin( uTime * ( 1.5 + fract( hashA * 9.1 ) * 2.6 ) + hashA * 62.8 );
              float ptA = smoothstep( 0.13, 0.016, distA ) * twinkleA;
              vec3 tintA = mix(
                vec3( 0.72, 0.86, 1.0 ),
                mix( vec3( 1.0, 0.96, 0.88 ), vec3( 1.0, 0.80, 0.62 ), fract( hashA * 53.1 ) ),
                fract( hashA * 31.7 )
              );
              skyCol += tintA * ( ptA * effectiveStarStrength * starHorizonFade * 0.86 );
            }

            // Tier B: Dense faint galactic star-dust & Milky Way luminous band with dark dust-lane rift
            float galCoord = dir.x * 0.62 + dir.z * 0.44 - ( dir.y - 0.42 ) * 0.22;
            float galacticSpine = exp( -pow( galCoord * 2.55, 2.0 ) );
            vec2 starUvB = sphereProj * 96.0 + vec2( 13.7, 29.1 );
            float hashB = skyHash21( floor( starUvB ) );
            if ( hashB > mix( 0.955, 0.835, galacticSpine ) ) {
              vec2 jitB = ( vec2( fract( hashB * 23.1 ), fract( hashB * 61.9 ) ) - 0.5 ) * 0.52;
              float distB = length( fract( starUvB ) - 0.5 - jitB );
              float ptB = smoothstep( 0.15, 0.025, distB ) * ( 0.45 + 0.55 * galacticSpine );
              skyCol += vec3( 0.76, 0.86, 1.0 ) * ( ptB * effectiveStarStrength * starHorizonFade * 0.38 );
            }

            float mwStr = clamp( uMilkyWayStrength, 0.0, 1.6 );
            float nebulaCloud = skyVolumetricFbm( sphereProj * 2.6 + vec2( 3.1, 8.7 ) );
            float darkRift = smoothstep( 0.32, 0.68, skyNoise2( sphereProj * 4.8 + vec2( 7.4, 1.9 ) ) )
              * exp( -pow( galCoord * 7.2, 2.0 ) );
            float mwLuminance = galacticSpine * nebulaCloud * ( 1.0 - darkRift * 0.68 ) * mwStr;
            vec3 mwColor = mix( vec3( 0.052, 0.092, 0.185 ), vec3( 0.115, 0.110, 0.195 ), nebulaCloud );
            skyCol += mwColor * ( mwLuminance * effectiveStarStrength * starHorizonFade * 0.72 );
          }

          // 3B. Ancient Isekai Celestial Hexagram Star-Track Watermarks (高天原古代异界六芒星轨暗纹)
          float runeStrength = clamp( max( uHexagramRuneStrength, manaTide * 0.92 ), 0.0, 1.25 );
          if ( runeStrength > 0.02 && elev > 0.16 ) {
            vec2 vaultUv = dir.xz / ( dir.y + 0.52 ) * 1.28;
            float outerHex = evalAncientHexagramTrack( vaultUv, uTime * 0.018 );
            float innerHex = evalAncientHexagramTrack( vaultUv * 1.85, -uTime * 0.026 );
            float vaultMask = smoothstep( 0.18, 0.48, elev ) * horizonClearance * ( 1.0 - uCloudCover * 0.65 );
            vec3 runeTint = mix(
              mix( uAuroraCyan, uAuroraStarGold, 0.52 ),
              vec3( 0.92, 0.32, 0.38 ),
              eclipseMix * 0.80
            );
            float runePulse = 0.72 + 0.28 * sin( uTime * 1.15 + length( vaultUv ) * 3.0 );
            skyCol += runeTint * ( ( outerHex * 0.68 + innerHex * 0.44 ) * vaultMask * runeStrength * runePulse * 0.24 );
          }

          // 4. Polar & Isekai All-Weather Multi-Curtain Tri-Color Aurora Veil (苍青 / 翡翠 / 星金三色流波极光带)
          float effectiveAurora = max(
            uAuroraStrength * ( 1.0 - gloomMix * 0.84 ),
            manaTide * 0.96 * ( 1.0 - eclipseMix * 0.75 )
          );
          if ( effectiveAurora > 0.01 && elev > 0.03 ) {
            float auroraElevMask = smoothstep( 0.045, 0.21, elev )
              * horizonClearance
              * ( 1.0 - smoothstep( 0.64, 0.94, elev ) );
            vec2 aProj = dir.xz / ( dir.y + 0.29 );

            float driftA = uTime * ( 0.072 + manaTide * 0.028 );
            float warpA = skyNoise2( aProj * 1.12 + vec2( driftA, -driftA * 0.58 ) ) - 0.5;
            float waveA = sin( aProj.x * 2.32 + aProj.y * 1.12 + warpA * 3.5 + uTime * 0.21 );
            float curtainA = exp( -abs( waveA ) * 4.1 );

            float warpB = skyNoise2( aProj * 1.78 + vec2( -driftA * 0.82, driftA * 0.88 ) + vec2( 11.4, 5.2 ) ) - 0.5;
            float waveB = sin( aProj.x * 1.62 - aProj.y * 1.98 + warpB * 3.2 - uTime * 0.16 + 1.4 );
            float curtainB = exp( -abs( waveB ) * 4.6 );

            // Third Star-Gold Isekai Mana Ribbon weaving across high vault during Mana Spore Tide
            float waveC = sin( aProj.x * 1.18 + aProj.y * 2.24 - warpA * 2.8 + uTime * 0.27 + 2.6 );
            float curtainC = exp( -abs( waveC ) * 4.8 ) * clamp( manaTide, 0.15, 1.0 );

            float pillarFine = 0.56 + 0.44 * skyNoise2( vec2( aProj.x * 14.5 + aProj.y * 8.2 + uTime * 0.24, elev * 2.4 ) );
            float lowerHemBoost = 1.0 + 0.36 * exp( -pow( ( elev - 0.15 ) / 0.06, 2.0 ) );
            float curtainIntensity = ( curtainA * 0.76 + curtainB * 0.58 + curtainC * 0.52 ) * pillarFine * lowerHemBoost * auroraElevMask;

            float altSpectrum = clamp( ( elev - 0.095 ) / 0.46 + warpA * 0.20, 0.0, 1.0 );
            vec3 lowToMid = mix( uAuroraEmerald, uAuroraCyan, smoothstep( 0.0, 0.46, altSpectrum ) );
            vec3 classicTop = mix( lowToMid, uAuroraViolet, smoothstep( 0.38, 0.92, altSpectrum ) );
            vec3 starGoldCrest = mix( lowToMid, uAuroraStarGold, smoothstep( 0.30, 0.86, altSpectrum ) );
            vec3 auroraHue = mix( classicTop, starGoldCrest, clamp( manaTide * 0.88, 0.0, 0.92 ) );

            float cloudVeil = 1.0 - uCloudCover * 0.64;
            skyCol += auroraHue * ( curtainIntensity * effectiveAurora * cloudVeil * ( 0.64 + manaTide * 0.24 ) );
          }

          // 5A. Upper Deck: High-Altitude Wind-Sheared Ice-Cirrus Wisps (catches dawn/dusk gold & sakura rose)
          float effCirrus = clamp( uCirrusStrength * ( 0.55 + uCloudCover * 0.85 ), 0.0, 1.0 ) * ( 1.0 - gloomMix * 0.78 );
          if ( effCirrus > 0.02 && elev > 0.03 ) {
            vec2 cirrusProj = dir.xz / ( dir.y + 0.34 );
            vec2 cirrusUv;
            float cWarp;
            if ( uCloudWindEnabled > 0.5 ) {
              vec2 cirrusShifted = cirrusProj - uCloudWindOffset * 0.55;
              cirrusUv = vec2( cirrusShifted.x * 1.65 + cirrusShifted.y * 0.45, cirrusShifted.y * 4.6 - cirrusShifted.x * 0.85 );
              cWarp = skyNoise2( cirrusShifted * 1.1 ) - 0.5;
            } else {
              cirrusUv = vec2( cirrusProj.x * 1.65 + cirrusProj.y * 0.45 + uTime * 0.0055, cirrusProj.y * 4.6 - cirrusProj.x * 0.85 );
              cWarp = skyNoise2( cirrusProj * 1.1 + vec2( uTime * 0.004, 0.0 ) ) - 0.5;
            }
            float cStreak = skyNoise2( cirrusUv + vec2( cWarp * 1.8, cWarp * 0.7 ) ) * 0.65
              + skyNoise2( cirrusUv * 2.35 + vec2( 4.1, 1.7 ) ) * 0.35;
            float cirrusMask = smoothstep( 0.58, 0.88, cStreak )
              * smoothstep( 0.04, 0.28, elev )
              * horizonClearance
              * effCirrus;
            vec3 cirrusDayCol = mix( baseMidSky * 1.24 + vec3( 0.10 ), activeMieColor * 1.10, 0.42 + 0.38 * clamp( sunDot * 0.5 + 0.5, 0.0, 1.0 ) );
            vec3 cirrusTwilCol = mix( uSunGlowColor * vec3( 1.12, 0.86, 0.66 ), vec3( 0.82, 0.52, 0.64 ), 1.0 - azimAlign );
            vec3 cirrusCol = mix( cirrusDayCol, cirrusTwilCol, clamp( effectiveTwilight * 0.82, 0.0, 0.88 ) );
            skyCol = mix( skyCol, cirrusCol, clamp( cirrusMask * 0.42, 0.0, 0.46 ) );
          }

          // 5B. Lower Deck: Volumetric Billowing Stratocumulus Band + Internal Cold-White Lightning Translucency Pulse
          float boltPulse = max( uLightningCloudPulse, uLightningFlash );
          if ( uCloudCover > 0.025 && elev > 0.015 ) {
            vec2 cloudProj = dir.xz / ( dir.y + 0.25 );
            vec2 cloudUv;
            if ( uCloudWindEnabled > 0.5 ) {
              cloudUv = ( cloudProj - uCloudWindOffset ) * 1.28;
            } else {
              cloudUv = cloudProj * 1.28 + vec2( uTime * 0.011, uTime * 0.0055 );
            }
            float cFbm = skyVolumetricFbm( cloudUv );
            float cFine = skyNoise2( cloudUv * 3.4 + vec2( 5.7, 2.3 ) );
            float cloudDensityRaw = cFbm * 0.74 + cFine * 0.26;
            float coverageFloor = 0.60 - uCloudCover * 0.44;
            float cloudShape = smoothstep( coverageFloor, coverageFloor + 0.32, cloudDensityRaw );

            // Directional solar gradient sample across the cloud field for 3D volumetric self-shadowing
            vec2 sunStepUv = horizSun * 0.14;
            float densityTowardSun = skyVolumetricFbm( cloudUv + sunStepUv ) * 0.74
              + skyNoise2( ( cloudUv + sunStepUv ) * 3.4 + vec2( 5.7, 2.3 ) ) * 0.26;
            float cloudThickness = clamp( ( cloudDensityRaw - coverageFloor ) / 0.34, 0.0, 1.0 );
            float sunLitEdge = clamp( 0.56 + ( cloudDensityRaw - densityTowardSun ) * 2.4, 0.12, 1.0 );
            // Beer-Powder scattering rim on thinner cloud margins facing the sun
            float powderRim = ( 1.0 - exp( -cloudThickness * 3.2 ) ) * exp( -cloudThickness * 0.95 ) * 2.1;

            float forwardSilver = pow( clamp( sunDot, 0.0, 1.0 ), 5.0 ) * ( 0.45 + 0.55 * powderRim ) * ( 1.0 - gloomMix * 0.75 );
            vec3 shadowBellyCol = mix( baseMidSky * 0.72, uHorizonColor * 0.84, 0.52 );
            shadowBellyCol = mix( shadowBellyCol, mix( baseZenith * 0.75, uHostileCloudTint * 0.85, 0.48 ), gloomMix * 0.68 );

            vec3 litCrownCol = mix( uHorizonColor * 1.16 + vec3( 0.08 ), activeMieColor * 1.12, 0.55 );
            if ( effectiveTwilight > 0.02 ) {
              vec3 sunsetBelly = mix( uSunGlowColor * vec3( 1.08, 0.74, 0.48 ), vec3( 0.54, 0.30, 0.46 ), 1.0 - azimAlign );
              litCrownCol = mix( litCrownCol, sunsetBelly * 1.18, clamp( effectiveTwilight * 0.78, 0.0, 0.86 ) );
            }

            vec3 volumetricCloudCol = mix( shadowBellyCol, litCrownCol, clamp( sunLitEdge * ( 1.0 - cloudThickness * 0.32 ), 0.0, 1.0 ) );
            volumetricCloudCol += activeMieColor * ( forwardSilver * 0.26 * ( 0.35 + 0.65 * uDaylightFactor ) );

            // Thunder-Tempest Internal Cold-White Cloud-Belly Translucency Pulse (雷暴云层内部冷白透光脉冲)
            if ( boltPulse > 0.005 ) {
              float internalVein = ( 1.0 - cloudThickness * 0.58 ) * ( 0.42 + 0.58 * clamp( powderRim, 0.0, 1.2 ) );
              float cellFlashFocus = 0.55 + 0.45 * skyNoise2( cloudProj * 0.85 + vec2( floor( uTime * 9.0 ) * 1.7, 3.1 ) );
              volumetricCloudCol += vec3( 0.82, 0.92, 1.0 ) * ( boltPulse * internalVein * cellFlashFocus * 1.18 );
            }

            float cloudMask = cloudShape * smoothstep( 0.02, 0.23, elev ) * horizonClearance * clamp( uCloudCover * 1.12, 0.0, 1.0 );
            skyCol = mix( skyCol, volumetricCloudCol, clamp( cloudMask * 0.68, 0.0, 0.78 ) );
          }

          // 5C. Procedural Ominous Hostile Storm / Demon-Lord Eclipse Crimson Miasma Roiling FBM Canopy
          //     Smoothly fades to 0.0 at elev <= 0.018 via horizonClearance so uHorizonColor stays 100% locked!
          if ( gloomMix > 0.004 && elev > 0.016 ) {
            vec2 domeProj = dir.xz / ( dir.y + 0.24 ) * 1.16;
            vec2 windPrimary;
            vec2 windSecondary;
            if ( uCloudWindEnabled > 0.5 ) {
              vec2 stormAdvect = uCloudWindOffset * 1.16;
              windPrimary = -stormAdvect * 0.85;
              windSecondary = -stormAdvect * 1.72;
            } else {
              windPrimary = vec2( uTime * 0.022, -uTime * 0.014 );
              windSecondary = vec2( -uTime * 0.015, uTime * 0.019 );
            }

            float warpField = skyVolumetricFbm( domeProj * 0.85 + windPrimary );
            float billowField = skyVolumetricFbm( domeProj * 1.72 + vec2( warpField * 1.35, -warpField * 1.10 ) + windSecondary );
            float ridgeCrevase = 1.0 - abs( billowField * 2.0 - 1.0 );

            float ominousDensity = smoothstep( 0.20, 0.84, warpField * 0.56 + billowField * 0.44 );
            float elevationVeil = smoothstep( 0.018, 0.24, elev ) * horizonClearance;
            float gloomCanopyMask = clamp( ominousDensity * elevationVeil * gloomMix, 0.0, 0.92 );

            vec3 eclipseCopperTint = mix( uHostileCloudTint, vec3( 0.58, 0.13, 0.22 ), eclipseMix * 0.78 );
            vec3 darkAshBelly = mix( baseZenith * 0.68, baseMidSky * 0.64, 0.36 );
            vec3 underlitCrevase = mix( uHorizonColor * 0.96, eclipseCopperTint * 1.26, 0.68 );
            float crevaseGlow = pow( clamp( ridgeCrevase, 0.0, 1.0 ), 2.2 ) * ( 0.42 + 0.58 * ( 1.0 - upperH ) );
            float veiledSunRim = pow( clamp( sunDot * 0.5 + 0.5, 0.0, 1.0 ), 3.2 ) * ( 0.24 + eclipseMix * 0.22 );

            vec3 ominousCloudCol = mix( darkAshBelly, underlitCrevase, clamp( crevaseGlow * 0.74 + veiledSunRim, 0.0, 0.86 ) );
            if ( boltPulse > 0.005 ) {
              float stormVein = pow( clamp( ridgeCrevase, 0.0, 1.0 ), 1.65 );
              ominousCloudCol += vec3( 0.80, 0.90, 1.0 ) * ( boltPulse * stormVein * ( 1.0 - eclipseMix * 0.45 ) * 1.05 );
            }
            skyCol = mix( skyCol, ominousCloudCol, gloomCanopyMask * 0.84 );
          }

          if ( boltPulse > 0.005 ) {
            vec3 boltSheetTint = mix( vec3( 0.34, 0.46, 0.68 ), uHostileCloudTint * 0.95 + vec3( 0.20, 0.24, 0.30 ), gloomMix * 0.45 );
            skyCol += boltSheetTint * ( boltPulse * smoothstep( 0.02, 0.56, upperH ) );
          }

          // 6. Lower-Hemisphere & Horizon Continuity Lock + Sub-LSB Triangular Anti-Banding Dither
          //    Guarantees exact uHorizonColor at elev <= 0.0 (100% zero-color-difference seamless fusion
          //    with 64-chunk scene.fog.color terrain) and zero 8-bit quantization banding.
          float lowerLock = smoothstep( -0.04, 0.012, elev );
          skyCol = mix( uHorizonColor, skyCol, lowerLock );

          float ditherA = skyHash21( gl_FragCoord.xy + fract( uTime * 0.13 ) * 17.0 );
          float ditherB = skyHash21( gl_FragCoord.yx + vec2( 31.7, 11.3 ) );
          skyCol = max( vec3( 0.0 ), skyCol + vec3( ( ditherA + ditherB - 1.0 ) * ( 0.70 / 255.0 ) ) );

          gl_FragColor = vec4( skyCol, 1.0 );
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `})}_initMicroVoxelEclipseCoronaAssembly(){this._solarCoreGeo=Mt(),this._solarInnerHaloGeo=Ee(5,.185,.96,!1),this._solarOuterCoronaGeo=Ee(6,.215,1.32,!0),this._solarHotNucleusMat=new te({color:16777215,transparent:!0,opacity:.98,depthWrite:!1,depthTest:!0,fog:!1,toneMapped:!1}),this._solarCoreMat=new te({color:16775132,transparent:!0,opacity:.96,depthWrite:!1,depthTest:!0,fog:!1,toneMapped:!1}),this._solarInnerHaloMat=new te({color:16769172,transparent:!0,opacity:.36,depthWrite:!1,depthTest:!0,blending:fe,fog:!1,toneMapped:!1}),this._solarOuterCoronaMat=new te({color:16760418,transparent:!0,opacity:.17,depthWrite:!1,depthTest:!0,blending:fe,fog:!1,toneMapped:!1}),this.solarDiscGroup=new Ae,this.solarDiscGroup.name="celestial_micro_voxel_solid_solar_disc",this.solarDiscGroup.visible=!0,this._solarOuterCoronaMesh=new Q(this._solarOuterCoronaGeo,this._solarOuterCoronaMat),this._solarInnerHaloMesh=new Q(this._solarInnerHaloGeo,this._solarInnerHaloMat),this._solarSolidCoreMesh=new Q(this._solarCoreGeo,this._solarCoreMat),this._solarHotNucleusMesh=new Q(this._solarCoreGeo,this._solarHotNucleusMat),this._solarHotNucleusMesh.scale.setScalar(.6);for(const e of[this._solarOuterCoronaMesh,this._solarInnerHaloMesh,this._solarSolidCoreMesh,this._solarHotNucleusMesh])e.frustumCulled=!1,e.castShadow=!1,e.receiveShadow=!1,e.renderOrder=-999,e.raycast=()=>{};this._solarOuterCoronaMesh.position.z=-.026,this._solarInnerHaloMesh.position.z=-.014,this._solarSolidCoreMesh.position.z=0,this._solarHotNucleusMesh.position.z=.012,this.solarDiscGroup.add(this._solarOuterCoronaMesh,this._solarInnerHaloMesh,this._solarSolidCoreMesh,this._solarHotNucleusMesh),this.solarDiscGroup.scale.setScalar(.045),this.mesh.add(this.solarDiscGroup),this._eclipseCoreGeo=kt(),this._eclipseGoldRingGeo=Ht(),this._eclipseCrimsonFlareGeo=Tt(),this._eclipseCoreMat=new te({color:590344,transparent:!0,opacity:0,depthWrite:!1,depthTest:!0,fog:!1,toneMapped:!1}),this._eclipseGoldRingMat=new te({color:16038210,transparent:!0,opacity:0,depthWrite:!1,depthTest:!0,blending:fe,fog:!1,toneMapped:!1}),this._eclipseCrimsonFlareMat=new te({color:15087942,transparent:!0,opacity:0,depthWrite:!1,depthTest:!0,blending:fe,fog:!1,toneMapped:!1}),this.eclipseCoronaGroup=new Ae,this.eclipseCoronaGroup.name="celestial_micro_voxel_eclipse_corona_ring",this.eclipseCoronaGroup.visible=!1,this._eclipseCoreMesh=new Q(this._eclipseCoreGeo,this._eclipseCoreMat),this._eclipseGoldRingMesh=new Q(this._eclipseGoldRingGeo,this._eclipseGoldRingMat),this._eclipseCrimsonFlareMesh=new Q(this._eclipseCrimsonFlareGeo,this._eclipseCrimsonFlareMat);for(const e of[this._eclipseCoreMesh,this._eclipseGoldRingMesh,this._eclipseCrimsonFlareMesh])e.frustumCulled=!1,e.castShadow=!1,e.receiveShadow=!1,e.renderOrder=-998,e.raycast=()=>{};this._eclipseGoldRingMesh.position.z=-.01,this._eclipseCrimsonFlareMesh.position.z=-.02,this.eclipseCoronaGroup.add(this._eclipseCrimsonFlareMesh,this._eclipseGoldRingMesh,this._eclipseCoreMesh),this.eclipseCoronaGroup.scale.setScalar(.052),this.mesh.add(this.eclipseCoronaGroup)}setWeatherState(e){return e?(this._explicitWeatherId=_e(e),this._activeWeatherId=this._explicitWeatherId,this._activeWeatherId):(this._explicitWeatherId=null,this._activeWeatherId)}attachToScene(e){e&&this.mesh&&this.mesh.parent!==e&&(e.add(this.mesh),this.scene=e)}getSunDirection(e=new J){return e.copy(this.uniforms.uSunDir.value).normalize()}setSunDirection(e,o={}){return e&&Number.isFinite(Number(e.x))&&Number.isFinite(Number(e.y))&&Number.isFinite(Number(e.z))&&e.x*e.x+e.y*e.y+e.z*e.z>1e-8&&(this.uniforms.uSunDir.value.set(e.x,e.y,e.z).normalize(),o.keepLunarOverride||(this._isLunarOverrideActive=!1,this._trueSolarDir.copy(this.uniforms.uSunDir.value))),this.uniforms.uSunDir.value}getTrueSolarDirection(e=new J){return this._isLunarOverrideActive?e.copy(this._trueSolarDir).normalize():e.copy(this.uniforms.uSunDir.value).normalize()}getOpticalAntiSolarState(e={}){const o=e.trueSolarDir||e.sunDir||this.getTrueSolarDirection(this._tmpSunNorm);return ge(o,{weatherId:e.weatherId||this._activeWeatherId,isNight:e.isNight??this._isLunarOverrideActive,daylightFactor:e.daylightFactor??this.uniforms.uDaylightFactor.value,...e})}_resolveEffectiveQualityTier(e){let o=be(e);return this._maxQualityTier&&Ge[this._maxQualityTier]<Ge[o]&&(o=this._maxQualityTier),this._hasStandardDerivatives||(o=ue.LOW),o}_resolveActiveMaterial(){if(this._disposed||!this.mesh||!this._material||!this.mesh.material)return null;const e=this.mesh.material;return e.isShaderMaterial!==!0||!e.uniforms||typeof e.uniforms!="object"||typeof e.fragmentShader!="string"?null:e}_getShaderBindings(e){return(this._cachedShaderSource!==e||!this._cachedShaderBindings)&&(this._cachedShaderSource=e,this._cachedShaderBindings=Ct(e)),this._cachedShaderBindings}_inspectLiveCapabilities(){const e=this._disposed||!this.mesh,o=!!this.mesh,i=e?null:this._resolveActiveMaterial(),t=i?i.uniforms:null,r=i?i.fragmentShader:null,a=i?i.version:-1,s=t?Y(t,"uCloudWindEnabled","float"):null,u=t?Y(t,"uCloudWindOffset","vec2"):null,c=t?Y(t,"uSecondaryRainbowScale","float"):null,l=this._capCache;if(l.has&&l.disposed===e&&l.hasMesh===o&&l.contextLost===this._contextLost&&l.contextGeneration===this._contextGeneration&&l.mat===i&&l.matVersion===a&&l.fragmentShader===r&&l.uniforms===t&&l.cwEnabledSlot===s&&l.cwOffsetSlot===u&&l.srScaleSlot===c&&l.allowCloudWind===this._allowCloudWindCapability&&l.allowSecondaryRainbow===this._allowSecondaryRainbowCapability&&l.standardDerivatives===this._hasStandardDerivatives)return l;const p=r?this._getShaderBindings(r):null,S=!!(s&&p&&p.uCloudWindEnabled),m=!!(u&&p&&p.uCloudWindOffset),v=!!(c&&p&&p.uSecondaryRainbowScale);let h="ready",y="ready";e?(h="disposed",y="disposed"):this._contextLost?(h="context_lost",y="context_lost"):i?((!this._allowCloudWindCapability||!S||!m)&&(h="no_wind_advection_uniform"),(!this._allowSecondaryRainbowCapability||!v)&&(y="single_rainbow_veil_uniform")):(h="missing_material",y="missing_material");const C=h==="ready",M=y==="ready",_=Object.freeze({[V]:C,[U]:M,standardDerivatives:this._hasStandardDerivatives,contextLost:this._contextLost,hasMaterial:!!i,disposed:e,contextGeneration:this._contextGeneration,reasons:Object.freeze({[V]:h,[U]:y}),uniforms:Object.freeze({uCloudWindEnabled:S,uCloudWindOffset:m,uSecondaryRainbowScale:v})}),w=[];C||w.push(ve(V,h)),M||w.push(ve(U,y));const H=w.length===0?Me:Object.freeze(w);return l.has=!0,l.disposed=e,l.hasMesh=o,l.contextLost=this._contextLost,l.contextGeneration=this._contextGeneration,l.mat=i,l.matVersion=a,l.fragmentShader=r,l.uniforms=t,l.cwEnabledSlot=s,l.cwOffsetSlot=u,l.srScaleSlot=c,l.allowCloudWind=this._allowCloudWindCapability,l.allowSecondaryRainbow=this._allowSecondaryRainbowCapability,l.standardDerivatives=this._hasStandardDerivatives,l.caps=_,l.gaps=H,l}getCapabilities(){return this._inspectLiveCapabilities().caps}getCapabilityGaps(){return this._inspectLiveCapabilities().gaps}_resetSkyInputUniformsOn(e){let o=!1;const i=Y(e,"uCloudWindEnabled","float");i&&(i.value!==0||Object.is(i.value,-0))&&(i.value=0,o=!0);const t=Y(e,"uCloudWindOffset","vec2");t&&(t.value.x!==0||t.value.y!==0||Object.is(t.value.x,-0)||Object.is(t.value.y,-0))&&(t.value.set(0,0),o=!0);const r=Y(e,"uSecondaryRainbowScale","float");return r&&r.value!==K&&(r.value=K,o=!0),o}_resetSkyInputTracking(){const e=this._skyInputState;e.cloudWindApplied=!1,e.cloudWindX=0,e.cloudWindZ=0,e.cloudWindSeconds=0,e.cloudWindOffsetX=0,e.cloudWindOffsetZ=0,e.secondaryRainbowApplied=!1,e.secondaryRainbowValue=null,e.secondaryRainbowScale=K;const o=this._lastSkyInputSnap;o.has=!1,o.material=null,o.cwEnabledSlot=null,o.cwOffsetSlot=null,o.srScaleSlot=null,o.dedupResult=null}_resetSkyInputsToLegacy(e){const o=this._skyInputState.cloudWindApplied||this._skyInputState.secondaryRainbowApplied;let i=!1;return e&&e.uniforms&&(i=this._resetSkyInputUniformsOn(e.uniforms)||i),this.uniforms&&this.uniforms!==e?.uniforms&&(i=this._resetSkyInputUniformsOn(this.uniforms)||i),this._resetSkyInputTracking(),o||i}clearSkyInputs(){if(this._disposed||!this.mesh)return ce;const e=this._resolveActiveMaterial(),o=this._resetSkyInputsToLegacy(e),i=this._inspectLiveCapabilities(),t=i.caps[V]?"disabled_by_option":i.caps.reasons[V],r=i.caps[U]?"disabled_by_option":i.caps.reasons[U];return Object.freeze({ok:!0,applied:o,reverted:o,contextGeneration:this._contextGeneration,items:Object.freeze([$(V,!1,!1,t),$(U,!1,!1,r)]),capabilityGaps:i.gaps})}onContextLost(){if(this._disposed||!this.mesh)return ce;const e=this._resolveActiveMaterial();this._contextLost=!0;const o=this._resetSkyInputsToLegacy(e);this._lastSurfaceSnap.has=!1,this._capCache.has=!1;const i=this._inspectLiveCapabilities();return Object.freeze({ok:!0,contextLost:!0,reverted:o,contextGeneration:this._contextGeneration,capabilityGaps:i.gaps})}onContextRestored(){if(this._disposed||!this.mesh)return ce;this.uniforms&&typeof this.uniforms=="object"&&(Y(this.uniforms,"uCloudWindEnabled","float")||(this.uniforms.uCloudWindEnabled={value:0}),Y(this.uniforms,"uCloudWindOffset","vec2")||(this.uniforms.uCloudWindOffset={value:new Te(0,0)}),Y(this.uniforms,"uSecondaryRainbowScale","float")||(this.uniforms.uSecondaryRainbowScale={value:K}));const e=this._material;return this._contextLost=!1,this._contextGeneration+=1,this._material=this._createSkyMaterial(),this.mesh.material=this._material,e&&e!==this._material&&typeof e.dispose=="function"&&e.dispose(),this._cachedShaderSource=null,this._cachedShaderBindings=null,this._lastSurfaceSnap.has=!1,this._capCache.has=!1,this._resetSkyInputsToLegacy(this._material),Object.freeze({ok:!0,contextLost:!1,contextGeneration:this._contextGeneration,materialUuid:this._material.uuid,capabilityGaps:this.getCapabilityGaps()})}applySkyInputs(e){if(this._disposed||!this.mesh)return ce;const o=_t(e);if(o.ok===!1)return o;if(o.shelter01>0||o.sheltered)return Re;const i=this._inspectLiveCapabilities(),t=i.mat,r=o.cloudWind,a=o.secondaryRainbow,s=r.reason==="context_lost"||a.reason==="context_lost";if(this._contextLost||s){const Z=this._resetSkyInputsToLegacy(t),me=Object.freeze([ve(V,"context_lost"),ve(U,"context_lost")]);return Object.freeze({ok:!1,reason:"context_lost",applied:!1,reverted:Z,tick:o.tick,seconds:o.seconds,contextGeneration:this._contextGeneration,items:Object.freeze([$(V,!1,!1,"context_lost"),$(U,!1,!1,"context_lost")]),capabilityGaps:me})}if(!t){const Z=this._resetSkyInputsToLegacy(null);return Object.freeze({ok:!1,reason:"missing_material",applied:!1,reverted:Z,tick:o.tick,seconds:o.seconds,contextGeneration:this._contextGeneration,items:Object.freeze([$(V,!1,!1,"missing_material"),$(U,!1,!1,"missing_material")]),capabilityGaps:i.gaps})}const u=i.caps[V],c=i.caps[U],l=i.cwEnabledSlot,p=i.cwOffsetSlot,S=i.srScaleSlot,m=this._resolveEffectiveQualityTier(o.tier),v=ze[m].effects.rainbow;let h=!1,y=!1,C,M=0,_=0,w=0,H=0,T=0,F=!1;if(r.permitted&&u){if(h=!0,y=!0,C="applied",M=1,!r.calm){const Z=r.speedMps>De,me=Z?De:r.speedMps;H=k(Z?r.dirX*me:r.x),T=k(Z?r.dirZ*me:r.z),F=r.clamped||Z,_=We(H*Oe*o.seconds),w=We(T*Oe*o.seconds)}}else r.permitted?C=i.caps.reasons[V]:C=r.reason;const W=a.allowedByTier&&v.allowSecondaryArc;let D=!1,A=!1,z,R=K;if(a.permitted&&c)if(D=!0,A=!0,a.value===!1)R=0,z="applied";else if(W){const Z=k(Math.min(a.opacityScale,v.secondaryOpacityScale));Z>0?(R=Z,z="applied"):(R=0,z="disabled_by_tier")}else R=0,z="disabled_by_tier";else a.permitted?z=i.caps.reasons[U]:z=a.reason;const I=!!(l&&(l.value!==M||Object.is(l.value,-0))),E=!!(p&&(p.value.x!==_||p.value.y!==w||Object.is(p.value.x,-0)||Object.is(p.value.y,-0))),P=!!(S&&(S.value!==R||Object.is(S.value,-0))),O=this._skyInputState,ie=O.cloudWindApplied,ee=O.secondaryRainbowApplied,ae=ie&&!y,X=ee&&!A,N=I||E||P,j=ae||X,d=this._lastSkyInputSnap;if(!N&&!j&&d.has&&d.material===t&&d.contextGeneration===this._contextGeneration&&d.cwEnabledSlot===l&&d.cwOffsetSlot===p&&d.srScaleSlot===S&&d.cwSupported===u&&d.srSupported===c&&d.tick===o.tick&&d.seconds===o.seconds&&d.tier===o.tier&&d.requestedTier===o.requestedTier&&d.sunX===o.sunX&&d.sunY===o.sunY&&d.sunZ===o.sunZ&&d.rain01===o.rain01&&d.cwPermitted===r.permitted&&d.cwX===r.x&&d.cwZ===r.z&&d.cwSpeed===r.speedMps&&d.cwCalm===r.calm&&d.cwClamped===r.clamped&&d.cwReason===r.reason&&d.srPermitted===a.permitted&&d.srValue===a.value&&d.srAllowedByTier===a.allowedByTier&&d.srPrimaryAllowedByTier===a.primaryAllowedByTier&&d.srOpacityScale===a.opacityScale&&d.srReason===a.reason&&d.dedupResult!==null)return d.dedupResult;I&&(l.value=M),E&&p.value.set(_,w),P&&(S.value=R),O.cloudWindApplied=y,O.cloudWindX=H,O.cloudWindZ=T,O.cloudWindSeconds=y?o.seconds:0,O.cloudWindOffsetX=_,O.cloudWindOffsetZ=w,O.secondaryRainbowApplied=A,O.secondaryRainbowValue=A?a.value:null,O.secondaryRainbowScale=R;const B=Object.freeze([$(V,h,y,C),$(U,D,A,z)]),le=Object.freeze({enabled:h,applied:y,calm:y?r.calm:null,clamped:y?F:!1,x:H,z:T,seconds:y?o.seconds:0,offsetX:_,offsetZ:w,reason:C}),g=Object.freeze({enabled:D,applied:A,value:A?a.value:null,active:A?R>0:null,allowedByTier:W,scale:R,reason:z}),pe=N||j,b=Object.freeze({ok:!0,applied:pe,reverted:j,tick:o.tick,seconds:o.seconds,tier:m,contextGeneration:this._contextGeneration,items:B,capabilityGaps:i.gaps,cloudWind:le,secondaryRainbow:g}),we=pe?Object.freeze({ok:!0,applied:!1,reverted:!1,tick:o.tick,seconds:o.seconds,tier:m,contextGeneration:this._contextGeneration,items:B,capabilityGaps:i.gaps,cloudWind:le,secondaryRainbow:g}):b;return d.has=!0,d.material=t,d.contextGeneration=this._contextGeneration,d.cwEnabledSlot=l,d.cwOffsetSlot=p,d.srScaleSlot=S,d.cwSupported=u,d.srSupported=c,d.tick=o.tick,d.seconds=o.seconds,d.tier=o.tier,d.requestedTier=o.requestedTier,d.sunX=o.sunX,d.sunY=o.sunY,d.sunZ=o.sunZ,d.rain01=o.rain01,d.cwPermitted=r.permitted,d.cwX=r.x,d.cwZ=r.z,d.cwSpeed=r.speedMps,d.cwCalm=r.calm,d.cwClamped=r.clamped,d.cwReason=r.reason,d.srPermitted=a.permitted,d.srValue=a.value,d.srAllowedByTier=a.allowedByTier,d.srPrimaryAllowedByTier=a.primaryAllowedByTier,d.srOpacityScale=a.opacityScale,d.srReason=a.reason,d.dedupResult=we,b}applySurfaceFrame(e,o=null){if(this._disposed||!this.mesh)return ce;const i=$e(e);if(i.ok===!1)return i;if(i.shelter01>0)return Re;const t=!!(o&&typeof o=="object"),r=this._resolveEffectiveQualityTier(t&&o.effectiveTier||i.tier),a=r===ue.LOW,s=ze[r].effects,u=i.sunDirection.x,c=i.sunDirection.y,l=i.sunDirection.z,p=f.clamp(i.rain01,0,1),S=c<0,m=f.smoothstep(c,-.18,.34),v=1-f.smoothstep(c,-.2,.08),h=f.lerp(.24,1,m),y=Math.exp(-Math.pow((c-.02)/.14,2)),C=f.clamp(f.lerp(.12,.96,p),0,1),M=f.clamp(64e-5*f.lerp(1,2.15,p),18e-5,.012),_=t&&Number.isFinite(o.cloudCover)?f.clamp(o.cloudCover,0,1):C,w=t&&Number.isFinite(o.fogDensity)?f.clamp(o.fogDensity,18e-5,.012):M,H=t&&Number.isFinite(o.daylightFactor)?o.daylightFactor:h,T=t&&Number.isFinite(o.twilightStrength)?o.twilightStrength:y,F=t&&Number.isFinite(o.auroraStrength)?o.auroraStrength:s.aurora.enabled&&v>=.35&&_<=.72?s.aurora.maxOpacity*((v-.35)/.65)*(1-_*.65):0,W=a||!s.aurora.enabled?0:f.clamp(F,0,s.aurora.maxOpacity),D=t&&Number.isFinite(o.starStrength)?o.starStrength:f.clamp(v*1.05*(1-_*.8),0,1),A=t&&Number.isFinite(o.rainbowArcStrength)?o.rainbowArcStrength:0,z=a||!s.rainbow.enabled||S?0:f.clamp(A,0,1),R=t&&Number.isFinite(o.lightningFlash)?o.lightningFlash:0,I=t&&Number.isFinite(o.hostileGloomMix)?o.hostileGloomMix:0,E=t&&Number.isFinite(o.horizonHazeHeight)?o.horizonHazeHeight:Ie(w,t&&Number.isFinite(o.renderDistanceMeters)?o.renderDistanceMeters:768,_,t&&Number.isFinite(o.horizonHazeBoost)?o.horizonHazeBoost:0),P=t&&(o.v18WeatherId||o.weatherId)||null,O=t&&Number(o.subterraneanFloor)||0,ie=t&&o.zenithColor?.isColor?o.zenithColor.getHex():-1,ee=t&&o.midSkyColor?.isColor?o.midSkyColor.getHex():-1,ae=t&&o.horizonColor?.isColor?o.horizonColor.getHex():-1,X=t&&o.sunGlowColor?.isColor?o.sunGlowColor.getHex():-1,N=t?o.anchorPos:null,j=t?o.camera:null,d=Number.isFinite(N?.x)?N.x:0,re=Number.isFinite(N?.y)?N.y:6,B=Number.isFinite(N?.z)?N.z:0,le=typeof j?.far=="number"&&Number.isFinite(j.far)?j.far:-1,g=this._lastSurfaceSnap,pe=g.has&&g.tier===r&&g.hasOverrides===t&&g.weatherId===P&&g.cloudCover===_&&g.fogDensity===w&&g.daylightFactor===H&&g.twilightStrength===T&&g.auroraStrength===W&&g.starStrength===D&&g.rainbowArcStrength===z&&g.lightningFlash===R&&g.hostileGloomMix===I&&g.horizonHazeHeight===E&&g.subterraneanFloor===O&&g.zenithHex===ie&&g.midSkyHex===ee&&g.horizonHex===ae&&g.sunGlowHex===X&&g.anchorX===d&&g.anchorY===re&&g.anchorZ===B&&g.camFar===le;if(this.surfaceFrame!==null&&Je(this.surfaceFrame,i)&&pe)return tt;this._surfaceSunDirScratch.set(u,c,l).normalize(),this._surfaceAnchorScratch.set(d,re,B);const b=this._surfaceStateScratch;if(t)Object.assign(b,o);else if(g.hasOverrides)for(const we of Object.keys(b))delete b[we];return b.sunDir=this._surfaceSunDirScratch,b.trueSolarDir=this._surfaceSunDirScratch,b.isNight=S,b.daylightFactor=H,b.twilightStrength=T,b.cloudCover=_,b.fogDensity=w,b.auroraStrength=W,b.starStrength=D,b.rainbowArcStrength=z,b.sunshowerRainbowStrength=z,b.lightningFlash=R,b.hostileGloomMix=I,b.horizonHazeHeight=E,b.subterraneanFloor=O,b.v18WeatherId=P,a?(b.manaSporeGlow=0,b.cirrusStrength=0,b.crepuscularStrength=0,b.milkyWayStrength=0):r===ue.MEDIUM?(b.manaSporeGlow=t?o.manaSporeGlow:0,b.cirrusStrength=t&&Number.isFinite(o.cirrusStrength)?o.cirrusStrength:void 0,b.crepuscularStrength=t&&Number.isFinite(o.crepuscularStrength)?o.crepuscularStrength:.28*(1-_*.6),b.milkyWayStrength=t&&Number.isFinite(o.milkyWayStrength)?o.milkyWayStrength:.6):(b.manaSporeGlow=t?o.manaSporeGlow:0,b.cirrusStrength=t&&Number.isFinite(o.cirrusStrength)?o.cirrusStrength:void 0,b.crepuscularStrength=t&&Number.isFinite(o.crepuscularStrength)?o.crepuscularStrength:void 0,b.milkyWayStrength=t&&Number.isFinite(o.milkyWayStrength)?o.milkyWayStrength:1),this.update(i.seconds,this._surfaceAnchorScratch,j||null,b),g.has=!0,g.tier=r,g.hasOverrides=t,g.weatherId=P,g.cloudCover=_,g.fogDensity=w,g.daylightFactor=H,g.twilightStrength=T,g.auroraStrength=W,g.starStrength=D,g.rainbowArcStrength=z,g.lightningFlash=R,g.hostileGloomMix=I,g.horizonHazeHeight=E,g.subterraneanFloor=O,g.zenithHex=ie,g.midSkyHex=ee,g.horizonHex=ae,g.sunGlowHex=X,g.anchorX=d,g.anchorY=re,g.anchorZ=B,g.camFar=le,this.qualityTier=r,this.surfaceFrame=i,et}update(e,o,i,t={}){if(!this.mesh)return;const r=o?.x??0,a=o?.y??6,s=o?.z??0,u=Number(t.subterraneanFloor)||0;if(u>=1||Math.abs(r)>1600||Math.abs(s)>1600||a<-25){this.mesh.visible=!1,this.uniforms.uSunshowerRainbowStrength.value=0,this._lastOpticalAntiSolarState=ge(this._trueSolarDir,{weatherId:t.v18WeatherId||t.weatherId||this._activeWeatherId,subterraneanFloor:Math.max(1,u||1),isSubterranean:!0}),this.solarDiscGroup&&(this.solarDiscGroup.visible=!1),this.eclipseCoronaGroup&&(this.eclipseCoronaGroup.visible=!1);return}this.mesh.visible=!0,i?.position?this.mesh.position.copy(i.position):this.mesh.position.set(r,a,s);const c=typeof i?.far=="number"&&i.far>80?i.far:2800,l=f.clamp(c*.935,260,4200);this.mesh.scale.setScalar(l);const p=t.v18WeatherId||t.weatherId||this._explicitWeatherId||null,S=p?_e(p):null,m=S?xt[S]:null,v=S?Xe[S]:null;S&&(this._activeWeatherId=S);const h=this.uniforms,y=Number(e)||0;h.uTime.value=y,t.zenithColor?.isColor?h.uZenithColor.value.copy(t.zenithColor):m&&h.uZenithColor.value.set(m.zenithHex),t.midSkyColor?.isColor?h.uMidSkyColor.value.copy(t.midSkyColor):m&&h.uMidSkyColor.value.set(m.midSkyHex),t.horizonColor?.isColor?h.uHorizonColor.value.copy(t.horizonColor):m&&h.uHorizonColor.value.set(m.horizonHex),t.sunDir?.isVector3&&t.sunDir.lengthSq()>1e-6&&h.uSunDir.value.copy(t.sunDir).normalize(),t.trueSolarDir?.isVector3&&t.trueSolarDir.lengthSq()>1e-6?(this._trueSolarDir.copy(t.trueSolarDir).normalize(),this._isLunarOverrideActive=!!t.isNight||this._trueSolarDir.y<=0):(this._isLunarOverrideActive=!!t.isNight,this._trueSolarDir.copy(h.uSunDir.value),this._isLunarOverrideActive&&this._trueSolarDir.y>0&&(this._trueSolarDir.y=-Math.abs(this._trueSolarDir.y),this._trueSolarDir.normalize())),t.sunGlowColor?.isColor?h.uSunGlowColor.value.copy(t.sunGlowColor):m&&h.uSunGlowColor.value.set(m.sunGlowHex),t.mieTintColor?.isColor?h.uMieTintColor.value.copy(t.mieTintColor):t.sunGlowColor?.isColor&&t.horizonColor?.isColor?(this._fallbackMieColor.copy(t.horizonColor).multiplyScalar(1.12).lerp(t.sunGlowColor,.62),h.uMieTintColor.value.copy(this._fallbackMieColor)):m&&h.uMieTintColor.value.set(m.mieTintHex);const C=Number(Ce?.uEclipseCrimsonTint?.value??0)||0,M=Number(Ce?.uManaSporeGlow?.value??0)||0,_=Number(Ce?.uRainbowArcStrength?.value??0)||0,w=f.clamp(Number(t.eclipseCrimsonTint??t.eclipseStrength??m?.eclipseStrength??v?.targetEclipseCrimsonTint??C)||0,0,1),H=f.clamp(Number(t.manaSporeGlow??t.manaAuroraStrength??m?.manaAuroraTide??v?.targetManaSporeGlow??M)||0,0,1.25),T=f.clamp(Number(t.rainbowArcStrength??t.sunshowerRainbowStrength??m?.sunshowerRainbow??v?.rainbowArcBaseStrength??_)||0,0,1),F=f.clamp(Number(t.sakuraWarmth??m?.sakuraWarmth??0)||0,0,1),W=f.clamp(Number(t.hexagramRuneStrength??m?.hexagramRuneStrength??Math.max(H*.94,w*.36))||0,0,1.25),D=ge(this._trueSolarDir,{weatherId:S||this._activeWeatherId,isNight:this._isLunarOverrideActive,daylightFactor:Number(t.daylightFactor??.95),isOvercastCloudy:!!t.isOvercastCloudy,postRainSunbreakTimer:Number(t.postRainSunbreakTimer??0),subterraneanFloor:u});this._lastOpticalAntiSolarState=D;const A=f.clamp(T*D.opticalVisibilityFactor,0,1);h.uEclipseStrength.value=w,h.uManaAuroraTide.value=H,h.uSunshowerRainbowStrength.value=A,h.uSakuraWarmth.value=F,h.uHexagramRuneStrength.value=W;const z=f.clamp(Number(t.hostileGloomMix??m?.hostileGloomMix??w*.85)||0,0,1);h.uHostileGloomMix.value=z,t.hostileCloudTint?.isColor?h.uHostileCloudTint.value.copy(t.hostileCloudTint):w>.35?(this._eclipseTintColor.set("#5a1428"),h.uHostileCloudTint.value.copy(this._eclipseTintColor)):t.horizonColor?.isColor&&(this._fallbackHostileTint.copy(t.horizonColor).multiplyScalar(1.15),h.uHostileCloudTint.value.copy(this._fallbackHostileTint));const R=f.clamp(Number(t.daylightFactor??.95),0,1.25),I=f.clamp(Number(t.twilightStrength??.16),0,1.25),E=f.clamp(Number(t.cloudCover??m?.cloudCover??.12),0,1),P=f.clamp(Number(t.fogDensity??64e-5),18e-5,.012),O=f.clamp(Number(t.renderDistanceMeters??768),192,2048),ie=Math.max(Number(t.lightningFlashIntensity??0)||0,Number(t.lightningFlash??0)||0),ee=f.clamp(ie,0,1.75),ae=f.clamp(Number(t.lightningCloudPulse??ee*1.18)||0,0,2);if(h.uDaylightFactor.value=R,h.uTwilightStrength.value=I,h.uAuroraStrength.value=f.clamp(Math.max(Number(t.auroraStrength??0)||0,H*.92),0,1.5),h.uStarStrength.value=f.clamp(Number(t.starStrength??0),0,1.2),h.uCloudCover.value=E,h.uLightningFlash.value=ee,h.uLightningCloudPulse.value=ae,h.uFogDensity.value=P,h.uRenderDistanceMeters.value=O,h.uHorizonHazeHeight.value=typeof t.horizonHazeHeight=="number"&&Number.isFinite(t.horizonHazeHeight)?f.clamp(t.horizonHazeHeight,.11,.36):Ie(P,O,E,t.horizonHazeBoost??v?.horizonHazeBoost??0),h.uMieGlowStrength.value=typeof t.mieGlowStrength=="number"&&Number.isFinite(t.mieGlowStrength)?f.clamp(t.mieGlowStrength,0,2.2):v?.mieScatteringScale??1,typeof t.mieAnisotropy=="number"&&Number.isFinite(t.mieAnisotropy)&&(h.uMieAnisotropy.value=f.clamp(t.mieAnisotropy,.35,.92)),typeof t.cirrusStrength=="number"&&Number.isFinite(t.cirrusStrength)?h.uCirrusStrength.value=f.clamp(t.cirrusStrength,0,1.2):h.uCirrusStrength.value=f.clamp(.28+I*.24+E*.22+F*.16,.15,.92),typeof t.crepuscularStrength=="number"&&Number.isFinite(t.crepuscularStrength)?h.uCrepuscularStrength.value=f.clamp(t.crepuscularStrength,0,1.2):h.uCrepuscularStrength.value=f.clamp(.32+I*.42+A*.34,.15,1.05),typeof t.milkyWayStrength=="number"&&Number.isFinite(t.milkyWayStrength)&&(h.uMilkyWayStrength.value=f.clamp(t.milkyWayStrength,0,1.6)),this.solarDiscGroup){this._tmpSunNorm.copy(this._trueSolarDir).normalize();const X=f.smoothstep(this._tmpSunNorm.y,.004,.12),N=1-E*.84,j=1-f.smoothstep(w,.22,.82),d=this._isLunarOverrideActive?0:X*N*j*(1-z*.65);if(d>.025){this.solarDiscGroup.visible=!0,this.solarDiscGroup.position.copy(this._tmpSunNorm).multiplyScalar(.886),this._tmpSunNorm.z<-.9999?this.solarDiscGroup.quaternion.set(0,1,0,0):this.solarDiscGroup.quaternion.setFromUnitVectors(Be,this._tmpSunNorm);const re=1+.016*Math.sin(y*1.45);this.solarDiscGroup.scale.setScalar(.044*re);const B=f.clamp(I*.85+F*.25,0,1);this._solarCoreMat.color.setRGB(1,.972-B*.14,.875-B*.34),this._solarInnerHaloMat.color.setRGB(1,.88-B*.22,.58-B*.26),this._solarOuterCoronaMat.color.setRGB(1,.74-B*.24,.38-B*.18),this._solarHotNucleusMat.opacity=f.clamp(d*.98,0,.98),this._solarCoreMat.opacity=f.clamp(d*.96,0,.96),this._solarInnerHaloMat.opacity=f.clamp(d*.36,0,.38),this._solarOuterCoronaMat.opacity=f.clamp(d*.17,0,.2)}else this.solarDiscGroup.visible=!1}if(this.eclipseCoronaGroup){this._tmpSunNorm.copy(this._trueSolarDir).normalize();const X=f.smoothstep(this._tmpSunNorm.y,.015,.14),N=w>=.32?w*X:0;if(N>.12){this.eclipseCoronaGroup.visible=!0,this.eclipseCoronaGroup.position.copy(this._tmpSunNorm).multiplyScalar(.88),this._tmpSunNorm.z<-.9999?this.eclipseCoronaGroup.quaternion.set(0,1,0,0):this.eclipseCoronaGroup.quaternion.setFromUnitVectors(Be,this._tmpSunNorm);const j=1+.045*Math.sin(y*2.4);this.eclipseCoronaGroup.scale.setScalar(.052*j),this._eclipseGoldRingMesh.rotation.z=y*.24,this._eclipseCrimsonFlareMesh.rotation.z=-y*.15,this._eclipseCoreMat.opacity=f.clamp(N*.96,0,.98),this._eclipseGoldRingMat.opacity=f.clamp(N*.92,0,.96),this._eclipseCrimsonFlareMat.opacity=f.clamp(N*.78,0,.88)}else this.eclipseCoronaGroup.visible=!1}}getUniformSnapshot(){const e=this.uniforms;return{activeWeatherId:this._activeWeatherId,supportedWeatherProfileCount:Qe.length,zenithColorHex:`#${e.uZenithColor.value.getHexString()}`,midSkyColorHex:`#${e.uMidSkyColor.value.getHexString()}`,horizonColorHex:`#${e.uHorizonColor.value.getHexString()}`,hostileGloomMix:Number(e.uHostileGloomMix.value.toFixed(4)),hostileCloudTintHex:`#${e.uHostileCloudTint.value.getHexString()}`,cloudCover:Number(e.uCloudCover.value.toFixed(4)),cirrusStrength:Number(e.uCirrusStrength.value.toFixed(4)),crepuscularStrength:Number(e.uCrepuscularStrength.value.toFixed(4)),milkyWayStrength:Number(e.uMilkyWayStrength.value.toFixed(4)),ozoneTwilightDepth:Number(e.uOzoneTwilightDepth.value.toFixed(4)),mieGlowStrength:Number(e.uMieGlowStrength.value.toFixed(4)),horizonHazeHeight:Number(e.uHorizonHazeHeight.value.toFixed(4)),eclipseStrength:Number(e.uEclipseStrength.value.toFixed(4)),eclipseCoronaVisible:!!this.eclipseCoronaGroup?.visible,manaAuroraTide:Number(e.uManaAuroraTide.value.toFixed(4)),hexagramRuneStrength:Number(e.uHexagramRuneStrength.value.toFixed(4)),sakuraWarmth:Number(e.uSakuraWarmth.value.toFixed(4)),sunshowerRainbowStrength:Number(e.uSunshowerRainbowStrength.value.toFixed(4)),solarElevationDeg:this._lastOpticalAntiSolarState?.solarElevationDeg??0,opticalRainbowVisibility:this._lastOpticalAntiSolarState?.opticalVisibilityFactor??0,antiSolarDir:this._lastOpticalAntiSolarState?.antiSolarDir??null,lightningFlash:Number(e.uLightningFlash.value.toFixed(4)),lightningCloudPulse:Number(e.uLightningCloudPulse.value.toFixed(4)),cloudWindEnabled:(this._resolveActiveMaterial()?.uniforms?.uCloudWindEnabled?.value??e.uCloudWindEnabled?.value??0)>.5,cloudWindSeconds:k(this._skyInputState.cloudWindSeconds),cloudWindOffset:{x:k(Number((this._resolveActiveMaterial()?.uniforms?.uCloudWindOffset?.value?.x??e.uCloudWindOffset?.value?.x??0).toFixed(6))),z:k(Number((this._resolveActiveMaterial()?.uniforms?.uCloudWindOffset?.value?.y??e.uCloudWindOffset?.value?.y??0).toFixed(6)))},secondaryRainbowScale:k(Number((this._resolveActiveMaterial()?.uniforms?.uSecondaryRainbowScale?.value??e.uSecondaryRainbowScale?.value??K).toFixed(4)))}}dispose(){this._disposed||(this._disposed=!0,this.surfaceFrame=null,this._lastSurfaceSnap.has=!1,this._resetSkyInputTracking(),this._cachedShaderSource=null,this._cachedShaderBindings=null,this._capCache.has=!1,this._capCache.mat=null,this._capCache.uniforms=null,this._capCache.cwEnabledSlot=null,this._capCache.cwOffsetSlot=null,this._capCache.srScaleSlot=null,this._capCache.caps=null,this._capCache.gaps=Me,this.solarDiscGroup&&(this.solarDiscGroup.parent&&this.solarDiscGroup.parent.remove(this.solarDiscGroup),this.solarDiscGroup=null),this._solarCoreGeo?.dispose(),this._solarInnerHaloGeo?.dispose(),this._solarOuterCoronaGeo?.dispose(),this._solarHotNucleusMat?.dispose(),this._solarCoreMat?.dispose(),this._solarInnerHaloMat?.dispose(),this._solarOuterCoronaMat?.dispose(),this._solarCoreGeo=null,this._solarInnerHaloGeo=null,this._solarOuterCoronaGeo=null,this._solarHotNucleusMat=null,this._solarCoreMat=null,this._solarInnerHaloMat=null,this._solarOuterCoronaMat=null,this.eclipseCoronaGroup&&(this.eclipseCoronaGroup.parent&&this.eclipseCoronaGroup.parent.remove(this.eclipseCoronaGroup),this.eclipseCoronaGroup=null),this._eclipseCoreGeo?.dispose(),this._eclipseGoldRingGeo?.dispose(),this._eclipseCrimsonFlareGeo?.dispose(),this._eclipseCoreMat?.dispose(),this._eclipseGoldRingMat?.dispose(),this._eclipseCrimsonFlareMat?.dispose(),this._eclipseCoreGeo=null,this._eclipseGoldRingGeo=null,this._eclipseCrimsonFlareGeo=null,this._eclipseCoreMat=null,this._eclipseGoldRingMat=null,this._eclipseCrimsonFlareMat=null,this.mesh&&(this.mesh.parent&&this.mesh.parent.remove(this.mesh),this.mesh=null),this._geometry&&(this._geometry.dispose(),this._geometry=null),this._material&&(this._material.dispose(),this._material=null))}};x(He,"CelestialSkyAndAuroraDome3D");let Le=He;export{xt as CELESTIAL_V18_SKY_PRESETS_12,Le as CelestialSkyAndAuroraDome3D,At as buildCelestialSkyVaultBufferGeometry,Ie as computeHorizonHazeHeightForAtmosphere,Le as default};
