// ============================================================
// NOOR HAIR STUDIO — Professional Interactions & Animations
// 3D Scroll animations + Background parallax + Section reveals
// ============================================================
document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Nav scroll state ---------- */
  const nav = document.querySelector('.nav');
  let lastScrollY = 0;

  const onScroll = () => {
    const scrollY = window.scrollY;
    if (scrollY > 40) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');

    // Hide/show nav on scroll direction
    if (scrollY > lastScrollY && scrollY > 200) {
      nav.style.transform = 'translateY(-100%)';
    } else {
      nav.style.transform = 'translateY(0)';
    }
    lastScrollY = scrollY;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle) {
    toggle.addEventListener('click', () => {
      links.classList.toggle('open');
      toggle.textContent = links.classList.contains('open') ? '✕' : '☰';
    });
    links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      links.classList.remove('open');
      toggle.textContent = '☰';
    }));
  }

  /* ---------- Intersection Observer for 3D reveals ---------- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        // Optional: unobserve after animation
        // revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -80px 0px'
  });

  document.querySelectorAll('.reveal').forEach(el => {
    revealObserver.observe(el);
  });

  /* ---------- GSAP enhanced animations ---------- */
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    // Hero parallax
    gsap.to('.hero-image', {
      yPercent: -15,
      rotateY: 8,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
    });

    // Hero content 3D entrance
    gsap.from('.hero-content > *', {
      y: 80,
      rotateX: 25,
      opacity: 0,
      duration: 1.2,
      stagger: 0.15,
      ease: 'power3.out',
      delay: 0.3
    });

    // Section head reveals with 3D rotation
    gsap.utils.toArray('.section-head').forEach(el => {
      gsap.from(el, {
        y: 60,
        rotateX: 15,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
        }
      });
    });

    // Split visual 3D entrance
    gsap.utils.toArray('.split-visual').forEach(el => {
      gsap.from(el, {
        x: -80,
        rotateY: -20,
        rotateX: 8,
        opacity: 0,
        duration: 1.4,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 80%' }
      });
    });

    // Stat counters with 3D flip
    gsap.utils.toArray('.stat h3').forEach(el => {
      const target = parseFloat(el.dataset.count || el.textContent);
      const suffix = el.dataset.suffix || '';
      const obj = { val: 0 };

      ScrollTrigger.create({
        trigger: el,
        start: 'top 90%',
        once: true,
        onEnter: () => {
          gsap.to(obj, {
            val: target, 
            duration: 2, 
            ease: 'power2.out',
            onUpdate: () => el.textContent = Math.round(obj.val) + suffix
          });
          gsap.from(el.parentElement, {
            rotateX: 90,
            opacity: 0,
            duration: 0.8,
            ease: 'back.out(1.7)'
          });
        }
      });
    });

    // Parallax on gallery items
    gsap.utils.toArray('.gallery-item').forEach((el, i) => {
      gsap.from(el, {
        y: 60 + i * 20,
        rotateX: 10,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%' }
      });
    });

    // Gentle parallax on hero background
    gsap.to('.hero-bg', {
      yPercent: 20,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });

    // Parallax section
    gsap.utils.toArray('.parallax-section .parallax-img').forEach(el => {
      gsap.to(el, {
        yPercent: -30,
        ease: 'none',
        scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
  }

  /* ---------- Gallery tilt-on-hover (3D pointer tracking) ---------- */
  document.querySelectorAll('.tilt-card, .gallery-item').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `rotateY(${x * 18}deg) rotateX(${-y * 18}deg) scale(1.03)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'rotateY(0) rotateX(0) scale(1)';
    });
  });

  /* ---------- Flip cards on tap for touch devices ---------- */
  document.querySelectorAll('.flip-card').forEach(card => {
    card.addEventListener('click', () => {
      if (window.matchMedia('(hover: none)').matches) {
        card.classList.toggle('touched');
      }
    });
  });

  /* ---------- Lightbox functionality ---------- */
  const lightbox = document.querySelector('.lightbox');
  const lightboxImg = lightbox ? lightbox.querySelector('img') : null;
  let currentImageIndex = 0;
  let galleryImages = [];

  if (lightbox) {
    // Collect all gallery images
    document.querySelectorAll('.gallery-item').forEach((item, index) => {
      const img = item.querySelector('img');
      if (img) {
        galleryImages.push({
          src: img.src,
          alt: img.alt
        });
        item.addEventListener('click', () => {
          currentImageIndex = index;
          openLightbox(galleryImages[index].src, galleryImages[index].alt);
        });
      }
    });

    lightbox.querySelector('.close-btn').addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    // Navigation
    lightbox.querySelector('.prev-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      currentImageIndex = (currentImageIndex - 1 + galleryImages.length) % galleryImages.length;
      updateLightboxImage();
    });
    lightbox.querySelector('.next-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      currentImageIndex = (currentImageIndex + 1) % galleryImages.length;
      updateLightboxImage();
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('active')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') {
        currentImageIndex = (currentImageIndex - 1 + galleryImages.length) % galleryImages.length;
        updateLightboxImage();
      }
      if (e.key === 'ArrowRight') {
        currentImageIndex = (currentImageIndex + 1) % galleryImages.length;
        updateLightboxImage();
      }
    });
  }

  function openLightbox(src, alt) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt;
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  function updateLightboxImage() {
    if (!lightboxImg) return;
    lightboxImg.style.transform = 'scale(.9) rotateY(10deg)';
    setTimeout(() => {
      lightboxImg.src = galleryImages[currentImageIndex].src;
      lightboxImg.alt = galleryImages[currentImageIndex].alt;
      lightboxImg.style.transform = 'scale(1) rotateY(0)';
    }, 200);
  }

  /* ---------- Gallery filter tabs ---------- */
  const galleryTabs = document.querySelectorAll('.gallery-tab');
  const galleryItems = document.querySelectorAll('.gallery-item');

  galleryTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;

      galleryTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      galleryItems.forEach(item => {
        const category = item.dataset.category;
        if (filter === 'all' || category === filter) {
          item.style.display = 'block';
          gsap.fromTo(item, 
            { opacity: 0, scale: 0.8, rotateY: 15 },
            { opacity: 1, scale: 1, rotateY: 0, duration: 0.6, ease: 'power3.out' }
          );
        } else {
          gsap.to(item, {
            opacity: 0, scale: 0.8, rotateY: -15, duration: 0.4,
            onComplete: () => { item.style.display = 'none'; }
          });
        }
      });
    });
  });

  /* ---------- Contact form (static demo) ---------- */
  const form = document.querySelector('#booking-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const original = btn.innerHTML;
      btn.innerHTML = 'Request Sent <span style="margin-left:8px;">✓</span>';
      btn.style.background = '#7c9c7c';
      form.reset();
      setTimeout(() => { 
        btn.innerHTML = original; 
        btn.style.background = ''; 
      }, 2600);
    });
  }

  /* ---------- Active nav link ---------- */
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    if (a.getAttribute('href') === path) a.classList.add('active');
  });

  /* ---------- Smooth scroll for anchor links ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ---------- Magnetic button effect ---------- */
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });

  /* ---------- Text scramble effect on load ---------- */
  const scrambleElements = document.querySelectorAll('.scramble-text');
  scrambleElements.forEach(el => {
    const originalText = el.textContent;
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let iteration = 0;

    const interval = setInterval(() => {
      el.textContent = originalText
        .split('')
        .map((char, index) => {
          if (index < iteration) return originalText[index];
          if (char === ' ') return ' ';
          return chars[Math.floor(Math.random() * chars.length)];
        })
        .join('');

      if (iteration >= originalText.length) clearInterval(interval);
      iteration += 1/3;
    }, 30);
  });

});