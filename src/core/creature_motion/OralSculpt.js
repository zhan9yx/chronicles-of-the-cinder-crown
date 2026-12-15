/** Palate, lips and trough share one mouth line in bind space. +Z runs toward the snout. */
export function oralSculpt(profile,{hinge,lip,tip,baleen,skin,gum,palate,tongue}) {
  const [x0,y0,z0]=hinge;
  const back=z0+5,throat=0x351d29;
  const widths=new Map();
  const width=z=>{
    if(widths.has(z)) return widths.get(z);
    const [cy,w,h]=profile(z);
    const radius=Math.floor(w*Math.sqrt(Math.max(0,1-((lip(z)-cy)/h)**2)));
    widths.set(z,radius);
    return radius;
  };
  const vault=(x,z)=>Math.max(0,Math.round(Math.min(baleen?7:4,(tip-z)*.45)*
    (1-(x/Math.max(1,width(z)-2))**2)));
  const floor=(x,z)=>lip(z)-Math.max(1,Math.round(Math.min(baleen?8:5,(tip-z)*.38)*
    (1-(x/Math.max(1,width(z)-1))**4)));
  function upper(x,y,z,v,u,depth) {
    if(z<=back) {
      if(z>z0 && Math.abs(x)<width(z)-2 && y>=y0-(baleen?11:4) && y<=lip(z)+vault(x,z)) return throat;
    } else {
      const roof=lip(z)+vault(x,z);
      if(y<roof) return null;
      if(y===roof) return vault(x,z)>0?palate:gum;
    }
    return skin(x,y,z,v,u,depth);
  }
  function lower(x,y,z,v,u,depth) {
    if(y>=lip(z)) return null;
    const bottom=floor(x,z);
    if(y>=bottom && depth>=1) {
      const span=Math.abs(x)/Math.max(1,width(z)-1);
      if(span>.89) return y===bottom?gum:null;
      const ridge=Math.round((baleen?4:3)*(1-span**2)*Math.min(1,(tip-z)/12));
      const fork=!baleen && z>tip-12 && Math.abs(x)<1+(z-tip+12)*.18;
      const top=bottom+(fork?0:Math.max(0,ridge-(Math.abs(x)<1?1:0)));
      if(y>top) return null;
      return span>.74 || fork?gum:tongue;
    }
    return skin(x,y,z,v,u,depth);
  }

  function dentition({point},upperJaw) {
    if(baleen && !upperJaw) return;
    const first=back+(baleen?3:upperJaw?4:7);
    for(let z=first;z<tip-(baleen?6:4);z+=baleen?2:6) {
      const x=width(z)-(baleen?5:2);
      const length=baleen?6:4;
      for(const side of [-1,1]) {
        const start=upperJaw?lip(z)+vault(x,z):floor(x,z);
        for(let i=0;i<=length;i++) {
          const y=start+(upperJaw?-i:i);
          const tint=baleen?(i<4?0x3a3d44:0xcbc4b2):0xf6deae;
          point(side*x,y,z,tint);
          if(!baleen && i<3) point(side*x,y,z+1,tint);
        }
      }
    }
  }
  function condyle({rod}) {
    const radius=baleen?13:4;
    const reach=baleen?18:5;
    rod([[x0-reach,y0,z0,radius],[x0+reach,y0,z0,radius]],gum);
  }
  return {upper,lower,dentition,condyle,meta:{back,tip,lipY:lip(back),throat,palate,tongue,gum,
    teeth:baleen?0xcbc4b2:0xf6deae,baleen}};
}
