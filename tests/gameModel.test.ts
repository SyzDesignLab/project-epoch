import { describe, expect, it } from 'vitest';
import { createCatalog } from '../src/core/model/catalog';
import { createInitialGameState } from '../src/core/model/gameState';
import type { ItemInstance } from '../src/core/model/item';
import { validateCatalog } from '../src/core/validation/catalog';
import { validateGameState } from '../src/core/validation/gameState';
import { gameCatalog } from '../src/data/catalog';
import { eraDefinitions } from '../src/data/eras';
import { itemDefinitions } from '../src/data/items';
import { recipeDefinitions } from '../src/data/recipes';

const initial = () => createInitialGameState('player.test', '旅人');
const stone: ItemInstance = { id: 'instance.stone_1', definitionId: 'item.stone', quantity: 2, rarity: 'common', effects: [] };
const paths = (value: unknown) => validateGameState(value, gameCatalog).map((issue) => issue.path);

describe('game catalog', () => {
  it('validates seed definitions and all cross references', () => {
    expect(validateCatalog(gameCatalog)).toEqual([]);
    expect(gameCatalog.eras.size).toBe(6);
    expect(gameCatalog.recipes.size).toBe(6);
  });
  it('rejects duplicate definition IDs', () => {
    expect(() => createCatalog(eraDefinitions, [...itemDefinitions, ...itemDefinitions], recipeDefinitions)).toThrow('Duplicate definition');
  });
  it('rejects missing era definitions', () => {
    expect(() => createCatalog([], itemDefinitions, recipeDefinitions)).toThrow('Missing era');
  });
  it('detects missing materials and blueprint references', () => {
    const catalog = createCatalog(eraDefinitions, itemDefinitions.filter((item) => item.id !== 'item.stone' && item.id !== 'item.blueprint_blade'), recipeDefinitions);
    expect(validateCatalog(catalog)).toContain('Invalid ingredients: recipe.stone_blade');
    expect(validateCatalog(catalog)).toContain('Invalid recipe: recipe.stone_blade');
  });
});

describe('game state validation', () => {
  it('creates separate valid primitive starting states', () => {
    const state = initial();
    expect(paths(state)).toEqual([]);
    expect(state.civilization.currentEra).toBe('primitive');
    expect(state.inventory).not.toBe(initial().inventory);
  });
  it('supports multiple distinct instances of the same definition', () => {
    expect(paths({ ...initial(), inventory: [stone, { ...stone, id: 'instance.stone_2' }] })).toEqual([]);
  });
  it('rejects duplicate instance IDs', () => {
    expect(paths({ ...initial(), inventory: [stone, stone] })).toContain('inventory[1].id');
  });
  it.each([0, -1, 1.5, 99_990_001, Infinity])('rejects invalid stack quantity %s', (quantity) => {
    expect(paths({ ...initial(), inventory: [{ ...stone, quantity }] })).toContain('inventory[0].quantity');
  });
  it('rejects equipment stacking', () => {
    expect(paths({ ...initial(), inventory: [{ ...stone, definitionId: 'item.stone_blade' }] })).toContain('inventory[0].quantity');
  });
  it('rejects unknown definitions, rarities, creator IDs and duplicate effects', () => {
    const issues = paths({ ...initial(), inventory: [{ ...stone, definitionId: 'item.unknown', rarity: 'unknown', craftedBy: 'wrong', effects: [{ kind: 'burn', value: 1 }, { kind: 'burn', value: 2 }] }] });
    expect(issues).toEqual(expect.arrayContaining(['inventory[0].definitionId', 'inventory[0].rarity', 'inventory[0].craftedBy', 'inventory[0].effects']));
  });
  it('accepts a custom crafted item and creator attribution', () => {
    expect(paths({ ...initial(), inventory: [{ ...stone, definitionId: 'item.stone_blade', quantity: 1, rarity: 'rare', customName: '狐火', craftedBy: 'player.other', effects: [{ kind: 'burn', value: 2 }] }] })).toEqual([]);
  });
  it('rejects invalid names, currency and health', () => {
    const state = initial();
    expect(paths({ ...state, currency: -1, character: { ...state.character, name: ' ', stats: { ...state.character.stats, health: 101 } } })).toEqual(expect.arrayContaining(['currency', 'character.name', 'character.stats.health']));
  });
  it('checks unlocked era membership without enforcing a linear tech tree', () => {
    expect(paths({ ...initial(), civilization: { currentEra: 'cyber', unlockedEraIds: ['primitive', 'cyber'] } })).toEqual([]);
    expect(paths({ ...initial(), civilization: { currentEra: 'cyber', unlockedEraIds: ['primitive'] } })).toContain('civilization.currentEra');
  });
  it('rejects unknown and duplicate learned recipes', () => {
    expect(paths({ ...initial(), knownRecipeIds: ['recipe.unknown'] })).toContain('knownRecipeIds');
    expect(paths({ ...initial(), knownRecipeIds: ['recipe.stone_blade', 'recipe.stone_blade'] })).toContain('knownRecipeIds');
  });
  it('handles malformed unknown inputs without throwing', () => {
    expect(paths(null)).toEqual(['$']);
    expect(paths({ character: null, civilization: {}, inventory: [null] })).toContain('inventory[0]');
  });
});
