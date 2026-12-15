# -*- coding: utf-8 -*-
"""Prueft funktionen/index.html: Tagbilanz, Schluessel, Hausregeln."""
import io, json, os, re, sys, collections
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
import bau

WURZEL = os.path.dirname(os.path.dirname(HIER))
Z = os.path.join(WURZEL, 'funktionen/index.html')
s = io.open(Z, encoding='utf-8').read()
bef = []

# 1. Bilanz der Container
for tag in ('div', 'section', 'ul', 'ol', 'li', 'nav', 'article', 'table', 'tbody', 'thead', 'tr', 'main', 'p', 'label'):
    auf = len(re.findall(r'<%s\b' % tag, s))
    zu = len(re.findall(r'</%s\s*>' % tag, s))
    if auf != zu:
        bef.append('Tagbilanz %s: %d auf, %d zu' % (tag, auf, zu))

# 2. Schluessel im Markup gegen das Woerterbuch
im_markup = re.findall(r'data-i18n="([^"]+)"', s)
seiten = [k for k in im_markup if not k.startswith('chrome.')]
fehlt = sorted(set(seiten) - set(bau.D))
ueber = sorted(set(bau.D) - set(seiten))
if fehlt: bef.append('Schluessel im Markup ohne Eintrag: %s' % fehlt)
if ueber: bef.append('Schluessel im Woerterbuch ohne Markup: %s' % ueber)

# 3. Verschachtelte data-i18n: ein uebersetztes Element darf kein weiteres enthalten
for m in re.finditer(r'<(\w+)([^>]*\sdata-i18n="[^"]+")[^>]*>', s):
    tag = m.group(1)
    rest = s[m.end():]
    ende = rest.find('</%s>' % tag)
    if ende >= 0 and 'data-i18n=' in rest[:ende]:
        bef.append('Verschachteltes data-i18n in <%s ...%s>' % (tag, m.group(2)[:60]))

# 4. Hausregeln im Sichttext
sicht = re.sub(r'<script[\s\S]*?</script>', '', s)
sicht = re.sub(r'<style[\s\S]*?</style>', '', sicht)
sicht = re.sub(r'<!--[\s\S]*?-->', '', sicht)
sicht = re.sub(r'<[^>]+>', ' ', sicht)
REGELN = [('Gedankenstrich', r'—'), ('Halbgeviert als Gedankenstrich', r'\s–\s'),
          ('scharfes s', r'ß'), ('Haus-Idiom', r'\b(im Haus|des Hauses|hausintern)\b'),
          ('Wissensdatenbank', r'Wissensdatenbank'), ('rechtssicher', r'rechtssicher'),
          ('Diagnose/Triage', r'\b(Diagnose|Triage|Medikation)')]
for label, rx in REGELN:
    for m in re.finditer(rx, sicht):
        bef.append('%s: ...%s...' % (label, sicht[max(0, m.start()-40):m.end()+40].strip()))

# 5. Eintraege gezaehlt (ohne das Filterskript, das dieselben Namen nennt)
ohne_js = re.sub(r'<script[\s\S]*?</script>', '', s)
anz = len(re.findall(r'data-fx-e\b', ohne_js))
if anz != len(bau.EINTRAEGE): bef.append('Eintraege im Markup: %d, erwartet %d' % (anz, len(bau.EINTRAEGE)))
gr = len(re.findall(r'data-fx-gruppe\b', ohne_js))
if gr != len(bau.daten.BEREICHE): bef.append('Gruppen: %d, erwartet %d' % (gr, len(bau.daten.BEREICHE)))

# 6. Anker, auf die das Inhaltsverzeichnis zeigt
for a in re.findall(r'href="#([a-z0-9-]+)"', s):
    if ('id="%s"' % a) not in s:
        bef.append('Anker ohne Ziel: #%s' % a)

# 7. Chrome byteweise wie in governance
ref = io.open(os.path.join(WURZEL, 'governance/index.html'), encoding='utf-8').read()
def block(txt, a, b):
    i = txt.index(a); j = txt.index(b, i) + len(b); return txt[i:j]
k_ref = block(ref, '<a class="euc-skip"', '</header>').replace(
    '<a href="/funktionen" data-i18n="chrome.nav.features">',
    '<a href="/funktionen" aria-current="page" data-i18n="chrome.nav.features">')
if block(s, '<a class="euc-skip"', '</header>') != k_ref:
    bef.append('Kopfleiste weicht von governance/index.html ab (ausser aria-current)')
f_neu = block(s, '<footer class="euc-footer">', '</footer>')
f_ref = block(ref, '<footer class="euc-footer">', '</footer>').replace(
    'href="/#funktionen" data-i18n="chrome.footer.link.features"',
    'href="/funktionen" data-i18n="chrome.footer.link.features"')
# Die Sprachverweise zeigen auf die jeweils eigene Seite (setzt build-i18n,
# seit 15.12.2026) und duerfen deshalb abweichen.
def ohne_sprachziel(txt):
    return re.sub(r'<(?:button|a)\b[^>]*\bdata-euc-lang-to="(\w+)"[^>]*>', r'<SPRACHE \1>', txt)
if ohne_sprachziel(f_neu) != ohne_sprachziel(f_ref):
    bef.append('Fussleiste weicht ab (ausser dem Funktionen-Verweis und den Sprachzielen)')

# 8. Metadaten: deutsche description muss an drei Stellen gleich stehen
d = bau.META_DE['description']
if ('content="%s"' % d.replace('"', '&quot;')) not in s: bef.append('meta description weicht ab')
if json.dumps(d, ensure_ascii=False)[1:-1] not in s: bef.append('JSON-LD description weicht ab')

print('Befunde: %d' % len(bef))
for z in bef: print('  -', z)
