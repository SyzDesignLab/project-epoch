import { createCatalog } from '../core/model/catalog';
import { eraDefinitions } from './eras';
import { itemDefinitions } from './items';
import { recipeDefinitions } from './recipes';

export const gameCatalog = createCatalog(eraDefinitions, itemDefinitions, recipeDefinitions);
