document.addEventListener('DOMContentLoaded', () => {
  const menuButton = document.querySelector('[data-menu-toggle]');
  const menu = document.querySelector('[data-menu]');
  if (menuButton && menu) {
    menuButton.addEventListener('click', () => {
      const isOpen = menu.classList.toggle('is-open');
      menuButton.classList.toggle('is-open', isOpen);
      menuButton.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  const filterButton = document.querySelector('[data-filter-toggle]');
  const filters = document.querySelector('[data-filters]');
  if (filterButton && filters) {
    filterButton.addEventListener('click', () => filters.classList.toggle('is-open'));
  }

  const suggestionNode = document.getElementById('search-suggestions-data');
  const suggestions = suggestionNode ? JSON.parse(suggestionNode.textContent || '[]') : [];
  document.querySelectorAll('[data-autocomplete]').forEach(input => {
    const shell = document.createElement('div');
    shell.className = 'autocomplete-shell';
    input.parentNode.insertBefore(shell, input);
    shell.appendChild(input);
    const panel = document.createElement('div');
    panel.className = 'autocomplete-panel';
    panel.hidden = true;
    shell.appendChild(panel);

    const renderSuggestions = () => {
      const value = input.value.trim().toLowerCase();
      const matches = suggestions
        .filter(item => item.label.toLowerCase().includes(value))
        .slice(0, value ? 7 : 5);
      panel.innerHTML = matches.map(item => `<a href="${item.href}"><span>${item.type}</span><strong>${item.label}</strong></a>`).join('');
      panel.hidden = matches.length === 0 || (!value && document.activeElement !== input);
    };

    input.addEventListener('input', renderSuggestions);
    input.addEventListener('focus', renderSuggestions);
    document.addEventListener('click', event => {
      if (!shell.contains(event.target)) panel.hidden = true;
    });
  });

  document.querySelectorAll('.wish').forEach(button => {
    button.addEventListener('click', () => {
      button.classList.toggle('is-saved');
      button.setAttribute('aria-pressed', button.classList.contains('is-saved') ? 'true' : 'false');
    });
  });

  document.querySelectorAll('.project-showcase').forEach(showcase => {
    const track = showcase.querySelector('.portal-card-track');
    const left = showcase.querySelector('.carousel-nav.left');
    const right = showcase.querySelector('.carousel-nav.right');
    if (!track || !left || !right) return;
    left.addEventListener('click', () => track.scrollBy({ left: -320, behavior: 'smooth' }));
    right.addEventListener('click', () => track.scrollBy({ left: 320, behavior: 'smooth' }));
  });

  document.querySelectorAll('[data-hero-slider]').forEach(slider => {
    const slides = Array.from(slider.querySelectorAll('[data-hero-slide]'));
    const dots = Array.from(slider.querySelectorAll('[data-hero-dot]'));
    const previous = slider.querySelector('[data-hero-prev]');
    const next = slider.querySelector('[data-hero-next]');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let current = 0;
    let timer;

    if (slides.length < 2) return;

    const showSlide = index => {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, slideIndex) => slide.classList.toggle('is-active', slideIndex === current));
      dots.forEach((dot, dotIndex) => dot.classList.toggle('is-active', dotIndex === current));
    };

    const start = () => {
      if (reduceMotion) return;
      window.clearInterval(timer);
      timer = window.setInterval(() => showSlide(current + 1), 4800);
    };

    const pause = () => window.clearInterval(timer);

    previous?.addEventListener('click', event => {
      event.preventDefault();
      showSlide(current - 1);
      start();
    });

    next?.addEventListener('click', event => {
      event.preventDefault();
      showSlide(current + 1);
      start();
    });

    dots.forEach(dot => {
      dot.addEventListener('click', event => {
        event.preventDefault();
        showSlide(Number(dot.dataset.heroDot));
        start();
      });
    });

    slider.addEventListener('mouseenter', pause);
    slider.addEventListener('mouseleave', start);
    start();
  });

  const lightbox = document.querySelector('[data-lightbox]');
  if (lightbox) {
    const lightboxImage = lightbox.querySelector('[data-lightbox-image]');
    const closeButton = lightbox.querySelector('[data-lightbox-close]');
    const closeLightbox = () => {
      lightbox.hidden = true;
      document.body.classList.remove('has-lightbox');
    };

    document.querySelectorAll('[data-lightbox-src]').forEach(trigger => {
      trigger.addEventListener('click', () => {
        lightboxImage.src = trigger.getAttribute('data-lightbox-src');
        lightboxImage.alt = trigger.getAttribute('data-lightbox-alt') || 'Property gallery image';
        lightbox.hidden = false;
        document.body.classList.add('has-lightbox');
      });
    });

    closeButton?.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', event => {
      if (event.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !lightbox.hidden) closeLightbox();
    });
  }

  document.querySelectorAll('[data-tab-target]').forEach(button => {
    button.addEventListener('click', () => {
      const panel = document.getElementById(button.dataset.tabTarget);
      if (!panel) return;
      const scope = button.closest('.detail-section') || document;
      scope.querySelectorAll('[data-tab-target]').forEach(item => item.classList.toggle('active', item === button));
      scope.querySelectorAll('[data-tab-panel]').forEach(item => item.classList.toggle('active', item === panel));
    });
  });

  document.querySelectorAll('[data-modal-open]').forEach(button => {
    button.addEventListener('click', () => {
      const modal = document.getElementById(button.dataset.modalOpen);
      if (!modal) return;
      modal.hidden = false;
      document.body.classList.add('has-lightbox');
    });
  });

  document.querySelectorAll('.lead-modal').forEach(modal => {
    const close = () => {
      modal.hidden = true;
      document.body.classList.remove('has-lightbox');
    };
    modal.querySelector('[data-modal-close]')?.addEventListener('click', close);
    modal.addEventListener('click', event => {
      if (event.target === modal) close();
    });
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    document.querySelectorAll('.lead-modal:not([hidden])').forEach(modal => {
      modal.hidden = true;
      document.body.classList.remove('has-lightbox');
    });
  });

  const propertyPage = document.querySelector('[data-current-property]');
  if (propertyPage) {
    const viewed = JSON.parse(window.localStorage.getItem('kothiwalaRecentViews') || '[]')
      .filter(item => item.slug !== propertyPage.dataset.currentProperty);
    viewed.unshift({
      slug: propertyPage.dataset.currentProperty,
      title: propertyPage.dataset.currentPropertyTitle,
      image: propertyPage.dataset.currentPropertyImage
    });
    window.localStorage.setItem('kothiwalaRecentViews', JSON.stringify(viewed.slice(0, 4)));
  }

  const recentViews = JSON.parse(window.localStorage.getItem('kothiwalaRecentViews') || '[]');
  if (recentViews.length && !propertyPage) {
    const rail = document.createElement('aside');
    rail.className = 'recent-view-rail';
    rail.innerHTML = `<button type="button" aria-label="Close recently viewed">x</button><p>Recently viewed</p>${recentViews.slice(0, 3).map(item => `<a href="/property/${item.slug}"><img src="${item.image}" alt="${item.title}"><span>${item.title}</span></a>`).join('')}`;
    document.body.appendChild(rail);
    rail.querySelector('button').addEventListener('click', () => rail.remove());
  }

  const storedCompare = JSON.parse(window.localStorage.getItem('kothiwalaCompare') || '[]');
  const compareSet = new Set(storedCompare.slice(0, 3));
  const compareBar = document.createElement('div');
  compareBar.className = 'compare-bar';
  compareBar.innerHTML = '<span></span><a class="btn btn-gold" href="/compare">Compare Projects</a><button type="button" aria-label="Clear comparison">Clear</button>';
  document.body.appendChild(compareBar);
  const syncCompare = () => {
    const values = Array.from(compareSet).slice(0, 3);
    window.localStorage.setItem('kothiwalaCompare', JSON.stringify(values));
    compareBar.classList.toggle('is-visible', values.length > 0);
    compareBar.querySelector('span').textContent = `${values.length} project${values.length === 1 ? '' : 's'} selected`;
    compareBar.querySelector('a').href = `/compare?properties=${values.join(',')}`;
    document.querySelectorAll('[data-compare]').forEach(button => {
      const active = compareSet.has(button.getAttribute('data-compare'));
      button.classList.toggle('is-active', active);
      button.textContent = button.classList.contains('icon-action') ? (active ? 'Added' : '+') : (active ? 'Added' : 'Compare');
    });
  };
  compareBar.querySelector('button').addEventListener('click', () => {
    compareSet.clear();
    syncCompare();
  });
  document.querySelectorAll('[data-compare]').forEach(button => {
    button.addEventListener('click', () => {
      const slug = button.getAttribute('data-compare');
      if (compareSet.has(slug)) {
        compareSet.delete(slug);
      } else if (compareSet.size < 3) {
        compareSet.add(slug);
      } else {
        compareSet.delete(Array.from(compareSet)[0]);
        compareSet.add(slug);
      }
      syncCompare();
    });
  });
  syncCompare();

  const selects = document.querySelectorAll('.filters select');
  const params = new URLSearchParams(window.location.search);
  selects.forEach(select => {
    if (params.get(select.name)) select.value = params.get(select.name);
  });

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', event => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
});
