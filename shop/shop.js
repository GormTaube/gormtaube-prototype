/* Prototype. The photos come straight from the real shop. */
(function () {
var CDN = 'https://cdn.shopify.com/s/files/1/0629/2006/5283/files/';
var U = undefined;
// group, handle, short name, extra, price, from, in stock, photos, real photo as first
var P = [
['parts','nx650-rally-tower','Rally Tower','RD02 and RD08',11500,1,1,['Rally_Tower_NX650Front_-_NEW.jpg?v=1730725495','RallyTowerNX650Back_858ee922-4c1a-4456-b6d4-075fc3b3d7a6.jpg?v=1731239975','Rally-Tower-NX650Extra-05.png?v=1722932429','RallyTowerNX650Extra04.jpg?v=1731239800','Rally_Tower_NX650Extra_03_-_NEW.jpg?v=1730725495','Rally_Tower_NX650Extra_01_-_NEW.jpg?v=1730725495','RallyTowerNX650Extramessurments-26.jpg?v=1769938648']],
['parts','nx650-skid-plate','Skid plate','',2600,0,1,['IMG-0307.jpg?v=1764607306','IMG-0301.jpg?v=1764607307']],
['parts','nx650-luggage-anchor','Luggage anchor','RD08',1600,1,1,['NX650_Luggae_AnchorFront.jpg?v=1764838209','IMG-0294.jpg?v=1764838209']],
['parts','nx650-rear-luggage-rack-copy','Rear luggage rack XL','',950,0,1,['LuggageRackXLNX650Front.jpg?v=1770818487','LuggageRackXLNX650Back.jpg?v=1770818487','LuggageRackXLNX650Extra01.jpg?v=1770818487','LuggageRackXLNX650Extra02.jpg?v=1770818487']],
['parts','nx650-sprocket-guard','Sprocket guard','',850,0,1,['NX650SprocketGuardFront.jpg?v=1748631506','NX650SprocketGuardBack.jpg?v=1748631506']],
['parts','nx650-rear-luggage-rack','Rear luggage rack','',800,0,1,['Luggage_Rack_NX650_V2Front.jpg?v=1732113991','Luggage_Rack_NX650_V2Back.jpg?v=1732113991']],
['parts','nx650-brake-disc-guard','Brake disc guard','',650,1,1,['BrakeDiscGuardNX650Front.jpg?v=1710769824','BrakeDiscGuardNX650Extra02.jpg?v=1710769825']],
['parts','gorm-moto-nx675-rally-wiring-diagram','Wiring diagram','PDF',199,0,1,['NX650-Wiring-DiagramFront_c9f38218-3ac9-4815-891a-3b1cb56f11cf.png?v=1726392391','NX650-Wiring-DiagramBack.png?v=1726391634']],
['parts','nx650-battery-cover-side-panel-rd08','Battery cover','RD08',1250,0,0,['NX650BatteryCoverBack.jpg?v=1778085649','NX650BatteryCoverExtra02.jpg?v=1778085649']],
['parts','nx650-rear-luggage-supports','Side luggage supports','RD08',900,0,0,['SideLuggageSupportsNX650RD08Extra05.jpg?v=1748631990','SideLuggageSupportsNX650RD08Back_a3c69bfa-a643-44e1-9d63-e11e0400c43d.jpg?v=1748631990']],
['parts','nx650-chain-guard','Chain guard','',550,1,0,['Chain-Guard-NX650Extra-01.png?v=1680075154','Chain-Guard-NX650Back.png?v=1680075153']],
['parts','nx650-speedo-blank','Speedo blank','',300,0,0,['SpeedoBlankNX650Front.jpg?v=1710778208','SpeedoBlankNX650Extra02.jpg?v=1710778208']],
['goods','atelier-cap-copy','Workshop cap','',400,0,1,['WorkshopCapFront-Main.jpg?v=1769937648','WorkshopCapBack-Main.jpg?v=1769937648']],
['goods','love-t-shirt','“Love” T-shirt','',450,0,1,['Love-TshirtFront.png?v=1679907068','Love-TshirtExtra-01.png?v=1679907068']],
['goods','sticker-pack-v3','Sticker pack V3','',120,0,1,['StickerPack_V3_01_Front.png?v=1793545166','StickerPack_V3_02_Back.png?v=1793545170']],
['goods','canvas-tote-bag','Box tote bag','',200,0,1,['ToteBag_SquareFront.jpg?v=1664472057','ToteBag_SquareBack.jpg?v=1664472057']],
['goods','smile-t-shirt','“Smile” T-shirt','',450,0,1,['SmileTshirtFront.jpg?v=1689165832','SmileTshirtExtra02.jpg?v=1689165832']],
['goods','team-t-shirt','“Team” T-shirt','',450,0,1,['Team-TshirtFront.png?v=1679907270','Team-TshirtExtra-01.png?v=1680175243']],
['goods','smiley-dad-hat','Smiley dad hat','',450,0,1,['SmileyCapCamelFront.jpg?v=1732728962','SmileyCapCamelExtra01.jpg?v=1732728961']],
['goods','shield-cap','Shield cap','',400,0,1,['NavyShieldCapCarmelFront.jpg?v=1732728189','NavyShieldCapCarmelExtra02.jpg?v=1732728189']],
['goods','team-cap','Team cap','',400,0,1,['TeamCapFront.jpg?v=1689235969','TeamCapBack.jpg?v=1689235968']],
['goods','nx675-rally-poster','NX675 Rally poster','',450,0,1,['NX675-Rally-Poster_01_Front.png?v=1736605443','NX675RallyPoster_02_Back.jpg?v=1736605443']],
['goods','emotional-support-vehicle-sticker-pack-copy','Warning label stickers','',120,0,1,['WarningStickerPack_01_Front.jpg?v=1774694614','WarningStickerPack_02_Back.jpg?v=1774694614']],
['goods','emotional-support-vehicle-sticker-pack','Emotional support vehicle stickers','',120,0,1,['ESV_StickerPack_01_Front.jpg?v=1743442103','ESV_StickerPack_02_Back.jpg?v=1743442104']],
['files','crf450-speedo-sensor-holder-copy','Brembo reservoir holder','',0,0,1,['FreeFilesBremboBrakeReservoirHolder-Front.jpg?v=1770735769','FreeFilesBremboBrakeReservoirHolder-Back.jpg?v=1770735769']],
['files','crf450-cable-guide-copy','CRF450 speedo sensor holder','',0,0,1,['FreeFilesCRF450SpeedoSensorHolder-Front.jpg?v=1770734032','FreeFilesCRF450SpeedoSensorHolder-Back.jpg?v=1770734032']],
['files','crf450-cable-guide','CRF450 cable guide','',0,0,1,['FreeFilesCRF450CableGuide-Front_4cdde40b-0e64-4b4b-ada3-27d9f83cb88b.jpg?v=1769965523','FreeFilesCRF450CableGuide-Extra01.jpg?v=1769965438']],
['used','nx650-skid-plate-copy-1','Front wheel, Excel Takasago 19"','',2500,0,0,['FrontWheelUSED_ONEFront.jpg?v=1773511057','FrontWheelUSED_ONEBack.jpg?v=1773511124']],
['used','nx650-skid-plate-copy','Used skid plate','',1500,0,0,['SkidPlateNX650_usedFront.jpg?v=1773510401','SkidPlateNX650_usedExtra01.jpg?v=1773510606']],
['used','nx650-rear-brake-disc-guard-red','Rear brake disc guard, red','',400,0,0,['NX650BrakeDiscGuard_usedFront.jpg?v=1778089159','NX650BrakeDiscGuard_usedBack.jpg?v=1778089159']],
['used','electrical-tray-nx650','Electrical tray, mo.unit Blue','',250,0,0,['ElectricalTrayNX650_usedFront.jpg?v=1775559041','ElectricalTrayNX650_usedBack.jpg?v=1775559041']]
].map(function (r) { return { g: r[0], id: r[1], name: r[2], x: r[3], price: r[4], from: r[5], ok: r[6], pics: r[7] }; });
var arrow = document.getElementById('arrow').innerHTML, main = document.getElementById('main'), bag = 0;
function money(p) { return p.price ? (p.from ? 'From ' : '') + p.price.toLocaleString('en-US') + ' SEK' : 'Free'; }
function pic(f, w, sizes, eager) {
	return '<span class="pic"><img src="' + CDN + f + '&width=' + w + '" srcset="' + [400, 800, 1200, 1800].map(function (n) { return CDN + f + '&width=' + n + ' ' + n + 'w'; }).join(', ') + '" sizes="' + sizes + '" alt=""' + (eager ? '' : ' loading="lazy"') + '></span>';
}
function card(p) {
	return '<li' + (p.ok ? '' : ' class="gone"') + '><a href="#/p/' + p.id + '">' + pic(p.pics[0], 800, '(max-width: 860px) 50vw, 25vw') + '<h3>' + p.name + (p.x ? ' <span class="soft">' + p.x + '</span>' : '') + '</h3><p class="meta soft">' + (p.ok ? money(p) : 'Sold out') + '</p></a></li>';
}
function of(g, ok) { return P.filter(function (p) { return p.g === g && (ok === U || !!p.ok === ok); }); }
function grid(list) { return '<ul class="goods">' + list.map(card).join('') + '</ul>'; }
function block(title, body, link) { return '<section class="block"><div class="block-head"><h2>' + title + '</h2>' + (link ? '<a class="go meta" href="#/all"><span>All</span>' + arrow + '</a>' : '') + '</div>' + body + '</section>'; }
function files() { return '<ul class="files">' + of('files').map(function (p) { return '<li><a href="#/p/' + p.id + '">' + pic(p.pics[0], 400, '80px') + '<h3>' + p.name + '</h3><p class="meta soft">Free</p></a></li>'; }).join('') + '</ul>'; }
function home() {
	var t = P[0];
	return '<section class="hero" data-hero><div class="hero-photo"><picture><source media="(orientation: portrait)" srcset="../img/251026-12.jpg"><img src="../img/NX650_26.jpg" alt=""></picture></div><h1 class="big">The NX deserves better than generic</h1></section>' +
	'<div class="room"><div class="say"><p>Parts built specifically for it, by someone who’s been riding and modifying one since 2015.</p></div>' +
	'<a class="lead" href="#/p/' + t.id + '">' + pic(t.pics[0], 1200, '100vw', 1) + '<div class="lead-text"><h2 class="big">Rally Tower</h2><p class="meta">Pre-order, ' + money(t).toLowerCase().replace('sek', 'SEK') + '<br><span class="soft">Ships from the beginning of next year</span></p></div></a>' +
	block('Parts for the NX650', grid(of('parts', true).slice(1, 7)), 1) +
	'<section class="why"><img src="../img/230817-33.jpg" alt="" loading="lazy"><dl><div><dt>NX-specific</dt><dd>No adapting generic parts to fit. Everything starts from the NX and works outward.</dd></div><div><dt>Tested on the bike</dt><dd>Every part gets ridden before it gets sold. If it doesn’t work on my bike it doesn’t go out.</dd></div><div><dt>Small batch</dt><dd>Small runs mean closer attention to each part. That’s not a limitation, it’s the point.</dd></div></dl></section>' +
	block('Soft goods', grid(of('goods').slice(0, 4)), 1) + block('Free 3D files', files()) + '</div>';
}
function all() {
	return '<div class="room"><header class="list-head"><h1 class="big">Parts and goods</h1></header>' + block('Parts for the NX650', grid(of('parts', true))) + block('Soft goods', grid(of('goods'))) + block('Free 3D files', files()) + block('Sold out for now', grid(P.filter(function (p) { return !p.ok; }))) + '</div>';
}
var TOWER = '<div class="read"><p>This is the tower I wanted on my own bike. No shortcuts on materials or lighting, built to be the best version I could make.</p><p>Pre-orders ship from the beginning of next year. Some parts come from several suppliers, so exact dates can shift a little. I’ll keep everyone updated as the run comes together.</p></div><div class="more">' +
	[['Mounting', '<p>Mounts without modifying the existing wiring loom. The CDI, fuse box and cables can be housed inside or along the structure. A smaller digital gauge cluster is recommended for a clean setup, as the OEM unit can be hard to fit.</p>'],
	['Lighting', '<p>High-end ECE-approved LED projectors, not budget copies. Separate low and high beam modules, plus a DRL/parking light function. Turn signal mounts fit most M8-base indicators.</p>'],
	['Road use and certification', '<p>The LED projectors are ECE-approved, and the documentation is included. The windscreen material has also been tested, and the test documentation is available to support a TÜV inspection.</p><p>The tower as a whole is not type-approved. In countries with strict inspection rules, such as Germany, it needs to be inspected and registered after fitting. The documentation should help, but the final decision is always up to the individual inspector. Talk to your local inspector before fitting if road use matters to you.</p>'],
	['Included parts', '<ul><li>Base structure</li><li>Windscreen with integrated shader and light cover</li><li>LED projector low beam module</li><li>LED projector high beam module</li><li>Indicator mounts</li><li>Accessory side plates</li><li>Stainless steel fasteners</li><li>3D-print-ready light mask</li></ul>'],
	['Notes', '<p>The logo plate design is still being finalised and may differ from the product images. Depending on handlebars, hand guards or other accessories, minor adjustments may be needed.</p>']].map(function (r) { return '<details><summary>' + r[0] + '</summary><div>' + r[1] + '</div></details>'; }).join('') + '</div>';
function one(p) {
	var tower = p === P[0];
	return '<div class="room"><article class="one">' + '<div class="shots" data-shots>' + p.pics.map(function (f, i) { return pic(f, 1200, '(max-width: 860px) 100vw, 66vw', i < 2); }).join('') + '</div><p class="count meta" data-count>1 / ' + p.pics.length + '</p><div class="buy"><h1 class="big">' + p.name + '</h1><p class="price meta">' + (tower ? '11,500 SEK' : money(p)) + ' <span class="soft">' + (p.price ? 'taxes included' : '3D file') + '</span></p>' +
	(tower ? '<fieldset class="opt"><legend>Edition</legend><label><input type="radio" name="e" checked><span>Raw aluminium spacers</span></label><label><input type="radio" name="e" disabled><span>Black spacers</span><span class="soft">Sold out</span></label></fieldset>' : '') +
	'<button class="add" data-add' + (p.ok ? '' : ' disabled') + '><span>' + (!p.ok ? 'Sold out' : tower ? 'Pre-order' : p.price ? 'Add to bag' : 'Download') + '</span>' + (p.ok ? arrow : '') + '</button>' +
	(tower ? '<dl class="facts"><div><dt>Fits</dt><dd>Honda NX650, RD02 and RD08</dd></div><div><dt>Made of</dt><dd>Aluminium, stainless hardware</dd></div><div><dt>Top plate</dt><dd>AMPS hole pattern</dd></div><div><dt>Ships</dt><dd>From the beginning of next year</dd></div></dl>' + TOWER : '<div class="read soft"><p>The text from your Shopify page goes here. Open the Rally Tower to see a finished one.</p></div>') +
	'</div></article>' + block('More', grid(P.filter(function (q) { return q.g === (p.g === 'used' ? 'parts' : p.g) && q !== p && q.ok; }).slice(0, 4)), 1) + '</div>';
}
function room(r) {
	document.body.className = r;
	document.querySelectorAll('[data-room]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.room === r); });
	try { localStorage.setItem('gm-room', r); } catch (e) {}
}
function bar() {
	var h = document.querySelector('[data-hero]');
	document.querySelector('[data-bar]').toggleAttribute('data-clear', !!h && h.getBoundingClientRect().bottom > 56);
}
function show(first) {
	var m = location.hash.match(/^#\/p\/(.+)/), p = m && P.find(function (q) { return q.id === m[1]; });
	main.innerHTML = p ? one(p) : location.hash === '#/all' ? all() : home();
	if (!first) { scrollTo(0, 0); }
	bar();
	var s = main.querySelector('[data-shots]');
	if (s) { s.addEventListener('scroll', function () { main.querySelector('[data-count]').textContent = Math.round(s.scrollLeft / s.clientWidth) + 1 + ' / ' + s.children.length; }, { passive: true }); }
}
document.addEventListener('click', function (e) {
	var r = e.target.closest('[data-room]'), a = e.target.closest('[data-add]');
	if (r) { room(r.dataset.room); }
	if (a) { bag++; document.querySelector('[data-bag]').textContent = bag; a.firstChild.textContent = 'Added'; }
});
document.addEventListener('error', function (e) {
	var i = e.target;
	if (i.tagName === 'IMG' && /\/5283\/files\//.test(i.srcset)) { i.srcset = i.srcset.replace(/\/5283\/files\//g, '/5283/products/'); i.src = i.src.replace('/5283/files/', '/5283/products/'); }
}, true);
document.querySelector('[data-mail]').addEventListener('submit', function (e) { e.preventDefault(); });
var saved; try { saved = localStorage.getItem('gm-room'); } catch (e) {}
room(saved === 'dark' ? 'dark' : 'light');
addEventListener('hashchange', function () { show(); });
addEventListener('scroll', bar, { passive: true });
show(1);
}());
