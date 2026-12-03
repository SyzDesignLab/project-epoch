import Phaser from 'phaser';
import { TEXT_RESOLUTION } from '../config/renderResolution';
import type { EnemyDefinition } from '../../data/enemies';
import { COMBAT } from '../systems/combat';
import { spawnEnemy, type EnemyState } from '../systems/enemyAI';
import {RAPTOR_ART,advanceRaptorVisual,initialRaptorVisual,type RaptorVisual} from '../creatures/raptorArt';

export class EnemyEntity {
  private state: EnemyState;
  private readonly body: Phaser.GameObjects.Container;
  private readonly circle: Phaser.GameObjects.Arc;
  private readonly art?:Phaser.GameObjects.Image;
  private readonly bar: Phaser.GameObjects.Rectangle;
  private readonly windupBar: Phaser.GameObjects.Rectangle;
  private readonly windupBackground: Phaser.GameObjects.Rectangle;
  private readonly caption: Phaser.GameObjects.Text;
  private visual:RaptorVisual;

  constructor(scene: Phaser.Scene, private readonly definition: EnemyDefinition) {
    this.state = spawnEnemy(definition);
    this.visual=initialRaptorVisual([...definition.id].reduce((a,c)=>Math.imul(a,31)+c.charCodeAt(0),17));
    const painted=definition.species==='raptor'&&scene.textures.exists(RAPTOR_ART.key);
    this.circle = scene.add.circle(0, 0, definition.radius, 0xa46168).setStrokeStyle(2, 0xffafb0).setVisible(!painted);
    const face = scene.add.triangle(0, 1, -7, -4, 7, -4, 0, 6, 0xf5d2d2).setVisible(!painted);
    const parts:Phaser.GameObjects.GameObject[]=[this.circle,face];
    if(painted){
      const shadow=scene.add.ellipse(0,RAPTOR_ART.footOffset,definition.radius*1.7,9,0x17291c,.25);
      this.art=scene.add.image(0,RAPTOR_ART.footOffset,RAPTOR_ART.key,this.visual.frame)
        .setOrigin(RAPTOR_ART.anchorX,RAPTOR_ART.anchorY).setDisplaySize(RAPTOR_ART.displayWidth,RAPTOR_ART.displayHeight);
      parts.push(shadow,this.art);
    }
    const barY=painted?-57:-33;
    const background = scene.add.rectangle(-28, barY, 56, 6, 0x483039).setOrigin(0, 0.5);
    this.bar = scene.add.rectangle(-28, barY, 56, 6, 0xe88b92).setOrigin(0, 0.5);
    this.windupBackground = scene.add.rectangle(-28,barY-11,56,5,0x483039).setOrigin(0,0.5).setVisible(false);
    this.windupBar = scene.add.rectangle(-28,barY-11,56,5,0xffbf75).setOrigin(0,0.5).setVisible(false);
    this.caption = scene.add.text(0, 24, definition.name + ' Lv.' + definition.level, { resolution: TEXT_RESOLUTION, fontSize: '15px', color: '#ffd8d8', backgroundColor: '#142522' }).setOrigin(0.5, 0).setVisible(false);
    this.body = scene.add.container(definition.spawn.x, definition.spawn.y, [...parts, background, this.bar, this.windupBackground, this.windupBar, this.caption]).setDepth(4);
  }

  get hasRaptorArt(){return Boolean(this.art);}

  render(next: EnemyState, windupLeft: number,delta=0) {
    this.body.setPosition(next.position.x, next.position.y);
    if(this.art&&next.mode!=='defeated'){
      const respawned=this.state.mode==='defeated'||Math.hypot(next.position.x-this.state.position.x,next.position.y-this.state.position.y)>150;
      if(respawned)this.visual=initialRaptorVisual(0);
      const v=advanceRaptorVisual(this.visual,respawned?{x:0,y:0}:{x:next.position.x-this.state.position.x,y:next.position.y-this.state.position.y},delta,next.mode,next.observeLeft);
      if(v.frame!==this.visual.frame||respawned)this.art.setFrame(v.frame);
      if(v.flip!==this.visual.flip||respawned)this.art.setFlipX(v.flip);
      this.visual=v;
    }
    if (next.mode !== this.state.mode) {
      this.caption.setText(this.definition.name + ' Lv.' + this.definition.level + (next.mode === 'chase' ? ' !' : ''));
    }
    this.windupBackground.setVisible(windupLeft>0);
    this.windupBar.setVisible(windupLeft>0).setScale(Math.max(0,1-windupLeft/COMBAT.windup),1);
    this.circle.setFillStyle(windupLeft>0 ? 0xffbf75 : next.mode === 'chase' ? 0xe47780 : 0xa46168);
    this.bar.setScale(next.health.current / next.health.max, 1);
    this.body.setVisible(next.mode !== 'defeated');
    this.state = next;
    return next.mode;
  }
}
