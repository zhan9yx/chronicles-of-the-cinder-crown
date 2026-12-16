var ne=Object.defineProperty;var M=(d,o)=>ne(d,"name",{value:o,configurable:!0});import{q as y,V as B,l as ue,p as ce,M as A,g as N,y as U,d as ee,z as c,B as I,k as E,F as j}from"./vendor-three-PJ4sYtYa.js";import{r as Q,e as q,V as he,c as me}from"./SeasonsAndDynamicWeather3D-CrzAM9FD.js";import{G as Y}from"./VoxelMesherAndShaders-C0itodq7.js";function pe(d=64e-5,o=768,s=.12,l=0){const e=c.clamp(Number(o)||768,192,2048),h=c.clamp(Number(d)||64e-5,18e-5,.012),t=c.clamp(Number(s)||0,0,1),i=c.clamp(Number(l)||0,-.08,.4),n=h*e,a=c.clamp(n/.4915,.55,2.65),m=c.clamp((e-256)/768,0,1.15),f=c.lerp(.145,.195,Math.min(1,m)),p=Math.pow(a,.42);return c.clamp(f*p+t*.038+i*.11,.115,.34)}M(pe,"computeHorizonHazeHeightForAtmosphere");const de=Object.freeze({clear_radiant_breeze:Object.freeze({weatherId:"clear_radiant_breeze",zenithHex:"#235a9e",midSkyHex:"#568ec4",horizonHex:"#739cc4",sunGlowHex:"#ffd29a",mieTintHex:"#ffe4bc",cloudCover:.08,hostileGloomMix:0,eclipseStrength:0,manaAuroraTide:0,hexagramRuneStrength:0,sakuraWarmth:0,sunshowerRainbow:0}),spring_blossom_petal_gust:Object.freeze({weatherId:"spring_blossom_petal_gust",zenithHex:"#2a5fa3",midSkyHex:"#6698c9",horizonHex:"#82a7cd",sunGlowHex:"#ffd6be",mieTintHex:"#ffe1ea",cloudCover:.14,hostileGloomMix:0,eclipseStrength:0,manaAuroraTide:.18,hexagramRuneStrength:.1,sakuraWarmth:.92,sunshowerRainbow:0}),summer_sunshower_rainbow_mist:Object.freeze({weatherId:"summer_sunshower_rainbow_mist",zenithHex:"#2262a8",midSkyHex:"#5a97ca",horizonHex:"#78a6ce",sunGlowHex:"#ffe0a3",mieTintHex:"#fff0c8",cloudCover:.32,hostileGloomMix:0,eclipseStrength:0,manaAuroraTide:.14,hexagramRuneStrength:.06,sakuraWarmth:.12,sunshowerRainbow:1}),monsoon_downpour_storm:Object.freeze({weatherId:"monsoon_downpour_storm",zenithHex:"#25394f",midSkyHex:"#3e5873",horizonHex:"#516f8c",sunGlowHex:"#9fb4c7",mieTintHex:"#8ea6bd",cloudCover:.82,hostileGloomMix:.28,eclipseStrength:0,manaAuroraTide:0,hexagramRuneStrength:0,sakuraWarmth:0,sunshowerRainbow:0}),thunder_tempest_lightning:Object.freeze({weatherId:"thunder_tempest_lightning",zenithHex:"#182436",midSkyHex:"#283a52",horizonHex:"#364a63",sunGlowHex:"#8ba4c4",mieTintHex:"#7d95b5",cloudCover:.94,hostileGloomMix:.46,eclipseStrength:0,manaAuroraTide:0,hexagramRuneStrength:0,sakuraWarmth:0,sunshowerRainbow:0}),autumn_amber_leaf_gale:Object.freeze({weatherId:"autumn_amber_leaf_gale",zenithHex:"#245491",midSkyHex:"#5b89b8",horizonHex:"#7a9ec2",sunGlowHex:"#ffc47d",mieTintHex:"#ffdba8",cloudCover:.16,hostileGloomMix:0,eclipseStrength:0,manaAuroraTide:0,hexagramRuneStrength:0,sakuraWarmth:.26,sunshowerRainbow:0}),dense_valley_spirit_fog:Object.freeze({weatherId:"dense_valley_spirit_fog",zenithHex:"#365d82",midSkyHex:"#5d84a6",horizonHex:"#789ec0",sunGlowHex:"#ffe3b5",mieTintHex:"#e6f4f1",cloudCover:.38,hostileGloomMix:0,eclipseStrength:0,manaAuroraTide:.22,hexagramRuneStrength:.14,sakuraWarmth:0,sunshowerRainbow:.16}),winter_snowfall_flurry:Object.freeze({weatherId:"winter_snowfall_flurry",zenithHex:"#3c5b7c",midSkyHex:"#597999",horizonHex:"#6f90af",sunGlowHex:"#dce9f7",mieTintHex:"#e5effa",cloudCover:.4,hostileGloomMix:.06,eclipseStrength:0,manaAuroraTide:0,hexagramRuneStrength:0,sakuraWarmth:0,sunshowerRainbow:0}),howling_alpine_blizzard:Object.freeze({weatherId:"howling_alpine_blizzard",zenithHex:"#314963",midSkyHex:"#476382",horizonHex:"#5c7c9e",sunGlowHex:"#c8daed",mieTintHex:"#d0e0f0",cloudCover:.88,hostileGloomMix:.24,eclipseStrength:0,manaAuroraTide:0,hexagramRuneStrength:0,sakuraWarmth:0,sunshowerRainbow:0}),volcanic_cinder_ashfall:Object.freeze({weatherId:"volcanic_cinder_ashfall",zenithHex:"#261412",midSkyHex:"#3d1d17",horizonHex:"#4a1c14",sunGlowHex:"#e06d3b",mieTintHex:"#c95a2e",cloudCover:.76,hostileGloomMix:.72,eclipseStrength:.22,manaAuroraTide:0,hexagramRuneStrength:0,sakuraWarmth:0,sunshowerRainbow:0}),isekai_mana_aurora_spore_tide:Object.freeze({weatherId:"isekai_mana_aurora_spore_tide",zenithHex:"#0d2b4c",midSkyHex:"#1b5876",horizonHex:"#2f6e86",sunGlowHex:"#ffe59e",mieTintHex:"#8ef5e2",cloudCover:.12,hostileGloomMix:0,eclipseStrength:0,manaAuroraTide:1,hexagramRuneStrength:.94,sakuraWarmth:0,sunshowerRainbow:0}),eclipse_crimson_miasma:Object.freeze({weatherId:"eclipse_crimson_miasma",zenithHex:"#220916",midSkyHex:"#4f1728",horizonHex:"#4c1828",sunGlowHex:"#d9543e",mieTintHex:"#b8333a",cloudCover:.8,hostileGloomMix:.86,eclipseStrength:1,manaAuroraTide:0,hexagramRuneStrength:.36,sakuraWarmth:0,sunshowerRainbow:0})});function W(d,o,s,l,e,h,t){const i=[[o,s,t,e,s,t,e,h,t,o,h,t],[e,s,l,o,s,l,o,h,l,e,h,l],[o,h,t,e,h,t,e,h,l,o,h,l],[o,s,l,e,s,l,e,s,t,o,s,t],[e,s,t,e,s,l,e,h,l,e,h,t],[o,s,l,o,s,t,o,h,t,o,h,l]];for(let n=0;n<i.length;n++){const a=i[n];d.push(a[0],a[1],a[2],a[3],a[4],a[5],a[6],a[7],a[8],a[0],a[1],a[2],a[6],a[7],a[8],a[9],a[10],a[11])}}M(W,"pushSkyMicroVoxelBox");function re(d,o,s,l,e,h,t,i){const n=l-o,a=e-s,m=Math.max(1e-5,Math.hypot(n,a)),f=-a/m*h,p=n/m*h,u=o-f,v=s-p,r=l-f,x=e-p,S=l+f,w=e+p,C=o+f,g=s+p;d.push(u,v,i,r,x,i,S,w,i,u,v,i,S,w,i,C,g,i,r,x,t,u,v,t,C,g,t,r,x,t,C,g,t,S,w,t),d.push(u,v,t,r,x,t,r,x,i,u,v,t,r,x,i,u,v,i,r,x,t,S,w,t,S,w,i,r,x,t,S,w,i,r,x,i,S,w,t,C,g,t,C,g,i,S,w,t,C,g,i,S,w,i,C,g,t,u,v,t,u,v,i,C,g,t,u,v,i,C,g,i)}M(re,"pushSkyVoxelOrientedBarXY");function fe(){const d=[];for(let h=-7;h<=7;h++){const t=h*.098;let i=99,n=-99;for(let a=-7;a<=7;a++){const m=a*.098;Math.hypot(t,m)<=.72&&(a<i&&(i=a),a>n&&(n=a))}if(i<=n){const a=(i-.5)*.098-.0025,m=(n+.5)*.098+.0025,f=(h-.5)*.098-.0025,p=(h+.5)*.098+.0025,u=.028+(1-Math.abs(h)/8)*.024;W(d,f,a,-u,p,m,u)}}const e=new I;return e.setAttribute("position",new j(d,3)),e.computeVertexNormals(),e.computeBoundingSphere(),e}M(fe,"buildMicroVoxelSolidSolarCoreDiscGeometry");function oe(d=6,o=.19,s=1.18,l=!0){const e=[];for(let i=-d;i<=d;i++){const n=i*o;let a=99,m=-99;for(let f=-d;f<=d;f++){const p=f*o;Math.hypot(n,p)<=s&&(f<a&&(a=f),f>m&&(m=f))}if(a<=m){const f=(a-.5)*o-.002,p=(m+.5)*o+.002,u=(i-.5)*o-.002,v=(i+.5)*o+.002;W(e,u,f,-.018,v,p,.018)}}if(l){const i=s+o*.72,n=o*.65;W(e,-i,-n,-.012,i,n,.012),W(e,-n,-i,-.012,n,i,.012)}const t=new I;return t.setAttribute("position",new j(e,3)),t.computeVertexNormals(),t.computeBoundingSphere(),t}M(oe,"buildMicroVoxelSteppedSolarCoronaDiscGeometry");function ve(){const d=[];for(let e=-5;e<=5;e++){const h=e*.125;let t=99,i=-99;for(let n=-5;n<=5;n++){const a=n*.125;Math.hypot(h,a)<=.68&&(n<t&&(t=n),n>i&&(i=n))}if(t<=i){const n=(t-.5)*.125,a=(i+.5)*.125,m=(e-.5)*.125,f=(e+.5)*.125,p=.032+(1-Math.abs(e)/6)*.028;W(d,m,n,-p,f,a,p)}}const l=new I;return l.setAttribute("position",new j(d,3)),l.computeVertexNormals(),l.computeBoundingSphere(),l}M(ve,"buildMicroVoxelEclipseObsidianCoreGeometry");function ge(){const d=[];for(let e=0;e<24;e++){const h=e/24*Math.PI*2,t=(e+1)/24*Math.PI*2,i=e%2===0?.038:-.018;if(re(d,Math.cos(h)*(.8+i),Math.sin(h)*(.8+i),Math.cos(t)*(.8+i),Math.sin(t)*(.8+i),.068,-.022,.022),e%2===0){const n=(h+t)*.5,a=Math.cos(n)*(.8+.14),m=Math.sin(n)*(.8+.14);W(d,a-.048,m-.048,-.026,a+.048,m+.048,.026)}}const l=new I;return l.setAttribute("position",new j(d,3)),l.computeVertexNormals(),l.computeBoundingSphere(),l}M(ge,"buildMicroVoxelEclipseGoldCoronaRingGeometry");function Se(){const d=[];for(let l=0;l<12;l++){const e=l/12*Math.PI*2,h=l%3===0,t=h?5:3,i=h?.82:.46;for(let n=0;n<t;n++){const a=n/t,m=(n+1)/t,f=.86+a*i,p=.86+m*i,u=(h?.088:.056)*(1-a*.68);re(d,Math.cos(e)*f,Math.sin(e)*f,Math.cos(e)*p,Math.sin(e)*p,u,-.018,.018)}}const s=new I;return s.setAttribute("position",new j(d,3)),s.computeVertexNormals(),s.computeBoundingSphere(),s}M(Se,"buildMicroVoxelEclipseCrimsonFlareCrownGeometry");function Ce(d=1,o=24){const s=Math.max(8,o|0),l=s+1,h=l*l*6,t=s*s*2*6,i=new Float32Array(h*3),n=new Float32Array(h*3),a=new Float32Array(h*2),m=h>65535?new Uint32Array(t*3):new Uint16Array(t*3),f=[{n:[0,0,1],u:[1,0,0],v:[0,1,0]},{n:[0,0,-1],u:[-1,0,0],v:[0,1,0]},{n:[1,0,0],u:[0,0,-1],v:[0,1,0]},{n:[-1,0,0],u:[0,0,1],v:[0,1,0]},{n:[0,1,0],u:[1,0,0],v:[0,0,-1]},{n:[0,-1,0],u:[1,0,0],v:[0,0,1]}],p=Math.max(.1,Number(d)||1);let u=0,v=0;for(let x=0;x<6;x++){const S=f[x],w=u;for(let C=0;C<=s;C++){const g=C/s,H=Math.tan((g*2-1)*(Math.PI*.25));for(let b=0;b<=s;b++){const _=b/s,G=Math.tan((_*2-1)*(Math.PI*.25)),k=S.n[0]+G*S.u[0]+H*S.v[0],T=S.n[1]+G*S.u[1]+H*S.v[1],V=S.n[2]+G*S.u[2]+H*S.v[2],P=1/Math.max(1e-8,Math.hypot(k,T,V)),z=k*P,R=T*P,O=V*P;i[u*3]=z*p,i[u*3+1]=R*p,i[u*3+2]=O*p,n[u*3]=z,n[u*3+1]=R,n[u*3+2]=O,a[u*2]=_,a[u*2+1]=g,u++}}for(let C=0;C<s;C++){const g=w+C*l,H=w+(C+1)*l;for(let b=0;b<s;b++){const _=g+b,G=_+1,k=H+b,T=k+1;m[v++]=_,m[v++]=G,m[v++]=T,m[v++]=_,m[v++]=T,m[v++]=k}}}const r=new I;return r.setAttribute("position",new E(i,3)),r.setAttribute("normal",new E(n,3)),r.setAttribute("uv",new E(a,2)),r.setIndex(new E(m,1)),r.computeBoundingSphere(),r}M(Ce,"buildCelestialSkyVaultBufferGeometry");const ie=new B(0,0,1),K=class K{constructor(o={}){this.scene=o.scene||null,this._explicitWeatherId=o.weatherId?Q(o.weatherId):null,this.uniforms={uTime:{value:0},uZenithColor:{value:new y("#245a9e")},uMidSkyColor:{value:new y("#588ec2")},uHorizonColor:{value:new y("#739bc2")},uSunDir:{value:new B(.55,.62,.52).normalize()},uSunGlowColor:{value:new y("#ffd096")},uMieTintColor:{value:new y("#ffe2b8")},uAuroraEmerald:{value:new y("#28f09c")},uAuroraCyan:{value:new y("#38e8df")},uAuroraViolet:{value:new y("#9556f0")},uAuroraStarGold:{value:new y("#f6cd61")},uDaylightFactor:{value:.95},uTwilightStrength:{value:.16},uAuroraStrength:{value:0},uStarStrength:{value:0},uCloudCover:{value:.12},uLightningFlash:{value:0},uLightningCloudPulse:{value:0},uFogDensity:{value:64e-5},uRenderDistanceMeters:{value:768},uHorizonHazeHeight:{value:.185},uMieGlowStrength:{value:1},uMieAnisotropy:{value:.78},uHostileGloomMix:{value:0},uHostileCloudTint:{value:new y("#4a1c14")},uCirrusStrength:{value:.36},uCrepuscularStrength:{value:.42},uMilkyWayStrength:{value:1},uOzoneTwilightDepth:{value:.28},uEclipseStrength:{value:0},uManaAuroraTide:{value:0},uHexagramRuneStrength:{value:0},uSakuraWarmth:{value:0},uSunshowerRainbowStrength:{value:0}},this._fallbackMieColor=new y("#ffe2b8"),this._fallbackHostileTint=new y("#4a1c14"),this._eclipseTintColor=new y("#5a1428"),this._tmpSunNorm=new B(.55,.62,.52).normalize(),this._trueSolarDir=new B(.55,.62,.52).normalize(),this._isLunarOverrideActive=!1,this._activeWeatherId=this._explicitWeatherId||"clear_radiant_breeze",this._lastOpticalAntiSolarState=q(this._trueSolarDir,{weatherId:this._activeWeatherId}),this._geometry=Ce(1,24),this._material=new ue({uniforms:this.uniforms,side:ce,depthWrite:!1,depthTest:!0,fog:!1,transparent:!1,toneMapped:!0,vertexShader:`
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
      `}),this.mesh=new A(this._geometry,this._material),this.mesh.name="atmosphere_celestial_sky_aurora_dome",this.mesh.frustumCulled=!1,this.mesh.castShadow=!1,this.mesh.receiveShadow=!1,this.mesh.renderOrder=-1e3,this.mesh.raycast=()=>{},this.mesh.scale.setScalar(2440),this._initMicroVoxelEclipseCoronaAssembly(),this.scene&&this.scene.add(this.mesh)}_initMicroVoxelEclipseCoronaAssembly(){this._solarCoreGeo=fe(),this._solarInnerHaloGeo=oe(5,.185,.96,!1),this._solarOuterCoronaGeo=oe(6,.215,1.32,!0),this._solarHotNucleusMat=new N({color:16777215,transparent:!0,opacity:.98,depthWrite:!1,depthTest:!0,fog:!1,toneMapped:!1}),this._solarCoreMat=new N({color:16775132,transparent:!0,opacity:.96,depthWrite:!1,depthTest:!0,fog:!1,toneMapped:!1}),this._solarInnerHaloMat=new N({color:16769172,transparent:!0,opacity:.36,depthWrite:!1,depthTest:!0,blending:U,fog:!1,toneMapped:!1}),this._solarOuterCoronaMat=new N({color:16760418,transparent:!0,opacity:.17,depthWrite:!1,depthTest:!0,blending:U,fog:!1,toneMapped:!1}),this.solarDiscGroup=new ee,this.solarDiscGroup.name="celestial_micro_voxel_solid_solar_disc",this.solarDiscGroup.visible=!0,this._solarOuterCoronaMesh=new A(this._solarOuterCoronaGeo,this._solarOuterCoronaMat),this._solarInnerHaloMesh=new A(this._solarInnerHaloGeo,this._solarInnerHaloMat),this._solarSolidCoreMesh=new A(this._solarCoreGeo,this._solarCoreMat),this._solarHotNucleusMesh=new A(this._solarCoreGeo,this._solarHotNucleusMat),this._solarHotNucleusMesh.scale.setScalar(.6);for(const o of[this._solarOuterCoronaMesh,this._solarInnerHaloMesh,this._solarSolidCoreMesh,this._solarHotNucleusMesh])o.frustumCulled=!1,o.castShadow=!1,o.receiveShadow=!1,o.renderOrder=-999,o.raycast=()=>{};this._solarOuterCoronaMesh.position.z=-.026,this._solarInnerHaloMesh.position.z=-.014,this._solarSolidCoreMesh.position.z=0,this._solarHotNucleusMesh.position.z=.012,this.solarDiscGroup.add(this._solarOuterCoronaMesh,this._solarInnerHaloMesh,this._solarSolidCoreMesh,this._solarHotNucleusMesh),this.solarDiscGroup.scale.setScalar(.045),this.mesh.add(this.solarDiscGroup),this._eclipseCoreGeo=ve(),this._eclipseGoldRingGeo=ge(),this._eclipseCrimsonFlareGeo=Se(),this._eclipseCoreMat=new N({color:590344,transparent:!0,opacity:0,depthWrite:!1,depthTest:!0,fog:!1,toneMapped:!1}),this._eclipseGoldRingMat=new N({color:16038210,transparent:!0,opacity:0,depthWrite:!1,depthTest:!0,blending:U,fog:!1,toneMapped:!1}),this._eclipseCrimsonFlareMat=new N({color:15087942,transparent:!0,opacity:0,depthWrite:!1,depthTest:!0,blending:U,fog:!1,toneMapped:!1}),this.eclipseCoronaGroup=new ee,this.eclipseCoronaGroup.name="celestial_micro_voxel_eclipse_corona_ring",this.eclipseCoronaGroup.visible=!1,this._eclipseCoreMesh=new A(this._eclipseCoreGeo,this._eclipseCoreMat),this._eclipseGoldRingMesh=new A(this._eclipseGoldRingGeo,this._eclipseGoldRingMat),this._eclipseCrimsonFlareMesh=new A(this._eclipseCrimsonFlareGeo,this._eclipseCrimsonFlareMat);for(const o of[this._eclipseCoreMesh,this._eclipseGoldRingMesh,this._eclipseCrimsonFlareMesh])o.frustumCulled=!1,o.castShadow=!1,o.receiveShadow=!1,o.renderOrder=-998,o.raycast=()=>{};this._eclipseGoldRingMesh.position.z=-.01,this._eclipseCrimsonFlareMesh.position.z=-.02,this.eclipseCoronaGroup.add(this._eclipseCrimsonFlareMesh,this._eclipseGoldRingMesh,this._eclipseCoreMesh),this.eclipseCoronaGroup.scale.setScalar(.052),this.mesh.add(this.eclipseCoronaGroup)}setWeatherState(o){return o?(this._explicitWeatherId=Q(o),this._activeWeatherId=this._explicitWeatherId,this._activeWeatherId):(this._explicitWeatherId=null,this._activeWeatherId)}attachToScene(o){o&&this.mesh&&this.mesh.parent!==o&&(o.add(this.mesh),this.scene=o)}getSunDirection(o=new B){return o.copy(this.uniforms.uSunDir.value).normalize()}setSunDirection(o,s={}){return o&&Number.isFinite(Number(o.x))&&Number.isFinite(Number(o.y))&&Number.isFinite(Number(o.z))&&o.x*o.x+o.y*o.y+o.z*o.z>1e-8&&(this.uniforms.uSunDir.value.set(o.x,o.y,o.z).normalize(),s.keepLunarOverride||(this._isLunarOverrideActive=!1,this._trueSolarDir.copy(this.uniforms.uSunDir.value))),this.uniforms.uSunDir.value}getTrueSolarDirection(o=new B){return this._isLunarOverrideActive?o.copy(this._trueSolarDir).normalize():o.copy(this.uniforms.uSunDir.value).normalize()}getOpticalAntiSolarState(o={}){const s=o.trueSolarDir||o.sunDir||this.getTrueSolarDirection(this._tmpSunNorm);return q(s,{weatherId:o.weatherId||this._activeWeatherId,isNight:o.isNight??this._isLunarOverrideActive,daylightFactor:o.daylightFactor??this.uniforms.uDaylightFactor.value,...o})}update(o,s,l,e={}){if(!this.mesh)return;const h=s?.x??0,t=s?.y??6,i=s?.z??0,n=Number(e.subterraneanFloor)||0;if(n>=1||Math.abs(h)>1600||Math.abs(i)>1600||t<-25){this.mesh.visible=!1,this.uniforms.uSunshowerRainbowStrength.value=0,this._lastOpticalAntiSolarState=q(this._trueSolarDir,{weatherId:e.v18WeatherId||e.weatherId||this._activeWeatherId,subterraneanFloor:Math.max(1,n||1),isSubterranean:!0}),this.solarDiscGroup&&(this.solarDiscGroup.visible=!1),this.eclipseCoronaGroup&&(this.eclipseCoronaGroup.visible=!1);return}this.mesh.visible=!0,l?.position?this.mesh.position.copy(l.position):this.mesh.position.set(h,t,i);const a=typeof l?.far=="number"&&l.far>80?l.far:2800,m=c.clamp(a*.935,260,4200);this.mesh.scale.setScalar(m);const f=e.v18WeatherId||e.weatherId||this._explicitWeatherId||null,p=f?Q(f):null,u=p?de[p]:null,v=p?he[p]:null;p&&(this._activeWeatherId=p);const r=this.uniforms,x=Number(o)||0;r.uTime.value=x,e.zenithColor?.isColor?r.uZenithColor.value.copy(e.zenithColor):u&&r.uZenithColor.value.set(u.zenithHex),e.midSkyColor?.isColor?r.uMidSkyColor.value.copy(e.midSkyColor):u&&r.uMidSkyColor.value.set(u.midSkyHex),e.horizonColor?.isColor?r.uHorizonColor.value.copy(e.horizonColor):u&&r.uHorizonColor.value.set(u.horizonHex),e.sunDir?.isVector3&&e.sunDir.lengthSq()>1e-6&&r.uSunDir.value.copy(e.sunDir).normalize(),e.trueSolarDir?.isVector3&&e.trueSolarDir.lengthSq()>1e-6?(this._trueSolarDir.copy(e.trueSolarDir).normalize(),this._isLunarOverrideActive=!!e.isNight||this._trueSolarDir.y<=0):(this._isLunarOverrideActive=!!e.isNight,this._trueSolarDir.copy(r.uSunDir.value),this._isLunarOverrideActive&&this._trueSolarDir.y>0&&(this._trueSolarDir.y=-Math.abs(this._trueSolarDir.y),this._trueSolarDir.normalize())),e.sunGlowColor?.isColor?r.uSunGlowColor.value.copy(e.sunGlowColor):u&&r.uSunGlowColor.value.set(u.sunGlowHex),e.mieTintColor?.isColor?r.uMieTintColor.value.copy(e.mieTintColor):e.sunGlowColor?.isColor&&e.horizonColor?.isColor?(this._fallbackMieColor.copy(e.horizonColor).multiplyScalar(1.12).lerp(e.sunGlowColor,.62),r.uMieTintColor.value.copy(this._fallbackMieColor)):u&&r.uMieTintColor.value.set(u.mieTintHex);const S=Number(Y?.uEclipseCrimsonTint?.value??0)||0,w=Number(Y?.uManaSporeGlow?.value??0)||0,C=Number(Y?.uRainbowArcStrength?.value??0)||0,g=c.clamp(Number(e.eclipseCrimsonTint??e.eclipseStrength??u?.eclipseStrength??v?.targetEclipseCrimsonTint??S)||0,0,1),H=c.clamp(Number(e.manaSporeGlow??e.manaAuroraStrength??u?.manaAuroraTide??v?.targetManaSporeGlow??w)||0,0,1.25),b=c.clamp(Number(e.rainbowArcStrength??e.sunshowerRainbowStrength??u?.sunshowerRainbow??v?.rainbowArcBaseStrength??C)||0,0,1),_=c.clamp(Number(e.sakuraWarmth??u?.sakuraWarmth??0)||0,0,1),G=c.clamp(Number(e.hexagramRuneStrength??u?.hexagramRuneStrength??Math.max(H*.94,g*.36))||0,0,1.25),k=q(this._trueSolarDir,{weatherId:p||this._activeWeatherId,isNight:this._isLunarOverrideActive,daylightFactor:Number(e.daylightFactor??.95),isOvercastCloudy:!!e.isOvercastCloudy,postRainSunbreakTimer:Number(e.postRainSunbreakTimer??0),subterraneanFloor:n});this._lastOpticalAntiSolarState=k;const T=c.clamp(b*k.opticalVisibilityFactor,0,1);r.uEclipseStrength.value=g,r.uManaAuroraTide.value=H,r.uSunshowerRainbowStrength.value=T,r.uSakuraWarmth.value=_,r.uHexagramRuneStrength.value=G;const V=c.clamp(Number(e.hostileGloomMix??u?.hostileGloomMix??g*.85)||0,0,1);r.uHostileGloomMix.value=V,e.hostileCloudTint?.isColor?r.uHostileCloudTint.value.copy(e.hostileCloudTint):g>.35?(this._eclipseTintColor.set("#5a1428"),r.uHostileCloudTint.value.copy(this._eclipseTintColor)):e.horizonColor?.isColor&&(this._fallbackHostileTint.copy(e.horizonColor).multiplyScalar(1.15),r.uHostileCloudTint.value.copy(this._fallbackHostileTint));const P=c.clamp(Number(e.daylightFactor??.95),0,1.25),z=c.clamp(Number(e.twilightStrength??.16),0,1.25),R=c.clamp(Number(e.cloudCover??u?.cloudCover??.12),0,1),O=c.clamp(Number(e.fogDensity??64e-5),18e-5,.012),X=c.clamp(Number(e.renderDistanceMeters??768),192,2048),ae=Math.max(Number(e.lightningFlashIntensity??0)||0,Number(e.lightningFlash??0)||0),J=c.clamp(ae,0,1.75),le=c.clamp(Number(e.lightningCloudPulse??J*1.18)||0,0,2);if(r.uDaylightFactor.value=P,r.uTwilightStrength.value=z,r.uAuroraStrength.value=c.clamp(Math.max(Number(e.auroraStrength??0)||0,H*.92),0,1.5),r.uStarStrength.value=c.clamp(Number(e.starStrength??0),0,1.2),r.uCloudCover.value=R,r.uLightningFlash.value=J,r.uLightningCloudPulse.value=le,r.uFogDensity.value=O,r.uRenderDistanceMeters.value=X,r.uHorizonHazeHeight.value=typeof e.horizonHazeHeight=="number"&&Number.isFinite(e.horizonHazeHeight)?c.clamp(e.horizonHazeHeight,.11,.36):pe(O,X,R,e.horizonHazeBoost??v?.horizonHazeBoost??0),r.uMieGlowStrength.value=typeof e.mieGlowStrength=="number"&&Number.isFinite(e.mieGlowStrength)?c.clamp(e.mieGlowStrength,0,2.2):v?.mieScatteringScale??1,typeof e.mieAnisotropy=="number"&&Number.isFinite(e.mieAnisotropy)&&(r.uMieAnisotropy.value=c.clamp(e.mieAnisotropy,.35,.92)),typeof e.cirrusStrength=="number"&&Number.isFinite(e.cirrusStrength)?r.uCirrusStrength.value=c.clamp(e.cirrusStrength,0,1.2):r.uCirrusStrength.value=c.clamp(.28+z*.24+R*.22+_*.16,.15,.92),typeof e.crepuscularStrength=="number"&&Number.isFinite(e.crepuscularStrength)?r.uCrepuscularStrength.value=c.clamp(e.crepuscularStrength,0,1.2):r.uCrepuscularStrength.value=c.clamp(.32+z*.42+T*.34,.15,1.05),typeof e.milkyWayStrength=="number"&&Number.isFinite(e.milkyWayStrength)&&(r.uMilkyWayStrength.value=c.clamp(e.milkyWayStrength,0,1.6)),this.solarDiscGroup){this._tmpSunNorm.copy(this._trueSolarDir).normalize();const Z=c.smoothstep(this._tmpSunNorm.y,.004,.12),F=1-R*.84,$=1-c.smoothstep(g,.22,.82),L=this._isLunarOverrideActive?0:Z*F*$*(1-V*.65);if(L>.025){this.solarDiscGroup.visible=!0,this.solarDiscGroup.position.copy(this._tmpSunNorm).multiplyScalar(.886),this._tmpSunNorm.z<-.9999?this.solarDiscGroup.quaternion.set(0,1,0,0):this.solarDiscGroup.quaternion.setFromUnitVectors(ie,this._tmpSunNorm);const se=1+.016*Math.sin(x*1.45);this.solarDiscGroup.scale.setScalar(.044*se);const D=c.clamp(z*.85+_*.25,0,1);this._solarCoreMat.color.setRGB(1,.972-D*.14,.875-D*.34),this._solarInnerHaloMat.color.setRGB(1,.88-D*.22,.58-D*.26),this._solarOuterCoronaMat.color.setRGB(1,.74-D*.24,.38-D*.18),this._solarHotNucleusMat.opacity=c.clamp(L*.98,0,.98),this._solarCoreMat.opacity=c.clamp(L*.96,0,.96),this._solarInnerHaloMat.opacity=c.clamp(L*.36,0,.38),this._solarOuterCoronaMat.opacity=c.clamp(L*.17,0,.2)}else this.solarDiscGroup.visible=!1}if(this.eclipseCoronaGroup){this._tmpSunNorm.copy(this._trueSolarDir).normalize();const Z=c.smoothstep(this._tmpSunNorm.y,.015,.14),F=g>=.32?g*Z:0;if(F>.12){this.eclipseCoronaGroup.visible=!0,this.eclipseCoronaGroup.position.copy(this._tmpSunNorm).multiplyScalar(.88),this._tmpSunNorm.z<-.9999?this.eclipseCoronaGroup.quaternion.set(0,1,0,0):this.eclipseCoronaGroup.quaternion.setFromUnitVectors(ie,this._tmpSunNorm);const $=1+.045*Math.sin(x*2.4);this.eclipseCoronaGroup.scale.setScalar(.052*$),this._eclipseGoldRingMesh.rotation.z=x*.24,this._eclipseCrimsonFlareMesh.rotation.z=-x*.15,this._eclipseCoreMat.opacity=c.clamp(F*.96,0,.98),this._eclipseGoldRingMat.opacity=c.clamp(F*.92,0,.96),this._eclipseCrimsonFlareMat.opacity=c.clamp(F*.78,0,.88)}else this.eclipseCoronaGroup.visible=!1}}getUniformSnapshot(){const o=this.uniforms;return{activeWeatherId:this._activeWeatherId,supportedWeatherProfileCount:me.length,zenithColorHex:`#${o.uZenithColor.value.getHexString()}`,midSkyColorHex:`#${o.uMidSkyColor.value.getHexString()}`,horizonColorHex:`#${o.uHorizonColor.value.getHexString()}`,hostileGloomMix:Number(o.uHostileGloomMix.value.toFixed(4)),hostileCloudTintHex:`#${o.uHostileCloudTint.value.getHexString()}`,cloudCover:Number(o.uCloudCover.value.toFixed(4)),cirrusStrength:Number(o.uCirrusStrength.value.toFixed(4)),crepuscularStrength:Number(o.uCrepuscularStrength.value.toFixed(4)),milkyWayStrength:Number(o.uMilkyWayStrength.value.toFixed(4)),ozoneTwilightDepth:Number(o.uOzoneTwilightDepth.value.toFixed(4)),mieGlowStrength:Number(o.uMieGlowStrength.value.toFixed(4)),horizonHazeHeight:Number(o.uHorizonHazeHeight.value.toFixed(4)),eclipseStrength:Number(o.uEclipseStrength.value.toFixed(4)),eclipseCoronaVisible:!!this.eclipseCoronaGroup?.visible,manaAuroraTide:Number(o.uManaAuroraTide.value.toFixed(4)),hexagramRuneStrength:Number(o.uHexagramRuneStrength.value.toFixed(4)),sakuraWarmth:Number(o.uSakuraWarmth.value.toFixed(4)),sunshowerRainbowStrength:Number(o.uSunshowerRainbowStrength.value.toFixed(4)),solarElevationDeg:this._lastOpticalAntiSolarState?.solarElevationDeg??0,opticalRainbowVisibility:this._lastOpticalAntiSolarState?.opticalVisibilityFactor??0,antiSolarDir:this._lastOpticalAntiSolarState?.antiSolarDir??null,lightningFlash:Number(o.uLightningFlash.value.toFixed(4)),lightningCloudPulse:Number(o.uLightningCloudPulse.value.toFixed(4))}}dispose(){this.solarDiscGroup&&(this.solarDiscGroup.parent&&this.solarDiscGroup.parent.remove(this.solarDiscGroup),this.solarDiscGroup=null),this._solarCoreGeo?.dispose(),this._solarInnerHaloGeo?.dispose(),this._solarOuterCoronaGeo?.dispose(),this._solarHotNucleusMat?.dispose(),this._solarCoreMat?.dispose(),this._solarInnerHaloMat?.dispose(),this._solarOuterCoronaMat?.dispose(),this._solarCoreGeo=null,this._solarInnerHaloGeo=null,this._solarOuterCoronaGeo=null,this._solarHotNucleusMat=null,this._solarCoreMat=null,this._solarInnerHaloMat=null,this._solarOuterCoronaMat=null,this.eclipseCoronaGroup&&(this.eclipseCoronaGroup.parent&&this.eclipseCoronaGroup.parent.remove(this.eclipseCoronaGroup),this.eclipseCoronaGroup=null),this._eclipseCoreGeo?.dispose(),this._eclipseGoldRingGeo?.dispose(),this._eclipseCrimsonFlareGeo?.dispose(),this._eclipseCoreMat?.dispose(),this._eclipseGoldRingMat?.dispose(),this._eclipseCrimsonFlareMat?.dispose(),this._eclipseCoreGeo=null,this._eclipseGoldRingGeo=null,this._eclipseCrimsonFlareGeo=null,this._eclipseCoreMat=null,this._eclipseGoldRingMat=null,this._eclipseCrimsonFlareMat=null,this.mesh&&(this.mesh.parent&&this.mesh.parent.remove(this.mesh),this.mesh=null),this._geometry&&(this._geometry.dispose(),this._geometry=null),this._material&&(this._material.dispose(),this._material=null)}};M(K,"CelestialSkyAndAuroraDome3D");let te=K;export{de as CELESTIAL_V18_SKY_PRESETS_12,te as CelestialSkyAndAuroraDome3D,Ce as buildCelestialSkyVaultBufferGeometry,pe as computeHorizonHazeHeightForAtmosphere,te as default};
