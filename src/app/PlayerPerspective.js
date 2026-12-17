import { createPlayableAvatar } from '../avatar/PlayableAvatarRig.js';
import { WearableMounts } from '../avatar/WearableMounts.js';
import { AVATAR_ACTIONS } from '../avatar/AvatarActions.js';
import { createFirstPersonView } from '../avatar/FirstPersonViewmodel.js';
import { createExpressionBinding } from '../avatar/ExpressionBinding.js';
import { PLAYABLE_17_RACE_IDS } from '../physics/GarmentFitResolver.js';
import { PerspectiveRigController } from '../controllers/PerspectiveRigController.js';

const VALID_EXPRESSION_SLOTS = new Set(['brow', 'eyelid', 'mouth']);
const HURT_HOLD_SEC = 0.65;
const LOW_HP_INJURED_RATIO = 0.5;
const TALK_CLIPS = new Set(['talk', 'talking', 'speak', 'speaking', 'call']);
const HURT_CLIPS = new Set(['dead', 'death', 'hit_flinch', 'stagger', 'flinch']);
const ANGRY_CLIPS = new Set([
  'attack', 'roar', 'slash_l', 'slash_r', 'sweep', 'slam', 'jab', 'lunge', 'leap', 'push', 'stomp',
]);
const FOCUSED_CLIPS = new Set([
  'cast', 'special', 'spellcast', 'guard', 'parry', 'defense', 'block',
  'prowl', 'crouch', 'dodge', 'backstep', 'raise_arms', 'raiseArms', 'swim', 'climb',
]);

function isAvatarExpressionsEnabled(game) {
  const wp = game && typeof game === 'object' ? game.worldPorts : null;
  if (!wp || typeof wp !== 'object') return false;
  const desc = Object.getOwnPropertyDescriptor(wp, 'avatarExpressions');
  if (!desc || 'get' in desc || 'set' in desc) return false;
  return desc.value === true;
}

function hasNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function resolveEquippedSlotMask(items) {
  let mask = null;
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    const raw =
      item?.garmentMeta?.hybridRenderHints?.expressionSlotMask ??
      item?.hybridRenderHints?.expressionSlotMask;
    if (!Array.isArray(raw)) continue;
    const next = [];
    let valid = true;
    for (let j = 0; j < raw.length; j += 1) {
      if (typeof raw[j] !== 'string') { valid = false; break; }
      const slot = raw[j].trim().toLowerCase();
      if (!VALID_EXPRESSION_SLOTS.has(slot)) { valid = false; break; }
      if (!next.includes(slot)) next.push(slot);
    }
    if (!valid) continue;
    mask = mask === null ? next : mask.filter((slot) => next.includes(slot));
  }
  return mask;
}

function deterministicSeed(actorId) {
  const text = typeof actorId === 'string' ? actorId : 'player';
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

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
    this._disposed=false;
    this.expressionBinding=null;
    this.expressionDisabledReason=null;
    this._expressionSlotMask=null;
    this._expressionPrepareRequested=false;
    this._lastExprState=null;
    this._lastExprIntensity=null;
    this._lastHp=Number.isFinite(u?.hp)?u.hp:null;
    this._hurtHoldSec=0;
    this._unitRef=null;
    this._unitId=undefined;
    this._unitRaceId=undefined;
    this._unitSubraceId=undefined;
    this._exprFrameOpts={
      visible:false,
      firstPerson:false,
      occluded:false,
      cameraDistanceM:0,
      preserveOriginalEyes:true,
      slotMask:null,
    };
    this._onAvatarDispose=()=>{
      this._disposed=true;
      this._disposeExpressionBinding('avatar_disposed');
    };
    avatar.root.addEventListener('avatar-dispose',this._onAvatarDispose);
    this._ensureExpressionBinding();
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
    this._expressionSlotMask=resolveEquippedSlotMask(items);
    this._exprFrameOpts.slotMask=this._expressionSlotMask;
    this.avatar.root.traverse(n=>{n.userData.entity=this.entity;});
  }

  _disposeExpressionBinding(reason = null) {
    if (this.expressionBinding) {
      this.expressionBinding.dispose();
      this.expressionBinding=null;
    }
    this.expressionDisabledReason=reason;
    this._expressionPrepareRequested=false;
    this._lastExprState=null;
    this._lastExprIntensity=null;
  }

  _ensureExpressionBinding() {
    if (this._disposed) return null;
    if (!isAvatarExpressionsEnabled(this.game)) {
      if (this.expressionBinding) this._disposeExpressionBinding('flag_disabled');
      else this.expressionDisabledReason='flag_disabled';
      return null;
    }
    const u=this.entity?.unit;
    const rawRaceId=u?.raceId;
    const rawSubraceId=u?.subraceId;
    const identityChanged=
      u!==this._unitRef ||
      u?.id!==this._unitId ||
      rawRaceId!==this._unitRaceId ||
      rawSubraceId!==this._unitSubraceId;
    if (identityChanged) {
      this._disposeExpressionBinding(null);
      this._unitRef=u ?? null;
      this._unitId=u?.id;
      this._unitRaceId=rawRaceId;
      this._unitSubraceId=rawSubraceId;
      this._lastHp=Number.isFinite(u?.hp)?u.hp:null;
      this._hurtHoldSec=0;
    } else if (this.expressionBinding?.getState().disposed) {
      this.expressionBinding=null;
      this._expressionPrepareRequested=false;
      this._lastExprState=null;
      this._lastExprIntensity=null;
    }
    // Pass raw u.raceId / u.subraceId strictly; never let undefined fall back to
    // `human` via `avatar.bodyProfile.raceId`.
    if (!hasNonEmptyString(rawRaceId) && !hasNonEmptyString(rawSubraceId)) {
      this.expressionDisabledReason='missing_race_id';
      return null;
    }
    if (!this.expressionBinding && this.avatar?.bones?.head) {
      const rawLoader=this.game?.worldDirector?.packWorldHydrator?.loader;
      const packLoader=
        rawLoader && typeof rawLoader==='object' && typeof rawLoader.loadPack==='function'
          ? rawLoader
          : undefined;
      this.expressionBinding=createExpressionBinding({
        avatar:this.avatar,
        head:this.avatar.bones.head,
        raceId:rawRaceId,
        subraceId:rawSubraceId,
        packLoader,
        autoPrepare:false,
        visible:false,
        firstPerson:false,
        occluded:false,
        preserveOriginalEyes:true,
        slotMask:this._expressionSlotMask,
        initialExpression:'neutral',
        seed:deterministicSeed(u?.id ?? this.avatar.actorId),
      });
      this.expressionDisabledReason=null;
      this._expressionPrepareRequested=false;
    }
    return this.expressionBinding;
  }

  _trackDamage(safeDt) {
    if (this._hurtHoldSec>0) {
      this._hurtHoldSec=Math.max(0,this._hurtHoldSec-safeDt);
    }
    const hp=this.entity?.unit?.hp;
    if (typeof hp==='number' && Number.isFinite(hp)) {
      if (this._lastHp!==null && hp<this._lastHp) {
        this._hurtHoldSec=HURT_HOLD_SEC;
      }
      this._lastHp=hp;
    } else {
      this._lastHp=null;
    }
  }

  _resolveExpression(resolvedClip, rawClip) {
    const u=this.entity?.unit;
    const rawKey=typeof rawClip==='string'?rawClip.trim().toLowerCase():'';
    const hp=typeof u?.hp==='number' && Number.isFinite(u.hp)?u.hp:null;
    const maxHp=typeof u?.maxHp==='number' && Number.isFinite(u.maxHp) && u.maxHp>0?u.maxHp:null;
    const hpRatio=hp!==null && maxHp!==null?hp/maxHp:null;

    if ((hp!==null && hp<=0) || HURT_CLIPS.has(rawKey) || HURT_CLIPS.has(resolvedClip) || this._hurtHoldSec>0) {
      return ['injured',1.0];
    }
    if (
      TALK_CLIPS.has(rawKey) ||
      TALK_CLIPS.has(resolvedClip) ||
      this.entity?.isSpeaking===true ||
      this.entity?.isTalking===true ||
      u?.isSpeaking===true ||
      u?.isTalking===true ||
      this.game?.interactiveDialogueUi?._isOpen===true ||
      this.game?.hud?.state?.mode==='dialogue'
    ) {
      return ['talking',1.0];
    }
    if (ANGRY_CLIPS.has(rawKey) || ANGRY_CLIPS.has(resolvedClip) || resolvedClip.startsWith('attack_')) {
      return ['angry',0.9];
    }
    if (hpRatio!==null && hpRatio<=LOW_HP_INJURED_RATIO) {
      return ['injured',Math.min(1.0,0.55+(LOW_HP_INJURED_RATIO-hpRatio))];
    }
    if (FOCUSED_CLIPS.has(rawKey) || FOCUSED_CLIPS.has(resolvedClip)) {
      return ['focused',0.8];
    }
    if (resolvedClip==='run' || rawKey==='run') {
      return ['focused',0.55];
    }
    if (resolvedClip==='sleep' || rawKey==='sleep') {
      return ['tired',1.0];
    }
    return ['neutral',1.0];
  }

  _syncExpression(safeDt, resolvedClip, rawClip, distanceM, visible, firstPerson) {
    const binding=this._ensureExpressionBinding();
    if (!binding) return;
    const occluded=Boolean(this.mounts.mask?.partitionVisibility?.HEAD===false);
    const shouldShow=Boolean(visible && !firstPerson && !occluded);
    const opts=this._exprFrameOpts;
    opts.visible=Boolean(visible);
    opts.firstPerson=Boolean(firstPerson);
    opts.occluded=occluded;
    opts.cameraDistanceM=distanceM;
    opts.preserveOriginalEyes=true;
    opts.slotMask=this._expressionSlotMask;

    if (!shouldShow) {
      binding.update(0,opts);
      return;
    }

    const [state,intensity]=this._resolveExpression(resolvedClip,rawClip);
    if (state!==this._lastExprState || Math.abs(intensity-(this._lastExprIntensity ?? -1))>1e-4) {
      const res=binding.setExpression(state,intensity);
      if (res.ok) {
        this._lastExprState=res.expression;
        this._lastExprIntensity=res.intensity;
      }
    }

    if (!this._expressionPrepareRequested && binding.getState().status==='idle') {
      this._expressionPrepareRequested=true;
      binding.prepare().catch(()=>{});
    }
    binding.update(safeDt,opts);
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
      if (this.expressionBinding && !this.expressionBinding.getState().disposed) {
        this._exprFrameOpts.visible=false;
        this.expressionBinding.update(0,this._exprFrameOpts);
      }
    }
  }

  update(dt,elapsed,timelines,blocked) {
    if (this._disposed) return;
    const safeDt=typeof dt==='number' && Number.isFinite(dt) && dt>0?Math.min(dt,0.1):0;
    const r=this.game.renderer3d;
    this.syncOutfit();
    this._ensureExpressionBinding();
    this._trackDamage(safeDt);
    if (blocked || r.cameraController.inDialogue || r.tacticalCombatCamera?.isActiveOrTransitioning?.()) {
      this.releaseCamera();
      this.show(false);
      this.mounts.update(0,0,{visible:false});
      this._syncExpression(0,'idle','idle',0,false,false);
      return;
    }
    if (this.rig.first || this.rig.progress>0) r.perspectiveRig=this.rig;
    else this.releaseCamera();
    this.show(Boolean(r.perspectiveRig || this.worn));
    const inFirstPerson=Boolean(
      this.rig.first || this.rig.showHands || this.rig.progress>0 || r.perspectiveRig===this.rig
    );
    if (!this.avatar.root.visible) {
      this.mounts.update(0,0,{visible:false});
      this._syncExpression(0,'idle','idle',0,false,inFirstPerson);
      return;
    }
    const t=timelines?.find(t=>t.actorId===this.entity.id);
    const clip=t?.clip ?? this.entity.animState;
    const resolvedClip=Object.hasOwn(AVATAR_ACTIONS,clip)?clip:'idle';
    this.view.sample({clip:resolvedClip,elapsedMs:t?.elapsedMs ?? elapsed*1000});
    const distance = r.perspectiveRig ? 0 : r.cameraController.currentDistance;
    const safeDistance=Number.isFinite(distance) ? Math.max(0,distance) : 0;
    this.mounts.update(dt,safeDistance);
    this._syncExpression(safeDt,resolvedClip,clip,safeDistance,true,inFirstPerson);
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
    if (this._disposed) return;
    this._disposed=true;
    this.avatar.root.removeEventListener('avatar-dispose',this._onAvatarDispose);
    this.releaseCamera();
    this.show(false);
    this._disposeExpressionBinding('disposed');
    this.rig.dispose();
    this.avatar.dispose();
  }
}
