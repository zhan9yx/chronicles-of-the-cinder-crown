var $e=Object.defineProperty;var U=(E,t)=>$e(E,"name",{value:t,configurable:!0});import"./modulepreload-polyfill-BdX5DvLD.js";import{V as K,q as R,I as Ht,Y as Qe,v as Je,W as ti,a as ei,A as ii,b as si,P as De,O as oi,S as ai,x as ri,H as ni,D as Ue,M as V,n as He,a7 as St,p as li,e as zt,l as yt,d as gt,ad as re,g as Te,ae as ke,t as Ct,i as Kt,a3 as ci,a5 as hi,k as ui,X as qe,a6 as pe,o as Q,C as fe,aj as mi,ak as fi,al as di,a9 as pi,B as Nt,a8 as Ce,am as Le,Z as Be,an as Ee,ao as Ut,ap as vi,aq as gi,ar as wi,F as Bt,as as Xe,at as Ke,a4 as ft,au as Ne,av as Ze}from"./vendor-three-DpCdWH8B.js";import{S as Jt}from"./ShaderQuality-CWtXtM9m.js";import{f as Ge,a as yi}from"./FixtureWaterMaterial-OskUTVcx.js";import{c as xi,W as bi}from"./WaterShaderFactory-Bowmokkz.js";const Y=24,mt=16,vt=24,Mt=-12,rt=-7,xt=-12,q=-.18,et=22,te=xt+et,Si=128,Lt=-11,qt=11,Ft=-1.5,ee=10,Pt=qt-Lt,_t=ee-Ft,tt=0,Xt=1,ie=2,Rt=3,ce=4,Dt=5,ve=6,ge=7,J=8,he=9,je=10,Ve={[Xt]:[9147542,8358027,9805472,7765890],[ie]:[5792617,5200480,6450804,4673879],[Rt]:[7243117,6519395,8032372,6058589],[ce]:[7182675,6458697,7906396,5997636],[Dt]:[14864292,14337690,15259568,13811089],[ve]:[10922391,10001804,11645856,9278340],[ge]:[3886426,3359824,4478820,2964551],[J]:[12104355,11314838,12762288,10656909],[he]:[12881754,12091982,13539942,11368260],[je]:[7227179,6438436,7950386,5846816]},Ye=[[11,9,10],[12,9,10]],Et={gx:16,gy:9,gz:8},Wt=new K(Mt+Et.gx+.5,rt+Et.gy+.02,xt+Et.gz+.5),Zt=[{x:4.8,z:2.8,r:.72,yMin:-4.2,yMax:2.85},{x:-3.8,z:3.2,r:.65,yMin:-4.2,yMax:1.95}],ne={baseline:{title:"对照：当前仓库方案",body:"直接调用仓库真实 WaterShaderFactory（MEDIUM）与 FixtureWaterMaterial（pool/cascade）。无深度缓冲折射、无真实倒影、无水下焦散与水下过渡、无交互流体物理，便于直观对比。"},a:{title:"方案 A：光学连续水体 + 2.5D 涟漪场",body:"非 MSAA 深度缓冲重建真实水深，Beer-Lambert 指数吸收 + 防渗色折射 + 半分辨率平面倒影 + 双层投影焦散 + 岸线泡沫；CPU 128x128 浅水波纹场驱动实时涟漪与精准浮力，并支持无缝潜入水下与 Snell 窗口。"},b:{title:"方案 B：阶梯体素容积水 + 细胞自动机",body:"24x16x24 质量守恒 3D 体素流体网格（垂直下落 + 四邻域扩散）与隐藏内部面的动态重网格。支持全场景筑坝拆坝、倒一桶水、开合闸门、淹没熄灭篝火，以及浮箱随体素水位抬升。"},c:{title:"方案 C：混合世界水体（推荐）",body:"宏观潟湖采用真实深度吸收、折射、平面倒影、投影焦散与 2.5D 涟漪浮力；上中层泉池与水渠采用 3D 体素细胞自动机并平滑光学着色，实时溢流边缘检测驱动重力抛物线瀑布、落水白沫与涟漪，支持筑坝断流、改道与结冰/沸腾相变。"}},Oe={orbit:"拖拽旋转视角，滚轮缩放，可自由潜入水面以下；按住 Shift 点击湖面直接拨水",ripple:"点击或拖拽湖面激起实时扩散涟漪与泡沫（右键拖拽仍可旋转视角）",drop:"点击湖面任意位置抛入新的木箱、浮桶、灯笼或沉石（右键拖拽可旋转）",dam:"点击上中层水渠或地面放置/拆除橙褐色筑坝石块，堵住或改道水流",pour:"点击任意体素格点倒入大量水体（倒在右侧篝火旁可熄灭火焰并冒出蒸汽）"},Ot={noon:{sunDir:new K(.56,.72,.42).normalize(),sunColor:new R(16774628),sunIntensity:2.35,hemiSky:new R(9357554),hemiGround:new R(5984836),hemiIntensity:1.05,fillColor:new R(9097448),fillIntensity:.42,skyZenith:new R(2584499),skyHorizon:new R(12181490),skyGround:new R(4942458),sunGlow:new R(16774095),fogColor:new R(12115184),fogDensity:.0085,uwFogColor:new R(809843),uwFogBase:.048,shallowScatter:new R(2802872),deepScatter:new R(405327),ambientLight:new R(10208472),keyIrradiance:1,lightLevel:1,causticScale:1,specScale:1,nightFactor:0,stars:0,exposure:1.08},dusk:{sunDir:new K(.78,.24,-.58).normalize(),sunColor:new R(16757872),sunIntensity:2.15,hemiSky:new R(15112312),hemiGround:new R(3879226),hemiIntensity:.85,fillColor:new R(8153730),fillIntensity:.22,skyZenith:new R(2372700),skyHorizon:new R(15900525),skyGround:new R(3812403),sunGlow:new R(16763776),fogColor:new R(14259826),fogDensity:.011,uwFogColor:new R(1065298),uwFogBase:.056,shallowScatter:new R(2988948),deepScatter:new R(533306),ambientLight:new R(10252908),keyIrradiance:.74,lightLevel:.62,causticScale:.52,specScale:.88,nightFactor:.28,stars:.25,exposure:1.04},night:{sunDir:new K(-.42,.62,-.66).normalize(),sunColor:new R(10010354),sunIntensity:.64,hemiSky:new R(2967666),hemiGround:new R(1253166),hemiIntensity:.56,fillColor:new R(3428988),fillIntensity:.16,skyZenith:new R(198678),skyHorizon:new R(1056824),skyGround:new R(396568),sunGlow:new R(11455218),fogColor:new R(858928),fogDensity:.0115,uwFogColor:new R(267556),uwFogBase:.054,shallowScatter:new R(735306),deepScatter:new R(134166),ambientLight:new R(3100020),keyIrradiance:.18,lightLevel:.14,causticScale:.11,specScale:.24,nightFactor:1,stars:1,exposure:1.04}},le={overview:{pos:new K(17.8,13.8,22.8),target:new K(0,-.3,.2),cutaway:null},reflection:{pos:new K(7.2,1.35,8.9),target:new K(-.9,1.35,-3.8),cutaway:null},waterfall:{pos:new K(5.6,3.6,5.4),target:new K(.5,1.8,-2.5),cutaway:null},underwater:{pos:new K(.4,-4.4,8.9),target:new K(.4,.1,1.8),cutaway:null},dam:{pos:new K(5.8,11.2,4.8),target:new K(.9,2.8,-4.8),cutaway:null},cutaway:{pos:new K(0,.25,22.2),target:new K(0,-2,2.4),cutaway:!0}};function $(E,t,e){let i=E*374761393+t*668265263+e*2147483647|0;return i=i^i>>13|0,i=Math.imul(i,1274126177),((i^i>>16)>>>0)/4294967295}U($,"hash3");function F(E,t,e){return E<t?t:E>e?e:E}U(F,"clamp");function k(E,t,e){return E+(t-E)*e}U(k,"lerp");function z(E,t,e){return E+e*Y+t*Y*vt}U(z,"vIndex");function Tt(E,t,e){return E>=0&&E<Y&&t>=0&&t<mt&&e>=0&&e<vt}U(Tt,"inGrid");function Mi(E){return E>=1e5?`${Math.round(E/1e3)}k`:E>=1e4?`${(E/1e3).toFixed(1)}k`:E>=1e3?`${(E/1e3).toFixed(1)}k`:String(E)}U(Mi,"formatTris");function de(E){if(!E||"focusGroup"in HTMLElement.prototype)return;const t=U(()=>Array.from(E.querySelectorAll("button:not([hidden])")),"getItems");U(()=>{const i=t(),o=Math.max(0,i.findIndex(r=>r.getAttribute("aria-pressed")==="true"));i.forEach((r,s)=>{r.tabIndex=s===o?0:-1})},"syncInitial")(),E.addEventListener("focusin",i=>{const o=t();o.includes(i.target)&&o.forEach(r=>{r.tabIndex=r===i.target?0:-1})}),E.addEventListener("keydown",i=>{const o=t(),r=o.indexOf(document.activeElement);if(r<0)return;const s=E.getAttribute("aria-orientation")==="vertical",c=getComputedStyle(E).direction==="rtl";let l=-1;i.key==="Home"?l=0:i.key==="End"?l=o.length-1:s&&i.key==="ArrowDown"?l=(r+1)%o.length:s&&i.key==="ArrowUp"?l=(r-1+o.length)%o.length:!s&&i.key==="ArrowRight"?l=(r+(c?-1:1)+o.length)%o.length:!s&&i.key==="ArrowLeft"&&(l=(r+(c?1:-1)+o.length)%o.length),l>=0&&(i.preventDefault(),o[l].focus())})}U(de,"installToolbarFocusFallback");const Fe=class Fe{constructor(){this.n=Si;const t=this.n*this.n;this.prev=new Float32Array(t),this.curr=new Float32Array(t),this.next=new Float32Array(t),this.foam=new Float32Array(t),this.solid=new Uint8Array(t),this.texData=new Uint8Array(t*4),this.texture=new Xe(this.texData,this.n,this.n,Ke),this.texture.minFilter=Ut,this.texture.magFilter=Ut,this.texture.wrapS=Ne,this.texture.wrapT=Ne,this.texture.needsUpdate=!0,this._accum=0}bakeSolidMask(t){const e=this.n;for(let i=0;i<e;i+=1){const o=Ft+(i+.5)/e*_t;for(let r=0;r<e;r+=1){const s=Lt+(r+.5)/e*Pt;let c=0;const l=Math.floor(s-Mt),a=Math.floor(o-xt);if(l<1||l>=Y-1||a<11||a>=et)c=1;else if(t.getTopY(l,a)>=q-.05)c=1;else for(let n=0;n<Zt.length;n+=1){const m=Zt[n];if(Math.hypot(s-m.x,o-m.z)<m.r+.08){c=1;break}}this.solid[r+i*e]=c}}}clear(){this.prev.fill(0),this.curr.fill(0),this.next.fill(0),this.foam.fill(0),this.uploadTexture()}disturb(t,e,i=.22,o=.55,r=0){const s=this.n,c=(t-Lt)/Pt,l=(e-Ft)/_t;if(c<0||c>1||l<0||l>1)return;const a=c*s,n=l*s,m=Math.max(1,Math.ceil(o/Pt*s)),h=Math.max(1,Math.ceil(o/_t*s)),u=Math.max(1,Math.floor(a-m)),f=Math.min(s-2,Math.ceil(a+m)),v=Math.max(1,Math.floor(n-h)),A=Math.min(s-2,Math.ceil(n+h));for(let S=v;S<=A;S+=1){const C=(S-n)/h;for(let _=u;_<=f;_+=1){const d=(_-a)/m,b=d*d+C*C;if(b>=1)continue;const p=_+S*s;if(this.solid[p])continue;const g=Math.cos(Math.sqrt(b)*Math.PI*.5),w=g*g;this.curr[p]=F(this.curr[p]+i*w,-.55,.55),r>0&&(this.foam[p]=F(this.foam[p]+r*w,0,1))}}}step(t,e=0){const i=.016666666666666666;this._accum=Math.min(this._accum+t,.08);const o=k(.985,.72,e),r=.21*(1-e*.92),s=this.n;for(;this._accum>=i;){this._accum-=i;const{prev:c,curr:l,next:a,foam:n,solid:m}=this;for(let h=1;h<s-1;h+=1){const u=h*s;for(let f=1;f<s-1;f+=1){const v=u+f;if(m[v]){a[v]=0,n[v]*=.85;continue}const A=l[v],S=m[v-1]?A*.85:l[v-1],C=m[v+1]?A*.85:l[v+1],_=m[v-s]?A*.85:l[v-s],d=m[v+s]?A*.85:l[v+s],b=S+C+_+d-4*A;let p=(2*A-c[v]+r*b)*o;a[v]=F(p,-.55,.55),n[v]*=.966}}this.prev=l,this.curr=a,this.next=c}this.uploadTexture()}uploadTexture(){const t=this.n,{curr:e,foam:i,texData:o}=this;for(let r=0;r<t;r+=1){const s=r>0?r-1:r,c=r<t-1?r+1:r,l=r*t;for(let a=0;a<t;a+=1){const n=a>0?a-1:a,m=a<t-1?a+1:a,h=l+a,u=e[h],f=(e[l+m]-e[l+n])*2.4,v=(e[c*t+a]-e[s*t+a])*2.4,A=h*4;o[A]=F(Math.round((.5+u*1.8)*255),0,255),o[A+1]=F(Math.round((.5+f)*255),0,255),o[A+2]=F(Math.round((.5+v)*255),0,255),o[A+3]=F(Math.round(i[h]*255),0,255)}}this.texture.needsUpdate=!0}sample(t,e){const i=this.n,o=(t-Lt)/Pt*(i-1),r=(e-Ft)/_t*(i-1);if(o<0||o>=i-1||r<0||r>=i-1)return{h:0,dhdx:0,dhdz:0};const s=o|0,c=r|0,l=o-s,a=r-c,n=s+c*i,m=this.curr[n],h=this.curr[n+1],u=this.curr[n+i],f=this.curr[n+i+1],v=m+(h-m)*l,A=u+(f-u)*l,S=v+(A-v)*a,C=((h-m)*(1-a)+(f-u)*a)*(i/Pt),_=((u-m)*(1-l)+(f-h)*l)*(i/_t);return{h:S,dhdx:C,dhdz:_}}dispose(){this.texture.dispose()}};U(Fe,"RippleField2D");let we=Fe;const Ai=[{dir:[0,1,0],corners:[{pos:[0,1,1],ao:[[-1,1,0],[0,1,1],[-1,1,1]]},{pos:[1,1,1],ao:[[1,1,0],[0,1,1],[1,1,1]]},{pos:[1,1,0],ao:[[1,1,0],[0,1,-1],[1,1,-1]]},{pos:[0,1,0],ao:[[-1,1,0],[0,1,-1],[-1,1,-1]]}]},{dir:[0,-1,0],corners:[{pos:[0,0,0],ao:[[-1,-1,0],[0,-1,-1],[-1,-1,-1]]},{pos:[1,0,0],ao:[[1,-1,0],[0,-1,-1],[1,-1,-1]]},{pos:[1,0,1],ao:[[1,-1,0],[0,-1,1],[1,-1,1]]},{pos:[0,0,1],ao:[[-1,-1,0],[0,-1,1],[-1,-1,1]]}]},{dir:[1,0,0],corners:[{pos:[1,0,1],ao:[[1,-1,0],[1,0,1],[1,-1,1]]},{pos:[1,0,0],ao:[[1,-1,0],[1,0,-1],[1,-1,-1]]},{pos:[1,1,0],ao:[[1,1,0],[1,0,-1],[1,1,-1]]},{pos:[1,1,1],ao:[[1,1,0],[1,0,1],[1,1,1]]}]},{dir:[-1,0,0],corners:[{pos:[0,0,0],ao:[[-1,-1,0],[-1,0,-1],[-1,-1,-1]]},{pos:[0,0,1],ao:[[-1,-1,0],[-1,0,1],[-1,-1,1]]},{pos:[0,1,1],ao:[[-1,1,0],[-1,0,1],[-1,1,1]]},{pos:[0,1,0],ao:[[-1,1,0],[-1,0,-1],[-1,1,-1]]}]},{dir:[0,0,1],corners:[{pos:[0,0,1],ao:[[-1,0,1],[0,-1,1],[-1,-1,1]]},{pos:[1,0,1],ao:[[1,0,1],[0,-1,1],[1,-1,1]]},{pos:[1,1,1],ao:[[1,0,1],[0,1,1],[1,1,1]]},{pos:[0,1,1],ao:[[-1,0,1],[0,1,1],[-1,1,1]]}]},{dir:[0,0,-1],corners:[{pos:[1,0,0],ao:[[1,0,-1],[0,-1,-1],[1,-1,-1]]},{pos:[0,0,0],ao:[[-1,0,-1],[0,-1,-1],[-1,-1,-1]]},{pos:[0,1,0],ao:[[-1,0,-1],[0,1,-1],[-1,1,-1]]},{pos:[1,1,0],ao:[[1,0,-1],[0,1,-1],[1,1,-1]]}]}],Ci=[.46,.66,.84,1],ze=class ze{constructor(){this.voxels=new Uint8Array(Y*mt*vt),this.gateClosed=!1,this.buildInitialLayout()}get(t,e,i){return Tt(t,e,i)?this.voxels[z(t,e,i)]:tt}set(t,e,i,o){Tt(t,e,i)&&(this.voxels[z(t,e,i)]=o)}isSolid(t,e,i){return this.get(t,e,i)!==tt}fillBox(t,e,i,o,r,s,c){for(let l=i;l<=o;l+=1)for(let a=r;a<=s;a+=1)for(let n=t;n<=e;n+=1)this.set(n,l,a,c)}fillCol(t,e,i,o,r=Xt,s=ie){for(let c=0;c<=i&&c<mt;c+=1)c===i?this.set(t,c,e,o):c>=i-1?this.set(t,c,e,r):this.set(t,c,e,s)}getTopY(t,e){const i=F(t,0,Y-1),o=F(e,0,vt-1);for(let r=mt-1;r>=0;r-=1)if(this.voxels[z(i,r,o)]!==tt)return rt+r+1;return rt+.15}getFloorYAtWorld(t,e){const i=Math.floor(t-Mt),o=Math.floor(e-xt);return this.getTopY(i,o)}buildInitialLayout(){this.voxels.fill(tt),this.gateClosed=!1;for(let t=0;t<vt;t+=1)for(let e=0;e<Y;e+=1)if(t<11){let i=11;(e<=5||e>=18)&&(i=12+(t<4?2:t<7?1:0)),e<=3&&t<=3&&(i=14),e>=20&&t<=3&&(i=13),t>=7&&e<=7&&(i=10),t>=7&&e>=18&&(i=10-Math.max(0,t-8)),t>=9&&e<=5&&(i=8),t>=9&&e>=19&&(i=8);const o=i>=12?$(e,i,t)>.25?ce:Rt:$(e,i,t)>.4?Rt:ce;this.fillCol(e,t,i,o)}else if(t<et){let i=2,o=ve;e<=1?(i=t<16?8:7,o=t<14?ce:Dt):e<=3&&t<=19?(i=6,o=Dt):e<=5&&t<=18?(i=5,o=Dt):e===6&&t<=17&&(i=4,o=Dt),e>=22?(i=t<16?8:7,o=t<15?Rt:Xt):e>=20&&t<=18?(i=6,o=Xt):e>=17&&t<=16?(i=5,o=$(e,5,t)>.45?Dt:Rt):e>=16&&t<=17&&(i=4,o=ve);const r=(e-13)/5.2,s=(t-19)/3.4,c=r*r+s*s;e>=7&&e<=19&&t>=15&&c<1.15?(i=c<.58?-1:0,o=ge):e>=6&&e<=19&&t>=18&&(i=Math.min(i,1),o=ge),i>=0&&this.fillCol(e,t,i,o,o===Dt?Dt:ie)}else{const i=t===et;let o=6;e<=3||e>=20?o=7:e>=8&&e<=15&&t===et+1&&(o=6),this.fillCol(e,t,o,e>=4&&e<=19?Xt:Rt)}this.fillBox(8,15,0,10,1,6,ie),this.fillBox(8,15,11,15,1,6,tt),this.fillBox(8,15,11,12,1,1,J),this.fillBox(8,8,11,12,1,6,J),this.fillBox(15,15,11,12,1,6,J),this.fillBox(8,15,11,11,6,6,J),this.fillBox(8,10,12,12,6,6,J),this.fillBox(13,15,12,12,6,6,J),this.fillBox(9,14,10,10,2,5,J),this.fillBox(11,12,11,12,6,6,tt),this.fillBox(11,12,10,10,6,6,J),this.fillBox(10,13,13,13,1,1,J),this.fillBox(11,12,14,14,1,1,J),this.fillBox(11,12,12,12,2,2,tt),this.fillBox(7,7,13,15,2,6,tt),this.fillBox(16,16,13,15,2,6,tt),this.fillBox(8,18,0,8,7,10,ie),this.fillBox(8,18,9,15,7,10,tt),this.fillBox(9,14,8,8,7,9,J),this.fillBox(8,8,9,10,7,10,J),this.fillBox(9,14,9,10,10,10,J),this.fillBox(11,12,9,10,10,10,tt),this.fillBox(11,12,8,8,10,10,J),this.fillBox(15,15,9,10,7,10,J),this.set(15,10,8,tt),this.fillBox(16,17,8,8,7,9,J),this.set(18,9,7,Rt),this.set(18,9,8,Rt),this.set(2,8,14,J),this.set(2,8,15,J),this.set(3,7,14,J),this.set(3,7,15,J),this.set(4,6,14,J),this.set(4,6,15,J),this.set(5,5,14,J),this.set(5,5,15,J),this.fillBox(9,14,3,7,11,11,tt)}setGateClosed(t){this.gateClosed=!!t;for(let e=0;e<Ye.length;e+=1){const[i,o,r]=Ye[e];this.set(i,o,r,this.gateClosed?je:tt)}}buildGeometry(t){const e=[],i=[],o=[],r=[],s=new R,c=t?et:0,l=t?vt-1:et-1;for(let n=0;n<mt;n+=1)for(let m=c;m<=l;m+=1)for(let h=0;h<Y;h+=1){const u=this.voxels[z(h,n,m)];if(u===tt)continue;const f=Ve[u]||Ve[Xt],v=$(h,n,m);s.setHex(f[Math.floor(v*f.length)%f.length]);for(let A=0;A<6;A+=1){const S=Ai[A],C=h+S.dir[0],_=n+S.dir[1],d=m+S.dir[2];if(!(!t&&d===et||t&&d===et-1)&&Tt(C,_,d)&&this.voxels[z(C,_,d)]!==tt||_<0)continue;const p=e.length/3,g=[];for(let w=0;w<4;w+=1){const x=S.corners[w];e.push(Mt+h+x.pos[0],rt+n+x.pos[1],xt+m+x.pos[2]),i.push(S.dir[0],S.dir[1],S.dir[2]);const[D,T,B]=x.ao,y=this.isSolid(h+D[0],n+D[1],m+D[2])?1:0,M=this.isSolid(h+T[0],n+T[1],m+T[2])?1:0,P=this.isSolid(h+B[0],n+B[1],m+B[2])?1:0,L=y&&M?0:3-(y+M+P),I=Ci[L];g.push(I);const W=S.dir[1]>0?1.03:S.dir[1]<0?.72:S.dir[0]!==0?.9:.95;o.push(s.r*I*W,s.g*I*W,s.b*I*W)}g[0]+g[2]>g[1]+g[3]?r.push(p,p+1,p+2,p,p+2,p+3):r.push(p+1,p+2,p+3,p+1,p+3,p)}}const a=new Nt;return a.setAttribute("position",new Bt(e,3)),a.setAttribute("normal",new Bt(i,3)),a.setAttribute("color",new Bt(o,3)),a.setIndex(r),a.computeBoundingSphere(),a}};U(ze,"VoxelTerrain");let ye=ze;const We=class We{constructor(t){this.terrain=t;const e=Y*mt*vt;this.mass=new Float32Array(e),this.delta=new Float32Array(e),this.flow=new Float32Array(e),this.wetVal=new Float32Array(Y*vt),this.wetMaxY=new Float32Array(Y*vt).fill(rt-2),this.wetBytes=new Uint8Array(Y*vt*4),this.wetTexture=new Xe(this.wetBytes,Y,vt,Ke),this.wetTexture.minFilter=Ut,this.wetTexture.magFilter=Ut,this.wetTexture.needsUpdate=!0,this.spillByX=new Float32Array(Y),this.smoothSpill=new Float32Array(Y),this.totalSpill=0;const i=16e3;this.posArr=new Float32Array(i*4*3),this.normArr=new Float32Array(i*4*3),this.metaArr=new Float32Array(i*4*4),this.flowVecArr=new Float32Array(i*4*2),this.idxArr=new Uint32Array(i*6),this.geometry=new Nt,this.posAttr=new Q(this.posArr,3),this.normAttr=new Q(this.normArr,3),this.metaAttr=new Q(this.metaArr,4),this.flowVecAttr=new Q(this.flowVecArr,2),this.posAttr.setUsage(ft),this.normAttr.setUsage(ft),this.metaAttr.setUsage(ft),this.flowVecAttr.setUsage(ft),this.geometry.setAttribute("position",this.posAttr),this.geometry.setAttribute("normal",this.normAttr),this.geometry.setAttribute("aWaterMeta",this.metaAttr),this.geometry.setAttribute("aFlowVec",this.flowVecAttr),this.geometry.setIndex(new Q(this.idxArr,1)),this.geometry.setDrawRange(0,0),this.maxQuads=i,this._accum=0,this.smoothUpperSpill=0,this.smoothMidSpill=0,this.upperWaterY=4.58,this.midWaterY=2.48,this.upperLipY=4.28,this.midLipY=2.26,this.upperAmt=1,this.midAmt=1,this.suppressedChute=new Uint8Array(Y*mt*vt),this.suppressedLipMask=new Uint8Array(Y*mt*vt),this.detectedRibbons=[]}clearAll(){this.mass.fill(0),this.delta.fill(0),this.flow.fill(0),this.spillByX.fill(0),this.smoothSpill.fill(0),this.totalSpill=0,this.smoothUpperSpill=0,this.smoothMidSpill=0}drainUpper(){for(let t=7;t<mt;t+=1)for(let e=0;e<11;e+=1)for(let i=0;i<Y;i+=1)this.mass[z(i,t,e)]=0}seedUpperPools(){for(let t=2;t<=5;t+=1)for(let e=9;e<=14;e+=1){const i=z(e,11,t);this.terrain.voxels[i]||(this.mass[i]=.72)}for(let t=7;t<=9;t+=1)for(let e=9;e<=14;e+=1){const i=z(e,9,t);this.terrain.voxels[i]||(this.mass[i]=.58)}for(let t=2;t<=10;t+=1)for(let e=9;e<=14;e+=1){const i=e+t*Y;this.wetVal[i]=.78,this.wetMaxY[i]=t<=6?4.65:2.65}}fillLagoonVoxel(){for(let t=0;t<=6;t+=1)for(let e=11;e<et;e+=1)for(let i=1;i<Y-1;i+=1){const o=z(i,t,e);this.terrain.voxels[o]||(this.mass[o]=t===6?.82:1)}}clearLagoonVoxel(){for(let t=0;t<=6;t+=1)for(let e=11;e<vt;e+=1)for(let i=0;i<Y;i+=1)this.mass[z(i,t,e)]=0}pourAt(t,e,i,o=4.2){const r=[[0,0,0,.45],[1,0,0,.14],[-1,0,0,.14],[0,0,1,.14],[0,0,-1,.13],[0,1,0,.25]];for(let s=0;s<r.length;s+=1){const[c,l,a,n]=r[s],m=t+c,h=e+l,u=i+a;if(!Tt(m,h,u)||u>=et)continue;const f=z(m,h,u);this.terrain.voxels[f]===tt&&(this.mass[f]=Math.min(1,this.mass[f]+o*n))}}isSolidBarrier(t,e,i){return t<0||t>=Y||i<0||i>=et||e<0?!0:e>=mt?!1:this.terrain.voxels[z(t,e,i)]!==tt}step(t,e,i=0,o=!0){if(i>.85){this.totalSpill*=.85;for(let g=0;g<Y;g+=1)this.smoothSpill[g]*=.85;return}const r=1/45;this._accum=Math.min(this._accum+t,.09);const{mass:s,delta:c,flow:l}=this,a=e?7:0;for(;this._accum>=r;){if(this._accum-=r,c.fill(0),this.spillByX.fill(0),o){const g=.095*(1-i);for(let w=11;w<=12;w+=1){const x=z(w,11,2);this.terrain.voxels[x]===tt&&(s[x]=Math.min(1,s[x]+g))}}for(let g=a;g<mt;g+=1)for(let w=0;w<et;w+=1)for(let x=0;x<Y;x+=1){const D=z(x,g,w);if(this.terrain.voxels[D]!==tt){s[D]=0,l[D]=0;continue}let T=s[D];if(l[D]*=.82,T<.001)continue;if(e&&g===7&&w>=11){const W=T*.52;c[D]-=W,this.spillByX[x]+=W,l[D]=Math.min(1,l[D]+W*4);continue}let B=0;if(g>0&&!this.isSolidBarrier(x,g-1,w)){const W=z(x,g-1,w),G=e&&g===7&&w>=11?1:Math.max(0,1-s[W]);if(G>5e-4){const O=Math.min(T,G,.78);c[D]-=O,e&&g===7?this.spillByX[x]+=O:(c[W]+=O,l[W]=Math.min(1,l[W]+O*2.4)),T-=O,B+=O}}if(T<.002){l[D]=Math.min(1,l[D]+B*2.2);continue}let y=0;const M=this.isSolidBarrier(x+1,g,w)?0:Math.max(0,T-s[z(x+1,g,w)]),P=this.isSolidBarrier(x-1,g,w)?0:Math.max(0,T-s[z(x-1,g,w)]),L=this.isSolidBarrier(x,g,w+1)?0:Math.max(0,T-s[z(x,g,w+1)]),I=this.isSolidBarrier(x,g,w-1)?0:Math.max(0,T-s[z(x,g,w-1)]);if(y=M+P+L+I,y>.004){const W=Math.min(T*.62,y*.24),G=W/y;M>0&&(c[z(x+1,g,w)]+=M*G),P>0&&(c[z(x-1,g,w)]+=P*G),L>0&&(c[z(x,g,w+1)]+=L*G),I>0&&(c[z(x,g,w-1)]+=I*G),c[D]-=W,B+=W}l[D]=Math.min(1,l[D]+B*3.1)}for(let g=0;g<s.length;g+=1)if(this.terrain.voxels[g]!==tt)s[g]=0;else{let w=s[g]+c[g];w<4e-4?w=0:w>1&&(w=1),s[g]=w}if(!e)for(let g=12;g<et;g+=1)for(let w=2;w<Y-2;w+=1){const x=z(w,7,g);s[x]>.35&&(s[x]*=.96)}}let n=0;for(let g=0;g<Y;g+=1)this.smoothSpill[g]=k(this.smoothSpill[g],this.spillByX[g],.14),n+=this.smoothSpill[g];this.totalSpill=k(this.totalSpill,n,.12);let m=0;for(let g=2;g<=5;g+=1)for(let w=9;w<=14;w+=1)m+=s[z(w,11,g)]+s[z(w,12,g)];let h=0;for(let g=7;g<=9;g+=1)for(let w=9;w<=14;w+=1)h+=s[z(w,9,g)]+s[z(w,10,g)];const u=m/24,f=h/18,v=(s[z(11,11,6)]+s[z(12,11,6)])*.5,A=(l[z(11,11,6)]+l[z(12,11,6)])*.5,S=(s[z(11,9,10)]+s[z(12,9,10)])*.5,C=(l[z(11,9,10)]+l[z(12,9,10)])*.5,_=this.terrain.isSolid(11,11,6)&&this.terrain.isSolid(12,11,6),d=this.terrain.isSolid(11,9,10)&&this.terrain.isSolid(12,9,10),b=_?0:F(v*2.2+A*.9,0,1.4),p=d?0:F(S*2.2+C*.9+n*2.8,0,1.4);this.smoothUpperSpill=k(this.smoothUpperSpill,b,.14),this.smoothMidSpill=k(this.smoothMidSpill,p,.14),this.upperAmt=k(this.upperAmt,F(u*2.1,0,1),.16),this.midAmt=k(this.midAmt,F(f*2.1,0,1),.16),this.upperWaterY=k(this.upperWaterY,4+F(u,.08,1.15),.16),this.midWaterY=k(this.midWaterY,2+F(f,.08,1.15),.16),this.upperLipY=k(this.upperLipY,4+F(v,.08,.65),.16),this.midLipY=k(this.midLipY,2+F(S,.08,.65),.16),this._updateWetness(t)}_updateWetness(t){const{wetVal:e,wetMaxY:i,wetBytes:o,mass:r}=this,s=t*.055;for(let l=0;l<e.length;l+=1)e[l]=Math.max(0,e[l]-s);const c=U((l,a,n)=>{if(l<0||l>=Y||a<0||a>=vt)return;const m=l+a*Y;e[m]=Math.min(1,e[m]+t*2.8),n>i[m]&&(i[m]=n)},"touch");for(let l=7;l<mt;l+=1)for(let a=0;a<et;a+=1)for(let n=0;n<Y;n+=1){const m=r[z(n,l,a)];if(m>.05){const h=rt+l+F(m,.12,.95)+.06;c(n,a,h),c(n+1,a,h-.1),c(n-1,a,h-.1),c(n,a+1,h-.1),c(n,a-1,h-.1)}}for(let l=0;l<e.length;l+=1){const a=l*4;o[a]=F(Math.round(e[l]*255),0,255),o[a+1]=F(Math.round((i[l]-rt)/mt*255),0,255),o[a+2]=0,o[a+3]=255,e[l]<=.01&&(i[l]=rt-2)}this.wetTexture.needsUpdate=!0}sampleWaterSurfaceY(t,e){const i=F(Math.floor(t-Mt),0,Y-1),o=F(Math.floor(e-xt),0,et-1);for(let r=mt-1;r>=0;r-=1){const s=this.mass[z(i,r,o)];if(s>.04)return rt+r+F(s,.08,1)}return rt-5}getFireWaterContact(){const{gx:t,gy:e,gz:i}=Et;let o=this.mass[z(t,e,i)];return o=Math.max(o,this.mass[z(t-1,e,i)]*.7),o=Math.max(o,this.mass[z(t,e,i-1)]*.7),o=Math.max(o,this.mass[z(t,e,i+1)]*.7),o=Math.max(o,this.mass[z(t,e+1,i)]*.9),o}sampleLandingY(t,e,i,o){if(t<0||t>=Y||i<0||i>=et)return rt;const r=o?7:0;for(let s=e;s>=r;s-=1){if(this.terrain.isSolid(t,s,i))return rt+s+1;const c=this.mass[z(t,s,i)];if(c>.12&&(s===0||this.terrain.isSolid(t,s-1,i)||this.mass[z(t,s-1,i)]>.88))return rt+s+F(c,.12,1)}return o&&i>=11?Math.max(q,this.terrain.getTopY(t,i)):this.terrain.getTopY(t,i)}detectSpillRibbons(t,e=0){if(this.suppressedChute.fill(0),this.suppressedLipMask.fill(0),this.detectedRibbons.length=0,!t)return this.detectedRibbons;const{mass:i,flow:o,terrain:r}=this,s=7,c=9.8,l=[[1,0,1],[-1,0,2],[0,1,4],[0,-1,8]],a=new Map;for(let n=s;n<mt-1;n+=1){const m=rt+n;for(let h=0;h<et;h+=1)for(let u=0;u<Y;u+=1){const f=z(u,n,h);if(r.voxels[f]!==tt)continue;const v=i[f];if(v<.022||i[z(u,n+1,h)]>.025||!(r.isSolid(u,n-1,h)||i[z(u,n-1,h)]>.85))continue;const C=F(v,.04,1),_=m+C;for(let d=0;d<4;d+=1){const[b,p,g]=l[d],w=u+b,x=h+p;if(this.isSolidBarrier(w,n,x)||this.isSolidBarrier(w,n-1,x))continue;const D=this.sampleLandingY(w,n-1,x,!0);if(_-D<.48)continue;const T=b===0?u:h,y=`${n}:${b}:${p}:${b===0?h:u}`;let M=a.get(y);M||(M=[],a.set(y,M)),M.push({x:u,y:n,z:h,spanCoord:T,m:C,fl:o[f],yLand:D,bit:g,nx:w,nz:x})}}}return a.forEach((n,m)=>{n.sort((u,f)=>u.spanCoord-f.spanCoord);let h=0;for(;h<n.length;){let u=h;for(;u+1<n.length&&n[u+1].spanCoord===n[u].spanCoord+1;)u+=1;const f=n.slice(h,u+1);h=u+1;const v=f[0],A=v.nx-v.x,S=v.nz-v.z,C=v.y,_=rt+C;let d=0,b=0,p=0;for(let dt=0;dt<f.length;dt+=1)d+=f[dt].m,b+=f[dt].fl,p+=f[dt].yLand;const g=f.length,w=d/g,x=b/g,D=i[z(v.nx,Math.max(0,C-1),v.nz)]+i[z(v.nx,C,v.nz)],T=.544*Math.sqrt(c)*Math.pow(w,1.5),B=F(T*2.6+x*.45+D*.35,0,1.5);if(B<.045)continue;const y=F(Math.sqrt(c*Math.max(.08,w))*.88+x*.35,.92,2.05)*(1-e*.35),M=F(w*.74+.09,.14,.44),P=p/g,L=f[0].spanCoord,I=f[g-1].spanCoord+1,W=(L+I)*.5,G=(A===0?v.z:v.x)+(A+S>0?1:0),O=A===0?Mt+W:Mt+G,H=A===0?xt+G:xt+W,X=.58,st=_+M*.5+.01,lt=Math.max(.45,st-P),ht=(-X+Math.sqrt(X*X+2*c*lt))/c,N=O+A*y*ht,ot=H+S*y*ht,at=F(Math.floor(N-Mt),0,Y-1),Z=F(Math.floor(ot-xt),0,et-1),it=this.sampleLandingY(at,C-1,Z,!0);if(st-it<.38)continue;const j=Z>=11&&Math.abs(it-q)<.65,nt=at>=9&&at<=14&&Z>=7&&Z<=9&&it>2.02&&it<3.4,pt=nt?this.midWaterY:j?q:it,wt=Math.max(s,Math.floor(pt-rt)+(nt?1:0));for(let dt=0;dt<f.length;dt+=1){const ct=f[dt];this.suppressedLipMask[z(ct.x,ct.y,ct.z)]|=ct.bit;for(let ut=C;ut>=wt&&!(r.isSolid(ct.nx,ut,ct.nz)||ut===Math.floor(pt-rt)&&(r.isSolid(ct.nx,ut-1,ct.nz)||nt));ut-=1)this.suppressedChute[z(ct.nx,ut,ct.nz)]=1}const bt=(-X+Math.sqrt(X*X+2*c*Math.max(.35,st-pt)))/c;this.detectedRibbons.push({planeKey:m,spanMin:L,spanMax:I,width:g-.02,dx:A,dz:S,lipX:O,lipZ:H,yFloor:_,yLand:pt,yBottom:pt-.24,v0:y,thick0:M,qNorm:B,impactSpeed:Math.hypot(y,X+c*bt),landX:O+A*y*bt,landZ:H+S*y*bt,isLagoon:j,isWaterLanding:j||nt||pt>this.terrain.getTopY(at,Z)+.08})}}),this.detectedRibbons}rebuildMesh(t,e){const{mass:i,flow:o,posArr:r,normArr:s,metaArr:c,flowVecArr:l,idxArr:a,maxQuads:n}=this,m=t?7:0;let h=0;const u=U((d,b,p,g,w,x,D,T,B,y,M,P,L,I,W,G,O,H,X,st=0,lt=0)=>{if(h>=n)return;const ht=h*4,N=ht*3;r[N]=d,r[N+1]=b,r[N+2]=p,r[N+3]=g,r[N+4]=w,r[N+5]=x,r[N+6]=D,r[N+7]=T,r[N+8]=B,r[N+9]=y,r[N+10]=M,r[N+11]=P,s[N]=L,s[N+1]=I,s[N+2]=W,s[N+3]=L,s[N+4]=I,s[N+5]=W,s[N+6]=L,s[N+7]=I,s[N+8]=W,s[N+9]=L,s[N+10]=I,s[N+11]=W;const ot=ht*4,at=ht*2;for(let it=0;it<4;it+=1)c[ot+it*4]=G,c[ot+it*4+1]=O,c[ot+it*4+2]=H,c[ot+it*4+3]=X,l[at+it*2]=st,l[at+it*2+1]=lt;const Z=h*6;a[Z]=ht,a[Z+1]=ht+1,a[Z+2]=ht+2,a[Z+3]=ht,a[Z+4]=ht+2,a[Z+5]=ht+3,h+=1},"pushQuad"),f=U((d,b,p)=>d<0||d>=Y||b<0||b>=mt||p<0||p>=et?0:i[z(d,b,p)],"getCellMass"),v=U((d,b,p)=>t?this.suppressedChute[z(d,b,p)]!==0:!1,"isHybridChute"),A=U((d,b,p,g,w)=>{if(!t)return!1;const x=this.suppressedLipMask[z(d,b,p)];return x?!!(g===1&&x&1||g===-1&&x&2||w===1&&x&4||w===-1&&x&8):!1},"isHybridLipFront"),S=U((d,b,p)=>{if(d<0||d>=Y||b<0||b>=mt||p<0||p>=et||this.terrain.isSolid(d,b,p)||v(d,b,p))return null;const g=i[z(d,b,p)];if(g<.018)return null;const w=v(d,b+1,p)?0:f(d,b+1,p),x=b>0&&!this.terrain.isSolid(d,b-1,p)&&f(d,b-1,p)<.92;if(w>.018||x)return null;let D=F(g,.09,1);if(t&&b===11&&p>=2&&p<=6&&d>=9&&d<=14){const T=Math.max(.14,this.upperWaterY-4);D=k(D,T,p===6&&(d===11||d===12)?.52:.84)}else if(t&&b===9&&p>=7&&p<=10&&d>=9&&d<=14){const T=Math.max(.14,this.midWaterY-2);D=k(D,T,p===10&&(d===11||d===12)?.52:.84)}return rt+b+D},"sampleCellSurfaceY"),C=U((d,b,p,g,w=999)=>{let x=0,D=0;for(let T=-1;T<=0;T+=1)for(let B=-1;B<=0;B+=1){const y=d+B,M=p+T;if(M>w)continue;const P=S(y,b,M);P!==null&&(x+=P,D+=1)}return D>0?x/D:g},"sampleSmoothCornerY"),_=U((d,b,p)=>{const g=this.isSolidBarrier(d-1,b,p)?i[z(d,b,p)]:f(d-1,b,p),w=this.isSolidBarrier(d+1,b,p)?i[z(d,b,p)]:f(d+1,b,p),x=this.isSolidBarrier(d,b,p-1)?i[z(d,b,p)]:f(d,b,p-1),D=this.isSolidBarrier(d,b,p+1)?i[z(d,b,p)]:f(d,b,p+1);let T=(g-w)*1.1,B=(x-D)*1.1;if(t&&b===11&&d>=9&&d<=14&&p>=2&&p<=6&&this.smoothUpperSpill>.05){const y=11.5-(d+.5),M=6.6-(p+.5),P=1/Math.max(.8,Math.hypot(y,M)),L=(.35+(p>=5?.55:0))*Math.min(1,this.smoothUpperSpill);T+=y*P*L,B+=M*P*L}else if(t&&b===9&&d>=9&&d<=14&&p>=7&&p<=10&&this.smoothMidSpill>.05){const y=11.5-(d+.5),M=10.6-(p+.5),P=1/Math.max(.8,Math.hypot(y,M)),L=(.35+(p>=9?.55:0))*Math.min(1,this.smoothMidSpill);T+=y*P*L,B+=M*P*L}return[F(T,-1.6,1.6),F(B,-1.6,1.6)]},"sampleCellFlow");for(let d=m;d<mt;d+=1){const b=rt+d;for(let p=0;p<et;p+=1){const g=xt+p,w=g+1;for(let x=0;x<Y;x+=1){if(v(x,d,p))continue;const D=z(x,d,p),T=i[D];if(T<.018)continue;const B=Mt+x,y=B+1,M=v(x,d+1,p)?0:f(x,d+1,p),P=d>0&&!this.terrain.isSolid(x,d-1,p)&&f(x,d-1,p)<.92,L=S(x,d,p),I=M>.018||P?1:L!==null?L-b:F(T,.09,1),W=b+I,G=o[D];let O=.28+I;for(let j=1;j<=6&&d+j<mt&&i[z(x,d+j,p)]>.08;j+=1)O+=1;let H=0;for(let j=1;j<=6&&d-j>=0&&i[z(x,d-j,p)]>.2;j+=1)H+=.65;const X=O+H*.55,st=P?1:0,lt=F(G*(t?.22:.65)+st*.35+(M>.1&&!P?.12:0),0,1),ht=M<=.018&&!this.terrain.isSolid(x,d+1,p);let N=W,ot=W,at=W,Z=W;if(ht){const[j,nt]=_(x,d,p);if(t&&!P){const pt=d===11&&p<=6?6:d===9&&p<=10?10:999;N=C(x,d,p,W,pt),ot=C(x+1,d,p,W,pt),at=C(x+1,d,p+1,W,pt),Z=C(x,d,p+1,W,pt);const wt=this.suppressedLipMask[D];if(wt){const ut=b+F(T*.74+.1,.15,.45);wt&1&&(ot=k(N,ut,.78),at=k(Z,ut,.78)),wt&2&&(N=k(ot,ut,.78),Z=k(at,ut,.78)),wt&4&&(Z=k(N,ut,.78),at=k(ot,ut,.78)),wt&8&&(N=k(Z,ut,.78),ot=k(at,ut,.78))}const bt=-(ot-N+(at-Z))*.45,dt=-(Z-N+(at-ot))*.45,ct=Math.hypot(bt,1,dt)||1;u(B,Z,w,y,at,w,y,ot,g,B,N,g,bt/ct,1/ct,dt/ct,X,G,1,lt,j,nt)}else u(B,W,w,y,W,w,y,W,g,B,W,g,0,1,0,X,G,1,lt,j,nt)}const it=U((j,nt,pt,wt,bt,dt,ct,ut)=>{const At=e&&p+nt===et;if(!At&&this.isSolidBarrier(x+j,d,p+nt)||!At&&A(x,d,p,j,nt)||!At&&v(x+j,d,p+nt))return;const jt=At?0:f(x+j,d,p+nt),$t=At||v(x+j,d+1,p+nt)?0:f(x+j,d+1,p+nt),Gt=!At&&d>0&&!this.terrain.isSolid(x+j,d-1,p+nt)&&f(x+j,d-1,p+nt)<.92;if(t&&!At&&!P&&M<=.018&&jt>=.018&&$t<=.018&&!Gt)return;const Vt=jt<.018?b:b+($t>.018||Gt?1:F(jt,.09,1)),Qt=Math.max(ct,ut);if(Vt>=Qt-.005)return;const It=Math.max(b,Vt);u(pt,It,wt,bt,It,dt,bt,Math.max(It,ut),dt,pt,Math.max(It,ct),wt,j,0,nt,X,At?G*.2:Math.max(G,st),0,At?.04:lt)},"checkSide");it(1,0,y,w,y,g,at,ot),it(-1,0,B,g,B,w,N,Z),it(0,1,B,w,y,w,Z,at),it(0,-1,y,g,B,g,ot,N)}}}this.posAttr.needsUpdate=!0,this.normAttr.needsUpdate=!0,this.metaAttr.needsUpdate=!0,this.flowVecAttr.needsUpdate=!0,this.geometry.index.needsUpdate=!0,this.geometry.setDrawRange(0,h*6),this.geometry.computeBoundingSphere()}dispose(){this.geometry.dispose(),this.wetTexture.dispose()}};U(We,"VoxelFluidSim");let xe=We;const Li=`
varying vec3 vDir;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vDir = normalize(position);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,Fi=`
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

  // Soft stylized cloud bands (dimmed into deep slate at night)
  if (d.y > 0.03) {
    vec2 cuv = d.xz / (d.y + 0.18) * 1.4;
    float c1 = sin(cuv.x * 1.7 + sin(cuv.y * 1.3)) * 0.5 + 0.5;
    float c2 = sin(cuv.y * 2.3 - cos(cuv.x * 1.9)) * 0.5 + 0.5;
    float cloud = smoothstep(0.66, 0.90, c1 * 0.55 + c2 * 0.45) * smoothstep(0.03, 0.25, d.y) * (1.0 - smoothstep(0.65, 0.95, d.y));
    vec3 dayCloud = mix(vec3(0.92, 0.95, 0.98), uSunGlow, 0.22);
    vec3 nightCloud = uHorizon * 1.25 + vec3(0.008, 0.014, 0.026);
    vec3 cloudCol = mix(dayCloud, nightCloud, clamp(uStars, 0.0, 1.0));
    col = mix(col, cloudCol, cloud * (0.40 - uStars * 0.24));
  }

  // Sun / moon disc & halo (restrained moon so planar reflection never blows out at night)
  float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
  float haloPow = mix(14.0, 32.0, clamp(uStars, 0.0, 1.0));
  float haloAmt = mix(0.28, 0.035, clamp(uStars, 0.0, 1.0));
  float discPow = mix(220.0, 640.0, clamp(uStars, 0.0, 1.0));
  float discAmt = mix(1.25, 0.34, clamp(uStars, 0.0, 1.0));
  col += uSunGlow * pow(sunDot, haloPow) * haloAmt;
  col += uSunGlow * pow(sunDot, discPow) * discAmt;

  // Crisp stars at dusk/night
  if (uStars > 0.01 && d.y > 0.08) {
    vec2 suv = floor(d.xz / (d.y + 0.2) * 115.0);
    float st = hash21(suv);
    if (st > 0.9945) {
      col += vec3(0.72, 0.82, 0.98) * uStars * smoothstep(0.08, 0.35, d.y) * 0.55;
    }
  }

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,zi=`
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
`,se=`
const mat2 WL_ROT = mat2(0.80, -0.60, 0.60, 0.80);

float wlHash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 wlHash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

float wlNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = wlHash21(i);
  float b = wlHash21(i + vec2(1.0, 0.0));
  float c = wlHash21(i + vec2(0.0, 1.0));
  float d = wlHash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

vec3 wlNoiseD(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  vec2 du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
  float a = wlHash21(i);
  float b = wlHash21(i + vec2(1.0, 0.0));
  float c = wlHash21(i + vec2(0.0, 1.0));
  float d = wlHash21(i + vec2(1.0, 1.0));
  float k1 = b - a;
  float k2 = c - a;
  float k3 = a - b - c + d;
  return vec3(
    a + k1 * u.x + k2 * u.y + k3 * u.x * u.y,
    du.x * (k1 + k3 * u.y),
    du.y * (k2 + k3 * u.x)
  );
}

float wlFbm3(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * wlNoise(p);
    p = WL_ROT * p * 2.04 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}

// Non-periodic golden-rotated domain-warped wave slope with distance/angle LOD
vec2 wlOrganicSlope(vec2 p, float t, vec2 flowVel, float camDist, float ndotvEst, float freqScale) {
  float lod2 = 1.0 - smoothstep(14.0, 38.0, camDist);
  float lod3 = (1.0 - smoothstep(7.0, 24.0, camDist)) * smoothstep(0.14, 0.55, ndotvEst);
  vec2 fp = p * freqScale;
  vec2 adv = flowVel * t;
  vec2 warp = vec2(
    wlNoise(fp * 0.44 + vec2(t * 0.19, -t * 0.14) - adv * 0.35),
    wlNoise(WL_ROT * fp * 0.48 + vec2(-t * 0.16, t * 0.21) + 7.4 - adv * 0.30)
  ) - 0.5;
  vec2 q = fp + warp * 0.78;
  mat2 r1 = mat2(0.848, -0.530, 0.530, 0.848);
  mat2 r2 = mat2(0.375, -0.927, 0.927, 0.375);
  mat2 r3 = mat2(-0.669, -0.743, 0.743, -0.669);

  vec3 n0 = wlNoiseD(q * 0.84 + vec2(t * 0.32, -t * 0.25) - adv * 0.85);
  vec3 n1 = wlNoiseD(r1 * q * 1.62 + vec2(-t * 0.46, t * 0.39) + 4.3 - (r1 * adv) * 1.25);
  vec2 g = n0.yz * 0.044 + (n1.yz * r1) * 0.032;
  if (lod2 > 0.01) {
    vec3 n2 = wlNoiseD(r2 * q * 3.18 + vec2(t * 0.68, -t * 0.58) + 11.7 - (r2 * adv) * 1.75);
    g += (n2.yz * r2) * (0.020 * lod2);
  }
  if (lod3 > 0.01) {
    vec3 n3 = wlNoiseD(r3 * q * 6.10 + vec2(-t * 0.96, t * 0.82) + 21.1 - (r3 * adv) * 2.25);
    g += (n3.yz * r3) * (0.010 * lod3);
  }
  return g;
}

vec2 wlVoronoi(vec2 x) {
  vec2 n = floor(x);
  vec2 f = fract(x);
  float md = 8.0;
  float md2 = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = wlHash22(n + g);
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

// Energy-conserving GGX specular lobe (clamped against single-pixel fireflies)
float wlSpecGGX(vec3 N, vec3 V, vec3 L, float roughness) {
  float ndotl = max(dot(N, L), 0.0);
  if (ndotl <= 0.0005) return 0.0;
  float ndotv = max(dot(N, V), 0.001);
  vec3 H = normalize(L + V);
  float ndoth = max(dot(N, H), 0.0);
  float vdoth = max(dot(V, H), 0.0);
  float a = max(roughness * roughness, 0.0025);
  float a2 = a * a;
  float denom = ndoth * ndoth * (a2 - 1.0) + 1.0;
  float D = a2 / (3.14159265 * denom * denom + 0.00001);
  float k = (roughness + 1.0);
  k = (k * k) * 0.125;
  float gv = ndotv / (ndotv * (1.0 - k) + k);
  float gl = ndotl / (ndotl * (1.0 - k) + k);
  float F = 0.02 + 0.98 * pow(1.0 - vdoth, 5.0);
  return min((D * gv * gl * F) / (4.0 * ndotv + 0.001), 3.6);
}

void wlEvalLocalLights(
  vec3 wPos, vec3 N, vec3 V, float roughness,
  vec3 firePos, vec3 fireCol, float fireInt,
  vec3 lant0Pos, float lant0Int,
  vec3 lant1Pos, float lant1Int,
  vec3 lantCol,
  out vec3 outDiff, out vec3 outSpec
) {
  outDiff = vec3(0.0);
  outSpec = vec3(0.0);
  if (fireInt > 0.005) {
    vec3 toL = firePos - wPos;
    float d2 = dot(toL, toL);
    float d = sqrt(d2);
    vec3 L = toL / max(d, 0.001);
    float att = fireInt / (1.0 + d2 * 0.16);
    att *= smoothstep(15.5, 2.2, d);
    float ndl = max(dot(N, L), 0.0);
    outDiff += fireCol * att * (0.28 + 0.72 * ndl);
    outSpec += fireCol * att * wlSpecGGX(N, V, L, max(roughness, 0.16)) * 3.8;
  }
  if (lant0Int > 0.005) {
    vec3 toL = lant0Pos - wPos;
    float d2 = dot(toL, toL);
    float d = sqrt(d2);
    vec3 L = toL / max(d, 0.001);
    float att = lant0Int / (1.0 + d2 * 0.36);
    att *= smoothstep(10.5, 1.2, d);
    float ndl = max(dot(N, L), 0.0);
    outDiff += lantCol * att * (0.35 + 0.65 * ndl);
    outSpec += lantCol * att * wlSpecGGX(N, V, L, max(roughness, 0.15)) * 4.2;
  }
  if (lant1Int > 0.005) {
    vec3 toL = lant1Pos - wPos;
    float d2 = dot(toL, toL);
    float d = sqrt(d2);
    vec3 L = toL / max(d, 0.001);
    float att = lant1Int / (1.0 + d2 * 0.36);
    att *= smoothstep(10.5, 1.2, d);
    float ndl = max(dot(N, L), 0.0);
    outDiff += lantCol * att * (0.35 + 0.65 * ndl);
    outSpec += lantCol * att * wlSpecGGX(N, V, L, max(roughness, 0.15)) * 4.2;
  }
}

void wlComputeOptics(
  float clarity, float boilAmt, float lightLevel,
  vec3 shallowClean, vec3 deepClean,
  out float absorbScale, out float depthRate, out float turbBlend,
  out vec3 shallowTint, out vec3 deepTint
) {
  float c = clamp(clarity, 0.0, 1.0);
  float turb = 1.0 - c;
  absorbScale = mix(0.20, 5.4, pow(turb, 1.55));
  depthRate = mix(0.28, 1.95, pow(turb, 1.25));
  float lit = max(lightLevel, 0.07);
  vec3 boilS = vec3(0.08, 0.44, 0.32) * lit;
  vec3 boilD = vec3(0.02, 0.11, 0.12) * lit;
  vec3 sc = mix(shallowClean, boilS, boilAmt * 0.55);
  vec3 dc = mix(deepClean, boilD, boilAmt * 0.45);
  // Keep default clarity (0.76..1.0) vivid turquoise; shift smoothly to murky silty-jade below 0.76
  turbBlend = smoothstep(0.24, 0.92, turb);
  vec3 turbS = vec3(0.20, 0.24, 0.11) * lit;
  vec3 turbD = vec3(0.055, 0.072, 0.036) * lit;
  shallowTint = mix(sc * 1.08, turbS, turbBlend);
  deepTint = mix(dc, turbD, turbBlend);
}
`,Wi=`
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
uniform vec3 uAmbientLight;
uniform float uKeyIrradiance;
uniform float uLightLevel;
uniform float uSpecScale;
uniform float uNightFactor;
uniform vec3 uFirePos;
uniform vec3 uFireColor;
uniform float uFireInt;
uniform vec3 uLantern0Pos;
uniform float uLantern0Int;
uniform vec3 uLantern1Pos;
uniform float uLantern1Int;
uniform vec3 uLanternColor;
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
`+se+`
void main() {
  vec2 screenUV = gl_FragCoord.xy / max(uResolution, vec2(1.0));
  vec3 toCam = cameraPosition - vWPos;
  float camDist = length(toCam);
  vec3 V = toCam / max(camDist, 0.0001);
  vec3 L = normalize(uSunDir);

  float live = 1.0 - uFreezeAmt;
  float amp = uWaveAmp * live;
  vec2 p = vWPos.xz;
  float t = uTime;

  // Soft 5-tap filtered ripple sample (eliminates 8-bit quantization stair-steps on night highlights)
  vec2 ruv = clamp(vRipUv, 0.0, 1.0);
  vec2 rTexel = vec2(1.0 / 128.0);
  vec4 ripC = texture2D(uRippleMap, ruv);
  vec2 ripSlope = (ripC.gb - 0.5) * 0.40
    + (texture2D(uRippleMap, ruv + vec2(rTexel.x, 0.0)).gb - 0.5) * 0.15
    + (texture2D(uRippleMap, ruv - vec2(rTexel.x, 0.0)).gb - 0.5) * 0.15
    + (texture2D(uRippleMap, ruv + vec2(0.0, rTexel.y)).gb - 0.5) * 0.15
    + (texture2D(uRippleMap, ruv - vec2(0.0, rTexel.y)).gb - 0.5) * 0.15;

  // Gentle large swell derivatives + non-periodic organic FBM capillary slope (zero diagonal grid!)
  float swellX = cos(p.x * 0.72 + p.y * 0.41 - t * 1.85) * 0.022
               + sin(p.x * -0.53 + p.y * 0.88 - t * 1.42) * 0.015;
  float swellZ = cos(p.x * 0.72 + p.y * 0.41 - t * 1.85) * 0.013
               - sin(p.x * -0.53 + p.y * 0.88 - t * 1.42) * 0.024;
  float ndotvEst = clamp(abs(V.y), 0.0, 1.0);
  vec2 orgSlope = wlOrganicSlope(p, t, vec2(0.04, 0.08), camDist, ndotvEst, 0.92);

  float gx = swellX + orgSlope.x;
  float gz = swellZ + orgSlope.y;

  if (uBoilAmt > 0.01) {
    vec2 bs = wlOrganicSlope(p * 2.1, t * 2.4, vec2(0.0), camDist, ndotvEst, 1.4);
    gx += bs.x * 1.85 * uBoilAmt;
    gz += bs.y * 1.85 * uBoilAmt;
  }

  float slopeScale = (0.38 + 0.78 * amp) * mix(1.0, 0.68, uNightFactor * 0.65);
  float ripScale = 0.78 * live * (1.0 - smoothstep(16.0, 42.0, camDist) * 0.45);
  gx = gx * slopeScale + ripSlope.x * ripScale;
  gz = gz * slopeScale + ripSlope.y * ripScale;
  vec3 N = normalize(vec3(-gx, 1.0, -gz));

  // Underwater underside view: Snell's window (properly attenuated at night)
  if (!gl_FrontFacing) {
    vec3 Nb = normalize(vec3(gx * 0.85, -1.0, gz * 0.85));
    float cosT = max(dot(Nb, V), 0.0);
    float snell = smoothstep(0.56, 0.74, cosT);
    vec2 skyUv = clamp(screenUV + Nb.xz * 0.055, 0.002, 0.998);
    vec3 aboveCol = texture2D(uSceneColor, skyUv).rgb;
    vec3 skyFallback = mix(uSkyHorizon, uSkyZenith, clamp(cosT * 1.1, 0.0, 1.0));
    vec3 windowCol = mix(aboveCol, skyFallback + uSunColor * 0.35 * uKeyIrradiance, 0.35);
    vec3 refrRay = normalize(vec3(V.x * 1.25, max(0.2, -V.y), V.z * 1.25) - Nb * 0.35);
    float sGlint = pow(max(dot(refrRay, L), 0.0), 48.0);
    windowCol += uSunColor * sGlint * 1.05 * uKeyIrradiance;
    float rim = smoothstep(0.52, 0.66, cosT) * (1.0 - smoothstep(0.66, 0.78, cosT));
    windowCol += mix(vec3(0.18, 0.45, 0.58), vec3(0.45, 0.92, 1.0), uLightLevel) * rim * 0.55 * max(0.18, uLightLevel);
    vec3 tirCol = mix(uDeepScatter * 1.15, uShallowScatter * 0.68, 0.35 + 0.35 * wlNoise(p * 1.1 + t * 0.5));
    tirCol += vec3(0.05, 0.22, 0.30) * pow(1.0 - cosT, 2.0) * max(0.15, uLightLevel);
    vec3 outCol = mix(tirCol, windowCol, snell);
    if (uFreezeAmt > 0.01) {
      vec2 vor = wlVoronoi(p * 1.15);
      float crack = 1.0 - smoothstep(0.0, 0.06, vor.y);
      vec3 iceTint = vec3(0.76, 0.93, 1.0) * (uAmbientLight + uSunColor * uKeyIrradiance * 0.45);
      outCol = mix(outCol, iceTint * (0.75 + 0.35 * crack), uFreezeAmt * 0.68);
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

  float turb = 1.0 - clamp(uClarity, 0.0, 1.0);
  vec2 refrOffset = vec2(N.x, N.z) * 0.034 * smoothstep(0.0, 0.8, rawDist) * (0.2 + 0.8 * live) * mix(1.0, 0.28, turb);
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

  // Beer-Lambert exponential absorption + volumetric turbidity scattering
  float absorbScale;
  float depthRate;
  float turbBlend;
  vec3 shallowTint;
  vec3 deepTint;
  wlComputeOptics(uClarity, uBoilAmt, uLightLevel, uShallowScatter, uDeepScatter, absorbScale, depthRate, turbBlend, shallowTint, deepTint);
  vec3 sigma = mix(vec3(0.48, 0.19, 0.11), vec3(0.62, 0.48, 0.56), turbBlend) * absorbScale;
  vec3 transmittance = exp(-sigma * optDepth);
  // Subtle surface-layer silt veil so very turbid water feels cloudy even in the shallows
  transmittance *= mix(1.0, exp(-optDepth * 1.45), turbBlend * 0.65);

  vec3 bgCol = texture2D(uSceneColor, refrUV).rgb;
  vec3 bodyScatter = mix(shallowTint, deepTint, 1.0 - exp(-optDepth * depthRate));

  // Local warm campfire & floating lantern illumination
  float distRough = smoothstep(8.0, 38.0, camDist) * 0.14;
  float angleRough = pow(1.0 - max(dot(N, V), 0.0), 2.5) * 0.06;
  float roughness = clamp(mix(0.11, 0.28, uFreezeAmt) + distRough + angleRough + uNightFactor * 0.055 + turbBlend * 0.04, 0.09, 0.52);
  vec3 localDiff;
  vec3 localSpec;
  wlEvalLocalLights(
    vWPos, N, V, roughness,
    uFirePos, uFireColor, uFireInt,
    uLantern0Pos, uLantern0Int,
    uLantern1Pos, uLantern1Int,
    uLanternColor,
    localDiff, localSpec
  );
  // Suspended particles scatter gentle warm glow from nearby lanterns & fire
  bodyScatter += localDiff * mix(0.06, 0.20, turbBlend);

  vec3 refracted = mix(bodyScatter, bgCol * mix(vec3(0.92, 0.99, 1.02), vec3(0.76, 0.80, 0.66), turbBlend), transmittance);

  // Subtle subsurface turquoise glow through wave crests (scaled by true sun irradiance!)
  float sss = pow(clamp(dot(V, -L + N * 0.42), 0.0, 1.0), 3.2) * (0.25 + 0.75 * vWaveCrest) * live;
  refracted += shallowTint * sss * 0.28 * uKeyIrradiance * (1.0 - turbBlend * 0.6);

  // Real planar mirror reflection sampled via projective matrix
  vec3 reflDir = reflect(-V, N);
  vec3 skyRefl = mix(uSkyHorizon, uSkyZenith, pow(clamp(reflDir.y, 0.0, 1.0), 0.55));
  vec3 reflCol = skyRefl;
  if (uHasReflect > 0.5 && vReflClip.w > 0.001) {
    vec2 reflUV = (vReflClip.xy / vReflClip.w) * 0.5 + 0.5;
    reflUV += vec2(N.x, N.z) * 0.036 * (0.15 + 0.85 * live);
    if (reflUV.x > 0.001 && reflUV.x < 0.999 && reflUV.y > 0.001 && reflUV.y < 0.999) {
      vec3 planar = texture2D(uReflectMap, reflUV).rgb;
      float edgeFade = smoothstep(0.0, 0.06, min(min(reflUV.x, 1.0 - reflUV.x), min(reflUV.y, 1.0 - reflUV.y)));
      reflCol = mix(skyRefl, planar, edgeFade);
    }
  }

  // Physically grounded Schlick Fresnel (F0 = 0.02 for water)
  float F0 = mix(0.022, 0.14, uFreezeAmt);
  float ndotv = max(dot(N, V), 0.0);
  float fresnel = F0 + (1.0 - F0) * pow(1.0 - ndotv, 4.6);
  fresnel = clamp(fresnel * mix(0.88, 1.0, uFreezeAmt) * mix(1.0, 0.62, uNightFactor), 0.0, 0.85);
  fresnel *= mix(0.32, 1.0, smoothstep(0.0, 0.45, refrDist));

  vec3 col = mix(refracted, reflCol, fresnel);

  // Energy-conserving GGX key specular (sun/moon) + warm local fire/lantern reflections
  float keySpec = wlSpecGGX(N, V, L, roughness) * 2.1 + wlSpecGGX(N, V, L, clamp(roughness + 0.18, 0.22, 0.65)) * 0.35;
  col += uSunColor * keySpec * uSpecScale * mix(1.0, 0.52, uFreezeAmt);
  col += localSpec * mix(0.75, 1.25, uNightFactor);

  // Shoreline & obstacle depth-based lacy foam + dynamic wake/plunge foam (lit by environment!)
  float fn1 = wlNoise(p * 2.6 + vec2(t * 0.42, -t * 0.32));
  float fn2 = wlNoise(WL_ROT * p * 5.8 - vec2(t * 0.58, t * 0.47));
  float fn = fn1 * 0.58 + fn2 * 0.42;
  float lap = sin(refrDist * 13.0 - t * 2.8) * 0.5 + 0.5;
  float shoreBand = 1.0 - smoothstep(0.0, 0.56, refrDist);
  float lacy = smoothstep(0.34, 0.74, shoreBand * (0.48 + 0.60 * lap) + (fn - 0.5) * 0.46);
  float contactRim = (1.0 - smoothstep(0.0, 0.072, refrDist)) * (0.60 + 0.40 * fn);
  float shoreMask = max(lacy * 0.76, contactRim * 0.86) * smoothstep(0.0, 0.012, rawDist);

  float ripFoam = ripC.a * smoothstep(0.20, 0.78, fn + ripC.a * 0.34);
  float boilFoam = uBoilAmt * smoothstep(0.58, 0.86, fn2 * wlNoise(p * 7.2 + t * 2.2)) * 0.72;
  float totalFoam = clamp(max(shoreMask, ripFoam * 0.90) + boilFoam, 0.0, 0.92);
  vec3 foamLight = uAmbientLight + uSunColor * uKeyIrradiance * (0.35 + 0.65 * max(L.y, 0.0)) + localDiff * 0.65;
  vec3 foamAlbedo = mix(vec3(0.86, 0.94, 0.97), vec3(0.76, 0.78, 0.66), turbBlend * 0.55);
  vec3 foamCol = foamAlbedo * foamLight;
  col = mix(col, foamCol, totalFoam);

  // Scheme C Freeze phase: translucent ice sheet with procedural Voronoi cracks
  if (uFreezeAmt > 0.01) {
    vec2 vor = wlVoronoi(p * 0.92);
    float crackMain = 1.0 - smoothstep(0.0, 0.048, vor.y);
    float crackSub = (1.0 - smoothstep(0.0, 0.032, wlVoronoi(p * 2.35 + 4.1).y)) * 0.5;
    float frost = wlNoise(p * 3.1) * 0.55 + wlNoise(p * 8.4) * 0.25;
    vec3 iceLight = uAmbientLight + uSunColor * uKeyIrradiance * 0.6 + localDiff * 0.45;
    vec3 iceBase = mix(vec3(0.45, 0.76, 0.88), vec3(0.82, 0.93, 0.98), frost) * iceLight;
    float iceCover = uFreezeAmt * (0.38 + 0.28 * frost + 0.25 * shoreMask);
    col = mix(col, iceBase, clamp(iceCover, 0.0, 0.76));
    col += vec3(0.85, 0.95, 1.0) * iceLight * (crackMain + crackSub) * uFreezeAmt * 0.62;
  }

  float alpha = smoothstep(0.0, 0.055, rawDist);
  alpha = max(alpha, totalFoam * 0.88);
  alpha = max(alpha, uFreezeAmt * 0.82);

  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.98));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,Pi=`
attribute vec4 aWaterMeta; // (depth, flow, isTop, foam)
attribute vec2 aFlowVec;   // (vx, vz) surface flow vector
varying vec3 vWPos;
varying vec3 vWNorm;
varying vec4 vMeta;
varying vec2 vFlowVec;

void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWPos = wp.xyz;
  vWNorm = normalize(mat3(modelMatrix) * normal);
  vMeta = aWaterMeta;
  vFlowVec = aFlowVec;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,_i=`
uniform float uTime;
uniform float uNear;
uniform float uFar;
uniform float uClarity;
uniform float uWaveAmp;
uniform float uHybridOptical; // 1.0 = Scheme A/C seamless optical pool, 0.0 = Scheme B crisp voxel fluid
uniform float uHasRefract;    // 1.0 in main pass, 0.0 in planar reflection pass or Scheme B
uniform vec2 uResolution;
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
uniform vec3 uAmbientLight;
uniform float uKeyIrradiance;
uniform float uLightLevel;
uniform float uSpecScale;
uniform float uNightFactor;
uniform vec3 uFirePos;
uniform vec3 uFireColor;
uniform float uFireInt;
uniform vec3 uLantern0Pos;
uniform float uLantern0Int;
uniform vec3 uLantern1Pos;
uniform float uLantern1Int;
uniform vec3 uLanternColor;
uniform sampler2D uSceneColor;
uniform sampler2D uSceneDepth;

varying vec3 vWPos;
varying vec3 vWNorm;
varying vec4 vMeta;
varying vec2 vFlowVec;

float linearizeDepth(float d) {
  return (uNear * uFar) / max(0.0001, uFar - d * (uFar - uNear));
}
`+se+`
void main() {
  if (uClipSign != 0.0 && (vWPos.y - uClipY) * uClipSign < 0.0) discard;

  vec3 baseN = normalize(vWNorm);
  vec3 toCam = cameraPosition - vWPos;
  float camDist = length(toCam);
  vec3 V = toCam / max(camDist, 0.0001);
  vec3 L = normalize(uSunDir);
  if (!gl_FrontFacing) baseN = -baseN;

  float depthAttr = vMeta.x;
  float fl = vMeta.y;
  float isTop = vMeta.z;
  float foamIn = vMeta.w;

  float live = 1.0 - uFreezeAmt;
  float t = uTime * live;
  float turb = 1.0 - clamp(uClarity, 0.0, 1.0);

  // Compute organic non-periodic flow-advected ripples (zero square cell grid lines!)
  vec2 flowVel = isTop > 0.5 ? vFlowVec : vec2(0.0, -1.0 - fl * 1.4);
  float flowMag = length(flowVel);
  vec2 sampleP = isTop > 0.5 ? vWPos.xz : vec2(vWPos.x + vWPos.z, vWPos.y);
  float ndotvEst = clamp(abs(dot(baseN, V)), 0.0, 1.0);
  float freq = isTop > 0.5 ? 1.32 : 1.85;
  vec2 orgSlope = wlOrganicSlope(sampleP, t, flowVel * 0.72, camDist, ndotvEst, freq);

  // Subtle elongated flow ribbons pointing toward the spillway notch
  float flowStreak = 0.0;
  if (isTop > 0.5 && flowMag > 0.12) {
    vec2 fDir = flowVel / flowMag;
    vec2 fPerp = vec2(-fDir.y, fDir.x);
    vec2 fUv = vec2(dot(vWPos.xz, fPerp) * 3.6, dot(vWPos.xz, fDir) * 1.25 - t * (1.2 + flowMag * 1.1));
    float s = wlFbm3(fUv + vec2(0.0, wlNoise(fUv * 0.7) * 0.8));
    flowStreak = smoothstep(0.56, 0.84, s) * clamp((flowMag - 0.12) * 0.55, 0.0, 0.36) * live;
  }

  float slopeAmp = (0.35 + 0.62 * uWaveAmp) * live * mix(0.55, 0.95, uHybridOptical);
  vec3 N = baseN;
  if (isTop > 0.5) {
    N = normalize(vec3(baseN.x - orgSlope.x * slopeAmp, max(0.35, baseN.y), baseN.z - orgSlope.y * slopeAmp));
  } else {
    vec3 tangent = normalize(abs(baseN.x) > 0.5 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0));
    vec3 bitan = vec3(0.0, 1.0, 0.0);
    N = normalize(baseN + (tangent * orgSlope.x + bitan * orgSlope.y) * slopeAmp * 0.75);
  }

  float absorbScale;
  float depthRate;
  float turbBlend;
  vec3 shallowTint;
  vec3 deepTint;
  wlComputeOptics(uClarity, uBoilAmt, uLightLevel, uShallowScatter, uDeepScatter, absorbScale, depthRate, turbBlend, shallowTint, deepTint);

  float distRough = smoothstep(6.0, 32.0, camDist) * 0.14;
  float roughness = clamp(mix(0.10, 0.28, uFreezeAmt) + distRough + uNightFactor * 0.06 + turbBlend * 0.05, 0.09, 0.52);
  vec3 localDiff;
  vec3 localSpec;
  wlEvalLocalLights(
    vWPos, N, V, roughness,
    uFirePos, uFireColor, uFireInt,
    uLantern0Pos, uLantern0Int,
    uLantern1Pos, uLantern1Int,
    uLanternColor,
    localDiff, localSpec
  );

  vec3 foamLight = uAmbientLight + uSunColor * uKeyIrradiance * (0.35 + 0.65 * max(dot(N, L), 0.0)) + localDiff * 0.68;
  vec3 foamAlbedo = mix(vec3(0.86, 0.94, 0.97), vec3(0.76, 0.78, 0.66), turbBlend * 0.55);

  if (uHybridOptical > 0.5 && uHasRefract > 0.5) {
    // True depth-buffer Beer-Lambert absorption & bleed-free refraction (matches lower optical lagoon!)
    vec2 screenUV = gl_FragCoord.xy / max(uResolution, vec2(1.0));
    float rawSceneD = texture2D(uSceneDepth, screenUV).r;
    float sceneLin = linearizeDepth(rawSceneD);
    float fragLin = linearizeDepth(gl_FragCoord.z);
    float rawDist = max(0.0, sceneLin - fragLin);

    vec2 refrOff = vec2(N.x, N.z) * 0.026 * smoothstep(0.0, 0.55, rawDist) * (0.2 + 0.8 * live) * mix(1.0, 0.25, turb);
    vec2 refrUV = clamp(screenUV + refrOff, 0.002, 0.998);
    float refrLin = linearizeDepth(texture2D(uSceneDepth, refrUV).r);
    float refrDist = refrLin - fragLin;
    if (refrDist < 0.01) {
      refrUV = screenUV;
      refrDist = rawDist;
    }
    refrDist = max(0.0, refrDist);
    // Boost shallow basin optical thickness slightly so clarity slider reads vividly in 0.5m pools too
    float optDepth = refrDist * mix(1.05, 2.65, turbBlend);
    vec3 sigma = mix(vec3(0.54, 0.21, 0.12), vec3(0.76, 0.60, 0.72), turbBlend) * absorbScale;
    vec3 transmittance = exp(-sigma * optDepth) * mix(1.0, exp(-optDepth * 2.25), turbBlend * 0.80);
    vec3 bgCol = texture2D(uSceneColor, refrUV).rgb;
    vec3 bodyScatter = mix(shallowTint, deepTint, 1.0 - exp(-optDepth * (depthRate + 0.55)));
    bodyScatter += localDiff * mix(0.08, 0.24, turbBlend);
    vec3 refracted = mix(bodyScatter, bgCol * mix(vec3(0.90, 0.99, 1.02), vec3(0.76, 0.80, 0.66), turbBlend), transmittance);

    // Subtle crisp sky reflection + Fresnel
    vec3 reflDir = reflect(-V, N);
    vec3 skyRefl = mix(uSkyHorizon, uSkyZenith, pow(clamp(reflDir.y, 0.0, 1.0), 0.55));
    float F0 = mix(0.024, 0.14, uFreezeAmt);
    float ndotv = max(dot(N, V), 0.0);
    float fresnel = F0 + (1.0 - F0) * pow(1.0 - ndotv, 4.4);
    fresnel = clamp(fresnel * mix(0.78, 0.95, uFreezeAmt) * mix(1.0, 0.58, uNightFactor), 0.0, 0.78);
    fresnel *= mix(0.28, 1.0, smoothstep(0.0, 0.35, refrDist));

    vec3 col = mix(refracted, skyRefl, fresnel);

    // GGX specular + warm local campfire/lantern reflection
    float keySpec = wlSpecGGX(N, V, L, roughness) * 1.85;
    col += uSunColor * keySpec * uSpecScale * mix(1.0, 0.5, uFreezeAmt);
    col += localSpec * mix(0.8, 1.35, uNightFactor);

    // Soft organic shoreline wisps hugging stone basin walls (broken up by noise, never a crisp CAD outline!)
    float fn = wlNoise(vWPos.xz * 4.4 + vec2(t * 0.42, -t * 0.35)) * 0.55
             + wlNoise(WL_ROT * vWPos.xz * 9.6 - vec2(t * 0.58, t * 0.48)) * 0.45;
    float edgeBand = 1.0 - smoothstep(0.0, 0.22, refrDist);
    float lacyEdge = smoothstep(0.46, 0.84, edgeBand * 0.78 + (fn - 0.5) * 0.58) * smoothstep(0.0, 0.014, rawDist);
    float contact = (1.0 - smoothstep(0.0, 0.036, refrDist)) * smoothstep(0.42, 0.82, fn) * smoothstep(0.0, 0.010, rawDist);
    float totalFoam = clamp(max(lacyEdge * 0.42, contact * 0.40) + flowStreak * 0.34 + foamIn * 0.12 * fn, 0.0, 0.74);
    col = mix(col, foamAlbedo * foamLight, totalFoam);

    // Subtle freeze frost overlay
    if (uFreezeAmt > 0.01) {
      vec2 vor = wlVoronoi(vWPos.xz * 1.25);
      float crack = 1.0 - smoothstep(0.0, 0.045, vor.y);
      float frost = wlNoise(vWPos.xz * 4.2) * 0.6 + 0.25;
      vec3 iceCol = mix(vec3(0.45, 0.76, 0.88), vec3(0.82, 0.93, 0.98), frost) * foamLight;
      col = mix(col, iceCol, clamp(uFreezeAmt * (0.48 + 0.25 * frost), 0.0, 0.78));
      col += vec3(0.85, 0.95, 1.0) * foamLight * crack * uFreezeAmt * 0.52;
    }

    float alpha = smoothstep(0.0, 0.032, rawDist);
    alpha = max(alpha, totalFoam * 0.85);
    alpha = max(alpha, uFreezeAmt * 0.82);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.98));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }

  // Scheme B crisp voxel fluid (or planar reflection pass fallback) - zero cheap grid lines!
  float optDepth = max(0.18, depthAttr) * mix(0.65, 1.65, turbBlend);
  vec3 sigma = mix(vec3(0.42, 0.17, 0.10), vec3(0.62, 0.48, 0.56), turbBlend) * absorbScale * 0.55;
  float dT = 1.0 - exp(-optDepth * (0.35 + turbBlend * 0.85));
  vec3 col = mix(shallowTint, deepTint, pow(clamp(dT, 0.0, 1.0), 0.78));
  col += localDiff * mix(0.08, 0.22, turbBlend);

  // Subtle voxel bevel darkening near cell corners ONLY in Scheme B (never harsh white border lines!)
  float bevel = 1.0;
  if (uHybridOptical < 0.5) {
    vec2 cell = isTop > 0.5 ? fract(vWPos.xz) : fract(vec2(vWPos.x + vWPos.z, vWPos.y));
    float dEdge = min(min(cell.x, 1.0 - cell.x), min(cell.y, 1.0 - cell.y));
    bevel = mix(0.90, 1.02, smoothstep(0.0, 0.09, dEdge));
  }

  // Soft directional volume shade scaled by real lighting
  float faceShade = baseN.y > 0.5 ? 1.0 : (abs(baseN.x) > 0.5 ? 0.86 : 0.92);
  col *= bevel * faceShade;

  vec3 reflDir = reflect(-V, N);
  vec3 skyRefl = mix(uSkyHorizon, uSkyZenith, pow(clamp(reflDir.y, 0.0, 1.0), 0.55));
  float fresnel = 0.03 + 0.97 * pow(1.0 - max(dot(N, V), 0.0), 4.2);
  col = mix(col, skyRefl, clamp(fresnel * mix(0.62, 0.42, uNightFactor), 0.0, 0.72));

  // Soft organic surface caustic shimmer / side falling filaments (non-periodic FBM)
  float pat = 0.0;
  if (isTop > 0.5) {
    float r = wlFbm3(vWPos.xz * 2.1 - flowVel * t * 0.9 + vec2(t * 0.25, -t * 0.2));
    pat = smoothstep(0.58, 0.86, r) * 0.14 * uLightLevel + flowStreak * 0.25;
  } else {
    vec2 sUv = vec2((vWPos.x + vWPos.z) * 4.2, vWPos.y * 1.45 + t * (2.6 + fl * 2.2));
    float s = wlFbm3(sUv + vec2(wlNoise(sUv * 0.7) * 0.65, 0.0));
    pat = smoothstep(0.50, 0.82, s) * (0.18 + 0.34 * fl);
  }
  col = mix(col, foamAlbedo * foamLight, clamp(pat + foamIn * 0.22, 0.0, 0.72));

  // GGX specular + local warm point lights
  float keySpec = wlSpecGGX(N, V, L, roughness) * 1.5;
  col += uSunColor * keySpec * uSpecScale;
  col += localSpec;

  if (uFreezeAmt > 0.01) {
    vec2 vor = wlVoronoi(vWPos.xz * 1.25);
    float crack = 1.0 - smoothstep(0.0, 0.045, vor.y);
    col = mix(col, vec3(0.74, 0.90, 0.96) * foamLight, uFreezeAmt * 0.62);
    col += vec3(0.85, 0.95, 1.0) * foamLight * crack * uFreezeAmt * 0.45;
  }

  float baseAlpha = mix(0.46, 0.86, clamp(1.0 - exp(-optDepth * 0.65) + foamIn * 0.22 + turbBlend * 0.42 + uFreezeAmt * 0.25, 0.0, 1.0));
  if (uHybridOptical > 0.5) baseAlpha = mix(0.58, 0.92, clamp(turbBlend + uFreezeAmt * 0.4, 0.0, 1.0));
  gl_FragColor = vec4(col, clamp(baseAlpha, 0.35, 0.94));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,Ii=`
attribute vec4 aWfMeta; // (sNorm, speedRatio, edgeAbs, faceCn)
attribute vec2 aWfFlow; // (ribbonAlpha, ribbonSpeed)
uniform float uTime;
uniform float uFreezeAmt;
varying vec2 vUv;
varying vec3 vWPos;
varying vec3 vWNorm;
varying vec4 vWfMeta;
varying vec2 vWfFlow;

void main() {
  vUv = uv;
  vWfMeta = aWfMeta;
  vWfFlow = aWfFlow;
  float s = aWfMeta.x;
  float edge = aWfMeta.z;
  float t = uTime * (1.0 - uFreezeAmt * 0.96);

  vec3 p = position;
  // Subtle organic traveling surface turbulence along outward normal (zero jitter at stone lip!)
  float turbMask = smoothstep(0.18, 0.72, s) * (1.0 - edge * 0.35);
  float w1 = sin(uv.y * 5.4 - t * 9.2 + uv.x * 7.3);
  float w2 = cos(uv.y * 10.7 - t * 13.8 - uv.x * 11.9 + 1.4);
  float disp = (w1 * 0.020 + w2 * 0.010) * turbMask * (1.0 - uFreezeAmt * 0.85) * clamp(aWfFlow.x, 0.25, 1.0);
  p += normal * disp;

  vec4 wp = modelMatrix * vec4(p, 1.0);
  vWPos = wp.xyz;
  vWNorm = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,Ri=`
uniform float uTime;
uniform float uClarity;
uniform float uFreezeAmt;
uniform float uBoilAmt;
uniform float uHasRefract;
uniform vec2 uResolution;
uniform float uClipY;
uniform float uClipSign;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyHorizon;
uniform vec3 uSkyZenith;
uniform vec3 uShallowScatter;
uniform vec3 uDeepScatter;
uniform vec3 uAmbientLight;
uniform float uKeyIrradiance;
uniform float uLightLevel;
uniform float uSpecScale;
uniform float uNightFactor;
uniform vec3 uFirePos;
uniform vec3 uFireColor;
uniform float uFireInt;
uniform vec3 uLantern0Pos;
uniform float uLantern0Int;
uniform vec3 uLantern1Pos;
uniform float uLantern1Int;
uniform vec3 uLanternColor;
uniform sampler2D uSceneColor;
uniform sampler2D uSceneDepth;

varying vec2 vUv;
varying vec3 vWPos;
varying vec3 vWNorm;
varying vec4 vWfMeta;
varying vec2 vWfFlow;
`+se+`
void main() {
  if (uClipSign != 0.0 && (vWPos.y - uClipY) * uClipSign < 0.0) discard;
  float flowAlpha = vWfFlow.x;
  float flowSpeed = vWfFlow.y;
  if (flowAlpha <= 0.01) discard;

  float s = vWfMeta.x;
  float speedRatio = vWfMeta.y;
  float edge = vWfMeta.z;
  float faceCn = vWfMeta.w;
  float live = 1.0 - uFreezeAmt * 0.96;
  float t = uTime * live;

  vec3 N = normalize(vWNorm);
  if (!gl_FrontFacing) N = -N;
  vec3 toCam = cameraPosition - vWPos;
  float camDist = length(toCam);
  vec3 V = toCam / max(camDist, 0.0001);
  vec3 L = normalize(uSunDir);

  // Domain-warped non-periodic vertical filaments accelerating & stretching down the parabola
  float backOff = faceCn < 0.0 ? 2.73 : 0.0;
  float stretch = 1.0 / (0.64 + 0.44 * speedRatio);
  float spd = clamp(flowSpeed, 0.35, 1.55);
  float scroll = t * (2.35 + 1.15 * spd);

  vec2 warpUv = vec2(vUv.x * 3.4 + backOff, vUv.y * 0.95 - scroll * 0.48);
  vec2 warp = vec2(
    wlNoise(warpUv) - 0.5,
    wlNoise(WL_ROT * warpUv + 5.7) - 0.5
  );

  vec2 uvBroad = vec2(vUv.x * 5.2 + backOff + warp.x * 0.48, vUv.y * stretch * 1.15 - scroll * 0.92 + warp.y * 0.22);
  vec2 uvFine = vec2(vUv.x * 12.6 + backOff + 3.1 - warp.x * 0.36, vUv.y * stretch * 2.15 - scroll * 1.56);
  vec2 uvMist = vec2(vUv.x * 7.8 + backOff + 7.4 + warp.y * 0.32, vUv.y * stretch * 1.50 - scroll * 1.22);

  float fBroad = wlFbm3(uvBroad);
  float fFine = wlNoise(uvFine) * 0.62 + wlNoise(WL_ROT * uvFine * 1.9 + 2.3) * 0.38;
  float fMist = wlNoise(uvMist);
  // Crisp high-contrast vertical glassy ribbons & braided frothy filaments
  float ribbon = pow(clamp(fBroad * 1.18, 0.0, 1.0), 1.35);
  float thread = pow(clamp(fFine * 1.25, 0.0, 1.0), 1.65);
  float filaments = ribbon * 0.48 + thread * 0.38 + fMist * 0.14;

  // Perturb normal smoothly from elongated filament slope for crisp wet specular highlights
  float dn = (fFine - 0.5) * 0.52 + (fBroad - 0.5) * 0.32;
  vec3 Np = normalize(N + vec3(dn * 0.70, dn * 0.24, -dn * 0.48));

  // Physical air entrainment: glassy aqua overfall crest -> braided turquoise + foam sheet -> frothy plunge base
  float crestBend = exp(-pow((s - 0.25) / 0.09, 2.0)) * 0.14;
  float midAir = smoothstep(0.22, 0.80, s) * 0.24;
  float plungeAir = smoothstep(0.70, 0.98, s) * 0.42;
  float edgeAir = smoothstep(0.68, 0.98, edge) * 0.18;
  float aeration = clamp(smoothstep(0.44, 0.82, filaments * 0.92 + crestBend + midAir + plungeAir + edgeAir), 0.0, 1.0);
  // Keep upper approach & rounded overfall lip clearly glassy and translucent
  aeration *= mix(0.28, 1.0, smoothstep(0.08, 0.34, s));

  // Core refractive water tint (linked to clarity & day/night lighting)
  float absorbScale;
  float depthRate;
  float turbBlend;
  vec3 shallowTint;
  vec3 deepTint;
  wlComputeOptics(uClarity, uBoilAmt, uLightLevel, uShallowScatter, uDeepScatter, absorbScale, depthRate, turbBlend, shallowTint, deepTint);

  vec3 localDiff;
  vec3 localSpec;
  wlEvalLocalLights(
    vWPos, Np, V, 0.14,
    uFirePos, uFireColor, uFireInt,
    uLantern0Pos, uLantern0Int,
    uLantern1Pos, uLantern1Int,
    uLanternColor,
    localDiff, localSpec
  );
  // Stone divider partially shields the waterfall from the campfire; warm rim kisses only the campfire-facing flank
  float fireExpose = smoothstep(-0.9, 2.2, vWPos.x) * 0.58 + 0.10;
  localDiff *= fireExpose;
  localSpec *= fireExpose;

  vec3 bodyCol = mix(deepTint * 1.15, shallowTint * 1.28, 0.58 + 0.36 * fBroad);
  if (uHasRefract > 0.5) {
    vec2 screenUV = gl_FragCoord.xy / max(uResolution, vec2(1.0));
    vec2 rOff = vec2(Np.x, -Np.z) * 0.026 * (1.0 - aeration * 0.72) * (1.0 - turbBlend * 0.65);
    vec3 bg = texture2D(uSceneColor, clamp(screenUV + rOff, 0.002, 0.998)).rgb;
    float clarityVis = mix(0.62, 0.16, turbBlend) * (1.0 - aeration * 0.88) * (0.65 + 0.35 * abs(faceCn));
    bodyCol = mix(bodyCol, bg * mix(vec3(0.76, 0.96, 1.00), vec3(0.72, 0.76, 0.64), turbBlend), clamp(clarityVis, 0.0, 0.74));
  }

  // Physically lit aerated whitewater foam (silvery-cool moonlight at night, never fluorescent or lavender!)
  float ndotl = max(dot(Np, L), 0.0);
  vec3 foamLight = uAmbientLight + uSunColor * uKeyIrradiance * (0.40 + 0.60 * ndotl) + localDiff * 0.45;
  vec3 foamAlbedo = mix(vec3(0.84, 0.95, 0.98), vec3(0.74, 0.77, 0.66), turbBlend * 0.55);
  bodyCol += localDiff * 0.09 * (1.0 - aeration * 0.4);

  vec3 col = mix(bodyCol, foamAlbedo * foamLight, aeration);

  // Fresnel sky catch + crisp wet GGX highlight along the curved overfall lip
  float fresnel = 0.03 + 0.97 * pow(1.0 - max(dot(Np, V), 0.0), 4.0);
  vec3 skyRefl = mix(uSkyHorizon, uSkyZenith, 0.38);
  col = mix(col, skyRefl, fresnel * 0.36 * (1.0 - aeration * 0.75) * mix(1.0, 0.55, uNightFactor));
  col += uSunColor * wlSpecGGX(Np, V, L, mix(0.11, 0.32, aeration)) * 1.95 * uSpecScale;
  col += localSpec * mix(0.55, 1.05, uNightFactor) * (1.0 - aeration * 0.5);

  if (uFreezeAmt > 0.01) {
    vec3 iceCol = mix(vec3(0.52, 0.80, 0.92), vec3(0.86, 0.95, 0.99), fFine) * foamLight;
    col = mix(col, iceCol, uFreezeAmt * 0.78);
  }

  // Seamless intake blend at top of weir notch + organic wispy feathered sides in free-fall
  float topIn = smoothstep(0.0, 0.14, s);
  float botOut = smoothstep(1.0, 0.90, s);
  float sideNoise = wlNoise(vec2(vUv.x * 7.5 + backOff, vUv.y * 2.1 - scroll * 1.05));
  float freeFall = smoothstep(0.16, 0.36, s);
  float edgeFeather = 1.0 - smoothstep(0.72 - sideNoise * 0.18, 1.00, edge);
  float sideMask = mix(1.0, edgeFeather, freeFall);
  float streamHole = smoothstep(0.18, 0.56, filaments + (1.0 - edge) * 0.30);

  float backFade = faceCn < -0.15 ? 0.50 : 1.0;
  float baseAlpha = mix(0.52, 0.86, aeration) * (0.64 + 0.36 * streamHole);
  float alpha = topIn * botOut * sideMask * backFade * baseAlpha * clamp(flowAlpha, 0.0, 1.0);
  alpha = max(alpha, topIn * botOut * sideMask * uFreezeAmt * 0.82 * clamp(flowAlpha, 0.0, 1.0));
  if (alpha < 0.015) discard;

  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,Di=`
varying vec2 vUv;
varying vec3 vWPos;
void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,Ui=`
uniform float uTime;
uniform float uAlpha;
uniform float uClarity;
uniform float uFreezeAmt;
uniform float uClipY;
uniform float uClipSign;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uAmbientLight;
uniform float uKeyIrradiance;
uniform vec3 uFirePos;
uniform vec3 uFireColor;
uniform float uFireInt;
uniform vec3 uLantern0Pos;
uniform float uLantern0Int;
uniform vec3 uLantern1Pos;
uniform float uLantern1Int;
uniform vec3 uLanternColor;
varying vec2 vUv;
varying vec3 vWPos;
`+se+`
void main() {
  if (uClipSign != 0.0 && (vWPos.y - uClipY) * uClipSign < 0.0) discard;
  if (uAlpha <= 0.01) discard;

  float t = uTime * (1.0 - uFreezeAmt * 0.94);
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  if (r >= 1.0) discard;

  // Domain-warped organic outward-spreading lacy foam (zero periodic pinwheel!)
  vec2 dir = r > 0.001 ? p / r : vec2(0.0, 1.0);
  vec2 warp = vec2(
    wlNoise(p * 3.2 - dir * t * 1.4),
    wlNoise(WL_ROT * p * 3.4 - dir * t * 1.2 + 6.1)
  ) - 0.5;
  vec2 q = p + warp * 0.28;
  float f1 = wlFbm3(q * 4.4 - dir * t * 1.95);
  float f2 = wlNoise(WL_ROT * q * 9.2 - dir * t * 2.6 + 2.7);
  float ring = sin(r * 14.5 - t * 6.4 + f1 * 3.8) * 0.5 + 0.5;
  float lace = smoothstep(0.36, 0.78, f1 * 0.52 + f2 * 0.32 + ring * 0.28);

  float core = smoothstep(0.48, 0.08, r) * (0.38 + 0.62 * f1);
  float halo = smoothstep(0.96, 0.22, r) * lace;
  float mask = clamp(max(core, halo * 0.78) * smoothstep(1.0, 0.56, r), 0.0, 1.0);
  if (mask < 0.02) discard;

  vec3 N = vec3(0.0, 1.0, 0.0);
  vec3 V = normalize(cameraPosition - vWPos);
  vec3 L = normalize(uSunDir);
  vec3 localDiff;
  vec3 localSpec;
  wlEvalLocalLights(
    vWPos, N, V, 0.45,
    uFirePos, uFireColor, uFireInt,
    uLantern0Pos, uLantern0Int,
    uLantern1Pos, uLantern1Int,
    uLanternColor,
    localDiff, localSpec
  );
  float turbBlend = smoothstep(0.18, 0.90, 1.0 - clamp(uClarity, 0.0, 1.0));
  vec3 albedo = mix(vec3(0.88, 0.95, 0.98), vec3(0.76, 0.79, 0.68), turbBlend * 0.55);
  float fireExpose = smoothstep(-0.9, 2.2, vWPos.x) * 0.55 + 0.12;
  vec3 lit = uAmbientLight + uSunColor * uKeyIrradiance * (0.38 + 0.62 * max(L.y, 0.0)) + localDiff * 0.48 * fireExpose;
  gl_FragColor = vec4(albedo * lit, mask * uAlpha * 0.78);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,Ti=`
uniform float uTime;
uniform float uFreezeAmt;
varying vec3 vWPos;
varying vec3 vWNorm;
varying float vElev;

void main() {
  float t = uTime * (1.0 - uFreezeAmt * 0.95);
  vec3 p = position;
  float elev = clamp(p.y, 0.0, 1.0);
  vElev = elev;
  float boil = sin(p.x * 7.5 + t * 8.4) * cos(p.z * 8.2 - t * 7.6) * 0.14
             + sin(p.x * 13.0 - p.z * 11.0 + t * 12.2) * 0.06;
  p += normal * boil * elev;
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vWPos = wp.xyz;
  vWNorm = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,ki=`
uniform float uTime;
uniform float uAlpha;
uniform float uClarity;
uniform float uFreezeAmt;
uniform float uClipY;
uniform float uClipSign;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uAmbientLight;
uniform float uKeyIrradiance;
uniform vec3 uFirePos;
uniform vec3 uFireColor;
uniform float uFireInt;
uniform vec3 uLantern0Pos;
uniform float uLantern0Int;
uniform vec3 uLantern1Pos;
uniform float uLantern1Int;
uniform vec3 uLanternColor;
varying vec3 vWPos;
varying vec3 vWNorm;
varying float vElev;
`+se+`
void main() {
  if (uClipSign != 0.0 && (vWPos.y - uClipY) * uClipSign < 0.0) discard;
  if (uAlpha <= 0.01) discard;

  float t = uTime * (1.0 - uFreezeAmt * 0.95);
  vec3 N = normalize(vWNorm);
  vec3 V = normalize(cameraPosition - vWPos);
  vec3 L = normalize(uSunDir);

  float n = wlFbm3(vWPos.xz * 4.2 + vec2(0.0, -t * 2.1) + vWPos.y * 2.2);
  float rimSoft = pow(clamp(abs(dot(N, V)), 0.0, 1.0), 0.75);
  float baseFade = smoothstep(0.02, 0.34, vElev);
  float mask = smoothstep(0.24, 0.72, n + 0.25 * (1.0 - vElev)) * rimSoft * baseFade;
  if (mask < 0.02) discard;

  vec3 localDiff;
  vec3 localSpec;
  wlEvalLocalLights(
    vWPos, N, V, 0.5,
    uFirePos, uFireColor, uFireInt,
    uLantern0Pos, uLantern0Int,
    uLantern1Pos, uLantern1Int,
    uLanternColor,
    localDiff, localSpec
  );
  float turbBlend = smoothstep(0.18, 0.90, 1.0 - clamp(uClarity, 0.0, 1.0));
  vec3 albedo = mix(vec3(0.90, 0.96, 0.99), vec3(0.78, 0.80, 0.70), turbBlend * 0.55);
  float ndl = 0.42 + 0.58 * max(dot(N, L), 0.0);
  float fireExpose = smoothstep(-0.9, 2.2, vWPos.x) * 0.55 + 0.12;
  vec3 lit = uAmbientLight + uSunColor * uKeyIrradiance * ndl + localDiff * 0.52 * fireExpose;
  gl_FragColor = vec4(albedo * lit, mask * uAlpha * 0.74);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,Bi=`
varying vec3 vWPos;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,Ei=`
uniform float uTime;
uniform float uClarity;
uniform float uFreezeAmt;
uniform float uKeyIrradiance;
uniform float uLightLevel;
uniform vec3 uAmbientLight;
uniform vec3 uShallowScatter;
uniform vec3 uDeepScatter;
uniform vec3 uSunColor;
varying vec3 vWPos;
varying vec2 vUv;

void main() {
  float c = clamp(uClarity, 0.0, 1.0);
  float turbBlend = smoothstep(0.18, 0.90, 1.0 - c);
  float lit = max(uLightLevel, 0.08);
  vec3 sc = mix(uShallowScatter * 1.02, vec3(0.20, 0.24, 0.11) * lit, turbBlend);
  vec3 dc = mix(uDeepScatter * 0.92, vec3(0.055, 0.072, 0.036) * lit, turbBlend);
  float depth = clamp(-vWPos.y / 6.8, 0.0, 1.0);
  vec3 col = mix(sc, dc, pow(depth, 0.78));

  float ray = sin(vWPos.x * 1.65 + vWPos.y * 0.75 + uTime * 1.1) * 0.5 + 0.5;
  ray = pow(ray, 3.0) * (1.0 - depth) * 0.22 * uKeyIrradiance * pow(c, 1.4);
  col += uSunColor * ray;

  float meniscus = smoothstep(0.955, 0.995, vUv.y);
  vec3 menLight = uAmbientLight + uSunColor * uKeyIrradiance * 0.65;
  col += mix(vec3(0.65, 0.92, 0.96), vec3(0.76, 0.78, 0.66), turbBlend) * menLight * meniscus * 0.72;

  if (uFreezeAmt > 0.01) {
    float iceRim = smoothstep(0.88, 0.99, vUv.y);
    col = mix(col, vec3(0.82, 0.94, 0.99) * menLight, iceRim * uFreezeAmt * 0.85);
  }

  float alpha = mix(0.22, 0.56, pow(depth, 0.65)) * mix(2.05, 0.68, c);
  alpha = max(alpha, meniscus * 0.82);
  gl_FragColor = vec4(col, clamp(alpha, 0.14, 0.90));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,Ni=`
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
`,Gi=`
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
`;function Vi(E,t){return{uTime:t.uTime,uLagoonY:{value:q},uCausticsOn:{value:1},uCausticScale:t.uCausticScale,uClarity:t.uClarity,uSunDir:t.uSunDir,uSunColor:t.uSunColor,uAmbientLight:t.uAmbientLight,uKeyIrradiance:t.uKeyIrradiance,uFirePos:t.uFirePos,uFireColor:t.uFireColor,uFireInt:t.uFireInt,uLantern0Pos:t.uLantern0Pos,uLantern0Int:t.uLantern0Int,uLantern1Pos:t.uLantern1Pos,uLantern1Int:t.uLantern1Int,uLanternColor:t.uLanternColor,uUpperWaterY:{value:4.55},uMidWaterY:{value:2.48},uUpperWaterAmt:{value:1},uMidWaterAmt:{value:1},uClipY:{value:q},uClipSign:{value:0},uWetMap:{value:E},uWetBounds:{value:new qe(Mt,xt,1/Y,1/vt)},uWetYRange:{value:new Ht(rt,1/mt)},uWetEnabled:{value:1},uFreezeAmt:{value:0}}}U(Vi,"createSharedSurfaceUniforms");function kt(E,t,e){return E.customProgramCacheKey=()=>"water-lab-std-v2",E.onBeforeCompile=i=>{Object.assign(i.uniforms,t),i.vertexShader=i.vertexShader.replace("#include <common>",`#include <common>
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
        vWlNorm = normalize(mat3(modelMatrix) * wlOn);`),i.fragmentShader=i.fragmentShader.replace("#include <common>",`#include <common>
        uniform float uTime;
        uniform float uLagoonY;
        uniform float uCausticsOn;
        uniform float uCausticScale;
        uniform float uClarity;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform vec3 uFirePos;
        uniform vec3 uFireColor;
        uniform float uFireInt;
        uniform vec3 uLantern0Pos;
        uniform float uLantern0Int;
        uniform vec3 uLantern1Pos;
        uniform float uLantern1Int;
        uniform vec3 uLanternColor;
        uniform float uUpperWaterY;
        uniform float uMidWaterY;
        uniform float uUpperWaterAmt;
        uniform float uMidWaterAmt;
        uniform float uClipY;
        uniform float uClipSign;
        uniform sampler2D uWetMap;
        uniform vec4 uWetBounds;
        uniform vec2 uWetYRange;
        uniform float uWetEnabled;
        uniform float uFreezeAmt;
        varying vec3 vWlPos;
        varying vec3 vWlNorm;

        vec2 wlStdHash22(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.xx + p3.yz) * p3.zy);
        }

        float wlCausticCell(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          float md = 8.0;
          float md2 = 8.0;
          for (int y = -1; y <= 1; y++) {
            for (int x = -1; x <= 1; x++) {
              vec2 g = vec2(float(x), float(y));
              vec2 o = wlStdHash22(i + g);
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
        if (vWlPos.y < uLagoonY - 0.1 && uCausticsOn > 0.1) {
          float subD = clamp((uLagoonY - vWlPos.y) / 6.5, 0.0, 1.0);
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.68, 0.92, 0.96), subD * 0.42);
        }`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.18, wlSampleWet());`).replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
        if (uCausticsOn > 0.01) {
          float clar = clamp(uClarity, 0.0, 1.0);
          float clarFade = pow(clar, 1.65);
          float subExt = mix(2.25, 0.15, clar);
          float basinMask = 0.0;
          float sub = 0.0;
          float cFreq = 0.95;

          // Lower lagoon
          if (vWlPos.y < uLagoonY + 0.04) {
            float inLagoon = smoothstep(-1.3, -0.8, vWlPos.z) * smoothstep(10.5, 10.0, vWlPos.z)
                           * smoothstep(-11.3, -10.8, vWlPos.x) * smoothstep(11.3, 10.8, vWlPos.x);
            if (inLagoon > 0.01) {
              sub = max(0.0, uLagoonY - vWlPos.y);
              basinMask = smoothstep(0.0, 0.14, sub) * inLagoon;
            }
          }
          // Mid weir basin
          else if (uMidWaterAmt > 0.02 && vWlPos.y > 1.88 && vWlPos.y < uMidWaterY + 0.04) {
            float inMid = smoothstep(-3.08, -2.92, vWlPos.x) * smoothstep(3.08, 2.92, vWlPos.x)
                        * smoothstep(-5.08, -4.92, vWlPos.z) * smoothstep(-0.98, -1.12, vWlPos.z);
            if (inMid > 0.01) {
              sub = max(0.0, uMidWaterY - vWlPos.y);
              basinMask = smoothstep(0.0, 0.06, sub) * inMid * uMidWaterAmt * 0.72;
              cFreq = 1.45;
            }
          }
          // Upper spring basin
          else if (uUpperWaterAmt > 0.02 && vWlPos.y > 3.88 && vWlPos.y < uUpperWaterY + 0.04) {
            float inUp = smoothstep(-3.08, -2.92, vWlPos.x) * smoothstep(3.08, 2.92, vWlPos.x)
                       * smoothstep(-10.08, -9.92, vWlPos.z) * smoothstep(-4.98, -5.12, vWlPos.z);
            if (inUp > 0.01) {
              sub = max(0.0, uUpperWaterY - vWlPos.y);
              basinMask = smoothstep(0.0, 0.06, sub) * inUp * uUpperWaterAmt * 0.72;
              cFreq = 1.45;
            }
          }

          float mask = basinMask * exp(-sub * subExt) * clarFade;
          if (mask > 0.004) {
            vec2 proj = vWlPos.xz + uSunDir.xz * (sub / max(0.35, abs(uSunDir.y))) * 0.42;
            vec3 wn = normalize(vWlNorm);
            float upFace = pow(clamp(dot(wn, vec3(0.0, 1.0, 0.0)), 0.0, 1.0), 1.25);
            vec2 sideProj = proj + vec2(vWlPos.y * 0.55 + sin(vWlPos.y * 2.2 + uTime) * 0.18, vWlPos.y * 0.35) * (1.0 - upFace);
            float c1 = wlCausticCell(sideProj * cFreq + vec2(uTime * 0.22, -uTime * 0.16));
            float c2 = wlCausticCell(sideProj * (cFreq * 1.44) - vec2(uTime * 0.18, uTime * 0.24) + 3.7);
            float caust = pow(clamp(c1 * 0.6 + c2 * 0.55, 0.0, 1.0), 1.65);
            float facing = upFace + (1.0 - upFace) * 0.18;
            float sunElev = clamp(uSunDir.y * 1.25, 0.15, 1.0);
            float keyStr = uCausticsOn * uCausticScale * mask * facing * sunElev * (1.0 - uFreezeAmt * 0.65) * 1.02;
            reflectedLight.directDiffuse += mix(vec3(0.45, 0.90, 0.98), uSunColor, 0.48) * caust * keyStr;

            // Subtle warm local caustics cast by floating lanterns & nearby campfire (visible on moonlit nights!)
            vec3 localCaust = vec3(0.0);
            if (uLantern0Int > 0.01) {
              vec3 dv = uLantern0Pos - vWlPos;
              float att = uLantern0Int / (1.0 + dot(dv, dv) * 0.55);
              localCaust += uLanternColor * att * 0.32;
            }
            if (uLantern1Int > 0.01) {
              vec3 dv = uLantern1Pos - vWlPos;
              float att = uLantern1Int / (1.0 + dot(dv, dv) * 0.55);
              localCaust += uLanternColor * att * 0.32;
            }
            if (uFireInt > 0.01) {
              vec3 dv = uFirePos - vWlPos;
              float att = uFireInt / (1.0 + dot(dv, dv) * 0.26);
              localCaust += uFireColor * att * 0.14;
            }
            reflectedLight.directDiffuse += localCaust * caust * mask * facing * (1.0 - uFreezeAmt * 0.65);
          }
        }`)},E}U(kt,"patchStandardMaterial");function Yi(){const E=document.createElement("canvas");E.width=64,E.height=64;const t=E.getContext("2d"),e=t.createRadialGradient(32,32,1,32,32,30);e.addColorStop(0,"rgba(255,255,255,0.95)"),e.addColorStop(.35,"rgba(255,255,255,0.48)"),e.addColorStop(.72,"rgba(255,255,255,0.10)"),e.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=e,t.fillRect(0,0,64,64);const i=new Ze(E);return i.needsUpdate=!0,i}U(Yi,"createSoftDropletTexture");function Oi(){const t=document.createElement("canvas");t.width=128,t.height=128;const e=t.getContext("2d"),i=e.createImageData(128,128),o=i.data,r=U((c,l)=>{const a=Math.floor(c),n=Math.floor(l),m=c-a,h=l-n,u=m*m*(3-2*m),f=h*h*(3-2*h),v=$(a,n,19),A=$(a+1,n,19),S=$(a,n+1,19),C=$(a+1,n+1,19);return k(k(v,A,u),k(S,C,u),f)},"vNoise");for(let c=0;c<128;c+=1){const l=c/127*2-1;for(let a=0;a<128;a+=1){const n=a/127*2-1,m=Math.hypot(n,l),h=Math.max(0,1-m),u=h*h*h;let f=0,v=.52,A=n*2.1+3.4,S=l*2.1+7.1;for(let b=0;b<4;b+=1){f+=r(A,S)*v;const p=A*.8-S*.6,g=A*.6+S*.8;A=p*2.05+5.3,S=g*2.05+2.9,v*=.5}const C=F((f-.18)*1.45,0,1),_=F(u*(.35+.85*C),0,1),d=(c*128+a)*4;o[d]=255,o[d+1]=255,o[d+2]=255,o[d+3]=Math.round(_*255)}}e.putImageData(i,0,0);const s=new Ze(t);return s.needsUpdate=!0,s}U(Oi,"createMistCloudTexture");const Pe=class Pe{constructor(t,e,i){this.max=t,this.pos=new Float32Array(t*3),this.vel=new Float32Array(t*3),this.col=new Float32Array(t*3),this.size=new Float32Array(t),this.alpha=new Float32Array(t),this.baseAlpha=new Float32Array(t),this.rot=new Float32Array(t),this.rotVel=new Float32Array(t),this.growRate=new Float32Array(t),this.dragRate=new Float32Array(t),this.life=new Float32Array(t),this.maxLife=new Float32Array(t),this.cursor=0;for(let s=0;s<t;s+=1)this.pos[s*3+1]=-999,this.life[s]=0;const o=new Nt;this.posAttr=new Q(this.pos,3),this.colAttr=new Q(this.col,3),this.sizeAttr=new Q(this.size,1),this.alphaAttr=new Q(this.alpha,1),this.rotAttr=new Q(this.rot,1),this.posAttr.setUsage(ft),this.colAttr.setUsage(ft),this.sizeAttr.setUsage(ft),this.alphaAttr.setUsage(ft),this.rotAttr.setUsage(ft),o.setAttribute("position",this.posAttr),o.setAttribute("color",this.colAttr),o.setAttribute("aSize",this.sizeAttr),o.setAttribute("aAlpha",this.alphaAttr),o.setAttribute("aRot",this.rotAttr);const r=new St({uniforms:{uMap:{value:e},uClipY:{value:q},uClipSign:{value:0},uAmbientLight:i.uAmbientLight,uSunColor:i.uSunColor,uKeyIrradiance:i.uKeyIrradiance,uFirePos:i.uFirePos,uFireColor:i.uFireColor,uFireInt:i.uFireInt,uLantern0Pos:i.uLantern0Pos,uLantern0Int:i.uLantern0Int,uLanternColor:i.uLanternColor,uNightFactor:i.uNightFactor},vertexShader:`
        attribute float aSize;
        attribute float aAlpha;
        attribute float aRot;
        varying vec3 vColor;
        varying vec3 vWPos;
        varying float vAlpha;
        varying float vRot;
        void main() {
          vColor = color;
          vAlpha = aAlpha;
          vRot = aRot;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWPos = wp.xyz;
          vec4 mv = viewMatrix * wp;
          gl_PointSize = clamp(aSize * (340.0 / max(1.2, -mv.z)), 0.0, 148.0);
          gl_Position = projectionMatrix * mv;
        }
      `,fragmentShader:`
        uniform sampler2D uMap;
        uniform float uClipY;
        uniform float uClipSign;
        uniform vec3 uAmbientLight;
        uniform vec3 uSunColor;
        uniform float uKeyIrradiance;
        uniform vec3 uFirePos;
        uniform vec3 uFireColor;
        uniform float uFireInt;
        uniform vec3 uLantern0Pos;
        uniform float uLantern0Int;
        uniform vec3 uLanternColor;
        uniform float uNightFactor;
        varying vec3 vColor;
        varying vec3 vWPos;
        varying float vAlpha;
        varying float vRot;
        void main() {
          if (vAlpha <= 0.004) discard;
          if (uClipSign != 0.0 && (vWPos.y - uClipY) * uClipSign < 0.0) discard;
          vec2 uv = gl_PointCoord - 0.5;
          float cs = cos(vRot);
          float sn = sin(vRot);
          vec2 ruv = vec2(uv.x * cs - uv.y * sn, uv.x * sn + uv.y * cs) + 0.5;
          float mask = texture2D(uMap, clamp(ruv, 0.0, 1.0)).a;
          float a = mask * vAlpha;
          if (a < 0.006) discard;
          // Physically shade mist by environment & warm nearby campfire/lantern (crisp soft vapor by day, dark blue-gray at night!)
          vec3 lit = uAmbientLight * 1.02 + uSunColor * uKeyIrradiance * 0.62;
          if (uFireInt > 0.01) {
            vec3 df = uFirePos - vWPos;
            float att = uFireInt / (1.0 + dot(df, df) * 0.30);
            float expose = smoothstep(-1.0, 2.5, vWPos.x) * 0.65 + 0.10;
            lit += uFireColor * att * 0.48 * expose;
          }
          if (uLantern0Int > 0.01) {
            vec3 dl = uLantern0Pos - vWPos;
            float att = uLantern0Int / (1.0 + dot(dl, dl) * 0.52);
            lit += uLanternColor * att * 0.42;
          }
          vec3 col = vColor * lit;
          float nightDim = mix(1.0, 0.46, uNightFactor);
          gl_FragColor = vec4(col, a * nightDim);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,transparent:!0,depthWrite:!1,vertexColors:!0,blending:Ce});this.points=new Le(o,r),this.points.frustumCulled=!1,this.points.renderOrder=12,this.material=r,this.geometry=o}spawn(t,e,i,o,r,s,c,l,a,n,m,h=.24,u=.55,f=1.6){const v=this.cursor;this.cursor=(this.cursor+1)%this.max;const A=v*3;this.pos[A]=t,this.pos[A+1]=e,this.pos[A+2]=i,this.vel[A]=o,this.vel[A+1]=r,this.vel[A+2]=s,this.col[A]=c,this.col[A+1]=l,this.col[A+2]=a,this.size[v]=n,this.alpha[v]=0,this.baseAlpha[v]=h,this.rot[v]=Math.random()*Math.PI*2,this.rotVel[v]=(Math.random()-.5)*.55,this.growRate[v]=u,this.dragRate[v]=f,this.life[v]=m,this.maxLife[v]=m}update(t){const{pos:e,vel:i,size:o,alpha:r,baseAlpha:s,rot:c,rotVel:l,growRate:a,dragRate:n,life:m,maxLife:h,max:u}=this;for(let f=0;f<u;f+=1){if(m[f]<=0)continue;m[f]-=t;const v=f*3;if(m[f]<=0){e[v+1]=-999,o[f]=0,r[f]=0;continue}const A=Math.exp(-n[f]*t);i[v]*=A,i[v+1]*=A,i[v+2]*=A,e[v]+=i[v]*t,e[v+1]+=i[v+1]*t,e[v+2]+=i[v+2]*t,c[f]+=l[f]*t,o[f]+=a[f]*t;const S=1-m[f]/h[f],C=F(S/.22,0,1),_=F((1-S)/.78,0,1);r[f]=s[f]*(C*C*(3-2*C))*(_*_)}this.posAttr.needsUpdate=!0,this.colAttr.needsUpdate=!0,this.sizeAttr.needsUpdate=!0,this.alphaAttr.needsUpdate=!0,this.rotAttr.needsUpdate=!0}dispose(){this.geometry.dispose(),this.material.dispose()}};U(Pe,"MistParticleSystem");let be=Pe;const _e=class _e{constructor(t,e,i){this.max=t,this.pos=new Float32Array(t*3),this.vel=new Float32Array(t*3),this.col=new Float32Array(t*3),this.size=new Float32Array(t),this.alpha=new Float32Array(t),this.emissive=new Float32Array(t),this.life=new Float32Array(t),this.maxLife=new Float32Array(t),this.gravity=new Float32Array(t),this.cursor=0;for(let s=0;s<t;s+=1)this.pos[s*3+1]=-999,this.life[s]=0;const o=new Nt;this.posAttr=new Q(this.pos,3),this.colAttr=new Q(this.col,3),this.sizeAttr=new Q(this.size,1),this.alphaAttr=new Q(this.alpha,1),this.emissiveAttr=new Q(this.emissive,1),this.posAttr.setUsage(ft),this.colAttr.setUsage(ft),this.sizeAttr.setUsage(ft),this.alphaAttr.setUsage(ft),this.emissiveAttr.setUsage(ft),o.setAttribute("position",this.posAttr),o.setAttribute("color",this.colAttr),o.setAttribute("aSize",this.sizeAttr),o.setAttribute("aAlpha",this.alphaAttr),o.setAttribute("aEmissive",this.emissiveAttr);const r=new St({uniforms:{uMap:{value:e},uClipY:{value:q},uClipSign:{value:0},uAmbientLight:i.uAmbientLight,uSunColor:i.uSunColor,uKeyIrradiance:i.uKeyIrradiance,uFirePos:i.uFirePos,uFireColor:i.uFireColor,uFireInt:i.uFireInt},vertexShader:`
        attribute float aSize;
        attribute float aAlpha;
        attribute float aEmissive;
        varying vec3 vColor;
        varying vec3 vWPos;
        varying float vAlpha;
        varying float vEmissive;
        void main() {
          vColor = color;
          vAlpha = aAlpha;
          vEmissive = aEmissive;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWPos = wp.xyz;
          vec4 mv = viewMatrix * wp;
          gl_PointSize = clamp(aSize * (220.0 / max(1.0, -mv.z)), 0.0, 14.0);
          gl_Position = projectionMatrix * mv;
        }
      `,fragmentShader:`
        uniform sampler2D uMap;
        uniform float uClipY;
        uniform float uClipSign;
        uniform vec3 uAmbientLight;
        uniform vec3 uSunColor;
        uniform float uKeyIrradiance;
        uniform vec3 uFirePos;
        uniform vec3 uFireColor;
        uniform float uFireInt;
        varying vec3 vColor;
        varying vec3 vWPos;
        varying float vAlpha;
        varying float vEmissive;
        void main() {
          if (vAlpha <= 0.01) discard;
          if (uClipSign != 0.0 && (vWPos.y - uClipY) * uClipSign < 0.0) discard;
          vec4 t = texture2D(uMap, gl_PointCoord);
          float a = t.a * vAlpha;
          if (a < 0.02) discard;
          vec3 lit = uAmbientLight + uSunColor * uKeyIrradiance * 0.65;
          if (uFireInt > 0.01) {
            vec3 df = uFirePos - vWPos;
            lit += uFireColor * (uFireInt / (1.0 + dot(df, df) * 0.25)) * 0.7;
          }
          vec3 col = mix(vColor * lit, vColor * 1.35, vEmissive);
          gl_FragColor = vec4(col, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,transparent:!0,depthWrite:!1,vertexColors:!0,blending:Ce});this.points=new Le(o,r),this.points.frustumCulled=!1,this.points.renderOrder=14,this.material=r,this.geometry=o}spawn(t,e,i,o,r,s,c,l,a,n,m,h=-10.2,u=0){const f=this.cursor;this.cursor=(this.cursor+1)%this.max;const v=f*3;this.pos[v]=t,this.pos[v+1]=e,this.pos[v+2]=i,this.vel[v]=o,this.vel[v+1]=r,this.vel[v+2]=s,this.col[v]=c,this.col[v+1]=l,this.col[v+2]=a,this.size[f]=n,this.alpha[f]=u>.5?.92:.62,this.emissive[f]=u,this.life[f]=m,this.maxLife[f]=m,this.gravity[f]=h}update(t,e=null){const{pos:i,vel:o,size:r,alpha:s,emissive:c,life:l,maxLife:a,gravity:n,max:m}=this;for(let h=0;h<m;h+=1){if(l[h]<=0)continue;l[h]-=t;const u=h*3;if(l[h]<=0){i[u+1]=-999,r[h]=0,s[h]=0;continue}if(o[u+1]+=n[h]*t,i[u]+=o[u]*t,i[u+1]+=o[u+1]*t,i[u+2]+=o[u+2]*t,e&&c[h]<.5&&n[h]<0&&o[u+1]<0){const v=e(i[u],i[u+2]);if(i[u+1]<=v){l[h]=0,i[u+1]=-999,r[h]=0,s[h]=0;continue}}const f=F(l[h]/a[h],0,1);s[h]=(c[h]>.5?.92:.58)*f*f,r[h]*=Math.max(.9,.992-(1-f)*.03)}this.posAttr.needsUpdate=!0,this.colAttr.needsUpdate=!0,this.sizeAttr.needsUpdate=!0,this.alphaAttr.needsUpdate=!0,this.emissiveAttr.needsUpdate=!0}dispose(){this.geometry.dispose(),this.material.dispose()}};U(_e,"SprayParticleSystem");let Se=_e;const Ie=class Ie{constructor(t,e,i,o){this.maxRibbons=12,this.segLen=26,this.segRing=20;const r=(this.segLen+1)*(this.segRing+1),s=this.segLen*this.segRing*2;this.vertsPerRibbon=r,this.trisPerRibbon=s;const c=this.maxRibbons*r,l=this.maxRibbons*s*3;this.posArr=new Float32Array(c*3),this.normArr=new Float32Array(c*3),this.uvArr=new Float32Array(c*2),this.metaArr=new Float32Array(c*4),this.flowArr=new Float32Array(c*2),this.idxArr=new Uint32Array(l);const a=this.segRing+1;let n=0;for(let u=0;u<this.maxRibbons;u+=1){const f=u*r;for(let v=0;v<this.segLen;v+=1)for(let A=0;A<this.segRing;A+=1){const S=f+v*a+A,C=S+1,_=S+a,d=_+1;this.idxArr[n]=S,this.idxArr[n+1]=C,this.idxArr[n+2]=d,this.idxArr[n+3]=S,this.idxArr[n+4]=d,this.idxArr[n+5]=_,n+=6}}this.geometry=new Nt,this.posAttr=new Q(this.posArr,3),this.normAttr=new Q(this.normArr,3),this.uvAttr=new Q(this.uvArr,2),this.metaAttr=new Q(this.metaArr,4),this.flowAttr=new Q(this.flowArr,2),this.posAttr.setUsage(ft),this.normAttr.setUsage(ft),this.uvAttr.setUsage(ft),this.metaAttr.setUsage(ft),this.flowAttr.setUsage(ft),this.geometry.setAttribute("position",this.posAttr),this.geometry.setAttribute("normal",this.normAttr),this.geometry.setAttribute("uv",this.uvAttr),this.geometry.setAttribute("aWfMeta",this.metaAttr),this.geometry.setAttribute("aWfFlow",this.flowAttr),this.geometry.setIndex(new Q(this.idxArr,1)),this.geometry.setDrawRange(0,0),this.material=new St({uniforms:{...t,uFreezeAmt:{value:0},uBoilAmt:{value:0},uHasRefract:e.uHasRefract,uResolution:e.uResolution,uSceneColor:e.uSceneColor,uSceneDepth:e.uSceneDepth,uClipY:i,uClipSign:o},vertexShader:Ii,fragmentShader:Ri,transparent:!0,depthWrite:!1,side:pe}),this.group=new gt,this.mesh=new V(this.geometry,this.material),this.mesh.renderOrder=7,this.mesh.frustumCulled=!1,this.group.add(this.mesh),this.maxCollars=8,this.collars=[];const m=new Ct(2,2,1,1);m.rotateX(-Math.PI/2);const h=new He(1,20,12,0,Math.PI*2,0,Math.PI*.52);for(let u=0;u<this.maxCollars;u+=1){const f=new St({uniforms:{...t,uAlpha:{value:0},uFreezeAmt:this.material.uniforms.uFreezeAmt,uClipY:i,uClipSign:o},vertexShader:Di,fragmentShader:Ui,transparent:!0,depthWrite:!1,side:Kt}),v=new St({uniforms:{...t,uAlpha:{value:0},uFreezeAmt:this.material.uniforms.uFreezeAmt,uClipY:i,uClipSign:o},vertexShader:Ti,fragmentShader:ki,transparent:!0,depthWrite:!1,side:Kt}),A=new gt,S=new V(m,f);S.position.y=.025,S.renderOrder=8;const C=new V(h,v);C.position.y=-.02,C.renderOrder=8,A.add(S,C),A.visible=!1,this.group.add(A),this.collars.push({group:A,disc:S,cushion:C,discMat:f,cushionMat:v})}this.activeRibbons=[],this._spine=[]}clear(){this.activeRibbons.length=0,this.geometry.setDrawRange(0,0);for(let t=0;t<this.collars.length;t+=1)this.collars[t].group.visible=!1}update(t,e,i=!1){const o=i?1:1-Math.exp(-8.5*e),r=i?1:1-Math.exp(-7.2*e),s=new Set;for(let l=0;l<t.length;l+=1){const a=t[l];let n=null,m=0;for(let u=0;u<this.activeRibbons.length;u+=1){if(s.has(u))continue;const f=this.activeRibbons[u];if(f.planeKey!==a.planeKey)continue;const v=Math.min(f.spanMax,a.spanMax)-Math.max(f.spanMin,a.spanMin);v>m&&(m=v,n=u)}const h=F(.28+a.qNorm*.72,.25,.96);if(n!==null){s.add(n);const u=this.activeRibbons[n];u.spanMin=a.spanMin,u.spanMax=a.spanMax,u.width=k(u.width,a.width,o),u.lipX=k(u.lipX,a.lipX,o),u.lipZ=k(u.lipZ,a.lipZ,o),u.yFloor=k(u.yFloor,a.yFloor,o),u.yLand=k(u.yLand,a.yLand,o),u.yBottom=k(u.yBottom,a.yBottom,o),u.v0=k(u.v0,a.v0,o),u.thick0=k(u.thick0,a.thick0,o),u.qNorm=k(u.qNorm,a.qNorm,o),u.impactSpeed=k(u.impactSpeed,a.impactSpeed,o),u.landX=k(u.landX,a.landX,o),u.landZ=k(u.landZ,a.landZ,o),u.alpha=k(u.alpha,h,o),u.isLagoon=a.isLagoon,u.isWaterLanding=a.isWaterLanding}else this.activeRibbons.length<this.maxRibbons&&(this.activeRibbons.push({...a,alpha:i?h:h*.22,thick0:i?a.thick0:a.thick0*.45,v0:i?a.v0:a.v0*.72}),s.add(this.activeRibbons.length-1))}for(let l=this.activeRibbons.length-1;l>=0;l-=1){if(s.has(l))continue;const a=this.activeRibbons[l];a.alpha=k(a.alpha,0,r),a.qNorm=k(a.qNorm,0,r),a.thick0=k(a.thick0,.025,r),a.v0=k(a.v0,.42,r);const n=Math.max(.25,a.yFloor-a.yLand),m=(-.58+Math.sqrt(.3364+19.6*n))/9.8;a.landX=a.lipX+a.dx*a.v0*m,a.landZ=a.lipZ+a.dz*a.v0*m,a.alpha<.015&&this.activeRibbons.splice(l,1)}const c=Math.min(this.activeRibbons.length,this.maxRibbons);for(let l=0;l<c;l+=1)this._writeRibbon(l,this.activeRibbons[l]);this.posAttr.needsUpdate=!0,this.normAttr.needsUpdate=!0,this.uvAttr.needsUpdate=!0,this.metaAttr.needsUpdate=!0,this.flowAttr.needsUpdate=!0,this.geometry.setDrawRange(0,c*this.trisPerRibbon*3);for(let l=0;l<this.collars.length;l+=1){const a=this.collars[l];if(l>=c||this.activeRibbons[l].alpha<.03){a.group.visible=!1;continue}const n=this.activeRibbons[l],m=F(n.qNorm,.15,1.3),h=n.alpha*F(.35+m*.65,0,1)*(n.isWaterLanding?.96:.62);a.group.visible=!0,a.group.position.set(n.landX,n.yLand+.015,n.landZ),a.group.rotation.y=Math.atan2(n.dx,n.dz);const u=Math.max(.55,n.width*.5)*(.85+.22*m),f=(.62+.28*m)*(n.isWaterLanding?1:.72);a.disc.scale.set(u*1.28,1,f*1.06),a.cushion.scale.set(u*.92,F(.11+m*.1,.06,.24),f*.36),a.discMat.uniforms.uAlpha.value=h,a.cushionMat.uniforms.uAlpha.value=h*(n.isWaterLanding?1:.78)}}_writeRibbon(t,e){const{segLen:i,segRing:o,vertsPerRibbon:r,posArr:s,normArr:c,uvArr:l,metaArr:a,flowArr:n,_spine:m}=this,h=.22,u=9.8,f=.58,v=.74,A=e.dx,S=e.dz,C=S,_=-A,d=e.thick0*.5,b=e.yFloor+d+.024,p=e.yFloor+d+.008,g=Math.max(.28,p-e.yBottom),w=Math.max(.35,e.v0),x=(-f+Math.sqrt(f*f+2*u*g))/u;m.length=i+1;let D=0;for(let P=0;P<=i;P+=1){const L=P/i;let I,W,G=0,O=w;if(L<=h){const H=L/h;I=-v*(1-H);const X=H*H,st=X*H,lt=-(f/w)*v;W=(2*st-3*X+1)*b+(-2*st+3*X)*p+(st-X)*Math.max(-.07,lt*.45),W=Math.max(W,e.yFloor+d+.006)}else{G=(L-h)/(1-h);const H=G*x;I=w*H,W=p-f*H-.5*u*H*H,O=Math.hypot(w,f+u*H)}if(P>0){const H=m[P-1];D+=Math.hypot(I-H.horiz,W-H.y)}m[P]={s:L,tau:G,horiz:I,y:W,arcLen:D,speedRatio:O/w}}const T=o+1,B=t*r,y=F(.45+e.qNorm*.72,.35,1.5),M=e.alpha;for(let P=0;P<=i;P+=1){const L=m[P],I=m[Math.max(0,P-1)],W=m[Math.min(i,P+1)];let G=W.horiz-I.horiz,O=W.y-I.y;const H=Math.hypot(G,O)||1;G/=H,O/=H;const X=-O,st=G,ht=(e.thick0/Math.pow(L.speedRatio,.56)+.058*L.tau*L.tau*F(e.qNorm,.2,1))*.5,N=1-.08*Math.sin(L.tau*Math.PI*.85)+.08*L.tau*L.tau,ot=e.width*.5*N,at=e.lipX+A*L.horiz,Z=e.lipZ+S*L.horiz;for(let it=0;it<=o;it+=1){const j=it/o*Math.PI*2,nt=Math.cos(j),pt=Math.sin(j),wt=Math.sign(nt)*Math.pow(Math.abs(nt),.58),bt=pt,dt=wt*ot,ct=bt*ht,ut=at+C*dt+A*(X*ct),At=L.y+st*ct,jt=Z+_*dt+S*(X*ct),$t=nt/Math.max(.18,ot),Gt=pt/Math.max(.06,ht);let Vt=C*$t+A*(X*Gt),Qt=st*Gt,It=_*$t+S*(X*Gt);const ue=Math.hypot(Vt,Qt,It)||1;Vt/=ue,Qt/=ue,It/=ue;const me=B+P*T+it,Yt=me*3;s[Yt]=ut,s[Yt+1]=At,s[Yt+2]=jt,c[Yt]=Vt,c[Yt+1]=Qt,c[Yt+2]=It;const oe=me*2;l[oe]=wt*.5+.5,l[oe+1]=L.arcLen;const ae=me*4;a[ae]=L.s,a[ae+1]=L.speedRatio,a[ae+2]=Math.abs(wt),a[ae+3]=bt,n[oe]=M,n[oe+1]=y}}}dispose(){this.geometry.dispose(),this.material.dispose();for(let t=0;t<this.collars.length;t+=1)this.collars[t].discMat.dispose(),this.collars[t].cushionMat.dispose()}};U(Ie,"DynamicWaterfallField");let Me=Ie;const Re=class Re{constructor(){this.host=document.getElementById("wl-canvas-host"),this.state={scheme:"c",tool:"orbit",time:"noon",phase:"liquid",view:"overview",cutaway:!1,swimmer:!0,gateClosed:!1,clarity:.78,waveAmp:.95,fireLit:!0},this.simTime=0,this.frameTick=0,this.freezeAmt=0,this.boilAmt=0,this.isUnderwater=!1,this.shaderErrors=[],this.camLerp=null,this.bodies=[],this.extraBodyCursor=0,this.pointerDown=!1,this.pointerMoved=!1,this.pointerStart=new Ht,this.raycaster=new Qe,this.ndc=new Ht,this.lagoonPlane=new Je(new K(0,1,0),-q),this.fpsAccum=0,this.fpsFrames=0,this.toastTimer=null,this.swimmerAngle=.6,this.baselineReady=!1,this.seagrassUniforms=null,this.fishList=[],this._initRenderer(),this.renderer&&(this.envUniforms={uTime:{value:0},uClarity:{value:this.state.clarity},uWaveAmp:{value:this.state.waveAmp},uSunDir:{value:new K(.56,.72,.42).normalize()},uSunColor:{value:new R(16774628)},uSkyHorizon:{value:new R(12181490)},uSkyZenith:{value:new R(2584499)},uShallowScatter:{value:new R(2802872)},uDeepScatter:{value:new R(405327)},uUwFogColor:{value:new R(809843)},uAmbientLight:{value:new R(10208472)},uKeyIrradiance:{value:1},uLightLevel:{value:1},uCausticScale:{value:1},uSpecScale:{value:1},uNightFactor:{value:0},uFirePos:{value:Wt.clone().add(new K(0,1.05,0))},uFireColor:{value:new R(16751164)},uFireInt:{value:1.2},uLantern0Pos:{value:new K(4.6,.45,6.2)},uLantern0Int:{value:0},uLantern1Pos:{value:new K(0,-99,0)},uLantern1Int:{value:0},uLanternColor:{value:new R(16757837)}},this._initScene(),this._initTerrainAndFluid(),this._initPropsAndUnderwaterWorld(),this._initWaterSystems(),this._initBaselineMaterials(),this._initPhysicsBodies(),this._initSwimmer(),this._initParticlesAndAtmosphere(),this._initRenderTargets(),this._bindUI(),this._applyQueryParams(),this._prewarm(),this._syncUI(),this._applySchemeVisibility(),this._applyTimePreset(this.state.time),window.__waterLab={setScheme:U(t=>this.setScheme(t),"setScheme"),setView:U((t,e=!0)=>this.setView(t,e),"setView"),setTime:U(t=>this.setTime(t),"setTime"),setClarity:U(t=>this.setClarity(t),"setClarity"),setPhase:U(t=>this.setPhase(t),"setPhase"),setPhaseInstant:U(t=>{this.setPhase(t),this.freezeAmt=t==="ice"?1:0,this.boilAmt=t==="boil"?1:0},"setPhaseInstant"),setCutaway:U(t=>this.setCutaway(t),"setCutaway"),setGateClosed:U(t=>this.setGateClosed(t),"setGateClosed"),setDamCell:U((t,e,i,o)=>{!Tt(t,e,i)||i>=et||(this.terrain.set(t,e,i,o?he:tt),o&&(this.voxelFluid.mass[z(t,e,i)]=0),this._rebuildTerrainMeshes())},"setDamCell"),setInfoOpen:U(t=>this._setInfoOpen(t),"setInfoOpen"),setDrawerOpen:U(t=>this._setDrawerOpen(t),"setDrawerOpen"),pourAtFire:U(()=>this.voxelFluid.pourAt(Et.gx,Et.gy+1,Et.gz,6),"pourAtFire"),getState:U(()=>({...this.state,isUnderwater:this.isUnderwater,totalSpill:this.voxelFluid.totalSpill,waterfallCount:this.waterfallField?this.waterfallField.activeRibbons.length:0,baselineReady:this.baselineReady}),"getState"),getStats:U(()=>({calls:this.renderer.info.render.calls,triangles:this.renderer.info.render.triangles}),"getStats"),getShaderErrors:U(()=>this.shaderErrors.slice(),"getShaderErrors")},this._lastNow=performance.now(),this._animate=this._animate.bind(this),requestAnimationFrame(this._animate))}_initRenderer(){try{this.renderer=new ti({antialias:!0,powerPreference:"high-performance",preserveDrawingBuffer:!0})}catch(r){this._showFatal(r?.message||"WebGL 初始化失败");return}const t=this.renderer.getContext();if((!t||!(t instanceof WebGL2RenderingContext))&&!t){this._showFatal("当前浏览器不支持 WebGL2 渲染上下文。"),this.renderer=null;return}this.renderer.debug.checkShaderErrors=!0;const e=console.error.bind(console);console.error=(...r)=>{const s=r.map(c=>String(c)).join(" ");(s.includes("THREE.WebGLProgram: Shader Error")||s.includes("THREE.WebGLShader"))&&this.shaderErrors.push(s.slice(0,400)),e(...r)},this.dpr=Math.min(window.devicePixelRatio||1,2),this.renderer.setPixelRatio(this.dpr);const i=this.host.clientWidth||window.innerWidth,o=this.host.clientHeight||window.innerHeight;this.renderer.setSize(i,o,!1),this.renderer.outputColorSpace=ei,this.renderer.toneMapping=ii,this.renderer.toneMappingExposure=1.08,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=si,this.renderer.autoClear=!0,this.host.appendChild(this.renderer.domElement),this.camera=new De(46,i/o,.15,220),this.camera.position.copy(le.overview.pos),this.reflectCam=new De(46,i/o,.15,220),this.controls=new oi(this.camera,this.renderer.domElement),this.controls.target.copy(le.overview.target),this.controls.enableDamping=!0,this.controls.dampingFactor=.065,this.controls.minDistance=2.6,this.controls.maxDistance=42,this.controls.maxPolarAngle=Math.PI*.96,this.controls.minPolarAngle=.08,this.controls.addEventListener("start",()=>{this.camLerp=null}),window.addEventListener("resize",()=>this._onResize())}_showFatal(t){const e=document.getElementById("wl-fatal"),i=document.getElementById("wl-fatal-msg");i&&(i.textContent=t),e&&(e.hidden=!1)}_initScene(){this.scene=new ai,this.scene.fog=new ri(12115184,.0085),this.hemiLight=new ni(9357554,5984836,1.05),this.scene.add(this.hemiLight),this.sunLight=new Ue(16774628,2.35),this.sunLight.position.set(16,22,12),this.sunLight.castShadow=!0,this.sunLight.shadow.mapSize.set(2048,2048),this.sunLight.shadow.camera.near=2,this.sunLight.shadow.camera.far=68;const t=17.5;this.sunLight.shadow.camera.left=-t,this.sunLight.shadow.camera.right=t,this.sunLight.shadow.camera.top=t,this.sunLight.shadow.camera.bottom=-t,this.sunLight.shadow.bias=-5e-4,this.sunLight.shadow.normalBias=.03,this.scene.add(this.sunLight),this.fillLight=new Ue(9097448,.42),this.fillLight.position.set(-14,8,16),this.scene.add(this.fillLight),this.skyUniforms={uZenith:{value:new R(2584499)},uHorizon:{value:new R(12181490)},uGround:{value:new R(4942458)},uSunDir:{value:new K(.56,.72,.42).normalize()},uSunGlow:{value:new R(16774095)},uStars:{value:0}},this.skyDome=new V(new He(120,32,20),new St({uniforms:this.skyUniforms,vertexShader:Li,fragmentShader:Fi,side:li,depthWrite:!1,fog:!1})),this.scene.add(this.skyDome)}_initTerrainAndFluid(){this.terrain=new ye,this.voxelFluid=new xe(this.terrain),this.ripple=new we,this.ripple.bakeSolidMask(this.terrain),this.sharedUniforms=Vi(this.voxelFluid.wetTexture,this.envUniforms),this.terrainMat=kt(new zt({vertexColors:!0,roughness:.86,metalness:.04}),this.sharedUniforms),this.terrainMesh=new V(this.terrain.buildGeometry(!1),this.terrainMat),this.terrainMesh.castShadow=!0,this.terrainMesh.receiveShadow=!0,this.scene.add(this.terrainMesh),this.frontWallMesh=new V(this.terrain.buildGeometry(!0),this.terrainMat),this.frontWallMesh.castShadow=!0,this.frontWallMesh.receiveShadow=!0,this.scene.add(this.frontWallMesh);const t=kt(new zt({color:2767172,roughness:.88,metalness:.08}),this.sharedUniforms);this.plinthMesh=new V(new yt(Y+.04,1.1,vt+.04),t),this.plinthMesh.position.set(0,rt-.4,0),this.plinthMesh.receiveShadow=!0,this.scene.add(this.plinthMesh)}_rebuildTerrainMeshes(){const t=this.terrainMesh.geometry;this.terrainMesh.geometry=this.terrain.buildGeometry(!1),t.dispose();const e=this.frontWallMesh.geometry;this.frontWallMesh.geometry=this.terrain.buildGeometry(!0),e.dispose(),this.ripple.bakeSolidMask(this.terrain)}_makeStdMat(t,e=.82,i=.06,o="prop"){this._matCache=this._matCache||new Map;const r=`${o}-${t}`;if(this._matCache.has(r))return this._matCache.get(r);const s=kt(new zt({color:t,roughness:e,metalness:i}),this.sharedUniforms);return this._matCache.set(r,s),s}_initPropsAndUnderwaterWorld(){const t=this._makeStdMat(12169889,.86,.04,"ruin"),e=this._makeStdMat(10130565,.88,.04,"ruinm"),i=this._makeStdMat(8147763,.86,.04,"wood"),o=this._makeStdMat(5716258,.9,.04,"woodd");this._makeStdMat(4147021,.55,.65,"iron");const r=this._makeStdMat(13935690,.36,.78,"brass"),s=this._makeStdMat(6505516,.92,.02,"trunk"),c=this._makeStdMat(4947779,.84,.02,"leafa"),l=this._makeStdMat(6198866,.82,.02,"leafb"),a=U((y,M,P,L,I,W,G,O,H=0,X=0,st=0)=>{const lt=new V(new yt(M,P,L),O);return lt.position.set(I,W,G),lt.rotation.set(H,X,st),lt.castShadow=!0,lt.receiveShadow=!0,y.add(lt),lt},"addBox"),n=new gt;n.position.set(.6,0,4.2),n.rotation.y=.22,a(n,1.15,4.4,1.15,-2.15,-3.5,0,e),a(n,1.4,.5,1.4,-2.15,-5.4,0,t),a(n,1.35,.45,1.35,-2.15,-1.45,0,t),a(n,1.15,4.4,1.15,2.15,-3.5,0,e),a(n,1.4,.5,1.4,2.15,-5.4,0,t),a(n,1.35,.45,1.35,2.15,-1.45,0,t),a(n,1.1,.72,1.05,-1.55,-.95,0,t,0,0,-.22),a(n,1.1,.72,1.05,1.55,-.95,0,t,0,0,.22),a(n,1.25,.72,1.05,-.68,-.58,0,t,0,0,-.08),a(n,1.25,.72,1.05,.68,-.58,0,t,0,0,.08),a(n,.85,.86,1.18,0,-.45,0,e),this.scene.add(n);for(let y=0;y<Zt.length;y+=1){const M=Zt[y],P=M.yMax-M.yMin,L=new gt;L.position.set(M.x,0,M.z),a(L,M.r*1.65,P,M.r*1.65,0,M.yMin+P*.5,0,t),a(L,M.r*2,.5,M.r*2,0,M.yMin+.25,0,e),a(L,M.r*1.9,.36,M.r*1.9,0,M.yMax-.15,0,e),a(L,M.r*.9,.45,M.r*.85,y===0?-.22:.2,M.yMax+.2,.12,t),this.scene.add(L)}a(this.scene,1,3.4,1,2.7,-6.2,6.8,e,1.48,.62,.35),a(this.scene,.95,2.1,.95,-2.2,-3.1,1.3,e),a(this.scene,.9,1.8,.9,3.4,-3.2,.9,t),a(this.scene,.85,2.4,.85,-5.2,-5,7.6,e);const m=this._makeStdMat(14248796,.78,.02,"corala"),h=this._makeStdMat(14721358,.78,.02,"coralb");for(let y=0;y<42;y+=1){const M=-8.5+$(y,1,2)*17.5,P=-.2+$(y,3,4)*9.5,L=this.terrain.getFloorYAtWorld(M,P);if(L>-.3)continue;const I=.22+$(y,5,6)*.36;L>-2.5&&M>3.5&&$(y,7,8)>.62?a(this.scene,I*.8,I*1.4,I*.8,M,L+I*.65,P,y%2===0?m:h,0,$(y,2,9)*3,0):a(this.scene,I*1.3,I*.52,I*1.1,M,L+I*.22,P,y%2===0?e:t,0,$(y,9,1)*3,0)}const u=new gt,f=this.terrain.getFloorYAtWorld(1.9,6.1);u.position.set(1.9,f,6.1);const v=kt(new zt({color:5699048,emissive:1960152,emissiveIntensity:1.85,roughness:.22,metalness:.12}),this.sharedUniforms),A=[[0,.95,0,.38,1.9,.38,.08,.2,-.06],[-.45,.62,.22,.28,1.25,.28,.25,.5,.34],[.42,.7,-.18,.3,1.42,.3,-.18,.1,-.32],[.12,.45,.44,.24,.92,.24,.42,.8,.08],[-.22,.4,-.38,.22,.82,.22,-.38,-.3,.22]];for(let y=0;y<A.length;y+=1){const[M,P,L,I,W,G,O,H,X]=A[y];a(u,I,W,G,M,P,L,v,O,H,X)}this.scene.add(u),this.crystalLight=new re(3864038,9.5,11.5,1.5),this.crystalLight.position.set(1.9,f+1.5,6.1),this.scene.add(this.crystalLight);const S=new gt,C=this.terrain.getFloorYAtWorld(.4,4.3);S.position.set(.4,C,4.3),S.rotation.y=-.35,a(S,1.15,.62,.78,0,.31,0,o),a(S,1.2,.28,.82,0,.72,-.05,i,-.24,0,0),a(S,1.24,.1,.86,0,.56,0,r),a(S,.14,.68,.86,-.36,.36,0,r),a(S,.14,.68,.86,.36,.36,0,r);const _=kt(new zt({color:16765788,emissive:16755234,emissiveIntensity:1.35,roughness:.28,metalness:.82}),this.sharedUniforms);a(S,.88,.14,.54,0,.6,.06,_),this.scene.add(S),this.chestLight=new re(16758858,4.2,6.5,1.6),this.chestLight.position.set(.4,C+1,4.4),this.scene.add(this.chestLight);const d=new gt;d.position.set(-9.6,0,6);for(let y=0;y<3;y+=1){const M=.8+y*2.15;a(d,.34,4.2,.34,M,-.95,-.78,o),a(d,.34,4.2,.34,M,-.95,.78,o)}a(d,5.6,.22,.22,2.8,.54,-.72,o),a(d,5.6,.22,.22,2.8,.54,.72,o);for(let y=0;y<12;y+=1){const M=.7+($(y,2,1)-.5)*.03;a(d,.38,.1,1.98,.25+y*.46,M,0,y%3===0?o:i)}a(d,.26,.45,.26,5.2,.95,-.78,o),this.scene.add(d),this.fireGroup=new gt,this.fireGroup.position.copy(Wt);for(let y=0;y<6;y+=1){const M=y/6*Math.PI*2;a(this.fireGroup,.28,.2,.24,Math.cos(M)*.42,.1,Math.sin(M)*.42,e,0,M,0)}a(this.fireGroup,.78,.16,.16,0,.14,0,o,.12,.4,.16),a(this.fireGroup,.78,.16,.16,0,.14,0,o,-.14,1.5,-.12),a(this.fireGroup,.72,.15,.15,0,.18,0,o,.1,2.5,-.15),this.coalMat=new zt({color:2824724,emissive:16734751,emissiveIntensity:2.2,roughness:.75}),a(this.fireGroup,.46,.12,.46,0,.08,0,this.coalMat),this.flameMatOuter=new Te({color:16739876,transparent:!0,opacity:.88}),this.flameMatInner=new Te({color:16769126,transparent:!0,opacity:.95}),this.flameOuter=new V(new ke(.32,0),this.flameMatOuter),this.flameOuter.scale.set(.85,1.55,.85),this.flameOuter.position.y=.56,this.fireGroup.add(this.flameOuter),this.flameInner=new V(new ke(.18,0),this.flameMatInner),this.flameInner.scale.set(.75,1.35,.75),this.flameInner.position.y=.48,this.fireGroup.add(this.flameInner),this.scene.add(this.fireGroup),this.fireLight=new re(16743218,7.5,12,1.5),this.fireLight.position.copy(Wt).add(new K(0,1.1,0)),this.scene.add(this.fireLight);const b=U((y,M,P=1)=>{const L=this.terrain.getFloorYAtWorld(y,M),I=new gt;I.position.set(y,L,M),I.scale.setScalar(P),a(I,.58,2.3,.58,0,1.15,0,s),a(I,2.35,.95,2.35,0,2.55,0,c),a(I,1.75,.85,1.75,.1,3.35,-.05,l),a(I,1.05,.75,1.05,-.05,4.05,.05,c),this.scene.add(I)},"buildTree");b(-8.8,-8.8,1.15),b(-6.2,-5.8,.92),b(8.6,-8.4,1.08),b(9.8,-3.2,.88),b(-10.4,1.4,.82);const p=new Ct(.22,1.15,1,4);p.translate(0,.575,0);const g=new St({uniforms:{uTime:this.sharedUniforms.uTime,uFreezeAmt:this.sharedUniforms.uFreezeAmt,uClipY:this.sharedUniforms.uClipY,uClipSign:this.sharedUniforms.uClipSign,uAmbientLight:this.envUniforms.uAmbientLight,uSunColor:this.envUniforms.uSunColor,uKeyIrradiance:this.envUniforms.uKeyIrradiance},vertexShader:`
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
        uniform vec3 uAmbientLight;
        uniform vec3 uSunColor;
        uniform float uKeyIrradiance;
        varying vec2 vUv;
        varying vec3 vWPos;
        void main() {
          if (uClipSign != 0.0 && (vWPos.y - uClipY) * uClipSign < 0.0) discard;
          vec3 bot = vec3(0.05, 0.22, 0.18);
          vec3 top = vec3(0.18, 0.52, 0.34);
          vec3 col = mix(bot, top, vUv.y);
          vec3 lit = uAmbientLight * 0.68 + uSunColor * uKeyIrradiance * 0.42;
          float shade = 0.62 + 0.38 * vUv.y;
          gl_FragColor = vec4(col * lit * shade, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,side:Kt}),w=190,x=new ci(p,g,w),D=new hi;let T=0;for(let y=0;y<600&&T<w;y+=1){const M=-8.2+$(y,11,2)*17.5,P=.2+$(y,13,5)*9,L=this.terrain.getFloorYAtWorld(M,P);if(L>-.65||L<-5.2)continue;D.position.set(M,L-.05,P),D.rotation.set(0,$(y,17,3)*Math.PI*2,0);const I=.55+$(y,19,7)*.85;D.scale.set(I,I,I),D.updateMatrix(),x.setMatrixAt(T,D.matrix),T+=1}x.count=T,x.instanceMatrix.needsUpdate=!0,this.scene.add(x);const B=[16747586,16765286,6087142,16739179,16052702];for(let y=0;y<14;y+=1){const M=new gt,P=B[y%B.length],L=kt(new zt({color:P,emissive:P,emissiveIntensity:.22,roughness:.35}),this.sharedUniforms),I=new V(new yt(.2,.16,.44),L);M.add(I);const W=new V(new yt(.06,.18,.2),L);W.position.z=-.28,M.add(W),this.scene.add(M),this.fishList.push({group:M,tail:W,cx:-.5+y%3*1.4,cz:3.4+Math.floor(y/5)*1.3,rx:2.2+y%4*.65,rz:1.4+y%3*.6,y:-1.35-y%5*.85,speed:.38+y%4*.11,phase:y/14*Math.PI*2})}}_initWaterSystems(){const t=this.envUniforms,e={uTime:t.uTime,uClarity:t.uClarity,uSunDir:t.uSunDir,uSunColor:t.uSunColor,uSkyHorizon:t.uSkyHorizon,uSkyZenith:t.uSkyZenith,uShallowScatter:t.uShallowScatter,uDeepScatter:t.uDeepScatter,uAmbientLight:t.uAmbientLight,uKeyIrradiance:t.uKeyIrradiance,uLightLevel:t.uLightLevel,uSpecScale:t.uSpecScale,uNightFactor:t.uNightFactor,uFirePos:t.uFirePos,uFireColor:t.uFireColor,uFireInt:t.uFireInt,uLantern0Pos:t.uLantern0Pos,uLantern0Int:t.uLantern0Int,uLantern1Pos:t.uLantern1Pos,uLantern1Int:t.uLantern1Int,uLanternColor:t.uLanternColor};this.rtUniforms={uSceneColor:{value:null},uSceneDepth:{value:null},uReflectMap:{value:null},uResolution:{value:new Ht(1280,720)},uHasRefract:{value:1}};const i=new Ct(Pt,_t,110,68);i.rotateX(-Math.PI/2),this.opticalUniforms={...e,uLagoonY:{value:q},uNear:{value:this.camera.near},uFar:{value:this.camera.far},uWaveAmp:t.uWaveAmp,uFreezeAmt:{value:0},uBoilAmt:{value:0},uHasReflect:{value:1},uUwFogColor:t.uUwFogColor,uResolution:this.rtUniforms.uResolution,uSceneColor:this.rtUniforms.uSceneColor,uSceneDepth:this.rtUniforms.uSceneDepth,uReflectMap:this.rtUniforms.uReflectMap,uRippleMap:{value:this.ripple.texture},uRippleBounds:{value:new qe(Lt,Ft,1/Pt,1/_t)},uReflectVP:{value:new ui}},this.opticalLagoonMat=new St({uniforms:this.opticalUniforms,vertexShader:zi,fragmentShader:Wi,transparent:!0,depthWrite:!1,side:pe}),this.opticalLagoonMesh=new V(i,this.opticalLagoonMat),this.opticalLagoonMesh.position.set((Lt+qt)*.5,q,(Ft+ee)*.5),this.opticalLagoonMesh.renderOrder=6,this.scene.add(this.opticalLagoonMesh),this.voxelWaterUniforms={...e,uNear:{value:this.camera.near},uFar:{value:this.camera.far},uWaveAmp:t.uWaveAmp,uHybridOptical:{value:1},uHasRefract:this.rtUniforms.uHasRefract,uResolution:this.rtUniforms.uResolution,uSceneColor:this.rtUniforms.uSceneColor,uSceneDepth:this.rtUniforms.uSceneDepth,uClipY:this.sharedUniforms.uClipY,uClipSign:this.sharedUniforms.uClipSign,uFreezeAmt:{value:0},uBoilAmt:{value:0}},this.voxelWaterMat=new St({uniforms:this.voxelWaterUniforms,vertexShader:Pi,fragmentShader:_i,transparent:!0,depthWrite:!1,side:pe}),this.voxelWaterMesh=new V(this.voxelFluid.geometry,this.voxelWaterMat),this.voxelWaterMesh.renderOrder=6,this.voxelWaterMesh.frustumCulled=!1,this.scene.add(this.voxelWaterMesh);const o=U((a,n,m,h,u,f,v,A)=>{const S=[],C=[],_=[],d=[],b=[],p=U((x,D,T,B,y,M,P)=>{const L=S.length/3;for(let W=0;W<=M;W+=1){const G=W/M,O=k(T,B,G),H=P?k(u,v,G*G*(3-2*G)):u,X=P?(v-u)/Math.max(.05,B-T)*6*G*(1-G):0,st=Math.hypot(1,X);for(let lt=0;lt<=y;lt+=1){const ht=k(x,D,lt/y);S.push(ht,H,O),C.push(0,1/st,-X/st);const N=-ht,ot=f+.3-O,at=1/Math.max(.65,Math.hypot(N,ot)),Z=P?1.15:.28+.42*g(m,h,O);_.push(Math.max(.18,H-A),Z*.4,1,P?.14:.04),d.push(N*at*Z,ot*at*Z)}}const I=y+1;for(let W=0;W<M;W+=1)for(let G=0;G<y;G+=1){const O=L+W*I+G,H=O+1,X=O+I,st=X+1;b.push(O,X,st,O,st,H)}},"pushRect"),g=U((x,D,T)=>{const B=F((T-x)/Math.max(1e-4,D-x),0,1);return B*B*(3-2*B)},"smoothstepNum");p(a,n,m,h,12,8,!1),p(-.99,.99,h,f,4,4,!0);const w=new Nt;return w.setAttribute("position",new Bt(S,3)),w.setAttribute("normal",new Bt(C,3)),w.setAttribute("aWaterMeta",new Bt(_,4)),w.setAttribute("aFlowVec",new Bt(d,2)),w.setIndex(b),w.computeBoundingSphere(),w},"buildBasinGeo");this.schemeAPoolsGroup=new gt;const r=new V(o(-3,3,-10,-6,4.44,-5,4.24,4),this.voxelWaterMat),s=new V(o(-3,3,-5,-2,2.46,-1,2.24,2),this.voxelWaterMat);r.renderOrder=6,s.renderOrder=6,this.schemeAPoolsGroup.add(r,s),this.scene.add(this.schemeAPoolsGroup),this.waterfallField=new Me(e,this.rtUniforms,this.sharedUniforms.uClipY,this.sharedUniforms.uClipSign),this.waterfallGroup=this.waterfallField.group,this.scene.add(this.waterfallGroup),this.cutawaySlabUniforms={uTime:t.uTime,uClarity:t.uClarity,uFreezeAmt:{value:0},uKeyIrradiance:t.uKeyIrradiance,uLightLevel:t.uLightLevel,uAmbientLight:t.uAmbientLight,uShallowScatter:t.uShallowScatter,uDeepScatter:t.uDeepScatter,uSunColor:t.uSunColor};const c=6.85+q,l=new Ct(22,c);this.cutawaySlabMesh=new V(l,new St({uniforms:this.cutawaySlabUniforms,vertexShader:Bi,fragmentShader:Ei,transparent:!0,depthWrite:!1,side:Kt})),this.cutawaySlabMesh.position.set(0,-6.85+c*.5,te+.01),this.cutawaySlabMesh.renderOrder=9,this.cutawaySlabMesh.visible=!1,this.scene.add(this.cutawaySlabMesh)}_initBaselineMaterials(){this.baselineGroup=new gt,this.baselineGroup.visible=!1;try{this.waterFactory=xi();const e={standardDerivatives:this.renderer.capabilities.isWebGL2||this.renderer.extensions.has("OES_standard_derivatives")};this.baseSurfaceMat=this.waterFactory.getWaterMaterial(Jt.MEDIUM,{materialRole:bi.RIVER_SURFACE,shallowColor:"#4fb8b0",midColor:"#1f7a8c",deepColor:"#0d3b56",foamColor:"#dff2f8",flowSpeed:.72,opacity:.86}),this.basePoolMat=Ge({role:"pool",tier:Jt.MEDIUM,capabilities:e}),this.baseCascadeMat=Ge({role:"cascade",tier:Jt.MEDIUM,capabilities:e});const i=new Ct(Pt,_t,48,28);i.rotateX(-Math.PI/2);const o=i.getAttribute("position"),r=new Float32Array(o.count),s=new Float32Array(o.count*4);for(let S=0;S<o.count;S+=1){const C=o.getX(S)+(Lt+qt)*.5,_=o.getZ(S)+(Ft+ee)*.5;r[S]=F(q-this.terrain.getFloorYAtWorld(C,_),.1,4),s[S*4+2]=1}i.setAttribute("aWaterDepth",new Q(r,1)),i.setAttribute("aWaterDomainWeights",new Q(s,4));const c=new V(i,this.baseSurfaceMat);c.position.set((Lt+qt)*.5,q,(Ft+ee)*.5),c.renderOrder=5,this.baselineGroup.add(c);const l=U((S,C,_,d,b)=>{const p=S.getAttribute("position").count,g=new Float32Array(p*4);for(let w=0;w<p;w+=1)g[w*4]=C,g[w*4+1]=_,g[w*4+2]=d,g[w*4+3]=b;S.setAttribute("aFlow",new Q(g,4))},"attachFlow"),a=new Ct(6,4,8,8);a.rotateX(-Math.PI/2),l(a,0,0,1,.25);const n=new V(a,this.basePoolMat);n.position.set(0,4.65,-8),this.baselineGroup.add(n);const m=new Ct(6,3,8,8);m.rotateX(-Math.PI/2),l(m,0,0,1,.25);const h=new V(m,this.basePoolMat);h.position.set(0,2.55,-3.5),this.baselineGroup.add(h);const u=new Ct(2,2.2,4,8);l(u,0,-1,0,1);const f=new V(u,this.baseCascadeMat);f.position.set(0,3.3,-4.92),this.baselineGroup.add(f);const v=new Ct(2,2.35,4,8);l(v,0,-1,0,1);const A=new V(v,this.baseCascadeMat);A.position.set(0,1.05,-.92),this.baselineGroup.add(A),this.baselineReady=!0}catch(t){console.warn("Baseline shader init fallback:",t);const e=new zt({color:2919064,roughness:.45,transparent:!0,opacity:.78,side:Kt}),i=new V(new Ct(Pt,_t),e);i.rotation.x=-Math.PI/2,i.position.set((Lt+qt)*.5,q,(Ft+ee)*.5),this.baselineGroup.add(i),this.baselineReady=!1}this.scene.add(this.baselineGroup)}_createBodyMesh(t){const e=new gt;if(t==="crate"){const s=this._makeStdMat(11566151,.82,.04,"crate"),c=this._makeStdMat(6044704,.88,.04,"cratet"),l=new V(new yt(.92,.92,.92),s);l.castShadow=!0,l.receiveShadow=!0,e.add(l);const a=new V(new yt(.96,.14,.96),c);a.position.y=.28;const n=a.clone();return n.position.y=-.28,e.add(a,n),{mesh:e,size:.92,density:.46,radius:.52}}if(t==="barrel"){const s=this._makeStdMat(9328176,.8,.04,"barrel"),c=this._makeStdMat(3883592,.45,.72,"barreli"),l=new V(new fe(.38,.36,.88,12),s);l.castShadow=!0,l.receiveShadow=!0,e.add(l);const a=new V(new fe(.4,.4,.08,12),c);a.position.y=.26;const n=a.clone();return n.position.y=-.26,e.add(a,n),{mesh:e,size:.88,density:.3,radius:.42}}if(t==="lantern"){const s=this._makeStdMat(5452829,.85,.04,"lanternw"),c=kt(new zt({color:16770209,emissive:16754224,emissiveIntensity:2.1,roughness:.3}),this.sharedUniforms),l=new V(new yt(.66,.14,.66),s);l.position.y=-.18;const a=new V(new yt(.42,.42,.42),c);a.position.y=.1;const n=new V(new mi(.44,.22,4),s);n.position.y=.42,n.rotation.y=Math.PI*.25,e.add(l,a,n);const m=new re(16757837,5.5,9,1.5);return m.position.y=.35,e.add(m),{mesh:e,size:.62,density:.22,radius:.38}}const i=this._makeStdMat(4542295,.68,.45,"anchor"),o=new V(new fi(.44,0),i);o.castShadow=!0,o.receiveShadow=!0,e.add(o);const r=new V(new di(.16,.045,8,12),i);return r.position.y=.44,e.add(r),{mesh:e,size:.82,density:2.65,radius:.46}}_spawnBody(t,e,i,o){if(this.bodies.length>=14){const s=this.bodies.splice(5,1)[0];s&&this.scene.remove(s.mesh)}const r=this._createBodyMesh(t);r.mesh.position.set(e,i,o),r.mesh.rotation.y=$(e*10,i*10,o*10)*Math.PI*2,this.scene.add(r.mesh),this.bodies.push({kind:t,mesh:r.mesh,size:r.size,density:r.density,radius:r.radius,pos:new K(e,i,o),vel:new K(0,0,0),rot:new K(0,r.mesh.rotation.y,0),angVel:new K(0,0,0),prevSub:0})}_initPhysicsBodies(){for(let t=0;t<this.bodies.length;t+=1)this.scene.remove(this.bodies[t].mesh);this.bodies.length=0,this._spawnBody("crate",-1.8,.3,2.2),this._spawnBody("crate",2.4,.3,3.8),this._spawnBody("barrel",-4.2,.4,4.6),this._spawnBody("lantern",4.6,.4,6.2),this._spawnBody("stone",-3,-3.6,5.2)}_initSwimmer(){const t=new gt,e=this._makeStdMat(15843995,.8,.02,"swimskin"),i=this._makeStdMat(13126449,.78,.02,"swimtunic"),o=this._makeStdMat(2834e3,.85,.02,"swimpants"),r=this._makeStdMat(3876376,.9,.02,"swimhair"),s=new V(new yt(.38,.38,.38),e);s.position.y=1.25,s.castShadow=!0;const c=new V(new yt(.41,.14,.41),r);c.position.y=1.44;const l=new V(new yt(.48,.62,.28),i);l.position.y=.76,l.castShadow=!0;const a=new yt(.16,.52,.16);a.translate(0,-.22,0),this.swimArmL=new V(a,i),this.swimArmL.position.set(-.33,.98,0),this.swimArmR=new V(a,i),this.swimArmR.position.set(.33,.98,0);const n=new yt(.18,.5,.18);n.translate(0,-.24,0),this.swimLegL=new V(n,o),this.swimLegL.position.set(-.13,.46,0),this.swimLegR=new V(n,o),this.swimLegR.position.set(.13,.46,0),t.add(s,c,l,this.swimArmL,this.swimArmR,this.swimLegL,this.swimLegR),this.scene.add(t),this.swimmerGroup=t,this.swimmerPos=new K}_initParticlesAndAtmosphere(){this.dropletTex=Yi(),this.mistTex=Oi(),this.mistSystem=new be(280,this.mistTex,this.envUniforms),this.spraySystem=new Se(460,this.dropletTex,this.envUniforms),this.scene.add(this.mistSystem.points,this.spraySystem.points),this.godRayGroup=new gt,this.godRayMat=new St({uniforms:{uTime:this.sharedUniforms.uTime,uIntensity:{value:.24},uColor:{value:new R(10483711)}},vertexShader:Ni,fragmentShader:Gi,transparent:!0,depthWrite:!1,blending:pi,side:Kt});const t=[[-1.8,3.2,1.3],[.9,4.1,1.6],[2.8,5.4,1.4],[-.4,1.6,1.1],[-4.2,4.5,1.2],[4.2,2.5,1.1],[1.4,6.8,1.5],[-2.4,6.2,1.25]];for(let c=0;c<t.length;c+=1){const[l,a,n]=t[c],m=new V(new fe(n*.45,n*1.15,7.2,12,1,!0),this.godRayMat);m.position.set(l,-3.4,a),m.rotation.z=-.18,m.rotation.x=.12,this.godRayGroup.add(m)}this.godRayGroup.visible=!1,this.scene.add(this.godRayGroup);const e=200,i=new Float32Array(e*3),o=new Float32Array(e),r=new Float32Array(e);for(let c=0;c<e;c+=1)i[c*3]=-9.6+$(c,21,1)*19.2,i[c*3+1]=-6.4+$(c,22,2)*5.9,i[c*3+2]=-.3+$(c,23,3)*9.8,o[c]=$(c,24,4)*Math.PI*2,r[c]=.032+$(c,25,5)*.038;const s=new Nt;s.setAttribute("position",new Q(i,3)),s.setAttribute("aPhase",new Q(o,1)),s.setAttribute("aSize",new Q(r,1)),this.marineSnowMat=new St({uniforms:{uTime:this.envUniforms.uTime,uLagoonY:{value:q},uOpacity:{value:.24},uLightLevel:this.envUniforms.uLightLevel,uClarity:this.envUniforms.uClarity,uAmbientLight:this.envUniforms.uAmbientLight},vertexShader:`
        attribute float aPhase;
        attribute float aSize;
        uniform float uTime;
        uniform float uLagoonY;
        varying vec3 vWPos;
        varying float vFade;
        void main() {
          vec3 p = position;
          p.x += sin(uTime * 0.35 + aPhase) * 0.24;
          p.y += sin(uTime * 0.28 + aPhase * 1.7) * 0.16;
          p.z += cos(uTime * 0.31 + aPhase * 1.3) * 0.24;
          vec4 wp = modelMatrix * vec4(p, 1.0);
          vWPos = wp.xyz;
          vec4 mv = viewMatrix * wp;
          float dist = length(mv.xyz);
          // Fade out far motes and anything close to the water surface
          vFade = (1.0 - smoothstep(4.5, 16.0, dist)) * smoothstep(uLagoonY - 0.12, uLagoonY - 0.55, wp.y);
          gl_PointSize = clamp(aSize * (210.0 / max(0.8, -mv.z)), 0.0, 5.5);
          gl_Position = projectionMatrix * mv;
        }
      `,fragmentShader:`
        uniform float uLagoonY;
        uniform float uOpacity;
        uniform float uLightLevel;
        uniform float uClarity;
        uniform vec3 uAmbientLight;
        varying vec3 vWPos;
        varying float vFade;
        void main() {
          if (vFade <= 0.01) discard;
          if (vWPos.y >= uLagoonY - 0.12) discard;
          if (abs(vWPos.x) > 10.4 || vWPos.z < -0.65 || vWPos.z > 9.75) discard;
          vec2 d = gl_PointCoord - 0.5;
          float r2 = dot(d, d) * 4.0;
          if (r2 >= 1.0) discard;
          float soft = (1.0 - r2);
          soft *= soft;
          float turbBoost = mix(1.45, 0.72, clamp(uClarity, 0.0, 1.0));
          vec3 tint = mix(vec3(0.45, 0.52, 0.38), vec3(0.68, 0.88, 0.92), clamp(uClarity, 0.0, 1.0));
          vec3 col = tint * (uAmbientLight * 0.85 + vec3(0.06, 0.10, 0.14) * max(0.12, uLightLevel));
          gl_FragColor = vec4(col, soft * vFade * uOpacity * turbBoost * mix(0.28, 1.0, uLightLevel));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,transparent:!0,depthWrite:!1,blending:Ce}),this.marineSnow=new Le(s,this.marineSnowMat),this.marineSnow.visible=!1,this.marineSnow.renderOrder=11,this.scene.add(this.marineSnow)}_initRenderTargets(){const t=new Ht;this.renderer.getDrawingBufferSize(t);const e=Math.max(256,t.x),i=Math.max(256,t.y);this.refractRT=new Be(e,i,{samples:0,minFilter:Ut,magFilter:Ut,type:Ee}),this.refractRT.depthTexture=new vi(e,i),this.refractRT.depthTexture.format=gi,this.refractRT.depthTexture.type=wi;const o=Math.max(256,Math.floor(e*.5)),r=Math.max(144,Math.floor(i*.5));this.reflectRT=new Be(o,r,{samples:0,minFilter:Ut,magFilter:Ut,type:Ee}),this.rtUniforms.uSceneColor.value=this.refractRT.texture,this.rtUniforms.uSceneDepth.value=this.refractRT.depthTexture,this.rtUniforms.uReflectMap.value=this.reflectRT.texture,this.rtUniforms.uResolution.value.set(e,i)}_onResize(){const t=this.host.clientWidth||window.innerWidth,e=this.host.clientHeight||window.innerHeight;this.dpr=Math.min(window.devicePixelRatio||1,2),this.renderer.setPixelRatio(this.dpr),this.renderer.setSize(t,e,!1),this.camera.aspect=t/e,this.camera.updateProjectionMatrix();const i=new Ht;this.renderer.getDrawingBufferSize(i);const o=Math.max(256,i.x),r=Math.max(256,i.y);this.refractRT.setSize(o,r),this.reflectRT.setSize(Math.max(256,Math.floor(o*.5)),Math.max(144,Math.floor(r*.5))),this.rtUniforms.uResolution.value.set(o,r)}_getSchemeAWaterfallDescriptors(){const i=U((o,r,s,c,l,a,n)=>{const m=c+n*.5+.008,h=(-.58+Math.sqrt(.58*.58+2*9.8*Math.max(.35,m-l)))/9.8;return{planeKey:o,spanMin:11,spanMax:13,width:r,dx:0,dz:1,lipX:0,lipZ:s,yFloor:c,yLand:l,yBottom:l-.24,v0:a,thick0:n,qNorm:.95,impactSpeed:Math.hypot(a,.58+9.8*h),landX:0,landZ:s+a*h,isLagoon:Math.abs(l-q)<.3,isWaterLanding:!0}},"makeDesc");return[i("a-upper",1.98,-5,4,2.46,1.48,.24),i("a-lower",1.98,-1,2,q,1.62,.25)]}_prewarm(){this.voxelFluid.seedUpperPools();for(let o=0;o<85;o+=1)this.voxelFluid.step(1/45,!0,0,!0);const t=this.state.scheme==="c",e=this.voxelFluid.detectSpillRibbons(t,0);this.voxelFluid.rebuildMesh(t||this.state.scheme!=="b",this.state.cutaway),this.state.scheme==="c"?this.waterfallField.update(e,1/60,!0):this.state.scheme==="a"&&this.waterfallField.update(this._getSchemeAWaterfallDescriptors(),1/60,!0);const i=this.waterfallField.activeRibbons;for(let o=0;o<36;o+=1){for(let r=0;r<i.length;r+=1){const s=i[r];s.isLagoon&&this.ripple.disturb(s.landX+($(o,r,9)-.5)*s.width*.7,s.landZ+($(o,r,8)-.5)*.35,.2,.62,.3)}this.ripple.step(1/60,0)}}setScheme(t){if(!ne[t])return;const e=this.state.scheme;if(this.state.scheme=t,t==="b"&&e!=="b")this.voxelFluid.fillLagoonVoxel(),this.voxelFluid.seedUpperPools(),this.voxelFluid.detectSpillRibbons(!1,0),this.voxelFluid.rebuildMesh(!1,this.state.cutaway),this.waterfallField.clear();else if(t==="c"&&e!=="c"){this.voxelFluid.clearLagoonVoxel(),this.voxelFluid.seedUpperPools();const i=this.voxelFluid.detectSpillRibbons(!0,this.freezeAmt);this.voxelFluid.rebuildMesh(!0,this.state.cutaway),this.waterfallField.update(i,1/60,!0)}else t==="a"&&e!=="a"&&(this.waterfallField.clear(),this.waterfallField.update(this._getSchemeAWaterfallDescriptors(),1/60,!0));t!=="c"&&this.state.phase!=="liquid"&&(this.state.phase="liquid"),this._applySchemeVisibility(),this._syncUI(),this._toast(`已切换至${ne[t].title}`)}setTool(t){Oe[t]&&(this.state.tool=t,this.host.setAttribute("data-tool",t),this.controls.enableRotate=t==="orbit",this._syncUI(),(t==="dam"||t==="pour")&&(this.state.scheme==="baseline"||this.state.scheme==="a")&&this._toast("筑坝与倒水需在方案 B 或方案 C 中生效，已为你自动提示"))}setTime(t){Ot[t]&&(this.state.time=t,this._applyTimePreset(t),this._syncUI())}setClarity(t){const e=F(Number(t),0,1);if(Number.isNaN(e))return;this.state.clarity=e,this.envUniforms.uClarity.value=e;const i=document.getElementById("wl-clarity"),o=document.getElementById("wl-clarity-val"),r=`${Math.round(e*100)}%`;i&&(i.value=String(e),i.setAttribute("aria-valuetext",`水清澈度 ${r}`)),o&&(o.textContent=r),this._updateUnderwaterAtmosphere(!0)}setPhase(t){if(!["liquid","ice","boil"].includes(t))return;if(this.state.scheme!=="c"){this._toast("温度相变仅在方案 C（混合世界水体）可用");return}this.state.phase=t,this._syncUI();const e=t==="ice"?"寒冬结冰：湖面凝固并浮现冰裂纹":t==="boil"?"地热沸腾：气泡翻涌与蒸汽上升":"常温液态：恢复自由流动";this._toast(e)}setCutaway(t){if(this.state.cutaway=!!t,this.frontWallMesh.visible=!this.state.cutaway,this._applySchemeVisibility(),this.state.scheme==="b"||this.state.scheme==="c"){const e=this.state.scheme==="c";this.voxelFluid.detectSpillRibbons(e,this.freezeAmt),this.voxelFluid.rebuildMesh(e,this.state.cutaway)}this._updateUnderwaterAtmosphere(!0),this._syncUI()}setGateClosed(t){this.state.gateClosed=!!t,this.terrain.setGateClosed(this.state.gateClosed),this._rebuildTerrainMeshes(),this._syncUI(),this._toast(this.state.gateClosed?"已关闭中池闸门，水位上升后将溢出至右侧篝火":"已打开中池闸门，水流直泻潟湖")}setView(t,e=!1){const i=le[t];i&&(this.state.view=t,i.cutaway!==null&&this.setCutaway(i.cutaway),e?(this.camLerp=null,this.camera.position.copy(i.pos),this.controls.target.copy(i.target),this.controls.update()):this.camLerp={pos:i.pos.clone(),target:i.target.clone(),t:0},this._syncUI())}relightFire(){this.state.fireLit=!0,this.flameOuter.visible=!0,this.flameInner.visible=!0,this.coalMat.emissiveIntensity=2.2,this.fireLight.intensity=7.5,this._syncUI(),this._toast("篝火已重新点燃")}resetSimulation(){this.terrain.buildInitialLayout(),this._rebuildTerrainMeshes(),this.state.gateClosed=!1,this.state.phase="liquid",this.state.fireLit=!0,this.flameOuter.visible=!0,this.flameInner.visible=!0,this.coalMat.emissiveIntensity=2.2,this.voxelFluid.clearAll(),this.voxelFluid.seedUpperPools(),this.state.scheme==="b"&&this.voxelFluid.fillLagoonVoxel();const t=this.state.scheme==="c",e=this.voxelFluid.detectSpillRibbons(t,0);this.voxelFluid.rebuildMesh(this.state.scheme!=="b",this.state.cutaway),this.waterfallField.clear(),t?this.waterfallField.update(e,1/60,!0):this.state.scheme==="a"&&this.waterfallField.update(this._getSchemeAWaterfallDescriptors(),1/60,!0),this.ripple.clear(),this._initPhysicsBodies(),this._syncUI(),this._toast("已重置地形筑坝、水流、篝火与浮物")}_applySchemeVisibility(){const t=this.state.scheme;this.baselineGroup.visible=t==="baseline",this.opticalLagoonMesh.visible=t==="a"||t==="c",this.schemeAPoolsGroup.visible=t==="a",this.waterfallGroup.visible=t==="a"||t==="c",this.voxelWaterMesh.visible=t==="b"||t==="c",this.cutawaySlabMesh.visible=this.state.cutaway&&(t==="a"||t==="c"),this.frontWallMesh.visible=!this.state.cutaway;const e=t==="a"||t==="c";this.voxelWaterUniforms.uHybridOptical.value=e?1:0,this.rtUniforms.uHasRefract.value=e?1:0,this.sharedUniforms.uCausticsOn.value=t==="baseline"?0:t==="b"?.28:1,this.sharedUniforms.uWetEnabled.value=t==="baseline"?0:1}_applyTimePreset(t){const e=Ot[t];this.sunLight.position.copy(e.sunDir).multiplyScalar(28),this.sunLight.color.copy(e.sunColor),this.sunLight.intensity=e.sunIntensity,this.hemiLight.color.copy(e.hemiSky),this.hemiLight.groundColor.copy(e.hemiGround),this.hemiLight.intensity=e.hemiIntensity,this.fillLight.color.copy(e.fillColor),this.fillLight.intensity=e.fillIntensity,this.renderer.toneMappingExposure=e.exposure,this.skyUniforms.uZenith.value.copy(e.skyZenith),this.skyUniforms.uHorizon.value.copy(e.skyHorizon),this.skyUniforms.uGround.value.copy(e.skyGround),this.skyUniforms.uSunDir.value.copy(e.sunDir),this.skyUniforms.uSunGlow.value.copy(e.sunGlow),this.skyUniforms.uStars.value=e.stars;const i=this.envUniforms;i.uSunDir.value.copy(e.sunDir),i.uSunColor.value.copy(e.sunColor),i.uSkyHorizon.value.copy(e.skyHorizon),i.uSkyZenith.value.copy(e.skyZenith),i.uShallowScatter.value.copy(e.shallowScatter),i.uDeepScatter.value.copy(e.deepScatter),i.uUwFogColor.value.copy(e.uwFogColor),i.uAmbientLight.value.copy(e.ambientLight),i.uKeyIrradiance.value=e.keyIrradiance,i.uLightLevel.value=e.lightLevel,i.uCausticScale.value=e.causticScale,i.uSpecScale.value=e.specScale,i.uNightFactor.value=e.nightFactor,this.godRayMat.uniforms.uColor.value.copy(e.sunColor).lerp(new R(9434623),.55),this._updateUnderwaterAtmosphere(!0)}_setInfoOpen(t){const e=document.getElementById("wl-info-toggle"),i=document.getElementById("wl-info-card");!e||!i||(e.setAttribute("aria-expanded",t?"true":"false"),i.hidden=!t)}_setDrawerOpen(t){const e=document.getElementById("wl-drawer-toggle"),i=document.getElementById("wl-drawer"),o=document.getElementById("wl-tool-hint");!e||!i||(e.setAttribute("aria-expanded",t?"true":"false"),i.hidden=!t,o&&(o.hidden=t))}_toast(t){const e=document.getElementById("wl-toast");e&&(e.textContent=t,e.hidden=!1,this.toastTimer&&clearTimeout(this.toastTimer),this.toastTimer=setTimeout(()=>{e.hidden=!0},2600))}_syncUI(){document.querySelectorAll("[data-scheme]").forEach(m=>{m.setAttribute("aria-pressed",m.dataset.scheme===this.state.scheme?"true":"false")}),document.querySelectorAll("[data-tool]").forEach(m=>{if(m.id==="wl-canvas-host")return;m.setAttribute("aria-pressed",m.dataset.tool===this.state.tool?"true":"false");const u=(m.dataset.tool==="dam"||m.dataset.tool==="pour")&&(this.state.scheme==="baseline"||this.state.scheme==="a");m.setAttribute("aria-disabled",u?"true":"false")}),document.querySelectorAll("[data-time]").forEach(m=>{m.setAttribute("aria-pressed",m.dataset.time===this.state.time?"true":"false")}),document.querySelectorAll("[data-phase]").forEach(m=>{m.setAttribute("aria-pressed",m.dataset.phase===this.state.phase?"true":"false"),m.setAttribute("aria-disabled",this.state.scheme!=="c"?"true":"false")}),document.querySelectorAll("[data-view]").forEach(m=>{m.setAttribute("aria-pressed",m.dataset.view===this.state.view?"true":"false")});const t=document.getElementById("wl-phase-note");t&&(t.textContent=this.state.scheme==="c"?"可用":"仅方案 C");const e=document.getElementById("wl-toggle-cutaway"),i=document.getElementById("wl-quick-cutaway");e&&e.setAttribute("aria-pressed",this.state.cutaway?"true":"false"),i&&i.setAttribute("aria-pressed",this.state.cutaway?"true":"false");const o=document.getElementById("wl-toggle-swimmer");o&&o.setAttribute("aria-pressed",this.state.swimmer?"true":"false");const r=document.getElementById("wl-toggle-gate");r&&(r.setAttribute("aria-pressed",this.state.gateClosed?"true":"false"),r.textContent=this.state.gateClosed?"打开闸门":"关闭闸门");const s=ne[this.state.scheme],c=document.getElementById("wl-info-title"),l=document.getElementById("wl-info-body");c&&(c.textContent=s.title),l&&(l.textContent=s.body);const a=document.getElementById("wl-tool-hint");a&&(a.textContent=Oe[this.state.tool]);const n=document.getElementById("wl-live-fire");n&&(n.textContent=`篝火：${this.state.fireLit?"燃烧中":"已熄灭"}`)}_bindUI(){de(document.getElementById("wl-scheme-bar")),de(document.getElementById("wl-tools")),de(document.getElementById("wl-cam-bar")),document.querySelectorAll("[data-scheme]").forEach(r=>{r.addEventListener("click",()=>this.setScheme(r.dataset.scheme))}),document.querySelectorAll("#wl-tools [data-tool]").forEach(r=>{r.addEventListener("click",()=>{if(r.getAttribute("aria-disabled")==="true"){this._toast("请先切换至方案 B 或方案 C 使用筑坝/倒水工具");return}this.setTool(r.dataset.tool)})}),document.querySelectorAll("[data-time]").forEach(r=>{r.addEventListener("click",()=>this.setTime(r.dataset.time))}),document.querySelectorAll("[data-phase]").forEach(r=>{r.addEventListener("click",()=>this.setPhase(r.dataset.phase))}),document.querySelectorAll("[data-view]").forEach(r=>{r.addEventListener("click",()=>this.setView(r.dataset.view,!1))}),document.getElementById("wl-info-toggle")?.addEventListener("click",()=>{const r=document.getElementById("wl-info-card");this._setInfoOpen(r?r.hidden:!1)}),document.getElementById("wl-drawer-toggle")?.addEventListener("click",()=>{const r=document.getElementById("wl-drawer");this._setDrawerOpen(r?r.hidden:!1)}),document.getElementById("wl-toggle-cutaway")?.addEventListener("click",()=>this.setCutaway(!this.state.cutaway)),document.getElementById("wl-quick-cutaway")?.addEventListener("click",()=>this.setCutaway(!this.state.cutaway)),document.getElementById("wl-toggle-swimmer")?.addEventListener("click",()=>{this.state.swimmer=!this.state.swimmer,this.swimmerGroup.visible=this.state.swimmer,this._syncUI()}),document.getElementById("wl-toggle-gate")?.addEventListener("click",()=>this.setGateClosed(!this.state.gateClosed));const t=document.getElementById("wl-clarity");t?.addEventListener("input",()=>{this.setClarity(parseFloat(t.value))});const e=document.getElementById("wl-wave"),i=document.getElementById("wl-wave-val");e?.addEventListener("input",()=>{this.state.waveAmp=parseFloat(e.value),this.opticalUniforms.uWaveAmp.value=this.state.waveAmp;const r=this.state.waveAmp.toFixed(2);i&&(i.textContent=r),e.setAttribute("aria-valuetext",`波浪强度 ${r}`)}),document.getElementById("wl-act-drop")?.addEventListener("click",()=>{const r=["crate","barrel","lantern","stone"],s=r[this.extraBodyCursor%r.length];this.extraBodyCursor+=1;const c=-5+Math.random()*10,l=.6+Math.random()*7.2;this._spawnBody(s,c,4.4,l),this._toast("已抛入新测试物体")}),document.getElementById("wl-act-drain")?.addEventListener("click",()=>{this.voxelFluid.drainUpper();const r=this.state.scheme==="c";this.voxelFluid.detectSpillRibbons(r,this.freezeAmt),this.voxelFluid.rebuildMesh(this.state.scheme!=="b",this.state.cutaway),this._toast("已抽干上中层蓄水池")}),document.getElementById("wl-act-relight")?.addEventListener("click",()=>this.relightFire()),document.getElementById("wl-act-reset")?.addEventListener("click",()=>this.resetSimulation());const o=this.renderer.domElement;o.addEventListener("pointerdown",r=>{r.button===0&&(this.pointerDown=!0,this.pointerMoved=!1,this.pointerStart.set(r.clientX,r.clientY),r.shiftKey?this._handlePointerAction(r,"ripple",!0):this.state.tool!=="orbit"&&this._handlePointerAction(r,this.state.tool,!0))}),o.addEventListener("pointermove",r=>{this.pointerDown&&(Math.hypot(r.clientX-this.pointerStart.x,r.clientY-this.pointerStart.y)>4&&(this.pointerMoved=!0),r.shiftKey||this.state.tool==="ripple"?this._handlePointerAction(r,"ripple",!1):this.state.tool==="pour"&&this._handlePointerAction(r,"pour",!1))}),window.addEventListener("pointerup",()=>{this.pointerDown=!1})}_updateNDC(t){const e=this.renderer.domElement.getBoundingClientRect();this.ndc.x=(t.clientX-e.left)/e.width*2-1,this.ndc.y=-((t.clientY-e.top)/e.height)*2+1,this.raycaster.setFromCamera(this.ndc,this.camera)}_handlePointerAction(t,e,i){if(this._updateNDC(t),e==="ripple"){const o=new K;if(this.raycaster.ray.intersectPlane(this.lagoonPlane,o)){if(this.freezeAmt>.7)return;this.ripple.disturb(o.x,o.z,i?.36:.2,i?.75:.55,i?.48:.22),i&&this._spawnSplash(o.x,q+.08,o.z,8,2.2)}return}if(e==="drop"&&i){const o=new K;if(this.raycaster.ray.intersectPlane(this.lagoonPlane,o)){const r=F(o.x,Lt+1.2,qt-1.2),s=F(o.z,Ft+1,te-1),c=["crate","barrel","lantern","stone"],l=c[this.extraBodyCursor%c.length];this.extraBodyCursor+=1,this._spawnBody(l,r,3.8,s)}return}if(e==="dam"&&i||e==="pour"){if(this.state.scheme==="baseline"||this.state.scheme==="a")return;const o=this.raycaster.intersectObject(this.terrainMesh,!1);if(o.length===0)return;const r=o[0],s=r.face?.normal||new K(0,1,0),c=r.point.clone().addScaledVector(s,-.05),l=r.point.clone().addScaledVector(s,.08),a=Math.floor(c.x-Mt),n=Math.floor(c.y-rt),m=Math.floor(c.z-xt),h=Math.floor(l.x-Mt),u=Math.floor(l.y-rt),f=Math.floor(l.z-xt);e==="dam"?Tt(a,n,m)&&this.terrain.get(a,n,m)===he?(this.terrain.set(a,n,m,tt),this._rebuildTerrainMeshes(),this._toast("已拆除筑坝石块")):Tt(h,u,f)&&f<et&&this.terrain.get(h,u,f)===tt&&(this.terrain.set(h,u,f,he),this.voxelFluid.mass[z(h,u,f)]=0,this._rebuildTerrainMeshes(),this._toast("已放置筑坝石块")):e==="pour"&&Tt(h,u,f)&&(this.voxelFluid.pourAt(h,u,f,i?4.8:1.4),this._spawnSplash(l.x,l.y+.2,l.z,i?10:3,2))}}_applyQueryParams(){const t=new URLSearchParams(window.location.search),e=t.get("scheme");e&&ne[e]&&(this.state.scheme=e);const i=t.get("time");i&&Ot[i]&&(this.state.time=i);const o=t.get("phase");o&&["liquid","ice","boil"].includes(o)&&this.state.scheme==="c"&&(this.state.phase=o),t.get("cutaway")==="1"&&(this.state.cutaway=!0);const r=t.get("clarity");r!==null&&!Number.isNaN(parseFloat(r))&&this.setClarity(parseFloat(r));const s=t.get("view");s&&le[s]&&this.setView(s,!0),this.state.scheme==="b"&&this.voxelFluid.fillLagoonVoxel()}_sampleAnalyticalSwell(t,e){const i=this.simTime,o=this.state.waveAmp*(1-this.freezeAmt),r=Math.sin(t*.72+e*.41-i*1.85),s=Math.cos(t*-.53+e*.88-i*1.42),c=Math.sin(t*1.65-e*1.25+i*2.75);return(r*.055+s*.042+c*.014)*o}_sampleWaterHeightAt(t,e){const i=this.state.scheme;if(i==="baseline")return q;if(i==="b")return this.voxelFluid.sampleWaterSurfaceY(t,e);const o=this.ripple.sample(t,e);return q+this._sampleAnalyticalSwell(t,e)+o.h*.52*(1-this.freezeAmt)}_spawnSplash(t,e,i,o,r=2.4){for(let s=0;s<o;s+=1){const c=Math.random()*Math.PI*2,l=(.28+Math.random()*.65)*r;this.spraySystem.spawn(t+(Math.random()-.5)*.3,e,i+(Math.random()-.5)*.3,Math.cos(c)*l,(.55+Math.random()*.65)*r,Math.sin(c)*l,.86,.94,.98,.07+Math.random()*.08,.34+Math.random()*.28,-10.5,0)}}_updateBodies(t){const e=this.state.scheme==="c"&&this.freezeAmt>.65,i=this.state.scheme==="a"||this.state.scheme==="c",o=-9.8;for(let r=0;r<this.bodies.length;r+=1){const s=this.bodies[r];if(e&&s.density<1&&Math.abs(s.pos.y-q)<.75){s.vel.multiplyScalar(.8),s.angVel.multiplyScalar(.8);continue}const c=s.radius*.72,l=this._sampleWaterHeightAt(s.pos.x-c,s.pos.z),a=this._sampleWaterHeightAt(s.pos.x+c,s.pos.z),n=this._sampleWaterHeightAt(s.pos.x,s.pos.z-c),m=this._sampleWaterHeightAt(s.pos.x,s.pos.z+c),h=(l+a+n+m)*.25,u=s.pos.y-s.size*.5,f=F((h-u)/s.size,0,1);if(i&&s.prevSub<.08&&f>=.08&&s.vel.y<-1.2){const C=F(-s.vel.y*.085,.14,.45);this.ripple.disturb(s.pos.x,s.pos.z,-C,s.radius*1.6,C*1.6),this._spawnSplash(s.pos.x,h+.1,s.pos.z,12,Math.min(3.8,-s.vel.y*.55))}s.prevSub=f;let v=o;if(f>0){if(v+=f/s.density*Math.abs(o),s.density<1&&(this.state.scheme==="a"||this.state.scheme==="c")){const C=this.waterfallField.activeRibbons;for(let _=0;_<C.length;_+=1){const d=C[_];if(!d.isLagoon||d.alpha<.1)continue;const b=s.pos.x-d.landX,p=s.pos.z-d.landZ,g=Math.hypot(b,p),w=2.4+d.width*.55;if(g<w){const x=(1-g/w)*2.2*F(d.qNorm,.2,1.2);s.vel.x+=b/Math.max(.2,g)*x*t,s.vel.z+=p/Math.max(.2,g)*x*t}}}i&&Math.abs(s.vel.y)>.35&&Math.random()<.4&&this.ripple.disturb(s.pos.x,s.pos.z,-s.vel.y*.025,s.radius*.9,.04)}s.vel.y+=v*t;const A=f>0?Math.exp(-(2.4+f*3.1)*t):Math.exp(-.25*t);s.vel.multiplyScalar(A),s.pos.addScaledVector(s.vel,t),s.pos.x=F(s.pos.x,-9.2,9.2),s.pos.z=F(s.pos.z,-.3,te-.85);for(let C=0;C<Zt.length;C+=1){const _=Zt[C],d=s.pos.x-_.x,b=s.pos.z-_.z,p=Math.hypot(d,b),g=_.r+s.radius+.1;p<g&&p>.001&&(s.pos.x=_.x+d/p*g,s.pos.z=_.z+b/p*g)}const S=this.terrain.getFloorYAtWorld(s.pos.x,s.pos.z);if(s.pos.y-s.size*.5<S&&(s.pos.y=S+s.size*.5,s.vel.y<-.5?s.vel.y*=-.18:s.vel.y=0,s.vel.x*=.82,s.vel.z*=.82),f>.05&&this.state.scheme!=="baseline"){const C=F((l-a)/(c*2)*.85,-.42,.42),_=F((m-n)/(c*2)*.85,-.42,.42);s.angVel.z+=(C-s.rot.z)*14*t,s.angVel.x+=(_-s.rot.x)*14*t}else s.angVel.z*=.92,s.angVel.x*=.92;s.angVel.multiplyScalar(Math.exp(-3.4*t)),s.rot.addScaledVector(s.angVel,t),s.mesh.position.copy(s.pos),s.mesh.rotation.set(s.rot.x,s.rot.y,s.rot.z)}}_updateSwimmer(t){if(!this.state.swimmer||this.state.scheme==="c"&&this.freezeAmt>.7)return;this.swimmerAngle+=t*.34;const e=this.swimmerAngle,i=-1.1+Math.sin(e)*5.2,o=3.8+Math.sin(e*2)*2.1,r=Math.cos(e)*5.2,s=Math.cos(e*2)*4.2,c=Math.atan2(r,s),l=this.terrain.getFloorYAtWorld(i,o),a=this._sampleWaterHeightAt(i,o),n=Math.max(0,a-l),m=n>.95,h=m?a-.82:l;this.swimmerPos.set(i,h,o),this.swimmerGroup.position.copy(this.swimmerPos),this.swimmerGroup.rotation.y=c,this.swimmerGroup.rotation.x=k(this.swimmerGroup.rotation.x,m?.52:0,.12);const u=this.simTime*(m?6.5:4.2);if(this.swimArmL.rotation.x=Math.sin(u)*(m?1.15:.55),this.swimArmR.rotation.x=-Math.sin(u)*(m?1.15:.55),this.swimLegL.rotation.x=-Math.sin(u)*(m?.85:.5),this.swimLegR.rotation.x=Math.sin(u)*(m?.85:.5),(this.state.scheme==="a"||this.state.scheme==="c")&&n>.12){this.ripple.disturb(i,o,.14,.42,.24);const f=i-Math.sin(c)*.42,v=o-Math.cos(c)*.42;this.ripple.disturb(f,v,-.09,.36,.18),Math.random()<.22&&this.spraySystem.spawn(i+(Math.random()-.5)*.36,q+.06,o+(Math.random()-.5)*.36,(Math.random()-.5)*.9,.85+Math.random()*.85,(Math.random()-.5)*.9,.86,.94,.98,.07+Math.random()*.05,.32,-10.2,0)}}_updateFish(t){const e=this.simTime;for(let i=0;i<this.fishList.length;i+=1){const o=this.fishList[i],r=e*o.speed+o.phase,s=o.cx+Math.sin(r)*o.rx,c=o.cz+Math.sin(r*2)*o.rz,l=o.y+Math.sin(e*1.4+o.phase)*.22,a=Math.cos(r)*o.rx,n=Math.cos(r*2)*o.rz*2;o.group.position.set(s,l,c),o.group.rotation.y=Math.atan2(a,n),o.tail.rotation.y=Math.sin(e*11+o.phase)*.48}}_updateFireAndParticles(t){const e=this.state.time==="night",i=this.state.time==="dusk";let o=0;if(this.state.fireLit){const a=.88+.2*Math.sin(this.simTime*17)+.1*Math.cos(this.simTime*29);if(this.flameOuter.scale.set(.85*a,1.55*a,.85*a),this.flameOuter.rotation.y=this.simTime*2.5,this.flameInner.scale.set(.72*a,1.32*a,.72*a),this.flameInner.rotation.y=-this.simTime*3.2,this.fireLight.intensity=(e?13.5:i?9.5:7)*a,this.coalMat.emissiveIntensity=1.8+a*.8,o=(e?2.4:i?1.45:.75)*a,Math.random()<.36&&this.spraySystem.spawn(Wt.x+(Math.random()-.5)*.24,Wt.y+.55,Wt.z+(Math.random()-.5)*.24,(Math.random()-.5)*.3,1.2+Math.random()*.95,(Math.random()-.5)*.3,1,.52+Math.random()*.34,.12,.075,.55+Math.random()*.25,.45,1),(this.state.scheme==="b"||this.state.scheme==="c")&&this.voxelFluid.getFireWaterContact()>.08){this.state.fireLit=!1,this.flameOuter.visible=!1,this.flameInner.visible=!1,this.coalMat.emissiveIntensity=0,this.fireLight.intensity=0,o=0;for(let n=0;n<28;n+=1)this.mistSystem.spawn(Wt.x+(Math.random()-.5)*.65,Wt.y+.25+Math.random()*.35,Wt.z+(Math.random()-.5)*.65,(Math.random()-.5)*.75,.95+Math.random()*1.1,(Math.random()-.5)*.75,.88,.92,.95,.65+Math.random()*.45,1.6+Math.random()*.9,.34,.75,1.15);this._syncUI(),this._toast("水流已熄灭篝火，升起白烟蒸汽！")}}const r=this.envUniforms;r.uFireInt.value=o;let s=0;const c=e?1.85:i?1.15:.42;for(let a=0;a<this.bodies.length&&s<2;a+=1){const n=this.bodies[a];n.kind==="lantern"&&(s===0?(r.uLantern0Pos.value.set(n.pos.x,n.pos.y+.35,n.pos.z),r.uLantern0Int.value=c):(r.uLantern1Pos.value.set(n.pos.x,n.pos.y+.35,n.pos.z),r.uLantern1Int.value=c),s+=1)}if(s<1&&(r.uLantern0Int.value=0),s<2&&(r.uLantern1Int.value=0),(this.state.scheme==="a"||this.state.scheme==="c")&&this.freezeAmt<.85){const a=this.waterfallField.activeRibbons,n=1-this.freezeAmt;for(let m=0;m<a.length;m+=1){const h=a[m],u=h.alpha*F(h.qNorm,0,1.35)*n;if(u<.06)continue;const f=h.dz,v=-h.dx;if(h.isLagoon){const C=(Math.random()-.5)*h.width*.78,_=F(u*(.14+h.impactSpeed*.025),.06,.34);this.ripple.disturb(h.landX+f*C,h.landZ+v*C+(Math.random()-.5)*.25,_,.52+h.width*.12,F(u*.42,.08,.55))}const A=Math.min(.75,.3*u*Math.max(.6,h.width*.6));if(Math.random()<A){const C=(Math.random()-.5)*h.width*.78,_=h.landX+f*C+h.dx*(Math.random()-.35)*.35,d=h.yLand+.08+Math.random()*.14,b=h.landZ+v*C+h.dz*(Math.random()-.35)*.35,p=h.width>=1.4;this.mistSystem.spawn(_,d,b,h.dx*(.28+Math.random()*.32)+f*(Math.random()-.5)*.38,.32+Math.random()*.36,h.dz*(.28+Math.random()*.32)+v*(Math.random()-.5)*.38,.84,.92,.96,(p?.78:.48)+Math.random()*.42,1.25+Math.random()*.65,(p?.28:.17)*F(u,.25,1),.62,1.55)}const S=Math.min(.55,.2*u*Math.max(.6,h.width*.5));if(Math.random()<S){const C=(Math.random()-.5)*h.width*.85,_=h.landX+f*C,d=h.yLand+.1,b=h.landZ+v*C,p=Math.random()*Math.PI*2,g=.45+Math.random()*.85;this.spraySystem.spawn(_,d,b,Math.cos(p)*g+h.dx*.42,1.15+Math.random()*1.15,Math.sin(p)*g+h.dz*.42,.86,.94,.98,.055+Math.random()*.045,.32+Math.random()*.24,-11.2,0)}}}if(this.state.scheme==="c"&&this.boilAmt>.05&&Math.random()<.45*this.boilAmt){const a=-7.6+Math.random()*15.2,n=.2+Math.random()*8.6;this.terrain.getFloorYAtWorld(a,n)<-.3&&this.mistSystem.spawn(a,q+.12,n,(Math.random()-.5)*.25,.48+Math.random()*.48,(Math.random()-.5)*.25,.84,.92,.94,.78+Math.random()*.52,1.9+Math.random()*.9,.16*this.boilAmt,.55,1.05)}const l=this.isUnderwater?e?9.5:13:e?5.8:8.5;this.crystalLight.intensity=l+Math.sin(this.simTime*2.4)*1.4,this.chestLight.intensity=e?2.9:4.2,this.mistSystem.update(t),this.spraySystem.update(t,(a,n)=>{const m=this.terrain.getFloorYAtWorld(a,n);return n>=-1&&n<te&&Math.abs(a)<10.8?Math.max(m,q):m})}_updateUnderwaterAtmosphere(t=!1){const e=Ot[this.state.time],i=this.camera.position.x>-10.8&&this.camera.position.x<10.8&&this.camera.position.z>-1.4&&this.camera.position.z<te,o=this.state.scheme!=="baseline",r=o&&i&&this.camera.position.y<q-.04;if(r!==this.isUnderwater||t){this.isUnderwater=r;const l=F(this.state.clarity,0,1),a=F((1-l-.18)/.72,0,1),n=this.state.time==="night"?.05:this.state.time==="dusk"?.16:.24;this.godRayMat.uniforms.uIntensity.value=n*Math.pow(l,1.5),this.isUnderwater?(this._turbFogTmp=this._turbFogTmp||new R,this._turbFogTmp.setRGB(.14*e.lightLevel,.18*e.lightLevel,.08*e.lightLevel),this.scene.fog.color.copy(e.uwFogColor).lerp(this._turbFogTmp,a*.85),this.scene.fog.density=e.uwFogBase*k(4.2,.42,Math.pow(l,.85)),this.hemiLight.color.setHex(this.state.time==="night"?1785682:5425372),this.hemiLight.groundColor.setHex(this.state.time==="night"?332316:799815),this.hemiLight.intensity=this.state.time==="night"?.55:1.35):(this.scene.fog.color.copy(e.fogColor),this.scene.fog.density=e.fogDensity,this.hemiLight.color.copy(e.hemiSky),this.hemiLight.groundColor.copy(e.hemiGround),this.hemiLight.intensity=e.hemiIntensity),this.godRayGroup.visible=this.isUnderwater,this.marineSnow.visible=o&&(this.isUnderwater||this.state.cutaway),this.marineSnowMat.uniforms.uOpacity.value=this.isUnderwater?.26:.12}const s=document.getElementById("wl-depth-badge"),c=document.getElementById("wl-live-cam");if(this.isUnderwater){const l=Math.max(0,q-this.camera.position.y).toFixed(1);s&&(s.textContent=this.state.scheme==="b"?`体素水下深度 ${l} m`:`水下深度 ${l} m | 抬头可见 Snell 折射窗口`,s.hidden=!1),c&&(c.textContent=`相机：水下 ${l} m`)}else s&&(s.hidden=!0),c&&(c.textContent="相机：水面之上")}_updateBaselineUniforms(){if(!this.baselineReady||this.state.scheme!=="baseline")return;const t=Ot[this.state.time];try{const e=yi({tick:this.frameTick,seconds:this.simTime,tier:Jt.MEDIUM,sunDirection:{x:t.sunDir.x,y:t.sunDir.y,z:t.sunDir.z},ambientC:22,rain01:0,shelter01:0,wind:{x:1.8,z:1.2},heatC:0}),i={effectiveTier:Jt.MEDIUM,sunColor:{r:t.sunColor.r,g:t.sunColor.g,b:t.sunColor.b},skyColor:{r:t.skyHorizon.r,g:t.skyHorizon.g,b:t.skyHorizon.b},fogColor:{r:t.fogColor.r,g:t.fogColor.g,b:t.fogColor.b},fogDensity:t.fogDensity};this.waterFactory.applySurfaceFrame(e,i),this.basePoolMat.applySurfaceFrame(e,i),this.baseCascadeMat.applySurfaceFrame(e,i)}catch{this.baseSurfaceMat?.uniforms?.uTime&&(this.baseSurfaceMat.uniforms.uTime.value=this.simTime),this.basePoolMat?.uniforms?.uTime&&(this.basePoolMat.uniforms.uTime.value=this.simTime),this.baseCascadeMat?.uniforms?.uTime&&(this.baseCascadeMat.uniforms.uTime.value=this.simTime)}}_renderOpticalPasses(){const t=this.renderer,e=this.scene.fog.color.clone(),i=this.scene.fog.density,o=this.schemeAPoolsGroup.visible,r=this.waterfallGroup.visible,s=this.voxelWaterMesh.visible,c=this.godRayGroup.visible,l=this.marineSnow.visible,a=this.mistSystem.points.visible,n=this.spraySystem.points.visible;if(this.opticalLagoonMesh.visible=!1,this.cutawaySlabMesh.visible=!1,this.schemeAPoolsGroup.visible=!1,this.waterfallGroup.visible=!1,this.voxelWaterMesh.visible=!1,this.godRayGroup.visible=!1,this.marineSnow.visible=!1,this.mistSystem.points.visible=!1,this.spraySystem.points.visible=!1,this.sharedUniforms.uClipSign.value=0,this.rtUniforms.uHasRefract.value=0,t.setRenderTarget(this.refractRT),t.clear(),t.render(this.scene,this.camera),this.schemeAPoolsGroup.visible=o,this.waterfallGroup.visible=r,this.voxelWaterMesh.visible=s,this.mistSystem.points.visible=a,this.spraySystem.points.visible=n,this.camera.position.y>=q-.12){const m=Ot[this.state.time];this.scene.fog.color.copy(m.fogColor),this.scene.fog.density=m.fogDensity;const h=this.camera.position.x,u=Math.max(q+.08,this.camera.position.y),f=this.camera.position.z,v=new K(0,0,-1).applyQuaternion(this.camera.quaternion),A=new K(h+v.x,2*q-(u+v.y),f+v.z);this.reflectCam.fov=this.camera.fov,this.reflectCam.aspect=this.camera.aspect,this.reflectCam.near=this.camera.near,this.reflectCam.far=this.camera.far,this.reflectCam.position.set(h,2*q-u,f),Math.hypot(v.x,v.z)<.02?this.reflectCam.up.set(0,0,-1):this.reflectCam.up.set(0,1,0),this.reflectCam.lookAt(A),this.reflectCam.updateMatrixWorld(!0),this.reflectCam.updateProjectionMatrix(),this.opticalUniforms.uReflectVP.value.multiplyMatrices(this.reflectCam.projectionMatrix,this.reflectCam.matrixWorldInverse),this.sharedUniforms.uClipY.value=q-.05,this.sharedUniforms.uClipSign.value=1,this.mistSystem.material.uniforms.uClipY.value=q-.05,this.mistSystem.material.uniforms.uClipSign.value=1,this.spraySystem.material.uniforms.uClipY.value=q-.05,this.spraySystem.material.uniforms.uClipSign.value=1,t.setRenderTarget(this.reflectRT),t.clear(),t.render(this.scene,this.reflectCam),this.sharedUniforms.uClipSign.value=0,this.mistSystem.material.uniforms.uClipSign.value=0,this.spraySystem.material.uniforms.uClipSign.value=0,this.scene.fog.color.copy(e),this.scene.fog.density=i,this.opticalUniforms.uHasReflect.value=1}else this.opticalUniforms.uHasReflect.value=0;this.rtUniforms.uHasRefract.value=1,this.opticalLagoonMesh.visible=!0,this.cutawaySlabMesh.visible=this.state.cutaway,this.godRayGroup.visible=c,this.marineSnow.visible=l,t.setRenderTarget(null)}_animate(t){requestAnimationFrame(this._animate);const e=Math.min((t-this._lastNow)*.001,.05);if(this._lastNow=t,this.simTime+=e,this.frameTick+=1,this.camLerp){const r=1-Math.exp(-5.8*e);this.camera.position.lerp(this.camLerp.pos,r),this.controls.target.lerp(this.camLerp.target,r),this.camera.position.distanceTo(this.camLerp.pos)<.04&&this.controls.target.distanceTo(this.camLerp.target)<.04&&(this.camera.position.copy(this.camLerp.pos),this.controls.target.copy(this.camLerp.target),this.camLerp=null)}this.controls.update();const i=this.state.scheme==="c"&&this.state.phase==="ice"?1:0,o=this.state.scheme==="c"&&this.state.phase==="boil"?1:0;if(this.freezeAmt=k(this.freezeAmt,i,1-Math.exp(-3.6*e)),this.boilAmt=k(this.boilAmt,o,1-Math.exp(-3.6*e)),this.envUniforms.uTime.value=this.simTime,this.sharedUniforms.uFreezeAmt.value=this.freezeAmt,this.opticalUniforms.uFreezeAmt.value=this.freezeAmt,this.opticalUniforms.uBoilAmt.value=this.boilAmt,this.voxelWaterUniforms.uFreezeAmt.value=this.freezeAmt,this.voxelWaterUniforms.uBoilAmt.value=this.boilAmt,this.waterfallField.material.uniforms.uFreezeAmt.value=this.freezeAmt,this.waterfallField.material.uniforms.uBoilAmt.value=this.boilAmt,this.cutawaySlabUniforms.uFreezeAmt.value=this.freezeAmt,(this.state.scheme==="a"||this.state.scheme==="c")&&this.ripple.step(e,this.freezeAmt),this.state.scheme==="b"||this.state.scheme==="c"){const r=this.state.scheme==="c";this.voxelFluid.step(e,r,this.freezeAmt,!0);const s=this.voxelFluid.detectSpillRibbons(r,this.freezeAmt);this.voxelFluid.rebuildMesh(r,this.state.cutaway),r?(this.waterfallField.update(s,e,!1),this.sharedUniforms.uUpperWaterY.value=this.voxelFluid.upperWaterY,this.sharedUniforms.uMidWaterY.value=this.voxelFluid.midWaterY,this.sharedUniforms.uUpperWaterAmt.value=this.voxelFluid.upperAmt,this.sharedUniforms.uMidWaterAmt.value=this.voxelFluid.midAmt):(this.sharedUniforms.uUpperWaterAmt.value=this.voxelFluid.upperAmt*.55,this.sharedUniforms.uMidWaterAmt.value=this.voxelFluid.midAmt*.55)}else this.state.scheme==="a"&&(this.waterfallField.update(this._getSchemeAWaterfallDescriptors(),e,!1),this.sharedUniforms.uUpperWaterY.value=4.44,this.sharedUniforms.uMidWaterY.value=2.46,this.sharedUniforms.uUpperWaterAmt.value=1,this.sharedUniforms.uMidWaterAmt.value=1);if(this._updateSwimmer(e),this._updateBodies(e),this._updateFish(e),this._updateFireAndParticles(e),this._updateUnderwaterAtmosphere(!1),this._updateBaselineUniforms(),(this.state.scheme==="a"||this.state.scheme==="c")&&this._renderOpticalPasses(),this.renderer.render(this.scene,this.camera),this.fpsAccum+=e,this.fpsFrames+=1,this.fpsAccum>=.35||this.frameTick===2||this.frameTick===5){const r=this.fpsAccum>.02?Math.round(this.fpsFrames/this.fpsAccum):60,s=document.getElementById("wl-fps"),c=document.getElementById("wl-draws"),l=document.getElementById("wl-tris"),a=document.getElementById("wl-live-flow");if(s&&(s.textContent=String(r)),c&&(c.textContent=String(this.renderer.info.render.calls)),l&&(l.textContent=Mi(this.renderer.info.render.triangles)),a){const n=this.state.scheme==="c"?(this.voxelFluid.totalSpill*3).toFixed(2):this.state.scheme==="b"?"体素直连":this.state.scheme==="a"?"1.00":"静态";a.textContent=`溢流：${n}`}this.fpsAccum=0,this.fpsFrames=0}}};U(Re,"WaterLabApp");let Ae=Re;new Ae;
