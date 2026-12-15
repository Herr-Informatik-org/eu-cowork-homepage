# -*- coding: utf-8 -*-
"""Erzeugt funktionen/index.html aus daten.py und text.py.

Kopf- und Fussleiste werden byteweise aus governance/index.html uebernommen:
diese Datei ist laut Projektgedaechtnis die Referenzfassung der Chrome.
"""
import io, json, os, re, sys

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(os.path.dirname(HIER))  # scripts/funktionen -> Wurzel des Repos
sys.path.insert(0, HIER)
import daten, text

ZIEL = os.path.join(WURZEL, 'funktionen/index.html')
REF = os.path.join(WURZEL, 'governance/index.html')
LANGS = ('en', 'fr', 'it', 'es')


# --------------------------------------------------------------- Schluessel
def schluessel():
    """Gibt (key_n, key_d, bereich, marke, name, satz) je Eintrag."""
    zaehler = {}
    out = []
    for b, mk, n, s in daten.F:
        zaehler[b] = zaehler.get(b, 0) + 1
        k = 'f.%s%d' % (b, zaehler[b])
        out.append((k + '.n', k + '.d', b, mk, n, s))
    return out


EINTRAEGE = schluessel()


def deutsch():
    """Vollstaendiges deutsches Woerterbuch der Seite, als Vorlage fuer die Uebersetzung."""
    d = dict(text.T)
    for bid, name, intro in daten.BEREICHE:
        d['b.%s.n' % bid] = name
        d['b.%s.i' % bid] = intro
    for kn, kd, b, mk, n, s in EINTRAEGE:
        d[kn] = n
        d[kd] = s
    return d


# ------------------------------------------------------------------ Bausteine
def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


def attr(s):
    return s.replace('&', '&amp;').replace('"', '&quot;').replace('<', '&lt;')


def t(key, tag='p', cls=None, extra=''):
    """Ein uebersetzbares Blatt. Der deutsche Text steht im Markup."""
    k = ' class="%s"' % cls if cls else ''
    return '<%s%s%s data-i18n="%s">%s</%s>' % (tag, k, extra, key, D[key], tag)


D = deutsch()


def chrome():
    s = io.open(REF, encoding='utf-8').read()
    a = s.index('<a class="euc-skip"')
    b = s.index('</header>') + len('</header>')
    kopf = s[a:b]
    # Der Verweis, der auf diese Seite selbst zeigt, traegt aria-current. Das
    # ist die einzige erlaubte Abweichung von der Referenzfassung des Kopfs.
    marke = '<a href="/funktionen" data-i18n="chrome.nav.features">'
    assert kopf.count(marke) == 2, 'Funktionen-Verweis im Kopf nicht zweimal gefunden'
    kopf = kopf.replace(marke, '<a href="/funktionen" aria-current="page" data-i18n="chrome.nav.features">')
    c = s.index('<footer class="euc-footer">')
    e = s.index('</footer>', c) + len('</footer>')
    fuss = s[c:e]
    # Der Verweis auf die Funktionen zeigt neu auf diese Seite.
    fuss_neu = fuss.replace('href="/#funktionen" data-i18n="chrome.footer.link.features"',
                            'href="/funktionen" data-i18n="chrome.footer.link.features"')
    assert 'href="/funktionen" data-i18n="chrome.footer.link.features"' in fuss_neu, \
        'Fussleisten-Verweis auf die Funktionen nicht gefunden'
    return kopf, fuss_neu


KOPF_CHROME, FUSS_CHROME = chrome()


def head():
    titel = D['meta.title']
    besch = META_DE['description']
    og = META_DE['ogDescription']
    tw = META_DE['twDescription']
    return '''<!DOCTYPE html>
<html lang="de-CH">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">

<title data-i18n="meta.title">%(titel)s</title>
<meta name="description" content="%(besch)s">
<link rel="canonical" href="https://kisuno.ai/funktionen">
<!-- i18n:hreflang:start -->
<link rel="alternate" hreflang="de" href="https://kisuno.ai/funktionen">
<link rel="alternate" hreflang="en" href="https://kisuno.ai/en/funktionen">
<link rel="alternate" hreflang="fr" href="https://kisuno.ai/fr/funktionen">
<link rel="alternate" hreflang="it" href="https://kisuno.ai/it/funktionen">
<link rel="alternate" hreflang="es" href="https://kisuno.ai/es/funktionen">
<link rel="alternate" hreflang="x-default" href="https://kisuno.ai/funktionen">
<!-- i18n:hreflang:end -->

<meta property="og:type" content="article">
<meta property="og:site_name" content="Kisuno">
<meta property="og:locale" content="de_CH">
<meta property="og:url" content="https://kisuno.ai/funktionen">
<meta property="og:title" content="%(titel)s">
<meta property="og:description" content="%(og)s">
<meta property="og:image" content="https://kisuno.ai/og/kisuno-og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Kisuno: Ihr KI-Kollege. Bleibt in Europa.">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="%(titel)s">
<meta name="twitter:description" content="%(tw)s">
<meta name="twitter:image" content="https://kisuno.ai/og/kisuno-og.png">

<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/inter-400-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/inter-500-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/inter-600-latin.woff2" as="font" type="font/woff2" crossorigin>
<script src="/assets/i18n.js"></script>
<link rel="stylesheet" href="/assets/content.css">
<link rel="stylesheet" href="/assets/kisuno-demo.css">
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=AW-18394206044"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'AW-18394206044');
</script>
<script defer src="/assets/kisuno-demo.js"></script>
<script defer src="/_vercel/insights/script.js"></script>
</head>
<body>
''' % {'titel': attr(titel), 'besch': attr(besch), 'og': attr(og), 'tw': attr(tw)}


META_DE = {
    'title': text.T['meta.title'],
    'description': 'Was Kisuno im Arbeitstag übernimmt: Word, Excel und PowerPoint erzeugen und gezielt ändern, Ihr ERP und Microsoft 365 anbinden, Rechte je Werkzeug.',
    'ogTitle': text.T['meta.title'],
    'ogDescription': 'Die ganze Funktionsübersicht: 144 Funktionen in neun Bereichen, mit einer Marke an jedem Punkt, den die erneuerte Plattform neu mitbringt.',
    'twTitle': text.T['meta.title'],
    'twDescription': 'Dateien erzeugen und gezielt ändern, Ihre Systeme anbinden, Rechte je Werkzeug, Gedächtnis auf Ihrer Instanz.',
    'abstract': 'Kisuno erzeugt Word-, Excel-, PowerPoint- und PDF-Dateien im Erscheinungsbild des Unternehmens und ändert eine bestehende Datei an der genannten Stelle, auf Wunsch mit Änderungsnachverfolgung. Das persönliche Gedächtnis liegt auf der eigenen Instanz, sichtbar nur für die Person, mit Gültigkeit und Herkunft an jedem Eintrag. Angebunden werden das ERP des Unternehmens, das RMM-System NinjaOne, Microsoft 365, SharePoint, freigegebene Ordner des eigenen Rechners und alles Weitere über das Model Context Protocol; über den Zugriff entscheidet eine Regelkette vor dem Modellaufruf, mit Rechten bis auf das einzelne Werkzeug und einem Protokolleintrag vor jedem Aufruf. Kennungen und Namen ersetzt Kisuno vor jedem Modellaufruf durch Platzhalter und tauscht sie erst auf dem eigenen Server zurück. Die Plattform ist als ein Programm mit PostgreSQL neu gebaut.',
}


def jsonld():
    node = {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": "https://kisuno.ai/funktionen#webpage",
        "url": "https://kisuno.ai/funktionen",
        "name": META_DE['title'],
        "inLanguage": "de-CH",
        "isPartOf": {"@id": "https://kisuno.ai/#website"},
        "about": {"@id": "https://kisuno.ai/#software"},
        "description": META_DE['description'],
        "breadcrumb": {
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Start", "item": "https://kisuno.ai/"},
                {"@type": "ListItem", "position": 2, "name": "Funktionen", "item": "https://kisuno.ai/funktionen"},
            ],
        },
        "abstract": META_DE['abstract'],
        "publisher": {"@id": "https://kisuno.ai/#organization"},
        "dateModified": "2026-12-15",
    }
    return '<script type="application/ld+json">\n%s\n</script>\n' % json.dumps(node, ensure_ascii=False, indent=2)


# -------------------------------------------------------------------- Rumpf
# Karten mit einem Verweis auf einen Blogartikel: Nummer -> Ziel
KARTEN_LINK = {2: '/blog/ki-memory-wissensgraph', 4: '/blog/ki-produktion'}


def nutzen_karte(i):
    kt, kp, kb = 'nutzen.k%dt' % i, 'nutzen.k%dp' % i, 'nutzen.k%db' % i
    link = ''
    if i in KARTEN_LINK:
        kl = 'nutzen.k%dl' % i
        link = ('\n        <p class="fx-nk-l"><a href="%s" '
                'data-i18n="%s">%s</a></p>' % (KARTEN_LINK[i], kl, D[kl]))
    return '''      <article class="fx-nk">
        <p class="fx-nk-nr" aria-hidden="true">%(nr)d</p>
        %(titel)s
        %(satz)s
        <div class="fx-nk-b">
          %(blabel)s
          %(beispiel)s
        </div>%(link)s
      </article>''' % {
        'nr': i,
        'titel': t(kt, 'h3', 'fx-nk-t'),
        'satz': t(kp, 'p', 'fx-nk-p'),
        'blabel': t('nutzen.beispiel', 'p', 'fx-nk-bl'),
        'beispiel': t(kb, 'p', 'fx-nk-bp'),
        'link': link,
    }


def tabelle():
    zeilen = []
    for i in (1, 2, 3, 4):
        zeilen.append('''            <tr>
              <th scope="row" data-i18n="neu.tab.r%(i)d">%(r)s</th>
              <td data-i18n="neu.tab.v%(i)da">%(a)s</td>
              <td class="fx-tab-neu" data-i18n="neu.tab.v%(i)db">%(b)s</td>
            </tr>''' % {'i': i, 'r': D['neu.tab.r%d' % i],
                        'a': D['neu.tab.v%da' % i], 'b': D['neu.tab.v%db' % i]})
    return '''      <div class="table-wrap">
        <table class="fx-tab">
          <caption data-i18n="neu.tab.caption">%(cap)s</caption>
          <thead>
            <tr>
              <th scope="col" data-i18n="neu.tab.th1">%(th1)s</th>
              <th scope="col" data-i18n="neu.tab.th2">%(th2)s</th>
              <th scope="col" data-i18n="neu.tab.th3">%(th3)s</th>
            </tr>
          </thead>
          <tbody>
%(zeilen)s
          </tbody>
        </table>
      </div>''' % {'cap': D['neu.tab.caption'], 'th1': D['neu.tab.th1'],
                   'th2': D['neu.tab.th2'], 'th3': D['neu.tab.th3'],
                   'zeilen': '\n'.join(zeilen)}


def uebersicht():
    """Legende, Suchfeld, Sprungleiste und die neun Gruppen."""
    zahl = {}
    for b, mk, n, s in daten.F:
        zahl[b] = zahl.get(b, 0) + 1

    sprung = []
    for bid, name, intro in daten.BEREICHE:
        sprung.append('        <li><a href="#fx-%(id)s"><span data-i18n="b.%(id)s.n">%(n)s</span>'
                      ' <b aria-hidden="true">%(z)d</b></a></li>'
                      % {'id': bid, 'n': D['b.%s.n' % bid], 'z': zahl[bid]})

    gruppen = []
    for bid, name, intro in daten.BEREICHE:
        zeilen = []
        for kn, kd, b, mk, n, s in EINTRAEGE:
            if b != bid:
                continue
            marke = ''
            kls = ' fx-e'
            if mk == 'neu':
                marke = '\n            <span class="fx-tag fx-tag-neu" data-i18n="ueb.tag.neu">%s</span>' % D['ueb.tag.neu']
                kls += ' is-neu'
            elif mk == 'arbeit':
                marke = '\n            <span class="fx-tag fx-tag-arbeit" data-i18n="ueb.tag.arbeit">%s</span>' % D['ueb.tag.arbeit']
                kls += ' is-arbeit'
            elif mk == 'geplant':
                marke = '\n            <span class="fx-tag fx-tag-geplant" data-i18n="ueb.tag.geplant">%s</span>' % D['ueb.tag.geplant']
                kls += ' is-geplant'
            zeilen.append('''        <li class="%(kls)s" data-fx-e>
          <div class="fx-e-k">
            <p class="fx-e-n" data-i18n="%(kn)s">%(n)s</p>%(marke)s
          </div>
          <p class="fx-e-d" data-i18n="%(kd)s">%(s)s</p>
        </li>''' % {'kls': kls.strip(), 'kn': kn, 'n': esc(n), 'marke': marke, 'kd': kd, 's': esc(s)})

        gruppen.append('''    <div class="fx-gruppe" id="fx-%(id)s" data-fx-gruppe>
      <h3 class="fx-gruppe-t" data-i18n="b.%(id)s.n">%(name)s</h3>
      <p class="fx-gruppe-s" data-i18n="b.%(id)s.i">%(intro)s</p>
      <ul class="fx-liste">
%(zeilen)s
      </ul>
    </div>''' % {'id': bid, 'name': D['b.%s.n' % bid], 'intro': D['b.%s.i' % bid],
                 'zeilen': '\n'.join(zeilen)})

    return '''    <section class="euc-section">
      <h2 id="uebersicht" data-i18n="ueb.h2">%(h2)s</h2>
      %(p)s

      <div class="fx-legende">
        %(legt)s
        <ul>
          <li><span class="fx-tag fx-tag-heute" data-i18n="ueb.leg.h">%(legh)s</span> <span data-i18n="ueb.leg.hd">%(leghd)s</span></li>
          <li><span class="fx-tag fx-tag-neu" data-i18n="ueb.tag.neu">%(tneu)s</span> <span data-i18n="ueb.leg.nd">%(legnd)s</span></li>
          <li><span class="fx-tag fx-tag-arbeit" data-i18n="ueb.tag.arbeit">%(tarb)s</span> <span data-i18n="ueb.leg.ad">%(legad)s</span></li>
          <li><span class="fx-tag fx-tag-geplant" data-i18n="ueb.tag.geplant">%(tgep)s</span> <span data-i18n="ueb.leg.gd">%(leggd)s</span></li>
        </ul>
      </div>

      <div class="fx-filter" data-fx-filter hidden>
        <label class="fx-such" for="fx-q">
          <span class="fx-such-l" data-i18n="ueb.such.l">%(suchl)s</span>
          <input class="fx-such-i" id="fx-q" type="search" autocomplete="off" spellcheck="false">
        </label>
        <p class="fx-zaehler" data-fx-treffer aria-live="polite" hidden><b data-fx-n>0</b> <span data-i18n="ueb.treffer">%(treffer)s</span></p>
      </div>

      <nav class="fx-sprung" aria-label="Bereiche">
        %(sprungt)s
        <ul>
%(sprung)s
        </ul>
      </nav>

      %(leer)s

%(gruppen)s
    </section>''' % {
        'h2': D['ueb.h2'],
        'p': t('ueb.p', 'p', 'fx-sub'),
        'legt': t('ueb.leg.t', 'p', 'fx-legende-t'),
        'legh': D['ueb.leg.h'], 'leghd': D['ueb.leg.hd'],
        'tneu': D['ueb.tag.neu'], 'legnd': D['ueb.leg.nd'],
        'tarb': D['ueb.tag.arbeit'], 'legad': D['ueb.leg.ad'],
        'tgep': D['ueb.tag.geplant'], 'leggd': D['ueb.leg.gd'],
        'suchl': D['ueb.such.l'], 'treffer': D['ueb.treffer'],
        'sprungt': t('ueb.sprung.t', 'p', 'fx-sprung-t'),
        'sprung': '\n'.join(sprung),
        'leer': '<p class="fx-leer" data-fx-leer data-i18n="ueb.leer" hidden>%s</p>' % D['ueb.leer'],
        'gruppen': '\n\n'.join(gruppen),
    }


FILTER_JS = '''<script>
/* Filter der Funktionsuebersicht. Ohne JavaScript steht die ganze Liste da und
   das Suchfeld bleibt verborgen: ein Feld ohne Wirkung ist schlimmer als keins.
   Nach einem Sprachwechsel steht neuer Text in den Eintraegen, darum laeuft der
   Filter auf das Ereignis hin noch einmal. */
(function () {
  var q = document.getElementById('fx-q');
  if (!q) return;
  var kasten = document.querySelector('[data-fx-filter]');
  if (kasten) kasten.hidden = false;

  var eintraege = [].slice.call(document.querySelectorAll('[data-fx-e]'));
  var gruppen = [].slice.call(document.querySelectorAll('[data-fx-gruppe]'));
  var zahl = document.querySelector('[data-fx-n]');
  var treffer = document.querySelector('[data-fx-treffer]');
  var leer = document.querySelector('[data-fx-leer]');

  /* Wer "gedachtnis" tippt, soll "Gedaechtnis" finden, und in den uebrigen
     Sprachen genauso. */
  function norm(s) {
    s = String(s).toLowerCase();
    if (s.normalize) s = s.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '');
    return s.replace(/\\u00df/g, 'ss');
  }

  function anwenden() {
    var w = norm(q.value).split(/\\s+/).filter(Boolean);
    var n = 0;
    for (var i = 0; i < eintraege.length; i++) {
      var el = eintraege[i];
      var txt = norm(el.textContent || '');
      var hit = true;
      for (var j = 0; j < w.length; j++) {
        if (txt.indexOf(w[j]) < 0) { hit = false; break; }
      }
      el.hidden = !hit;
      if (hit) n++;
    }
    for (var g = 0; g < gruppen.length; g++) {
      gruppen[g].hidden = gruppen[g].querySelectorAll('[data-fx-e]:not([hidden])').length === 0;
    }
    if (zahl) zahl.textContent = String(n);
    if (treffer) treffer.hidden = w.length === 0;
    if (leer) leer.hidden = n > 0;
  }

  q.addEventListener('input', anwenden);
  window.addEventListener('kisuno:langchange', function () { setTimeout(anwenden, 0); });
  anwenden();
})();
</script>
'''


def woerterbuch():
    """en/fr/it/es aus uebersetzung/<lang>.json, soweit vorhanden."""
    d = {}
    for l in LANGS:
        p = os.path.join(HIER, 'uebersetzung', '%s.json' % l)
        d[l] = json.load(io.open(p, encoding='utf-8')) if os.path.exists(p) else {}
    return ('<script>window.EUC_I18N = %s;</script>\n'
            % json.dumps(d, ensure_ascii=False, indent=2, sort_keys=True))


def rumpf():
    karten = [nutzen_karte(i) for i in range(1, 7)]
    return '''
%(kopf)s

<main class="euc-main" id="inhalt">

  <!-- ==================== BREADCRUMB ==================== -->
  <div class="euc-wrap">
    <nav class="euc-breadcrumb" aria-label="Brotkrumen">
      <ol>
        <li><a href="/" data-i18n="chrome.crumb.home">Start</a></li>
        <li><span aria-current="page" data-i18n="crumb.current">%(crumb)s</span></li>
      </ol>
    </nav>
  </div>

  <!-- ==================== HERO ==================== -->
  <section class="euc-wrap euc-hero">
    %(eyebrow)s
    %(h1)s
    %(lead)s
  </section>

  <!-- ==================== KLICKBARE DEMO ==================== -->
  <section class="euc-wrap-wide kd-embed" aria-labelledby="demo">
    <h2 id="demo" data-i18n="demo.h2">%(demoh2)s</h2>
    %(demop)s
    <div data-kisuno-demo data-kd-set="all" data-kd-more="/demo"></div>
  </section>

  <div class="euc-wrap">

    <!-- ==================== KURZ GESAGT ==================== -->
    <div class="kurz-gesagt">
      %(kurzt)s
      <ul>
        %(kurz1)s
        %(kurz2)s
        %(kurz3)s
        %(kurz4)s
        %(kurz5)s
      </ul>
    </div>

    <!-- ==================== INHALTSVERZEICHNIS ==================== -->
    <nav class="toc" aria-label="Inhalt dieser Seite">
      %(toct)s
      <ol>
        <li><a href="#nutzen" data-i18n="toc.item1">%(toc1)s</a></li>
        <li><a href="#neugebaut" data-i18n="toc.item2">%(toc2)s</a></li>
        <li><a href="#uebersicht" data-i18n="toc.item3">%(toc3)s</a></li>
        <li><a href="#unterschied" data-i18n="toc.item4">%(toc4)s</a></li>
      </ol>
    </nav>

    <!-- ==================== NUTZEN ==================== -->
    <section class="euc-section">
      <h2 id="nutzen" data-i18n="nutzen.h2">%(nutzenh2)s</h2>
      %(nutzenp)s
      <div class="fx-nutzen">
%(karten)s
      </div>
    </section>

    <!-- ==================== NEU GEBAUT ==================== -->
    <section class="euc-section">
      <h2 id="neugebaut" data-i18n="neu.h2">%(neuh2)s</h2>
      %(neup1)s
      %(neup2)s

%(tabelle)s
      %(neuquelle)s

      <div class="fx-warum">
        <div class="fx-warum-k">
          %(warumt)s
          <ul>
            %(warum1)s
            %(warum2)s
            %(warum3)s
            %(warum4)s
          </ul>
        </div>
      </div>

      <div class="fx-stand">
        %(standt)s
        %(standp)s
      </div>
    </section>

    <!-- ==================== UEBERSICHT ==================== -->
%(uebersicht)s

    <!-- ==================== UNTERSCHIED ==================== -->
    <section class="euc-section">
      <h2 id="unterschied" data-i18n="unter.h2">%(unterh2)s</h2>
      %(unterp)s
      <ul class="fx-unter">
        %(unter1)s
        %(unter2)s
        %(unter3)s
        %(unter4)s
        %(unter5)s
      </ul>
      <p class="fx-unter-q"><a href="/vergleich" data-i18n="unter.quelle">%(unterq)s</a></p>
    </section>

    <!-- ==================== CTA ==================== -->
    <section class="cta-box">
      %(ctah2)s
      %(ctap)s
      <div class="cta-actions">
        <a class="euc-btn-primary" href="/warteliste" data-i18n="cta.btn1">%(ctab1)s</a>
        <a class="euc-btn-secondary" href="/self-hosting" data-i18n="cta.btn2">%(ctab2)s</a>
      </div>
    </section>

    <!-- ==================== WEITERFUEHREND ==================== -->
    <nav class="euc-weiter" aria-label="Weiterführende Seiten">
      %(weitert)s
      <ul>
        <li><a href="/governance" data-i18n="weiter.item1">%(weiter1)s</a></li>
        <li><a href="/integrationen" data-i18n="weiter.item2">%(weiter2)s</a></li>
        <li><a href="/vergleich" data-i18n="weiter.item3">%(weiter3)s</a></li>
        <li><a href="/faq" data-i18n="weiter.item4">%(weiter4)s</a></li>
      </ul>
    </nav>

    %(geprueft)s

  </div>
</main>

%(fuss)s

%(jsonld)s
%(woerterbuch)s
%(filter)s
</body>
</html>
''' % {
        'kopf': KOPF_CHROME,
        'fuss': FUSS_CHROME,
        'crumb': D['crumb.current'],
        'eyebrow': t('hero.eyebrow', 'p', 'euc-eyebrow'),
        'h1': t('hero.h1', 'h1'),
        'lead': t('hero.lead', 'p', 'euc-lead'),
        'kurzt': t('kurz.title', 'p', 'kurz-gesagt-titel'),
        'kurz1': t('kurz.item1', 'li'), 'kurz2': t('kurz.item2', 'li'),
        'kurz3': t('kurz.item3', 'li'), 'kurz4': t('kurz.item4', 'li'),
        'kurz5': t('kurz.item5', 'li'),
        'toct': t('toc.title', 'p', 'toc-titel'),
        'toc1': D['toc.item1'], 'toc2': D['toc.item2'],
        'toc3': D['toc.item3'], 'toc4': D['toc.item4'],
        'demoh2': D['demo.h2'], 'demop': t('demo.p', 'p', 'fx-sub'),
        'nutzenh2': D['nutzen.h2'], 'nutzenp': t('nutzen.p', 'p', 'fx-sub'),
        'karten': '\n'.join(karten),
        'neuh2': D['neu.h2'], 'neup1': t('neu.p1'), 'neup2': t('neu.p2'),
        'tabelle': tabelle(),
        'neuquelle': t('neu.quelle', 'p', 'fx-quelle'),
        'warumt': t('neu.warum.t', 'p', 'fx-warum-t'),
        'warum1': t('neu.warum.li1', 'li'), 'warum2': t('neu.warum.li2', 'li'),
        'warum3': t('neu.warum.li3', 'li'), 'warum4': t('neu.warum.li4', 'li'),
        'standt': t('neu.stand.t', 'p', 'fx-stand-t'),
        'standp': t('neu.stand.p', 'p', 'fx-stand-p'),
        'uebersicht': uebersicht(),
        'unterh2': D['unter.h2'], 'unterp': t('unter.p', 'p', 'fx-sub'),
        'unter1': t('unter.li1', 'li'), 'unter2': t('unter.li2', 'li'),
        'unter3': t('unter.li3', 'li'), 'unter4': t('unter.li4', 'li'),
        'unter5': t('unter.li5', 'li'),
        'unterq': D['unter.quelle'],
        'ctah2': t('cta.h2', 'h2'), 'ctap': t('cta.p'),
        'ctab1': D['cta.btn1'], 'ctab2': D['cta.btn2'],
        'weitert': t('weiter.title', 'p', 'euc-weiter-titel'),
        'weiter1': D['weiter.item1'], 'weiter2': D['weiter.item2'],
        'weiter3': D['weiter.item3'], 'weiter4': D['weiter.item4'],
        'geprueft': t('meta.checked', 'p', 'geprueft'),
        'jsonld': jsonld(),
        'woerterbuch': woerterbuch(),
        'filter': FILTER_JS,
    }


def main():
    html = head() + rumpf()
    os.makedirs(os.path.dirname(ZIEL), exist_ok=True)
    io.open(ZIEL, 'w', encoding='utf-8').write(html)
    # Vorlage fuer die Uebersetzung
    io.open(os.path.join(HIER, 'de.json'), 'w', encoding='utf-8').write(
        json.dumps(D, ensure_ascii=False, indent=2, sort_keys=True) + '\n')
    print('%s geschrieben, %d Zeichen, %d Schluessel, %d Eintraege'
          % (ZIEL, len(html), len(D), len(EINTRAEGE)))


if __name__ == '__main__':
    main()
