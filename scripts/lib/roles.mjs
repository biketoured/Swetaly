// Swedish labels for unnamed story roles (bambina → Flickan). Not in the world files, because a role word
// there would count as a name token in every story (long memory, "Page builder", 2026-12-06).
// Used by scripts/build-learner.mjs. TODO: scripts/build-pages.mjs still has its own copy (line ~151);
// switch it to this module when no other session is editing it, so the two lists can't drift apart.
export const ROLE_LABELS = {
  bambina: 'Flickan', papa: 'Pappan', mamma: 'Mamman', nonna: 'Nonnan', nonno: 'Nonno',
  escursionista: 'Vandraren', tutti: 'Alla', vecchio: 'Gubben',
};
