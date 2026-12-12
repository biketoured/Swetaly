// Swedish labels for unnamed story roles (bambina → Flickan). Not in the world files, because a role word
// there would count as a name token in every story (long memory, "Page builder", 2026-12-06).
// The ONE list, used by scripts/build-pages.mjs (review pages). A new unnamed speaker in a story: add it here.
export const ROLE_LABELS = {
  bambina: 'Flickan', papa: 'Pappan', mamma: 'Mamman', nonna: 'Nonnan', nonno: 'Nonno',
  escursionista: 'Vandraren', tutti: 'Alla', vecchio: 'Gubben', barista: 'Baristan', cassiera: 'Kassörskan',
};
