import { LazyAssetQueue } from '../../../assets/LazyAssetQueue.js';
import { PrototypeLease } from './PrototypeLease.js';
import { ZoneRequests } from './ZoneRequests.js';

// Movable scene props have independent lifetimes, even in the same world zone.
// The last placement releases its prototype. Materials stay with the renderer.
export class SceneAssets {
  constructor(scope,load,clone,bind) {
    this.next=0;
    this.queue=new LazyAssetQueue();
    this.leases=new PrototypeLease({scope,queue:this.queue,load:async(key,signal)=>{
      const request=JSON.parse(key);
      const child=scope.createChildScope('asset/'+request.assetId);
      try {
        const root=await load(request,child,signal);
        if (!root) throw Error('Missing scene asset '+request.assetId);
        return {root,dispose:()=>child.dispose()};
      } catch (error) {
        child.dispose();
        throw error;
      }
    },instantiate:({root})=>{
      const group=clone(root);
      const binding=bind?.(group);
      return {group,dispose:()=>{
        try { binding?.dispose(); }
        finally { group.removeFromParent(); }
      }};
    }});
    this.zones=new ZoneRequests({leases:this.leases});
    scope.onDispose(()=>this.dispose());
  }

  async mount(packId,assetId,lod=0,scope) {
    if (scope?.disposed || this.leases.disposed) return null;
    const key='scene/'+(++this.next);
    const dispose=()=>this.zones.unload(key);
    scope?.onDispose(dispose);
    const result=await this.zones.sync(key,1,[{placementId:'root',packId,assetId,lod}]);
    if (!result.ok || scope?.disposed || this.leases.disposed) {
      dispose();
      return null;
    }
    return {group:result.instances.get('root').group,dispose};
  }

  dispose() {
    this.zones.dispose();
    this.leases.dispose();
    this.queue.dispose();
  }
}
