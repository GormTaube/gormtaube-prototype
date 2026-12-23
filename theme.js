(function () {
	'use strict';
	var root = document.documentElement;
	var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
	var text = window.gmText || {};
	root.classList.add('js');

	/* The page takes its colour from the photo nearest the middle of the screen, or the one pointed at. */
	function setGround(el) {
		var h = el.style.getPropertyValue('--h'), c = el.style.getPropertyValue('--c');
		if (h && c) { root.style.setProperty('--h', h); root.style.setProperty('--c', c); }
	}
	var stop = [];
	function gmPage() {
	stop.splice(0).forEach(function (f) { f(); });
	var watch = new IntersectionObserver(function (list) {
		list.forEach(function (e) { if (e.isIntersecting) { setGround(e.target.matches('.plate') ? e.target.querySelector('img') || e.target : e.target); } });
	}, { rootMargin: '-49% 0px -49% 0px' });
	document.querySelectorAll('[data-ground], .prose .plate, .hero').forEach(function (el) {
		if (!el.closest('.strip')) { watch.observe(el); }
	});
	stop.push(function () { watch.disconnect(); });
	if (matchMedia('(hover: hover)').matches) {
		document.querySelectorAll('.tile, .photo').forEach(function (el) {
			el.addEventListener('pointerenter', function () { setGround(el); });
		});
	}

	photoMore();
	viewer();
	onScroll();
	}

	/* Bar: clear over the opening photo, away when scrolling down, back when scrolling up. */
	var bar = document.querySelector('[data-bar]'), last = scrollY;
	function onScroll() {
		var y = Math.max(0, scrollY), hero = document.querySelector('.hero, .story-photo');
		var edge = hero ? hero.offsetTop + hero.offsetHeight - 90 : 10;
		bar.toggleAttribute('data-solid', y > edge);
		if (Math.abs(y - last) > 6) { bar.toggleAttribute('data-away', y > last && y > 160); last = y; }
	}
	addEventListener('scroll', onScroll, { passive: true });

	/* Phone menu */
	var menu = document.querySelector('[data-menu]');
	document.querySelector('[data-menu-open]').addEventListener('click', function () { menu.showModal(); });
	document.querySelector('[data-menu-close]').addEventListener('click', function () { menu.close(); });
	matchMedia('(min-width: 861px)').addEventListener('change', function (e) { if (e.matches && menu.open) { menu.close(); } });

	/* More photos */
	function photoMore() {
	var more = document.querySelector('[data-more]');
	if (more) {
		more.parentNode.hidden = false;
		more.addEventListener('click', function () {
			var hidden = document.querySelectorAll('.row[data-later]');
			Array.prototype.slice.call(hidden, 0, 6).forEach(function (r) { r.removeAttribute('data-later'); });
			var first = hidden[0] && hidden[0].querySelector('a');
			if (first) { first.focus({ preventScroll: true }); }
			if (hidden.length <= 6) { more.parentNode.hidden = true; }
		});
	}

	}

	/* A tapped project photo grows into the top photo of the next page. */
	document.addEventListener('click', function (e) {
		var link = e.target.closest('.tile > a');
		if (!link || e.metaKey || e.ctrlKey || e.shiftKey) { return; }
		var top = document.querySelector('.story-photo img');
		if (top) { top.style.viewTransitionName = 'none'; }
		var img = link.querySelector('img');
		if (img) { img.style.viewTransitionName = 'plate'; }
	});
	addEventListener('pageshow', function (e) {
		if (!e.persisted) { return; }
		document.querySelectorAll('.tile img, .story-photo img').forEach(function (i) { i.style.viewTransitionName = ''; });
	});

	/* Viewer */
	function viewer() {
	var items = Array.prototype.slice.call(document.querySelectorAll('[data-photo], .prose .plate img')).filter(function (el) {
		return el.matches('[data-photo]') || !(el.closest('a') && !/\.(jpe?g|png|webp|avif)$/i.test(el.closest('a').href));
	});
	if (!items.length || !window.HTMLDialogElement) { return; }

	var box, track, count, now = 0;
	function thumb(i) { return items[i].matches('img') ? items[i] : items[i].querySelector('img'); }
	function icon(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="' + d + '"/></svg>'; }

	function build() {
		box = document.createElement('dialog');
		box.className = 'viewer';
		box.setAttribute('aria-label', text.viewer);
		box.innerHTML = '<div class="viewer-track"></div><p class="viewer-count" aria-live="polite"></p>' +
			'<button type="button" class="viewer-step viewer-prev">' + icon('M15 4 7 12l8 8') + '</button>' +
			'<button type="button" class="viewer-step viewer-next">' + icon('m9 4 8 8-8 8') + '</button>' +
			'<button type="button" class="viewer-close"></button>';
		track = box.firstChild;
		count = box.querySelector('.viewer-count');
		box.querySelector('.viewer-prev').setAttribute('aria-label', text.prev);
		box.querySelector('.viewer-next').setAttribute('aria-label', text.next);
		box.querySelector('.viewer-close').textContent = text.close;
		items.forEach(function () {
			var s = document.createElement('div');
			s.className = 'viewer-slide';
			track.appendChild(s);
		});
		document.body.appendChild(box);
		stop.push(function () { box.remove(); });
		box.querySelector('.viewer-prev').addEventListener('click', function () { go(now - 1); });
		box.querySelector('.viewer-next').addEventListener('click', function () { go(now + 1); });
		box.querySelector('.viewer-close').addEventListener('click', close);
		box.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
		box.addEventListener('keydown', function (e) {
			if (e.key === 'ArrowLeft') { e.preventDefault(); go(now - 1); }
			if (e.key === 'ArrowRight') { e.preventDefault(); go(now + 1); }
		});
		track.addEventListener('click', function (e) { if (e.target.matches('.viewer-slide')) { close(); } });
		track.addEventListener('scroll', function () {
			var i = Math.round(track.scrollLeft / track.clientWidth);
			if (i !== now && box.open) { show(i); }
		}, { passive: true });
		addEventListener('resize', function () { if (box.open) { track.scrollLeft = now * track.clientWidth; } });
	}
	function fill(i) {
		var s = track.children[i];
		if (!s || s.firstChild) { return; }
		var el = items[i], t = thumb(i), img = new Image();
		img.width = el.dataset.w || t.getAttribute('width') || t.naturalWidth;
		img.height = el.dataset.h || t.getAttribute('height') || t.naturalHeight;
		img.alt = t.alt;
		img.sizes = '100vw';
		var set = el.dataset.srcset || t.getAttribute('srcset');
		if (set) { img.srcset = set; }
		img.src = el.dataset.full || el.href || t.src;
		s.appendChild(img);
	}
	function show(i) {
		now = i;
		fill(i); fill(i + 1); fill(i - 1);
		count.textContent = (i + 1) + ' / ' + items.length;
		var el = items[i];
		box.style.setProperty('--h', el.style.getPropertyValue('--h') || 230);
		box.style.setProperty('--c', el.style.getPropertyValue('--c') || 0);
	}
	function go(i) {
		if (i < 0 || i >= items.length) { return; }
		fill(i);
		track.scrollTo({ left: i * track.clientWidth, behavior: calm ? 'auto' : 'smooth' });
	}
	function morph(from, to, change) {
		if (calm || !document.startViewTransition || !from) { change(); return; }
		var top = document.querySelector('.story-photo img');
		if (top) { top.style.viewTransitionName = 'none'; }
		from.style.viewTransitionName = 'plate';
		var target;
		var t = document.startViewTransition(function () {
			change();
			from.style.viewTransitionName = '';
			target = to();
			if (target) { target.style.viewTransitionName = 'plate'; }
		});
		t.finished.finally(function () {
			if (target) { target.style.viewTransitionName = ''; }
			if (top) { top.style.viewTransitionName = ''; }
		});
	}
	function open(i) {
		if (!box) { build(); }
		morph(thumb(i), function () { return track.children[i].firstChild; }, function () {
			box.showModal();
			show(i);
			track.scrollLeft = i * track.clientWidth;
		});
	}
	function close() {
		var i = now, t = thumb(i);
		var row = items[i].closest('.row[data-later]');
		if (row) { row.removeAttribute('data-later'); }
		morph(track.children[i].firstChild, function () { return t; }, function () {
			box.close();
			var r = t.getBoundingClientRect();
			if (r.bottom < 80 || r.top > innerHeight - 80) { t.scrollIntoView({ block: 'center', behavior: 'instant' }); }
			(items[i].matches('a') ? items[i] : t).focus({ preventScroll: true });
		});
	}
	items.forEach(function (el, i) {
		if (el.matches('img')) {
			el.tabIndex = 0;
			el.setAttribute('role', 'button');
			if (!el.alt) { el.setAttribute('aria-label', text.open); }
			el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } });
		}
		el.addEventListener('click', function (e) {
			if (e.metaKey || e.ctrlKey || e.shiftKey) { return; }
			e.preventDefault();
			open(i);
		});
	});
	}

	gmPage();
	window.gmPage = gmPage;
})();
