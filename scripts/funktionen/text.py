# -*- coding: utf-8 -*-
"""Deutscher Fliesstext der Seite /funktionen. Hausregeln: keine Gedankenstriche,
Schweizer ss, Sie-Form, kein Zahlenwert ohne nachpruefbare Quelle."""

T = {
 # --------------------------------------------------------------- Kopfbereich
 "meta.title": "Funktionen: was Kisuno im Arbeitstag übernimmt | Kisuno",
 "meta.checked": "Stand dieser Übersicht: <time datetime=\"2026-12-15\">15. Dezember 2026</time>",
 "crumb.current": "Funktionen",

 "hero.eyebrow": "Funktionen",
 "hero.h1": "Was Kisuno in Ihrem Arbeitstag übernimmt",
 "hero.lead": "Kisuno ist kein zweites Chatfenster. Es ist der Ort, an dem eine Aufgabe fertig wird: die Offerte als Word-Datei, die Abrechnung als Excel mit Formeln, der Kundenstand aus Ihrem ERP, alles mit Quellen und mit Rechten, die Sie setzen. Diese Seite zählt der Reihe nach auf, was das im Einzelnen heisst.",

 # --------------------------------------------------------------- Kurz gesagt
 "kurz.title": "Kurz gesagt",
 "kurz.item1": "Aus dem Gespräch kommt eine Datei: Word, Excel, PowerPoint oder PDF im Erscheinungsbild Ihres Unternehmens. Eine bestehende Datei ändert Kisuno an der Stelle, die Sie nennen, und lässt den Rest unberührt.",
 "kurz.item2": "Kisuno merkt sich, wie Sie arbeiten. Dieses Gedächtnis ist persönlich, sichtbar nur für Sie, und es liegt auf Ihrer Instanz und nicht beim Modellanbieter.",
 "kurz.item3": "Über den Zugriff auf Ihre Systeme entscheidet eine Regelkette vor dem Modellaufruf, nicht das Modell: Rechte bis auf das einzelne Werkzeug, Bestätigung vor jedem Eingriff, jeder Aufruf im Protokoll.",
 "kurz.item4": "Kennungen wie AHV-Nummer oder IBAN ersetzt Kisuno vor jedem Modellaufruf durch Platzhalter, auch bei Gesprächstiteln, Gedächtnis und Zusammenfassungen. Zurückgetauscht wird erst auf Ihrem Server.",
 "kurz.item5": "Die Plattform ist neu gebaut: ein Programm und eine Datenbank statt acht Dienste. An jedem Eintrag unten steht, ob es ihn schon in der bisherigen Fassung gab oder ob er neu ist.",

 # ------------------------------------------------------------------ Inhalt
 "toc.title": "Auf dieser Seite",
 "toc.item1": "Was Sie davon haben, in sechs Punkten",
 "toc.item2": "Neu gebaut, nicht nachgebessert",
 "toc.item3": "Die ganze Übersicht, nach Bereichen",
 "toc.item4": "Worin sich das von den bekannten Werkzeugen unterscheidet",

 # ------------------------------------------------------------------- Nutzen
 "demo.h2": "Live-Einblick: Kisuno bei der Arbeit",
 "demo.p": "Wählen Sie eine Aufgabe und schauen Sie zu. Ohne Anmeldung, direkt hier.",
 "nutzen.h2": "Was Sie davon haben, in sechs Punkten",
 "nutzen.p": "Die vollständige Liste steht weiter unten. Hier zuerst das, was den Unterschied im Alltag macht, mit einem Beispiel aus einem gewöhnlichen Arbeitstag.",
 "nutzen.beispiel": "Im Alltag",

 "nutzen.k1t": "Die Datei kommt fertig zurück",
 "nutzen.k1p": "Sie beschreiben, was Sie brauchen, und erhalten eine Datei. Word, Excel, PowerPoint und PDF entstehen auf dem Server im Erscheinungsbild Ihres Unternehmens, mit echten Formeln in den Tabellen und mit Diagrammen, die sich in Word anklicken und weiterbearbeiten lassen.",
 "nutzen.k1b": "„Nimm die Offerte 114 und ändere nur den Montagepreis auf den neuen Satz.“ Zurück kommt dieselbe Datei mit genau dieser Änderung, auf Wunsch mit Änderungsnachverfolgung.",

 "nutzen.k2t": "Es kennt Ihre Arbeit, nicht nur Ihre Frage",
 "nutzen.k2p": "Kisuno merkt sich Ihre Vorlieben, Ihre Projekte, die Menschen dazu und Ihre eigenen Entscheidungen. Jeder Eintrag trägt Gültigkeit und Herkunft, Sie sehen und löschen ihn in Ihrem Konto, und sichtbar ist er nur für Sie.",
 "nutzen.k2b": "„Schreib der Berger AG wegen des Termins.“ Kisuno weiss, wer dort Ihre Ansprechperson ist, dass Ihr Schriftverkehr auf Deutsch geht und dass Angebote als PDF hinausgehen.",
 "nutzen.k2l": "Wie dieses Gedächtnis aufgebaut ist",

 "nutzen.k3t": "Es findet die Stelle, nicht nur die Datei",
 "nutzen.k3p": "Hochgeladen wird ein ganzer Ordner oder ein ZIP-Archiv, gesucht wird mit Volltext und Bedeutung zugleich. Eingescannte PDF und Fotos werden auf Ihrem Server lesbar gemacht, und eine markierte Stelle in der Vorschau wandert als Zitat mit Datei und Seite in das Gespräch.",
 "nutzen.k3b": "„In welchem Protokoll steht die Abnahme der Nordwand?“ Die Antwort nennt Datei und Seite, und ein Klick darauf springt an die Stelle.",

 "nutzen.k4t": "Es arbeitet in Ihren Systemen",
 "nutzen.k4p": "Ihr ERP, das RMM-System, Microsoft 365, SharePoint, ein freigegebener Ordner Ihres Rechners, und alles Weitere über das Model Context Protocol. Wer welches Werkzeug nutzen darf, entscheidet eine Regelkette, bevor das Modell überhaupt gefragt wird.",
 "nutzen.k4b": "„Welche offenen Tickets hat die Berger AG?“ Belege lesen erlauben, Löhne lesen verweigern, im selben System. Jeder Aufruf steht im Protokoll, bevor er läuft.",
 "nutzen.k4l": "Wie sich ein ERP anbinden lässt, am Beispiel der Produktion",

 "nutzen.k5t": "Sie arbeiten gemeinsam daran",
 "nutzen.k5p": "Ein Projekt bündelt Gespräche mit eigenen Anweisungen, Dateien und Werkzeugen und lässt sich mit Gruppen und einzelnen Personen teilen. Im Projekt-Chat schreiben mehrere Personen mit, jede Frage trägt ihren Absender, und alle sehen die laufende Antwort live.",
 "nutzen.k5b": "Zwei Personen bereiten dieselbe Ausschreibung vor. Wer dazukommt, liest nicht nur das Ergebnis, sondern den Weg dorthin.",

 "nutzen.k6t": "Nichts verlässt den Rahmen, den Sie setzen",
 "nutzen.k6p": "Kennungen und Namen ersetzt Kisuno vor jedem Modellaufruf, das Protokoll ist verkettet und nur anfügbar, der Verbrauch läuft gegen ein Budget, das weich oder hart sperrt, und Gespräche verschwinden nach einer Frist, die Sie setzen.",
 "nutzen.k6b": "Eine Frage mit einer IBAN darin geht als Platzhalter an das Modell. In der Antwort steht wieder die echte Nummer, weil der Austausch erst auf Ihrem Server zurückgedreht wird.",

 # -------------------------------------------------------------- Neu gebaut
 "neu.h2": "Neu gebaut, nicht nachgebessert",
 "neu.p1": "Die bisherige Fassung von Kisuno war ein Aufbau auf einem fremden Chat-Gerüst, mit sieben weiteren Diensten daneben. Die erneuerte Plattform ist ein eigenes Programm mit PostgreSQL als einzigem Ort für alle Daten. Das ist keine neue Versionsnummer, sondern derselbe Dienst auf einem neuen Fundament.",
 "neu.p2": "Für Sie als Leser ist daran nicht die Technik interessant, sondern was sie möglich macht. Erst ein eigener Kern erlaubt es, den Datenschutz als Hülle um jeden einzelnen Modellaufruf zu legen, ein Dokument an einer genannten Stelle zu ändern statt es neu zu schreiben, und mehrere Personen im selben Gespräch arbeiten zu lassen.",

 "neu.tab.caption": "Beide Fassungen auf demselben Rechner gemessen, mit demselben Lastprogramm.",
 "neu.tab.th1": "Gemessen",
 "neu.tab.th2": "Bisherige Fassung",
 "neu.tab.th3": "Erneuerte Plattform",
 "neu.tab.r1": "Dienste im Betrieb",
 "neu.tab.r2": "Grösse der Images",
 "neu.tab.r3": "Arbeitsspeicher unter Last, Spitze",
 "neu.tab.r4": "Zeit bis betriebsbereit",
 "neu.tab.v1a": "8", "neu.tab.v1b": "2",
 "neu.tab.v2a": "6'788 MB", "neu.tab.v2b": "627 MB",
 "neu.tab.v3a": "1'945 MiB", "neu.tab.v3b": "154 MiB",
 "neu.tab.v4a": "7.5 s", "neu.tab.v4b": "4.5 s",
 "neu.quelle": "Eigene Messung vom 23. November 2026 auf demselben Rechner. Beide Seiten wurden für jeden Lauf frisch und mit leeren Ablagen aufgebaut, je Seite gab es drei Läufe, berichtet ist der Median. Lastprogramm, Rohdaten und Messskripte liegen im Repository und werden mit ihm veröffentlicht.",

 "neu.warum.t": "Was das praktisch bedeutet",
 "neu.warum.li1": "Selbstbetrieb wird auch für eine einzelne Person vernünftig: Der Serverprozess braucht im Leerlauf 33 MB Arbeitsspeicher.",
 "neu.warum.li2": "Weniger Teile heisst weniger, was ausfallen kann, und weniger, was Sie betreuen müssen.",
 "neu.warum.li3": "Eine neue Fassung bringt ihre Datenbankänderungen beim Start selbst mit. Es gibt keinen Wartungsschritt dazwischen.",
 "neu.warum.li4": "Ihre bisherigen Daten kommen mit: Personen, Gespräche, Nachrichten, Dateien und Teilen-Links werden übernommen, alte Passwörter gelten weiter.",

 "neu.stand.t": "Wo das heute steht",
 "neu.stand.p": "Die erneuerte Plattform ist im Einsatz. Die Marke an jedem Eintrag der Übersicht darunter zeigt, ob es ihn schon in der bisherigen Fassung gab, ob er neu ist, bald verfügbar oder geplant.",

 # --------------------------------------------------------------- Uebersicht
 "ueb.h2": "Die ganze Übersicht, nach Bereichen",
 "ueb.p": "Neun Bereiche, von der Arbeit im Chat bis zum Betrieb des Servers. Die Suche unten filtert die Liste, während Sie tippen.",
 "ueb.leg.t": "Die Marke an jedem Eintrag",
 "ueb.leg.h": "ohne Marke",
 "ueb.leg.hd": "heute im Einsatz. Diese Funktion gab es schon in der bisherigen Fassung und sie ist in der erneuerten wieder da.",
 "ueb.leg.nd": "neu in der aktuellen Plattform. In der bisherigen Fassung gab es das noch nicht.",
 "ueb.leg.ad": "bald verfügbar. Erscheint demnächst, heute noch nicht freigegeben.",
 "ueb.leg.gd": "geplant. Vorgesehen, aber noch nicht durchgeführt.",
 "ueb.tag.neu": "Neu",
 "ueb.tag.arbeit": "Bald verfügbar",
 "ueb.tag.geplant": "Geplant",
 "ueb.such.l": "In der Übersicht suchen",
 "ueb.treffer": "Treffer",
 "ueb.leer": "Dazu steht hier nichts. Wenn Sie etwas Bestimmtes suchen und es nicht finden, fragen Sie uns: eine fehlende Funktion ist eine nützliche Rückmeldung.",
 "ueb.sprung.t": "Zu einem Bereich springen",

 # -------------------------------------------------------------- Unterschied
 "unter.h2": "Worin sich das von den bekannten Werkzeugen unterscheidet",
 "unter.p": "Die grossen Anbieter können vieles davon auch. Fünf Punkte bleiben, an denen Kisuno einen anderen Weg geht. Was die übrigen Anbieter zusichern, steht mit Quelle und Stand auf der Vergleichsseite; hier stehen nur die Aussagen über Kisuno selbst.",
 "unter.li1": "Ein bestehendes Dokument wird geändert, nicht neu geschrieben. Die genannte Stelle ändert sich, der Rest der Datei bleibt, wie er war.",
 "unter.li2": "Das Gedächtnis liegt auf Ihrer Instanz. Die persönliche Ebene haben die anderen auch; der Unterschied ist der Ort und wer darüber bestimmt.",
 "unter.li3": "Rechte reichen bis auf das einzelne Werkzeug, und jeder Aufruf steht im Protokoll, bevor er ausgeführt wird.",
 "unter.li4": "Der Datenschutz sitzt als Hülle um jeden Modellaufruf, nicht als Regel in einem Dokument. Was ersetzt wurde, sehen Sie an der Antwort.",
 "unter.li5": "Ab einer einzelnen Person selbst betreibbar, auf einer kleinen Maschine, ohne Preis pro Kopf und ohne Funktion hinter einer Schranke.",
 "unter.quelle": "Die Vergleichsseite mit Quelle und Stand je Angabe",

 # ---------------------------------------------------------------------- CTA
 "cta.h2": "Am besten einmal selbst sehen",
 "cta.p": "Fragen Sie einen Zugang an. Wegen der hohen Nachfrage vergeben wir die Zugänge zur betreuten Schweizer Instanz gestaffelt. Wer es sofort sehen will, bucht eine Live-Demo, und wir gehen die Funktionen an Ihren eigenen Fällen durch.",
 "cta.btn1": "Jetzt starten",
 "cta.btn2": "Selbst betreiben",

 "weiter.title": "Weiter",
 "weiter.item1": "Wer welches Werkzeug nutzen darf, und was es kostet",
 "weiter.item2": "Welche Systeme sich anbinden lassen und wie MCP funktioniert",
 "weiter.item3": "KI-Plattformen im Vergleich, jede Angabe mit Quelle",
 "weiter.item4": "Häufige Fragen zu Daten, Betrieb und Lizenz",
}
