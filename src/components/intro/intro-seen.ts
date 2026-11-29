/** localStorage key set once a visitor has watched (or skipped) the intro. */
export const INTRO_SEEN_KEY = "intro-seen";

/** `?intro` in the URL replays the intro for a visitor who has already seen it. */
export const isIntroForced = () =>
  new URLSearchParams(window.location.search).has("intro");

// Runs before first paint, so a returning visitor never sees the intro flash in.
export const INTRO_SCRIPT = `(function(){try{if(localStorage.getItem('${INTRO_SEEN_KEY}')&&!new URLSearchParams(location.search).has('intro'))document.documentElement.dataset.intro='seen'}catch(e){}})()`;
