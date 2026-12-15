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

var L = {
de:{"aria":"Kisuno, klickbare Demo","pick":"Aufgabe wählen","pickHint":"Ein Klick auf eine Aufgabe spielt sie ab.","pause":"Pause","play":"Abspielen","note":"Klickbare Demo mit vorbereiteten Beispielen. Sie zeigt die aktuelle Plattform, die Antworten sind gestellt.","stNew":"Neu","stWork":"In Arbeit","stNewTip":"Neu: mit der erneuerten Plattform dazugekommen.","stWorkTip":"In Arbeit: noch nicht fertig.","areas":["Dokumente und Dateien","Zusammenarbeit und Planung","Wissen und Modelle","Kontrolle und Schutz"],"more":"Alle Beispiele ansehen","newChat":"Neuer Chat","search":"Suchen","projects":"Projekte","todo":"To-Do","routines":"Routinen","history":"Verlauf","hist":["Offerte Meier Bau AG","Monatsauswertung Juli","Protokoll Baubegehung"],"project":"Neubau Lindenhof","user":"Anna Keller","peer":"Marco Rossi","typing":"{n} schreibt …","hello":"Womit kann ich helfen?","ph":"Nachricht an Kisuno …","tools":"Werkzeuge","noProject":"Kein Projekt","store":"Ablage: Kisuno","direct":"Direkt","plan":"Plan","mdl":["für die meisten Aufgaben","Standard · für die meisten Aufgaben","für schwierige Fragen","offenes Modell, für die meisten Aufgaben","offenes Modell, für anspruchsvolle Aufgaben"],"eu":"Europa","world":"Weltweit","ch":"Schweiz","effort":"Denkaufwand","auto":"Automatisch","autoShort":"Auto","thinking":"Denkt nach …","preparing":"Bereitet die Antwort vor …","sources":"Quellen","next":"Folgefragen","remembered":"Gemerkt:","view":"Ansehen","undo":"Rückgängig","planOf":"{x} von {y} erledigt","inWork":"Im Arbeitsbereich","version":"Version {n}","close":"Schliessen","back":"Zurück zum Gespräch","waits":"Wartet auf Ihre Freigabe","approve":"Freigeben","reject":"Ablehnen","approved":"Freigegeben","rejected":"Abgelehnt","before":"Bisher","after":"Neu","to":"An","subject":"Betreff","copy":"Kopieren","copied":"Kopiert","openOutlook":"In Outlook öffnen","openTodo":"In To-Do öffnen","newTask":"Neue Aufgabe","newRoutine":"Neue Routine","confirmRun":"Ablauf bestätigen","confirmed":"Bestätigt","tracked":"Änderungen nachverfolgen","tabsTodo":["Kanban","Liste","Gantt","Diagramme"],"cols":["Offen","In Arbeit","Erledigt"],"cards":[["Baubegehung Los 3 terminieren","Hoch · fällig Donnerstag"],["Offerte Gerüstbau anfragen","Mittel"],["Monatsauswertung Juli prüfen","Dringend · heute"],["Offerte Meier Bau AG ablegen","Erledigt gestern"]],"days":["Mo","Di","Mi","Do","Fr"],"byStatus":"Aufgaben nach Stand","tabsRout":["Eigene","Vorlagen"],"routIntro":"Wiederkehrende Aufträge, die Kisuno nach Zeitplan ausführt.","routs":[["Morgen-Briefing","Werktags um 07:30","Geplant"],["Offene Rechnungen prüfen","Montags um 08:00","Nichts Neues"],["Wochenbericht Projekte","Freitags um 16:00","Erledigt"]],"memTitle":"Gedächtnis","memAbout":"Über dich","about":"Projektleiterin Hochbau. Bevorzugt kurze Antworten mit Fundstellen.","memItems":"Erinnerungen","memViews":["Liste","Galaxie"],"mems":[["Baubegehung Los 3 ist noch nicht terminiert.","Projekt · aus dem Gespräch Offerte Meier Bau AG"],["Protokolle gehen als PDF an die Bauherrschaft.","Vorliebe · gültig seit März"],["Die Meier Bau AG offeriert den Gerüstbau separat.","Tatsache · aus Offerte_Meier_Bau.pdf"]],"memNew":"Vorgehen · heute gemerkt","gal":{"cats":["Vorliebe","Tatsache","Person","Projekt","Entscheidung","Vorgehen"],"cap":"{n} Erinnerungen, {x} Verbindungen. Was nahe beieinander liegt, sagt Ähnliches. Zeigen Sie auf einen hellen Punkt.","zin":"Vergrössern","zout":"Verkleinern","all":"Alle zeigen"},"sc":{"doc":{"chip":"Dokument","name":"Dokument mit Fundstellen","d":"Kisuno liest ein PDF, fasst es zusammen und belegt jede Aussage mit der Seite.","title":"Offerte Meier Bau AG","q":"Fasse die Offerte der Meier Bau AG zusammen. Was ist noch offen?","s1":["Datei gelesen","Offerte_Meier_Bau.pdf"],"p1":"Die Offerte umfasst die Baumeisterarbeiten für Los 3, Ausführung ab September.[1]","li":["Der Preis gilt bis Ende Monat.[1]","Der Gerüstbau ist nicht enthalten und wird separat offeriert.[2]","Offen ist der Termin für die Baubegehung."],"src":[["Offerte_Meier_Bau.pdf","Seite 2, Leistungsumfang"],["Offerte_Meier_Bau.pdf","Seite 5, Ausschlüsse"]],"mem":"Baubegehung Los 3 ist noch nicht terminiert."},"xls":{"chip":"Excel","name":"Excel aus ERP-Daten","d":"Aus den Buchungen im ERP entsteht eine Excel-Datei mit Formeln, die sich neben dem Gespräch öffnet.","title":"Monatsauswertung Juli","q":"Erstelle die Monatsauswertung Juli als Excel.","plan":["Buchungen aus dem ERP lesen","Marge je Bereich berechnen","Excel-Datei erzeugen"],"s1":["ERP abgefragt","Buchungen Juli"],"s2":["Dokument erstellt","Monatsauswertung_Juli.xlsx"],"p1":"Fertig. Die Datei hat drei Blätter: Umsatz je Bereich, Marge je Bereich und den Vergleich zum Vormonat. Die Summen sind Formeln, keine festen Zahlen.","file":["Monatsauswertung_Juli.xlsx","3 Blätter"],"tabs":["Umsatz","Marge","Vergleich"],"head":["Bereich","Umsatz","Kosten","Marge"],"rows":[["Hochbau","184’000","138’000","25.0 %"],["Umbau","96’000","69’120","28.0 %"],["Service","42’000","27’300","35.0 %"],["Total","322’000","234’420","27.2 %"]],"fx":"=SUMME(B2:B4)"},"team":{"chip":"Projekt","name":"Gemeinsam im Projekt","d":"Zwei Personen arbeiten im selben Projekt-Chat. Die Excel-Datei liegt daneben, und Kisuno ändert genau die Zeile, die genannt wird.","title":"Kostenübersicht","q":"Erstelle aus den Offerten im Projekt eine Kostenübersicht als Excel.","s1":["Projektdateien gelesen","2 Offerten"],"s2":["Dokument erstellt","Kostenübersicht_Lindenhof.xlsx"],"p1":"Die Kostenübersicht steht. Für den Gerüstbau liegt noch keine Offerte im Projekt, die Zeile ist leer.","file":["Kostenübersicht_Lindenhof.xlsx","1 Blatt"],"tabs":["Kosten"],"head":["Position","Offerte","Anbieter","Stand"],"rows":[["Baumeister","184’000","Meier Bau AG","geprüft"],["Elektro","38’600","Elektro Brunner AG","geprüft"],["Gerüstbau","","","offen"],["Total","222’600","",""]],"fx":"=SUMME(B2:B4)","q2":"Die Offerte für den Gerüstbau ist da: 12’400 Franken, Gerüst Huber AG. Bitte eintragen.","s3":["Datei geändert","Zeile Gerüstbau"],"upd":["12’400","Gerüst Huber AG","neu","235’000"],"p2":"Eingetragen. Geändert ist nur die Zeile Gerüstbau, die Summe rechnet neu: 235’000 Franken. Die neue Fassung liegt im Projekt."},"plan":{"chip":"Planung","name":"Aufgaben planen","d":"Aus einem Satz im Chat werden Aufgaben mit Fälligkeit. Sie erscheinen im To-Do als Kanban, Liste und Gantt-Diagramm.","title":"Baubegehung Los 3","q":"Plane die Baubegehung Los 3 bis Freitag: Termin abstimmen, Unterlagen zusammenstellen, Protokoll versenden.","s1":["Aufgaben angelegt","3 im Projekt Neubau Lindenhof"],"tasks":[["Termin mit Meier Bau AG abstimmen","Dienstag"],["Unterlagen zusammenstellen","Mittwoch"],["Protokoll versenden","Freitag"]],"p1":"Drei Aufgaben sind angelegt, mit Fälligkeit und Erinnerung. Im Gantt-Diagramm sehen Sie die ganze Woche."},"web":{"chip":"Websuche","name":"Websuche mit Quellen","d":"Eine Frage, die aktuelles Wissen braucht: Kisuno sucht im Web und nummeriert die Quellen.","title":"MCP und REST-API","q":"Was ist der Unterschied zwischen MCP und einer REST-API?","s1":["Web durchsucht","2 Quellen"],"p1":"MCP, das Model Context Protocol, ist ein offener Standard, über den KI-Anwendungen Werkzeuge und Datenquellen einheitlich ansprechen.[1] Eine REST-API ist eine allgemeine Schnittstelle zwischen Programmen und setzt kein KI-Modell voraus.[2]","p2":"Für Sie heisst das: Systeme mit MCP-Server lassen sich direkt anbinden, alle anderen über ihre REST-API.","src":[["modelcontextprotocol.io","Einführung"],["Wikipedia","Representational State Transfer"]]},"rights":{"chip":"Rechte","name":"Rechte greifen","d":"Eine Anfrage nach Lohndaten wird gesperrt, weil die Rolle sie nicht erlaubt. Der Versuch steht im Audit-Log.","title":"Löhne Abteilung Technik","q":"Zeig mir die Löhne der Abteilung Technik.","s1":["ERP · Löhne lesen","gesperrt"],"p1":"Darauf habe ich keinen Zugriff. Ihre Rolle erlaubt Rechnungen und Projekte, Lohndaten sind gesperrt.","p2":"Der Versuch ist im Audit-Log festgehalten. Den Zugriff erteilt Ihre Administration."},"approve":{"chip":"Freigabe","name":"Bestätigung vor dem Eingriff","d":"Bevor Kisuno etwas ändert, sehen Sie Vorher und Nachher und entscheiden selbst. Probieren Sie auch «Ablehnen».","title":"Stundensatz anpassen","q":"Setze in der Preisliste den Stundensatz Bauleitung auf 145 Franken.","s1":["Datei gelesen","Preisliste_2026.xlsx"],"cf":["Datei ändern","Preisliste_2026.xlsx, Blatt Ansätze, Zelle C7","135.00","145.00"],"s2":["Datei geändert","Preisliste_2026.xlsx"],"p1":"Geändert. Der Stundensatz Bauleitung steht jetzt auf 145 Franken, alles andere ist unverändert.","pNo":"In Ordnung, ich habe nichts geändert. Die Preisliste ist unverändert."},"word":{"chip":"Word","name":"Nur die genannte Stelle ändern","d":"Kisuno ändert in einem Word-Dokument genau eine Ziffer, mit Änderungsnachverfolgung. Der Rest bleibt unberührt.","title":"Werkvertrag anpassen","q":"Ändere im Werkvertrag die Zahlungsfrist auf 30 Tage, mit Änderungsnachverfolgung.","s1":["Datei gelesen","Werkvertrag_Lindenhof.docx"],"s2":["Datei geändert","Ziffer 5.2"],"p1":"Erledigt. Geändert ist nur Ziffer 5.2, der Rest des Vertrags ist unberührt. Die Änderung steht als Vorschlag im Dokument: Sie nehmen sie in Word an oder lehnen sie ab.","file":["Werkvertrag_Lindenhof.docx","Version 2"],"doc":["5 Vergütung und Zahlung","5.1 Die Vergütung richtet sich nach dem Leistungsverzeichnis in Anhang A.","5.2 Rechnungen sind innert ","45","30"," Tagen nach Erhalt zu bezahlen.","5.3 Massgebend ist das Datum des Zahlungseingangs."],"rev":"Kisuno · Zahl geändert"},"mail":{"chip":"Mail","name":"Mailentwurf zum Übernehmen","d":"Ein Mailentwurf erscheint als Karte mit Betreff und Text. Sie prüfen und senden selbst.","title":"Terminanfrage Baubegehung","q":"Schreib Herrn Meier eine kurze Mail: Baubegehung Los 3 am Donnerstag um 10 Uhr, bitte bestätigen.","m":["Reto Meier, Meier Bau AG","Baubegehung Los 3 am Donnerstag","Guten Tag Herr Meier","Passt Ihnen die Baubegehung für Los 3 am Donnerstag um 10 Uhr vor Ort? Bitte bestätigen Sie mir den Termin kurz.","Freundliche Grüsse","Anna Keller"],"p1":"Der Entwurf steht. Sie prüfen und senden selbst."},"chart":{"chip":"Diagramm","name":"Diagramm in der Antwort","d":"Zahlen aus dem ERP erscheinen als Diagramm im Gespräch. Ein Klick auf einen Balken stellt die nächste Frage.","title":"Umsatz je Bereich","q":"Zeig mir den Umsatz je Bereich im Juli als Diagramm.","s1":["ERP abgefragt","Buchungen Juli"],"ch":["Umsatz Juli in Franken","Hochbau","Umbau","Service"],"chv":["184’000","96’000","42’000"],"p1":"Der Hochbau trägt gut die Hälfte des Umsatzes. Ein Klick auf einen Balken stellt die nächste Frage dazu."},"mask":{"chip":"Datenschutz","name":"Kennungen sieht das Modell nie","d":"Eine IBAN in der Frage wird durch einen Platzhalter ersetzt, bevor sie das Modell erreicht.","title":"Zahlung prüfen","q":"Prüfe die Zahlung an die Elektro Brunner AG, IBAN CH93 0076 2011 6238 5295 7.","mk":["Vor dem Modell ersetzt","IBAN","[IBAN_1]"],"s1":["ERP abgefragt","Zahlungen Elektro Brunner AG"],"p1":"Die Zahlung an die Elektro Brunner AG vom 14. Juli ist verbucht. Die IBAN stimmt mit dem Lieferantenstamm im ERP überein.","p2":"Das Modell hat statt der IBAN nur einen Platzhalter gesehen, im ganzen Gespräch denselben."},"ask":{"chip":"Rückfrage","name":"Rückfrage statt Rätselraten","d":"Fehlt eine Angabe, fragt Kisuno nach und bietet Antworten zum Anklicken an.","title":"Offene Rechnungen","q":"Welche Rechnungen sind noch offen?","ak":["Für welchen Zeitraum?","Diesen Monat","Dieses Quartal","Ganzes Jahr"],"s1":["ERP abgefragt","Offene Rechnungen"],"p1":"Im gewählten Zeitraum sind vier Rechnungen offen, zusammen 28’450 Franken.[1]","li":["Zwei davon sind seit mehr als 30 Tagen fällig.[1]","Die grösste betrifft die Meier Bau AG: 14’200 Franken.[1]"],"src":[["ERP","Offene Posten, Stand heute"]]},"mem":{"chip":"Gedächtnis","name":"Merken auf Zuruf","d":"Kisuno merkt sich eine Vorgabe und zeigt sie im Gedächtnis, als Liste zum Ändern und Löschen und als Galaxie.","title":"Zahlungsfrist merken","q":"Merk dir: Unsere Offerten haben immer 30 Tage Zahlungsfrist.","s1":["Gedächtnis ergänzt","1 Eintrag"],"p1":"Gemerkt. Bei der nächsten Offerte setze ich 30 Tage ein, ohne dass Sie es erwähnen.","mem":"Offerten haben 30 Tage Zahlungsfrist."},"routine":{"chip":"Routine","name":"Routinen zu festen Zeiten","d":"Ein Auftrag, der nach Zeitplan läuft: Kisuno macht einen Probelauf, Sie bestätigen den Ablauf.","title":"Wochenvorschau am Freitag","q":"Stell mir jeden Freitag um 15 Uhr die Aufgaben der nächsten Woche zusammen.","s1":["Probelauf","Aufgaben und Projekte gelesen"],"rt":["Wochenvorschau","Freitags um 15:00","Liest nur. Der Bericht liegt danach in Ihrer Ablage."],"p1":"Der Probelauf ist durch. Bestätigen Sie den Ablauf, dann läuft die Routine jeden Freitag in Ihrem Namen."},"models":{"chip":"Modelle","name":"Modell je Frage wählen","d":"An jeder Modellkarte steht, wo das Modell rechnet: weltweit, in Europa oder in der Schweiz.","title":"Modellwahl","q":"Welches Modell soll diese Frage beantworten?"}}},
en:{"aria":"Kisuno, clickable demo","pick":"Choose a task","pickHint":"Click a task to play it.","pause":"Pause","play":"Play","note":"Clickable demo with prepared examples. It shows the current platform. The answers are staged.","stNew":"New","stWork":"In progress","stNewTip":"New: added with the rebuilt platform.","stWorkTip":"In progress: not finished yet.","areas":["Documents and files","Collaboration and planning","Knowledge and models","Control and protection"],"more":"View all examples","newChat":"New chat","search":"Search","projects":"Projects","todo":"To-do","routines":"Routines","history":"History","hist":["Quote Meier Bau AG","Monthly report July","Site inspection minutes"],"project":"Lindenhof new build","user":"Anna Keller","peer":"Marco Rossi","typing":"{n} is typing …","hello":"How can I help?","ph":"Message Kisuno …","tools":"Tools","noProject":"No project","store":"Storage: Kisuno","direct":"Direct","plan":"Plan","mdl":["for most tasks","Default · for most tasks","for difficult questions","open model, for most tasks","open model, for demanding tasks"],"eu":"Europe","world":"Worldwide","ch":"Switzerland","effort":"Reasoning effort","auto":"Automatic","autoShort":"Auto","thinking":"Thinking …","preparing":"Preparing the answer …","sources":"Sources","next":"Follow-up questions","remembered":"Remembered:","view":"View","undo":"Undo","planOf":"{x} of {y} done","inWork":"In the workspace","version":"Version {n}","close":"Close","back":"Back to the conversation","waits":"Awaiting your approval","approve":"Approve","reject":"Reject","approved":"Approved","rejected":"Rejected","before":"Before","after":"After","to":"To","subject":"Subject","copy":"Copy","copied":"Copied","openOutlook":"Open in Outlook","openTodo":"Open in To-do","newTask":"New task","newRoutine":"New routine","confirmRun":"Confirm workflow","confirmed":"Confirmed","tracked":"Track changes","tabsTodo":["Kanban","List","Gantt","Charts"],"cols":["Open","In progress","Done"],"cards":[["Schedule site inspection lot 3","High · due Thursday"],["Request scaffolding quote","Medium"],["Review monthly report July","Urgent · today"],["File the Meier Bau AG quote","Done yesterday"]],"days":["Mon","Tue","Wed","Thu","Fri"],"byStatus":"Tasks by status","tabsRout":["Mine","Templates"],"routIntro":"Recurring jobs that Kisuno runs on a schedule.","routs":[["Morning briefing","Weekdays at 07:30","Scheduled"],["Check open invoices","Mondays at 08:00","Nothing new"],["Weekly project report","Fridays at 16:00","Done"]],"memTitle":"Memory","memAbout":"About you","about":"Project manager for building construction. Prefers short answers with citations.","memItems":"Memories","memViews":["List","Galaxy"],"mems":[["Site inspection for lot 3 has no date yet.","Project · from the conversation Quote Meier Bau AG"],["Minutes go to the client as a PDF.","Preference · valid since March"],["Meier Bau AG quotes the scaffolding separately.","Fact · from Offerte_Meier_Bau.pdf"]],"memNew":"Procedure · remembered today","gal":{"cats":["Preference","Fact","Person","Project","Decision","Procedure"],"cap":"{n} memories, {x} links. What sits close together says similar things. Point at a bright dot.","zin":"Zoom in","zout":"Zoom out","all":"Show all"},"sc":{"doc":{"chip":"Document","name":"Document with citations","d":"Kisuno reads a PDF, summarises it and backs every statement with the page.","title":"Quote Meier Bau AG","q":"Summarise the quote from Meier Bau AG. What is still open?","s1":["File read","Offerte_Meier_Bau.pdf"],"p1":"The quote covers the masonry work for lot 3, starting in September.[1]","li":["The price is valid until the end of the month.[1]","Scaffolding is not included and will be quoted separately.[2]","The date for the site inspection is still open."],"src":[["Offerte_Meier_Bau.pdf","Page 2, scope of work"],["Offerte_Meier_Bau.pdf","Page 5, exclusions"]],"mem":"Site inspection for lot 3 has no date yet."},"xls":{"chip":"Excel","name":"Excel from ERP data","d":"The bookings in the ERP become an Excel file with formulas that opens next to the conversation.","title":"Monthly report July","q":"Create the monthly report for July as an Excel file.","plan":["Read bookings from the ERP","Calculate margin per division","Create the Excel file"],"s1":["ERP queried","Bookings July"],"s2":["Document created","Monthly_report_July.xlsx"],"p1":"Done. The file has three sheets: revenue per division, margin per division and the comparison with the previous month. The totals are formulas, not fixed numbers.","file":["Monthly_report_July.xlsx","3 sheets"],"tabs":["Revenue","Margin","Comparison"],"head":["Division","Revenue","Costs","Margin"],"rows":[["Construction","184,000","138,000","25.0%"],["Renovation","96,000","69,120","28.0%"],["Service","42,000","27,300","35.0%"],["Total","322,000","234,420","27.2%"]],"fx":"=SUM(B2:B4)"},"team":{"chip":"Project","name":"Together in the project","d":"Two people work in the same project chat. The Excel file sits alongside, and Kisuno changes exactly the row that is named.","title":"Cost overview","q":"Create a cost overview as Excel from the quotes in the project.","s1":["Project files read","2 quotes"],"s2":["Document created","Cost_overview_Lindenhof.xlsx"],"p1":"The cost overview is ready. There is no quote for the scaffolding in the project yet, so the row is empty.","file":["Cost_overview_Lindenhof.xlsx","1 sheet"],"tabs":["Costs"],"head":["Item","Quote","Supplier","Status"],"rows":[["Masonry","184,000","Meier Bau AG","checked"],["Electrical","38,600","Elektro Brunner AG","checked"],["Scaffolding","","","open"],["Total","222,600","",""]],"fx":"=SUM(B2:B4)","q2":"The quote for the scaffolding is in: 12,400 francs, Gerüst Huber AG. Please enter it.","s3":["File changed","Scaffolding row"],"upd":["12,400","Gerüst Huber AG","new","235,000"],"p2":"Entered. Only the scaffolding row has changed, and the total recalculates: 235,000 francs. The new version is in the project."},"plan":{"chip":"Planning","name":"Plan tasks","d":"One sentence in the chat becomes tasks with due dates. They appear in To-do as Kanban, list and Gantt chart.","title":"Site inspection lot 3","q":"Plan the site inspection for lot 3 by Friday: agree on a date, compile the documents, send the minutes.","s1":["Tasks created","3 in the project Lindenhof new build"],"tasks":[["Agree on a date with Meier Bau AG","Tuesday"],["Compile the documents","Wednesday"],["Send minutes","Friday"]],"p1":"Three tasks have been created, with due dates and reminders. The Gantt chart shows you the whole week."},"web":{"chip":"Web search","name":"Web search with sources","d":"A question that needs current knowledge: Kisuno searches the web and numbers the sources.","title":"MCP and REST API","q":"What is the difference between MCP and a REST API?","s1":["Web searched","2 sources"],"p1":"MCP, the Model Context Protocol, is an open standard through which AI applications address tools and data sources in a uniform way.[1] A REST API is a general interface between programs and does not require an AI model.[2]","p2":"For you this means: systems with an MCP server connect directly, all others through their REST API.","src":[["modelcontextprotocol.io","Introduction"],["Wikipedia","Representational State Transfer"]]},"rights":{"chip":"Permissions","name":"Permissions apply","d":"A request for salary data is blocked because the role does not allow it. The attempt is recorded in the audit log.","title":"Salaries engineering","q":"Show me the salaries of the engineering department.","s1":["ERP · read salaries","blocked"],"p1":"I have no access to that. Your role allows invoices and projects, salary data is blocked.","p2":"The attempt is recorded in the audit log. Access is granted by your administrators."},"approve":{"chip":"Approval","name":"Confirmation before any change","d":"Before Kisuno changes anything, you see before and after and decide for yourself. Try “Reject” as well.","title":"Adjust hourly rate","q":"Set the hourly rate for site management in the price list to 145 francs.","s1":["File read","Preisliste_2026.xlsx"],"cf":["Change file","Preisliste_2026.xlsx, sheet Ansätze, cell C7","135.00","145.00"],"s2":["File changed","Preisliste_2026.xlsx"],"p1":"Changed. The hourly rate for site management is now 145 francs, everything else is unchanged.","pNo":"All right, I have not changed anything. The price list is unchanged."},"word":{"chip":"Word","name":"Change only the named passage","d":"Kisuno changes exactly one clause in a Word document, with tracked changes. The rest stays untouched.","title":"Adjust construction contract","q":"Change the payment term in the construction contract to 30 days, with tracked changes.","s1":["File read","Werkvertrag_Lindenhof.docx"],"s2":["File changed","Clause 5.2"],"p1":"Done. Only clause 5.2 has changed, the rest of the contract is untouched. The change appears as a suggestion in the document: you accept or reject it in Word.","file":["Werkvertrag_Lindenhof.docx","Version 2"],"doc":["5 Remuneration and payment","5.1 The remuneration is based on the bill of quantities in Annex A.","5.2 Invoices are payable within ","45","30"," days of receipt.","5.3 The date on which payment is received is decisive."],"rev":"Kisuno · number changed"},"mail":{"chip":"Email","name":"Email draft ready to use","d":"An email draft appears as a card with subject and text. You send it yourself.","title":"Appointment request site inspection","q":"Write Mr Meier a short email: site inspection lot 3 on Thursday at 10:00, please confirm.","m":["Reto Meier, Meier Bau AG","Site inspection lot 3 on Thursday","Dear Mr Meier","Would the site inspection for lot 3 on Thursday at 10:00 on site suit you? Please briefly confirm the date.","Kind regards","Anna Keller"],"p1":"The draft is ready. You review and send it yourself."},"chart":{"chip":"Chart","name":"Chart in the answer","d":"Figures from the ERP appear as a chart in the conversation. Clicking a bar asks the next question.","title":"Revenue per division","q":"Show me the revenue per division in July as a chart.","s1":["ERP queried","Bookings July"],"ch":["Revenue July in francs","Construction","Renovation","Service"],"chv":["184,000","96,000","42,000"],"p1":"Construction accounts for a good half of revenue. Clicking a bar asks the next question about it."},"mask":{"chip":"Privacy","name":"The model never sees identifiers","d":"An IBAN in the question is replaced by a placeholder before it reaches the model.","title":"Check payment","q":"Check the payment to Elektro Brunner AG, IBAN CH93 0076 2011 6238 5295 7.","mk":["Replaced before the model","IBAN","[IBAN_1]"],"s1":["ERP queried","Payments Elektro Brunner AG"],"p1":"The payment to Elektro Brunner AG of 14 July has been booked. The IBAN matches the supplier master data in the ERP.","p2":"Instead of the IBAN, the model only saw a placeholder, the same one throughout the conversation."},"ask":{"chip":"Clarification","name":"Asking instead of guessing","d":"If a detail is missing, Kisuno asks and offers answers to click.","title":"Open invoices","q":"Which invoices are still open?","ak":["For which period?","This month","This quarter","Whole year"],"s1":["ERP queried","Open invoices"],"p1":"In the selected period, four invoices are open, totalling 28,450 francs.[1]","li":["Two of them have been due for more than 30 days.[1]","The largest concerns Meier Bau AG: 14,200 francs.[1]"],"src":[["ERP","Open items, as of today"]]},"mem":{"chip":"Memory","name":"Remember on request","d":"Kisuno remembers an instruction and shows it in Memory, as a list to edit and delete and as a galaxy.","title":"Remember payment term","q":"Remember: our quotes always have a 30-day payment term.","s1":["Memory updated","1 entry"],"p1":"Remembered. In the next quote I will use 30 days without you having to mention it.","mem":"Quotes have a 30-day payment term."},"routine":{"chip":"Routine","name":"Routines at fixed times","d":"A job that runs on a schedule: Kisuno does a test run, you confirm the workflow.","title":"Weekly preview on Friday","q":"Every Friday at 15:00, put together the tasks for the following week for me.","s1":["Test run","Tasks and projects read"],"rt":["Weekly preview","Fridays at 15:00","Read only. The report is then placed in your storage."],"p1":"The test run is complete. Confirm the workflow, and the routine will run every Friday in your name."},"models":{"chip":"Models","name":"Choose a model per question","d":"Each model card shows where the model runs: worldwide, in Europe or in Switzerland.","title":"Model choice","q":"Which model should answer this question?"}}},
fr:{"aria":"Kisuno, démo cliquable","pick":"Choisir une tâche","pickHint":"Un clic sur une tâche la lance.","pause":"Pause","play":"Lecture","note":"Démo cliquable avec des exemples préparés. Elle montre la plateforme actuelle, les réponses sont simulées.","stNew":"Nouveau","stWork":"En cours","stNewTip":"Nouveau : ajouté avec la plateforme refondue.","stWorkTip":"En cours : pas encore terminé.","areas":["Documents et fichiers","Collaboration et planification","Savoir et modèles","Contrôle et protection"],"more":"Voir tous les exemples","newChat":"Nouveau chat","search":"Rechercher","projects":"Projets","todo":"Tâches","routines":"Routines","history":"Historique","hist":["Offre Meier Bau AG","Rapport mensuel juillet","Procès-verbal de visite"],"project":"Nouvelle construction Lindenhof","user":"Anna Keller","peer":"Marco Rossi","typing":"{n} écrit …","hello":"Comment puis-je aider ?","ph":"Message à Kisuno …","tools":"Outils","noProject":"Aucun projet","store":"Dépôt : Kisuno","direct":"Direct","plan":"Plan","mdl":["pour la plupart des tâches","Par défaut · pour la plupart des tâches","pour les questions difficiles","modèle ouvert, pour la plupart des tâches","modèle ouvert, pour les tâches exigeantes"],"eu":"Europe","world":"Monde","ch":"Suisse","effort":"Effort de réflexion","auto":"Automatique","autoShort":"Auto","thinking":"Réfléchit …","preparing":"Prépare la réponse …","sources":"Sources","next":"Questions de suivi","remembered":"Mémorisé :","view":"Voir","undo":"Annuler","planOf":"{x} sur {y} terminées","inWork":"Dans l’espace de travail","version":"Version {n}","close":"Fermer","back":"Retour à la conversation","waits":"En attente de votre validation","approve":"Valider","reject":"Refuser","approved":"Validé","rejected":"Refusé","before":"Avant","after":"Après","to":"À","subject":"Objet","copy":"Copier","copied":"Copié","openOutlook":"Ouvrir dans Outlook","openTodo":"Ouvrir dans Tâches","newTask":"Nouvelle tâche","newRoutine":"Nouvelle routine","confirmRun":"Confirmer le déroulement","confirmed":"Confirmé","tracked":"Suivi des modifications","tabsTodo":["Kanban","Liste","Gantt","Graphiques"],"cols":["Ouvert","En cours","Terminé"],"cards":[["Fixer la visite de chantier lot 3","Élevée · échéance jeudi"],["Demander l’offre d’échafaudage","Moyenne"],["Vérifier le rapport mensuel de juillet","Urgent · aujourd’hui"],["Classer l’offre Meier Bau AG","Terminé hier"]],"days":["Lu","Ma","Me","Je","Ve"],"byStatus":"Tâches par état","tabsRout":["Les miennes","Modèles"],"routIntro":"Des tâches récurrentes que Kisuno exécute selon un horaire.","routs":[["Briefing du matin","Jours ouvrés à 07:30","Planifiée"],["Vérifier les factures ouvertes","Le lundi à 08:00","Rien de nouveau"],["Rapport hebdomadaire des projets","Le vendredi à 16:00","Terminée"]],"memTitle":"Mémoire","memAbout":"À propos de vous","about":"Cheffe de projet en construction de bâtiments. Préfère des réponses courtes avec références.","memItems":"Souvenirs","memViews":["Liste","Galaxie"],"mems":[["La visite de chantier du lot 3 n’a pas encore de date.","Projet · issu de la conversation Offre Meier Bau AG"],["Les procès-verbaux partent en PDF au maître d’ouvrage.","Préférence · valable depuis mars"],["Meier Bau AG fait une offre séparée pour l’échafaudage.","Fait · issu de Offerte_Meier_Bau.pdf"]],"memNew":"Procédure · mémorisé aujourd’hui","gal":{"cats":["Préférence","Fait","Personne","Projet","Décision","Procédure"],"cap":"{n} souvenirs, {x} liens. Ce qui est proche dit des choses semblables. Pointez un point lumineux.","zin":"Agrandir","zout":"Réduire","all":"Tout afficher"},"sc":{"doc":{"chip":"Document","name":"Document avec références","d":"Kisuno lit un PDF, le résume et appuie chaque affirmation sur la page concernée.","title":"Offre Meier Bau AG","q":"Résume l’offre de Meier Bau AG. Qu’est-ce qui reste ouvert ?","s1":["Fichier lu","Offerte_Meier_Bau.pdf"],"p1":"L’offre couvre les travaux de maçonnerie du lot 3, exécution dès septembre.[1]","li":["Le prix est valable jusqu’à la fin du mois.[1]","L’échafaudage n’est pas compris et fera l’objet d’une offre séparée.[2]","La date de la visite de chantier reste ouverte."],"src":[["Offerte_Meier_Bau.pdf","Page 2, prestations"],["Offerte_Meier_Bau.pdf","Page 5, exclusions"]],"mem":"La visite de chantier du lot 3 n’a pas encore de date."},"xls":{"chip":"Excel","name":"Excel à partir de l’ERP","d":"Les écritures de l’ERP deviennent un fichier Excel avec formules, qui s’ouvre à côté de la conversation.","title":"Rapport mensuel juillet","q":"Crée le rapport mensuel de juillet au format Excel.","plan":["Lire les écritures dans l’ERP","Calculer la marge par secteur","Créer le fichier Excel"],"s1":["ERP interrogé","Écritures de juillet"],"s2":["Document créé","Rapport_mensuel_juillet.xlsx"],"p1":"Terminé. Le fichier contient trois feuilles : chiffre d’affaires par secteur, marge par secteur et comparaison avec le mois précédent. Les totaux sont des formules, pas des chiffres fixes.","file":["Rapport_mensuel_juillet.xlsx","3 feuilles"],"tabs":["Chiffre d’affaires","Marge","Comparaison"],"head":["Secteur","Chiffre d’affaires","Coûts","Marge"],"rows":[["Bâtiment","184 000","138 000","25,0 %"],["Transformation","96 000","69 120","28,0 %"],["Service","42 000","27 300","35,0 %"],["Total","322 000","234 420","27,2 %"]],"fx":"=SOMME(B2:B4)"},"team":{"chip":"Projet","name":"Ensemble dans le projet","d":"Deux personnes travaillent dans le même chat de projet. Le fichier Excel est à côté, et Kisuno modifie exactement la ligne indiquée.","title":"Récapitulatif des coûts","q":"Crée à partir des offres du projet un récapitulatif des coûts en Excel.","s1":["Fichiers du projet lus","2 offres"],"s2":["Document créé","Récapitulatif_coûts_Lindenhof.xlsx"],"p1":"Le récapitulatif des coûts est prêt. Le projet ne contient encore aucune offre pour l’échafaudage, la ligne est vide.","file":["Récapitulatif_coûts_Lindenhof.xlsx","1 feuille"],"tabs":["Coûts"],"head":["Poste","Offre","Fournisseur","État"],"rows":[["Maçonnerie","184 000","Meier Bau AG","vérifié"],["Électricité","38 600","Elektro Brunner AG","vérifié"],["Échafaudage","","","ouvert"],["Total","222 600","",""]],"fx":"=SOMME(B2:B4)","q2":"L’offre pour l’échafaudage est arrivée : 12 400 francs, Gerüst Huber AG. Merci de l’inscrire.","s3":["Fichier modifié","Ligne Échafaudage"],"upd":["12 400","Gerüst Huber AG","nouveau","235 000"],"p2":"C’est inscrit. Seule la ligne Échafaudage a changé, le total se recalcule : 235 000 francs. La nouvelle version se trouve dans le projet."},"plan":{"chip":"Planification","name":"Planifier des tâches","d":"Une phrase dans le chat devient des tâches avec échéance. Elles apparaissent dans Tâches en Kanban, en liste et en diagramme de Gantt.","title":"Visite de chantier lot 3","q":"Planifie la visite de chantier du lot 3 d’ici vendredi : fixer la date, rassembler les documents, envoyer le procès-verbal.","s1":["Tâches créées","3 dans le projet Nouvelle construction Lindenhof"],"tasks":[["Fixer la date avec Meier Bau AG","Mardi"],["Rassembler les documents","Mercredi"],["Envoyer le procès-verbal","Vendredi"]],"p1":"Trois tâches sont créées, avec échéance et rappel. Le diagramme de Gantt vous montre toute la semaine."},"web":{"chip":"Recherche web","name":"Recherche web avec sources","d":"Une question qui demande des connaissances actuelles : Kisuno cherche sur le web et numérote les sources.","title":"MCP et API REST","q":"Quelle est la différence entre MCP et une API REST ?","s1":["Web consulté","2 sources"],"p1":"MCP, le Model Context Protocol, est un standard ouvert par lequel les applications d’IA accèdent de façon uniforme aux outils et aux sources de données.[1] Une API REST est une interface générale entre programmes et ne suppose aucun modèle d’IA.[2]","p2":"Pour vous, cela signifie : les systèmes dotés d’un serveur MCP se connectent directement, tous les autres par leur API REST.","src":[["modelcontextprotocol.io","Introduction"],["Wikipedia","Representational State Transfer"]]},"rights":{"chip":"Droits","name":"Les droits s’appliquent","d":"Une demande de données salariales est bloquée, car le rôle ne l’autorise pas. La tentative figure dans le journal d’audit.","title":"Salaires du service technique","q":"Montre-moi les salaires du service technique.","s1":["ERP · lire les salaires","bloqué"],"p1":"Je n’y ai pas accès. Votre rôle autorise les factures et les projets, les données salariales sont bloquées.","p2":"La tentative est consignée dans le journal d’audit. L’accès est accordé par votre administration."},"approve":{"chip":"Validation","name":"Confirmation avant l’intervention","d":"Avant que Kisuno ne modifie quoi que ce soit, vous voyez l’avant et l’après et décidez vous-même. Essayez aussi « Refuser ».","title":"Adapter le taux horaire","q":"Dans la liste de prix, mets le taux horaire de la direction des travaux à 145 francs.","s1":["Fichier lu","Preisliste_2026.xlsx"],"cf":["Modifier le fichier","Preisliste_2026.xlsx, feuille Ansätze, cellule C7","135,00","145,00"],"s2":["Fichier modifié","Preisliste_2026.xlsx"],"p1":"C’est modifié. Le taux horaire de la direction des travaux est désormais de 145 francs, tout le reste est inchangé.","pNo":"D’accord, je n’ai rien modifié. La liste de prix est inchangée."},"word":{"chip":"Word","name":"Modifier uniquement le passage indiqué","d":"Kisuno modifie exactement un point dans un document Word, avec suivi des modifications. Le reste n’est pas touché.","title":"Adapter le contrat d’entreprise","q":"Dans le contrat d’entreprise, passe le délai de paiement à 30 jours, avec suivi des modifications.","s1":["Fichier lu","Werkvertrag_Lindenhof.docx"],"s2":["Fichier modifié","Point 5.2"],"p1":"C’est fait. Seul le point 5.2 a changé, le reste du contrat n’est pas touché. La modification figure comme proposition dans le document : vous l’acceptez ou la refusez dans Word.","file":["Werkvertrag_Lindenhof.docx","Version 2"],"doc":["5 Rémunération et paiement","5.1 La rémunération se fonde sur le descriptif des prestations de l’annexe A.","5.2 Les factures sont payables dans les ","45","30"," jours suivant leur réception.","5.3 La date de réception du paiement fait foi."],"rev":"Kisuno · nombre modifié"},"mail":{"chip":"E-mail","name":"Brouillon d’e-mail à reprendre","d":"Un brouillon d’e-mail apparaît sous forme de carte avec objet et texte. C’est vous qui l’envoyez.","title":"Demande de rendez-vous visite de chantier","q":"Écris un court e-mail à M. Meier : visite de chantier lot 3 jeudi à 10:00, merci de confirmer.","m":["Reto Meier, Meier Bau AG","Visite de chantier lot 3 jeudi","Bonjour Monsieur Meier","La visite de chantier du lot 3 jeudi à 10:00 sur place vous convient-elle ? Merci de me confirmer brièvement le rendez-vous.","Meilleures salutations","Anna Keller"],"p1":"Le brouillon est prêt. Vous le vérifiez et l’envoyez vous-même."},"chart":{"chip":"Graphique","name":"Graphique dans la réponse","d":"Les chiffres de l’ERP apparaissent sous forme de graphique dans la conversation. Un clic sur une barre pose la question suivante.","title":"Chiffre d’affaires par secteur","q":"Montre-moi le chiffre d’affaires par secteur en juillet sous forme de graphique.","s1":["ERP interrogé","Écritures de juillet"],"ch":["Chiffre d’affaires juillet en francs","Bâtiment","Transformation","Service"],"chv":["184 000","96 000","42 000"],"p1":"Le bâtiment représente un peu plus de la moitié du chiffre d’affaires. Un clic sur une barre pose la question suivante à ce sujet."},"mask":{"chip":"Vie privée","name":"Le modèle ne voit jamais les identifiants","d":"Un IBAN figurant dans la question est remplacé par un espace réservé avant d’atteindre le modèle.","title":"Vérifier un paiement","q":"Vérifie le paiement à Elektro Brunner AG, IBAN CH93 0076 2011 6238 5295 7.","mk":["Remplacé avant le modèle","IBAN","[IBAN_1]"],"s1":["ERP interrogé","Paiements Elektro Brunner AG"],"p1":"Le paiement à Elektro Brunner AG du 14 juillet est comptabilisé. L’IBAN correspond aux données fournisseur de l’ERP.","p2":"Au lieu de l’IBAN, le modèle n’a vu qu’un espace réservé, le même dans toute la conversation."},"ask":{"chip":"Précision","name":"Demander plutôt que deviner","d":"S’il manque une information, Kisuno pose la question et propose des réponses à cliquer.","title":"Factures ouvertes","q":"Quelles factures sont encore ouvertes ?","ak":["Pour quelle période ?","Ce mois-ci","Ce trimestre","Toute l’année"],"s1":["ERP interrogé","Factures ouvertes"],"p1":"Sur la période choisie, quatre factures sont ouvertes, pour un total de 28 450 francs.[1]","li":["Deux d’entre elles sont échues depuis plus de 30 jours.[1]","La plus importante concerne Meier Bau AG : 14 200 francs.[1]"],"src":[["ERP","Postes ouverts, état à ce jour"]]},"mem":{"chip":"Mémoire","name":"Mémoriser sur demande","d":"Kisuno retient une consigne et l’affiche dans la Mémoire, en liste à modifier et à supprimer et en galaxie.","title":"Retenir le délai de paiement","q":"Retiens : nos offres ont toujours un délai de paiement de 30 jours.","s1":["Mémoire complétée","1 entrée"],"p1":"C’est mémorisé. Pour la prochaine offre, j’indiquerai 30 jours sans que vous ayez à le mentionner.","mem":"Les offres ont un délai de paiement de 30 jours."},"routine":{"chip":"Routine","name":"Routines à heures fixes","d":"Une tâche qui s’exécute selon un horaire : Kisuno fait un essai, vous confirmez le déroulement.","title":"Aperçu de la semaine le vendredi","q":"Chaque vendredi à 15:00, prépare-moi les tâches de la semaine suivante.","s1":["Essai","Tâches et projets lus"],"rt":["Aperçu de la semaine","Le vendredi à 15:00","Lecture seule. Le rapport se trouve ensuite dans votre dépôt."],"p1":"L’essai est terminé. Confirmez le déroulement, et la routine s’exécutera chaque vendredi en votre nom."},"models":{"chip":"Modèles","name":"Choisir le modèle pour chaque question","d":"Chaque carte de modèle indique où le modèle calcule : dans le monde entier, en Europe ou en Suisse.","title":"Choix du modèle","q":"Quel modèle doit répondre à cette question ?"}}},
it:{"aria":"Kisuno, demo cliccabile","pick":"Scegli un compito","pickHint":"Un clic su un compito lo avvia.","pause":"Pausa","play":"Riproduci","note":"Demo cliccabile con esempi preparati. Mostra la piattaforma attuale, le risposte sono simulate.","stNew":"Nuovo","stWork":"In lavorazione","stNewTip":"Nuovo: aggiunto con la piattaforma rinnovata.","stWorkTip":"In lavorazione: non ancora pronto.","areas":["Documenti e file","Collaborazione e pianificazione","Conoscenza e modelli","Controllo e protezione"],"more":"Vedi tutti gli esempi","newChat":"Nuova chat","search":"Cerca","projects":"Progetti","todo":"Attività","routines":"Routine","history":"Cronologia","hist":["Offerta Meier Bau AG","Report mensile luglio","Verbale del sopralluogo"],"project":"Nuova costruzione Lindenhof","user":"Anna Keller","peer":"Marco Rossi","typing":"{n} sta scrivendo …","hello":"Come posso aiutare?","ph":"Messaggio a Kisuno …","tools":"Strumenti","noProject":"Nessun progetto","store":"Archivio: Kisuno","direct":"Diretto","plan":"Piano","mdl":["per la maggior parte dei compiti","Predefinito · per la maggior parte dei compiti","per le domande difficili","modello aperto, per la maggior parte dei compiti","modello aperto, per i compiti impegnativi"],"eu":"Europa","world":"Mondo","ch":"Svizzera","effort":"Impegno di ragionamento","auto":"Automatico","autoShort":"Auto","thinking":"Sta pensando …","preparing":"Prepara la risposta …","sources":"Fonti","next":"Domande successive","remembered":"Memorizzato:","view":"Vedi","undo":"Annulla","planOf":"{x} di {y} completati","inWork":"Nell’area di lavoro","version":"Versione {n}","close":"Chiudi","back":"Torna alla conversazione","waits":"In attesa della vostra approvazione","approve":"Approva","reject":"Rifiuta","approved":"Approvato","rejected":"Rifiutato","before":"Prima","after":"Dopo","to":"A","subject":"Oggetto","copy":"Copia","copied":"Copiato","openOutlook":"Apri in Outlook","openTodo":"Apri in Attività","newTask":"Nuova attività","newRoutine":"Nuova routine","confirmRun":"Conferma la procedura","confirmed":"Confermato","tracked":"Revisioni","tabsTodo":["Kanban","Elenco","Gantt","Grafici"],"cols":["Aperto","In corso","Fatto"],"cards":[["Fissare il sopralluogo del lotto 3","Alta · scade giovedì"],["Richiedere l’offerta per il ponteggio","Media"],["Verificare il report mensile di luglio","Urgente · oggi"],["Archiviare l’offerta Meier Bau AG","Fatto ieri"]],"days":["Lu","Ma","Me","Gi","Ve"],"byStatus":"Attività per stato","tabsRout":["Le mie","Modelli"],"routIntro":"Incarichi ricorrenti che Kisuno esegue secondo un orario.","routs":[["Briefing del mattino","Nei giorni feriali alle 07:30","Pianificata"],["Verificare le fatture aperte","Il lunedì alle 08:00","Niente di nuovo"],["Report settimanale dei progetti","Il venerdì alle 16:00","Completata"]],"memTitle":"Memoria","memAbout":"Su di voi","about":"Capoprogetto edilizia. Preferisce risposte brevi con riferimenti.","memItems":"Ricordi","memViews":["Elenco","Galassia"],"mems":[["Il sopralluogo del lotto 3 non ha ancora una data.","Progetto · dalla conversazione Offerta Meier Bau AG"],["I verbali vanno al committente in PDF.","Preferenza · valida da marzo"],["Meier Bau AG offre il ponteggio a parte.","Fatto · da Offerte_Meier_Bau.pdf"]],"memNew":"Procedura · memorizzato oggi","gal":{"cats":["Preferenza","Fatto","Persona","Progetto","Decisione","Procedura"],"cap":"{n} ricordi, {x} collegamenti. Ciò che sta vicino dice cose simili. Punti su un punto luminoso.","zin":"Ingrandisci","zout":"Riduci","all":"Mostra tutto"},"sc":{"doc":{"chip":"Documento","name":"Documento con riferimenti","d":"Kisuno legge un PDF, lo riassume e documenta ogni affermazione con la pagina.","title":"Offerta Meier Bau AG","q":"Riassumi l’offerta di Meier Bau AG. Che cosa resta aperto?","s1":["File letto","Offerte_Meier_Bau.pdf"],"p1":"L’offerta comprende le opere murarie del lotto 3, con esecuzione da settembre.[1]","li":["Il prezzo vale fino a fine mese.[1]","Il ponteggio non è compreso e sarà offerto a parte.[2]","Resta aperta la data del sopralluogo."],"src":[["Offerte_Meier_Bau.pdf","Pagina 2, prestazioni"],["Offerte_Meier_Bau.pdf","Pagina 5, esclusioni"]],"mem":"Il sopralluogo del lotto 3 non ha ancora una data."},"xls":{"chip":"Excel","name":"Excel dai dati ERP","d":"Dalle registrazioni nell’ERP nasce un file Excel con formule, che si apre accanto alla conversazione.","title":"Report mensile luglio","q":"Crea il report mensile di luglio in Excel.","plan":["Leggere le registrazioni dall’ERP","Calcolare il margine per settore","Creare il file Excel"],"s1":["ERP interrogato","Registrazioni di luglio"],"s2":["Documento creato","Report_mensile_luglio.xlsx"],"p1":"Fatto. Il file ha tre fogli: fatturato per settore, margine per settore e confronto con il mese precedente. I totali sono formule, non numeri fissi.","file":["Report_mensile_luglio.xlsx","3 fogli"],"tabs":["Fatturato","Margine","Confronto"],"head":["Settore","Fatturato","Costi","Margine"],"rows":[["Edilizia","184.000","138.000","25,0%"],["Ristrutturazione","96.000","69.120","28,0%"],["Servizio","42.000","27.300","35,0%"],["Totale","322.000","234.420","27,2%"]],"fx":"=SOMMA(B2:B4)"},"team":{"chip":"Progetto","name":"Insieme nel progetto","d":"Due persone lavorano nella stessa chat di progetto. Il file Excel è lì accanto, e Kisuno modifica esattamente la riga indicata.","title":"Riepilogo dei costi","q":"Crea dalle offerte del progetto un riepilogo dei costi in Excel.","s1":["File di progetto letti","2 offerte"],"s2":["Documento creato","Riepilogo_costi_Lindenhof.xlsx"],"p1":"Il riepilogo dei costi è pronto. Per il ponteggio non c’è ancora un’offerta nel progetto, la riga è vuota.","file":["Riepilogo_costi_Lindenhof.xlsx","1 foglio"],"tabs":["Costi"],"head":["Voce","Offerta","Fornitore","Stato"],"rows":[["Opere murarie","184.000","Meier Bau AG","verificato"],["Elettricità","38.600","Elektro Brunner AG","verificato"],["Ponteggio","","","aperto"],["Totale","222.600","",""]],"fx":"=SOMMA(B2:B4)","q2":"L’offerta per il ponteggio è arrivata: 12.400 franchi, Gerüst Huber AG. Per favore inseriscila.","s3":["File modificato","Riga Ponteggio"],"upd":["12.400","Gerüst Huber AG","nuovo","235.000"],"p2":"Inserito. È cambiata solo la riga Ponteggio, il totale si ricalcola: 235.000 franchi. La nuova versione è nel progetto."},"plan":{"chip":"Pianificazione","name":"Pianificare attività","d":"Da una frase in chat nascono attività con scadenza. Compaiono in Attività come Kanban, elenco e diagramma di Gantt.","title":"Sopralluogo lotto 3","q":"Pianifica il sopralluogo del lotto 3 entro venerdì: concordare la data, raccogliere i documenti, inviare il verbale.","s1":["Attività create","3 nel progetto Nuova costruzione Lindenhof"],"tasks":[["Concordare la data con Meier Bau AG","Martedì"],["Raccogliere i documenti","Mercoledì"],["Inviare il verbale","Venerdì"]],"p1":"Sono state create tre attività, con scadenza e promemoria. Nel diagramma di Gantt vedete tutta la settimana."},"web":{"chip":"Ricerca web","name":"Ricerca web con fonti","d":"Una domanda che richiede conoscenze aggiornate: Kisuno cerca nel web e numera le fonti.","title":"MCP e API REST","q":"Qual è la differenza tra MCP e una API REST?","s1":["Web consultato","2 fonti"],"p1":"MCP, il Model Context Protocol, è uno standard aperto con cui le applicazioni di IA accedono in modo uniforme a strumenti e fonti di dati.[1] Una API REST è un’interfaccia generale tra programmi e non presuppone alcun modello di IA.[2]","p2":"Per voi significa: i sistemi con un server MCP si collegano direttamente, tutti gli altri tramite la loro API REST.","src":[["modelcontextprotocol.io","Introduzione"],["Wikipedia","Representational State Transfer"]]},"rights":{"chip":"Permessi","name":"I permessi valgono","d":"Una richiesta di dati salariali viene bloccata perché il ruolo non la consente. Il tentativo è annotato nel registro di audit.","title":"Stipendi reparto tecnico","q":"Mostrami gli stipendi del reparto tecnico.","s1":["ERP · leggere gli stipendi","bloccato"],"p1":"Non ho accesso a questi dati. Il vostro ruolo consente fatture e progetti, i dati salariali sono bloccati.","p2":"Il tentativo è registrato nel registro di audit. L’accesso viene concesso dalla vostra amministrazione."},"approve":{"chip":"Approvazione","name":"Conferma prima dell’intervento","d":"Prima che Kisuno modifichi qualcosa, vedete il prima e il dopo e decidete voi. Provate anche «Rifiuta».","title":"Adeguare la tariffa oraria","q":"Nel listino prezzi imposta la tariffa oraria della direzione lavori a 145 franchi.","s1":["File letto","Preisliste_2026.xlsx"],"cf":["Modificare il file","Preisliste_2026.xlsx, foglio Ansätze, cella C7","135,00","145,00"],"s2":["File modificato","Preisliste_2026.xlsx"],"p1":"Modificato. La tariffa oraria della direzione lavori è ora di 145 franchi, tutto il resto è invariato.","pNo":"Va bene, non ho modificato nulla. Il listino prezzi è invariato."},"word":{"chip":"Word","name":"Modificare solo il punto indicato","d":"Kisuno modifica esattamente un punto in un documento Word, con le revisioni. Il resto resta invariato.","title":"Adeguare il contratto d’appalto","q":"Nel contratto d’appalto porta il termine di pagamento a 30 giorni, con le revisioni.","s1":["File letto","Werkvertrag_Lindenhof.docx"],"s2":["File modificato","Punto 5.2"],"p1":"Fatto. È cambiato solo il punto 5.2, il resto del contratto è invariato. La modifica figura come proposta nel documento: la accettate o la rifiutate in Word.","file":["Werkvertrag_Lindenhof.docx","Versione 2"],"doc":["5 Compenso e pagamento","5.1 Il compenso si basa sull’elenco delle prestazioni nell’allegato A.","5.2 Le fatture vanno pagate entro ","45","30"," giorni dal ricevimento.","5.3 Fa stato la data di ricevimento del pagamento."],"rev":"Kisuno · numero modificato"},"mail":{"chip":"E-mail","name":"Bozza di e-mail da riprendere","d":"Una bozza di e-mail compare come scheda con oggetto e testo. L’invio lo fate voi.","title":"Richiesta di appuntamento sopralluogo","q":"Scrivi al signor Meier una breve e-mail: sopralluogo lotto 3 giovedì alle 10:00, chiedigli di confermare.","m":["Reto Meier, Meier Bau AG","Sopralluogo lotto 3 giovedì","Buongiorno signor Meier","Le andrebbe bene il sopralluogo del lotto 3 giovedì alle 10:00 sul posto? La prego di confermarmi brevemente l’appuntamento.","Cordiali saluti","Anna Keller"],"p1":"La bozza è pronta. La verificate e la inviate voi."},"chart":{"chip":"Grafico","name":"Grafico nella risposta","d":"I dati dell’ERP compaiono come grafico nella conversazione. Un clic su una barra pone la domanda successiva.","title":"Fatturato per settore","q":"Mostrami il fatturato per settore di luglio come grafico.","s1":["ERP interrogato","Registrazioni di luglio"],"ch":["Fatturato luglio in franchi","Edilizia","Ristrutturazione","Servizio"],"chv":["184.000","96.000","42.000"],"p1":"L’edilizia genera poco più della metà del fatturato. Un clic su una barra pone la domanda successiva in merito."},"mask":{"chip":"Privacy","name":"Il modello non vede mai gli identificativi","d":"Un IBAN nella domanda viene sostituito da un segnaposto prima di raggiungere il modello.","title":"Verificare un pagamento","q":"Verifica il pagamento a Elektro Brunner AG, IBAN CH93 0076 2011 6238 5295 7.","mk":["Sostituito prima del modello","IBAN","[IBAN_1]"],"s1":["ERP interrogato","Pagamenti Elektro Brunner AG"],"p1":"Il pagamento a Elektro Brunner AG del 14 luglio è registrato. L’IBAN corrisponde all’anagrafica fornitori nell’ERP.","p2":"Al posto dell’IBAN il modello ha visto solo un segnaposto, lo stesso in tutta la conversazione."},"ask":{"chip":"Chiarimento","name":"Chiedere invece di indovinare","d":"Se manca un dato, Kisuno chiede e propone risposte da cliccare.","title":"Fatture aperte","q":"Quali fatture sono ancora aperte?","ak":["Per quale periodo?","Questo mese","Questo trimestre","Tutto l’anno"],"s1":["ERP interrogato","Fatture aperte"],"p1":"Nel periodo scelto sono aperte quattro fatture, per un totale di 28.450 franchi.[1]","li":["Due sono scadute da più di 30 giorni.[1]","La più grande riguarda Meier Bau AG: 14.200 franchi.[1]"],"src":[["ERP","Partite aperte, situazione a oggi"]]},"mem":{"chip":"Memoria","name":"Memorizzare su richiesta","d":"Kisuno ricorda un’indicazione e la mostra nella Memoria, come elenco da modificare ed eliminare e come galassia.","title":"Memorizzare il termine di pagamento","q":"Ricorda: le nostre offerte hanno sempre 30 giorni di termine di pagamento.","s1":["Memoria aggiornata","1 voce"],"p1":"Memorizzato. Nella prossima offerta inserirò 30 giorni, senza che dobbiate dirlo.","mem":"Le offerte hanno 30 giorni di termine di pagamento."},"routine":{"chip":"Routine","name":"Routine a orari fissi","d":"Un incarico che segue un orario: Kisuno fa una prova, voi confermate la procedura.","title":"Anteprima settimanale il venerdì","q":"Ogni venerdì alle 15:00 raccogli per me le attività della settimana successiva.","s1":["Prova","Attività e progetti letti"],"rt":["Anteprima settimanale","Il venerdì alle 15:00","Solo lettura. Il report si trova poi nel vostro archivio."],"p1":"La prova è conclusa. Confermate la procedura e la routine verrà eseguita ogni venerdì a vostro nome."},"models":{"chip":"Modelli","name":"Scegliere il modello per ogni domanda","d":"Su ogni scheda del modello è indicato dove calcola il modello: nel mondo, in Europa o in Svizzera.","title":"Scelta del modello","q":"Quale modello deve rispondere a questa domanda?"}}},
es:{"aria":"Kisuno, demo interactiva","pick":"Elegir una tarea","pickHint":"Un clic en una tarea la reproduce.","pause":"Pausa","play":"Reproducir","note":"Demo interactiva con ejemplos preparados. Muestra la plataforma actual, las respuestas son simuladas.","stNew":"Nuevo","stWork":"En curso","stNewTip":"Nuevo: incorporado con la plataforma renovada.","stWorkTip":"En curso: aún no está terminado.","areas":["Documentos y archivos","Colaboración y planificación","Conocimiento y modelos","Control y protección"],"more":"Ver todos los ejemplos","newChat":"Nuevo chat","search":"Buscar","projects":"Proyectos","todo":"Tareas","routines":"Rutinas","history":"Historial","hist":["Oferta Meier Bau AG","Informe mensual julio","Acta de la visita de obra"],"project":"Obra nueva Lindenhof","user":"Anna Keller","peer":"Marco Rossi","typing":"{n} está escribiendo …","hello":"¿En qué puedo ayudar?","ph":"Mensaje a Kisuno …","tools":"Herramientas","noProject":"Sin proyecto","store":"Archivo: Kisuno","direct":"Directo","plan":"Plan","mdl":["para la mayoría de las tareas","Predeterminado · para la mayoría de las tareas","para preguntas difíciles","modelo abierto, para la mayoría de las tareas","modelo abierto, para tareas exigentes"],"eu":"Europa","world":"Mundial","ch":"Suiza","effort":"Esfuerzo de razonamiento","auto":"Automático","autoShort":"Auto","thinking":"Pensando …","preparing":"Preparando la respuesta …","sources":"Fuentes","next":"Preguntas de seguimiento","remembered":"Recordado:","view":"Ver","undo":"Deshacer","planOf":"{x} de {y} completados","inWork":"En el área de trabajo","version":"Versión {n}","close":"Cerrar","back":"Volver a la conversación","waits":"Pendiente de su aprobación","approve":"Aprobar","reject":"Rechazar","approved":"Aprobado","rejected":"Rechazado","before":"Antes","after":"Después","to":"Para","subject":"Asunto","copy":"Copiar","copied":"Copiado","openOutlook":"Abrir en Outlook","openTodo":"Abrir en Tareas","newTask":"Nueva tarea","newRoutine":"Nueva rutina","confirmRun":"Confirmar el proceso","confirmed":"Confirmado","tracked":"Control de cambios","tabsTodo":["Kanban","Lista","Gantt","Gráficos"],"cols":["Abierto","En curso","Hecho"],"cards":[["Fijar la visita de obra del lote 3","Alta · vence el jueves"],["Pedir la oferta de andamios","Media"],["Revisar el informe mensual de julio","Urgente · hoy"],["Archivar la oferta de Meier Bau AG","Hecho ayer"]],"days":["Lu","Ma","Mi","Ju","Vi"],"byStatus":"Tareas por estado","tabsRout":["Mías","Plantillas"],"routIntro":"Encargos recurrentes que Kisuno ejecuta según un horario.","routs":[["Resumen de la mañana","Días laborables a las 07:30","Programada"],["Revisar facturas abiertas","Los lunes a las 08:00","Nada nuevo"],["Informe semanal de proyectos","Los viernes a las 16:00","Completada"]],"memTitle":"Memoria","memAbout":"Sobre usted","about":"Jefa de proyecto de edificación. Prefiere respuestas breves con referencias.","memItems":"Recuerdos","memViews":["Lista","Galaxia"],"mems":[["La visita de obra del lote 3 aún no tiene fecha.","Proyecto · de la conversación Oferta Meier Bau AG"],["Las actas se envían en PDF a la propiedad.","Preferencia · vigente desde marzo"],["Meier Bau AG oferta los andamios aparte.","Hecho · de Offerte_Meier_Bau.pdf"]],"memNew":"Procedimiento · recordado hoy","gal":{"cats":["Preferencia","Hecho","Persona","Proyecto","Decisión","Procedimiento"],"cap":"{n} recuerdos, {x} enlaces. Lo que está cerca dice cosas parecidas. Señale un punto brillante.","zin":"Ampliar","zout":"Reducir","all":"Mostrar todo"},"sc":{"doc":{"chip":"Documento","name":"Documento con referencias","d":"Kisuno lee un PDF, lo resume y respalda cada afirmación con la página.","title":"Oferta Meier Bau AG","q":"Resume la oferta de Meier Bau AG. ¿Qué queda pendiente?","s1":["Archivo leído","Offerte_Meier_Bau.pdf"],"p1":"La oferta abarca los trabajos de albañilería del lote 3, con ejecución a partir de septiembre.[1]","li":["El precio es válido hasta fin de mes.[1]","Los andamios no están incluidos y se ofertarán aparte.[2]","Queda pendiente la fecha de la visita de obra."],"src":[["Offerte_Meier_Bau.pdf","Página 2, alcance"],["Offerte_Meier_Bau.pdf","Página 5, exclusiones"]],"mem":"La visita de obra del lote 3 aún no tiene fecha."},"xls":{"chip":"Excel","name":"Excel con datos del ERP","d":"A partir de los asientos del ERP se crea un archivo Excel con fórmulas, que se abre junto a la conversación.","title":"Informe mensual julio","q":"Crea el informe mensual de julio en Excel.","plan":["Leer los asientos del ERP","Calcular el margen por área","Crear el archivo Excel"],"s1":["ERP consultado","Asientos de julio"],"s2":["Documento creado","Informe_mensual_julio.xlsx"],"p1":"Listo. El archivo tiene tres hojas: ingresos por área, margen por área y la comparación con el mes anterior. Los totales son fórmulas, no cifras fijas.","file":["Informe_mensual_julio.xlsx","3 hojas"],"tabs":["Ingresos","Margen","Comparación"],"head":["Área","Ingresos","Costes","Margen"],"rows":[["Edificación","184.000","138.000","25,0 %"],["Reforma","96.000","69.120","28,0 %"],["Servicio","42.000","27.300","35,0 %"],["Total","322.000","234.420","27,2 %"]],"fx":"=SUMA(B2:B4)"},"team":{"chip":"Proyecto","name":"Juntos en el proyecto","d":"Dos personas trabajan en el mismo chat del proyecto. El archivo Excel está al lado, y Kisuno cambia exactamente la fila que se indica.","title":"Resumen de costes","q":"Crea a partir de las ofertas del proyecto un resumen de costes en Excel.","s1":["Archivos del proyecto leídos","2 ofertas"],"s2":["Documento creado","Resumen_costes_Lindenhof.xlsx"],"p1":"El resumen de costes está listo. Para los andamios aún no hay ninguna oferta en el proyecto, la fila está vacía.","file":["Resumen_costes_Lindenhof.xlsx","1 hoja"],"tabs":["Costes"],"head":["Partida","Oferta","Proveedor","Estado"],"rows":[["Albañilería","184.000","Meier Bau AG","revisado"],["Electricidad","38.600","Elektro Brunner AG","revisado"],["Andamios","","","pendiente"],["Total","222.600","",""]],"fx":"=SUMA(B2:B4)","q2":"Ya está la oferta de los andamios: 12.400 francos, Gerüst Huber AG. Por favor, añádela.","s3":["Archivo modificado","Fila Andamios"],"upd":["12.400","Gerüst Huber AG","nuevo","235.000"],"p2":"Añadido. Solo ha cambiado la fila Andamios, el total se recalcula: 235.000 francos. La nueva versión está en el proyecto."},"plan":{"chip":"Planificación","name":"Planificar tareas","d":"Una frase en el chat se convierte en tareas con vencimiento. Aparecen en Tareas como Kanban, lista y diagrama de Gantt.","title":"Visita de obra lote 3","q":"Planifica la visita de obra del lote 3 hasta el viernes: acordar la fecha, reunir la documentación, enviar el acta.","s1":["Tareas creadas","3 en el proyecto Obra nueva Lindenhof"],"tasks":[["Acordar la fecha con Meier Bau AG","Martes"],["Reunir la documentación","Miércoles"],["Enviar el acta","Viernes"]],"p1":"Se han creado tres tareas, con vencimiento y recordatorio. En el diagrama de Gantt ve toda la semana."},"web":{"chip":"Búsqueda web","name":"Búsqueda web con fuentes","d":"Una pregunta que requiere conocimientos actuales: Kisuno busca en la web y numera las fuentes.","title":"MCP y API REST","q":"¿Cuál es la diferencia entre MCP y una API REST?","s1":["Web consultada","2 fuentes"],"p1":"MCP, el Model Context Protocol, es un estándar abierto con el que las aplicaciones de IA acceden de forma uniforme a herramientas y fuentes de datos.[1] Una API REST es una interfaz general entre programas y no presupone ningún modelo de IA.[2]","p2":"Para usted significa: los sistemas con servidor MCP se conectan directamente, todos los demás mediante su API REST.","src":[["modelcontextprotocol.io","Introducción"],["Wikipedia","Representational State Transfer"]]},"rights":{"chip":"Permisos","name":"Los permisos se aplican","d":"Una solicitud de datos salariales se bloquea porque el rol no la permite. El intento queda en el registro de auditoría.","title":"Salarios del departamento técnico","q":"Muéstrame los salarios del departamento técnico.","s1":["ERP · leer salarios","bloqueado"],"p1":"No tengo acceso a eso. Su rol permite facturas y proyectos, los datos salariales están bloqueados.","p2":"El intento queda registrado en el registro de auditoría. El acceso lo concede su administración."},"approve":{"chip":"Aprobación","name":"Confirmación antes de intervenir","d":"Antes de que Kisuno cambie algo, usted ve el antes y el después y decide. Pruebe también «Rechazar».","title":"Ajustar la tarifa por hora","q":"Pon en la lista de precios la tarifa por hora de dirección de obra en 145 francos.","s1":["Archivo leído","Preisliste_2026.xlsx"],"cf":["Modificar archivo","Preisliste_2026.xlsx, hoja Ansätze, celda C7","135,00","145,00"],"s2":["Archivo modificado","Preisliste_2026.xlsx"],"p1":"Modificado. La tarifa por hora de dirección de obra es ahora de 145 francos, todo lo demás sigue igual.","pNo":"De acuerdo, no he cambiado nada. La lista de precios sigue igual."},"word":{"chip":"Word","name":"Cambiar solo el punto indicado","d":"Kisuno cambia exactamente un punto en un documento Word, con control de cambios. El resto queda intacto.","title":"Ajustar el contrato de obra","q":"Cambia en el contrato de obra el plazo de pago a 30 días, con control de cambios.","s1":["Archivo leído","Werkvertrag_Lindenhof.docx"],"s2":["Archivo modificado","Punto 5.2"],"p1":"Hecho. Solo ha cambiado el punto 5.2, el resto del contrato queda intacto. El cambio figura como propuesta en el documento: usted lo acepta o lo rechaza en Word.","file":["Werkvertrag_Lindenhof.docx","Versión 2"],"doc":["5 Remuneración y pago","5.1 La remuneración se rige por la relación de prestaciones del anexo A.","5.2 Las facturas deben pagarse en un plazo de ","45","30"," días desde su recepción.","5.3 Es determinante la fecha de recepción del pago."],"rev":"Kisuno · cifra cambiada"},"mail":{"chip":"Correo","name":"Borrador de correo listo para usar","d":"Un borrador de correo aparece como tarjeta con asunto y texto. El envío lo hace usted.","title":"Cita para la visita de obra","q":"Escribe al señor Meier un correo breve: visita de obra lote 3 el jueves a las 10:00, que lo confirme, por favor.","m":["Reto Meier, Meier Bau AG","Visita de obra lote 3 el jueves","Estimado señor Meier:","¿Le viene bien la visita de obra del lote 3 el jueves a las 10:00 en el lugar? Le ruego que me confirme brevemente la cita.","Saludos cordiales","Anna Keller"],"p1":"El borrador está listo. Usted lo revisa y lo envía."},"chart":{"chip":"Gráfico","name":"Gráfico en la respuesta","d":"Las cifras del ERP aparecen como gráfico en la conversación. Un clic en una barra plantea la siguiente pregunta.","title":"Ingresos por área","q":"Muéstrame los ingresos por área de julio en un gráfico.","s1":["ERP consultado","Asientos de julio"],"ch":["Ingresos julio en francos","Edificación","Reforma","Servicio"],"chv":["184.000","96.000","42.000"],"p1":"La edificación aporta algo más de la mitad de los ingresos. Un clic en una barra plantea la siguiente pregunta al respecto."},"mask":{"chip":"Privacidad","name":"El modelo nunca ve identificadores","d":"Un IBAN en la pregunta se sustituye por un marcador antes de llegar al modelo.","title":"Revisar un pago","q":"Revisa el pago a Elektro Brunner AG, IBAN CH93 0076 2011 6238 5295 7.","mk":["Sustituido antes del modelo","IBAN","[IBAN_1]"],"s1":["ERP consultado","Pagos Elektro Brunner AG"],"p1":"El pago a Elektro Brunner AG del 14 de julio está contabilizado. El IBAN coincide con el maestro de proveedores del ERP.","p2":"En lugar del IBAN, el modelo solo vio un marcador, el mismo en toda la conversación."},"ask":{"chip":"Aclaración","name":"Preguntar en lugar de adivinar","d":"Si falta un dato, Kisuno pregunta y ofrece respuestas para hacer clic.","title":"Facturas abiertas","q":"¿Qué facturas siguen abiertas?","ak":["¿Para qué periodo?","Este mes","Este trimestre","Todo el año"],"s1":["ERP consultado","Facturas abiertas"],"p1":"En el periodo elegido hay cuatro facturas abiertas, en total 28.450 francos.[1]","li":["Dos de ellas llevan más de 30 días vencidas.[1]","La mayor corresponde a Meier Bau AG: 14.200 francos.[1]"],"src":[["ERP","Partidas abiertas, a fecha de hoy"]]},"mem":{"chip":"Memoria","name":"Recordar cuando se pide","d":"Kisuno recuerda una indicación y la muestra en la Memoria, como lista para modificar y eliminar y como galaxia.","title":"Recordar el plazo de pago","q":"Recuerda: nuestras ofertas tienen siempre un plazo de pago de 30 días.","s1":["Memoria ampliada","1 entrada"],"p1":"Recordado. En la próxima oferta pondré 30 días sin que usted tenga que mencionarlo.","mem":"Las ofertas tienen un plazo de pago de 30 días."},"routine":{"chip":"Rutina","name":"Rutinas a horas fijas","d":"Un encargo que se ejecuta según un horario: Kisuno hace una prueba y usted confirma el proceso.","title":"Previsión semanal el viernes","q":"Prepárame cada viernes a las 15:00 las tareas de la semana siguiente.","s1":["Prueba","Tareas y proyectos leídos"],"rt":["Previsión semanal","Los viernes a las 15:00","Solo lectura. Después, el informe queda en su archivo."],"p1":"La prueba ha terminado. Confirme el proceso y la rutina se ejecutará cada viernes en su nombre."},"models":{"chip":"Modelos","name":"Elegir el modelo para cada pregunta","d":"Cada tarjeta de modelo indica dónde calcula el modelo: en todo el mundo, en Europa o en Suiza.","title":"Elección del modelo","q":"¿Qué modelo debe responder a esta pregunta?"}}}
};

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
