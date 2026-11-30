# NPC trade — Batch022
data/npcShop.ts explicit stock and base sell values. Buy ordinary material only, eligible era, max min(99, remaining, floor(currency/price)). Stock counts optional npcPurchased per save, validate known offers and integer 0..initial stock. No replenishment or sales into stock. If future balance reduces stock, migrate old history. Sell exact instance, quantity1–99, tradeable and explicit base value, no blueprint. Sell floor(base*rarityFactor*gradeFactor+min(base,sum positive effect values)), min1; rarity multipliers 1/1.25/1.6/2.2/3/4, workmanship .6/.8/1/1.2; absent grade1. No name premium, NPC cash limit or taxes. Safe integer currency, validation before pure state transitions; existing CAS commits inventory, balance, stock, codex. Local data not trusted server-side. ShopPage React separates rules; no actual NPC dialogue, player shop, marketplace, high-tier blueprint purchase or real money. Temporary prices.
Craft notices reuse existing exploration component and timers; committed result only, grade over rarity CSS, actual name/count, failure no success. Existing exploration behavior unchanged. Browser/device acceptance pending.

## Batch 023

Three decoration offers added, finite stock; bag-only sale, placed furniture must first be retrieved. See SHOP_DECORATION.md.
