/* ==========================================================================
   Eternize Odontologia — interações da página
   ========================================================================== */
(() => {
  'use strict';

  /* ------------------------------------------------------------------
     CONFIGURAÇÃO — altere aqui os dados de contato da clínica
     ------------------------------------------------------------------ */
  const CONFIG = {
    // Número do WhatsApp só com dígitos: DDI (55) + DDD + número. Ex.: 5554999998888
    whatsapp: '5554900000000',
    // Mensagem padrão dos botões "Agendar"
    whatsappMessage: 'Olá! Gostaria de agendar uma avaliação na Eternize Odontologia.',
    // Intervalo do carrossel de depoimentos (ms)
    autoplay: 7000,
  };

  const root = document.documentElement;
  const body = document.body;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const waUrl = (message = CONFIG.whatsappMessage) =>
    `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;

  /* ---------- Links de WhatsApp ---------- */
  $$('[data-whatsapp]').forEach((link) => {
    link.href = waUrl(link.dataset.whatsapp || CONFIG.whatsappMessage);
    link.target = '_blank';
    link.rel = 'noopener';
  });

  /* ---------- Preloader ---------- */
  let loaded = false;
  const finishLoading = () => {
    if (loaded) return;
    loaded = true;
    root.classList.add('is-loaded');
  };
  if (document.readyState === 'complete') {
    setTimeout(finishLoading, reduceMotion ? 0 : 600);
  } else {
    window.addEventListener('load', () => setTimeout(finishLoading, reduceMotion ? 0 : 900));
  }
  setTimeout(finishLoading, 3200); // garantia caso algum recurso externo demore

  /* ---------- Header, barra de progresso, parallax ---------- */
  const header = $('.header');
  const progress = $('.scroll-progress');
  const heroImg = $('.hero__frame img');
  const journeyWrap = $('.journey__wrap');
  const journeyLine = $('.journey__line');
  const steps = $$('.step');

  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;

    header.classList.toggle('is-scrolled', y > 40);
    body.classList.toggle('show-float', y > window.innerHeight * 0.6);
    progress.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);

    if (heroImg && !reduceMotion && y < window.innerHeight * 1.2) {
      heroImg.style.translate = `0 ${(y * 0.12).toFixed(1)}px`;
    }

    // Linha da jornada preenchendo conforme a rolagem
    if (journeyWrap && window.innerWidth > 980) {
      const rect = journeyWrap.getBoundingClientRect();
      const start = window.innerHeight * 0.85;
      const p = Math.min(Math.max((start - rect.top) / (rect.height + window.innerHeight * 0.35), 0), 1);
      journeyLine.style.setProperty('--progress', p.toFixed(3));
      steps.forEach((step, i) => step.classList.toggle('is-active', p >= i / steps.length + 0.02));
    }
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  // Em telas menores a jornada usa destaque por etapa visível
  if ('IntersectionObserver' in window) {
    const stepObserver = new IntersectionObserver((entries) => {
      if (window.innerWidth > 980) return;
      entries.forEach((entry) => entry.target.classList.toggle('is-active', entry.isIntersecting));
    }, { rootMargin: '-35% 0px -35% 0px' });
    steps.forEach((s) => stepObserver.observe(s));
  }

  /* ---------- Menu mobile ---------- */
  const toggle = $('.menu-toggle');
  const nav = $('#nav');
  const setMenu = (open) => {
    root.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  };
  toggle.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  $$('a', nav).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('menu-open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 1180) setMenu(false);
  });

  /* ---------- Link ativo no menu ---------- */
  const navLinks = $$('.nav__link');
  const sections = navLinks
    .map((link) => $(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) =>
          link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`)
        );
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => navObserver.observe(s));
  }

  /* ---------- Revelação ao rolar ---------- */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Carrossel de depoimentos ---------- */
  const slider = $('.slider');
  if (slider) {
    const slides = $$('.slide', slider);
    const dotsWrap = $('.slider__dots', slider);
    let current = 0;
    let timer = null;

    slider.style.setProperty('--autoplay', `${CONFIG.autoplay}ms`);

    const dots = slides.map((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'slider__dot';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Depoimento ${i + 1}`);
      dot.addEventListener('click', () => { go(i); restart(); });
      dotsWrap.appendChild(dot);
      return dot;
    });

    function go(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((s, i) => {
        const active = i === current;
        s.classList.toggle('is-active', active);
        s.setAttribute('aria-hidden', String(!active));
      });
      dots.forEach((d, i) => {
        d.classList.remove('is-active');
        d.setAttribute('aria-selected', String(i === current));
      });
      // reinicia a animação da barrinha do ponto ativo
      void dots[current].offsetWidth;
      dots[current].classList.add('is-active');
    }

    function start() {
      if (reduceMotion) return;
      stop();
      timer = setInterval(() => go(current + 1), CONFIG.autoplay);
    }
    function stop() { clearInterval(timer); }
    function restart() { stop(); start(); }

    $('[data-slide="prev"]', slider).addEventListener('click', () => { go(current - 1); restart(); });
    $('[data-slide="next"]', slider).addEventListener('click', () => { go(current + 1); restart(); });

    const pause = () => { slider.classList.add('is-paused'); stop(); };
    const resume = () => { slider.classList.remove('is-paused'); start(); };
    slider.addEventListener('mouseenter', pause);
    slider.addEventListener('mouseleave', resume);
    slider.addEventListener('focusin', pause);
    slider.addEventListener('focusout', resume);

    // Gesto de arrastar (touch)
    let startX = null;
    slider.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) { go(current + (dx < 0 ? 1 : -1)); restart(); }
      startX = null;
    });

    go(0);
    start();
  }

  /* ---------- FAQ (acordeão) ---------- */
  const accButtons = $$('.acc-item__btn');
  accButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.acc-item');
      const willOpen = !item.classList.contains('is-open');
      accButtons.forEach((other) => {
        other.setAttribute('aria-expanded', 'false');
        other.closest('.acc-item').classList.remove('is-open');
      });
      if (willOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- Formulário → WhatsApp ---------- */
  const form = $('#form-agendamento');
  if (form) {
    const phone = $('#telefone', form);
    const feedback = $('.form__feedback', form);

    // Máscara (54) 99999-9999
    phone.addEventListener('input', () => {
      const d = phone.value.replace(/\D/g, '').slice(0, 11);
      let out = d;
      if (d.length > 2) out = `(${d.slice(0, 2)}) ${d.slice(2)}`;
      if (d.length > 7) out = `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
      phone.value = out;
    });

    const setError = (input, message) => {
      const field = input.closest('.field');
      const error = field
        ? $('.field__error', field)
        : $('.field__error--consent', form);
      if (field) field.classList.toggle('is-invalid', Boolean(message));
      if (error) error.textContent = message || '';
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = $('#nome', form);
      const tratamento = $('#tratamento', form);
      const mensagem = $('#mensagem', form);
      const consent = $('#consentimento', form);
      let valid = true;

      if (nome.value.trim().length < 2) { setError(nome, 'Informe seu nome.'); valid = false; } else setError(nome);
      const digits = phone.value.replace(/\D/g, '');
      if (digits.length < 10) { setError(phone, 'Informe um WhatsApp válido com DDD.'); valid = false; } else setError(phone);
      if (!consent.checked) { setError(consent, 'É preciso concordar para continuar.'); valid = false; } else setError(consent);

      if (!valid) {
        feedback.textContent = '';
        const firstInvalid = form.querySelector('.is-invalid input') || (!consent.checked && consent);
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const lines = [
        `Olá! Meu nome é ${nome.value.trim()}.`,
        'Gostaria de agendar uma avaliação na Eternize Odontologia.',
        `Tratamento de interesse: ${tratamento.value}`,
        `Meu WhatsApp: ${phone.value}`,
      ];
      if (mensagem.value.trim()) lines.push(`Mensagem: ${mensagem.value.trim()}`);

      window.open(waUrl(lines.join('\n')), '_blank', 'noopener');
      feedback.textContent = 'Perfeito! Abrimos o WhatsApp com sua mensagem pronta.';
      form.reset();
    });
  }

  /* ---------- Ano no rodapé ---------- */
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
