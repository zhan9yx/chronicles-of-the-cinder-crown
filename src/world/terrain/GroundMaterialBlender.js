import { roadDistance, smooth, warp } from './SettlementGradingSolver.js';

/** Normalized splat channels. Weathering changes with position, never row parity. */
export function surfaceAt(x, z, { roads, plaza, phase, waterY = -Infinity }, y) {
  const n = warp(x,z,phase);
  const d = Math.min(roadDistance(x,z,roads), Math.hypot(x-plaza.x,z-plaza.z)-plaza.radiusM);
  const wear = d + n * (.22 + smooth(d/4) * 1.3);
  const stone = 1-smooth((wear+1.1)/1.65);
  const trim = (1-stone) * (1-smooth((wear-.2)/1.45));
  const gravel = (1-stone-trim) * (1-smooth((wear-1)/3.8));
  const margin = Math.max(0,1-stone-trim-gravel);
  const sand = margin * (1-smooth((y-waterY-.16+n*.18)/1.55));
  return { stone, trim, gravel, sand, grass: margin-sand,
    tone: 1 + n*.08 + .026*Math.sin(x*3.71+phase)*Math.cos(z*4.31) };
}

/** Offset along the shoulder, rejecting crossings, entrances and occupied parcels. */
export function dressingAnchors(field, clear, sample) {
  const out = [];
  for (const road of field.roads) {
    const dx = road.bx-road.ax, dz = road.bz-road.az, length = Math.hypot(dx,dz);
    for (let s = 4; s < length-3; s += 6.5) for (const sign of [-1,1]) {
      const off = sign * (road.widthM/2 + 1.8 + .8*Math.cos(s+field.phase));
      const x = road.ax+(dx*s+dz*off)/length, z = road.az+(dz*s-dx*off)/length;
      if (roadDistance(x,z,field.roads)<.9 || !clear(x,z,.65) ||
          out.some(p => Math.hypot(p.x-x,p.z-z)<2)) continue;
      const y = sample(x,z);
      if (y <= field.waterY) continue;
      const kind = y < field.waterY+.6 ? 'bollard' :
        ['grass','kerb','flowerbed','crates'][Math.floor(s+field.phase+(sign+1))%4];
      out.push({ kind, x, y, z, yaw: Math.atan2(dx,dz) });
    }
  }
  return out;
}
