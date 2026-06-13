(function () {
  var header = document.querySelector('[data-header]');
  var menuToggle = document.querySelector('[data-menu-toggle]');
  var mobilePanel = document.querySelector('[data-mobile-panel]');

  function onScroll() {
    if (!header) {
      return;
    }
    if (window.scrollY > 80) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (menuToggle && mobilePanel) {
    menuToggle.addEventListener('click', function () {
      mobilePanel.classList.toggle('is-open');
    });
  }

  document.querySelectorAll('[data-global-search]').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      var input = form.querySelector('input[name="q"]');
      var value = input ? input.value.trim() : '';
      if (!value) {
        event.preventDefault();
        window.location.href = 'search.html';
      }
    });
  });

  var slides = Array.prototype.slice.call(document.querySelectorAll('[data-hero-slide]'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('[data-hero-dot]'));
  var prevButton = document.querySelector('[data-hero-prev]');
  var nextButton = document.querySelector('[data-hero-next]');
  var heroIndex = 0;
  var heroTimer = null;

  function showSlide(index) {
    if (!slides.length) {
      return;
    }
    heroIndex = (index + slides.length) % slides.length;
    slides.forEach(function (slide, current) {
      slide.classList.toggle('is-active', current === heroIndex);
    });
    dots.forEach(function (dot, current) {
      dot.classList.toggle('is-active', current === heroIndex);
    });
  }

  function nextSlide() {
    showSlide(heroIndex + 1);
  }

  function restartHero() {
    if (heroTimer) {
      window.clearInterval(heroTimer);
    }
    if (slides.length > 1) {
      heroTimer = window.setInterval(nextSlide, 5200);
    }
  }

  if (slides.length) {
    showSlide(0);
    restartHero();
    if (prevButton) {
      prevButton.addEventListener('click', function () {
        showSlide(heroIndex - 1);
        restartHero();
      });
    }
    if (nextButton) {
      nextButton.addEventListener('click', function () {
        nextSlide();
        restartHero();
      });
    }
    dots.forEach(function (dot, index) {
      dot.addEventListener('click', function () {
        showSlide(index);
        restartHero();
      });
    });
  }

  document.querySelectorAll('[data-filter-scope]').forEach(function (scope) {
    var queryInput = scope.querySelector('[data-filter-query]');
    var yearSelect = scope.querySelector('[data-filter-year]');
    var typeSelect = scope.querySelector('[data-filter-type]');
    var cards = Array.prototype.slice.call(scope.querySelectorAll('.movie-card'));
    var empty = scope.querySelector('[data-empty-state]');

    function applyFilter() {
      var query = queryInput ? queryInput.value.trim().toLowerCase() : '';
      var year = yearSelect ? yearSelect.value : '';
      var type = typeSelect ? typeSelect.value : '';
      var visible = 0;

      cards.forEach(function (card) {
        var text = [
          card.getAttribute('data-title'),
          card.getAttribute('data-region'),
          card.getAttribute('data-genre'),
          card.getAttribute('data-tags'),
          card.getAttribute('data-type')
        ].join(' ').toLowerCase();
        var matchesQuery = !query || text.indexOf(query) !== -1;
        var matchesYear = !year || card.getAttribute('data-year') === year;
        var matchesType = !type || card.getAttribute('data-type').indexOf(type) !== -1;
        var matches = matchesQuery && matchesYear && matchesType;
        card.style.display = matches ? '' : 'none';
        if (matches) {
          visible += 1;
        }
      });

      if (empty) {
        empty.classList.toggle('is-visible', visible === 0);
      }
    }

    [queryInput, yearSelect, typeSelect].forEach(function (control) {
      if (control) {
        control.addEventListener('input', applyFilter);
        control.addEventListener('change', applyFilter);
      }
    });
    applyFilter();
  });

  function escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, function (char) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      }[char];
    });
  }

  function resultCard(movie) {
    var tags = (movie.tags || []).slice(0, 3).map(function (tag) {
      return '<span>' + escapeHtml(tag) + '</span>';
    }).join('');
    return [
      '<article class="movie-card">',
      '<a class="poster-link" href="' + escapeHtml(movie.file) + '" aria-label="' + escapeHtml(movie.title) + '">',
      '<img src="' + escapeHtml(movie.cover) + '" alt="' + escapeHtml(movie.title) + '" loading="lazy">',
      '<span class="poster-glow"></span><span class="play-chip">▶</span>',
      '</a>',
      '<div class="movie-card-body">',
      '<a class="movie-title" href="' + escapeHtml(movie.file) + '">' + escapeHtml(movie.title) + '</a>',
      '<p class="movie-meta">' + escapeHtml(movie.year) + ' · ' + escapeHtml(movie.region) + ' · ' + escapeHtml(movie.type) + '</p>',
      '<p class="movie-desc">' + escapeHtml(movie.oneLine) + '</p>',
      '<div class="tag-row">' + tags + '</div>',
      '</div>',
      '</article>'
    ].join('');
  }

  var searchResults = document.querySelector('[data-search-results]');
  var searchInput = document.querySelector('[data-search-page-input]');
  var searchEmpty = document.querySelector('[data-search-empty]');
  var searchSelect = document.querySelector('[data-search-type]');

  function renderSearch() {
    if (!searchResults || !window.SEARCH_INDEX) {
      return;
    }
    var params = new URLSearchParams(window.location.search);
    var initial = params.get('q') || '';
    if (searchInput && searchInput.value === '') {
      searchInput.value = initial;
    }
    var query = searchInput ? searchInput.value.trim().toLowerCase() : initial.toLowerCase();
    var type = searchSelect ? searchSelect.value : '';
    var list = window.SEARCH_INDEX.filter(function (movie) {
      var text = [movie.title, movie.region, movie.type, movie.year, movie.genre, movie.tagsText, movie.oneLine].join(' ').toLowerCase();
      var matchesQuery = !query || text.indexOf(query) !== -1;
      var matchesType = !type || movie.type.indexOf(type) !== -1;
      return matchesQuery && matchesType;
    }).slice(0, 240);
    searchResults.innerHTML = list.map(resultCard).join('');
    if (searchEmpty) {
      searchEmpty.classList.toggle('is-visible', list.length === 0);
    }
  }

  if (searchResults) {
    if (searchInput) {
      searchInput.addEventListener('input', renderSearch);
    }
    if (searchSelect) {
      searchSelect.addEventListener('change', renderSearch);
    }
    renderSearch();
  }
})();
