(function () {
	'use strict';
	var root = document.documentElement;
	var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
	var text = window.gmText || {};
	root.classList.add('js');

	var stop = [];
	function gmPage() {
	stop.splice(0).forEach(function (f) { f(); });
	mix();
	compare();
	spots();
	sorting();
	viewer();
	onScroll();
	}

	/* The bar shows the name of the section you are in, once its heading has scrolled past. */
	var bar = document.querySelector('[data-bar]'), where = document.querySelector('[data-where]');
	function onScroll() {
		var hero = document.querySelector('.hero'), h = bar.offsetHeight, name = '';
		bar.toggleAttribute('data-clear', !!hero && hero.querySelector('h1').getBoundingClientRect().top > h + 12);
		var h1 = document.querySelector('main h1');
		if (h1 && !hero && h1.getBoundingClientRect().bottom < h) { name = h1.textContent.trim().replace(/\s+/g, ' '); }
		document.querySelectorAll('[data-sec]').forEach(function (el) {
			/* Empty while the next heading is coming in, so two names never compete. */
			if (el.getBoundingClientRect().top < innerHeight * 0.4) { name = el.querySelector('h2').getBoundingClientRect().bottom < h ? el.dataset.sec : ''; }
		});
		if (where.textContent !== name) { where.textContent = name; }
	}
	/* Parallax for browsers without scroll-driven animations. */
	if (!CSS.supports('animation-timeline: view()') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
		addEventListener('scroll', function () {
			var hero = document.querySelector('.hero-photo'), img = document.querySelector('.story-photo img');
			if (hero && scrollY < innerHeight) { hero.style.transform = 'translateY(' + scrollY * 0.38 + 'px)'; }
			if (img) {
				var b = img.parentNode.getBoundingClientRect(), at = Math.min(1, Math.max(0, (innerHeight - b.top) / (innerHeight + b.height)));
				img.style.transform = 'translateY(' + (at * 13 - 6.5) + '%)';
			}
		}, { passive: true });
	}
	addEventListener('scroll', onScroll, { passive: true });
	addEventListener('resize', onScroll);

	/* Email as a link, and a link to #contact scrolls to it on the page you are on. */
	document.querySelectorAll('[data-mail]').forEach(function (el) {
		var a = document.createElement('a'), t = el.dataset.mail + '@' + el.dataset.at;
		a.className = el.className;
		a.href = 'mailto:' + t;
		a.innerHTML = '<span></span><svg class="icon" viewBox="0 0 40 40" fill="currentColor" aria-hidden="true"><path d="M33.9999 7.41406L7.70696 33.7071C7.31645 34.0976 6.68342 34.0975 6.29289 33.7071C5.90237 33.3165 5.90237 32.6835 6.29289 32.293L30.5859 8H16.9999C16.4476 8 15.9999 7.55229 15.9999 7C15.9999 6.44772 16.4476 6 16.9999 6H33.9999V7.41406ZM33.9999 23C33.9999 23.5523 33.5522 24 32.9999 24C32.4476 24 31.9999 23.5523 31.9999 23V12.2422L33.9999 10.2422V23Z"/></svg>';
		a.firstChild.textContent = t;
		el.replaceWith(a);
	});
	document.addEventListener('click', function (e) {
		var a = e.target.closest('a[href$="#contact"]');
		if (!a) { return; }
		e.preventDefault();
		e.stopPropagation();
		document.querySelector('[data-menu]').close();
		document.getElementById('contact').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
	}, true);

	/* Phone menu */
	var menu = document.querySelector('[data-menu]');
	document.querySelector('[data-menu-open]').addEventListener('click', function () { menu.showModal(); });
	document.querySelector('[data-menu-close]').addEventListener('click', function () { menu.close(); });
	matchMedia('(min-width: 861px)').addEventListener('change', function (e) { if (e.matches && menu.open) { menu.close(); } });

	/* Home page: the first photos are always the newest. The later ones are drawn from the whole gallery, new ones each visit. */
	function mix() {
		var pool = document.querySelector('template[data-pool]'), hero = document.querySelector('[data-hero]');
		if (!pool || pool.dataset.done) { return; }
		pool.dataset.done = '1';
		var seed = (window.gmVisit || 0) * 7919 + 13;
		function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
		function wide(el) { return +el.style.getPropertyValue('--r') >= 1.15; }
		var top = [], slots = [];
		document.querySelectorAll('[data-wall] .photo').forEach(function (el, i, l) { (i >= l.length - (+pool.dataset.pool || 0) ? slots : top).push(el); });
		var all = slots.map(function (el) { return el.cloneNode(true); }).concat(Array.prototype.slice.call(pool.content.cloneNode(true).children));
		all = all.filter(function (el) { return el.dataset.id !== hero.dataset.id; });
		for (var i = all.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = all[i]; all[i] = all[j]; all[j] = t; }
		function draw(old) {
			for (var k = 0; k < all.length; k++) {
				if (wide(all[k]) === wide(old)) { old.replaceWith(all.splice(k, 1)[0]); return; }
			}
		}
		top.filter(function (el) { return el.dataset.id === hero.dataset.id; }).concat(slots).forEach(draw);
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

	/* Parts on a bike: choose a segment, then move the photo in on a part. */
	function spots() {
		document.querySelectorAll('[data-spots]').forEach(function (el) {
			var stage = el.querySelector('.spots-stage'), layer = el.querySelector('.spots-layer'), card = el.querySelector('.spots-text');
			var marks = Array.prototype.slice.call(el.querySelectorAll('.spot')), tabs = el.querySelectorAll('[data-seg]');
			var seg = '0', at = null;
			function shown() { return marks.filter(function (m) { return m.dataset.key.split('-')[0] === seg; }); }
			function row(m) { return el.querySelector('.spots-seg [data-key="' + m.dataset.key + '"]'); }
			function draw() {
				if (!at) { layer.style.transform = ''; return; }
				var W = stage.clientWidth, H = stage.clientHeight, w = layer.offsetWidth, h = layer.offsetHeight, L = layer.offsetLeft;
				var s = W < 700 ? 2.5 : 1.75;
				var x = W / 2 - L - parseFloat(at.style.left) / 100 * w * s, y = H / 2 - parseFloat(at.style.top) / 100 * h * s;
				x = Math.min(-L, Math.max(W - L - w * s, x));
				y = Math.min(0, Math.max(H - h * s, y));
				layer.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')';
			}
			function pick(m) {
				if (at) { row(at).setAttribute('aria-pressed', 'false'); }
				at = m;
				el.toggleAttribute('data-in', !!m);
				card.hidden = !m;
				if (m) {
					var li = row(m).closest('li'), note = li.querySelector('.part-note'), link = li.querySelector('a');
					row(m).setAttribute('aria-pressed', 'true');
					card.querySelector('[data-name]').textContent = li.querySelector('.part-name').textContent;
					card.querySelector('[data-text]').textContent = note ? note.textContent : '';
					card.querySelector('[data-text]').hidden = !note;
					card.querySelector('[data-shop]').hidden = !link;
					if (link) { card.querySelector('[data-shop] a').href = link.href; }
					card.querySelectorAll('[data-step]').forEach(function (b) { b.hidden = shown().length < 2; });
				}
				draw();
			}
			function open(i) {
				pick(null);
				seg = i;
				marks.forEach(function (m) { m.hidden = m.dataset.key.split('-')[0] !== seg; });
				tabs.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.seg === seg)); });
				el.querySelectorAll('[data-list]').forEach(function (d) { d.hidden = d.dataset.list !== seg; });
			}
			function step(d) { var l = shown(); pick(l[(l.indexOf(at) + d + l.length) % l.length]); }
			function show() {
				var r = stage.getBoundingClientRect();
				if (r.top < 0 || r.bottom > innerHeight) { stage.scrollIntoView({ block: r.height > innerHeight * 0.95 ? 'start' : 'center', behavior: calm ? 'auto' : 'smooth' }); }
			}
			tabs.forEach(function (b) {
				b.addEventListener('click', function () { open(b.dataset.seg); b.parentNode.scrollTo({ left: b.offsetLeft - (b.parentNode.clientWidth - b.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); show(); });
			});
			marks.forEach(function (m) {
				row(m).addEventListener('click', function () { pick(at === m ? null : m); show(); });
			});
			el.querySelectorAll('[data-step]').forEach(function (b) { b.addEventListener('click', function () { step(+b.dataset.step); }); });
			el.querySelector('[data-out]').addEventListener('click', function () { var m = at; pick(null); if (m) { row(m).focus({ preventScroll: true }); } });
			var x0 = null, slid = false;
			stage.addEventListener('pointerdown', function (e) { x0 = e.clientX; slid = false; });
			stage.addEventListener('pointerup', function (e) {
				if (x0 !== null && at && Math.abs(e.clientX - x0) > 45 && shown().length > 1) { slid = true; step(e.clientX < x0 ? 1 : -1); }
				x0 = null;
			});
			/* Points can sit close together on a phone, so a tap picks the nearest one. */
			stage.addEventListener('click', function (e) {
				if (at) { if (!slid) { pick(null); } return; }
				var best = null, far = 34;
				shown().forEach(function (m) {
					var r = m.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY);
					if (d < far) { far = d; best = m; }
				});
				if (best) { pick(best); show(); }
			});
			el.addEventListener('keydown', function (e) { if (e.key === 'Escape' && at) { pick(null); } });
			addEventListener('resize', draw);
			stop.push(function () { removeEventListener('resize', draw); });
		});
	}

	/* Photo wall: latest first, or in order of colour with the greys last. */
	/* Builds the photo wall row by row. Every row is filled, and a row is never split in the same place as the one above,
	   so four photos never meet in one point. Each kind of row lists the photos it takes and where it is split (in sixths). */
	var small = matchMedia('(max-width: 860px)');
	var kinds = {
		big: [
			{ row: ['W', 'T'], cut: [4], cost: 0 },
			{ row: ['T', 'W'], cut: [2], cost: 0 },
			{ row: ['T', 'T', 'T'], cut: [2, 4], cost: 0.4 },
			{ row: ['T', 'T'], cut: [3], cost: 0.8, name: 'half' },
			{ row: ['W'], cut: [], cost: 0.8, name: 'full' }
		],
		small: [
			{ row: ['T', 'T'], cut: [3], cost: 0 },
			{ row: ['W'], cut: [], cost: 0.2, name: 'full' },
			{ row: ['T'], cut: [], cost: 1.2, name: 'full' }
		]
	};
	function pack(wall, list) {
		var W = [], T = [], at = { W: [], T: [] };
		list.forEach(function (el, i) {
			var k = el.classList.contains('wide') ? 'W' : 'T';
			(k === 'W' ? W : T).push(el);
			at[k].push(i);
		});
		var set = small.matches ? kinds.small : kinds.big, known = {};
		/* The cheapest way to place what is left, given the row above. */
		function best(w, t, last) {
			if (!w && !t) { return { cost: 0 }; }
			var key = w + ',' + t + ',' + last;
			if (known[key]) { return known[key]; }
			var out = { cost: Infinity };
			set.forEach(function (k, i) {
				var nw = k.row.filter(function (x) { return x === 'W'; }).length, nt = k.row.length - nw;
				if (nw > w || nt > t) { return; }
				var cost = k.cost + ((w * 7 + t * 13 + i * 29) % 10) / 14;
				if (last >= 0 && set[last].cut.some(function (c) { return k.cut.indexOf(c) >= 0; })) { cost += 100; }
				if (last === i) { cost += 1; }
				/* Stay close to the order the photos came in. */
				var next = Math.min(w ? at.W[W.length - w] : Infinity, t ? at.T[T.length - t] : Infinity);
				if (nw) { cost += (at.W[W.length - w] - next) * 0.12; }
				if (nt) { cost += (at.T[T.length - t + nt - 1] - next) * 0.12; }
				var rest = best(w - nw, t - nt, i);
				if (cost + rest.cost < out.cost) { out = { cost: cost + rest.cost, kind: i, rest: rest }; }
			});
			return (known[key] = out);
		}
		var w = 0, t = 0, step = best(W.length, T.length, -1);
		while (step && step.kind !== undefined) {
			var k = set[step.kind];
			k.row.forEach(function (x) {
				var el = x === 'W' ? W[w++] : T[t++];
				el.classList.toggle('full', k.name === 'full');
				el.classList.toggle('half', k.name === 'half');
				wall.appendChild(el);
			});
			step = step.rest;
		}
		/* A single upright photo that no row on a computer can take. */
		W.slice(w).concat(T.slice(t)).forEach(function (el) { el.classList.add('full'); wall.appendChild(el); });
	}

	function sorting() {
		var wall = document.querySelector('[data-wall]');
		if (!wall || wall.dataset.ready) { return; }
		wall.dataset.ready = '1';
		var first = Array.prototype.slice.call(wall.children);
		var now = first;
		pack(wall, first);
		function turned() { pack(wall, now); }
		small.addEventListener('change', turned);
		stop.push(function () { if (!wall.isConnected) { small.removeEventListener('change', turned); } });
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
				now = list;
				function change() {
					pack(wall, list);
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
		var link = e.target.closest('.item > a, .part > a');
		if (!link || e.metaKey || e.ctrlKey || e.shiftKey) { return; }
		var top = document.querySelector('.story-photo img, .spots-layer img');
		if (top) { top.style.viewTransitionName = 'none'; }
		var img = link.querySelector('img');
		if (img) { img.style.viewTransitionName = 'plate'; }
	});
	addEventListener('pageshow', function (e) {
		if (!e.persisted) { return; }
		document.querySelectorAll('.item img, .part img, .story-photo img').forEach(function (i) { i.style.viewTransitionName = ''; });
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
		count.textContent = '[' + (i + 1) + '/' + items.length + ']';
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
