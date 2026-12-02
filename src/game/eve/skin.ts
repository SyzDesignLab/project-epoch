/** All visual parameters live here; game rules do not depend on the skin. */
export const EVE_LAYERS=['body','armor','seams','panel','eye','glow','ringBack','ringFront','ringEnergy','shadow','trail','particles','hologram'] as const;
export type EveLayer=typeof EVE_LAYERS[number];
export type EveLayers=Record<EveLayer,boolean>;
export const allEveLayers=():EveLayers=>Object.fromEntries(EVE_LAYERS.map(k=>[k,true])) as EveLayers;
export const EVE_WHITE={
 id:'eve.white.00',
 resolution:256,
 // At 42 world units across the canvas, the 116px shell is about 19px:
 // 56% of the current 34-world-unit placeholder player diameter.
 worldSize:42,
 groundAnchor:213/256,
 palette:{outline:'#39434c',deep:'#64666c',shadow:'#a8a5ae',middle:'#d0c9c2',ivory:'#eee7db',light:'#fff8e8',panel:'#101e29',panelEdge:'#51616b',core:'#8cf8ff',alert:'#ffe451',attack:'#ff398d'},
} as const;
