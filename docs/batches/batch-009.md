# Batch 009 — Gathering & Virtual Joystick

Scope: replace faulty visible directional control with circular eight-direction joystick (22% dead zone, pointer capture, release/blur reset), preserve keyboard, prominent return links at top/bottom, six distinct resource nodes and nearby interaction via E/button, atomic item grant/depletion through existing save hook. No new dependency or schema version.

Acceptance: npm ci, typecheck, lint, test, build. Manual: 320/390px and desktop, joystick drag in eight directions, release/cancel/blur, keyboard, return link and re-entry, green circle collision, approach each resource, E/button, inspect inventory, reload and check depleted state, two-tab stale write rejected. Check that there is no stuck movement after tapping gather. No actual user save is modified for testing.

Actual verification: previous PR CI 46270766233, main CI 46271436269 and Pages 46271436307 passed. Program commit d06d0751 CI 46272369019 succeeded: npm ci, typecheck, lint, test (118 across 13 files, 17 new), build. Verify final documentation-only PR checks before merging. Actual browser/device verification remains outstanding; prior Vite size warning and format debt remain. Finite one-time nodes, no respawn, combat or art.

Next: merge by user before Batch 010 primitive content and materials.
