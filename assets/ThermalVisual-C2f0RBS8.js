var O=Object.defineProperty;var v=(e,r)=>O(e,"name",{value:r,configurable:!0});import{V as W,k as D,J as j,B as H,l as I,q as K,M as Q,v as k,j as C}from"./vendor-three-PJ4sYtYa.js";import{m as R,s as $,b as ee}from"./ThermalStatus-dc0l9th0.js";function te(e){e.updateWorldMatrix(!0,!0);const r=new k().copy(e.matrixWorld).invert(),f=new k,u=new C,m=new C;return e.traverseVisible(t=>{const n=t.geometry;!n?.attributes?.position||t.userData?.thermalVisual||(n.boundingBox||n.computeBoundingBox(),f.multiplyMatrices(r,t.matrixWorld),u.union(m.copy(n.boundingBox).applyMatrix4(f)))}),u}v(te,"localBounds");const X=5,g=6,h=X*g*4,ne=[0,1,2,2,1,3],ae=`
attribute vec3 plume;
varying vec2 vLocal;
varying float vDensity;
void main() {
  vLocal = uv * 2.0 - 1.0;
  vDensity = plume.z;
  vec4 centre = modelViewMatrix * vec4(position, 1.0);
  centre.xy += vLocal * plume.xy * vec2(length(modelViewMatrix[0].xyz), length(modelViewMatrix[1].xyz));
  gl_Position = projectionMatrix * centre;
}`,se=`
uniform vec3 tint;
varying vec2 vLocal;
varying float vDensity;
void main() {
  float falloff = max(0.0, 1.0 - dot(vLocal, vLocal));
  gl_FragColor = vec4(tint, vDensity * falloff * falloff);
  #include <colorspace_fragment>
}`;function re({root:e,kind:r,originY:f,surfaceFraction:u=1}){if(!e?.isObject3D||!e.updateWorldMatrix||!["warm","chilled"].includes(r))return null;const m=te(e);if(m.isEmpty())return null;const t=m.getSize(new W),n=m.getCenter(new W),i=Math.min(t.x,t.z)*.5;if(!Number.isFinite(i)||i<=0)return null;const a=r==="warm",p=new D(new Float32Array(h*3),3).setUsage(j),b=new D(new Float32Array(h*3),3).setUsage(j),V=new D(new Float32Array(h*2),2);for(let s=0;s<h;s++)V.setXY(s,s&1,s>>1&1);const F=[];for(let s=0;s<h;s+=4)for(const x of ne)F.push(s+x);const o=new H;o.setAttribute("position",p),o.setAttribute("plume",b),o.setAttribute("uv",V),o.setIndex(F);const A=new I({vertexShader:ae,fragmentShader:se,uniforms:{tint:{value:new K(a?16774620:12446463)}},transparent:!0,depthWrite:!1,toneMapped:!1}),l=new Q(o,A);l.name=a?"meal_steam":"meal_cold_mist",l.userData.thermalVisual=!0,l.visible=!1,l.raycast=()=>{},l.position.set(n.x,f??m.min.y+t.y*u,n.z),e.add(l);let w=!1;function Y({effect:s,intensity:x},S){if(w||(l.visible=s===(a?"steam":"mist")&&x>0,!l.visible))return;const M=Number.isFinite(S)?S:0;for(let d=0;d<X;d++){const _=d*2.4;for(let y=0;y<g;y++){const c=(y/g+d*.339+M*(.38+d*.046))%1,B=Math.sin(Math.PI*c),L=_+.23*Math.sin(3*c+M),P=a?.34+c*.15:.36+.89*c,Z=Math.cos(L)*t.x*.5*P+i*(a?.17*Math.sin(6*c+_+M)*c:0),q=Math.sin(L)*i*P,E=a?i*c*(1.08+.21*Math.cos(_)):i*(.06+.12*B-.51*c**3),T=i*(.04+.07*B+.044*c)*(a?.75:1.4),G=T*(a?1.44:.31),J=x*B*(a?.44:.41)*(1-c*.52);for(let z=0;z<4;z++){const U=(d*g+y)*4+z;p.setXYZ(U,Z,E,q),b.setXYZ(U,T*2,G*2,J)}}}p.needsUpdate=b.needsUpdate=!0,o.boundingSphere||(o.computeBoundingSphere(),o.boundingSphere.center.set(0,0,0),o.boundingSphere.radius=2*Math.max(t.x,t.z))}v(Y,"update");function N(){w||(w=!0,l.removeFromParent(),o.dispose(),A.dispose())}return v(N,"dispose"),{node:l,update:Y,dispose:N}}v(re,"createThermalVisual");function ce({root:e,assetId:r}){const f={id:r},u=R(f);if(!u)return null;const m=$(f,0),t=r==="c2_dish_ironplate_spicy_salamander_loin"?.58:r==="c2_dish_goblet_chilled_slime_berry_parfait"?.78:.9,n=re({root:e,kind:u.kind,surfaceFraction:t});return n?{...u,dispose:n.dispose,sample({elapsedSec:i,ambientC:a}){const p=ee(m,i,a);return n.update(p,i),p}}:null}v(ce,"createThermalPreview");export{ce as a,re as c};
