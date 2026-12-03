import Phaser from 'phaser';
import { TEXT_RESOLUTION } from '../config/renderResolution';
import { assetVariant, stoneSprites } from '../../data/assets';
import { sceneImage } from './SceneArt';
import type { ResourceNode } from '../../data/resourceNodes';

const colors = { wood: 0xc49a61, stone: 0xa7b8d1, fiber: 0x9bd584, flint: 0xbb9ae6, clay: 0xcf967c, berries: 0xe78cbe, fern: 0x83cf70 };

export class ResourceEntity {
  private readonly marker: Phaser.GameObjects.Container;
  private readonly ring: Phaser.GameObjects.Arc;
  private readonly label: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, readonly node: ResourceNode, seed=0) {
    const color = colors[node.kind];
    this.ring = scene.add.circle(0, 0, 20, 0x182a26).setStrokeStyle(2, color);
    const symbol = scene.add.graphics();
    symbol.fillStyle(color);
    if (node.kind === 'wood') {
      symbol.fillRect(-5, -11, 10, 22);
      symbol.fillCircle(0, -10, 7);
    } else if (node.kind === 'stone' || node.kind === 'flint') {
      symbol.fillPoints([{ x: -11, y: 8 }, { x: -8, y: -7 }, { x: 5, y: -11 }, { x: 12, y: 4 }, { x: 7, y: 10 }], true);
    } else if (node.kind === 'clay') {
      symbol.fillEllipse(0, 4, 24, 13);
      symbol.fillEllipse(0, -4, 17, 13);
    } else if (node.kind === 'berries') {
      symbol.fillCircle(-6, -3, 6); symbol.fillCircle(6, -3, 6); symbol.fillCircle(0, 7, 6);
    } else if (node.kind === 'fern') {
      symbol.lineStyle(3,color,1);
      symbol.beginPath();
      symbol.moveTo(-7,11);symbol.lineTo(-7,-4);symbol.arc(-2,-4,5,Math.PI,Math.PI*2,false);symbol.strokePath();
      symbol.beginPath();symbol.moveTo(5,11);symbol.lineTo(5,0);symbol.arc(9,0,4,Math.PI,Math.PI*2,false);symbol.strokePath();
      symbol.fillCircle(-2,-4,2);
    } else {
      symbol.fillEllipse(-6, -3, 9, 18);
      symbol.fillEllipse(6, -5, 9, 20);
      symbol.fillRect(-1, -5, 2, 17);
    }
    const art = node.kind === 'stone' ? sceneImage(scene,assetVariant(stoneSprites,seed,node.id),0,12,42,52) : undefined;
    if (art) { symbol.setVisible(false); this.ring.setFillStyle(0x182a26,0.18); }
    this.label = scene.add.text(node.x,node.y+26,node.label,{resolution:TEXT_RESOLUTION,fontFamily:'sans-serif',fontSize:'15px',color:'#f5efff',stroke:'#142522',strokeThickness:2,padding:{x:4,y:4},align:'center'}).setOrigin(.5,0).setDepth(7.5);
    this.marker = scene.add.container(node.x, node.y, [this.ring, symbol, ...(art ? [art] : [])]).setDepth(2);
  }

  refresh(depleted: boolean, near: boolean) {
    this.marker.setAlpha(depleted ? 0.24 : 1);
    this.label.setAlpha(depleted ? 0.24 : 1);
    this.ring.setStrokeStyle(near && !depleted ? 4 : 2, near && !depleted ? 0xffffff : colors[this.node.kind]);
    this.label.setText(depleted ? this.node.label + ' · 已採集' : this.node.label);
  }
}
