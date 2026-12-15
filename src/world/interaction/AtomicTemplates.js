// Preserve the original imports for gameplay callers and the independent Turn 10 workers.
import { hostSpec, itemSpec, displayPort } from '../../core/authoring/PortDeclarations.js';
export { hostSpec, itemSpec, displayPort, drawerPort } from '../../core/authoring/PortDeclarations.js';

// Small executable fixture, deliberately outside the asset manifest. No initial stock.
export function rackExample() {
  const front={id:'front',actionId:'store',actorAnchor:'feet',
    approachLocal:{position:{x:0,y:0,z:1.1},yaw:Math.PI},
    contactLocal:{position:{x:0,y:0,z:.7},yaw:Math.PI},
    exitLocal:{position:{x:0,y:0,z:1.2},yaw:Math.PI}};
  return {
    rack:{furnishingMeta:{interactionSockets:[front]},atomicSpec:hostSpec(
      displayPort('left','front',[-.24,.9,0],[.3,1.5,.18],['long_gear']),
      displayPort('right','front',[.24,.9,0],[.3,1.5,.18],['long_gear']))},
    prop:{atomicSpec:itemSpec(['long_gear'],{kind:'display',at:[0,.64,0],sizeM:[.2,1.28,.1]})},
  };
}
