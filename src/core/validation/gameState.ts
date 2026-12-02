import {warehouseStackLimit} from '../inventory/limits';
import { validQuickbar, validQuestPins } from '../hud/preferences';
import { validChapterEnding } from '../endings/rules';
import {validResearch} from '../technology/rules';
import {validQuests} from '../quests/rules';
import {validDialogue} from '../dialogue/rules';
import {validLayout} from '../decoration/layout';
import { npcStock } from '../../data/npcShop';
import {validBackpackTier} from '../model/backpack';
import { validMastery, validMasteryPractice } from '../progression/mastery';
import type { Catalog } from '../model/catalog';
import { isEraId } from '../model/civilization';
import { hasIdPrefix } from '../model/ids';
import { rarities, workmanshipGrades } from '../model/item';
import { validEffects } from './catalog';
import { hasDuplicates, isInteger, isName, isRecord } from './primitives';

export interface ValidationIssue {
  readonly path: string;
  readonly message: string;
}

/** Checks untrusted runtime data; returns issues rather than mutating input. */
export function validateGameState(value: unknown, catalog: Catalog): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const add = (path: string, message: string) => issues.push({ path, message });
  if (!isRecord(value)) return [{ path: '$', message: 'Expected game state object' }];

  const character = value.character;
  if (!isRecord(character)) add('character', 'Expected character object');
  else {
    if (!hasIdPrefix(character.id, 'player')) add('character.id', 'Invalid player ID');
    if (!isName(character.name)) add('character.name', 'Invalid name');
    if (!isInteger(character.level, 1)) add('character.level', 'Invalid level');
    if (!isInteger(character.experience)) add('character.experience', 'Invalid experience');
    if (character.appearance !== undefined && (!isRecord(character.appearance) || !hasIdPrefix(character.appearance.outfitId, 'outfit'))) {
      add('character.appearance', 'Invalid outfit reference');
    }
    if (character.backpackTier !== undefined && !validBackpackTier(character.backpackTier)) add('character.backpackTier','Invalid backpack tier');
    if (character.mastery !== undefined && !validMastery(character.mastery)) add('character.mastery', 'Invalid mastery');
    if (character.masteryPractice !== undefined && !validMasteryPractice(character.masteryPractice)) add('character.masteryPractice', 'Invalid mastery practice');
    const stats = character.stats;
    if (!isRecord(stats)) add('character.stats', 'Expected stats object');
    else {
      if (!isInteger(stats.maxHealth, 1)) add('character.stats.maxHealth', 'Invalid maximum health');
      if (!isInteger(stats.health) || !isInteger(stats.maxHealth, 1) || stats.health > stats.maxHealth) {
        add('character.stats.health', 'Health outside valid range');
      }
      if (!isInteger(stats.attack)) add('character.stats.attack', 'Invalid attack');
      if (!isInteger(stats.defense)) add('character.stats.defense', 'Invalid defense');
    }
  }

  const civilization = value.civilization;
  if (!isRecord(civilization)) add('civilization', 'Expected civilization object');
  else {
    const unlocked = civilization.unlockedEraIds;
    const current = civilization.currentEra;
    if (!isEraId(current) || !catalog.eras.has(current)) add('civilization.currentEra', 'Unknown era');
    if (!Array.isArray(unlocked) || !unlocked.includes('primitive') || hasDuplicates(unlocked) ||
        unlocked.some((id) => !isEraId(id) || !catalog.eras.has(id))) {
      add('civilization.unlockedEraIds', 'Invalid unlocked eras');
    }
    if (!Array.isArray(unlocked) || !unlocked.includes(current)) {
      add('civilization.currentEra', 'Current era must be unlocked');
    }
  }

  if(value.smithingXp!==undefined&&(!isInteger(value.smithingXp)||value.smithingXp>500))add('smithingXp','Invalid smithing experience');
  if(value.npcPurchased!==undefined&&(!isRecord(value.npcPurchased)||Object.entries(value.npcPurchased).some(([id,count])=>{const offer=npcStock.find(x=>x.id===id);return !offer||!isInteger(count)||count>offer.stock;})))add('npcPurchased','Invalid NPC stock history');
  if(value.npcDialogue!==undefined&&!validDialogue(value.npcDialogue))add('npcDialogue','Invalid NPC dialogue progress');
  if(value.quests!==undefined&&!validQuests(value.quests,value.npcDialogue))add('quests','Invalid quest progress');
  if(value.researchedTechIds!==undefined&&!validResearch(value.researchedTechIds,value.civilization,value.knownRecipeIds,value.smithingXp,value.quests))add('researchedTechIds','Invalid technology progress');
  if(value.chapterOneEndingId!==undefined&&!validChapterEnding(value.chapterOneEndingId,value.civilization,value.quests))add('chapterOneEndingId','Invalid chapter ending');
  if(value.quickbarIds!==undefined&&!validQuickbar(value.quickbarIds,catalog))add('quickbarIds','Invalid quickbar preferences');
  if(value.pinnedQuestIds!==undefined&&!validQuestPins(value.pinnedQuestIds,value.quests))add('pinnedQuestIds','Invalid pinned quests');
  if (!isInteger(value.currency)) add('currency', 'Invalid currency');
  if (value.previewSuppliesClaimed !== undefined && value.previewSuppliesClaimed !== true) add('previewSuppliesClaimed', 'Invalid preview supply claim flag');

  const gathered = value.gatheredResourceIds;
  if (gathered !== undefined && (!Array.isArray(gathered) || hasDuplicates(gathered) || gathered.some((id) => !hasIdPrefix(id, 'resource')))) {
    add('gatheredResourceIds', 'Invalid gathered resource IDs');
  }

  const crafted=value.craftedItems;
  if(crafted!==undefined&&(!Array.isArray(crafted)||crafted.some(entry=>!isRecord(entry)||typeof entry.definitionId!=='string'||!catalog.items.has(entry.definitionId)||!rarities.some(q=>q===entry.rarity))||hasDuplicates(crafted.map(entry=>entry.definitionId+':'+entry.rarity))))add('craftedItems','Invalid crafted history');
  const discovered = value.discoveredItems;
  if (discovered !== undefined && (!Array.isArray(discovered) || discovered.some(entry => !isRecord(entry) || typeof entry.definitionId !== 'string' || !catalog.items.has(entry.definitionId) || !rarities.some(q=>q===entry.rarity)) || hasDuplicates(discovered.map(entry=>entry.definitionId+':'+entry.rarity)))) add('discoveredItems','Invalid discovery history');

  const known = value.knownRecipeIds;
  if (!Array.isArray(known) || hasDuplicates(known) ||
      known.some((id) => typeof id !== 'string' || !catalog.recipes.has(id))) {
    add('knownRecipeIds', 'Invalid known recipes');
  }

  if(value.shopStarterClaimed!==undefined&&value.shopStarterClaimed!==true)add('shopStarterClaimed','Invalid starter furniture claim');
  const layout=value.shopLayout;
  const layoutValid=layout===undefined||validLayout(layout,catalog);
  if(!layoutValid)add('shopLayout','Invalid decoration layout');
  if (!Array.isArray(value.inventory)) add('inventory', 'Expected item array');
  else {
    const seen = new Set<string>();
    const entries=value.inventory.map((item:unknown,index:number)=>({item,path:'inventory['+index+']'}));
    if(layoutValid&&Array.isArray(layout))layout.forEach((entry,index)=>entries.push({item:entry.item,path:'shopLayout['+index+'].item'}));
    entries.forEach(({item,path}) => {
      if (!isRecord(item)) { add(path, 'Expected item object'); return; }
      if (typeof item.id !== 'string' || !hasIdPrefix(item.id, 'instance') || seen.has(item.id)) {
        add(path + '.id', 'Invalid or duplicate instance ID');
      } else seen.add(item.id);
      const definition = typeof item.definitionId === 'string' ? catalog.items.get(item.definitionId) : undefined;
      if (!definition) add(path + '.definitionId', 'Unknown item definition');
      if (!isInteger(item.quantity, 1) || (definition && item.quantity > warehouseStackLimit(definition))) {
        add(path + '.quantity', 'Invalid stack quantity');
      }
      if (!rarities.some((rarity) => rarity === item.rarity)) add(path + '.rarity', 'Unknown rarity');
      if (item.customName !== undefined && !isName(item.customName)) add(path + '.customName', 'Invalid custom name');
      if (item.craftedBy !== undefined && !hasIdPrefix(item.craftedBy, 'player')) add(path + '.craftedBy', 'Invalid creator ID');
      if(item.workmanship!==undefined){
        const w=item.workmanship;
        if(!isRecord(w)||!workmanshipGrades.some(g=>g===w.grade)||!definition||!('baseEffects' in definition)||
          ((w.grade==='rough'||w.grade==='imperfect')?(!['attack','durability','defense'].some(k=>k===w.defect)||!definition.baseEffects.some(e=>e.kind===w.defect)):w.defect!==undefined))
          add(path+'.workmanship','Invalid workmanship');
      }
      if (!validEffects(item.effects)) add(path + '.effects', 'Invalid effects');
    });
  }
  return issues;
}
