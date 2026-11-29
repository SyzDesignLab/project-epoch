# Batch 010 — Primitive Materials & Inventory/Exploration UX

Scope: user-requested targeted stack dragging/merge and keyboard/click alternative, overflow preservation, nearby resource popup, committed loot notification, 3 new materials and 9 nodes, explicit renewal after all exhausted. No new dependency or schema version. Existing stock and six old IDs preserved.

Acceptance: npm ci, typecheck, lint, test, build. Manual: split stones into 1,5,12, drag 12 onto 1 => 13,5; overflow keeps source; incompatible/cancel/self-drop no data loss; regular tap opens details; repeat with touch and click alternative; refresh and check persistence. On map move within 70px of resource, detail appears, move away or gather and disappears; E/button gathers once, success notice bottom right auto dismisses, failed save has no success notice. All 9 nodes depleted enables renewal, inventory unchanged, reload confirms renewed nodes. Test mobile narrow and desktop; no user data manipulated.

Actual verification: PR #9 CI 46272568391, main CI 46273575509 and Pages 46273575502 succeeded. Program commit f1e8c057 CI 46274527813 succeeded: npm ci, typecheck, lint, 124 tests across 15 files (6 new), build. Verify final documentation-only checks before merging. No real browser or device verification. Existing Vite bundle-size warning and formatting debt remain.

Next: user merges then Batch 011 enemy AI and health. No combat in Batch 010.
