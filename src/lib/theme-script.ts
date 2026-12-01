/**
 * Runs synchronously in <head> before first paint:
 *  - applies a saved light theme (dark is default)
 *  - skips the intro overlay if already seen this session or reduced motion is on
 */
export const preloadScript = `(function(){try{var d=document.documentElement;if(localStorage.getItem('theme')==='light')d.dataset.theme='light';if(matchMedia('(prefers-reduced-motion: reduce)').matches||sessionStorage.getItem('intro-seen'))d.dataset.intro='off';}catch(e){}})();`;
