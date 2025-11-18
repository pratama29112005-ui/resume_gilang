// Core interactivity: smooth scroll with overlay, theme toggle, skill bars, portfolio filter,
// form validation/submit simulation, intersection-based active nav and animation triggers.

(() => {
  const doc = document;
  const overlay = doc.getElementById('page-overlay');
  const navLinks = Array.from(doc.querySelectorAll('.nav-link'));
  const filterBtns = Array.from(doc.querySelectorAll('.filter-btn'));
  const projectsGrid = doc.getElementById('projects-grid');
  const skillBars = Array.from(doc.querySelectorAll('.skill-bar'));
  const themeToggle = doc.getElementById('theme-toggle');
  const root = doc.documentElement;
  const navToggle = doc.getElementById('nav-toggle');
  const navList = doc.getElementById('nav-list');
  const yearSpan = doc.getElementById('year');

  // set year
  if(yearSpan) yearSpan.textContent = new Date().getFullYear();

  // Utility: show overlay transition (enter -> leave)
  function runOverlayTransition(fnAfter=()=>{}) {
    overlay.style.transition = 'none';
    overlay.style.transform = 'scaleY(0)';
    overlay.style.opacity = '0';
    requestAnimationFrame(()=> {
      overlay.style.transition = 'transform 420ms cubic-bezier(.2,.9,.2,1), opacity 220ms';
      overlay.style.transform = 'scaleY(1)';
      overlay.style.opacity = '1';
      // after half time, run the callback (e.g., scrolling)
      setTimeout(()=>{
        fnAfter();
        // hide overlay
        overlay.style.transform = 'scaleY(0)';
        overlay.style.opacity = '0';
      }, 220);
    });
  }

  // Smooth scroll to a target id with overlay
  function scrollToId(id) {
    const target = doc.getElementById(id);
    if (!target) return;
    runOverlayTransition(() => {
      target.scrollIntoView({behavior: 'smooth', block: 'start'});
      target.focus({preventScroll:true});
    });
  }

  // Attach nav link clicks
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = link.dataset.target;
      scrollToId(target);
      // close mobile nav if open
      if(navList.classList.contains('open')) {
        navList.classList.remove('open');
        navToggle.setAttribute('aria-expanded','false');
      }
    });
  });

  // mobile nav toggle
  if(navToggle){
    navToggle.addEventListener('click', () => {
      const open = navList.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
  }

  // theme toggle with localStorage
  function applyTheme(theme) {
    if(theme === 'light') root.setAttribute('data-theme','light');
    else root.removeAttribute('data-theme');
    const pressed = theme === 'light';
    if(themeToggle) themeToggle.setAttribute('aria-pressed', String(pressed));
  }

  const savedTheme = localStorage.getItem('resume_theme');
  applyTheme(savedTheme === 'light' ? 'light' : 'dark');

  if(themeToggle){
    themeToggle.addEventListener('click', () => {
      const cur = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      const next = cur === 'light' ? 'dark' : 'light';
      applyTheme(next);
      localStorage.setItem('resume_theme', next === 'light' ? 'light' : 'dark');
    });
  }

  // Portfolio filter
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      Array.from(projectsGrid.querySelectorAll('.project-card')).forEach(card => {
        const cat = card.dataset.category;
        if(filter === 'all' || filter === cat) {
          card.style.display = '';
          // small entrance animation
          card.style.transform = 'translateY(8px)';
          card.style.opacity = '0';
          requestAnimationFrame(()=> {
            card.style.transition = 'transform 420ms cubic-bezier(.2,.9,.2,1), opacity 420ms';
            card.style.transform = 'none';
            card.style.opacity = '1';
          });
        } else {
          // gracefully hide
          card.style.transition = 'opacity 240ms, transform 240ms';
          card.style.opacity = '0';
          card.style.transform = 'translateY(8px)';
          setTimeout(()=> card.style.display = 'none', 260);
        }
      });
    });
  });

  // Skill bars animation when visible
  const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        const bar = entry.target;
        const pct = bar.dataset.percent || bar.getAttribute('aria-valuenow') || '0';
        const fill = bar.querySelector('.skill-fill');
        bar.setAttribute('aria-valuenow', pct);
        fill.style.width = pct + '%';
        // once animated, unobserve
        skillObserver.unobserve(bar);
      }
    });
  }, {threshold: 0.45});

  skillBars.forEach(b => skillObserver.observe(b));

  // Active nav highlighting using IntersectionObserver
  const sections = Array.from(doc.querySelectorAll('main .section[id]'));
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const id = entry.target.id;
      const link = doc.querySelector(`.nav-link[data-target="${id}"]`);
      if(entry.isIntersecting){
        navLinks.forEach(l=>l.classList.remove('active'));
        if(link) link.classList.add('active');
      }
    });
  }, {threshold: 0.45});

  sections.forEach(s => sectionObserver.observe(s));

  // Scroll-triggered element animations (fade-up)
  const animatedEls = Array.from(doc.querySelectorAll('[data-animate]'));
  const animObserver = new IntersectionObserver((entries)=> {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('in');
        animObserver.unobserve(entry.target);
      }
    });
  }, {threshold:0.2});

  animatedEls.forEach(el=>animObserver.observe(el));

  // Form validation + simulated submit
  const contactForm = doc.getElementById('contact-form');
  if(contactForm){
    const feedback = doc.getElementById('form-feedback');
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      // HTML5 validity
      if(!contactForm.checkValidity()){
        contactForm.reportValidity();
        return;
      }

      // further custom validation (example: message length)
      const message = contactForm.message.value.trim();
      if(message.length < 10){
        if(feedback){
          feedback.hidden = false;
          feedback.textContent = 'Pesan harus lebih dari 10 karakter.';
        }
        return;
      }

      // simulate sending
      if(feedback){
        feedback.hidden = false;
        feedback.textContent = 'Mengirim...';
      }
      // run overlay to simulate network action
      runOverlayTransition(() => {
        // fake delay
        setTimeout(() => {
          if(feedback) feedback.textContent = 'Pesan berhasil dikirim. Terima kasih!';
          contactForm.reset();
        }, 500);
      });
    });
  }

  // Keyboard accessibility: close expanded nav on Escape
  doc.addEventListener('keydown', (e) => {
    if(e.key === 'Escape'){
      if(navList.classList.contains('open')){
        navList.classList.remove('open');
        navToggle.setAttribute('aria-expanded','false');
      }
    }
  });

  // Progressive enhancement: add data-animate attribute to many elements for AOS-like effect
  // We'll mark common targets
  doc.querySelectorAll('h1, .section-title, .project-card, .edu-card, .hero-card, .skill, .contact-form').forEach(el => {
    el.setAttribute('data-animate','fade-up');
  });

  // Ensure images with errors degrade nicely (already have onerror in markup)

  // Small: close mobile nav when clicking outside
  doc.addEventListener('click', (e) => {
    if(window.innerWidth <= 900 && navList.classList.contains('open')){
      if(!navList.contains(e.target) && e.target !== navToggle){
        navList.classList.remove('open');
        navToggle.setAttribute('aria-expanded','false');
      }
    }
  });

  // Expose a small API for debugging if needed (optional)
  window.__resume = {
    scrollToId,
    runOverlayTransition
  };

  // On load: animate initial elements gently
  window.addEventListener('load', () => {
    document.querySelectorAll('[data-animate]').forEach((el, idx) => {
      setTimeout(()=>el.classList.add('in'), 120 + idx*80);
    });
  });

})();