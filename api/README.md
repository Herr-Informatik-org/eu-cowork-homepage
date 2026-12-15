# Serverless-Functions der Warteliste

Drei Endpunkte, keine Datenbank, kein Zustand. Die Website bleibt statisch;
Vercel baut nichts, es liegen lediglich diese Funktionen daneben.

## Ablauf

```
Formular laedt      →  GET  /api/challenge   →  { c: <Token> }
Formular sendet     →  POST /api/waitlist    →  Bestaetigungsmail an den Interessenten
Interessent klickt  →  GET  /api/confirm?t=… →  Lead-Mail an LEAD_TO, dann 303 auf /warteliste
```

Der Kniff steckt im Token. Was normalerweise zwischen Absenden und Klick in
einer Datenbankzeile liegen wuerde — Adresse, Firma, Interesse, Teamgroesse,
Sprache, Zeitpunkt — reist stattdessen **verschluesselt im Bestaetigungslink**
mit (AES-256-GCM, Schluessel aus `TOKEN_SECRET`). `/api/confirm` packt es
wieder aus und verschickt daraus die Lead-Mail.

Zwei Eigenschaften fallen dabei ab:

- **Es wird nichts gespeichert.** Kein Datenbanktisch, keine Adressliste, die
  irgendwann abhandenkommen kann. Wer den Eintrag nie bestaetigt, hinterlaesst
  nirgends eine Spur.
- **Nur Bestaetigtes erreicht das Postfach.** Die Lead-Mail entsteht erst durch
  den Klick, nicht durch das Absenden.

Verschluesselt und nicht bloss signiert, weil im Token eine E-Mail-Adresse und
ein Firmenname stehen — beides soll nicht in Browser-Verlaeufen oder
Proxy-Protokollen lesbar liegen. AES-GCM beglaubigt zugleich: ein veraenderter
Token faellt beim Entschluesseln durch und fuehrt auf `?confirm=invalid`.

## Endpunkte

### `GET /api/challenge`

Liefert `{ c: "<Token>" }`, einen verschluesselten Zeitstempel, und setzt
`Cache-Control: no-store`. Das Formular holt ihn beim Aufbau der Seite und
schickt ihn beim Absenden unveraendert wieder mit. Daraus liest der Server ab,
wie lange das Ausfuellen gedauert hat — eine Zahl aus dem Browser waere
faelschbar, dieser Token nicht.

Ein Token gilt fuer genau eine Antwort `ok`. Danach lehnt `/api/waitlist` ihn
mit `expired` ab; das Formular holt sich bei "Andere E-Mail angeben" und bei
jedem Laden der Seite ohnehin einen neuen. Das gilt auch fuer das stille `ok`
(Fangfeld, Zeitfalle, Postfachgrenze): bliebe der Token dort gueltig, liesse
sich durch erneutes Einsenden ablesen, ob beim ersten Mal wirklich eine Mail
hinausging. Bei einer Fehlermeldung (Adresse ungueltig, Sperre, Versand
gescheitert) bleibt der Token gueltig, damit ein zweiter Versuch von derselben
Seite aus geht.

### `POST /api/waitlist`

Rumpf: `{ email, company, interest, teamSize, lang, hp, challenge }`.

| Antwort | Bedeutung |
| --- | --- |
| `200 {ok:true}` | Bestaetigungsmail ist unterwegs — **oder** eine Pruefung hat still gegriffen: Fangfeld gefuellt, Formular in unter 2 s abgeschickt, oder dasselbe Postfach hat in dieser Stunde schon drei Mails bekommen. An der Antwort nicht zu unterscheiden, auch nicht durch erneutes Einsenden desselben Tokens; ein Bot soll nicht lernen, woran er scheitert, und die Antwort soll nicht verraten, ob eine Adresse kuerzlich eingetragen wurde. |
| `400 {error:'invalid_input'}` | Rumpf kaputt oder zu gross, unerlaubter Wert in `interest`/`teamSize`, oder `challenge` fehlt bzw. ist unbrauchbar. |
| `400 {error:'expired'}` | Challenge aelter als 6 h — die Seite lag lange offen — oder schon fuer eine Antwort `ok` eingeloest. Das Formular bittet ums Neuladen. |
| `400 {error:'invalid_email'}` | Keine eindeutige einzelne Adresse (siehe unten), oder die Domain gibt es nicht bzw. sie hat keinen Mailserver (MX). |
| `400 {error:'free_email'}` | Oeffentliches Postfach oder Wegwerfdienst, siehe `_lib/freemail.js`. |
| `403 {error:'forbidden'}` | Die Anfrage kommt nicht von unserer eigenen Seite (anderer Ursprung laut `Sec-Fetch-Site` bzw. `Origin`). |
| `415 {error:'unsupported_media_type'}` | Rumpf ist nicht `application/json`. |
| `429 {error:'rate_limited'}` | Eine Bremse greift: mehr als 5 Versuche pro Stunde und Absender (IPv4-Adresse bzw. IPv6-Netz /64), mehr als 10 Mails pro Stunde an eine Domain, oder mehr als 100 Mails pro Stunde insgesamt. |
| `405 {error:'method_not_allowed'}` | Alles ausser POST. |
| `500 {error:'mail_failed'}` | SMTP2GO hat die Mail nicht angenommen oder nicht innert 10 s geantwortet. Bei einer Absage wird das Kontingent wieder frei. Blieb die Antwort bloss aus, kann die Mail trotzdem unterwegs sein: dann zaehlt der Versuch bei den Grenzen je Domain und insgesamt mit. |

Das Formular zeigt fuer alles, was es nicht eigens kennt (403, 415, 429, 500),
dieselbe Zeile: "Das hat gerade nicht geklappt, bitte in ein paar Minuten
erneut."

Die Pruefungen laufen in dieser Reihenfolge: Methode → Herkunft → Content-Type
→ Rumpf und Felder → Challenge (gueltig, schon eingeloest, zu alt) → Fangfeld
und Zeitfalle → Bremse je Absender → Adresse → Freemail → MX → Bremsen je
Postfach, je Domain und insgesamt → Versand.

**Adresse.** `_lib/input.js` laesst nur durch, was sich zweifelsfrei als eine
einzelne Adresse lesen laesst: vor dem `@` Buchstaben, Ziffern, Punkt und die
ueblichen Sonderzeichen (die Menge von `<input type="email">`, ohne `%` und
`!`, die in alten Mailsystemen eine Weiterleitung an eine andere Domain
bedeuten konnten), danach eine Domain mit Endung. Umlautdomains werden in Punycode umgerechnet
(`müller.ch` → `xn--mller-kva.ch`); mit dieser einen Schreibweise arbeiten
danach Freemail-Liste, MX-Abfrage und Versand. Kommas, Klammern, Steuerzeichen
und Schriftzeichen, die nur wie ASCII aussehen, fallen durch.

**Firmenname.** Das einzige freie Textfeld. Es wird auf eine einzelne Zeile
gebracht: Zeilenwechsel und Steuerzeichen werden zu Leerzeichen, unsichtbare
Zeichen und Richtungswechsel der Schrift fallen weg, hoechstens 200 Zeichen.

Der MX-Test bricht nach 3 s ab und **laesst dann durch**: ein wackliger
Resolver darf keine echte Anmeldung kosten. Dasselbe gilt, wenn der Resolver
einen Fehler meldet (`ESERVFAIL`, `ETIMEOUT`, `ECONNREFUSED`). Abgelehnt wird
nur bei einer Aussage ueber die Domain selbst: es gibt sie nicht, sie hat keine
MX-Eintraege, oder sie erklaert mit `MX 0 .`, keine Post anzunehmen.

### `GET /api/confirm?t=<Token>`

Entschluesselt den Token, prueft Typ und Alter (48 h ab `iat`), verschickt die
Lead-Mail an `LEAD_TO` und leitet mit **303** weiter:

- `/warteliste?confirm=ok` — bestaetigt
- `/warteliste?confirm=invalid` — Token unbrauchbar, abgelaufen, oder der
  Mailversand ist gescheitert

Die Lead-Mail traegt `Reply-To` auf die Adresse des Interessenten; eine Antwort
darauf geht also direkt an ihn.

Ein zweiter Klick auf denselben Link fuehrt ebenfalls auf `?confirm=ok`,
verschickt aber nichts mehr — ein Gedaechtnis im Arbeitsspeicher haelt den
Abdruck jedes eingeloesten Tokens fest, so lange der Link gilt (48 h). Das ist
Best-Effort: eine kalte Instanz weiss von nichts. Ein gelegentliches Duplikat
im eigenen Postfach ist der bewusst gewaehlte Preis dafuer, keine Datenbank zu
betreiben.

Je Instanz gehen hoechstens 100 Lead-Mails pro Stunde hinaus. Darueber fuehrt
der Klick auf `?confirm=invalid`, der Link bleibt aber gueltig und laesst sich
spaeter einloesen. Die Grenze schuetzt das eigene Postfach, und sie sorgt
dafuer, dass das Gedaechtnis nie ueberlaeuft: in 48 h entstehen hoechstens 4800
Abdruecke, Platz ist fuer 10'000. Ein Abdruck, dessen Link noch gilt, muss
also nie einem neuen weichen.

Der Abdruck wird aus den Bytes des Tokens gebildet (`tokenId`), nicht aus der
Zeichenkette in der Adresse. Derselbe Token laesst sich auf viele Arten
schreiben, die Node alle gleich liest (angehaengtes `=`, `+` statt `-`,
eingestreute Zeichen); ueber die Zeichenkette gezaehlt, waere jede Schreibweise
ein neuer Link gewesen.

`HEAD` beantwortet die Funktion wie `GET`, aber ohne Wirkung: keine Lead-Mail,
und der Link gilt danach weiterhin als nicht eingeloest. So tasten Linkpruefer
eine Adresse ab, ohne sie zu oeffnen.

**Bekannte Grenze.** Die Bestaetigung ist ein einzelner GET-Klick. Manche
Mail-Sicherheitsdienste rufen Links in eingehender Post selbst per GET ab; fuer
Postfaecher hinter einem solchen Dienst kann die Bestaetigung also ohne Zutun
der Person ausgeloest werden. Dicht waere erst eine Zwischenseite mit einem
Knopf, die per POST bestaetigt, zum Preis eines zweiten Klicks.

## Schutz gegen Missbrauch

Das Formular verschickt Post an Adressen, die ein Fremder eingibt. Der Inhalt
der Bestaetigungsmail ist fest (nur Sprache und Link aendern sich), einschleusen
laesst sich dort nichts. Missbrauchen liesse sich die Menge: ein fremdes
Postfach zuschuetten oder das Kontingent bei SMTP2GO leeren. Dagegen stehen:

| Stufe | Grenze | Antwort |
| --- | --- | --- |
| Herkunft | nur von der eigenen Seite, nur `application/json` | 403 / 415 |
| Challenge-Token | hoechstens 6 h alt, eine Antwort `ok` je Token | 400 `expired` |
| Fangfeld, Zeitfalle | Feld leer, mindestens 2 s seit dem Laden | stilles 200 |
| je Absender | 5 Versuche pro Stunde; IPv4 je Adresse, IPv6 je Netz /64 | 429 |
| je Postfach | 3 Mails pro Stunde; `name+x@` und `n.a.m.e@` zaehlen als `name@` | stilles 200 |
| je Domain | 10 Mails pro Stunde | 429 |
| insgesamt | 100 Mails pro Stunde | 429 |
| Lead-Mails | 100 pro Stunde, jeder Link hoechstens einmal | `?confirm=invalid` bzw. `?confirm=ok` ohne Versand |

Die Herkunftspruefung verhindert, dass eine fremde Website die Browser ihrer
Besucher das Formular abschicken laesst: jeder dieser Besucher braechte eine
eigene IP-Adresse mit, und die Bremse je IP liefe ins Leere.

Der Absender wird aus den Kopfzeilen gelesen, die Vercel selbst aus der
Verbindung setzt (`x-forwarded-for`, `x-real-ip`, `x-vercel-forwarded-for`).
Gezaehlt wird unter jedem Wert, der darin vorkommt; liesse sich eine der drei
doch von aussen setzen, haelt die Bremse ueber die anderen. Bei IPv6 zaehlt das
Netz /64, weil einem einzelnen Anschluss ein ganzes solches Netz gehoert.

Alle Zaehlwerke leben im Arbeitsspeicher der Instanz. Sie halten auf einer
warmen Instanz, nicht ueber mehrere hinweg und nicht ueber einen Kaltstart. Die
Werte stehen als Konstanten oben in `waitlist.js` und `confirm.js`.

**Bekannte Grenzen.**

- Die Grenze je Postfach kennt nur `+`-Zusaetze und Punkte. Bei einer Domain,
  die jede Adresse annimmt, zaehlt jede Schreibweise neu. Dann haelt erst die
  Grenze je Domain (10 pro Stunde).
- Wer ueber viele Adressen verteilt angreift, kann die Gesamtgrenze
  ausschoepfen. Es gehen dann nicht mehr als 100 Mails pro Stunde und Instanz
  hinaus, aber echte Besucher sehen in dieser Stunde "bitte spaeter erneut".
  Dagegen hilft nur eine Grenze vor der Funktion, siehe unten.
- Das stille `ok` ist am Inhalt der Antwort nicht zu erkennen, an ihrer Dauer
  schon: eine echte Mail kostet DNS-Abfrage und Versand. Das ist hingenommen.

**Empfohlene Ergaenzung in Vercel.** Eine Grenze, die ueber alle Instanzen
hinweg gilt, kann nur die Plattform ziehen. Im Vercel-Projekt unter *Firewall →
Custom Rules* eine Regel mit der Aktion *Rate Limit* anlegen, zum Beispiel:
Pfad ist `/api/waitlist`, 10 Anfragen je 10 Minuten und IP, danach 429. Der
Hobby-Tarif erlaubt genau eine solche Regel; sie gehoert auf diesen Pfad. Die
Regel nicht auf ganz `/api/` legen: `/api/challenge` und `/api/locale` ruft
jede geladene Seite auf. Ab dem Pro-Tarif lohnt eine zweite Regel fuer
`/api/confirm`, sie begrenzt wiederholtes Einloesen.

## Pruefen

```bash
node --test tests/api.test.mjs
```

Die Tests rufen die drei Handler mit Attrappen fuer Versand, DNS und Uhr auf.
Es geht keine Mail und keine Abfrage hinaus. Sie halten die Schutzstufen dieses
Abschnitts fest; `tests/` steht in `.vercelignore` und wird nicht ausgeliefert.

## Environment-Variablen

Alle gehoeren ins Vercel-Projekt, keine davon ins Repository:

```bash
vercel env add SMTP2GO_API_KEY production
vercel env add TOKEN_SECRET production
vercel env add SITE_URL production      # optional
vercel env add MAIL_FROM production     # optional
vercel env add LEAD_TO production       # optional
```

| Variable | Pflicht | Vorgabe | Bedeutung |
| --- | --- | --- | --- |
| `SMTP2GO_API_KEY` | ja | — | API-Schluessel aus dem SMTP2GO-Konto. Steht nur in der Kopfzeile der Anfrage und taucht in keiner Antwort und keinem Log auf. |
| `TOKEN_SECRET` | ja | — | Basis des Schluessels fuer die Tokens (`sha256` davon ergibt die 256 Bit fuer AES). Erzeugen mit `openssl rand -hex 32`, und zwar genau so: der Schluessel ist nur so stark wie dieser Wert, und jeder Besucher bekommt ueber `/api/challenge` einen Token, an dem sich ein kurzes oder ausgedachtes Geheimnis in Ruhe durchprobieren liesse. Unter 32 Zeichen steht ein Hinweis im Log. Wird er geaendert, werden alle noch offenen Bestaetigungslinks ungueltig — mehr passiert nicht. |
| `SITE_URL` | nein | `https://kisuno.ai` | Grundadresse fuer den Bestaetigungslink. Fuer eine Vorschau-Umgebung setzen, sonst zeigt der Link aus der Testmail auf die Produktion. |
| `MAIL_FROM` | nein | `Kisuno <noreply@kisuno.ai>` | Absender beider Mails. |
| `LEAD_TO` | nein | `info@herr-informatik.ch` | Empfaenger der Lead-Mail. |

Wer dieselben Werte auch fuer Vorschau-Deployments braucht, wiederholt die
Befehle mit `preview` statt `production`.

## SMTP2GO einrichten

1. **API-Schluessel** unter *Settings → API Keys* anlegen und die Berechtigung
   auf **"Email Send"** beschraenken. Ein Schluessel, der nur senden darf,
   richtet bei einem Leck deutlich weniger Schaden an als ein
   Vollzugriffs-Schluessel.
2. **Sender-Domain `kisuno.ai` verifizieren** (*Settings → Sender Domains*)
   und die genannten **SPF- und DKIM-Eintraege** im DNS setzen. Ohne diese
   Eintraege landen beide Mails zuverlaessig im Spam — und eine
   Bestaetigungsmail im Spam ist eine verlorene Anmeldung.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `challenge.js` | Ausgabe des Zeitstempel-Tokens |
| `waitlist.js` | Formularannahme, Bot- und Adresspruefungen, Bestaetigungsmail |
| `confirm.js` | Einloesen des Links, Lead-Mail, Weiterleitung |
| `_lib/token.js` | Ver- und Entschluesseln der Tokens, Abdruck fuer "schon eingeloest" |
| `_lib/input.js` | Adresse pruefen und vereinheitlichen, freien Text auf eine saubere Zeile bringen |
| `_lib/mail.js` | Bestaetigungsmail (DE/EN/FR/IT/ES), interne Lead-Mail (DE) und Versand ueber SMTP2GO |
| `_lib/freemail.js` | Sperrliste oeffentlicher Postfaecher und Wegwerfdienste |

Dateien unter `_lib/` beginnen mit einem Unterstrich und werden von Vercel
darum nicht als eigene Endpunkte veroeffentlicht.

Alle drei Endpunkte trennen Ablauf und Abhaengigkeiten: die Kernlogik liegt in
`handleChallenge` / `handleWaitlist` / `handleConfirm`, die Mailversand, DNS
und Uhr als Parameter entgegennehmen. Der Default-Export bindet die echten an.
So laesst sich der Ablauf pruefen, ohne eine einzige Mail zu verschicken.

## Mail-Branding

Beide Mailtypen verwenden den gemeinsamen Kopf aus `_lib/mail.js`: Bildmarke
und Kisuno mit hochgestelltem AI, passend zur Wortmarke der Website. Die
Formatierung steht direkt am HTML-Element, damit sie auch ohne externe
Stylesheets erhalten bleibt. Die reine Textfassung beginnt mit `Kisuno AI`.
