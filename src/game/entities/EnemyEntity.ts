import Phaser from 'phaser';
import {worldFootDepth} from '../systems/worldDepth';
import { TEXT_RESOLUTION } from '../config/renderResolution';
import type { EnemyDefinition } from '../../data/enemies';
import { RAPTOR_STRIKES } from '../systems/raptorCombat';
import {creatureDirection,advanceCreatureVisual,initialCreatureVisual,type CreatureVisualState} from './creatureMotion';
import {RAPTOR_ATLAS,hasRaptorArt,isRaptor,raptorFrame,raptorMirror,raptorPhase} from './raptorAtlas';
import {creatureHudAnchors} from './creaturePresentation';
import {RAPTOR_GAIT,raptorGaitFrame} from './raptorGait';
import {RAPTOR_ALERT_ATLAS,hasRaptorAlert,raptorAlertFrame} from './raptorAlertAtlas';
import {RAPTOR_COMBAT_PACKED_KEY,hasRaptorCombat,raptorCombatPose,combatTextureKey} from './raptorCombatAtlas';
import {TAIL_SWEEP_KEY,directedTailFrame,tailAimMirror} from './raptorTailSweep';
import {RAPTOR_SIZE_STANDARD as SIZE,type RaptorSizeFamily} from './raptorSizeStandard';
import {applyRaptorSprite} from './raptorSpriteRegistration';
import type {WorldPoint} from '../config/dimensions';
import { spawnEnemy, enemyPreparing, type EnemyState } from '../systems/enemyAI';

export class EnemyEntity {
  private state: EnemyState;
  private readonly body: Phaser.GameObjects.Container;
  private readonly circle: Phaser.GameObjects.Arc;
  private readonly bar: Phaser.GameObjects.Rectangle;
  private readonly windupBar: Phaser.GameObjects.Rectangle;
  private readonly windupBackground: Phaser.GameObjects.Rectangle;
  private readonly caption: Phaser.GameObjects.Text;
  private readonly art?:Phaser.GameObjects.Sprite;
  private visual:CreatureVisualState=initialCreatureVisual();
  private mirrored=false;
  private readonly phase:number;
  private readonly enhancedWalk:boolean;
  private readonly alertArt:boolean;
  private readonly combatArt:boolean;
  private readonly combatKey:string;
  private readonly tailSweep:boolean;
  hudAnchors(){return creatureHudAnchors(this.state.position,this.definition.radius,!!this.art,this.mirrored);}

  constructor(scene: Phaser.Scene, private readonly definition: EnemyDefinition) {
    this.state = spawnEnemy(definition);
    this.phase=raptorPhase(definition.id);
    this.alertArt=hasRaptorAlert(scene);
    this.combatArt=hasRaptorCombat(scene);
    this.combatKey=combatTextureKey(scene);
    this.tailSweep=scene.textures.exists(TAIL_SWEEP_KEY)&&scene.textures.get(TAIL_SWEEP_KEY).has('59');
    this.enhancedWalk=scene.textures.exists(RAPTOR_GAIT.key)&&scene.textures.get(RAPTOR_GAIT.key).has(String(RAPTOR_GAIT.frames-1));
    if(isRaptor(definition.id)&&hasRaptorArt(scene))this.art=scene.add.sprite(0,definition.radius*SIZE.footGroundRadiusFactor,RAPTOR_ATLAS.key,0).setOrigin(RAPTOR_ATLAS.leftFootX,RAPTOR_ATLAS.footY).setDisplaySize(RAPTOR_ATLAS.worldSize,RAPTOR_ATLAS.worldSize);
    const barY=this.art?SIZE.healthY:-33,windupY=this.art?SIZE.windupY:-44;
    this.circle = scene.add.circle(0, 0, definition.radius, 0xa46168).setStrokeStyle(2, 0xffafb0);
    const face = scene.add.triangle(0, 1, -7, -4, 7, -4, 0, 6, 0xf5d2d2);
    const background = scene.add.rectangle(-28, barY, 56, 6, 0x483039).setOrigin(0, 0.5);
    this.bar = scene.add.rectangle(-28, barY, 56, 6, 0xe88b92).setOrigin(0, 0.5);
    this.windupBackground = scene.add.rectangle(-28,windupY,56,5,0x483039).setOrigin(0,0.5).setVisible(false);
    this.windupBar = scene.add.rectangle(-28,windupY,56,5,0xffbf75).setOrigin(0,0.5).setVisible(false);
    this.caption = scene.add.text(0, 24, definition.name + ' Lv.' + definition.level, { resolution: TEXT_RESOLUTION, fontSize: '15px', color: '#ffd8d8', backgroundColor: '#142522' }).setOrigin(0.5, 0).setVisible(false);
    this.body = scene.add.container(definition.spawn.x, definition.spawn.y, [this.circle, face,...(this.art?[this.art]:[]), background, this.bar, this.windupBackground, this.windupBar, this.caption]).setDepth(worldFootDepth(definition.spawn.y+definition.radius*.7));
    this.circle.setVisible(!this.art);face.setVisible(!this.art);
  }

  render(next: EnemyState, windupLeft: number,delta=0,target?:WorldPoint) {
    this.body.setPosition(next.position.x, next.position.y).setDepth(worldFootDepth(next.position.y+this.definition.radius*.7));
    if(this.state.mode==='defeated'&&next.mode!=='defeated')this.visual=initialCreatureVisual();
    this.visual=advanceCreatureVisual(this.visual,this.state.mode==='defeated'?next.position:this.state.position,next.position,next.mode,delta,(next.observeLeft??0)>0);
    if(this.art&&next.mode!=='defeated'){
      if(next.mode==='chase'&&next.facing)this.visual={...this.visual,direction:creatureDirection(this.visual.direction,next.facing.x,next.facing.y)};
      else if(target&&next.mode==='chase'&&(enemyPreparing(next)||this.visual.motion==='idle'))this.visual={...this.visual,direction:creatureDirection(this.visual.direction,target.x-next.position.x,target.y-next.position.y)};
      this.mirrored=raptorMirror(this.visual.direction,this.mirrored);
      const moving=this.visual.motion==='walk'||this.visual.motion==='chase';
      const combatPose=this.combatArt?raptorCombatPose(next,windupLeft,this.visual):undefined;
      const alertFrame=!combatPose&&this.alertArt?raptorAlertFrame(next,moving,this.visual.elapsed):undefined;
      const alert=alertFrame!==undefined;
      const enhanced=!combatPose&&!alert&&moving&&this.enhancedWalk;
      const sweeping=combatPose?.motion==='tail'&&this.tailSweep;
      const key=sweeping?TAIL_SWEEP_KEY:combatPose?this.combatKey:alert?RAPTOR_ALERT_ATLAS.key:enhanced?RAPTOR_GAIT.key:RAPTOR_ATLAS.key;
      const aim=next.strike?.tailAim??{x:-(next.facing?.x??-1),y:-(next.facing?.y??0)};
      if(sweeping){
        const entry=next.strike?.entryFacing;
        this.mirrored=windupLeft>RAPTOR_STRIKES.tail.windup-100&&entry&&Math.abs(entry.x)>.01?entry.x>0:tailAimMirror(aim);
      }
      const frame=sweeping?directedTailFrame(aim,windupLeft,next.strike?.recoveryLeft??0):combatPose?.frame??alertFrame??(enhanced?raptorGaitFrame(this.visual.distance,this.visual.motion==='chase'):raptorFrame(this.visual,this.phase));
      const family:RaptorSizeFamily=sweeping?'tail':combatPose?(this.combatKey===RAPTOR_COMBAT_PACKED_KEY?'combat-packed':'combat-square'):alert?'alert':'basic';
      applyRaptorSprite(this.art,key,frame,family,this.mirrored);
      if((next.hurtLeft??0)>300&&combatPose?.motion!=='hurt')this.art.setTint(0xffb9b9);else this.art.clearTint();

    }
    if (next.mode !== this.state.mode) {

      this.caption.setText(this.definition.name + ' Lv.' + this.definition.level + (next.mode === 'chase' ? ' !' : ''));
    }
    this.windupBackground.setVisible(windupLeft>0);
    this.windupBar.setFillStyle(next.strike?.kind==='tail'?0xd2a5f6:0xffbf75);
    this.windupBar.setVisible(windupLeft>0).setScale(Math.max(0,1-windupLeft/RAPTOR_STRIKES[next.strike?.kind??'bite'].windup),1);
    this.circle.setFillStyle(windupLeft>0 ? 0xffbf75 : next.mode === 'chase' ? 0xe47780 : 0xa46168);
    this.bar.setScale(next.health.current / next.health.max, 1);
    this.body.setVisible(next.mode !== 'defeated');
    this.state = next;
    return next.mode;
  }
}
