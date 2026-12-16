// The gallery controls its own clone, never a world port or saved clock.
// Leave the lighting preset unchanged while inspecting the dial across noon.
export function attachMechanismPreview(converted) {
  const {binding,updateSurfaces}=converted;
  if (!binding?.nodes?.size || converted.stage) return;
  const parts=[...binding.nodes];
  const hasClock=parts.some(([,p])=>p.mode==='clock');
  const switches=parts.filter(([,p])=>p.mode==='actuator');
  if (!hasClock && !switches.length) return;
  let running=false, offset=0;
  const commands=[];
  if (hasClock) commands.push(['快进时钟',()=>{running=true;}],['还原时刻',()=>{running=false;offset=0;}]);
  for (const [node,p] of switches) {
    const label=(p.motion.cycleSeconds?'试摆':'试动')+(switches.length>1?' '+node:'');
    commands.push([label,()=>binding.setOpen(node,!p.target)]);
  }
  converted.updateSurfaces=(seconds,hour)=>updateSurfaces(seconds,hour,hour+offset);
  converted.stage={
    choices:[],commands,
    get active(){return running;},
    get status(){return running?'展台走时，每秒推进一分钟':'仅预览机构，世界交互另验';},
    advance(dt){if(running) offset=(offset+dt/60)%24;},
    reset(){
      running=false;
      offset=0;
      for (const [node,p] of switches) {
        binding.setOpen(node,false);
        p.progress=0;
        p.apply(p.phase);
      }
    },
  };
}
