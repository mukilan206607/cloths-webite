/* ═══════════════════════════════════════════════════════════════
   Sikaram — gallery.js (Dynamic Gallery Renderer)
   ═══════════════════════════════════════════════════════════════ */

/* ════════════════════════════════════════
   CUSTOM CURSOR & HOVER TARGETS
   ════════════════════════════════════════ */
const cursor     = document.getElementById('cursor');
const cursorRing = document.getElementById('cursorRing');
let mx = -100, my = -100, rx = -100, ry = -100;

document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

(function animCursor() {
  cursor.style.left = mx - 4 + 'px';
  cursor.style.top  = my - 4 + 'px';
  rx += (mx - rx - 17) * 0.12;
  ry += (my - ry - 17) * 0.12;
  cursorRing.style.left = rx + 'px';
  cursorRing.style.top  = ry + 'px';
  requestAnimationFrame(animCursor);
})();

function setupHoverTargets() {
  document.querySelectorAll('a, button, .product-card, .collection-card').forEach(el => {
    el.addEventListener('mouseenter', () => cursorRing.classList.add('hov'));
    el.addEventListener('mouseleave', () => cursorRing.classList.remove('hov'));
  });
}

/* ════════════════════════════════════════
   STICKY HEADER & MOBILE NAV
   ════════════════════════════════════════ */
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 50);
});

function toggleMobileNav() {
  document.getElementById('mobileNav').classList.toggle('open');
}
function closeMobileNav() {
  document.getElementById('mobileNav').classList.remove('open');
}
window.toggleMobileNav = toggleMobileNav;
window.closeMobileNav  = closeMobileNav;

/* ════════════════════════════════════════
   ROUTING & RENDER ENGINE
   ════════════════════════════════════════ */

// Helper to extract query parameters
function getQueryParam(name) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(name);
}

// Clean and capitalize strings
function formatTitle(str) {
  if (!str) return '';
  let cleaned = str.trim().replace(/_+$/, '');
  return cleaned.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
}


// Main initialization
(function initGallery() {
  const catParam = getQueryParam('cat');
  const collParam = getQueryParam('coll');
  
  const titleEl = document.getElementById('galleryTitle');
  const subtitleEl = document.getElementById('gallerySubtitle');
  const gridEl = document.getElementById('grid');
  const noneEl = document.getElementById('none');
  const backLinkEl = document.getElementById('backLink');

  // Verify registry exists
  if (typeof IMAGES_REGISTRY === 'undefined') {
    noneEl.textContent = "Images registry failed to load.";
    noneEl.style.display = 'block';
    return;
  }

  // Case 1: Collection Page (Both Category and Collection specified)
  if (catParam && collParam) {
    const category = catParam.toUpperCase().trim();
    const collection = collParam.toUpperCase().trim();
    
    // Find matching category in registry (using normalized keys)
    let registryCatKey = Object.keys(IMAGES_REGISTRY).find(k => k.toUpperCase().trim() === category);
    let images = [];
    let actualCollName = collParam;

    if (registryCatKey) {
      // Find matching collection key (e.g. "TRACK PANTS_" matches "TRACK PANTS")
      let registryCollKey = Object.keys(IMAGES_REGISTRY[registryCatKey]).find(
        k => k.toUpperCase().trim().replace(/_+$/, '') === collection.replace(/_+$/, '')
      );
      if (registryCollKey) {
        images = IMAGES_REGISTRY[registryCatKey][registryCollKey];
        actualCollName = registryCollKey;
      }
    }

    // Set page headers
    titleEl.textContent = formatTitle(actualCollName);
    subtitleEl.textContent = formatTitle(registryCatKey || catParam) + " Collection";
    
    // Set back link to category view
    backLinkEl.href = `gallery.html?cat=${encodeURIComponent(catParam)}`;

    // Render image cards
    if (images && images.length > 0) {
      gridEl.innerHTML = '';
      images.forEach((path, idx) => {
        const prodName = formatTitle(actualCollName);
        
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
          <div class="product-img-wrap">
            <img src="${encodeURI(path)}" alt="${prodName}">
          </div>
          <div class="product-body">
            <h3 class="product-name">${prodName}</h3>
          </div>
        `;
        gridEl.appendChild(card);
      });
      noneEl.style.display = 'none';
      gridEl.style.display = 'grid';
    } else {
      gridEl.style.display = 'none';
      noneEl.style.display = 'block';
      noneEl.textContent = `No images found for ${formatTitle(actualCollName)} collection.`;
    }
  }
  
  // Case 2: Category Landing Page (Category specified, no Collection)
  else if (catParam) {
    const category = catParam.toUpperCase().trim();
    backLinkEl.href = 'index.html#collection';
    
    // If Kids, we group KIDS BOYS and KIDS GIRLS together
    if (category === 'KIDS') {
      titleEl.textContent = "Kids' Collection";
      subtitleEl.textContent = "Soft, playful, and comfortable designs";
      
      const container = document.getElementById('galleryContent');
      container.innerHTML = ''; // Clear default grid layout
      
      const sections = ['KIDS BOYS', 'KIDS GIRLS'];
      let totalCollections = 0;
      
      sections.forEach(secKey => {
        if (IMAGES_REGISTRY[secKey]) {
          const colKeys = Object.keys(IMAGES_REGISTRY[secKey]);
          if (colKeys.length > 0) {
            totalCollections += colKeys.length;
            
            // Add Section Heading
            const heading = document.createElement('h2');
            heading.className = 'kids-split-title';
            heading.textContent = formatTitle(secKey);
            container.appendChild(heading);
            
            // Add Grid
            const grid = document.createElement('div');
            grid.className = 'gallery-grid';
            
            colKeys.forEach(collKey => {
              const imgs = IMAGES_REGISTRY[secKey][collKey];
              const coverImg = imgs.length > 0 ? imgs[0] : '';
              
              const card = document.createElement('a');
              card.className = 'collection-card';
              card.href = `gallery.html?cat=${encodeURIComponent(secKey)}&coll=${encodeURIComponent(collKey)}`;
              card.innerHTML = `
                ${coverImg ? `<img class="collection-bg" src="${encodeURI(coverImg)}" alt="${formatTitle(collKey)}">` : ''}
                <div class="collection-overlay"></div>
                <div class="collection-info">
                  <h3>${formatTitle(collKey)}</h3>
                  <span>View Items →</span>
                </div>
              `;
              grid.appendChild(card);
            });
            
            container.appendChild(grid);
          }
        }
      });
      
      if (totalCollections === 0) {
        noneEl.style.display = 'block';
      } else {
        noneEl.style.display = 'none';
      }
    } 
    // Normal categories
    else {
      // Find matching category key
      let registryCatKey = Object.keys(IMAGES_REGISTRY).find(k => k.toUpperCase().trim() === category);
      
      titleEl.textContent = formatTitle(registryCatKey || catParam);
      subtitleEl.textContent = "Explore our latest collections";

      if (registryCatKey && IMAGES_REGISTRY[registryCatKey]) {
        gridEl.innerHTML = '';
        const collections = Object.keys(IMAGES_REGISTRY[registryCatKey]);
        
        if (collections.length > 0) {
          collections.forEach(collKey => {
            const imgs = IMAGES_REGISTRY[registryCatKey][collKey];
            const coverImg = imgs.length > 0 ? imgs[0] : '';
            
            const card = document.createElement('a');
            card.className = 'collection-card';
            card.href = `gallery.html?cat=${encodeURIComponent(registryCatKey)}&coll=${encodeURIComponent(collKey)}`;
            card.innerHTML = `
              ${coverImg ? `<img class="collection-bg" src="${encodeURI(coverImg)}" alt="${formatTitle(collKey)}">` : ''}
              <div class="collection-overlay"></div>
              <div class="collection-info">
                <h3>${formatTitle(collKey)}</h3>
                <span>View Items →</span>
              </div>
            `;
            gridEl.appendChild(card);
          });
          noneEl.style.display = 'none';
          gridEl.style.display = 'grid';
        } else {
          gridEl.style.display = 'none';
          noneEl.style.display = 'block';
        }
      } else {
        gridEl.style.display = 'none';
        noneEl.style.display = 'block';
      }
    }
  } 
  
  // Case 3: No parameters specified (fallback to landing all categories)
  else {
    titleEl.textContent = "Our Catalog";
    subtitleEl.textContent = "Select a category to view collections";
    backLinkEl.href = 'index.html';
    
    gridEl.innerHTML = '';
    Object.keys(IMAGES_REGISTRY).forEach(catKey => {
      const collKeys = Object.keys(IMAGES_REGISTRY[catKey]);
      if (collKeys.length > 0) {
        const firstColl = collKeys[0];
        const imgs = IMAGES_REGISTRY[catKey][firstColl];
        const coverImg = imgs.length > 0 ? imgs[0] : '';
        
        const card = document.createElement('a');
        card.className = 'collection-card';
        card.href = `gallery.html?cat=${encodeURIComponent(catKey)}`;
        card.innerHTML = `
          ${coverImg ? `<img class="collection-bg" src="${encodeURI(coverImg)}" alt="${formatTitle(catKey)}">` : ''}
          <div class="collection-overlay"></div>
          <div class="collection-info">
            <h3>${formatTitle(catKey)}</h3>
            <span>Explore →</span>
          </div>
        `;
        gridEl.appendChild(card);
      }
    });
    noneEl.style.display = 'none';
    gridEl.style.display = 'grid';
  }

  // Setup cursor hover listeners on newly rendered cards
  setupHoverTargets();
})();
