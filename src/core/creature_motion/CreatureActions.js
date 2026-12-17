/** Extra pose names are independent of the five legacy slots. Times are in seconds. */
export const actionNames = Object.freeze({
  idle:'待机',walk:'行走',run:'奔跑',attack:'攻击',special:'特技',
  prowl:'潜行',swim:'游动',dive:'下潜',surface:'浮升',bank:'侧滚',takeoff:'起飞',fly_flap:'振翅',fly_glide:'滑翔',
  land:'降落',backstep:'后撤',attack_bite:'咬击',attack_claw_l:'左爪',attack_claw_r:'右爪',
  attack_tail_sweep:'扫尾',attack_charge:'冲撞',attack_pounce:'扑击',attack_wing_gust:'翼击',
  attack_breath:'吐息',attack_stomp:'踏击',attack_breach_slam:'跃水拍击',
  hit_flinch:'受击',stagger:'踉跄',roar:'长啸',graze:'低头觅食',sleep:'休息',death:'倒下',
});
const aliases={breath_fire:'attack_breath',breach_slam:'attack_breach_slam',tail_sweep:'attack_tail_sweep',bite:'attack_bite'};
export const actionAliases = Object.freeze({...aliases});
export function actionKey(key,special) {
  if(key==='special') return typeof special==='string' && special.length>0 ? special : key;
  return Object.hasOwn(aliases,key)?aliases[key]:key;
}

const wings=['takeoff','fly_flap','fly_glide','land','attack_wing_gust'];
const claws=['attack_claw_l','attack_claw_r'];
const defaults={
  quadruped:['prowl','backstep','attack_bite','attack_charge','attack_pounce','attack_stomp','graze'],
  winged_drake:['prowl','backstep',...wings,...claws,'attack_bite','attack_pounce','attack_breath','roar'],
  avian:[...wings,'backstep','attack_pounce'],
  biped:['backstep','attack_charge','attack_stomp','roar'],
  arachnid:['prowl','backstep',...claws,'attack_charge'],
  serpentine_aquatic:['swim','dive','attack_charge'],
  serpentine:[],
  slime_elemental:['attack_charge'],
  floating_ethereal:[],
};

export function actionDefaults(type) {
  return Object.freeze([...(Object.hasOwn(defaults,type)?defaults[type]:[])]);
}

function repertoire(type,id) {
  if(type==='serpentine_aquatic' && /whale/.test(id))
    return [...defaults[type],'surface','bank','roar','attack_breach_slam'];
  if(type==='quadruped') {
    if(/deer|stag|elk|cow|horse|goat|sheep/.test(id)) return ['backstep','graze','attack_charge','attack_stomp'];
    if(/wolf|bear|hound|lion|tiger/.test(id)) return ['prowl','backstep','attack_bite','attack_pounce','roar'];
  }
  return Object.hasOwn(defaults,type)?defaults[type]:[];
}

export function actionsFor(type,nodes,declared,id='') {
  if(type==='wagon') return [];
  const has=re=>nodes.some(n=>re.test(n.name));
  const tails=has(/^(tail|segment|spine)_/)?['attack_tail_sweep']:[];
  const list=declared??[...repertoire(type,id),...tails,'hit_flinch','stagger','sleep','death'];
  if(!Array.isArray(list) || list.some(k=>typeof k!=='string' || !Object.hasOwn(actionNames,k)))
    throw RangeError('Unknown creature action');
  return Object.freeze([...new Set(['idle','walk','run','attack','special',...list])]);
}

const extended=new Set(['dive','surface','bank','roar','hit_flinch','stagger','sleep','death','takeoff','land']);
const smooth=v=>v<=0?0:v>=1?1:v*v*(3-2*v);
const {sin,PI}=Math;

// The legacy attack loops at the viewer's cadence. Explicit action time samples a single strike.
const bites=new Set(['attack','attack_bite','attack_breach_slam','attack_charge']);
const legacy={windup:.48,strike:.19,recovery:.59};
export function jawAngle(key,t,max,rest,dna=legacy) {
  const {windup:w,strike:s,recovery:r}=dna;
  if(dna===legacy) t%=w+s+r;
  let open;
  if(key==='roar') {
    const u=t%1;
    open=smooth(u/.22)*(1-smooth((u-.75)/.25))*(.96+.04*sin(22*u));
  } else if(key==='attack_breath') {
    open=smooth(t/w)*(1-smooth((t-w-s)/r));
  } else if(bites.has(key)) {
    const u=(t-w)/s,v=(t-w-s)/r;
    open=smooth(Math.max(0,t/w)**.7)*(1-smooth(Math.max(0,u)**1.9));
    if(v>0 && v<1) open+=.09*sin(PI*v)**2*(1-v);
    if(key==='attack_charge') open*=.65;
  } else return rest;
  return rest+(max-rest)*open;
}

/** One mutable sampler per driver. Poses never move the world entity or adjudicate hits. */
export class ActionPose {
  sample(key,elapsed,beat,dna) {
    this.key=key;
    this.elapsed=elapsed;
    this.beat=beat;
    this.dna=dna;
    const hit=key==='attack'||key.startsWith('attack_');
    const t=elapsed-dna.windup;
    const strike=hit?smooth(t/dna.strike):0;
    this.load=hit?smooth(elapsed/dna.windup)*(1-strike):0;
    this.force=strike*(1-smooth((t-dna.strike)/dna.recovery));
    this.travel=key==='prowl'||key==='backstep';
    const rise=smooth(elapsed/.85);
    this.air=key==='takeoff'?rise:key==='land'?1-rise:
      key==='fly_flap'||key==='fly_glide'||key==='fly'?1:key==='attack_wing_gust'?this.load+this.force:0;
    this.extended=hit||extended.has(key);
    this.gape=jawAngle(key,elapsed,1,0,dna);
    return this.travel?'walk':this.extended?'idle':key;
  }

  apply(b) {
    const {key:k,elapsed:t,beat,dna:d,load,force:f,air}=this;
    const {joint,role,segment:i,side:s}=b,r=joint.rotation,p=joint.position;
    const body=b.main,neck=role==='neck'||role==='head';
    if(role==='wing') {
      const j=b.fold,phase=beat-j*d.wingLag+s*d.wingAsymmetry;
      const power=k==='fly_glide'?.045:k==='fly'?1-d.glideRatio:k==='attack_wing_gust'?1.28:1;
      const flap=sin(phase)*power;
      // Fold back in plan, then concertina the distal joints against the flank.
      r.y=s*((1-air)*b.tuck+(j===0?.055*air:0));
      r.z=s*((1-air)*b.rest+air*((j===0?.18:-.07)+b.stroke*flap)-f*.28);
      r.x=j===0?air*.08*Math.cos(phase):0;
    }
    if(role==='spine'||role==='segment'||role==='tail') {
      const wave=sin(beat-i*d.tailLag);
      const aquatic=d.archetype==='aquatic';
      if(aquatic) {
        r.x+=(k==='swim'||k==='dive'||k==='run'?.42:.15)*wave*b.share;
        r.y=.022*wave;
        if(k==='dive') r.x+=body?.48:.035*b.share;
      } else if(role==='spine') r.y+=d.sway*wave;
      if(d.archetype==='serpentine' && k==='attack' && !b.body) r.x+=(-0.28*load+0.34*f)*(0.4+0.15*i);
      if(k==='attack_tail_sweep' && !body) r.y+=(load*.45-f*.86)*b.sweepShare;
      if(k==='attack_breach_slam') r.x+=.35*(load-f)*b.share;
    }
    if(d.archetype==='floating_ethereal' && k==='attack' && !b.body && joint.name!=='root') {
      r.x+=body?(-0.16*load+0.22*f):(0.14*load-0.20*f);
    }
    if(neck) r.x+=.024*sin(beat-i*d.crestLag);
    if(b.limb || role==='paw' || role==='hoof') {
      const step=sin(beat+joint.phase);
      if(k==='walk'||k==='run'||this.travel) {
        if(b.lower) r.x+=.23*Math.max(0,-step);
        if(b.end) r.x-=.16*step;
      }
      if(air) r.x+=air*(b.lower?.75:-.44);
      if(k==='attack_stomp') r.x+=b.front?-.74*load+.4*f:.14*load;
      if(k==='attack_pounce') r.x+=(b.front?1:-1)*(.36*load-.76*f);
      if((k==='attack_claw_l' && s<0 || k==='attack_claw_r' && s>0) && b.front) {
        r.x+=-.88*load+.62*f;
        r.y+=s*(.55*load-.86*f);
      }
    }
    if(role==='jaw' && this.extended) r.x=.018+((joint.limits?.rx[1]??.72)-.018)*this.gape;
    if(neck && (k==='roar'||k==='attack_breath')) r.x-=.32*b.share*(k==='roar'?sin(t*PI)**2:load+f);
    if(neck && (k==='attack_bite'||k==='attack')) r.x+=(-.19*load+.24*f)*b.share;
    if(!body) return;
    if(k==='surface') {p.y+=.58*smooth(t);r.x-=.31*smooth(t);}
    if(k==='bank') r.z+=.78*sin(beat*.5);
    if(k==='takeoff'||k==='land'||k==='fly_flap'||k==='fly_glide') {
      p.y+=.52*air;
      r.x-=.24*air*(1-air)*4;
    }
    if(k==='prowl') {p.y-=.055;r.x+=.12;}
    if(k==='backstep') p.z-=.09*(1-Math.cos(beat));
    if(k==='attack_bite') p.z+=.24*f-.08*load;
    if(k==='attack_charge') {p.z+=.52*f-.17*load;r.x+=.3*load+.18*f;}
    if(k==='attack_pounce') {p.y+=.44*f-.11*load;p.z+=.35*f;}
    if(k==='attack_breach_slam') {p.y+=1.8*load+.53*f;r.x+=-.83*load+.7*f;}
    if(k==='attack_stomp') p.y+=.19*load-.045*f;
    if(k==='attack_tail_sweep') r.y+=.38*load-.65*f;
    if(k==='attack_claw_l'||k==='attack_claw_r') r.z+=(k==='attack_claw_l'?-1:1)*(.32*load-.42*f);
    if(k==='attack_wing_gust'||k==='attack_breath') r.x+=-.21*load+.16*f;
    if(k==='hit_flinch') r.x-=.38*sin(Math.min(1,t/.36)*PI);
    if(k==='stagger') {r.z+=.36*sin(9*t)*Math.exp(-2*t);p.z-=.2*sin(Math.min(1,t)*PI);}
    if(k==='roar') r.x-=.14*sin(t*3)**2;
    if(k==='sleep') {r.x+=.16;p.y-=.08+.012*sin(2*t);}
    if(k==='death') {r.z+=1.42*smooth(t/.9);p.y-=.2*smooth(t/.9);}
    if(d.archetype==='serpentine' && d.rooted===true && joint.pivotLocal) {
      p.x=joint.pivotLocal.x;p.y=joint.pivotLocal.y;p.z=joint.pivotLocal.z;
    }
  }
}
