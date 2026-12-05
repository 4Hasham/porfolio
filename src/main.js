import './styles/tokens.css';
import './styles/components.css';
import './style.css';
import { renderContent } from './ui/render.js';
import { initScrollReveal } from './ui/reveal.js';
import { initSmoothScroll } from './ui/smoothScroll.js';
import { initNavigation, initThemeToggle, initShowcase, initGallery, initFocusLists } from './ui/interactions.js';

// Content first: the page reads fine even if WebGL never starts.
document.documentElement.classList.add('js');
renderContent();
initNavigation();
initThemeToggle();
initShowcase();
initGallery();
initFocusLists();
initSmoothScroll();
initScrollReveal();

// The one Three.js scene, in the hero. Loaded after the page so text paints first.
import('./scene/topoMap.js').then(({ initTopoMap }) => initTopoMap(document.getElementById('topo-canvas'), document.getElementById('topo-marks')));
