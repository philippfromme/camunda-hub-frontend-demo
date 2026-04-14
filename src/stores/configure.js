// ============================================================================
// MobX Configuration — applied once at app startup.
//
// Key fix from the assessment: enforceActions: 'always'
// Without this, any code can mutate observable state from anywhere,
// making state changes untraceable.
// ============================================================================

import { configure } from 'mobx';

configure({
  // All state modifications must happen inside actions.
  // This is MobX's own guardrail — the hub codebase never turned it on.
  enforceActions: 'always',

  // Computed values can only be read inside reactions (observer, autorun, etc.)
  computedRequiresReaction: true,
});
