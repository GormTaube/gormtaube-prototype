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
	compare();
	spots();
	sorting();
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

	/* Slide between two photos. It opens with one sweep so people see that it moves. */
	function compare() {
		document.querySelectorAll('[data-compare]').forEach(function (el) {
			var input = el.querySelector('input'), touched = false, down = false;
			function set(p) { p = Math.max(0, Math.min(100, p)); el.style.setProperty('--pos', p + '%'); input.value = p; }
			function at(e) { var r = el.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); }
			el.addEventListener('pointerdown', function (e) { touched = down = true; el.setPointerCapture(e.pointerId); if (e.pointerType === 'mouse') { at(e); } });
			el.addEventListener('pointermove', function (e) { if (down) { at(e); } });
			['pointerup', 'pointercancel'].forEach(function (n) { el.addEventListener(n, function () { down = false; }); });
			el.addEventListener('click', at);
			input.addEventListener('input', function () { touched = true; set(+input.value); });
			if (calm) { return; }
			set(96);
			var seen = new IntersectionObserver(function (l) {
				if (!l[0].isIntersecting) { return; }
				seen.disconnect();
				var t0 = performance.now();
				(function step(t) {
					if (touched) { return; }
					var k = Math.min(1, Math.max(0, (t - t0 - 250) / 1700)), e = 1 - Math.pow(1 - k, 4);
					set(96 - 56 * e);
					if (k < 1) { requestAnimationFrame(step); }
				})(t0);
			}, { threshold: 0.6 });
			seen.observe(el);
			stop.push(function () { seen.disconnect(); });
		});
	}

	/* Parts on a bike: move the photo in on the chosen part. */
	function spots() {
		document.querySelectorAll('[data-spots]').forEach(function (el) {
			var stage = el.querySelector('.spots-stage'), layer = el.querySelector('.spots-layer');
			var marks = el.querySelectorAll('.spot'), list = el.querySelectorAll('.spots-list button'), parts = el.querySelectorAll('[data-part]');
			var steps = el.querySelector('[data-steps]'), hint = el.querySelector('[data-hint]'), at = -1;
			function draw() {
				if (at < 0) { layer.style.transform = ''; return; }
				var W = stage.clientWidth, H = stage.clientHeight, w = layer.offsetWidth, h = layer.offsetHeight, L = layer.offsetLeft;
				var s = W < 700 ? 2.5 : 1.75;
				var x = W / 2 - L - parseFloat(marks[at].style.left) / 100 * w * s, y = H / 2 - parseFloat(marks[at].style.top) / 100 * h * s;
				x = Math.min(-L, Math.max(W - L - w * s, x));
				y = Math.min(0, Math.max(H - h * s, y));
				layer.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')';
			}
			function pick(i) {
				at = i;
				el.toggleAttribute('data-in', i >= 0);
				hint.hidden = i >= 0;
				steps.hidden = i < 0;
				parts.forEach(function (p, k) { p.hidden = k !== i; });
				list.forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === i)); });
				draw();
			}
			function show() {
				var r = stage.getBoundingClientRect();
				if (r.top < 0 || r.bottom > innerHeight) { stage.scrollIntoView({ block: r.height > innerHeight * 0.95 ? 'start' : 'center', behavior: calm ? 'auto' : 'smooth' }); }
			}
			function step(d) { pick((at + d + parts.length) % parts.length); }
			marks.forEach(function (b, i) { b.addEventListener('click', function (e) { e.stopPropagation(); pick(i); show(); }); });
			list.forEach(function (b, i) {
				b.addEventListener('click', function () {
					pick(at === i ? -1 : i);
					show();
				});
			});
			el.querySelectorAll('[data-step]').forEach(function (b) { b.addEventListener('click', function () { step(+b.dataset.step); }); });
			el.querySelector('[data-out]').addEventListener('click', function () { var i = at; pick(-1); list[i].focus({ preventScroll: true }); });
			var x0 = null, slid = false;
			stage.addEventListener('pointerdown', function (e) { x0 = e.clientX; slid = false; });
			stage.addEventListener('pointerup', function (e) {
				var d = e.clientX - x0;
				if (x0 !== null && at >= 0 && Math.abs(d) > 45) { slid = true; step(d < 0 ? 1 : -1); }
				x0 = null;
			});
			stage.addEventListener('click', function () { if (at >= 0 && !slid) { pick(-1); } });
			el.addEventListener('keydown', function (e) { if (e.key === 'Escape' && at >= 0) { pick(-1); } });
			addEventListener('resize', draw);
			stop.push(function () { removeEventListener('resize', draw); });
		});
	}

	/* Photo wall: latest first, or in order of colour with the greys last. */
	function sorting() {
		var wall = document.querySelector('[data-wall]');
		if (!wall || wall.dataset.ready) { return; }
		wall.dataset.ready = '1';
		var first = Array.prototype.slice.call(wall.children);
		function hue(el) {
			var c = +el.style.getPropertyValue('--c'), h = +el.style.getPropertyValue('--h');
			return (c < 0.0135 ? 1000 : 0) + (h + 345) % 360;
		}
		document.querySelectorAll('[data-sort]').forEach(function (b) {
			b.addEventListener('click', function () {
				if (b.getAttribute('aria-pressed') === 'true') { return; }
				var list = first.slice();
				if (b.dataset.sort === 'colour') { list.sort(function (x, y) { return hue(x) - hue(y); }); }
				var near = first.filter(function (el) { var r = el.getBoundingClientRect(); return r.bottom > -300 && r.top < innerHeight + 300; });
				function change() {
					list.forEach(function (el) { wall.appendChild(el); });
					document.querySelectorAll('[data-sort]').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
					gmPage();
				}
				if (calm || !document.startViewTransition) { change(); return; }
				near.forEach(function (el, i) { el.style.viewTransitionName = 'wall-' + i; });
				document.startViewTransition(change).finished.finally(function () { near.forEach(function (el) { el.style.viewTransitionName = ''; }); });
			});
		});
	}

	/* A tapped project photo grows into the top photo of the next page. */
	document.addEventListener('click', function (e) {
		var link = e.target.closest('.tile > a');
		if (!link || e.metaKey || e.ctrlKey || e.shiftKey) { return; }
		var top = document.querySelector('.story-photo img, .spots-layer img');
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

	var box, track, count, now = 0, ears = new AbortController();
	stop.push(function () { ears.abort(); });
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
		gestures();
		track.addEventListener('click', function (e) { if (e.target.matches('.viewer-slide')) { close(); } });
		track.addEventListener('scroll', function () {
			var i = Math.round(track.scrollLeft / track.clientWidth);
			if (i !== now && box.open) { show(i); }
		}, { passive: true });
		addEventListener('resize', function () { if (box.open) { track.scrollLeft = now * track.clientWidth; } });
	}
	/* Swipe down to close. Double-tap to look closer, then drag to move around. */
	var zoom = 1, zx = 0, zy = 0;
	function pic() { return track.children[now].firstChild; }
	function place(img, x, y, s) { img.style.transform = x || y || s !== 1 ? 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')' : ''; }
	function unzoom() { if (zoom !== 1) { zoom = 1; box.removeAttribute('data-zoom'); place(pic(), 0, 0, 1); } }
	function gestures() {
		var x0, y0, ax, ay, dir = '', moved = 0, tap = 0;
		function toggle(cx, cy) {
			var img = pic();
			img.style.transition = calm ? '' : 'transform .3s cubic-bezier(.2,0,0,1)';
			if (zoom !== 1) { unzoom(); return; }
			var fill = Math.max(innerWidth / img.offsetWidth, innerHeight / img.offsetHeight);
			zoom = Math.max(2.2, Math.min(4, fill));
			zx = (innerWidth / 2 - cx) * (zoom - 1); zy = (innerHeight / 2 - cy) * (zoom - 1);
			limit(img); box.setAttribute('data-zoom', ''); place(img, zx, zy, zoom);
		}
		function limit(img) {
			var mx = Math.max(0, (img.offsetWidth * zoom - innerWidth) / 2), my = Math.max(0, (img.offsetHeight * zoom - innerHeight) / 2);
			zx = Math.max(-mx, Math.min(mx, zx)); zy = Math.max(-my, Math.min(my, zy));
		}
		track.addEventListener('touchstart', function (e) {
			if (e.touches.length > 1) { dir = 'x'; return; }
			x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; ax = zx; ay = zy; dir = ''; moved = 0;
		}, { passive: true });
		track.addEventListener('touchmove', function (e) {
			if (e.touches.length > 1 || dir === 'x') { return; }
			var dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0, img = pic();
			moved = Math.max(moved, Math.hypot(dx, dy));
			if (zoom !== 1) { e.preventDefault(); img.style.transition = ''; zx = ax + dx; zy = ay + dy; limit(img); place(img, zx, zy, zoom); return; }
			if (!dir && moved > 8) { dir = Math.abs(dy) > Math.abs(dx) * 1.2 ? 'y' : 'x'; }
			if (dir === 'y') {
				if (e.cancelable) { e.preventDefault(); }
				img.style.transition = '';
				place(img, dx * 0.6, dy, Math.max(0.75, 1 - Math.abs(dy) / 1400));
			}
		}, { passive: false });
		track.addEventListener('touchend', function (e) {
			var t = e.changedTouches[0], img = pic();
			if (dir === 'y' && zoom === 1) {
				if (Math.abs(t.clientY - y0) > 110) { close(); return; }
				img.style.transition = 'transform .25s'; place(img, 0, 0, 1); return;
			}
			if (moved < 8 && e.target === img) {
				if (Date.now() - tap < 320) { e.preventDefault(); toggle(t.clientX, t.clientY); tap = 0; } else { tap = Date.now(); }
			}
		}, { passive: false });
		track.addEventListener('dblclick', function (e) { if (e.target === pic()) { toggle(e.clientX, e.clientY); } });
		track.addEventListener('mousemove', function (e) {
			if (zoom === 1 || !matchMedia('(hover: hover)').matches) { return; }
			var img = pic(); img.style.transition = '';
			zx = (innerWidth / 2 - e.clientX) * (zoom - 1); zy = (innerHeight / 2 - e.clientY) * (zoom - 1); limit(img); place(img, zx, zy, zoom);
		});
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
		unzoom();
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
		box.removeAttribute('data-zoom');
		zoom = 1;
		var i = now, t = thumb(i);
		var row = items[i].closest('.row[data-later]');
		if (row) { row.removeAttribute('data-later'); }
		morph(track.children[i].firstChild, function () { return t; }, function () {
			box.close();
			track.children[i].firstChild.style.transform = '';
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
			el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } }, { signal: ears.signal });
		}
		el.addEventListener('click', function (e) {
			if (e.metaKey || e.ctrlKey || e.shiftKey) { return; }
			e.preventDefault();
			open(i);
		}, { signal: ears.signal });
	});
	}

	gmPage();
	window.gmPage = gmPage;
})();
