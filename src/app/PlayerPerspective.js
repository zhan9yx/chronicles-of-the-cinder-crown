import { createPlayableAvatar } from '../avatar/PlayableAvatarRig.js';
import { WearableMounts } from '../avatar/WearableMounts.js';
import { AVATAR_ACTIONS } from '../avatar/AvatarActions.js';
import { createFirstPersonView } from '../avatar/FirstPersonViewmodel.js';
import { PLAYABLE_17_RACE_IDS } from '../physics/GarmentFitResolver.js';
import { PerspectiveRigController } from '../controllers/PerspectiveRigController.js';

// Keep the authored model in third person until a compatible outfit is available.
// The scene entity, picking ID, movement and combat body never change ownership.
export class PlayerPerspective {
  constructor(game,entity,lookup) {
    this.game=game;
    this.entity=entity;
    this.lookup=lookup;
    const u=entity.unit,r=game.renderer3d,cc=r.cameraController;
    const raceId=[u.raceId,u.originId].find(id=>PLAYABLE_17_RACE_IDS.includes(id));
    const channels=game.worldDirector?.packWorldHydrator?.assetRuntime?.materials;
    this.ownsChannels=!channels;
    const avatar=createPlayableAvatar({actorId:u.id,raceId,heightScale:u.heightScale,bodyBuildId:u.bodyBuildId,channels});
    this.avatar=avatar;
    this.mounts=new WearableMounts({avatar});
    this.view=createFirstPersonView(avatar);
    this.original=entity.mesh.children.filter(n=>n!==entity.ringMesh);
    this.hidden=new Map();
    entity.mesh.add(avatar.root);
    avatar.root.visible=false;
    // The ordinary orbit already clamps pitch. Map that full travel onto the
    // eye's up/down range, leaving the underlying orbit and its profile intact.
    const orbit={getState:()=>{
      const u=this.rig?.progress ?? 0;
      const pitch=cc.currentPitch;
      const t=(pitch-cc.minPitch)/Math.max(0.01,cc.maxPitch-cc.minPitch);
      return {yaw:cc.currentYaw,pitch:pitch*(1-u)+(t-0.5)*2.65*u,
        distance:cc.currentDistance,target:cc.currentTarget};
    }};
    this.rig=new PerspectiveRigController({orbit,camera:r.camera,view:this.view,
      sweep:(from,to)=>cc.resolveCameraCollision?.(from,to) ?? null,
      raycast:game.worldPorts?.raycast ?? (()=>null)});
    this.syncOutfit();
  }

  syncOutfit() {
    const svc=this.game.equipmentService;
    const rev=svc?.getRevision() ?? 0;
    if (this.revision===rev) return;
    this.revision=rev;
    const actorId=this.avatar.actorId;
    const ids=Object.values(svc?.getEquippedSlots(actorId) ?? {}).filter(Boolean);
    const items=ids.map(id=>this.lookup?.(id)).filter(Boolean);
    const result=this.mounts.replace(items);
    if (!result.ok) {
      this.game.hud?.showRegionBanner('穿戴外观未更新',result.reasonZh);
      return;
    }
    this.worn=items.length>0;
    this.avatar.root.traverse(n=>{n.userData.entity=this.entity;});
  }

  show(enabled) {
    this.avatar.root.visible=enabled;
    if (enabled) {
      for (const node of this.original) {
        if (!this.hidden.has(node)) this.hidden.set(node,node.visible);
        node.visible=false;
      }
    } else {
      for (const [node,visible] of this.hidden) node.visible=visible;
      this.hidden.clear();
    }
  }

  update(dt,elapsed,timelines,blocked) {
    const r=this.game.renderer3d;
    this.syncOutfit();
    if (blocked || r.cameraController.inDialogue || r.tacticalCombatCamera?.isActiveOrTransitioning?.()) {
      this.releaseCamera();
      this.show(false);
      this.mounts.update(0,0,{visible:false});
      return;
    }
    if (this.rig.first || this.rig.progress>0) r.perspectiveRig=this.rig;
    else this.releaseCamera();
    this.show(Boolean(r.perspectiveRig || this.worn));
    if (!this.avatar.root.visible) {
      this.mounts.update(0,0,{visible:false});
      return;
    }
    const t=timelines?.find(t=>t.actorId===this.entity.id);
    const clip=t?.clip ?? this.entity.animState;
    this.view.sample({clip:Object.hasOwn(AVATAR_ACTIONS,clip)?clip:'idle',elapsedMs:t?.elapsedMs ?? elapsed*1000});
    const distance = r.perspectiveRig ? 0 : r.cameraController.currentDistance;
    this.mounts.update(dt,Number.isFinite(distance) ? Math.max(0,distance) : 0);
    if (this.ownsChannels) this.avatar.channels.update(elapsed,this.game.worldClock?.getHourOfDayFloat?.());
  }

  releaseCamera() {
    const r=this.game.renderer3d;
    if (r.perspectiveRig===this.rig) {
      r.perspectiveRig=null;
      this.rig.suspend();
    }
  }

  dispose() {
    this.releaseCamera();
    this.show(false);
    this.rig.dispose();
    this.avatar.dispose();
  }
}
