const loadingScreen = document.querySelector('.loading-screen');
const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
const sections = Array.from(document.querySelectorAll('main section[id]'));
const revealItems = Array.from(document.querySelectorAll('.reveal'));
const progressBar = document.querySelector('.scroll-progress');
const backToTop = document.querySelector('.back-to-top');
const menuToggle = document.querySelector('.menu-toggle');
const navLinksContainer = document.querySelector('.nav-links');
const cursor = document.querySelector('.cursor');
const cursorGlow = document.querySelector('.cursor-glow');
const canvas = document.getElementById('background-canvas');
const ctx = canvas.getContext('2d');
const lightbox = document.querySelector('.lightbox');
const lightboxTitle = document.querySelector('.lightbox-copy h3');
const lightboxCategory = document.querySelector('.lightbox-category');
const lightboxPreview = document.querySelector('.lightbox-preview');
const lightboxThumb = document.querySelector('.lightbox-thumb');
const lightboxClose = document.querySelector('.lightbox-close');
const designCards = Array.from(document.querySelectorAll('.design-card'));
const typewriter = document.getElementById('typewriter');
const counters = Array.from(document.querySelectorAll('.counter'));

const state = {
  cursorX: window.innerWidth / 2,
  cursorY: window.innerHeight / 2,
  targetCursorX: window.innerWidth / 2,
  targetCursorY: window.innerHeight / 2,
  particles: [],
  snowBlooms: [],
  clickToggle: 0,
  lastTime: performance.now(),
  width: window.innerWidth,
  height: window.innerHeight
};

function resizeCanvas() {
  state.width = window.innerWidth;
  state.height = window.innerHeight;
  canvas.width = state.width * window.devicePixelRatio;
  canvas.height = state.height * window.devicePixelRatio;
  ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
}

function initLoading() {
  window.addEventListener('load', () => {
    setTimeout(() => {
      loadingScreen.classList.add('is-hidden');
    }, 800);
  });
}

function applyPalette(index) {
  const palette = palettes[index % palettes.length];
  document.documentElement.style.setProperty('--bg-a', palette.a);
  document.documentElement.style.setProperty('--bg-b', palette.b);
  document.documentElement.style.setProperty('--bg-c', palette.c);
  document.documentElement.style.setProperty('--bg-d', palette.d);
}

function updateProgress() {
  const scrollTop = window.scrollY;
  const height = document.documentElement.scrollHeight - window.innerHeight;
  const percent = height > 0 ? (scrollTop / height) * 100 : 0;
  progressBar.style.width = `${percent}%`;
  backToTop.classList.toggle('visible', scrollTop > 500);
}

function setActiveSection() {
  const offset = window.scrollY + 180;
  let currentId = 'home';

  sections.forEach((section) => {
    if (offset >= section.offsetTop) {
      currentId = section.id;
    }
  });

  navLinks.forEach((link) => {
    const isActive = link.getAttribute('href') === `#${currentId}`;
    link.classList.toggle('active', isActive);
  });
}

function revealOnScroll() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const delay = Number(entry.target.dataset.delay || 0);
      entry.target.style.transitionDelay = `${delay}ms`;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.16, rootMargin: '0px 0px -60px 0px' });

  revealItems.forEach((item, index) => {
    item.dataset.delay = String(index * 90);
    observer.observe(item);
  });
}

function animateCounters() {
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const target = Number(entry.target.dataset.target);
      const prefix = entry.target.textContent.includes('.') ? '.' : '';
      let start = 0;
      const duration = 1200;
      const startTime = performance.now();

      const tick = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = target * eased;
        entry.target.textContent = target % 1 === 0 ? Math.round(current).toString() : current.toFixed(2);
        if (progress < 1) requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
      counterObserver.unobserve(entry.target);
    });
  }, { threshold: 0.7 });

  counters.forEach((counter) => counterObserver.observe(counter));
}

function typeLoop() {
  const phrases = ['Software Engineer', 'AI Explorer', 'Researcher', 'Frontend Developer', 'Designer'];
  let i = 0;
  let charIndex = 0;
  let deleting = false;

  const tick = () => {
    const phrase = phrases[i];
    if (!deleting) {
      typewriter.textContent = phrase.slice(0, charIndex + 1);
      charIndex += 1;
      if (charIndex === phrase.length) {
        deleting = true;
        setTimeout(tick, 1200);
        return;
      }
    } else {
      typewriter.textContent = phrase.slice(0, charIndex - 1);
      charIndex -= 1;
      if (charIndex === 0) {
        deleting = false;
        i = (i + 1) % phrases.length;
      }
    }
    setTimeout(tick, deleting ? 50 : 95);
  };

  tick();
}

function addRipple(event) {
  const button = event.currentTarget;
  const ripple = document.createElement('span');
  ripple.className = 'ripple';
  const rect = button.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 1.2;
  ripple.style.width = `${size}px`;
  ripple.style.height = `${size}px`;
  ripple.style.left = `${event.clientX - rect.left}px`;
  ripple.style.top = `${event.clientY - rect.top}px`;
  button.appendChild(ripple);
  setTimeout(() => ripple.remove(), 650);
}

function attachRippleButtons() {
  document.querySelectorAll('.btn, .text-link, .social-row a, .contact-links a').forEach((element) => {
    element.addEventListener('click', addRipple);
  });
}

function updateCursor(event) {
  cursor.style.left = `${event.clientX}px`;
  cursor.style.top = `${event.clientY}px`;
  cursorGlow.style.left = `${event.clientX}px`;
  cursorGlow.style.top = `${event.clientY}px`;
}

function toggleCursorVisibility() {
  if (window.matchMedia('(pointer: fine)').matches) {
    cursor.style.opacity = '1';
    cursorGlow.style.opacity = '1';
  } else {
    cursor.style.opacity = '0';
    cursorGlow.style.opacity = '0';
  }
}

function hexToRgba(hex, alpha) {
  const normalized = hex.replace('#', '');
  const value = normalized.length === 3
    ? normalized.split('').map((char) => char + char).join('')
    : normalized;
  const intValue = parseInt(value, 16);
  const r = (intValue >> 16) & 255;
  const g = (intValue >> 8) & 255;
  const b = intValue & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function createSnowflakeBloom(x, y) {
  const bloom = {
    x,
    y,
    age: 0,
    totalDuration: 2.6,
    particles: []
  };

  const count = 180;
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const speed = 18 + Math.random() * 42;
    const size = 0.55 + Math.random() * 1.8;
    const life = 1.1 + Math.random() * 1.2;
    const drift = (Math.random() - 0.5) * 0.18;

    bloom.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed * 0.7,
      vy: Math.sin(angle) * speed * 0.7,
      size,
      life,
      maxLife: life,
      drift,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.8,
      twinkle: 0.6 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2
    });
  }

  state.snowBlooms.push(bloom);
}

function createFireworkBurst(x, y) {
  const count = 96;
  const colors = ['#4CC9F0', '#7B61FF', '#5B8CFF', '#FFFFFF', '#F5C542'];

  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
    const speed = 90 + Math.random() * 140;
    const radius = 2 + Math.random() * 2.4;
    const life = 0.8 + Math.random() * 0.4;

    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: radius,
      color: colors[Math.floor(Math.random() * colors.length)],
      life,
      maxLife: life,
      trail: 0.6 + Math.random() * 0.3
    });
  }
}

function triggerBackgroundChange(event) {
  const target = event.target instanceof Element ? event.target : null;
  const blockedTarget = target && target.closest('a, button, .btn, .design-card, .project-card, .contact-card, .lightbox, .nav-shell');
  if (blockedTarget) return;

  const x = typeof event.clientX === 'number' ? event.clientX : window.innerWidth / 2;
  const y = typeof event.clientY === 'number' ? event.clientY : window.innerHeight / 2;

  if (state.clickToggle % 2 === 0) {
    createFireworkBurst(x, y);
  } else {
    createSnowflakeBloom(x, y);
  }
  state.clickToggle += 1;
}

function openLightbox(card) {
  const title = card.dataset.title;
  const category = card.dataset.category;
  const preview = card.dataset.preview;
  const thumb = card.querySelector('.design-thumb');
  lightboxTitle.textContent = title;
  lightboxCategory.textContent = category;
  lightboxPreview.textContent = preview;
  if (thumb) {
    lightboxThumb.src = thumb.src;
    lightboxThumb.alt = thumb.alt || title;
  }
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
}

function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
}

function attachDesignCards() {
  designCards.forEach((card) => {
    card.addEventListener('click', () => openLightbox(card));
  });
  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });
}

function toggleMenu() {
  const isOpen = navLinksContainer.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
}

function smoothScrollToTarget(event) {
  const link = event.currentTarget;
  const href = link.getAttribute('href');
  if (!href || !href.startsWith('#')) return;
  event.preventDefault();
  const target = document.querySelector(href);
  if (!target) return;

  const topOffset = window.innerHeight * 0.18;
  const targetY = Math.max(0, target.getBoundingClientRect().top + window.scrollY - topOffset);

  window.scrollTo({ top: targetY, behavior: 'smooth' });
  navLinksContainer.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}

function initInteractions() {
  window.addEventListener('scroll', () => {
    updateProgress();
    setActiveSection();
  });
  window.addEventListener('mousemove', updateCursor);
  window.addEventListener('pointerdown', triggerBackgroundChange);
  window.addEventListener('resize', () => {
    resizeCanvas();
    toggleCursorVisibility();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeLightbox();
  });
  menuToggle.addEventListener('click', toggleMenu);
  navLinks.forEach((link) => link.addEventListener('click', smoothScrollToTarget));
  document.querySelectorAll('.btn, .text-link, .social-row a, .contact-links a').forEach((element) => {
    element.addEventListener('click', addRipple);
  });
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  attachDesignCards();
  toggleCursorVisibility();
  updateProgress();
  setActiveSection();
}

function animateBackground(now) {
  const dt = Math.min((now - state.lastTime) / 1000, 0.033);
  state.lastTime = now;

  ctx.clearRect(0, 0, state.width, state.height);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, state.width, state.height);

  state.cursorX += (state.targetCursorX - state.cursorX) * 0.12;
  state.cursorY += (state.targetCursorY - state.cursorY) * 0.12;

  const glow = ctx.createRadialGradient(state.cursorX, state.cursorY, 0, state.cursorX, state.cursorY, 160);
  glow.addColorStop(0, 'rgba(76, 201, 240, 0.20)');
  glow.addColorStop(0.45, 'rgba(123, 97, 255, 0.12)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(state.cursorX, state.cursorY, 160, 0, Math.PI * 2);
  ctx.fill();

  state.particles = state.particles.filter((particle) => {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vx *= 0.985;
    particle.vy *= 0.985;
    particle.life -= dt;
    particle.trail *= 0.985;
    const alpha = Math.max(0, particle.life / particle.maxLife);
    if (alpha <= 0) return false;

    ctx.beginPath();
    ctx.fillStyle = hexToRgba(particle.color, Math.max(0.08, alpha));
    ctx.arc(particle.x, particle.y, particle.size * (0.7 + alpha * 0.5), 0, Math.PI * 2);
    ctx.fill();
    return true;
  });

  state.snowBlooms = state.snowBlooms.filter((bloom) => {
    bloom.age += dt;
    const progress = Math.min(bloom.age / bloom.totalDuration, 1);
    if (progress >= 1) return false;

    const bloomProgress = Math.min(bloom.age / 0.6, 1);
    const fade = 1 - progress;
    const scale = 0.2 + bloomProgress * 0.8;

    ctx.save();
    ctx.translate(bloom.x, bloom.y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = Math.max(0.04, 0.55 + fade * 0.3);
    ctx.strokeStyle = 'rgba(248, 251, 255, 0.95)';
    ctx.lineWidth = 1.1;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawBranch = (angle, length) => {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(angle) * length, Math.sin(angle) * length);
      ctx.stroke();
    };

    for (let i = 0; i < 6; i += 1) {
      const angle = (Math.PI * 2 * i) / 6;
      drawBranch(angle, 7);
      drawBranch(angle + 0.24, 4.2);
      drawBranch(angle - 0.24, 4.2);
    }

    ctx.beginPath();
    ctx.arc(0, 0, 1.8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.fill();
    ctx.restore();

    bloom.particles.forEach((particle) => {
      particle.life -= dt;
      if (particle.life <= 0) return;
      const particleProgress = 1 - particle.life / particle.maxLife;
      const alpha = Math.max(0, (particle.life / particle.maxLife) * (0.35 + fade * 0.55));
      const drift = Math.sin(bloom.age * 0.9 + particle.phase) * particle.drift * 16;
      particle.x += particle.vx * dt + drift * dt;
      particle.y += particle.vy * dt + (particle.drift * 3) * dt;
      particle.vx *= 0.994;
      particle.vy *= 0.994;
      particle.rotation += particle.rotationSpeed * dt;

      ctx.save();
      ctx.translate(bloom.x + particle.x, bloom.y + particle.y);
      ctx.rotate(particle.rotation);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = particleProgress < 0.35 ? 'rgba(255,255,255,0.95)' : 'rgba(214, 237, 255, 0.9)';
      ctx.beginPath();
      ctx.moveTo(0, -particle.size * 0.8);
      ctx.lineTo(particle.size * 0.35, -particle.size * 0.3);
      ctx.lineTo(particle.size * 0.8, 0);
      ctx.lineTo(particle.size * 0.35, particle.size * 0.3);
      ctx.lineTo(0, particle.size * 0.8);
      ctx.lineTo(-particle.size * 0.35, particle.size * 0.3);
      ctx.lineTo(-particle.size * 0.8, 0);
      ctx.lineTo(-particle.size * 0.35, -particle.size * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    return true;
  });

  requestAnimationFrame(animateBackground);
}

function initBackgroundMotion() {
  window.addEventListener('pointermove', (event) => {
    state.targetCursorX = event.clientX;
    state.targetCursorY = event.clientY;
  });
  resizeCanvas();
  requestAnimationFrame(animateBackground);
}

initLoading();
initInteractions();
initBackgroundMotion();
revealOnScroll();
animateCounters();
typeLoop();
