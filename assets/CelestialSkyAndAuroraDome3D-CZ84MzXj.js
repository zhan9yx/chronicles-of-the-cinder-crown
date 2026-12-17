var ve=Object.defineProperty;var D=(S,o)=>ve(S,"name",{value:o,configurable:!0});import{r as k,V as L,m as Se,q as Ce,M as V,g as E,y as J,d as ne,z as n,B as Z,l as ee,F as X}from"./vendor-three-xMvumm8k.js";import{r as te,e as oe,V as xe,c as ye}from"./SeasonsAndDynamicWeather3D-CRN8k-QE.js";import{n as ie,D as we,S as re,c as be}from"./ShaderQuality-ADgpayM3.js";import{r as Me,s as _e}from"./MaterialChannels-Bz1FUqYX.js";import{G as ae}from"./VoxelMesherAndShaders-BU80Lkhc.js";import"./AssetCadence-yx5vGEMS.js";import"./PartTransform-BwZQo5sv.js";import"./WaterLayout-wNsGkYmw.js";import"./ContactRules-Cm6OB0IJ.js";import"./IdentityIds-bFB3K6Vi.js";import"./validators-bATp5muy.js";const He=Object.freeze({ok:!1,reason:"disposed"}),ke=Object.freeze({ok:!0,applied:!0}),Te=Object.freeze({ok:!0,applied:!1}),ze=Object.freeze({ok:!1,reason:"sheltered_sky_frame"}),ue=Object.freeze({LOW:0,MEDIUM:1,HIGH:2});function ce(S=64e-5,o=768,t=.12,a=0){const e=n.clamp(Number(o)||768,192,2048),u=n.clamp(Number(S)||64e-5,18e-5,.012),r=n.clamp(Number(t)||0,0,1),i=n.clamp(Number(a)||0,-.08,.4),c=u*e,l=n.clamp(c/.4915,.55,2.65),f=n.clamp((e-256)/768,0,1.15),g=n.lerp(.145,.195,Math.min(1,f)),p=Math.pow(l,.42);return n.clamp(g*p+r*.038+i*.11,.115,.34)}D(ce,"computeHorizonHazeHeightForAtmosphere");const Ae=Object.freeze({clear_radiant_breeze:Object.freeze({weatherId:"clear_radiant_breeze",zenithHex:"#235a9e",midSkyHex:"#568ec4",horizonHex:"#739cc4",sunGlowHex:"#ffd29a",mieTintHex:"#ffe4bc",cloudCover:.08,hostileGloomMix:0,eclipseStrength:0,manaAuroraTide:0,hexagramRuneStrength:0,sakuraWarmth:0,sunshowerRainbow:0}),spring_blossom_petal_gust:Object.freeze({weatherId:"spring_blossom_petal_gust",zenithHex:"#2a5fa3",midSkyHex:"#6698c9",horizonHex:"#82a7cd",sunGlowHex:"#ffd6be",mieTintHex:"#ffe1ea",cloudCover:.14,hostileGloomMix:0,eclipseStrength:0,manaAuroraTide:.18,hexagramRuneStrength:.1,sakuraWarmth:.92,sunshowerRainbow:0}),summer_sunshower_rainbow_mist:Object.freeze({weatherId:"summer_sunshower_rainbow_mist",zenithHex:"#2262a8",midSkyHex:"#5a97ca",horizonHex:"#78a6ce",sunGlowHex:"#ffe0a3",mieTintHex:"#fff0c8",cloudCover:.32,hostileGloomMix:0,eclipseStrength:0,manaAuroraTide:.14,hexagramRuneStrength:.06,sakuraWarmth:.12,sunshowerRainbow:1}),monsoon_downpour_storm:Object.freeze({weatherId:"monsoon_downpour_storm",zenithHex:"#25394f",midSkyHex:"#3e5873",horizonHex:"#516f8c",sunGlowHex:"#9fb4c7",mieTintHex:"#8ea6bd",cloudCover:.82,hostileGloomMix:.28,eclipseStrength:0,manaAuroraTide:0,hexagramRuneStrength:0,sakuraWarmth:0,sunshowerRainbow:0}),thunder_tempest_lightning:Object.freeze({weatherId:"thunder_tempest_lightning",zenithHex:"#182436",midSkyHex:"#283a52",horizonHex:"#364a63",sunGlowHex:"#8ba4c4",mieTintHex:"#7d95b5",cloudCover:.94,hostileGloomMix:.46,eclipseStrength:0,manaAuroraTide:0,hexagramRuneStrength:0,sakuraWarmth:0,sunshowerRainbow:0}),autumn_amber_leaf_gale:Object.freeze({weatherId:"autumn_amber_leaf_gale",zenithHex:"#245491",midSkyHex:"#5b89b8",horizonHex:"#7a9ec2",sunGlowHex:"#ffc47d",mieTintHex:"#ffdba8",cloudCover:.16,hostileGloomMix:0,eclipseStrength:0,manaAuroraTide:0,hexagramRuneStrength:0,sakuraWarmth:.26,sunshowerRainbow:0}),dense_valley_spirit_fog:Object.freeze({weatherId:"dense_valley_spirit_fog",zenithHex:"#365d82",midSkyHex:"#5d84a6",horizonHex:"#789ec0",sunGlowHex:"#ffe3b5",mieTintHex:"#e6f4f1",cloudCover:.38,hostileGloomMix:0,eclipseStrength:0,manaAuroraTide:.22,hexagramRuneStrength:.14,sakuraWarmth:0,sunshowerRainbow:.16}),winter_snowfall_flurry:Object.freeze({weatherId:"winter_snowfall_flurry",zenithHex:"#3c5b7c",midSkyHex:"#597999",horizonHex:"#6f90af",sunGlowHex:"#dce9f7",mieTintHex:"#e5effa",cloudCover:.4,hostileGloomMix:.06,eclipseStrength:0,manaAuroraTide:0,hexagramRuneStrength:0,sakuraWarmth:0,sunshowerRainbow:0}),howling_alpine_blizzard:Object.freeze({weatherId:"howling_alpine_blizzard",zenithHex:"#314963",midSkyHex:"#476382",horizonHex:"#5c7c9e",sunGlowHex:"#c8daed",mieTintHex:"#d0e0f0",cloudCover:.88,hostileGloomMix:.24,eclipseStrength:0,manaAuroraTide:0,hexagramRuneStrength:0,sakuraWarmth:0,sunshowerRainbow:0}),volcanic_cinder_ashfall:Object.freeze({weatherId:"volcanic_cinder_ashfall",zenithHex:"#261412",midSkyHex:"#3d1d17",horizonHex:"#4a1c14",sunGlowHex:"#e06d3b",mieTintHex:"#c95a2e",cloudCover:.76,hostileGloomMix:.72,eclipseStrength:.22,manaAuroraTide:0,hexagramRuneStrength:0,sakuraWarmth:0,sunshowerRainbow:0}),isekai_mana_aurora_spore_tide:Object.freeze({weatherId:"isekai_mana_aurora_spore_tide",zenithHex:"#0d2b4c",midSkyHex:"#1b5876",horizonHex:"#2f6e86",sunGlowHex:"#ffe59e",mieTintHex:"#8ef5e2",cloudCover:.12,hostileGloomMix:0,eclipseStrength:0,manaAuroraTide:1,hexagramRuneStrength:.94,sakuraWarmth:0,sunshowerRainbow:0}),eclipse_crimson_miasma:Object.freeze({weatherId:"eclipse_crimson_miasma",zenithHex:"#220916",midSkyHex:"#4f1728",horizonHex:"#4c1828",sunGlowHex:"#d9543e",mieTintHex:"#b8333a",cloudCover:.8,hostileGloomMix:.86,eclipseStrength:1,manaAuroraTide:0,hexagramRuneStrength:.36,sakuraWarmth:0,sunshowerRainbow:0})});function q(S,o,t,a,e,u,r){const i=[[o,t,r,e,t,r,e,u,r,o,u,r],[e,t,a,o,t,a,o,u,a,e,u,a],[o,u,r,e,u,r,e,u,a,o,u,a],[o,t,a,e,t,a,e,t,r,o,t,r],[e,t,r,e,t,a,e,u,a,e,u,r],[o,t,a,o,t,r,o,u,r,o,u,a]];for(let c=0;c<i.length;c++){const l=i[c];S.push(l[0],l[1],l[2],l[3],l[4],l[5],l[6],l[7],l[8],l[0],l[1],l[2],l[6],l[7],l[8],l[9],l[10],l[11])}}D(q,"pushSkyMicroVoxelBox");function fe(S,o,t,a,e,u,r,i){const c=a-o,l=e-t,f=Math.max(1e-5,Math.hypot(c,l)),g=-l/f*u,p=c/f*u,h=o-g,C=t-p,s=a-g,w=e-p,y=a+g,b=e+p,v=o+g,x=t+p;S.push(h,C,i,s,w,i,y,b,i,h,C,i,y,b,i,v,x,i,s,w,r,h,C,r,v,x,r,s,w,r,v,x,r,y,b,r),S.push(h,C,r,s,w,r,s,w,i,h,C,r,s,w,i,h,C,i,s,w,r,y,b,r,y,b,i,s,w,r,y,b,i,s,w,i,y,b,r,v,x,r,v,x,i,y,b,r,v,x,i,y,b,i,v,x,r,h,C,r,h,C,i,v,x,r,h,C,i,v,x,i)}D(fe,"pushSkyVoxelOrientedBarXY");function Ge(){const S=[];for(let u=-7;u<=7;u++){const r=u*.098;let i=99,c=-99;for(let l=-7;l<=7;l++){const f=l*.098;Math.hypot(r,f)<=.72&&(l<i&&(i=l),l>c&&(c=l))}if(i<=c){const l=(i-.5)*.098-.0025,f=(c+.5)*.098+.0025,g=(u-.5)*.098-.0025,p=(u+.5)*.098+.0025,h=.028+(1-Math.abs(u)/8)*.024;q(S,g,l,-h,p,f,h)}}const e=new Z;return e.setAttribute("position",new X(S,3)),e.computeVertexNormals(),e.computeBoundingSphere(),e}D(Ge,"buildMicroVoxelSolidSolarCoreDiscGeometry");function he(S=6,o=.19,t=1.18,a=!0){const e=[];for(let i=-S;i<=S;i++){const c=i*o;let l=99,f=-99;for(let g=-S;g<=S;g++){const p=g*o;Math.hypot(c,p)<=t&&(g<l&&(l=g),g>f&&(f=g))}if(l<=f){const g=(l-.5)*o-.002,p=(f+.5)*o+.002,h=(i-.5)*o-.002,C=(i+.5)*o+.002;q(e,h,g,-.018,C,p,.018)}}if(a){const i=t+o*.72,c=o*.65;q(e,-i,-c,-.012,i,c,.012),q(e,-c,-i,-.012,c,i,.012)}const r=new Z;return r.setAttribute("position",new X(e,3)),r.computeVertexNormals(),r.computeBoundingSphere(),r}D(he,"buildMicroVoxelSteppedSolarCoronaDiscGeometry");function Fe(){const S=[];for(let e=-5;e<=5;e++){const u=e*.125;let r=99,i=-99;for(let c=-5;c<=5;c++){const l=c*.125;Math.hypot(u,l)<=.68&&(c<r&&(r=c),c>i&&(i=c))}if(r<=i){const c=(r-.5)*.125,l=(i+.5)*.125,f=(e-.5)*.125,g=(e+.5)*.125,p=.032+(1-Math.abs(e)/6)*.028;q(S,f,c,-p,g,l,p)}}const a=new Z;return a.setAttribute("position",new X(S,3)),a.computeVertexNormals(),a.computeBoundingSphere(),a}D(Fe,"buildMicroVoxelEclipseObsidianCoreGeometry");function De(){const S=[];for(let e=0;e<24;e++){const u=e/24*Math.PI*2,r=(e+1)/24*Math.PI*2,i=e%2===0?.038:-.018;if(fe(S,Math.cos(u)*(.8+i),Math.sin(u)*(.8+i),Math.cos(r)*(.8+i),Math.sin(r)*(.8+i),.068,-.022,.022),e%2===0){const c=(u+r)*.5,l=Math.cos(c)*(.8+.14),f=Math.sin(c)*(.8+.14);q(S,l-.048,f-.048,-.026,l+.048,f+.048,.026)}}const a=new Z;return a.setAttribute("position",new X(S,3)),a.computeVertexNormals(),a.computeBoundingSphere(),a}D(De,"buildMicroVoxelEclipseGoldCoronaRingGeometry");function Ne(){const S=[];for(let a=0;a<12;a++){const e=a/12*Math.PI*2,u=a%3===0,r=u?5:3,i=u?.82:.46;for(let c=0;c<r;c++){const l=c/r,f=(c+1)/r,g=.86+l*i,p=.86+f*i,h=(u?.088:.056)*(1-l*.68);fe(S,Math.cos(e)*g,Math.sin(e)*g,Math.cos(e)*p,Math.sin(e)*p,h,-.018,.018)}}const t=new Z;return t.setAttribute("position",new X(S,3)),t.computeVertexNormals(),t.computeBoundingSphere(),t}D(Ne,"buildMicroVoxelEclipseCrimsonFlareCrownGeometry");function Re(S=1,o=24){const t=Math.max(8,o|0),a=t+1,u=a*a*6,r=t*t*2*6,i=new Float32Array(u*3),c=new Float32Array(u*3),l=new Float32Array(u*2),f=u>65535?new Uint32Array(r*3):new Uint16Array(r*3),g=[{n:[0,0,1],u:[1,0,0],v:[0,1,0]},{n:[0,0,-1],u:[-1,0,0],v:[0,1,0]},{n:[1,0,0],u:[0,0,-1],v:[0,1,0]},{n:[-1,0,0],u:[0,0,1],v:[0,1,0]},{n:[0,1,0],u:[1,0,0],v:[0,0,-1]},{n:[0,-1,0],u:[1,0,0],v:[0,0,1]}],p=Math.max(.1,Number(S)||1);let h=0,C=0;for(let w=0;w<6;w++){const y=g[w],b=h;for(let v=0;v<=t;v++){const x=v/t,_=Math.tan((x*2-1)*(Math.PI*.25));for(let M=0;M<=t;M++){const T=M/t,A=Math.tan((T*2-1)*(Math.PI*.25)),z=y.n[0]+A*y.u[0]+_*y.v[0],N=y.n[1]+A*y.u[1]+_*y.v[1],R=y.n[2]+A*y.u[2]+_*y.v[2],B=1/Math.max(1e-8,Math.hypot(z,N,R)),G=z*B,F=N*B,W=R*B;i[h*3]=G*p,i[h*3+1]=F*p,i[h*3+2]=W*p,c[h*3]=G,c[h*3+1]=F,c[h*3+2]=W,l[h*2]=T,l[h*2+1]=x,h++}}for(let v=0;v<t;v++){const x=b+v*a,_=b+(v+1)*a;for(let M=0;M<t;M++){const T=x+M,A=T+1,z=_+M,N=z+1;f[C++]=T,f[C++]=A,f[C++]=N,f[C++]=T,f[C++]=N,f[C++]=z}}}const s=new Z;return s.setAttribute("position",new ee(i,3)),s.setAttribute("normal",new ee(c,3)),s.setAttribute("uv",new ee(l,2)),s.setIndex(new ee(f,1)),s.computeBoundingSphere(),s}D(Re,"buildCelestialSkyVaultBufferGeometry");const me=new L(0,0,1),le=class le{constructor(o={}){this.scene=o.scene||null,this._explicitWeatherId=o.weatherId?te(o.weatherId):null,this.uniforms={uTime:{value:0},uZenithColor:{value:new k("#245a9e")},uMidSkyColor:{value:new k("#588ec2")},uHorizonColor:{value:new k("#739bc2")},uSunDir:{value:new L(.55,.62,.52).normalize()},uSunGlowColor:{value:new k("#ffd096")},uMieTintColor:{value:new k("#ffe2b8")},uAuroraEmerald:{value:new k("#28f09c")},uAuroraCyan:{value:new k("#38e8df")},uAuroraViolet:{value:new k("#9556f0")},uAuroraStarGold:{value:new k("#f6cd61")},uDaylightFactor:{value:.95},uTwilightStrength:{value:.16},uAuroraStrength:{value:0},uStarStrength:{value:0},uCloudCover:{value:.12},uLightningFlash:{value:0},uLightningCloudPulse:{value:0},uFogDensity:{value:64e-5},uRenderDistanceMeters:{value:768},uHorizonHazeHeight:{value:.185},uMieGlowStrength:{value:1},uMieAnisotropy:{value:.78},uHostileGloomMix:{value:0},uHostileCloudTint:{value:new k("#4a1c14")},uCirrusStrength:{value:.36},uCrepuscularStrength:{value:.42},uMilkyWayStrength:{value:1},uOzoneTwilightDepth:{value:.28},uEclipseStrength:{value:0},uManaAuroraTide:{value:0},uHexagramRuneStrength:{value:0},uSakuraWarmth:{value:0},uSunshowerRainbowStrength:{value:0}},this._fallbackMieColor=new k("#ffe2b8"),this._fallbackHostileTint=new k("#4a1c14"),this._eclipseTintColor=new k("#5a1428"),this._tmpSunNorm=new L(.55,.62,.52).normalize(),this._trueSolarDir=new L(.55,.62,.52).normalize(),this._isLunarOverrideActive=!1,this._activeWeatherId=this._explicitWeatherId||"clear_radiant_breeze",this._lastOpticalAntiSolarState=oe(this._trueSolarDir,{weatherId:this._activeWeatherId}),this._maxQualityTier=o.maxQualityTier?ie(o.maxQualityTier):null,this._hasStandardDerivatives=o.capabilities?.standardDerivatives!==!1,this.qualityTier=o.qualityTier?ie(o.qualityTier):we,this.surfaceFrame=null,this._disposed=!1,this._surfaceSunDirScratch=new L(.55,.62,.52).normalize(),this._surfaceAnchorScratch=new L(0,6,0),this._surfaceStateScratch={},this._lastSurfaceSnap={has:!1,tier:this.qualityTier,hasOverrides:!1,weatherId:null,cloudCover:-1,fogDensity:-1,daylightFactor:-1,twilightStrength:-1,auroraStrength:-1,starStrength:-1,rainbowArcStrength:-1,lightningFlash:-1,hostileGloomMix:-1,horizonHazeHeight:-1,subterraneanFloor:0,zenithHex:-1,midSkyHex:-1,horizonHex:-1,sunGlowHex:-1,anchorX:0,anchorY:6,anchorZ:0,camFar:-1},this._geometry=Re(1,24),this._material=new Se({uniforms:this.uniforms,side:Ce,depthWrite:!1,depthTest:!0,fog:!1,transparent:!1,toneMapped:!0,vertexShader:`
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
            // Secondary 51 deg optical cone (cos 51 deg = 0.62932; reversed inner Red -> outer Violet at 0.42x weight)
            float secondaryBand = clamp( ( antiSunCos - 0.608 ) / 0.043, 0.0, 1.0 );
            float secondaryMask = smoothstep( 0.0, 0.24, secondaryBand ) * ( 1.0 - smoothstep( 0.76, 1.0, secondaryBand ) );
            vec3 rainbowRgb2 = 0.55 + 0.45 * cos( 6.28318 * ( vec3( 0.0, 0.33, 0.67 ) + ( 1.0 - secondaryBand ) * 0.82 ) );
            // C2 Quintic Horizon Valley-Mist Foot Feathering
            float footNorm = clamp( ( elev - 0.004 ) / max( 0.15, hazeHeight * 0.92 ), 0.0, 1.0 );
            float quinticValleyFoot = footNorm * footNorm * footNorm * ( footNorm * ( footNorm * 6.0 - 15.0 ) + 10.0 );
            float bowGate = quinticValleyFoot * horizonClearance * clamp( uSunshowerRainbowStrength, 0.0, 1.0 );
            skyCol += ( rainbowRgb * primaryMask * 0.16 + rainbowRgb2 * secondaryMask * ( 0.16 * 0.42 ) ) * bowGate;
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
            vec2 cirrusUv = vec2( cirrusProj.x * 1.65 + cirrusProj.y * 0.45 + uTime * 0.0055, cirrusProj.y * 4.6 - cirrusProj.x * 0.85 );
            float cWarp = skyNoise2( cirrusProj * 1.1 + vec2( uTime * 0.004, 0.0 ) ) - 0.5;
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
            vec2 cloudUv = cloudProj * 1.28 + vec2( uTime * 0.011, uTime * 0.0055 );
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
            vec2 windPrimary = vec2( uTime * 0.022, -uTime * 0.014 );
            vec2 windSecondary = vec2( -uTime * 0.015, uTime * 0.019 );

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
      `}),this.mesh=new V(this._geometry,this._material),this.mesh.name="atmosphere_celestial_sky_aurora_dome",this.mesh.frustumCulled=!1,this.mesh.castShadow=!1,this.mesh.receiveShadow=!1,this.mesh.renderOrder=-1e3,this.mesh.raycast=()=>{},this.mesh.scale.setScalar(2440),this._initMicroVoxelEclipseCoronaAssembly(),this.scene&&this.scene.add(this.mesh)}_initMicroVoxelEclipseCoronaAssembly(){this._solarCoreGeo=Ge(),this._solarInnerHaloGeo=he(5,.185,.96,!1),this._solarOuterCoronaGeo=he(6,.215,1.32,!0),this._solarHotNucleusMat=new E({color:16777215,transparent:!0,opacity:.98,depthWrite:!1,depthTest:!0,fog:!1,toneMapped:!1}),this._solarCoreMat=new E({color:16775132,transparent:!0,opacity:.96,depthWrite:!1,depthTest:!0,fog:!1,toneMapped:!1}),this._solarInnerHaloMat=new E({color:16769172,transparent:!0,opacity:.36,depthWrite:!1,depthTest:!0,blending:J,fog:!1,toneMapped:!1}),this._solarOuterCoronaMat=new E({color:16760418,transparent:!0,opacity:.17,depthWrite:!1,depthTest:!0,blending:J,fog:!1,toneMapped:!1}),this.solarDiscGroup=new ne,this.solarDiscGroup.name="celestial_micro_voxel_solid_solar_disc",this.solarDiscGroup.visible=!0,this._solarOuterCoronaMesh=new V(this._solarOuterCoronaGeo,this._solarOuterCoronaMat),this._solarInnerHaloMesh=new V(this._solarInnerHaloGeo,this._solarInnerHaloMat),this._solarSolidCoreMesh=new V(this._solarCoreGeo,this._solarCoreMat),this._solarHotNucleusMesh=new V(this._solarCoreGeo,this._solarHotNucleusMat),this._solarHotNucleusMesh.scale.setScalar(.6);for(const o of[this._solarOuterCoronaMesh,this._solarInnerHaloMesh,this._solarSolidCoreMesh,this._solarHotNucleusMesh])o.frustumCulled=!1,o.castShadow=!1,o.receiveShadow=!1,o.renderOrder=-999,o.raycast=()=>{};this._solarOuterCoronaMesh.position.z=-.026,this._solarInnerHaloMesh.position.z=-.014,this._solarSolidCoreMesh.position.z=0,this._solarHotNucleusMesh.position.z=.012,this.solarDiscGroup.add(this._solarOuterCoronaMesh,this._solarInnerHaloMesh,this._solarSolidCoreMesh,this._solarHotNucleusMesh),this.solarDiscGroup.scale.setScalar(.045),this.mesh.add(this.solarDiscGroup),this._eclipseCoreGeo=Fe(),this._eclipseGoldRingGeo=De(),this._eclipseCrimsonFlareGeo=Ne(),this._eclipseCoreMat=new E({color:590344,transparent:!0,opacity:0,depthWrite:!1,depthTest:!0,fog:!1,toneMapped:!1}),this._eclipseGoldRingMat=new E({color:16038210,transparent:!0,opacity:0,depthWrite:!1,depthTest:!0,blending:J,fog:!1,toneMapped:!1}),this._eclipseCrimsonFlareMat=new E({color:15087942,transparent:!0,opacity:0,depthWrite:!1,depthTest:!0,blending:J,fog:!1,toneMapped:!1}),this.eclipseCoronaGroup=new ne,this.eclipseCoronaGroup.name="celestial_micro_voxel_eclipse_corona_ring",this.eclipseCoronaGroup.visible=!1,this._eclipseCoreMesh=new V(this._eclipseCoreGeo,this._eclipseCoreMat),this._eclipseGoldRingMesh=new V(this._eclipseGoldRingGeo,this._eclipseGoldRingMat),this._eclipseCrimsonFlareMesh=new V(this._eclipseCrimsonFlareGeo,this._eclipseCrimsonFlareMat);for(const o of[this._eclipseCoreMesh,this._eclipseGoldRingMesh,this._eclipseCrimsonFlareMesh])o.frustumCulled=!1,o.castShadow=!1,o.receiveShadow=!1,o.renderOrder=-998,o.raycast=()=>{};this._eclipseGoldRingMesh.position.z=-.01,this._eclipseCrimsonFlareMesh.position.z=-.02,this.eclipseCoronaGroup.add(this._eclipseCrimsonFlareMesh,this._eclipseGoldRingMesh,this._eclipseCoreMesh),this.eclipseCoronaGroup.scale.setScalar(.052),this.mesh.add(this.eclipseCoronaGroup)}setWeatherState(o){return o?(this._explicitWeatherId=te(o),this._activeWeatherId=this._explicitWeatherId,this._activeWeatherId):(this._explicitWeatherId=null,this._activeWeatherId)}attachToScene(o){o&&this.mesh&&this.mesh.parent!==o&&(o.add(this.mesh),this.scene=o)}getSunDirection(o=new L){return o.copy(this.uniforms.uSunDir.value).normalize()}setSunDirection(o,t={}){return o&&Number.isFinite(Number(o.x))&&Number.isFinite(Number(o.y))&&Number.isFinite(Number(o.z))&&o.x*o.x+o.y*o.y+o.z*o.z>1e-8&&(this.uniforms.uSunDir.value.set(o.x,o.y,o.z).normalize(),t.keepLunarOverride||(this._isLunarOverrideActive=!1,this._trueSolarDir.copy(this.uniforms.uSunDir.value))),this.uniforms.uSunDir.value}getTrueSolarDirection(o=new L){return this._isLunarOverrideActive?o.copy(this._trueSolarDir).normalize():o.copy(this.uniforms.uSunDir.value).normalize()}getOpticalAntiSolarState(o={}){const t=o.trueSolarDir||o.sunDir||this.getTrueSolarDirection(this._tmpSunNorm);return oe(t,{weatherId:o.weatherId||this._activeWeatherId,isNight:o.isNight??this._isLunarOverrideActive,daylightFactor:o.daylightFactor??this.uniforms.uDaylightFactor.value,...o})}_resolveEffectiveQualityTier(o){let t=ie(o);return this._maxQualityTier&&ue[this._maxQualityTier]<ue[t]&&(t=this._maxQualityTier),this._hasStandardDerivatives||(t=re.LOW),t}applySurfaceFrame(o,t=null){if(this._disposed||!this.mesh)return He;const a=Me(o);if(a.ok===!1)return a;if(a.shelter01>0)return ze;const e=!!(t&&typeof t=="object"),u=this._resolveEffectiveQualityTier(e&&t.effectiveTier||a.tier),r=u===re.LOW,i=be[u].effects,c=a.sunDirection.x,l=a.sunDirection.y,f=a.sunDirection.z,g=n.clamp(a.rain01,0,1),p=l<0,h=n.smoothstep(l,-.18,.34),C=1-n.smoothstep(l,-.2,.08),s=n.lerp(.24,1,h),w=Math.exp(-Math.pow((l-.02)/.14,2)),y=n.clamp(n.lerp(.12,.96,g),0,1),b=n.clamp(64e-5*n.lerp(1,2.15,g),18e-5,.012),v=e&&Number.isFinite(t.cloudCover)?n.clamp(t.cloudCover,0,1):y,x=e&&Number.isFinite(t.fogDensity)?n.clamp(t.fogDensity,18e-5,.012):b,_=e&&Number.isFinite(t.daylightFactor)?t.daylightFactor:s,M=e&&Number.isFinite(t.twilightStrength)?t.twilightStrength:w,T=e&&Number.isFinite(t.auroraStrength)?t.auroraStrength:i.aurora.enabled&&C>=.35&&v<=.72?i.aurora.maxOpacity*((C-.35)/.65)*(1-v*.65):0,A=r||!i.aurora.enabled?0:n.clamp(T,0,i.aurora.maxOpacity),z=e&&Number.isFinite(t.starStrength)?t.starStrength:n.clamp(C*1.05*(1-v*.8),0,1),N=e&&Number.isFinite(t.rainbowArcStrength)?t.rainbowArcStrength:0,R=r||!i.rainbow.enabled||p?0:n.clamp(N,0,1),B=e&&Number.isFinite(t.lightningFlash)?t.lightningFlash:0,G=e&&Number.isFinite(t.hostileGloomMix)?t.hostileGloomMix:0,F=e&&Number.isFinite(t.horizonHazeHeight)?t.horizonHazeHeight:ce(x,e&&Number.isFinite(t.renderDistanceMeters)?t.renderDistanceMeters:768,v,e&&Number.isFinite(t.horizonHazeBoost)?t.horizonHazeBoost:0),W=e&&(t.v18WeatherId||t.weatherId)||null,U=e&&Number(t.subterraneanFloor)||0,$=e&&t.zenithColor?.isColor?t.zenithColor.getHex():-1,Q=e&&t.midSkyColor?.isColor?t.midSkyColor.getHex():-1,K=e&&t.horizonColor?.isColor?t.horizonColor.getHex():-1,j=e&&t.sunGlowColor?.isColor?t.sunGlowColor.getHex():-1,H=e?t.anchorPos:null,P=e?t.camera:null,O=Number.isFinite(H?.x)?H.x:0,Y=Number.isFinite(H?.y)?H.y:6,I=Number.isFinite(H?.z)?H.z:0,se=typeof P?.far=="number"&&Number.isFinite(P.far)?P.far:-1,m=this._lastSurfaceSnap,de=m.has&&m.tier===u&&m.hasOverrides===e&&m.weatherId===W&&m.cloudCover===v&&m.fogDensity===x&&m.daylightFactor===_&&m.twilightStrength===M&&m.auroraStrength===A&&m.starStrength===z&&m.rainbowArcStrength===R&&m.lightningFlash===B&&m.hostileGloomMix===G&&m.horizonHazeHeight===F&&m.subterraneanFloor===U&&m.zenithHex===$&&m.midSkyHex===Q&&m.horizonHex===K&&m.sunGlowHex===j&&m.anchorX===O&&m.anchorY===Y&&m.anchorZ===I&&m.camFar===se;if(this.surfaceFrame!==null&&_e(this.surfaceFrame,a)&&de)return Te;this._surfaceSunDirScratch.set(c,l,f).normalize(),this._surfaceAnchorScratch.set(O,Y,I);const d=this._surfaceStateScratch;if(e)Object.assign(d,t);else if(m.hasOverrides)for(const ge of Object.keys(d))delete d[ge];return d.sunDir=this._surfaceSunDirScratch,d.trueSolarDir=this._surfaceSunDirScratch,d.isNight=p,d.daylightFactor=_,d.twilightStrength=M,d.cloudCover=v,d.fogDensity=x,d.auroraStrength=A,d.starStrength=z,d.rainbowArcStrength=R,d.sunshowerRainbowStrength=R,d.lightningFlash=B,d.hostileGloomMix=G,d.horizonHazeHeight=F,d.subterraneanFloor=U,d.v18WeatherId=W,r?(d.manaSporeGlow=0,d.cirrusStrength=0,d.crepuscularStrength=0,d.milkyWayStrength=0):u===re.MEDIUM?(d.manaSporeGlow=e?t.manaSporeGlow:0,d.cirrusStrength=e&&Number.isFinite(t.cirrusStrength)?t.cirrusStrength:void 0,d.crepuscularStrength=e&&Number.isFinite(t.crepuscularStrength)?t.crepuscularStrength:.28*(1-v*.6),d.milkyWayStrength=e&&Number.isFinite(t.milkyWayStrength)?t.milkyWayStrength:.6):(d.manaSporeGlow=e?t.manaSporeGlow:0,d.cirrusStrength=e&&Number.isFinite(t.cirrusStrength)?t.cirrusStrength:void 0,d.crepuscularStrength=e&&Number.isFinite(t.crepuscularStrength)?t.crepuscularStrength:void 0,d.milkyWayStrength=e&&Number.isFinite(t.milkyWayStrength)?t.milkyWayStrength:1),this.update(a.seconds,this._surfaceAnchorScratch,P||null,d),m.has=!0,m.tier=u,m.hasOverrides=e,m.weatherId=W,m.cloudCover=v,m.fogDensity=x,m.daylightFactor=_,m.twilightStrength=M,m.auroraStrength=A,m.starStrength=z,m.rainbowArcStrength=R,m.lightningFlash=B,m.hostileGloomMix=G,m.horizonHazeHeight=F,m.subterraneanFloor=U,m.zenithHex=$,m.midSkyHex=Q,m.horizonHex=K,m.sunGlowHex=j,m.anchorX=O,m.anchorY=Y,m.anchorZ=I,m.camFar=se,this.qualityTier=u,this.surfaceFrame=a,ke}update(o,t,a,e={}){if(!this.mesh)return;const u=t?.x??0,r=t?.y??6,i=t?.z??0,c=Number(e.subterraneanFloor)||0;if(c>=1||Math.abs(u)>1600||Math.abs(i)>1600||r<-25){this.mesh.visible=!1,this.uniforms.uSunshowerRainbowStrength.value=0,this._lastOpticalAntiSolarState=oe(this._trueSolarDir,{weatherId:e.v18WeatherId||e.weatherId||this._activeWeatherId,subterraneanFloor:Math.max(1,c||1),isSubterranean:!0}),this.solarDiscGroup&&(this.solarDiscGroup.visible=!1),this.eclipseCoronaGroup&&(this.eclipseCoronaGroup.visible=!1);return}this.mesh.visible=!0,a?.position?this.mesh.position.copy(a.position):this.mesh.position.set(u,r,i);const l=typeof a?.far=="number"&&a.far>80?a.far:2800,f=n.clamp(l*.935,260,4200);this.mesh.scale.setScalar(f);const g=e.v18WeatherId||e.weatherId||this._explicitWeatherId||null,p=g?te(g):null,h=p?Ae[p]:null,C=p?xe[p]:null;p&&(this._activeWeatherId=p);const s=this.uniforms,w=Number(o)||0;s.uTime.value=w,e.zenithColor?.isColor?s.uZenithColor.value.copy(e.zenithColor):h&&s.uZenithColor.value.set(h.zenithHex),e.midSkyColor?.isColor?s.uMidSkyColor.value.copy(e.midSkyColor):h&&s.uMidSkyColor.value.set(h.midSkyHex),e.horizonColor?.isColor?s.uHorizonColor.value.copy(e.horizonColor):h&&s.uHorizonColor.value.set(h.horizonHex),e.sunDir?.isVector3&&e.sunDir.lengthSq()>1e-6&&s.uSunDir.value.copy(e.sunDir).normalize(),e.trueSolarDir?.isVector3&&e.trueSolarDir.lengthSq()>1e-6?(this._trueSolarDir.copy(e.trueSolarDir).normalize(),this._isLunarOverrideActive=!!e.isNight||this._trueSolarDir.y<=0):(this._isLunarOverrideActive=!!e.isNight,this._trueSolarDir.copy(s.uSunDir.value),this._isLunarOverrideActive&&this._trueSolarDir.y>0&&(this._trueSolarDir.y=-Math.abs(this._trueSolarDir.y),this._trueSolarDir.normalize())),e.sunGlowColor?.isColor?s.uSunGlowColor.value.copy(e.sunGlowColor):h&&s.uSunGlowColor.value.set(h.sunGlowHex),e.mieTintColor?.isColor?s.uMieTintColor.value.copy(e.mieTintColor):e.sunGlowColor?.isColor&&e.horizonColor?.isColor?(this._fallbackMieColor.copy(e.horizonColor).multiplyScalar(1.12).lerp(e.sunGlowColor,.62),s.uMieTintColor.value.copy(this._fallbackMieColor)):h&&s.uMieTintColor.value.set(h.mieTintHex);const y=Number(ae?.uEclipseCrimsonTint?.value??0)||0,b=Number(ae?.uManaSporeGlow?.value??0)||0,v=Number(ae?.uRainbowArcStrength?.value??0)||0,x=n.clamp(Number(e.eclipseCrimsonTint??e.eclipseStrength??h?.eclipseStrength??C?.targetEclipseCrimsonTint??y)||0,0,1),_=n.clamp(Number(e.manaSporeGlow??e.manaAuroraStrength??h?.manaAuroraTide??C?.targetManaSporeGlow??b)||0,0,1.25),M=n.clamp(Number(e.rainbowArcStrength??e.sunshowerRainbowStrength??h?.sunshowerRainbow??C?.rainbowArcBaseStrength??v)||0,0,1),T=n.clamp(Number(e.sakuraWarmth??h?.sakuraWarmth??0)||0,0,1),A=n.clamp(Number(e.hexagramRuneStrength??h?.hexagramRuneStrength??Math.max(_*.94,x*.36))||0,0,1.25),z=oe(this._trueSolarDir,{weatherId:p||this._activeWeatherId,isNight:this._isLunarOverrideActive,daylightFactor:Number(e.daylightFactor??.95),isOvercastCloudy:!!e.isOvercastCloudy,postRainSunbreakTimer:Number(e.postRainSunbreakTimer??0),subterraneanFloor:c});this._lastOpticalAntiSolarState=z;const N=n.clamp(M*z.opticalVisibilityFactor,0,1);s.uEclipseStrength.value=x,s.uManaAuroraTide.value=_,s.uSunshowerRainbowStrength.value=N,s.uSakuraWarmth.value=T,s.uHexagramRuneStrength.value=A;const R=n.clamp(Number(e.hostileGloomMix??h?.hostileGloomMix??x*.85)||0,0,1);s.uHostileGloomMix.value=R,e.hostileCloudTint?.isColor?s.uHostileCloudTint.value.copy(e.hostileCloudTint):x>.35?(this._eclipseTintColor.set("#5a1428"),s.uHostileCloudTint.value.copy(this._eclipseTintColor)):e.horizonColor?.isColor&&(this._fallbackHostileTint.copy(e.horizonColor).multiplyScalar(1.15),s.uHostileCloudTint.value.copy(this._fallbackHostileTint));const B=n.clamp(Number(e.daylightFactor??.95),0,1.25),G=n.clamp(Number(e.twilightStrength??.16),0,1.25),F=n.clamp(Number(e.cloudCover??h?.cloudCover??.12),0,1),W=n.clamp(Number(e.fogDensity??64e-5),18e-5,.012),U=n.clamp(Number(e.renderDistanceMeters??768),192,2048),$=Math.max(Number(e.lightningFlashIntensity??0)||0,Number(e.lightningFlash??0)||0),Q=n.clamp($,0,1.75),K=n.clamp(Number(e.lightningCloudPulse??Q*1.18)||0,0,2);if(s.uDaylightFactor.value=B,s.uTwilightStrength.value=G,s.uAuroraStrength.value=n.clamp(Math.max(Number(e.auroraStrength??0)||0,_*.92),0,1.5),s.uStarStrength.value=n.clamp(Number(e.starStrength??0),0,1.2),s.uCloudCover.value=F,s.uLightningFlash.value=Q,s.uLightningCloudPulse.value=K,s.uFogDensity.value=W,s.uRenderDistanceMeters.value=U,s.uHorizonHazeHeight.value=typeof e.horizonHazeHeight=="number"&&Number.isFinite(e.horizonHazeHeight)?n.clamp(e.horizonHazeHeight,.11,.36):ce(W,U,F,e.horizonHazeBoost??C?.horizonHazeBoost??0),s.uMieGlowStrength.value=typeof e.mieGlowStrength=="number"&&Number.isFinite(e.mieGlowStrength)?n.clamp(e.mieGlowStrength,0,2.2):C?.mieScatteringScale??1,typeof e.mieAnisotropy=="number"&&Number.isFinite(e.mieAnisotropy)&&(s.uMieAnisotropy.value=n.clamp(e.mieAnisotropy,.35,.92)),typeof e.cirrusStrength=="number"&&Number.isFinite(e.cirrusStrength)?s.uCirrusStrength.value=n.clamp(e.cirrusStrength,0,1.2):s.uCirrusStrength.value=n.clamp(.28+G*.24+F*.22+T*.16,.15,.92),typeof e.crepuscularStrength=="number"&&Number.isFinite(e.crepuscularStrength)?s.uCrepuscularStrength.value=n.clamp(e.crepuscularStrength,0,1.2):s.uCrepuscularStrength.value=n.clamp(.32+G*.42+N*.34,.15,1.05),typeof e.milkyWayStrength=="number"&&Number.isFinite(e.milkyWayStrength)&&(s.uMilkyWayStrength.value=n.clamp(e.milkyWayStrength,0,1.6)),this.solarDiscGroup){this._tmpSunNorm.copy(this._trueSolarDir).normalize();const j=n.smoothstep(this._tmpSunNorm.y,.004,.12),H=1-F*.84,P=1-n.smoothstep(x,.22,.82),O=this._isLunarOverrideActive?0:j*H*P*(1-R*.65);if(O>.025){this.solarDiscGroup.visible=!0,this.solarDiscGroup.position.copy(this._tmpSunNorm).multiplyScalar(.886),this._tmpSunNorm.z<-.9999?this.solarDiscGroup.quaternion.set(0,1,0,0):this.solarDiscGroup.quaternion.setFromUnitVectors(me,this._tmpSunNorm);const Y=1+.016*Math.sin(w*1.45);this.solarDiscGroup.scale.setScalar(.044*Y);const I=n.clamp(G*.85+T*.25,0,1);this._solarCoreMat.color.setRGB(1,.972-I*.14,.875-I*.34),this._solarInnerHaloMat.color.setRGB(1,.88-I*.22,.58-I*.26),this._solarOuterCoronaMat.color.setRGB(1,.74-I*.24,.38-I*.18),this._solarHotNucleusMat.opacity=n.clamp(O*.98,0,.98),this._solarCoreMat.opacity=n.clamp(O*.96,0,.96),this._solarInnerHaloMat.opacity=n.clamp(O*.36,0,.38),this._solarOuterCoronaMat.opacity=n.clamp(O*.17,0,.2)}else this.solarDiscGroup.visible=!1}if(this.eclipseCoronaGroup){this._tmpSunNorm.copy(this._trueSolarDir).normalize();const j=n.smoothstep(this._tmpSunNorm.y,.015,.14),H=x>=.32?x*j:0;if(H>.12){this.eclipseCoronaGroup.visible=!0,this.eclipseCoronaGroup.position.copy(this._tmpSunNorm).multiplyScalar(.88),this._tmpSunNorm.z<-.9999?this.eclipseCoronaGroup.quaternion.set(0,1,0,0):this.eclipseCoronaGroup.quaternion.setFromUnitVectors(me,this._tmpSunNorm);const P=1+.045*Math.sin(w*2.4);this.eclipseCoronaGroup.scale.setScalar(.052*P),this._eclipseGoldRingMesh.rotation.z=w*.24,this._eclipseCrimsonFlareMesh.rotation.z=-w*.15,this._eclipseCoreMat.opacity=n.clamp(H*.96,0,.98),this._eclipseGoldRingMat.opacity=n.clamp(H*.92,0,.96),this._eclipseCrimsonFlareMat.opacity=n.clamp(H*.78,0,.88)}else this.eclipseCoronaGroup.visible=!1}}getUniformSnapshot(){const o=this.uniforms;return{activeWeatherId:this._activeWeatherId,supportedWeatherProfileCount:ye.length,zenithColorHex:`#${o.uZenithColor.value.getHexString()}`,midSkyColorHex:`#${o.uMidSkyColor.value.getHexString()}`,horizonColorHex:`#${o.uHorizonColor.value.getHexString()}`,hostileGloomMix:Number(o.uHostileGloomMix.value.toFixed(4)),hostileCloudTintHex:`#${o.uHostileCloudTint.value.getHexString()}`,cloudCover:Number(o.uCloudCover.value.toFixed(4)),cirrusStrength:Number(o.uCirrusStrength.value.toFixed(4)),crepuscularStrength:Number(o.uCrepuscularStrength.value.toFixed(4)),milkyWayStrength:Number(o.uMilkyWayStrength.value.toFixed(4)),ozoneTwilightDepth:Number(o.uOzoneTwilightDepth.value.toFixed(4)),mieGlowStrength:Number(o.uMieGlowStrength.value.toFixed(4)),horizonHazeHeight:Number(o.uHorizonHazeHeight.value.toFixed(4)),eclipseStrength:Number(o.uEclipseStrength.value.toFixed(4)),eclipseCoronaVisible:!!this.eclipseCoronaGroup?.visible,manaAuroraTide:Number(o.uManaAuroraTide.value.toFixed(4)),hexagramRuneStrength:Number(o.uHexagramRuneStrength.value.toFixed(4)),sakuraWarmth:Number(o.uSakuraWarmth.value.toFixed(4)),sunshowerRainbowStrength:Number(o.uSunshowerRainbowStrength.value.toFixed(4)),solarElevationDeg:this._lastOpticalAntiSolarState?.solarElevationDeg??0,opticalRainbowVisibility:this._lastOpticalAntiSolarState?.opticalVisibilityFactor??0,antiSolarDir:this._lastOpticalAntiSolarState?.antiSolarDir??null,lightningFlash:Number(o.uLightningFlash.value.toFixed(4)),lightningCloudPulse:Number(o.uLightningCloudPulse.value.toFixed(4))}}dispose(){this._disposed||(this._disposed=!0,this.surfaceFrame=null,this._lastSurfaceSnap.has=!1,this.solarDiscGroup&&(this.solarDiscGroup.parent&&this.solarDiscGroup.parent.remove(this.solarDiscGroup),this.solarDiscGroup=null),this._solarCoreGeo?.dispose(),this._solarInnerHaloGeo?.dispose(),this._solarOuterCoronaGeo?.dispose(),this._solarHotNucleusMat?.dispose(),this._solarCoreMat?.dispose(),this._solarInnerHaloMat?.dispose(),this._solarOuterCoronaMat?.dispose(),this._solarCoreGeo=null,this._solarInnerHaloGeo=null,this._solarOuterCoronaGeo=null,this._solarHotNucleusMat=null,this._solarCoreMat=null,this._solarInnerHaloMat=null,this._solarOuterCoronaMat=null,this.eclipseCoronaGroup&&(this.eclipseCoronaGroup.parent&&this.eclipseCoronaGroup.parent.remove(this.eclipseCoronaGroup),this.eclipseCoronaGroup=null),this._eclipseCoreGeo?.dispose(),this._eclipseGoldRingGeo?.dispose(),this._eclipseCrimsonFlareGeo?.dispose(),this._eclipseCoreMat?.dispose(),this._eclipseGoldRingMat?.dispose(),this._eclipseCrimsonFlareMat?.dispose(),this._eclipseCoreGeo=null,this._eclipseGoldRingGeo=null,this._eclipseCrimsonFlareGeo=null,this._eclipseCoreMat=null,this._eclipseGoldRingMat=null,this._eclipseCrimsonFlareMat=null,this.mesh&&(this.mesh.parent&&this.mesh.parent.remove(this.mesh),this.mesh=null),this._geometry&&(this._geometry.dispose(),this._geometry=null),this._material&&(this._material.dispose(),this._material=null))}};D(le,"CelestialSkyAndAuroraDome3D");let pe=le;export{Ae as CELESTIAL_V18_SKY_PRESETS_12,pe as CelestialSkyAndAuroraDome3D,Re as buildCelestialSkyVaultBufferGeometry,ce as computeHorizonHazeHeightForAtmosphere,pe as default};
