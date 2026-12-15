# Fuegt Uebersetzungen in uebersetzung/<lang>.json ein und prueft gegen de.json.
import json, io, os, sys

def merge(bereich, T):
    d = json.load(io.open('de.json', encoding='utf-8'))
    soll = sorted(k for k in d if k.startswith('f.' + bereich) and k[len('f.' + bereich)].isdigit())
    for lang, m in T.items():
        fehlt = [k for k in soll if k not in m]
        ueber = [k for k in m if k not in d]
        assert not fehlt, (lang, 'fehlen', fehlt)
        assert not ueber, (lang, 'ueberzaehlig', ueber)
        for k, v in m.items():
            assert '—' not in v and '–' not in v, (lang, k, 'Gedankenstrich')
            assert v.strip() == v and v, (lang, k, 'leer oder Rand')
        p = 'uebersetzung/%s.json' % lang
        alt = json.load(io.open(p, encoding='utf-8')) if os.path.exists(p) else {}
        alt.update(m)
        json.dump(alt, io.open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1, sort_keys=True)
        print('%s: %d Schluessel (+%d)' % (p, len(alt), len(m)))
    print('Bereich %s: %d deutsche Schluessel abgedeckt' % (bereich, len(soll)))
