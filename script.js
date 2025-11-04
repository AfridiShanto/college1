// ---------- Mobile Nav ----------
const navToggle = document.getElementById('nav-toggle');
const nav       = document.getElementById('nav');
const navClose  = document.getElementById('nav-close');

function closeNav(){
  nav.classList.remove('open');
  document.body.classList.remove('menu-open');
  navToggle.setAttribute('aria-expanded','false');
  navToggle.innerHTML = '<i class="bx bx-menu" aria-hidden="true"></i>';
}
navToggle.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  document.body.classList.toggle('menu-open', isOpen);
  navToggle.setAttribute('aria-expanded', String(isOpen));
  navToggle.innerHTML = isOpen ? '<i class="bx bx-x" aria-hidden="true"></i>' : '<i class="bx bx-menu" aria-hidden="true"></i>';
});
navClose?.addEventListener('click', closeNav);
nav.addEventListener('click', (e) => { if(e.target.classList.contains('nav-link')) closeNav(); });

// ---------- Header shrink ----------
const headerEl = document.querySelector('.header');
window.addEventListener('scroll', () => { headerEl.classList.toggle('shrink', window.scrollY > 80); });

// ---------- Active link on scroll ----------
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');
function onScroll(){
  const scrollY = window.pageYOffset;
  sections.forEach(sec => {
    const rect = sec.getBoundingClientRect();
    const top = rect.top + window.scrollY - 120;
    const bottom = top + sec.offsetHeight;
    if(scrollY >= top && scrollY < bottom){
      const id = sec.getAttribute('id');
      navLinks.forEach(a => a.classList.remove('active'));
      document.querySelector(`.nav-link[href="#${id}"]`)?.classList.add('active');
    }
  });
}
window.addEventListener('scroll', onScroll);
onScroll();

// ---------- TypedJS ----------
if (window.Typed) {
  new Typed('.multiple-text', {
    strings: [
      'A center of excellence in technical education',
      'Empowering students for a brighter future.',
      'Learn, innovate, and succeed with us.',
      'Where knowledge meets creativity.'
    ],
    typeSpeed: 80, backSpeed: 60, backDelay: 1000, loop: true
  });
}

// ---------- ScrollReveal (optional) ----------
if (window.ScrollReveal) {
  const sr = ScrollReveal({ distance: '60px', duration: 1200, delay: 150, easing: 'ease', reset: true });
  sr.reveal('.home-content', { origin: 'top' });
  sr.reveal('.about-img', { origin: 'left' });
  sr.reveal('.about-text', { origin: 'right' });
  sr.reveal('.about-card', { interval: 100, origin: 'bottom' });
  sr.reveal('.principal-photo', { origin: 'left' });
  sr.reveal('.principal-text', { origin: 'right' });
  sr.reveal('.service-card', { interval: 80, origin: 'bottom' });
  sr.reveal('.faculty-card', { interval: 80, origin: 'bottom' });
  sr.reveal('.gallery-item', { interval: 80, origin: 'bottom' });
  sr.reveal('.testi-card', { interval: 80, origin: 'bottom' });
  sr.reveal('.contact-form', { origin: 'bottom' });
}

// ---------- Counter ----------
(function counterWhenVisible(){
  const counters = document.querySelectorAll('.counter');
  if(!counters.length) return;
  const runCounter = (el) => {
    const target = +el.getAttribute('data-target') || 0;
    const speed = 30, steps = 100, inc = Math.max(1, Math.ceil(target/steps));
    el.dataset.running = '1';
    (function tick(){
      const current = +el.innerText.replace(/\D/g,'') || 0;
      if(current < target){ el.innerText = String(Math.min(current+inc, target)); setTimeout(tick, speed); }
      else { el.innerText = target + '+'; delete el.dataset.running; }
    })();
  };
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if(entry.isIntersecting && !entry.target.dataset.running){
        if(/\+$/.test(entry.target.textContent)) entry.target.textContent = '0';
        runCounter(entry.target);
      }
    });
  }, { threshold: 0.3 });
  counters.forEach(c => io.observe(c));
})();

// ---------- Lightbox (desktop/mobile safe) ----------
(() => {
  const thumbs   = Array.from(document.querySelectorAll('.gallery-item img'));
  const lightbox = document.getElementById('lightbox');
  const backdrop = document.getElementById('lb-backdrop');
  const stage    = document.getElementById('lb-stage');
  const imgEl    = document.getElementById('lightbox-img');
  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn  = document.getElementById('lb-prev');
  const nextBtn  = document.getElementById('lb-next');
  const loader   = document.getElementById('lb-loader');
  const counter  = document.getElementById('lb-count');

  if (!thumbs.length || !lightbox) return;

  let index = 0, open = false;
  const clamp = (i) => ((i % thumbs.length) + thumbs.length) % thumbs.length;

  function setCount(){ counter && (counter.textContent = `${index+1} / ${thumbs.length}`); }
  function showLoader(on){ loader?.classList.toggle('active', !!on); }
  function preloadAround(i){ [clamp(i+1), clamp(i-1)].forEach(k => { const t = new Image(); t.src = thumbs[k].src; }); }

  function load(i){
    index = clamp(i);
    const src = thumbs[index].src;
    setCount(); showLoader(true);
    imgEl.style.opacity = '0';
    const tmp = new Image();
    tmp.onload = () => {
      imgEl.src = src;
      imgEl.alt = thumbs[index].alt || 'Large View';
      imgEl.decode?.().finally(() => {
        showLoader(false);
        requestAnimationFrame(() => { imgEl.style.opacity = '1'; });
      });
      preloadAround(index);
    };
    tmp.onerror = () => { showLoader(false); imgEl.src = src; imgEl.style.opacity = '1'; };
    tmp.src = src;
  }
  function openAt(i){
    if (open) return; open = true;
    document.body.classList.add('menu-open'); lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden','false');
    load(i);
    closeBtn?.focus();
  }
  function close(){
    if (!open) return; open = false;
    lightbox.classList.remove('open'); lightbox.setAttribute('aria-hidden','true');
    document.body.classList.remove('menu-open'); imgEl.removeAttribute('src');
  }
  const next = () => load(index+1);
  const prev = () => load(index-1);

  // Thumbs open
  thumbs.forEach((t,i) => {
    t.setAttribute('tabindex','0');
    t.addEventListener('click', () => openAt(i));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openAt(i); }
    });
  });

  // Backdrop close
  backdrop?.addEventListener('click', close);

  // Buttons: click + pointerdown guard
  const stopAll = (e) => { e.stopPropagation(); };
  nextBtn?.addEventListener('pointerdown', stopAll);
  prevBtn?.addEventListener('pointerdown', stopAll);
  closeBtn?.addEventListener('pointerdown', stopAll);

  nextBtn?.addEventListener('click', (e) => { e.stopPropagation(); next(); });
  prevBtn?.addEventListener('click', (e) => { e.stopPropagation(); prev(); });
  closeBtn?.addEventListener('click', (e) => { e.stopPropagation(); close(); });

  // Delegation fallback (icon click)
  stage.addEventListener('click', (e) => {
    const n = e.target.closest('#lb-next');
    const p = e.target.closest('#lb-prev');
    if (n) { e.stopPropagation(); next(); }
    if (p) { e.stopPropagation(); prev(); }
  });

  // Keyboard
  document.addEventListener('keydown', (e) => {
    if (!open) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') next();
    else if (e.key === 'ArrowLeft')  prev();
  });

  // Swipe with guard
  let startX = 0, swiping = false;
  stage.addEventListener('pointerdown', (e) => {
    if (!open) return;
    if (e.target.closest('#lb-prev, #lb-next, #lightbox-close')) return;
    swiping = true;
    startX = e.clientX;
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointerup', (e) => {
    if (!open || !swiping) return;
    const dx = e.clientX - startX;
    swiping = false;
    if (Math.abs(dx) > 40) { dx < 0 ? next() : prev(); }
  });
})();

// ---------- Teachers Carousel ----------
(() => {
  const root = document.getElementById('teacherCarousel'); if(!root) return;
  const viewport = root.querySelector('.tc-viewport');
  const track    = root.querySelector('.tc-track');
  const slides   = Array.from(root.querySelectorAll('.tc-slide'));
  const prevBtn  = root.querySelector('.tc-prev');
  const nextBtn  = root.querySelector('.tc-next');
  const dotsWrap = root.querySelector('.tc-dots');

  let current = 0, slidesPerView = 4, slideW = 0, timer = null;
  const GAP = 16, AUTOPLAY = 4000;
  let starts = [];

  function maxIndex(){ return Math.max(0, slides.length - slidesPerView); }
  function buildStarts(){
    starts = [];
    const m = maxIndex();
    for (let i=0;i<=m;i+=slidesPerView) starts.push(i);
    if (starts[starts.length-1] !== m) starts.push(m);
  }
  function nearestStart(idx){
    let b=0, d=1e9; for (const s of starts){ const dd=Math.abs(s-idx); if(dd<d){ b=s; d=dd; } } return b;
  }
  function pageIndex(){
    const i=current;
    for(let p=0;p<starts.length;p++){ const s=starts[p], n=starts[p+1]??Infinity; if(i>=s && i<n) return p; }
    return Math.max(0, starts.length-1);
  }
  function buildDots(){
    dotsWrap.innerHTML=''; const pages = starts.length;
    for(let i=0;i<pages;i++){
      const b=document.createElement('button'); b.type='button'; b.setAttribute('aria-label',`Go to page ${i+1} of ${pages}`);
      if(i===pageIndex()) b.setAttribute('aria-current','true');
      b.addEventListener('click',()=>goToPage(i)); dotsWrap.appendChild(b);
    }
  }
  function updateDots(){
    const dots = dotsWrap.querySelectorAll('button'); const p=pageIndex();
    dots.forEach((d,i)=> i===p ? d.setAttribute('aria-current','true') : d.removeAttribute('aria-current'));
  }
  function clamp(i){ return Math.min(Math.max(i,0), maxIndex()); }
  function snap(i, anim=true){
    current = clamp(i);
    if(!anim) track.style.transition='none';
    const x = -(current * (slideW + GAP));
    track.style.transform = `translateX(${x}px)`;
    if(!anim){ track.offsetHeight; track.style.transition='transform .45s ease'; }
    updateDots();
  }
  function goToPage(p){
    const pages = starts.length; const safe = ((p%pages)+pages)%pages; snap(starts[safe]);
  }
  function next(){ goToPage(pageIndex()+1); }
  function prev(){ goToPage(pageIndex()-1); }

  function compute(){
    const vw = viewport.clientWidth;
    slidesPerView = vw>=1100?4: vw>=900?3: vw>=620?2: 1;
    slideW = (vw - (slidesPerView-1)*GAP)/slidesPerView;
    slides.forEach(s=> s.style.width = `${slideW}px`);
    buildStarts(); buildDots(); current = nearestStart(current); snap(current,false);
  }

  function play(){ stop(); timer=setInterval(next, AUTOPLAY); }
  function stop(){ if(timer){ clearInterval(timer); timer=null; } }

  nextBtn?.addEventListener('click', next);
  prevBtn?.addEventListener('click', prev);
  window.addEventListener('resize', compute, { passive:true });
  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', play);
  root.addEventListener('focusin', stop);
  root.addEventListener('focusout', (e)=>{ if(!root.contains(e.relatedTarget)) play(); });

  let startX=0, dragging=false, lastX=0;
  viewport.addEventListener('pointerdown', (e)=>{
    dragging=true; startX=e.clientX; lastX=0; track.style.transition='none'; viewport.setPointerCapture(e.pointerId); stop();
  });
  viewport.addEventListener('pointermove', (e)=>{
    if(!dragging) return; const dx=e.clientX-startX; lastX=dx;
    const x=-(current*(slideW+GAP))+dx; track.style.transform=`translateX(${x}px)`;
  });
  const end=()=>{ if(!dragging) return; dragging=false; track.style.transition='transform .45s ease';
    if(Math.abs(lastX)>slideW*0.25){ lastX<0?next():prev(); } else { snap(nearestStart(current)); } play();
  };
  viewport.addEventListener('pointerup', end);
  viewport.addEventListener('pointercancel', end);
  viewport.addEventListener('pointerleave', end);

  root.addEventListener('keydown', (e)=>{
    if(e.key==='ArrowRight' || e.key==='PageDown'){ e.preventDefault(); next(); }
    else if(e.key==='ArrowLeft' || e.key==='PageUp'){ e.preventDefault(); prev(); }
    else if(e.key==='Home'){ e.preventDefault(); goToPage(0); }
    else if(e.key==='End'){ e.preventDefault(); goToPage(starts.length-1); }
  });

  compute(); play();
})();

// ---------- Contact form -> Gmail (Google Apps Script) ----------
(() => {
  const form = document.getElementById('contactForm');
  const msg  = document.getElementById('msg');
  const btn  = document.getElementById('contactSubmit');

  // ⛳ এখানে তোমার Apps Script Web App URL বসাও
  const GAS_URL = 'https://script.google.com/macros/s/AKfycbzWPUR_9w9zaqrNgQVvY8kOIoN0E3UV5cA1PvbORk0C6a9GMN163fIxObxadONFQBDL/exec';

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.website && form.website.value.trim() !== '') return; // honeypot

    // UI state
    btn.disabled = true;
    const oldText = btn.textContent;
    btn.textContent = 'Sending...';
    msg.textContent = '';

    try {
      const fd = new FormData(form);
      const res = await fetch(GAS_URL, { method: 'POST', body: fd });

      // robust parse (json/text)
      const ct = res.headers.get('content-type') || '';
      let ok = false, errText = '';

      if (ct.includes('application/json')) {
        const data = await res.json();
        ok = !!data.ok;
        errText = data.error || '';
      } else {
        const text = await res.text();
        ok = res.ok && /ok\s*[:=]\s*true/i.test(text);
        if (!ok && ct.includes('text/html')) {
          errText = 'Web app access/login page returned (fix deployment access).';
        }
      }

      if (ok) {
        msg.textContent = 'Thanks! Your message has been sent.';
        form.reset();
      } else {
        throw new Error(errText || 'Failed to send. Check Web App access.');
      }
    } catch (err) {
      console.error(err);
      msg.textContent = 'Sorry, something went wrong. Please try again.';
    } finally {
      btn.disabled = false;
      btn.textContent = oldText;
      setTimeout(() => { msg.textContent = ''; }, 4000);
    }
  });
})();
