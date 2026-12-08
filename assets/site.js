(function () {
    // Mobile menu
    var toggle = document.querySelector('.menu-toggle');
    var links = document.getElementById('primary-nav');
    if (toggle && links) {
        toggle.addEventListener('click', function () {
            var open = links.classList.toggle('open');
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
            toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        });
        links.addEventListener('click', function (e) {
            if (e.target.closest('a')) {
                links.classList.remove('open');
                toggle.setAttribute('aria-expanded', 'false');
                toggle.setAttribute('aria-label', 'Open menu');
            }
        });
    }

    // Header border + mobile action bar on scroll
    var header = document.querySelector('.site-header');
    var bar = document.querySelector('.mobile-bar');
    var contact = document.getElementById('contact');
    function onScroll() {
        var y = window.scrollY;
        if (header) header.classList.toggle('scrolled', y > 8);
        if (bar) {
            var nearContact = false;
            if (contact) {
                var r = contact.getBoundingClientRect();
                nearContact = r.top < window.innerHeight && r.bottom > 0;
            }
            bar.classList.toggle('show', y > 480 && !nearContact);
        }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Reveal on scroll
    var els = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
            });
        }, { rootMargin: '0px 0px -8% 0px' });
        els.forEach(function (el) { io.observe(el); });
    } else {
        els.forEach(function (el) { el.classList.add('in'); });
    }

    // Pre-select project type from links like contact?type=insurance or data-type on buttons
    var select = document.getElementById('project-type');
    function setType(v) {
        if (!select || !v) return;
        for (var i = 0; i < select.options.length; i++) {
            if (select.options[i].dataset.key === v) { select.selectedIndex = i; return; }
        }
    }
    document.querySelectorAll('[data-type]').forEach(function (a) {
        a.addEventListener('click', function () { setType(a.dataset.type); });
    });

    // Enquiry form: submit to Formspree without leaving the page
    var form = document.querySelector('form.enquiry');
    if (form) {
        var status = form.querySelector('.form-status');
        var btn = form.querySelector('button[type="submit"]');
        form.addEventListener('submit', function (e) {
            if (!window.fetch) return; // fall back to normal post
            e.preventDefault();
            btn.disabled = true;
            var label = btn.textContent;
            btn.textContent = 'Sending…';
            status.className = 'form-status';
            fetch(form.action, {
                method: 'POST',
                body: new FormData(form),
                headers: { 'Accept': 'application/json' }
            }).then(function (res) {
                if (!res.ok) throw new Error('bad response');
                form.reset();
                setType(form.dataset.defaultType);
                status.textContent = 'Thanks, your enquiry has been sent. Kyle will be in touch shortly.';
                status.className = 'form-status ok';
            }).catch(function () {
                status.innerHTML = 'Sorry, something went wrong. Please email <a href="mailto:kyle@ogqs.co.nz">kyle@ogqs.co.nz</a> or call <a href="tel:+64278912147">027 891 2147</a>.';
                status.className = 'form-status err';
            }).then(function () {
                btn.disabled = false;
                btn.textContent = label;
            });
        });
        setType(form.dataset.defaultType);
    }

    // Count-up numbers (e.g. sample report total)
    var counters = document.querySelectorAll('[data-count]');
    function runCount(el) {
        var end = parseFloat(el.dataset.count), start = null, dur = 1400;
        var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        function fmt(n) { return (el.dataset.prefix || '') + Math.round(n).toLocaleString('en-NZ') + (el.dataset.suffix || ''); }
        if (reduce) { el.textContent = fmt(end); return; }
        function tick(t) {
            if (!start) start = t;
            var p = Math.min((t - start) / dur, 1);
            el.textContent = fmt(end * (1 - Math.pow(1 - p, 3)));
            if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    }
    if ('IntersectionObserver' in window) {
        var co = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) { if (en.isIntersecting) { runCount(en.target); co.unobserve(en.target); } });
        });
        counters.forEach(function (el) { co.observe(el); });
    } else {
        counters.forEach(runCount);
    }

    // Footer year
    var yr = document.getElementById('year');
    if (yr) yr.textContent = new Date().getFullYear();
})();
