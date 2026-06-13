(function () {
    const menuToggle = document.querySelector("[data-menu-toggle]");
    const mobileNav = document.querySelector("[data-mobile-nav]");

    if (menuToggle && mobileNav) {
        menuToggle.addEventListener("click", function () {
            mobileNav.classList.toggle("is-open");
        });
    }

    const hero = document.querySelector("[data-hero]");

    if (hero) {
        const slides = Array.from(hero.querySelectorAll("[data-hero-slide]"));
        const dots = Array.from(hero.querySelectorAll("[data-hero-dot]"));
        const previous = hero.querySelector("[data-hero-prev]");
        const next = hero.querySelector("[data-hero-next]");
        let current = 0;
        let timer = null;

        const show = function (index) {
            if (!slides.length) {
                return;
            }

            current = (index + slides.length) % slides.length;

            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle("is-active", slideIndex === current);
            });

            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle("is-active", dotIndex === current);
            });
        };

        const start = function () {
            window.clearInterval(timer);
            timer = window.setInterval(function () {
                show(current + 1);
            }, 5000);
        };

        if (previous) {
            previous.addEventListener("click", function () {
                show(current - 1);
                start();
            });
        }

        if (next) {
            next.addEventListener("click", function () {
                show(current + 1);
                start();
            });
        }

        dots.forEach(function (dot) {
            dot.addEventListener("click", function () {
                show(Number(dot.getAttribute("data-hero-dot") || 0));
                start();
            });
        });

        show(0);
        start();
    }

    const filterScopes = Array.from(document.querySelectorAll(".filter-scope"));
    const searchInput = document.querySelector("[data-filter-input]");
    const regionSelect = document.querySelector("[data-filter-region]");
    const typeSelect = document.querySelector("[data-filter-type]");
    const yearSelect = document.querySelector("[data-filter-year]");

    if (filterScopes.length && searchInput) {
        const items = filterScopes.flatMap(function (scope) {
            return Array.from(scope.querySelectorAll(".movie-card, .rank-row"));
        });

        const params = new URLSearchParams(window.location.search);
        const keyword = params.get("q");

        if (keyword) {
            searchInput.value = keyword;
        }

        const fillSelect = function (select, key) {
            if (!select) {
                return;
            }

            const values = Array.from(new Set(items.map(function (item) {
                return item.dataset[key] || "";
            }).filter(Boolean))).sort(function (a, b) {
                return b.localeCompare(a, "zh-CN");
            });

            values.forEach(function (value) {
                const option = document.createElement("option");
                option.value = value;
                option.textContent = value;
                select.appendChild(option);
            });
        };

        fillSelect(regionSelect, "region");
        fillSelect(typeSelect, "type");
        fillSelect(yearSelect, "year");

        const apply = function () {
            const text = searchInput.value.trim().toLowerCase();
            const region = regionSelect ? regionSelect.value : "";
            const type = typeSelect ? typeSelect.value : "";
            const year = yearSelect ? yearSelect.value : "";

            items.forEach(function (item) {
                const haystack = [
                    item.dataset.title,
                    item.dataset.region,
                    item.dataset.type,
                    item.dataset.year,
                    item.dataset.genre
                ].join(" ").toLowerCase();
                const matched = (!text || haystack.includes(text)) &&
                    (!region || item.dataset.region === region) &&
                    (!type || item.dataset.type === type) &&
                    (!year || item.dataset.year === year);

                item.style.display = matched ? "" : "none";
            });
        };

        [searchInput, regionSelect, typeSelect, yearSelect].forEach(function (control) {
            if (control) {
                control.addEventListener("input", apply);
                control.addEventListener("change", apply);
            }
        });

        apply();
    }
})();
