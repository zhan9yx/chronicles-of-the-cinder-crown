var Ae=Object.defineProperty;var F=(z,t)=>Ae(z,"name",{value:t,configurable:!0});import"./modulepreload-polyfill-BdX5DvLD.js";import{V as B,q as M,$ as At,a0 as Ce,t as ze,W as _e,a as Ue,A as Fe,b as Te,P as oe,O as We,S as Le,Y as Pe,H as Be,D as ae,M as A,n as De,z as it,p as ke,e as ct,l as tt,d as Q,U as Pt,g as re,ag as ne,r as et,i as mt,I as Ee,X as Re,k as Ie,_ as ve,f as Ge,o as st,C as It,ah as Ve,ai as Ye,aj as Ne,N as we,x as le,B as Rt,ak as Oe,al as ge,a2 as ce,am as he,an as vt,ao as He,ap as je,aq as qe,F as Gt,ar as ye,as as xe,J as Ut,at as ue,au as Ze}from"./vendor-three-p-5J2k-e.js";import{S as Ft}from"./ShaderQuality-BBMwpVUK.js";import{f as me,a as Xe}from"./FixtureWaterMaterial-Dt6nLXcv.js";import{c as $e,W as Ke}from"./WaterShaderFactory-CfrlKCqI.js";const L=24,X=16,$=24,rt=-12,K=-7,nt=-12,E=-.18,O=22,Bt=nt+O,Qe=128,ot=-11,Ct=11,at=-1.5,Tt=10,ht=Ct-ot,ut=Tt-at,Y=0,zt=1,Wt=2,dt=3,Et=4,pt=5,Yt=6,Nt=7,G=8,Ot=9,Me=10,fe={[zt]:[9147542,8358027,9805472,7765890],[Wt]:[5792617,5200480,6450804,4673879],[dt]:[7243117,6519395,8032372,6058589],[Et]:[7182675,6458697,7906396,5997636],[pt]:[14864292,14337690,15259568,13811089],[Yt]:[10922391,10001804,11645856,9278340],[Nt]:[3886426,3359824,4478820,2964551],[G]:[12104355,11314838,12762288,10656909],[Ot]:[12881754,12091982,13539942,11368260],[Me]:[7227179,6438436,7950386,5846816]},de=[[11,9,10],[12,9,10]],yt={gx:16,gy:9,gz:8},ft=new B(rt+yt.gx+.5,K+yt.gy+.02,nt+yt.gz+.5),_t=[{x:4.8,z:2.8,r:.72,yMin:-4.2,yMax:2.85},{x:-3.8,z:3.2,r:.65,yMin:-4.2,yMax:1.95}],Dt={baseline:{title:"对照：当前仓库方案",body:"直接调用仓库真实 WaterShaderFactory（MEDIUM）与 FixtureWaterMaterial（pool/cascade）。无深度缓冲折射、无真实倒影、无水下焦散与水下过渡、无交互流体物理，便于直观对比。"},a:{title:"方案 A：光学连续水体 + 2.5D 涟漪场",body:"非 MSAA 深度缓冲重建真实水深，Beer-Lambert 指数吸收 + 防渗色折射 + 半分辨率平面倒影 + 双层投影焦散 + 岸线泡沫；CPU 128x128 浅水波纹场驱动实时涟漪与精准浮力，并支持无缝潜入水下与 Snell 窗口。"},b:{title:"方案 B：阶梯体素容积水 + 细胞自动机",body:"24x16x24 质量守恒 3D 体素流体网格（垂直下落 + 四邻域扩散）与隐藏内部面的动态重网格。支持全场景筑坝拆坝、倒一桶水、开合闸门、淹没熄灭篝火，以及浮箱随体素水位抬升。"},c:{title:"方案 C：混合世界水体（推荐）",body:"宏观潟湖采用方案 A 全部光学与 2.5D 涟漪浮力；上中层泉池与水渠采用方案 B 真 3D 体素细胞自动机，溢出流量实时驱动瀑布与湖面波纹，并联动石面浸湿蒸发与结冰/沸腾相变。"}},pe={orbit:"拖拽旋转视角，滚轮缩放，可自由潜入水面以下；按住 Shift 点击湖面直接拨水",ripple:"点击或拖拽湖面激起实时扩散涟漪与泡沫（右键拖拽仍可旋转视角）",drop:"点击湖面任意位置抛入新的木箱、浮桶、灯笼或沉石（右键拖拽可旋转）",dam:"点击上中层水渠或地面放置/拆除橙褐色筑坝石块，堵住或改道水流",pour:"点击任意体素格点倒入大量水体（倒在右侧篝火旁可熄灭火焰并冒出蒸汽）"},bt={noon:{sunDir:new B(.56,.72,.42).normalize(),sunColor:new M(16774628),sunIntensity:2.35,hemiSky:new M(9357554),hemiGround:new M(5984836),hemiIntensity:1.05,skyZenith:new M(2584499),skyHorizon:new M(12181490),skyGround:new M(4942458),sunGlow:new M(16774095),fogColor:new M(12115184),fogDensity:.0085,uwFogColor:new M(809843),uwFogBase:.048,shallowScatter:new M(2802872),deepScatter:new M(405327),stars:0,exposure:1.08},dusk:{sunDir:new B(.78,.24,-.58).normalize(),sunColor:new M(16757872),sunIntensity:2.15,hemiSky:new M(15112312),hemiGround:new M(3879226),hemiIntensity:.85,skyZenith:new M(2372700),skyHorizon:new M(15900525),skyGround:new M(3812403),sunGlow:new M(16763776),fogColor:new M(14259826),fogDensity:.011,uwFogColor:new M(1065298),uwFogBase:.056,shallowScatter:new M(2988948),deepScatter:new M(533306),stars:.25,exposure:1.05},night:{sunDir:new B(-.48,.68,-.55).normalize(),sunColor:new M(10405119),sunIntensity:.82,hemiSky:new M(3427960),hemiGround:new M(1383977),hemiIntensity:.62,skyZenith:new M(330520),skyHorizon:new M(1584717),skyGround:new M(660256),sunGlow:new M(14478335),fogColor:new M(1254976),fogDensity:.012,uwFogColor:new M(335920),uwFogBase:.052,shallowScatter:new M(1272442),deepScatter:new M(201764),stars:1,exposure:1.15}},kt={overview:{pos:new B(17.8,13.8,22.8),target:new B(0,-.3,.2),cutaway:null},reflection:{pos:new B(7.2,1.35,8.9),target:new B(-.9,1.35,-3.8),cutaway:null},waterfall:{pos:new B(5.6,3.6,5.4),target:new B(.5,1.8,-2.5),cutaway:null},underwater:{pos:new B(.4,-4.4,8.9),target:new B(.4,.1,1.8),cutaway:null},dam:{pos:new B(5.8,11.2,4.8),target:new B(.9,2.8,-4.8),cutaway:null},cutaway:{pos:new B(0,.25,22.2),target:new B(0,-2,2.4),cutaway:!0}};function N(z,t,e){let s=z*374761393+t*668265263+e*2147483647|0;return s=s^s>>13|0,s=Math.imul(s,1274126177),((s^s>>16)>>>0)/4294967295}F(N,"hash3");function D(z,t,e){return z<t?t:z>e?e:z}F(D,"clamp");function gt(z,t,e){return z+(t-z)*e}F(gt,"lerp");function T(z,t,e){return z+e*L+t*L*$}F(T,"vIndex");function xt(z,t,e){return z>=0&&z<L&&t>=0&&t<X&&e>=0&&e<$}F(xt,"inGrid");function Je(z){return z>=1e5?`${Math.round(z/1e3)}k`:z>=1e4?`${(z/1e3).toFixed(1)}k`:z>=1e3?`${(z/1e3).toFixed(1)}k`:String(z)}F(Je,"formatTris");function Vt(z){if(!z||"focusGroup"in HTMLElement.prototype)return;const t=F(()=>Array.from(z.querySelectorAll("button:not([hidden])")),"getItems");F(()=>{const s=t(),o=Math.max(0,s.findIndex(a=>a.getAttribute("aria-pressed")==="true"));s.forEach((a,i)=>{a.tabIndex=i===o?0:-1})},"syncInitial")(),z.addEventListener("focusin",s=>{const o=t();o.includes(s.target)&&o.forEach(a=>{a.tabIndex=a===s.target?0:-1})}),z.addEventListener("keydown",s=>{const o=t(),a=o.indexOf(document.activeElement);if(a<0)return;const i=z.getAttribute("aria-orientation")==="vertical",c=getComputedStyle(z).direction==="rtl";let l=-1;s.key==="Home"?l=0:s.key==="End"?l=o.length-1:i&&s.key==="ArrowDown"?l=(a+1)%o.length:i&&s.key==="ArrowUp"?l=(a-1+o.length)%o.length:!i&&s.key==="ArrowRight"?l=(a+(c?-1:1)+o.length)%o.length:!i&&s.key==="ArrowLeft"&&(l=(a+(c?1:-1)+o.length)%o.length),l>=0&&(s.preventDefault(),o[l].focus())})}F(Vt,"installToolbarFocusFallback");const $t=class $t{constructor(){this.n=Qe;const t=this.n*this.n;this.prev=new Float32Array(t),this.curr=new Float32Array(t),this.next=new Float32Array(t),this.foam=new Float32Array(t),this.solid=new Uint8Array(t),this.texData=new Uint8Array(t*4),this.texture=new ye(this.texData,this.n,this.n,xe),this.texture.minFilter=vt,this.texture.magFilter=vt,this.texture.wrapS=ue,this.texture.wrapT=ue,this.texture.needsUpdate=!0,this._accum=0}bakeSolidMask(t){const e=this.n;for(let s=0;s<e;s+=1){const o=at+(s+.5)/e*ut;for(let a=0;a<e;a+=1){const i=ot+(a+.5)/e*ht;let c=0;const l=Math.floor(i-rt),r=Math.floor(o-nt);if(l<1||l>=L-1||r<11||r>=O)c=1;else if(t.getTopY(l,r)>=E-.05)c=1;else for(let h=0;h<_t.length;h+=1){const n=_t[h];if(Math.hypot(i-n.x,o-n.z)<n.r+.08){c=1;break}}this.solid[a+s*e]=c}}}clear(){this.prev.fill(0),this.curr.fill(0),this.next.fill(0),this.foam.fill(0),this.uploadTexture()}disturb(t,e,s=.22,o=.55,a=0){const i=this.n,c=(t-ot)/ht,l=(e-at)/ut;if(c<0||c>1||l<0||l>1)return;const r=c*i,h=l*i,n=Math.max(1,Math.ceil(o/ht*i)),m=Math.max(1,Math.ceil(o/ut*i)),f=Math.max(1,Math.floor(r-n)),u=Math.min(i-2,Math.ceil(r+n)),v=Math.max(1,Math.floor(h-m)),w=Math.min(i-2,Math.ceil(h+m));for(let p=v;p<=w;p+=1){const S=(p-h)/m;for(let y=f;y<=u;y+=1){const _=(y-r)/n,k=_*_+S*S;if(k>=1)continue;const g=y+p*i;if(this.solid[g])continue;const U=Math.cos(Math.sqrt(k)*Math.PI*.5),W=U*U;this.curr[g]=D(this.curr[g]+s*W,-.55,.55),a>0&&(this.foam[g]=D(this.foam[g]+a*W,0,1))}}}step(t,e=0){const s=.016666666666666666;this._accum=Math.min(this._accum+t,.08);const o=gt(.985,.72,e),a=.21*(1-e*.92),i=this.n;for(;this._accum>=s;){this._accum-=s;const{prev:c,curr:l,next:r,foam:h,solid:n}=this;for(let m=1;m<i-1;m+=1){const f=m*i;for(let u=1;u<i-1;u+=1){const v=f+u;if(n[v]){r[v]=0,h[v]*=.85;continue}const w=l[v],p=n[v-1]?w*.85:l[v-1],S=n[v+1]?w*.85:l[v+1],y=n[v-i]?w*.85:l[v-i],_=n[v+i]?w*.85:l[v+i],k=p+S+y+_-4*w;let g=(2*w-c[v]+a*k)*o;r[v]=D(g,-.55,.55),h[v]*=.976}}this.prev=l,this.curr=r,this.next=c}this.uploadTexture()}uploadTexture(){const t=this.n,{curr:e,foam:s,texData:o}=this;for(let a=0;a<t;a+=1){const i=a>0?a-1:a,c=a<t-1?a+1:a,l=a*t;for(let r=0;r<t;r+=1){const h=r>0?r-1:r,n=r<t-1?r+1:r,m=l+r,f=e[m],u=(e[l+n]-e[l+h])*2.4,v=(e[c*t+r]-e[i*t+r])*2.4,w=m*4;o[w]=D(Math.round((.5+f*1.8)*255),0,255),o[w+1]=D(Math.round((.5+u)*255),0,255),o[w+2]=D(Math.round((.5+v)*255),0,255),o[w+3]=D(Math.round(s[m]*255),0,255)}}this.texture.needsUpdate=!0}sample(t,e){const s=this.n,o=(t-ot)/ht*(s-1),a=(e-at)/ut*(s-1);if(o<0||o>=s-1||a<0||a>=s-1)return{h:0,dhdx:0,dhdz:0};const i=o|0,c=a|0,l=o-i,r=a-c,h=i+c*s,n=this.curr[h],m=this.curr[h+1],f=this.curr[h+s],u=this.curr[h+s+1],v=n+(m-n)*l,w=f+(u-f)*l,p=v+(w-v)*r,S=((m-n)*(1-r)+(u-f)*r)*(s/ht),y=((f-n)*(1-l)+(u-m)*l)*(s/ut);return{h:p,dhdx:S,dhdz:y}}dispose(){this.texture.dispose()}};F($t,"RippleField2D");let Ht=$t;const ts=[{dir:[0,1,0],corners:[{pos:[0,1,1],ao:[[-1,1,0],[0,1,1],[-1,1,1]]},{pos:[1,1,1],ao:[[1,1,0],[0,1,1],[1,1,1]]},{pos:[1,1,0],ao:[[1,1,0],[0,1,-1],[1,1,-1]]},{pos:[0,1,0],ao:[[-1,1,0],[0,1,-1],[-1,1,-1]]}]},{dir:[0,-1,0],corners:[{pos:[0,0,0],ao:[[-1,-1,0],[0,-1,-1],[-1,-1,-1]]},{pos:[1,0,0],ao:[[1,-1,0],[0,-1,-1],[1,-1,-1]]},{pos:[1,0,1],ao:[[1,-1,0],[0,-1,1],[1,-1,1]]},{pos:[0,0,1],ao:[[-1,-1,0],[0,-1,1],[-1,-1,1]]}]},{dir:[1,0,0],corners:[{pos:[1,0,1],ao:[[1,-1,0],[1,0,1],[1,-1,1]]},{pos:[1,0,0],ao:[[1,-1,0],[1,0,-1],[1,-1,-1]]},{pos:[1,1,0],ao:[[1,1,0],[1,0,-1],[1,1,-1]]},{pos:[1,1,1],ao:[[1,1,0],[1,0,1],[1,1,1]]}]},{dir:[-1,0,0],corners:[{pos:[0,0,0],ao:[[-1,-1,0],[-1,0,-1],[-1,-1,-1]]},{pos:[0,0,1],ao:[[-1,-1,0],[-1,0,1],[-1,-1,1]]},{pos:[0,1,1],ao:[[-1,1,0],[-1,0,1],[-1,1,1]]},{pos:[0,1,0],ao:[[-1,1,0],[-1,0,-1],[-1,1,-1]]}]},{dir:[0,0,1],corners:[{pos:[0,0,1],ao:[[-1,0,1],[0,-1,1],[-1,-1,1]]},{pos:[1,0,1],ao:[[1,0,1],[0,-1,1],[1,-1,1]]},{pos:[1,1,1],ao:[[1,0,1],[0,1,1],[1,1,1]]},{pos:[0,1,1],ao:[[-1,0,1],[0,1,1],[-1,1,1]]}]},{dir:[0,0,-1],corners:[{pos:[1,0,0],ao:[[1,0,-1],[0,-1,-1],[1,-1,-1]]},{pos:[0,0,0],ao:[[-1,0,-1],[0,-1,-1],[-1,-1,-1]]},{pos:[0,1,0],ao:[[-1,0,-1],[0,1,-1],[-1,1,-1]]},{pos:[1,1,0],ao:[[1,0,-1],[0,1,-1],[1,1,-1]]}]}],es=[.46,.66,.84,1],Kt=class Kt{constructor(){this.voxels=new Uint8Array(L*X*$),this.gateClosed=!1,this.buildInitialLayout()}get(t,e,s){return xt(t,e,s)?this.voxels[T(t,e,s)]:Y}set(t,e,s,o){xt(t,e,s)&&(this.voxels[T(t,e,s)]=o)}isSolid(t,e,s){return this.get(t,e,s)!==Y}fillBox(t,e,s,o,a,i,c){for(let l=s;l<=o;l+=1)for(let r=a;r<=i;r+=1)for(let h=t;h<=e;h+=1)this.set(h,l,r,c)}fillCol(t,e,s,o,a=zt,i=Wt){for(let c=0;c<=s&&c<X;c+=1)c===s?this.set(t,c,e,o):c>=s-1?this.set(t,c,e,a):this.set(t,c,e,i)}getTopY(t,e){const s=D(t,0,L-1),o=D(e,0,$-1);for(let a=X-1;a>=0;a-=1)if(this.voxels[T(s,a,o)]!==Y)return K+a+1;return K+.15}getFloorYAtWorld(t,e){const s=Math.floor(t-rt),o=Math.floor(e-nt);return this.getTopY(s,o)}buildInitialLayout(){this.voxels.fill(Y),this.gateClosed=!1;for(let t=0;t<$;t+=1)for(let e=0;e<L;e+=1)if(t<11){let s=11;(e<=5||e>=18)&&(s=12+(t<4?2:t<7?1:0)),e<=3&&t<=3&&(s=14),e>=20&&t<=3&&(s=13),t>=7&&e<=7&&(s=10),t>=7&&e>=18&&(s=10-Math.max(0,t-8)),t>=9&&e<=5&&(s=8),t>=9&&e>=19&&(s=8);const o=s>=12?N(e,s,t)>.25?Et:dt:N(e,s,t)>.4?dt:Et;this.fillCol(e,t,s,o)}else if(t<O){let s=2,o=Yt;e<=1?(s=t<16?8:7,o=t<14?Et:pt):e<=3&&t<=19?(s=6,o=pt):e<=5&&t<=18?(s=5,o=pt):e===6&&t<=17&&(s=4,o=pt),e>=22?(s=t<16?8:7,o=t<15?dt:zt):e>=20&&t<=18?(s=6,o=zt):e>=17&&t<=16?(s=5,o=N(e,5,t)>.45?pt:dt):e>=16&&t<=17&&(s=4,o=Yt);const a=(e-13)/5.2,i=(t-19)/3.4,c=a*a+i*i;e>=7&&e<=19&&t>=15&&c<1.15?(s=c<.58?-1:0,o=Nt):e>=6&&e<=19&&t>=18&&(s=Math.min(s,1),o=Nt),s>=0&&this.fillCol(e,t,s,o,o===pt?pt:Wt)}else{const s=t===O;let o=6;e<=3||e>=20?o=7:e>=8&&e<=15&&t===O+1&&(o=6),this.fillCol(e,t,o,e>=4&&e<=19?zt:dt)}this.fillBox(8,15,0,10,1,6,Wt),this.fillBox(8,15,11,15,1,6,Y),this.fillBox(8,15,11,12,1,1,G),this.fillBox(8,8,11,12,1,6,G),this.fillBox(15,15,11,12,1,6,G),this.fillBox(8,15,11,11,6,6,G),this.fillBox(8,10,12,12,6,6,G),this.fillBox(13,15,12,12,6,6,G),this.fillBox(9,14,10,10,2,5,G),this.fillBox(11,12,11,12,6,6,Y),this.fillBox(11,12,10,10,6,6,G),this.fillBox(10,13,13,13,1,1,G),this.fillBox(11,12,14,14,1,1,G),this.fillBox(11,12,12,12,2,2,Y),this.fillBox(7,7,13,15,2,6,Y),this.fillBox(16,16,13,15,2,6,Y),this.fillBox(8,18,0,8,7,10,Wt),this.fillBox(8,18,9,15,7,10,Y),this.fillBox(9,14,8,8,7,9,G),this.fillBox(8,8,9,10,7,10,G),this.fillBox(9,14,9,10,10,10,G),this.fillBox(11,12,9,10,10,10,Y),this.fillBox(11,12,8,8,10,10,G),this.fillBox(15,15,9,10,7,10,G),this.set(15,10,8,Y),this.fillBox(16,17,8,8,7,9,G),this.set(18,9,7,dt),this.set(18,9,8,dt),this.set(2,8,14,G),this.set(2,8,15,G),this.set(3,7,14,G),this.set(3,7,15,G),this.set(4,6,14,G),this.set(4,6,15,G),this.set(5,5,14,G),this.set(5,5,15,G),this.fillBox(9,14,3,7,11,11,Y)}setGateClosed(t){this.gateClosed=!!t;for(let e=0;e<de.length;e+=1){const[s,o,a]=de[e];this.set(s,o,a,this.gateClosed?Me:Y)}}buildGeometry(t){const e=[],s=[],o=[],a=[],i=new M,c=t?O:0,l=t?$-1:O-1;for(let h=0;h<X;h+=1)for(let n=c;n<=l;n+=1)for(let m=0;m<L;m+=1){const f=this.voxels[T(m,h,n)];if(f===Y)continue;const u=fe[f]||fe[zt],v=N(m,h,n);i.setHex(u[Math.floor(v*u.length)%u.length]);for(let w=0;w<6;w+=1){const p=ts[w],S=m+p.dir[0],y=h+p.dir[1],_=n+p.dir[2];if(!(!t&&_===O||t&&_===O-1)&&xt(S,y,_)&&this.voxels[T(S,y,_)]!==Y||y<0)continue;const g=e.length/3,U=[];for(let W=0;W<4;W+=1){const q=p.corners[W];e.push(rt+m+q.pos[0],K+h+q.pos[1],nt+n+q.pos[2]),s.push(p.dir[0],p.dir[1],p.dir[2]);const[H,V,Z]=q.ao,d=this.isSolid(m+H[0],h+H[1],n+H[2])?1:0,x=this.isSolid(m+V[0],h+V[1],n+V[2])?1:0,R=this.isSolid(m+Z[0],h+Z[1],n+Z[2])?1:0,P=d&&x?0:3-(d+x+R),b=es[P];U.push(b);const C=p.dir[1]>0?1.03:p.dir[1]<0?.72:p.dir[0]!==0?.9:.95;o.push(i.r*b*C,i.g*b*C,i.b*b*C)}U[0]+U[2]>U[1]+U[3]?a.push(g,g+1,g+2,g,g+2,g+3):a.push(g+1,g+2,g+3,g+1,g+3,g)}}const r=new Rt;return r.setAttribute("position",new Gt(e,3)),r.setAttribute("normal",new Gt(s,3)),r.setAttribute("color",new Gt(o,3)),r.setIndex(a),r.computeBoundingSphere(),r}};F(Kt,"VoxelTerrain");let jt=Kt;const Qt=class Qt{constructor(t){this.terrain=t;const e=L*X*$;this.mass=new Float32Array(e),this.delta=new Float32Array(e),this.flow=new Float32Array(e),this.wetVal=new Float32Array(L*$),this.wetMaxY=new Float32Array(L*$).fill(K-2),this.wetBytes=new Uint8Array(L*$*4),this.wetTexture=new ye(this.wetBytes,L,$,xe),this.wetTexture.minFilter=vt,this.wetTexture.magFilter=vt,this.wetTexture.needsUpdate=!0,this.spillByX=new Float32Array(L),this.smoothSpill=new Float32Array(L),this.totalSpill=0;const s=16e3;this.posArr=new Float32Array(s*4*3),this.normArr=new Float32Array(s*4*3),this.metaArr=new Float32Array(s*4*4),this.idxArr=new Uint32Array(s*6),this.geometry=new Rt,this.posAttr=new st(this.posArr,3),this.normAttr=new st(this.normArr,3),this.metaAttr=new st(this.metaArr,4),this.posAttr.setUsage(Ut),this.normAttr.setUsage(Ut),this.metaAttr.setUsage(Ut),this.geometry.setAttribute("position",this.posAttr),this.geometry.setAttribute("normal",this.normAttr),this.geometry.setAttribute("aWaterMeta",this.metaAttr),this.geometry.setIndex(new st(this.idxArr,1)),this.geometry.setDrawRange(0,0),this.maxQuads=s,this._accum=0}clearAll(){this.mass.fill(0),this.delta.fill(0),this.flow.fill(0),this.spillByX.fill(0),this.smoothSpill.fill(0),this.totalSpill=0}drainUpper(){for(let t=7;t<X;t+=1)for(let e=0;e<11;e+=1)for(let s=0;s<L;s+=1)this.mass[T(s,t,e)]=0}seedUpperPools(){for(let t=2;t<=5;t+=1)for(let e=9;e<=14;e+=1){const s=T(e,11,t);this.terrain.voxels[s]||(this.mass[s]=.72)}for(let t=7;t<=9;t+=1)for(let e=9;e<=14;e+=1){const s=T(e,9,t);this.terrain.voxels[s]||(this.mass[s]=.58)}for(let t=2;t<=10;t+=1)for(let e=8;e<=15;e+=1){const s=e+t*L;this.wetVal[s]=.85,this.wetMaxY[s]=t<=6?5.2:3.1}}fillLagoonVoxel(){for(let t=0;t<=6;t+=1)for(let e=11;e<O;e+=1)for(let s=1;s<L-1;s+=1){const o=T(s,t,e);this.terrain.voxels[o]||(this.mass[o]=t===6?.82:1)}}clearLagoonVoxel(){for(let t=0;t<=6;t+=1)for(let e=11;e<$;e+=1)for(let s=0;s<L;s+=1)this.mass[T(s,t,e)]=0}pourAt(t,e,s,o=4.2){const a=[[0,0,0,.45],[1,0,0,.14],[-1,0,0,.14],[0,0,1,.14],[0,0,-1,.13],[0,1,0,.25]];for(let i=0;i<a.length;i+=1){const[c,l,r,h]=a[i],n=t+c,m=e+l,f=s+r;if(!xt(n,m,f)||f>=O)continue;const u=T(n,m,f);this.terrain.voxels[u]===Y&&(this.mass[u]=Math.min(1,this.mass[u]+o*h))}}isSolidBarrier(t,e,s){return t<0||t>=L||s<0||s>=O||e<0?!0:e>=X?!1:this.terrain.voxels[T(t,e,s)]!==Y}step(t,e,s=0,o=!0){if(s>.85){this.totalSpill*=.85;for(let n=0;n<L;n+=1)this.smoothSpill[n]*=.85;return}const a=1/45;this._accum=Math.min(this._accum+t,.09);const{mass:i,delta:c,flow:l}=this,r=e?7:0;for(;this._accum>=a;){if(this._accum-=a,c.fill(0),this.spillByX.fill(0),o){const n=.095*(1-s);for(let m=11;m<=12;m+=1){const f=T(m,11,2);this.terrain.voxels[f]===Y&&(i[f]=Math.min(1,i[f]+n))}}for(let n=r;n<X;n+=1)for(let m=0;m<O;m+=1)for(let f=0;f<L;f+=1){const u=T(f,n,m);if(this.terrain.voxels[u]!==Y){i[u]=0,l[u]=0;continue}let v=i[u];if(l[u]*=.82,v<.001)continue;if(e&&n===7&&m>=11){const g=v*.52;c[u]-=g,this.spillByX[f]+=g,l[u]=Math.min(1,l[u]+g*4);continue}let w=0;if(n>0&&!this.isSolidBarrier(f,n-1,m)){const g=T(f,n-1,m),U=e&&n===7&&m>=11?1:Math.max(0,1-i[g]);if(U>5e-4){const W=Math.min(v,U,.78);c[u]-=W,e&&n===7?this.spillByX[f]+=W:(c[g]+=W,l[g]=Math.min(1,l[g]+W*2.4)),v-=W,w+=W}}if(v<.002){l[u]=Math.min(1,l[u]+w*2.2);continue}let p=0;const S=this.isSolidBarrier(f+1,n,m)?0:Math.max(0,v-i[T(f+1,n,m)]),y=this.isSolidBarrier(f-1,n,m)?0:Math.max(0,v-i[T(f-1,n,m)]),_=this.isSolidBarrier(f,n,m+1)?0:Math.max(0,v-i[T(f,n,m+1)]),k=this.isSolidBarrier(f,n,m-1)?0:Math.max(0,v-i[T(f,n,m-1)]);if(p=S+y+_+k,p>.004){const g=Math.min(v*.62,p*.24),U=g/p;S>0&&(c[T(f+1,n,m)]+=S*U),y>0&&(c[T(f-1,n,m)]+=y*U),_>0&&(c[T(f,n,m+1)]+=_*U),k>0&&(c[T(f,n,m-1)]+=k*U),c[u]-=g,w+=g}l[u]=Math.min(1,l[u]+w*3.1)}for(let n=0;n<i.length;n+=1)if(this.terrain.voxels[n]!==Y)i[n]=0;else{let m=i[n]+c[n];m<4e-4?m=0:m>1&&(m=1),i[n]=m}if(!e)for(let n=12;n<O;n+=1)for(let m=2;m<L-2;m+=1){const f=T(m,7,n);i[f]>.35&&(i[f]*=.96)}}let h=0;for(let n=0;n<L;n+=1)this.smoothSpill[n]=gt(this.smoothSpill[n],this.spillByX[n],.14),h+=this.smoothSpill[n];this.totalSpill=gt(this.totalSpill,h,.12),this._updateWetness(t)}_updateWetness(t){const{wetVal:e,wetMaxY:s,wetBytes:o,mass:a}=this,i=t*.055;for(let l=0;l<e.length;l+=1)e[l]=Math.max(0,e[l]-i);const c=F((l,r,h)=>{if(l<0||l>=L||r<0||r>=$)return;const n=l+r*L;e[n]=Math.min(1,e[n]+t*2.8),h>s[n]&&(s[n]=h)},"touch");for(let l=7;l<X;l+=1){const r=K+l+.95;for(let h=0;h<O;h+=1)for(let n=0;n<L;n+=1)a[T(n,l,h)]>.05&&(c(n,h,r),c(n+1,h,r-.15),c(n-1,h,r-.15),c(n,h+1,r-.15),c(n,h-1,r-.15))}for(let l=0;l<e.length;l+=1){const r=l*4;o[r]=D(Math.round(e[l]*255),0,255),o[r+1]=D(Math.round((s[l]-K)/X*255),0,255),o[r+2]=0,o[r+3]=255,e[l]<=.01&&(s[l]=K-2)}this.wetTexture.needsUpdate=!0}sampleWaterSurfaceY(t,e){const s=D(Math.floor(t-rt),0,L-1),o=D(Math.floor(e-nt),0,O-1);for(let a=X-1;a>=0;a-=1){const i=this.mass[T(s,a,o)];if(i>.04)return K+a+D(i,.08,1)}return K-5}getFireWaterContact(){const{gx:t,gy:e,gz:s}=yt;let o=this.mass[T(t,e,s)];return o=Math.max(o,this.mass[T(t-1,e,s)]*.7),o=Math.max(o,this.mass[T(t,e,s-1)]*.7),o=Math.max(o,this.mass[T(t,e,s+1)]*.7),o=Math.max(o,this.mass[T(t,e+1,s)]*.9),o}rebuildMesh(t,e){const{mass:s,flow:o,posArr:a,normArr:i,metaArr:c,idxArr:l,maxQuads:r}=this,h=t?7:0;let n=0;const m=F((u,v,w,p,S,y,_,k,g,U,W,q,H,V,Z,d,x,R,P)=>{if(n>=r)return;const b=n*4,C=b*3;a[C]=u,a[C+1]=v,a[C+2]=w,a[C+3]=p,a[C+4]=S,a[C+5]=y,a[C+6]=_,a[C+7]=k,a[C+8]=g,a[C+9]=U,a[C+10]=W,a[C+11]=q,i[C]=H,i[C+1]=V,i[C+2]=Z,i[C+3]=H,i[C+4]=V,i[C+5]=Z,i[C+6]=H,i[C+7]=V,i[C+8]=Z,i[C+9]=H,i[C+10]=V,i[C+11]=Z;const I=b*4;for(let J=0;J<4;J+=1)c[I+J*4]=d,c[I+J*4+1]=x,c[I+J*4+2]=R,c[I+J*4+3]=P;const j=n*6;l[j]=b,l[j+1]=b+1,l[j+2]=b+2,l[j+3]=b,l[j+4]=b+2,l[j+5]=b+3,n+=1},"pushQuad"),f=F((u,v,w)=>u<0||u>=L||v<0||v>=X||w<0||w>=O?0:s[T(u,v,w)],"getCellMass");for(let u=h;u<X;u+=1){const v=K+u;for(let w=0;w<O;w+=1){const p=nt+w,S=p+1;for(let y=0;y<L;y+=1){const _=T(y,u,w),k=s[_];if(k<.018)continue;const g=rt+y,U=g+1,W=f(y,u+1,w),q=u>0&&!this.terrain.isSolid(y,u-1,w)&&f(y,u-1,w)<.92,H=W>.018||q?1:D(k,.09,1),V=v+H,Z=o[_];let d=.4+H;for(let I=1;I<=6&&u+I<X&&s[T(y,u+I,w)]>.08;I+=1)d+=1;let x=0;for(let I=1;I<=6&&u-I>=0&&s[T(y,u-I,w)]>.2;I+=1)x+=.65;const R=d+x*.55,P=q?1:0,b=D(Z*.85+P*.35+(W>.1&&!q?.2:0),0,1);W<=.018&&!this.terrain.isSolid(y,u+1,w)&&m(g,V,S,U,V,S,U,V,p,g,V,p,0,1,0,R,Z,1,b);const C=F((I,j,J,Mt,Lt,lt)=>{const St=e&&w+j===O;if(!St&&this.isSolidBarrier(y+I,u,w+j))return;const ee=St?0:f(y+I,u,w+j),Se=St?0:f(y+I,u+1,w+j),be=!St&&u>0&&!this.terrain.isSolid(y+I,u-1,w+j)&&f(y+I,u-1,w+j)<.92,se=ee<.018?v:v+(Se>.018||be?1:D(ee,.09,1));if(se>=V-.005)return;const ie=Math.max(v,se);m(J,ie,Mt,Lt,ie,lt,Lt,V,lt,J,V,Mt,I,0,j,R,St?Z*.2:Math.max(Z,P),0,St?.04:b)},"checkSide");C(1,0,U,S,U,p),C(-1,0,g,p,g,S),C(0,1,g,S,U,S),C(0,-1,U,p,g,p)}}}this.posAttr.needsUpdate=!0,this.normAttr.needsUpdate=!0,this.metaAttr.needsUpdate=!0,this.geometry.index.needsUpdate=!0,this.geometry.setDrawRange(0,n*6),this.geometry.computeBoundingSphere()}dispose(){this.geometry.dispose(),this.wetTexture.dispose()}};F(Qt,"VoxelFluidSim");let qt=Qt;const ss=`
varying vec3 vDir;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vDir = normalize(position);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,is=`
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uGround;
uniform vec3 uSunDir;
uniform vec3 uSunGlow;
uniform float uStars;
varying vec3 vDir;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec3 d = normalize(vDir);
  float h = clamp(d.y, 0.0, 1.0);
  vec3 col = mix(uHorizon, uZenith, pow(h, 0.52));
  if (d.y < 0.0) {
    col = mix(uHorizon, uGround, pow(clamp(-d.y, 0.0, 1.0), 0.65));
  }

  // Soft stylized cloud bands
  if (d.y > 0.03) {
    vec2 cuv = d.xz / (d.y + 0.18) * 1.4;
    float c1 = sin(cuv.x * 1.7 + sin(cuv.y * 1.3)) * 0.5 + 0.5;
    float c2 = sin(cuv.y * 2.3 - cos(cuv.x * 1.9)) * 0.5 + 0.5;
    float cloud = smoothstep(0.66, 0.90, c1 * 0.55 + c2 * 0.45) * smoothstep(0.03, 0.25, d.y) * (1.0 - smoothstep(0.65, 0.95, d.y));
    vec3 cloudCol = mix(vec3(0.96, 0.97, 0.99), uSunGlow, 0.22);
    col = mix(col, cloudCol, cloud * (0.42 - uStars * 0.32));
  }

  // Sun / moon disc & halo
  float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
  col += uSunGlow * pow(sunDot, 12.0) * 0.32;
  col += uSunGlow * pow(sunDot, 220.0) * 1.35;

  // Crisp stars at dusk/night
  if (uStars > 0.01 && d.y > 0.08) {
    vec2 suv = floor(d.xz / (d.y + 0.2) * 95.0);
    float st = hash21(suv);
    if (st > 0.994) {
      col += vec3(0.85, 0.92, 1.0) * uStars * smoothstep(0.08, 0.35, d.y) * 0.9;
    }
  }

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,os=`
uniform float uTime;
uniform float uLagoonY;
uniform float uWaveAmp;
uniform float uFreezeAmt;
uniform float uBoilAmt;
uniform sampler2D uRippleMap;
uniform vec4 uRippleBounds; // minX, minZ, invW, invD
uniform mat4 uReflectVP;

varying vec3 vWPos;
varying vec2 vRipUv;
varying vec4 vReflClip;
varying vec4 vClipPos;
varying float vWaveCrest;

void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vec2 ruv = (wp.xz - uRippleBounds.xy) * uRippleBounds.zw;
  vRipUv = ruv;

  float live = 1.0 - uFreezeAmt;
  float amp = uWaveAmp * live;

  // Dual gentle swells matching CPU buoyancy sampler
  float w1 = sin(wp.x * 0.72 + wp.z * 0.41 - uTime * 1.85);
  float w2 = cos(wp.x * -0.53 + wp.z * 0.88 - uTime * 1.42);
  float w3 = sin(wp.x * 1.65 - wp.z * 1.25 + uTime * 2.75);
  float swell = (w1 * 0.055 + w2 * 0.042 + w3 * 0.014) * amp;

  float ripH = (texture2D(uRippleMap, clamp(ruv, 0.0, 1.0)).r - 0.5) * 0.52 * live;
  wp.y += swell + ripH;

  vWPos = wp.xyz;
  vWaveCrest = clamp((w1 * 0.5 + w2 * 0.5) * 0.5 + 0.5, 0.0, 1.0);
  vReflClip = uReflectVP * vec4(wp.x, uLagoonY, wp.z, 1.0);
  vClipPos = projectionMatrix * viewMatrix * wp;
  gl_Position = vClipPos;
}
`,as=`
uniform float uTime;
uniform float uNear;
uniform float uFar;
uniform float uClarity;
uniform float uWaveAmp;
uniform float uFreezeAmt;
uniform float uBoilAmt;
uniform float uHasReflect;
uniform vec2 uResolution;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyHorizon;
uniform vec3 uSkyZenith;
uniform vec3 uShallowScatter;
uniform vec3 uDeepScatter;
uniform vec3 uUwFogColor;
uniform sampler2D uSceneColor;
uniform sampler2D uSceneDepth;
uniform sampler2D uReflectMap;
uniform sampler2D uRippleMap;

varying vec3 vWPos;
varying vec2 vRipUv;
varying vec4 vReflClip;
varying vec4 vClipPos;
varying float vWaveCrest;

float linearizeDepth(float d) {
  return (uNear * uFar) / max(0.0001, uFar - d * (uFar - uNear));
}

vec2 hash22(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453);
}

// Returns vec2(minDist, edgeDist) for Voronoi cracks and cellular foam
vec2 voronoi(vec2 x) {
  vec2 n = floor(x);
  vec2 f = fract(x);
  float md = 8.0;
  float md2 = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = hash22(n + g);
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < md) {
        md2 = md;
        md = d;
      } else if (d < md2) {
        md2 = d;
      }
    }
  }
  return vec2(sqrt(md), sqrt(md2) - sqrt(md));
}

float foamNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453);
  float b = fract(sin(dot(i + vec2(1.0, 0.0), vec2(127.1, 311.7))) * 43758.5453);
  float c = fract(sin(dot(i + vec2(0.0, 1.0), vec2(127.1, 311.7))) * 43758.5453);
  float d = fract(sin(dot(i + vec2(1.0, 1.0), vec2(127.1, 311.7))) * 43758.5453);
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

void main() {
  vec2 screenUV = gl_FragCoord.xy / max(uResolution, vec2(1.0));
  vec3 V = normalize(cameraPosition - vWPos);
  vec3 L = normalize(uSunDir);

  float live = 1.0 - uFreezeAmt;
  float amp = uWaveAmp * live;
  vec4 rip = texture2D(uRippleMap, clamp(vRipUv, 0.0, 1.0));

  // Analytical multi-octave capillary & swell normal + 2.5D ripple slope
  vec2 p = vWPos.xz;
  float t = uTime;
  float gx = cos(p.x * 0.72 + p.y * 0.41 - t * 1.85) * 0.055 * 0.72
           + sin(p.x * -0.53 + p.y * 0.88 - t * 1.42) * 0.042 * 0.53
           + cos(p.x * 2.85 + p.y * 1.92 - t * 2.9) * 0.022
           + sin(p.x * -4.2 + p.y * 3.6 + t * 3.4) * 0.015;
  float gz = cos(p.x * 0.72 + p.y * 0.41 - t * 1.85) * 0.055 * 0.41
           - sin(p.x * -0.53 + p.y * 0.88 - t * 1.42) * 0.042 * 0.88
           + cos(p.x * 2.85 + p.y * 1.92 - t * 2.9) * 0.018
           - sin(p.x * -4.2 + p.y * 3.6 + t * 3.4) * 0.014;

  // Boiling rapid agitation
  if (uBoilAmt > 0.01) {
    float bx = sin(p.x * 9.5 + t * 9.0) * cos(p.y * 8.2 - t * 7.5);
    float bz = cos(p.x * 8.8 - t * 8.4) * sin(p.y * 9.7 + t * 8.1);
    gx += bx * 0.14 * uBoilAmt;
    gz += bz * 0.14 * uBoilAmt;
  }

  gx = gx * (0.45 + 0.95 * amp) + (rip.g - 0.5) * 1.45 * live;
  gz = gz * (0.45 + 0.95 * amp) + (rip.b - 0.5) * 1.45 * live;
  vec3 N = normalize(vec3(-gx, 1.0, -gz));

  // Underwater underside view: Snell's window!
  if (!gl_FrontFacing) {
    vec3 Nb = normalize(vec3(gx * 0.9, -1.0, gz * 0.9));
    float cosT = max(dot(Nb, V), 0.0);
    // Critical angle ~48.6 deg -> cos(48.6) ~ 0.661
    float snell = smoothstep(0.56, 0.74, cosT);
    vec2 skyUv = clamp(screenUV + Nb.xz * 0.065, 0.002, 0.998);
    vec3 aboveCol = texture2D(uSceneColor, skyUv).rgb;
    vec3 skyFallback = mix(uSkyHorizon, uSkyZenith, clamp(cosT * 1.1, 0.0, 1.0));
    vec3 windowCol = mix(aboveCol, skyFallback + uSunColor * 0.45, 0.35);
    // Bright refracted sun disc inside Snell window
    vec3 refrRay = normalize(vec3(V.x * 1.25, max(0.2, -V.y), V.z * 1.25) - Nb * 0.35);
    float sGlint = pow(max(dot(refrRay, L), 0.0), 42.0);
    windowCol += uSunColor * sGlint * 1.15;
    // Chromatic bright rim along Snell circle edge
    float rim = smoothstep(0.52, 0.66, cosT) * (1.0 - smoothstep(0.66, 0.78, cosT));
    windowCol += vec3(0.45, 0.92, 1.0) * rim * 0.65;
    // Outside Snell window: total internal reflection of deep lagoon teal
    vec3 tirCol = mix(uDeepScatter * 1.25, uShallowScatter * 0.72, 0.35 + 0.35 * sin(p.x * 1.4 + t * 2.0) * cos(p.y * 1.3 - t * 1.6));
    tirCol += vec3(0.08, 0.32, 0.42) * pow(1.0 - cosT, 2.0);
    vec3 outCol = mix(tirCol, windowCol, snell);
    // Frosted underside if frozen
    if (uFreezeAmt > 0.01) {
      vec2 vor = voronoi(p * 1.15);
      float crack = 1.0 - smoothstep(0.0, 0.06, vor.y);
      outCol = mix(outCol, vec3(0.76, 0.93, 1.0) * (0.75 + 0.35 * crack), uFreezeAmt * 0.68);
    }
    gl_FragColor = vec4(outCol, 0.96);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }

  // Reconstruct linear scene depth for Beer-Lambert & bleed-free refraction
  float rawSceneD = texture2D(uSceneDepth, screenUV).r;
  float sceneLin = linearizeDepth(rawSceneD);
  float fragLin = linearizeDepth(gl_FragCoord.z);
  float rawDist = max(0.0, sceneLin - fragLin);

  vec2 refrOffset = vec2(N.x, N.z) * 0.036 * smoothstep(0.0, 0.8, rawDist) * (0.2 + 0.8 * live);
  vec2 refrUV = clamp(screenUV + refrOffset, 0.002, 0.998);
  float refrSceneLin = linearizeDepth(texture2D(uSceneDepth, refrUV).r);
  float refrDist = refrSceneLin - fragLin;
  if (refrDist < 0.015) {
    refrUV = screenUV;
    refrDist = rawDist;
  }
  refrDist = max(0.0, refrDist);

  float vertApprox = refrDist * max(0.30, V.y);
  float optDepth = mix(vertApprox, refrDist, 0.45);

  // Beer-Lambert exponential absorption (R fastest, G mid, B slowest)
  vec3 shallowTint = mix(uShallowScatter, vec3(0.26, 0.78, 0.64), uBoilAmt * 0.55);
  vec3 deepTint = mix(uDeepScatter, vec3(0.11, 0.34, 0.36), uBoilAmt * 0.45);
  float absorbScale = mix(1.75, 0.52, uClarity);
  vec3 sigma = vec3(0.48, 0.19, 0.11) * absorbScale;
  vec3 transmittance = exp(-sigma * optDepth);
  vec3 bgCol = texture2D(uSceneColor, refrUV).rgb;
  vec3 bodyScatter = mix(shallowTint, deepTint, 1.0 - exp(-optDepth * 0.36));
  vec3 refracted = mix(bodyScatter, bgCol * vec3(0.92, 0.99, 1.02), transmittance);

  // Subtle subsurface turquoise glow through wave crests
  float sss = pow(clamp(dot(V, -L + N * 0.45), 0.0, 1.0), 3.0) * (0.25 + 0.75 * vWaveCrest) * live;
  refracted += shallowTint * sss * 0.34;

  // Real planar mirror reflection sampled via projective matrix
  vec3 skyRefl = mix(uSkyHorizon, uSkyZenith, pow(clamp(reflect(-V, N).y, 0.0, 1.0), 0.55));
  vec3 reflCol = skyRefl;
  if (uHasReflect > 0.5 && vReflClip.w > 0.001) {
    vec2 reflUV = (vReflClip.xy / vReflClip.w) * 0.5 + 0.5;
    reflUV += vec2(N.x, N.z) * 0.042 * (0.15 + 0.85 * live);
    if (reflUV.x > 0.001 && reflUV.x < 0.999 && reflUV.y > 0.001 && reflUV.y < 0.999) {
      vec3 planar = texture2D(uReflectMap, reflUV).rgb;
      float edgeFade = smoothstep(0.0, 0.05, min(min(reflUV.x, 1.0 - reflUV.x), min(reflUV.y, 1.0 - reflUV.y)));
      reflCol = mix(skyRefl, planar, edgeFade);
    }
  }

  // Schlick Fresnel
  float F0 = mix(0.035, 0.16, uFreezeAmt);
  float ndotv = max(dot(N, V), 0.0);
  float fresnel = F0 + (1.0 - F0) * pow(1.0 - ndotv, 4.0);
  fresnel = clamp(fresnel * mix(0.92, 1.0, uFreezeAmt), 0.0, 0.88);
  // Keep very shallow edges slightly clearer
  fresnel *= mix(0.35, 1.0, smoothstep(0.0, 0.45, refrDist));

  vec3 col = mix(refracted, reflCol, fresnel);

  // Dual-lobe crisp sun specular
  vec3 H = normalize(L + V);
  float ndoth = max(dot(N, H), 0.0);
  float specTight = pow(ndoth, mix(260.0, 90.0, uFreezeAmt)) * 1.45;
  float specBroad = pow(ndoth, 36.0) * 0.16;
  col += uSunColor * (specTight + specBroad) * mix(1.0, 0.55, uFreezeAmt);

  // Shoreline & obstacle depth-based lacy foam + dynamic wake/plunge foam
  float fn1 = foamNoise(p * 2.8 + vec2(t * 0.45, -t * 0.35));
  float fn2 = foamNoise(p * 6.4 - vec2(t * 0.62, t * 0.51));
  float fn = fn1 * 0.58 + fn2 * 0.42;
  float lap = sin(refrDist * 14.0 - t * 2.9) * 0.5 + 0.5;
  float shoreBand = 1.0 - smoothstep(0.0, 0.58, refrDist);
  float lacy = smoothstep(0.32, 0.72, shoreBand * (0.48 + 0.62 * lap) + (fn - 0.5) * 0.45);
  float contactRim = (1.0 - smoothstep(0.0, 0.075, refrDist)) * (0.62 + 0.38 * fn);
  float shoreMask = max(lacy * 0.78, contactRim * 0.88) * smoothstep(0.0, 0.012, rawDist);

  float ripFoam = rip.a * (0.62 + 0.38 * fn);
  float boilFoam = uBoilAmt * smoothstep(0.58, 0.86, fn2 * foamNoise(p * 7.5 + t * 2.4)) * 0.75;
  float totalFoam = clamp(max(shoreMask, ripFoam * 0.94) + boilFoam, 0.0, 0.94);
  vec3 foamCol = mix(vec3(0.86, 0.95, 0.98), vec3(1.0), 0.55) * mix(0.45, 1.05, clamp(uSunDir.y * 1.4 + 0.35, 0.0, 1.0));
  col = mix(col, foamCol, totalFoam);

  // Scheme C Freeze phase: translucent ice sheet with procedural Voronoi cracks
  if (uFreezeAmt > 0.01) {
    vec2 vor = voronoi(p * 0.92);
    float crackMain = 1.0 - smoothstep(0.0, 0.048, vor.y);
    float crackSub = (1.0 - smoothstep(0.0, 0.032, voronoi(p * 2.35 + 4.1).y)) * 0.5;
    float frost = foamNoise(p * 3.1) * 0.55 + foamNoise(p * 8.4) * 0.25;
    vec3 iceBase = mix(vec3(0.62, 0.86, 0.95), vec3(0.88, 0.96, 1.0), frost);
    float iceCover = uFreezeAmt * (0.38 + 0.28 * frost + 0.25 * shoreMask);
    col = mix(col, iceBase, clamp(iceCover, 0.0, 0.76));
    col += vec3(0.92, 0.98, 1.0) * (crackMain + crackSub) * uFreezeAmt * 0.72;
  }

  // Soft shoreline edge alpha fade so intersection is razor-smooth
  float alpha = smoothstep(0.0, 0.06, rawDist);
  alpha = max(alpha, totalFoam * 0.9);
  alpha = max(alpha, uFreezeAmt * 0.82);

  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.98));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,rs=`
attribute vec4 aWaterMeta; // (depth, flow, isTop, foam)
varying vec3 vWPos;
varying vec3 vWNorm;
varying vec4 vMeta;

void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWPos = wp.xyz;
  vWNorm = normalize(mat3(modelMatrix) * normal);
  vMeta = aWaterMeta;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,ns=`
uniform float uTime;
uniform float uClipY;
uniform float uClipSign;
uniform float uFreezeAmt;
uniform float uBoilAmt;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyHorizon;
uniform vec3 uSkyZenith;
uniform vec3 uShallowScatter;
uniform vec3 uDeepScatter;

varying vec3 vWPos;
varying vec3 vWNorm;
varying vec4 vMeta;

void main() {
  if (uClipSign != 0.0 && (vWPos.y - uClipY) * uClipSign < 0.0) discard;

  vec3 N = normalize(vWNorm);
  vec3 V = normalize(cameraPosition - vWPos);
  vec3 L = normalize(uSunDir);
  if (!gl_FrontFacing) N = -N;

  float depth = vMeta.x;
  float fl = vMeta.y;
  float isTop = vMeta.z;
  float foamIn = vMeta.w;

  float live = 1.0 - uFreezeAmt;
  float t = uTime * live;

  // Depth-based turquoise -> indigo tint
  float dT = clamp(depth / 6.0, 0.0, 1.0);
  vec3 shallow = mix(uShallowScatter * 1.12, vec3(0.30, 0.80, 0.65), uBoilAmt * 0.5);
  vec3 deep = mix(uDeepScatter * 1.15, vec3(0.12, 0.36, 0.38), uBoilAmt * 0.45);
  vec3 col = mix(shallow, deep, pow(dT, 0.72));

  // Stylized stepped micro-voxel ripple lines on top face / downward streaks on waterfall sides
  float pattern = 0.0;
  if (isTop > 0.5) {
    vec2 cell = fract(vWPos.xz);
    float edge = smoothstep(0.93, 0.99, max(max(cell.x, 1.0 - cell.x), max(cell.y, 1.0 - cell.y))) * 0.085;
    float rip = sin(vWPos.x * 3.8 + t * 2.8) * cos(vWPos.z * 3.6 - t * 2.3) * 0.5 + 0.5;
    float rip2 = sin(vWPos.x * 7.2 - vWPos.z * 6.4 + t * 3.4) * 0.5 + 0.5;
    pattern = smoothstep(0.58, 0.92, rip * 0.6 + rip2 * 0.4) * 0.18 + edge;
  } else {
    float streak = sin(vWPos.x * 9.0 + vWPos.z * 9.0 + sin(vWPos.y * 2.2) * 1.2) * 0.5 + 0.5;
    float fallWave = sin(vWPos.y * 6.5 + t * (9.5 + fl * 6.0)) * 0.5 + 0.5;
    pattern = smoothstep(0.45, 0.88, streak * 0.6 + fallWave * 0.4) * (0.28 + 0.42 * fl);
  }

  // Fresnel sky reflection & crisp sun specular
  float fresnel = 0.06 + 0.94 * pow(1.0 - max(dot(N, V), 0.0), 3.6);
  vec3 skyCol = mix(uSkyHorizon, uSkyZenith, 0.42);
  col = mix(col, skyCol, fresnel * 0.52);

  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), 72.0) * 0.85;
  col += uSunColor * spec;
  col += vec3(0.88, 0.97, 1.0) * (pattern + foamIn * 0.36);

  // Subtle freeze frost overlay
  if (uFreezeAmt > 0.01) {
    vec2 g = abs(fract(vWPos.xz * 1.5) - 0.5);
    float crack = step(0.46, max(g.x, g.y));
    col = mix(col, vec3(0.78, 0.94, 1.0) + crack * 0.18, uFreezeAmt * 0.68);
  }

  // Directional shade for crisp 3D volume contrast
  float lit = 0.68 + 0.32 * max(dot(N, L), 0.0);
  col *= lit;

  float alpha = mix(0.68, 0.88, clamp(dT * 0.65 + foamIn * 0.3 + uFreezeAmt * 0.25, 0.0, 1.0));
  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,ls=`
uniform float uTime;
varying vec2 vUv;
varying vec3 vWPos;
varying vec3 vWNorm;

void main() {
  vUv = uv;
  vec3 p = position;
  float wave = sin(uv.y * 12.0 - uTime * 9.5 + uv.x * 6.0) * 0.06 * sin(uv.x * 3.14159);
  p.z += wave;
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vWPos = wp.xyz;
  vWNorm = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,cs=`
uniform float uTime;
uniform float uFlowAlpha;
uniform float uFreezeAmt;
uniform float uClipY;
uniform float uClipSign;
uniform vec3 uShallowScatter;
uniform vec3 uSunColor;
varying vec2 vUv;
varying vec3 vWPos;
varying vec3 vWNorm;

float wNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453);
  float b = fract(sin(dot(i + vec2(1.0, 0.0), vec2(127.1, 311.7))) * 43758.5453);
  float c = fract(sin(dot(i + vec2(0.0, 1.0), vec2(127.1, 311.7))) * 43758.5453);
  float d = fract(sin(dot(i + vec2(1.0, 1.0), vec2(127.1, 311.7))) * 43758.5453);
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

void main() {
  if (uClipSign != 0.0 && (vWPos.y - uClipY) * uClipSign < 0.0) discard;
  if (uFlowAlpha <= 0.01) discard;

  float t = uTime * (1.0 - uFreezeAmt * 0.96);
  vec2 uv1 = vec2(vUv.x * 5.2, vUv.y * 2.6 + t * 2.45);
  vec2 uv2 = vec2(vUv.x * 9.8 + 1.7, vUv.y * 4.4 + t * 3.8);
  float s1 = wNoise(uv1);
  float s2 = wNoise(uv2);
  float streak = s1 * 0.58 + s2 * 0.42;

  // Soft edges at sides, bright aerated lip at top & churning plunge at bottom
  float sideFade = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
  float topLip = smoothstep(0.76, 1.0, vUv.y) * 0.85;
  float botFoam = smoothstep(0.24, 0.0, vUv.y) * 0.95;

  vec3 waterCol = mix(uShallowScatter * 1.18, vec3(0.92, 0.98, 1.0), smoothstep(0.42, 0.78, streak + topLip * 0.45 + botFoam * 0.55));
  if (uFreezeAmt > 0.01) {
    waterCol = mix(waterCol, vec3(0.84, 0.95, 1.0), uFreezeAmt * 0.72);
  }
  waterCol += uSunColor * 0.12;

  float alpha = sideFade * (0.48 + 0.46 * streak + topLip * 0.35 + botFoam * 0.35) * uFlowAlpha;
  gl_FragColor = vec4(waterCol, clamp(alpha, 0.0, 0.92));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,hs=`
varying vec3 vWPos;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,us=`
uniform float uTime;
uniform float uClarity;
uniform float uFreezeAmt;
uniform vec3 uShallowScatter;
uniform vec3 uDeepScatter;
uniform vec3 uSunColor;
varying vec3 vWPos;
varying vec2 vUv;

void main() {
  float depth = clamp(-vWPos.y / 6.8, 0.0, 1.0);
  vec3 col = mix(uShallowScatter * 1.05, uDeepScatter * 0.92, pow(depth, 0.78));

  // Subtle animated light rays slicing down the cross-section glass
  float ray = sin(vWPos.x * 1.65 + vWPos.y * 0.75 + uTime * 1.1) * 0.5 + 0.5;
  ray = pow(ray, 3.0) * (1.0 - depth) * 0.24;
  col += uSunColor * ray;

  // Crisp glowing top waterline meniscus
  float meniscus = smoothstep(0.955, 0.995, vUv.y);
  col += vec3(0.75, 0.97, 1.0) * meniscus * 0.75;

  // Frosted ice rim near top when frozen
  if (uFreezeAmt > 0.01) {
    float iceRim = smoothstep(0.88, 0.99, vUv.y);
    col = mix(col, vec3(0.86, 0.96, 1.0), iceRim * uFreezeAmt * 0.85);
  }

  float alpha = mix(0.28, 0.58, pow(depth, 0.65)) * mix(1.25, 0.78, uClarity);
  alpha = max(alpha, meniscus * 0.85);
  gl_FragColor = vec4(col, clamp(alpha, 0.18, 0.76));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,ms=`
varying vec2 vUv;
varying vec3 vNormalV;
varying vec3 vViewDir;
void main() {
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vNormalV = normalize(normalMatrix * normal);
  vViewDir = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}
`,fs=`
uniform float uTime;
uniform float uIntensity;
uniform vec3 uColor;
varying vec2 vUv;
varying vec3 vNormalV;
varying vec3 vViewDir;

void main() {
  float edge = pow(abs(dot(vNormalV, vViewDir)), 1.65);
  float vertical = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.78, vUv.y);
  float shimmer = 0.65 + 0.35 * sin(vUv.x * 12.566 + uTime * 1.35 + vUv.y * 4.0);
  float alpha = edge * vertical * shimmer * uIntensity;
  gl_FragColor = vec4(uColor * alpha, alpha);
}
`;function ds(z){return{uTime:{value:0},uLagoonY:{value:E},uCausticsOn:{value:1},uSunDir:{value:new B(.56,.72,.42).normalize()},uSunColor:{value:new M(16774628)},uClipY:{value:E},uClipSign:{value:0},uWetMap:{value:z},uWetBounds:{value:new ve(rt,nt,1/L,1/$)},uWetYRange:{value:new At(K,1/X)},uWetEnabled:{value:1},uFreezeAmt:{value:0}}}F(ds,"createSharedSurfaceUniforms");function wt(z,t,e){return z.customProgramCacheKey=()=>"water-lab-std-v1",z.onBeforeCompile=s=>{Object.assign(s.uniforms,t),s.vertexShader=s.vertexShader.replace("#include <common>",`#include <common>
        varying vec3 vWlPos;
        varying vec3 vWlNorm;`).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
        vec4 wlWp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wlWp = instanceMatrix * wlWp;
        #endif
        wlWp = modelMatrix * wlWp;
        vWlPos = wlWp.xyz;
        vec3 wlOn = objectNormal;
        #ifdef USE_INSTANCING
          wlOn = mat3(instanceMatrix) * wlOn;
        #endif
        vWlNorm = normalize(mat3(modelMatrix) * wlOn);`),s.fragmentShader=s.fragmentShader.replace("#include <common>",`#include <common>
        uniform float uTime;
        uniform float uLagoonY;
        uniform float uCausticsOn;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform float uClipY;
        uniform float uClipSign;
        uniform sampler2D uWetMap;
        uniform vec4 uWetBounds;
        uniform vec2 uWetYRange;
        uniform float uWetEnabled;
        uniform float uFreezeAmt;
        varying vec3 vWlPos;
        varying vec3 vWlNorm;

        float wlCausticCell(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          float md = 8.0;
          float md2 = 8.0;
          for (int y = -1; y <= 1; y++) {
            for (int x = -1; x <= 1; x++) {
              vec2 g = vec2(float(x), float(y));
              vec2 o = fract(sin(vec2(dot(i + g, vec2(127.1, 311.7)), dot(i + g, vec2(269.5, 183.3)))) * 43758.5453);
              o = 0.5 + 0.42 * sin(uTime * 1.45 + 6.2831 * o);
              vec2 r = g + o - f;
              float d = dot(r, r);
              if (d < md) { md2 = md; md = d; }
              else if (d < md2) { md2 = d; }
            }
          }
          return 1.0 - smoothstep(0.0, 0.22, sqrt(md2) - sqrt(md));
        }

        float wlSampleWet() {
          if (uWetEnabled < 0.5) return 0.0;
          float shoreWet = smoothstep(0.42, -0.05, vWlPos.y - uLagoonY) * step(-7.5, vWlPos.y);
          vec2 wuv = (vWlPos.xz - uWetBounds.xy) * uWetBounds.zw;
          float dynWet = 0.0;
          if (wuv.x >= 0.0 && wuv.x <= 1.0 && wuv.y >= 0.0 && wuv.y <= 1.0) {
            vec2 ws = texture2D(uWetMap, wuv).rg;
            float maxY = uWetYRange.x + ws.g / uWetYRange.y;
            float belowMax = smoothstep(maxY + 0.35, maxY - 0.15, vWlPos.y);
            dynWet = ws.r * belowMax;
          }
          return clamp(max(shoreWet, dynWet), 0.0, 1.0);
        }`).replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
        if (uClipSign != 0.0 && (vWlPos.y - uClipY) * uClipSign < 0.0) discard;`).replace("#include <color_fragment>",`#include <color_fragment>
        float wlWetAmt = wlSampleWet();
        diffuseColor.rgb *= mix(1.0, 0.56, wlWetAmt);
        // Subtle moss-damp tint along submerged stone
        if (vWlPos.y < uLagoonY - 0.1 && uCausticsOn > 0.1) {
          float subD = clamp((uLagoonY - vWlPos.y) / 6.5, 0.0, 1.0);
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.68, 0.92, 0.96), subD * 0.42);
        }`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.18, wlSampleWet());`).replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
        if (uCausticsOn > 0.01 && vWlPos.y < uLagoonY + 0.04) {
          float sub = max(0.0, uLagoonY - vWlPos.y);
          float inLagoon = smoothstep(-1.4, -0.8, vWlPos.z) * smoothstep(10.6, 10.0, vWlPos.z)
                         * smoothstep(-11.4, -10.8, vWlPos.x) * smoothstep(11.4, 10.8, vWlPos.x);
          float mask = smoothstep(0.0, 0.14, sub) * exp(-sub * 0.18) * inLagoon;
          if (mask > 0.005) {
            vec2 proj = vWlPos.xz + uSunDir.xz * (sub / max(0.35, abs(uSunDir.y))) * 0.42;
            vec3 wn = normalize(vWlNorm);
            float upFace = pow(clamp(dot(wn, vec3(0.0, 1.0, 0.0)), 0.0, 1.0), 1.25);
            // Avoid harsh vertical stretching on upright walls by drifting vertically
            vec2 sideProj = proj + vec2(vWlPos.y * 0.55 + sin(vWlPos.y * 2.2 + uTime) * 0.18, vWlPos.y * 0.35) * (1.0 - upFace);
            float c1 = wlCausticCell(sideProj * 0.95 + vec2(uTime * 0.22, -uTime * 0.16));
            float c2 = wlCausticCell(sideProj * 1.38 - vec2(uTime * 0.18, uTime * 0.24) + 3.7);
            float caust = pow(clamp(c1 * 0.6 + c2 * 0.55, 0.0, 1.0), 1.65);
            float facing = upFace + (1.0 - upFace) * 0.18;
            float strength = uCausticsOn * mask * facing * (1.0 - uFreezeAmt * 0.65) * 1.05;
            reflectedLight.directDiffuse += mix(vec3(0.55, 0.96, 1.0), uSunColor, 0.45) * caust * strength;
          }
        }`)},z}F(wt,"patchStandardMaterial");function ps(){const z=document.createElement("canvas");z.width=64,z.height=64;const t=z.getContext("2d"),e=t.createRadialGradient(32,32,2,32,32,30);e.addColorStop(0,"rgba(255,255,255,1)"),e.addColorStop(.45,"rgba(255,255,255,0.72)"),e.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=e,t.fillRect(0,0,64,64);const s=new Ze(z);return s.needsUpdate=!0,s}F(ps,"createSoftCircleTexture");const Jt=class Jt{constructor(t,e,s=we){this.max=t,this.pos=new Float32Array(t*3),this.vel=new Float32Array(t*3),this.col=new Float32Array(t*3),this.size=new Float32Array(t),this.life=new Float32Array(t),this.maxLife=new Float32Array(t),this.gravity=new Float32Array(t),this.cursor=0;for(let i=0;i<t;i+=1)this.pos[i*3+1]=-999,this.life[i]=0;const o=new Rt;this.posAttr=new st(this.pos,3),this.colAttr=new st(this.col,3),this.sizeAttr=new st(this.size,1),this.posAttr.setUsage(Ut),this.colAttr.setUsage(Ut),this.sizeAttr.setUsage(Ut),o.setAttribute("position",this.posAttr),o.setAttribute("color",this.colAttr),o.setAttribute("aSize",this.sizeAttr);const a=new it({uniforms:{uMap:{value:e},uClipY:{value:E},uClipSign:{value:0}},vertexShader:`
        attribute float aSize;
        varying vec3 vColor;
        varying vec3 vWPos;
        void main() {
          vColor = color;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWPos = wp.xyz;
          vec4 mv = viewMatrix * wp;
          gl_PointSize = clamp(aSize * (280.0 / max(1.0, -mv.z)), 0.0, 72.0);
          gl_Position = projectionMatrix * mv;
        }
      `,fragmentShader:`
        uniform sampler2D uMap;
        uniform float uClipY;
        uniform float uClipSign;
        varying vec3 vColor;
        varying vec3 vWPos;
        void main() {
          if (uClipSign != 0.0 && (vWPos.y - uClipY) * uClipSign < 0.0) discard;
          vec4 t = texture2D(uMap, gl_PointCoord);
          if (t.a < 0.04) discard;
          gl_FragColor = vec4(vColor, t.a * 0.72);
        }
      `,transparent:!0,depthWrite:!1,vertexColors:!0,blending:s});this.points=new ge(o,a),this.points.frustumCulled=!1,this.points.renderOrder=14,this.material=a,this.geometry=o}spawn(t,e,s,o,a,i,c,l,r,h,n,m=-6){const f=this.cursor;this.cursor=(this.cursor+1)%this.max;const u=f*3;this.pos[u]=t,this.pos[u+1]=e,this.pos[u+2]=s,this.vel[u]=o,this.vel[u+1]=a,this.vel[u+2]=i,this.col[u]=c,this.col[u+1]=l,this.col[u+2]=r,this.size[f]=h,this.life[f]=n,this.maxLife[f]=n,this.gravity[f]=m}update(t){const{pos:e,vel:s,size:o,life:a,maxLife:i,gravity:c,max:l}=this;for(let r=0;r<l;r+=1){if(a[r]<=0)continue;a[r]-=t;const h=r*3;if(a[r]<=0){e[h+1]=-999,o[r]=0;continue}s[h+1]+=c[r]*t,e[h]+=s[h]*t,e[h+1]+=s[h+1]*t,e[h+2]+=s[h+2]*t;const n=a[r]/i[r];c[r]>0?o[r]*=1+t*.45:o[r]*=Math.max(.92,.99-(1-n)*.04)}this.posAttr.needsUpdate=!0,this.colAttr.needsUpdate=!0,this.sizeAttr.needsUpdate=!0}dispose(){this.geometry.dispose(),this.material.dispose()}};F(Jt,"ParticleSystem");let Zt=Jt;const te=class te{constructor(){this.host=document.getElementById("wl-canvas-host"),this.state={scheme:"c",tool:"orbit",time:"noon",phase:"liquid",view:"overview",cutaway:!1,swimmer:!0,gateClosed:!1,clarity:.78,waveAmp:.95,fireLit:!0},this.simTime=0,this.frameTick=0,this.freezeAmt=0,this.boilAmt=0,this.isUnderwater=!1,this.shaderErrors=[],this.camLerp=null,this.bodies=[],this.extraBodyCursor=0,this.pointerDown=!1,this.pointerMoved=!1,this.pointerStart=new At,this.raycaster=new Ce,this.ndc=new At,this.lagoonPlane=new ze(new B(0,1,0),-E),this.fpsAccum=0,this.fpsFrames=0,this.toastTimer=null,this.swimmerAngle=.6,this.baselineReady=!1,this.seagrassUniforms=null,this.fishList=[],this._initRenderer(),this.renderer&&(this._initScene(),this._initTerrainAndFluid(),this._initPropsAndUnderwaterWorld(),this._initWaterSystems(),this._initBaselineMaterials(),this._initPhysicsBodies(),this._initSwimmer(),this._initParticlesAndAtmosphere(),this._initRenderTargets(),this._bindUI(),this._applyQueryParams(),this._prewarm(),this._syncUI(),this._applySchemeVisibility(),this._applyTimePreset(this.state.time),window.__waterLab={setScheme:F(t=>this.setScheme(t),"setScheme"),setView:F((t,e=!0)=>this.setView(t,e),"setView"),setTime:F(t=>this.setTime(t),"setTime"),setPhase:F(t=>this.setPhase(t),"setPhase"),setPhaseInstant:F(t=>{this.setPhase(t),this.freezeAmt=t==="ice"?1:0,this.boilAmt=t==="boil"?1:0},"setPhaseInstant"),setCutaway:F(t=>this.setCutaway(t),"setCutaway"),setGateClosed:F(t=>this.setGateClosed(t),"setGateClosed"),setInfoOpen:F(t=>this._setInfoOpen(t),"setInfoOpen"),setDrawerOpen:F(t=>this._setDrawerOpen(t),"setDrawerOpen"),pourAtFire:F(()=>this.voxelFluid.pourAt(yt.gx,yt.gy+1,yt.gz,6),"pourAtFire"),getState:F(()=>({...this.state,isUnderwater:this.isUnderwater,totalSpill:this.voxelFluid.totalSpill,baselineReady:this.baselineReady}),"getState"),getStats:F(()=>({calls:this.renderer.info.render.calls,triangles:this.renderer.info.render.triangles}),"getStats"),getShaderErrors:F(()=>this.shaderErrors.slice(),"getShaderErrors")},this._lastNow=performance.now(),this._animate=this._animate.bind(this),requestAnimationFrame(this._animate))}_initRenderer(){try{this.renderer=new _e({antialias:!0,powerPreference:"high-performance",preserveDrawingBuffer:!0})}catch(a){this._showFatal(a?.message||"WebGL 初始化失败");return}const t=this.renderer.getContext();if((!t||!(t instanceof WebGL2RenderingContext))&&!t){this._showFatal("当前浏览器不支持 WebGL2 渲染上下文。"),this.renderer=null;return}this.renderer.debug.checkShaderErrors=!0;const e=console.error.bind(console);console.error=(...a)=>{const i=a.map(c=>String(c)).join(" ");(i.includes("THREE.WebGLProgram: Shader Error")||i.includes("THREE.WebGLShader"))&&this.shaderErrors.push(i.slice(0,400)),e(...a)},this.dpr=Math.min(window.devicePixelRatio||1,2),this.renderer.setPixelRatio(this.dpr);const s=this.host.clientWidth||window.innerWidth,o=this.host.clientHeight||window.innerHeight;this.renderer.setSize(s,o,!1),this.renderer.outputColorSpace=Ue,this.renderer.toneMapping=Fe,this.renderer.toneMappingExposure=1.08,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=Te,this.renderer.autoClear=!0,this.host.appendChild(this.renderer.domElement),this.camera=new oe(46,s/o,.15,220),this.camera.position.copy(kt.overview.pos),this.reflectCam=new oe(46,s/o,.15,220),this.controls=new We(this.camera,this.renderer.domElement),this.controls.target.copy(kt.overview.target),this.controls.enableDamping=!0,this.controls.dampingFactor=.065,this.controls.minDistance=2.6,this.controls.maxDistance=42,this.controls.maxPolarAngle=Math.PI*.96,this.controls.minPolarAngle=.08,this.controls.addEventListener("start",()=>{this.camLerp=null}),window.addEventListener("resize",()=>this._onResize())}_showFatal(t){const e=document.getElementById("wl-fatal"),s=document.getElementById("wl-fatal-msg");s&&(s.textContent=t),e&&(e.hidden=!1)}_initScene(){this.scene=new Le,this.scene.fog=new Pe(12115184,.0085),this.hemiLight=new Be(9357554,5984836,1.05),this.scene.add(this.hemiLight),this.sunLight=new ae(16774628,2.35),this.sunLight.position.set(16,22,12),this.sunLight.castShadow=!0,this.sunLight.shadow.mapSize.set(2048,2048),this.sunLight.shadow.camera.near=2,this.sunLight.shadow.camera.far=68;const t=17.5;this.sunLight.shadow.camera.left=-t,this.sunLight.shadow.camera.right=t,this.sunLight.shadow.camera.top=t,this.sunLight.shadow.camera.bottom=-t,this.sunLight.shadow.bias=-5e-4,this.sunLight.shadow.normalBias=.03,this.scene.add(this.sunLight),this.fillLight=new ae(9097448,.42),this.fillLight.position.set(-14,8,16),this.scene.add(this.fillLight),this.skyUniforms={uZenith:{value:new M(2584499)},uHorizon:{value:new M(12181490)},uGround:{value:new M(4942458)},uSunDir:{value:new B(.56,.72,.42).normalize()},uSunGlow:{value:new M(16774095)},uStars:{value:0}},this.skyDome=new A(new De(120,32,20),new it({uniforms:this.skyUniforms,vertexShader:ss,fragmentShader:is,side:ke,depthWrite:!1,fog:!1})),this.scene.add(this.skyDome)}_initTerrainAndFluid(){this.terrain=new jt,this.voxelFluid=new qt(this.terrain),this.ripple=new Ht,this.ripple.bakeSolidMask(this.terrain),this.sharedUniforms=ds(this.voxelFluid.wetTexture),this.terrainMat=wt(new ct({vertexColors:!0,roughness:.86,metalness:.04}),this.sharedUniforms),this.terrainMesh=new A(this.terrain.buildGeometry(!1),this.terrainMat),this.terrainMesh.castShadow=!0,this.terrainMesh.receiveShadow=!0,this.scene.add(this.terrainMesh),this.frontWallMesh=new A(this.terrain.buildGeometry(!0),this.terrainMat),this.frontWallMesh.castShadow=!0,this.frontWallMesh.receiveShadow=!0,this.scene.add(this.frontWallMesh);const t=wt(new ct({color:2767172,roughness:.88,metalness:.08}),this.sharedUniforms);this.plinthMesh=new A(new tt(L+.04,1.1,$+.04),t),this.plinthMesh.position.set(0,K-.4,0),this.plinthMesh.receiveShadow=!0,this.scene.add(this.plinthMesh)}_rebuildTerrainMeshes(){const t=this.terrainMesh.geometry;this.terrainMesh.geometry=this.terrain.buildGeometry(!1),t.dispose();const e=this.frontWallMesh.geometry;this.frontWallMesh.geometry=this.terrain.buildGeometry(!0),e.dispose(),this.ripple.bakeSolidMask(this.terrain)}_makeStdMat(t,e=.82,s=.06,o="prop"){this._matCache=this._matCache||new Map;const a=`${o}-${t}`;if(this._matCache.has(a))return this._matCache.get(a);const i=wt(new ct({color:t,roughness:e,metalness:s}),this.sharedUniforms);return this._matCache.set(a,i),i}_initPropsAndUnderwaterWorld(){const t=this._makeStdMat(12169889,.86,.04,"ruin"),e=this._makeStdMat(10130565,.88,.04,"ruinm"),s=this._makeStdMat(8147763,.86,.04,"wood"),o=this._makeStdMat(5716258,.9,.04,"woodd");this._makeStdMat(4147021,.55,.65,"iron");const a=this._makeStdMat(13935690,.36,.78,"brass"),i=this._makeStdMat(6505516,.92,.02,"trunk"),c=this._makeStdMat(4947779,.84,.02,"leafa"),l=this._makeStdMat(6198866,.82,.02,"leafb"),r=F((d,x,R,P,b,C,I,j,J=0,Mt=0,Lt=0)=>{const lt=new A(new tt(x,R,P),j);return lt.position.set(b,C,I),lt.rotation.set(J,Mt,Lt),lt.castShadow=!0,lt.receiveShadow=!0,d.add(lt),lt},"addBox"),h=new Q;h.position.set(.6,0,4.2),h.rotation.y=.22,r(h,1.15,4.4,1.15,-2.15,-3.5,0,e),r(h,1.4,.5,1.4,-2.15,-5.4,0,t),r(h,1.35,.45,1.35,-2.15,-1.45,0,t),r(h,1.15,4.4,1.15,2.15,-3.5,0,e),r(h,1.4,.5,1.4,2.15,-5.4,0,t),r(h,1.35,.45,1.35,2.15,-1.45,0,t),r(h,1.1,.72,1.05,-1.55,-.95,0,t,0,0,-.22),r(h,1.1,.72,1.05,1.55,-.95,0,t,0,0,.22),r(h,1.25,.72,1.05,-.68,-.58,0,t,0,0,-.08),r(h,1.25,.72,1.05,.68,-.58,0,t,0,0,.08),r(h,.85,.86,1.18,0,-.45,0,e),this.scene.add(h);for(let d=0;d<_t.length;d+=1){const x=_t[d],R=x.yMax-x.yMin,P=new Q;P.position.set(x.x,0,x.z),r(P,x.r*1.65,R,x.r*1.65,0,x.yMin+R*.5,0,t),r(P,x.r*2,.5,x.r*2,0,x.yMin+.25,0,e),r(P,x.r*1.9,.36,x.r*1.9,0,x.yMax-.15,0,e),r(P,x.r*.9,.45,x.r*.85,d===0?-.22:.2,x.yMax+.2,.12,t),this.scene.add(P)}r(this.scene,1,3.4,1,2.7,-6.2,6.8,e,1.48,.62,.35),r(this.scene,.95,2.1,.95,-2.2,-3.1,1.3,e),r(this.scene,.9,1.8,.9,3.4,-3.2,.9,t),r(this.scene,.85,2.4,.85,-5.2,-5,7.6,e);const n=this._makeStdMat(14248796,.78,.02,"corala"),m=this._makeStdMat(14721358,.78,.02,"coralb");for(let d=0;d<42;d+=1){const x=-8.5+N(d,1,2)*17.5,R=-.2+N(d,3,4)*9.5,P=this.terrain.getFloorYAtWorld(x,R);if(P>-.3)continue;const b=.22+N(d,5,6)*.36;P>-2.5&&x>3.5&&N(d,7,8)>.62?r(this.scene,b*.8,b*1.4,b*.8,x,P+b*.65,R,d%2===0?n:m,0,N(d,2,9)*3,0):r(this.scene,b*1.3,b*.52,b*1.1,x,P+b*.22,R,d%2===0?e:t,0,N(d,9,1)*3,0)}const f=new Q,u=this.terrain.getFloorYAtWorld(1.9,6.1);f.position.set(1.9,u,6.1);const v=wt(new ct({color:5699048,emissive:1960152,emissiveIntensity:1.85,roughness:.22,metalness:.12}),this.sharedUniforms),w=[[0,.95,0,.38,1.9,.38,.08,.2,-.06],[-.45,.62,.22,.28,1.25,.28,.25,.5,.34],[.42,.7,-.18,.3,1.42,.3,-.18,.1,-.32],[.12,.45,.44,.24,.92,.24,.42,.8,.08],[-.22,.4,-.38,.22,.82,.22,-.38,-.3,.22]];for(let d=0;d<w.length;d+=1){const[x,R,P,b,C,I,j,J,Mt]=w[d];r(f,b,C,I,x,R,P,v,j,J,Mt)}this.scene.add(f),this.crystalLight=new Pt(3864038,9.5,11.5,1.5),this.crystalLight.position.set(1.9,u+1.5,6.1),this.scene.add(this.crystalLight);const p=new Q,S=this.terrain.getFloorYAtWorld(.4,4.3);p.position.set(.4,S,4.3),p.rotation.y=-.35,r(p,1.15,.62,.78,0,.31,0,o),r(p,1.2,.28,.82,0,.72,-.05,s,-.24,0,0),r(p,1.24,.1,.86,0,.56,0,a),r(p,.14,.68,.86,-.36,.36,0,a),r(p,.14,.68,.86,.36,.36,0,a);const y=wt(new ct({color:16765788,emissive:16755234,emissiveIntensity:1.35,roughness:.28,metalness:.82}),this.sharedUniforms);r(p,.88,.14,.54,0,.6,.06,y),this.scene.add(p),this.chestLight=new Pt(16758858,4.2,6.5,1.6),this.chestLight.position.set(.4,S+1,4.4),this.scene.add(this.chestLight);const _=new Q;_.position.set(-9.6,0,6);for(let d=0;d<3;d+=1){const x=.8+d*2.15;r(_,.34,4.2,.34,x,-.95,-.78,o),r(_,.34,4.2,.34,x,-.95,.78,o)}r(_,5.6,.22,.22,2.8,.54,-.72,o),r(_,5.6,.22,.22,2.8,.54,.72,o);for(let d=0;d<12;d+=1){const x=.7+(N(d,2,1)-.5)*.03;r(_,.38,.1,1.98,.25+d*.46,x,0,d%3===0?o:s)}r(_,.26,.45,.26,5.2,.95,-.78,o),this.scene.add(_),this.fireGroup=new Q,this.fireGroup.position.copy(ft);for(let d=0;d<6;d+=1){const x=d/6*Math.PI*2;r(this.fireGroup,.28,.2,.24,Math.cos(x)*.42,.1,Math.sin(x)*.42,e,0,x,0)}r(this.fireGroup,.78,.16,.16,0,.14,0,o,.12,.4,.16),r(this.fireGroup,.78,.16,.16,0,.14,0,o,-.14,1.5,-.12),r(this.fireGroup,.72,.15,.15,0,.18,0,o,.1,2.5,-.15),this.coalMat=new ct({color:2824724,emissive:16734751,emissiveIntensity:2.2,roughness:.75}),r(this.fireGroup,.46,.12,.46,0,.08,0,this.coalMat),this.flameMatOuter=new re({color:16739876,transparent:!0,opacity:.88}),this.flameMatInner=new re({color:16769126,transparent:!0,opacity:.95}),this.flameOuter=new A(new ne(.32,0),this.flameMatOuter),this.flameOuter.scale.set(.85,1.55,.85),this.flameOuter.position.y=.56,this.fireGroup.add(this.flameOuter),this.flameInner=new A(new ne(.18,0),this.flameMatInner),this.flameInner.scale.set(.75,1.35,.75),this.flameInner.position.y=.48,this.fireGroup.add(this.flameInner),this.scene.add(this.fireGroup),this.fireLight=new Pt(16743218,7.5,12,1.5),this.fireLight.position.copy(ft).add(new B(0,1.1,0)),this.scene.add(this.fireLight);const k=F((d,x,R=1)=>{const P=this.terrain.getFloorYAtWorld(d,x),b=new Q;b.position.set(d,P,x),b.scale.setScalar(R),r(b,.58,2.3,.58,0,1.15,0,i),r(b,2.35,.95,2.35,0,2.55,0,c),r(b,1.75,.85,1.75,.1,3.35,-.05,l),r(b,1.05,.75,1.05,-.05,4.05,.05,c),this.scene.add(b)},"buildTree");k(-8.8,-8.8,1.15),k(-6.2,-5.8,.92),k(8.6,-8.4,1.08),k(9.8,-3.2,.88),k(-10.4,1.4,.82);const g=new et(.22,1.15,1,4);g.translate(0,.575,0);const U=new it({uniforms:{uTime:this.sharedUniforms.uTime,uFreezeAmt:this.sharedUniforms.uFreezeAmt,uClipY:this.sharedUniforms.uClipY,uClipSign:this.sharedUniforms.uClipSign},vertexShader:`
        uniform float uTime;
        uniform float uFreezeAmt;
        varying vec2 vUv;
        varying vec3 vWPos;
        void main() {
          vUv = uv;
          vec3 p = position;
          float phase = instanceMatrix[3][0] * 0.9 + instanceMatrix[3][2] * 1.1;
          float sway = sin(uTime * 2.1 + phase + uv.y * 2.4) * 0.22 * uv.y * uv.y * (1.0 - uFreezeAmt * 0.9);
          p.x += sway;
          p.z += sway * 0.6;
          vec4 wp = modelMatrix * instanceMatrix * vec4(p, 1.0);
          vWPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,fragmentShader:`
        uniform float uClipY;
        uniform float uClipSign;
        varying vec2 vUv;
        varying vec3 vWPos;
        void main() {
          if (uClipSign != 0.0 && (vWPos.y - uClipY) * uClipSign < 0.0) discard;
          vec3 bot = vec3(0.06, 0.24, 0.20);
          vec3 top = vec3(0.20, 0.56, 0.38);
          vec3 col = mix(bot, top, vUv.y);
          float shade = 0.65 + 0.35 * vUv.y;
          gl_FragColor = vec4(col * shade, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,side:mt}),W=190,q=new Ee(g,U,W),H=new Re;let V=0;for(let d=0;d<600&&V<W;d+=1){const x=-8.2+N(d,11,2)*17.5,R=.2+N(d,13,5)*9,P=this.terrain.getFloorYAtWorld(x,R);if(P>-.65||P<-5.2)continue;H.position.set(x,P-.05,R),H.rotation.set(0,N(d,17,3)*Math.PI*2,0);const b=.55+N(d,19,7)*.85;H.scale.set(b,b,b),H.updateMatrix(),q.setMatrixAt(V,H.matrix),V+=1}q.count=V,q.instanceMatrix.needsUpdate=!0,this.scene.add(q);const Z=[16747586,16765286,6087142,16739179,16052702];for(let d=0;d<14;d+=1){const x=new Q,R=Z[d%Z.length],P=wt(new ct({color:R,emissive:R,emissiveIntensity:.22,roughness:.35}),this.sharedUniforms),b=new A(new tt(.2,.16,.44),P);x.add(b);const C=new A(new tt(.06,.18,.2),P);C.position.z=-.28,x.add(C),this.scene.add(x),this.fishList.push({group:x,tail:C,cx:-.5+d%3*1.4,cz:3.4+Math.floor(d/5)*1.3,rx:2.2+d%4*.65,rz:1.4+d%3*.6,y:-1.35-d%5*.85,speed:.38+d%4*.11,phase:d/14*Math.PI*2})}}_initWaterSystems(){const t=new et(ht,ut,110,68);t.rotateX(-Math.PI/2),this.opticalUniforms={uTime:{value:0},uLagoonY:{value:E},uNear:{value:this.camera.near},uFar:{value:this.camera.far},uClarity:{value:this.state.clarity},uWaveAmp:{value:this.state.waveAmp},uFreezeAmt:{value:0},uBoilAmt:{value:0},uHasReflect:{value:1},uResolution:{value:new At(1280,720)},uSunDir:{value:new B(.56,.72,.42).normalize()},uSunColor:{value:new M(16774628)},uSkyHorizon:{value:new M(12181490)},uSkyZenith:{value:new M(2584499)},uShallowScatter:{value:new M(2802872)},uDeepScatter:{value:new M(405327)},uUwFogColor:{value:new M(809843)},uSceneColor:{value:null},uSceneDepth:{value:null},uReflectMap:{value:null},uRippleMap:{value:this.ripple.texture},uRippleBounds:{value:new ve(ot,at,1/ht,1/ut)},uReflectVP:{value:new Ie}},this.opticalLagoonMat=new it({uniforms:this.opticalUniforms,vertexShader:os,fragmentShader:as,transparent:!0,depthWrite:!1,side:mt}),this.opticalLagoonMesh=new A(t,this.opticalLagoonMat),this.opticalLagoonMesh.position.set((ot+Ct)*.5,E,(at+Tt)*.5),this.opticalLagoonMesh.renderOrder=6,this.scene.add(this.opticalLagoonMesh),this.schemeAPoolsGroup=new Q;const e=new it({uniforms:{uTime:this.sharedUniforms.uTime,uShallowScatter:this.opticalUniforms.uShallowScatter,uDeepScatter:this.opticalUniforms.uDeepScatter,uSkyHorizon:this.opticalUniforms.uSkyHorizon,uSunDir:this.opticalUniforms.uSunDir,uSunColor:this.opticalUniforms.uSunColor,uClipY:this.sharedUniforms.uClipY,uClipSign:this.sharedUniforms.uClipSign},vertexShader:`
        varying vec3 vWPos;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,fragmentShader:`
        uniform float uTime;
        uniform vec3 uShallowScatter;
        uniform vec3 uDeepScatter;
        uniform vec3 uSkyHorizon;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform float uClipY;
        uniform float uClipSign;
        varying vec3 vWPos;
        varying vec2 vUv;
        void main() {
          if (uClipSign != 0.0 && (vWPos.y - uClipY) * uClipSign < 0.0) discard;
          vec3 V = normalize(cameraPosition - vWPos);
          float r = sin(vWPos.x * 4.5 + uTime * 3.0) * cos(vWPos.z * 4.8 - uTime * 2.4) * 0.5 + 0.5;
          vec3 N = normalize(vec3((r - 0.5) * 0.25, 1.0, (r - 0.5) * 0.25));
          float fres = 0.08 + 0.72 * pow(1.0 - max(dot(N, V), 0.0), 3.2);
          vec3 col = mix(uShallowScatter * 1.15, uSkyHorizon, fres * 0.6);
          float edge = smoothstep(0.0, 0.09, min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)));
          col = mix(vec3(0.92, 0.98, 1.0), col, edge);
          col += uSunColor * pow(max(dot(N, normalize(uSunDir + V)), 0.0), 96.0) * 1.1;
          gl_FragColor = vec4(col, 0.80);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,transparent:!0,depthWrite:!1,side:mt}),s=new A(new et(6,4),e);s.rotation.x=-Math.PI/2,s.position.set(0,4.65,-8),this.schemeAPoolsGroup.add(s);const o=new A(new et(6,3),e);o.rotation.x=-Math.PI/2,o.position.set(0,2.55,-3.5),this.schemeAPoolsGroup.add(o),this.scene.add(this.schemeAPoolsGroup),this.waterfallGroup=new Q;const a=F((y,_,k)=>{const g=new et(y,_,12,18),U=g.getAttribute("position");for(let W=0;W<U.count;W+=1){const q=U.getY(W),H=(_*.5-q)/_,V=Math.sqrt(Math.max(0,H))*k;U.setZ(W,V)}return g.computeVertexNormals(),g},"buildArchedCurtain");this.wfUpperMat=new it({uniforms:{uTime:this.sharedUniforms.uTime,uFlowAlpha:{value:.92},uFreezeAmt:{value:0},uClipY:this.sharedUniforms.uClipY,uClipSign:this.sharedUniforms.uClipSign,uShallowScatter:this.opticalUniforms.uShallowScatter,uSunColor:this.opticalUniforms.uSunColor},vertexShader:ls,fragmentShader:cs,transparent:!0,depthWrite:!1,side:mt}),this.wfLowerMat=this.wfUpperMat.clone(),this.wfLowerMat.uniforms={uTime:this.sharedUniforms.uTime,uFlowAlpha:{value:.95},uFreezeAmt:{value:0},uClipY:this.sharedUniforms.uClipY,uClipSign:this.sharedUniforms.uClipSign,uShallowScatter:this.opticalUniforms.uShallowScatter,uSunColor:this.opticalUniforms.uSunColor};const i=a(2.05,2.25,.95),c=a(1.65,2.25,1.15),l=new A(i,this.wfUpperMat);l.position.set(0,3.3,-5.8);const r=new A(c,this.wfUpperMat);r.position.set(0,3.3,-5.72),this.waterfallGroup.add(l,r);const h=a(2.15,2.52,1.05),n=a(1.75,2.52,1.28),m=a(1.3,2.52,.78),f=new A(h,this.wfLowerMat);f.position.set(0,1.06,-1.7);const u=new A(n,this.wfLowerMat);u.position.set(0,1.06,-1.62);const v=new A(m,this.wfLowerMat);v.position.set(0,1.06,-1.78),this.waterfallGroup.add(f,u,v);const w=new Ge(.15,1.75,32);w.rotateX(-Math.PI/2),this.plungeFoamMat=new it({uniforms:{uTime:this.sharedUniforms.uTime,uAlpha:{value:.9}},vertexShader:`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,fragmentShader:`
        uniform float uTime;
        uniform float uAlpha;
        varying vec2 vUv;
        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          float r = length(p);
          float a = atan(p.y, p.x);
          float wave = sin(r * 18.0 - uTime * 7.5 + sin(a * 6.0) * 1.4) * 0.5 + 0.5;
          float mask = smoothstep(1.0, 0.25, r) * (0.45 + 0.55 * wave);
          gl_FragColor = vec4(0.92, 0.98, 1.0, mask * uAlpha);
        }
      `,transparent:!0,depthWrite:!1}),this.plungeFoamMesh=new A(w,this.plungeFoamMat),this.plungeFoamMesh.position.set(0,E+.05,-.55),this.plungeFoamMesh.renderOrder=8,this.waterfallGroup.add(this.plungeFoamMesh),this.scene.add(this.waterfallGroup),this.voxelWaterUniforms={uTime:this.sharedUniforms.uTime,uClipY:this.sharedUniforms.uClipY,uClipSign:this.sharedUniforms.uClipSign,uFreezeAmt:{value:0},uBoilAmt:{value:0},uSunDir:this.opticalUniforms.uSunDir,uSunColor:this.opticalUniforms.uSunColor,uSkyHorizon:this.opticalUniforms.uSkyHorizon,uSkyZenith:this.opticalUniforms.uSkyZenith,uShallowScatter:this.opticalUniforms.uShallowScatter,uDeepScatter:this.opticalUniforms.uDeepScatter},this.voxelWaterMat=new it({uniforms:this.voxelWaterUniforms,vertexShader:rs,fragmentShader:ns,transparent:!0,depthWrite:!1,side:mt}),this.voxelWaterMesh=new A(this.voxelFluid.geometry,this.voxelWaterMat),this.voxelWaterMesh.renderOrder=7,this.voxelWaterMesh.frustumCulled=!1,this.scene.add(this.voxelWaterMesh),this.cutawaySlabUniforms={uTime:this.sharedUniforms.uTime,uClarity:this.opticalUniforms.uClarity,uFreezeAmt:{value:0},uShallowScatter:this.opticalUniforms.uShallowScatter,uDeepScatter:this.opticalUniforms.uDeepScatter,uSunColor:this.opticalUniforms.uSunColor};const p=6.85+E,S=new et(22,p);this.cutawaySlabMesh=new A(S,new it({uniforms:this.cutawaySlabUniforms,vertexShader:hs,fragmentShader:us,transparent:!0,depthWrite:!1,side:mt})),this.cutawaySlabMesh.position.set(0,-6.85+p*.5,Bt+.01),this.cutawaySlabMesh.renderOrder=9,this.cutawaySlabMesh.visible=!1,this.scene.add(this.cutawaySlabMesh)}_initBaselineMaterials(){this.baselineGroup=new Q,this.baselineGroup.visible=!1;try{this.waterFactory=$e();const e={standardDerivatives:this.renderer.capabilities.isWebGL2||this.renderer.extensions.has("OES_standard_derivatives")};this.baseSurfaceMat=this.waterFactory.getWaterMaterial(Ft.MEDIUM,{materialRole:Ke.RIVER_SURFACE,shallowColor:"#4fb8b0",midColor:"#1f7a8c",deepColor:"#0d3b56",foamColor:"#dff2f8",flowSpeed:.72,opacity:.86}),this.basePoolMat=me({role:"pool",tier:Ft.MEDIUM,capabilities:e}),this.baseCascadeMat=me({role:"cascade",tier:Ft.MEDIUM,capabilities:e});const s=new et(ht,ut,48,28);s.rotateX(-Math.PI/2);const o=s.getAttribute("position"),a=new Float32Array(o.count),i=new Float32Array(o.count*4);for(let p=0;p<o.count;p+=1){const S=o.getX(p)+(ot+Ct)*.5,y=o.getZ(p)+(at+Tt)*.5;a[p]=D(E-this.terrain.getFloorYAtWorld(S,y),.1,4),i[p*4+2]=1}s.setAttribute("aWaterDepth",new st(a,1)),s.setAttribute("aWaterDomainWeights",new st(i,4));const c=new A(s,this.baseSurfaceMat);c.position.set((ot+Ct)*.5,E,(at+Tt)*.5),c.renderOrder=5,this.baselineGroup.add(c);const l=F((p,S,y,_,k)=>{const g=p.getAttribute("position").count,U=new Float32Array(g*4);for(let W=0;W<g;W+=1)U[W*4]=S,U[W*4+1]=y,U[W*4+2]=_,U[W*4+3]=k;p.setAttribute("aFlow",new st(U,4))},"attachFlow"),r=new et(6,4,8,8);r.rotateX(-Math.PI/2),l(r,0,0,1,.25);const h=new A(r,this.basePoolMat);h.position.set(0,4.65,-8),this.baselineGroup.add(h);const n=new et(6,3,8,8);n.rotateX(-Math.PI/2),l(n,0,0,1,.25);const m=new A(n,this.basePoolMat);m.position.set(0,2.55,-3.5),this.baselineGroup.add(m);const f=new et(2,2.2,4,8);l(f,0,-1,0,1);const u=new A(f,this.baseCascadeMat);u.position.set(0,3.3,-4.92),this.baselineGroup.add(u);const v=new et(2,2.35,4,8);l(v,0,-1,0,1);const w=new A(v,this.baseCascadeMat);w.position.set(0,1.05,-.92),this.baselineGroup.add(w),this.baselineReady=!0}catch(t){console.warn("Baseline shader init fallback:",t);const e=new ct({color:2919064,roughness:.45,transparent:!0,opacity:.78,side:mt}),s=new A(new et(ht,ut),e);s.rotation.x=-Math.PI/2,s.position.set((ot+Ct)*.5,E,(at+Tt)*.5),this.baselineGroup.add(s),this.baselineReady=!1}this.scene.add(this.baselineGroup)}_createBodyMesh(t){const e=new Q;if(t==="crate"){const i=this._makeStdMat(11566151,.82,.04,"crate"),c=this._makeStdMat(6044704,.88,.04,"cratet"),l=new A(new tt(.92,.92,.92),i);l.castShadow=!0,l.receiveShadow=!0,e.add(l);const r=new A(new tt(.96,.14,.96),c);r.position.y=.28;const h=r.clone();return h.position.y=-.28,e.add(r,h),{mesh:e,size:.92,density:.46,radius:.52}}if(t==="barrel"){const i=this._makeStdMat(9328176,.8,.04,"barrel"),c=this._makeStdMat(3883592,.45,.72,"barreli"),l=new A(new It(.38,.36,.88,12),i);l.castShadow=!0,l.receiveShadow=!0,e.add(l);const r=new A(new It(.4,.4,.08,12),c);r.position.y=.26;const h=r.clone();return h.position.y=-.26,e.add(r,h),{mesh:e,size:.88,density:.3,radius:.42}}if(t==="lantern"){const i=this._makeStdMat(5452829,.85,.04,"lanternw"),c=wt(new ct({color:16770209,emissive:16754224,emissiveIntensity:2.1,roughness:.3}),this.sharedUniforms),l=new A(new tt(.66,.14,.66),i);l.position.y=-.18;const r=new A(new tt(.42,.42,.42),c);r.position.y=.1;const h=new A(new Ve(.44,.22,4),i);h.position.y=.42,h.rotation.y=Math.PI*.25,e.add(l,r,h);const n=new Pt(16757837,5.5,9,1.5);return n.position.y=.35,e.add(n),{mesh:e,size:.62,density:.22,radius:.38}}const s=this._makeStdMat(4542295,.68,.45,"anchor"),o=new A(new Ye(.44,0),s);o.castShadow=!0,o.receiveShadow=!0,e.add(o);const a=new A(new Ne(.16,.045,8,12),s);return a.position.y=.44,e.add(a),{mesh:e,size:.82,density:2.65,radius:.46}}_spawnBody(t,e,s,o){if(this.bodies.length>=14){const i=this.bodies.splice(5,1)[0];i&&this.scene.remove(i.mesh)}const a=this._createBodyMesh(t);a.mesh.position.set(e,s,o),a.mesh.rotation.y=N(e*10,s*10,o*10)*Math.PI*2,this.scene.add(a.mesh),this.bodies.push({kind:t,mesh:a.mesh,size:a.size,density:a.density,radius:a.radius,pos:new B(e,s,o),vel:new B(0,0,0),rot:new B(0,a.mesh.rotation.y,0),angVel:new B(0,0,0),prevSub:0})}_initPhysicsBodies(){for(let t=0;t<this.bodies.length;t+=1)this.scene.remove(this.bodies[t].mesh);this.bodies.length=0,this._spawnBody("crate",-1.8,.3,2.2),this._spawnBody("crate",2.4,.3,3.8),this._spawnBody("barrel",-4.2,.4,4.6),this._spawnBody("lantern",4.6,.4,6.2),this._spawnBody("stone",-3,-3.6,5.2)}_initSwimmer(){const t=new Q,e=this._makeStdMat(15843995,.8,.02,"swimskin"),s=this._makeStdMat(13126449,.78,.02,"swimtunic"),o=this._makeStdMat(2834e3,.85,.02,"swimpants"),a=this._makeStdMat(3876376,.9,.02,"swimhair"),i=new A(new tt(.38,.38,.38),e);i.position.y=1.25,i.castShadow=!0;const c=new A(new tt(.41,.14,.41),a);c.position.y=1.44;const l=new A(new tt(.48,.62,.28),s);l.position.y=.76,l.castShadow=!0;const r=new tt(.16,.52,.16);r.translate(0,-.22,0),this.swimArmL=new A(r,s),this.swimArmL.position.set(-.33,.98,0),this.swimArmR=new A(r,s),this.swimArmR.position.set(.33,.98,0);const h=new tt(.18,.5,.18);h.translate(0,-.24,0),this.swimLegL=new A(h,o),this.swimLegL.position.set(-.13,.46,0),this.swimLegR=new A(h,o),this.swimLegR.position.set(.13,.46,0),t.add(i,c,l,this.swimArmL,this.swimArmR,this.swimLegL,this.swimLegR),this.scene.add(t),this.swimmerGroup=t,this.swimmerPos=new B}_initParticlesAndAtmosphere(){this.softTex=ps(),this.particles=new Zt(720,this.softTex,we),this.scene.add(this.particles.points),this.godRayGroup=new Q,this.godRayMat=new it({uniforms:{uTime:this.sharedUniforms.uTime,uIntensity:{value:.24},uColor:{value:new M(10483711)}},vertexShader:ms,fragmentShader:fs,transparent:!0,depthWrite:!1,blending:le,side:mt});const t=[[-1.8,3.2,1.3],[.9,4.1,1.6],[2.8,5.4,1.4],[-.4,1.6,1.1],[-4.2,4.5,1.2],[4.2,2.5,1.1],[1.4,6.8,1.5],[-2.4,6.2,1.25]];for(let a=0;a<t.length;a+=1){const[i,c,l]=t[a],r=new A(new It(l*.45,l*1.15,7.2,12,1,!0),this.godRayMat);r.position.set(i,-3.4,c),r.rotation.z=-.18,r.rotation.x=.12,this.godRayGroup.add(r)}this.godRayGroup.visible=!1,this.scene.add(this.godRayGroup);const e=240,s=new Float32Array(e*3);for(let a=0;a<e;a+=1)s[a*3]=-9.5+N(a,21,1)*19,s[a*3+1]=-6.5+N(a,22,2)*6.2,s[a*3+2]=-.4+N(a,23,3)*10;const o=new Rt;o.setAttribute("position",new st(s,3)),this.marineSnowMat=new Oe({color:13630207,size:.12,map:this.softTex,transparent:!0,opacity:.65,depthWrite:!1,blending:le}),this.marineSnow=new ge(o,this.marineSnowMat),this.marineSnow.visible=!1,this.scene.add(this.marineSnow)}_initRenderTargets(){const t=new At;this.renderer.getDrawingBufferSize(t);const e=Math.max(256,t.x),s=Math.max(256,t.y);this.refractRT=new ce(e,s,{samples:0,minFilter:vt,magFilter:vt,type:he}),this.refractRT.depthTexture=new He(e,s),this.refractRT.depthTexture.format=je,this.refractRT.depthTexture.type=qe;const o=Math.max(256,Math.floor(e*.5)),a=Math.max(144,Math.floor(s*.5));this.reflectRT=new ce(o,a,{samples:0,minFilter:vt,magFilter:vt,type:he}),this.opticalUniforms.uSceneColor.value=this.refractRT.texture,this.opticalUniforms.uSceneDepth.value=this.refractRT.depthTexture,this.opticalUniforms.uReflectMap.value=this.reflectRT.texture,this.opticalUniforms.uResolution.value.set(e,s)}_onResize(){const t=this.host.clientWidth||window.innerWidth,e=this.host.clientHeight||window.innerHeight;this.dpr=Math.min(window.devicePixelRatio||1,2),this.renderer.setPixelRatio(this.dpr),this.renderer.setSize(t,e,!1),this.camera.aspect=t/e,this.camera.updateProjectionMatrix();const s=new At;this.renderer.getDrawingBufferSize(s);const o=Math.max(256,s.x),a=Math.max(256,s.y);this.refractRT.setSize(o,a),this.reflectRT.setSize(Math.max(256,Math.floor(o*.5)),Math.max(144,Math.floor(a*.5))),this.opticalUniforms.uResolution.value.set(o,a)}_prewarm(){this.voxelFluid.seedUpperPools();for(let t=0;t<85;t+=1)this.voxelFluid.step(1/45,!0,0,!0);this.voxelFluid.rebuildMesh(!0,this.state.cutaway);for(let t=0;t<36;t+=1)this.ripple.disturb((N(t,1,9)-.5)*1.6,-.45+N(t,2,8)*.4,.22,.65,.35),this.ripple.step(1/60,0)}setScheme(t){if(!Dt[t])return;const e=this.state.scheme;this.state.scheme=t,t==="b"&&e!=="b"?(this.voxelFluid.fillLagoonVoxel(),this.voxelFluid.seedUpperPools(),this.voxelFluid.rebuildMesh(!1,this.state.cutaway)):t==="c"&&e==="b"?(this.voxelFluid.clearLagoonVoxel(),this.voxelFluid.seedUpperPools(),this.voxelFluid.rebuildMesh(!0,this.state.cutaway)):t==="c"&&(e==="a"||e==="baseline")&&(this.voxelFluid.clearLagoonVoxel(),this.voxelFluid.seedUpperPools(),this.voxelFluid.rebuildMesh(!0,this.state.cutaway)),t!=="c"&&this.state.phase!=="liquid"&&(this.state.phase="liquid"),this._applySchemeVisibility(),this._syncUI(),this._toast(`已切换至${Dt[t].title}`)}setTool(t){pe[t]&&(this.state.tool=t,this.host.setAttribute("data-tool",t),this.controls.enableRotate=t==="orbit",this._syncUI(),(t==="dam"||t==="pour")&&(this.state.scheme==="baseline"||this.state.scheme==="a")&&this._toast("筑坝与倒水需在方案 B 或方案 C 中生效，已为你自动提示"))}setTime(t){bt[t]&&(this.state.time=t,this._applyTimePreset(t),this._syncUI())}setPhase(t){if(!["liquid","ice","boil"].includes(t))return;if(this.state.scheme!=="c"){this._toast("温度相变仅在方案 C（混合世界水体）可用");return}this.state.phase=t,this._syncUI();const e=t==="ice"?"寒冬结冰：湖面凝固并浮现冰裂纹":t==="boil"?"地热沸腾：气泡翻涌与蒸汽上升":"常温液态：恢复自由流动";this._toast(e)}setCutaway(t){this.state.cutaway=!!t,this.frontWallMesh.visible=!this.state.cutaway,this._applySchemeVisibility(),(this.state.scheme==="b"||this.state.scheme==="c")&&this.voxelFluid.rebuildMesh(this.state.scheme==="c",this.state.cutaway),this._syncUI()}setGateClosed(t){this.state.gateClosed=!!t,this.terrain.setGateClosed(this.state.gateClosed),this._rebuildTerrainMeshes(),this._syncUI(),this._toast(this.state.gateClosed?"已关闭中池闸门，水位上升后将溢出至右侧篝火":"已打开中池闸门，水流直泻潟湖")}setView(t,e=!1){const s=kt[t];s&&(this.state.view=t,s.cutaway!==null&&this.setCutaway(s.cutaway),e?(this.camLerp=null,this.camera.position.copy(s.pos),this.controls.target.copy(s.target),this.controls.update()):this.camLerp={pos:s.pos.clone(),target:s.target.clone(),t:0},this._syncUI())}relightFire(){this.state.fireLit=!0,this.flameOuter.visible=!0,this.flameInner.visible=!0,this.coalMat.emissiveIntensity=2.2,this.fireLight.intensity=7.5,this._syncUI(),this._toast("篝火已重新点燃")}resetSimulation(){this.terrain.buildInitialLayout(),this._rebuildTerrainMeshes(),this.state.gateClosed=!1,this.state.phase="liquid",this.state.fireLit=!0,this.flameOuter.visible=!0,this.flameInner.visible=!0,this.coalMat.emissiveIntensity=2.2,this.voxelFluid.clearAll(),this.voxelFluid.seedUpperPools(),this.state.scheme==="b"&&this.voxelFluid.fillLagoonVoxel(),this.voxelFluid.rebuildMesh(this.state.scheme!=="b",this.state.cutaway),this.ripple.clear(),this._initPhysicsBodies(),this._syncUI(),this._toast("已重置地形筑坝、水流、篝火与浮物")}_applySchemeVisibility(){const t=this.state.scheme;this.baselineGroup.visible=t==="baseline",this.opticalLagoonMesh.visible=t==="a"||t==="c",this.schemeAPoolsGroup.visible=t==="a",this.waterfallGroup.visible=t==="a"||t==="c",this.voxelWaterMesh.visible=t==="b"||t==="c",this.cutawaySlabMesh.visible=this.state.cutaway&&(t==="a"||t==="c"),this.frontWallMesh.visible=!this.state.cutaway,this.sharedUniforms.uCausticsOn.value=t==="baseline"?0:t==="b"?.32:1,this.sharedUniforms.uWetEnabled.value=t==="baseline"?0:1}_applyTimePreset(t){const e=bt[t];this.sunLight.position.copy(e.sunDir).multiplyScalar(28),this.sunLight.color.copy(e.sunColor),this.sunLight.intensity=e.sunIntensity,this.hemiLight.color.copy(e.hemiSky),this.hemiLight.groundColor.copy(e.hemiGround),this.hemiLight.intensity=e.hemiIntensity,this.renderer.toneMappingExposure=e.exposure,this.skyUniforms.uZenith.value.copy(e.skyZenith),this.skyUniforms.uHorizon.value.copy(e.skyHorizon),this.skyUniforms.uGround.value.copy(e.skyGround),this.skyUniforms.uSunDir.value.copy(e.sunDir),this.skyUniforms.uSunGlow.value.copy(e.sunGlow),this.skyUniforms.uStars.value=e.stars,this.sharedUniforms.uSunDir.value.copy(e.sunDir),this.sharedUniforms.uSunColor.value.copy(e.sunColor),this.opticalUniforms.uSunDir.value.copy(e.sunDir),this.opticalUniforms.uSunColor.value.copy(e.sunColor),this.opticalUniforms.uSkyHorizon.value.copy(e.skyHorizon),this.opticalUniforms.uSkyZenith.value.copy(e.skyZenith),this.opticalUniforms.uShallowScatter.value.copy(e.shallowScatter),this.opticalUniforms.uDeepScatter.value.copy(e.deepScatter),this.opticalUniforms.uUwFogColor.value.copy(e.uwFogColor),this.godRayMat.uniforms.uColor.value.copy(e.sunColor).lerp(new M(9434623),.55),this.godRayMat.uniforms.uIntensity.value=t==="night"?.14:t==="dusk"?.22:.28,this._updateUnderwaterAtmosphere(!0)}_setInfoOpen(t){const e=document.getElementById("wl-info-toggle"),s=document.getElementById("wl-info-card");!e||!s||(e.setAttribute("aria-expanded",t?"true":"false"),s.hidden=!t)}_setDrawerOpen(t){const e=document.getElementById("wl-drawer-toggle"),s=document.getElementById("wl-drawer"),o=document.getElementById("wl-tool-hint");!e||!s||(e.setAttribute("aria-expanded",t?"true":"false"),s.hidden=!t,o&&(o.hidden=t))}_toast(t){const e=document.getElementById("wl-toast");e&&(e.textContent=t,e.hidden=!1,this.toastTimer&&clearTimeout(this.toastTimer),this.toastTimer=setTimeout(()=>{e.hidden=!0},2600))}_syncUI(){document.querySelectorAll("[data-scheme]").forEach(n=>{n.setAttribute("aria-pressed",n.dataset.scheme===this.state.scheme?"true":"false")}),document.querySelectorAll("[data-tool]").forEach(n=>{if(n.id==="wl-canvas-host")return;n.setAttribute("aria-pressed",n.dataset.tool===this.state.tool?"true":"false");const f=(n.dataset.tool==="dam"||n.dataset.tool==="pour")&&(this.state.scheme==="baseline"||this.state.scheme==="a");n.setAttribute("aria-disabled",f?"true":"false")}),document.querySelectorAll("[data-time]").forEach(n=>{n.setAttribute("aria-pressed",n.dataset.time===this.state.time?"true":"false")}),document.querySelectorAll("[data-phase]").forEach(n=>{n.setAttribute("aria-pressed",n.dataset.phase===this.state.phase?"true":"false"),n.setAttribute("aria-disabled",this.state.scheme!=="c"?"true":"false")}),document.querySelectorAll("[data-view]").forEach(n=>{n.setAttribute("aria-pressed",n.dataset.view===this.state.view?"true":"false")});const t=document.getElementById("wl-phase-note");t&&(t.textContent=this.state.scheme==="c"?"可用":"仅方案 C");const e=document.getElementById("wl-toggle-cutaway"),s=document.getElementById("wl-quick-cutaway");e&&e.setAttribute("aria-pressed",this.state.cutaway?"true":"false"),s&&s.setAttribute("aria-pressed",this.state.cutaway?"true":"false");const o=document.getElementById("wl-toggle-swimmer");o&&o.setAttribute("aria-pressed",this.state.swimmer?"true":"false");const a=document.getElementById("wl-toggle-gate");a&&(a.setAttribute("aria-pressed",this.state.gateClosed?"true":"false"),a.textContent=this.state.gateClosed?"打开闸门":"关闭闸门");const i=Dt[this.state.scheme],c=document.getElementById("wl-info-title"),l=document.getElementById("wl-info-body");c&&(c.textContent=i.title),l&&(l.textContent=i.body);const r=document.getElementById("wl-tool-hint");r&&(r.textContent=pe[this.state.tool]);const h=document.getElementById("wl-live-fire");h&&(h.textContent=`篝火：${this.state.fireLit?"燃烧中":"已熄灭"}`)}_bindUI(){Vt(document.getElementById("wl-scheme-bar")),Vt(document.getElementById("wl-tools")),Vt(document.getElementById("wl-cam-bar")),document.querySelectorAll("[data-scheme]").forEach(i=>{i.addEventListener("click",()=>this.setScheme(i.dataset.scheme))}),document.querySelectorAll("#wl-tools [data-tool]").forEach(i=>{i.addEventListener("click",()=>{if(i.getAttribute("aria-disabled")==="true"){this._toast("请先切换至方案 B 或方案 C 使用筑坝/倒水工具");return}this.setTool(i.dataset.tool)})}),document.querySelectorAll("[data-time]").forEach(i=>{i.addEventListener("click",()=>this.setTime(i.dataset.time))}),document.querySelectorAll("[data-phase]").forEach(i=>{i.addEventListener("click",()=>this.setPhase(i.dataset.phase))}),document.querySelectorAll("[data-view]").forEach(i=>{i.addEventListener("click",()=>this.setView(i.dataset.view,!1))}),document.getElementById("wl-info-toggle")?.addEventListener("click",()=>{const i=document.getElementById("wl-info-card");this._setInfoOpen(i?i.hidden:!1)}),document.getElementById("wl-drawer-toggle")?.addEventListener("click",()=>{const i=document.getElementById("wl-drawer");this._setDrawerOpen(i?i.hidden:!1)}),document.getElementById("wl-toggle-cutaway")?.addEventListener("click",()=>this.setCutaway(!this.state.cutaway)),document.getElementById("wl-quick-cutaway")?.addEventListener("click",()=>this.setCutaway(!this.state.cutaway)),document.getElementById("wl-toggle-swimmer")?.addEventListener("click",()=>{this.state.swimmer=!this.state.swimmer,this.swimmerGroup.visible=this.state.swimmer,this._syncUI()}),document.getElementById("wl-toggle-gate")?.addEventListener("click",()=>this.setGateClosed(!this.state.gateClosed));const t=document.getElementById("wl-clarity"),e=document.getElementById("wl-clarity-val");t?.addEventListener("input",()=>{this.state.clarity=parseFloat(t.value),this.opticalUniforms.uClarity.value=this.state.clarity;const i=`${Math.round(this.state.clarity*100)}%`;e&&(e.textContent=i),t.setAttribute("aria-valuetext",`水清澈度 ${i}`),this._updateUnderwaterAtmosphere(!0)});const s=document.getElementById("wl-wave"),o=document.getElementById("wl-wave-val");s?.addEventListener("input",()=>{this.state.waveAmp=parseFloat(s.value),this.opticalUniforms.uWaveAmp.value=this.state.waveAmp;const i=this.state.waveAmp.toFixed(2);o&&(o.textContent=i),s.setAttribute("aria-valuetext",`波浪强度 ${i}`)}),document.getElementById("wl-act-drop")?.addEventListener("click",()=>{const i=["crate","barrel","lantern","stone"],c=i[this.extraBodyCursor%i.length];this.extraBodyCursor+=1;const l=-5+Math.random()*10,r=.6+Math.random()*7.2;this._spawnBody(c,l,4.4,r),this._toast("已抛入新测试物体")}),document.getElementById("wl-act-drain")?.addEventListener("click",()=>{this.voxelFluid.drainUpper(),this.voxelFluid.rebuildMesh(this.state.scheme!=="b",this.state.cutaway),this._toast("已抽干上中层蓄水池")}),document.getElementById("wl-act-relight")?.addEventListener("click",()=>this.relightFire()),document.getElementById("wl-act-reset")?.addEventListener("click",()=>this.resetSimulation());const a=this.renderer.domElement;a.addEventListener("pointerdown",i=>{i.button===0&&(this.pointerDown=!0,this.pointerMoved=!1,this.pointerStart.set(i.clientX,i.clientY),i.shiftKey?this._handlePointerAction(i,"ripple",!0):this.state.tool!=="orbit"&&this._handlePointerAction(i,this.state.tool,!0))}),a.addEventListener("pointermove",i=>{this.pointerDown&&(Math.hypot(i.clientX-this.pointerStart.x,i.clientY-this.pointerStart.y)>4&&(this.pointerMoved=!0),i.shiftKey||this.state.tool==="ripple"?this._handlePointerAction(i,"ripple",!1):this.state.tool==="pour"&&this._handlePointerAction(i,"pour",!1))}),window.addEventListener("pointerup",()=>{this.pointerDown=!1})}_updateNDC(t){const e=this.renderer.domElement.getBoundingClientRect();this.ndc.x=(t.clientX-e.left)/e.width*2-1,this.ndc.y=-((t.clientY-e.top)/e.height)*2+1,this.raycaster.setFromCamera(this.ndc,this.camera)}_handlePointerAction(t,e,s){if(this._updateNDC(t),e==="ripple"){const o=new B;if(this.raycaster.ray.intersectPlane(this.lagoonPlane,o)){if(this.freezeAmt>.7)return;this.ripple.disturb(o.x,o.z,s?.36:.2,s?.75:.55,s?.48:.22),s&&this._spawnSplash(o.x,E+.08,o.z,8,2.2)}return}if(e==="drop"&&s){const o=new B;if(this.raycaster.ray.intersectPlane(this.lagoonPlane,o)){const a=D(o.x,ot+1.2,Ct-1.2),i=D(o.z,at+1,Bt-1),c=["crate","barrel","lantern","stone"],l=c[this.extraBodyCursor%c.length];this.extraBodyCursor+=1,this._spawnBody(l,a,3.8,i)}return}if(e==="dam"&&s||e==="pour"){if(this.state.scheme==="baseline"||this.state.scheme==="a")return;const o=this.raycaster.intersectObject(this.terrainMesh,!1);if(o.length===0)return;const a=o[0],i=a.face?.normal||new B(0,1,0),c=a.point.clone().addScaledVector(i,-.05),l=a.point.clone().addScaledVector(i,.08),r=Math.floor(c.x-rt),h=Math.floor(c.y-K),n=Math.floor(c.z-nt),m=Math.floor(l.x-rt),f=Math.floor(l.y-K),u=Math.floor(l.z-nt);e==="dam"?xt(r,h,n)&&this.terrain.get(r,h,n)===Ot?(this.terrain.set(r,h,n,Y),this._rebuildTerrainMeshes(),this._toast("已拆除筑坝石块")):xt(m,f,u)&&u<O&&this.terrain.get(m,f,u)===Y&&(this.terrain.set(m,f,u,Ot),this.voxelFluid.mass[T(m,f,u)]=0,this._rebuildTerrainMeshes(),this._toast("已放置筑坝石块")):e==="pour"&&xt(m,f,u)&&(this.voxelFluid.pourAt(m,f,u,s?4.8:1.4),this._spawnSplash(l.x,l.y+.2,l.z,s?10:3,2))}}_applyQueryParams(){const t=new URLSearchParams(window.location.search),e=t.get("scheme");e&&Dt[e]&&(this.state.scheme=e);const s=t.get("time");s&&bt[s]&&(this.state.time=s);const o=t.get("phase");o&&["liquid","ice","boil"].includes(o)&&this.state.scheme==="c"&&(this.state.phase=o),t.get("cutaway")==="1"&&(this.state.cutaway=!0);const a=t.get("view");a&&kt[a]&&this.setView(a,!0),this.state.scheme==="b"&&this.voxelFluid.fillLagoonVoxel()}_sampleAnalyticalSwell(t,e){const s=this.simTime,o=this.state.waveAmp*(1-this.freezeAmt),a=Math.sin(t*.72+e*.41-s*1.85),i=Math.cos(t*-.53+e*.88-s*1.42),c=Math.sin(t*1.65-e*1.25+s*2.75);return(a*.055+i*.042+c*.014)*o}_sampleWaterHeightAt(t,e){const s=this.state.scheme;if(s==="baseline")return E;if(s==="b")return this.voxelFluid.sampleWaterSurfaceY(t,e);const o=this.ripple.sample(t,e);return E+this._sampleAnalyticalSwell(t,e)+o.h*.52*(1-this.freezeAmt)}_spawnSplash(t,e,s,o,a=2.6){for(let i=0;i<o;i+=1){const c=Math.random()*Math.PI*2,l=(.3+Math.random()*.7)*a;this.particles.spawn(t+(Math.random()-.5)*.35,e,s+(Math.random()-.5)*.35,Math.cos(c)*l,(.65+Math.random()*.75)*a,Math.sin(c)*l,.92,.98,1,.18+Math.random()*.16,.45+Math.random()*.35,-9.2)}}_updateBodies(t){const e=this.state.scheme==="c"&&this.freezeAmt>.65,s=this.state.scheme==="a"||this.state.scheme==="c",o=-9.8;for(let a=0;a<this.bodies.length;a+=1){const i=this.bodies[a];if(e&&i.density<1&&Math.abs(i.pos.y-E)<.75){i.vel.multiplyScalar(.8),i.angVel.multiplyScalar(.8);continue}const c=i.radius*.72,l=this._sampleWaterHeightAt(i.pos.x-c,i.pos.z),r=this._sampleWaterHeightAt(i.pos.x+c,i.pos.z),h=this._sampleWaterHeightAt(i.pos.x,i.pos.z-c),n=this._sampleWaterHeightAt(i.pos.x,i.pos.z+c),m=(l+r+h+n)*.25,f=i.pos.y-i.size*.5,u=D((m-f)/i.size,0,1);if(s&&i.prevSub<.08&&u>=.08&&i.vel.y<-1.2){const S=D(-i.vel.y*.085,.14,.45);this.ripple.disturb(i.pos.x,i.pos.z,-S,i.radius*1.6,S*1.6),this._spawnSplash(i.pos.x,m+.1,i.pos.z,12,Math.min(3.8,-i.vel.y*.55))}i.prevSub=u;let v=o;if(u>0){v+=u/i.density*Math.abs(o);const S=i.pos.x,y=i.pos.z+.55,_=Math.hypot(S,y);if(_<3.6&&i.density<1&&this.state.scheme!=="baseline"){const k=(1-_/3.6)*2.2;i.vel.x+=S/Math.max(.2,_)*k*t,i.vel.z+=y/Math.max(.2,_)*k*t}s&&Math.abs(i.vel.y)>.35&&Math.random()<.4&&this.ripple.disturb(i.pos.x,i.pos.z,-i.vel.y*.025,i.radius*.9,.04)}i.vel.y+=v*t;const w=u>0?Math.exp(-(2.4+u*3.1)*t):Math.exp(-.25*t);i.vel.multiplyScalar(w),i.pos.addScaledVector(i.vel,t),i.pos.x=D(i.pos.x,-9.2,9.2),i.pos.z=D(i.pos.z,-.3,Bt-.85);for(let S=0;S<_t.length;S+=1){const y=_t[S],_=i.pos.x-y.x,k=i.pos.z-y.z,g=Math.hypot(_,k),U=y.r+i.radius+.1;g<U&&g>.001&&(i.pos.x=y.x+_/g*U,i.pos.z=y.z+k/g*U)}const p=this.terrain.getFloorYAtWorld(i.pos.x,i.pos.z);if(i.pos.y-i.size*.5<p&&(i.pos.y=p+i.size*.5,i.vel.y<-.5?i.vel.y*=-.18:i.vel.y=0,i.vel.x*=.82,i.vel.z*=.82),u>.05&&this.state.scheme!=="baseline"){const S=D((l-r)/(c*2)*.85,-.42,.42),y=D((n-h)/(c*2)*.85,-.42,.42);i.angVel.z+=(S-i.rot.z)*14*t,i.angVel.x+=(y-i.rot.x)*14*t}else i.angVel.z*=.92,i.angVel.x*=.92;i.angVel.multiplyScalar(Math.exp(-3.4*t)),i.rot.addScaledVector(i.angVel,t),i.mesh.position.copy(i.pos),i.mesh.rotation.set(i.rot.x,i.rot.y,i.rot.z)}}_updateSwimmer(t){if(!this.state.swimmer||this.state.scheme==="c"&&this.freezeAmt>.7)return;this.swimmerAngle+=t*.34;const e=this.swimmerAngle,s=-1.1+Math.sin(e)*5.2,o=3.8+Math.sin(e*2)*2.1,a=Math.cos(e)*5.2,i=Math.cos(e*2)*4.2,c=Math.atan2(a,i),l=this.terrain.getFloorYAtWorld(s,o),r=this._sampleWaterHeightAt(s,o),h=Math.max(0,r-l),n=h>.95,m=n?r-.82:l;this.swimmerPos.set(s,m,o),this.swimmerGroup.position.copy(this.swimmerPos),this.swimmerGroup.rotation.y=c,this.swimmerGroup.rotation.x=gt(this.swimmerGroup.rotation.x,n?.52:0,.12);const f=this.simTime*(n?6.5:4.2);if(this.swimArmL.rotation.x=Math.sin(f)*(n?1.15:.55),this.swimArmR.rotation.x=-Math.sin(f)*(n?1.15:.55),this.swimLegL.rotation.x=-Math.sin(f)*(n?.85:.5),this.swimLegR.rotation.x=Math.sin(f)*(n?.85:.5),(this.state.scheme==="a"||this.state.scheme==="c")&&h>.12){this.ripple.disturb(s,o,.14,.42,.24);const u=s-Math.sin(c)*.42,v=o-Math.cos(c)*.42;this.ripple.disturb(u,v,-.09,.36,.18),Math.random()<.28&&this.particles.spawn(s+(Math.random()-.5)*.4,E+.08,o+(Math.random()-.5)*.4,(Math.random()-.5)*1.1,1.1+Math.random()*1,(Math.random()-.5)*1.1,.95,.99,1,.16,.38,-8.5)}}_updateFish(t){const e=this.simTime;for(let s=0;s<this.fishList.length;s+=1){const o=this.fishList[s],a=e*o.speed+o.phase,i=o.cx+Math.sin(a)*o.rx,c=o.cz+Math.sin(a*2)*o.rz,l=o.y+Math.sin(e*1.4+o.phase)*.22,r=Math.cos(a)*o.rx,h=Math.cos(a*2)*o.rz*2;o.group.position.set(i,l,c),o.group.rotation.y=Math.atan2(r,h),o.tail.rotation.y=Math.sin(e*11+o.phase)*.48}}_updateFireAndParticles(t){if(this.state.fireLit){const e=.86+.22*Math.sin(this.simTime*17)+.12*Math.cos(this.simTime*29);if(this.flameOuter.scale.set(.85*e,1.55*e,.85*e),this.flameOuter.rotation.y=this.simTime*2.5,this.flameInner.scale.set(.72*e,1.32*e,.72*e),this.flameInner.rotation.y=-this.simTime*3.2,this.fireLight.intensity=(this.state.time==="night"?12:7.5)*e,this.coalMat.emissiveIntensity=1.8+e*.8,Math.random()<.45&&this.particles.spawn(ft.x+(Math.random()-.5)*.28,ft.y+.55,ft.z+(Math.random()-.5)*.28,(Math.random()-.5)*.35,1.4+Math.random()*1.2,(Math.random()-.5)*.35,1,.58+Math.random()*.35,.18,.14,.65,.8),(this.state.scheme==="b"||this.state.scheme==="c")&&this.voxelFluid.getFireWaterContact()>.08){this.state.fireLit=!1,this.flameOuter.visible=!1,this.flameInner.visible=!1,this.coalMat.emissiveIntensity=0,this.fireLight.intensity=0;for(let s=0;s<44;s+=1)this.particles.spawn(ft.x+(Math.random()-.5)*.7,ft.y+.25+Math.random()*.4,ft.z+(Math.random()-.5)*.7,(Math.random()-.5)*1.2,1.6+Math.random()*2.2,(Math.random()-.5)*1.2,.92,.95,.98,.36+Math.random()*.34,1.4+Math.random()*.9,1.2);this._syncUI(),this._toast("水流已熄灭篝火，升起白烟蒸汽！")}}if(this.state.scheme==="a"||this.state.scheme==="c"){const e=this.state.scheme==="a"?1:D(.18+this.voxelFluid.totalSpill*2.8,0,1.35)*(1-this.freezeAmt);if(this.wfUpperMat.uniforms.uFlowAlpha.value=this.state.scheme==="a"?.92:D(.55+this.voxelFluid.totalSpill*1.4,.25,.95),this.wfLowerMat.uniforms.uFlowAlpha.value=this.state.scheme==="a"?.95:D(e*.92,.08,.95),this.plungeFoamMat.uniforms.uAlpha.value=e*.92,this.plungeFoamMesh.scale.setScalar(.72+e*.42),e>.08){if(this.state.scheme==="c"){let s=!1;for(let o=8;o<=17;o+=1){const a=this.voxelFluid.smoothSpill[o];if(a>.008){const i=rt+o+.5+(Math.random()-.5)*.5,c=D(a*1.9,.08,.38);this.ripple.disturb(i,-.45,c,.65,D(a*2.6,.15,.62)),s=!0}}!s&&!this.state.gateClosed&&Math.random()<.5&&this.ripple.disturb((Math.random()-.5)*1.4,-.5,.12,.55,.22)}else this.ripple.disturb((Math.random()-.5)*1.6,-.5,.22,.65,.42);Math.random()<.65*e&&this.particles.spawn((Math.random()-.5)*2.1,E+.12,-.55+(Math.random()-.5)*.85,(Math.random()-.5)*1.3,.9+Math.random()*1.2*e,.4+Math.random()*.8,.92,.97,1,.38+Math.random()*.32,.95+Math.random()*.55,.75)}}if(this.state.scheme==="c"&&this.boilAmt>.05){const e=Math.ceil(this.boilAmt*3);for(let s=0;s<e;s+=1){const o=-8+Math.random()*16,a=0+Math.random()*9;this.terrain.getFloorYAtWorld(o,a)>=-.3||this.particles.spawn(o,E+.15,a,(Math.random()-.5)*.45,1.2+Math.random()*1.6,(Math.random()-.5)*.45,.95,.97,.99,.32+Math.random()*.36,1.35+Math.random()*.85,.95)}}this.crystalLight.intensity=(this.isUnderwater?14:8.5)+Math.sin(this.simTime*2.4)*2,this.particles.update(t)}_updateUnderwaterAtmosphere(t=!1){const e=bt[this.state.time],s=this.camera.position.x>-10.8&&this.camera.position.x<10.8&&this.camera.position.z>-1.4&&this.camera.position.z<Bt,a=this.state.scheme!=="baseline"&&s&&this.camera.position.y<E-.04;(a!==this.isUnderwater||t)&&(this.isUnderwater=a,this.isUnderwater?(this.scene.fog.color.copy(e.uwFogColor),this.scene.fog.density=e.uwFogBase*gt(1.55,.68,this.state.clarity),this.hemiLight.color.setHex(5425372),this.hemiLight.groundColor.setHex(799815),this.hemiLight.intensity=this.state.time==="night"?.95:1.45):(this.scene.fog.color.copy(e.fogColor),this.scene.fog.density=e.fogDensity,this.hemiLight.color.copy(e.hemiSky),this.hemiLight.groundColor.copy(e.hemiGround),this.hemiLight.intensity=e.hemiIntensity),this.godRayGroup.visible=this.isUnderwater,this.marineSnow.visible=this.isUnderwater);const i=document.getElementById("wl-depth-badge"),c=document.getElementById("wl-live-cam");if(this.isUnderwater){const l=Math.max(0,E-this.camera.position.y).toFixed(1);i&&(i.textContent=this.state.scheme==="b"?`体素水下深度 ${l} m`:`水下深度 ${l} m | 抬头可见 Snell 折射窗口`,i.hidden=!1),c&&(c.textContent=`相机：水下 ${l} m`)}else i&&(i.hidden=!0),c&&(c.textContent="相机：水面之上")}_updateBaselineUniforms(){if(!this.baselineReady||this.state.scheme!=="baseline")return;const t=bt[this.state.time];try{const e=Xe({tick:this.frameTick,seconds:this.simTime,tier:Ft.MEDIUM,sunDirection:{x:t.sunDir.x,y:t.sunDir.y,z:t.sunDir.z},ambientC:22,rain01:0,shelter01:0,wind:{x:1.8,z:1.2},heatC:0}),s={effectiveTier:Ft.MEDIUM,sunColor:{r:t.sunColor.r,g:t.sunColor.g,b:t.sunColor.b},skyColor:{r:t.skyHorizon.r,g:t.skyHorizon.g,b:t.skyHorizon.b},fogColor:{r:t.fogColor.r,g:t.fogColor.g,b:t.fogColor.b},fogDensity:t.fogDensity};this.waterFactory.applySurfaceFrame(e,s),this.basePoolMat.applySurfaceFrame(e,s),this.baseCascadeMat.applySurfaceFrame(e,s)}catch{this.baseSurfaceMat?.uniforms?.uTime&&(this.baseSurfaceMat.uniforms.uTime.value=this.simTime),this.basePoolMat?.uniforms?.uTime&&(this.basePoolMat.uniforms.uTime.value=this.simTime),this.baseCascadeMat?.uniforms?.uTime&&(this.baseCascadeMat.uniforms.uTime.value=this.simTime)}}_renderOpticalPasses(){const t=this.renderer,e=this.scene.fog.color.clone(),s=this.scene.fog.density;this.opticalLagoonMesh.visible=!1,this.cutawaySlabMesh.visible=!1;const o=this.godRayGroup.visible,a=this.marineSnow.visible;if(this.godRayGroup.visible=!1,this.marineSnow.visible=!1,this.sharedUniforms.uClipSign.value=0,this.voxelWaterUniforms.uClipSign.value=0,t.setRenderTarget(this.refractRT),t.clear(),t.render(this.scene,this.camera),this.camera.position.y>=E-.12){const i=bt[this.state.time];this.scene.fog.color.copy(i.fogColor),this.scene.fog.density=i.fogDensity;const c=this.camera.position.x,l=Math.max(E+.08,this.camera.position.y),r=this.camera.position.z,h=new B(0,0,-1).applyQuaternion(this.camera.quaternion),n=new B(c+h.x,2*E-(l+h.y),r+h.z);this.reflectCam.fov=this.camera.fov,this.reflectCam.aspect=this.camera.aspect,this.reflectCam.near=this.camera.near,this.reflectCam.far=this.camera.far,this.reflectCam.position.set(c,2*E-l,r),Math.hypot(h.x,h.z)<.02?this.reflectCam.up.set(0,0,-1):this.reflectCam.up.set(0,1,0),this.reflectCam.lookAt(n),this.reflectCam.updateMatrixWorld(!0),this.reflectCam.updateProjectionMatrix(),this.opticalUniforms.uReflectVP.value.multiplyMatrices(this.reflectCam.projectionMatrix,this.reflectCam.matrixWorldInverse),this.sharedUniforms.uClipY.value=E-.05,this.sharedUniforms.uClipSign.value=1,this.voxelWaterUniforms.uClipY.value=E-.05,this.voxelWaterUniforms.uClipSign.value=1,this.wfUpperMat.uniforms.uClipSign.value=1,this.wfLowerMat.uniforms.uClipSign.value=1,this.particles.material.uniforms.uClipSign.value=1,t.setRenderTarget(this.reflectRT),t.clear(),t.render(this.scene,this.reflectCam),this.sharedUniforms.uClipSign.value=0,this.voxelWaterUniforms.uClipSign.value=0,this.wfUpperMat.uniforms.uClipSign.value=0,this.wfLowerMat.uniforms.uClipSign.value=0,this.particles.material.uniforms.uClipSign.value=0,this.scene.fog.color.copy(e),this.scene.fog.density=s,this.opticalUniforms.uHasReflect.value=1}else this.opticalUniforms.uHasReflect.value=0;this.opticalLagoonMesh.visible=!0,this.cutawaySlabMesh.visible=this.state.cutaway,this.godRayGroup.visible=o,this.marineSnow.visible=a,t.setRenderTarget(null)}_animate(t){requestAnimationFrame(this._animate);const e=Math.min((t-this._lastNow)*.001,.05);if(this._lastNow=t,this.simTime+=e,this.frameTick+=1,this.camLerp){const a=1-Math.exp(-5.8*e);this.camera.position.lerp(this.camLerp.pos,a),this.controls.target.lerp(this.camLerp.target,a),this.camera.position.distanceTo(this.camLerp.pos)<.04&&this.controls.target.distanceTo(this.camLerp.target)<.04&&(this.camera.position.copy(this.camLerp.pos),this.controls.target.copy(this.camLerp.target),this.camLerp=null)}this.controls.update();const s=this.state.scheme==="c"&&this.state.phase==="ice"?1:0,o=this.state.scheme==="c"&&this.state.phase==="boil"?1:0;if(this.freezeAmt=gt(this.freezeAmt,s,1-Math.exp(-3.6*e)),this.boilAmt=gt(this.boilAmt,o,1-Math.exp(-3.6*e)),this.sharedUniforms.uTime.value=this.simTime,this.sharedUniforms.uFreezeAmt.value=this.freezeAmt,this.opticalUniforms.uTime.value=this.simTime,this.opticalUniforms.uFreezeAmt.value=this.freezeAmt,this.opticalUniforms.uBoilAmt.value=this.boilAmt,this.voxelWaterUniforms.uFreezeAmt.value=this.freezeAmt,this.voxelWaterUniforms.uBoilAmt.value=this.boilAmt,this.wfUpperMat.uniforms.uFreezeAmt.value=this.freezeAmt,this.wfLowerMat.uniforms.uFreezeAmt.value=this.freezeAmt,this.cutawaySlabUniforms.uFreezeAmt.value=this.freezeAmt,(this.state.scheme==="a"||this.state.scheme==="c")&&this.ripple.step(e,this.freezeAmt),this.state.scheme==="b"||this.state.scheme==="c"){const a=this.state.scheme==="c";this.voxelFluid.step(e,a,this.freezeAmt,!0),this.voxelFluid.rebuildMesh(a,this.state.cutaway)}if(this._updateSwimmer(e),this._updateBodies(e),this._updateFish(e),this._updateFireAndParticles(e),this._updateUnderwaterAtmosphere(!1),this._updateBaselineUniforms(),this.marineSnow.visible&&(this.marineSnow.position.y=Math.sin(this.simTime*.5)*.25,this.marineSnow.rotation.y=this.simTime*.03),(this.state.scheme==="a"||this.state.scheme==="c")&&this._renderOpticalPasses(),this.renderer.render(this.scene,this.camera),this.fpsAccum+=e,this.fpsFrames+=1,this.fpsAccum>=.35||this.frameTick===2||this.frameTick===5){const a=this.fpsAccum>.02?Math.round(this.fpsFrames/this.fpsAccum):60,i=document.getElementById("wl-fps"),c=document.getElementById("wl-draws"),l=document.getElementById("wl-tris"),r=document.getElementById("wl-live-flow");if(i&&(i.textContent=String(a)),c&&(c.textContent=String(this.renderer.info.render.calls)),l&&(l.textContent=Je(this.renderer.info.render.triangles)),r){const h=this.state.scheme==="c"?(this.voxelFluid.totalSpill*3).toFixed(2):this.state.scheme==="b"?"体素直连":this.state.scheme==="a"?"1.00":"静态";r.textContent=`溢流：${h}`}this.fpsAccum=0,this.fpsFrames=0}}};F(te,"WaterLabApp");let Xt=te;new Xt;
