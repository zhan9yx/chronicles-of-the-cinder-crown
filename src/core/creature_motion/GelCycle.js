// Apex height as a fraction of bind height. Non-travelling actions keep a
// planted base. Only a grounded gel uses this path, never a hovering actor.
const hops={
  prowl:.06,backstep:.1,walk:.12,run:.32,pulse:.23,special:.23,jump:.5,attack_pounce:.5,
  flee:.26,flee_panic:.28,cower_scurry_flee:.22,stotting_flee:.34,stotting_flee_leap:.36,rout:.30,retreat:.22,
};

// S8: Slime attack & attack_charge launch-compression deformation specs.
const attackSlams={
  attack:{squash:.34,stretch:1.36,apex:.32,lunge:.28,wobble:.08},
  attack_charge:{squash:.38,stretch:1.44,apex:.42,lunge:.44,wobble:.10},
};

export function gelNormal(value) {
  if (value?.length!==3 || !Array.from(value).every(Number.isFinite) ||
      Math.abs(Math.hypot(...value)-1)>1e-5) throw RangeError('Expected a unit gel normal');
  return value;
}

function shape(sy,stage,normal,lift=0,lunge=0) {
  const spread=1/Math.sqrt(sy);
  const offsetM=lift || lunge
    ? [normal[0]*lift,normal[1]*lift,normal[2]*lift+lunge]
    : [0,0,0];
  return {offsetM,scale:[spread,sy,spread],stage};
}

function blend(a,b,t) {
  return a+(b-a)*t*t*(3-2*t);
}

/** Contact means a known support plane, including below an airborne gel.
 * The base stays fixed through takeoff compression and impact recovery.
 */
export function sampleGelCycle({phase,heightM,clip,contact,normal=contact?.normal}) {
  if (!Number.isFinite(phase) || phase<0 || phase>1 || !Number.isFinite(heightM) || heightM<=0)
    throw RangeError('Expected normalized gel phase and positive height');
  if (typeof clip!=='string' || !clip) throw TypeError('Invalid gel action');
  if (contact==null || contact===false || normal==null || contact.status==='unverified')
    return shape(1,'unverified');
  if (contact!==true && typeof contact!=='object') throw TypeError('Invalid gel contact');
  gelNormal(normal);

  // S8: Dedicated squish-windup -> elastic launch-stretch -> strike arc -> impact squish -> recovery wobble.
  if (Object.hasOwn(attackSlams,clip)) {
    const {squash,stretch,apex,lunge,wobble}=attackSlams[clip];
    if (phase<.25) {
      return shape(blend(1,1-squash,phase/.25),'compress',normal);
    }
    if (phase<.42) {
      const u=(phase-.25)/.17;
      return shape(blend(1-squash,stretch,u),'launch',normal,0,heightM*lunge*.25*u);
    }
    if (phase<.72) {
      const u=(phase-.42)/.30;
      const lift=heightM*apex*4*u*(1-u);
      const fwd=heightM*lunge*(.25+.75*Math.sin(u*Math.PI));
      const sy=blend(stretch,1,u);
      return shape(sy,'strike',normal,lift,fwd);
    }
    if (phase<.84) {
      const u=(phase-.72)/.12;
      const fwd=heightM*lunge*.25*(1-u);
      return shape(blend(1,1-1.15*squash,u),'land',normal,0,fwd);
    }
    const u=(phase-.84)/.16;
    const sy=blend(1-1.15*squash,1,u)+wobble*Math.sin(u*2*Math.PI)*(1-u);
    return shape(sy,'recover',normal);
  }

  if (!Object.hasOwn(hops,clip)) {
    const breath=.025*Math.sin(phase*2*Math.PI);
    return shape(clip==='sleep'?.85+breath:clip==='death'?.35:1+breath,'idle');
  }
  const apex=hops[clip], squash=.1+.35*apex, stretch=1+.45*apex;
  if (phase<.13) return shape(blend(1,1-squash,phase/.13),'compress');
  if (phase<.26) return shape(blend(1-squash,stretch,(phase-.13)/.13),'push');
  if (phase<.7) {
    const t=(phase-.26)/.44;
    const lift=heightM*apex*4*t*(1-t);
    return shape(stretch-(stretch-1)*Math.sin(t*Math.PI)**2,'airborne',normal,lift);
  }
  if (phase<.81) return shape(blend(stretch,1-1.2*squash,(phase-.7)/.11),'land');
  return shape(blend(1-1.2*squash,1,(phase-.81)/.19),'recover');
}
