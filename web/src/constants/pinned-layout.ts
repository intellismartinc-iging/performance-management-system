/** A box between a pinned page and its scrolling body: it passes the height of the page down. */
export const PINNED_STACK_CLASS = "pinned:flex pinned:min-h-0 pinned:flex-1 pinned:flex-col";

/**
 * The padding leaves room for a focus outline, which a scroll box would cut off. `relative` keeps
 * the hidden labels inside the box: left to the page, they stretch it past the screen.
 */
export const PINNED_BODY_CLASS =
  "relative min-w-0 rounded-pms-control focus-visible:-outline-offset-3 pinned:-mx-1.5 pinned:min-h-0 pinned:flex-1 pinned:overflow-y-auto pinned:px-1.5 pinned:pt-1.5 pinned:pb-6";
