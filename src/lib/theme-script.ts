/**
 * Runs synchronously in <head> before first paint:
 *  - applies a saved light theme (dark is default)
 *  - applies Calm mode (animated backgrounds off) when saved, or when the
 *    browser asks for less (reduced motion / Save-Data)
 *  - skips the intro overlay on phones (content first), if already seen this
 *    session, or with reduced motion
 */
export const preloadScript = `(function(){try{var d=document.documentElement;if(localStorage.getItem('theme-v2')==='light')d.dataset.theme='light';var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;var sd=navigator.connection&&navigator.connection.saveData;if(localStorage.getItem('calm')==='1'||rm||sd)d.dataset.calm='on';if(rm||innerWidth<768||sessionStorage.getItem('intro-seen'))d.dataset.intro='off';}catch(e){}})();`;
