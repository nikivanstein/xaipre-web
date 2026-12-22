(() => {
  'use strict';
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Keep the copyright year current between site builds.
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  // Sections fade up, and progress bars fill, when scrolled into view.
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -10% 0px' });
  $$('[data-reveal]').forEach((el) => observer.observe(el));

  // The header hides on the way down and returns on the way up.
  const header = document.querySelector('.site-header');
  const toTop = document.querySelector('.to-top');
  let lastY = scrollY;
  const onScroll = () => {
    const y = Math.max(scrollY, 0);
    if (Math.abs(y - lastY) > 4 || y < 150) {
      header.classList.toggle('is-hidden', y > lastY && y > 150);
      lastY = y;
    }
    toTop.classList.toggle('is-visible', y > 250);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Full-screen menu and search.
  const close = (dialog) => {
    if (reducedMotion) return dialog.close();
    dialog.classList.add('is-closing');
    setTimeout(() => dialog.close(), 430);
  };
  $$('[data-open]').forEach((button) => button.addEventListener('click', () => {
    document.getElementById(button.dataset.open).showModal();
    document.documentElement.classList.add('no-scroll');
  }));
  $$('.overlay').forEach((dialog) => {
    dialog.querySelector('[data-close]').addEventListener('click', () => close(dialog));
    dialog.addEventListener('cancel', (event) => { event.preventDefault(); close(dialog); });
    dialog.addEventListener('close', () => {
      dialog.classList.remove('is-closing');
      document.documentElement.classList.remove('no-scroll');
    });
  });

  // Carousels: scrolling is native, this adds dots and optional autoplay.
  $$('[data-carousel]').forEach((carousel) => {
    const track = carousel.querySelector('.carousel__track');
    const dots = document.createElement('div');
    dots.className = 'carousel__dots';
    carousel.append(dots);
    let pages = 0;

    const maxScroll = () => track.scrollWidth - track.clientWidth;
    const current = () => (maxScroll() > 0 ? Math.round((track.scrollLeft / maxScroll()) * (pages - 1)) : 0);
    const goTo = (page) => track.scrollTo({
      left: pages > 1 ? (maxScroll() * page) / (pages - 1) : 0,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
    const mark = () => [...dots.children].forEach((dot, i) => {
      if (i === current()) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    const build = () => {
      const perPage = Number(getComputedStyle(carousel).getPropertyValue('--items'));
      const count = Math.ceil(track.children.length / perPage);
      if (count === pages) return;
      pages = count;
      dots.replaceChildren(...Array.from({ length: pages > 1 ? pages : 0 }, (_, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', `Go to slide ${i + 1} of ${pages}`);
        dot.addEventListener('click', () => goTo(i));
        return dot;
      }));
      mark();
    };
    build();
    addEventListener('resize', build);
    track.addEventListener('scroll', mark, { passive: true });

    if (carousel.dataset.autoplay && !reducedMotion) {
      let onScreen = false;
      let touched = false;
      new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; }).observe(carousel);
      carousel.addEventListener('pointerdown', () => { touched = true; });
      setInterval(() => {
        if (!onScreen || touched || document.hidden || carousel.matches(':hover, :focus-within')) return;
        goTo((current() + 1) % pages);
      }, Number(carousel.dataset.autoplay));
    }
  });

  // Lightbox for photo galleries.
  const photos = $$('[data-lightbox]');
  if (photos.length) {
    const box = document.createElement('dialog');
    box.className = 'lightbox';
    box.setAttribute('aria-label', 'Photo');
    box.innerHTML = '<img alt="">'
      + '<button type="button" class="lightbox__prev" aria-label="Previous photo">&#8249;</button>'
      + '<button type="button" class="lightbox__next" aria-label="Next photo">&#8250;</button>'
      + '<button type="button" class="lightbox__close" aria-label="Close">&times;</button>';
    document.body.append(box);
    const image = box.querySelector('img');
    let index = 0;
    const show = (i) => {
      index = (i + photos.length) % photos.length;
      image.src = photos[index].href;
      image.alt = photos[index].querySelector('img').alt;
    };
    photos.forEach((photo, i) => photo.addEventListener('click', (event) => {
      event.preventDefault();
      show(i);
      box.showModal();
    }));
    box.addEventListener('click', (event) => {
      if (event.target.matches('.lightbox__prev')) show(index - 1);
      else if (event.target.matches('.lightbox__next')) show(index + 1);
      else if (event.target !== image) box.close();
    });
    box.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') show(index - 1);
      if (event.key === 'ArrowRight') show(index + 1);
    });
  }

  // Search page.
  const results = document.getElementById('search-results');
  const query = new URLSearchParams(location.search).get('s')?.trim();
  if (results && query) {
    const status = document.getElementById('search-status');
    $$('.search-box input').forEach((input) => { input.value = query; });
    fetch(results.dataset.index).then((response) => {
      if (!response.ok) throw new Error(response.status);
      return response.json();
    }).then((docs) => {
      const words = query.toLowerCase().split(/\s+/);
      const hits = docs.filter((doc) => {
        const text = `${doc.title} ${doc.text}`.toLowerCase();
        return words.every((word) => text.includes(word));
      });
      status.textContent = `${hits.length} result${hits.length === 1 ? '' : 's'} for “${query}”`;
      results.replaceChildren(...hits.map((doc) => {
        const article = document.createElement('article');
        article.className = 'post-box';
        const heading = document.createElement('h2');
        const link = document.createElement('a');
        link.href = doc.url;
        link.textContent = doc.title;
        heading.append(link);
        const text = document.createElement('p');
        text.textContent = doc.text.length > 220 ? `${doc.text.slice(0, 220)}…` : doc.text;
        article.append(heading, text);
        return article;
      }));
    }).catch(() => { status.textContent = 'Search is unavailable right now. Please try again later.'; });
  }
})();
