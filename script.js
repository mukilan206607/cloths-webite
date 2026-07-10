/* ═══════════════════════════════════════════════════════════════
   Sikaram — script.js  (Single Page Version)
═══════════════════════════════════════════════════════════════ */

/* ════════════════════════════════════════
   CUSTOM CURSOR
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
  document.querySelectorAll('a, button, .col-card, .rv-card, .val, .feature-item, .uniform-card, .why-card, .contact-right').forEach(el => {
    el.addEventListener('mouseenter', () => cursorRing.classList.add('hov'));
    el.addEventListener('mouseleave', () => cursorRing.classList.remove('hov'));
  });
}
setupHoverTargets();



/* ════════════════════════════════════════
   STICKY HEADER
════════════════════════════════════════ */
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 50);
});

/* ════════════════════════════════════════
   ACTIVE NAV HIGHLIGHT ON SCROLL
════════════════════════════════════════ */
const sections  = ['hero','collection','about','reviews','contact'];
const navLinks  = document.querySelectorAll('#mainNav a');

const secObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      navLinks.forEach(a => {
        a.style.color = '';
        if (a.getAttribute('href') === '#' + id) {
          a.style.color = 'var(--navy)';
        }
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(id => {
  const el = document.getElementById(id);
  if (el) secObserver.observe(el);
});

/* ════════════════════════════════════════
   MOBILE NAV
════════════════════════════════════════ */
function toggleMobileNav() {
  document.getElementById('mobileNav').classList.toggle('open');
}
function closeMobileNav() {
  document.getElementById('mobileNav').classList.remove('open');
}
window.toggleMobileNav = toggleMobileNav;
window.closeMobileNav  = closeMobileNav;

/* ════════════════════════════════════════
   SCROLL REVEAL
════════════════════════════════════════ */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('vis'); });
}, { threshold: 0.05, rootMargin: '0px 0px -50px 0px' });

function checkRevealElements() {
  document.querySelectorAll('.reveal:not(.vis)').forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      el.classList.add('vis');
    }
  });
}

document.querySelectorAll('.reveal').forEach(el => {
  // Immediately reveal elements already visible in the viewport
  const rect = el.getBoundingClientRect();
  if (rect.top < window.innerHeight && rect.bottom > 0) {
    el.classList.add('vis');
  }
  revealObs.observe(el);
});

// Fallback: re-check after full page load (fonts, images, etc. can shift layout)
window.addEventListener('load', checkRevealElements);

/* ════════════════════════════════════════
   HERO CANVAS
   Fabric wave lines + floating particles
   with mouse parallax
════════════════════════════════════════ */
(function initHeroCanvas() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  class WaveLine {
    constructor(i) {
      this.y     = H * 0.08 + (i / 14) * H * 0.84;
      this.phase = Math.random() * Math.PI * 2;
      this.speed = 0.0025 + Math.random() * 0.004;
      this.amp   = 18 + Math.random() * 28;
      this.freq  = 0.0025 + Math.random() * 0.003;
      this.alpha = 0.035 + Math.random() * 0.055;
      this.color = i % 3 === 0 ? '#1c2b3a' : i % 3 === 1 ? '#8c3a3a' : '#b8956a';
    }
    update() { this.phase += this.speed; }
    draw() {
      ctx.beginPath();
      ctx.moveTo(0, this.y);
      for (let x = 0; x <= W; x += 4) {
        ctx.lineTo(x, this.y + Math.sin(x * this.freq + this.phase) * this.amp);
      }
      ctx.strokeStyle = this.color;
      ctx.globalAlpha = this.alpha;
      ctx.lineWidth   = 1.1;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  class Particle {
    constructor() { this.init(true); }
    init(rand) {
      this.x     = Math.random() * W;
      this.y     = rand ? Math.random() * H : H + 20;
      this.r     = 0.8 + Math.random() * 2.5;
      this.vx    = (Math.random() - 0.5) * 0.28;
      this.vy    = -(0.18 + Math.random() * 0.35);
      this.alpha = 0.05 + Math.random() * 0.09;
      this.color = ['#1c2b3a','#8c3a3a','#b8956a'][Math.floor(Math.random() * 3)];
    }
    update() {
      this.x += this.vx; this.y += this.vy;
      if (this.y < -16) this.init(false);
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = this.alpha;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  const waves     = Array.from({ length: 14 }, (_, i) => new WaveLine(i));
  const particles = Array.from({ length: 44 },  () => new Particle());

  let hx = 0, hy = 0;
  document.getElementById('hero').addEventListener('mousemove', e => {
    hx = e.clientX; hy = e.clientY;
  });

  function frame() {
    ctx.clearRect(0, 0, W, H);
    const ox = (hx - W / 2) * 0.009;
    const oy = (hy - H / 2) * 0.009;
    ctx.save();
    ctx.translate(ox, oy);
    waves.forEach(w     => { w.update(); w.draw(); });
    particles.forEach(p => { p.update(); p.draw(); });
    ctx.restore();
    requestAnimationFrame(frame);
  }
  frame();
})();

/* ════════════════════════════════════════
   ABOUT CANVAS
   Falling fabric threads
════════════════════════════════════════ */
(function initAboutCanvas() {
  const canvas = document.getElementById('about-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  // Also observe when about section enters viewport
  const aboutSection = document.getElementById('about');
  let started = false;

  class Thread {
    constructor() { this.reset(); }
    reset() {
      this.x     = Math.random() * W;
      this.y     = -20;
      this.len   = 50 + Math.random() * 110;
      this.vx    = (Math.random() - 0.5) * 0.45;
      this.vy    = 0.35 + Math.random() * 0.55;
      this.angle = (Math.random() - 0.5) * 0.28;
      this.alpha = 0.035 + Math.random() * 0.065;
      this.color = Math.random() > 0.55 ? '#b8956a' : '#ffffff';
    }
    update() {
      this.x += this.vx; this.y += this.vy;
      if (this.y > H + 20) this.reset();
    }
    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);
      ctx.strokeStyle = this.color;
      ctx.globalAlpha = this.alpha;
      ctx.lineWidth   = 0.75;
      ctx.beginPath();
      ctx.moveTo(0, -this.len / 2);
      ctx.lineTo(0,  this.len / 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  const threads = Array.from({ length: 55 }, () => new Thread());

  function frame() {
    ctx.clearRect(0, 0, W, H);
    threads.forEach(t => { t.update(); t.draw(); });
    requestAnimationFrame(frame);
  }

  // Lazy-start when About section comes into view
  const startObs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !started) {
      started = true;
      frame();
      startObs.disconnect();
    }
  }, { threshold: 0.05 });
  startObs.observe(aboutSection);
})();

/* ════════════════════════════════════════
   REVIEWS CAROUSEL
   Build cards dynamically then duplicate
   for seamless infinite scroll
════════════════════════════════════════ */
const reviewsData = [
  { name: 'haritha doss',         role: 'Customer', text: 'The previous 5-star rating from my phone was posted without my consent when the staff took my phone (through my mom) add me to their WhatsApp group. If they had asked me, I would have genuinely given 4–5 stars because the staff were very polite and friendly, and the collections are good. However, I think many reviews might be collected this way. Also, I feel the clothes and sarees are expensive for the quality.', stars: 4 },
  { name: 'vaishu G',             role: 'Customer', text: 'Everything is available here at reasonable rates for both men and women. The salespersons are very friendly, polite, and helpful, always ready to assist you in finding the right choice. Do visit if you are looking for affordable clothing and a pleasant shopping experience.', stars: 5 },
  { name: 'damo daran',           role: 'Customer', text: 'Clothes collection are nice and price is reasonable. Recommended for kids dress shopping.', stars: 5 },
  { name: 'andrews andrews',      role: 'Customer', text: 'Best quality products for kids and families. Affordable prices and trusted service.', stars: 5 },
  { name: 'Sasikala Subramanian', role: 'Customer', text: 'Excellent collections for elders and kids for both genders. Non availability of requirement does not arise.', stars: 5 },
  { name: 'Firdhous Hw',          role: 'Customer', text: 'I bought here Essa brand kids t shirts material incredibly soft cotton that feel great for my son high quality comfortable price', stars: 4 },

  // --- Added user-provided reviews (all 5-star) ---
  { name: 'santhosh',      role: 'Customer', text: "Nice shop. Every staff here is very nice. They're polite, they helped me to select my outfit. The billing service is nice, recently they added a new cosmetic section. That is also very nice. Please come to this shopping centre.one disappointing thing is, so much of collection there is, so I'm being very confused to pick my best.", stars: 5 },
  { name: 'ramesh kumar',  role: 'Customer', text: "Excellent place spending single money is worth to us", stars: 5 },
  { name: 'surya s',       role: 'Customer', text: "This shop has a fantastic collection of dresses for every occasion.The quality is excellent,and the prices are very reasonable.", stars: 5 },
  { name: 'mahalakshmi g', role: 'Customer', text: "I'm purchase surat sarees really good and affordable price musr visit sikaram once again", stars: 5 },
  { name: 'nirmal',        role: 'Customer', text: "Excellent service effective services good approach all schools uniform available there. Costomice design", stars: 5 },
  { name: 'manikandan t',  role: 'Customer', text: "Good shopping centre , i got 3-4 ADMIRE SHIRTS and its amazing If you want to buy anything related to clothes must visit shop , i am very satisfied with the shirts i got", stars: 5 },
  { name: 'ganesh kumar',  role: 'Customer', text: "I had a wonderful experience shopping here!", stars: 5 },
  { name: 'gayarthi',      role: 'Customer', text: "Collections and clothes are vera level 🔥🔥🔥 kids to old people's can bought those materials.", stars: 5 },
  { name: 'hussain',       role: 'Customer', text: "Great collection with a good mix of casual and formal wear. The fabric quality feels premium for the price, and the fit was exactly as expected. Delivery was quick, and the packaging was neat. Customer support was also helpful when I needed a size exchange. Definitely one of the better places for men’s fashion shopping online", stars: 5 },
  { name: 'udhaya',        role: 'Customer', text: "I purchased a new shirt in sikaram. It was so premium and comfortable for my everyday work. I love sikaram people whose works there. Best service and best experience.", stars: 5 },
];

(function buildReviews() {
  const track = document.getElementById('reviewTrack');
  if (!track) return;

  // Duplicate for seamless infinite loop (more copies since we only have 3 reviews)
  [...reviewsData, ...reviewsData, ...reviewsData, ...reviewsData].forEach(r => {
    const card = document.createElement('div');
    card.className = 'rv-card';
    card.innerHTML = `
      <span class="rv-qmark">"</span>
      <p class="rv-text">${r.text}</p>
      <div class="rv-stars">
        ${'<span style="color: #fbc02d;">★</span>'.repeat(r.stars)}
        ${'<span style="color: #d1d1d6;">★</span>'.repeat(5 - r.stars)}
      </div>
      <div class="rv-author">
        <div class="rv-avatar">${r.name[0]}</div>
        <div>
          <p class="rv-name">${r.name}</p>
          <p class="rv-role">${r.role}</p>
        </div>
      </div>`;
    track.appendChild(card);
  });

  // Re-attach hover listeners after building cards
  setupHoverTargets();
})();

/* ════════════════════════════════════════
   CONTACT FORM FEEDBACK
════════════════════════════════════════ */
document.addEventListener('submit', e => {
  if (!e.target.classList.contains('contact-form')) return;
  
  const btn = e.target.querySelector('.form-submit');
  if (!btn) return;
  
  const original = btn.textContent;
  btn.textContent = 'Opening Email...';
  btn.style.background = '#2e4057';

  setTimeout(() => {
    btn.textContent  = original;
    btn.style.background = '';
  }, 4000);
});

/* ════════════════════════════════════════
   CATEGORY SUBMENU TOGGLE
════════════════════════════════════════ */
function toggleCatMenu(event, menuId) {
  event.preventDefault();
  event.stopPropagation();
  const menu = document.getElementById(menuId);
  if (!menu) return;

  const parentLi = menu.closest('li');
  const container = menu.closest('.hero-categories-simple');
  const isActive = menu.classList.contains('active');

  // Close all other submenus first
  document.querySelectorAll('.cat-submenu').forEach(m => {
    m.classList.remove('active');
    m.closest('li').classList.remove('active-cat');
  });

  if (!isActive) {
    menu.classList.add('active');
    parentLi.classList.add('active-cat');
    container.classList.add('menu-open');
    document.body.classList.add('cat-overlay-active');
  } else {
    container.classList.remove('menu-open');
    document.body.classList.remove('cat-overlay-active');
  }
}

// Close submenus when clicking outside or pressing Escape
document.addEventListener('click', () => {
  document.querySelectorAll('.cat-submenu').forEach(m => m.classList.remove('active'));
  document.querySelectorAll('.hero-categories-simple ul li').forEach(li => li.classList.remove('active-cat'));
  document.querySelectorAll('.hero-categories-simple').forEach(c => c.classList.remove('menu-open'));
  document.body.classList.remove('cat-overlay-active');
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.cat-submenu').forEach(m => m.classList.remove('active'));
    document.querySelectorAll('.hero-categories-simple ul li').forEach(li => li.classList.remove('active-cat'));
    document.querySelectorAll('.hero-categories-simple').forEach(c => c.classList.remove('menu-open'));
    document.body.classList.remove('cat-overlay-active');
  }
});

window.toggleCatMenu = toggleCatMenu;

