# Batch 007 — Phaser & Inventory UX

Scope: user-requested inventory modal dialog, manual quantity and ±10, native select inset arrows, advanced ID wording, and Phaser 3.90.0 preview integration. No movement/collision, gathering, combat or final art; no save schema change.

Acceptance: npm ci, typecheck, lint, test, build; manual verify modal opens on item click, scrolls on narrow screens, closes via X/ESC/backdrop, retains focus, quantity buttons clamp to holdings, invalid quantities disabled, split and discard persist, errors visible in dialog. Check both select arrows against supplied reference. Exploration: load scene, click/touch coordinates, resize, navigate out and back, no duplicate canvases or state mutation.

Actual verification: Batch 006 PR CI 46266778451, main CI 46267227079 and Pages 46267227076 succeeded. This batch CI pending; temporary npm install generates the new lockfile; restore npm ci after retrieving. No real browser or device validation. Format check not a required CI gate.

Next: user merges then Batch 008 movement and collision.
