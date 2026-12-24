(function () {
	var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

	/* The bar is clear over the opening photo, and solid after it. */
	var bar = $('[data-bar]');
	function clear() {
		var h = $('[data-hero]');
		if (bar) { bar.toggleAttribute('data-clear', !!h && h.getBoundingClientRect().bottom > 56); }
	}
	addEventListener('scroll', clear, { passive: true });
	addEventListener('resize', clear);
	clear();

	/* After a tap or a click, the square around what has focus is left out. It comes back when someone moves with the keyboard. */
	addEventListener('pointerdown', function () { document.documentElement.setAttribute('data-tap', ''); }, true);
	addEventListener('keydown', function (e) { if (/^(Tab|Arrow|Enter)/.test(e.key)) { document.documentElement.removeAttribute('data-tap'); } }, true);

	/* Phone menu */
	document.addEventListener('click', function (e) {
		var d = $('#menu'), open = e.target.closest('[data-menu-open]'), shut = e.target.closest('[data-menu-close]');
		if (open && d) { d.showModal(); }
		if (shut && d) { d.close(); }
	});

	/* Bag count and quantities */
	function count(n) { $$('[data-bag]').forEach(function (b) { b.textContent = n; }); }
	document.addEventListener('click', function (e) {
		var b = e.target.closest('[data-step]');
		if (!b) { return; }
		var i = $('input', b.parentNode);
		i.value = Math.max(0, (parseInt(i.value, 10) || 0) + Number(b.dataset.step));
		i.dispatchEvent(new Event('change', { bubbles: true }));
	});
	var wait;
	document.addEventListener('change', function (e) {
		if (e.target.matches('[data-qty]')) {
			clearTimeout(wait);
			wait = setTimeout(function () { var f = e.target.form; f.requestSubmit ? f.requestSubmit($('[data-update]', f)) : f.submit(); }, 500);
		}
		if (e.target.matches('[data-country]')) { e.target.form.submit(); }
	});

	/* Bold one-line paragraphs and headings in a product text become rows to open. */
	function rows(box) {
		var now = null, more = document.createElement('div');
		more.className = 'more';
		[].slice.call(box.children).forEach(function (el) {
			var text = el.textContent.trim(), strong = el.tagName === 'P' && el.children.length === 1 && /^(STRONG|B)$/.test(el.firstElementChild.tagName) && el.firstElementChild.textContent.trim() === text;
			if (text && text.length < 46 && !/[.!]$/.test(text) && (strong || /^H[2-6]$/.test(el.tagName))) {
				var d = document.createElement('details'), s = document.createElement('summary');
				now = document.createElement('div');
				s.textContent = text;
				d.append(s, now);
				more.append(d);
				el.remove();
			} else if (now) { now.append(el); }
		});
		$$('details', more).forEach(function (d) { if (!d.lastElementChild.textContent.trim() && !$('img', d)) { d.remove(); } });
		if (more.children.length) { box.after(more); }
	}

	/* One product */
	function product(root) {
		var shots = $('[data-shots]', root), n = $('[data-count]', root), form = $('form[data-buy]', root), text = $('[data-text]', root);
		if (text) { rows(text); }
		if (shots && n) { shots.addEventListener('scroll', function () { n.textContent = Math.round(shots.scrollLeft / shots.clientWidth) + 1 + ' / ' + shots.children.length; }, { passive: true }); }
		if (!form) { return; }
		var data = JSON.parse($('[data-variants]', root).textContent), id = $('[name=id]', form), add = $('[data-add]', form), label = $('span', add), back = $('[data-back]', root);
		function chosen() { return $$('[data-option]', form).map(function (f) { var c = $('input:checked', f); return c && c.value; }); }
		function find(o) { return data.find(function (v) { return v.o.every(function (x, i) { return x === o[i]; }); }); }
		function mark() {
			var o = chosen();
			$$('[data-option]', form).forEach(function (f, i) {
				$$('input', f).forEach(function (r) {
					var t = o.slice(); t[i] = r.value;
					var v = find(t), gone = !v || !v.a;
					r.closest('label').classList.toggle('out', gone);
					$('[data-gone]', r.closest('label')).hidden = !!v && v.a;
					$('[data-gone]', r.closest('label')).textContent = v ? 'Sold out' : 'Not made';
				});
			});
		}
		form.addEventListener('change', function (e) {
			if (!e.target.closest('[data-option]')) { return; }
			var v = find(chosen());
			mark();
			back.textContent = '';
			add.disabled = !v || !v.a;
			label.textContent = !v ? 'Not made' : v.a ? add.dataset.label : 'Sold out';
			$('[data-pickup]', root).textContent = v ? v.k : '';
			var pay = $('.shopify-payment-button', form);
			if (pay) { pay.style.display = add.disabled ? 'none' : ''; }
			if (!v) { return; }
			id.value = v.id;
			id.dispatchEvent(new Event('change', { bubbles: true }));
			$('[data-price]', root).innerHTML = v.p;
			var u = new URL(location); u.searchParams.set('variant', v.id); history.replaceState({}, '', u);
			var m = v.m && $('[data-media="' + v.m + '"]', root);
			if (m) {
				if (getComputedStyle(shots).display === 'flex') { shots.scrollTo({ left: m.offsetLeft - shots.offsetLeft, behavior: 'smooth' }); }
				else { m.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
			}
		});
		mark();
		form.addEventListener('submit', function (e) {
			if (e.submitter && e.submitter !== add) { return; }
			e.preventDefault();
			if (add.getAttribute('aria-busy') === 'true') { return; }
			add.setAttribute('aria-busy', 'true');
			back.className = 'say-back';
			fetch(form.dataset.addUrl + '.js', { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) })
				.then(function (r) { return r.json().then(function (j) { if (!r.ok) { throw new Error(j.description || j.message); } return fetch(form.dataset.cartUrl + '.js', { headers: { Accept: 'application/json' } }); }); })
				.then(function (r) { return r.json(); })
				.then(function (c) {
					count(c.item_count);
					back.textContent = 'Added. ';
					var a = document.createElement('a'); a.href = form.dataset.bagUrl; a.textContent = 'Go to your bag'; back.append(a);
				})
				.catch(function (x) { back.className = 'say-back err'; back.textContent = x.message || 'That didn’t work. Please try again.'; })
				.finally(function () { add.removeAttribute('aria-busy'); });
		});
	}
	$$('[data-product]').forEach(product);
	document.addEventListener('shopify:section:load', function (e) { $$('[data-product]', e.target).forEach(product); clear(); });

	/* Old spacing lines in page texts are left out. */
	$$('.words :is(p, h2, h3, h4, div)').forEach(function (p) { if (!p.textContent.trim() && !$('img, iframe, video, input', p)) { p.setAttribute('data-empty', ''); } });
}());
