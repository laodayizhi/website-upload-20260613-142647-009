(function () {
    function qs(selector, root) {
        return (root || document).querySelector(selector);
    }

    function qsa(selector, root) {
        return Array.prototype.slice.call((root || document).querySelectorAll(selector));
    }

    function initMenu() {
        var button = qs('.menu-toggle');
        var nav = qs('.mobile-nav');
        if (!button || !nav) {
            return;
        }
        button.addEventListener('click', function () {
            var open = nav.classList.toggle('open');
            button.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
    }

    function initHero() {
        var slider = qs('.hero-slider');
        if (!slider) {
            return;
        }
        var slides = qsa('.hero-slide', slider);
        var dots = qsa('.hero-dot', slider);
        var prev = qs('.hero-arrow.prev', slider);
        var next = qs('.hero-arrow.next', slider);
        if (!slides.length) {
            return;
        }
        var index = 0;
        function show(nextIndex) {
            index = (nextIndex + slides.length) % slides.length;
            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle('active', slideIndex === index);
            });
            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle('active', dotIndex === index);
            });
        }
        if (prev) {
            prev.addEventListener('click', function () {
                show(index - 1);
            });
        }
        if (next) {
            next.addEventListener('click', function () {
                show(index + 1);
            });
        }
        dots.forEach(function (dot, dotIndex) {
            dot.addEventListener('click', function () {
                show(dotIndex);
            });
        });
        window.setInterval(function () {
            show(index + 1);
        }, 5200);
        show(0);
    }

    function initSearchForms() {
        qsa('.search-form').forEach(function (form) {
            form.addEventListener('submit', function (event) {
                event.preventDefault();
                var input = qs('input[name="q"]', form);
                var value = input ? input.value.trim() : '';
                var target = form.getAttribute('action') || './search.html';
                window.location.href = value ? target + '?q=' + encodeURIComponent(value) : target;
            });
        });
    }

    function initFilters() {
        var bar = qs('.filter-bar');
        var grid = qs('.filter-grid');
        if (!bar || !grid) {
            return;
        }
        var input = qs('[data-filter="keyword"]', bar);
        var year = qs('[data-filter="year"]', bar);
        var type = qs('[data-filter="type"]', bar);
        var region = qs('[data-filter="region"]', bar);
        var empty = qs('.empty-state');
        var cards = qsa('.movie-card', grid);
        var params = new URLSearchParams(window.location.search);
        var query = params.get('q') || '';
        if (input && query) {
            input.value = query;
        }
        function valueOf(node) {
            return node ? node.value.trim().toLowerCase() : '';
        }
        function apply() {
            var keyword = valueOf(input);
            var yearValue = valueOf(year);
            var typeValue = valueOf(type);
            var regionValue = valueOf(region);
            var visible = 0;
            cards.forEach(function (card) {
                var text = (card.getAttribute('data-text') || '').toLowerCase();
                var cardYear = (card.getAttribute('data-year') || '').toLowerCase();
                var cardType = (card.getAttribute('data-type') || '').toLowerCase();
                var cardRegion = (card.getAttribute('data-region') || '').toLowerCase();
                var match = true;
                if (keyword && text.indexOf(keyword) === -1) {
                    match = false;
                }
                if (yearValue && cardYear !== yearValue) {
                    match = false;
                }
                if (typeValue && cardType.indexOf(typeValue) === -1) {
                    match = false;
                }
                if (regionValue && cardRegion.indexOf(regionValue) === -1) {
                    match = false;
                }
                card.classList.toggle('hide-card', !match);
                if (match) {
                    visible += 1;
                }
            });
            if (empty) {
                empty.style.display = visible ? 'none' : 'block';
            }
        }
        [input, year, type, region].forEach(function (node) {
            if (node) {
                node.addEventListener('input', apply);
                node.addEventListener('change', apply);
            }
        });
        apply();
    }

    function initMoviePlayer(src) {
        var video = document.getElementById('movie-player');
        var overlay = document.querySelector('.play-overlay');
        if (!video || !src) {
            return;
        }
        var attached = false;
        var hlsInstance = null;
        function attach() {
            if (attached) {
                return;
            }
            attached = true;
            if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = src;
            } else if (window.Hls && window.Hls.isSupported()) {
                hlsInstance = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true
                });
                hlsInstance.loadSource(src);
                hlsInstance.attachMedia(video);
            } else {
                video.src = src;
            }
        }
        function play() {
            attach();
            if (overlay) {
                overlay.classList.add('is-hidden');
            }
            var result = video.play();
            if (result && typeof result.catch === 'function') {
                result.catch(function () {});
            }
        }
        if (overlay) {
            overlay.addEventListener('click', play);
        }
        video.addEventListener('click', function () {
            if (video.paused) {
                play();
            }
        });
        window.addEventListener('beforeunload', function () {
            if (hlsInstance) {
                hlsInstance.destroy();
            }
        });
    }

    window.initMoviePlayer = initMoviePlayer;

    document.addEventListener('DOMContentLoaded', function () {
        initMenu();
        initHero();
        initSearchForms();
        initFilters();
    });
})();
