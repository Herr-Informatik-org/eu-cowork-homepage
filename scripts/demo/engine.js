/* =====================================================================
   Kisuno · klickbare Demo
   Ein Nachbau des Anwendungsfensters mit vorbereiteten Aufgaben.

   ERZEUGTE DATEI. Quelle: scripts/demo/engine.js (Ablauf und Aufbau) und
   scripts/demo/i18n/*.json (Texte). Bauen: node scripts/demo/bau.mjs

   Einbinden: <div data-kisuno-demo></div> und dieses Skript laden. Das
   Stylesheet (/assets/kisuno-demo.css) holt es sich selbst.
     data-kisuno-demo="rights"  Startaufgabe
     data-kd-set="all"          alle Aufgaben statt der Auswahl fuer die Startseite
     data-kd-set="doc,xls,word" eigene Auswahl (so steht je Bereich ein Fenster auf /demo)
     data-kd-more="/demo"       Verweis auf die Seite mit allen Aufgaben
   Die Sprache folgt <html lang> und dem Ereignis kisuno:langchange.
   Die Antworten sind gestellt und so gewaehlt, dass sie nichts ueber die
   Welt behaupten, was veralten kann.
   ===================================================================== */
(function(){
'use strict';
if (window.KisunoDemo) return;

var L = /*@L@*/{};

/* ---------- Aufbau der Aufgaben (in allen Sprachen gleich) ---------- */
var ALL = ['doc','xls','team','plan','web','rights','approve','word','mail','chart','mask','ask','mem','routine','models'];
/* Startseite: die wichtigsten Aufgaben, so wenige, dass die Auswahl ohne
   seitliches Blaettern Platz hat. Eigene Auswahl je Einbettung:
   data-kd-set="doc,xls,word" (Komma-Liste) oder ein Name aus SETS. */
var SETS = { main:['doc','xls','team','plan','mem','approve','rights'], all:ALL };
/* Bereiche der Seite /demo (scripts/demo/seite.mjs liest sie hier aus). */
var AREAS = [['doc','xls','word','chart','mail'], ['team','plan','routine','mem'], ['web','ask','models'], ['rights','approve','mask']];
/* Stand wie auf /funktionen: n = kommt mit der erneuerten Plattform.
   (w = in Arbeit wird seit dem 15.12.2026 nicht mehr vergeben, die Marke bleibt technisch moeglich.) */
var ST = { xls:'n', team:'n', plan:'n', word:'n', mail:'n', chart:'n', routine:'n' };
var PROJ = { team:1, plan:1 };
var NEXT = { doc:['xls','team'], xls:['chart','team'], team:['plan','word'], plan:['routine','team'], web:['doc','ask'], rights:['approve','mask'],
  approve:['rights','word'], word:['mail','approve'], mail:['plan','doc'], chart:['xls','ask'], mask:['rights','web'], ask:['chart','mail'],
  mem:['doc','routine'], routine:['plan','mem'], models:['web','doc'] };
/* Ein Schritt ist [Art, Schluessel im Textblock der Aufgabe, Zusatz]. */
var FLOW = {
  doc:[['u','q'],['tool','s1'],['p','p1'],['li','li'],['src','src'],['mem','mem']],
  xls:[['u','q'],['plan','plan'],['tool','s1'],['tool','s2'],['p','p1'],['file','file','sheet'],['ws','sheet']],
  team:[['u','q'],['tool','s1'],['tool','s2'],['p','p1'],['file','file','sheet'],['ws','sheet'],['peer','q2'],['tool','s3'],['upd','upd'],['p','p2']],
  plan:[['u','q'],['tool','s1'],['tasks','tasks'],['p','p1'],['view','todo',2]],
  web:[['u','q'],['tool','s1'],['p','p1'],['p','p2'],['src','src']],
  rights:[['u','q'],['tool','s1','no'],['p','p1'],['p','p2']],
  approve:[['u','q'],['tool','s1'],['confirm','cf',{ yes:[['tool','s2'],['p','p1']], no:[['p','pNo']] }]],
  word:[['u','q'],['tool','s1'],['tool','s2'],['p','p1'],['file','file','page'],['ws','page']],
  mail:[['u','q'],['mail','m'],['p','p1']],
  chart:[['u','q'],['tool','s1'],['chart','ch'],['p','p1']],
  mask:[['u','q'],['mask','mk'],['tool','s1'],['p','p1'],['p','p2']],
  ask:[['u','q'],['ask','ak',1],['tool','s1'],['p','p1'],['li','li'],['src','src']],
  mem:[['u','q'],['tool','s1'],['p','p1'],['mem','mem'],['view','mem',0],['gal']],
  routine:[['u','q'],['tool','s1'],['rout','rt'],['p','p1'],['okrun'],['view','rout']]
};
/* To-Do: [Spalte, Prioritaet, erster Tag, Dauer] je Karte aus cards; danach die drei aus der Aufgabe "plan". */
var TD = [[0,'p2',3,1],[0,'p3',1,2],[1,'p1',0,1],[2,'p0',0,1]];
var TDP = [[0,'p2',0,2],[0,'p3',1,2],[0,'p3',3,2]];
var CHART = [184, 96, 42];

var IC = {
  plus:'<path d="M8 3.5v9M3.5 8h9"/>', search:'<circle cx="7" cy="7" r="4"/><path d="m10 10 3 3"/>',
  folder:'<path d="M2 4.5h4l1.5 1.5H14v6.5H2z"/>', todo:'<rect x="2.5" y="2.5" width="11" height="11" rx="3"/><path d="m5.5 8 1.8 1.8 3.2-3.6"/>',
  clock:'<circle cx="8" cy="8" r="5.5"/><path d="M8 5v3l2 1.5"/>', side:'<rect x="2" y="3" width="12" height="10" rx="2"/><path d="M6 3v10"/>',
  chev:'<path d="m6 4 4 4-4 4"/>', left:'<path d="m10 4-4 4 4 4"/>', down:'<path d="m4 6 4 4 4-4"/>', up:'<path d="M8 12.5v-9M4.5 7 8 3.5 11.5 7"/>',
  mic:'<rect x="6" y="2" width="4" height="7.5" rx="2"/><path d="M3.5 8a4.5 4.5 0 0 0 9 0M8 12.5V14"/>',
  check:'<path d="m3.5 8.5 3 3 6-7"/>', ok:'<circle cx="8" cy="8" r="5.5"/><path d="m5.5 8 1.8 1.8 3.2-3.6"/>',
  spin:'<path d="M8 2.5a5.5 5.5 0 1 1-5.5 5.5"/>', lock:'<rect x="3.5" y="7" width="9" height="6.5" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/>',
  file:'<path d="M4 2.5h5.5L12.5 5.5v8H4z"/><path d="M9.5 2.5v3h3"/>', arrow:'<path d="M3 8h10M9.5 4.5 13 8l-3.5 3.5"/>',
  slider:'<path d="M2.5 5h6M11.5 5h2M2.5 11h2M7.5 11h6"/><circle cx="10" cy="5" r="1.5"/><circle cx="6" cy="11" r="1.5"/>',
  x:'<path d="m4 4 8 8M12 4l-8 8"/>', shield:'<path d="M8 2 13 4v4c0 3-2.2 5-5 6-2.8-1-5-3-5-6V4z"/>',
  pause:'<path d="M6 4v8M10 4v8"/>', playi:'<path d="M5.5 3.5v9l7-4.5z"/>', copy:'<rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 5.5v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2"/>',
  doc:'<path d="M4 2.5h5.5L12.5 5.5v8H4z"/><path d="M9.5 2.5v3h3M6 8.5h4M6 11h3"/>',
  xls:'<rect x="2.5" y="3" width="11" height="10" rx="1.5"/><path d="M2.5 6.5h11M6.5 6.5V13"/>',
  team:'<circle cx="6" cy="6" r="2.2"/><path d="M2 13c.4-2.4 2-3.6 4-3.6s3.6 1.2 4 3.6"/><circle cx="11.5" cy="5.5" r="1.8"/><path d="M11.4 9.3c1.6.2 2.6 1.300 2.900 3.200"/>',
  plan:'<path d="M2.5 2.500v11M5 4.500h5M7 8h5.500M5 11.500h3.500"/>',
  web:'<circle cx="8" cy="8" r="5.5"/><path d="M2.5 8h11M8 2.5c1.8 1.6 1.8 9.4 0 11M8 2.5c-1.8 1.6-1.8 9.4 0 11"/>',
  rights:'<path d="M8 2 13 4v4c0 3-2.2 5-5 6-2.8-1-5-3-5-6V4z"/><path d="m6 8 1.5 1.5L10 6.5"/>',
  approve:'<path d="m4 7.500 2.500 2.500L12 4.500M3.500 13h9"/>',
  word:'<path d="M4 2.5h5.5L12.5 5.5v8H4z"/><path d="m6 8 1 3 1-2.200 1 2.200 1-3"/>',
  mail:'<rect x="2.5" y="3.5" width="11" height="9" rx="1.5"/><path d="m3 5 5 4 5-4"/>',
  chart:'<path d="M4 13V8.500M8 13V4M12 13V10M2 13.500h12"/>',
  mask:'<path d="M8 2 13 4v4c0 3-2.2 5-5 6-2.8-1-5-3-5-6V4z"/><path d="M5.800 8h.010M8 8h.010M10.200 8h.010"/>',
  ask:'<path d="M3 3.500h10v7H8.500L5.500 13v-2.500H3z"/><path d="M6.900 6.100c0-1.500 2.400-1.500 2.400 0 0 .8-1.200.9-1.200 1.700"/>',
  mem:'<path d="M8 2.500 9.400 6.600 13.500 8 9.400 9.400 8 13.500 6.600 9.400 2.500 8l4.100-1.400z"/>',
  routine:'<circle cx="8" cy="8" r="5.5"/><path d="M8 5v3l2 1.5"/>',
  models:'<rect x="2.500" y="2.500" width="4.500" height="4.500" rx="1"/><rect x="9" y="2.500" width="4.500" height="4.500" rx="1"/><rect x="2.500" y="9" width="4.500" height="4.500" rx="1"/><rect x="9" y="9" width="4.500" height="4.500" rx="1"/>'
};
/* Modellkarten wie in der Anwendung: Name, Region, Beschreibung (Index in t.mdl).
   Region: w weltweit, eu Europa, ch Schweiz. */
var MODELS = [['GPT-6.1 Terra','w',0], ['GPT-6.1 Terra EU','eu',1], ['Claude Opus 5.5','w',2], ['Claude Opus 5.5 EU','eu',2], ['GLM-5 CH','ch',3], ['Deepseek-v4 CH','ch',4]];
var REG = {
  w:'<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="8" r="5.5"/><path d="M2.5 8h11M8 2.5c1.8 1.6 1.8 9.4 0 11M8 2.5c-1.8 1.6-1.8 9.4 0 11"/></svg>',
  eu:'<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="currentColor"/><g fill="#fff"><circle cx="8" cy="4.4" r=".8"/><circle cx="10.55" cy="5.45" r=".8"/><circle cx="11.6" cy="8" r=".8"/><circle cx="10.55" cy="10.55" r=".8"/><circle cx="8" cy="11.6" r=".8"/><circle cx="5.45" cy="10.55" r=".8"/><circle cx="4.4" cy="8" r=".8"/><circle cx="5.45" cy="5.45" r=".8"/></g></svg>',
  ch:'<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="1.5" width="13" height="13" rx="2.5" fill="#D8232A"/><path d="M8 4.6v6.8M4.6 8h6.8" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>'
};
/* Galaxie des Gedaechtnisses: Anzahl je Art (Reihenfolge wie t.gal.cats),
   Lage der Haufen entlang einer schraegen Achse, feste Saat. Gezeichnet
   wird immer dasselbe Bild, damit die Zahlen in der Legende stimmen. */
var GN = [6, 52, 12, 74, 58, 32];
var GO = [.15, -.75, .55, -.25, .35, .95];
var GAL = null;
function rnd(a){ return function(){ a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function galaxy(){
  if (GAL) return GAL;
  var r = rnd(20261215), pts = [], ed = [], seen = {}, k, i, j;
  var g = function(){ return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); };
  var ax = [Math.cos(.5), Math.sin(.5)], pp = [-ax[1], ax[0]];
  for (k = 0; k < GN.length; k++) for (i = 0; i < GN[k]; i++){
    var a = GO[k] * 170 + g() * 78, b = g() * 50;
    pts.push({ x:Math.max(24, Math.min(576, 300 + ax[0] * a + pp[0] * b)), y:Math.max(20, Math.min(340, 180 + ax[1] * a + pp[1] * b)), c:k, tw:r() < .22 });
  }
  /* Neue Erinnerung (Art Vorgehen): erscheint erst, wenn sie gemerkt ist. */
  pts.push({ x:300 + ax[0] * GO[5] * 150 - 8, y:180 + ax[1] * GO[5] * 150 + 10, c:5, fresh:true });
  for (i = 0; i < pts.length; i++){
    var near = [];
    for (j = 0; j < pts.length; j++) if (j !== i) near.push([Math.pow(pts[i].x - pts[j].x, 2) + Math.pow(pts[i].y - pts[j].y, 2), j]);
    near.sort(function(p, q){ return p[0] - q[0]; });
    for (j = 0; j < (r() < .45 ? 3 : 2); j++){
      var key = Math.min(i, near[j][1]) + '-' + Math.max(i, near[j][1]);
      if (!seen[key]){ seen[key] = 1; ed.push([i, near[j][1]]); }
    }
  }
  var st = [];
  for (i = 0; i < 70; i++) st.push([r() * 600, r() * 360, .3 + r() * .7, .15 + r() * .5]);
  GAL = { pts:pts, ed:ed, st:st };
  return GAL;
}
var GUID = 0;
var K = '<svg viewBox="50 40 104 120" aria-hidden="true"><path d="M50 45A5 5 0 0 1 55 40L79 40A5 5 0 0 1 84 45L84 155A5 5 0 0 1 79 160L55 160A5 5 0 0 1 50 155ZM114.51 41.72A5 5 0 0 1 118.28 40L147.04 40A5 5 0 0 1 150.81 48.28L100.78 105.9A5 5 0 0 1 92 102.62L92 69.47A5 5 0 0 1 93.23 66.19ZM94.7 132.31A5 5 0 0 1 94.7 125.88L108.44 109.49A5 5 0 0 1 116.04 109.42L152.8 151.72A5 5 0 0 1 149.03 160L120.33 160A5 5 0 0 1 116.5 158.22Z"/></svg>';

function ic(n, cls){ return '<svg class="kd-ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 16 16" aria-hidden="true">' + (IC[n] || n) + '</svg>'; }
function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function fn(s){ return esc(s).replace(/\[(\d)\]/g, '<span class="kd-fn">$1</span>'); }
function ini(n){ var p = String(n).split(' '); return (p[0].charAt(0) + (p[1] ? p[1].charAt(0) : '')).toUpperCase(); }
function lang(){ var l = (document.documentElement.lang || 'de').slice(0,2).toLowerCase(); return L[l] ? l : 'de'; }
/* window.__kdFast = true laesst jede Aufgabe ohne Wartezeiten durchlaufen (zum Pruefen). */
function reduced(){ return !!window.__kdFast || !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
function ensureCss(){
  if (document.querySelector('link[data-kd-css], link[href*="kisuno-demo.css"]')) return;
  var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/assets/kisuno-demo.css'; l.setAttribute('data-kd-css','');
  document.head.appendChild(l);
}
function tag(id, t){ var s = ST[id]; return s ? '<em class="kd-tag ' + s + '" title="' + esc(s === 'n' ? t.stNewTip : t.stWorkTip) + '">' + esc(s === 'n' ? t.stNew : t.stWork) + '</em>' : ''; }

function Demo(host){
  this.host = host; this.run = 0; this.view = 'home'; this.cur = null; this.model = MODELS[1][0];
  this.uid = ++GUID; this.memTab = 0; this.gz = 1;
  var sa = host.getAttribute('data-kd-set') || '';
  var set = SETS[sa] || sa.split(',').map(function(x){ return x.trim(); }).filter(function(x){ return ALL.indexOf(x) >= 0; });
  if (!set.length) set = SETS.main;
  var start = host.getAttribute('data-kisuno-demo');
  if (start && set.indexOf(start) < 0 && ALL.indexOf(start) >= 0) set = [start].concat(set);
  var first = set.indexOf(start);
  this.set = set;
  this.order = first > 0 ? set.slice(first).concat(set.slice(0, first)) : set;
  this.auto = !reduced(); this.started = false; this.visible = false; this.timer = 0; this.hover = false;
  this.done = {}; this.pending = null; this.todoTab = 0;
  host.classList.add('kd');
  this.render();
  var self = this;
  host.addEventListener('click', function(e){ self.onClick(e); });
  host.addEventListener('keydown', function(e){ if (e.key === 'Escape'){ self.closePop(); } });
  host.addEventListener('mouseenter', function(){ self.hover = true; });
  host.addEventListener('mouseleave', function(){ self.hover = false; });
  /* Galaxie: Zeigen auf einen hellen Punkt zeigt die Erinnerung dahinter. */
  host.addEventListener('mouseover', function(e){ var n = e.target.closest ? e.target.closest('[data-kd-gm]') : null; if (n) self.gtip(n); });
  host.addEventListener('mouseout', function(e){ var n = e.target.closest ? e.target.closest('[data-kd-gm]') : null; if (n && !(e.relatedTarget && n.contains(e.relatedTarget))) self.gtip(null); });
  if ('IntersectionObserver' in window){
    this.io = new IntersectionObserver(function(en){
      self.visible = en[0].isIntersecting && en[0].intersectionRatio >= .3;
      if (self.visible && !self.started && self.auto){ self.started = true; self.play(self.order[0], true); }
      else if (self.visible && self.auto && self.idle) self.queueNext();
    }, { threshold:[0,.3,.6] });
    this.io.observe(host);
  }
}
Demo.prototype.t = function(){ return L[this.lang]; };
Demo.prototype.q = function(s){ return this.host.querySelector(s); };
Demo.prototype.qa = function(s){ return this.host.querySelectorAll(s); };

/* ---------- Geruest ---------- */
Demo.prototype.render = function(){
  this.lang = lang();
  var t = this.t(), h = '<div class="kd-root">', i, j, id;
  /* Auswahl: Knoepfe brechen um, statt seitlich zu laufen. Darunter Name
     und kurze Erklaerung der laufenden Aufgabe. */
  h += '<div class="kd-stage"><div class="kd-pick"><div class="kd-chips" role="group" aria-label="' + esc(t.pick) + '" data-kd-chips>';
  for (i = 0; i < this.set.length; i++){
    id = this.set[i];
    h += '<button type="button" class="kd-chip" aria-pressed="' + (this.cur === id) + '" data-kd-sc="' + id + '" title="' + esc(t.sc[id].name) + '">' + ic(id) + '<span>' + esc(t.sc[id].chip) + '</span><i></i></button>';
  }
  h += '</div></div>';
  h += '<div class="kd-cap"><p class="kd-now" data-kd-now></p><button type="button" class="kd-auto" data-kd-auto></button></div>';
  h += '<div class="kd-win" role="group" tabindex="-1" aria-label="' + esc(t.aria) + '">';
  /* Seitenleiste: Schmuck fuer das Auge, mit der Maus bedienbar. Wer mit der
     Tastatur kommt, nutzt die Auswahl darueber. */
  h += '<aside class="kd-side" aria-hidden="true"><div class="kd-side-hd"><b>Kisuno</b><span>' + ic('side') + '</span></div><div class="kd-nav">';
  h += '<button type="button" tabindex="-1" class="kd-new" data-kd-view="home"><span class="kd-dot"><svg viewBox="0 0 16 16">' + IC.plus + '</svg></span>' + esc(t.newChat) + '</button>';
  h += '<button type="button" tabindex="-1" data-kd-inert>' + ic('search') + esc(t.search) + '</button>';
  h += '<button type="button" tabindex="-1" data-kd-sc="team">' + ic('folder') + esc(t.projects) + '</button>';
  h += '<button type="button" tabindex="-1" data-kd-view="todo">' + ic('todo') + esc(t.todo) + '<em data-kd-tdn></em></button>';
  h += '<button type="button" tabindex="-1" data-kd-view="rout">' + ic('clock') + esc(t.routines) + '<em data-kd-rtn></em></button>';
  h += '</div><div class="kd-hist"><h4>' + esc(t.projects) + '</h4><p data-kd-proj data-kd-sc="team">' + esc(t.project) + '</p><h4>' + esc(t.history) + '</h4>';
  for (j = 0; j < t.hist.length; j++) h += '<p data-kd-h="' + j + '">' + esc(t.hist[j]) + '</p>';
  h += '</div><button type="button" tabindex="-1" class="kd-acct" data-kd-view="mem"><i>' + ini(t.user) + '</i>' + esc(t.user) + '</button></aside>';
  h += '<div class="kd-main"><header class="kd-top" data-kd-top></header><div class="kd-body" data-kd-body></div>';
  h += '<footer class="kd-foot"><div class="kd-foot-in"><div class="kd-comp"><div class="kd-input is-ph" data-kd-input>' + esc(t.ph) + '</div><div class="kd-bar">';
  h += '<span class="kd-sq">' + ic('plus') + '</span><span class="kd-tool">' + ic('slider') + '<span>' + esc(t.tools) + '</span></span>';
  h += '<button type="button" class="kd-model" data-kd-model aria-haspopup="true"><b data-kd-mname></b><small>· ' + esc(t.autoShort) + '</small></button>';
  h += '<span class="kd-mic">' + ic('mic') + '</span><button type="button" class="kd-send is-off" data-kd-send aria-label="' + esc(t.play) + '">' + ic('up') + '</button>';
  h += '</div></div><div class="kd-under"><span data-kd-pname></span><span>' + esc(t.store) + ic('down') + '</span><span data-kd-mode>' + esc(t.direct) + ic('down') + '</span></div></div></footer>';
  h += '<div class="kd-layer" data-kd-layer hidden></div></div>';
  h += '<aside class="kd-ws" data-kd-ws hidden></aside></div>';
  h += '<div class="kd-below"><p class="kd-note" data-kd-note></p>';
  var more = this.host.getAttribute('data-kd-more');
  if (more){
    if (this.lang !== 'de') more = '/' + this.lang + more;
    h += '<a class="kd-more" href="' + esc(more) + '"><span>' + esc(t.more) + '</span>' + ic('arrow') + '</a>';
  }
  h += '</div></div></div>';
  this.host.innerHTML = h;
  this.body = this.q('[data-kd-body]');
  this.q('[data-kd-mname]').textContent = this.model;
  this.setAuto(this.auto);
  this.counts();
  this.show(this.view === 'chat' ? 'home' : this.view);
};
Demo.prototype.counts = function(){
  var a = this.q('[data-kd-tdn]'), b = this.q('[data-kd-rtn]');
  if (a) a.textContent = this.done.plan ? '5' : '3';
  if (b) b.textContent = this.done.routine ? '2' : '1';
};
Demo.prototype.setAuto = function(on){
  this.auto = on; var b = this.q('[data-kd-auto]'), t = this.t();
  if (!b) return;
  if (reduced()){ b.style.display = 'none'; return; }
  b.innerHTML = ic(on ? 'pause' : 'playi') + '<span>' + esc(on ? t.pause : t.play) + '</span>';
  b.setAttribute('aria-pressed', String(!on));
  if (!on) clearTimeout(this.timer);
};
Demo.prototype.note = function(id){
  var t = this.t(), n = this.q('[data-kd-note]'), s = ST[id];
  if (n) n.innerHTML = esc(t.note) + (s ? ' <b>' + esc(s === 'n' ? t.stNewTip : t.stWorkTip) + '</b>' : '');
  var now = this.q('[data-kd-now]');
  if (now) now.innerHTML = id && t.sc[id] ? '<b>' + esc(t.sc[id].name) + '</b>' + tag(id, t) + '<span>' + esc(t.sc[id].d) + '</span>' : '<b>' + esc(t.pick) + '</b><span>' + esc(t.pickHint) + '</span>';
};

/* ---------- Ansichten ---------- */
Demo.prototype.show = function(view, tab){
  var t = this.t(), layer = this.q('[data-kd-layer]'), self = this;
  this.closePop();
  if (view === 'chat'){ layer.hidden = true; this.view = 'chat'; this.host.setAttribute('data-view','chat'); this.navOn(null); this.note(this.cur); return; }
  this.view = view; this.host.setAttribute('data-view', view); this.host.removeAttribute('data-busy');
  this.navOn(view);
  if (view === 'home'){
    layer.hidden = true; this.closeWs(); this.setInput(''); this.project(false);
    var hs = this.qa('[data-kd-h]');
    for (var k = 0; k < hs.length; k++){ hs[k].className = ''; hs[k].textContent = t.hist[k]; }
    this.q('[data-kd-top]').innerHTML = '';
    this.body.innerHTML = '<div class="kd-home"><div class="kd-mark">' + K + '</div><h3 class="kd-hello">' + esc(t.hello) + '</h3></div>';
    this.mode(false); this.note(null); this._until = 0; this.body.scrollTop = 0;
    return;
  }
  var back = this.cur && FLOW[this.cur] ? '<div class="kd-lbar"><button type="button" data-kd-view="chat">' + ic('left') + '<span>' + esc(t.back) + '</span></button></div>' : '';
  var tabs = function(list, on, attr){ return '<div class="kd-tabs">' + list.map(function(x, n){ return '<button type="button" ' + (attr ? attr + '="' + n + '"' : 'data-kd-inert') + ' aria-pressed="' + (n === on) + '">' + esc(x) + '</button>'; }).join('') + '</div>'; };
  var h = '';
  if (view === 'todo'){
    if (tab != null) this.todoTab = tab;
    var tb = this.todoTab, cards = [], n;
    for (n = 0; n < t.cards.length; n++){ if (this.done.plan && n === 0) continue; cards.push({ x:t.cards[n], d:TD[n] }); }
    if (this.done.plan) for (n = 2; n >= 0; n--) cards.unshift({ x:t.sc.plan.tasks[n], d:TDP[n], fresh:true });
    h += '<header class="kd-top"><span>' + esc(t.todo) + '</span>' + tabs(t.tabsTodo, tb, 'data-kd-tab') + '</header><div class="kd-lbody">';
    if (tb === 0){
      h += '<div class="kd-kan">';
      for (var c = 0; c < 3; c++){
        var inCol = cards.filter(function(o){ return o.d[0] === c; });
        h += '<div class="kd-kcol kd-fade"><h5>' + esc(t.cols[c]) + '<span>' + inCol.length + '</span></h5>' + inCol.map(function(o){ return '<div class="kd-card ' + o.d[1] + (o.fresh ? ' is-new' : '') + '">' + esc(o.x[0]) + '<small>' + esc(o.x[1]) + '</small></div>'; }).join('') + '</div>';
      }
      h += '</div>';
    } else if (tb === 1){
      h += '<div class="kd-list">' + cards.map(function(o){ return '<div class="kd-lrow kd-fade' + (o.d[0] === 2 ? ' is-done' : '') + '"><i></i><b>' + esc(o.x[0]) + '</b><small>' + esc(o.x[1]) + '</small><span class="kd-pill ' + ['', 'in', 'ok'][o.d[0]] + '">' + esc(t.cols[o.d[0]]) + '</span></div>'; }).join('') + '</div>';
    } else if (tb === 2){
      h += '<div class="kd-gantt"><div class="kd-ghd"><span></span><div>' + t.days.map(function(d, n){ return '<b' + (n === 1 ? ' class="now"' : '') + '>' + esc(d) + '</b>'; }).join('') + '</div></div>';
      h += cards.map(function(o, n){ return '<div class="kd-grow"><span>' + esc(o.x[0]) + '</span><div class="kd-gtrack"><i class="' + o.d[1] + (o.d[0] === 2 ? ' is-done' : '') + '" style="--s:' + o.d[2] + ';--l:' + o.d[3] + ';--n:' + n + '"></i></div></div>'; }).join('');
      h += '</div>';
    } else {
      var cnt = [0,0,0]; cards.forEach(function(o){ cnt[o.d[0]]++; });
      var mx = Math.max(cnt[0], cnt[1], cnt[2], 1);
      h += '<div class="kd-bars"><h5>' + esc(t.byStatus) + '</h5>' + cnt.map(function(v, n){ return '<div class="kd-brow"><span>' + esc(t.cols[n]) + '</span><div><i class="s' + n + '" style="--v:' + (v / mx) + ';--n:' + n + '"></i></div><b>' + v + '</b></div>'; }).join('') + '</div>';
    }
    h += '</div>';
  } else if (view === 'rout'){
    var rs = t.routs.map(function(r, n){ return { r:r, c:['', 'nn', 'ok'][n] }; });
    if (this.done.routine) rs.unshift({ r:[t.sc.routine.rt[0], t.sc.routine.rt[1], t.routs[0][2]], c:'', fresh:true });
    h += '<header class="kd-top"><span>' + esc(t.routines) + '</span>' + tabs(t.tabsRout, 0) + '</header><div class="kd-lbody"><div class="kd-rout"><p class="kd-intro">' + esc(t.routIntro) + '</p>';
    h += rs.map(function(o){ return '<div class="kd-rrow kd-fade' + (o.fresh ? ' is-new' : '') + '"><i>' + ic('clock') + '</i><div><b>' + esc(o.r[0]) + '</b><small>' + esc(o.r[1]) + '</small></div><span class="kd-pill ' + o.c + '">' + esc(o.r[2]) + '</span></div>'; }).join('') + '</div></div>';
  } else if (view === 'mem'){
    if (tab != null) this.memTab = tab;
    var mt = this.memTab;
    h += '<header class="kd-top"><span>' + esc(t.memTitle) + '</span><div class="kd-tabs"><button type="button" data-kd-mtab="0" aria-pressed="' + (mt === 0) + '">' + esc(t.memViews[0]) + '</button><button type="button" data-kd-mtab="1" aria-pressed="' + (mt === 1) + '">' + esc(t.memViews[1]) + '<em class="kd-tag n">' + esc(t.stNew) + '</em></button></div></header>';
    if (mt === 1) h += this.galHtml();
    else {
      var ms = t.mems.map(function(m){ return { m:m }; });
      if (this.done.mem) ms.unshift({ m:[t.sc.mem.mem, t.memNew], fresh:true });
      h += '<div class="kd-lbody"><div class="kd-memv"><h5>' + esc(t.memAbout) + '</h5><p class="kd-about">' + esc(t.about) + '</p><h5>' + esc(t.memItems) + '</h5>';
      h += ms.map(function(o){ return '<div class="kd-mrow kd-fade' + (o.fresh ? ' is-new' : '') + '"><i></i><div><b>' + esc(o.m[0]) + '</b><small>' + esc(o.m[1]) + '</small></div></div>'; }).join('') + '</div></div>';
    }
  }
  layer.innerHTML = h + back; layer.hidden = false;
  this.note(view === 'todo' ? 'plan' : view === 'rout' ? 'routine' : view === 'mem' ? 'mem' : null);
  if (view === 'mem' && this.memTab === 1) this.galInit();
};
Demo.prototype.navOn = function(view){
  var nav = this.qa('.kd-side [data-kd-view]');
  for (var i = 0; i < nav.length; i++) nav[i].setAttribute('aria-current', String(nav[i].getAttribute('data-kd-view') === view && view !== 'home'));
};
Demo.prototype.project = function(on){
  var t = this.t(), p = this.q('[data-kd-pname]'), s = this.q('[data-kd-proj]');
  if (p) p.innerHTML = ic('folder') + esc(on ? t.project : t.noProject) + ic('down');
  if (s) s.className = on ? 'on' : '';
};
Demo.prototype.mode = function(plan){ var m = this.q('[data-kd-mode]'), t = this.t(); if (m) m.innerHTML = esc(plan ? t.plan : t.direct) + ic('down'); };
Demo.prototype.setInput = function(txt){
  var el = this.q('[data-kd-input]'), s = this.q('[data-kd-send]');
  if (!el) return;
  if (txt){ el.textContent = txt; el.classList.remove('is-ph'); s.classList.remove('is-off'); }
  else { el.textContent = this.t().ph; el.classList.add('is-ph'); if (!this.busy) s.classList.add('is-off'); }
};
Demo.prototype.setBusy = function(on){
  this.busy = on; var s = this.q('[data-kd-send]');
  if (on){ this.host.setAttribute('data-busy','1'); s.innerHTML = '<span class="kd-stop"></span>'; s.classList.remove('is-off'); }
  else { this.host.removeAttribute('data-busy'); s.innerHTML = ic('up'); s.classList.add('is-off'); }
};
Demo.prototype.progress = function(id, p){
  var els = this.qa('.kd-chip[data-kd-sc]');
  for (var i = 0; i < els.length; i++){
    var on = els[i].getAttribute('data-kd-sc') === id;
    els[i].setAttribute('aria-pressed', String(on));
    els[i].style.setProperty('--kd-p', on ? p : 0);
  }
};
/* Dem Gespraech nach unten folgen. Eigene kleine Schleife statt
   scroll-behavior:smooth: die blieb stehen, wenn sich die Hoehe waehrend
   des Rollens aenderte (Arbeitsbereich geht auf, neue Zeile kommt dazu). */
Demo.prototype.down = function(){
  var b = this.body, self = this;
  if (reduced() || !window.requestAnimationFrame){ b.scrollTop = b.scrollHeight; return; }
  this._until = Date.now() + 900;
  clearTimeout(this._dt);
  this._dt = setTimeout(function(){ if (self._until) b.scrollTop = b.scrollHeight; }, 1000);
  if (this._raf) return;
  var step = function(){
    var d = b.scrollHeight - b.clientHeight - b.scrollTop;
    if (d > 1) b.scrollTop += Math.max(1, d * .2);
    if (Date.now() < self._until) self._raf = requestAnimationFrame(step); else self._raf = 0;
  };
  this._raf = requestAnimationFrame(step);
};
Demo.prototype.add = function(html){
  var col = this.body.firstElementChild, d = document.createElement('div');
  d.innerHTML = html; var el = d.firstElementChild; el.classList.add('kd-fade');
  col.appendChild(el); this.down(); return el;
};

/* ---------- Modellmenue ---------- */
Demo.prototype.closePop = function(){ var p = this.q('.kd-pop'); if (p) p.remove(); };
Demo.prototype.openPop = function(){
  if (this.q('.kd-pop')){ this.closePop(); return; }
  var t = this.t(), self = this, d = document.createElement('div'), lab = { w:t.world, eu:t.eu, ch:t.ch };
  var row = function(m){ return '<button type="button" role="menuitemradio" aria-checked="' + (self.model === m[0]) + '" data-kd-pick="' + esc(m[0]) + '">' + ic('check') + '<span><b>' + esc(m[0]) + '</b><small>' + esc(t.mdl[m[2]]) + '</small></span><span class="kd-reg ' + m[1] + '">' + REG[m[1]] + esc(lab[m[1]]) + '</span></button>'; };
  d.className = 'kd-pop'; d.setAttribute('role','menu');
  d.innerHTML = MODELS.map(row).join('') + '<hr><div class="kd-eff"><span>' + esc(t.effort) + '</span><span>' + esc(t.auto) + ' ›</span></div>';
  this.q('.kd-comp').appendChild(d);
};

/* ---------- Arbeitsbereich neben dem Gespraech ---------- */
Demo.prototype.closeWs = function(){ var w = this.q('[data-kd-ws]'); if (w){ w.hidden = true; w.innerHTML = ''; } this.host.removeAttribute('data-ws'); };
Demo.prototype.openWs = function(kind, id){
  var t = this.t(), sc = t.sc[id], w = this.q('[data-kd-ws]'), h = '', r, c;
  h += '<div class="kd-ws-hd">' + ic(kind === 'sheet' ? 'xls' : 'word') + '<b>' + esc(sc.file[0]) + '</b><em data-kd-ver>' + esc(t.version.replace('{n}', kind === 'page' ? 2 : 1)) + '</em><button type="button" data-kd-wsx aria-label="' + esc(t.close) + '">' + ic('x') + '</button></div>';
  if (kind === 'sheet'){
    var last = sc.rows.length + 1;
    h += '<div class="kd-fx"><span>B' + last + '</span><i>fx</i><code>' + esc(sc.fx) + '</code></div><div class="kd-grid"><table><thead><tr><th></th><th>A</th><th>B</th><th>C</th><th>D</th></tr></thead><tbody>';
    h += '<tr class="hd"><th>1</th>' + sc.head.map(function(x){ return '<td>' + esc(x) + '</td>'; }).join('') + '</tr>';
    for (r = 0; r < sc.rows.length; r++){
      h += '<tr' + (r === sc.rows.length - 1 ? ' class="sum"' : '') + ' style="--n:' + r + '"><th>' + (r + 2) + '</th>';
      for (c = 0; c < 4; c++) h += '<td data-kd-cell="' + r + '-' + c + '"' + (r === sc.rows.length - 1 && c === 1 ? ' class="sel"' : '') + '>' + esc(sc.rows[r][c]) + '</td>';
      h += '</tr>';
    }
    h += '</tbody></table></div><div class="kd-sheets">' + sc.tabs.map(function(x, n){ return '<b' + (n ? '' : ' class="on"') + '>' + esc(x) + '</b>'; }).join('') + '</div>';
  } else {
    var d = sc.doc;
    h += '<div class="kd-fx kd-rv"><span class="kd-sw"></span>' + esc(t.tracked) + '</div><div class="kd-paper"><div class="kd-sheet"><h6>' + esc(d[0]) + '</h6><p>' + esc(d[1]) + '</p>';
    h += '<p class="chg">' + esc(d[2]) + '<del>' + esc(d[3]) + '</del><ins>' + esc(d[4]) + '</ins>' + esc(d[5]) + '<span class="kd-rev">' + esc(sc.rev) + '</span></p><p>' + esc(d[6]) + '</p></div></div>';
  }
  w.innerHTML = h; w.setAttribute('data-kind', kind); w.setAttribute('data-sc', id); w.hidden = false; this.host.setAttribute('data-ws', kind); this.wsId = id;
  var self = this; setTimeout(function(){ self.down(); }, 60);
};

/* ---------- Bedienung ---------- */
Demo.prototype.onClick = function(e){
  var el = e.target.closest ? e.target.closest('[data-kd-sc],[data-kd-view],[data-kd-auto],[data-kd-model],[data-kd-pick],[data-kd-send],[data-kd-go],[data-kd-tab],[data-kd-mtab],[data-kd-gcat],[data-kd-gz],[data-kd-gm],[data-kd-wsx],[data-kd-open],[data-kd-ans],[data-kd-copy]') : null;
  if (!el){ this.closePop(); return; }
  if (el.hasAttribute('data-kd-model')){ this.openPop(); return; }
  if (el.hasAttribute('data-kd-pick')){ this.model = el.getAttribute('data-kd-pick'); this.q('[data-kd-mname]').textContent = this.model; this.closePop(); return; }
  if (el.hasAttribute('data-kd-wsx')){ this.closeWs(); return; }
  if (el.hasAttribute('data-kd-open')){ if (this.cur) this.openWs(el.getAttribute('data-kd-open'), this.cur); return; }
  if (el.hasAttribute('data-kd-copy')){ var sp = el.querySelector('span'); if (sp) sp.textContent = this.t().copied; return; }
  if (el.hasAttribute('data-kd-ans')){ if (this.pending){ var p = this.pending; this.pending = null; p(el.getAttribute('data-kd-ans')); } return; }
  if (el.hasAttribute('data-kd-tab')){ this.show('todo', +el.getAttribute('data-kd-tab')); return; }
  if (el.hasAttribute('data-kd-gm')){ this.gtip(el); return; }
  /* Wer die Galaxie bedient, will sie in Ruhe ansehen: die Automatik haelt an. */
  if (el.hasAttribute('data-kd-mtab') || el.hasAttribute('data-kd-gcat') || el.hasAttribute('data-kd-gz')){
    this.setAuto(false); this.started = true;
    if (el.hasAttribute('data-kd-mtab')){ this.show('mem', +el.getAttribute('data-kd-mtab')); return; }
    if (el.hasAttribute('data-kd-gcat')) this.galFilter(+el.getAttribute('data-kd-gcat'));
    else this.galZoom(+el.getAttribute('data-kd-gz'));
    return;
  }
  if (el.hasAttribute('data-kd-auto')){
    var on = !this.auto; this.setAuto(on);
    if (on){ this.started = true; if (!this.busy) this.play(this.nextId(), true); }
    return;
  }
  /* Ab hier hat der Besucher selbst gesteuert: die Automatik haelt an. */
  this.setAuto(false); this.started = true;
  if (el.hasAttribute('data-kd-view')){
    var v = el.getAttribute('data-kd-view');
    if (v === 'chat'){ this.show('chat'); return; }
    if (v === 'home'){ this.stop(); this.cur = null; this.progress(null, 0); this.show('home'); return; }
    if (this.busy) this.stop();
    this.show(v, el.hasAttribute('data-kd-tabi') ? +el.getAttribute('data-kd-tabi') : null); return;
  }
  if (el.hasAttribute('data-kd-send')){ if (this.busy){ this.stop(); this.idle = true; } else this.play(this.cur ? this.nextId() : this.order[0]); return; }
  this.play(el.getAttribute('data-kd-sc') || el.getAttribute('data-kd-go'));
};
Demo.prototype.stop = function(){ this.run++; this.pending = null; if (this.busy) this.setBusy(false); this.busy = false; };
/* Von aussen angestossen (Knopf "Live ansehen" in einer Kachel). */
Demo.prototype.go = function(id){ this.setAuto(false); this.started = true; this.play(ALL.indexOf(id) >= 0 ? id : this.order[0]); };
Demo.prototype.nextId = function(){ var o = this.order, i = o.indexOf(this.cur); return o[(i + 1) % o.length]; };
Demo.prototype.queueNext = function(){
  var self = this; clearTimeout(this.timer);
  if (!this.auto || reduced()) return;
  this.timer = setTimeout(function tick(){
    if (!self.auto || self.busy) return;
    /* Wer gerade liest oder zeigt, wird nicht unterbrochen. */
    if (!self.visible || self.hover){ self.timer = setTimeout(tick, 1600); return; }
    self.play(self.nextId(), true);
  }, 5600);
};

/* ---------- Ablauf einer Aufgabe ---------- */
Demo.prototype.play = function(id, byAuto){
  var self = this, t = this.t(), sc = t.sc[id], run, fast = reduced();
  if (!sc) return;
  this.stop(); run = this.run;
  clearTimeout(this.timer); this.idle = false; this.cur = id;
  this.closeWs(); this.q('[data-kd-layer]').hidden = true; this.closePop();
  this.note(id);
  if (id === 'models'){
    this.show('home'); this.cur = id; this.note(id); this.progress(id, 1); this.openPop(); this.idle = true;
    if (byAuto) this.queueNext();
    return;
  }
  if (this.view !== 'home') this.show('home');
  this.cur = id; this.note(id);
  this.view = 'chat'; this.mode(!!sc.plan); this.project(!!PROJ[id]); this.progress(id, .04);

  var flow = FLOW[id], total = flow.length + 1, count = 0;
  var ok = function(){ return run === self.run; };
  var wait = function(ms){ return new Promise(function(res){ fast ? res() : setTimeout(res, ms); }); };
  var tick = function(){ count++; self.progress(id, Math.min(.98, count / total)); };
  var x = { work:null, plan:null, items:[], pi:0, steps:null, ans:null };

  function thinking(){ if (x.work) x.work.remove(); x.work = self.add('<div class="kd-work"><i></i><span>' + esc(t.thinking) + '</span></div>'); x.steps = null; x.ans = null; }
  function keepLast(){ if (x.work){ x.work.parentNode.appendChild(x.work); self.down(); } }
  /* Vor dem ersten Stueck Antwort: offene Planschritte abschliessen, die Zeile "Denkt nach" geht. */
  async function settle(){
    if (x.plan){
      for (; x.pi < x.items.length; x.pi++){
        x.items[x.pi].className = 'is-run'; await wait(800); if (!ok()) return;
        x.items[x.pi].className = 'is-done'; x.setPc(x.pi + 1);
      }
      x.plan = null;
    }
    if (x.work){
      x.work.querySelector('span').textContent = t.preparing;
      await wait(620); if (!ok()) return;
      x.work.remove(); x.work = null;
    }
  }
  function bubble(text, who, peer){
    var h = '<div class="kd-user' + (peer ? ' is-peer' : '') + '">' + (who ? '<small><i>' + ini(who) + '</i>' + esc(who) + '</small>' : '') + '<div></div></div>';
    var el = self.add(h); el.lastChild.textContent = text; return el;
  }
  async function type(text){
    if (fast) return;
    var n = text.length, stepN = Math.max(1, Math.ceil(n / 34));
    for (var i = stepN; i < n + stepN; i += stepN){ self.setInput(text.slice(0, i)); await wait(26); if (!ok()) return; }
    await wait(400);
  }
  /* Wartet auf einen Klick des Besuchers; ohne Klick geht es von selbst weiter. */
  function choose(def, ms){
    return new Promise(function(res){
      var doneFlag = false, fin = function(v){ if (doneFlag) return; doneFlag = true; self.pending = null; res(v); };
      self.pending = fin;
      var wEl = self.q('.is-wait'); if (wEl) wEl.style.setProperty('--kd-w', ms + 'ms');
      if (!fast) setTimeout(function(){ if (ok()) fin(def); else fin(null); }, ms);
    });
  }
  function ans(){ if (!x.ans || x.ans.parentNode.lastElementChild !== x.ans){ x.ans = self.add('<div class="kd-ans"></div>'); x.ans.classList.remove('kd-fade'); } return x.ans; }

  var beat = {
    u: async function(b, first){
      await type(sc[b[1]]); if (!ok()) return;
      if (first){
        self.host.setAttribute('data-view','chat');
        var top = '<span>' + esc(sc.title) + '</span>';
        if (PROJ[id]) top += '<small class="kd-crumb">' + ic('folder') + esc(t.project) + '</small><span class="kd-pres" data-kd-pres><i>' + ini(t.user) + '</i></span>';
        self.q('[data-kd-top]').innerHTML = top;
        var hs = self.qa('[data-kd-h]'), rest = t.hist.filter(function(s){ return s !== sc.title; });
        for (var k = 0; k < hs.length; k++){ hs[k].className = (k === 0 ? 'on' : ''); hs[k].textContent = k === 0 ? sc.title : rest[k - 1]; }
        self.body.innerHTML = '<div class="kd-col"></div>';
      }
      bubble(sc[b[1]], PROJ[id] ? t.user : null);
      self.setInput(''); self.setBusy(true); thinking();
      await wait(1000);
    },
    peer: async function(b){
      self.setBusy(false);
      var pres = self.q('[data-kd-pres]');
      if (pres && pres.children.length < 2){ var a = document.createElement('i'); a.className = 'p2 kd-pop2'; a.textContent = ini(t.peer); pres.appendChild(a); }
      await wait(700); if (!ok()) return;
      var ty = self.add('<div class="kd-typing"><i>' + ini(t.peer) + '</i><span>' + esc(t.typing.replace('{n}', t.peer)) + '</span><em><b></b><b></b><b></b></em></div>');
      await wait(1900); if (!ok()) return;
      ty.remove();
      bubble(sc[b[1]], t.peer, true);
      self.setBusy(true); thinking();
      await wait(1000);
    },
    plan: async function(b){
      var el = self.add('<div class="kd-plan"><div class="kd-plan-hd"><b>' + esc(t.plan) + '</b><span data-kd-pc></span><em>' + esc(t.inWork) + '</em></div><ol>' + sc[b[1]].map(function(s){ return '<li><i></i><span>' + esc(s) + '</span></li>'; }).join('') + '</ol></div>');
      x.plan = el; x.items = el.querySelectorAll('li'); x.pi = 0;
      var pc = el.querySelector('[data-kd-pc]');
      x.setPc = function(n){ pc.textContent = t.planOf.replace('{x}', n).replace('{y}', x.items.length); };
      x.setPc(0); keepLast();
      await wait(500);
    },
    tool: async function(b){
      var st = sc[b[1]], no = b[2] === 'no';
      if (!x.steps){ x.steps = self.add('<div class="kd-steps"></div>'); x.steps.classList.remove('kd-fade'); keepLast(); }
      if (x.plan && x.items[x.pi]) x.items[x.pi].className = 'is-run';
      var row = document.createElement('div');
      row.className = 'kd-step kd-fade is-run';
      row.innerHTML = ic('chev','kd-chev') + ic('spin','kd-st') + '<span>' + esc(st[0]) + ' <b>' + esc(st[1]) + '</b></span>';
      x.steps.appendChild(row); self.down();
      await wait(no ? 900 : 1150); if (!ok()) return;
      row.className = 'kd-step' + (no ? ' is-no' : '');
      row.querySelector('.kd-st').outerHTML = ic(no ? 'lock' : 'ok', 'kd-st');
      if (x.plan && x.items[x.pi]){ x.items[x.pi].className = 'is-done'; x.pi++; x.setPc(x.pi); }
    },
    mask: async function(b){
      var m = sc[b[1]];
      if (!x.steps){ x.steps = self.add('<div class="kd-steps"></div>'); x.steps.classList.remove('kd-fade'); keepLast(); }
      var row = document.createElement('div'); row.className = 'kd-step kd-fade is-mask';
      row.innerHTML = ic('chev','kd-chev') + ic('shield','kd-st') + '<span>' + esc(m[0]) + ' <b>' + esc(m[1]) + '</b></span><code>' + esc(m[2]) + '</code>';
      x.steps.appendChild(row); self.down();
      await wait(1100);
    },
    p: async function(b){
      await settle(); if (!ok()) return;
      var para = document.createElement('p'); para.className = 'kd-fade'; para.innerHTML = fn(sc[b[1]]);
      ans().appendChild(para); self.down();
      await wait(560);
    },
    li: async function(b){
      await settle(); if (!ok()) return;
      var ul = document.createElement('ul'); ans().appendChild(ul);
      for (var i = 0; i < sc[b[1]].length; i++){
        var li = document.createElement('li'); li.className = 'kd-fade'; li.innerHTML = fn(sc[b[1]][i]);
        ul.appendChild(li); self.down();
        await wait(360); if (!ok()) return;
      }
    },
    file: async function(b){
      await settle(); if (!ok()) return;
      var f = sc[b[1]];
      self.add('<button type="button" class="kd-file" data-kd-open="' + b[2] + '">' + ic(b[2] === 'sheet' ? 'xls' : 'word') + '<b>' + esc(f[0]) + '</b><span data-kd-fmeta>' + esc(f[1]) + '</span></button>');
      await wait(520);
    },
    ws: async function(b){ self.openWs(b[1], id); await wait(1500); },
    upd: async function(b){
      var u = sc[b[1]], w = self.q('[data-kd-ws]'), r = sc.rows.length - 2, c, cell;
      if (!w || w.hidden){ self.openWs('sheet', id); await wait(500); if (!ok()) return; w = self.q('[data-kd-ws]'); }
      for (c = 0; c < 3; c++){
        cell = w.querySelector('[data-kd-cell="' + r + '-' + (c + 1) + '"]');
        if (cell){ cell.textContent = u[c]; cell.classList.add('is-chg'); }
        await wait(260); if (!ok()) return;
      }
      cell = w.querySelector('[data-kd-cell="' + (r + 1) + '-1"]');
      if (cell){ cell.textContent = u[3]; cell.classList.add('is-chg'); }
      var v = w.querySelector('[data-kd-ver]'); if (v){ v.textContent = t.version.replace('{n}', 2); v.classList.add('is-chg'); }
      var fm = self.q('[data-kd-fmeta]'); if (fm) fm.textContent = t.version.replace('{n}', 2);
      await wait(700);
    },
    src: async function(b){
      await settle(); if (!ok()) return;
      var s = sc[b[1]];
      self.add('<div class="kd-src"><h5>' + ic('down') + esc(t.sources) + ' (' + s.length + ')</h5><ol>' + s.map(function(v, n){ return '<li><b>' + (n + 1) + '</b><span>' + esc(v[0]) + '<small>' + esc(v[1]) + '</small></span></li>'; }).join('') + '</ol></div>');
      await wait(380);
    },
    mem: async function(b){
      await settle(); if (!ok()) return;
      self.add('<div class="kd-mem">' + ic('mem') + '<span>' + esc(t.remembered) + ' <b>' + esc(sc[b[1]]) + '</b></span><button type="button" data-kd-view="mem">' + esc(t.view) + '</button><u>' + esc(t.undo) + '</u></div>');
      if (id === 'mem') self.done.mem = true;
      await wait(420);
    },
    chart: async function(b){
      await settle(); if (!ok()) return;
      var c = sc[b[1]], mx = Math.max.apply(null, CHART);
      self.add('<div class="kd-chart"><h5>' + esc(c[0]) + '</h5>' + CHART.map(function(v, n){ return '<button type="button" class="kd-crow" data-kd-go="xls" style="--v:' + (v / mx) + ';--n:' + n + '"><span>' + esc(c[n + 1]) + '</span><div><i></i></div><b>' + esc(sc.chv[n]) + '</b></button>'; }).join('') + '</div>');
      await wait(1300);
    },
    mail: async function(b){
      await settle(); if (!ok()) return;
      var m = sc[b[1]];
      self.add('<div class="kd-mailc"><dl><dt>' + esc(t.to) + '</dt><dd>' + esc(m[0]) + '</dd><dt>' + esc(t.subject) + '</dt><dd><b>' + esc(m[1]) + '</b></dd></dl><div class="kd-mailb"><p>' + esc(m[2]) + '</p><p>' + esc(m[3]) + '</p><p>' + esc(m[4]) + '<br>' + esc(m[5]) + '</p></div><div class="kd-acts"><button type="button" data-kd-copy>' + ic('copy') + '<span>' + esc(t.copy) + '</span></button><button type="button" class="is-main" data-kd-inert>' + ic('mail') + '<span>' + esc(t.openOutlook) + '</span></button></div></div>');
      await wait(900);
    },
    tasks: async function(b){
      await settle(); if (!ok()) return;
      var ts = sc[b[1]];
      var el = self.add('<div class="kd-tasks"><ol>' + ts.map(function(v, n){ return '<li style="--n:' + n + '"><i></i><span>' + esc(v[0]) + '</span><em>' + esc(v[1]) + '</em><u>' + ini(t.user) + '</u></li>'; }).join('') + '</ol><div class="kd-acts"><button type="button" class="is-main" data-kd-view="todo" data-kd-tabi="2">' + ic('plan') + '<span>' + esc(t.openTodo) + '</span></button></div></div>');
      self.done.plan = true; self.counts();
      await wait(1100);
    },
    rout: async function(b){
      await settle(); if (!ok()) return;
      var r = sc[b[1]];
      self.add('<div class="kd-routc"><i>' + ic('clock') + '</i><div><b>' + esc(r[0]) + '</b><small>' + esc(r[1]) + '</small><p>' + esc(r[2]) + '</p></div><div class="kd-acts"><button type="button" class="is-main" data-kd-ans="ok" data-kd-okrun><span>' + esc(t.confirmRun) + '</span></button></div></div>');
      await wait(500);
    },
    okrun: async function(){
      var btn = self.q('[data-kd-okrun]');
      self.setBusy(false);
      if (btn) btn.classList.add('is-wait');
      var v = await choose('ok', self.auto ? 3200 : 9000); if (!ok() || !v) return;
      if (btn){ btn.classList.remove('is-wait'); btn.classList.add('is-done'); btn.removeAttribute('data-kd-ans'); btn.innerHTML = ic('check') + '<span>' + esc(t.confirmed) + '</span>'; }
      self.done.routine = true; self.counts();
      await wait(700);
    },
    ask: async function(b){
      await settle(); if (!ok()) return;
      var a = sc[b[1]];
      var el = self.add('<div class="kd-askc"><p>' + esc(a[0]) + '</p><div>' + a.slice(1).map(function(o, n){ return '<button type="button" data-kd-ans="' + n + '"' + (n === b[2] ? ' class="is-wait"' : '') + '>' + esc(o) + '</button>'; }).join('') + '</div></div>');
      self.setBusy(false);
      var v = await choose(String(b[2]), self.auto ? 2600 : 9000); if (!ok() || v == null) return;
      var bs = el.querySelectorAll('button');
      for (var i = 0; i < bs.length; i++){ bs[i].removeAttribute('data-kd-ans'); bs[i].classList.remove('is-wait'); bs[i].disabled = true; if (i === +v) bs[i].classList.add('is-on'); }
      bubble(a[+v + 1], null);
      self.setBusy(true); thinking();
      await wait(800);
    },
    confirm: async function(b){
      await settle(); if (!ok()) return;
      var c = sc[b[1]];
      var el = self.add('<div class="kd-cfc"><div class="kd-cf-hd">' + ic('approve') + '<b>' + esc(c[0]) + '</b><em data-kd-cfs>' + esc(t.waits) + '</em></div><p>' + esc(c[1]) + '</p><div class="kd-diff"><div><small>' + esc(t.before) + '</small><del>' + esc(c[2]) + '</del></div>' + ic('arrow') + '<div><small>' + esc(t.after) + '</small><ins>' + esc(c[3]) + '</ins></div></div><div class="kd-acts"><button type="button" data-kd-ans="no">' + esc(t.reject) + '</button><button type="button" class="is-main is-wait" data-kd-ans="yes">' + esc(t.approve) + '</button></div></div>');
      self.setBusy(false);
      var v = await choose('yes', self.auto ? 3400 : 9000); if (!ok() || !v) return;
      var st = el.querySelector('[data-kd-cfs]'), acts = el.querySelector('.kd-acts');
      st.textContent = v === 'yes' ? t.approved : t.rejected; el.classList.add(v === 'yes' ? 'is-yes' : 'is-no'); acts.remove();
      self.setBusy(true); thinking();
      await wait(700); if (!ok()) return;
      var sub = b[2][v];
      for (var i = 0; i < sub.length; i++){ await beat[sub[i][0]](sub[i]); if (!ok()) return; }
    },
    view: async function(b){
      await wait(byAuto ? 1700 : 2200); if (!ok()) return;
      self.setBusy(false);
      self.show(b[1], b[2]);
      /* show() setzt die Ansicht; die Aufgabe bleibt gewaehlt. */
      self.cur = id;
    },
    /* Nach der Liste: dieselbe Erinnerung als neuer Stern in der Galaxie. */
    gal: async function(){
      await wait(2800); if (!ok()) return;
      self.show('mem', 1); self.cur = id;
    }
  };

  (async function(){
    for (var i = 0; i < flow.length; i++){
      await beat[flow[i][0]](flow[i], i === 0); if (!ok()) return;
      tick();
    }
    await settle(); if (!ok()) return;
    self.setBusy(false); self.progress(id, 1);
    var nx = NEXT[id].filter(function(n){ return t.sc[n]; });
    self.add('<div class="kd-next"><h5>' + esc(t.next) + '</h5><div>' + nx.map(function(n){ return '<button type="button" data-kd-go="' + n + '"><span>' + esc(t.sc[n].q) + '</span>' + ic('arrow') + '</button>'; }).join('') + '</div></div>');
    self.idle = true;
    if (byAuto) self.queueNext();
  })();
};

/* ---------- Galaxie des Gedaechtnisses ---------- */
var GHUE = ['#F4C542','#A5D8E6','#C4A5F0','#7AA2F7','#5CC8D8','#8FE3B5'];
Demo.prototype.galHtml = function(){
  var t = this.t(), G = galaxy(), done = !!this.done.mem, u = 'kdg' + this.uid, h, k, i;
  var pts = G.pts.filter(function(p){ return done || !p.fresh; });
  var ed = G.ed.filter(function(e){ return done || (!G.pts[e[0]].fresh && !G.pts[e[1]].fresh); });
  var cnt = GN.slice(); if (done) cnt[5]++;
  /* Benannte Sterne: die Erinnerungen aus der Liste, je der erste Punkt ihrer Art. */
  var first = [], off = 0; for (k = 0; k < GN.length; k++){ first.push(off); off += GN[k]; }
  var named = {}; named[first[3] + 5] = t.mems[0]; named[first[0] + 1] = t.mems[1]; named[first[1] + 3] = t.mems[2];
  this.gm = [];
  h = '<div class="kd-lbody is-gal"><div class="kd-gal">';
  h += '<div class="kd-gcats" role="group" aria-label="' + esc(t.memViews[1]) + '">' + t.gal.cats.map(function(c, n){ return '<button type="button" data-kd-gcat="' + n + '" aria-pressed="false"><i class="c' + n + '"></i>' + esc(c) + ' <small>' + cnt[n] + '</small></button>'; }).join('') + '</div>';
  h += '<div class="kd-gsky"><svg viewBox="0 0 600 360" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs>';
  for (k = 0; k < GHUE.length; k++) h += '<radialGradient id="' + u + k + '"><stop offset="0" stop-color="' + GHUE[k] + '" stop-opacity=".9"/><stop offset=".3" stop-color="' + GHUE[k] + '" stop-opacity=".32"/><stop offset="1" stop-color="' + GHUE[k] + '" stop-opacity="0"/></radialGradient>';
  h += '</defs><g class="kd-gst">' + G.st.map(function(s){ return '<circle cx="' + s[0].toFixed(1) + '" cy="' + s[1].toFixed(1) + '" r="' + s[2].toFixed(2) + '" opacity="' + s[3].toFixed(2) + '"/>'; }).join('') + '</g>';
  h += '<g class="kd-gz" data-kd-gzg><path class="kd-gl" d="' + ed.map(function(e){ var a = G.pts[e[0]], b = G.pts[e[1]]; return 'M' + a.x.toFixed(1) + ' ' + a.y.toFixed(1) + 'L' + b.x.toFixed(1) + ' ' + b.y.toFixed(1); }).join('') + '"/>';
  var self = this;
  for (k = 0; k < GN.length; k++){
    h += '<g class="kd-gk" data-k="' + k + '">';
    for (i = 0; i < G.pts.length; i++){
      var p = G.pts[i]; if (p.c !== k || (p.fresh && !done)) continue;
      var x = p.x.toFixed(1), y = p.y.toFixed(1), nm = p.fresh ? [t.sc.mem.mem, t.memNew] : named[i];
      h += '<circle class="h' + (p.tw ? ' tw' : '') + '" cx="' + x + '" cy="' + y + '" r="' + (nm ? 13 : 8) + '" fill="url(#' + u + k + ')"/>';
      h += '<circle class="p c' + k + (nm ? ' is-named' : '') + '" cx="' + x + '" cy="' + y + '" r="' + (nm ? 2.8 : 1.9) + '"/>';
      if (nm){
        if (p.fresh) h += '<circle class="kd-gring" cx="' + x + '" cy="' + y + '" r="9"/>';
        h += '<circle class="kd-ghit" data-kd-gm="' + self.gm.length + '"' + (p.fresh ? ' data-kd-gnew' : '') + ' cx="' + x + '" cy="' + y + '" r="12"/>';
        self.gm.push([nm[0], nm[1], k]);
      }
    }
    h += '</g>';
  }
  h += '</g></svg>';
  h += '<div class="kd-gzoom"><button type="button" data-kd-gz="1" aria-label="' + esc(t.gal.zin) + '">' + ic('plus') + '</button><button type="button" data-kd-gz="-1" aria-label="' + esc(t.gal.zout) + '">' + ic('<path d="M3.5 8h9"/>') + '</button><button type="button" data-kd-gz="0">' + esc(t.gal.all) + '</button></div>';
  h += '<div class="kd-gtip" hidden></div></div>';
  h += '<p class="kd-gcap">' + esc(t.gal.cap.replace('{n}', pts.length).replace('{x}', ed.length)) + '</p></div></div>';
  this.gz = 1;
  return h;
};
Demo.prototype.galInit = function(){
  var self = this;
  /* Erst nach dem Zeichnen messen, sonst steht die Beschriftung am falschen Ort. */
  requestAnimationFrame(function(){ requestAnimationFrame(function(){ self.gtip(null); }); });
};
Demo.prototype.gtip = function(n){
  var sky = this.q('.kd-gsky'); if (!sky) return;
  var tip = sky.querySelector('.kd-gtip');
  if (!n) n = sky.querySelector('[data-kd-gnew]');
  if (!n){ tip.hidden = true; return; }
  var m = this.gm[+n.getAttribute('data-kd-gm')], t = this.t(); if (!m) return;
  tip.innerHTML = '<b>' + esc(m[0]) + '</b><small><i class="c' + m[2] + '"></i>' + esc(m[1]) + '</small>';
  tip.className = 'kd-gtip' + (n.hasAttribute('data-kd-gnew') ? ' is-new' : '');
  tip.hidden = false;
  var a = n.getBoundingClientRect(), b = sky.getBoundingClientRect(), w = tip.offsetWidth;
  var x = a.left + a.width / 2 - b.left, y = a.top + a.height / 2 - b.top;
  tip.style.left = Math.max(w / 2 + 8, Math.min(b.width - w / 2 - 8, x)) + 'px';
  tip.style.top = y + 'px';
  tip.classList.toggle('below', y < tip.offsetHeight + 24);
};
Demo.prototype.galFilter = function(k){
  var gal = this.q('.kd-gal'); if (!gal) return;
  var on = gal.getAttribute('data-f') === String(k) ? null : k, i;
  if (on === null) gal.removeAttribute('data-f'); else gal.setAttribute('data-f', String(on));
  var bs = gal.querySelectorAll('[data-kd-gcat]'), gs = gal.querySelectorAll('.kd-gk');
  for (i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', String(on !== null && +bs[i].getAttribute('data-kd-gcat') === on));
  for (i = 0; i < gs.length; i++) gs[i].classList.toggle('off', on !== null && +gs[i].getAttribute('data-k') !== on);
};
Demo.prototype.galZoom = function(d){
  var g = this.q('[data-kd-gzg]'), self = this; if (!g) return;
  this.gz = d === 0 ? 1 : Math.max(1, Math.min(3.2, this.gz * (d > 0 ? 1.4 : 1 / 1.4)));
  g.style.transform = 'scale(' + this.gz.toFixed(3) + ')';
  var tip = this.q('.kd-gtip'); if (tip) tip.hidden = true;
  setTimeout(function(){ if (self.gz === 1 || reduced()) self.gtip(null); }, reduced() ? 0 : 460);
};

function mount(el){
  if (!el || el.__kd) return el && el.__kd;
  ensureCss();
  el.__kd = new Demo(el);
  return el.__kd;
}
function mountAll(){ var els = document.querySelectorAll('[data-kisuno-demo]'); for (var i = 0; i < els.length; i++) mount(els[i]); }
function relang(){
  var els = document.querySelectorAll('[data-kisuno-demo]');
  for (var i = 0; i < els.length; i++){
    var d = els[i].__kd;
    if (d && d.lang !== lang()){ d.stop(); d.cur = null; d.view = 'home'; d.render(); d.idle = true; if (d.auto && d.started) d.queueNext(); }
  }
}
window.addEventListener('kisuno:langchange', function(){ setTimeout(relang, 0); });
try { new MutationObserver(relang).observe(document.documentElement, { attributes:true, attributeFilter:['lang'] }); } catch(e){}
window.KisunoDemo = { mount:mount, mountAll:mountAll, ids:ALL, play:function(el, id){ var d = mount(el); if (d) d.go(id); } };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountAll); else mountAll();
})();
